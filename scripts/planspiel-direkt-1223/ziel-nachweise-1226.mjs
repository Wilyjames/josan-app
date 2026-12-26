// ZWILLING-SMART-4 · 26.12.2026 — LES TROIS PLANS ET LES NACHWEISE, DANS L'APP CONSTRUITE (monde inventé), AVEC SA CONTRE-PREUVE.
//  1) clé éteinte, aucune pièce échue : qui est dans les plans de ce profil ? Deux de ces personnes sont choisies (dans le plus de plans possible).
//  2) clé éteinte, une pièce ordinaire échue pour l'une, une pièce médicale échue pour l'autre. Einsatzleitung : elles DOIVENT encore y être (le défaut
//     se voit). Chefin, à la page : l'app a déjà lu tous les dossiers, elles sont déjà dehors ; chez Wily cela dépend de ce qui est déjà chargé (constat).
//  3) clé allumée, même monde : elles n'y sont plus ; qui ne peut pas savoir la part médicale le lit écrit.
//  OHNE SPERRE KEIN BLOCKIEREN (ordre du Chef, 23.12.) : les deux pièces d'en haut portent une Sperre. Une troisième personne a une pièce échue SANS Sperre, une
//     quatrième un titre échu au registre (jamais de Sperre) : clé allumée, elles restent possibles et le plan écrit « Nachweis abgelaufen ».
//  Fuhrpark : Wily ne fait pas de plan pour ce profil ; le banc vérifie que rien n'est calculé.
//  La page (Chefin seulement) est lue à l'écran, nom par nom ; Wily n'affiche aucun nom : ses plans sont lus dans la réponse du calcul,
//  et pour l'Einsatzleitung dans la base, après « Nimm Plan … » et « Ja », puis « Mach es rückgängig ».
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ziel-nachweise-1226.mjs --karte <CLES.tsv> --dist <dist> --profil chefin|einsatzleiter|fuhrpark [--bilder d] [--breite 390]
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { wocheEntpacken } from "../../src/modules/v2/ziel/lesen/wocheEntpacken.js";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = Number(arg("breite", "1440")), ORT = "Neudorf Testfeld", KEY = "zwilling:ziel_nachweise_1226", PROFIL = arg("profil", "einsatzleiter"), LIEST = PROFIL === "chefin";   // LIEST : ce profil a déjà tous les dossiers en mémoire
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; };
const bis = async (f, max = 30000) => { const t = Date.now(); let x; while (Date.now() - t < max) { x = await f(); if (x) return x; await new Promise((r) => setTimeout(r, 200)); } return x; };
const FN = ["100", "150", "200", "300"], json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, an: ["josan:zwilling_eins_1223", "zwilling:ziel_drei_plaene_1224"], ohne: [KEY] }), db = bank.db;
const kv = async (k) => json(((await db.query("select value from public.app_state where key = $1", [k])).rows[0] || {}).value);
const leute = (await kv("app:stammdaten")).mitarbeiter.filter((m) => m && m.id), nameVon = (id) => { const m = leute.find((x) => String(x.id) === id), n = m && String(m.name || m.kuerzel || "").trim(); if (!n) throw new Error(`personne sans nom : ${id}`); return n; };
const vwAlt = await kv("state:verwaltung"), qAlt = (await kv("state:qualis")) || [];
/** Les deux sortes de pièces existent toujours ; `wer` : les deux personnes dont la pièce est échue. */
async function papiere(wer) {
  const v = structuredClone(vwAlt);
  v.dokumentTypen = [...(v.dokumentTypen || []), { id: "zn-s", name: "Schein (Übung)", kategorie: "schein", voraussetzungFuerFunktionen: FN }, { id: "zn-m", name: "Eignung (Übung)", kategorie: "medizinisch", voraussetzungFuerFunktionen: FN }, { id: "zn-o", name: "Ohne Sperre (Übung)", kategorie: "schein", voraussetzungFuerFunktionen: [] }];
  v.maDokumente = [...(v.maDokumente || []).filter((d) => !wer || d.mitarbeiterId !== wer.titel), ...(wer ? [["zn-s", wer.schein], ["zn-m", wer.medizin], ["zn-o", wer.frei]] : []).map(([typId, id]) => ({ id: `${typId}-1`, mitarbeiterId: id, typId, ablaufAm: "2026-12-01", createdAt: "2026-01-10T08:00:00Z", pruefung: { status: "geprueft" } }))];
  await db.query("select set_config('request.jwt.claims', '', false)"); await db.exec("set session_replication_role = replica");
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:verwaltung'", [JSON.stringify(v)]);
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:qualis'", [JSON.stringify([...qAlt.filter((q) => !wer || q.maId !== wer.titel), ...(wer ? [{ id: "zn-q", maId: wer.titel, name: "Titel (Übung)", fuerFunktionen: FN, ablauf: "2026-12-01" }] : [])])]); await db.exec("set session_replication_role = origin");
}
const inWoche = async () => { const s = new Set(); for (const w of (await db.query("select value from public.app_state where key like 'plan:week:%'")).rows) for (const b of (wocheEntpacken(json(w.value)) || { blocks: [] }).blocks) if (JSON.stringify(b.titles || "").includes(ORT)) for (const r of b.pers || []) for (const z of r.perDay || []) if (z && z.maId) s.add(String(z.maId)); return s; };
async function mitSitzung(drole, was, tun) {
  const s = await bank.sitzung({ drole, breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page;
  //  la réponse du calcul, telle que l'app la reçoit (elle porte les personnes de chaque plan, l'écran de Wily non)
  await p.evaluate(() => { const W = window.Worker; window.ZN = null; window.Worker = class extends W { constructor(...a) { super(...a); this.addEventListener("message", (e) => { const x = e.data && e.data.wert; if (x && x.fertig && Array.isArray(x.plaene)) window.ZN = x.plaene.map((q) => ({ b: q.buchstabe, alt: [...new Set(q.tage.flatMap((t) => (t.besetzt ? t.personen : []).filter((y) => y.abgelaufen).map((y) => String(y.id))))], ids: [...new Set(q.tage.flatMap((t) => (t.besetzt ? t.personen : []).filter((y) => !y.extern).map((y) => String(y.id))))] })); }); } }; });
  const bild = async (n) => { if (!arg("bilder")) return; fs.mkdirSync(arg("bilder"), { recursive: true }); for (const t of ["light", "dark"]) { await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t); await p.waitForTimeout(800); await p.screenshot({ path: path.join(arg("bilder"), `${breite}-${t === "dark" ? "dunkel" : "hell"}-${drole}-${n}.png`) }); } await p.evaluate(() => { document.documentElement.dataset.theme = "light"; }); };
  try { return await tun(s, p, bild); } catch (e) { ok(`${drole} · ${was} : parcours`, false, e.message.slice(0, 300)); await bild(`fehler-${was}`).catch(() => {}); return null; } finally { await s.zu(); }
}
const calcul = async (p) => { const x = await bis(() => p.evaluate(() => window.ZN), 90000); if (!x) throw new Error("le calcul n'a pas rendu ses plans par le Worker"); return x; };
/** La page : chaque plan, les noms écrits sous « Wer an welchem Tag ». */
const seite = (marke) => mitSitzung("chefin", `page-${marke}`, async (s, p, bild) => {
  await s.geh("/plan"); await s.ruhig(); await s.geh("/zwilling_regler"); await s.ruhig();
  await (await p.waitForSelector('[data-tab="vergleich"]', { timeout: 20000 })).click(); await p.waitForSelector("[data-ziel-aendern] summary", { timeout: 60000 }); await p.click("[data-ziel-aendern] summary");
  await p.evaluate(() => { window.ZN = null; }); await p.fill("[data-ziel-baustelle]", ORT); await p.press("[data-ziel-baustelle]", "Tab");
  await p.waitForFunction((o) => { const t = document.querySelector("[data-ziel-titel]"); return t && t.textContent.includes(o) && document.querySelector("[data-plan]") && !document.querySelector(".zp [aria-busy=true]"); }, ORT, { timeout: 90000 });
  const roh = await calcul(p); await p.evaluate(() => document.querySelectorAll(".zp details").forEach((d) => { d.open = true; }));
  const schirm = await p.evaluate(() => [...document.querySelectorAll("[data-plan]")].map((a) => ({ b: a.dataset.plan, namen: [...new Set([...a.querySelectorAll(".zp-leute > span:not([data-extern]) > span")].map((e) => e.childNodes[0].textContent.trim()).filter(Boolean))] })));
  const satz = await p.locator("[data-ziel-nachweis]").innerText().catch(() => "");
  if (marke !== "start") { await p.locator("[data-plan-tage]").first().evaluate((e) => e.scrollIntoView({ block: "center" })).catch(() => {}); await bild(`page-${marke}-namen`); if (satz) { await p.locator("[data-ziel-nachweis]").evaluate((e) => e.scrollIntoView({ block: "center" })); await bild(`page-${marke}-satz`); } }
  const alt = await p.evaluate(() => [...document.querySelectorAll(".zp-leute > span")].filter((e) => /Nachweis abgelaufen/u.test(e.textContent)).map((e) => e.querySelector("span").childNodes[0].textContent.trim()));
  if (alt.length) { await p.getByText("Nachweis abgelaufen", { exact: true }).first().evaluate((e) => e.scrollIntoView({ block: "center" })); await bild(`page-${marke}-ohne-sperre`); }
  return { roh, schirm, satz, alt: [...new Set(alt)] };
});
/** Wily : la même demande dite, puis (Einsatzleitung) le plan pris, relu dans la base, et défait. */
const wily = (drole, marke, nimm) => mitSitzung(drole, `wily-${marke}`, async (s, p, bild) => {
  const sag = async (t) => { const e = p.locator("#assistent-eingabe").filter({ visible: true }).first(); await e.fill(t); await e.press("Enter"); };
  await s.geh("/plan"); await s.ruhig(); await s.geh("/assistent"); await s.ruhig(12000, 1500); await sag(`Mach mir einen Plan für 3 Mann in ${ORT}`);
  const roh = await calcul(p); await p.waitForSelector('[data-block="zwilling_drei_plaene"]:visible', { timeout: 60000 }); await s.ruhig(6000);
  //  tout ce que Wily a répondu à CETTE demande (le fil après elle), relu jusqu'à la dernière ligne
  const faden = await p.evaluate(() => { const l = [...document.querySelectorAll('[data-block="zwilling_drei_plaene"]')].filter((e) => e.getClientRects().length).at(-1); let e = l; while (e && !/Mach mir einen Plan/u.test(e.innerText)) e = e.parentElement; return e ? e.innerText.replace(/\s+/g, " ") : ""; }), text = faden.slice(faden.lastIndexOf("Mach mir einen Plan")); if (!/Plan A/u.test(text)) throw new Error("la réponse de Wily n'est pas lue");
  const satz = (/(?:Nachweise geprüft|Ohne Nachweise gerechnet).*?\.(?: Medizinische Nachweise sind nicht geprüft\.)?(?=\s|$)/u.exec(text) || [""])[0];
  await p.locator('[data-block="zwilling_drei_plaene"]').last().evaluate((e) => e.scrollIntoView({ block: "center" })); await bild(`wily-${marke}`);
  const zeile = p.getByText(/Nachweise geprüft/u).filter({ visible: true }).last(); if (satz) { await zeile.evaluate((e) => e.scrollIntoView({ block: "center" })).catch(() => {}); await bild(`wily-${marke}-satz`); } if (arg("text")) console.log("     fil :", text);
  let base = null;
  if (nimm) {
    const b = nimm(roh); await sag(`Nimm Plan ${b}`); await p.locator('[data-anker="assistent.befehl.ja"]').filter({ visible: true }).last().click({ timeout: 60000 });
    await bis(async () => (await inWoche()).size, 60000); await s.ruhig(8000); base = { b, ids: await inWoche() };
    await sag("Mach es rückgängig"); await p.waitForSelector('[data-anker="assistent.befehl.zurueck"]:visible', { timeout: 30000 }); await p.locator('[data-anker="assistent.befehl.zurueck"]').filter({ visible: true }).last().click();
    await bis(async () => !(await inWoche()).size, 60000); await s.ruhig(6000); ok(`${drole} · Wily ${marke} : Rückgängig, plus personne dans la semaine`, (await inWoche()).size === 0);
  }
  return { roh, satz, text, base };
});
const wo = (roh, id) => roh.filter((q) => q.ids.includes(id)).map((q) => q.b).join("") || "nulle part";
if (PROFIL === "fuhrpark") {   // Wily ne lui fait pas de plan (planung:nur_einsatzleitung_1225, en production) : rien n'est calculé, clé éteinte ou allumée
  for (const an of [false, true]) { await bank.kartePosen(["josan:zwilling_eins_1223", "zwilling:ziel_drei_plaene_1224", ...(an ? [KEY] : [])], an ? [] : [KEY]);
    await mitSitzung(PROFIL, `wily-${an ? "an" : "aus"}`, async (s, p, bild) => { await s.geh("/plan"); await s.ruhig(); await s.geh("/assistent"); await s.ruhig(12000, 1500); const e = p.locator("#assistent-eingabe").filter({ visible: true }).first(); await e.fill(`Mach mir einen Plan für 3 Mann in ${ORT}`); await e.press("Enter");
      const da = await p.getByText("Das macht die Einsatzleitung").filter({ visible: true }).last().waitFor({ timeout: 30000 }).then(() => true, () => false); await s.ruhig(4000); await bild(`wily-${an ? "an" : "aus"}`);
      ok(`clé ${an ? "allumée" : "éteinte"} : « Das macht die Einsatzleitung », aucun plan calculé`, da && !(await p.evaluate(() => window.ZN)) && !(await p.locator('[data-block="zwilling_drei_plaene"]').count())); }); }
} else try {
  await papiere(null); const start = LIEST ? await seite("start") : await wily(PROFIL, "start", null); if (!start) throw new Error("premier calcul sans résultat");
  const zahl = new Map(); for (const q of start.roh) for (const id of q.ids) zahl.set(id, (zahl.get(id) || 0) + 1);
  const wahl = [...zahl].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([id]) => id), wer = { schein: wahl[0], medizin: wahl[1], frei: wahl[2], titel: wahl[3] }; if (!wer.titel) throw new Error("moins de quatre personnes dans les plans");
  const N = { schein: nameVon(wer.schein), medizin: nameVon(wer.medizin) }, F = { frei: nameVon(wer.frei), titel: nameVon(wer.titel) }; console.log(`     ${PROFIL} · aucune pièce échue · ordinaire : ${N.schein} (plans ${wo(start.roh, wer.schein)}) · médicale : ${N.medizin} (plans ${wo(start.roh, wer.medizin)}) · sans Sperre : ${F.frei} · titre au registre : ${F.titel}`);
  await papiere(wer); const nimm = PROFIL === "einsatzleiter" ? (roh) => (roh.find((q) => q.ids.includes(wer.schein)) || roh[0]).b : null;
  for (const an of [false, true]) {
    await bank.kartePosen([...["josan:zwilling_eins_1223", "zwilling:ziel_drei_plaene_1224"], ...(an ? [KEY] : [])], an ? [] : [KEY]); const m = an ? "an" : "aus", weg = an || LIEST, offen = LIEST && !an; console.log(`--- clé ${an ? "ALLUMÉE" : "éteinte"}, les deux pièces échues`);
    const x = LIEST ? await seite(m) : null;
    if (x) for (const [art, id] of [["schein", wer.schein], ["medizin", wer.medizin]]) { const auf = x.schirm.filter((q) => q.namen.includes(N[art])).map((q) => q.b).join("") || "nulle part"; ok(`page : ${N[art]} (${art}) n'est dans aucun plan à l'écran`, x.schirm.length > 0 && x.schirm.every((q) => q.namen.length) && auf === "nulle part" && auf === wo(x.roh, id), `écran ${auf} · calcul ${wo(x.roh, id)} · noms lus ${x.schirm.map((q) => `${q.b}:${q.namen.length}`).join(" ")}`); }
    if (x) ok(`page : ${an ? "la phrase est là, sans nom" : "aucune phrase"}`, an ? /^Nachweise geprüft: (?:Eine Person ist|\d+ Personen sind)/u.test(x.satz) && !Object.values(N).some((n) => x.satz.includes(n)) : !x.satz, x.satz);
    if (x) for (const art of ["frei", "titel"]) { const auf = x.schirm.filter((q) => q.namen.includes(F[art])).map((q) => q.b).join("") || "nulle part"; if (!an) console.log(`     page : ${F[art]} (${art}) ${auf}`);
      else ok(`page : ${F[art]} (${art === "frei" ? "échu sans Sperre" : "titre échu au registre"}) reste possible, « Nachweis abgelaufen » à côté du nom`, auf !== "nulle part" && x.alt.includes(F[art]), `écran ${auf}`); }
    if (x) ok("page : aucune des personnes avec Sperre ne porte ce mot, sans la clé personne", an ? !x.alt.some((n) => Object.values(N).includes(n)) : !x.alt.length);
    const w = await wily(PROFIL, m, nimm); if (!w) continue; const offenMed = /Medizinische Nachweise sind nicht geprüft/u.test(w.satz);
    console.log(`     Wily · ${w.satz || "(aucune phrase)"} · ordinaire ${wo(w.roh, wer.schein)} · médicale ${wo(w.roh, wer.medizin)}`);
    if (offen) console.log("     Chefin chez Wily, clé éteinte : dehors si les dossiers sont déjà chargés, placée sinon (constat, pas une attente)"); else ok(`Wily : pièce ordinaire échue, ${weg ? "pas placée" : "placée quand même (le défaut)"}`, w.roh.length > 0 && (wo(w.roh, wer.schein) === "nulle part") === weg);
    if (!offen) ok(`Wily : pièce médicale échue, ${weg ? "pas placée, ou dit « nicht geprüft »" : "placée quand même (le défaut)"}`, weg ? wo(w.roh, wer.medizin) === "nulle part" || offenMed : wo(w.roh, wer.medizin) !== "nulle part");
    ok(`Wily : ${an ? "la phrase est là, aucun des deux noms" : "aucune phrase"}`, an ? /^Nachweise geprüft/u.test(w.satz) && !Object.values(N).some((n) => w.text.includes(n)) : !w.satz);
    for (const art of ["frei", "titel"]) { const auf = wo(w.roh, wer[art]), mark = w.roh.filter((q) => q.alt.includes(wer[art])).map((q) => q.b).join(""); if (!an) console.log(`     Wily : ${F[art]} (${art}) ${auf}`); else ok(`Wily : ${art === "frei" ? "pièce échue sans Sperre" : "titre échu au registre"}, la personne reste possible, marquée dans chaque plan`, auf !== "nulle part" && auf === mark, `plans ${auf}`); }
    ok(`Wily : ${an ? "« … mit abgelaufenem Nachweis, keine Sperre » est dit" : "rien de cela"}`, /mit abgelaufenem Nachweis, keine Sperre/u.test(w.text) === an);
    if (w.base) ok(`base après le Ja (Plan ${w.base.b}) : pièce ordinaire ${an ? "pas écrite" : "écrite"} dans la semaine`, w.base.ids.size > 0 && w.base.ids.has(wer.schein) === !an, `${w.base.ids.size} personnes écrites`);
  }
} catch (e) { ok("banc", false, e.message.slice(0, 300)); }
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
