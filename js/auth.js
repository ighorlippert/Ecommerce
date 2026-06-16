window.fazerLogout = function() {
    localStorage.removeItem('usuarioLogado');
    window.location.href = 'index.html';
}

window.acessarCadastroAdmin = function(event) {
    event.preventDefault();
    alert('ATENÇÃO: Você está entrando na área restrita para criar uma conta de Administrador do sistema!');
    window.location.href = 'cadastro-admin.html';
};

function mostrarErro(mensagem) {
    const divErro = document.getElementById('mensagem-erro');
    if (divErro) {
        divErro.textContent = mensagem;
        divErro.classList.remove('d-none');
    } else {
        alert(mensagem);
    }
}

document.addEventListener('DOMContentLoaded', () => {

    const formLogin = document.getElementById('form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', async (event) => {
            event.preventDefault();
            const email = document.getElementById('email').value.trim();
            const senha = document.getElementById('senha').value;

            try {
                let usuario = null;

                try {
                    usuario = await db.get('admin_' + email);
                } catch (erroAdmin) {
                    try {
                        usuario = await db.get('cliente_' + email);
                    } catch (erroCliente) {
                    }
                }

                if (usuario) {
                    if (usuario.senha === senha) {
                        localStorage.setItem('usuarioLogado', JSON.stringify({
                            nome: usuario.nome,
                            email: usuario.email,
                            tipo: usuario.tipoAcesso
                        }));
                        
                        if (usuario.tipoAcesso === 'admin') {
                            alert(`Bem-vindo(a) ao Painel, Admin ${usuario.nome}!`);
                            window.location.href = 'admin-produtos.html';
                        } else {
                            alert(`Bem-vindo(a), ${usuario.nome}!`);
                            window.location.href = 'index.html';
                        }
                    } else {
                        mostrarErro('Senha incorreta.');
                    }
                } else {
                    mostrarErro('Usuário não encontrado no sistema.');
                }

            } catch (erroGeral) {
                mostrarErro('Erro interno ao tentar fazer login.');
                console.error(erroGeral);
            }
        });
    }

    const formCadastroUser = document.getElementById('form-cadastro'); 
    if (formCadastroUser) {
        formCadastroUser.addEventListener('submit', async function (event) {
            event.preventDefault();

            const nome = document.getElementById('nome-user').value;
            const email = document.getElementById('email-user').value.trim();
            const senha = document.getElementById('senha-user').value;

            const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z.-]+\.[a-zA-Z]{2,}$/;
            if (!regexEmail.test(email)) {
                alert('Aviso: E-mail inválido! Não use números depois do @.');
                return;
            }

            const idBuscar = 'cliente_' + email;

            try {
                const contaExistente = await db.get(idBuscar);
                
                if (contaExistente.senha === senha) {
                    alert('Esta conta de Cliente já existe! Entrando automaticamente...');
                    
                    localStorage.setItem('usuarioLogado', JSON.stringify({
                        nome: contaExistente.nome,
                        email: contaExistente.email,
                        tipo: contaExistente.tipoAcesso
                    }));
                    window.location.href = 'index.html'; 
                    return; 
                } else {
                    alert('Este e-mail já está cadastrado como cliente com uma senha diferente.');
                    return; 
                }
            } catch (e) {
            }

            const novoUsuario = {
                _id: idBuscar,
                tipo_doc: 'usuario',
                nome: nome,
                email: email,
                senha: senha,
                tipoAcesso: 'cliente' 
            };

            db.put(novoUsuario)
                .then(function () {
                    alert(`Cadastro de Cliente realizado com sucesso! Bem-vindo(a), ${novoUsuario.nome}!`);
                    
                    localStorage.setItem('usuarioLogado', JSON.stringify({
                        nome: novoUsuario.nome,
                        email: novoUsuario.email,
                        tipo: novoUsuario.tipoAcesso
                    }));
                    
                    window.location.href = 'index.html'; 
                })
                .catch(function (erro) {
                    alert('Erro ao criar a sua conta.');
                });
        });
    }

    const formCadastroAdmin = document.getElementById('form-cadastro-admin');
    if (formCadastroAdmin) {
        formCadastroAdmin.addEventListener('submit', async function (event) {
            event.preventDefault();

            const nome = document.getElementById('nome-admin').value;
            const email = document.getElementById('email-admin').value.trim();
            const senha = document.getElementById('senha-admin').value;

            const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z.-]+\.[a-zA-Z]{2,}$/;
            if (!regexEmail.test(email)) {
                alert('Aviso: E-mail inválido! Não use números depois do @.');
                return;
            }

            const idBuscar = 'admin_' + email;

            try {
                const contaExistente = await db.get(idBuscar);
                
                if (contaExistente.senha === senha) {
                    alert('Este Administrador já existe! Entrando automaticamente...');
                    
                    localStorage.setItem('usuarioLogado', JSON.stringify({
                        nome: contaExistente.nome,
                        email: contaExistente.email,
                        tipo: contaExistente.tipoAcesso
                    }));
                    window.location.href = 'admin-produtos.html'; 
                    return; 
                } else {
                    alert('Este e-mail já está cadastrado como Admin com uma senha diferente.');
                    return; 
                }
            } catch (e) {
            }

            const novoAdmin = {
                _id: idBuscar, 
                tipo_doc: 'usuario',
                nome: nome,
                email: email,
                senha: senha,
                tipoAcesso: 'admin' 
            };

            db.put(novoAdmin)
                .then(function () {
                    alert('Administrador cadastrado com sucesso! Entrando no sistema...');
                    
                    localStorage.setItem('usuarioLogado', JSON.stringify({
                        nome: novoAdmin.nome,
                        email: novoAdmin.email,
                        tipo: novoAdmin.tipoAcesso
                    }));
                    
                    window.location.href = 'admin-produtos.html'; 
                })
                .catch(function (erro) {
                    alert('Erro ao criar a conta de administrador.');
                });
        });
    }

    const areaLogin = document.getElementById('area-login');
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));

    if (usuarioLogado && areaLogin) {
        const primeiroNome = usuarioLogado.nome.split(' ')[0];

        let menuHTML = `
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle d-flex align-items-center text-white" href="#" id="menuUsuario" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="me-2" viewBox="0 0 16 16">
                    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>
                    <path fill-rule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1z"/>
                    </svg>
                    ${primeiroNome}
                </a>
                <ul class="dropdown-menu dropdown-menu-end dropdown-menu-dark" aria-labelledby="menuUsuario">
        `;

        if (usuarioLogado.tipo === 'admin') {
            menuHTML += `<li><a class="dropdown-item text-warning fw-bold" href="admin-produtos.html">Painel Admin</a></li>`;
            menuHTML += `<li><hr class="dropdown-divider"></li>`;
    
            const btnAddProduto = document.getElementById('btn-add-produto');
            if (btnAddProduto) {
                btnAddProduto.classList.remove('d-none');
            }
        }

        menuHTML += `
                    <li><a class="dropdown-item text-danger" href="#" onclick="fazerLogout()">Sair do Sistema</a></li>
                </ul>
            </li>
        `;

        areaLogin.innerHTML = menuHTML;
    }
});