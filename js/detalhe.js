document.addEventListener('DOMContentLoaded', () => {
	const params = new URLSearchParams(window.location.search);
	const pontoId = params.get('id');

	const areaMensagem = document.getElementById('area-mensagem');
	const conteudoDetalhe = document.getElementById('conteudo-detalhe');

	const detalheId = document.getElementById('detalhe-id');
	const detalheNome = document.getElementById('detalhe-nome');
	const detalheDescricao = document.getElementById('detalhe-descricao');
	const detalheLatitude = document.getElementById('detalhe-latitude');
	const detalheLongitude = document.getElementById('detalhe-longitude');

	const mapaPonto = document.getElementById('mapa-ponto');
	const linkMapaExterno = document.getElementById('link-mapa-externo');

	const btnEditar = document.getElementById('btn-editar-detalhe');
	const btnExcluir = document.getElementById('btn-excluir-detalhe');

	let pontoAtual = null;

	if (!pontoId) {
		exibirMensagem(areaMensagem, 'UUID do ponto turístico não informado na URL.', 'erro');
		return;
	}

	function atualizarMapa(latitude, longitude) {
		const lat = Number(latitude);
		const lng = Number(longitude);
		const delta = 0.006;

		const bbox = [lng - delta, lat - delta, lng + delta, lat + delta].join('%2C');
		mapaPonto.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
		linkMapaExterno.href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;
	}

	async function carregarDetalhes() {
		exibirMensagem(areaMensagem, 'Carregando detalhes do ponto...', 'info');

		try {
			pontoAtual = await buscarPonto(pontoId);

			detalheId.textContent = pontoAtual.id;
			detalheNome.textContent = pontoAtual.name;
			detalheDescricao.textContent = pontoAtual.description || 'Nenhuma descrição informada.';
			detalheLatitude.textContent = pontoAtual.latitude;
			detalheLongitude.textContent = pontoAtual.longitude;

			atualizarMapa(pontoAtual.latitude, pontoAtual.longitude);
			btnEditar.href = `formulario.html?id=${encodeURIComponent(pontoAtual.id)}`;

			limparMensagem(areaMensagem);
			conteudoDetalhe.hidden = false;
		} catch (erro) {
			exibirMensagem(
				areaMensagem,
				`Não foi possível carregar os detalhes do ponto: ${erro.message}`,
				'erro'
			);
		}
	}

	btnExcluir.addEventListener('click', async () => {
		if (!pontoAtual) return;

		const confirmou = window.confirm(
			`Deseja realmente excluir o ponto "${pontoAtual.name}"?`
		);
		if (!confirmou) return;

		btnExcluir.disabled = true;
		btnExcluir.textContent = 'Excluindo...';

		try {
			await excluirPonto(pontoAtual.id);
			window.location.href = 'index.html';
		} catch (erro) {
			exibirMensagem(
				areaMensagem,
				`Erro ao excluir o ponto: ${erro.message}`,
				'erro'
			);
			btnExcluir.disabled = false;
			btnExcluir.textContent = 'Excluir Ponto';
		}
	});

	carregarDetalhes();
});
