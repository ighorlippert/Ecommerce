document.addEventListener('DOMContentLoaded', () => {
    renderizarCarrinho();
});

function renderizarCarrinho() {
    const divLista = document.getElementById('lista-carrinho');
    const spanTotal = document.getElementById('valor-total');
    let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
    let total = 0;

    if (carrinho.length === 0) {
        divLista.innerHTML = `
            <div class="alert alert-info text-center p-5">
                <h4>O seu carrinho está vazio!</h4>
                <a href="index.html" class="btn btn-primary mt-3 fw-bold">Ir para a Loja</a>
            </div>
        `;
        spanTotal.textContent = 'R$ 0,00';
        return;
    }

    divLista.innerHTML = '';

    carrinho.forEach((item, index) => {
        let subtotal = item.preco * item.quantidade;
        total += subtotal;

        const card = document.createElement('div');
        card.className = 'card mb-3 shadow-sm border-0';
        card.innerHTML = `
            <div class="row g-0 align-items-center">
                <div class="col-md-3">
                    <img src="${item.imagem}" class="img-fluid rounded-start bg-light" style="height: 120px; object-fit: contain; width: 100%;">
                </div>
                <div class="col-md-5">
                    <div class="card-body">
                        <h5 class="card-title fw-bold">${item.nome}</h5>
                        <p class="card-text text-success fw-bold fs-5">R$ ${item.preco.toFixed(2).replace('.', ',')}</p>
                    </div>
                </div>
                <div class="col-md-3 text-center">
                    <div class="btn-group" role="group">
                        <button type="button" class="btn btn-outline-secondary fw-bold" onclick="alterarQuantidade(${index}, -1)">-</button>
                        <button type="button" class="btn btn-light fw-bold" disabled>${item.quantidade}</button>
                        <button type="button" class="btn btn-outline-secondary fw-bold" onclick="alterarQuantidade(${index}, 1)">+</button>
                    </div>
                </div>
                <div class="col-md-1 text-center">
                    <button class="btn btn-danger btn-sm" onclick="removerItem(${index})" title="Remover"></button>
                </div>
            </div>
        `;
        divLista.appendChild(card);
    });

    spanTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

window.alterarQuantidade = function(index, mudanca) {
    let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
    
    if (mudanca > 0 && carrinho[index].quantidade >= carrinho[index].estoqueMax) {
        alert(`Limite atingido! Só temos ${carrinho[index].estoqueMax} unidades em estoque.`);
        return;
    }

    carrinho[index].quantidade += mudanca;

    if (carrinho[index].quantidade <= 0) {
        carrinho.splice(index, 1);
    }

    localStorage.setItem('meuCarrinho', JSON.stringify(carrinho));
    renderizarCarrinho();
}

window.removerItem = function(index) {
    let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
    carrinho.splice(index, 1);
    localStorage.setItem('meuCarrinho', JSON.stringify(carrinho));
    renderizarCarrinho();
}

window.finalizarCompra = async function() {
    let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
    if (carrinho.length === 0) return;

    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
    if (!usuarioLogado) {
        alert('Precisa de fazer login primeiro para finalizar a compra!');
        window.location.href = 'login.html';
        return;
    }

    let valorTotal = carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);

    const novoPedido = {
        _id: 'pedido_' + new Date().getTime(),
        tipo_doc: 'pedido',
        cliente_nome: usuarioLogado.nome,
        cliente_email: usuarioLogado.email,
        itens: carrinho,
        total: valorTotal,
        data_compra: new Date().toLocaleDateString('pt-PT') + ' às ' + new Date().toLocaleTimeString('pt-PT'),
        status: 'Aguardando Pagamento'
    };

    try {
        await db.put(novoPedido);
        
        for (let item of carrinho) {
            try {
                let produtoDoBanco = await db.get(item.id);
                produtoDoBanco.estoque -= item.quantidade;
                if (produtoDoBanco.estoque < 0) produtoDoBanco.estoque = 0;
                await db.put(produtoDoBanco);
            } catch (err) {
                console.error('Erro ao abater estoque do produto:', item.id, err);
            }
        }
        
        alert(`Compra finalizada com sucesso, ${usuarioLogado.nome.split(' ')[0]}!`);
        localStorage.removeItem('meuCarrinho');
        window.location.replace('index.html');
        
    } catch (erro) {
        alert('Ocorreu um erro ao comunicar com a base de dados.');
        console.error(erro);
    }
}