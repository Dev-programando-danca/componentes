import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  { path: '', title: 'Sinergia — Início', loadComponent: () => import('./features/public/home/home.component').then(m => m.HomeComponent) },
  { path: 'login', title: 'Sinergia — Entrar', canActivate: [guestGuard], loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'painel', canActivate: [authGuard], loadComponent: () => import('./features/auth/redirect/redirect.component').then(m => m.RedirectComponent) },
  { path: 'perfil', title: 'Sinergia — Meu perfil', canActivate: [authGuard], loadComponent: () => import('./features/usuarios/perfil/perfil.component').then(m => m.PerfilComponent) },
  { path: 'admin/usuarios', title: 'Sinergia — Gerenciar usuários', canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN'] }, loadComponent: () => import('./features/usuarios/gerenciamento/gerenciamento.component').then(m => m.GerenciamentoComponent) },
  { path: 'admin', title: 'Sinergia — Administração', canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN'] }, loadComponent: () => import('./features/dashboard/admin/admin.component').then(m => m.AdminComponent) },
  { path: 'cliente', title: 'Sinergia — Cliente', canActivate: [authGuard, roleGuard], data: { roles: ['CLIENTE'] }, loadComponent: () => import('./features/dashboard/cliente/cliente.component').then(m => m.ClienteComponent) },
  { path: 'equipe', title: 'Sinergia — Equipe', canActivate: [authGuard, roleGuard], data: { roles: ['EQUIPE'] }, loadComponent: () => import('./features/dashboard/equipe/equipe.component').then(m => m.EquipeComponent) },
  { path: 'participante', title: 'Sinergia — Participante', canActivate: [authGuard, roleGuard], data: { roles: ['PARTICIPANTE'] }, loadComponent: () => import('./features/dashboard/participante/participante.component').then(m => m.ParticipanteComponent) },
  { path: 'design-system', title: 'Sinergia — Design System', loadComponent: () => import('./features/design-system/vitrine.component').then(m => m.VitrineComponent) },
  { path: '**', redirectTo: '' }
];
