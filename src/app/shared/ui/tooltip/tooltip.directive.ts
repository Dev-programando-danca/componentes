import { DOCUMENT, Directive, ElementRef, OnDestroy, inject, input } from '@angular/core';
import { uniqueId } from '../forms/ids';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/**
 * Tooltip — texto curto de apoio no hover e no foco, com atraso de 300ms
 * (Figma: Tooltip — Top, Bottom, Left, Right). Fundo neutral-900, texto branco, máx. 240px.
 * Liga o texto ao elemento com aria-describedby. Esc fecha.
 *
 *   <button appButton iconOnly variant="ghost" aria-label="Exportar" appTooltip="Exportar relatório em PDF">
 *     <app-icon name="file" />
 *   </button>
 *   <span appTooltip="Margem de erro de ±2 p.p." tooltipPlacement="right" tabindex="0">±2 p.p.</span>
 */
@Directive({
  selector: '[appTooltip]',
  standalone: true,
  host: {
    '(mouseenter)': 'scheduleShow()',
    '(mouseleave)': 'hide()',
    '(focusin)': 'scheduleShow()',
    '(focusout)': 'hide()',
    '(keydown.escape)': 'hide()',
  },
})
export class TooltipDirective implements OnDestroy {
  readonly text = input.required<string>({ alias: 'appTooltip' });
  readonly placement = input<TooltipPlacement>('top', { alias: 'tooltipPlacement' });

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);
  private readonly id = uniqueId('tooltip');
  private el: HTMLElement | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected scheduleShow(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.show(), 300);
  }

  private show(): void {
    if (!this.text() || this.el) return;
    const tip = this.document.createElement('div');
    tip.id = this.id;
    tip.setAttribute('role', 'tooltip');
    tip.className = 'ds-tooltip';
    tip.dataset['placement'] = this.placement();
    tip.textContent = this.text();
    this.document.body.appendChild(tip);
    this.el = tip;
    this.host.nativeElement.setAttribute('aria-describedby', this.id);
    this.position();
  }

  private position(): void {
    if (!this.el) return;
    const r = this.host.nativeElement.getBoundingClientRect();
    const t = this.el.getBoundingClientRect();
    const gap = 8;
    let top = 0;
    let left = 0;
    switch (this.placement()) {
      case 'bottom': top = r.bottom + gap; left = r.left + r.width / 2 - t.width / 2; break;
      case 'left': top = r.top + r.height / 2 - t.height / 2; left = r.left - t.width - gap; break;
      case 'right': top = r.top + r.height / 2 - t.height / 2; left = r.right + gap; break;
      default: top = r.top - t.height - gap; left = r.left + r.width / 2 - t.width / 2;
    }
    const max = this.document.documentElement.clientWidth - t.width - 8;
    this.el.style.top = `${Math.max(8, top) + window.scrollY}px`;
    this.el.style.left = `${Math.min(Math.max(8, left), max) + window.scrollX}px`;
  }

  protected hide(): void {
    clearTimeout(this.timer);
    if (!this.el) return;
    this.el.remove();
    this.el = null;
    this.host.nativeElement.removeAttribute('aria-describedby');
  }

  ngOnDestroy(): void {
    this.hide();
  }
}
