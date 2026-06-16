document.addEventListener('DOMContentLoaded', () => {
    carregarProdutos();
    atualizarContadorCarrinho(); 
});

function carregarProdutos(categoriaFiltro = null) {
    const divLista = document.getElementById('lista-produtos');
    if (!divLista) return;
    
    divLista.innerHTML = '<div class="text-center w-100 p-5"><div class="spinner-border text-success" role="status"></div><p class="mt-2 text-muted fw-bold">A carregar os produtos...</p></div>';

    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
    const ehAdmin = usuarioLogado && usuarioLogado.tipo === 'admin';

    let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];

    db.allDocs({ include_docs: true, startkey: 'produto_', endkey: 'produto_\uffff' })
        .then(function (resultado) {
            divLista.innerHTML = '';
            let produtos = resultado.rows.map(row => row.doc);
            
            produtos.sort(() => Math.random() - 0.5);

            if (categoriaFiltro) {
                produtos = produtos.filter(prod => prod.categoria === categoriaFiltro);
            }

            if (produtos.length === 0) {
                divLista.innerHTML = '<p class="text-center w-100 mt-5 fs-5 text-muted">Nenhum produto encontrado.</p>';
                return;
            }

            produtos.forEach(produto => {
                const estoqueTotal = produto.estoque || 0;
                
                const itemNoCarrinho = carrinho.find(item => item.id === produto._id);
                const qtdNoCarrinho = itemNoCarrinho ? itemNoCarrinho.quantidade : 0;
                
                const estoqueDisponivel = estoqueTotal - qtdNoCarrinho;
                const temEstoque = estoqueDisponivel > 0;
                
                let classeCorEstoque = 'text-muted';
                if (estoqueDisponivel <= 5) {
                    classeCorEstoque = 'text-danger fw-bold fs-6';
                } else if (estoqueDisponivel <= 10) {
                    classeCorEstoque = 'text-warning fw-bold';
                }

                const infoEstoque = temEstoque 
                    ? `<small class="${classeCorEstoque}"> ${estoqueDisponivel} disponíveis</small>` 
                    : `<small class="text-danger fw-bold">Sem estoque</small>`;
                    
                const card = document.createElement('div');
                card.className = 'col-md-4 mb-4 cartao-produto'; 
                
                const precoFormatado = produto.preco.toFixed(2).replace('.', ',');

                card.innerHTML = `
                    <div class="card h-100 shadow-sm border-0 position-relative">
                        ${ehAdmin ? `
                            <div class="position-absolute" style="top: 10px; right: 10px; z-index: 10;">
                                <button class="btn btn-warning btn-sm me-1" style="border-radius: 50%; width: 35px; height: 35px;" onclick="editarProduto('${produto._id}')">✏️</button>
                                <button class="btn btn-danger btn-sm" style="border-radius: 50%; width: 35px; height: 35px;" onclick="excluirProduto('${produto._id}', '${produto.nome}')">🗑️</button>
                            </div>
                        ` : ''}
                        
                        <a href="produto-detalhes.html?id=${produto._id}">
                            <img src="${produto.imagem}" class="card-img-top p-3" style="height: 200px; object-fit: contain;" alt="${produto.nome}">
                        </a>
                        
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title fw-bold nome-produto">
                                <a href="produto-detalhes.html?id=${produto._id}" class="text-dark text-decoration-none">
                                    ${produto.nome}
                                </a>
                            </h5>
                            <span class="badge bg-success mb-2 align-self-start">${produto.categoria}</span>
                            <p class="card-text text-truncate desc-produto flex-grow-1 text-muted">${produto.descricao}</p>
                            
                            <div class="d-flex justify-content-between align-items-end mb-3">
                                <span class="fs-4 fw-bold text-success">R$ ${precoFormatado}</span>
                                ${infoEstoque}
                            </div>
                            
                            <div class="mt-auto d-grid gap-2">
                                <a href="produto-detalhes.html?id=${produto._id}" class="btn btn-outline-primary btn-sm fw-bold">Ver Detalhes</a>
                                <button onclick="adicionarAoCarrinho('${produto._id}', '${produto.nome}', ${produto.preco}, '${produto.imagem}', ${estoqueTotal})" class="btn ${temEstoque ? 'btn-success' : 'btn-secondary disabled'} btn-sm fw-bold">
                                    ${temEstoque ? 'Adicionar ao Carrinho' : 'Esgotado'}
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                
                divLista.appendChild(card);
            });

            const msgErro = document.createElement('p');
            msgErro.id = 'msg-sem-produtos';
            msgErro.className = 'text-center w-100 mt-5 text-muted fs-4 fw-bold d-none';
            msgErro.innerHTML = 'Nenhum produto encontrado com essa pesquisa.';
            divLista.appendChild(msgErro);

        }).catch(erro => console.log('Erro ao carregar produtos:', erro));
}

function filtrarCategoria(categoria) { carregarProdutos(categoria); }

window.pesquisarProdutos = function() {
    const termo = document.getElementById('input-pesquisa').value.toLowerCase();
    const cartoes = document.querySelectorAll('.cartao-produto');
    const msgErro = document.getElementById('msg-sem-produtos');
    let encontrouAlgum = false;

    cartoes.forEach(cartao => {
        const nome = cartao.querySelector('.nome-produto').textContent.toLowerCase();
        const descricao = cartao.querySelector('.desc-produto').textContent.toLowerCase();
        if (nome.includes(termo) || descricao.includes(termo)) {
            cartao.style.display = 'block';
            encontrouAlgum = true;
        } else {
            cartao.style.display = 'none';
        }
    });

    if (msgErro) encontrouAlgum ? msgErro.classList.add('d-none') : msgErro.classList.remove('d-none');
}

window.editarProduto = function(id) { window.location.href = `admin-produtos.html?id=${id}`; }

window.excluirProduto = function(id, nome) {
    if (confirm(`Tem certeza absoluta que deseja excluir o produto "${nome}"?`)) {
        db.get(id).then(doc => db.remove(doc)).then(() => carregarProdutos()).catch(erro => console.error(erro));
    }
}

window.adicionarAoCarrinho = function(id, nome, preco, imagem, estoqueMax) {
    let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
    let itemExistente = carrinho.find(item => item.id === id);
    let qtdNoCarrinho = itemExistente ? itemExistente.quantidade : 0;
    
    if (qtdNoCarrinho >= estoqueMax) {
        alert(`Limite atingido! Só temos ${estoqueMax} unidades em estoque.`);
        return; 
    }

    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({ id, nome, preco, imagem, quantidade: 1, estoqueMax: estoqueMax });
    }

    localStorage.setItem('meuCarrinho', JSON.stringify(carrinho));
    atualizarContadorCarrinho();
    
    carregarProdutos();
}

window.atualizarContadorCarrinho = function() {
    let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
    let contador = document.getElementById('contador-carrinho');
    if (contador) contador.textContent = carrinho.reduce((total, item) => total + item.quantidade, 0);
}