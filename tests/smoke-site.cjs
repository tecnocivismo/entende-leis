const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const siteDir = path.resolve(process.env.SITE_DIR || path.join(__dirname, '..', 'public'));

function htmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(file) : file.endsWith('.html') ? [file] : [];
  });
}

test('HTML gerado tem title, main e H1 únicos; ementas repetidas identificam atos distintos', () => {
  const files = htmlFiles(siteDir);
  assert.ok(files.length > 0, `nenhum HTML encontrado em ${siteDir}`);
  const titlePages = new Map();

  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const relative = path.relative(siteDir, file).split(path.sep).join('/');
    const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
    assert.equal(titles.length, 1, `${relative}: deve ter exatamente um title`);
    const title = titles[0][1].replace(/\s+/g, ' ').trim();
    assert.ok(title, `${relative}: title não pode estar vazio`);
    const mains = [...html.matchAll(/<main\b/gi)];
    assert.equal(mains.length, 1, `${relative}: deve ter exatamente um main`);
    const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert.equal(headings.length, 1, `${relative}: deve ter exatamente um H1`);
    assert.ok(headings[0][1].replace(/<[^>]*>/g, '').trim(), `${relative}: H1 não pode estar vazio`);
    titlePages.set(title, [...(titlePages.get(title) || []), relative]);
  }

  for (const [title, pages] of titlePages) {
    if (pages.length < 2) continue;
    assert.equal(new Set(pages).size, pages.length, `página duplicada para o título: ${title}`);
    assert.ok(pages.every((page) => /^(normas|proposicoes)\/[^/]+\/index\.html$/.test(page)),
      `título repetido fora de páginas distintas de atos legais: ${title} (${pages.join(', ')})`);
  }
});
