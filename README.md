<div align="center">

<img src="static/favicon.svg" alt="Leis de Pinheiro" width="96" height="96">

# Leis de Pinheiro

**Normas, proposições, sessões e votações da Câmara Municipal de Pinheiro (MA), em linguagem simples.**

[**Ver o site**](https://leis.tecnocivismo.com.br/) · [Leis](https://leis.tecnocivismo.com.br/normas/) · [Proposições](https://leis.tecnocivismo.com.br/proposicoes/) · [Sessões](https://leis.tecnocivismo.com.br/sessoes/) · [Vereadores](https://leis.tecnocivismo.com.br/vereadores/) · [Newsletter](https://leis.tecnocivismo.com.br/newsletter/)

</div>

---

> Projeto independente de consulta a dados públicos. **Não é o site oficial da Câmara Municipal de Pinheiro.** Antes de citar uma lei, proposição ou voto, confira a publicação oficial indicada em [Fontes e dados](https://leis.tecnocivismo.com.br/fontes-e-dados/).

## O que tem no site

- **Leis e atos** com ementa, situação, dispositivos e link para o PDF original
- **Proposições** (indicações, moções, requerimentos, projetos e emendas) com autoria e tramitação
- **Sessões, votações e vereadores**: pauta, presença, voto de cada vereador e perfil
- **Estatísticas**, [Como ler uma lei](https://leis.tecnocivismo.com.br/como-ler/) (o que cada verbo faz, com exemplos reais) e **newsletter**

## Como funciona

Hugo gera o site a partir de `db/legislacao_pinheiro.db` (SQLite) com `gen.py`; os PDFs ficam no Cloudflare R2. O D1 `pinheiro-dados` é a fonte do texto de leis e proposições nas Pages Functions (`/api/...`), e o HTML é a saída gerada no build. A inscrição da newsletter usa `/api/newsletter` (lista "General" do Resend, chave em segredo do Pages).

```bash
export LEIS_BASE="$PWD"
export LEIS_DB="$PWD/db/legislacao_pinheiro.db"
python3 gen.py
hugo server --minify
node --test tests/security.test.cjs
node --test tests/newsletter.test.cjs
```

## Documentação

[Arquitetura](docs/ARQUITETURA.md) · [Dados](docs/DADOS.md) · [Fontes e método](docs/FONTES-E-METODO.md) · [Como atualizar](docs/COMO-ATUALIZAR.md)

## Créditos

Feito por **Sivaldo Davi** · [@sivaldodavi.politica](https://www.instagram.com/sivaldodavi.politica/). Dados públicos da Câmara Municipal de Pinheiro e do TSE. Site em Hugo, Python, SQLite, Cloudflare Pages e R2.
