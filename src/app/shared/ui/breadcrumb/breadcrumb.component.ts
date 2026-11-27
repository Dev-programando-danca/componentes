import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, numberAttribute, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export interface BreadcrumbItem {
  label: string;
  /** rota (routerLink). O último item é sempre a página atual e não tem link. */
  link?: string | unknown[];
  icon?: IconName;
}

/**
 * Breadcrumb (Figma: Simple, With icons, Multi-level, Responsive, Highlighted).
 * Separador chevron 16px; itens anteriores são links; o atual tem aria-current="page".
 * Com mais itens que `maxVisible`, os do meio viram "…" (clique para expandir).
 *
 *   <app-breadcrumb [items]="[
 *     { label: 'Início', link: '/', icon: 'home' },
 *     { label: 'Projetos', link: '/projetos' },
 *     { label: 'Mobilidade 2026' }
 *   ]" highlighted />
 */
@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-breadcrumb' },
  template: `
    <nav [attr.aria-label]="label()">
      <ol class="bc">
        @for (item of visible(); track $index; let last = $last) {
          <li class="bc__item">
            @if (item === ellipsis) {
              <button type="button" class="bc__link bc__more" aria-label="Mostrar caminho completo" (click)="expanded.set(true)">…</button>
            } @else if (last) {
              <span class="bc__current" [class.is-highlighted]="highlighted()" aria-current="page">
                @if (item.icon) { <app-icon [name]="item.icon" [size]="16" /> }{{ item.label }}
              </span>
            } @else {
              <a class="bc__link" [routerLink]="item.link ?? null">
                @if (item.icon) { <app-icon [name]="item.icon" [size]="16" /> }{{ item.label }}
              </a>
            }
            @if (!last) { <app-icon name="chevron-right" [size]="16" class="bc__sep" /> }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    :host { display: block; }
    .bc { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
    .bc__item { display: inline-flex; align-items: center; gap: var(--space-2); }
    .bc__link, .bc__current {
      display: inline-flex; align-items: center; gap: var(--space-2);
      font-family: var(--font-interface); font-size: var(--type-label-size); line-height: var(--type-label-line);
    }
    .bc__link { color: var(--link-default); font-weight: var(--type-label-weight); text-decoration: none; border-radius: var(--radius-sm); }
    .bc__link:hover { color: var(--link-hover); text-decoration: underline; text-underline-offset: 0.15em; }
    .bc__more { padding: 0 var(--space-1); border: 0; background: none; cursor: pointer; }
    .bc__current { color: var(--text-primary); font-weight: 600; }
    .bc__current.is-highlighted {
      padding: var(--space-1) var(--space-3); border-radius: var(--radius-full);
      background-color: var(--surface-brand-soft); color: var(--text-brand);
    }
    .bc__sep { color: var(--text-placeholder); }
  `,
})
export class BreadcrumbComponent {
  readonly items = input<BreadcrumbItem[]>([]);
  readonly highlighted = input(false, { transform: booleanAttribute });
  readonly maxVisible = input(4, { transform: numberAttribute });
  readonly label = input('Você está em');

  protected readonly ellipsis: BreadcrumbItem = { label: '…' };
  protected readonly expanded = signal(false);
  protected readonly visible = computed(() => {
    const all = this.items();
    if (this.expanded() || all.length <= this.maxVisible()) return all;
    return [all[0], this.ellipsis, ...all.slice(-(this.maxVisible() - 2))];
  });
}
