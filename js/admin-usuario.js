document.addEventListener('DOMContentLoaded', function() {
    const logado = JSON.parse(localStorage.getItem('usuarioLogado'));
    if (!logado || logado.tipo !== 'admin') {
        alert('Acesso negado!');
        window.location.href = 'index.html';
        return;
    }
    carregarUsuarios();
});

function carregarUsuarios() {
    const tabela = document.getElementById('lista-usuarios');
    
    db.allDocs({ include_docs: true }).then(function(resultado) {
        tabela.innerHTML = '';
        
        let usuarios = resultado.rows.map(row => row.doc);
        let apenasUsuarios = usuarios.filter(doc => doc.tipo === 'cliente' || doc.tipo === 'admin');
        
        if(apenasUsuarios.length === 0) {
            tabela.innerHTML = '<tr><td colspan="4">Nenhum utilizador encontrado.</td></tr>';
            return;
        }

        apenasUsuarios.forEach(function(user) {
            let tr = document.createElement('tr');
            
            let tipoVisual = user.tipo === 'admin' ? '<span class="badge bg-danger">Admin</span>' : '<span class="badge bg-primary">Cliente</span>';

            tr.innerHTML = `
                <td>${user.nome}</td>
                <td>${user.email}</td>
                <td>${tipoVisual}</td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="editarNomeUsuario('${user._id}', '${user.nome}')">✏️ Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="apagarUsuario('${user._id}')">🗑️ Apagar</button>
                </td>
            `;
            tabela.appendChild(tr);
        });
    }).catch(function(erro) {
        console.log('Erro ao buscar utilizadores', erro);
    });
}

window.editarNomeUsuario = function(id, nomeAtual) {
    let novoNome = prompt("Digite o novo nome para o utilizador:", nomeAtual);
    
    if (novoNome != null && novoNome.trim() !== "") {
        db.get(id).then(function(user) {
            user.nome = novoNome;
            return db.put(user);
        }).then(function() {
            alert('Nome atualizado com sucesso!');
            carregarUsuarios();
        }).catch(function(erro) {
            alert('Erro ao atualizar.');
            console.log(erro);
        });
    }
};

window.apagarUsuario = function(id) {
    let confirmacao = confirm("Tem certeza que quer apagar este utilizador?");
    if (confirmacao) {
        db.get(id).then(function(user) {
            return db.remove(user);
        }).then(function() {
            alert('Utilizador apagado do sistema!');
            carregarUsuarios();
        }).catch(function(erro) {
            alert('Erro ao apagar.');
            console.log(erro);
        });
    }
};