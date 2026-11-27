# Guia para os estudantes — Sinergia

1. Abrir a aplicação e reconhecer as rotas públicas e restritas.
2. Ler `core/models/auth.model.ts`, `auth.service.ts`, guards e interceptor.
3. Escolher um domínio em `features/`, por exemplo `projetos`.
4. Criar componente standalone, serviço HTTP tipado e interface DTO; usar `environment.apiBaseUrl`.
5. Definir com a equipe o layout e registrar as rotas lazy.
6. Testar permissões no backend: ocultar botão no Angular não é segurança.

## Convenções
- Arquivos e diretórios em kebab-case.
- Tipos explícitos e Reactive Forms com validação.
- `core/` apenas para infraestrutura compartilhada; `shared/` para UI reutilizável.
- Não guardar credenciais no repositório.
- Sempre considerar `status = -1` como exclusão lógica do backend; não fazer exclusão física.
- Não enviar `usuarioId` em respostas de pesquisas: o backend identifica o autor pelo JWT.
- Não fazer chamadas HTTP diretamente nos templates.
