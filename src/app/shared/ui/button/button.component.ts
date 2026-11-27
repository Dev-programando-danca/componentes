import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { SpinnerComponent } from '../spinner/spinner.component';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'text' | 'danger';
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
 *   <button appButton variant="danger"><app-icon name="trash" /> Excluir</button>
 *   <button appButton iconOnly variant="ghost" aria-label="Fechar"><app-icon name="x" /></button>
 *   <button appButton fab iconOnly aria-label="Nova pesquisa"><app-icon name="plus" /></button>
 *   <button appButton fab><app-icon name="plus" /> Nova pesquisa</button>   ← FAB estendido
 *
 * Figma: Button / Primary · Secondary · Tertiary · Outline · Ghost · Text
 * Button / Acceptance (Aceitar, Confirmar, Autorizar, Recusar, Cancelar, Excluir),
 * Button / Icon (iconOnly) e Button / FAB (fab).
 * Botões só com ícone PRECISAM de aria-label.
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
    '[class.ds-button--danger]': 'variant() === "danger"',
    '[class.ds-button--sm]': 'size() === "sm"',
    '[class.ds-button--icon-only]': 'iconOnly()',
    '[class.ds-button--fab]': 'fab()',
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
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly fab = input(false, { transform: booleanAttribute });
  readonly loadingLabel = input('Carregando');
}
