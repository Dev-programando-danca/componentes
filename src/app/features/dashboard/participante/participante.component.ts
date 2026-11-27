import { Component } from '@angular/core';
import { DashboardShellComponent } from '../../../shared/layouts/dashboard-shell.component';

@Component({
  selector: 'app-participante',
  standalone: true,
  imports: [DashboardShellComponent],
  template: `<app-dashboard-shell profile="PARTICIPANTE" title="Área do participante" description="Ambiente para consultar pesquisas e atividades autorizadas." />`
})
export class ParticipanteComponent {}
