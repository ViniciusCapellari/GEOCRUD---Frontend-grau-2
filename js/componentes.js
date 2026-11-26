function exibirMensagem(container, texto, tipo = 'info') {
	container.innerHTML = '';
	const div = document.createElement('div');
	div.className = `mensagem mensagem-${tipo}`;
	div.textContent = texto;
	container.appendChild(div);
}

function limparMensagem(container) {
	container.innerHTML = '';
}

function criarBotao(texto, classeExtra, aoClicar) {
	const botao = document.createElement('button');
	botao.type = 'button';
	botao.className = `btn btn-pequeno ${classeExtra}`;
	botao.textContent = texto;
	botao.addEventListener('click', aoClicar);
	return botao;
}

function criarLinkBotao(texto, href, classeExtra) {
	const link = document.createElement('a');
	link.href = href;
	link.className = `btn btn-pequeno ${classeExtra}`;
	link.textContent = texto;
	return link;
}

function criarLinhaPonto(ponto, onExcluir) {
	const tr = document.createElement('tr');

	const tdNome = document.createElement('td');
	const linkDetalhe = document.createElement('a');
	linkDetalhe.href = `ponto.html?id=${encodeURIComponent(ponto.id)}`;
	linkDetalhe.className = 'link-ponto';
	linkDetalhe.textContent = ponto.name;
	tdNome.appendChild(linkDetalhe);

	const tdDescricao = document.createElement('td');
	tdDescricao.className = 'celula-descricao';
	tdDescricao.textContent = ponto.description || '—';

	const tdLatitude = document.createElement('td');
	tdLatitude.className = 'coordenada';
	tdLatitude.textContent = Number(ponto.latitude).toFixed(4);

	const tdLongitude = document.createElement('td');
	tdLongitude.className = 'coordenada';
	tdLongitude.textContent = Number(ponto.longitude).toFixed(4);

	const tdAcoes = document.createElement('td');
	tdAcoes.className = 'coluna-acoes';

	const grupoAcoes = document.createElement('div');
	grupoAcoes.className = 'grupo-acoes-linha';

	const btnVer = criarLinkBotao(
		'Ver',
		`ponto.html?id=${encodeURIComponent(ponto.id)}`,
		'btn-secundario'
	);
	const btnEditar = criarLinkBotao(
		'Editar',
		`formulario.html?id=${encodeURIComponent(ponto.id)}`,
		'btn-primario'
	);
	const btnExcluir = criarBotao('Excluir', 'btn-perigo', () => {
		onExcluir(ponto);
	});

	grupoAcoes.append(btnVer, btnEditar, btnExcluir);
	tdAcoes.appendChild(grupoAcoes);

	tr.append(tdNome, tdDescricao, tdLatitude, tdLongitude, tdAcoes);
	return tr;
}
