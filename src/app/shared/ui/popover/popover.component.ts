import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, model } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { uniqueId } from '../forms/ids';

/**
 * Popover — painel pequeno aberto por clique, com título, texto e ações
 * (Figma: Popover — Info e Actions). Esc ou clique fora fecham.
 * O gatilho vai com o atributo popoverTrigger.
 *
 *   <app-popover title="Margem de erro">
 *     <button popoverTrigger appButton iconOnly variant="ghost" size="sm" aria-label="O que é margem de erro?">
 *       <app-icon name="info" />
 *     </button>
 *     ±2 p.p. com 95% de confiança, considerando 1.248 entrevistas.
 *     <a popoverActions href="/metodologia">Saiba mais</a>
 *   </app-popover>
 */
@Component({
  selector: 'app-popover',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-popover',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'close()',
  },
  template: `
    <span class="pop__trigger" (click)="toggle($event)">
      <ng-content select="[popoverTrigger]" />
    </span>
    @if (open()) {
      <div class="pop__panel glass" [id]="panelId" role="dialog" [attr.aria-labelledby]="titleId" [attr.data-placement]="placement()">
        <div class="pop__head">
          <p class="pop__title" [id]="titleId">{{ title() }}</p>
          <button type="button" class="pop__close" aria-label="Fechar" (click)="close()"><app-icon name="x" [size]="16" /></button>
        </div>
        <div class="pop__text"><ng-content /></div>
        <div class="pop__actions"><ng-content select="[popoverActions]" /></div>
      </div>
    }
  `,
  styles: `
    :host { position: relative; display: inline-flex; }
    .pop__trigger { display: inline-flex; }
    .pop__panel {
      position: absolute;
      z-index: 40;
      top: calc(100% + var(--space-2));
      left: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      width: 300px;
      padding: var(--space-4);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      background-color: color-mix(in srgb, var(--background-page) 92%, transparent);
      box-shadow: var(--shadow-lg);
      color: var(--text-primary);
      animation: pop-in var(--duration-slow) var(--ease-out);
    }
    .pop__panel[data-placement="end"] { left: auto; right: 0; }
    .pop__panel[data-placement="top"] { top: auto; bottom: calc(100% + var(--space-2)); }
    .pop__head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
    .pop__title { margin: 0; font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: var(--type-label-weight); line-height: var(--type-label-line); }
    .pop__close { display: inline-flex; padding: var(--space-1); border: 0; border-radius: var(--radius-sm); background: none; color: var(--text-secondary); cursor: pointer; }
    .pop__close:hover { background-color: var(--surface-muted); }
    .pop__text { font-family: var(--font-interface); font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); color: var(--text-secondary); }
    .pop__actions { display: flex; flex-wrap: wrap; gap: var(--space-3); }
    .pop__actions:empty { display: none; }
    @keyframes pop-in { from { opacity: 0; transform: translateY(-4px); } }
  `,
})
export class PopoverComponent {
  readonly title = input.required<string>();
  readonly placement = input<'start' | 'end' | 'top'>('start');
  readonly open = model(false);

  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly panelId = uniqueId('popover');
  protected readonly titleId = `${this.panelId}-title`;

  constructor() {
    // aria-expanded e aria-controls vão no próprio botão projetado
    effect(() => {
      const trigger = this.host.nativeElement.querySelector('[popoverTrigger]');
      trigger?.setAttribute('aria-expanded', String(this.open()));
      trigger?.setAttribute('aria-haspopup', 'dialog');
      if (this.open()) trigger?.setAttribute('aria-controls', this.panelId);
      else trigger?.removeAttribute('aria-controls');
    });
  }

  protected toggle(e: MouseEvent): void {
    e.stopPropagation();
    this.open.set(!this.open());
  }

  protected close(): void {
    this.open.set(false);
  }

  protected onDocumentClick(e: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.close();
  }
}
