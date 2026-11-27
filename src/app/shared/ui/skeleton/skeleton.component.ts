import { ChangeDetectionStrategy, Component, computed, input, numberAttribute } from '@angular/core';

/**
 * Skeleton (Figma: Skeleton — Type=Card/List/Text).
 * Placeholder de carregamento; o brilho (shimmer) some com prefers-reduced-motion.
 * O leitor de tela ouve só "Carregando…" (o desenho fica aria-hidden).
 *
 *   <app-skeleton type="card" />
 *   <app-skeleton type="list" [lines]="4" />
 *   <app-skeleton type="text" [lines]="3" />
 */
@Component({
  selector: 'app-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-skeleton', role: 'status', '[attr.data-type]': 'type()' },
  template: `
    <span class="visually-hidden">{{ label() }}</span>
    <div aria-hidden="true">
      @switch (type()) {
        @case ('card') {
          <div class="sk-card">
            <div class="sk sk--media"></div>
            <div class="sk sk--line" style="width: 40%"></div>
            <div class="sk sk--title" style="width: 75%"></div>
            <div class="sk sk--line"></div>
            <div class="sk sk--line" style="width: 85%"></div>
          </div>
        }
        @case ('list') {
          <div class="sk-list">
            @for (i of rows(); track i) {
              <div class="sk-list__row">
                <div class="sk sk--avatar"></div>
                <div class="sk-list__text">
                  <div class="sk sk--line" style="width: 55%"></div>
                  <div class="sk sk--line" style="width: 35%"></div>
                </div>
              </div>
            }
          </div>
        }
        @default {
          <div class="sk-text">
            @for (i of rows(); track i; let last = $last) {
              <div class="sk sk--line" [style.width]="last ? '60%' : '100%'"></div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .sk {
      border-radius: var(--radius-sm);
      background-color: var(--color-neutral-100);
      background-image: linear-gradient(90deg, transparent 0, color-mix(in srgb, var(--color-neutral-0) 60%, transparent) 50%, transparent 100%);
      background-size: 200% 100%;
      background-repeat: no-repeat;
      animation: sk-shimmer 1.4s linear infinite;
    }
    :host-context([data-theme="dark"]) .sk, :host-context(.dark) .sk {
      background-color: var(--color-neutral-700);
      background-image: linear-gradient(90deg, transparent 0, color-mix(in srgb, var(--color-neutral-0) 8%, transparent) 50%, transparent 100%);
    }
    @keyframes sk-shimmer { from { background-position: 150% 0; } to { background-position: -50% 0; } }
    @media (prefers-reduced-motion: reduce) { .sk { animation: none; background-image: none; } }

    .sk--line { height: 12px; }
    .sk--title { height: 20px; }
    .sk--media { height: 160px; border-radius: var(--radius-md); }
    .sk--avatar { width: 40px; height: 40px; flex: none; border-radius: var(--radius-full); }

    .sk-card {
      display: flex; flex-direction: column; gap: var(--space-3);
      padding: var(--space-4); border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg); background-color: var(--surface-default);
    }
    .sk-card .sk--media { margin-bottom: var(--space-1); }
    .sk-list { display: flex; flex-direction: column; gap: var(--space-4); }
    .sk-list__row { display: flex; align-items: center; gap: var(--space-3); }
    .sk-list__text { flex: 1; display: flex; flex-direction: column; gap: var(--space-2); }
    .sk-text { display: flex; flex-direction: column; gap: var(--space-2); }
  `,
})
export class SkeletonComponent {
  readonly type = input<'card' | 'list' | 'text'>('text');
  readonly lines = input(3, { transform: numberAttribute });
  readonly label = input('Carregando…');

  protected readonly rows = computed(() => Array.from({ length: Math.max(1, this.lines()) }, (_, i) => i));
}
