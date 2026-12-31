# Arquitetura

## Visão geral

O projeto combina páginas estáticas geradas a partir de um banco SQLite versionado com endpoints serverless do Cloudflare Pages. O Pages serve HTML, CSS, imagens e JSONs estáticos, e executa as funções em `functions/api/` para consultas que leem o D1 compartilhado. Não há servidor persistente. Os PDFs são servidos pelo Cloudflare R2.

```mermaid
flowchart TB
    subgraph Fontes
        A[Portal da Câmara]
        B[TSE — dados abertos]
    end

    A --> C[Coleta e normalização]
    B --> C
    C --> D[(SQLite)]
    D --> E[gen.py]
    E --> F[content/ Markdown]
    E --> G[data/ JSON]
    E --> H[static/dados/ JSON]
    F --> I[Hugo]
    G --> I
    H --> I
    I --> J[public/]
    J --> K[Cloudflare Pages]
    K --> N[Pages Functions /api]
    N --> O[(D1 pinheiro-dados)]
    E --> L[URLs dos PDFs]
    L --> M[Cloudflare R2]
```

## Componentes

| Componente | Papel |
| --- | --- |
| `db/legislacao_pinheiro.db` | Fonte estruturada de normas, dispositivos, proposições, autores, sessões, presenças, votações e votos |
| `gen.py` | Lê o SQLite e gera páginas, JSONs, índices de busca e links de PDF |
| `content/` | Páginas Markdown editoriais e geradas |
| `data/` | Dados consumidos pelos templates Hugo |
| `layouts/` | Templates do site |
| `static/` | CSS, imagens, fotos, cards Open Graph e JSONs públicos em `static/dados/` |
| `og.py` | Geração dos cards Open Graph a partir de fotos e metadados |
| `wrangler.toml` | Configuração do Cloudflare Pages e binding D1 |
| Cloudflare R2 | Armazenamento e entrega dos PDFs |

## Fluxo de geração

1. O `gen.py` abre o banco em `LEIS_DB` e usa `LEIS_BASE` como raiz de saída.
2. Normas e dispositivos são lidos e transformados em páginas Markdown.
3. Proposições, autores, sessões, presenças, votações e votos são cruzados.
4. O script escreve:
   - `content/normas/*.md`
   - `content/proposicoes/*.md`
   - `content/sessoes/*.md`
   - `content/vereadores/*.md`
   - `content/votacoes.md`, `content/estatisticas.md`, `content/glossario.md`, `content/como-ler.md`
   - `data/*.json`
   - `static/dados/*.json`
5. O Hugo lê `content/`, `data/`, `layouts/` e `static/` e gera `public/`.
6. O Cloudflare Pages serve `public/` e as funções em `functions/api/`; o binding `DB` conecta as rotas de API ao D1 `pinheiro-dados`.

O `gen.py` é idempotente: pode ser executado novamente sobre o mesmo banco. Páginas geradas são recriadas; páginas editoriais não são apagadas.

## API e busca

As funções do Pages oferecem endpoints para busca e consultas legislativas. Em particular, `/api/busca` lê as tabelas `dispositivo_partes`, `dispositivos` e `normas` por meio do binding D1 `DB`; a consulta limita a busca a 100 caracteres, usa parâmetros SQL vinculados e retorna JSON. O limite padrão é 60 resultados, com teto comum de 200 definido em `functions/api/_lib.js`.

O navegador monta os resultados de busca com nós DOM e `textContent`, não interpreta os campos retornados como HTML e só cria rotas internas a partir de slugs alfanuméricos, hífen ou sublinhado. Links de PDF criados no perfil de vereador só são exibidos quando usam HTTPS, o host público R2 esperado e os caminhos `/documentos/` ou `/relatorios/`. Esses controles não substituem a validação da origem dos dados.

## Acessibilidade e navegação

O layout global (`layouts/_default/baseof.html`) fornece o link “Pular para o conteúdo principal” antes do cabeçalho, apontando para o landmark único `<main id="main-content">`. As páginas de normas e proposições usam `<div class="doc-paper">` apenas como contêiner visual, evitando aninhar outro `<main>`. O indicador global `:focus-visible` permanece visível; o skip-link aparece no foco de teclado e sua transição é removida quando `prefers-reduced-motion: reduce` está ativo. Os breakpoints existentes foram preservados.

Verificação local desta alteração: Node `7/7`; Hugo `0.154.5+extended` compilou 2.343 páginas; smoke test do HTML gerado conferiu 2.337 arquivos e encontrou exatamente um `<main>` em cada um. Não foi feita validação manual com leitor de tela/teclado nem publicação.

## Modelo de dados

As tabelas principais do banco são:

| Tabela | Conteúdo |
| --- | --- |
| `normas` | Leis, decretos, resoluções, portarias e demais atos |
| `dispositivos` | Artigos, parágrafos, incisos e itens das normas |
| `proposicoes` | Indicações, moções, requerimentos, projetos, emendas e proposições correlatas |
| `autores` | Pessoas e órgãos que assinam proposições |
| `proposicao_autor` | Relação entre proposição e autoria |
| `materia` | Matérias registradas nos relatórios das sessões |
| `materia_proposicao` | Correspondência entre matéria de sessão e proposição |
| `materia_autor`, `materia_destinatario` | Autores e destinatários das matérias |
| `sessao` | Sessões plenárias, data, tipo e número |
| `presenca` | Presença de cada vereador por sessão |
| `votacao` | Votações realizadas nas sessões |
| `voto` | Voto nominal de cada vereador em cada votação |
| `vereador`, `vereador_autor` | Perfis de vereadores e vínculo com autores |
| `arquivo_origem` | Rastreabilidade dos arquivos de origem (FK em `sessao`) |
| `fontes` | Rastreabilidade dos arquivos e origens |

O banco mantém apenas metadados, relações e classificações. Auditoria, logs de normalização e exceções foram migrados para `docs/audit/*.json` (ver `docs/audit/`). A busca textual usa a API D1 sobre `dispositivo_partes`.

## Geração de URLs

O `gen.py` monta os links dos documentos a partir de `PDF_BASE`:

```python
PDF_BASE = "https://pub-3eda2201bb394590866d3cf4542e982c.r2.dev/documentos"
```

O caminho relativo vem do campo `arquivo_pdf` da proposição ou do arquivo fonte da norma. Exemplo:

```text
mocoes/MOC_059_2026.pdf
→ https://pub-3eda2201bb394590866d3cf4542e982c.r2.dev/documentos/mocoes/MOC_059_2026.pdf
```

Os 300 relatórios de sessões ficam em outra base:

```text
https://pub-3eda2201bb394590866d3cf4542e982c.r2.dev/relatorios/relatorio_N.pdf
```

## Texto integral das leis e proposições

O **D1 `pinheiro-dados` é a fonte única da verdade do texto integral**. Os textos ficam em `dispositivo_partes.texto` (caput, parágrafos, incisos e alíneas), em `dispositivos.texto` (texto consolidado do dispositivo) e em `normas.texto_integral` (texto integral consolidado das normas). As proposições sem dispositivos têm o seu texto narrativo em `proposicao_textos.texto` (ligada a `proposicoes.id`). O campo `normas.texto_disponivel` fica 1 quando há texto.

- Os arquivos `textos/normas/<slug>.html` e `textos/proposicoes/<slug>.html` são **saída gerada a partir do D1** e nunca devem ser editados à mão. O `gen.py` lê esses HTMLs gerados e os inclui nas páginas do site; o HTML continua servido para reduzir leituras ao D1.
- Fluxo de atualização: exportar o D1 (`wrangler d1 export pinheiro-dados --remote --output=...` ou a API de exportação do D1), reconstruir o dump local a partir dele e rodar `scripts/exportar_textos_html.py` (que lê o dump) e `gen.py`. Não manter texto integral em duplicidade entre HTML editado à mão e D1.
- A busca online usa `/api/busca`, uma Cloudflare Pages Function que consulta `dispositivo_partes`, `dispositivos` e `normas` no D1 pelo binding `DB`; ela substitui a leitura do antigo `/dados/busca.json` de 1,6 MB.
- O SQLite versionado mantém metadados, relações, situação, referências e as classificações (tema, objeto, local, classe) usadas pela página e pelas estatísticas; o texto vem do D1 (ou de um dump gerado dele). Reconcilie período, totais e conteúdo antes de atualizar dados ou indicadores.
- Transcrições pendentes de revisão (ex.: Plano Diretor) ficam em `textos/revisao/` e não entram no site.

## Build e publicação

O repositório está conectado ao projeto `leis-pinheiro` do Cloudflare Pages, que publica
em <https://leis.tecnocivismo.com.br/> a partir da branch `main`. O PDF não entra no
checkout do build.

## Decisões de arquitetura

- **Banco único**: o D1 `pinheiro-dados` é a fonte única dos dados e do texto integral; o SQLite local é um dump de trabalho para o gerador.
- **PDF fora do Git**: o repositório guarda apenas dados e código; o acervo documental fica no R2.
- **Sem LFS**: não há dependência de Git LFS no build.
- **Sem servidor persistente**: páginas e filtros locais são estáticos, enquanto consultas que dependem de D1 rodam como Cloudflare Pages Functions.
- **Rastreabilidade**: decisões da migração e pendências ficam em `docs/audit/*.json` (exportados de `observacao`, `excecao`, `normalizacao_log`), em vez de comentários soltos no código.

## Limites operacionais

- A geração local depende do banco SQLite versionado; a API online depende do D1 ligado ao Pages. Atualizar um deles não atualiza automaticamente o outro.
- O site não consulta a Câmara em tempo real.
- PDFs no R2 são públicos; a disponibilidade depende da configuração do bucket e da URL pública.
- A base é um recorte temporal e não substitui a publicação oficial.

## Reconciliação do D1 compartilhado (30/12/2026)

O binding `DB` local aponta ao D1 `pinheiro-dados`; a leitura de metadados confirma que o UUID configurado corresponde ao banco live `production`, compartilhado com Mapa e com o binding `MAPA_DB` do Worker `pinheiro-respostas-api`. O detalhe do banco e a consulta somente ao catálogo SQLite reportaram 54 tabelas; o endpoint de listagem resumida devolveu `num_tables=0`, divergência registrada como anomalia do resumo. As consultas de catálogo e quatro `SELECT` agregados reportaram `changed_db=false` e `rows_written=0`; nenhum ID, texto ou registro individual foi retornado. Os vínculos do Mapa consultados estavam vazios e a chave composta de `materia` não apresentou grupo duplicado; outras comparações de entidades não foram feitas.

O SQLite local usado por `gen.py` e o D1 de runtime são fontes separadas, sem sincronização automática demonstrada. Não foi encontrado arquivo SQL de migrations/DDL no clone de Entende Lei para comparar integralmente o schema live. Não presumir equivalência entre as duas bases nem executar migrations/DDL no banco compartilhado sem baseline versionada, backup verificável, restauração testada e aprovação. O D1 permanece compartilhado enquanto as referências numéricas Leis–Mapa não forem substituídas por uma chave estável/crosswalk revisada.

O relatório de reconciliação, incluindo R2, Worker, Projects Pages e pendências, está no repositório do Portal em `docs/dados-e-infraestrutura-compartilhada.md`. A inspeção foi somente leitura; não houve escrita, deploy, backup ou alteração de configuração.
