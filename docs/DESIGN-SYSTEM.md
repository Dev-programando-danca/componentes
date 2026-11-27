# Design System Sinergia — guia de uso

Fonte visual: Figma "Sinergia — Design System (Componentes)".
Documentação detalhada dos tokens: [`design-system.documentation.css`](./design-system.documentation.css).
Vitrine para conferir os componentes: rode `npm start` e abra **http://localhost:4200/design-system**.

## Decisões

- **Só CSS próprio.** Os componentes novos não usam Bootstrap nem Tailwind (decisão da equipe de 25/11/2026). O Bootstrap continua no `angular.json` até as telas antigas serem migradas, uma por vez.
- **Nomes de token da equipe.** Valem os nomes da documentação (`--action-primary`, `--color-green-600`, `--text-primary`, `--state-success-bg`…). O que veio do Figma para preencher lacunas segue o mesmo padrão.
- **Fontes locais** com `@fontsource`. Não depende do Google Fonts.

## Onde fica cada coisa

```
src/styles.css                         ← só importa o Design System
src/styles/design-system/
├── index.css                          ← fontes + ordem dos arquivos
├── tokens.css                         ← cores, tipografia, espaço, raio, sombra, movimento, tema escuro
├── typography.css                     ← classes .type-*
└── base.css                           ← body, links, foco, classes da base, .glass, .visually-hidden
src/app/shared/ui/                     ← componentes Angular (import de '../../shared/ui')
├── button/                            ← ButtonComponent  (button[appButton], a[appButton])
└── spinner/                           ← SpinnerComponent (app-spinner)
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

## Diferenças conhecidas em relação ao Figma

- **Vidro:** o efeito GLASS do Figma não existe na web; aqui é `backdrop-filter: blur(4px)` + contorno em degradê branco de 1px.
- **Altura dos botões:** 48px (md) e 40px (sm), no grid de 8pt. No Figma estão com 50px e 38px por causa da altura de linha do texto.
- **Desabilitado:** usa `--surface-muted` e `--text-placeholder` para funcionar também no tema escuro.
- **Quote:** a base da equipe define peso 600; o Figma usa 400 itálico. Mantido o valor da base.

## Próximos lotes

2. Ícones · Badge · Input · Checkbox · Radio · Toggle · Dropdown
3. Card · Sidebar · Navbar · Breadcrumb
4. Modal (com Fullscreen mobile) · Toast · Alert · Tooltip · Popover · Empty State
5. Carrosséis e paginação · Skeleton · Progress Bar · Loading State
