// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe « zeit » — AIDES COMMUNES DU GROUPE
//  (pas une sonde : importé par les sondes dispo-c-zeit-*.mjs ; code de sortie sans objet).
//
//  · weltMitSchichten(b) : le Mitarbeiter du monde (1er de demoData, compte MA) n'a,
//    en KW 46 (09.11–15.11.2026), que des Schichten passées ou stornées. Quatre Schichten
//    À VENIR lui sont ajoutées (bloc 1 Do 12.11 et So 15.11, bloc 0 Fr 13.11 et Sa 14.11, 08:00-16:00), DIRECTEMENT
//    EN BASE, par le chemin que welt.mjs emploie lui-même : copie KV plan:week:<tag> +
//    RPC plan_woche_schreiben (celle de l'app), avant toute connexion. ERFUNDEN.
//  · menue(k, nom) : clic de menu tolérant le compteur collé au libellé (« Bestätigungen5 »).
//  · haupt(k) : texte de <main>.
// ============================================================
import { KONTEN } from "../r33/boot-bank/welt.mjs";

export const TAG = "09.11-15.11.26";
export const SK = { Do: "b1:t3:p0", Fr: "b0:t4:p0", Sa: "b0:t5:p0", So: "b1:t6:p0" };
const PLAETZE = [[0, 4], [0, 5], [1, 3], [1, 6]];

export async function weltMitSchichten(b, { plaetze = PLAETZE, zeit = "08:00-16:00" } = {}) {
  const master = KONTEN.find((k) => k.drole === "master");
  return b.rest.seriell(async () => {
    const db = b.db;
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
    await db.exec("set role authenticated");
    let res, w, wer;
    try {
      const l = (await db.query("select public.plan_woche_lesen($1) as r", [TAG])).rows[0].r;
      w = l.woche;
      wer = w.blocks[0].p[0][0][1];            // le 1er Mitarbeiter (celui du compte MA)
      for (const [bi, t] of plaetze) {
        const bl = w.blocks[bi]; const vor = bl.t.findIndex((x) => x);
        bl.t[t] = bl.t[vor];
        bl.d[t][0] = zeit; bl.d[t][1] = bl.d[vor][1]; bl.d[t][2] = bl.d[vor][2]; bl.d[t][6] = "";
        bl.p[0][t] = ["100 SI", wer, wer, ""];
      }
      res = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [TAG, JSON.stringify(w), JSON.stringify(l.gelesen)])).rows[0].r;
    } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    if (res && res.ok) await db.query("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(res.woche || w), "plan:week:" + TAG]);
    if (!res || !res.ok) throw new Error("plan_woche_schreiben: " + JSON.stringify(res).slice(0, 200));
    return { wer, res };
  });
}

export const menue = (k, nm) => k.page.evaluate((nm) => {
  const x = [...document.querySelectorAll(".side button, nav.side-nav button")].find((x) => x.innerText.trim().split("\n")[0].replace(/\d+$/, "") === nm);
  if (!x) throw new Error("menu " + nm); x.click();
}, nm);

export const haupt = (k) => k.page.evaluate(() => (document.querySelector("main") || document.body).innerText);

/** Compteurs en base pour la confirmation d'une Schicht du MA (clé conf2 de la semaine). */
export async function confStand(b, wer) {
  const c2 = await b.kv("state:conf2"); const c1 = await b.kv("state:conf");
  const k = Object.keys((c2 && c2.value) || {}).find((x) => x.startsWith(TAG + "_") && x.toLowerCase() === (TAG + "_" + wer).toLowerCase());
  const e = k ? c2.value[k] : null;
  const rueck = await b.kv("state:warueck");
  return {
    conf2Version: c2 ? c2.version : null, confVersion: c1 ? c1.version : null,
    schichten: e ? Object.fromEntries(Object.entries(e.schichten || {}).map(([s, v]) => [s, { st: v.st, quelle: v.quelle, stv: !!v.stellvertretend, grund: v.grund || null, v: v.v || null }])) : {},
    wocheV1: !!(c1 && c1.value && Object.keys(c1.value).some((x) => x.toLowerCase() === (TAG + "_" + wer).toLowerCase())),
    rueck: ((rueck && rueck.value) || []).filter((x) => x.tag === TAG).map((x) => ({ st: x.st, antwort: x.antwort, umfang: x.umfang, schichtKey: x.schichtKey || null })),
    rueckVersion: rueck ? rueck.version : null,
  };
}

/** MA (téléphone) : état lu sur la carte du jour (« FR », « SA »…) de l'écran Plan. */
export const maKarte = (m, tagKurz) => m.page.evaluate((tk) => {
  const c = [...document.querySelectorAll(".mx-pd")].find((x) => x.innerText.trim().toUpperCase().startsWith(tk.toUpperCase() + "\n"));
  if (!c) return null;
  const t = c.innerText.replace(/\n+/g, " / ");
  return { text: t.slice(0, 160), st: (/\/ (offen|bestätigt|abgelehnt|unsicher|geändert|Storniert)[^/]*/i.exec(t) || [, "?"])[1], knopf: !![...c.querySelectorAll("button")].find((x) => x.innerText.trim() === "Bestätigen") };
}, tagKurz);
/** MA : touche un bouton (« Bestätigen », « ✕ Ablehnen ») de la carte du jour. `mal` clics dans la même tâche (double envoi). */
export const maKlick = (m, tagKurz, knopf = "Bestätigen", mal = 1) => m.page.evaluate(({ tk, knopf, mal }) => {
  const c = [...document.querySelectorAll(".mx-pd")].find((x) => x.innerText.trim().toUpperCase().startsWith(tk.toUpperCase() + "\n"));
  const k = c && [...c.querySelectorAll("button")].find((x) => x.innerText.trim() === knopf);
  if (!k) throw new Error("MA : pas de bouton « " + knopf + " » sur " + tk);
  for (let i = 0; i < mal; i++) k.click();
}, { tk: tagKurz, knopf, mal });
/** Dispo (board Bestätigungen) : ouvre le panneau « Rückmeldung erfassen » de la ligne du Mitarbeiter. */
export async function panelAuf(a, wer) {
  if (await a.page.locator(".ub-erf").count()) return;
  await a.page.evaluate((wer) => {
    const bs = [...document.querySelectorAll("button[data-anker=einsatzleiter-unbest-rueckmeldung-erfassen]")];
    const x = bs.find((q) => { let p = q; for (let i = 0; i < 4; i++) { p = p.parentElement; if (p && p.innerText.trim().startsWith(wer)) return true; } return false; });
    if (!x) throw new Error("board : pas de ligne pour le Mitarbeiter"); x.click();
  }, wer);
  await a.page.waitForSelector(".ub-erf", { timeout: 30000 });
}
/** Dispo : ✓ (ok) ou ✕ (nein) sur la Schicht du panneau dont le libellé commence par `tagKurz` (« Fr »). */
export const panelKlick = (a, tagKurz, was = "ok", mal = 1) => a.page.evaluate(({ tk, was, mal }) => {
  const r = [...document.querySelectorAll(".ub-erf-s")].find((r) => r.innerText.trim().startsWith(tk + " "));
  const k = r && r.querySelector(was === "ok" ? "button.bst-ok" : "button.bst-nein");
  if (!k) throw new Error("panneau : pas de bouton " + was + " sur " + tk + (r ? " (" + r.innerText.replace(/\n/g, "/") + ")" : ""));
  if (k.disabled) throw new Error("panneau : bouton " + was + " désactivé sur " + tk);
  for (let i = 0; i < mal; i++) k.click();
}, { tk: tagKurz, was, mal });
export const panelZeile = (a, tagKurz) => a.page.evaluate((tk) => { const r = [...document.querySelectorAll(".ub-erf-s")].find((r) => r.innerText.trim().startsWith(tk + " ")); return r ? r.innerText.replace(/\n+/g, " / ") : null; }, tagKurz);
export const toasts = (k) => k.page.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")].map((x) => x.innerText.trim()));
/** Écritures (hors journal) d'une clé KV depuis l'indice `ab` du journal. */
export const schreibKey = (k, key, ab = 0) => k.anfragen.slice(ab).filter((x) => x.schreibt && x.key === key && !/lesen/.test(x.pfad));
export const istConf2 = (e) => e.schreibt && e.key === "state:conf2" && !/lesen/.test(e.pfad);
/** Les toasts s'effacent d'eux-mêmes : on les ramasse au fil de l'eau (à reposer après un rechargement). */
export const toastSammler = (k) => k.page.evaluate(() => {
  if (window.__dcT) return; window.__dcT = [];
  const nimm = () => { for (const x of document.querySelectorAll("[data-testid=toast]")) { const t = (x.getAttribute("data-typ") || "") + "|" + x.innerText.trim(); if (!x.__dc) { x.__dc = 1; window.__dcT.push(t); } } };
  new MutationObserver(nimm).observe(document.body, { childList: true, subtree: true }); nimm();
});
/** Rend et vide les toasts ramassés depuis le dernier appel. */
export const toastsSeit = (k) => k.page.evaluate(() => { const t = window.__dcT || []; window.__dcT = []; return t; });
/** Relevés sans nom : chaque nom de Mitarbeiter du monde (inventé) devient <P1>, <P2>… ; prénoms seuls compris. */
export async function sauberMacher(b) {
  const sd = await b.kv("app:stammdaten");
  const namen = (((sd && sd.value) || {}).mitarbeiter || []).map((x) => String(x.name || "")).filter(Boolean);
  const teile = [];
  namen.forEach((n, i) => { teile.push([n, `<P${i + 1}>`], [n.toLowerCase(), `<p${i + 1}>`], [n.toLowerCase().replace(/ /g, "-"), `<p${i + 1}>`]); for (const w of n.split(" ")) if (w.length > 3) teile.push([w, `<P${i + 1}'>`]); });
  return (obj) => { let s = JSON.stringify(obj); for (const [n, e] of teile) s = s.split(n).join(e); return JSON.parse(s); };
}
/** Dispo : ouvre le Wochenplan et la fiche du jour `d` du bloc `bi` (carte #wp-k-<bi>-<d>). */
export async function wpTagAuf(a, bi, d) {
  if (!(await a.page.locator(".wm-woche, .k2-in").count())) {
    await menue(a, "Disposition"); await a.ruhe(800, 10000);
    await a.page.evaluate(() => { const x = [...document.querySelectorAll("main button")].find((q) => q.innerText.trim().startsWith("Wochenplan")); if (x) x.click(); });
  }
  await frageWeg(a);
  const zu = a.page.getByRole("button", { name: /Zuklappen/ });
  if (await zu.count()) { await zu.first().click(); await a.ruhe(500, 5000); }
  await a.page.waitForSelector(`#wp-k-${bi}-${d} .wm-card .wm-zeit`, { timeout: 60000 });
  await a.page.click(`#wp-k-${bi}-${d} .wm-card .wm-zeit`);
  await a.page.waitForSelector("input.k2-in.t", { timeout: 30000 });
  await a.ruhe(800, 10000);
}
/** Dispo (fiche du jour ouverte) : nouvelle Uhrzeit, validée par Tab. */
export async function wpZeit(a, neu) { const f = a.page.locator("input.k2-in.t").first(); await f.fill(neu); await a.page.keyboard.press("Tab"); }
/** Dispo (fiche du jour ouverte) : statut du jour (« Storniert »…) par le sélecteur maison. */
export async function wpStatus(a, status) {
  await a.page.locator(".jw.st-sel .jw-knopf").first().click();
  await a.page.locator("[role=listbox] [role=option]").filter({ hasText: new RegExp("^" + status + "$") }).first().click();
}
/** Le jour `d` du bloc `bi` tel que les TABLES le portent (plan_woche_lesen hors RLS : lecture brute des lignes). */
export async function planTag(b, bi, d) {
  const s = (await b.lesen("select status, version from public.schichten where source_key = $1", [`plan:${TAG}:b${bi}:t${d}`]))[0] || null;
  const kvw = await b.kv("plan:week:" + TAG);
  const bl = kvw && kvw.value && kvw.value.blocks && kvw.value.blocks[bi];
  return { tabelle: s, kv: bl ? { zeit: bl.d[d][0], status: bl.d[d][6], wer: (bl.p[0][d] || [])[1] ? "<MA>" : "" } : null, kvVersion: kvw ? kvw.version : null };
}

/** Une question modale (« Bist du sicher? ») ouverte : rend son texte et la ferme par son bouton `knopf` (défaut : le dernier = OK). */
export async function frageWeg(k, knopf = null) {
  const d = k.page.locator(".frage-bg[role=dialog]");
  if (!(await d.count())) return null;
  const text = (await d.first().innerText()).replace(/\n+/g, " / ").slice(0, 400);
  const bs = d.first().locator("button");
  const f = d.first().locator("textarea, input[type=text], input:not([type])");
  if (await f.count()) await f.first().fill("Sonde: Kunde hat abgesagt");
  if (knopf) await bs.filter({ hasText: knopf }).first().click(); else await bs.last().click();
  await k.ruhe(600, 8000);
  (k.fragen = k.fragen || []).push(text);
  return text;
}

// ---------------- Ist-Zeit : MA (fiche de la Schicht) et Dispo (Durchführung › Zeiterfassung) ----------------
export const istIst = (e) => e.schreibt && (e.key === "state:ist" || e.key === "state:zeitbefunde") && !/lesen/.test(e.pfad);
/** MA : ouvre la fiche de la Schicht du jour (carte « DI »…) si elle ne l'est pas. */
export async function maBlattAuf(m, tagKurz) {
  if (await m.page.getByRole("button", { name: "Schließen", exact: true }).count()) return;
  await m.page.evaluate((tk) => { const c = [...document.querySelectorAll(".mx-pd")].find((x) => x.innerText.trim().toUpperCase().startsWith(tk.toUpperCase() + "\n")); if (!c) throw new Error("MA : pas de carte " + tk); c.querySelector("button").click(); }, tagKurz);
  await m.page.getByRole("button", { name: "Schließen", exact: true }).waitFor({ timeout: 20000 });
  await m.ruhe(600, 8000);
}
/** MA : remplit von/bis dans « Zeiten erfassen » ; `senden` = touche « speichern » (`mal` clics). */
export async function maIst(m, tagKurz, von, bis, { senden = true, mal = 1 } = {}) {
  await maBlattAuf(m, tagKurz);
  if (!(await m.page.locator("input[type=time]").count())) await m.page.getByRole("button", { name: "Zeiten erfassen" }).click();
  const ti = m.page.locator("input[type=time]"); await ti.first().waitFor({ timeout: 10000 });
  await ti.nth(0).fill(von); await ti.nth(1).fill(bis);
  if (senden) await m.page.evaluate((mal) => { const k = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "speichern"); for (let i = 0; i < mal; i++) k.click(); }, mal);
}
/** MA : ce que la fiche ouverte dit de l'Ist-Zeit (« 20:10 – 04:40 / ✓ bestätigt »), et les champs s'ils sont ouverts. */
export const maIstStand = (m) => m.page.evaluate(() => {
  const t = document.body.innerText; const i = t.lastIndexOf("Nach der Schicht"); if (i < 0) return null;
  const s = t.slice(i, i + 220).split("\n").map((x) => x.trim()).filter(Boolean); const j = s.indexOf("Leistungsnachweis");
  return { text: s.slice(1, j > 0 ? j : 8).join(" / "), felder: [...document.querySelectorAll("input[type=time]")].map((x) => x.value) };
});
/** Dispo : Durchführung › Zeiterfassung, tous les Kästen rendus (ils attendent d'être à l'écran). */
export async function zeAuf(a) {
  if (!(await a.page.locator(".ze-gitter").count())) {
    await menue(a, "Durchführung"); await a.ruhe(800, 10000);
    await a.page.evaluate(() => { const x = [...document.querySelectorAll("main button")].find((q) => q.innerText.trim() === "🕐 Zeiterfassung"); if (!x) throw new Error("onglet Zeiterfassung"); x.click(); });
    await a.page.waitForSelector(".ze-gitter", { timeout: 60000 });
  }
  await zeSichtbar(a);
}
export async function zeSichtbar(a) {
  for (let i = 0; i < 6; i++) {
    const n = await a.page.evaluate(async () => { const gs = [...document.querySelectorAll("section.ze-gruppe")]; for (const g of gs) { g.scrollIntoView({ block: "start" }); await new Promise((r) => setTimeout(r, 250)); } return gs.filter((g) => !g.querySelector("tr.ze-zeile")).length; });
    if (!n) break; await a.ruhe(400, 4000);
  }
}
/** Dispo : la ligne (personne `wer`, horaire de plan `plan` p. ex. « 20:00–04:30 ») : valeurs, puces, boutons. */
export const zeZeile = (a, wer, plan) => a.page.evaluate(({ wer, plan }) => {
  const r = [...document.querySelectorAll("tr.ze-zeile")].find((r) => { const t = r.innerText.toUpperCase(); return t.includes(wer.toUpperCase()) && t.includes(plan); });
  if (!r) return null;
  const b = (ank) => { const k = r.querySelector(`[data-anker=${ank}]`); return k ? { text: k.innerText.trim(), zu: !!k.disabled, titel: k.title || "" } : null; };
  return { von: (r.querySelector("[data-anker=ze-ist-von]") || {}).value, bis: (r.querySelector("[data-anker=ze-ist-bis]") || {}).value,
    gemeldet: (r.querySelector("[data-anker=ze-ist-gemeldet]") || { innerText: "" }).innerText.replace(/\s+/g, " ").trim().slice(0, 60),
    speichern: b("ze-ist-speichern"), freigeben: b("ze-ist-freigeben"), abweichung: (r.querySelector(".ze-abw") || { innerText: "" }).innerText.trim(),
    praesenz: (r.querySelector("[data-anker=ze-praesenz-wahl]") || { innerText: "" }).innerText.replace(/\s+/g, " ").trim(), durch: (r.querySelector("[data-anker=ze-durch-wahl]") || { innerText: "" }).innerText.replace(/\s+/g, " ").trim() };
}, { wer, plan });
/** Dispo : agit dans la ligne. `was` = { von, bis } (remplit), "speichern" | "freigeben" (clic ×mal). */
export async function zeTun(a, wer, plan, was, mal = 1) {
  const r = a.page.locator("tr.ze-zeile").filter({ hasText: new RegExp(wer, "i") }).filter({ hasText: plan }).first();
  if (typeof was === "object") { await r.locator("[data-anker=ze-ist-von]").fill(was.von); await r.locator("[data-anker=ze-ist-bis]").fill(was.bis); return; }
  const k = r.locator(`[data-anker=ze-ist-${was}]`);
  await k.evaluate((x, mal) => { if (x.disabled) throw new Error("bouton fermé : " + x.title); for (let i = 0; i < mal; i++) x.click(); }, mal);
}
/** Base : l'Ist-Zeit de l'Einsatz (state:ist, clé <tag>_<bi>_<d>_<pi>) et le Zeitbefund de la même Schicht. */
export async function istStand(b, bi, d, pi) {
  const ist = await b.kv("state:ist"); const zb = await b.kv("state:zeitbefunde");
  const e = ist && ist.value ? ist.value[`${TAG}_${bi}_${d}_${pi}`] : null;
  const z = Object.values((zb && zb.value) || {}).filter((x) => x && x.ort && x.ort.weekTag === TAG && x.ort.bi === bi && x.ort.d === d && x.ort.pi === pi);
  return { istVersion: ist ? ist.version : null, ist: e ? { von: e.von, bis: e.bis, st: e.st, meldung: e.meldung ? e.meldung.von + "–" + e.meldung.bis : null } : null,
    zbVersion: zb ? zb.version : null, zbZeilen: z.length,
    zb: z.map((x) => ({ ist: x.ist ? { von: x.ist.von, bis: x.ist.bis, abgleich: x.ist.abgleich || null, meldung: x.ist.meldung ? x.ist.meldung.von + "–" + x.ist.meldung.bis : null } : null, korrekturen: (x.korrekturen || []).length, praesenz: x.praesenz ? x.praesenz.status : null, durch: x.durchfuehrung ? x.durchfuehrung.status : null })) };
}
