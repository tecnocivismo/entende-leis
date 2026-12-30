(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LeisSearch = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var R2_HOST = "pub-3eda2201bb394590866d3cf4542e982c.r2.dev";

  function texto(value) {
    return value == null ? "" : String(value);
  }

  function slugPermitido(value) {
    return /^[a-z0-9_-]+$/i.test(texto(value));
  }

  function localHref(secao, slug) {
    var secoesPermitidas = ["/normas/", "/proposicoes/", "/sessoes/"];
    if (secoesPermitidas.indexOf(secao) === -1 || !slugPermitido(slug)) return null;
    return secao + texto(slug) + "/";
  }

  function pdfHref(value) {
    try {
      var url = new URL(texto(value));
      if (url.protocol !== "https:" || url.hostname !== R2_HOST || url.port ||
          url.username || url.password || !/^\/(documentos|relatorios)\/[^?#]+\.pdf$/i.test(url.pathname)) {
        return null;
      }
      return url.href;
    } catch (_) {
      return null;
    }
  }

  function limpar(container) {
    while (container.firstChild) container.removeChild(container.firstChild);
  }

  function renderResults(container, items, doc) {
    limpar(container);
    (Array.isArray(items) ? items : []).forEach(function (item) {
      if (!item) return;
      var href = localHref("/normas/", item.norma_slug);
      if (!href) return;

      var link = doc.createElement("a");
      link.href = href;
      if (/^[a-z0-9_-]+$/i.test(texto(item.anchor))) {
        link.href += "#" + encodeURIComponent(texto(item.anchor));
      }
      link.style.display = "block";
      link.style.padding = "10px 12px";
      link.style.border = "2px solid #EAE6DF";
      link.style.background = "#1C1C1A";
      link.style.color = "#EAE6DF";
      link.style.textDecoration = "none";

      var titulo = doc.createElement("strong");
      titulo.textContent = texto(item.norma_numero) + " — " +
        [texto(item.rotulo), texto(item.identificador)].filter(Boolean).join(" ");

      var quebra = doc.createElement("br");
      var trecho = doc.createElement("span");
      trecho.style.fontSize = "14px";
      trecho.style.color = "#A4A194";
      var snippet = texto(item.texto).slice(0, 180);
      trecho.textContent = snippet + (snippet.length >= 180 ? "…" : "");

      link.appendChild(titulo);
      link.appendChild(quebra);
      link.appendChild(trecho);
      container.appendChild(link);
    });
  }

  function appendOptions(select, values, doc) {
    (Array.isArray(values) ? values : []).forEach(function (value) {
      var option = doc.createElement("option");
      option.value = texto(value);
      option.textContent = texto(value);
      select.appendChild(option);
    });
  }

  return {
    appendOptions: appendOptions,
    localHref: localHref,
    pdfHref: pdfHref,
    renderResults: renderResults,
    slugPermitido: slugPermitido
  };
});
