import { Component } from '@angular/core';
import { DashboardShellComponent } from '../../../shared/layouts/dashboard-shell.component';

@Component({
  selector: 'app-equipe',
  standalone: true,
  imports: [DashboardShellComponent],
  template: `<app-dashboard-shell profile="EQUIPE" title="Área da equipe" description="Ambiente para organizar a atuação da equipe." />`
})
export class EquipeComponent {}
