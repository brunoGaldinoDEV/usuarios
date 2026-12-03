# Integrantes
BRUNO GALDINO DE ARRUDA, 3011392523002
THEO MARCHETTI BARCELOS, 3011392523030
GABRIELLA FERNANDA PIERAMI, 3011392513019
PAULO VITOR LEMES, 3011392523027

22

# 🐾 Bem-Estar Animal
Sistema web desenvolvido como Projeto Integrador do 3º semestre do curso de Desenvolvimento de Software Multiplataforma, com o objetivo de facilitar o gerenciamento de informações relacionadas aos animais e seus usuários.

A aplicação integra uma interface web, uma API REST e um banco de dados relacional, proporcionando o gerenciamento das informações de forma organizada e segura.

## 🎯 Objetivo do projeto

Desenvolver uma aplicação web para gerenciamento de informações de usuários e animais, aplicando conceitos de desenvolvimento web, integração entre Front-end e Back-end, persistência de dados, autenticação e segurança.

## 🚀 Tecnologias utilizadas

### Front-end
- **Next.js** – Framework baseado em React.
- **React** – Construção de interfaces.
- **TypeScript** – Tipagem e organização do código.
- **HTML5 e CSS3** – Estrutura e estilização.

### Back-end
- **Node.js** – Ambiente de execução JavaScript.
- **Express.js** – Desenvolvimento da API REST.
- **JWT (JSON Web Token)** – Autenticação e proteção de rotas.
- **Bcrypt.js** – Criptografia de senhas.
- **Swagger** – Documentação da API.
- **Resend** – Serviço de envio de e-mails para recuperação de senha.

### Banco de dados
- **Microsoft SQL Server** – Armazenamento e gerenciamento dos dados.
- **Azure SQL** – Hospedagem do banco de dados.

### Hospedagem
- **Vercel** – Hospedagem da aplicação.

## ⚙️ Funcionalidades

- Cadastro de usuários.
- Login e autenticação.
- Proteção de rotas utilizando JWT.
- Consulta de informações dos usuários.
- Atualização de dados cadastrais.
- Exclusão de usuários.
- Recuperação de senha por e-mail.
- Redefinição de senha por meio de link com token temporário.
- Integração com banco de dados SQL Server.

## 🏗️ Arquitetura da aplicação

A aplicação utiliza uma arquitetura dividida entre Front-end, API e banco de dados.

**Fluxo de comunicação:**

1. O usuário interage com a interface web.
2. O Front-end realiza requisições HTTP para a API.
3. A API processa as solicitações e executa as operações necessárias.
4. O banco de dados SQL Server armazena ou retorna as informações.
5. A API devolve uma resposta ao Front-end.

**Tecnologias do fluxo:**

- Front-end: Next.js e React.
- Back-end: Node.js e Express.js.
- Banco de dados: SQL Server.

## 🔐 Segurança

O projeto utiliza mecanismos de segurança para proteger as informações dos usuários:

- Autenticação com JWT.
- Proteção de rotas privadas.
- Armazenamento de senhas utilizando Bcrypt.
- Identificadores de usuários criptografados.
- Recuperação de senha com token temporário.
- Armazenamento do hash do token de recuperação no banco de dados.

## 📧 Recuperação de senha

O sistema prevê um fluxo de recuperação de senha por e-mail:

1. O usuário informa o e-mail cadastrado.
2. A API verifica a existência do usuário.
3. É gerado um token temporário.
4. O Resend realiza o envio do link de recuperação.
5. O usuário acessa o link e informa uma nova senha.
6. A API valida o token e atualiza a senha no banco de dados.

## 📚 Documentação da API

A documentação dos endpoints é disponibilizada por meio do Swagger.

- **Swagger UI:** `/api/docs`
- **Especificação JSON:** `/api/swagger.json`

## 🌐 Aplicação hospedada

- **Aplicação:** https://usuarios-omega.vercel.app
- **Repositório GitHub:** [Adicionar link do repositório]
- **API pública:** [Adicionar link público da API, se disponibilizado separadamente]

## 🛠️ Configuração e execução local

### Pré-requisitos

- Node.js instalado.
- npm instalado.
- Microsoft SQL Server ou Azure SQL configurado.
- Acesso às credenciais do banco de dados.

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
```

### 2. Acessar a pasta do projeto

```bash
cd usuarios-animal
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar as variáveis de ambiente

Configure as variáveis necessárias no ambiente de execução:

```env
DB_USER=
DB_PASSWORD=
DB_SERVER=
DATABASE=

JWT_SECRET=
ID_SECRET=

RESEND_API_KEY=
EMAIL_FROM=
APP_URL=
```

**Importante:** não compartilhe ou publique chaves privadas, senhas ou credenciais do banco de dados.

### 5. Executar o projeto

Utilize os scripts definidos no `package.json` para iniciar o Front-end e a API.

## 🧪 Testes

O projeto prevê a utilização do Jest para a realização de testes unitários, conforme os requisitos do Projeto Integrador.

## 👥 Integrantes

- [Nome completo do integrante 1]
- [Nome completo do integrante 2]
- [Nome completo do integrante 3]
- [Nome completo do integrante 4]

## 🎓 Informações acadêmicas

**Instituição:** Faculdade de Tecnologia (Fatec)

**Curso:** Desenvolvimento de Software Multiplataforma

**Disciplina:** Desenvolvimento Web III

**Projeto:** Projeto Integrador – Bem-Estar Animal

**Semestre:** 3º semestre

---

Desenvolvido como parte das atividades acadêmicas do curso de Desenvolvimento de Software Multiplataforma.