document.addEventListener('DOMContentLoaded', () => {
	const params = new URLSearchParams(window.location.search);
	const pontoId = params.get('id');
	const emModoEdicao = Boolean(pontoId);

	const tituloPagina = document.getElementById('titulo-formulario');
	const subtituloPagina = document.getElementById('subtitulo-formulario');
	const linkNavNovo = document.getElementById('link-nav-novo');
	const areaMensagem = document.getElementById('area-mensagem');
	const formPonto = document.getElementById('form-ponto');
	const btnSalvar = document.getElementById('btn-salvar');

	const inputName = document.getElementById('name');
	const inputDescription = document.getElementById('description');
	const inputLatitude = document.getElementById('latitude');
	const inputLongitude = document.getElementById('longitude');

	if (emModoEdicao) {
		document.title = 'Editar Ponto Turístico - Guia Passo Fundo';
		tituloPagina.textContent = 'Editar Ponto Turístico';
		subtituloPagina.textContent = 'Atualize os dados do ponto geográfico selecionado.';
		btnSalvar.textContent = 'Salvar Alterações';
	} else {
		linkNavNovo.classList.add('ativo');
	}

	async function carregarDadosParaEdicao() {
		if (!emModoEdicao) return;

		formPonto.hidden = true;
		exibirMensagem(areaMensagem, 'Carregando dados do ponto...', 'info');

		try {
			const ponto = await buscarPonto(pontoId);
			inputName.value = ponto.name || '';
			inputDescription.value = ponto.description || '';
			inputLatitude.value = ponto.latitude;
			inputLongitude.value = ponto.longitude;

			limparMensagem(areaMensagem);
			formPonto.hidden = false;
		} catch (erro) {
			exibirMensagem(
				areaMensagem,
				`Erro ao carregar o ponto para edição: ${erro.message}`,
				'erro'
			);
		}
	}

	function validarFormulario() {
		const name = inputName.value.trim();
		const description = inputDescription.value.trim();
		const latTexto = inputLatitude.value.trim();
		const lngTexto = inputLongitude.value.trim();

		if (!name) return 'O campo Nome é obrigatório.';
		if (name.length > 100) return 'O Nome deve ter no máximo 100 caracteres.';
		if (description.length > 255) return 'A Descrição deve ter no máximo 255 caracteres.';
		if (latTexto === '' || !Number.isFinite(Number(latTexto))) {
			return 'Informe uma Latitude numérica válida.';
		}
		const latitude = Number(latTexto);
		if (latitude < -90 || latitude > 90) return 'A Latitude deve estar entre -90 e 90.';
		if (lngTexto === '' || !Number.isFinite(Number(lngTexto))) {
			return 'Informe uma Longitude numérica válida.';
		}
		const longitude = Number(lngTexto);
		if (longitude < -180 || longitude > 180) return 'A Longitude deve estar entre -180 e 180.';

		return null;
	}

	formPonto.addEventListener('submit', async (evento) => {
		evento.preventDefault();
		limparMensagem(areaMensagem);

		const erroValidacao = validarFormulario();
		if (erroValidacao) {
			exibirMensagem(areaMensagem, erroValidacao, 'erro');
			return;
		}

		const dadosFormulario = {
			name: inputName.value.trim(),
			description: inputDescription.value.trim(),
			latitude: Number(inputLatitude.value),
			longitude: Number(inputLongitude.value),
		};

		const textoOriginalBotao = btnSalvar.textContent;
		btnSalvar.disabled = true;
		btnSalvar.textContent = 'Salvando...';

		try {
			if (emModoEdicao) {
				await atualizarPonto(pontoId, dadosFormulario);
			} else {
				await criarPonto(dadosFormulario);
			}
			window.location.href = 'index.html';
		} catch (erro) {
			exibirMensagem(
				areaMensagem,
				`Erro ao salvar o ponto turístico: ${erro.message}`,
				'erro'
			);
			btnSalvar.disabled = false;
			btnSalvar.textContent = textoOriginalBotao;
		}
	});

	carregarDadosParaEdicao();
});
