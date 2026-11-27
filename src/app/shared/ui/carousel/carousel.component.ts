import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  OnDestroy,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { PaginationComponent } from '../pagination/pagination.component';

/** Marca cada slide do carrossel: <ng-template appCarouselSlide> … </ng-template> */
@Directive({ selector: '[appCarouselSlide]', standalone: true })
export class CarouselSlideDirective {
  readonly template = inject(TemplateRef);
}

/** Seta de navegação dos carrosséis (Figma: Carousel / Arrow — Prev/Next × estados). */
@Component({
  selector: 'button[appCarouselArrow]',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-carousel-arrow glass', type: 'button' },
  template: `<app-icon [name]="direction() === 'prev' ? 'chevron-left' : 'chevron-right'" [size]="20" />`,
  styles: `
    :host {
      display: inline-flex; align-items: center; justify-content: center; flex: none;
      width: var(--space-11); height: var(--space-11); padding: 0;
      border: 1px solid var(--border-subtle); border-radius: var(--radius-full);
      background-color: color-mix(in srgb, var(--background-page) 60%, transparent);
      color: var(--text-primary); cursor: pointer; box-shadow: var(--shadow-sm);
      transition: background-color var(--duration-base) var(--ease-out);
    }
    :host(:hover) { background-color: var(--surface-brand-soft); color: var(--text-brand); }
    :host(:focus-visible) { outline: none; box-shadow: var(--focus-shadow); }
    :host(:disabled) { background-color: color-mix(in srgb, var(--surface-muted) 60%, transparent); color: var(--text-placeholder); cursor: not-allowed; box-shadow: none; }
  `,
})
export class CarouselArrowComponent {
  readonly direction = input<'prev' | 'next'>('next');
}

export type CarouselVariant = 'image' | 'cards' | 'content';

/**
 * Carrossel (Figma: Carousel / Image, Carousel / Cards e Carousel / Content).
 * - image: um slide por vez, setas sobre a imagem, pílulas escuras embaixo.
 * - cards: título + setas em cima, 3 por vez (2 no tablet, 1 no celular), pontos embaixo.
 * - content: depoimentos, setas e contador "01 / 05".
 * Teclado: ← → quando o foco está no carrossel. Sem loop: setas desabilitam no início e no fim
 * (exceto com autoplay). Autoplay pausa no hover/foco e respeita prefers-reduced-motion.
 *
 *   <app-carousel variant="cards" title="Projetos recentes" label="Projetos recentes">
 *     @for (p of projetos; track p.id) {
 *       <ng-template appCarouselSlide><app-card>…</app-card></ng-template>
 *     }
 *   </app-carousel>
 */
@Component({
  selector: 'app-carousel',
  standalone: true,
  imports: [NgTemplateOutlet, CarouselArrowComponent, PaginationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-carousel',
    role: 'region',
    'aria-roledescription': 'carrossel',
    '[attr.aria-label]': 'label()',
    '[attr.data-variant]': 'variant()',
    '[style.--per-view]': 'perViewNow()',
    '(keydown.arrowleft)': 'prev()',
    '(keydown.arrowright)': 'next()',
    '(mouseenter)': 'paused.set(true)',
    '(mouseleave)': 'paused.set(false)',
    '(focusin)': 'paused.set(true)',
    '(focusout)': 'paused.set(false)',
  },
  template: `
    @if (variant() === 'cards') {
      <div class="cr__head">
        @if (title()) { <h3 class="cr__title">{{ title() }}</h3> }
        <div class="cr__arrows">
          <button appCarouselArrow direction="prev" [disabled]="!canPrev()" aria-label="Anterior" (click)="prev()"></button>
          <button appCarouselArrow direction="next" [disabled]="!canNext()" aria-label="Próximo" (click)="next()"></button>
        </div>
      </div>
    }

    <div class="cr__viewport">
      <div class="cr__track" [style.transform]="transform()" [attr.aria-live]="autoplay() ? 'off' : 'polite'">
        @for (slide of slides(); track $index; let i = $index) {
          <div class="cr__slide" role="group" aria-roledescription="slide"
               [attr.aria-label]="(i + 1) + ' de ' + slides().length"
               [attr.aria-hidden]="isVisible(i) ? null : 'true'" [attr.inert]="isVisible(i) ? null : ''">
            <ng-container [ngTemplateOutlet]="slide.template" />
          </div>
        }
      </div>

      @if (variant() === 'image') {
        <button appCarouselArrow direction="prev" class="cr__overlay cr__overlay--prev" [disabled]="!canPrev()" aria-label="Anterior" (click)="prev()"></button>
        <button appCarouselArrow direction="next" class="cr__overlay cr__overlay--next" [disabled]="!canNext()" aria-label="Próximo" (click)="next()"></button>
        <app-pagination class="cr__pills" theme="dark" [total]="pages()" [current]="index()" (currentChange)="goTo($event)" />
      }
    </div>

    @if (variant() === 'cards') {
      <div class="cr__foot"><app-pagination variant="dots" [total]="pages()" [current]="index()" (currentChange)="goTo($event)" /></div>
    }
    @if (variant() === 'content') {
      <div class="cr__foot cr__foot--content">
        <button appCarouselArrow direction="prev" [disabled]="!canPrev()" aria-label="Anterior" (click)="prev()"></button>
        <button appCarouselArrow direction="next" [disabled]="!canNext()" aria-label="Próximo" (click)="next()"></button>
        <span class="cr__counter" aria-hidden="true">{{ pad(index() + 1) }} / {{ pad(pages()) }}</span>
      </div>
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--space-4); --_gap: var(--space-4); }
    .cr__head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); }
    .cr__title { margin: 0; font-family: var(--font-display); font-size: var(--type-h3-size); font-weight: var(--type-h3-weight); line-height: var(--type-h3-line); color: var(--text-primary); }
    .cr__arrows { display: flex; gap: var(--space-2); }

    .cr__viewport { position: relative; overflow: hidden; border-radius: var(--radius-lg); }
    .cr__track {
      display: flex;
      gap: var(--_gap);
      transition: transform var(--duration-carousel) var(--ease-in-out);
    }
    .cr__slide {
      flex: 0 0 calc((100% - var(--_gap) * (var(--per-view) - 1)) / var(--per-view));
      min-width: 0;
    }
    .cr__slide > * { height: 100%; }

    /* image */
    :host([data-variant="image"]) { --_gap: 0px; }
    .cr__overlay { position: absolute; top: 50%; transform: translateY(-50%); }
    .cr__overlay--prev { left: var(--space-4); }
    .cr__overlay--next { right: var(--space-4); }
    .cr__pills { position: absolute; left: 50%; bottom: var(--space-4); transform: translateX(-50%); }

    /* cards */
    .cr__foot { display: flex; justify-content: center; }

    /* content (depoimentos) */
    :host([data-variant="content"]) {
      padding: var(--space-10) var(--space-10) var(--space-8);
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--surface-brand-soft) 60%, transparent);
      gap: var(--space-6);
    }
    :host([data-variant="content"]) .cr__viewport { border-radius: 0; }
    .cr__foot--content { justify-content: flex-start; align-items: center; gap: var(--space-3); }
    .cr__counter {
      margin-left: auto; font-family: var(--font-data); font-size: var(--type-data-size);
      line-height: var(--type-data-line); color: var(--text-secondary);
    }
    @media (max-width: 575.98px) {
      :host([data-variant="content"]) { padding: var(--space-6); }
    }
  `,
})
export class CarouselComponent implements OnDestroy {
  readonly variant = input<CarouselVariant>('image');
  readonly label = input.required<string>();
  readonly title = input('');
  /** cards por vez no desktop (variant="cards"); cai para 2 no tablet e 1 no celular */
  readonly perView = input(3, { transform: numberAttribute });
  /** troca automática em ms (0 = desligado) */
  readonly autoplay = input(0, { transform: numberAttribute });
  readonly loop = input(false, { transform: booleanAttribute });
  readonly index = model(0);

  protected readonly slides = contentChildren(CarouselSlideDirective);
  protected readonly paused = signal(false);
  private readonly width = signal(1200);
  private readonly host = inject(ElementRef<HTMLElement>);
  private observer?: ResizeObserver;
  private timer?: ReturnType<typeof setInterval>;

  protected readonly perViewNow = computed(() => {
    if (this.variant() !== 'cards') return 1;
    const w = this.width();
    return Math.max(1, Math.min(this.perView(), w < 576 ? 1 : w < 1024 ? 2 : this.perView()));
  });
  protected readonly pages = computed(() => Math.max(1, this.slides().length - this.perViewNow() + 1));
  protected readonly canPrev = computed(() => this.loop() || this.autoplay() > 0 || this.index() > 0);
  protected readonly canNext = computed(() => this.loop() || this.autoplay() > 0 || this.index() < this.pages() - 1);
  protected readonly transform = computed(() => {
    const v = this.perViewNow();
    return `translateX(calc(${-this.index()} * (100% + var(--_gap)) / ${v}))`;
  });

  constructor() {
    afterNextRender(() => {
      this.observer = new ResizeObserver(([entry]) => this.width.set(entry.contentRect.width));
      this.observer.observe(this.host.nativeElement);
    });

    // mantém o índice válido quando muda a largura ou a quantidade de slides
    effect(() => {
      const max = this.pages() - 1;
      if (this.index() > max) this.index.set(max);
    });

    effect((onCleanup) => {
      const ms = this.autoplay();
      const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!ms || this.paused() || reduce) return;
      this.timer = setInterval(() => this.next(), ms);
      onCleanup(() => clearInterval(this.timer));
    });
  }

  protected isVisible(i: number): boolean {
    return i >= this.index() && i < this.index() + this.perViewNow();
  }

  protected goTo(i: number): void {
    this.index.set(Math.max(0, Math.min(i, this.pages() - 1)));
  }

  prev(): void {
    const i = this.index();
    if (i > 0) this.index.set(i - 1);
    else if (this.loop() || this.autoplay()) this.index.set(this.pages() - 1);
  }

  next(): void {
    const i = this.index();
    if (i < this.pages() - 1) this.index.set(i + 1);
    else if (this.loop() || this.autoplay()) this.index.set(0);
  }

  protected pad(n: number): string {
    return String(n).padStart(2, '0');
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    clearInterval(this.timer);
  }
}
