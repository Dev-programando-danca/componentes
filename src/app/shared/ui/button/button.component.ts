import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { SpinnerComponent } from '../spinner/spinner.component';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'text';
export type ButtonSize = 'md' | 'sm';

/**
 * Botão do Design System Sinergia, aplicado como atributo para manter a
 * semântica nativa de <button> e <a>.
 *
 *   <button appButton>Salvar</button>
 *   <button appButton variant="secondary" size="sm">Cancelar</button>
 *   <button appButton variant="tertiary">Solicitar proposta</button>
 *   <button appButton [loading]="salvando()">Publicar</button>
 *   <a appButton variant="text" routerLink="/metodologia">Ler metodologia</a>
 *
 * Figma: Button / Primary · Secondary · Tertiary · Outline · Ghost · Text
 * (Size=md/sm · State=Default/Hover/Focus/Active/Disabled/Loading).
 */
@Component({
  selector: 'button[appButton], a[appButton]',
  standalone: true,
  imports: [SpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-button',
    '[class.ds-button--primary]': 'variant() === "primary"',
    '[class.ds-button--secondary]': 'variant() === "secondary"',
    '[class.ds-button--tertiary]': 'variant() === "tertiary"',
    '[class.ds-button--outline]': 'variant() === "outline"',
    '[class.ds-button--ghost]': 'variant() === "ghost"',
    '[class.ds-button--text]': 'variant() === "text"',
    '[class.ds-button--sm]': 'size() === "sm"',
    '[class.is-loading]': 'loading()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.aria-disabled]': 'loading() || null',
  },
  template: `
    @if (loading()) {
      <app-spinner tone="current" size="sm" [label]="loadingLabel()" />
    }
    <span class="ds-button__label"><ng-content /></span>
  `,
  styleUrl: './button.component.css',
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly loadingLabel = input('Carregando');
}
