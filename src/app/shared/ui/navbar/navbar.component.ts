import { ChangeDetectionStrategy, Component, ElementRef, inject, input, model, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { LogoComponent } from '../logo/logo.component';
import { uniqueId } from '../forms/ids';

export interface NavbarLink {
  label: string;
  link?: string;
  children?: { label: string; link: string }[];
}

/**
 * Navbar principal (Figma: Navbar — Primary Desktop, Tablet e Mobile).
 * Pílula escura translúcida com Vidro: logo, links (com submenu), seletor PT/EN e ações.
 * Abaixo de 1024px os links vão para um menu aberto pelo botão ☰.
 *
 *   <app-navbar [links]="links" [(language)]="idioma">
 *     <a navbarActions routerLink="/login" class="navbar-link">Login</a>
 *   </app-navbar>
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-navbar',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeAll()',
  },
  template: `
    <header class="nb glass">
      <button type="button" class="nb__menu-btn" [attr.aria-expanded]="mobileOpen()" [attr.aria-controls]="navId"
              [attr.aria-label]="mobileOpen() ? 'Fechar menu' : 'Abrir menu'" (click)="mobileOpen.set(!mobileOpen())">
        <app-icon [name]="mobileOpen() ? 'x' : 'menu'" [size]="22" />
      </button>

      <a class="nb__brand" routerLink="/" aria-label="Sinergia — início"><app-logo /></a>

      <nav class="nb__nav" [class.is-open]="mobileOpen()" [id]="navId" [attr.aria-label]="label()">
        <ul class="nb__links">
          @for (item of links(); track item.label) {
            <li class="nb__entry">
              @if (item.children?.length) {
                <button type="button" class="nb__link" [attr.aria-expanded]="openMenu() === item.label"
                        (click)="toggleMenu(item.label)">
                  {{ item.label }} <app-icon name="chevron-down" [size]="16" class="nb__chevron" />
                </button>
                @if (openMenu() === item.label) {
                  <ul class="nb__submenu glass">
                    @for (child of item.children; track child.link) {
                      <li><a class="nb__subitem" [routerLink]="child.link" (click)="closeAll()">{{ child.label }}</a></li>
                    }
                  </ul>
                }
              } @else {
                <a class="nb__link" [routerLink]="item.link" routerLinkActive="is-active" ariaCurrentWhenActive="page"
                   (click)="closeAll()">{{ item.label }}</a>
              }
            </li>
          }
        </ul>
      </nav>

      <div class="nb__actions">
        @if (languages().length > 1) {
          <div class="nb__lang" role="group" aria-label="Idioma">
            @for (lang of languages(); track lang) {
              <button type="button" class="nb__lang-btn" [class.is-active]="language() === lang"
                      [attr.aria-pressed]="language() === lang" (click)="language.set(lang)">{{ lang }}</button>
            }
          </div>
          <span class="nb__divider" aria-hidden="true"></span>
        }
        <ng-content select="[navbarActions]" />
      </div>
    </header>
  `,
  styles: `
    :host { display: block; }
    .nb {
      display: flex;
      align-items: center;
      gap: var(--space-8);
      min-height: 64px;
      padding: var(--space-2) var(--space-10);
      border-radius: var(--radius-full);
      background-color: color-mix(in srgb, var(--color-neutral-900) 92%, transparent);
      color: var(--color-neutral-0);
      box-shadow: var(--shadow-lg);
    }
    .nb__brand { display: inline-flex; color: var(--color-neutral-0); border-radius: var(--radius-sm); }
    .nb__menu-btn { display: none; }

    .nb__nav { flex: 1; display: flex; justify-content: center; }
    .nb__links { display: flex; align-items: center; gap: var(--space-14); margin: 0; padding: 0; list-style: none; }
    .nb__entry { position: relative; }
    .nb__link {
      display: inline-flex; align-items: center; gap: var(--space-2);
      padding: var(--space-2) 0; border: 0; background: none;
      color: var(--color-neutral-0); font-family: var(--font-interface); font-size: var(--type-label-size);
      font-weight: var(--type-label-weight); line-height: var(--type-label-line);
      text-decoration: none; cursor: pointer; white-space: nowrap; border-radius: var(--radius-sm);
    }
    .nb__link:hover, .nb__link.is-active { color: var(--color-sand-200); }
    .nb__link:focus-visible, .nb__lang-btn:focus-visible, .nb__brand:focus-visible, .nb__menu-btn:focus-visible {
      outline: 2px solid var(--focus-ring-inverse); outline-offset: 2px;
    }
    .nb__chevron { transition: transform var(--duration-slow) var(--ease-out); }
    [aria-expanded="true"] > .nb__chevron { transform: rotate(180deg); }

    .nb__submenu {
      position: absolute; top: calc(100% + var(--space-3)); left: 50%; z-index: 30;
      min-width: 200px; margin: 0; padding: var(--space-2); list-style: none;
      border-radius: var(--radius-lg); transform: translateX(-50%);
      background-color: color-mix(in srgb, var(--color-neutral-900) 92%, transparent);
      box-shadow: var(--shadow-lg);
      animation: nb-in var(--duration-slow) var(--ease-out);
    }
    .nb__subitem {
      display: block; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md);
      color: var(--color-neutral-0); font-family: var(--font-interface); font-size: var(--type-body-sm-size);
      line-height: var(--type-body-sm-line); text-decoration: none;
    }
    .nb__subitem:hover, .nb__subitem:focus-visible { outline: none; background-color: rgb(255 255 255 / 0.16); }

    .nb__actions { display: flex; align-items: center; gap: var(--space-6); margin-left: auto; }
    .nb__lang { display: inline-flex; gap: var(--space-1); }
    .nb__lang-btn {
      padding: var(--space-1) var(--space-3); border: 0; border-radius: var(--radius-full);
      background: transparent; color: var(--color-neutral-0);
      font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: 600; line-height: var(--type-label-line);
      cursor: pointer;
    }
    .nb__lang-btn:hover { background-color: rgb(255 255 255 / 0.12); }
    .nb__lang-btn.is-active { background-color: rgb(255 255 255 / 0.24); }
    .nb__divider { width: 1px; height: var(--space-8); background-color: rgb(255 255 255 / 0.24); }

    @keyframes nb-in { from { opacity: 0; transform: translate(-50%, -4px); } }

    /* Tablet e mobile: links no menu ☰ */
    @media (max-width: 1023.98px) {
      .nb { gap: var(--space-3); padding: var(--space-2) var(--space-4); }
      .nb__menu-btn {
        display: inline-flex; padding: var(--space-3); border: 0; border-radius: var(--radius-full);
        background: transparent; color: var(--color-neutral-0); cursor: pointer;
      }
      .nb__nav {
        display: none;
        position: absolute; top: calc(100% + var(--space-2)); left: 0; right: 0; z-index: 30;
        padding: var(--space-3); border-radius: var(--radius-lg);
        background-color: color-mix(in srgb, var(--color-neutral-900) 96%, transparent);
        box-shadow: var(--shadow-lg);
      }
      .nb__nav.is-open { display: block; }
      .nb__links { flex-direction: column; align-items: stretch; gap: var(--space-1); }
      .nb__link { width: 100%; padding: var(--space-3); justify-content: space-between; }
      .nb__submenu { position: static; transform: none; box-shadow: none; padding-left: var(--space-4); animation: none; }
      :host { position: relative; }
      .nb__actions { gap: var(--space-3); }
    }
    @media (max-width: 575.98px) {
      .nb__lang, .nb__divider { display: none; }
    }
  `,
})
export class NavbarComponent {
  readonly links = input<NavbarLink[]>([]);
  readonly languages = input<string[]>(['PT', 'EN']);
  readonly language = model('PT');
  readonly label = input('Navegação principal');

  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly navId = uniqueId('navbar-links');
  protected readonly openMenu = signal<string | null>(null);
  protected readonly mobileOpen = signal(false);

  protected toggleMenu(label: string): void {
    this.openMenu.update((cur) => (cur === label ? null : label));
  }

  protected closeAll(): void {
    this.openMenu.set(null);
    this.mobileOpen.set(false);
  }

  protected onDocumentClick(e: MouseEvent): void {
    if (!this.host.nativeElement.contains(e.target as Node)) this.closeAll();
  }
}
