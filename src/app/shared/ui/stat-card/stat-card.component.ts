import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

/**
 * Card de estatística (Figma: Card / Statistics).
 * A variação aparece com seta + texto, não só pela cor.
 *
 *   <app-stat-card label="Entrevistas realizadas" value="1.248" icon="chart"
 *                  trend="+12% vs. mês anterior" trendDirection="up"
 *                  [progress]="73" meta="Meta: 1.700 · 73% concluído" />
 */
@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-stat-card glass' },
  template: `
    <div class="stat-card__head">
      <p class="stat-card__label">{{ label() }}</p>
      @if (icon()) { <app-icon [name]="icon()!" [size]="20" /> }
    </div>
    <p class="stat-card__value">{{ value() }}</p>
    @if (trend()) {
      <p class="stat-card__trend" [attr.data-direction]="trendDirection()">
        <app-icon [name]="trendIcon()" [size]="16" />
        <span>{{ trend() }}</span>
      </p>
    }
    @if (progress() !== null) {
      <div class="stat-card__bar" role="progressbar" [attr.aria-valuenow]="progress()" aria-valuemin="0" aria-valuemax="100"
           [attr.aria-label]="label()">
        <span [style.width.%]="progress()"></span>
      </div>
    }
    @if (meta()) { <p class="stat-card__meta">{{ meta() }}</p> }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-6);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--background-page) 60%, transparent);
      box-shadow: var(--shadow-sm);
      color: var(--text-secondary);
    }
    p { margin: 0; }
    .stat-card__head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
    .stat-card__label {
      font-family: var(--font-data); font-size: var(--type-overline-size); font-weight: var(--type-overline-weight);
      line-height: var(--type-overline-line); letter-spacing: var(--type-overline-spacing); text-transform: uppercase;
    }
    .stat-card__value {
      font-family: var(--font-display); font-size: var(--type-stat-size); font-weight: var(--type-stat-weight);
      line-height: var(--type-stat-line); letter-spacing: var(--type-stat-spacing); color: var(--text-primary);
    }
    .stat-card__trend {
      display: inline-flex; align-items: center; gap: var(--space-2);
      font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: var(--type-label-weight);
      line-height: var(--type-label-line); color: var(--state-success-fg);
    }
    .stat-card__trend[data-direction="up"] app-icon { transform: rotate(-45deg); }
    .stat-card__trend[data-direction="down"] { color: var(--state-danger-fg); }
    .stat-card__trend[data-direction="down"] app-icon { transform: rotate(45deg); }
    .stat-card__trend[data-direction="neutral"] { color: var(--text-secondary); }
    .stat-card__bar { height: 6px; border-radius: var(--radius-full); background-color: var(--surface-muted); overflow: hidden; }
    .stat-card__bar span {
      display: block; height: 100%; border-radius: inherit; background-color: var(--action-primary);
      transition: width var(--duration-slow) var(--ease-out);
    }
    .stat-card__meta { font-family: var(--font-interface); font-size: var(--type-caption-size); line-height: var(--type-caption-line); }
  `,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly icon = input<IconName | null>(null);
  readonly trend = input('');
  readonly trendDirection = input<'up' | 'down' | 'neutral'>('up');
  readonly progress = input<number | null>(null);
  readonly meta = input('');

  protected readonly trendIcon = computed<IconName>(() => (this.trendDirection() === 'neutral' ? 'minus' : 'arrow-right'));
}
