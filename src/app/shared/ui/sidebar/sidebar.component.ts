import { ChangeDetectionStrategy, Component, input, model, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';
import { LogoComponent } from '../logo/logo.component';

export interface SidebarLink {
  label: string;
  icon: IconName;
  link?: string;
  children?: { label: string; link: string }[];
}

export interface SidebarSection {
  title?: string;
  items: SidebarLink[];
}

export interface SidebarUser {
  name: string;
  role?: string;
  initials: string;
}

/**
 * Sidebar (Figma: Sidebar — Expanded e Collapsed; Sidebar / Item — Default, Hover,
 * Focus, Selected). Escura e translúcida como a Navbar, com o efeito Vidro.
 * O item ativo vem da rota atual (routerLinkActive).
 *
 *   <app-sidebar [sections]="menu" [user]="{ name: 'Wallace Toledo', role: 'Analista', initials: 'WT' }"
 *                [(collapsed)]="recolhida" />
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-sidebar glass', '[class.is-collapsed]': 'collapsed()' },
  template: `
    <div class="sb__top">
      <a class="sb__brand" routerLink="/" aria-label="Sinergia — início">
        <app-logo [width]="collapsed() ? 46 : 72" />
      </a>
      <button type="button" class="sb__collapse" (click)="collapsed.set(!collapsed())"
              [attr.aria-label]="collapsed() ? 'Expandir menu' : 'Recolher menu'" [attr.aria-expanded]="!collapsed()">
        <app-icon [name]="collapsed() ? 'chevron-right' : 'chevron-left'" [size]="20" />
      </button>
    </div>

    <nav class="sb__nav" [attr.aria-label]="label()">
      @for (section of sections(); track $index) {
        @if (section.title) {
          @if (collapsed()) { <hr class="sb__divider" /> }
          @else { <p class="sb__section">{{ section.title }}</p> }
        }
        <ul class="sb__list">
          @for (item of section.items; track item.label) {
            <li>
              @if (item.children?.length) {
                <button type="button" class="sb__item" [attr.aria-expanded]="isOpen(item.label)"
                        [attr.aria-label]="collapsed() ? item.label : null" [attr.title]="collapsed() ? item.label : null"
                        (click)="toggleGroup(item.label)">
                  <app-icon [name]="item.icon" [size]="20" />
                  <span class="sb__label">{{ item.label }}</span>
                  <app-icon name="chevron-down" [size]="16" class="sb__chevron" />
                </button>
                @if (isOpen(item.label) && !collapsed()) {
                  <ul class="sb__sub">
                    @for (child of item.children; track child.link) {
                      <li>
                        <a class="sb__subitem" [routerLink]="child.link" routerLinkActive="is-active" ariaCurrentWhenActive="page">
                          {{ child.label }}
                        </a>
                      </li>
                    }
                  </ul>
                }
              } @else {
                <a class="sb__item" [routerLink]="item.link" routerLinkActive="is-active" ariaCurrentWhenActive="page"
                   [routerLinkActiveOptions]="{ exact: item.link === '/' }"
                   [attr.aria-label]="collapsed() ? item.label : null" [attr.title]="collapsed() ? item.label : null">
                  <app-icon [name]="item.icon" [size]="20" />
                  <span class="sb__label">{{ item.label }}</span>
                </a>
              }
            </li>
          }
        </ul>
      }
    </nav>

    @if (user(); as u) {
      <div class="sb__user">
        <span class="sb__avatar" aria-hidden="true">{{ u.initials }}</span>
        <span class="sb__who">
          <span class="sb__name">{{ u.name }}</span>
          @if (u.role) { <span class="sb__role">{{ u.role }}</span> }
        </span>
      </div>
    }
  `,
  styles: `
    :host {
      --sb-fg: var(--color-neutral-0);
      --sb-muted: rgb(255 255 255 / 0.72);
      --sb-faint: rgb(255 255 255 / 0.56);
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      width: 264px;
      height: 100%;
      min-height: 0;
      padding: var(--space-5) var(--space-4);
      background-color: color-mix(in srgb, var(--color-neutral-900) 64%, transparent);
      color: var(--sb-fg);
      transition: width var(--duration-slow) var(--ease-out);
    }
    :host(.is-collapsed) { width: 72px; padding-inline: var(--space-3); }

    .sb__top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding: 0 0 var(--space-4) var(--space-1); }
    :host(.is-collapsed) .sb__top { flex-direction: column; padding-left: 0; }
    .sb__brand { display: inline-flex; color: var(--sb-fg); border-radius: var(--radius-sm); }
    .sb__collapse {
      display: inline-flex; padding: var(--space-1); border: 0; border-radius: var(--radius-sm);
      background: transparent; color: var(--sb-muted); cursor: pointer;
    }
    .sb__collapse:hover { color: var(--sb-fg); background-color: rgb(255 255 255 / 0.12); }

    .sb__nav { display: flex; flex: 1; flex-direction: column; gap: var(--space-1); min-height: 0; overflow-y: auto; }
    .sb__section {
      margin: 0; padding: var(--space-4) 0 var(--space-2) var(--space-3);
      font-family: var(--font-data); font-size: var(--type-overline-size); font-weight: var(--type-overline-weight);
      line-height: var(--type-overline-line); letter-spacing: var(--type-overline-spacing); text-transform: uppercase;
      color: var(--sb-faint);
    }
    .sb__divider { margin: var(--space-3) var(--space-2); border: 0; border-top: 1px solid rgb(255 255 255 / 0.16); }
    .sb__list, .sb__sub { display: flex; flex-direction: column; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }

    .sb__item {
      position: relative;
      display: flex; align-items: center; gap: var(--space-3);
      width: 100%; padding: var(--space-3);
      border: 0; border-radius: var(--radius-md);
      background: transparent; color: var(--sb-fg);
      font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: var(--type-label-weight);
      line-height: var(--type-label-line); text-align: left; text-decoration: none; cursor: pointer;
      transition: background-color var(--duration-base) var(--ease-out);
    }
    .sb__item app-icon { color: var(--sb-muted); }
    .sb__item:hover { background-color: rgb(255 255 255 / 0.24); color: var(--sb-fg); }
    .sb__item:focus-visible { outline: none; background-color: rgb(255 255 255 / 0.24); box-shadow: 0 0 0 2px var(--focus-ring-inverse); }
    .sb__item.is-active {
      background-color: color-mix(in srgb, var(--color-green-50) 92%, transparent);
      color: var(--color-green-700);
    }
    .sb__item.is-active app-icon { color: var(--color-green-700); }
    .sb__item.is-active::before {
      content: ""; position: absolute; left: 0; top: 50%; width: 3px; height: 24px;
      border-radius: var(--radius-full); background-color: var(--action-primary); transform: translateY(-50%);
    }
    .sb__label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sb__chevron { transition: transform var(--duration-slow) var(--ease-out); }
    [aria-expanded="true"] > .sb__chevron { transform: rotate(180deg); }
    :host(.is-collapsed) .sb__item { justify-content: center; }
    :host(.is-collapsed) .sb__label, :host(.is-collapsed) .sb__chevron { display: none; }

    .sb__sub { padding-left: var(--space-11); }
    .sb__subitem {
      display: block; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md);
      color: var(--sb-muted); font-family: var(--font-interface); font-size: var(--type-body-sm-size);
      line-height: var(--type-body-sm-line); text-decoration: none;
    }
    .sb__subitem:hover { background-color: rgb(255 255 255 / 0.24); color: var(--sb-fg); }
    .sb__subitem:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--focus-ring-inverse); }
    .sb__subitem.is-active { background-color: var(--color-neutral-50); color: var(--color-green-700); font-weight: 500; }

    .sb__user {
      display: flex; align-items: center; gap: var(--space-3);
      margin-top: var(--space-2); padding: var(--space-4) 0 0 var(--space-2);
      border-top: 1px solid rgb(255 255 255 / 0.16);
    }
    :host(.is-collapsed) .sb__user { justify-content: center; padding-left: 0; }
    :host(.is-collapsed) .sb__who { display: none; }
    .sb__avatar {
      display: inline-flex; align-items: center; justify-content: center; flex: none;
      width: 36px; height: 36px; border-radius: var(--radius-full);
      background-color: var(--color-green-200); color: var(--color-green-900);
      font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: 600;
    }
    .sb__who { display: flex; flex-direction: column; min-width: 0; }
    .sb__name { font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: var(--type-label-weight); line-height: var(--type-label-line); }
    .sb__role { font-family: var(--font-interface); font-size: var(--type-caption-size); line-height: var(--type-caption-line); color: var(--sb-muted); }
  `,
})
export class SidebarComponent {
  readonly sections = input<SidebarSection[]>([]);
  readonly user = input<SidebarUser | null>(null);
  readonly label = input('Menu principal');
  readonly collapsed = model(false);

  private readonly openGroups = signal<ReadonlySet<string>>(new Set());

  protected isOpen(label: string): boolean {
    return this.openGroups().has(label);
  }

  protected toggleGroup(label: string): void {
    if (this.collapsed()) {
      this.collapsed.set(false);
      this.openGroups.update((s) => new Set(s).add(label));
      return;
    }
    this.openGroups.update((s) => {
      const next = new Set(s);
      next.has(label) ? next.delete(label) : next.add(label);
      return next;
    });
  }
}
