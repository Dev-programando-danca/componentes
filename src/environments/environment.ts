// Em desenvolvimento, o proxy.conf.json envia /api para http://localhost:8080.
// Em produção, configure o servidor/reverse proxy para encaminhar /api ao backend.
export const environment = { production: false, apiBaseUrl: 'http://academico3.rj.senac.br/sinergia-backend/api/v1' } as const;
