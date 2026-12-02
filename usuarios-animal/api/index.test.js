
process.env.JWT_SECRET = 'segredo-de-teste';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('./index');
const { Conectar } = require('./database');


jest.mock('./database', () => ({
  sql: {
    VarChar: jest.fn(),
    Int: jest.fn(),
    Date: jest.fn(),
    Char: jest.fn(),
  },
  Conectar: jest.fn(),
}));


function mockBancoSucesso(recordset) {
  const mockQuery = jest.fn().mockResolvedValue({ recordset });
  const mockInput = jest.fn().mockReturnThis();

  Conectar.mockResolvedValue({
    request: () => ({
      input: mockInput,
      query: mockQuery,
    }),
  });

  return { mockInput, mockQuery };
}

function mockBancoErro(mensagem = 'Erro de conexão com o banco') {
  Conectar.mockRejectedValue(new Error(mensagem));
}

describe('Testes Completos da API de Usuários', () => {
  let tokenValido;

  beforeAll(() => {
    
    tokenValido = jwt.sign(
      { id_usuario: 1, email: 'joao@email.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  
  describe('Rotas de Documentação', () => {
    test('GET /api/swagger.json deve retornar JSON com status 200', async () => {
      const res = await request(app).get('/api/swagger.json');
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/application\/json/);
    });

    test('GET /api/docs deve retornar HTML do Swagger UI', async () => {
      const res = await request(app).get('/api/docs');
      expect(res.statusCode).toBe(200);
      expect(res.text).toContain('SwaggerUIBundle');
    });
  });

  
  describe('Middleware autenticarToken', () => {
    test('deve retornar 401 se o header Authorization não for enviado', async () => {
      const res = await request(app).get('/api/infoUsuario');
      expect(res.statusCode).toBe(401);
      expect(res.body).toEqual({ erro: 'Token não fornecido.' });
    });

    test('deve retornar 403 se o token for inválido ou expirado', async () => {
      const res = await request(app)
        .get('/api/infoUsuario')
        .set('Authorization', 'Bearer token-invalido-123');

      expect(res.statusCode).toBe(403);
      expect(res.body).toEqual({ erro: 'Token inválido ou expirado.' });
    });
  });

  
  describe('POST /api/login', () => {
    test('deve retornar 400 se faltar username ou password', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({ username: 'joao@email.com' });

      expect(res.statusCode).toBe(400);
      expect(res.body).toEqual({ erro: 'Informe usuário e senha.' });
    });

    test('deve retornar 401 se usuário ou senha estiverem incorretos', async () => {
      mockBancoSucesso([]); 

      const res = await request(app)
        .post('/api/login')
        .send({ username: 'errado@email.com', password: '123' });

      expect(res.statusCode).toBe(401);
      expect(res.body).toEqual({ erro: 'Usuário ou senha inválidos.' });
    });

    test('deve retornar 200, token e dados do usuário com credenciais válidas', async () => {
      const usuarioFake = {
        id_usuario: 1,
        nomePerfil: 'João Silva',
        email: 'joao@email.com',
      };
      mockBancoSucesso([usuarioFake]);

      const res = await request(app)
        .post('/api/login')
        .send({ username: 'joao@email.com', password: '123' });

      expect(res.statusCode).toBe(200);
      expect(res.body.mensagem).toBe('Login realizado com sucesso!');
      expect(res.body.token).toBeDefined();
      expect(res.body.usuario).toEqual(usuarioFake);
    });

    test('deve retornar 500 em caso de erro no banco', async () => {
      mockBancoErro('Falha no SQL');

      const res = await request(app)
        .post('/api/login')
        .send({ username: 'joao@email.com', password: '123' });

      expect(res.statusCode).toBe(500);
      expect(res.body).toEqual({ erro: 'Falha no SQL' });
    });
  });

  
  describe('POST /api/cadPF', () => {
    const payloadCadastro = {
      nome: 'Maria Souza',
      cpf: '123.456.789-00',
      dataNasc: '1995-05-10',
      telefone: '11999999999',
      email: 'maria@email.com',
      senha: 'senha123',
      cep: '01001-000',
      endereco: 'Praça da Sé',
      numero: '100',
      bairro: 'Sé',
      estado: 'SP',
      cidade: 'São Paulo',
      complemento: 'Apto 12',
    };

    test('deve cadastrar usuário e retornar 201', async () => {
      const retornoBanco = { id_usuario: 2, nome: 'Maria Souza' };
      mockBancoSucesso([retornoBanco]);

      const res = await request(app).post('/api/cadPF').send(payloadCadastro);

      expect(res.statusCode).toBe(201);
      expect(res.body).toEqual({
        MS: 'CADASTRADO',
        campos: retornoBanco,
      });
    });

    test('deve retornar 500 se ocorrer erro ao cadastrar', async () => {
      mockBancoErro('Erro ao inserir usuário');

      const res = await request(app).post('/api/cadPF').send(payloadCadastro);

      expect(res.statusCode).toBe(500);
      expect(res.body).toEqual({ erro: 'Erro ao inserir usuário' });
    });
  });

  
  describe('GET /api/infoUsuario', () => {
    test('deve retornar a lista de usuários quando autenticado', async () => {
      const listaFake = [
        { id_usuario: 1, nome: 'João Silva', email: 'joao@email.com', uf: 'SP' },
      ];
      mockBancoSucesso(listaFake);

      const res = await request(app)
        .get('/api/infoUsuario')
        .set('Authorization', `Bearer ${tokenValido}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual(listaFake);
    });

    test('deve retornar objeto de erro se o banco falhar', async () => {
      mockBancoErro('Erro na consulta');

      const res = await request(app)
        .get('/api/infoUsuario')
        .set('Authorization', `Bearer ${tokenValido}`);

      expect(res.body).toEqual({ erro: 'Erro na consulta' });
    });
  });

  
  describe('GET /api/usuarioSelecionado/:id', () => {
    test('deve retornar os dados do usuário pelo ID', async () => {
      const usuarioFake = [
        { nomePerfil: 'João Silva', email: 'joao@email.com', cep: '01001-000' },
      ];
      mockBancoSucesso(usuarioFake);

      const res = await request(app)
        .get('/api/usuarioSelecionado/1')
        .set('Authorization', `Bearer ${tokenValido}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ usuario: usuarioFake });
    });

    test('deve retornar 500 em caso de erro no banco', async () => {
      mockBancoErro('Erro ao buscar');

      const res = await request(app)
        .get('/api/usuarioSelecionado/1')
        .set('Authorization', `Bearer ${tokenValido}`);

      expect(res.statusCode).toBe(500);
      expect(res.body).toEqual({ erro: 'Erro ao buscar' });
    });
  });

  
  describe('PUT /api/atualizarUsuario/:id', () => {
    const payloadAtualizacao = {
      nome: 'João Atualizado',
      cpf: '123.456.789-00',
      dataNasc: '1990-01-01',
      telefone: '11988888888',
      email: 'joao@email.com',
      cep: '01001-000',
      endereco: 'Rua Nova',
      numero: '200',
      bairro: 'Centro',
      estado: 'SP',
      cidade: 'São Paulo',
      complemento: '',
    };

    test('deve atualizar usuário e retornar 200', async () => {
      const retornoAtualizado = {
        id_usuario: 1,
        nomePerfil: 'João Atualizado',
        email: 'joao@email.com',
      };
      mockBancoSucesso([retornoAtualizado]);

      const res = await request(app)
        .put('/api/atualizarUsuario/1')
        .set('Authorization', `Bearer ${tokenValido}`)
        .send(payloadAtualizacao);

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ campos: retornoAtualizado });
    });

    test('deve retornar 500 se falhar ao atualizar', async () => {
      mockBancoErro('Falha no UPDATE');

      const res = await request(app)
        .put('/api/atualizarUsuario/1')
        .set('Authorization', `Bearer ${tokenValido}`)
        .send(payloadAtualizacao);

      expect(res.statusCode).toBe(500);
      
      expect(res.body).toEqual({ Erro: 'Falha no UPDATE' });
    });
  });

  
  describe('DELETE /api/deletarUsuario/:id', () => {
    test('deve deletar usuário existente e retornar 200', async () => {
      mockBancoSucesso([{ id_usuario: 1 }]);

      const res = await request(app)
        .delete('/api/deletarUsuario/1')
        .set('Authorization', `Bearer ${tokenValido}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({
        mensagem: 'Deletado com sucesso!',
        id: 1,
      });
    });

    test('deve retornar 404 se nenhum usuário for encontrado', async () => {
      mockBancoSucesso([]);

      const res = await request(app)
        .delete('/api/deletarUsuario/999')
        .set('Authorization', `Bearer ${tokenValido}`);

      expect(res.statusCode).toBe(404);
      expect(res.body).toEqual({ mensagem: 'Nenhum usuário encontrado!' });
    });

    test('deve retornar 500 em caso de erro no banco', async () => {
      mockBancoErro('Erro ao deletar');

      const res = await request(app)
        .delete('/api/deletarUsuario/1')
        .set('Authorization', `Bearer ${tokenValido}`);

      expect(res.statusCode).toBe(500);
      expect(res.body).toEqual({ erro: 'Erro ao deletar' });
    });
  });
});