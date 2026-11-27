import { ChangeDetectionStrategy, Component, DOCUMENT, effect, inject, signal } from '@angular/core';
import { ButtonComponent, ButtonVariant, SpinnerComponent } from '../../shared/ui';

/**
 * Vitrine do Design System — rota /design-system.
 * Mostra os componentes nos temas claro e escuro para conferência com o Figma.
 * Usa apenas CSS próprio (sem Bootstrap nem Tailwind).
 */
@Component({
  selector: 'app-vitrine',
  standalone: true,
  imports: [ButtonComponent, SpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './vitrine.component.html',
  styleUrl: './vitrine.component.css',
})
export class VitrineComponent {
  private readonly document = inject(DOCUMENT);

  protected readonly escuro = signal(false);
  protected readonly variantes: { valor: ButtonVariant; nome: string }[] = [
    { valor: 'primary', nome: 'Primary' },
    { valor: 'secondary', nome: 'Secondary' },
    { valor: 'tertiary', nome: 'Tertiary' },
    { valor: 'outline', nome: 'Outline' },
    { valor: 'ghost', nome: 'Ghost' },
    { valor: 'text', nome: 'Text' },
  ];

  constructor() {
    effect((onCleanup) => {
      const html = this.document.documentElement;
      if (this.escuro()) {
        html.setAttribute('data-theme', 'dark');
      } else {
        html.removeAttribute('data-theme');
      }
      onCleanup(() => html.removeAttribute('data-theme'));
    });
  }
}
