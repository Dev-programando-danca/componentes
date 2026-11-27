import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

/**
 * Barra de progresso (Figma: Progress Bar — 0–100%, Indeterminate, Complete).
 * Em 100% vira estado de sucesso (verde escuro + ícone + texto de sucesso).
 *
 *   <app-progress-bar label="Enviando respostas" [value]="64" caption="32 de 50 questionários" />
 *   <app-progress-bar label="Processando" indeterminate />
 */
@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-progress', '[class.is-complete]': 'complete()', '[class.is-indeterminate]': 'indeterminate()' },
  template: `
    @if (label()) {
      <div class="pb__head">
        <span class="pb__label">{{ label() }}</span>
        @if (complete()) {
          <span class="pb__value pb__value--done"><app-icon name="check-circle" [size]="16" />{{ doneLabel() }}</span>
        } @else if (!indeterminate()) {
          <span class="pb__value">{{ pct() }}%</span>
        }
      </div>
    }
    <div class="pb__track" role="progressbar"
         [attr.aria-label]="label() || 'Progresso'"
         aria-valuemin="0" aria-valuemax="100"
         [attr.aria-valuenow]="indeterminate() ? null : pct()"
         [attr.aria-valuetext]="indeterminate() ? 'Em andamento' : pct() + '%'">
      <div class="pb__fill" [style.width.%]="indeterminate() ? null : pct()"></div>
    </div>
    @if (caption()) { <p class="pb__caption">{{ caption() }}</p> }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--space-2); }
    .pb__head { display: flex; align-items: center; min-height: var(--space-6); justify-content: space-between; gap: var(--space-3); }
    .pb__label { font-size: var(--type-label-size); line-height: var(--type-label-line); font-weight: var(--type-label-weight); color: var(--text-primary); }
    .pb__value { display: inline-flex; align-items: center; gap: var(--space-1); font-family: var(--font-data); font-size: var(--type-data-size); line-height: var(--type-data-line); color: var(--text-secondary); }
    .pb__value--done { color: var(--state-success-fg); font-family: var(--font-interface); font-weight: 500; }
    .pb__track { position: relative; height: 8px; overflow: hidden; border-radius: var(--radius-full); background-color: var(--surface-muted); }
    .pb__fill {
      height: 100%; border-radius: inherit; background-color: var(--action-primary);
      transition: width var(--duration-slow) var(--ease-out), background-color var(--duration-base) var(--ease-out);
    }
    :host(.is-complete) .pb__fill { background-color: var(--color-green-700); }
    :host(.is-indeterminate) .pb__fill { position: absolute; width: 40%; animation: pb-slide 1.2s var(--ease-in-out) infinite; }
    @keyframes pb-slide { from { left: -40%; } to { left: 100%; } }
    @media (prefers-reduced-motion: reduce) {
      :host(.is-indeterminate) .pb__fill { animation: none; left: 0; width: 100%; opacity: 0.5; }
    }
    .pb__caption { margin: 0; font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); color: var(--text-secondary); }
  `,
})
export class ProgressBarComponent {
  readonly value = input(0, { transform: numberAttribute });
  readonly label = input('');
  readonly caption = input('');
  readonly doneLabel = input('Concluído');
  readonly indeterminate = input(false, { transform: booleanAttribute });

  protected readonly pct = computed(() => Math.round(Math.max(0, Math.min(100, this.value() || 0))));
  protected readonly complete = computed(() => !this.indeterminate() && this.pct() >= 100);
}
