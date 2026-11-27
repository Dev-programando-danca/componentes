export type UserRole = 'ADMIN' | 'CLIENTE' | 'EQUIPE' | 'PARTICIPANTE';

export interface LoginRequest {
  email: string;
  senha: string;
}

// Contrato REAL: AuthController.Token do sinergia-backend.
export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  usuarioTipo: string;
  usuarioId: number;
  clienteId: number | null;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  usuarioTipo: UserRole;
  usuarioId: number;
  clienteId: number | null;
}

export const ROLES: readonly UserRole[] = ['ADMIN', 'CLIENTE', 'EQUIPE', 'PARTICIPANTE'];
export function isUserRole(value: string): value is UserRole {
  return ROLES.includes(value as UserRole);
}

export const HOME_BY_ROLE: Record<UserRole, string> = {
  ADMIN: '/admin',
  CLIENTE: '/cliente',
  EQUIPE: '/equipe',
  PARTICIPANTE: '/participante'
};
