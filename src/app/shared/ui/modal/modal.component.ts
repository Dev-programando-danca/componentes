import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  input,
  model,
  viewChild,
} from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';
import { uniqueId } from '../forms/ids';

export type ModalType = 'default' | 'confirmation' | 'warning' | 'error' | 'success' | 'danger' | 'info' | 'form';
export type ModalSize = 'md' | 'fullscreen';

const CONTEXT_ICON: Partial<Record<ModalType, IconName>> = {
  confirmation: 'check-circle',
  warning: 'alert-triangle',
  error: 'alert-circle',
  success: 'check-circle',
  danger: 'trash',
  info: 'info',
};

/**
 * Modal (Figma: Default, Confirmation, Warning, Error, Success, Delete Confirmation,
 * Information, Form e Fullscreen — desktop e mobile).
 * Usa <dialog> nativo: foco preso dentro, Esc fecha, fundo bloqueado.
 *
 *   <app-modal [(open)]="aberto" type="confirmation" title="Enviar questionário para campo?"
 *              description="Após o envio, 32 entrevistadores receberão a versão 3.">
 *     <ng-container modalFooter>
 *       <button appButton variant="secondary" (click)="aberto.set(false)">Cancelar</button>
 *       <button appButton (click)="enviar()">Confirmar</button>
 *     </ng-container>
 *   </app-modal>
 *
 * Fullscreen: size="fullscreen" + overline. No desktop as ações do modalFooter ficam
 * no cabeçalho; no celular, fixas embaixo.
 */
@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-modal' },
  template: `
    <dialog
      #dialog
      class="md"
      [attr.data-type]="type()"
      [attr.data-size]="size()"
      [attr.aria-labelledby]="titleId"
      [attr.aria-describedby]="description() ? descId : null"
      (close)="open.set(false)"
      (cancel)="onCancel($event)"
      (click)="onBackdropClick($event)"
    >
      <div class="md__header">
        @if (contextIcon(); as ic) {
          <span class="md__context" aria-hidden="true"><app-icon [name]="ic" [size]="22" /></span>
        }
        <div class="md__text">
          @if (overline()) { <p class="md__overline">{{ overline() }}</p> }
          <h2 class="md__title" [id]="titleId">{{ title() }}</h2>
          @if (description()) { <p class="md__desc" [id]="descId">{{ description() }}</p> }
        </div>
        @if (dismissible()) {
          <button appButton iconOnly variant="ghost" type="button" class="md__close" aria-label="Fechar" (click)="open.set(false)">
            <app-icon name="x" />
          </button>
        }
      </div>
      <div class="md__body"><ng-content /></div>
      <div class="md__footer"><ng-content select="[modalFooter]" /></div>
    </dialog>
  `,
  styles: `
    :host { display: contents; }

    .md {
      --_context-bg: var(--surface-brand-soft);
      --_context-fg: var(--text-brand);
      width: min(456px, calc(100vw - var(--space-8)));
      max-height: calc(100dvh - var(--space-8));
      margin: auto;
      padding: 0;
      overflow: hidden;
      border: 0;
      border-radius: var(--radius-lg);
      background-color: color-mix(in srgb, var(--background-page) 88%, transparent);
      color: var(--text-primary);
      box-shadow: var(--shadow-lg), inset 0 0 0 1px rgb(255 255 255 / 0.6);
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
      backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
    }
    .md[open] { display: flex; flex-direction: column; animation: md-in var(--duration-slow) var(--ease-out); }
    .md::backdrop {
      background-color: color-mix(in srgb, var(--surface-inverse) 64%, transparent);
      -webkit-backdrop-filter: blur(var(--glass-blur));
      backdrop-filter: blur(var(--glass-blur));
      animation: md-fade var(--duration-slow) var(--ease-out);
    }

    .md__header { display: flex; align-items: flex-start; gap: var(--space-4); padding: var(--space-6) var(--space-4) var(--space-4) var(--space-6); }
    .md__context {
      display: inline-flex; align-items: center; justify-content: center; flex: none;
      width: var(--space-11); height: var(--space-11); border-radius: var(--radius-full);
      background-color: var(--_context-bg); color: var(--_context-fg);
    }
    .md__text { display: flex; flex: 1; flex-direction: column; gap: var(--space-2); min-width: 0; }
    .md__overline {
      margin: 0; font-family: var(--font-data); font-size: var(--type-overline-size); font-weight: var(--type-overline-weight);
      line-height: var(--type-overline-line); letter-spacing: var(--type-overline-spacing); text-transform: uppercase; color: var(--text-secondary);
    }
    .md__title { margin: 0; font-family: var(--font-interface); font-size: var(--type-h4-size); font-weight: var(--type-h4-weight); line-height: var(--type-h4-line); }
    .md__desc { margin: 0; font-family: var(--font-interface); font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); color: var(--text-secondary); }
    .md__close { margin: calc(var(--space-2) * -1) 0 0; }

    .md__body { flex: 1; min-height: 0; overflow-y: auto; padding: 0 var(--space-6) var(--space-6); }
    .md__body:empty { display: none; }
    .md__footer {
      display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-3);
      padding: var(--space-4) var(--space-6);
      border-top: 1px solid var(--border-subtle);
      background-color: var(--background-subtle);
    }
    .md__footer:empty { display: none; }

    /* cores do ícone de contexto por tipo */
    .md[data-type="warning"] { --_context-bg: var(--state-warning-bg); --_context-fg: var(--state-warning-fg); }
    .md[data-type="error"], .md[data-type="danger"] { --_context-bg: var(--state-danger-bg); --_context-fg: var(--state-danger-fg); }
    .md[data-type="success"] { --_context-bg: var(--state-success-bg); --_context-fg: var(--state-success-fg); }
    .md[data-type="info"] { --_context-bg: var(--state-info-bg); --_context-fg: var(--state-info-fg); }

    /* Success: conteúdo centralizado */
    .md[data-type="success"] .md__header { flex-direction: column; align-items: center; text-align: center; padding-top: var(--space-8); position: relative; }
    .md[data-type="success"] .md__context { width: 64px; height: 64px; --icon-size: 32px; }
    .md[data-type="success"] .md__close { position: absolute; top: var(--space-4); right: var(--space-4); margin: 0; }
    .md[data-type="success"] .md__footer { justify-content: stretch; border-top: 0; background: transparent; padding-top: 0; }
    .md[data-type="success"] .md__footer > * { flex: 1; }

    /* ---------- Fullscreen ---------- */
    .md[data-size="fullscreen"] {
      width: min(1200px, calc(100vw - var(--space-8)));
      height: min(720px, calc(100dvh - var(--space-8)));
      display: none;
    }
    .md[data-size="fullscreen"][open] {
      display: grid;
      grid-template-columns: 1fr auto;
      grid-template-rows: auto 1fr;
      grid-template-areas: "header footer" "body body";
    }
    .md[data-size="fullscreen"] .md__header { grid-area: header; align-items: center; padding: var(--space-4) var(--space-6); border-bottom: 1px solid var(--border-subtle); }
    .md[data-size="fullscreen"] .md__close { order: -1; margin: 0; }
    .md[data-size="fullscreen"] .md__footer { grid-area: footer; align-items: center; border: 0; border-bottom: 1px solid var(--border-subtle); background: transparent; padding: var(--space-4) var(--space-6); }
    .md[data-size="fullscreen"] .md__body { grid-area: body; padding: 0; }

    @media (max-width: 767.98px) {
      .md[data-size="fullscreen"] { width: 100vw; height: 100dvh; max-width: none; max-height: none; border-radius: 0; }
      .md[data-size="fullscreen"][open] { grid-template-columns: 1fr; grid-template-rows: auto 1fr auto; grid-template-areas: "header" "body" "footer"; }
      .md[data-size="fullscreen"] .md__header { padding: var(--space-3) var(--space-4); }
      .md[data-size="fullscreen"] .md__footer { border-bottom: 0; border-top: 1px solid var(--border-subtle); padding: var(--space-3) var(--space-4) var(--space-4); }
      .md[data-size="fullscreen"] .md__footer > * { flex: 1; }
    }

    @keyframes md-in { from { opacity: 0; transform: translateY(8px) scale(0.98); } }
    @keyframes md-fade { from { opacity: 0; } }
  `,
})
export class ModalComponent {
  readonly open = model(false);
  readonly title = input.required<string>();
  readonly description = input('');
  readonly overline = input('');
  readonly type = input<ModalType>('default');
  readonly size = input<ModalSize>('md');
  readonly dismissible = input(true, { transform: booleanAttribute });
  readonly closeOnBackdrop = input(true, { transform: booleanAttribute });

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly titleId = uniqueId('modal-title');
  protected readonly descId = uniqueId('modal-desc');
  protected readonly contextIcon = computed(() => CONTEXT_ICON[this.type()] ?? null);

  constructor() {
    effect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) el.showModal();
      if (!this.open() && el.open) el.close();
    });
  }

  protected onCancel(e: Event): void {
    if (!this.dismissible()) e.preventDefault();
  }

  protected onBackdropClick(e: MouseEvent): void {
    // o clique no ::backdrop chega com target = o próprio <dialog>
    if (this.closeOnBackdrop() && this.dismissible() && e.target === this.dialog().nativeElement) this.open.set(false);
  }
}
