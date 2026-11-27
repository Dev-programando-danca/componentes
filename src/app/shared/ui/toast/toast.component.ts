import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';
import { Toast, ToastService } from './toast.service';

const ICON: Record<Toast['type'], IconName> = {
  success: 'check-circle',
  info: 'info',
  warning: 'alert-triangle',
  error: 'alert-circle',
};

/** Um toast (Figma: Toast — Success, Info, Warning, Error). Use via ToastService. */
@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-toast glass',
    '[attr.data-type]': 'toast().type',
    '[attr.role]': 'toast().type === "error" ? "alert" : "status"',
    '(mouseenter)': 'pause()',
    '(mouseleave)': 'resume()',
    '(focusin)': 'pause()',
    '(focusout)': 'resume()',
  },
  template: `
    <app-icon [name]="icon()" [size]="20" class="toast__icon" />
    <div class="toast__content">
      <p class="toast__title">{{ toast().title }}</p>
      @if (toast().message) { <p class="toast__message">{{ toast().message }}</p> }
      @if (toast().actionLabel) {
        <button type="button" class="toast__action" (click)="runAction()">{{ toast().actionLabel }}</button>
      }
    </div>
    <button type="button" class="toast__close" aria-label="Fechar aviso" (click)="close()">
      <app-icon name="x" [size]="18" />
    </button>
  `,
  styles: `
    :host {
      --_accent: var(--state-info-fg);
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      width: min(400px, calc(100vw - var(--space-8)));
      padding: var(--space-4) var(--space-3) var(--space-4) var(--space-5);
      overflow: hidden;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      background-color: color-mix(in srgb, var(--background-page) 92%, transparent);
      box-shadow: var(--shadow-lg);
      animation: toast-in var(--duration-slow) var(--ease-out);
    }
    :host::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 4px; background-color: var(--_accent); }
    :host([data-type="success"]) { --_accent: var(--color-green-700); }
    :host([data-type="warning"]) { --_accent: var(--color-sand-600); }
    :host([data-type="error"]) { --_accent: var(--state-danger-solid); }
    p { margin: 0; }
    .toast__icon { color: var(--_accent); margin-top: 0; }
    .toast__content { display: flex; flex: 1; flex-direction: column; gap: var(--space-1); min-width: 0; }
    .toast__title { font-family: var(--font-interface); font-size: var(--type-label-size); font-weight: var(--type-label-weight); line-height: var(--type-label-line); color: var(--text-primary); }
    .toast__message { font-family: var(--font-interface); font-size: var(--type-body-sm-size); line-height: var(--type-body-sm-line); color: var(--text-secondary); }
    .toast__action {
      align-self: flex-start; padding: 0; border: 0; background: none; cursor: pointer;
      color: var(--link-default); font-family: var(--font-interface); font-size: var(--type-label-size);
      font-weight: var(--type-label-weight); line-height: var(--type-label-line); text-decoration: underline; text-underline-offset: 0.15em;
    }
    .toast__action:hover { color: var(--link-hover); }
    .toast__close {
      display: inline-flex; padding: var(--space-1); border: 0; border-radius: var(--radius-sm);
      background: none; color: var(--text-secondary); cursor: pointer;
    }
    .toast__close:hover { background-color: var(--surface-muted); color: var(--text-primary); }
    @keyframes toast-in { from { opacity: 0; transform: translateY(8px); } }
  `,
})
export class ToastComponent implements OnInit, OnDestroy {
  readonly toast = input.required<Toast>();
  private readonly service = inject(ToastService);

  protected readonly icon = computed(() => ICON[this.toast().type]);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private remaining = 0;
  private startedAt = 0;

  ngOnInit(): void {
    this.remaining = this.toast().duration;
    this.resume();
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }

  protected pause(): void {
    if (!this.timer) return;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.remaining -= Date.now() - this.startedAt;
  }

  protected resume(): void {
    if (this.remaining <= 0 || this.timer) return;
    this.startedAt = Date.now();
    this.timer = setTimeout(() => this.close(), this.remaining);
  }

  protected runAction(): void {
    this.toast().action?.();
    this.close();
  }

  protected close(): void {
    this.service.dismiss(this.toast().id);
  }
}

/**
 * Região onde os toasts aparecem (canto inferior direito; no celular, embaixo).
 * Coloque uma vez no layout principal: <app-toast-region />
 */
@Component({
  selector: 'app-toast-region',
  standalone: true,
  imports: [ToastComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-toast-region', 'aria-live': 'polite', 'aria-relevant': 'additions' },
  template: `
    @for (t of service.toasts(); track t.id) {
      <app-toast [toast]="t" />
    }
  `,
  styles: `
    :host {
      position: fixed;
      z-index: 1000;
      right: var(--space-6);
      bottom: var(--space-6);
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--space-3);
      pointer-events: none;
    }
    :host > * { pointer-events: auto; }
    @media (max-width: 575.98px) {
      :host { right: var(--space-4); left: var(--space-4); bottom: var(--space-4); align-items: stretch; }
    }
  `,
})
export class ToastRegionComponent {
  protected readonly service = inject(ToastService);
}
