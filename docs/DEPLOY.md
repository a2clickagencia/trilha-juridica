# Publicação (deploy)

O repositório é a **fonte única de verdade**. Altere aqui, faça commit e publique nas hospedagens.

| Plataforma | Endereço | Situação |
|---|---|---|
| GitHub | https://github.com/a2clickagencia/trilha-juridica | código, documentação, histórico |
| Cloudflare Pages | https://trilha-juridica.pages.dev | endereço principal para apresentações |
| Netlify | endereço `.netlify.app` existente | mantido como espelho |

Não há etapa de build: o diretório publicado é a raiz (`.`).

## Cloudflare Pages

### Envio direto (como está configurado hoje)

```bash
npx wrangler login            # só na primeira vez, abre o navegador
npx wrangler pages deploy . --project-name trilha-juridica --branch main
```

O Wrangler respeita o `.gitignore`? Não — ele envia a pasta inteira; por isso não guarde arquivos pessoais dentro do repositório.

### Alternativa: publicar a cada commit

Painel Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → escolha o repositório → *Framework preset*: None · *Build command*: vazio · *Build output directory*: `/`.
(Um projeto criado por envio direto não pode ser convertido em projeto Git; crie um novo e aponte o domínio para ele.)

Cabeçalhos HTTP: arquivo `_headers`.

## Netlify

- Painel do projeto → **Deploys** → arrastar a pasta do repositório, **ou**
- **Add new project → Import an existing project** → GitHub → este repositório (build vazio, publish `.`; o `netlify.toml` já define).

## GitHub

```bash
git add -A
git commit -m "Atualiza carta X da área Consumidor (CDC art. 49)"
git push
```

Registre mudanças relevantes em `CHANGELOG.md`.

## Domínio próprio

Cloudflare Pages: projeto → **Custom domains** → **Set up a custom domain**. Netlify: **Domain management**. HTTPS é automático em ambos.

## Lista de verificação antes de publicar

- [ ] `index.html` abre localmente e o console não mostra erros.
- [ ] Uma carta de cada área abre; o quiz responde; a narração fala.
- [ ] Links de lei alterados foram testados.
- [ ] Data da legislação e versão atualizadas (aviso do sítio, `CHANGELOG.md`).

---

*Trilha Jurídica — projeto de extensão universitária do Curso de Direito da Faculdade de Americana (FAM), Atividade de Extensão na Educação Superior VII (2026), projeto “Direito na Prática: Difusão e Cidadania”. Criadores (Grupo 07): Gabriel Lima da Silva, Kauan Sani de Oliveira Camilo, Pedro Augusto Oliveira Assunção (responsável), Pedro Henrique Caetano e Vittor Hugo Cangussú Moura. Orientação: Prof. Me. Matheus Fernando de Arruda e Silva.*
