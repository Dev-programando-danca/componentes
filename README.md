# Sinergia Frontend — Angular 21

Base acadêmica para os estudantes do Projeto Integrador 3 / Laboratório de Práticas Profissionais. **Implementado somente:** página inicial pública, tela de login real e páginas iniciais dos quatro perfis. Os demais recursos são reservados aos alunos.

## Stack
- Angular **21.2.x** (standalone, roteamento lazy, Signals e Reactive Forms)
- Bootstrap 5 (CSS local em `node_modules`)
- Tailwind CSS 4 (PostCSS, tema + utilitários em `src/styles.css`, sem Preflight para evitar sobrescrever Bootstrap)
- TypeScript 5.9

## Pré-requisitos
- **Node 22.22.3+**, ou Node 24.15+, conforme matriz de suporte oficial Angular 21.0.
- npm que acompanha a instalação do Node.js (não é necessário instalar uma versão global específica)
- Backend Java Spring Boot Sinergia executando em `http://localhost:8080`
- Usuário ativo com senha BCrypt e `usuario_tipo`: `ADMIN`, `CLIENTE`, `EQUIPE` ou `PARTICIPANTE`

## Execução
Confira primeiro `node -v` (esperado: `v24.13.0`) e `npm -v`. Execute os comandos na pasta que contém o `package.json`.
```bash
npm install
npm start
```
Abra `http://localhost:4200`.

A execução usa `proxy.conf.json`, encaminhando chamadas `/api` para `http://localhost:8080`. **Não há dados fictícios nem login simulado**. Para validar o fluxo, o backend e o banco devem estar disponíveis.

Antes de iniciar o backend, valide a estrutura com `npm run check:structure` (não requer instalar bibliotecas).

## Funcionamento
1. `/` exibe página pública e botão Entrar.
2. `/login` envia POST `/api/v1/auth/login` com e-mail e senha.
3. Resposta real do backend é armazenada em `sessionStorage` (somente aba atual).
4. Redirecionamento por `usuarioTipo`:
   - `ADMIN` -> `/admin`
   - `CLIENTE` -> `/cliente`
   - `EQUIPE` -> `/equipe`
   - `PARTICIPANTE` -> `/participante`
5. Guards de autenticação/perfil impedem a navegação comum para páginas de outros perfis; o **backend** continua sendo o responsável final pela autorização.
6. O interceptor anexa Bearer token às próximas chamadas para `/api/v1/*` (exceto login) e limpa sessão quando recebe 401.

## Estrutura
```
src/app/
├── core/
│   ├── guards/
│   ├── interceptors/
│   ├── models/
│   └── services/
├── shared/layouts/
├── features/
│   ├── public/home/          # implementado
│   ├── auth/login/           # implementado
│   ├── auth/redirect/        # implementado
│   ├── dashboard/            # quatro painéis iniciais implementados
│   ├── clientes/             # reservado aos alunos
│   ├── projetos/             # reservado aos alunos
│   ├── pesquisas/            # reservado aos alunos
│   └── ...                   # demais módulos reservados
├── app.config.ts
└── app.routes.ts
```

## Observações de segurança
- `sessionStorage` torna o exemplo simples e reduz a persistência entre sessões, mas tokens no browser continuam vulneráveis a XSS. Para produção, avaliar fluxo com cookies HttpOnly, CSP, expiração e renovação de sessão.
- Os guards não substituem as regras de autorização do Spring Security nem a filtragem por `cliente_id`.
- Não publicar URLs, senhas ou segredos do backend no frontend.
- `proxy.conf.json` é **somente para desenvolvimento**; em produção configurar o servidor para encaminhar `/api` ao backend HTTPS.
- Não inclui telas de cadastro de usuário nem recuperação de senha, pois estão fora do escopo solicitado.

## Tailwind + Bootstrap
As duas bibliotecas estão em `package.json`, e os estilos são importados localmente. Há conflito potencial entre classes globais de frameworks; usar Bootstrap preferencialmente em componentes de formulário e layout e Tailwind para utilitários pontuais. A identidade visual definitiva cabe à equipe.

## Antes de entregar aos alunos
- Executar `npm install`, `npm run build` e `npm start` com Node compatível.
- Testar com quatro contas reais, uma de cada perfil.
- Seguir `docs/GUIA-ALUNOS.md` e `docs/CONTRATO-BACKEND.md`.

**Limitação da entrega:** o código-fonte e arquivos de configuração são fornecidos sem `node_modules` (padrão de projetos npm). Instale as dependências com `npm install`. O build não foi executado neste ambiente caso ele não disponha do Node exigido e acesso ao registro npm.

## Sobre Angular 22 e Node 24.13.0
A matriz oficial do Angular exige Node **24.15.0 ou superior** para Angular 22; esta distribuição usa Angular **21.2.x** para respeitar a versão Node **24.13.0** informada. Para adotar Angular 22 no futuro, será necessário atualizar o Node. Consulte https://angular.dev/reference/versions.

## Diagnóstico de erros
Se você tentou instalar as dependências da edição Angular 22 nesta mesma pasta, remova `node_modules` e `package-lock.json` antigos antes de `npm install`. No Windows CMD: `rmdir /s /q node_modules` e `del package-lock.json` (somente se existirem). Não execute `npm install -g npm@...` para iniciar o projeto.
