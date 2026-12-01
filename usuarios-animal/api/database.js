// Carrega as variáveis do arquivo .env
require("dotenv").config();

// Módulo mssql padrão (sem o msnodesqlv8)
const sql = require("mssql");

// Objeto de configuração do banco no Azure
const database = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DATABASE,
    connectionTimeout: 60000,
    requestTimeout: 60000,
    options: {
        encrypt: true, // Obrigatório para Azure SQL
        trustServerCertificate: false
    }
};

// Função CONECTAR
async function Conectar() {
    try {
        const db = await sql.connect(database);
        console.log('Conectado ao Azure SQL!!');
        return db;
    } catch (erro) {
        console.error('Erro ao conectar no Azure SQL:', erro);
        throw erro;
    }
}

// Testar
Conectar();

module.exports = { sql, Conectar };