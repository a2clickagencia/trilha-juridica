# Conteúdo jurídico: como editar e revisar

> Público: equipe do projeto, docentes revisores e parceiros que vão adaptar o jogo.

Todo o conteúdo está em `assets/js/data.js`. A lista completa em planilha está em:

- [`matriz-juridica.csv`](matriz-juridica.csv) — as 240 situações + 40 casas especiais (área, casa, título, afirmação, direitos, a quem recorrer, base legal, trechos e links);
- [`normas-consultadas.csv`](normas-consultadas.csv) — as 54 normas, versão usada, nº de trechos e links (Planalto, normas.leg.br, ctresb/leis);
- [`quiz.csv`](quiz.csv) — as 60 perguntas com gabarito.

(Os CSVs usam `;` como separador e abrem direto no Excel.)

## Padrão de uma carta

1. **Título** curto.
2. **Afirmação** na 1ª pessoa, como o cidadão falaria: *“Comprei pela internet e me arrependi.”*
3. **Seus direitos**: 2 a 4 passos curtos, na 2ª pessoa (“Você tem 7 dias…”).
4. **A quem recorrer**: órgão ou canal, de preferência gratuito.
5. **Base legal**: “CDC, art. 49.”
6. **Trecho literal** (`refs`), copiado da fonte, sem paráfrase.

Tom de voz: direto, frases curtas, sem juridiquês, sem prometer resultado, sempre com a fonte.

## Editar com segurança

1. Faça uma cópia de `data.js`.
2. Edite mantendo aspas, vírgulas e colchetes.
3. Abra `index.html`. Tela branca = erro de sintaxe → desfaça.
4. Para validar o arquivo no terminal: `node -e "global.window={};require('./assets/js/data.js');console.log(Object.keys(window.TJ_DATA.areas).length+' áreas OK')"`.
5. Commit com mensagem clara e publique (ver [DEPLOY.md](DEPLOY.md)).

## Acrescentar uma norma

```js
laws: {
  L99999: {
    sigla: "Lei 99.999/2027",
    nome: "Lei 99.999/2027 (assunto)",
    titulo: "Lei nº 99.999 de 01/02/2027",
    versao: "original",                     // ou "compilada (texto vigente)"
    planalto: "https://www.planalto.gov.br/...",
    oficial: "https://normas.leg.br/?urn=urn:lex:br:federal:lei:2027-02-01;99999",
    repo: "https://github.com/ctresb/leis/blob/main/...md",
    arquivo: "federal/leis-ordinarias/2027/...md"
  }
}
```

E na carta: `refs: [{ lei: "L99999", rotulo: "Art. 1º", texto: ["Art. 1º ..."] }]`.

## Roteiro de revisão

| Quando | O quê |
|---|---|
| A cada alteração legislativa relevante | Atualizar trecho, explicação e `nota` da carta |
| Semestral | Conferir as normas e testar todos os links |
| Semestral | Revisar órgãos/telefones/sítios de “A quem recorrer” |
| Anual | Revisar quiz e curiosidades com as dúvidas do público |

Teste rápido de links (Git Bash / Linux / macOS):

```bash
grep -oE 'https?://[^"]+' assets/js/data.js | sort -u | while read u; do
  printf '%s %s\n' "$(curl -s -o /dev/null -L -m 20 -w '%{http_code}' "$u")" "$u"; done | grep -v '^200'
```

## Atualizações já incorporadas (v3.0)

- EC 141/2026: jornada de 42 h (16/12/2026) e 40 h (16/12/2027); dois dias de repouso semanal.
- Prova de vida: Lei 8.212/1991, art. 69, § 8º (não Lei 8.213).
- Restituição do IR: Lei 9.250/1995, art. 16, parágrafo único; Estatuto da Pessoa Idosa, art. 3º, § 1º, IX.
- ECA art. 4º § 1º (Lei 15.240/2025); ECA Digital (Lei 15.211/2025); Lei 14.811/2024 (CP art. 146-A).
- CTB art. 281 § 1º, II (Lei 14.304/2022); farol baixo de dia: art. 40, I.
- Reforma Tributária: carta usa CF art. 156-A (arquivo da LC 214/2025 incompleto no repositório).

---

*Trilha Jurídica — projeto de extensão universitária do Curso de Direito da Faculdade de Americana (FAM), Atividade de Extensão na Educação Superior VII (2026), projeto “Direito na Prática: Difusão e Cidadania”. Criadores (Grupo 07): Gabriel Lima da Silva, Kauan Sani de Oliveira Camilo, Pedro Augusto Oliveira Assunção (responsável), Pedro Henrique Caetano e Vittor Hugo Cangussú Moura. Orientação: Prof. Me. Matheus Fernando de Arruda e Silva.*
