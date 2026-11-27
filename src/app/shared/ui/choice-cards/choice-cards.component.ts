import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { uniqueId } from '../forms/ids';

export interface ChoiceCardOption<T = unknown> {
  value: T;
  title: string;
  description?: string;
  disabled?: boolean;
}

/**
 * Cards de seleção — escolha única em formato de card (Figma: Card / Selection —
 * Default, Hover, Focus, Selected, Disabled). Por baixo é um grupo de radios.
 *
 *   <app-choice-cards legend="Plano" [options]="planos" formControlName="plano" />
 */
@Component({
  selector: 'app-choice-cards',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ChoiceCardsComponent), multi: true }],
  host: { class: 'ds-choice-cards' },
  template: `
    <fieldset class="cc" [disabled]="isDisabled()">
      @if (legend()) { <legend class="cc__legend">{{ legend() }}</legend> }
      <div class="cc__grid">
        @for (opt of options(); track $index) {
          <label class="cc__card glass" [class.is-selected]="opt.value === value()" [class.is-disabled]="isDisabled() || opt.disabled">
            <input
              type="radio"
              class="cc__native"
              [name]="name"
              [checked]="opt.value === value()"
              [disabled]="isDisabled() || opt.disabled"
              (change)="select(opt.value)"
              (blur)="onTouched()"
            />
            <span class="cc__indicator" aria-hidden="true"></span>
            <span class="cc__text">
              <span class="cc__title">{{ opt.title }}</span>
              @if (opt.description) { <span class="cc__desc">{{ opt.description }}</span> }
            </span>
          </label>
        }
      </div>
    </fieldset>
  `,
  styles: `
    :host { display: block; }
    .cc { margin: 0; padding: 0; border: 0; min-width: 0; }
    .cc__legend {
      margin-bottom: var(--space-3); padding: 0;
      font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: var(--type-label-weight);
      line-height: var(--type-label-line); color: var(--text-primary);
    }
    .cc__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: var(--space-3); }
    .cc__card {
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-4);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--background-page) 60%, transparent);
      cursor: pointer;
      transition: border-color var(--duration-base) var(--ease-out), background-color var(--duration-base) var(--ease-out);
    }
    .cc__card:hover { border-color: var(--action-primary); }
    .cc__card.is-selected {
      border: 2px solid var(--action-primary);
      padding: calc(var(--space-4) - 1px);
      background-color: color-mix(in srgb, var(--surface-brand-soft) 60%, transparent);
    }
    .cc__card.is-disabled { cursor: not-allowed; border-color: var(--border-subtle); background-color: color-mix(in srgb, var(--surface-muted) 60%, transparent); }
    .cc__native { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
    .cc__native:focus-visible ~ .cc__indicator { box-shadow: var(--focus-shadow); }
    .cc__indicator {
      display: inline-flex; align-items: center; justify-content: center; flex: none;
      width: 20px; height: 20px; margin-top: 2px;
      border: 1.5px solid var(--border-control); border-radius: var(--radius-full);
      background-color: var(--background-page);
    }
    .is-selected .cc__indicator { border: 2px solid var(--action-primary); }
    .is-selected .cc__indicator::after { content: ""; width: 10px; height: 10px; border-radius: var(--radius-full); background-color: var(--action-primary); }
    .cc__text { display: flex; flex-direction: column; gap: var(--space-1); }
    .cc__title { font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: var(--type-label-weight); line-height: var(--type-label-line); color: var(--text-primary); }
    .is-selected .cc__title { color: var(--text-brand); }
    .cc__desc { font-family: var(--font-interface); font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); color: var(--text-secondary); }
    .is-disabled .cc__title, .is-disabled .cc__desc { color: var(--text-placeholder); }
  `,
})
export class ChoiceCardsComponent<T = unknown> implements ControlValueAccessor {
  readonly legend = input('');
  readonly options = input<ChoiceCardOption<T>[]>([]);
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly name = uniqueId('choice-cards');
  protected readonly value = signal<T | null>(null);
  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());

  private onChange: (v: T) => void = () => {};
  protected onTouched: () => void = () => {};

  protected select(v: T): void {
    this.value.set(v);
    this.onChange(v);
  }

  writeValue(v: T | null): void {
    this.value.set(v ?? null);
  }
  registerOnChange(fn: (v: T) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabledByForm.set(disabled);
  }
}
