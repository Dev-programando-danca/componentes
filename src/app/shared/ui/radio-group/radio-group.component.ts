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

export interface RadioOption<T = unknown> {
  value: T;
  label: string;
  disabled?: boolean;
}

/**
 * Grupo de Radio Buttons (Figma: Radio — Default/Hover/Focus/Disabled × Selecionado).
 * Usa <fieldset> + <input type="radio"> nativos: setas do teclado já navegam no grupo.
 *
 *   <app-radio-group legend="Tipo de estudo" [options]="tipos" formControlName="tipo" />
 *   <app-radio-group legend="Frequência" orientation="horizontal" [options]="freq" formControlName="freq" />
 */
@Component({
  selector: 'app-radio-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RadioGroupComponent), multi: true }],
  host: { class: 'ds-radio-group' },
  template: `
    <fieldset class="radio-group__set" [disabled]="isDisabled()" [attr.data-orientation]="orientation()">
      @if (legend()) { <legend class="radio-group__legend">{{ legend() }}</legend> }
      <div class="radio-group__options">
        @for (opt of options(); track $index) {
          <label class="choice" [class.is-disabled]="isDisabled() || opt.disabled">
            <input
              type="radio"
              class="choice__native"
              [name]="name"
              [checked]="opt.value === value()"
              [disabled]="isDisabled() || opt.disabled"
              (change)="select(opt.value)"
              (blur)="onTouched()"
            />
            <span class="choice__box choice__box--radio" aria-hidden="true"></span>
            <span class="choice__label">{{ opt.label }}</span>
          </label>
        }
      </div>
    </fieldset>
  `,
  styleUrl: '../forms/choice.css',
  styles: `
    :host { display: block; }
    .radio-group__set { margin: 0; padding: 0; border: 0; min-width: 0; }
    .radio-group__legend {
      margin-bottom: var(--space-3);
      padding: 0;
      font-family: var(--font-interface);
      font-size: var(--type-label-size);
      font-weight: var(--type-label-weight);
      line-height: var(--type-label-line);
      color: var(--text-primary);
    }
    .radio-group__options { display: flex; flex-direction: column; gap: var(--space-3); }
    [data-orientation="horizontal"] .radio-group__options { flex-direction: row; flex-wrap: wrap; gap: var(--space-6); }

    .choice__box--radio { border-radius: var(--radius-full); position: relative; }
    .choice__box--radio::after {
      content: "";
      width: 10px;
      height: 10px;
      border-radius: var(--radius-full);
      background-color: var(--action-primary);
      transform: scale(0);
      transition: transform var(--duration-medium) var(--ease-in-out);
    }
    .choice .choice__native:checked + .choice__box--radio {
      border-width: 2px;
      border-color: var(--action-primary);
      background-color: var(--background-page);
    }
    .choice .choice__native:checked + .choice__box--radio::after { transform: scale(1); }
    .choice.is-disabled .choice .choice__native:checked + .choice__box--radio { background-color: var(--surface-muted); border-color: var(--border-subtle); }
    .choice.is-disabled .choice__box--radio::after { background-color: var(--text-placeholder); }
  `,
})
export class RadioGroupComponent<T = unknown> implements ControlValueAccessor {
  readonly legend = input('');
  readonly options = input<RadioOption<T>[]>([]);
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly name = uniqueId('radio-group');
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
