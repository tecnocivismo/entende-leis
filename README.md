<p align="center">
  <img src="static/og/site.jpg" alt="Leis de Pinheiro — normas, proposições e votações da Câmara Municipal" width="860">
</p>

<h1 align="center">Leis de Pinheiro</h1>

<p align="center">
  Normas, proposições, sessões e votações da Câmara Municipal de Pinheiro (MA),<br>
  organizadas para consulta pública e leitura em linguagem simples.
</p>

<p align="center">
  <a href="https://leis.tecnocivismo.com.br/"><strong>Site</strong></a> ·
  <a href="https://leis.tecnocivismo.com.br/normas/">Leis</a> ·
  <a href="https://leis.tecnocivismo.com.br/proposicoes/">Proposições</a> ·
  <a href="https://leis.tecnocivismo.com.br/sessoes/">Sessões</a> ·
  <a href="https://leis.tecnocivismo.com.br/votacoes/">Votações</a> ·
  <a href="https://leis.tecnocivismo.com.br/vereadores/">Vereadores</a> ·
  <a href="https://leis.tecnocivismo.com.br/estatisticas/">Estatísticas</a> ·
  <a href="https://leis.tecnocivismo.com.br/newsletter/">Newsletter</a>
</p>

<p align="center">
  <a href="https://leis.tecnocivismo.com.br/"><img src="https://img.shields.io/website?url=https%3A%2F%2Fleis.tecnocivismo.com.br%2F&label=site" alt="Site no ar"></a>
  <img src="https://img.shields.io/badge/Hugo-0.154.5-FF4088?logo=hugo&logoColor=white" alt="Hugo 0.154.5">
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" alt="Python 3.12">
  <img src="https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/Cloudflare-Pages-F38020?logo=cloudflare&logoColor=white" alt="Cloudflare Pages">
  <img src="https://img.shields.io/badge/PDFs-Cloudflare%20R2-F38020?logo=cloudflare&logoColor=white" alt="PDFs no Cloudflare R2">
</p>

> [!IMPORTANT]
> Este é um projeto independente de organização e consulta de dados públicos. **Não é o site oficial da Câmara Municipal de Pinheiro.** Antes de citar uma lei, uma proposição ou um voto, confira a publicação na fonte oficial indicada em [Fontes e dados](https://leis.tecnocivismo.com.br/fontes-e-dados/).

---

## O que você encontra

| Área | Conteúdo |
| --- | --- |
| [Leis e atos](https://leis.tecnocivismo.com.br/normas/) | Normas municipais com ementa, situação, dispositivos e links para o PDF original |
| [Proposições](https://leis.tecnocivismo.com.br/proposicoes/) | Indicações, moções, requerimentos, projetos e emendas, com autoria e tramitação |
| [Sessões](https://leis.tecnocivismo.com.br/sessoes/) | Pauta, presença, mesa diretora e votações de cada sessão plenária |
| [Votações](https://leis.tecnocivismo.com.br/votacoes/) | Resultado e voto nominal de cada vereador |
| [Vereadores](https://leis.tecnocivismo.com.br/vereadores/) | Perfil, mandatos, produção legislativa, presença e votos |
| [Estatísticas](https://leis.tecnocivismo.com.br/estatisticas/) | Cruzamentos por tipo, ano, autor, partido, tema e resultado |
| [Como ler](https://leis.tecnocivismo.com.br/como-ler/) | Glossário e explicação dos verbos e expressões do processo legislativo |
| [Newsletter](https://leis.tecnocivismo.com.br/newsletter/) | Assinatura por e-mail: resumo semanal da Câmara e artigo a cada duas semanas |

## Números do acervo

Snapshot publicado em **01/12/2026**:

Os números abaixo descrevem os arquivos estáticos versionados. A busca online usa
`/api/busca` e o binding D1 do Cloudflare Pages; antes de comparar totais ou atualizar
indicadores, reconcilie o snapshot SQLite/JSON com o D1, sem presumir sincronização automática.

| Indicador | Total |
| --- | ---: |
| Normas | 109 |
| Dispositivos publicados | 1.252 |
| Proposições | 1.911 |
| Autores | 34 |
| Vereadores | 33 |
| Sessões plenárias | 246 |
| Presenças registradas | 3.205 |
| Matérias de sessão | 1.825 |
| Votações | 416 |
| Votos nominais | 5.441 |
| PDFs no Cloudflare R2 | 1.745 |

Período coberto: **27/03/2023 a 25/11/2026**.

## Como funciona

```mermaid
flowchart LR
    A[Portal da Câmara] --> B[Coleta e normalização]
    C[TSE<br/>candidaturas e eleições] --> B
    B --> D[(SQLite<br/>legislacao_pinheiro.db)]
    D --> E[gen.py]
    E --> F[Markdown + JSON]
    F --> G[Hugo]
    G --> H[Cloudflare Pages]
    H --> K[Pages Functions /api]
    K --> L[(D1 pinheiro-dados)]
    E --> I[Links dos PDFs]
    I --> J[Cloudflare R2]
```

1. O banco SQLite reúne normas, dispositivos, proposições, autores, sessões, presenças, votações e votos.
2. O `gen.py` lê o banco SQLite versionado e gera as páginas Markdown e os JSONs públicos do snapshot.
3. O Hugo transforma esse conteúdo no site estático.
4. O Cloudflare Pages publica o site estático e executa Pages Functions para consultas que usam o binding D1 `pinheiro-dados`.
5. A busca de dispositivos usa `/api/busca`; o conteúdo textual retornado é inserido como texto, e não interpretado como HTML.
6. Os PDFs ficam no Cloudflare R2 e são referenciados por URL pública; não entram no build nem no Git.

## Estrutura do repositório

```text
.
├── content/                  # páginas geradas e páginas editoriais
│   ├── normas/
│   ├── proposicoes/
│   ├── sessoes/
│   ├── vereadores/
│   └── ...
├── data/                     # JSONs consumidos pelo Hugo
├── layouts/                  # templates Hugo
├── static/                   # CSS, imagens, OG cards, fotos e JSONs públicos
├── db/
│   └── legislacao_pinheiro.db
├── gen.py                    # geração do site a partir do SQLite
├── og.py                     # geração dos cards Open Graph
├── docs/                     # documentação técnica
└── wrangler.toml
```

Os PDFs **não** ficam no repositório. O acervo está no R2:

- proposições e normas: `https://pub-3eda2201bb394590866d3cf4542e982c.r2.dev/documentos/`
- relatórios de sessões: `https://pub-3eda2201bb394590866d3cf4542e982c.r2.dev/relatorios/`

## Documentação

| Documento | Para quê |
| --- | --- |
| [Arquitetura](docs/ARQUITETURA.md) | Componentes, fluxo de geração, banco, Hugo e publicação |
| [Dados](docs/DADOS.md) | Entidades, contagens, correspondências e limitações |
| [Fontes e método](docs/FONTES-E-METODO.md) | De onde vêm os dados, como são normalizados e tratados |
| [Como atualizar](docs/COMO-ATUALIZAR.md) | Atualizar banco, PDFs no R2, gerar e publicar |

## Rodando localmente

Requisitos: **Python 3.12+**, **Hugo Extended 0.154.5+** e **Node.js** para os testes de regressão.

```bash
export LEIS_BASE="$PWD"
export LEIS_DB="$PWD/db/legislacao_pinheiro.db"

python3 gen.py
hugo server --minify
```

Para executar as regressões de segurança da busca e dos links derivados de dados:

```bash
node --test tests/security.test.cjs
```

Para a interface da newsletter, o teste da função fica em `tests/newsletter.test.cjs` (`node --test tests/newsletter.test.cjs`).

O `gen.py` reescreve as páginas geradas em `content/`, os JSONs em `data/` e as cópias públicas em `static/dados/`. Rode-o sempre que o banco mudar.

Para gerar apenas o site, sem regenerar o banco:

```bash
hugo --minify
```

## Publicação

O repositório está conectado ao Cloudflare Pages; conforme a configuração do projeto,
alterações que chegam à `main` podem iniciar a publicação em
<https://leis.tecnocivismo.com.br/>. Trabalhe em uma branch, rode testes e build, revise
o diff e abra um pull request; não use push direto à `main` como fluxo de manutenção.
O Pages também executa as funções em `functions/api/`, que usam o D1 compartilhado. A inscrição da newsletter usa `/api/newsletter`, que grava o e-mail na lista "General" do Resend com a chave guardada no segredo `RESEND_API_KEY` do projeto no Pages (nunca no repositório).
O site não usa Git LFS nem depende do VPS. Veja [Como atualizar](docs/COMO-ATUALIZAR.md)
e [Arquitetura](docs/ARQUITETURA.md) antes de alterar dados, bindings ou publicação.

## Fontes e método

- **Câmara Municipal de Pinheiro**: normas, proposições, sessões, presenças, votações e relatórios em PDF.
- **TSE — dados abertos**: candidaturas, partidos, votos e situação eleitoral dos vereadores.
- **Normalização**: datas, tipos, nomes, partidos, slugs e relações entre matérias e proposições.
- **Correspondências**: matérias dos relatórios são ligadas a proposições existentes; o que não tem correspondência e tem ano válido vira proposição nova com origem registrada.
- **Qualidade**: decisões e pendências da migração ficam na tabela `observacao` do banco.

A coleta respeita limites de acesso e não contorna bloqueios. Para grandes volumes, o caminho correto é solicitar o acervo pelos canais oficiais ou pela Lei de Acesso à Informação.

## Limitações

- Os dados são um recorte do que estava disponível nas fontes até **25/11/2026**.
- Seis matérias com ano inválido ficaram fora de `proposicoes` e estão registradas como exceção.
- 155 proposições foram criadas a partir de matérias dos relatórios; duas autorias novas ficaram pendentes de revisão.
- A correspondência entre matérias e proposições é feita por regras e pode exigir conferência manual.
- 1.440 PDFs de proposições e normas estão linkados no site; os 300 relatórios de sessões estão no R2, mas não são referenciados nas telas.
- O projeto não substitui a publicação oficial nem o Diário Oficial.

## Créditos

Feito por **Sivaldo Davi** · [@sivaldodavi.politica](https://www.instagram.com/sivaldodavi.politica/) no Instagram.

Dados públicos da Câmara Municipal de Pinheiro e do TSE. Site construído com Hugo, Python, SQLite, Cloudflare Pages e Cloudflare R2.
