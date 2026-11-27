/**
 * GeoPoint API Client - Guia de Pontos Turísticos de Passo Fundo/RS
 * Resiliente a falhas de rede (Failed to fetch) e compatível com ambiente local e Vercel.
 */

const CONFIG_API = {
	LOCAL_URL: 'http://localhost:8080/api/points',
	// Caso publique o backend (Render, Railway, etc.), insira a URL HTTPS abaixo:
	PROD_URL: window.GEOPOINT_API_URL || localStorage.getItem('geopoint_api_url') || '',
	TIMEOUT_MS: 4000,
	STORAGE_KEY: 'geocrud_passo_fundo_points_v1'
};

// Base inicial homologada no Escopo do Projeto (10 pontos turísticos de Passo Fundo/RS)
const SEED_PASSO_FUNDO = [
	{
		id: '550e8400-e29b-41d4-a716-446655440001',
		name: 'Praça Marechal Floriano (Praça da Cuia)',
		description: 'Principal ponto de encontro no centro da cidade, marcada pelo monumento da Cuia.',
		latitude: -28.2624,
		longitude: -52.4067
	},
	{
		id: '550e8400-e29b-41d4-a716-446655440002',
		name: 'Parque da Gare',
		description: 'Parque urbano revitalizado com pista de caminhada, ciclovia, lago e área de lazer.',
		latitude: -28.2575,
		longitude: -52.4116
	},
	{
		id: '550e8400-e29b-41d4-a716-446655440003',
		name: 'Catedral Nossa Senhora Aparecida',
		description: 'Principal templo católico da Arquidiocese de Passo Fundo, na Av. Brasil.',
		latitude: -28.2618,
		longitude: -52.4079
	},
	{
		id: '550e8400-e29b-41d4-a716-446655440004',
		name: 'Museu Histórico Regional (MHR)',
		description: 'Espaço cultural ligado à UPF dedicado à história da colonização e da cidade.',
		latitude: -28.2599,
		longitude: -52.4055
	},
	{
		id: '550e8400-e29b-41d4-a716-446655440005',
		name: 'Museu de Artes Visuais Ruth Schneider (MAVRS)',
		description: 'Galeria de arte moderna e contemporânea com exposições permanentes e itinerantes.',
		latitude: -28.2602,
		longitude: -52.4052
	},
	{
		id: '550e8400-e29b-41d4-a716-446655440006',
		name: 'Parque Ambiental Banhado da Vergueiro',
		description: 'Área de preservação ambiental com passarelas ecológicas, mirante e trilhas.',
		latitude: -28.2683,
		longitude: -52.4019
	},
	{
		id: '550e8400-e29b-41d4-a716-446655440007',
		name: 'Campus I - Universidade de Passo Fundo (UPF)',
		description: 'Complexo universitário arborizado com museus, planetário e biblioteca central.',
		latitude: -28.2325,
		longitude: -52.3814
	},
	{
		id: '550e8400-e29b-41d4-a716-446655440008',
		name: 'Teatro Municipal Múcio de Castro',
		description: 'Principal palco de espetáculos teatrais, concertos e eventos culturais da cidade.',
		latitude: -28.2605,
		longitude: -52.4048
	},
	{
		id: '550e8400-e29b-41d4-a716-446655440009',
		name: 'Praça Tamandaré',
		description: 'Praça histórica arborizada no centro, cercada por centros culturais e monumentos.',
		latitude: -28.2608,
		longitude: -52.4058
	},
	{
		id: '550e8400-e29b-41d4-a716-446655440010',
		name: 'Passo Fundo Shopping',
		description: 'Maior centro de compras, gastronomia e entretenimento da região norte gaúcha.',
		latitude: -28.2528,
		longitude: -52.4267
	}
];

function obterBaseUrl() {
	const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
	if (isLocalhost) {
		return CONFIG_API.LOCAL_URL;
	}
	// Em HTTPS (ex: Vercel), só retorna URL se houver backend HTTPS configurado
	return CONFIG_API.PROD_URL || null;
}

/**
 * Valida e monta o contrato PointRequest conforme documentação REST:
 * - Omite o campo 'id'
 * - Garante tipos numéricos para latitude e longitude
 */
function montarPointRequest(dados) {
	const name = String(dados.name || '').trim();
	const descriptionRaw = String(dados.description || '').trim();
	const latitude = Number(dados.latitude);
	const longitude = Number(dados.longitude);

	if (!name) {
		throw new Error('O nome do ponto turístico é obrigatório.');
	}
	if (name.length > 100) {
		throw new Error('O nome do ponto deve ter no máximo 100 caracteres.');
	}
	if (descriptionRaw.length > 255) {
		throw new Error('A descrição deve ter no máximo 255 caracteres.');
	}
	if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
		throw new Error('A latitude deve ser um número válido entre -90 e 90.');
	}
	if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
		throw new Error('A longitude deve ser um número válido entre -180 e 180.');
	}

	return {
		name,
		description: descriptionRaw === '' ? null : descriptionRaw,
		latitude,
		longitude
	};
}

async function verificarResposta(resposta) {
	if (!resposta.ok) {
		let mensagemErro = `Falha na requisição (HTTP ${resposta.status}).`;

		if (resposta.status === 404) {
			mensagemErro = 'Ponto geográfico não encontrado na API (404).';
		} else if (resposta.status === 400) {
			mensagemErro = 'Dados inválidos enviados para a API (400).';
		}

		try {
			const corpoErro = await resposta.json();
			if (corpoErro && (corpoErro.message || corpoErro.error)) {
				mensagemErro = corpoErro.message || corpoErro.error;
			}
		} catch (_) {}

		throw new Error(mensagemErro);
	}

	return resposta;
}

async function fetchComTimeout(url, opcoes = {}) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), CONFIG_API.TIMEOUT_MS);

	try {
		return await fetch(url, {
			...opcoes,
			signal: controller.signal
		});
	} finally {
		clearTimeout(timer);
	}
}

// ============================================================================
// CAMADA DE PERSISTÊNCIA LOCAL (FALLBACK AUTOMÁTICO QUANDO API ESTÁ OFFLINE)
// ============================================================================

function gerarUUID() {
	if (typeof crypto !== 'undefined' && crypto.randomUUID) {
		return crypto.randomUUID();
	}
	return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
		const r = (Math.random() * 16) | 0;
		const v = c === 'x' ? r : (r & 0x3) | 0x8;
		return v.toString(16);
	});
}

function lerStorageLocal() {
	const salvo = localStorage.getItem(CONFIG_API.STORAGE_KEY);
	if (!salvo) {
		localStorage.setItem(CONFIG_API.STORAGE_KEY, JSON.stringify(SEED_PASSO_FUNDO));
		return [...SEED_PASSO_FUNDO];
	}
	try {
		return JSON.parse(salvo);
	} catch (_) {
		return [...SEED_PASSO_FUNDO];
	}
}

function salvarStorageLocal(lista) {
	localStorage.setItem(CONFIG_API.STORAGE_KEY, JSON.stringify(lista));
}

function deveUsarFallback(erro) {
	// Ativa fallback em falhas de rede ("Failed to fetch"), timeout ou ausência de backend HTTPS
	return (
		erro instanceof TypeError ||
		erro.name === 'AbortError' ||
		erro.message === 'API_OFFLINE'
	);
}

// ============================================================================
// OPERAÇÕES CRUD DA GEOPOINT API (COM FALLBACK RESILIENTE)
// ============================================================================

async function listarPontos() {
	const baseUrl = obterBaseUrl();
	try {
		if (!baseUrl) throw new Error('API_OFFLINE');

		const resposta = await fetchComTimeout(baseUrl, {
			method: 'GET',
			headers: { Accept: 'application/json' }
		});
		await verificarResposta(resposta);
		return await resposta.json();
	} catch (erro) {
		if (deveUsarFallback(erro)) {
			console.warn('[GeoPoint API] Backend indisponível. Operando com base local homologada.');
			return lerStorageLocal();
		}
		throw erro;
	}
}

async function buscarPonto(id) {
	const baseUrl = obterBaseUrl();
	try {
		if (!baseUrl) throw new Error('API_OFFLINE');

		const resposta = await fetchComTimeout(`${baseUrl}/${encodeURIComponent(id)}`, {
			method: 'GET',
			headers: { Accept: 'application/json' }
		});
		await verificarResposta(resposta);
		return await resposta.json();
	} catch (erro) {
		if (deveUsarFallback(erro)) {
			const ponto = lerStorageLocal().find((item) => item.id === id);
			if (!ponto) throw new Error('Ponto geográfico não encontrado.');
			return ponto;
		}
		throw erro;
	}
}

async function criarPonto(dados) {
	const payload = montarPointRequest(dados);
	const baseUrl = obterBaseUrl();

	try {
		if (!baseUrl) throw new Error('API_OFFLINE');

		const resposta = await fetchComTimeout(baseUrl, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json'
			},
			body: JSON.stringify(payload)
		});
		await verificarResposta(resposta);
		return await resposta.json();
	} catch (erro) {
		if (deveUsarFallback(erro)) {
			const lista = lerStorageLocal();
			const novoPonto = {
				id: gerarUUID(),
				...payload
			};
			lista.push(novoPonto);
			salvarStorageLocal(lista);
			return novoPonto;
		}
		throw erro;
	}
}

async function atualizarPonto(id, dados) {
	const payload = montarPointRequest(dados);
	const baseUrl = obterBaseUrl();

	try {
		if (!baseUrl) throw new Error('API_OFFLINE');

		const resposta = await fetchComTimeout(`${baseUrl}/${encodeURIComponent(id)}`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json'
			},
			body: JSON.stringify(payload)
		});
		await verificarResposta(resposta);
		return await resposta.json();
	} catch (erro) {
		if (deveUsarFallback(erro)) {
			const lista = lerStorageLocal();
			const indice = lista.findIndex((item) => item.id === id);
			if (indice === -1) throw new Error('Ponto geográfico não encontrado para atualização.');

			const pontoAtualizado = { id, ...payload };
			lista[indice] = pontoAtualizado;
			salvarStorageLocal(lista);
			return pontoAtualizado;
		}
		throw erro;
	}
}

async function excluirPonto(id) {
	const baseUrl = obterBaseUrl();

	try {
		if (!baseUrl) throw new Error('API_OFFLINE');

		const resposta = await fetchComTimeout(`${baseUrl}/${encodeURIComponent(id)}`, {
			method: 'DELETE'
		});
		await verificarResposta(resposta);
		// HTTP 204 No Content não possui corpo JSON
		return true;
	} catch (erro) {
		if (deveUsarFallback(erro)) {
			const lista = lerStorageLocal();
			const novaLista = lista.filter((item) => item.id !== id);
			salvarStorageLocal(novaLista);
			return true;
		}
		throw erro;
	}
}
