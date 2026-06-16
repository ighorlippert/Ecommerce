let quantidadeSelecionada = 1;

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const produtoId = params.get('id');

    if (!produtoId) {
        exibirMensagemErro('Produto não especificado ou link inválido.');
        return;
    }

    carregarDetalhesProduto(produtoId);
});

async function carregarDetalhesProduto(id) {
    const container = document.getElementById('conteudo-produto');
    
    try {
        const produto = await db.get(id);
        
        const estoqueTotal = produto.estoque || 0;
        let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
        let itemNoCarrinho = carrinho.find(item => item.id === id);
        let qtdNoCarrinho = itemNoCarrinho ? itemNoCarrinho.quantidade : 0;
        let estoqueDisponivel = estoqueTotal - qtdNoCarrinho;

        let badgeEstoque = '';
        if (estoqueDisponivel <= 0) {
            badgeEstoque = `<span class="badge bg-danger bg-opacity-10 text-danger p-2 border border-danger border-opacity-25 rounded-pill fs-6"><i class="bi bi-x-circle-fill me-1"></i> Esgotado</span>`;
        } else if (estoqueDisponivel <= 3) {
            badgeEstoque = `<span class="badge bg-warning bg-opacity-10 text-warning-emphasis p-2 border border-warning border-opacity-25 rounded-pill fs-6"><i class="bi bi-exclamation-triangle-fill me-1"></i> Apenas ${estoqueDisponivel} restantes!</span>`;
        } else {
            badgeEstoque = `<span class="badge bg-success bg-opacity-10 text-success p-2 border border-success border-opacity-25 rounded-pill fs-6"><i class="bi bi-check-circle-fill me-1"></i> Em Stock</span>`;
        }
        
        const valorParcela = (produto.preco / 10).toFixed(2).replace('.', ',');

        container.innerHTML = `
            <div class="row g-5">
                <div class="col-md-6">
                    <div class="product-sticky p-4 bg-white rounded-4 shadow-sm text-center border">
                        <img src="${produto.imagem}" alt="${produto.nome}" class="img-fluid rounded-3" style="max-height: 400px; object-fit: contain; width: 100%;">
                    </div>
                </div>
                
                <div class="col-md-6">
                    <div class="ps-md-3">
                        <nav aria-label="breadcrumb" class="mb-2">
                            <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="index.html" class="text-success text-decoration-none fw-medium">Loja</a></li>
                                <li class="breadcrumb-item active text-capitalize" aria-current="page">${produto.categoria}</li>
                            </ol>
                        </nav>
                        
                        <h1 class="fw-bold text-dark lh-sm mb-3">${produto.nome}</h1>
                        
                        <div class="mb-4">
                            ${badgeEstoque}
                        </div>
                        
                        <div class="bg-light p-4 rounded-4 mb-4 border border-opacity-50">
                            <span class="text-muted text-decoration-line-through small d-block mb-1">R$ ${(produto.preco * 1.15).toFixed(2).replace('.', ',')}</span>
                            <h2 class="text-success fw-extrabold display-6 mb-1">R$ ${produto.preco.toFixed(2).replace('.', ',')}</h2>
                            <p class="text-muted mb-0"><i class="bi bi-credit-card me-1"></i> ou 10x de <strong>R$ ${valorParcela}</strong> sem juros</p>
                        </div>
                        
                        <h5 class="fw-bold text-dark mb-2"><i class="bi bi-file-text me-2 text-success"></i>Descrição do Produto</h5>
                        <p class="text-secondary mb-4 fs-6" style="text-align: justify; line-height: 1.6;">${produto.descricao}</p>
                        
                        <hr class="my-4 opacity-25">
                        
                        ${estoqueDisponivel > 0 ? `
                            <div class="d-flex align-items-center gap-3 mb-4">
                                <div class="fw-bold text-secondary text-nowrap">Quantidade:</div>
                                <div class="input-group quantity-selector border rounded-3 overflow-hidden shadow-sm">
                                    <button class="btn btn-white border-0 bg-white" type="button" onclick="atualizarQtdInput(-1, ${estoqueDisponivel})"><i class="bi bi-dash shadow-none"></i></button>
                                    <input type="text" class="form-control border-0 text-center bg-white fw-bold" id="qtd-produto" value="1" readonly>
                                    <button class="btn btn-white border-0 bg-white" type="button" onclick="atualizarQtdInput(1, ${estoqueDisponivel})"><i class="bi bi-plus"></i></button>
                                </div>
                            </div>
                        ` : ''}

                        <div class="d-grid gap-3">
                            <button class="btn btn-success btn-lg py-3 fw-bold rounded-3 shadow-sm transition-all d-flex align-items-center justify-content-center gap-2" 
                                    id="btn-adicionar-carrinho"
                                    onclick="executarCompraCritica('${produto._id}', '${produto.nome}', ${produto.preco}, '${produto.imagem}', ${estoqueTotal}, ${estoqueDisponivel})"
                                    ${estoqueDisponivel <= 0 ? 'disabled' : ''}>
                                <i class="bi bi-cart-plus-fill fs-5"></i>
                                ${estoqueDisponivel <= 0 ? 'Produto Indisponível' : 'Adicionar ao Carrinho'}
                            </button>
                            <a href="index.html" class="btn btn-outline-secondary btn-lg py-2 rounded-3 border-dashed"><i class="bi bi-arrow-left me-2"></i>Continuar a Comprar</a>
                        </div>

                        <div class="row g-3 mt-4 pt-3 border-top text-center text-muted small">
                            <div class="col-4 trust-badge">
                                <i class="bi bi-shield-check d-block mb-1"></i>
                                <span>Compra 100% Segura</span>
                            </div>
                            <div class="col-4 trust-badge">
                                <i class="bi bi-truck d-block mb-1"></i>
                                <span>Frete Ecológico</span>
                            </div>
                            <div class="col-4 trust-badge">
                                <i class="bi bi-arrow-counterclockwise d-block mb-1"></i>
                                <span>Troca Sem Custos</span>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        `;

    } catch (erro) {
        console.error(erro);
        exibirMensagemErro('Não foi possível encontrar este produto no banco de dados.');
    }
}

function atualizarQtdInput(mudanca, limiteMaximo) {
    const input = document.getElementById('qtd-produto');
    let valorAtual = parseInt(input.value) + mudanca;
    
    if (valorAtual < 1) valorAtual = 1;
    if (valorAtual > limiteMaximo) {
        alert(`Desculpe! Só temos mais ${limiteMaximo} unidades deste item disponíveis para adicionar.`);
        valorAtual = limiteMaximo;
    }
    
    input.value = valorAtual;
    quantidadeSelecionada = valorAtual;
}

function executarCompraCritica(id, nome, preco, imagem, estoqueMax, estoqueDisponivel) {
    if (quantidadeSelecionada > estoqueDisponivel) {
        alert('Quantidade solicitada excede o limite disponível.');
        return;
    }

    for (let i = 0; i < quantidadeSelecionada; i++) {
        window.adicionarAoCarrinho(id, nome, preco, imagem, estoqueMax);
    }
    
    carregarDetalhesProduto(id);
}

function exibirMensagemErro(mensagem) {
    const container = document.getElementById('conteudo-produto');
    container.innerHTML = `
        <div class="alert alert-danger text-center p-5 my-4 shadow-sm border-0 rounded-4">
            <i class="bi bi-exclamation-octagon-fill text-danger display-4 mb-3 d-block"></i>
            <h4 class="fw-bold">Ops! Algo correu mal</h4>
            <p class="fs-5 text-secondary">${mensagem}</p>
            <a href="index.html" class="btn btn-danger mt-3 fw-bold px-4 rounded-3">Voltar à Vitrine</a>
        </div>
    `;
}