import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { uniqueId } from '../forms/ids';

export interface SelectOption<T = unknown> {
  value: T;
  label: string;
  disabled?: boolean;
}

/**
 * Dropdown (Figma: Dropdown — Default, Hover, Focus, Open, Disabled, Error).
 * Lista própria com teclado: ↑ ↓ Home End navegam, Enter/Espaço escolhem, Esc fecha.
 *
 *   <app-select label="Região" placeholder="Selecione uma região"
 *               [options]="regioes" formControlName="regiao" />
 *
 *   regioes: SelectOption<string>[] = [{ value: 'norte', label: 'Zona Norte' }, ...];
 */
@Component({
  selector: 'app-select',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SelectComponent), multi: true }],
  host: {
    class: 'ds-select',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <div class="field" [class.is-invalid]="!!error()" [class.is-disabled]="isDisabled()">
      <span class="field__label" [id]="labelId">
        {{ label() }}@if (required()) {<span class="field__required" aria-hidden="true">*</span>}
      </span>
      <div class="select__anchor">
        <button
          #trigger
          type="button"
          class="field__control select__trigger"
          [class.is-open]="open()"
          [id]="id"
          role="combobox"
          aria-haspopup="listbox"
          [attr.aria-expanded]="open()"
          [attr.aria-controls]="listId"
          [attr.aria-labelledby]="labelId + ' ' + id"
          [attr.aria-activedescendant]="open() && activeIndex() >= 0 ? optionId(activeIndex()) : null"
          [attr.aria-invalid]="error() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          [attr.aria-required]="required() || null"
          [disabled]="isDisabled()"
          (click)="toggle()"
          (keydown)="onKeydown($event)"
          (blur)="onTouched()"
        >
          <span class="select__value" [class.is-placeholder]="selectedIndex() < 0">
            {{ selectedIndex() >= 0 ? options()[selectedIndex()].label : placeholder() }}
          </span>
          <app-icon name="chevron-down" [size]="20" class="select__chevron" />
        </button>

        @if (open()) {
          <ul class="select__menu" role="listbox" [id]="listId" [attr.aria-labelledby]="labelId" tabindex="-1">
            @for (opt of options(); track $index; let i = $index) {
              <li
                role="option"
                class="select__option"
                [id]="optionId(i)"
                [class.is-active]="i === activeIndex()"
                [class.is-selected]="i === selectedIndex()"
                [attr.aria-selected]="i === selectedIndex()"
                [attr.aria-disabled]="opt.disabled || null"
                (mousedown)="$event.preventDefault()"
                (mouseenter)="activeIndex.set(i)"
                (click)="choose(i)"
              >
                <span>{{ opt.label }}</span>
                @if (i === selectedIndex()) { <app-icon name="check" [size]="16" /> }
              </li>
            }
          </ul>
        }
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
    .select__anchor { position: relative; }
    .select__trigger {
      width: 100%;
      cursor: pointer;
      font-family: var(--font-interface);
      font-size: var(--type-body-size);
      line-height: var(--type-body-line);
      text-align: left;
    }
    .select__trigger:focus-visible { outline: none; }
    .select__value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .select__value.is-placeholder { color: var(--text-placeholder); }
    .select__chevron { color: var(--text-secondary); transition: transform var(--duration-slow) var(--ease-out); }
    .is-open .select__chevron { transform: rotate(180deg); }

    .select__menu {
      position: absolute;
      z-index: 20;
      top: calc(100% + var(--space-1));
      left: 0;
      right: 0;
      max-height: 280px;
      overflow-y: auto;
      margin: 0;
      padding: var(--space-2);
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      background-color: var(--background-page);
      box-shadow: var(--shadow-md);
      animation: select-in var(--duration-slow) var(--ease-out);
    }
    .select__option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-sm);
      font-family: var(--font-interface);
      font-size: var(--type-body-sm-size);
      line-height: var(--type-body-sm-line);
      color: var(--text-primary);
      cursor: pointer;
    }
    .select__option.is-active { background-color: var(--surface-muted); }
    .select__option.is-selected { background-color: var(--surface-brand-soft); color: var(--text-brand); font-weight: 500; }
    .select__option[aria-disabled="true"] { color: var(--text-placeholder); cursor: not-allowed; }

    @keyframes select-in { from { opacity: 0; transform: translateY(-4px); } }
  `,
})
export class SelectComponent<T = unknown> implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly options = input<SelectOption<T>[]>([]);
  readonly placeholder = input('Selecione');
  readonly helper = input('');
  readonly error = input<string | null | undefined>('');
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly id = uniqueId('select');
  protected readonly labelId = `${this.id}-label`;
  protected readonly listId = `${this.id}-list`;
  protected readonly helperId = `${this.id}-helper`;
  protected readonly errorId = `${this.id}-error`;

  protected readonly open = signal(false);
  protected readonly activeIndex = signal(-1);
  private readonly value = signal<T | null>(null);
  private readonly disabledByForm = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());
  protected readonly selectedIndex = computed(() => this.options().findIndex((o) => o.value === this.value()));
  protected readonly describedBy = computed(() =>
    this.error() ? this.errorId : this.helper() ? this.helperId : null,
  );

  private onChange: (v: T | null) => void = () => {};
  protected onTouched: () => void = () => {};

  protected optionId(i: number): string {
    return `${this.id}-opt-${i}`;
  }

  protected toggle(): void {
    this.open() ? this.close() : this.openMenu();
  }

  private openMenu(): void {
    if (this.isDisabled()) return;
    this.open.set(true);
    this.activeIndex.set(Math.max(this.selectedIndex(), this.firstEnabled(0, 1)));
  }

  private close(focusTrigger = false): void {
    this.open.set(false);
    if (focusTrigger) this.trigger()?.nativeElement.focus();
  }

  protected choose(i: number): void {
    const opt = this.options()[i];
    if (!opt || opt.disabled) return;
    this.value.set(opt.value);
    this.onChange(opt.value);
    this.close(true);
  }

  private firstEnabled(from: number, step: 1 | -1): number {
    const opts = this.options();
    for (let i = from; i >= 0 && i < opts.length; i += step) if (!opts[i].disabled) return i;
    return -1;
  }

  private move(step: 1 | -1): void {
    const next = this.firstEnabled(this.activeIndex() + step, step);
    if (next >= 0) this.activeIndex.set(next);
  }

  protected onKeydown(e: KeyboardEvent): void {
    const isOpen = this.open();
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        isOpen ? this.move(1) : this.openMenu();
        break;
      case 'ArrowUp':
        e.preventDefault();
        isOpen ? this.move(-1) : this.openMenu();
        break;
      case 'Home':
        if (isOpen) { e.preventDefault(); this.activeIndex.set(this.firstEnabled(0, 1)); }
        break;
      case 'End':
        if (isOpen) { e.preventDefault(); this.activeIndex.set(this.firstEnabled(this.options().length - 1, -1)); }
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        isOpen ? this.choose(this.activeIndex()) : this.openMenu();
        break;
      case 'Escape':
        if (isOpen) { e.preventDefault(); this.close(true); }
        break;
      case 'Tab':
        if (isOpen) this.close();
        break;
    }
  }

  protected onDocumentClick(e: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.close();
  }

  writeValue(v: T | null): void {
    this.value.set(v ?? null);
  }
  registerOnChange(fn: (v: T | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabledByForm.set(disabled);
  }
}
