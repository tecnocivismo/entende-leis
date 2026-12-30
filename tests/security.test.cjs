const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const LeisSearch = require('../static/js/leis-search.js');

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.style = {};
    this.textContent = '';
    this.href = '';
    this.value = '';
    this.className = '';
  }
  appendChild(child) { this.children.push(child); return child; }
  removeChild(child) { this.children.splice(this.children.indexOf(child), 1); return child; }
  get firstChild() { return this.children[0] || null; }
}

const fakeDocument = { createElement: (tagName) => new FakeElement(tagName) };
const projectRoot = path.join(__dirname, '..');

test('renderiza conteúdo da busca como texto e conserva apenas rota local validada', () => {
  const container = new FakeElement('div');
  const maliciousText = '<img src=x onerror=alert(1)>';

  LeisSearch.renderResults(container, [{
    norma_slug: 'lei-organica',
    anchor: 'art-1',
    norma_numero: maliciousText,
    rotulo: 'Artigo',
    identificador: '1',
    texto: maliciousText
  }], fakeDocument);

  assert.equal(container.children.length, 1);
  const link = container.children[0];
  assert.equal(link.tagName, 'a');
  assert.equal(link.href, '/normas/lei-organica/#art-1');
  assert.equal(link.children[0].tagName, 'strong');
  assert.equal(link.children[0].textContent, `${maliciousText} — Artigo 1`);
  assert.equal(link.children[1].tagName, 'br');
  assert.equal(link.children[2].textContent, maliciousText);
  assert.equal(Object.hasOwn(link, 'innerHTML'), false);
});

test('descarta resultado quando o slug não é um segmento de rota permitido', () => {
  const container = new FakeElement('div');
  LeisSearch.renderResults(container, [{
    norma_slug: '../javascript:alert(1)',
    anchor: 'art-1',
    norma_numero: '1',
    texto: 'texto'
  }], fakeDocument);
  assert.equal(container.children.length, 0);
});

test('constrói somente rotas internas para slugs válidos', () => {
  assert.equal(LeisSearch.localHref('/proposicoes/', 'pll-004-2026'), '/proposicoes/pll-004-2026/');
  assert.equal(LeisSearch.localHref('/normas/', 'site_lei_2923_2024'), '/normas/site_lei_2923_2024/');
  assert.equal(LeisSearch.localHref('/sessoes/', '../javascript:alert(1)'), null);
  assert.equal(LeisSearch.localHref('https://malicioso.example/', 'slug'), null);
});

test('permite apenas PDFs HTTPS no host e diretórios públicos esperados do R2', () => {
  const good = 'https://pub-3eda2201bb394590866d3cf4542e982c.r2.dev/documentos/indicacoes/IND_015_2026.pdf';
  assert.equal(LeisSearch.pdfHref(good), good);
  assert.equal(LeisSearch.pdfHref('javascript:alert(1)'), null);
  assert.equal(LeisSearch.pdfHref('https://malicioso.example/documentos/a.pdf'), null);
  assert.equal(LeisSearch.pdfHref('https://pub-3eda2201bb394590866d3cf4542e982c.r2.dev/outro/a.pdf'), null);
});

test('cria opções de filtro como texto, sem interpretar marcação', () => {
  const select = new FakeElement('select');
  LeisSearch.appendOptions(select, ['<img src=x>', '2026'], fakeDocument);
  assert.deepEqual(select.children.map((option) => [option.value, option.textContent]), [
    ['<img src=x>', '<img src=x>'],
    ['2026', '2026']
  ]);
});

test('templates conectam helpers seguros aos resultados, filtros e links derivados de dados', () => {
  const busca = fs.readFileSync(path.join(projectRoot, 'layouts/normas/list.html'), 'utf8');
  const sessoes = fs.readFileSync(path.join(projectRoot, 'layouts/sessoes/list.html'), 'utf8');
  const votacoes = fs.readFileSync(path.join(projectRoot, 'layouts/_default/votacoes.html'), 'utf8');
  const vereadores = fs.readFileSync(path.join(projectRoot, 'layouts/vereadores/single.html'), 'utf8');
  assert.match(busca, /<script src="\/js\/leis-search\.js"><\/script>/);
  assert.match(busca, /LeisSearch\.renderResults\(box, res, document\)/);
  assert.doesNotMatch(busca, /a\.innerHTML\s*=/);
  assert.match(sessoes, /LeisSearch\.appendOptions\(ftipo/);
  assert.match(sessoes, /LeisSearch\.appendOptions\(fano/);
  assert.doesNotMatch(sessoes, /insertAdjacentHTML/);
  assert.match(votacoes, /LeisSearch\.appendOptions\(fre/);
  assert.match(votacoes, /LeisSearch\.localHref\(/);
  assert.doesNotMatch(votacoes, /insertAdjacentHTML/);
  assert.match(vereadores, /LeisSearch\.localHref\(/);
  assert.match(vereadores, /LeisSearch\.pdfHref\(/);
});

test('layout global oferece salto de teclado para o conteúdo principal', () => {
  const base = fs.readFileSync(path.join(projectRoot, 'layouts/_default/baseof.html'), 'utf8');
  const norma = fs.readFileSync(path.join(projectRoot, 'layouts/normas/single.html'), 'utf8');
  const proposicao = fs.readFileSync(path.join(projectRoot, 'layouts/proposicoes/single.html'), 'utf8');
  assert.match(base, /<a class="skip-link" href="#main-content">Pular para o conteúdo principal<\/a>/);
  assert.match(base, /<main id="main-content">/);
  assert.equal((base.match(/<main\b/g) || []).length, 1);
  assert.doesNotMatch(norma, /<main\b/i);
  assert.doesNotMatch(proposicao, /<main\b/i);
  assert.match(base, /\.skip-link:focus-visible\{[^}]*transform:translateY\(0\)/);
});
