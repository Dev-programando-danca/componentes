import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardShellComponent } from '../../../shared/layouts/dashboard-shell.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [DashboardShellComponent, RouterLink],
  template: `<app-dashboard-shell profile="ADMIN" title="Painel do administrador" description="Visão geral da gestão do Sinergia." /><div class="container pb-5"><a class="btn btn-primary" routerLink="/admin/usuarios">Gerenciar usuários</a> <a class="btn btn-outline-primary ms-2" routerLink="/perfil">Editar meu perfil</a></div>`
})
export class AdminComponent {}
