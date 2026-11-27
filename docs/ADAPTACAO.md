# Adaptação para escritórios, faculdades e instituições

> Versão comercial ilustrada: [Possibilidades e aplicações (PDF)](../manual/trilha-juridica-possibilidades-e-aplicacoes.pdf). Versão acadêmica: seção 9 do manual completo.

A Trilha Jurídica é um **formato**: situação real → direito em linguagem simples → a quem recorrer → lei com link oficial, dentro de um jogo. Como o conteúdo fica só em `data.js` e a identidade em variáveis CSS, o formato pode ser levado a qualquer instituição.

## Para quem

| Parceiro | Uso típico |
|---|---|
| Escritório de advocacia | FAQ gamificada no sítio, sala de espera, conteúdo educativo em redes, QR pós-atendimento |
| Faculdade / Núcleo de Prática Jurídica | pré-atendimento e triagem, orientação rápida, alunos redigindo cartas, extensão curricularizada (Res. CNE/CES 7/2018) |
| Defensoria, Procon, CRAS, câmara, fórum | orientação em linguagem simples na sala de espera e em ações itinerantes |
| Escola | aula de cidadania em equipes, sem cadastro de alunos |
| Empresa / RH | integração, direitos e deveres, LGPD, prevenção a golpes |
| Sindicato, associação, ONG | oficinas de direitos para públicos específicos |

## Níveis

1. **Uso direto** — link/QR para `https://trilha-juridica.pages.dev/?area=<área>`.
2. **Personalização** — copie o repositório, troque cores (`:root` e `color` de cada área), logotipo, textos de `data.js`, publique num domínio próprio.
3. **Integração** — botão de contato/agendamento, `<iframe>` no sítio (ajuste `frame-ancestors`), estatísticas com consentimento, outros idiomas.
4. **Plataforma** — CMS para editar cartas, múltiplas trilhas, relatórios.

## Passo a passo do nível 2

1. Fork/cópia do repositório.
2. Em `assets/css/style.css`, ajuste `--brand`, `--ink`, `--paper` etc.
3. Em `index.html`, troque o logotipo (SVG) e o título.
4. Em `data.js`, remova áreas de `order` que não interessam e edite/escreva cartas (ver [CONTEUDO.md](CONTEUDO.md)).
5. Revisão jurídica por profissional habilitado, com data de vigência no aviso.
6. Publique (ver [DEPLOY.md](DEPLOY.md)) e gere QR Codes com os atalhos `?area=` e `&casa=`.

## Cautelas

- **OAB**: Código de Ética e Disciplina (Res. 02/2015) e Provimento 205/2021 — conteúdo informativo, discreto e sóbrio; sem captação, sem promessa de resultado, sem mercantilização. A responsabilidade pela adequação é do advogado que publica.
- **LGPD**: a versão atual não coleta dados. Formulários, agendamento ou analytics exigem política de privacidade, base legal e, quando aplicável, consentimento.
- **Fonte LEMON MILK**: uso comercial pede doação ao autor (Marsnev) ou substituição da fonte.
- **Autoria**: marca, conteúdo e código pertencem aos criadores do Grupo 07 (Curso de Direito, FAM); adaptações institucionais devem ser combinadas com eles.

---

*Trilha Jurídica — projeto de extensão universitária do Curso de Direito da Faculdade de Americana (FAM), Atividade de Extensão na Educação Superior VII (2026), projeto “Direito na Prática: Difusão e Cidadania”. Criadores (Grupo 07): Gabriel Lima da Silva, Kauan Sani de Oliveira Camilo, Pedro Augusto Oliveira Assunção (responsável), Pedro Henrique Caetano e Vittor Hugo Cangussú Moura. Orientação: Prof. Me. Matheus Fernando de Arruda e Silva.*
