# Arquitetura técnica

> Público: profissionais de TI. Versão expandida e normalizada: seção 6 do [manual completo](../manual/trilha-juridica-manual-abnt.pdf).

## 1. Visão geral

Sítio **estático** em HTML, CSS e JavaScript puro (sem framework, sem build, sem dependências em tempo de execução).

- Sem servidor de aplicação e sem banco de dados.
- Sem chamadas de rede em tempo de execução (fontes locais); só os links para leis saem do domínio.
- Funciona abrindo `index.html` via `file://`.
- Tamanho total ≈ 800 kB (data.js ≈ 296 kB).

```
Navegador
 ├─ index.html ── estrutura (topo, painel de narração, tela inicial, tabuleiro, diálogos)
 ├─ style.css ─── tokens de marca (:root) + variável --area por tabuleiro
 ├─ data.js ───── window.TJ_DATA  (conteúdo puro, sem lógica)
 └─ app.js ────── motor: lê TJ_DATA, desenha SVG do tabuleiro, controla turnos
        ├─ Web Audio API  → efeitos sonoros sintetizados
        ├─ Web Speech API → narração em duas vozes (speechSynthesis)
        └─ localStorage   → progresso e preferências (chaves tj3_*)
```

## 2. Modelo de dados (`assets/js/data.js`)

```js
window.TJ_DATA = {
  order: ["trabalhista", "consumidor", "previdencia", "civel", "penal",
          "tributario", "crianca", "idosa", "transito", "digital"],
  areas: {
    <chave>: {
      label, tagline, code, emoji, color,   // identidade da área
      decor: [...], mover: "🚌",            // cenário
      facts: ["Você sabia?..."],            // curiosidades clicáveis
      quiz:  [{ q, a: true|false, exp }],   // 6 perguntas
      acts:  [avance, volte, denovo, bonus],// frases das casas de ação
      layout:{ name, desc, closed, pts:[[x,y]×36], tile, path, spots },
      cells: { "0": {...}, ..., "35": {...} }
    }
  },
  laws: {
    <chave>: { sigla, nome, titulo, versao, planalto, oficial, repo, arquivo }
  }
}
```

### Tipos de casa (`cells[n].t`)

| `t` | Posições | Campos |
|---|---|---|
| `esp` | 0, 9, 18, 27 | `kind` (inicio/ajuda/confira/golpes), `title`, `text`, `list`, `legal` |
| `sit` | demais 24 | `n`, `title`, `sit`, `steps[]`, `where`, `legal`, `refs[]`, `nota` |
| `quiz` | 4, 13, 22, 31 | — (sorteia de `area.quiz`) |
| `avance` | 7 | — (+3 casas) |
| `volte` | 16 | — (−2 casas) |
| `denovo` | 25 | — (joga de novo) |
| `bonus` | 34 | — (+2 pontos) |

`refs[]`: `{ lei: <chave em laws>, rotulo: "Art. 49", texto: ["Art. 49. ...", "§ 1º ..."] }`.

## 3. Motor (`assets/js/app.js`)

| Grupo | Funções |
|---|---|
| Telas | `renderHome`, `renderSetup`, `openArea`, `goHome`, `fitTitle` |
| Tabuleiro/cenário | `buildBoard`, `buildScene`, `heroDeco`, `setTheme`, `pawnXY`, `paint`, `frame` |
| Turno | `roll`, `move`, `jump`, `land`, `nextTurn`, `addPts`, `updatePanel` |
| Cartas/quiz | `openCard`, `showCard`, `showQuiz`, `showAction`, `showLap`, `lawBlock`, `planaltoLink`, `closeCard` |
| Narração | `narrate`, `autoNarrate`, `loadVoices`, `voiceByName`, `sentences`, `spoken`, `stopSpeech` |
| Som/efeitos | `tone`, `fire`, `confetti`, `renderSound` |
| Utilidades | `el`, `esc` (escape HTML), `rnd`, `mix` (cores), `toast`, `seenCount`, `visited` |

Regras: pontuação +1 carta, +2 quiz certo, +2 bônus, +3 volta completa. Casas de ação alcançadas por atalho não encadeiam outra ação.

## 4. Persistência (`localStorage`, protegido por try/catch)

| Chave | Conteúdo |
|---|---|
| `tj3_players` | nomes e avatares |
| `tj3_setup` | nº de jogadores |
| `tj3_progress` | casas visitadas por área |
| `tj3_attended` | contador “cidadãos atendidos” |
| `tj3_sound` | efeitos on/off |
| `tj3_voice` | narração on/off |
| `tj3_vprefs` | vozes e velocidade |

Nenhum dado sai do aparelho. Ao trocar o esquema, mude o prefixo (`tj3_` → `tj4_`).

## 5. Parâmetros de URL

`?area=<chave>` abre o tabuleiro; `&casa=<0-35>` abre a carta. Valores inválidos são ignorados.

## 6. Acessibilidade

Teclado (Tab/Enter/Esc; Enter/espaço rolam o dado), foco visível, skip link, `aria-*`, narração, `prefers-reduced-motion`, layout responsivo. Recomenda-se auditoria WCAG 2.1 AA antes de adaptações institucionais.

## 7. Segurança

Sem formulários, autenticação ou backend. Texto inserido no DOM passa por `esc()`. Cabeçalhos (`_headers` / `netlify.toml`): `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`; cache imutável de 1 ano para fontes.

> Para incorporar o jogo em `<iframe>` no sítio de um parceiro (outro domínio), troque `X-Frame-Options` por `Content-Security-Policy: frame-ancestors 'self' https://parceiro.com.br`.

---

*Trilha Jurídica — projeto de extensão universitária do Curso de Direito da Faculdade de Americana (FAM), Atividade de Extensão na Educação Superior VII (2026), projeto “Direito na Prática: Difusão e Cidadania”. Criadores (Grupo 07): Gabriel Lima da Silva, Kauan Sani de Oliveira Camilo, Pedro Augusto Oliveira Assunção (responsável), Pedro Henrique Caetano e Vittor Hugo Cangussú Moura. Orientação: Prof. Me. Matheus Fernando de Arruda e Silva.*
