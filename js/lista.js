document.addEventListener('DOMContentLoaded', () => {
	const inputFiltro = document.getElementById('input-filtro');
	const areaMensagem = document.getElementById('area-mensagem');
	const tabelaPontos = document.getElementById('tabela-pontos');
	const corpoTabela = document.getElementById('corpo-tabela-pontos');

	let todosOsPontos = [];

	function renderizarTabela(lista) {
		corpoTabela.innerHTML = '';

		if (!Array.isArray(lista) || lista.length === 0) {
			tabelaPontos.hidden = true;
			exibirMensagem(areaMensagem, 'Nenhum ponto encontrado.', 'vazio');
			return;
		}

		limparMensagem(areaMensagem);
		tabelaPontos.hidden = false;

		lista.forEach((ponto) => {
			const linha = criarLinhaPonto(ponto, lidarComExclusao);
			corpoTabela.appendChild(linha);
		});
	}

	function aplicarFiltro() {
		const termo = inputFiltro.value.trim().toLowerCase();

		if (!termo) {
			renderizarTabela(todosOsPontos);
			return;
		}

		const filtrados = todosOsPontos.filter((ponto) => {
			const nome = (ponto.name || '').toLowerCase();
			const descricao = (ponto.description || '').toLowerCase();
			return nome.includes(termo) || descricao.includes(termo);
		});

		renderizarTabela(filtrados);
	}

	async function lidarComExclusao(ponto) {
		const confirmou = window.confirm(
			`Deseja realmente excluir o ponto "${ponto.name}"?`
		);
		if (!confirmou) return;

		try {
			await excluirPonto(ponto.id);
			todosOsPontos = todosOsPontos.filter((item) => item.id !== ponto.id);
			aplicarFiltro();
		} catch (erro) {
			exibirMensagem(
				areaMensagem,
				`Erro ao excluir o ponto: ${erro.message}`,
				'erro'
			);
		}
	}

	async function carregarLista() {
		tabelaPontos.hidden = true;
		exibirMensagem(areaMensagem, 'Carregando pontos turísticos...', 'info');

		try {
			todosOsPontos = await listarPontos();
			aplicarFiltro();
		} catch (erro) {
			exibirMensagem(
				areaMensagem,
				`Não foi possível carregar os pontos turísticos. Verifique a conexão com a API. (${erro.message})`,
				'erro'
			);
		}
	}

	inputFiltro.addEventListener('input', aplicarFiltro);
	carregarLista();
});
