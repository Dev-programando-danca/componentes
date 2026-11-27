import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export type EmptyStateTone = 'brand' | 'neutral' | 'danger';

/**
 * Empty State — ícone, título, explicação e próxima ação. Nunca deixe a área vazia
 * sem orientação. (Figma: Empty State — No data, No results, Error.)
 *
 *   <app-empty-state icon="folder" title="Nenhum projeto ainda"
 *                    description="Crie seu primeiro projeto para começar a coletar e analisar dados.">
 *     <button appButton><app-icon name="plus" /> Criar projeto</button>
 *   </app-empty-state>
 */
@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-empty-state glass', '[attr.data-tone]': 'tone()' },
  template: `
    <span class="es__art" aria-hidden="true"><app-icon [name]="icon()" [size]="40" /></span>
    <h3 class="es__title">{{ title() }}</h3>
    @if (description()) { <p class="es__desc">{{ description() }}</p> }
    <div class="es__actions"><ng-content /></div>
  `,
  styles: `
    :host {
      --_art-bg: var(--surface-brand-soft);
      --_art-fg: var(--text-brand);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-4);
      padding: var(--space-10) var(--space-8);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--background-page) 60%, transparent);
      text-align: center;
    }
    :host([data-tone="neutral"]) { --_art-bg: var(--surface-muted); --_art-fg: var(--text-secondary); }
    :host([data-tone="danger"]) { --_art-bg: var(--state-warning-bg); --_art-fg: var(--state-warning-fg); }
    .es__art {
      display: inline-flex; align-items: center; justify-content: center;
      width: 88px; height: 88px; border-radius: var(--radius-full);
      background-color: var(--_art-bg); color: var(--_art-fg);
    }
    .es__title { margin: 0; font-family: var(--font-interface); font-size: var(--type-h4-size); font-weight: var(--type-h4-weight); line-height: var(--type-h4-line); color: var(--text-primary); }
    .es__desc { max-width: 36ch; margin: 0; font-family: var(--font-interface); font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); color: var(--text-secondary); }
    .es__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-3); }
    .es__actions:empty { display: none; }
  `,
})
export class EmptyStateComponent {
  readonly icon = input<IconName>('folder');
  readonly title = input.required<string>();
  readonly description = input('');
  readonly tone = input<EmptyStateTone>('brand');
}
