const inputPreco = document.getElementById('preco-produto');
if (inputPreco) {
    inputPreco.addEventListener('input', function(e) {
        let valor = e.target.value.replace(/\D/g, '');
        if (valor === '') {
            e.target.value = '';
            return;
        }
        valor = (parseInt(valor, 10) / 100).toFixed(2) + '';
        valor = valor.replace('.', ',');
        valor = valor.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
        e.target.value = valor;
    });
}

const usuarioAtual = JSON.parse(localStorage.getItem('usuarioLogado'));
if (!usuarioAtual || usuarioAtual.tipo !== 'admin') {
    alert('Acesso Restrito! Faça login como Administrador para acessar esta página.');
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    const formProduto = document.getElementById('form-produto');
    const tituloForm = document.getElementById('titulo-form');
    const btnSalvar = document.querySelector('button[type="submit"]');

    let idEditando = null;
    let revEditando = null;

    const urlParams = new URLSearchParams(window.location.search);
    const idProdutoUrl = urlParams.get('id');

    if (idProdutoUrl) {
        idEditando = idProdutoUrl;
        
        db.get(idProdutoUrl).then(produto => {
            document.getElementById('nome-produto').value = produto.nome;
            document.getElementById('categoria-produto').value = produto.categoria;
            
            let precoFormatado = produto.preco.toFixed(2).replace('.', ',');
            precoFormatado = precoFormatado.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
            document.getElementById('preco-produto').value = precoFormatado;
            
            document.getElementById('estoque-produto').value = produto.estoque || 0;
            document.getElementById('imagem-produto').value = produto.imagem;
            document.getElementById('descricao-produto').value = produto.descricao;

            revEditando = produto._rev;

            if (tituloForm) tituloForm.innerHTML = '✏️ Editar Produto';
            if (btnSalvar) btnSalvar.textContent = 'Salvar Alterações';

        }).catch(erro => console.error('Erro ao buscar para edição:', erro));
    }


    if (formProduto) {
        formProduto.addEventListener('submit', function (event) {
            event.preventDefault();

            const nome = document.getElementById('nome-produto').value.trim();
            const categoria = document.getElementById('categoria-produto').value;
            const precoTexto = document.getElementById('preco-produto').value.trim();
            const estoqueTexto = document.getElementById('estoque-produto').value.trim();
            const imagem = document.getElementById('imagem-produto').value.trim();
            const descricao = document.getElementById('descricao-produto').value.trim();

            if (!nome || !categoria || !precoTexto || !estoqueTexto || !imagem) {
                alert('Atenção: Nome, Categoria, Preço, Estoque e Imagem são obrigatórios!');
                return;
            }

            const preco = parseFloat(precoTexto.replace(/\./g, '').replace(',', '.'));
            const estoque = parseInt(estoqueTexto, 10);

            if (isNaN(preco) || preco <= 0) {
                alert('O preço deve ser maior que zero!');
                return;
            }

            if (isNaN(estoque) || estoque < 1) {
                alert('O estoque deve ser no mínimo de 1 unidade!');
                return;
            }

            const produtoSalvar = {
                _id: idEditando ? idEditando : 'produto_' + new Date().getTime(),
                tipo: 'produto',
                nome: nome,
                categoria: categoria,
                preco: preco,
                estoque: estoque,
                imagem: imagem,
                descricao: descricao
            };

            if (revEditando) {
                produtoSalvar._rev = revEditando;
            }
            
            db.put(produtoSalvar)
                .then(function () {
                    alert(idEditando ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!');
                    window.location.href = 'index.html';
                })
                .catch(function (erro) {
                    alert('Erro ao salvar o produto no banco de dados.');
                    console.error('Erro PouchDB:', erro);
                });
        });
    }
});