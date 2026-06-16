document.addEventListener('DOMContentLoaded', () => {
    const usuarioAtual = JSON.parse(localStorage.getItem('usuarioLogado'));
    if (!usuarioAtual || usuarioAtual.tipo !== 'admin') {
        alert('Acesso Restrito! Apenas Administradores podem ver as vendas.');
        window.location.href = 'index.html';
        return;
    }

    carregarPedidos();
});

function carregarPedidos() {
    const tbody = document.getElementById('lista-pedidos');
    
    db.allDocs({ include_docs: true, startkey: 'pedido_', endkey: 'pedido_\uffff' })
        .then(function (resultado) {
            tbody.innerHTML = '';
            
            const pedidos = resultado.rows.map(row => row.doc);

            if (pedidos.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="p-4 text-muted fs-5">Nenhuma venda foi realizada ainda.</td></tr>';
                return;
            }

            pedidos.reverse().forEach(pedido => {
                const tr = document.createElement('tr');
                const idCurto = pedido._id.replace('pedido_', '#');

                tr.innerHTML = `
                    <td class="fw-bold text-secondary">${idCurto}</td>
                    <td>${pedido.data_compra || 'Data Indisponível'}</td>
                    <td>
                        <span class="d-block fw-bold">${pedido.cliente_nome}</span>
                        <small class="text-muted">${pedido.cliente_email}</small>
                    </td>
                    <td class="fw-bold text-success fs-5">R$ ${pedido.total.toFixed(2).replace('.', ',')}</td>
                    <td>
                        <select class="form-select form-select-sm fw-bold bg-warning text-dark text-center" onchange="mudarStatusPedido('${pedido._id}', this.value)" style="border: none; border-radius: 20px;">
                            <option value="Aguardando Pagamento" ${pedido.status === 'Aguardando Pagamento' ? 'selected' : ''}>Aguardando Pagamento</option>
                            <option value="Em Separação" ${pedido.status === 'Em Separação' ? 'selected' : ''}>Em Separação</option>
                            <option value="Enviado" ${pedido.status === 'Enviado' ? 'selected' : ''}>Enviado </option>
                            <option value="Entregue" ${pedido.status === 'Entregue' ? 'selected' : ''}>Entregue </option>
                            <option value="Cancelado" ${pedido.status === 'Cancelado' ? 'selected' : ''}>Cancelado </option>
                        </select>
                    </td>
                    <td>
                        <button class="btn btn-outline-danger btn-sm" onclick="excluirPedido('${pedido._id}')" title="Excluir Pedido"></button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        })
        .catch(function (erro) {
            console.error('Erro ao buscar pedidos:', erro);
            tbody.innerHTML = '<tr><td colspan="6" class="text-danger p-4">Erro ao carregar os pedidos.</td></tr>';
        });
}

window.mudarStatusPedido = async function(id, novoStatus) {
    try {
        const pedido = await db.get(id); 
        pedido.status = novoStatus;      
        await db.put(pedido);            
    } catch (erro) {
        alert('Erro ao atualizar o status do pedido.');
        console.error(erro);
        carregarPedidos();
    }
}

window.excluirPedido = function(id) {
    if (confirm('Tem a certeza que deseja cancelar e apagar este pedido do sistema?')) {
        db.get(id)
            .then(function(doc) {
                return db.remove(doc);
            })
            .then(function() {
                alert('Pedido removido com sucesso!');
                carregarPedidos(); 
            })
            .catch(function(erro) {
                alert('Erro ao excluir o pedido.');
                console.error(erro);
            });
    }
}