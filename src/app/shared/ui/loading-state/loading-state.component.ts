import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { SpinnerComponent } from '../spinner/spinner.component';

/**
 * Estado de carregamento (Figma: Loading State — Section, Inline, Card overlay).
 * - section: bloco centralizado (spinner grande + título + descrição) no lugar do conteúdo.
 * - inline: faixa discreta dentro de um formulário ou lista.
 * - overlay: cobre o conteúdo projetado enquanto ele atualiza (o conteúdo fica inert).
 *
 *   <app-loading-state title="Carregando pesquisas" description="Isso leva só alguns segundos." />
 *   <app-loading-state variant="inline" title="Salvando rascunho…" />
 *   <app-loading-state variant="overlay" [active]="atualizando"> <app-card>…</app-card> </app-loading-state>
 */
@Component({
  selector: 'app-loading-state',
  standalone: true,
  imports: [SpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-loading', '[attr.data-variant]': 'variant()' },
  template: `
    @switch (variant()) {
      @case ('inline') {
        <div class="ls-inline" role="status">
          <app-spinner size="sm" />
          <span>{{ title() || 'Carregando…' }}</span>
        </div>
      }
      @case ('overlay') {
        <div class="ls-overlay" [attr.aria-busy]="active() ? 'true' : null">
          <div class="ls-overlay__content" [attr.inert]="active() ? '' : null"><ng-content /></div>
          @if (active()) {
            <div class="ls-overlay__scrim" role="status">
              <app-spinner size="md" />
              <span>{{ title() || 'Atualizando…' }}</span>
            </div>
          }
        </div>
      }
      @default {
        <div class="ls-section" role="status">
          <app-spinner size="lg" />
          <h4 class="ls-section__title">{{ title() || 'Carregando…' }}</h4>
          @if (description()) { <p class="ls-section__text">{{ description() }}</p> }
        </div>
      }
    }
  `,
  styles: `
    :host { display: block; }
    .ls-section {
      display: flex; flex-direction: column; align-items: center; text-align: center;
      gap: var(--space-3); padding: var(--space-12) var(--space-6);
    }
    .ls-section app-spinner { margin-bottom: var(--space-2); }
    .ls-section__title {
      margin: 0; font-family: var(--font-interface); font-size: var(--type-h4-size);
      line-height: var(--type-h4-line); font-weight: var(--type-h4-weight); color: var(--text-primary);
    }
    .ls-section__text { margin: 0; max-width: 40ch; font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); color: var(--text-secondary); }

    .ls-inline {
      display: flex; align-items: center; gap: var(--space-3);
      padding: var(--space-3) var(--space-4); border-radius: var(--radius-md);
      background-color: color-mix(in srgb, var(--surface-muted) 60%, transparent);
      font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); color: var(--text-secondary);
    }

    .ls-overlay { position: relative; }
    .ls-overlay__scrim {
      position: absolute; inset: 0; z-index: 1;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-3);
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--background-page) 72%, transparent);
      font-size: var(--type-label-size); font-weight: var(--type-label-weight); color: var(--text-primary);
      animation: ls-fade var(--duration-medium) var(--ease-out);
    }
    @keyframes ls-fade { from { opacity: 0; } }
  `,
})
export class LoadingStateComponent {
  readonly variant = input<'section' | 'inline' | 'overlay'>('section');
  readonly title = input('');
  readonly description = input('');
  /** só para variant="overlay" */
  readonly active = input(true, { transform: booleanAttribute });
}
