const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Gestão de Usuários',
      version: '1.0.0',
      description: 'Documentação oficial da API RESTful integrada ao Azure SQL.',
    },
    servers: [
      {
        url: 'https://usuarios-omega.vercel.app',
        description: 'Servidor Online (Vercel)',
      },
      {
        url: 'http://localhost:3000',
        description: 'Servidor Local',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          schema: 'bearer',
          bearerFormat: 'JWT'
        },
      },
      schemas: {
        UsuarioCadastro: {
          type: 'object',
          required: ['nome', 'cpf', 'email', 'senha'],
          properties: {
            nome: { type: 'string', example: 'Mariana Costa' },
            cpf: { type: 'string', example: '123.456.789-00' },
            dataNasc: { type: 'string', format: 'date', example: '2002-08-20' },
            telefone: { type: 'string', example: '(15) 99123-4567' },
            email: { type: 'string', format: 'email', example: 'mariana.teste@email.com' },
            senha: { type: 'string', format: 'password', example: 'Teste@123' },
            cep: { type: 'string', example: '18000-000' },
            endereco: { type: 'string', example: 'Rua das Acácias' },
            numero: { type: 'string', example: '100' },
            bairro: { type: 'string', example: 'Centro' },
            estado: { type: 'string', maxLength: 2, example: 'SP' },
            cidade: { type: 'string', example: 'Sorocaba' },
            complemento: { type: 'string', example: 'Bloco B' },
          },
        },
        UsuarioAtualizacao: {
          type: 'object',
          properties: {
            nome: { type: 'string', example: 'Mariana Costa Silva' },
            cpf: { type: 'string', example: '123.456.789-00' },
            dataNasc: { type: 'string', format: 'date', example: '2002-08-20' },
            telefone: { type: 'string', example: '(15) 99888-7766' },
            email: { type: 'string', format: 'email', example: 'mariana.atualizada@email.com' },
            cep: { type: 'string', example: '18010-000' },
            endereco: { type: 'string', example: 'Av. General Carneiro' },
            numero: { type: 'string', example: '250' },
            bairro: { type: 'string', example: 'Campolim' },
            estado: { type: 'string', maxLength: 2, example: 'SP' },
            cidade: { type: 'string', example: 'Sorocaba' },
            complemento: { type: 'string', example: 'Apto 12' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: { type: 'string', description: 'E-mail ou CPF cadastrado', example: 'mariana.teste@email.com' },
            password: { type: 'string', format: 'password', example: 'Teste@123' },
          },
        },
      },
    },
  },
  
  apis: [path.join(__dirname, './index.js')], 
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;