import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type CardTone = 'default' | 'brand' | 'inverse';
export type CardLayout = 'vertical' | 'horizontal';

/**
 * Card — superfície de vidro para agrupar conteúdo.
 * Cobre os cards de conteúdo do Figma: Default, Information (tone="brand"),
 * Profile, Image, Action, Featured (tone="inverse"), Vertical e Horizontal.
 *
 * Mídia opcional com o atributo cardMedia. Classes de apoio (globais):
 * .card-eyebrow · .card-title · .card-text · .card-meta · .card-actions ·
 * .card-icon-box · .card-media-placeholder · .card-avatar
 *
 *   <app-card>
 *     <app-badge>Rascunho</app-badge>
 *     <h3 class="card-title">Título do card</h3>
 *     <p class="card-text">Texto de apoio do card.</p>
 *     <div class="card-actions"><a appButton variant="text" size="sm" href="…">Saiba mais</a></div>
 *   </app-card>
 *
 *   <app-card layout="horizontal">
 *     <img cardMedia src="capa.jpg" alt="…" />
 *     …
 *   </app-card>
 */
@Component({
  selector: 'app-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-card glass',
    '[attr.data-tone]': 'tone()',
    '[attr.data-layout]': 'layout()',
  },
  template: `
    <div class="ds-card__media"><ng-content select="[cardMedia]" /></div>
    <div class="ds-card__body"><ng-content /></div>
  `,
  styles: `
    :host {
      --card-title: var(--text-primary);
      --card-text: var(--text-secondary);
      --card-eyebrow: var(--text-brand);
      --card-bg: color-mix(in srgb, var(--background-page) 60%, transparent);
      --card-border: var(--border-subtle);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid var(--card-border);
      border-radius: var(--radius-lg);
      background-color: var(--card-bg);
      box-shadow: var(--shadow-sm);
      color: var(--card-title);
    }
    :host([data-tone="brand"]) {
      --card-bg: color-mix(in srgb, var(--surface-brand-soft) 60%, transparent);
      --card-border: var(--color-green-200);
    }
    :host([data-tone="inverse"]) {
      --card-title: var(--text-on-inverse);
      --card-text: var(--text-on-inverse-muted);
      --card-eyebrow: var(--text-on-inverse-muted);
      --card-bg: color-mix(in srgb, var(--surface-inverse) 85%, transparent);
      --card-border: transparent;
      box-shadow: var(--shadow-md);
    }
    :host([data-layout="horizontal"]) { flex-direction: row; }

    .ds-card__media { display: contents; }
    .ds-card__media > * { display: block; }

    .ds-card__body {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--space-4);
      min-width: 0;
      padding: var(--space-6);
    }
    :host([data-tone="inverse"]) .ds-card__body { padding: var(--space-7); }

    @media (max-width: 575.98px) {
      :host([data-layout="horizontal"]) { flex-direction: column; }
    }
  `,
})
export class CardComponent {
  readonly tone = input<CardTone>('default');
  readonly layout = input<CardLayout>('vertical');
}
