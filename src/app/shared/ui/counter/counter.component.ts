import { ChangeDetectionStrategy, Component, computed, input, numberAttribute } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

/**
 * Ícone com contador numérico (notificações, mensagens).
 * Figma: Badge › Counters. Acima de `max`, mostra "99+".
 *
 *   <app-counter icon="bell" [count]="3" label="Notificações" />
 *
 * Coloque dentro de um botão quando for clicável:
 *   <button appButton iconOnly variant="ghost"><app-counter icon="bell" [count]="n()" label="Notificações" /></button>
 */
@Component({
  selector: 'app-counter',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-counter', role: 'img', '[attr.aria-label]': 'ariaLabel()' },
  template: `
    <app-icon [name]="icon()" />
    @if (count() > 0) {
      <span class="counter__value" aria-hidden="true">{{ display() }}</span>
    }
  `,
  styles: `
    :host { position: relative; display: inline-flex; color: var(--text-primary); }
    .counter__value {
      position: absolute;
      top: -6px;
      left: calc(100% - 10px);
      min-width: 18px;
      padding: 1px var(--space-1);
      border: 2px solid var(--background-page);
      border-radius: var(--radius-full);
      background-color: var(--state-danger-solid);
      color: var(--color-neutral-0);
      font: 600 11px/12px var(--font-interface);
      text-align: center;
      white-space: nowrap;
    }
  `,
})
export class CounterComponent {
  readonly icon = input<IconName>('bell');
  readonly count = input(0, { transform: numberAttribute });
  readonly max = input(99, { transform: numberAttribute });
  readonly label = input('Notificações');

  protected readonly display = computed(() => (this.count() > this.max() ? `${this.max()}+` : `${this.count()}`));
  protected readonly ariaLabel = computed(() =>
    this.count() > 0 ? `${this.label()}: ${this.display()}` : this.label(),
  );
}
