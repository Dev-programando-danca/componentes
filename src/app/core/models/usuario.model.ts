import { UserRole } from "./auth.model";
export interface Usuario {
  id: number;
  nome: string;
  cpf: string | null;
  tipo: UserRole;
  email: string;
  permissaoCliente: number | null;
  permissaoEquipe: number | null;
  permissaoParticipante: number | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  pais: string | null;
  faixaEtaria: number | null;
  status: number;
  clienteId: number | null;
}
export type UsuarioCriacao = Pick<
  Usuario,
  "nome" | "cpf" | "tipo" | "email" | "clienteId"
> & { senha: string };
export type UsuarioEdicao = Omit<Usuario, "id" | "status">;
export type Perfil = Pick<
  Usuario,
  | "id"
  | "nome"
  | "email"
  | "cpf"
  | "tipo"
  | "clienteId"
  | "bairro"
  | "cidade"
  | "estado"
  | "pais"
  | "faixaEtaria"
  | "status"
>;
export type PerfilEdicao = Pick<
  Perfil,
  | "nome"
  | "email"
  | "cpf"
  | "bairro"
  | "cidade"
  | "estado"
  | "pais"
  | "faixaEtaria"
>;
