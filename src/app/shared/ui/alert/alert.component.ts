import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export type AlertType = 'success' | 'info' | 'warning' | 'error';

const ICON: Record<AlertType, IconName> = {
  success: 'check-circle',
  info: 'info',
  warning: 'alert-triangle',
  error: 'alert-circle',
};

/**
 * Alert — mensagem persistente no fluxo da página (Figma: Alert — Success, Info, Warning, Error).
 * Ações opcionais com o atributo alertActions.
 *
 *   <app-alert type="warning" title="Meta de campo em risco">
 *     Faltam 452 entrevistas e restam 3 dias de coleta.
 *     <a alertActions href="/campo">Ver detalhes</a>
 *   </app-alert>
 */
@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-alert glass',
    '[attr.data-type]': 'type()',
    '[attr.role]': 'type() === "error" ? "alert" : "status"',
  },
  template: `
    <app-icon [name]="icon()" [size]="20" class="alert__icon" />
    <div class="alert__content">
      @if (title()) { <p class="alert__title">{{ title() }}</p> }
      <div class="alert__text"><ng-content /></div>
      <div class="alert__actions"><ng-content select="[alertActions]" /></div>
    </div>
    @if (dismissible()) {
      <button type="button" class="alert__close" aria-label="Dispensar aviso" (click)="dismiss.emit()">
        <app-icon name="x" [size]="18" />
      </button>
    }
  `,
  styles: `
    :host {
      --_bg: var(--state-info-bg);
      --_fg: var(--state-info-fg);
      --_bd: var(--color-blue-200);
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-4);
      border: 1px solid var(--_bd);
      border-radius: var(--radius-md);
      background-color: color-mix(in srgb, var(--_bg) 60%, transparent);
      color: var(--_fg);
    }
    :host([data-type="success"]) { --_bg: var(--state-success-bg); --_fg: var(--state-success-fg); --_bd: var(--color-green-200); }
    :host([data-type="warning"]) { --_bg: var(--state-warning-bg); --_fg: var(--state-warning-fg); --_bd: var(--color-sand-200); }
    :host([data-type="error"])   { --_bg: var(--state-danger-bg);  --_fg: var(--state-danger-fg);  --_bd: var(--state-danger-solid); }
    p { margin: 0; }
    .alert__content { display: flex; flex: 1; flex-direction: column; gap: var(--space-1); min-width: 0; }
    .alert__title { font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: 600; line-height: var(--type-label-line); }
    .alert__text { font-family: var(--font-interface); font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); }
    .alert__actions { display: flex; flex-wrap: wrap; gap: var(--space-4); padding-top: var(--space-2); }
    .alert__actions:empty { display: none; }
    .alert__close {
      display: inline-flex; padding: var(--space-1); border: 0; border-radius: var(--radius-sm);
      background: none; color: inherit; cursor: pointer;
    }
    .alert__close:hover { background-color: color-mix(in srgb, currentColor 12%, transparent); }
  `,
})
export class AlertComponent {
  readonly type = input<AlertType>('info');
  readonly title = input('');
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismiss = output<void>();

  protected readonly icon = computed(() => ICON[this.type()]);
}
