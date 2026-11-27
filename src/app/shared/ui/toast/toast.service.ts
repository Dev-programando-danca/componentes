import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastOptions {
  title: string;
  message?: string;
  type?: ToastType;
  /** texto do link de ação (ex.: "Desfazer") */
  actionLabel?: string;
  action?: () => void;
  /** em ms; 0 = só fecha manualmente. Padrão 5000 (erros: 0). */
  duration?: number;
}

export interface Toast extends Required<Pick<ToastOptions, 'title' | 'type'>> {
  id: number;
  message?: string;
  actionLabel?: string;
  action?: () => void;
  duration: number;
}

/**
 * Dispara toasts de qualquer lugar. Coloque <app-toast-region /> uma vez no layout.
 *
 *   private readonly toast = inject(ToastService);
 *   this.toast.show({ type: 'success', title: 'Pesquisa publicada', message: 'O link já está disponível.',
 *                     actionLabel: 'Desfazer', action: () => this.desfazer() });
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  readonly toasts = signal<Toast[]>([]);

  show(opts: ToastOptions): number {
    const type = opts.type ?? 'info';
    const toast: Toast = {
      id: ++this.seq,
      type,
      title: opts.title,
      message: opts.message,
      actionLabel: opts.actionLabel,
      action: opts.action,
      duration: opts.duration ?? (type === 'error' ? 0 : 5000),
    };
    this.toasts.update((list) => [...list, toast].slice(-4));
    return toast.id;
  }

  success(title: string, message?: string): number {
    return this.show({ type: 'success', title, message });
  }
  error(title: string, message?: string): number {
    return this.show({ type: 'error', title, message });
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
