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
 * Toggle / Switch (Figma: Toggle — Default/Hover/Focus/Disabled × Off/On).
 * Ligado mostra um check no botão: o estado não depende só da cor.
 *
 *   <app-toggle formControlName="ativo">Notificações</app-toggle>
 */
@Component({
  selector: 'app-toggle',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ToggleComponent), multi: true }],
  host: { class: 'ds-toggle' },
  template: `
    <label class="choice" [class.is-disabled]="isDisabled()">
      <input
        type="checkbox"
        role="switch"
        class="choice__native"
        [checked]="on()"
        [attr.aria-checked]="on()"
        [disabled]="isDisabled()"
        (change)="onToggle($event)"
        (blur)="onTouched()"
      />
      <span class="choice__track" aria-hidden="true">
        <span class="choice__knob">@if (on()) { <app-icon name="check" [size]="12" /> }</span>
      </span>
      <span class="choice__label"><ng-content /></span>
    </label>
  `,
  styleUrl: '../forms/choice.css',
  styles: `
    .choice__track {
      display: inline-flex;
      flex: none;
      align-items: center;
      width: 44px;
      height: 24px;
      padding: 0 2px;
      border-radius: var(--radius-full);
      background-color: var(--color-neutral-500);
      transition: background-color var(--duration-medium) var(--ease-in-out), box-shadow var(--duration-base) var(--ease-out);
    }
    .choice__knob {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: var(--radius-full);
      background-color: var(--color-neutral-0);
      color: var(--action-primary);
      box-shadow: var(--shadow-sm);
      transition: transform var(--duration-medium) var(--ease-in-out);
    }
    .choice:hover .choice__track { background-color: var(--color-neutral-600); }
    .choice__native:checked + .choice__track { background-color: var(--action-primary); }
    .choice:hover .choice__native:checked + .choice__track { background-color: var(--action-primary-hover); }
    .choice__native:checked + .choice__track .choice__knob { transform: translateX(20px); }
    .choice.is-disabled .choice__track { background-color: var(--border-subtle); }
    .choice.is-disabled .choice__knob { color: var(--text-placeholder); }
  `,
})
export class ToggleComponent implements ControlValueAccessor {
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly on = signal(false);
  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());

  private onChange: (v: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  protected onToggle(e: Event): void {
    const v = (e.target as HTMLInputElement).checked;
    this.on.set(v);
    this.onChange(v);
  }

  writeValue(v: unknown): void {
    this.on.set(!!v);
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
