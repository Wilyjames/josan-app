// ============================================================
//  C2-PLAN-ABNAHME · 22.12.2026 — LA RECETTE DU §13 (docs/planspiel-1215/konzept/1-KONZEPT.md), rejouée avec de vrais clics.
//  node scripts/planspiel-abnahme-1222/recette.mjs --karte <CLES-PROD….tsv> [--an clé,clé] [--dist <dir>] [--profil chefin]
//       [--breiten 1440,390] [--aus <captures>] [--json <f>] [--punkte 60]
//  Rend un constat par critère : { k, ok: true | false | null (pas mesurable ici), satz, liste }. Ne corrige rien, n'écrit rien dans l'app.
//   13.1 chaque chiffre a source et heure (sur place, ou dans la fiche ouverte au clic) ; un « 0 » nu est relevé
//   13.2 l'état commun s'additionne (standPruefen de stunde/_vertrag.js, si le morceau est là)
//   13.3 chaque point rouge ou orange : clic → cause, responsable, geste
//   13.4 présence : modules, Abläufe, profils, fonctions, lignes (par leur nom, dans l'écran entier après ouverture)
//   13.6 un fait arrive (une Schicht confirmée en base) → la ville change sans recharger            (--fakt)
//   13.8 mots techniques, débordements, étiquettes qui se couvrent, cibles < 44 px, temps d'ouverture
//   12.2 aucune écriture pendant la visite (les RPC d'écriture sont relevées)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bankStarten, WURZEL } from "./bank.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const AN = String(arg("an", "")).split(",").filter(Boolean), AUS = path.resolve(arg("aus", "/tmp/planspiel-abnahme/captures"));
const PROFIL = arg("profil", "chefin"), BREITEN = String(arg("breiten", "1440,390")).split(",").map(Number), MAX = Number(arg("punkte", 60));
const lies = (p) => JSON.parse(fs.readFileSync(path.join(WURZEL, p), "utf8"));
const D = lies("docs/planspiel-1215/daten.json").listen, V2 = lies("src/modules/tagesbericht/profilVerteilungV2.json");

/** Exécuté DANS la page : le relevé de l'écran visible. */
function relever() {
  const zone = [...document.querySelectorAll(".ps1215, .p22, .pl-seite:not([hidden]), .pli, .ps-pult")];
  const sicht = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== "none" && s.visibility !== "hidden" && +s.opacity !== 0 && r.width > 0 && r.height > 0; };
  const alle = [...new Set(zone.flatMap((z) => [z, ...z.querySelectorAll("*")]))].filter((e) => !["STYLE", "SCRIPT", "CANVAS", "DEFS"].includes(e.tagName) && sicht(e));
  const satz = (e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
  const wo = (e) => { const x = e.closest("[data-o],[data-punkt],[data-place],[class]"); return x ? (x.dataset.o || x.dataset.punkt || (x.getAttribute("class") || "").split(" ")[0]) : e.tagName; };
  const blatt = alle.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const TECH = [/\b(undefined|null|NaN|true|false)\b/, /\[object /, /\b[a-z]+:[a-z0-9_]+_1[0-9]{3}\b/, /\b[a-z]{2,}_[a-z]{2,}(_[a-z0-9]+)*\b/, /\b[0-9a-f]{8}-[0-9a-f]{4}-/i, /^(Kat|Ki|Ev|Stoer|Quartier|Bau|Bed|Org|Sig|Prof)\s*·\s*\d+/, /\b(Shell|Backend|Frontend|Query|RPC|Read[- ]?only|Fallback|Engine|Payload|Toggle|Feature)\b/i, /\b\d{4}-\d{2}-\d{2}\b/, /[ÉéÈèÀàÊêÇç]/];
  const technik = [], null0 = [], ueberlauf = [], klein = [];
  const deckt = (r) => r.left < innerWidth && r.right > 0;
  for (const e of blatt) {
    const t = satz(e); if (!t) continue; const m = TECH.map((re) => re.exec(t)).find(Boolean); if (m) technik.push(`${m[0]} — « ${t.slice(0, 60)} » (${wo(e)})`);
    const k = satz(e.closest("li,button,p,g,div") || e); if (/(^|\s)0(\s?(Std|h|%))?(?![\d.,:–-])/.test(t) && !/nicht gelesen/.test(k)) null0.push(k.slice(0, 80));
    const r = e.getBoundingClientRect(); if (deckt(r) && (r.right > innerWidth + 1 || r.left < -1)) ueberlauf.push(`« ${t.slice(0, 40)} » ${Math.round(Math.max(r.right - innerWidth, -r.left))} px`);
  }
  const T = blatt.filter((e) => e.tagName.toLowerCase() === "text" || e.closest(".p22")).map((e) => ({ t: satz(e), r: e.getBoundingClientRect(), g: e.closest("[data-o]") || e.parentElement, e })).filter((x) => x.r.bottom > 0 && x.r.top < innerHeight);
  const deckung = []; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j]; if (a.g === b.g || a.e.contains(b.e) || b.e.contains(a.e)) continue; const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if (w > 3 && h > 3) deckung.push(`« ${a.t.slice(0, 24)} » sur « ${b.t.slice(0, 24)} »`); }
  // un élément visible couvert par un autre qui ne le contient pas (la barre coupée par l'onglet)
  for (const e of blatt.filter((x) => !x.closest("svg"))) { const r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth || r.width < 8) continue; const o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (o && o !== e && !e.contains(o) && !o.contains(e) && !(o.closest("label") && o.closest("label").contains(e))) { let fest = false; for (let x = o; x && x !== document.body; x = x.parentElement) if (/fixed|sticky/.test(getComputedStyle(x).position)) fest = true; deckung.push(`« ${satz(e).slice(0, 30)} » caché par « ${satz(o).slice(0, 30) || o.className || o.tagName} »${fest ? " (barre fixe)" : ""}`); } }
  if (innerWidth <= 414) for (const e of alle.filter((x) => x.matches("button,a[href],[role=button],input"))) { const r = e.getBoundingClientRect(), p = getComputedStyle(e, "::after"); const h = Math.max(r.height, p.position === "absolute" ? parseFloat(p.height) || 0 : 0), w = Math.max(r.width, p.position === "absolute" ? parseFloat(p.width) || 0 : 0); if (h < 43.5 || w < 43.5) klein.push(`« ${satz(e).slice(0, 24) || e.getAttribute("aria-label") || wo(e)} » ${Math.round(w)}×${Math.round(h)}`); }
  return { technik: [...new Set(technik)], null0: [...new Set(null0)], ueberlauf: [...new Set(ueberlauf)], deckung: [...new Set(deckung)], klein: [...new Set(klein)], seiteBreit: document.documentElement.scrollWidth - innerWidth, select: document.querySelectorAll(".ps1215 select, .p22 select, .pli select").length };
}
const FICHE = ".pl-seite:not([hidden]), .pli, .p22 [data-place=fiche], .p22-fiche";
const texte = (s) => s.page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width).map((e) => e.innerText).join("\n").replace(/[ \t]+/g, " "), FICHE);
const zurueck = async (s) => { await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(80); const z = await s.page.$(".pli button:has-text('Stadt'), .pl-innen button:has-text('Stadt')"); if (z) { await z.click({ timeout: 2000 }).catch(() => {}); await s.page.waitForTimeout(250); } };

const bank = await bankStarten({ karte: arg("karte"), an: AN, dist: arg("dist"), bauen: !arg("dist") || process.argv.includes("--bauen") });
const bericht = { profil: PROFIL, an: AN, breiten: {} };
await Promise.all(BREITEN.map(async (breite) => {
  const s = await bank.sitzung({ drole: PROFIL, breite }); const K = []; const sag = (k, ok, satz, liste = []) => K.push({ k, ok, satz, liste: liste.slice(0, 40), anzahl: liste.length });
  bericht.breiten[breite] = K; if (s.griff) { sag("Ouverture", false, s.griff, [...s.konsole, ...s.http4]); return; }
  await s.bild(path.join(AUS, `${PROFIL}-${breite}-ankunft.png`));
  sag("13.8 vitesse", s.zeiten.stadtBereit < 3000, `ville prête ${s.zeiten.stadtBereit} ms, lue ${s.zeiten.gelesen} ms après le clic (machine de banc)`);
  const r = await s.page.evaluate(relever);
  sag("13.8 mots", !r.technik.length, "mots techniques, dates ISO ou français à l'écran", r.technik);
  sag("13.8 débordement", !r.ueberlauf.length && r.seiteBreit <= 1, `texte hors de l'écran ; page trop large de ${Math.max(0, r.seiteBreit)} px`, r.ueberlauf);
  sag("13.8 recouvrement", !r.deckung.length, "textes qui se couvrent", r.deckung);
  if (breite <= 414) sag("13.8 cibles", !r.klein.length, "cibles sous 44 px", r.klein);
  sag("13.8 select", !r.select, `${r.select} <select>`);
  sag("13.1 zéros", r.null0.length ? null : true, "« 0 » affichés, à trier : mesuré ou pas lu ?", r.null0);
  const st = await s.page.evaluate(() => { const a = window.PL_APP || {}; const x = a.plan1222Stand || a.stand1222 || (window.PL_PLAN1222 && window.PL_PLAN1222.stand) || null; try { return x ? JSON.parse(JSON.stringify(x)) : null; } catch { return null; } });
  const vf = path.join(WURZEL, "src/modules/planspiel1215/host/plan1222/stunde/_vertrag.js");
  if (st && fs.existsSync(vf)) { const f = (await import(vf)).standPruefen(st); sag("13.2 additions", !f.length, "état commun contrôlé par standPruefen", f); } else sag("13.2 additions", null, st ? "contrat absent de cet arbre" : "état commun pas lisible depuis la page");
  // chaque point cliquable de la scène : un vrai clic, la fiche, puis source / heure / cause / responsable / geste
  const punkte = await s.page.evaluate(() => [...new Map([...document.querySelectorAll(".ps1215 [data-o]")].filter((g) => g.getBoundingClientRect().width > 0).map((g) => { const z = g.dataset.zustand || g.dataset.st || ""; const t = (g.textContent || "").replace(/\s+/g, " ").trim(); return [g.dataset.o, { id: g.dataset.o, t: t.slice(0, 80), rot: /rot|achtung|crit|warn/.test(z + " " + (g.getAttribute("class") || "")) || /überfällig|blockiert/.test(t) }]; })).values()]);
  const ohneFiche = [], ohneQuelle = [], rotLeer = [], tot = []; let offen = 0;
  for (const p of punkte.slice(0, MAX)) {
    const k = await s.klick(p.id); if (k !== true) { tot.push(`${p.id} : ${k}`); continue; }
    const t = await texte(s); if (t.length < 20) { ohneFiche.push(`${p.id} « ${p.t} »`); continue; } offen++;
    if (/\d/.test(t) && !(/(Quelle|Stand|gelesen|geschätzt)/i.test(t) && /\d{1,2}[:.]\d{2}/.test(t))) ohneQuelle.push(p.id);
    if (p.rot) { const f = []; if (!/(Warum|Ursache|Grund|weil|fehlt)/i.test(t)) f.push("cause"); if (!/(Zuständig|Verantwortlich|Wer|liegt bei|trägt)/i.test(t)) f.push("responsable"); const b = await s.page.evaluate((sel) => [...document.querySelectorAll(sel)].flatMap((e) => [...e.querySelectorAll("button,a[href]")]).filter((e) => !/^(×|←|Zurück|Stadt|Schließen|Einstellen|Dossier)?$/.test(e.innerText.trim())).length, FICHE); if (!b) f.push("geste"); if (f.length) rotLeer.push(`${p.id} « ${p.t} » : pas de ${f.join(", ")}`); await s.bild(path.join(AUS, `${PROFIL}-${breite}-rot-${p.id.replace(/\W+/g, "-")}.png`)); }
    const rr = await s.page.evaluate(relever); for (const x of rr.technik) if (!r.technik.includes(x)) r.technik.push(`${p.id} : ${x}`);
    await zurueck(s);
  }
  sag("clics", offen ? !tot.length && !ohneFiche.length : null, `${punkte.length} points, ${offen} ouverts, ${tot.length} pas atteignables, ${ohneFiche.length} sans fiche`, [...tot, ...ohneFiche]);
  sag("13.1 source et heure", offen ? !ohneQuelle.length : null, "fiches avec un chiffre sans source ou sans heure", ohneQuelle);
  sag("13.3 points rouges", offen && punkte.some((p) => p.rot) ? !rotLeer.length : null, `${punkte.filter((p) => p.rot).length} points rouges ou orange`, rotLeer);
  sag("13.8 mots (fiches)", offen ? !r.technik.length : null, "avec les fiches ouvertes", r.technik);
  // présence : par le nom, dans tout le DOM de la ville (texte), une fois la vue Abläufe et la vue Profile ouvertes si elles existent
  const dom = await s.page.evaluate(() => document.querySelector(".ps1215")?.textContent.replace(/\s+/g, " ") || "");
  for (const [n, liste] of [["modules", D.module.map((m) => m.modul)], ["Abläufe", V2.ablaeufe.map((a) => a.name)], ["profils", Object.values(D.profile)]]) { const fehlt = liste.filter((x) => !dom.includes(String(x).replace(/\s+/g, " "))); sag(`13.4 ${n}`, !fehlt.length, `${liste.length - fehlt.length} / ${liste.length} nommés dans l'écran d'ensemble`, fehlt); }
  sag("13.4 lignes", null, `${await s.page.evaluate(() => ((((window.PL_APP || {})._q || {}).katalog || {}).zeilen || []).length)} lignes du catalogue lues par l'app`);
  const ECRIT = /_(setzen|schreiben|anlegen|senden|entscheiden|loeschen|ausfuehren|melden|zuordnen)$/; const w = s.schreiben.filter((x) => ECRIT.test(x.pfad) || !/\/rpc\//.test(x.pfad)).map((x) => `${x.methode} ${x.pfad}`);
  sag("12.2 écritures", null, "requêtes d'écriture pendant la visite, à trier", [...new Set(w)]);
  sag("console", !s.konsole.some((x) => /pageerror/.test(x)), "erreurs de page", s.konsole.filter((x) => /pageerror/.test(x)));
  await s.zu();
}));
await bank.zu();
for (const [b, K] of Object.entries(bericht.breiten)) { console.log(`\n=== ${PROFIL} · ${b}`); for (const c of K) { console.log(`${c.ok === true ? "OK   " : c.ok === false ? "ROUGE" : "  ?  "} ${c.k} — ${c.satz}${c.anzahl ? ` · ${c.anzahl}` : ""}`); if (c.ok !== true) for (const z of c.liste.slice(0, Number(arg("zeilen", 8)))) console.log("        " + z); } }
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(bericht, null, 1));
process.exit(0);
