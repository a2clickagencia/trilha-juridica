# Trilha Jurídica · educação em direitos e acesso à informação jurídica

*Conheça, Confira, Recorra* — projeto de extensão universitária do Curso de Direito da Faculdade de Americana (FAM).

Jogo de tabuleiro digital sobre **direitos do cidadão**. O jogador rola o dado, anda pelas casas e, em cada parada, encontra uma situação real, o direito explicado em linguagem simples, a quem recorrer e o **trecho literal da lei**, com link para o texto oficial.

| | |
|---|---|
| **Jogar** | https://trilha-juridica.pages.dev |
| **Manual completo (ABNT)** | https://trilha-juridica.pages.dev/manual/ |
| **Código-fonte** | https://github.com/a2clickagencia/trilha-juridica |
| **Versão** | 3.0 (sistema) · edição para congressos, novembro de 2026 |

**10 áreas** · **360 casas** · **240 situações** · **60 perguntas de quiz** · **286 trechos de lei** · **54 normas federais** · narração com duas vozes · funciona sem internet · não coleta dados pessoais.

## Origem: um projeto de extensão universitária

A Trilha Jurídica **nasceu de um projeto de extensão universitária** do **Curso de Direito da Faculdade de Americana (FAM)**: Atividade de Extensão na Educação Superior VII (2026), projeto *“Direito na Prática: Difusão e Cidadania”*, tema homologado **“Trilha Jurídica: educação em direitos e acesso à informação jurídica”** (Edital de 21/10/2026), apresentado no Integra FAM em 14/11/2026.

| Criadores · Grupo 07 (8º B Noturno) | |
|---|---|
| Gabriel Lima da Silva | criador |
| Kauan Sani de Oliveira Camilo | criador |
| Pedro Augusto Oliveira Assunção | criador · responsável pelo grupo |
| Pedro Henrique Caetano | criador |
| Vittor Hugo Cangussú Moura | criador |
| **Orientação** | Prof. Me. Matheus Fernando de Arruda e Silva |

---

## Comece pelo seu perfil

| Você é… | Leia primeiro |
|---|---|
| **Público em geral** | [Guia rápido (PDF)](manual/trilha-juridica-guia-rapido.pdf) — ou simplesmente [jogue](https://trilha-juridica.pages.dev) |
| **Advogado(a), docente, pesquisador(a)** | [Manual completo ABNT](manual/trilha-juridica-manual-abnt.pdf) (seções 2, 3 e 5 e apêndices) · [matriz jurídica CSV](docs/matriz-juridica.csv) · [normas consultadas CSV](docs/normas-consultadas.csv) |
| **Profissional de TI** | [docs/ARQUITETURA.md](docs/ARQUITETURA.md) · [docs/DEPLOY.md](docs/DEPLOY.md) · [docs/CONTEUDO.md](docs/CONTEUDO.md) |
| **Escritório, faculdade, órgão público, escola, empresa** | [Possibilidades e aplicações (PDF)](manual/trilha-juridica-possibilidades-e-aplicacoes.pdf) · [docs/ADAPTACAO.md](docs/ADAPTACAO.md) |

## Rodar localmente

Não há instalação nem build. Baixe o repositório (**Code → Download ZIP**) e dê dois cliques em `index.html`.

```bash
git clone https://github.com/a2clickagencia/trilha-juridica.git
cd trilha-juridica
# abra index.html no navegador, ou sirva a pasta:
npx serve .
```

## Estrutura

```
index.html              página única do jogo
assets/css/style.css    identidade visual (LEMON MILK + Poppins, cores por área)
assets/js/data.js       TODO o conteúdo: áreas, casas, quiz, normas e links (window.TJ_DATA)
assets/js/app.js        motor do jogo: dado, peões, cartas, quiz, placar, sons, narração
assets/fonts/           fontes + licenças
manual/                 manual completo (web e PDF: ABNT com marca e ABNT clássico), guia, cartaz, caderno de aplicações
docs/                   documentação técnica + CSVs da matriz jurídica, normas e quiz
_headers                cabeçalhos HTTP (Cloudflare Pages)
netlify.toml            configuração do Netlify
CITATION.cff            como citar este software
```

## Publicação

O repositório é a fonte única; os mesmos arquivos são publicados em:

- **Cloudflare Pages** — `npx wrangler pages deploy . --project-name trilha-juridica --branch main`
- **Netlify** — arrastar a pasta no painel do projeto ou importar este repositório (`netlify.toml` já configura).

Detalhes em [docs/DEPLOY.md](docs/DEPLOY.md).

## Fontes do conteúdo jurídico

Trechos de lei extraídos do repositório aberto [ctresb/leis](https://github.com/ctresb/leis) (versão compilada sempre que disponível) e conferidos com o [Planalto](https://www.planalto.gov.br) e o [normas.leg.br](https://normas.leg.br). Legislação vigente em novembro de 2026.

> **Aviso:** conteúdo educativo; não substitui a orientação de um profissional para o caso concreto.

## Como citar

SILVA, Gabriel Lima da; CAMILO, Kauan Sani de Oliveira; ASSUNÇÃO, Pedro Augusto Oliveira; CAETANO, Pedro Henrique; MOURA, Vittor Hugo Cangussú. **Trilha Jurídica**: educação em direitos e acesso à informação jurídica. Orientação: Matheus Fernando de Arruda e Silva. Versão 3.0. Americana: Faculdade de Americana, Curso de Direito, 2026. Jogo digital (projeto de extensão universitária). Disponível em: https://trilha-juridica.pages.dev. Acesso em: dia mês. ano.

## Licenças e direitos

- Conteúdo, marca e código: © 2026 Gabriel Lima da Silva, Kauan Sani de Oliveira Camilo, Pedro Augusto Oliveira Assunção, Pedro Henrique Caetano e Vittor Hugo Cangussú Moura (Grupo 07, Curso de Direito, FAM). Uso educacional e de pesquisa é bem-vindo com citação; adaptações institucionais e comerciais devem ser combinadas com os autores.
- Poppins: SIL Open Font License 1.1 (`assets/fonts/Poppins-OFL.txt`).
- LEMON MILK (Marsnev): donationware — livre para uso educacional; uso comercial pede doação ao autor (`assets/fonts/LemonMilk-LEIA-ME.txt`).
