import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface PageTab {
  label: string;
  link: string;
}

/**
 * Cabeçalho de página com abas (Figma: Navbar — Secondary).
 * Sobretítulo + título à esquerda, ações à direita (busca, botões) e abas por rota.
 *
 *   <app-page-header overline="Projeto · SNG-2026-041" title="Mobilidade urbana 2026" [tabs]="abas">
 *     <button pageHeaderActions appButton variant="secondary" size="sm">Exportar</button>
 *     <button pageHeaderActions appButton size="sm">Nova coleta</button>
 *   </app-page-header>
 */
@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-page-header glass' },
  template: `
    <div class="ph__top">
      <div class="ph__titles">
        @if (overline()) { <p class="ph__overline">{{ overline() }}</p> }
        <h1 class="ph__title">{{ title() }}</h1>
      </div>
      <div class="ph__actions"><ng-content select="[pageHeaderActions]" /></div>
    </div>
    @if (tabs().length) {
      <nav class="ph__tabs" [attr.aria-label]="tabsLabel()">
        @for (tab of tabs(); track tab.link) {
          <a class="ph__tab" [routerLink]="tab.link" routerLinkActive="is-active" ariaCurrentWhenActive="page">{{ tab.label }}</a>
        }
      </nav>
    }
  `,
  styles: `
    :host {
      display: block;
      border-bottom: 1px solid var(--border-subtle);
      background-color: color-mix(in srgb, var(--background-page) 60%, transparent);
    }
    .ph__top {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-4);
      padding: var(--space-5) var(--space-8) var(--space-3);
    }
    .ph__titles { display: flex; flex-direction: column; gap: var(--space-1); min-width: 0; }
    .ph__overline {
      margin: 0; font-family: var(--font-data); font-size: var(--type-overline-size); font-weight: var(--type-overline-weight);
      line-height: var(--type-overline-line); letter-spacing: var(--type-overline-spacing); text-transform: uppercase;
      color: var(--text-secondary);
    }
    .ph__title {
      margin: 0; font-family: var(--font-display); font-size: var(--type-h3-size); font-weight: var(--type-h3-weight);
      line-height: var(--type-h3-line); color: var(--text-primary);
    }
    .ph__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
    .ph__actions:empty { display: none; }
    .ph__tabs { display: flex; gap: var(--space-6); padding: 0 var(--space-8); overflow-x: auto; }
    .ph__tab {
      position: relative; padding: var(--space-1) 0 var(--space-3);
      color: var(--text-secondary); font-family: var(--font-interface); font-size: var(--type-label-size);
      font-weight: var(--type-label-weight); line-height: var(--type-label-line); text-decoration: none; white-space: nowrap;
    }
    .ph__tab::after {
      content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; border-radius: var(--radius-full);
      background-color: var(--action-primary); transform: scaleX(0); transition: transform var(--duration-slow) var(--ease-out);
    }
    .ph__tab:hover { color: var(--text-primary); }
    .ph__tab.is-active { color: var(--text-brand); font-weight: 600; }
    .ph__tab.is-active::after { transform: scaleX(1); }

    @media (max-width: 767.98px) {
      .ph__top { padding-inline: var(--space-4); }
      .ph__tabs { padding-inline: var(--space-4); gap: var(--space-4); }
      .ph__title { font-size: 22px; line-height: 30px; }
    }
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly overline = input('');
  readonly tabs = input<PageTab[]>([]);
  readonly tabsLabel = input('Seções da página');
}
