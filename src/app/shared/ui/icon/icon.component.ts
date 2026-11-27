import { ChangeDetectionStrategy, Component, computed, input, numberAttribute } from '@angular/core';

const optionalNumber = (v: unknown) => (v == null || v === '' ? undefined : numberAttribute(v));
import { ICONS, ICON_STROKE, IconName } from './icons';

/**
 * Ícone do Design System (32 ícones do Figma, traço 2px, cor herdada).
 *
 *   <app-icon name="search" />
 *   <app-icon name="bell" [size]="20" label="Notificações" />   ← ícone com significado
 *
 * Sem `label`, o ícone é decorativo (aria-hidden). Com `label`, vira role="img".
 * Sem `size`, usa a variável --icon-size herdada do componente pai (padrão 24px).
 */
@Component({
  selector: 'app-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-icon',
    '[style.--icon-size.px]': 'size() ?? null',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
  template: `
    <svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true">
      @for (d of paths(); track $index) {
        <path [attr.d]="d" [attr.stroke-width]="stroke()" />
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      width: var(--icon-size, 24px);
      height: var(--icon-size, 24px);
      color: inherit;
    }
    svg { width: 100%; height: 100%; }
    path {
      stroke: currentColor;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly label = input<string>('');

  protected readonly paths = computed(() => ICONS[this.name()] ?? []);
  protected readonly stroke = computed(() => ICON_STROKE[this.name()] ?? 2);
}
