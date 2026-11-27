import { Component } from '@angular/core';
import { DashboardShellComponent } from '../../../shared/layouts/dashboard-shell.component';

@Component({
  selector: 'app-cliente',
  standalone: true,
  imports: [DashboardShellComponent],
  template: `<app-dashboard-shell profile="CLIENTE" title="Área do cliente" description="Espaço da empresa para acompanhar seus projetos." />`
})
export class ClienteComponent {}
