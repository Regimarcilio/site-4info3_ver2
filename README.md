# site-4info3 — front do painel

Front-end estático (HTML + CSS + JavaScript puro, sem build) para consumir a API
`Projeto-APIs-CRUD`: login com JWT e painel com CRUD completo de **veículos** e
**usuários**.

> Não usa framework nem bundler: são apenas arquivos estáticos servidos por
> qualquer servidor HTTP. Basta abrir e usar.

---

## Requisitos

- Backend rodando (por padrão em `http://localhost:3000`)
- Um usuário cadastrado na coleção `Usuarios` do MongoDB

O login do painel **não** usa as credenciais do MongoDB. Ele autentica contra a
coleção `Usuarios` (e-mail + hash bcrypt). As credenciais do `.env` servem
apenas para o backend conectar no banco.

---

## Como rodar

Na raiz deste repositório:

```bash
python3 -m http.server 5500
# ou
npx serve -l 5500
```

Depois abra <http://localhost:5500>.

> Evite abrir o `index.html` com `file://`: o navegador bloqueia as chamadas
> para a API nesse modo.

---

## Primeiro acesso (bootstrap do admin)

A API só deixa um **admin** criar usuários, então o primeiro admin precisa ser
gravado direto no banco. No repositório do backend existe o script:

```bash
node scripts/criar-admin.mjs --email admin@4info3.com --senha admin123 --nome Administrador
```

Ele lê `MONGODB_URI` do `.env` e cria (ou redefine) o usuário admin. Depois é só
entrar no painel com esse e-mail e senha.

---

## Configuração da API

O endereço padrão é `http://localhost:3000`. Para apontar para outro backend,
use **Configurações da API** na tela de login (o valor fica salvo no
`localStorage` do navegador).

Também é possível trocar direto no console:

```js
localStorage.setItem('garagem.apiBase', 'https://minha-api.com');
```

---

## O que o painel faz

### Login
- Autenticação via `POST /login`, token JWT guardado no `localStorage`.
- Validação de campos, mensagens de erro da API, mostrar/ocultar senha,
  "lembrar meu e-mail" e teste de conexão com o backend.
- Sessão expirada (token de 1h) derruba o usuário com aviso.

### Garagem (`/garagem`) — CRUD de veículos
- Listagem com busca (marca, modelo, placa, cor), ordenação e indicadores
  (total, marcas, valor do estoque).
- Criar, editar e excluir com modal + confirmação.
- Estados de carregamento, vazio e erro de conexão.
- Preço formatado em BRL; placa em maiúsculas.

### Usuários (`/usuarios`) — CRUD de usuários (somente admin)
- Listagem com busca, ordenação, indicadores e badges de perfil/status.
- Criar (senha com hash no backend), editar, ativar/desativar e excluir.
- Proteções na interface: não é possível desativar/excluir a própria conta.
- Ao alterar o próprio e-mail, a sessão é encerrada (o token carrega o e-mail).

### Meu perfil (`/perfil`)
- Carrega o próprio usuário via `GET /usuarios/:id`.
- Atualiza nome e e-mail e permite trocar a senha.
- Mostra perfil, status, identificador e validade da sessão.

---

## Endpoints consumidos

| Tela | Método | Rota |
|---|---|---|
| Login | POST | `/login` |
| Garagem | GET | `/garagem` |
| Garagem | POST | `/garagem` |
| Garagem | PUT / DELETE | `/garagem/:id` |
| Usuários | GET | `/usuarios` |
| Usuários | POST | `/usuarios` |
| Usuários | PUT / DELETE | `/usuarios/:id` |
| Usuários | PATCH | `/usuarios/desativar/:id` |
| Usuários | PATCH | `/usuarios/ativar/:id` |

Todas as rotas (exceto `/login`) exigem `Authorization: Bearer <token>`.

---

## Estrutura

```
.
├── index.html            # ponto de entrada
├── css/style.css         # design system e layout responsivo
└── js/
    ├── app.js            # shell do painel, rotas por hash e sessão
    ├── api.js            # cliente HTTP da API + tratamento de erros
    ├── auth.js           # leitura do JWT (id, e-mail, admin, expiração)
    ├── config.js         # endereço da API
    ├── ui.js             # ícones, toasts, modais, campos, formatadores
    └── views/
        ├── login.js
        ├── garage.js
        ├── users.js
        └── profile.js
```

---

## Detalhes e limitações conhecidas

- **Roteamento por hash** (`#/garagem`, `#/usuarios`, `#/perfil`): funciona em
  qualquer hospedagem estática, sem regras de rewrite no servidor.
- **CORS**: o backend precisa liberar a origem do front (já habilitado no
  `server.js` via `cors()`).
- **Campos vazios**: a API remove o campo do documento quando recebe string
  vazia. Na edição, deixar um campo em branco apaga aquele valor — está avisado
  no próprio formulário.
- **Token de 1 hora**, sem refresh: ao expirar, o painel volta para o login.
- **Senhas**: só são enviadas em texto sobre HTTPS em produção; neste projeto
  acadêmico o backend roda em HTTP local.
- Nenhum dado é enviado para fora além das chamadas à API configurada. A única
  dependência externa é a fonte Inter (Google Fonts), com fallback para a fonte
  do sistema.

---

## Deploy

Como é estático, funciona em GitHub Pages, Netlify, Vercel ou qualquer CDN.
Lembre de configurar a URL da API em **Configurações da API** e liberar o CORS
do backend para o domínio publicado.
