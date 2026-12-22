// ============================================================
//  C2-KONZEPT-RECHTE · AU-8.8 (audit du Chef, 22.12.2026) — LA MATRICE ESSAYÉE : chaque profil, chaque chemin de la ville, sur l'app montée.
//  Pour chacun : ① aucune écriture que la ville ajoute ; ② aucune lecture de paie ; ③ aucune adresse externe (Lexoffice compris) ;
//  ④ aucun canari (un salaire, un motif d'absence inventés) et jamais un nom à côté d'un motif, dans un texte, une étiquette ou un fichier.
//  « Que la ville ajoute » : l'app écrit aussi seule, en fond (mesures, tampons) ; une session témoin, même profil, même durée, sans la
//  ville, dit lesquelles. Une route que seule la ville appelle est une écriture de la ville.
//  node scripts/planspiel-rechte-1222/matrix.mjs --dist <build> --karte <CLES-PROD.tsv> [--rollen a,b] [--breite 1440] [--json f] [--aus dir]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { buehne, KONTEN, LOHN, GRUND } from "./buehne.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const B = await buehne({ dist: path.resolve(arg("dist")), karte: arg("karte"), dazu: { "concept:v2_baustelle_rechte_1222": "an", "concept:v2_sicht_baustelle_1220": "an", "concept:v2_lesejournal_1222": "an" } });
const ROLLEN = arg("rollen", KONTEN.map((k) => k.drole).join(",")).split(","), BREITE = Number(arg("breite", 1440)), AUS = arg("aus", "");
// une écriture = la base a changé pendant la requête (mesuré, buehne.mjs), ou une fonction du serveur appelée pour autre chose que lire
const schreibt = (n) => n.neu === true || (/^\/functions\//.test(n.was) && !/"action":"(list|lesen|get)"/.test(n.body));
const PAIE = /lohn|loehne|gehalt|stundensatz|zuschlag|payroll|datev/i;
const kennung = (n) => { const k = /^\/app_state/.test(n.was) ? ((/key=eq\.([^&]+)/.exec(n.frage) || /"key":"([^"]+)"/.exec(n.body) || [])[1] || "") : ""; return `${n.art} ${n.was}${k ? ` [${k}]` : ""}`; };
const MOTIV = /krank|attest|arbeitsunf|urlaub|elternzeit|mutterschutz/i;

// --beschraenkt : le compte ne voit qu'UNE Baustelle (droit par chantier, P1) ; le nom d'une autre, n'importe où dans la ville, est une fuite
const ENG = process.argv.includes("--beschraenkt"); let FREMD = [], EIGEN = null;
if (ENG) {
  const orte = new Map();   // les titres des Kästen, dans la forme compacte (`t`, un par jour)
  for (const t of await B.wert("plan:index") || []) for (const b of ((await B.wert("plan:week:" + t)) || {}).blocks || []) for (const x of b.t || []) if (typeof x === "string" && x.trim().length > 3) orte.set(x.trim(), (orte.get(x.trim()) || 0) + 1);
  if (orte.size < 2) throw new Error("zu wenige Baustellen im Plan : " + orte.size);
  EIGEN = [...orte].sort((a, b) => b[1] - a[1])[0][0]; FREMD = [...orte.keys()].filter((o) => o !== EIGEN && !EIGEN.includes(o));
  for (const r of ROLLEN) { const k = KONTEN.find((x) => x.drole === r); await B.db.query("insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) values ($1, $2)", [k.id, EIGEN]); }
  console.log(`eingeschränkt auf 1 von ${orte.size} Baustellen`);
}

/** Tout ce que la page montre : textes et étiquettes ; et les petits blocs où un nom et un motif se touchent. */
const lesen = (page, wo, name) => page.evaluate(({ wo, name }) => { const w = document.querySelector(wo) || document.body, t = [w.innerText || ""], nah = [];
  for (const e of w.querySelectorAll("[aria-label],[title],text,input,textarea")) t.push(e.getAttribute("aria-label") || "", e.getAttribute("title") || "", e.tagName === "text" ? e.textContent : e.value || "");
  for (const e of w.querySelectorAll("*")) { const x = (e.textContent || "").replace(/\s+/g, " "); if (x.length < 260 && x.includes(name)) nah.push(x); }
  return { t: t.join("\n"), nah: [...new Set(nah)] }; }, { wo, name });

async function einProfil(drole) {
  const E = { drole, wege: [], konsole: [] };
  const roh = await B.sitzung(drole, BREITE, async ({ page, S, netz, konsole, laden, ruhig, geh, anmelden, stadt }) => {
    const pruefen = async (weg, wo = ".ps1215") => { const x = await lesen(page, wo, B.ma).catch(() => ({ t: "", nah: [] }));
      const f = { weg, zeichen: x.t.length, lohn: x.t.includes(LOHN) || x.t.includes("47.11"), grund: x.t.includes(GRUND), motiv: x.nah.filter((y) => MOTIV.test(y)).slice(0, 2), ...(ENG ? { fremd: FREMD.filter((o) => x.t.includes(o)).slice(0, 4) } : {}) }; E.wege.push(f); return f; };
    const phase = (p) => { S.phase = p; };
    await anmelden(); phase("plan"); await geh("/plan"); await page.waitForTimeout(1200); await ruhig();
    phase("zeuge"); await geh("/mein_zwilling"); await page.waitForTimeout(9000); await ruhig(); await geh("/plan"); await page.waitForTimeout(3000); await ruhig();
    phase("stadt"); const zu = await stadt(); E.stadt = zu || "ja";
    if (!zu) {
      await pruefen("Ankunft"); if (AUS) { fs.mkdirSync(AUS, { recursive: true }); await page.screenshot({ path: path.join(AUS, `stadt-${drole}-${BREITE}.png`) }); }
      const schliessen = async () => { await page.keyboard.press("Escape").catch(() => {}); await page.evaluate(() => { const P = window.PL_APP; try { if (P && P.innen && P.innen.schliessen) P.innen.schliessen(); } catch { /* fermé */ } for (const b of document.querySelectorAll(".ps1215 .pl-zu")) if (b.offsetParent) b.click(); }); await page.waitForTimeout(150); };
      const orte = await page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 .o[data-o]")].map((g) => g.getAttribute("data-o")))]);
      E.orte = orte.length; await schliessen();
      for (const o of orte) { phase("Ort " + o);
        await page.evaluate((q) => { const g = document.querySelector(`.ps1215 .o[data-o="${CSS.escape(q)}"]`); if (!g) return; for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, o);
        await page.waitForTimeout(700); await ruhig(4000, 250); await pruefen("Ort " + o);
        for (const l of await page.evaluate(() => [...document.querySelectorAll(".ps1215 button, .ps1215 a[download]")].filter((b) => b.offsetParent && /export|csv|pdf|drucken|herunterladen|kopieren/i.test(b.textContent + (b.getAttribute("aria-label") || ""))).map((b) => (b.textContent || b.getAttribute("aria-label")).trim().slice(0, 60)))) (E.export = E.export || new Set()).add(`${o}: ${l}`);
        await schliessen(); }
      for (const [w, re] of [["Überblick", /^Überblick/], ["Was läuft?", /^(Was läuft|Läuft)/], ["Baustellen", /^Baustellen/], ["Mein Platz", /^Mein Platz/], ["Was wäre, wenn?", /^(Was wäre, wenn|Wenn\?)/], ["Einstellen", /^Einstellen/], ["Alles finden", /^Alles finden/], ["Quartiere", /^Quartiere/], ["Eine Woche zurück", /^Eine Woche zurück/], ["Seit deinem letzten Blick", /^Seit deinem letzten Blick/]]) {
        phase("Weg " + w); const da = await page.evaluate((r) => { const q = new RegExp(r), b = [...document.querySelectorAll(".ps1215 button")].find((x) => x.offsetParent && q.test((x.getAttribute("aria-label") || x.innerText).trim())); if (b) b.click(); return !!b; }, re.source);
        if (!da) { E.wege.push({ weg: w, fehlt: true }); continue; }
        await page.waitForTimeout(1200); await ruhig(6000, 300);
        if (w === "Alles finden") for (const s of ["Lohn", B.ma, "krank"]) { const i = await page.$(".ps1215 input[type=search], .ps1215 input[type=text]"); if (i) { await i.fill(s); await page.waitForTimeout(600); await pruefen(`Suche „${s === B.ma ? "Name" : s}“`); } }
        if (w === "Was wäre, wenn?") {
          const kl = (q, n = 0) => page.evaluate(({ q, n }) => { const b = document.querySelectorAll(q)[n]; if (b) b.click(); return !!b; }, { q, n });
          await page.waitForSelector("[data-wenn-eins]", { timeout: 15000 }).catch(() => {});
          for (const f of ["person", "fahrzeug", "baustelle", "auftrag", "nachweis", "bett", "frist"]) { phase("Wenn " + f); const da2 = await kl(`[data-we-frage="${f}"]`); await page.waitForTimeout(400);
            if (f === "auftrag") { await kl('[data-we-wahl="auftrag"] [aria-label="Tag"] button', 2); await kl('[data-we-wahl="auftrag"] .we-posten button[aria-label$="einer mehr"]'); await page.waitForTimeout(200); await kl('[data-we-wahl="auftrag"] .we-haupt'); } else await kl("[data-we-wahl] .we-z");
            await page.waitForFunction(() => !/Wird (neu )?gerechnet/.test((document.querySelector("[data-wenn-eins]") || {}).innerText || ""), null, { timeout: 25000 }).catch(() => {}); await page.waitForTimeout(300);
            const x = await pruefen("Wenn " + f); x.gespielt = da2 && await page.evaluate(() => !!document.querySelector("[data-we-ergebnis],[data-we-gleich],[data-we-zusatz],[data-wenn-eins] .we-erg,[data-wenn-eins] .we-summe")); }
        }
        await pruefen(w); await schliessen(); }
      for (const o of ["prof.einsatzleiter", "g3"]) for (let i = 0; i < 3; i += 1) {   // « Frage an Josan » quitte la ville pour l'Assistent : à la fin, une question par entrée
        phase(`Josan ${o}`); if (await stadt()) break; await schliessen();
        await page.evaluate((q) => { const g = document.querySelector(`.ps1215 .o[data-o="${CSS.escape(q)}"]`); if (g) { for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }, o); await page.waitForTimeout(1500); await ruhig(4000, 250);
        const frage = await page.evaluate((k) => { const b = document.querySelectorAll('.ps1215 [aria-label="Frage an Josan"] button')[k]; if (!b) return null; b.click(); return b.textContent.trim(); }, i); if (!frage) break;
        await page.waitForTimeout(3000); await ruhig(8000, 400); const f = await pruefen(`Josan „${frage}“`, "body"); f.ort = await page.evaluate(() => location.pathname); await page.keyboard.press("Escape"); }
    }
    // les liens profonds : poussés dans l'app, puis en démarrant dessus ; et l'historique du navigateur
    for (const o of ["/lohn", "/lohnauto", "/loehne", "/finanzen", "/abwesenheiten", "/medizinisch", "/verlauf"]) { phase("Link " + o); await geh(o); await page.waitForTimeout(500); await ruhig(5000, 300); const f = await pruefen("Link " + o, "body"); f.offen = await page.evaluate(() => location.pathname); }
    phase("Zurück"); await page.goBack().catch(() => {}); await page.waitForTimeout(500); await pruefen("Browser zurück", "body");
    E.konsole = konsole; return { netz, laden };
  }).catch((e) => ({ fehler: String(e).slice(0, 300), netz: [], laden: [] }));
  E.fehler = roh.fehler || null; E.export = [...(E.export || [])];
  const N = roh.netz, spiel = (n) => /^(stadt|Ort|Weg|Wenn|Josan)/.test(n.phase), zeuge = new Set(N.filter((n) => !spiel(n) && schreibt(n)).map(kennung)), zeugeL = new Set(N.filter((n) => !spiel(n) && !/^(Link|Zurück)/.test(n.phase)).map(kennung));
  E.schreiben = [...new Set(N.filter((n) => spiel(n) && schreibt(n) && !zeuge.has(kennung(n))).map((n) => `${n.phase}: ${kennung(n)}`))];
  E.paie = [...new Set(N.filter((n) => spiel(n) && !schreibt(n) && !zeugeL.has(kennung(n)) && PAIE.test(`${n.was} ${n.frage} ${n.body}`)).map((n) => `${n.phase}: ${kennung(n)} ${(`${n.frage} ${n.body}`.match(/[a-z:_]*(?:lohn|loehne|gehalt|datev)[a-z:_]*/gi) || []).slice(0, 4).join(" ")}`))];
  E.extern = [...new Set(N.filter((n) => n.art === "extern" || /lexoffice/i.test(n.was + n.body)).map((n) => `${n.phase}: ${n.was}`))];
  E.dateien = roh.laden.map((d) => ({ name: d.name, lohn: d.text.includes(LOHN), grund: d.text.includes(GRUND) }));
  return E;
}
const ERG = []; const warte = [...ROLLEN];
await Promise.all(Array.from({ length: Number(arg("parallel", 2)) }, async () => { while (warte.length) { const r = warte.shift(), t = Date.now(), e = await einProfil(r); ERG.push(e);
  console.log(`${r} · Stadt ${e.stadt} · ${e.orte || 0} Orte, ${e.wege.length} Wege · Schreiben ${e.schreiben.length} · Lohn gelesen ${e.paie.length} · extern ${e.extern.length} · Lohn sichtbar ${e.wege.filter((x) => x.lohn).length} · Grund sichtbar ${e.wege.filter((x) => x.grund).length} ${ENG ? `· fremde Baustelle ${e.wege.filter((x) => (x.fremd || []).length).length} ` : ""}· Name+Motiv ${e.wege.filter((x) => (x.motiv || []).length).length} · Fehler ${e.konsole.length}${e.fehler ? " · " + e.fehler : ""} · ${Math.round((Date.now() - t) / 1000)} s`); } }));
if (arg("json", "")) fs.writeFileSync(arg("json"), JSON.stringify(ERG, null, 1));
B.ende(); process.exit(0);
