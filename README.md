# Projeto FIC — Front-end

Painel administrativo em React + TypeScript + Tailwind que consome a API
NestJS do Projeto FIC (cadastro de usuarios, categorias e cursos, com
matricula de usuarios em cursos).

![Diagrama UML do dominio](./UML-FIC.png)

## Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Axios

## Como o "login" funciona

O backend não tem autenticação por senha: ele identifica quem está fazendo
a requisição pelo header `x-usuario-id` (ou por query/body/params com o
mesmo nome). Como definido no escopo deste front, **não existe tela de
login** — o painel sempre envia esse header fixo com o ID do usuário
administrador, configurado em `VITE_ADMIN_ID`.

Isso é suficiente para passar pelos guards do backend:

- `AdminGuard`: exige que o `usuarioId` identificado seja um usuário com
  `tipoAcesso = ADMIN` (usado em criar/editar/excluir categoria e excluir
  curso).
- `IdentifiedUserGuard`: exige apenas que o `usuarioId` exista (usado em
  matricular/cancelar matrícula) — o admin também atende a essa regra.

## Configuração

Copie o arquivo de exemplo e ajuste se necessário:

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:3000
VITE_ADMIN_ID=1
```

`VITE_ADMIN_ID=1` funciona com o seed padrão do backend (`Admin FIC`,
`admin@fic.local`, criado como o primeiro usuário). Se o seu banco tiver
um ID diferente para o admin, ajuste essa variável.

## CORS no backend

**Importante:** como o front roda em uma porta diferente da API (por
padrão `5173` do Vite contra `3000` do Nest), é preciso habilitar CORS no
backend, ou as chamadas serão bloqueadas pelo navegador. No `src/main.ts`
do backend, adicione:

```ts
const app = await NestFactory.create(AppModule);
app.enableCors(); // adicionar esta linha
```

## Rodando o projeto

```bash
npm install
npm run dev
```

Certifique-se de que o backend (Nest) está rodando em paralelo, por
padrão em `http://localhost:3000`.

## Build de produção

```bash
npm run build
npm run preview
```

## Estrutura

```
src/
  api/            # cliente axios + funções de chamada por entidade
  components/     # componentes de UI reutilizaveis (layout, modal, etc.)
  context/        # estado global (log de atividade, toasts)
  hooks/          # hooks compartilhados (acoes com log/toast, debounce)
  pages/          # paginas: visao geral, usuarios, categorias, cursos
```

## Funcionalidades

- **Usuários**: listar/buscar por nome, criar, editar, excluir, ver os
  cursos em que cada um está matriculado.
- **Categorias**: listar/buscar por nome, criar, editar, excluir, ver os
  cursos de cada categoria.
- **Cursos**: listar/buscar por título, criar, editar, excluir, matricular
  e cancelar matrícula de usuários.
- **Registro de atividade**: painel lateral (ícone de terminal no topo)
  que mostra, em tempo real, cada chamada feita à API — um espelho, no
  front, do middleware de log que o backend já usa nas rotas de curso.

## Publicando no Git

```bash
git init
git add .
git commit -m "Front-end do Projeto FIC"
git branch -M main
git remote add origin <url-do-seu-repositorio>
git push -u origin main
```
