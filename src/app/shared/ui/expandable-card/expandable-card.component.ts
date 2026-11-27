import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';
import { uniqueId } from '../forms/ids';

/**
 * Card expansível (Figma: Card / Expandable — Collapsed e Expanded).
 * Cabeçalho é um botão com aria-expanded; o conteúdo abre com animação de 240ms.
 *
 *   <app-expandable-card title="Detalhes da amostra" icon="folder" [(expanded)]="aberto">
 *     <p class="card-text">1.248 entrevistas em 92 municípios…</p>
 *   </app-expandable-card>
 */
@Component({
  selector: 'app-expandable-card',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-expandable-card glass', '[class.is-expanded]': 'expanded()' },
  template: `
    <h3 class="ec__heading">
      <button type="button" class="ec__header" [attr.aria-expanded]="expanded()" [attr.aria-controls]="panelId"
              (click)="expanded.set(!expanded())">
        @if (icon()) { <span class="ec__icon" aria-hidden="true"><app-icon [name]="icon()!" [size]="22" /></span> }
        <span class="ec__title">{{ title() }}</span>
        <app-icon name="chevron-down" [size]="20" class="ec__chevron" />
      </button>
    </h3>
    <div class="ec__panel" [id]="panelId" role="region" [attr.aria-label]="title()" [attr.inert]="expanded() ? null : ''">
      <div class="ec__inner"><div class="ec__content"><ng-content /></div></div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--background-page) 60%, transparent);
      box-shadow: var(--shadow-sm);
    }
    .ec__heading { margin: 0; }
    .ec__header {
      display: flex; align-items: center; gap: var(--space-3);
      width: 100%; padding: var(--space-4) var(--space-5);
      border: 0; border-radius: inherit; background: transparent; color: var(--text-primary);
      font: inherit; text-align: left; cursor: pointer;
    }
    .ec__header:focus-visible { outline: none; box-shadow: var(--focus-shadow); }
    .ec__icon {
      display: inline-flex; align-items: center; justify-content: center; flex: none;
      width: 36px; height: 36px; border-radius: var(--radius-md);
      background-color: var(--surface-brand-soft); color: var(--text-brand);
    }
    .ec__title { flex: 1; font-family: var(--font-interface); font-size: var(--type-h4-size); font-weight: var(--type-h4-weight); line-height: var(--type-h4-line); }
    .ec__chevron { color: var(--text-secondary); transition: transform var(--duration-slow) var(--ease-out); }
    :host(.is-expanded) .ec__chevron { transform: rotate(180deg); }

    /* abre/fecha com grid-template-rows (anima altura automática) */
    .ec__panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--duration-slow) var(--ease-out); }
    :host(.is-expanded) .ec__panel { grid-template-rows: 1fr; }
    .ec__inner { overflow: hidden; }
    .ec__content { padding: 0 var(--space-5) var(--space-5); border-top: 1px solid var(--border-subtle); padding-top: var(--space-4); }
  `,
})
export class ExpandableCardComponent {
  readonly title = input.required<string>();
  readonly icon = input<IconName | null>(null);
  readonly expanded = model(false);

  protected readonly panelId = uniqueId('expandable');
}
