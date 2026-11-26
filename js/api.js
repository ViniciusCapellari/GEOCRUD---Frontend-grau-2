const API_BASE_URL = 'http://localhost:8080/api/points';

function montarPointRequest(dados) {
	return {
		name: String(dados.name || '').trim(),
		description: String(dados.description || '').trim(),
		latitude: Number(dados.latitude),
		longitude: Number(dados.longitude),
	};
}

async function verificarResposta(resposta) {
	if (!resposta.ok) {
		let mensagemErro = `Falha na requisição (HTTP ${resposta.status})`;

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

async function listarPontos() {
	const resposta = await fetch(API_BASE_URL, {
		method: 'GET',
		headers: { Accept: 'application/json' },
	});
	await verificarResposta(resposta);
	return resposta.json();
}

async function buscarPonto(id) {
	const resposta = await fetch(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
		method: 'GET',
		headers: { Accept: 'application/json' },
	});
	await verificarResposta(resposta);
	return resposta.json();
}

async function criarPonto(dados) {
	const payload = montarPointRequest(dados);
	const resposta = await fetch(API_BASE_URL, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		body: JSON.stringify(payload),
	});
	await verificarResposta(resposta);
	return resposta.json();
}

async function atualizarPonto(id, dados) {
	const payload = montarPointRequest(dados);
	const resposta = await fetch(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
		method: 'PUT',
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		body: JSON.stringify(payload),
	});
	await verificarResposta(resposta);
	return resposta.json();
}

async function excluirPonto(id) {
	const resposta = await fetch(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
		method: 'DELETE',
	});
	await verificarResposta(resposta);
}
