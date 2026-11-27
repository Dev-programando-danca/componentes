import { Component, input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard-shell',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-vh-100">
      <header class="bg-white border-bottom">
        <nav class="container py-3 d-flex justify-content-between align-items-center gap-3" aria-label="Navegação do painel">
          <a routerLink="/" class="text-brand fw-bold fs-4">SINERGIA</a>
          <div class="d-flex align-items-center gap-3">
            <a routerLink="/perfil" class="btn btn-outline-primary btn-sm">Meu perfil</a>
            @if (auth.role() === 'ADMIN') { <a routerLink="/admin/usuarios" class="btn btn-outline-primary btn-sm">Gerenciar usuários</a> }
            <span class="small text-secondary d-none d-sm-inline">Perfil: {{ auth.role() }}</span>
            <button type="button" class="btn btn-outline-secondary btn-sm" (click)="auth.logout()">Sair</button>
          </div>
        </nav>
      </header>
      <main class="container py-5">
        <p class="text-uppercase small fw-semibold text-secondary mb-2">Área restrita • {{ profile() }}</p>
        <h1 class="display-6 fw-bold text-brand mb-3">{{ title() }}</h1>
        <p class="text-secondary mb-4">{{ description() }}</p>
        <section class="surface p-4 p-md-5 shadow-sm">
          <h2 class="h5 fw-bold mb-3">Ambiente preparado para desenvolvimento</h2>
          <p class="mb-3">O login e o redirecionamento por perfil estão concluídos. As funcionalidades específicas serão implementadas pelos alunos.</p>
          <p class="small text-secondary mb-1">Identificador do usuário: <strong>{{ auth.session()?.usuarioId }}</strong></p>
          @if (auth.session()?.clienteId !== null) {
            <p class="small text-secondary mb-0">Identificador do cliente: <strong>{{ auth.session()?.clienteId }}</strong></p>
          }
        </section>
        <div class="alert alert-info mt-4" role="status">Este é um painel inicial de referência. A turma definirá identidade visual, componentes e fluxos adicionais.</div>
      </main>
    </div>
  `
})
export class DashboardShellComponent {
  readonly profile = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  protected readonly auth = inject(AuthService);
}
