import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { CheckboxComponent } from '../checkbox/checkbox.component';
import { IconComponent } from '../icon/icon.component';
import { FormsModule } from '@angular/forms';
import { uniqueId } from '../forms/ids';

/**
 * Concordar com termos (Figma: Acceptance / Terms — Pending e Accepted).
 * O botão de confirmar só habilita depois que a pessoa marca o checkbox.
 *
 *   <app-terms title="Termos de uso dos dados"
 *              checkboxLabel="Li e concordo com os termos de uso"
 *              (accept)="autorizar()" (cancel)="voltar()">
 *     Os dados coletados serão usados apenas para fins de pesquisa…
 *   </app-terms>
 */
@Component({
  selector: 'app-terms',
  standalone: true,
  imports: [ButtonComponent, CheckboxComponent, IconComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-terms' },
  template: `
    <section class="terms__card glass" [attr.aria-labelledby]="titleId">
      <h2 class="terms__title" [id]="titleId">{{ title() }}</h2>
      <div class="terms__body" tabindex="0" role="region" [attr.aria-label]="title()">
        <ng-content />
      </div>
      <app-checkbox [ngModel]="agreed()" (ngModelChange)="agreed.set($event)">{{ checkboxLabel() }}</app-checkbox>
      <div class="terms__actions">
        <button appButton variant="secondary" type="button" (click)="cancel.emit()">
          <app-icon name="x" /> {{ cancelLabel() }}
        </button>
        <button appButton type="button" [disabled]="!agreed()" (click)="accept.emit()">
          <app-icon name="lock" /> {{ acceptLabel() }}
        </button>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; max-width: 440px; }
    .terms__card {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-6);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--background-page) 60%, transparent);
      box-shadow: var(--shadow-md);
    }
    .terms__title {
      margin: 0;
      font-family: var(--font-interface); font-size: var(--type-h4-size); font-weight: var(--type-h4-weight);
      line-height: var(--type-h4-line); color: var(--text-primary);
    }
    .terms__body {
      max-height: 160px;
      overflow-y: auto;
      padding: var(--space-3) var(--space-4);
      border-radius: var(--radius-md);
      background-color: var(--surface-muted);
      color: var(--text-secondary);
      font-family: var(--font-interface); font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line);
    }
    .terms__body:focus-visible { outline: var(--focus-width) solid var(--focus-ring); outline-offset: var(--focus-offset); }
    .terms__actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-3); }
  `,
})
export class TermsComponent {
  readonly title = input('Termos de uso');
  readonly checkboxLabel = input('Li e concordo com os termos');
  readonly acceptLabel = input('Autorizar');
  readonly cancelLabel = input('Cancelar');
  readonly accept = output<void>();
  readonly cancel = output<void>();

  protected readonly titleId = uniqueId('terms-title');
  protected readonly agreed = signal(false);
}
