# Design System Sinergia — guia de uso

Fonte visual: Figma "Sinergia — Design System (Componentes)".
Documentação detalhada dos tokens: [`design-system.documentation.css`](./design-system.documentation.css).
Vitrine para conferir os componentes: rode `npm start` e abra **http://localhost:4200/design-system**.

## Decisões

- **Só CSS próprio.** Os componentes novos não usam Bootstrap nem Tailwind (decisão da equipe de 25/11/2026). O Bootstrap continua no `angular.json` até as telas antigas serem migradas, uma por vez.
- **Nomes de token da equipe.** Valem os nomes da documentação (`--action-primary`, `--color-green-600`, `--text-primary`, `--state-success-bg`…). O que veio do Figma para preencher lacunas segue o mesmo padrão.
- **Fontes locais** com `@fontsource`. Não depende do Google Fonts.
- **Prefixo `ds-`** em toda classe de host (`ds-modal`, `ds-toast`…). Assim o Bootstrap ainda carregado não esconde nem estiliza nossos componentes (ex.: `.toast:not(.show)` do Bootstrap aplicava `display:none`).
- **Formulários** usam Reactive Forms: todo campo implementa `ControlValueAccessor` (`formControlName`, `[formControl]` e `ngModel` funcionam) e usa o controle nativo por baixo, para acessibilidade.
- **Ícones** herdam o tamanho por `--icon-size` (24px padrão). Um componente pai define a variável e o ícone acompanha.

## Onde fica cada coisa

```
src/styles.css                         ← só importa o Design System
src/styles/design-system/
├── index.css                          ← fontes + ordem dos arquivos
├── tokens.css                         ← cores, tipografia, espaço, raio, sombra, movimento, tema escuro
├── typography.css                     ← classes .type-*
└── base.css                           ← body, links, foco, classes da base, .glass, .visually-hidden
src/app/shared/ui/                     ← componentes Angular (import de '../../shared/ui')
├── index.ts                           ← barrel: importe tudo daqui
├── button/ spinner/ icon/ badge/ counter/
├── forms/                             ← CSS e utilitários comuns dos campos
├── text-field/ select/ checkbox/ radio-group/ toggle/ true-false/ terms/
├── card/ stat-card/ notification-card/ choice-cards/ expandable-card/
├── logo/ breadcrumb/ sidebar/ navbar/ page-header/
├── modal/ toast/ alert/ tooltip/ popover/ empty-state/
└── pagination/ carousel/ skeleton/ progress-bar/ loading-state/
src/app/features/design-system/        ← vitrine (rota /design-system)
```

## Tokens novos (vindos do Figma)

| Grupo | Tokens |
|---|---|
| Espaçamento (grid 8pt) | `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 20 · `-6` 24 · `-7` 28 · `-8` 32 · `-10` 40 · `-11` 44 · `-12` 48 · `-14` 56 · `-16` 64 |
| Raios | `--radius-sm` 4 · `--radius-md` 8 · `--radius-lg` 12 · `--radius-full` |
| Sombras | `--shadow-sm` · `--shadow-md` · `--shadow-lg` · `--focus-shadow` |
| Vidro | `--glass-blur` · `--glass-saturate` · `--glass-border` + classe `.glass` |
| Movimento | `--duration-fast` 100ms · `-base` 150ms · `-medium` 200ms · `-slow` 240ms · `-carousel` 400ms · `-spinner` 800ms · `--ease-out` · `--ease-in-out` |
| Cor | `--color-sand-700` (#8f5626) — fundo do botão Tertiary com texto branco a 4,6:1 |

Com `prefers-reduced-motion`, as durações viram 0 automaticamente.

## Tema escuro

```ts
document.documentElement.setAttribute('data-theme', 'dark'); // liga
document.documentElement.removeAttribute('data-theme');      // desliga
```

Os tokens semânticos trocam sozinhos. Primitivos (`--color-*`) não mudam de propósito.

## Botão

```html
<button appButton>Salvar</button>
<button appButton variant="secondary" size="sm">Cancelar</button>
<button appButton variant="tertiary">Solicitar proposta</button>
<button appButton [loading]="salvando()">Publicar</button>
<a appButton variant="text" routerLink="/metodologia">Ler metodologia</a>
```

```ts
import { ButtonComponent } from '../../shared/ui';
@Component({ imports: [ButtonComponent], /* ... */ })
```

| Input | Valores | Padrão |
|---|---|---|
| `variant` | `primary` · `secondary` · `tertiary` · `outline` · `ghost` · `text` | `primary` |
| `size` | `md` (48px) · `sm` (40px) | `md` |
| `loading` | `true` / `false` — mostra o spinner e marca `aria-busy` | `false` |
| `loadingLabel` | texto lido pelo leitor de tela | `Carregando` |

`disabled` é o atributo nativo do `<button>`.

## Spinner

```html
<app-spinner />                                   <!-- md, verde -->
<app-spinner size="lg" label="Carregando resultados" />
<app-spinner tone="inverse" />                    <!-- para fundos escuros -->
```

## Catálogo de componentes

Todos são standalone. Importe do barrel: `import { TextFieldComponent, ModalComponent } from '../../shared/ui';`
A vitrine (`/design-system`) mostra cada um em uso — o código dela é o melhor exemplo.

### Básicos

| Componente | Uso | Principais inputs |
|---|---|---|
| Ícone | `<app-icon name="bell" />` | `name` (32 ícones do Figma, ver `ICON_NAMES`), `size`, `label` (sem label fica `aria-hidden`) |
| Botão | também `variant="danger"`, `iconOnly`, `fab` | ver tabela acima |
| Badge | `<app-badge tone="success">Ativa</app-badge>` | `tone` neutral/brand/success/info/warning/danger, `variant` soft/solid, `dot` |
| Counter | `<app-counter icon="bell" [count]="3" label="Notificações" />` | `max` (padrão 99 → "99+") |

### Formulários (Reactive Forms)

```html
<form [formGroup]="form">
  <app-text-field formControlName="nome" label="Nome" required [error]="erroNome()" />
  <app-select formControlName="regiao" label="Região" [options]="regioes" />
  <app-radio-group formControlName="tipo" legend="Tipo" [options]="tipos" />
  <app-checkbox formControlName="notificar">Receber avisos</app-checkbox>
  <app-toggle formControlName="ativo">Pesquisa ativa</app-toggle>
</form>
```

| Componente | Observações |
|---|---|
| `app-text-field` | `label`, `type`, `placeholder`, `helper`, `error`, `icon`, `autocomplete`, `maxlength` |
| `app-select` | combobox acessível: setas, Home/End, Enter, Esc; `SelectOption{value,label,disabled}` |
| `app-checkbox` | `indeterminate` |
| `app-radio-group` | fieldset + legend; `orientation` |
| `app-toggle` | `role="switch"` |
| `app-true-false` | questão Verdadeiro/Falso: `question`, `feedback` correct/incorrect, `locked` |
| `app-terms` | aceite de termos; botão só habilita após marcar; saídas `accept`/`cancel` |
| `app-choice-cards` | opções em cartão (rádio); `ChoiceCardOption{value,title,description}` |

### Cards

`app-card` (`tone` default/brand/inverse, `layout` vertical/horizontal, slot `[cardMedia]`) com as classes de apoio `.card-eyebrow`, `.card-title`, `.card-text`, `.card-meta`, `.card-actions`. Prontos: `app-stat-card`, `app-notification-card`, `app-expandable-card` (`[(expanded)]`).

### Navegação

| Componente | Observações |
|---|---|
| `app-logo` | SVG oficial, cor herdada (`color`), `width` |
| `app-breadcrumb` | `items: BreadcrumbItem[]`, recolhe o meio com "…" acima de `maxVisible` |
| `app-sidebar` | `sections`, `user`, `[(collapsed)]`; item ativo pelo `routerLinkActive` |
| `app-navbar` | `links` (com submenu), `languages`, `[(language)]`, slot `[navbarActions]`; vira menu abaixo de 1024px |
| `app-page-header` | sobretítulo, título, abas (`PageTab`) e slot `[pageHeaderActions]` |

### Modais e feedback

```html
<app-modal [(open)]="confirmar" type="danger" title="Excluir pesquisa?" description="Não dá para desfazer.">
  <button modalFooter appButton variant="ghost" (click)="confirmar.set(false)">Cancelar</button>
  <button modalFooter appButton variant="danger" (click)="excluir()">Excluir</button>
</app-modal>
```

```ts
private toast = inject(ToastService);
this.toast.success('Pesquisa publicada');
this.toast.show({ title: 'Falha ao enviar', type: 'error', actionLabel: 'Tentar de novo', action: () => this.enviar() });
```

| Componente | Observações |
|---|---|
| `app-modal` | `<dialog>` nativo (foco preso, Esc fecha). `type` default/confirmation/warning/error/success/danger/info/form; `size="fullscreen"` (ações no topo no desktop, no rodapé no celular) |
| `ToastService` + `<app-toast-region>` | a região já está no `AppComponent`; erro fica até fechar, os demais somem em 5s; pausa no hover/foco |
| `app-alert` | `type`, `title`, `dismissible`, slot `[alertActions]` |
| `[appTooltip]` | `appTooltip="Texto"` em qualquer elemento focável; `tooltipPlacement` |
| `app-popover` | slots `[popoverTrigger]` e `[popoverActions]`, `[(open)]` |
| `app-empty-state` | `icon`, `title`, `description`, `tone`; ações projetadas |

### Carrosséis e carregamento

```html
<app-carousel variant="cards" title="Pesquisas recentes" label="Pesquisas recentes">
  @for (p of pesquisas; track p.id) {
    <ng-template appCarouselSlide><app-card>…</app-card></ng-template>
  }
</app-carousel>
```

| Componente | Observações |
|---|---|
| `app-carousel` | `variant` image/cards/content, `label` (obrigatório), `perView` (3 → 2 no tablet → 1 no celular), `autoplay` em ms (pausa no hover/foco e com movimento reduzido), `loop`, `[(index)]`. Teclado: ← → |
| `app-pagination` | `total`, `[(current)]`, `variant` pills/dots, `theme` light/dark, `orientation` horizontal/vertical |
| `app-skeleton` | `type` card/list/text, `lines` |
| `app-progress-bar` | `value` 0–100, `label`, `caption`, `indeterminate`; em 100% vira estado de sucesso |
| `app-loading-state` | `variant` section/inline/overlay; no overlay, `[active]` cobre o conteúdo projetado |

## Diferenças conhecidas em relação ao Figma

- **Vidro:** o efeito GLASS do Figma não existe na web; aqui é `backdrop-filter: blur(4px)` + contorno em degradê branco de 1px.
- **Altura dos botões:** 48px (md) e 40px (sm), no grid de 8pt. No Figma estão com 50px e 38px por causa da altura de linha do texto.
- **Desabilitado:** usa `--surface-muted` e `--text-placeholder` para funcionar também no tema escuro.
- **Carrossel de imagem:** a vitrine usa um degradê no lugar da foto; em produção, coloque a `<img>` dentro do slide.
- **Quote:** a base da equipe define peso 600; o Figma usa 400 itálico. Mantido o valor da base.

## Próximos passos

- Migrar as telas antigas (home, login) para os componentes novos e então remover o Bootstrap do `angular.json`. Isso também libera o orçamento de bundle inicial (aviso subiu de 750 kB para 800 kB enquanto o Bootstrap convive com o Design System).
- `btn-brand`, usado em home e login, não existe em nenhum CSS do projeto (já era assim antes do Design System).
