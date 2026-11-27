import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'info' | 'warning' | 'danger';
export type BadgeVariant = 'soft' | 'solid';

/**
 * Badge — status em listas, tabelas e cards.
 * Figma: Badge (Style=Soft/Solid · Tone=Neutral/Brand/Success/Info/Warning/Danger).
 *
 *   <app-badge>Rascunho</app-badge>
 *   <app-badge tone="success">Concluído</app-badge>
 *   <app-badge tone="danger" variant="solid">Atrasado</app-badge>
 */
@Component({
  selector: 'app-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-badge',
    '[attr.data-tone]': 'tone()',
    '[attr.data-variant]': 'variant()',
  },
  template: `
    @if (dot()) { <span class="badge__dot" aria-hidden="true"></span> }
    <ng-content />
  `,
  styles: `
    :host {
      --_bg: var(--surface-muted);
      --_fg: var(--text-secondary);
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-full);
      background-color: color-mix(in srgb, var(--_bg) 60%, transparent);
      color: var(--_fg);
      font-family: var(--font-interface);
      font-size: var(--type-caption-size);
      font-weight: 600;
      line-height: var(--type-caption-line);
      white-space: nowrap;
    }
    .badge__dot {
      width: 6px;
      height: 6px;
      border-radius: var(--radius-full);
      background-color: currentColor;
    }

    /* Soft */
    :host([data-tone="brand"])   { --_bg: var(--surface-brand-soft); --_fg: var(--text-brand); }
    :host([data-tone="success"]) { --_bg: var(--state-success-bg);   --_fg: var(--state-success-fg); }
    :host([data-tone="info"])    { --_bg: var(--state-info-bg);      --_fg: var(--state-info-fg); }
    :host([data-tone="warning"]) { --_bg: var(--state-warning-bg);   --_fg: var(--state-warning-fg); }
    :host([data-tone="danger"])  { --_bg: var(--state-danger-bg);    --_fg: var(--state-danger-fg); }

    /* Solid */
    :host([data-variant="solid"]) { background-color: color-mix(in srgb, var(--_bg) 88%, transparent); }
    :host([data-variant="solid"][data-tone="neutral"]) { --_bg: var(--color-neutral-700);  --_fg: var(--color-neutral-0); }
    :host([data-variant="solid"][data-tone="brand"])   { --_bg: var(--action-primary);     --_fg: var(--action-on-primary); }
    :host([data-variant="solid"][data-tone="success"]) { --_bg: var(--color-green-700);    --_fg: var(--color-neutral-0); }
    :host([data-variant="solid"][data-tone="info"])    { --_bg: var(--color-blue-600);     --_fg: var(--color-neutral-0); }
    :host([data-variant="solid"][data-tone="warning"]) { --_bg: var(--action-accent);      --_fg: var(--action-on-accent); }
    :host([data-variant="solid"][data-tone="danger"])  { --_bg: var(--state-danger-solid); --_fg: var(--color-neutral-0); }
  `,
})
export class BadgeComponent {
  readonly tone = input<BadgeTone>('neutral');
  readonly variant = input<BadgeVariant>('soft');
  readonly dot = input(false, { transform: booleanAttribute });
}
