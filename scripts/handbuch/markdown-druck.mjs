// ============================================================
//  Markdown → HTML A4 → PDF, pour les cahiers et documents de la maison.
//    node scripts/handbuch/markdown-druck.mjs <source.md> <cible.html> [cible.pdf] [--kopf "texte d'en-tête"]
//
//  POURQUOI. Un cahier de test se lit sur papier et se signe ; il faut donc
//  le même document en trois formes qui disent la même chose : le Markdown
//  (la source, relue et versionnée), le HTML (lisible partout) et le PDF
//  (imprimable, paginé). Ce script ne dépend d'aucune bibliothèque Markdown :
//  il ne connaît que ce que nos documents emploient — titres, paragraphes,
//  tables, listes numérotées, gras, code en ligne — et refuse le reste
//  plutôt que de le rendre de travers.
//
//  Le PDF est dessiné par Chrome (puppeteer-core de scripts/handbuch), en
//  A4, avec un bandeau d'en-tête et le numéro de page ; sans Chrome, le
//  HTML est écrit et le PDF est simplement omis.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, basename } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const lireArg = (nom, def) => { const i = args.indexOf(nom); return i >= 0 ? args[i + 1] : def; };
const positionnels = args.filter((a, i) => !a.startsWith("--") && (i === 0 || !args[i - 1].startsWith("--")));
const [quelle, cibleHtml, ciblePdf] = positionnels;
if (!quelle || !cibleHtml) {
  console.error("Usage : node scripts/handbuch/markdown-druck.mjs <source.md> <cible.html> [cible.pdf] [--kopf texte]");
  process.exit(1);
}
const KOPF = lireArg("--kopf", basename(quelle));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/`([^`]+)`/g, "<code>$1</code>");

function rendre(md) {
  const lignes = md.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;
  let para = [];
  const viderPara = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
  while (i < lignes.length) {
    const l = lignes[i];
    if (/^\s*$/.test(l)) { viderPara(); i++; continue; }
    const h = l.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      viderPara();
      const n = h[1].length;
      const texte = h[2].trim();
      const id = texte.toLowerCase().replace(/[^a-z0-9àâçéèêëîïôûùüÿœæ]+/gi, "-").replace(/^-|-$/g, "");
      out.push(`<h${n} id="${id}">${inline(texte)}</h${n}>`);
      i++; continue;
    }
    if (/^\|/.test(l)) {
      viderPara();
      const bloc = [];
      while (i < lignes.length && /^\|/.test(lignes[i])) { bloc.push(lignes[i]); i++; }
      const cellules = (ligne) => ligne.replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
      const tete = cellules(bloc[0]);
      const corps = bloc.slice(bloc[1] && /^\|\s*:?-+/.test(bloc[1]) ? 2 : 1).map(cellules);
      const nbCol = tete.length;
      let html = "<table><thead><tr>" + tete.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>";
      for (const r of corps) {
        const total = /^(TOTAL|GESAMT)$/i.test(r[0] || "");
        html += `<tr${total ? ' class="total"' : ""}>` + Array.from({ length: nbCol }, (_, k) => `<td>${inline(r[k] || "")}</td>`).join("") + "</tr>";
      }
      html += "</tbody></table>";
      out.push(html);
      continue;
    }
    if (/^\d+\.\s+/.test(l)) {
      viderPara();
      const items = [];
      while (i < lignes.length && /^\d+\.\s+/.test(lignes[i])) { items.push(lignes[i].replace(/^\d+\.\s+/, "")); i++; }
      out.push("<ol>" + items.map((t) => `<li>${inline(t)}</li>`).join("") + "</ol>");
      continue;
    }
    if (/^(\s*[-*]\s+)/.test(l)) {
      throw new Error(`Ligne ${i + 1} : liste à puces « - » — les documents de la maison n'en emploient pas (listes numérotées ou tables).`);
    }
    para.push(l.trim());
    i++;
  }
  viderPara();
  return out.join("\n");
}

const CSS = `
:root { --tinte: #1A2738; --or: #B0893C; --gris: #F5F1E9; --ligne: #E7E1D5; }
@page { size: A4; margin: 18mm 16mm 20mm 16mm; }
html, body { margin: 0; padding: 0; background: #fff; color: #111; font-family: Inter, system-ui, "Segoe UI", Roboto, Arial, sans-serif; font-size: 10.5pt; line-height: 1.42; }
main { max-width: 190mm; margin: 0 auto; padding: 12mm 0 20mm; }
h1 { font-size: 20pt; color: var(--tinte); margin: 0 0 6pt; letter-spacing: .2px; }
h2 { font-size: 15pt; color: var(--tinte); border-bottom: 2px solid var(--or); padding-bottom: 3pt; margin: 22pt 0 8pt; page-break-before: always; break-before: page; }
h2:first-of-type { page-break-before: auto; break-before: auto; }
h3 { font-size: 12pt; color: var(--tinte); margin: 16pt 0 5pt; page-break-after: avoid; break-after: avoid; }
h4 { font-size: 11pt; margin: 12pt 0 4pt; }
p { margin: 0 0 7pt; text-align: justify; hyphens: auto; orphans: 3; widows: 3; }
strong { color: #000; }
code { font-family: Consolas, "Courier New", monospace; font-size: 9.5pt; background: var(--gris); padding: 0 3px; border-radius: 3px; }
ol { margin: 0 0 8pt 0; padding-left: 22pt; columns: 1; }
ol li { margin: 0 0 2pt; break-inside: avoid; }
table { width: 100%; border-collapse: collapse; margin: 4pt 0 10pt; font-size: 9.6pt; page-break-inside: auto; }
thead { display: table-header-group; }
tr { page-break-inside: avoid; break-inside: avoid; }
th, td { border: 1px solid var(--ligne); padding: 3pt 5pt; vertical-align: top; text-align: left; }
th { background: var(--gris); color: var(--tinte); font-weight: 600; }
tr.total td { font-weight: 700; background: #fbf6e6; }
.kopf { display: none; }
@media screen { body { background: #e9ecef; } main { background: #fff; box-shadow: 0 0 12px rgba(0,0,0,.15); padding: 18mm 16mm; } h2 { page-break-before: auto; } .kopf { display: block; max-width: 190mm; margin: 12px auto 0; font-size: 9pt; color: #555; } }
`;

const md = readFileSync(resolve(quelle), "utf8");
const corps = rendre(md);
const titre = (md.match(/^#\s+(.*)$/m) || [null, basename(quelle)])[1].replace(/\*\*/g, "");
const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titre)}</title><style>${CSS}</style></head>
<body><div class="kopf">${esc(KOPF)}</div><main>
${corps}
</main></body></html>
`;
writeFileSync(resolve(cibleHtml), html);
console.log(`HTML : ${cibleHtml} (${(html.length / 1024).toFixed(0)} Ko)`);

if (ciblePdf) {
  const CHROMES = [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome", "/usr/bin/chromium",
  ];
  const CHROME = process.env.CHROME_PATH || CHROMES.find((c) => existsSync(c));
  if (!CHROME) { console.error("Chrome introuvable : PDF omis (renseignez CHROME_PATH)."); process.exit(0); }
  const { default: puppeteer } = await import("puppeteer-core");
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files"] });
  try {
    const p = await b.newPage();
    await p.goto(pathToFileURL(resolve(cibleHtml)).href, { waitUntil: "networkidle0", timeout: 120000 });
    await p.emulateMediaType("print");
    const kopf = `<div style="font-family:Segoe UI,Arial,sans-serif;font-size:8pt;color:#555;width:100%;padding:0 16mm;display:flex;justify-content:space-between;"><span>${esc(KOPF)}</span><span class="pageNumber"></span></div>`;
    await p.pdf({
      path: resolve(ciblePdf), format: "A4", printBackground: true,
      displayHeaderFooter: true, headerTemplate: kopf,
      footerTemplate: `<div style="font-family:Segoe UI,Arial,sans-serif;font-size:8pt;color:#777;width:100%;padding:0 16mm;text-align:right;">Seite <span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
      margin: { top: "18mm", right: "16mm", bottom: "20mm", left: "16mm" },
    });
    console.log(`PDF : ${ciblePdf}`);
  } finally { await b.close(); }
}
