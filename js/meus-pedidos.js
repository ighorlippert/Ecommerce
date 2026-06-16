document.addEventListener('DOMContentLoaded', () => {
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
    
    if (!usuarioLogado) {
        window.location.href = 'login.html';
        return;
    }

    carregarMeusPedidos(usuarioLogado.email);
});

function carregarMeusPedidos(emailCliente) {
    const divLista = document.getElementById('lista-meus-pedidos');

    db.allDocs({ include_docs: true, startkey: 'pedido_', endkey: 'pedido_\uffff' })
        .then(function (resultado) {
            divLista.innerHTML = '';
            
            let meusPedidos = resultado.rows
                .map(row => row.doc)
                .filter(pedido => pedido.cliente_email === emailCliente);

            if (meusPedidos.length === 0) {
                divLista.innerHTML = `
                    <div class="col-12 text-center">
                        <div class="alert alert-secondary p-5">
                            <h4>Ainda não fez nenhuma compra! </h4>
                            <p>Explore a nossa loja e encontre os melhores produtos.</p>
                            <a href="index.html" class="btn btn-success mt-3">Ir para a Loja</a>
                        </div>
                    </div>`;
                return;
            }

            meusPedidos.reverse().forEach(pedido => {
                const idCurto = pedido._id.replace('pedido_', '#');
                
                const card = document.createElement('div');
                card.className = 'col-md-6 mb-4';
                card.innerHTML = `
                    <div class="card shadow-sm border-0 h-100">
                        <div class="card-header bg-white d-flex justify-content-between align-items-center">
                            <span class="fw-bold text-secondary">Pedido ${idCurto}</span>
                            <span class="badge bg-warning text-dark">${pedido.status || 'Pendente'}</span>
                        </div>
                        <div class="card-body">
                            <p class="mb-1 text-muted"><small>Realizado em: ${pedido.data_compra || 'Data Indisponível'}</small></p>
                            <h5 class="fw-bold text-success mt-3">Total: R$ ${pedido.total.toFixed(2).replace('.', ',')}</h5>
                            <hr>
                            <p class="mb-0 fw-bold">Itens comprados:</p>
                            <ul class="text-muted small mt-2">
                                ${pedido.itens.map(item => `<li>${item.quantidade}x ${item.nome}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                `;
                divLista.appendChild(card);
            });
        })
        .catch(function (erro) {
            console.error('Erro ao buscar pedidos do cliente:', erro);
            divLista.innerHTML = '<p class="text-danger text-center w-100">Erro ao carregar os seus pedidos.</p>';
        });
}