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
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';
import { uniqueId } from '../forms/ids';

export type TextFieldType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';

/**
 * Campo de texto (Figma: Input — Default, Hover, Focus, Filled, Disabled, Error).
 * Funciona com Reactive Forms.
 *
 *   <app-text-field label="Nome do projeto" placeholder="Ex.: Pesquisa de satisfação"
 *                   helper="Até 60 caracteres." formControlName="nome"
 *                   [error]="form.controls.nome.invalid && form.controls.nome.touched ? 'Informe o nome.' : ''" />
 */
@Component({
  selector: 'app-text-field',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TextFieldComponent), multi: true }],
  host: { class: 'ds-text-field' },
  template: `
    <div class="field" [class.is-invalid]="!!error()" [class.is-disabled]="isDisabled()">
      <label class="field__label" [attr.for]="id">
        {{ label() }}@if (required()) {<span class="field__required" aria-hidden="true">*</span>}
      </label>
      <div class="field__control">
        @if (icon()) { <app-icon [name]="icon()!" [size]="20" class="field__icon" /> }
        <input
          class="field__input"
          [id]="id"
          [type]="type()"
          [attr.name]="name() || null"
          [attr.placeholder]="placeholder() || null"
          [attr.maxlength]="maxlength() ?? null"
          [attr.autocomplete]="autocomplete() || null"
          [attr.aria-invalid]="error() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          [required]="required()"
          [disabled]="isDisabled()"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="onTouched()"
        />
      </div>
      @if (error()) {
        <p class="field__error" [id]="errorId" role="alert"><app-icon name="alert-circle" />{{ error() }}</p>
      } @else if (helper()) {
        <p class="field__helper" [id]="helperId">{{ helper() }}</p>
      }
    </div>
  `,
  styleUrl: '../forms/form-field.css',
  styles: `
    :host { display: block; }
    .field__icon { color: var(--text-secondary); }
  `,
})
export class TextFieldComponent implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly type = input<TextFieldType>('text');
  readonly name = input('');
  readonly placeholder = input('');
  readonly helper = input('');
  readonly error = input<string | null | undefined>('');
  readonly icon = input<IconName | null>(null);
  readonly autocomplete = input('');
  readonly maxlength = input<number | null>(null);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly id = uniqueId('text-field');
  protected readonly helperId = `${this.id}-helper`;
  protected readonly errorId = `${this.id}-error`;

  protected readonly value = signal('');
  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());
  protected readonly describedBy = computed(() =>
    this.error() ? this.errorId : this.helper() ? this.helperId : null,
  );

  private onChange: (v: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected onInput(event: Event): void {
    const v = (event.target as HTMLInputElement).value;
    this.value.set(v);
    this.onChange(v);
  }

  writeValue(v: unknown): void {
    this.value.set(v == null ? '' : String(v));
  }
  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabledByForm.set(disabled);
  }
}
