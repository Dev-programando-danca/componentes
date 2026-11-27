import { ChangeDetectionStrategy, Component, computed, input, model, numberAttribute } from '@angular/core';

/**
 * Paginação de carrossel (Figma: Pagination / Dots e Pagination / Pills —
 * Theme=Light/Dark, Orientation=Horizontal/Vertical).
 * Cada indicador é um botão "Ir para o slide N"; o atual tem aria-current.
 * Ativo muda por cor E forma/tamanho (não depende só da cor).
 *
 *   <app-pagination [total]="5" [(current)]="slide" />
 *   <app-pagination [total]="5" [(current)]="slide" variant="dots" theme="dark" />
 *   <app-pagination [total]="5" [(current)]="slide" orientation="vertical" />
 */
@Component({
  selector: 'app-pagination',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-pagination',
    '[attr.data-variant]': 'variant()',
    '[attr.data-theme]': 'theme()',
    '[attr.data-orientation]': 'orientation()',
  },
  template: `
    <div class="pg glass" role="group" [attr.aria-label]="label()">
      @for (i of indexes(); track i) {
        <button type="button" class="pg__item" [class.is-active]="i === current()"
                [attr.aria-current]="i === current() ? 'true' : null"
                [attr.aria-label]="'Ir para o slide ' + (i + 1)"
                (click)="current.set(i)"></button>
      }
    </div>
  `,
  styles: `
    :host {
      --_active: var(--action-primary);
      --_inactive: var(--color-neutral-400);
      --_bg: color-mix(in srgb, var(--background-page) 60%, transparent);
      display: inline-flex;
    }
    :host([data-theme="dark"]) {
      --_active: var(--action-accent);
      --_inactive: var(--color-green-200);
      --_bg: color-mix(in srgb, var(--color-green-950) 55%, transparent); /* fixo: fica sobre foto nos dois temas */
    }
    .pg {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2);
      border-radius: var(--radius-full);
      background-color: var(--_bg);
    }
    :host([data-variant="dots"]) .pg { gap: var(--space-3); }
    :host([data-orientation="vertical"]) .pg { flex-direction: column; }

    .pg__item {
      position: relative;
      width: 8px;
      height: 8px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-full);
      background-color: var(--_inactive);
      cursor: pointer;
      transition:
        width var(--duration-slow) var(--ease-out),
        height var(--duration-slow) var(--ease-out),
        background-color var(--duration-slow) var(--ease-out);
    }
    /* área de toque maior que o desenho */
    .pg__item::before { content: ""; position: absolute; inset: -8px; }
    .pg__item:hover { background-color: var(--_active); opacity: 0.7; }
    .pg__item:focus-visible { outline: none; box-shadow: var(--focus-shadow); }
    .pg__item.is-active { background-color: var(--_active); opacity: 1; }

    /* pílulas: ativo 28×8 (vertical 8×28) */
    :host(:not([data-variant="dots"])) .pg__item.is-active { width: 28px; }
    :host(:not([data-variant="dots"])[data-orientation="vertical"]) .pg__item.is-active { width: 8px; height: 28px; }
    /* pontos: ativo 10×10 */
    :host([data-variant="dots"]) .pg__item.is-active { width: 10px; height: 10px; }
  `,
})
export class PaginationComponent {
  readonly total = input.required({ transform: numberAttribute });
  readonly current = model(0);
  readonly variant = input<'pills' | 'dots'>('pills');
  readonly theme = input<'light' | 'dark'>('light');
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  readonly label = input('Escolher slide');

  protected readonly indexes = computed(() => Array.from({ length: this.total() }, (_, i) => i));
}
