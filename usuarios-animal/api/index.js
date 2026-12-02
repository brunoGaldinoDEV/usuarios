require('dotenv').config();
const express = require('express');

const cors = require('cors');

const swaggerSpec = require('./swagger');

const bcrypt = require('bcryptjs');
const SALT_ROUNDS = 10;

const { sql, Conectar } = require('./database');

const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

const crypto = require('crypto');

const app = express();

// const port = 3010;

app.use(express.json());

app.use(cors());

const ID_KEY = crypto
    .createHash('sha256')
    .update(process.env.ID_SECRET || JWT_SECRET)
    .digest();

function criptografarId(id) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', ID_KEY, iv);
    const encrypted = Buffer.concat([cipher.update(String(id), 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, encrypted]).toString('base64url');
}

function descriptografarId(hash) {
    try {
        const buffer = Buffer.from(hash, 'base64url');
        const iv = buffer.subarray(0, 12);
        const tag = buffer.subarray(12, 28);
        const encrypted = buffer.subarray(28);

        const decipher = crypto.createDecipheriv('aes-256-gcm', ID_KEY, iv);
        decipher.setAuthTag(tag);
        const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
        const id = parseInt(decrypted.toString('utf8'), 10);

        return Number.isNaN(id) ? null : id;
    } catch {
        return null;
    }
}

function autenticarToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const partes = authHeader ? authHeader.split(' ') : [];
    const token = partes.length === 2 && partes[0] === 'Bearer' ? partes[1] : null;

    if (!token) {
        return res.status(401).json({ erro: 'Token não fornecido.' });
    }

    jwt.verify(token, JWT_SECRET, (err, payload) => {
        if (err) {
            return res.status(403).json({ erro: 'Token inválido ou expirado.' });
        }
        req.usuarioLogado = payload;
        return next();
    });
}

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
*     security: 
*         - bearerAuth: []  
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
*                     type: string
*                     description: ID criptografado do usuário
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
*       401:
*         description: Token não fornecido
*       403:
*         description: Token inválido ou expirado
 */
app.get('/api/infoUsuario', autenticarToken, async (req, res) => {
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

        const usuarios = resultado.recordset.map((u) => ({
            ...u,
            id_usuario: criptografarId(u.id_usuario)
        }));

        res.json(usuarios);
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
*                 email: joao@email.com
*                 telefone: "15999999999"
*                 cpf_cnpj: "123.456.789-00"
*                 data_nasc: "2000-01-01T00:00:00.000Z"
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

        const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);

        const cn = await Conectar();
        const campo = await cn.request()
            .input("nome", sql.VarChar(100), nome)
            .input("cpf", sql.VarChar(18), cpf)
            .input("dataNasc", sql.Date, dataNasc ? new Date(dataNasc) : null)
            .input("telefone", sql.VarChar(20), telefone)
            .input("email", sql.VarChar(100), email)
            .input("senha", sql.VarChar(255), senhaHash)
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
                OUTPUT
                    INSERTED.id_usuario,
                    INSERTED.nome,
                    INSERTED.email,
                    INSERTED.telefone,
                    INSERTED.cpf_cnpj,
                    INSERTED.data_nasc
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

        const usuarioCadastrado = campo.recordset[0];

        if (usuarioCadastrado) {
            usuarioCadastrado.id_usuario = criptografarId(usuarioCadastrado.id_usuario);
        }

        res.status(201).json({
            "MS": "CADASTRADO",
            "campos": usuarioCadastrado
        });
    }
    catch (e) {
        res.status(500).json({
            "erro": e.message
        })
    }
})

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
*               token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
*               usuario:
*                 id_usuario: "xYz123AbC456Def789Ghi"
*                 nomePerfil: João Silva
*                 email: joao@email.com
*       400:
*         description: Usuário ou senha não informados
*       401:
*         description: Usuário ou senha inválidos
*       500:
*         description: Erro interno no servidor
 */
app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ erro: 'Informe usuário e senha.' });
        }

        const cn = await Conectar();
        const resultado = await cn.request()
            .input('username', sql.VarChar(100), username)
            .query(`
        SELECT 
          u.id_usuario,
          u.nome AS nomePerfil,
          u.email,
          u.senha
        FROM dbo.USUARIO u
        WHERE u.email = @username OR u.cpf_cnpj = @username;
      `);

        const usuario = resultado.recordset[0];

        if (!usuario) {
            return res.status(401).json({ erro: 'Usuário ou senha inválidos.' });
        }

        const senhaValida = await bcrypt.compare(password, usuario.senha);

        if (!senhaValida) {
            return res.status(401).json({ erro: 'Usuário ou senha inválidos.' });
        }

        const idCriptografado = criptografarId(usuario.id_usuario);

        const payload = {
            id_usuario: idCriptografado,
            email: usuario.email
        };

        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });

        const { senha, ...usuarioSemSenha } = usuario;
        usuarioSemSenha.id_usuario = idCriptografado;

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            token,
            usuario: usuarioSemSenha
        });
    } catch (e) {
        console.error("Erro no login:", e.message);
        return res.status(500).json({ erro: e.message });
    }
});

/**
* @swagger
* /api/usuarioSelecionado/{id}:
*   get:
*     summary: Retorna os dados completos do usuário para preenchimento de formulário de edição
*     tags: [Usuários]
*     security: 
*         - bearerAuth: []
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: string
*         description: ID criptografado do usuário
*     responses:
*       200:
*         description: Dados carregados com sucesso
*       400:
*         description: ID de usuário inválido
*       401:
*         description: Token não fornecido
*       403:
*         description: Token inválido ou expirado
*       500:
*         description: Erro ao buscar usuário
 */
app.get("/api/usuarioSelecionado/:id", autenticarToken, async (req, res) => {
    try {
        const id = descriptografarId(req.params.id);

        if (!id) {
            return res.status(400).json({ erro: "ID de usuário inválido." });
        }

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
*     security: 
*         - bearerAuth: []
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: string
*         description: ID criptografado do usuário
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             $ref: '#/components/schemas/UsuarioAtualizacao'
*     responses:
*       200:
*         description: Usuário atualizado com sucesso
*         content:
*           application/json:
*             example:
*               campos:
*                 id_usuario: "xYz123AbC456Def789Ghi"
*                 nomePerfil: João Silva
*                 email: joao@email.com
*       400:
*         description: ID de usuário inválido
*       401:
*         description: Token não fornecido
*       403:
*         description: Token inválido ou expirado
*       500:
*         description: Erro ao atualizar usuário
 */
app.put("/api/atualizarUsuario/:id", autenticarToken, async (req, res) => {
    try {
        const id = descriptografarId(req.params.id);

        if (!id) {
            return res.status(400).json({ erro: "ID de usuário inválido." });
        }

        const {
            nome, cpf, dataNasc, telefone, email,
            cep, endereco, numero, bairro, estado, cidade, complemento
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
                SET nome = @nome, email = @email, telefone = @telefone,
                    cpf_cnpj = @cpf, data_nasc = @dataNasc
                WHERE id_usuario = @id;

                UPDATE dbo.ENDERECO 
                SET cep = @cep, logradouro = @endereco, numero = @numero,
                    complemento = @complemento, bairro = @bairro,
                    cidade = @cidade, uf = @estado
                WHERE id_usuario = @id;

                SELECT u.id_usuario, u.nome AS nomePerfil, u.email
                FROM dbo.USUARIO u
                WHERE u.id_usuario = @id;
            `);

        const usuarioAtualizado = campo.recordset[0];
        if (usuarioAtualizado) {
            usuarioAtualizado.id_usuario = req.params.id;
        }

        return res.status(200).json({ campos: usuarioAtualizado });
    } catch (e) {
        return res.status(500).json({ erro: e.message });
    }
});

/**
* @swagger
* /api/deletarUsuario/{id}:
*   delete:
*     summary: Remove o endereço e o cadastro de um usuário pelo ID
*     tags: [Usuários]
*     security: 
*         - bearerAuth: []
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: string
*         description: ID criptografado do usuário
*     responses:
*       200:
*         description: Usuário deletado com sucesso
*         content:
*           application/json:
*             example:
*               mensagem: Deletado com sucesso!
*               id: "xYz123AbC456Def789Ghi"
*       400:
*         description: ID de usuário inválido
*       401:
*         description: Token não fornecido
*       403:
*         description: Token inválido ou expirado
*       404:
*         description: Nenhum usuário encontrado com o ID informado
*       500:
*         description: Erro ao deletar usuário
 */
app.delete("/api/deletarUsuario/:id", autenticarToken, async (req, res) => {
    try {
        const id = descriptografarId(req.params.id);

        if (!id) {
            return res.status(400).json({ erro: "ID de usuário inválido." });
        }

        const cn = await Conectar();
        const resultado = await cn.request()
            .input('id', sql.Int, id)
            .query(`
                DELETE FROM dbo.ENDERECO
                WHERE id_usuario = @id;

                DELETE FROM dbo.USUARIO
                OUTPUT DELETED.id_usuario
                WHERE id_usuario = @id;
            `);

        if (resultado.recordset.length === 0) {
            return res.status(404).json({ mensagem: "Nenhum usuário encontrado!" });
        }

        return res.status(200).json({
            mensagem: "Deletado com sucesso!",
            id: req.params.id
        });
    } catch (e) {
        console.error("Erro ao deletar usuário:", e.message);
        return res.status(500).json({ erro: e.message });
    }
});

/**
 * @swagger
 * /api/formAdocao:
 *   post:
 *     summary: Registra um novo formulário de adoção vinculado ao usuário logado
 *     tags: [Formulários]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - Adotou
 *               - PossuiAnimais
 *               - PossuiCriancas
 *               - QND_Pessoas
 *               - Renda_Familiar
 *               - complemento
 *             properties:
 *               Adotou:
 *                 type: string
 *                 example: "Sim"
 *               QND_Adocoes:
 *                 type: integer
 *                 example: 1
 *               PossuiAnimais:
 *                 type: string
 *                 example: "Nao"
 *               QND_Animais:
 *                 type: integer
 *                 example: 0
 *               PossuiCriancas:
 *                 type: string
 *                 example: "Sim"
 *               QND_Criancas:
 *                 type: integer
 *                 example: 2
 *               QND_Pessoas:
 *                 type: integer
 *                 example: 4
 *               Renda_Familiar:
 *                 type: number
 *                 example: 3500.00
 *               complemento:
 *                 type: string
 *                 example: "Queremos um companheiro para a família."
 *     responses:
 *       201:
 *         description: Formulário de adoção cadastrado com sucesso
 *       400:
 *         description: Dados obrigatórios ausentes ou usuário inválido
 *       401:
 *         description: Token não fornecido
 *       403:
 *         description: Token inválido ou expirado
 *       500:
 *         description: Erro interno ao cadastrar formulário
 */
app.post('/api/formAdocao', autenticarToken, async (req, res) => {
    try {
        const idUsuario = descriptografarId(req.usuarioLogado.id_usuario);

        if (!idUsuario) {
            return res.status(400).json({ erro: 'ID de usuário inválido no token.' });
        }

        const {
            Adotou,
            QND_Adocoes,
            PossuiAnimais,
            QND_Animais,
            PossuiCriancas,
            QND_Criancas,
            QND_Pessoas,
            Renda_Familiar,
            complemento
        } = req.body;

        if (!Adotou || !PossuiAnimais || !PossuiCriancas || !Renda_Familiar || !complemento) {
            return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios.' });
        }

        const cn = await Conectar();
        const resultado = await cn.request()
            .input('id_usuario', sql.Int, idUsuario)
            .input('adotou', sql.VarChar(10), Adotou)
            .input('qnd_adocoes', sql.Int, Adotou === 'Sim' ? Number(QND_Adocoes || 0) : 0)
            .input('possui_animais', sql.VarChar(10), PossuiAnimais)
            .input('qnd_animais', sql.Int, PossuiAnimais === 'Sim' ? Number(QND_Animais || 0) : 0)
            .input('possui_criancas', sql.VarChar(10), PossuiCriancas)
            .input('qnd_criancas', sql.Int, PossuiCriancas === 'Sim' ? Number(QND_Criancas || 0) : 0)
            .input('qnd_pessoas', sql.Int, Number(QND_Pessoas || 0))
            .input('renda_familiar', sql.Decimal(10, 2), Number(Renda_Familiar))
            .input('motivo_adocao', sql.VarChar(sql.MAX), complemento)
            .query(`
                INSERT INTO dbo.FORM_ADOCAO (
                    id_usuario,
                    adotou,
                    qnd_adocoes,
                    possui_animais,
                    qnd_animais,
                    possui_criancas,
                    qnd_criancas,
                    qnd_pessoas,
                    renda_familiar,
                    motivo_adocao
                )
                OUTPUT INSERTED.*
                VALUES (
                    @id_usuario,
                    @adotou,
                    @qnd_adocoes,
                    @possui_animais,
                    @qnd_animais,
                    @possui_criancas,
                    @qnd_criancas,
                    @qnd_pessoas,
                    @renda_familiar,
                    @motivo_adocao
                );
            `);

        const formCadastrado = resultado.recordset[0];

        if (formCadastrado) {
            formCadastrado.id_form_adocao = criptografarId(formCadastrado.id_form_adocao);
            formCadastrado.id_usuario = req.usuarioLogado.id_usuario;
        }

        return res.status(201).json({
            mensagem: 'Formulário de adoção enviado com sucesso!',
            campos: formCadastrado
        });
    } catch (e) {
        console.error('Erro ao cadastrar formulário de adoção:', e.message);
        return res.status(500).json({ erro: e.message });
    }
});

/**
 * @swagger
 * /api/formFestaPijama:
 *   post:
 *     summary: Registra um novo formulário de Festa do Pijama vinculado ao usuário logado
 *     tags: [Formulários]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - residencia
 *               - residMuroTela
 *               - espacoExterno
 *               - outrasPessoas
 *               - criancaEmCasa
 *               - animalEmCasa
 *               - experienciaAnimalResgatado
 *               - perfilAnimalHospedar
 *               - tempoSozinho
 *             properties:
 *               residencia:
 *                 type: string
 *                 example: "Casa"
 *               residMuroTela:
 *                 type: string
 *                 example: "Sim"
 *               espacoExterno:
 *                 type: string
 *                 example: "Sim"
 *               outrasPessoas:
 *                 type: string
 *                 example: "Sim"
 *               todosDeAcordo:
 *                 type: string
 *                 example: "Sim"
 *               criancaEmCasa:
 *                 type: string
 *                 example: "Nao"
 *               idadeCriancas:
 *                 type: string
 *                 example: "5 e 8 anos"
 *               animalEmCasa:
 *                 type: string
 *                 example: "Sim"
 *               qtdAnimais:
 *                 type: integer
 *                 example: 1
 *               especie:
 *                 type: string
 *                 example: "Cachorro"
 *               vacinadoCastradoAnimal:
 *                 type: string
 *                 example: "Sim, ambos vacinados e castrados"
 *               experienciaAnimalResgatado:
 *                 type: string
 *                 example: "Sim"
 *               perfilAnimalHospedar:
 *                 type: string
 *                 example: "caoPequenoPorte"
 *               tempoSozinho:
 *                 type: string
 *                 example: "4 horas por dia"
 *     responses:
 *       201:
 *         description: Formulário de Festa do Pijama cadastrado com sucesso
 *       400:
 *         description: Dados obrigatórios ausentes ou usuário inválido
 *       401:
 *         description: Token não fornecido
 *       403:
 *         description: Token inválido ou expirado
 *       500:
 *         description: Erro interno ao cadastrar formulário
 */
app.post('/api/formFestaPijama', autenticarToken, async (req, res) => {
    try {
        const idUsuario = descriptografarId(req.usuarioLogado.id_usuario);

        if (!idUsuario) {
            return res.status(400).json({ erro: 'ID de usuário inválido no token.' });
        }

        const {
            residencia,
            residMuroTela,
            espacoExterno,
            outrasPessoas,
            todosDeAcordo,
            criancaEmCasa,
            idadeCriancas,
            animalEmCasa,
            qtdAnimais,
            especie,
            vacinadoCastradoAnimal,
            experienciaAnimalResgatado,
            perfilAnimalHospedar,
            tempoSozinho
        } = req.body;

        if (
            !residencia ||
            !residMuroTela ||
            !espacoExterno ||
            !outrasPessoas ||
            !criancaEmCasa ||
            !animalEmCasa ||
            !experienciaAnimalResgatado ||
            !perfilAnimalHospedar ||
            !tempoSozinho
        ) {
            return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios.' });
        }

        const cn = await Conectar();
        const resultado = await cn.request()
            .input('id_usuario', sql.Int, idUsuario)
            .input('residencia', sql.VarChar(30), residencia)
            .input('resid_muro_tela', sql.VarChar(10), residMuroTela)
            .input('espaco_externo', sql.VarChar(10), espacoExterno)
            .input('outras_pessoas', sql.VarChar(10), outrasPessoas)
            .input('todos_de_acordo', sql.VarChar(10), outrasPessoas === 'Sim' ? todosDeAcordo : null)
            .input('crianca_em_casa', sql.VarChar(10), criancaEmCasa)
            .input('idade_criancas', sql.VarChar(50), criancaEmCasa === 'Sim' ? idadeCriancas : null)
            .input('animal_em_casa', sql.VarChar(10), animalEmCasa)
            .input('qtd_animais', sql.Int, animalEmCasa === 'Sim' ? Number(qtdAnimais || 0) : null)
            .input('especie', sql.VarChar(100), animalEmCasa === 'Sim' ? especie : null)
            .input('vacinado_castrado_animal', sql.VarChar(100), animalEmCasa === 'Sim' ? vacinadoCastradoAnimal : null)
            .input('experiencia_animal_resgatado', sql.VarChar(10), experienciaAnimalResgatado)
            .input('perfil_animal_hospedar', sql.VarChar(60), perfilAnimalHospedar)
            .input('tempo_sozinho', sql.VarChar(100), tempoSozinho)
            .query(`
                INSERT INTO dbo.FORM_FESTA_PIJAMA (
                    id_usuario,
                    residencia,
                    resid_muro_tela,
                    espaco_externo,
                    outras_pessoas,
                    todos_de_acordo,
                    crianca_em_casa,
                    idade_criancas,
                    animal_em_casa,
                    qtd_animais,
                    especie,
                    vacinado_castrado_animal,
                    experiencia_animal_resgatado,
                    perfil_animal_hospedar,
                    tempo_sozinho
                )
                OUTPUT INSERTED.*
                VALUES (
                    @id_usuario,
                    @residencia,
                    @resid_muro_tela,
                    @espaco_externo,
                    @outras_pessoas,
                    @todos_de_acordo,
                    @crianca_em_casa,
                    @idade_criancas,
                    @animal_em_casa,
                    @qtd_animais,
                    @especie,
                    @vacinado_castrado_animal,
                    @experiencia_animal_resgatado,
                    @perfil_animal_hospedar,
                    @tempo_sozinho
                );
            `);

        const formCadastrado = resultado.recordset[0];

        if (formCadastrado) {
            formCadastrado.id_form_festa = criptografarId(formCadastrado.id_form_festa);
            formCadastrado.id_usuario = req.usuarioLogado.id_usuario;
        }

        return res.status(201).json({
            mensagem: 'Formulário de Festa do Pijama enviado com sucesso!',
            campos: formCadastrado
        });
    } catch (e) {
        console.error('Erro ao cadastrar formulário de Festa do Pijama:', e.message);
        return res.status(500).json({ erro: e.message });
    }
});

// app.listen(port, () => {
//     console.log(`servidor http://localhost:${port}`);
// })

module.exports = app;