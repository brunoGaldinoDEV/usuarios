const express = require('express');

const cors = require('cors');

const swaggerSpec = require('./swagger');

const { sql, Conectar } = require('./database');

const app = express();

// const port = 3010;

app.use(express.json());

app.use(cors());

app.get('/api/swagger.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.get('/api/docs', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8" />
      <title>Documentação da API - Swagger UI</title>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css" />
    </head>
    <body>
      <div id="swagger-ui"></div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.js"></script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-standalone-preset.js"></script>
      <script>
        window.onload = () => {
          SwaggerUIBundle({
            url: '/api/swagger.json',
            dom_id: '#swagger-ui',
            presets: [
              SwaggerUIBundle.presets.apis,
              SwaggerUIStandalonePreset
            ],
            layout: "BaseLayout"
          });
        };
      </script>
    </body>
    </html>
  `);
});

/**
 * @swagger
 * /api/infoUsuario:
 *   get:
 *     summary: Lista todos os usuários e seus endereços
 *     tags: [Usuários]
 *     responses:
 *       200:
 *         description: Lista de usuários retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id_usuario:
 *                     type: integer
 *                   nome:
 *                     type: string
 *                   email:
 *                     type: string
 *                   cep:
 *                     type: string
 *                   logradouro:
 *                     type: string
 *                   numero:
 *                     type: string
 *                   complemento:
 *                     type: string
 *                   bairro:
 *                     type: string
 *                   cidade:
 *                     type: string
 *                   uf:
 *                     type: string
 */
app.get('/api/infoUsuario', async (req, res) => {
    try {
        const cn = await Conectar();
        const resultado = await cn
            .request()
            .query(
                `
            SELECT
                u.id_usuario,
                u.nome,
                u.email,
                e.cep,
                e.logradouro,
                e.numero,
                e.complemento,
                e.bairro,
                e.cidade,
                e.uf
            FROM dbo.USUARIO u
                INNER JOIN dbo.ENDERECO e ON u.id_usuario = e.id_usuario;
            `
            );
        res.json(
            resultado.recordset
        );
    } catch (e) {
        res.json({ 'erro': e.message })
    }
})

/**
 * @swagger
 * /api/cadPF:
 *   post:
 *     summary: Cadastra um novo usuário (Pessoa Física) e seu endereço
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UsuarioCadastro'
 *     responses:
 *       201:
 *         description: Usuário cadastrado com sucesso
 *         content:
 *           application/json:
 *             example:
 *               MS: CADASTRADO
 *               campos:
 *                 id_usuario: 1
 *                 nome: João Silva
 *       500:
 *         description: Erro interno ao cadastrar usuário
 */
app.post('/api/cadPF', async (req, res) => {
    try {
        const nome = req.body.nome;
        const cpf = req.body.cpf;
        const dataNasc = req.body.dataNasc;
        const telefone = req.body.telefone;
        const email = req.body.email;
        const senha = req.body.senha;
        const cep = req.body.cep;
        const endereco = req.body.endereco;
        const numero = req.body.numero;
        const bairro = req.body.bairro;
        const estado = req.body.estado;
        const cidade = req.body.cidade;
        const complemento = req.body.complemento;

        const cn = await Conectar();
        const campo = await cn.request()
            .input("nome", sql.VarChar(100), nome)
            .input("cpf", sql.VarChar(18), cpf)
            .input("dataNasc", sql.Date, dataNasc ? new Date(dataNasc) : null)
            .input("telefone", sql.VarChar(20), telefone)
            .input("email", sql.VarChar(100), email)
            .input("senha", sql.VarChar(255), senha)
            .input("cep", sql.VarChar(10), cep)
            .input("endereco", sql.VarChar(120), endereco)
            .input("numero", sql.VarChar(10), numero)
            .input("bairro", sql.VarChar(60), bairro)
            .input("estado", sql.Char(2), estado)
            .input("cidade", sql.VarChar(60), cidade)
            .input("complemento", sql.VarChar(60), complemento)
            .query(
                `

                DECLARE @idUsuario INT;

                INSERT INTO USUARIO(
                    nome,
                    email,
                    telefone,
                    senha,
                    cpf_cnpj,
                    data_nasc
                )
                OUTPUT INSERTED.*
                VALUES(
                    @nome,
                    @email,
                    @telefone,
                    @senha,
                    @cpf,
                    @dataNasc
                );

                SET @idUsuario = SCOPE_IDENTITY();
                
                INSERT INTO ENDERECO(
                    id_usuario,
                    cep,
                    logradouro,
                    numero,
                    complemento,
                    bairro,
                    cidade,
                    uf
                ) 
                OUTPUT INSERTED.*
                VALUES(
                    @idUsuario,
                    @cep,
                    @endereco,
                    @numero,
                    @complemento,
                    @bairro,
                    @cidade,
                    @estado
                );
                `
            )

        res.status(201).json({
            "MS": "CADASTRADO",
            "campos": campo.recordset[0]
        })
    }
    catch (e) {
        res.status(500).json({
            "erro": e.message
        })
    }
})

/**
 * @swagger
 * /api/usuarioSelecionado/{id}:
 *   get:
 *     summary: Busca os dados de perfil de um usuário específico pelo ID
 *     tags: [Usuários]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID numérico do usuário
 *     responses:
 *       200:
 *         description: Dados do usuário encontrado
 *       500:
 *         description: Erro no servidor ao buscar usuário
 */
app.get("/api/usuarioSelecionado/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        const cn = await Conectar();
        const resultado = await cn.request()
            .input('id', sql.Int, id)
            .query(`
                SELECT 
                    u.nome AS nomePerfil,
                    u.email,
                    u.senha,
                    e.cep,
                    e.logradouro AS endereco,
                    e.numero,
                    e.complemento,
                    e.bairro,
                    e.cidade,
                    e.uf AS estado
                FROM dbo.USUARIO u 
                LEFT JOIN dbo.ENDERECO e ON u.id_usuario = e.id_usuario
                WHERE u.id_usuario = @id
            `);

        return res.status(200).json({ usuario: resultado.recordset });
    } catch (e) {
        console.error("Erro ao buscar usuário:", e.message);
        return res.status(500).json({ erro: e.message });
    }
});

/**
 * @swagger
 * /api/login:
 *   post:
 *     summary: Autentica um usuário por e-mail ou CPF e senha
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *         content:
 *           application/json:
 *             example:
 *               mensagem: Login realizado com sucesso!
 *               usuario:
 *                 id_usuario: 1
 *                 nomePerfil: João Silva
 *                 email: joao@email.com
 *       401:
 *         description: Usuário ou senha inválidos
 *       500:
 *         description: Erro interno no servidor
 */
app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        const cn = await Conectar();
        const resultado = await cn.request()
            .input('username', sql.VarChar(100), username)
            .input('password', sql.VarChar(255), password)
            .query(`
                SELECT 
                    u.id_usuario,
                    u.nome AS nomePerfil,
                    u.email
                FROM dbo.USUARIO u
                WHERE (u.email = @username OR u.cpf_cnpj = @username)
                  AND u.senha = @password;
            `);

        const usuario = resultado.recordset[0];

        if (!usuario) {
            return res.status(401).json({ erro: 'Usuário ou senha inválidos.' });
        }

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            usuario
        });
    } catch (e) {
        console.error("Erro no login:", e.message);
        return res.status(500).json({ erro: e.message });
    }
});

/**
 * @swagger
 * /api/usuarioModoEdicao/{id}:
 *   get:
 *     summary: Retorna os dados completos do usuário para preenchimento de formulário de edição
 *     tags: [Usuários]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID numérico do usuário
 *     responses:
 *       200:
 *         description: Dados carregados com sucesso
 *       500:
 *         description: Erro ao buscar usuário
 */
app.get("/api/usuarioModoEdicao/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        const cn = await Conectar();
        const resultado = await cn.request()
            .input('id', sql.Int, id)
            .query(`
                SELECT 
                    u.nome AS nomePerfil,
                    u.email,
                    u.telefone,
                    u.cpf_cnpj,
                    u.data_nasc,
                    e.cep,
                    e.logradouro AS endereco,
                    e.numero,
                    e.complemento,
                    e.bairro,
                    e.cidade,
                    e.uf AS estado
                FROM dbo.USUARIO u 
                LEFT JOIN dbo.ENDERECO e ON u.id_usuario = e.id_usuario
                WHERE u.id_usuario = @id
            `);

        return res.status(200).json({ usuario: resultado.recordset });
    } catch (e) {
        console.error("Erro ao buscar usuário:", e.message);
        return res.status(500).json({ erro: e.message });
    }
});

/**
 * @swagger
 * /api/atualizarUsuario/{id}:
 *   put:
 *     summary: Atualiza os dados cadastrais e o endereço de um usuário
 *     tags: [Usuários]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID numérico do usuário
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UsuarioAtualizacao'
 *     responses:
 *       200:
 *         description: Usuário atualizado com sucesso
 *       500:
 *         description: Erro ao atualizar usuário
 */
app.put("/api/atualizarUsuario/:id", async (req, res) => {
    try {
        await Conectar();

        const id = parseInt(req.params.id);

        const {
            nome,
            cpf,
            dataNasc,
            telefone,
            email,
            cep,
            endereco,
            numero,
            bairro,
            estado,
            cidade,
            complemento
        } = req.body;

        const cn = await Conectar();
        const campo = await cn.request()
            .input("id", sql.Int, id)
            .input("nome", sql.VarChar(100), nome)
            .input("cpf", sql.VarChar(18), cpf)
            .input("dataNasc", sql.Date, dataNasc ? new Date(dataNasc) : null)
            .input("telefone", sql.VarChar(20), telefone)
            .input("email", sql.VarChar(100), email)
            .input("cep", sql.VarChar(10), cep)
            .input("endereco", sql.VarChar(120), endereco)
            .input("numero", sql.VarChar(10), numero)
            .input("bairro", sql.VarChar(60), bairro)
            .input("estado", sql.Char(2), estado)
            .input("cidade", sql.VarChar(60), cidade)
            .input("complemento", sql.VarChar(60), complemento)
            .query(`
                UPDATE dbo.USUARIO
                    SET
                        nome = @nome,
                        email = @email,
                        telefone = @telefone,
                        cpf_cnpj = @cpf,
                        data_nasc = @dataNasc
                WHERE id_usuario = @id;

                UPDATE dbo.ENDERECO 
                    SET
                        cep = @cep,
                        logradouro = @endereco,
                        numero = @numero,
                        complemento = @complemento,
                        bairro = @bairro,
                        cidade = @cidade,
                        uf = @estado
                WHERE id_usuario = @id;

                SELECT 
                    u.id_usuario,
                    u.nome AS nomePerfil,
                    u.email
                FROM dbo.USUARIO u
                WHERE u.id_usuario = @id;
            `);

            return res.status(200).json({
                "campos": campo.recordset[0]
            });
    } catch (e) {
        return res.status(500).json({
            "Erro": e.message
        })
    }
});

/**
 * @swagger
 * /api/deletarUsuario/{id}:
 *   delete:
 *     summary: Remove o endereço e o cadastro de um usuário pelo ID
 *     tags: [Usuários]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID numérico do usuário
 *     responses:
 *       200:
 *         description: Usuário deletado com sucesso
 *         content:
 *           application/json:
 *             example:
 *               mensagem: Deletado com sucesso!
 *               id: 1
 *       404:
 *         description: Nenhum usuário encontrado com o ID informado
 *       500:
 *         description: Erro ao deletar usuário
 */
app.delete("/api/deletarUsuario/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        const cn = await Conectar();
        const resultado = await cn.request()
            .input('id', sql.Int, id)
            .query(`
                DELETE FROM dbo.ENDERECO
                WHERE id_usuario = @id;

                DELETE FROM dbo.USUARIO
                OUTPUT DELETED.*
                WHERE id_usuario = @id;
            `);

        if (resultado.recordset.length === 0) {
            return res.status(404).json({ mensagem: "Nenhum usuário encontrado!" });
        }

        return res.status(200).json({
            mensagem: "Deletado com sucesso!",
            id: id
        });
    } catch (e) {
        console.error("Erro ao deletar usuário:", e.message);
        return res.status(500).json({ erro: e.message });
    }
});


// app.listen(port, () => {
//     console.log(`servidor http://localhost:${port}`);
// })

module.exports = app;