import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SpinnerSize = 'sm' | 'md' | 'lg';
export type SpinnerTone = 'brand' | 'inverse' | 'current';

const SIZES: Record<SpinnerSize, number> = { sm: 16, md: 24, lg: 40 };

/**
 * Spinner — trilho neutral-200 + arco de 270°, uma volta a cada 800ms.
 * Figma: "Spinner" (Tone=Brand/Inverse · Size=sm/md/lg).
 *
 *   <app-spinner />
 *   <app-spinner size="lg" tone="inverse" label="Carregando resultados" />
 *
 * tone="current" herda a cor do texto (usado dentro dos botões).
 */
@Component({
  selector: 'app-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'status',
    class: 'spinner',
    '[attr.aria-label]': 'label()',
    '[class.spinner--brand]': 'tone() === "brand"',
    '[class.spinner--inverse]': 'tone() === "inverse"',
    '[class.spinner--current]': 'tone() === "current"',
    '[style.--spinner-size.px]': 'px()',
  },
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle class="spinner__track" cx="12" cy="12" r="9" />
      <circle class="spinner__arc" cx="12" cy="12" r="9" pathLength="100" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      width: var(--spinner-size);
      height: var(--spinner-size);
    }
    svg {
      width: 100%;
      height: 100%;
      animation: spinner-rotate var(--duration-spinner) linear infinite;
    }
    circle {
      fill: none;
      stroke-width: 3;
      stroke-linecap: round;
    }
    .spinner__track { stroke: var(--color-neutral-200); }
    .spinner__arc {
      stroke-dasharray: 75 100; /* 270° de 360° */
      transform: rotate(-90deg);
      transform-origin: center;
    }
    :host(.spinner--brand) .spinner__arc { stroke: var(--action-primary); }
    :host(.spinner--inverse) .spinner__track { stroke: rgb(255 255 255 / 0.24); }
    :host(.spinner--inverse) .spinner__arc { stroke: var(--action-accent); }
    :host(.spinner--current) .spinner__track { stroke: currentColor; opacity: 0.25; }
    :host(.spinner--current) .spinner__arc { stroke: currentColor; }

    @keyframes spinner-rotate { to { transform: rotate(360deg); } }
  `,
})
export class SpinnerComponent {
  readonly size = input<SpinnerSize>('md');
  readonly tone = input<SpinnerTone>('brand');
  readonly label = input('Carregando');

  protected readonly px = computed(() => SIZES[this.size()]);
}
