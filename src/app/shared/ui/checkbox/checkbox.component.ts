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

/**
 * Checkbox (Figma: Checkbox — Default/Hover/Focus/Disabled × Desmarcado/Marcado/Indeterminado).
 * Usa <input type="checkbox"> nativo: teclado e leitor de tela funcionam sem código extra.
 *
 *   <app-checkbox formControlName="notificar">Notificar a equipe por e-mail</app-checkbox>
 *   <app-checkbox [indeterminate]="algunsMarcados()">Selecionar todos</app-checkbox>
 */
@Component({
  selector: 'app-checkbox',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CheckboxComponent), multi: true }],
  host: { class: 'ds-checkbox' },
  template: `
    <label class="choice" [class.is-disabled]="isDisabled()">
      <input
        type="checkbox"
        class="choice__native"
        [checked]="checked()"
        [indeterminate]="indeterminate()"
        [disabled]="isDisabled()"
        [attr.name]="name() || null"
        (change)="onToggle($event)"
        (blur)="onTouched()"
      />
      <span class="choice__box" aria-hidden="true">
        @if (indeterminate()) { <app-icon name="minus" [size]="14" /> }
        @else if (checked()) { <app-icon name="check" [size]="14" /> }
      </span>
      <span class="choice__label"><ng-content /></span>
    </label>
  `,
  styleUrl: '../forms/choice.css',
})
export class CheckboxComponent implements ControlValueAccessor {
  readonly name = input('');
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly checked = signal(false);
  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());

  private onChange: (v: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  protected onToggle(e: Event): void {
    const v = (e.target as HTMLInputElement).checked;
    this.checked.set(v);
    this.onChange(v);
  }

  writeValue(v: unknown): void {
    this.checked.set(!!v);
  }
  registerOnChange(fn: (v: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabledByForm.set(disabled);
  }
}
