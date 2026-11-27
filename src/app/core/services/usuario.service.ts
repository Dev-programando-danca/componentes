import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Perfil, PerfilEdicao, Usuario, UsuarioCriacao, UsuarioEdicao } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}`;
  meuPerfil() { return this.http.get<Perfil>(`${this.base}/me/perfil`); }
  salvarPerfil(dados: PerfilEdicao) { return this.http.put<Perfil>(`${this.base}/me/perfil`, dados); }
  alterarMinhaSenha(senhaAtual: string, novaSenha: string) {
    return this.http.put<void>(`${this.base}/me/perfil/senha`, { senhaAtual, novaSenha });
  }
  listar() { return this.http.get<Usuario[]>(`${this.base}/usuario`); }
  cadastrar(dados: UsuarioCriacao) { return this.http.post<Usuario>(`${this.base}/usuario`, dados); }
  atualizar(id: number, dados: UsuarioEdicao) { return this.http.put<Usuario>(`${this.base}/usuario/${id}`, dados); }
  alterarStatus(id: number, status: number) { return this.http.patch<Usuario>(`${this.base}/usuario/${id}/status`, { status }); }
  redefinirSenha(id: number, senha: string) { return this.http.patch<void>(`${this.base}/usuario/${id}/senha`, { senha }); }
  excluir(id: number) { return this.http.delete<void>(`${this.base}/usuario/${id}`); }
}
