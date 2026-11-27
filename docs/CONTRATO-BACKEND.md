# Contrato de autenticação (backend real)

- `POST /api/v1/auth/login`
- Corpo: `{ "email": "...", "senha": "..." }`
- Resposta: `{ "accessToken": "...", "tokenType": "Bearer", "usuarioTipo": "ADMIN|CLIENTE|EQUIPE|PARTICIPANTE", "usuarioId": 1, "clienteId": null }`
- Status de usuário deve ser >= 1 (validação realizada no backend).
- O backend lê `Authorization: Bearer <token>` para rotas protegidas.

No Angular, a sessão é armazenada em `sessionStorage`, apenas para a aba atual, e os guards redirecionam cada perfil. Guards do frontend não substituem autorização do backend.

## Rotas

| Perfil | Página |
|---|---|
| ADMIN | `/admin` |
| CLIENTE | `/cliente` |
| EQUIPE | `/equipe` |
| PARTICIPANTE | `/participante` |

## Problemas comuns

- `401`: e-mail/senha incorretos ou usuário inativo/sem sessão válida.
- `403`: perfil não suportado ou ação não permitida no backend.
- `502/ECONNREFUSED` no proxy: Spring Boot não está ativo na porta 8080.
- Em produção, o proxy Angular CLI não funciona: configurar reverse proxy de `/api`.
