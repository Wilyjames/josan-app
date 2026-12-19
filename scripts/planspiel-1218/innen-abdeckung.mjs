// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — COUVERTURE DES INTÉRIEURS (ordre du Chef via COORD 22:37) : chaque élément cliquable du
//  Planspiel ouvre-t-il un intérieur VIVANT, pour le profil qui regarde, et l'intérieur suit-il le curseur KW ?
//  Chromium, scène du banc navigateur de l'hôte (DONNÉES INVENTÉES, lue telle quelle), clés des intérieurs AN (?innen=1&bau=1).
//  Le chemin mesuré est CELUI DE LA COUCHE : window.PL_APP.innen.was(id) (ce qu'un clic ouvre) puis PL_APP.innen.lesen(ref)
//  avec app._innenKw = la KW que la ville passerait (PL.bauWoche ; ici KW−1, KW, KW+1). Rien n'est écrit, aucun clic d'écriture.
//  Pour chaque élément : ouvre (innen | kein | rien), art lue (innen | verweigert | aus | fehler), objets, « nicht gelesen »,
//  stand.kw, et « suit la KW » = le modèle (sans son stand) change entre KW−1 et KW+1.
//  Usage : node scripts/planspiel-1218/innen-abdeckung.mjs [--profile=chefin,einsatzleiter,mitarbeiter] [--aus=<dossier>]
//  Sortie : <aus>/<profil>.json + <aus>/ABDECKUNG.md (défaut docs/plan-1217/innen-abdeckung).
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const SZENE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const PROFILE = (typeof ARG.profile === "string" ? ARG.profile : "chefin,einsatzleiter,mitarbeiter").split(",").map((s) => s.trim()).filter(Boolean);
const AUS = path.resolve(typeof ARG.aus === "string" ? ARG.aus : path.join(WURZEL, "docs/plan-1217/innen-abdeckung"));

/** Le type d'un élément de la ville (préfixe de son id ; la table dit le domaine). */
export function typVon(id, domaene) {
  const p = (/^([a-z]+)\./.exec(id) || [null, id])[1];
  const T = { bau: "Baustelle", bs: "Baustellen (Quartier)", prof: "Profil", ma: "Mitarbeiter", bed: "Ressource / Bedingung", g: "Bahnhof", rk: "Regelkreis",
    org: "Organ des Zwillings", ort: "Ort", zw: "Zwilling", kat: "Katalog", netz: "Netz", kette: "Kette", sig: "Signal", hand: "Hand", ap: "Autopilot", ring: "Ring" };
  if (/^g\d$/.test(id)) return "Bahnhof";
  return T[p] || (domaene ? `(${domaene})` : `(${p})`);
}

async function profilMessen(browser, basis, profil) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 200)));
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  await page.goto(`${basis}${SZENE}?p=${encodeURIComponent(profil)}&an=1&bau=1&design=1&innen=1`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 120000 });
  // un profil sans onglet Planspiel (ex. mitarbeiter : la ville ne lui est pas ouverte) : noté, rien n'est mesuré
  const reiter = await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 20000 }).then(() => true, () => false);
  if (!reiter) { await ctx.close(); return { profil, kw: [], zeilen: [], ma: [], fehler, ohnePlanspiel: true }; }
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true && window.PL_APP && window.PL_APP.innen && typeof window.PL_APP.innen.lesen === "function", null, { timeout: 120000 });
  await page.waitForTimeout(1200);
  const zeilen = await page.evaluate(async () => {
    const A = window.PL_APP, I = A.innen;
    const iso = (d) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const w = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - w + 3); const j = t.getUTCFullYear(); const e = new Date(Date.UTC(j, 0, 4)); return `${j}-W${String(1 + Math.round(((t - e) / 864e5 - 3 + ((e.getUTCDay() + 6) % 7)) / 7)).padStart(2, "0")}`; };
    const bw = window.PL && typeof window.PL.bauWoche === "function" ? window.PL.bauWoche() : null;
    const kw0 = typeof bw === "string" && /^\d{4}-W\d{2}$/.test(bw) ? bw : iso(new Date());
    const plus = (kw, n) => { const [j, w] = kw.split("-W").map(Number); const d = new Date(Date.UTC(j, 0, 4)); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + (w - 1 + n) * 7); return iso(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); };
    const KWS = [plus(kw0, -1), kw0, plus(kw0, 1)];
    // les listes de DONNÉES d'un modèle (pas les liens, les gestes, les Abläufe du catalogue, ni les « nicht gelesen ») ; objekte rangés
    // par partie (Baustelle : schichten… ; Profil : arbeit, austausch…) — « lohn » n'est jamais compté
    const listenVon = (m) => (!m ? {} : Object.fromEntries([...Object.entries(m).filter(([k, v]) => Array.isArray(v) && !["nichtGelesen", "links", "gesten", "ablaeufe"].includes(k)).map(([k, v]) => [k, v.length]),
      ...(m.objekte && typeof m.objekte === "object" && !Array.isArray(m.objekte) ? Object.entries(m.objekte).filter(([k]) => k !== "lohn").flatMap(([k, v]) => Array.isArray(v) ? [[`objekte.${k}`, v.length]] : v && typeof v === "object" ? Object.entries(v).filter(([, w]) => Array.isArray(w)).map(([k2, w]) => [`objekte.${k}.${k2}`, w.length]) : []) : [])]));
    // « suit la KW » : le modèle change d'une KW à l'autre, OU il dit lire la KW demandée (stand.kw = la KW du curseur)
    const folgt = (fp, je) => fp[0] !== fp[2] || fp[0] !== fp[1] || KWS.every((kw) => je[kw] && je[kw].standKw === kw);
    const ohneStand = (m) => { try { const { stand, ...rest } = m || {}; void stand; return JSON.stringify(rest); } catch { return ""; } };
    const refs = new Set();   // les univers « mitarbeiter:… » nommés par les modèles lus (liens, objets) : un Mitarbeiter n'a pas de maison
    const ids = [...new Set([...document.querySelectorAll(".ps1215 .o[data-o]")].map((e) => e.dataset.o))].sort();
    const out = [];
    for (const id of ids) {
      let w = null; try { w = I.was(id); } catch { w = null; }
      const z = { id, oeffnet: !w ? "rien" : w.art, kein: w && w.art === "kein" ? w.text : null, je: {} };
      if (w && w.art === "innen") {
        const fp = [];
        for (const kw of KWS) {
          A._innenKw = kw;
          let r = null; try { r = await I.lesen(w.ref); } catch (e) { r = { art: "fehler", text: String(e && e.message) }; }
          const m = r && r.modell;
          z.domaene = r && r.domaene || z.domaene || null;
          z.je[kw] = { art: r ? r.art : null, objekte: m && Array.isArray(m.objekte) ? m.objekte.length : null,
            nichtGelesen: m && Array.isArray(m.nichtGelesen) ? m.nichtGelesen.length : null,
            standKw: m && m.stand && typeof m.stand === "object" ? (m.stand.kw ?? null) : null, titel: m ? m.titel || null : null,
            // les listes de DONNÉES du modèle (pas les liens, les gestes, les Abläufe du catalogue, ni les « nicht gelesen »)
            listen: listenVon(m),
            ng: m && Array.isArray(m.nichtGelesen) ? m.nichtGelesen.map((x) => (x && (x.id || x.text)) || String(x)).slice(0, 8) : [] };
          fp.push(ohneStand(m));
          if (kw === kw0 && m) for (const x of JSON.stringify(m).match(/mitarbeiter:[A-Za-z0-9_-]+/g) || []) refs.add(x);
        }
        A._innenKw = null;
        z.folgtKw = folgt(fp, z.je);
        const jetzt = z.je[kw0] || {};
        z.daten = jetzt.art !== "innen" ? jetzt.art : Object.values(jetzt.listen || {}).some((n) => n > 0) ? "echt" : Object.keys(jetzt.listen || {}).length ? "leer (KW)" : "nicht gelesen";
      }
      out.push(z);
    }
    // les intérieurs Mitarbeiter, atteints par ces liens (même chemin que la couche : lesen("mitarbeiter:<id>"))
    const ma = [];
    for (const ref of [...refs].sort()) {
      const z = { ref, je: {} }, fp = [];
      for (const kw of KWS) {
        A._innenKw = kw;
        let r = null; try { r = await I.lesen(ref); } catch (e) { r = { art: "fehler" }; }
        const m = r && r.modell;
        z.je[kw] = { art: r ? r.art : null, standKw: m && m.stand && typeof m.stand === "object" ? (m.stand.kw ?? null) : null,
          listen: listenVon(m),
          ng: m && Array.isArray(m.nichtGelesen) ? m.nichtGelesen.map((x) => (x && (x.id || x.text)) || String(x)).slice(0, 8) : [] };
        fp.push(ohneStand(m));
      }
      A._innenKw = null;
      z.folgtKw = folgt(fp, z.je);
      const j = z.je[kw0] || {};
      z.daten = j.art !== "innen" ? j.art : Object.values(j.listen || {}).some((n) => n > 0) ? "echt" : Object.keys(j.listen || {}).length ? "leer (KW)" : "nicht gelesen";
      ma.push(z);
    }
    return { kw: KWS, zeilen: out, ma };
  });
  await ctx.close();
  return { profil, ...zeilen, fehler };
}

const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
fs.mkdirSync(AUS, { recursive: true });
const alle = [];
try {
  for (const p of PROFILE) { const r = await profilMessen(browser, basis, p); alle.push(r); fs.writeFileSync(path.join(AUS, `${p}.json`), JSON.stringify(r, null, 1) + "\n"); }
} finally { await browser.close(); await server.close(); }

// le tableau des trous, par profil et par type
const L = ["# Planspiel — couverture des intérieurs (relevé Chromium, scène du banc, données inventées)", "",
  `Script : \`scripts/planspiel-1218/innen-abdeckung.mjs\` · ${new Date().toISOString().slice(0, 16)}Z.`,
  "Colonnes :",
  "- **ouvre** : `was()` rend un intérieur ;",
  "- **kein** : « kein Inneres », voulu (Lohn, …) ;",
  "- **rien** : un clic n'ouvre rien, c'est un TROU ;",
  "- **verweigert** : le profil n'y a pas droit ;",
  "- **echt** : objets lus ;",
  "- **NG** : « nicht gelesen » seulement ;",
  "- **suit KW** : le modèle change entre KW−1 et KW+1, ou il dit lire la KW demandée (stand.kw) ; Zwilling compté « hors KW, voulu ».",
  "- **Signale** : ort.kanal (la Lage) ouvre l'intérieur Signale (zuordnung.py, COORD 18.12) ; les sig.* / as.* de la table n'ont pas de maison dessinée.", ""];
const trous = [];
for (const r of alle) {
  if (r.ohnePlanspiel) { L.push(`## Profil ${r.profil}`, "", "Pas d'onglet Planspiel pour ce profil (la ville ne lui est pas ouverte) : rien à ouvrir, voulu.", ""); continue; }
  L.push(`## Profil ${r.profil} (KW ${r.kw.join(" · ")})`, "", "| Type | éléments | ouvre | kein | rien | verweigert | aus/fehler | echt | NG | suit KW |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
  const g = {};
  for (const z of r.zeilen) {
    const t = typVon(z.id, z.domaene); const s = g[t] || (g[t] = { n: 0, innen: 0, kein: 0, rien: 0, verw: 0, af: 0, echt: 0, ng: 0, kw: 0 });
    s.n += 1;
    if (z.oeffnet === "kein") s.kein += 1; else if (z.oeffnet !== "innen") { s.rien += 1; trous.push({ profil: r.profil, typ: t, id: z.id, art: "rien" }); continue; }
    else s.innen += 1;
    if (z.oeffnet !== "innen") continue;
    if (z.daten === "verweigert") s.verw += 1; else if (z.daten === "aus" || z.daten === "fehler") { s.af += 1; trous.push({ profil: r.profil, typ: t, id: z.id, art: z.daten }); }
    else if (z.daten === "echt" || z.daten === "leer (KW)") s.echt += 1; else { s.ng += 1; trous.push({ profil: r.profil, typ: t, id: z.id, domaene: z.domaene, art: "nicht gelesen" }); }
    // Zwilling : ses familles ne dépendent pas du temps (PLANSPIEL-2, 18.12) — « hors KW », voulu, pas un trou
    if (z.folgtKw || z.domaene === "zwilling") s.kw += 1; else if (z.daten === "echt" || z.daten === "leer (KW)" || z.daten === "nicht gelesen") trous.push({ profil: r.profil, typ: t, id: z.id, domaene: z.domaene, art: "suit pas la KW" });
  }
  for (const [t, s] of Object.entries(g).sort()) L.push(`| ${t} | ${s.n} | ${s.innen} | ${s.kein} | ${s.rien} | ${s.verw} | ${s.af} | ${s.echt} | ${s.ng} | ${s.kw} |`);
  if (r.ma && r.ma.length) {
    const c = (f) => r.ma.filter(f).length;
    L.push("", `Mitarbeiter (atteints par les liens « mitarbeiter:… » des modèles lus, pas de maison dans la ville) : ${r.ma.length} · innen ${c((z) => z.je[r.kw[1]] && z.je[r.kw[1]].art === "innen")} · verweigert ${c((z) => z.daten === "verweigert")} · echt ${c((z) => z.daten === "echt")} · NG ${c((z) => z.daten === "nicht gelesen")} · suit KW ${c((z) => z.folgtKw)}`);
    for (const z of r.ma) if (!["echt", "leer (KW)", "verweigert"].includes(z.daten)) trous.push({ profil: r.profil, typ: "Mitarbeiter", id: z.ref, domaene: "mitarbeiter", art: z.daten || "?" });
  } else L.push("", "Mitarbeiter : aucun lien « mitarbeiter:… » dans les modèles lus.");
  L.push("", r.fehler.length ? `Erreurs de page : ${r.fehler.length} (${r.fehler.slice(0, 3).join(" · ")})` : "Erreurs de page : 0", "");
}
// les SOURCES qu'aucun modèle n'a reçues (nichtGelesen des lecteurs, KW du curseur) : ce que l'hôte ne passe pas (host/innen.js#innenQuellen)
const quellen = {};
for (const r of alle) for (const z of [...r.zeilen, ...(r.ma || [])]) { const j = z.je && z.je[r.kw[1]]; if (!j || j.art !== "innen") continue; for (const q of j.ng || []) { const d = z.domaene || "mitarbeiter"; (quellen[q] = quellen[q] || new Set()).add(d); } }
L.push("## Sources jamais reçues par les lecteurs (« nicht gelesen » dans le modèle)", "", "| source | domaines qui la demandent |", "|---|---|");
for (const [q, d] of Object.entries(quellen).sort()) L.push(`| ${q} | ${[...d].sort().join(", ")} |`);
L.push("");
// à qui revient chaque trou (COORD 18.12 22:52) : les lecteurs de PLANSPIEL-2, l'hôte (PLANSPIEL), le reste à PLANSPIEL-3
const P2 = new Set(["finanzen", "fuhrpark", "kraftstoff", "material", "signale", "zwilling"]);
const wem = (t) => (t.art === "rien" ? "PLANSPIEL (host/innen.js#innenWas)" : P2.has(t.domaene) ? "PLANSPIEL-2 (son lecteur)" : t.art === "nicht gelesen" ? "PLANSPIEL (host/innen.js#innenQuellen)" : "PLANSPIEL-3");
L.push("## Trous (par domaine)", "", "| Profil | Type | domaine | trou | à qui | éléments |", "|---|---|---|---|---|---|");
const tg = {};
for (const t of trous) { const k = [t.profil, t.typ, t.domaene || "—", t.art, wem(t)].join("|"); (tg[k] = tg[k] || []).push(t.id); }
for (const [k, ids] of Object.entries(tg).sort()) { const [p, ty, d, a, w] = k.split("|"); L.push(`| ${p} | ${ty} | ${d} | ${a} | ${w} | ${ids.length} : ${ids.slice(0, 6).join(", ")}${ids.length > 6 ? " …" : ""} |`); }
fs.writeFileSync(path.join(AUS, "ABDECKUNG.md"), L.join("\n") + "\n");
fs.writeFileSync(path.join(AUS, "trous.json"), JSON.stringify(trous, null, 1) + "\n");
console.log(JSON.stringify({ profile: alle.map((r) => [r.profil, r.zeilen.length, r.fehler.length]), trous: trous.length }));
