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

export type TrueFalseFeedback = 'correct' | 'incorrect' | null;

/**
 * Verdadeiro e Falso para quizzes e formulários (Figma: Selection / True-False e Group).
 * Estados: não selecionado, selecionado, correto, incorreto e bloqueado.
 * O resultado aparece por cor + ícone + texto ("Resposta correta"), não só por cor.
 *
 *   <app-true-false overline="Pergunta 3 de 10"
 *                   question="A margem de erro diminui quando a amostra aumenta."
 *                   formControlName="resposta" />
 *
 *   <!-- depois de corrigir -->
 *   <app-true-false ... [feedback]="acertou ? 'correct' : 'incorrect'" locked />
 */
@Component({
  selector: 'app-true-false',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TrueFalseComponent), multi: true }],
  host: { class: 'ds-true-false' },
  template: `
    <fieldset class="tf" [attr.data-layout]="layout()" [disabled]="isLocked()">
      <legend class="tf__legend">
        @if (overline()) { <span class="tf__overline">{{ overline() }}</span> }
        <span class="tf__question">{{ question() }}</span>
      </legend>
      <div class="tf__options">
        @for (opt of opts; track opt.value) {
          <label class="tf__option" [attr.data-state]="stateOf(opt.value)">
            <input
              type="radio"
              class="tf__native"
              [name]="name"
              [checked]="value() === opt.value"
              [disabled]="isLocked()"
              (change)="select(opt.value)"
              (blur)="onTouched()"
            />
            <span class="tf__letter" aria-hidden="true">{{ opt.letter }}</span>
            <span class="tf__text">{{ opt.label }}</span>
            @if (iconOf(opt.value); as ic) { <app-icon [name]="ic" [size]="20" class="tf__icon" /> }
          </label>
        }
      </div>
      @if (feedback() && value() !== null) {
        <p class="tf__feedback" [attr.data-feedback]="feedback()" role="status">
          {{ feedback() === 'correct' ? 'Resposta correta.' : 'Resposta incorreta.' }}
        </p>
      }
    </fieldset>
  `,
  styles: `
    :host { display: block; }
    .tf {
      margin: 0;
      padding: var(--space-6);
      min-width: 0;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--background-page) 60%, transparent);
      box-shadow: var(--shadow-sm);
    }
    .tf__legend { display: flex; flex-direction: column; gap: var(--space-3); padding: 0; margin-bottom: var(--space-5); float: left; width: 100%; }
    .tf__legend + * { clear: both; }
    .tf__overline {
      font-family: var(--font-data); font-size: var(--type-overline-size); font-weight: var(--type-overline-weight);
      line-height: var(--type-overline-line); letter-spacing: var(--type-overline-spacing); text-transform: uppercase;
      color: var(--text-secondary);
    }
    .tf__question {
      font-family: var(--font-interface); font-size: var(--type-h4-size); font-weight: var(--type-h4-weight);
      line-height: var(--type-h4-line); color: var(--text-primary);
    }
    .tf__options { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
    [data-layout="vertical"] .tf__options { grid-template-columns: 1fr; }

    .tf__option {
      --_bd: var(--border-control);
      --_bg: color-mix(in srgb, var(--background-page) 60%, transparent);
      --_letter-bg: var(--surface-muted);
      --_letter-fg: var(--text-primary);
      --_fg: var(--text-primary);
      position: relative;
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-4);
      border: 1.5px solid var(--_bd);
      border-radius: var(--radius-md);
      background-color: var(--_bg);
      color: var(--_fg);
      font: 600 var(--type-label-size)/var(--type-label-line) var(--font-interface);
      letter-spacing: 0.04em;
      text-transform: uppercase;
      cursor: pointer;
      transition: background-color var(--duration-medium) var(--ease-in-out), border-color var(--duration-medium) var(--ease-in-out);
    }
    .tf__option:hover { --_bd: var(--action-primary); }
    .tf__native { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
    .tf__native:focus-visible ~ .tf__letter { box-shadow: var(--focus-shadow); }
    .tf__letter {
      display: inline-flex; align-items: center; justify-content: center; flex: none;
      width: 28px; height: 28px; border-radius: var(--radius-sm);
      background-color: var(--_letter-bg); color: var(--_letter-fg);
    }
    .tf__text { flex: 1; }
    .tf__icon { color: currentColor; }

    .tf__option[data-state="selected"]  { --_bd: var(--action-primary); --_bg: color-mix(in srgb, var(--surface-brand-soft) 60%, transparent); --_letter-bg: var(--action-primary); --_letter-fg: var(--color-neutral-0); --_fg: var(--text-brand); border-width: 2px; }
    .tf__option[data-state="correct"]   { --_bd: var(--color-green-700); --_bg: color-mix(in srgb, var(--state-success-bg) 60%, transparent); --_letter-bg: var(--color-green-700); --_letter-fg: var(--color-neutral-0); --_fg: var(--state-success-fg); border-width: 2px; }
    .tf__option[data-state="incorrect"] { --_bd: var(--state-danger-solid); --_bg: color-mix(in srgb, var(--state-danger-bg) 60%, transparent); --_letter-bg: var(--state-danger-solid); --_letter-fg: var(--color-neutral-0); --_fg: var(--state-danger-fg); border-width: 2px; }
    .tf__option[data-state="locked"]    { --_bd: var(--border-subtle); --_bg: color-mix(in srgb, var(--surface-muted) 60%, transparent); --_letter-bg: var(--border-subtle); --_letter-fg: var(--text-placeholder); --_fg: var(--text-placeholder); cursor: not-allowed; }

    .tf__feedback { margin: var(--space-4) 0 0; font: var(--type-body-sm-weight) var(--type-body-sm-size)/var(--type-body-sm-line) var(--font-interface); }
    .tf__feedback[data-feedback="correct"] { color: var(--state-success-fg); }
    .tf__feedback[data-feedback="incorrect"] { color: var(--state-danger-fg); }

    @media (max-width: 575.98px) { .tf__options { grid-template-columns: 1fr; } }
  `,
})
export class TrueFalseComponent implements ControlValueAccessor {
  readonly question = input.required<string>();
  readonly overline = input('');
  readonly layout = input<'horizontal' | 'vertical'>('horizontal');
  readonly feedback = input<TrueFalseFeedback>(null);
  readonly locked = input(false, { transform: booleanAttribute });

  protected readonly opts = [
    { value: true, letter: 'V', label: 'Verdadeiro' },
    { value: false, letter: 'F', label: 'Falso' },
  ] as const;

  protected readonly name = uniqueId('true-false');
  protected readonly value = signal<boolean | null>(null);
  private readonly disabledByForm = signal(false);
  protected readonly isLocked = computed(() => this.locked() || this.disabledByForm());

  private onChange: (v: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  protected stateOf(v: boolean): string {
    const selected = this.value() === v;
    if (selected && this.feedback()) return this.feedback()!;
    if (selected) return 'selected';
    return this.isLocked() ? 'locked' : 'unselected';
  }

  protected iconOf(v: boolean): IconName | null {
    const s = this.stateOf(v);
    if (s === 'selected') return 'check';
    if (s === 'correct') return 'check-circle';
    if (s === 'incorrect') return 'alert-circle';
    if (s === 'locked') return 'lock';
    return null;
  }

  protected select(v: boolean): void {
    this.value.set(v);
    this.onChange(v);
  }

  writeValue(v: boolean | null): void {
    this.value.set(v ?? null);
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
