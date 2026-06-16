const db = new PouchDB('ecoshop_db');

db.info().then(function (info) {
    console.log('Banco de dados EcoShop inicializado com sucesso:', info);
}).catch(function (err) {
    console.error('Erro ao inicializar o banco:', err);
});