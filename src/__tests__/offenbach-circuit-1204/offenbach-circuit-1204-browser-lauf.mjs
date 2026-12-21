// ============================================================
//  M10-C2 (04.12.2026) · OFFENBACH — LE CIRCUIT ENTIER, À L'ÉCRAN, DANS CHROMIUM (un passage = une largeur).
//  Lancé par offenbach-circuit-1204-browser.test.js (un processus Node à part, comme rendu-lnp3.mjs), ou à la main :
//    node src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser-lauf.mjs --dist <app construite> --breite 1280 [--bilder <dossier>]
//  Écrit sur la sortie une ligne « ERGEBNIS {json} » : chaque étape { ok, … ce qui a été vu }. Le banc juge ; ce
//  script ne juge pas, il relève (une étape qui casse ne coupe pas les suivantes qui n'en dépendent pas).
//
//  Le circuit (bus travail/M3/OFFENBACH-LN-MAIL-1203.md, compléments 1–12) joué par les VRAIS rôles du monde :
//   ① chefin (Leitung) : lettre LN F / K / L enregistrée à l'écran (M volontairement plus tard : scénario B) ;
//      réglages LN-Versand (Absender + Testmail, zuständig, Empfänger, Versand aktiv) pour le projet F ;
//   ② le plan : 4 Kästen dans la semaine que le lundi envoie (Vorwoche), écrits par les vraies RPC du plan ;
//      einsatzleiter ouvre le plan → planFolger prépare les LN (modèle InfraGO Büro) avec numéro ;
//   ③ lnb (LN-Manager) : LN F ouvert → correction (Bearbeiten) → Freigabe refusée avant signature → signature
//      bureau sur le pad (zone ln_management) → Freigabe → numéro à l'écran et dans le PDF ;
//   ④ e-mail simulé (edge ln-mail : vrai kern.js, vrai SQL sous service_role, Microsoft de papier) : Vorschau
//      avec le vrai LN, « Jetzt versenden » → message standard + PDF ; Verlauf (liste « Versendet », badge du LN) ;
//   ⑤ chefin : LV & Lose → case « Nachtrag-Modell » → vues du Tracker (Cockpit, Alarm-Zentrale, Los, LV, …) ;
//   ⑥ scénario B : la lettre M enregistrée APRÈS la naissance du LN M — le LN reçoit-il un numéro ?
//  DONNÉES INVENTÉES (welt.mjs) ; réseau : tout ce qui n'est ni 127.0.0.1 ni le double est abandonné et compté.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { weltStarten, PROJEKTE, kasten, projektId, wochenTagVon } from "./offenbach-circuit-1204-browser-welt.mjs";
import { lnMailEdge, postausgang, K } from "./offenbach-circuit-1204-browser-edge.mjs";

const arg = (n, d = null) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const DIST = path.resolve(arg("dist"));
const BREITE = Number(arg("breite", "1280"));
const HOEHE = BREITE <= 500 ? 844 : 900;
const BILDER = arg("bilder");
const DUNKEL = process.argv.includes("--dunkel");   // porte visuelle : le même circuit en thème sombre
const PROTOKOLL = arg("protokoll");   // facultatif : journal détaillé (dumps) pour la mise au point
const t0 = Date.now();
const E = { breite: BREITE, schritte: {}, geometrie: [], bilder: [], protokoll: [] };
const log = (...a) => { const s = `[${((Date.now() - t0) / 1000).toFixed(1)}s] ` + a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "); E.protokoll.push(s.slice(0, 600)); if (PROTOKOLL) fs.appendFileSync(PROTOKOLL, s + "\n"); };
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const ADR = { absender: "ln-versand@example.com", an: "bauueberwacher@example.com", cc: "projektbuero@example.com" };   // adresses de papier (RFC 2606)

async function schritt(name, fn, ms = 90000) {
  const ta = Date.now();
  try {
    const r = await Promise.race([fn(), new Promise((_, n) => setTimeout(() => n(new Error("timeout " + ms + " ms")), ms))]);
    E.schritte[name] = { ok: true, ms: Date.now() - ta, ...(r && typeof r === "object" ? r : { wert: r }) };
  } catch (e) { E.schritte[name] = { ok: false, ms: Date.now() - ta, fehler: String((e && e.message) || e).slice(0, 500) }; }
  log(name, E.schritte[name]);
  return E.schritte[name];
}
const klick = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (!el) return false; el.scrollIntoView({ block: "center" }); el.click(); return true; }, sel);
const klickText = (page, text, { tags = "button,[role=button],[role=tab],a,summary,label", genau = false, wurzel = "body" } = {}) => page.evaluate(({ text, tags, genau, wurzel }) => {
  const w = document.querySelector(wurzel) || document.body;
  const t = (e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
  const alle = [...w.querySelectorAll(tags)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const el = alle.find((e) => (genau ? t(e) === text : t(e).includes(text)));
  if (el) { el.scrollIntoView({ block: "center" }); el.click(); return t(el).slice(0, 80); } return null; }, { text, tags, genau, wurzel });
const meldungen = (page) => page.evaluate(() => [...document.querySelectorAll(".toast,[role=status],[role=alert]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 6));
/** « Zur Unterschrift freigeben » ouvre une boîte de confirmation : « Jetzt freigeben ». */
async function freigebenMitBestaetigung(page) {
  await klick(page, '[data-anker="dokument.freigeben"]'); await warten(1200);
  const dialog = await page.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog],[role=alertdialog]")].find((e) => (e.innerText || "").includes("Jetzt freigeben")); return d ? (d.innerText || "").replace(/\s+/g, " ").slice(0, 300) : null; });
  if (dialog) { await klickText(page, "Jetzt freigeben", { genau: true }); await warten(3500); }
  const rest = await page.evaluate(() => [...document.querySelectorAll("[role=dialog],[role=alertdialog]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").slice(0, 300)));
  return { dialog, rest };
}
async function dialogeSchliessen(page) {
  for (let i = 0; i < 3; i++) { const t = await klickText(page, "Abbrechen", { genau: true, wurzel: "[role=dialog],[role=alertdialog]" }) || await klickText(page, "Schließen", { genau: true, wurzel: "[role=dialog],[role=alertdialog]" }) || await klickText(page, "OK", { genau: true, wurzel: "[role=dialog],[role=alertdialog]" }); if (!t) break; await warten(600); }
}
const text = (page, sel = "body") => page.evaluate((s) => { const e = document.querySelector(s); return e ? (e.innerText || "").replace(/\s+/g, " ").trim() : null; }, sel);
/** JosanWahl (liste maison) : ouvrir le bouton dont l'aria-label est donné, choisir l'option de valeur `wert`. */
async function wahl(page, label, wert) {
  const ok = await page.evaluate((l) => { const b = document.querySelector(`.jw-knopf[aria-label="${l}"]`) || [...document.querySelectorAll(".jw")].find((j) => (j.previousElementSibling && (j.previousElementSibling.innerText || "").includes(l)))?.querySelector(".jw-knopf"); if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true; }, label);
  if (!ok) return false;
  await warten(300);
  return page.evaluate((w) => { const o = [...document.querySelectorAll('[role=option]')].find((x) => x.getAttribute("data-wert") === w); if (!o) return false; o.click(); return true; }, wert);
}
async function bild(page, name) {
  // thème sombre DE L'APP : html[data-theme=dark] (bouton lune de la coquille ; même geste que les outils maTeamB1)
  if (DUNKEL) { try { await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark")); await warten(400); } catch { /* page fermée */ } }
  // porte visuelle : chaque écran capturé est aussi mesuré (E.visuell, relevé ; le banc ne juge que le débordement)
  try { const g = E.geometrie.length; await mass(page, name); E.visuell = (E.visuell || []).concat(E.geometrie.splice(g)); } catch { /* mesure facultative */ }
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  const f = path.join(BILDER, `c2-${name}-${BREITE}${DUNKEL ? "-dunkel" : ""}.png`);
  try { await page.screenshot({ path: f, fullPage: false }); E.bilder.push(f); } catch (e) { log("bild KO", name, String(e).slice(0, 120)); }
}
/** Géométrie de l'écran tel qu'il est : débordement horizontal, cibles d'action < 44 px (relevées, le banc juge). */
async function mass(page, schirm) {
  const m = await page.evaluate(() => {
    const sicht = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight * 3; };
    const klein = [...document.querySelectorAll("main button, main [role=button], main [role=tab], main input:not([type=hidden]), main select")]
      .filter(sicht).filter((e) => { const r = e.getBoundingClientRect(); return r.height < 44 && r.width < 44 * 6; })
      .map((e) => (e.getAttribute("data-anker") || e.getAttribute("aria-label") || (e.innerText || "").trim() || e.tagName).slice(0, 40));
    // porte visuelle (DESIGN-PROJEKTE-LN-1204, règles 1, 2, 9, 10) : relevé, pas jugé ici
    const dialoge = [...document.querySelectorAll("[role=dialog], dialog[open]")].filter(sicht);
    const wurzel = dialoge[dialoge.length - 1] || document.querySelector("main") || document.body;
    const mitText = [...wurzel.querySelectorAll("*")].filter(sicht).filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    const farbe = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ""); if (!m) return null; const v = m[1].split(",").map((x) => parseFloat(x)); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const grund = (e) => { for (let x = e; x; x = x.parentElement) { const c = farbe(getComputedStyle(x).backgroundColor); if (c && c.a > 0.5) return c; } return farbe(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 }; };
    const schwach = [];
    for (const e of mitText) { const cs = getComputedStyle(e); const c = farbe(cs.color); if (!c || c.a < 0.5) continue; const g = grund(e);
      const l1 = lum(c), l2 = lum(g); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const gross = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.6 && Number(cs.fontWeight) >= 700);
      if (k < (gross ? 3 : 4.5)) schwach.push(`${(e.innerText || "").trim().slice(0, 30)} (${k.toFixed(1)})`); }
    const gewichte = [...new Set(mitText.map((e) => getComputedStyle(e).fontWeight))].sort();
    const groessen = [...new Set(mitText.map((e) => getComputedStyle(e).fontSize))].sort((a, b) => parseFloat(a) - parseFloat(b));
    const links = mitText.filter((e) => e.getBoundingClientRect().left < -1).map((e) => (e.innerText || "").trim().slice(0, 30));
    const emoji = [...wurzel.querySelectorAll("button")].filter(sicht).map((b) => (b.innerText || "").trim()).filter((t) => /^[\u2190-\u2BFF\u{1F300}-\u{1FAFF}]/u.test(t)).map((t) => t.slice(0, 25));
    return { scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, klein: klein.length, kleinBeispiele: [...new Set(klein)].slice(0, 8),
      gewichte, groessen, kontrastSchwach: schwach.length, kontrastBeispiele: [...new Set(schwach)].slice(0, 6), linksAbgeschnitten: [...new Set(links)].slice(0, 5), emojiKnoepfe: [...new Set(emoji)].slice(0, 8) };
  });
  E.geometrie.push({ schirm, ...m });
  return m;
}
async function dump(page, name) {
  if (!PROTOKOLL) return;
  const d = await page.evaluate(() => {
    const sicht = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const t = (e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
    const main = document.querySelector("main") || document.body;
    return { url: location.pathname, anker: [...new Set([...main.querySelectorAll("[data-anker]")].filter(sicht).map((e) => e.getAttribute("data-anker")))].join(" ").slice(0, 2500),
      knoepfe: [...new Set([...main.querySelectorAll("button,[role=button],[role=tab],summary")].filter(sicht).map((e) => (e.disabled ? "⊘" : "") + t(e).slice(0, 40)))].join(" | ").slice(0, 2500),
      text: t(main).slice(0, 3000) };
  });
  fs.appendFileSync(PROTOKOLL, `--- DUMP ${name}\n${JSON.stringify(d, null, 1)}\n`);
}
const ohneNummer = (x) => !x || !x.lnNummer;

// ---------------------------------------------------------------- le monde
const plan0 = K.planNormal({});
const termin = K.letzterTermin({ ...plan0, pausiert: false }, new Date());
const periode = K.periodeFuer(termin.tag, plan0.periode);
const zielTag = wochenTagVon(new Date(periode.von + "T12:00:00")).tag;
E.periode = periode; E.zielTag = zielTag;
const post = postausgang();
const w = await weltStarten({ dist: DIST, edge: lnMailEdge({ post }), log: (s) => log("[welt]", s) });
/** Connexion par rôle ; un onglet Chromium qui tombe (« Target crashed ») est relancé UNE fois, et c'est noté. */
const anmelden0 = w.anmelden;
w.anmelden = async (drole, o) => { try { return await anmelden0(drole, o); } catch (e) { E.neustart = (E.neustart || []).concat(`${drole}: ${String(e && e.message || e).slice(0, 120)}`); return anmelden0(drole, o); } };
log("welt prête", w.tag, "cible", zielTag);
const P = Object.fromEntries(PROJEKTE.map((p) => [p.buchstabe, p]));
const alleDoks = async () => { const d = (await w.kvLesen("state:dokumente")) || []; return Array.isArray(d) ? d : []; };
const bueroLns = async () => (await alleDoks()).filter((x) => x && String(x.vorlage || "").startsWith("LNW") && PROJEKTE.some((p) => x.lnProjekt === projektId(p.pnr)));
/** La DERNIÈRE version (tête de chaîne) du LN d'un projet. */
const lnVon = async (b) => { const l = (await bueroLns()).filter((x) => x.lnProjekt === projektId(P[b].pnr)); const k = new Set(l.map((x) => x.vorgaenger).filter(Boolean)); return l.filter((x) => !k.has(x.id)).sort((a, c) => (c.version || 0) - (a.version || 0))[0] || null; };
const kurz = (x) => (x ? { id: x.id, version: x.version, vorlage: x.vorlage, lnNummer: x.lnNummer || null, variante: x.variante || null, lnProjekt: x.lnProjekt || null, zeitraum: x.zeitraum && x.zeitraum.label, unterschriften: (x.unterschriften || []).map((u) => u.zone), freigabe: (x.entscheidungen || []).filter((e) => /freigabe/.test(e.art || e.typ || "")).map((e) => e.art || e.typ) } : null);

/** Le menu se dessine après la connexion : attendre l'entrée voulue (20 s au plus), puis cliquer. */
async function menue(page, id) {
  const sel = `[data-anker="menue-eintrag-${id}"]`;
  for (let i = 0; i < 40 && !(await page.$(sel)); i++) await warten(500);
  if (!(await klick(page, sel))) throw new Error("entrée de menu absente : " + id);
  await warten(2500);
}
/** La barre de semaine (plan, module LN) jusqu'à la semaine cible. */
async function zurZielwoche(page) {
  const bar = '[data-anker="einsatzleiter-plan-semaine-naviguer"]';
  for (let i = 0; i < 4; i++) { const t = await text(page, bar); if (!t || t.includes(zielTag.slice(0, 5))) return t; await klickText(page, "‹", { genau: true, wurzel: bar }); await warten(2500); }
  return text(page, bar);
}
const sichtbar = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, sel);
async function projektOeffnen(page, p) {
  await menue(page, "projekte");
  if (await page.$('[data-anker="projekte.zurueck"]')) { await klick(page, '[data-anker="projekte.zurueck"]'); await warten(1000); }
  let r = null;
  for (let i = 0; i < 8 && !r; i++) { r = await klickText(page, p.titel, { tags: "[role=button],button" }); if (!r) await warten(1500); }
  await warten(2500);
  if (!r) throw new Error("projet introuvable dans la liste : " + p.titel);
  return r;
}
async function lnVersandOeffnen(page, scope) {
  await menue(page, "projekte");
  if (await page.$('[data-anker="projekte.zurueck"]')) { await klick(page, '[data-anker="projekte.zurueck"]'); await warten(1000); }
  for (let i = 0; i < 6 && !(await sichtbar(page, '[data-anker="ln-versand"]')); i++) { await klickText(page, "LN-Versand (E-Mail)"); await warten(2000); }
  if (!(await sichtbar(page, '[data-anker="ln-versand"]'))) { await dump(page, "ohne-ln-versand"); throw new Error("écran LN-Versand introuvable"); }
  if (scope) { const ok = await wahl(page, "Geltungsbereich", scope); await warten(1500); if (!ok) throw new Error("Geltungsbereich " + scope + " introuvable"); }
}
const reiter = async (page, name) => { const r = await klickText(page, name, { tags: "[role=tab]", genau: true, wurzel: '[data-anker="ln-versand"]' }); await warten(1200); return r; };

// ---------------------------------------------------------------- ① chefin : lettres F, K, L + réglages d'envoi
let s = await w.anmelden("chefin", { breite: BREITE, hoehe: HOEHE, dunkel: DUNKEL });
for (const b of ["F", "K", "L"]) {
  await schritt(`1-buchstabe-${b}`, async () => {
    await projektOeffnen(s.page, P[b]);
    const inp = s.page.locator('input[aria-label="LN-Buchstabe"]'); await inp.waitFor({ timeout: 10000 }); await inp.scrollIntoViewIfNeeded();
    const vorschlag = await inp.inputValue();
    const hinweis = await s.page.evaluate(() => { const e = document.querySelector('input[aria-label="LN-Buchstabe"]'); const c = e && e.closest("section,div.card,div"); return c ? (c.innerText || "").replace(/\s+/g, " ").slice(0, 300) : ""; });
    await inp.fill(b);
    const k = await klickText(s.page, "Buchstabe speichern"); await warten(2500);
    if (b === "F") { await bild(s.page, "01-buchstabe"); await mass(s.page, "projekt-detail"); await dump(s.page, "projekt-F"); }
    const gespeichert = ((await w.kvLesen("state:projekte")) || []).find((x) => x.id === projektId(P[b].pnr))?.ln_buchstabe || null;
    return { vorschlag, hinweis, knopf: k, gespeichert };
  });
}
await schritt("1-versand-einstellungen", async () => {
  await lnVersandOeffnen(s.page, null);
  await reiter(s.page, "Absender");
  await s.page.fill('input[aria-label="Neue Absender-Adresse"]', ADR.absender);
  await klickText(s.page, "Hinzufügen", { wurzel: '[data-anker="ln-versand"]' }); await warten(2000);
  const zeile = await s.page.$('[data-anker="ln-versand.absender"]');
  if (!zeile) throw new Error("Absender non ajouté");
  await klickText(s.page, "Testmail senden", { wurzel: '[data-anker="ln-versand.absender"]' }); await warten(2500);
  const absenderText = await text(s.page, '[data-anker="ln-versand.absender"]');
  // projet F : zuständig, Empfänger, Versand aktiv
  const okScope = await wahl(s.page, "Geltungsbereich", projektId(P.F.pnr)); await warten(1500);
  const zust = await s.page.evaluate((adr) => { const k = [...document.querySelectorAll('[data-anker="ln-versand"] .jw-knopf')]; return k.length; }, ADR.absender);
  // le 2e JosanWahl de l'onglet Absender = « Zuständig für den Versand » (le 1er = Geltungsbereich)
  await s.page.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="ln-versand"] .jw-knopf')]; if (k[1]) { k[1].scrollIntoView({ block: "center" }); k[1].click(); } });
  await warten(300);
  const zustOk = await s.page.evaluate((adr) => { const o = [...document.querySelectorAll("[role=option]")].find((x) => x.getAttribute("data-wert") === adr); if (!o) return false; o.click(); return true; }, ADR.absender);
  await warten(1800);
  await reiter(s.page, "Empfänger");
  await s.page.fill('textarea[aria-label="An (To)"]', ADR.an); await s.page.fill('textarea[aria-label="CC"]', ADR.cc);
  await klickText(s.page, "Speichern", { wurzel: '[data-anker="ln-versand"]', genau: true }); await warten(1800);
  await reiter(s.page, "Standardnachricht");
  const nachrichtVorschau = await text(s.page, '[data-anker="ln-versand.vorschau"]');
  await reiter(s.page, "Zeitplan");
  const box = await s.page.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="ln-versand"] label.lnv-check')].find((x) => (x.innerText || "").includes("Versand für dieses Projekt aktiv")); if (!l) return false; const i = l.querySelector("input"); if (!i.checked) i.click(); return true; });
  await warten(300);
  await klickText(s.page, "Speichern", { wurzel: '[data-anker="ln-versand"]', genau: true }); await warten(1800);
  const meldung = await meldungen(s.page);
  await bild(s.page, "02-versand-einstellungen"); await mass(s.page, "ln-versand-zeitplan");
  const einst = await w.sqlLesen("select projekt_key, zustaendig, an, cc, aktiv from public.ln_mail_einstellungen order by projekt_key");
  const abs = await w.sqlLesen("select adresse, testmail_status from public.ln_mail_absender");
  const fehlerRufe = w.rufe.filter((r) => r.wer === "chefin" && /ln_mail_einstellungen/.test(r.name || "") && r.fehler).map((r) => r.fehler.slice(0, 200));
  return { okScope, zust, zustOk, box, meldung, fehlerRufe, absenderText, nachrichtVorschau: (nachrichtVorschau || "").slice(0, 400), einst, abs };
});
// La cause du refus, prouvée en SQL sous l'identité de la Leitung (RLS et droits de colonne actifs) :
//  (a) l'upsert tel que PostgREST le forme (toutes les colonnes envoyées, projekt_key compris, dans DO UPDATE SET) ;
//  (b) le même sans projekt_key dans le SET. Puis CONTOURNEMENT DU BANC (pas de l'app) : (b) pose la ligne du projet,
//  pour que la suite du circuit (Vorschau, envoi, Verlauf) soit jugée. Le ① reste rouge sur ce que l'écran a fait.
await schritt("1-versand-einstellungen-ursache", async () => {
  const pk = projektId(P.F.pnr);
  const wie = (set) => `insert into public.ln_mail_einstellungen (projekt_key, aktiv, zustaendig, an, cc) values ($1, true, $2, $3::text[], $4::text[])
    on conflict (projekt_key) do update set ${set} returning projekt_key`;
  const werte = [pk, ADR.absender, [ADR.an], [ADR.cc]];
  const a = await w.sqlAls("chefin", wie("projekt_key = excluded.projekt_key, aktiv = excluded.aktiv, zustaendig = excluded.zustaendig, an = excluded.an, cc = excluded.cc"), werte);
  const bb = await w.sqlAls("chefin", wie("aktiv = excluded.aktiv, zustaendig = excluded.zustaendig, an = excluded.an, cc = excluded.cc"), werte);
  const einst = await w.sqlLesen("select projekt_key, zustaendig, an, cc, aktiv from public.ln_mail_einstellungen order by projekt_key");
  return { wiePostgrest: a, ohneSchluessel: bb, umgangen: true, einst };
});
E.chefinKonsole1 = s.konsole.filter((x) => !x.startsWith("[planFolger]")).slice(0, 10);
E.planFolgerChefin = s.konsole.filter((x) => x.startsWith("[planFolger]"));
await s.ctx.close();

// ---------------------------------------------------------------- ② le plan → LN préparés
//  ②a le Kasten K est planifié, puis l'Einsatzleitung ouvre l'app : planFolger tourne sur SON appareil (cas de la prod :
//      l'EL planifie, la dérivation suit l'écriture du plan sur cet appareil).
await schritt("2-plan-schreiben-K", async () => { const wo = await w.planSchreiben([kasten(P.K, { nr: 1 })], zielTag); return { bloecke: wo.blocks.length }; });
s = await w.anmelden("einsatzleiter", { breite: BREITE, hoehe: HOEHE, dunkel: DUNKEL });
await schritt("2-plan-el", async () => {
  let pf = [];
  for (let i = 0; i < 60; i++) { pf = s.konsole.filter((x) => x.startsWith("[planFolger]")); if (pf.length) break; await warten(1000); }
  await warten(4000);
  await menue(s.page, "plan");
  const woche = await zurZielwoche(s.page);
  const planText = (await text(s.page, "main")) || "";
  await bild(s.page, "03-plan"); await mass(s.page, "plan");
  return { planFolger: pf, woche, kSichtbar: planText.includes(P.K.titel) || planText.includes(P.K.pnr), ln: kurz(await lnVon("K")),
    nummerRufe: w.rufe.filter((r) => r.wer === "einsatzleiter" && r.name === "ln_nummer_ziehen").map((r) => r.fehler || "ok") };
});
E.elKonsole = s.konsole.filter((x) => !x.startsWith("[planFolger]")).slice(0, 10);
await s.ctx.close();
//  ②b les Kästen F, L, M, puis la Leitung (droit schreiben.ln) ouvre l'app : planFolger tourne sur son appareil.
await schritt("2-plan-schreiben-FLM", async () => { const wo = await w.planSchreiben([kasten(P.F, { nr: 0 }), kasten(P.L, { nr: 2 }), kasten(P.M, { nr: 3 })], zielTag); return { bloecke: wo.blocks.length }; });
s = await w.anmelden("chefin", { breite: BREITE, hoehe: HOEHE, dunkel: DUNKEL });
await schritt("2-plan-leitung", async () => {
  let pf = [];
  for (let i = 0; i < 60; i++) { pf = s.konsole.filter((x) => x.startsWith("[planFolger]")); if (pf.length) break; await warten(1000); }
  await warten(5000);
  const lns = await Promise.all(["F", "K", "L", "M"].map(async (b) => [b, kurz(await lnVon(b))]));
  return { planFolger: pf, lns: Object.fromEntries(lns), nummerRufe: w.rufe.filter((r) => r.wer === "chefin" && r.name === "ln_nummer_ziehen").map((r) => r.fehler || "ok") };
});
await s.ctx.close();

// ---------------------------------------------------------------- ③ lnb : ouvrir le LN F, corriger, signer, libérer
s = await w.anmelden("lnb", { breite: BREITE, hoehe: HOEHE, dunkel: DUNKEL });
for (let i = 0; i < 40 && !(await s.page.$('[data-anker="menue-eintrag-ln"]')); i++) await warten(500);
E.lnbMenue = await s.page.evaluate(() => [...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map((e) => e.getAttribute("data-anker").slice(14)));
const lnF0 = await lnVon("F");
/** Le LN-Manager ouvre le LN préparé du projet F : LN › Woche › LNW-Vorbereitung › semaine cible › Baustelle › « Öffnen ». */
async function lnFOeffnen(page) {
  await menue(page, "ln"); await warten(1500);
  for (let i = 0; i < 10 && !(await page.$('[data-anker="ln.bereich-woche"]')); i++) await warten(500);
  await klick(page, '[data-anker="ln.bereich-woche"]'); await warten(2000);
  await klickText(page, "LNW-Vorbereitung", { tags: "button,[role=tab]" }); await warten(2500);
  const woche = await zurZielwoche(page);
  for (let i = 0; i < 10 && !(await page.$('[data-anker="lnw.baustelle-waehlen"]')); i++) await warten(500);
  const knopf = await page.evaluate(() => { const e = document.querySelector('[data-anker="lnw.baustelle-waehlen"]'); const k = e && (e.classList.contains("jw-knopf") ? e : e.querySelector(".jw-knopf")); if (!k) return false; k.scrollIntoView({ block: "center" }); k.click(); return true; });
  await warten(600);
  const option = await page.evaluate((titel) => { const o = [...document.querySelectorAll("[role=option]")]; const t = (e) => (e.innerText || "").replace(/\s+/g, " ").trim(); const h = o.find((x) => t(x).includes(titel)); if (!h) return { optionen: o.map(t).slice(0, 8) }; h.click(); return { gewaehlt: t(h) }; }, P.F.titel);
  await warten(3000);
  const oeffnen = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid^="lnwv-oeffnen-"]')]; if (!b.length) return 0; b[0].scrollIntoView({ block: "center" }); b[0].click(); return b.length; });
  await warten(4000);
  const g = { woche, knopf, option, oeffnen };
  if (!(await page.$('[data-anker="dokument.schirm"]'))) { await dump(page, "lnw-vorbereitung"); throw new Error("LN F non ouvert : " + JSON.stringify(g).slice(0, 500)); }
  return g;
}
await schritt("3-ln-oeffnen", async () => {
  const g = await lnFOeffnen(s.page);
  const kopf = await text(s.page, '[data-anker="dokument.kopf"]');
  await bild(s.page, "04-ln-vorbereitet"); await mass(s.page, "dokument");
  await dump(s.page, "dokument-F");
  const zonen = await s.page.evaluate(() => [...document.querySelectorAll('[data-anker="dokument.unterschrift-zone"]')].map((z) => ({ zone: z.getAttribute("data-zone"), text: (z.innerText || "").replace(/\s+/g, " ").slice(0, 140) })));
  return { ...g, kopf: (kopf || "").slice(0, 300), nummerImKopf: !!(lnF0 && lnF0.lnNummer && (kopf || "").includes(lnF0.lnNummer)), zonen, ln: kurz(lnF0) };
});
await schritt("3-korrektur", async () => {
  if (!(await klick(s.page, '[data-anker="dokument.bearbeiten"]'))) throw new Error("bouton Bearbeiten absent");
  await warten(1500);
  await s.page.evaluate(() => { const su = document.querySelector('[data-anker="lnw-bearbeiten.tabelle-oeffnen"]'); const d = su && su.closest("details"); if (d) d.open = true; }); await warten(800);
  const ziel = await s.page.evaluate(() => {
    const z = [...document.querySelectorAll('[data-anker="lnw-bearbeiten.zelle"]')];
    const e = z.find((x) => /Bemerk/i.test(x.getAttribute("aria-label") || "")) || z[0];
    return e ? e.getAttribute("aria-label") : null; });
  if (!ziel) throw new Error("aucune cellule à corriger");
  const zelle = s.page.locator(`[data-anker="lnw-bearbeiten.zelle"][aria-label="${ziel}"]`).first();
  await zelle.scrollIntoViewIfNeeded(); await zelle.fill("Korrektur Banc C2");
  await bild(s.page, "05-korrektur");
  const vor = kurz(await lnVon("F"));
  await klick(s.page, '[data-anker="lnw-bearbeiten.speichern"]'); await warten(3500);
  const refus = await text(s.page, '[data-anker="lnw-bearbeiten.refus"]');
  const nach = await lnVon("F");
  const zellWert = JSON.stringify(nach && nach.tabellen || "").includes("Korrektur Banc C2");
  return { zelle: ziel, vor, nach: kurz(nach), zellWert, refus };
});
const entsch = (ln) => ((ln && ln.entscheidungen) || []).map((e) => ({ art: e.art || e.typ || null, version: e.version ?? null, dateiId: (e.nachher && e.nachher.dateiId) || null }));
// La règle d'or (OF-1, projektBuero.js#bueroFreigabeRefus, clé ln:projekt_buero_1203 AN) : un LN Büro ne se libère
// qu'APRÈS la signature du bureau. On ESSAIE la Freigabe avant de signer (« Zur Unterschrift freigeben » → « Jetzt
// freigeben ») et on relève ce que l'app en fait ; puis signature au pad ; puis la Freigabe (si elle n'est pas déjà là).
async function freigabeVersuch(name) {
  const knopf = await s.page.evaluate(() => { const e = document.querySelector('[data-anker="dokument.freigeben"]'); return e ? { da: true, disabled: e.disabled, title: e.getAttribute("title"), text: (e.innerText || "").trim() } : { da: false }; });
  const vor = await lnVon("F");
  if (!knopf.da || knopf.disabled) return { knopf, ln: kurz(vor), entscheidungen: entsch(vor) };
  const f = await freigebenMitBestaetigung(s.page);
  const refus = await text(s.page, '[data-anker="dokument.refus"]');
  const ln = await lnVon("F");
  const badge = await text(s.page, '[data-anker="ln.versand-badge"]');
  await bild(s.page, name);
  const meld = await meldungen(s.page);
  await dialogeSchliessen(s.page);
  const e = entsch(ln); const letzte = e[e.length - 1] || null;
  const sql = await w.sqlLesen("select dok_id, version, nummer, freigegeben, datei_id from public.ln_mail_lns('2000-01-01', '2100-01-01') where dok_id = $1", [ln && ln.id]);
  return { knopf, ...f, refus, meldungen: meld, ln: kurz(ln), unterschriftenVor: kurz(vor).unterschriften, entscheidungen: e, letzte, badge, lnMail: sql[0] || null };
}
await schritt("3-freigabe-vor-unterschrift", () => freigabeVersuch("06-freigabe-vor-unterschrift"));
await schritt("3-unterschrift-pad", async () => {
  const zone = '[data-anker="dokument.unterschrift-zone"][data-zone="ln_management"]';
  if (!(await s.page.$(zone))) throw new Error("zone ln_management absente");
  if (!(await klick(s.page, `${zone} [data-anker="dokument.unterschrift-oeffnen"]`))) throw new Error("« In der App unterschreiben » absent : " + (await text(s.page, zone)));
  await warten(2000);
  if (!(await s.page.$('[data-anker="dokument.unterschrift-pad"] canvas'))) { await dump(s.page, "ohne-pad"); throw new Error("pad absent après « In der App unterschreiben » : " + JSON.stringify({ zone: await text(s.page, zone), meldungen: await meldungen(s.page), refus: await text(s.page, '[data-anker="dokument.refus"]') }).slice(0, 500)); }
  const canvas = s.page.locator('[data-anker="dokument.unterschrift-pad"] canvas').first();
  await canvas.scrollIntoViewIfNeeded(); await warten(300);
  const bb = await canvas.boundingBox(); if (!bb) throw new Error("pad sans canvas");
  await s.page.mouse.move(bb.x + bb.width * 0.15, bb.y + bb.height * 0.6); await s.page.mouse.down();
  for (let i = 1; i <= 12; i++) await s.page.mouse.move(bb.x + bb.width * (0.15 + i * 0.05), bb.y + bb.height * (0.6 - 0.25 * Math.sin(i / 2)), { steps: 3 });
  await s.page.mouse.up(); await warten(400);
  await bild(s.page, "07-pad");
  await klick(s.page, '[data-anker="dokument.unterschrift-speichern"]'); await warten(3500);
  const fehler = await text(s.page, '[data-anker="dokument.unterschrift-fehler"]');
  const zoneText = await text(s.page, zone);
  const ln = await lnVon("F");
  const badge = await text(s.page, '[data-anker="ln.versand-badge"]');
  const sql = await w.sqlLesen("select dok_id, version, nummer, freigegeben, datei_id from public.ln_mail_lns('2000-01-01', '2100-01-01') where dok_id = $1", [ln && ln.id]);
  return { fehler, zoneText: (zoneText || "").slice(0, 200), ln: kurz(ln), entscheidungen: entsch(ln), badge, lnMail: sql[0] || null,
    signiert: !!(ln && (ln.unterschriften || []).some((u) => u.zone === "ln_management")) };
});
await schritt("3-freigabe", async () => {
  const ln = await lnVon("F");
  const sql = await w.sqlLesen("select freigegeben from public.ln_mail_lns('2000-01-01', '2100-01-01') where dok_id = $1", [ln && ln.id]);
  if (sql[0] && sql[0].freigegeben) { const e = entsch(ln); return { schon: true, ln: kurz(ln), entscheidungen: e, letzte: e[e.length - 1] || null, lnMail: sql[0] }; }
  return { schon: false, ...(await freigabeVersuch("08-freigabe")) };
});
await schritt("3-nummer-pdf", async () => {
  const ln = await lnVon("F");
  const nr = ln && ln.lnNummer;
  const ents = (ln && ln.entscheidungen) || [];
  const dateiId = [...ents].reverse().map((e) => e.nachher && e.nachher.dateiId).find(Boolean) || null;
  let pdf = null;
  if (dateiId) {
    const o = await w.kvLesen("file:" + dateiId);
    const b64 = o && typeof o.data === "string" ? o.data.replace(/^data:[^,]*,/, "") : null;
    if (b64) { const buf = Buffer.from(b64, "base64"); const roh = buf.toString("latin1"); const hex = nr ? Buffer.from(nr, "latin1").toString("hex").toUpperCase() : "";
      // les flux du PDF sont comprimés (Flate) : les déplier avant de chercher le numéro et la correction
      let flach = roh; let stroeme = 0;
      for (const m of roh.matchAll(/stream\r?\n/g)) { const a = m.index + m[0].length; const z = roh.indexOf("endstream", a); if (z < 0) continue;
        try { flach += "\n" + zlib.inflateSync(Buffer.from(roh.slice(a, z), "latin1")).toString("latin1"); stroeme++; } catch { /* flux non Flate */ } }
      pdf = { kopf: roh.slice(0, 5), bytes: buf.length, stroeme, nummerKlar: !!(nr && flach.includes(nr)), nummerHex: !!(hex && flach.toUpperCase().includes(hex)),
        korrektur: flach.includes("Korrektur Banc C2") }; }
  }
  let ansicht = null;
  if (await klick(s.page, '[data-anker="dokument.pdf-ansehen"]')) { await warten(5000); ansicht = { offen: !!(await s.page.$('[data-anker="dokument.pdf-ansicht"]')) }; await klick(s.page, '[data-anker="dokument.pdf-ansicht.schliessen"]'); await warten(800); }
  const imSchirm = nr ? ((await text(s.page, '[data-anker="dokument.schirm"]')) || "").includes(nr) : false;
  return { nummer: nr || null, format: !!(nr && /^[FKLM]-\d{4}-\d{4}$/.test(nr)), jahr: nr ? nr.slice(2, 6) : null, imSchirm, dateiId, pdf, ansicht };
});
E.lnbKonsole = s.konsole.filter((x) => !x.startsWith("[planFolger]")).slice(0, 12);
E.lnbFremd = s.fremd.slice();
// le LN-Manager atteint-il l'écran LN-Versand (Vorschau, « Jetzt versenden », « Erneut senden ») ?
await schritt("4-lnb-erreicht-versand", async () => {
  const menue = E.lnbMenue;
  let erreicht = false;
  try { await lnVersandOeffnen(s.page, null); erreicht = true; } catch { erreicht = false; }
  return { projekteImMenue: menue.includes("projekte"), erreicht };
});
await s.ctx.close();

// ---------------------------------------------------------------- ④ e-mail (simulé) : Vorschau, versenden, Verlauf
s = await w.anmelden("chefin", { breite: BREITE, hoehe: HOEHE, dunkel: DUNKEL });
await schritt("4-vorschau", async () => {
  await lnVersandOeffnen(s.page, projektId(P.F.pnr));
  await reiter(s.page, "Standardnachricht");
  await klickText(s.page, "Vorschau mit echtem LN", { wurzel: '[data-anker="ln-versand"]' }); await warten(3500);
  const v = await s.page.evaluate(() => [...document.querySelectorAll('[data-anker="ln-versand"] .lnv-vorschau')].map((e) => (e.innerText || "").trim()));
  await bild(s.page, "09-vorschau"); await mass(s.page, "ln-versand-vorschau");
  const r = w.rufe.filter((x) => x.art === "edge" && x.body && x.body.aktion === "vorschau").slice(-1)[0] || null;
  return { vorschauen: v.map((x) => x.slice(0, 600)), aufruf: r ? r.body : null };
});
await schritt("4-versenden", async () => {
  const vor = post.gesendet.length;
  await reiter(s.page, "Verlauf");
  await klickText(s.page, "Jetzt versenden (nur freigegebene)", { wurzel: '[data-anker="ln-versand"]' }); await warten(5000);
  const fehler = await text(s.page, '[data-anker="ln-versand"] [role=alert]');
  const neu = post.gesendet.slice(vor).filter((m) => /\[LN /.test(m.betreff || ""));
  const verlauf = await s.page.evaluate(() => [...document.querySelectorAll('[data-anker="ln-versand.verlauf"]')].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
  await bild(s.page, "10-versendet"); await mass(s.page, "ln-versand-verlauf");
  const m = neu[0] || null;
  return { fehler, anzahl: neu.length, mail: m ? { absender: m.absender, betreff: m.betreff, text: m.text, an: m.an, cc: m.cc, bcc: m.bcc, anhaenge: m.anhaenge, marke: m.marke } : null,
    alleBetreffs: post.gesendet.map((x) => x.betreff), verlauf, versandDb: await w.sqlLesen("select status, art, empfaenger_anzahl, periode_schluessel from public.ln_mail_versand") };
});
await schritt("4-zweites-versenden", async () => {   // idempotence : rien de neuf ne part
  const vor = post.gesendet.length;
  await klickText(s.page, "Jetzt versenden (nur freigegebene)", { wurzel: '[data-anker="ln-versand"]' }); await warten(4000);
  return { neu: post.gesendet.length - vor, meldung: await text(s.page, '[data-anker="ln-versand"] [role=alert]') };
});
await schritt("4-verlauf-app", async () => {
  // le Verlauf de l'app (chefin) : une trace « LN per E-Mail versendet » ?
  await menue(s.page, "verlauf"); await warten(1500);
  const t = (await text(s.page, "main")) || "";
  await bild(s.page, "11-verlauf-app");
  return { erwaehnt: /E-Mail versendet|per E-Mail|LN-Versand/i.test(t), nummer: t.includes("F-2026"), auszug: t.slice(0, 500) };
});

// ---------------------------------------------------------------- ⑤ chefin : Nachtrag-Tracker et LV & Lose
await schritt("5-lv-lose", async () => {
  await projektOeffnen(s.page, P.F);
  const r = await klickText(s.page, "LV & Lose"); await warten(2500);
  const vor = await s.page.evaluate(() => { const b = document.querySelector('[data-testid="nm-schalter-box"]'); return b ? { da: true, checked: b.checked, disabled: b.disabled } : { da: false }; });
  if (!vor.da) throw new Error("case Nachtrag-Modell absente (LV & Lose : " + r + ")");
  if (!vor.checked) { await s.page.evaluate(() => { const b = document.querySelector('[data-testid="nm-schalter-box"]'); b.scrollIntoView({ block: "center" }); b.click(); }); await warten(3000); }
  const ansichten = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="nm-ansichten"]'); return e ? [...e.querySelectorAll("button,[role=tab]")].map((b) => (b.innerText || "").trim()) : null; });
  const gespeichert = ((await w.kvLesen("state:projekte")) || []).find((x) => x.id === projektId(P.F.pnr))?.nachtragModell ?? null;
  await bild(s.page, "12-nachtrag-cockpit"); await mass(s.page, "nachtrag-cockpit");
  const cockpit = (await text(s.page, '[data-testid="nachtrag-modell"]')) || "";
  const sicht = {};
  for (const v of ["Alarm-Zentrale", "LV"]) { await klickText(s.page, v, { genau: true, wurzel: '[data-testid="nm-ansichten"]' }); await warten(1500); sicht[v] = ((await text(s.page, '[data-testid="nachtrag-modell"]')) || "").slice(0, 2500); }
  const positionen = ["01.01.0010", "01.02.0050", "03.02.0030"].filter((x) => sicht.LV.includes(x)).length;
  const losKnopf = ansichten && ansichten.find((x) => /^Los /.test(x));
  if (losKnopf) { await klickText(s.page, losKnopf, { genau: true, wurzel: '[data-testid="nm-ansichten"]' }); await warten(1500); }
  const los = ((await text(s.page, '[data-testid="nachtrag-modell"]')) || "");
  await bild(s.page, "13-los"); await mass(s.page, "nachtrag-los");
  const nr = (await lnVon("F") || {}).lnNummer || "F-";
  return { vor, ansichten, gespeichert, cockpit: cockpit.slice(0, 600), alarm: sicht["Alarm-Zentrale"].slice(0, 400), positionen, losKnopf, lnImLos: los.includes(nr), losAuszug: los.slice(0, 600),
    abrufe: ((await w.kvLesen("state:projekte")) || []).find((x) => x.id === projektId(P.F.pnr))?.lose?.[0]?.abrufe?.length ?? null };
});

// ---------------------------------------------------------------- ⑥ scénario B : lettre M après la naissance du LN M
await schritt("6-buchstabe-M-spaet", async () => {
  await projektOeffnen(s.page, P.M);
  const inp = s.page.locator('input[aria-label="LN-Buchstabe"]'); await inp.waitFor({ timeout: 10000 }); await inp.fill("M");
  await klickText(s.page, "Buchstabe speichern"); await warten(2500);
  return { gespeichert: ((await w.kvLesen("state:projekte")) || []).find((x) => x.id === projektId(P.M.pnr))?.ln_buchstabe || null, lnVorher: kurz(await lnVon("M")) };
});
E.chefinKonsole2 = s.konsole.filter((x) => !x.startsWith("[planFolger]")).slice(0, 10);
await s.ctx.close();
s = await w.anmelden("einsatzleiter", { breite: BREITE, hoehe: HOEHE, dunkel: DUNKEL });
await schritt("6-nummer-nachgeholt", async () => {
  let pf = []; for (let i = 0; i < 45; i++) { pf = s.konsole.filter((x) => x.startsWith("[planFolger]")); if (pf.length) break; await warten(1000); }
  await warten(5000);
  const m = await lnVon("M");
  return { planFolger: pf, ln: kurz(m), ohneNummer: ohneNummer(m), k: kurz(await lnVon("K")) };
});
await s.ctx.close();
// ---------------------------------------------------------------- le LN après l'envoi : badge d'envoi et Verlauf du document (lnb)
s = await w.anmelden("lnb", { breite: BREITE, hoehe: HOEHE, dunkel: DUNKEL });
await schritt("4-badge-nach-versand", async () => {
  await lnFOeffnen(s.page);
  const badge = await text(s.page, '[data-anker="ln.versand-badge"]');
  const verlauf = (await text(s.page, '[data-anker="dokument.verlauf"]')) || "";
  await bild(s.page, "14-ln-nach-versand");
  return { badge, verlaufErwaehnt: /E-Mail|versendet/i.test(verlauf), verlauf: verlauf.slice(0, 400) };
});
await s.ctx.close();

E.fremdAlle = [...new Set(w.fremdAlle)];
E.rufeFehler = w.rufe.filter((r) => r.fehler).map((r) => `${r.wer}:${r.name} ${r.fehler.slice(0, 160)}`).slice(0, 20);
E.rufeNamen = [...new Set(w.rufe.map((r) => `${r.wer}:${r.art}:${r.name}${r.body && r.body.aktion ? ":" + r.body.aktion : ""}`))];
E.dauer = Math.round((Date.now() - t0) / 1000);
await w.schliessen();
process.stdout.write("ERGEBNIS " + JSON.stringify(E) + "\n");
process.exit(0);
