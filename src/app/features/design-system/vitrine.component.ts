import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DOCUMENT, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  BadgeComponent,
  BadgeTone,
  BreadcrumbComponent,
  BreadcrumbItem,
  CardComponent,
  ChoiceCardOption,
  ChoiceCardsComponent,
  ExpandableCardComponent,
  AlertComponent,
  EmptyStateComponent,
  ModalComponent,
  ModalType,
  NavbarComponent,
  NavbarLink,
  PopoverComponent,
  ToastService,
  ToastType,
  TooltipDirective,
  NotificationCardComponent,
  PageHeaderComponent,
  PageTab,
  SidebarComponent,
  SidebarSection,
  StatCardComponent,
  ButtonComponent,
  ButtonVariant,
  CheckboxComponent,
  CounterComponent,
  ICON_NAMES,
  IconComponent,
  RadioGroupComponent,
  RadioOption,
  SelectComponent,
  SelectOption,
  SpinnerComponent,
  TermsComponent,
  TextFieldComponent,
  ToggleComponent,
  TrueFalseComponent,
  CarouselComponent,
  CarouselSlideDirective,
  PaginationComponent,
  SkeletonComponent,
  ProgressBarComponent,
  LoadingStateComponent,
} from '../../shared/ui';

/**
 * Vitrine do Design System — rota /design-system.
 * Mostra os componentes nos temas claro e escuro para conferência com o Figma.
 * Usa apenas CSS próprio (sem Bootstrap nem Tailwind).
 */
@Component({
  selector: 'app-vitrine',
  standalone: true,
  imports: [
    JsonPipe,
    CarouselComponent,
    CarouselSlideDirective,
    PaginationComponent,
    SkeletonComponent,
    ProgressBarComponent,
    LoadingStateComponent,
    ReactiveFormsModule,
    BadgeComponent,
    BreadcrumbComponent,
    ButtonComponent,
    CardComponent,
    ChoiceCardsComponent,
    ExpandableCardComponent,
    AlertComponent,
    EmptyStateComponent,
    ModalComponent,
    NavbarComponent,
    NotificationCardComponent,
    PopoverComponent,
    TooltipDirective,
    PageHeaderComponent,
    SidebarComponent,
    StatCardComponent,
    CheckboxComponent,
    CounterComponent,
    IconComponent,
    RadioGroupComponent,
    SelectComponent,
    SpinnerComponent,
    TermsComponent,
    TextFieldComponent,
    ToggleComponent,
    TrueFalseComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './vitrine.component.html',
  styleUrl: './vitrine.component.css',
})
export class VitrineComponent {
  private readonly document = inject(DOCUMENT);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  protected readonly escuro = signal(false);

  // carrosséis e carregamento
  protected readonly slidesImagem = ['Mutirão de coleta na Zona Norte', 'Oficina com agentes de campo', 'Painel de resultados', 'Entrevistas no centro', 'Encerramento do ciclo'];
  protected readonly slidesCards = [
    { titulo: 'Mobilidade urbana', regiao: 'Zona Norte', respostas: 412 },
    { titulo: 'Saúde na família', regiao: 'Centro', respostas: 287 },
    { titulo: 'Educação integral', regiao: 'Zona Oeste', respostas: 538 },
    { titulo: 'Cultura e lazer', regiao: 'Zona Sul', respostas: 196 },
    { titulo: 'Segurança alimentar', regiao: 'Baixada', respostas: 344 },
  ];
  protected readonly depoimentos = [
    { texto: 'Os dados mudaram a forma como planejamos as visitas de campo.', autor: 'Coordenação regional' },
    { texto: 'Em uma semana tínhamos o retrato que antes levava meses.', autor: 'Equipe de análise' },
    { texto: 'A coleta ficou simples para quem está na rua.', autor: 'Agente de campo' },
  ];
  protected readonly pagina = signal(0);
  protected readonly progresso = signal(64);
  protected readonly atualizando = signal(true);
  protected avancar(): void {
    this.progresso.update((v) => (v >= 100 ? 0 : Math.min(100, v + 12)));
  }
  protected readonly variantes: { valor: ButtonVariant; nome: string }[] = [
    { valor: 'primary', nome: 'Primary' },
    { valor: 'secondary', nome: 'Secondary' },
    { valor: 'tertiary', nome: 'Tertiary' },
    { valor: 'outline', nome: 'Outline' },
    { valor: 'ghost', nome: 'Ghost' },
    { valor: 'text', nome: 'Text' },
    { valor: 'danger', nome: 'Danger' },
  ];

  protected readonly icones = ICON_NAMES;
  protected readonly tons: BadgeTone[] = ['neutral', 'brand', 'success', 'info', 'warning', 'danger'];

  protected readonly regioes: SelectOption<string>[] = [
    { value: 'norte', label: 'Zona Norte' },
    { value: 'sul', label: 'Zona Sul' },
    { value: 'oeste', label: 'Zona Oeste' },
    { value: 'centro', label: 'Centro' },
  ];
  protected readonly tipos: RadioOption<string>[] = [
    { value: 'quanti', label: 'Quantitativo' },
    { value: 'quali', label: 'Qualitativo' },
    { value: 'misto', label: 'Misto' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(60)]],
    email: ['', Validators.email],
    regiao: this.fb.control<string | null>(null, Validators.required),
    tipo: 'quanti',
    notificar: true,
    randomizar: false,
    ativo: true,
    resposta: this.fb.control<boolean | null>(null),
  });
  protected readonly bloqueado = this.fb.control({ value: 'Mobilidade urbana 2026', disabled: true });
  protected readonly termosAceitos = signal(false);

  protected readonly planos: ChoiceCardOption<string>[] = [
    { value: 'essencial', title: 'Plano Essencial', description: 'Até 300 entrevistas por mês.' },
    { value: 'pesquisa', title: 'Plano Pesquisa', description: 'Até 1.000 entrevistas por mês.' },
    { value: 'instituto', title: 'Plano Instituto', description: 'Volume sob consulta.', disabled: true },
  ];
  protected readonly plano = this.fb.control('pesquisa');
  protected readonly notificacaoLida = signal(false);
  protected readonly amostraAberta = signal(false);

  protected readonly migalhas: BreadcrumbItem[] = [
    { label: 'Início', link: '/', icon: 'home' },
    { label: 'Projetos', link: '/design-system', icon: 'folder' },
    { label: '2026', link: '/design-system' },
    { label: 'Mobilidade', link: '/design-system' },
    { label: 'Campo', link: '/design-system' },
    { label: 'Questionário v3', icon: 'file' },
  ];

  protected readonly linksNavbar: NavbarLink[] = [
    { label: 'A Empresa', children: [{ label: 'Quem somos', link: '/design-system' }, { label: 'Metodologia', link: '/design-system' }] },
    { label: 'Serviços', children: [{ label: 'Pesquisas', link: '/design-system' }, { label: 'Focus groups', link: '/design-system' }] },
    { label: 'Pesquisa Aberta', link: '/pesquisa-aberta' },
    { label: 'Contato', link: '/contato' },
  ];
  protected readonly idioma = signal('PT');

  protected readonly menu: SidebarSection[] = [
    {
      title: 'Principal',
      items: [
        { label: 'Início', icon: 'home', link: '/design-system' },
        { label: 'Projetos', icon: 'folder', children: [
          { label: 'Em andamento', link: '/projetos/andamento' },
          { label: 'Concluídos', link: '/projetos/concluidos' },
          { label: 'Arquivados', link: '/projetos/arquivados' },
        ] },
        { label: 'Relatórios', icon: 'chart', link: '/relatorios' },
        { label: 'Agenda', icon: 'calendar', link: '/agenda' },
      ],
    },
    {
      title: 'Conta',
      items: [
        { label: 'Configurações', icon: 'settings', link: '/configuracoes' },
        { label: 'Sair', icon: 'logout', link: '/sair' },
      ],
    },
  ];
  protected readonly sidebarRecolhida = signal(false);

  protected readonly modais: { tipo: ModalType; titulo: string; descricao: string; acao: string }[] = [
    { tipo: 'default', titulo: 'Título do modal', descricao: 'Descrição curta que explica o objetivo da janela.', acao: 'Salvar' },
    { tipo: 'confirmation', titulo: 'Enviar questionário para campo?', descricao: 'Após o envio, 32 entrevistadores receberão a versão 3.', acao: 'Confirmar' },
    { tipo: 'warning', titulo: 'Alterações não salvas', descricao: 'Você editou 4 perguntas. Se sair agora, essas alterações serão perdidas.', acao: 'Salvar e sair' },
    { tipo: 'error', titulo: 'Não foi possível enviar', descricao: 'A conexão caiu durante o envio da base. Nenhum dado foi perdido.', acao: 'Tentar novamente' },
    { tipo: 'success', titulo: 'Coleta enviada com sucesso!', descricao: '1.248 entrevistas foram sincronizadas.', acao: 'Ver resultados' },
    { tipo: 'danger', titulo: 'Excluir projeto “Mobilidade 2026”?', descricao: 'Essa ação não pode ser desfeita.', acao: 'Excluir' },
    { tipo: 'info', titulo: 'Sobre a margem de erro', descricao: 'Como interpretar os intervalos de confiança deste relatório.', acao: 'Entendi' },
  ];
  protected readonly modalAberto = signal<ModalType | null>(null);
  protected readonly fullscreenAberto = signal(false);

  protected avisar(type: ToastType): void {
    const textos: Record<ToastType, [string, string]> = {
      success: ['Pesquisa publicada', 'O link público já está disponível para os entrevistados.'],
      info: ['Nova versão do questionário', 'A versão 3 substitui a anterior a partir de amanhã.'],
      warning: ['Meta de campo em risco', 'Faltam 452 entrevistas e restam 3 dias de coleta.'],
      error: ['Falha na sincronização', '12 entrevistas não foram enviadas. Verifique a conexão.'],
    };
    const [title, message] = textos[type];
    this.toast.show({ type, title, message, actionLabel: type === 'success' ? 'Desfazer' : undefined, action: () => {} });
  }

  protected readonly abas: PageTab[] = [
    { label: 'Visão geral', link: '/design-system' },
    { label: 'Questionário', link: '/questionario' },
    { label: 'Campo', link: '/campo' },
    { label: 'Resultados', link: '/resultados' },
    { label: 'Arquivos', link: '/arquivos' },
  ];

  protected erro(campo: 'nome' | 'email' | 'regiao'): string {
    const c = this.form.controls[campo];
    if (!c.touched || c.valid) return '';
    if (c.hasError('required')) return 'Campo obrigatório.';
    if (c.hasError('email')) return 'Informe um e-mail válido.';
    if (c.hasError('maxlength')) return 'Use no máximo 60 caracteres.';
    return 'Valor inválido.';
  }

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
