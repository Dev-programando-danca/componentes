import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

/**
 * Card de notificação (Figma: Card / Notification — Unread e Read).
 * Não lida: fundo de marca + ponto + texto "Não lida" para leitor de tela.
 *
 *   <app-notification-card title="Relatório de campo aprovado"
 *                          message="Marina Souza aprovou a base…" time="há 5 min"
 *                          [unread]="!n.lida" (open)="abrir(n)" />
 */
@Component({
  selector: 'app-notification-card',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-notification-card' },
  template: `
    <button type="button" class="nc glass" [class.is-unread]="unread()" (click)="open.emit()">
      <span class="nc__icon" aria-hidden="true"><app-icon [name]="icon()" [size]="22" /></span>
      <span class="nc__content">
        <span class="nc__title">{{ title() }}</span>
        <span class="nc__message">{{ message() }}</span>
        <span class="nc__time">{{ time() }}</span>
      </span>
      @if (unread()) {
        <span class="nc__dot" aria-hidden="true"></span>
        <span class="visually-hidden">Não lida</span>
      }
    </button>
  `,
  styles: `
    :host { display: block; }
    .nc {
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      width: 100%;
      padding: var(--space-4);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--background-page) 60%, transparent);
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
      transition: background-color var(--duration-base) var(--ease-out);
    }
    .nc:hover { background-color: color-mix(in srgb, var(--surface-muted) 80%, transparent); }
    .nc:focus-visible { outline: none; box-shadow: var(--focus-shadow); }
    .nc.is-unread { border-color: var(--color-green-200); background-color: color-mix(in srgb, var(--surface-brand-soft) 60%, transparent); }
    .nc__icon {
      display: inline-flex; align-items: center; justify-content: center; flex: none;
      width: var(--space-10); height: var(--space-10); border-radius: var(--radius-md);
      background-color: var(--background-page); color: var(--text-brand);
    }
    .nc__content { display: flex; flex: 1; flex-direction: column; gap: var(--space-1); min-width: 0; }
    .nc__title { font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: var(--type-label-weight); line-height: var(--type-label-line); color: var(--text-primary); }
    .nc__message { font-family: var(--font-interface); font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); color: var(--text-secondary); }
    .nc__time { font-family: var(--font-interface); font-size: var(--type-caption-size); line-height: var(--type-caption-line); color: var(--text-placeholder); }
    .nc__dot { flex: none; width: 8px; height: 8px; margin-top: var(--space-2); border-radius: var(--radius-full); background-color: var(--action-primary); }
  `,
})
export class NotificationCardComponent {
  readonly title = input.required<string>();
  readonly message = input('');
  readonly time = input('');
  readonly icon = input<IconName>('bell');
  readonly unread = input(false, { transform: booleanAttribute });
  readonly open = output<void>();
}
