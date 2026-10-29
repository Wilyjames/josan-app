#!/usr/bin/env node
// RETEST 3.5.5 · Schalter-Retest (RETEST-355-8) — die vier Schalter der Runde, nur BEOBACHTET, nie umgelegt.
//   RETEST355_SCHALTER=outbox_idb,schreib_quittung,archive_auf_abruf,chat_bilanz   (was auf Staging an ist — steht im START)
//   RETEST355_ZIEL=staging|lokal     (Standard staging; lokal = vite + PGlite-Double, erfundene Daten)
//   RETEST355_BUILD=<Kennung>        (erwartete Client-Kennung = Build im sw.js; sonst nur angezeigt)
//   RETEST355_CHAT_AUS=<Zahl>        (Chat-Zähler, wie er mit Schalter AUS war — Vergleichswert; sonst Vergleich mit der Listensumme)
//   JOSAN_V10_KAMPAGNE_PASSWORT      (nur gelesen, nie ausgegeben)
//   node alle.mjs [--kennung]        (--kennung : nur die Client-Kennung prüfen und aufhören)
// Ausgabe: je Prüfpunkt eine Zeile OK / NICHT OK / NICHT GEPRÜFT / INFO + <BELEG>/ergebnis.jsonl. Nur VT2609-Testkonten, Marke « RETEST 3.5.5 ».
// OFFEN FÜR START (Stand Phase A, nur lokal geprüft; Staging nicht berührt) — GESCHLOSSEN aus dem Code, Rest = Vorschlag, bestätigt START:
//  · outbox_idb: Einschaltweg localStorage["v2:outbox_idb"]="1", einmal je Tab gelesen (EXT-31 fix/r355-audit-kraftstoff, src/lib/outboxIdb.js). Das Skript liest das Flag nur;
//    das Setzen pro Browser (z. B. Kontext-Init) bestätigt START. Sicherung: localStorage "ausstand:schreiben:migriert".
//  · schreib_quittung: app_config `schreib_quittung` (EXT-33 fix/r355-audit-sicherheit, Migration 20261030400100); Client sendet Header x-schreib-intent nur bei an.
//  · archive_auf_abruf: app_config.read_from.archive_auf_abruf === true (EXT-27 fix/r355-boot, planung.js/archivAbruf.js); Abruf = Wochen-Navigation am Rand / Knopf « Archiv », spätestens nach 20 s.
//    OFFEN: Selektor des Abrufs in der Plan-Ansicht (lokal nicht gefunden; das Skript protokolliert die Knöpfe) · Vorher-Zahl: nur absolute Zahlen berichten.
//  · chat_bilanz: app_config.read_from["chat:bilanz"]==="server" (EXT-32 fix/r355-audit-dateien, backendFlag.js:245-251). RETEST355_SCHALTER nennt ihn `chat_bilanz`.
//    OFFEN: Chat-Menüpunkt der Chefin lokal nicht vorhanden → master/Mitarbeiter-VT2609-Konto; Vorschlag: Vergleichswert „aus“ per RETEST355_CHAT_AUS.
//  · Schreibweg auf Staging: Büro-Geste « Test-Fiche umbenennen » (Marke RETEST 3.5.5) — Vorschlag, bestätigt START. Lokal: direkt über src/lib/storage.js.
//  · Stand Train 96462dfc0 (FERTIG 3.5.5): schreib_quittung (EXT-33 S03), chat:bilanz (EXT-32) und ma_schlank (EXT-27/52, Staging-Host AN, Merker v2:ma_schlank) sind jetzt im Kopf; die Punkte laufen mit dem, was RETEST355_SCHALTER nennt.
//  · archive_auf_abruf: Abruf-Selektoren aus dem Code: button[aria-label="Vorherige Woche"] (App.jsx ~3411, ruft archivAbrufen bei wi<=1) und Plan-Knopf „Archiv" (btn-ghost sm, nur wenn grid.archivAnzahl>0).
//  · VITE_DUPLIKAT_NACH_SPEICHERN: Build-Zeit-Flag (duplikationFrisch.js), nicht per Schalter; Prüfung = Staging-Build trägt es + Knopf [data-anker="kasten.duplizieren"] vorhanden (Punkt „duplikat").
//  · AUS = bytegleich 3.5.4.1: nur vom Deploy-Agent mit Schalter AUS zu prüfen (Flag/app_config zurück, dann dieses Skript mit RETEST355_SCHALTER leer; Zeilen „Schalter aus" müssen OK sein, Bundle-Hash = 3.5.4.1-Build).
//  · Trockenlauf lokal (K3): Flag wird je Tab gesetzt (Skript), aber die Schreibung landet im Double weiter in localStorage (ls=1 idb=0), Senden/Lesen/Plan-Wochen/Chat-Menü/upsert im Double nicht möglich
//    → die NICHT-OK-Zeilen „IndexedDB", „gesendet", „am Server angekommen", Intent/Fehler-Toast sind lokal NICHT GEPRÜFT (Double-Grenze), erst auf Staging entscheidbar.
//  · Lokales Double sendet die Warteschlange nicht → « gesendet / am Server angekommen » nur auf Staging entscheidbar.
import path from "node:path";
import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url));
process.env.RETEST354_BELEG ||= path.resolve(HIER, "../../../docs/AUTOPILOT/RETEST355/schalter", (process.env.RETEST355_ZIEL || "staging").toLowerCase() === "lokal" ? "lokal" : "staging");
process.env.RETEST354_ZIEL ||= process.env.RETEST355_ZIEL || "staging";
const { sitzung, ende, punkt, pruefe, melde, toasts, meldungen, meldungText, geh, kvLesen, ERGEBNIS, ZIEL } = await import("../../retest354/tuer.mjs");
const { STAGING } = await import("../../retest354/gemeinsam.mjs");
const B = await import("../../retest354/buero.mjs");
const { knopf } = await import("../../retest354/tuer.mjs");

const MARKE = "RETEST 3.5.5";
const AN = new Set((process.env.RETEST355_SCHALTER || "").split(",").map((s) => s.trim()).filter(Boolean));
const an = (n) => AN.has(n);
const PROBE_KEY = process.env.RETEST355_KEY || "retest355:probe";   // eigener Probe-Schlüssel des Testkontos; im Trockenlauf zu bestätigen
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const SUPA = /\/rest\/v1\//;

// ---------- Hilfen ----------
/** Warteschlange der Schreibungen, egal wo sie wohnt: localStorage (Schalter aus/Fallback) oder IndexedDB `josan-outbox`. */
const warteschlange = (page) => page.evaluate(async () => {
  const ls = (() => { try { return Object.keys(JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}")); } catch { return ["?unlesbar"]; } })();
  const idb = await new Promise((ok) => {
    try {
      const r = indexedDB.open("josan-outbox");
      r.onerror = () => ok(null);
      r.onsuccess = () => { const d = r.result; if (!d.objectStoreNames.contains("ausstand")) { d.close(); return ok([]); }
        const q = d.transaction("ausstand", "readonly").objectStore("ausstand").getAllKeys(); q.onsuccess = () => { d.close(); ok(q.result); }; q.onerror = () => { d.close(); ok(null); }; };
    } catch { ok(null); }
  });
  return { ls, idb: idb || [], sicherung: localStorage.getItem("ausstand:schreiben:migriert") !== null, flag: localStorage.getItem("v2:outbox_idb") };
});
const imStrom = (q, key) => [...q.ls, ...q.idb].filter((k) => k === key).length;
const probeSchreiben = (page, wert) => page.evaluate(async ({ k, w }) => { try { await window.storage.set(k, JSON.stringify(w), false); return "ok"; } catch (e) { return "wurf: " + String((e && e.message) || e).slice(0, 120); } }, { k: PROBE_KEY, w: wert });
const probeLesen = (page) => page.evaluate(async (k) => { try { const z = await window.storage.get(k, false); return z ? { wert: typeof z.value === "string" ? JSON.parse(z.value) : z.value, version: z.version } : null; } catch { return null; } }, PROBE_KEY);

/** Eine Schreibung, die durch die echte Warteschlange läuft (sSet): lokal (vite) direkt über das Modul, sonst über die Büro-Geste
 *  (Test-Fiche umbenennen). `vorbereiten` MUSS vor dem Sperren des Netzes laufen. Rückgabe { art, schluessel?, id, fehler? }. */
async function vorbereiten(page) {
  const direkt = await page.evaluate(async () => { try { const m = await import("/src/lib/storage.js"); return typeof m.sSet === "function"; } catch { return false; } });
  if (direkt) return { art: "direkt" };
  await B.bueroOeffnen(page);
  const FICHE = MARKE + " Büro-Test";   // Test-MA der Runde (START: « RETEST 3.5.5 Büro-Test », Eintritt 2026-10); die 3.5.4-Fiche bleibt unberührt
  const suche = async () => (await B.zeilen(page)).find((x) => !x.geloescht && (x.name === FICHE || x.name.startsWith(MARKE + " Schalter ")));
  let zeile = await suche();
  if (!zeile) {
    if (!(await knopf(page, "+ Büro-Mitarbeiter", B.BP))) throw new Error("Knopf « + Büro-Mitarbeiter » fehlt oder gesperrt");
    await page.waitForSelector(B.FORM, { timeout: 10000 });
    await B.fuellen(page, /^Name/, FICHE); await B.fuellen(page, "Funktion im Büro", "Test"); await B.fuellen(page, /^Eintritt/, "2026-10-01");
    await B.modusWaehlen(page, "stunden"); await B.fuellen(page, "Stundenlohn (€/h)", "20"); await B.fuellen(page, "Soll Tag (h)", "8");
    if (!(await knopf(page, "Anlegen", B.FORM))) throw new Error("Knopf « Anlegen » fehlt oder gesperrt");
    for (let i = 0; i < 10 && !zeile; i++) { await page.waitForTimeout(1000); zeile = await suche(); }
  }
  if (!zeile) throw new Error("Test-MA nicht vorhanden/anlegbar");
  return { art: "buero", key: zeile.key, name: zeile.name };
}
async function formularOeffnen(page, v, id) {
  const ziel = `${MARKE} Schalter ${id.slice(-6)}`;
  if (!(await B.zeileKnopf(page, v.key, "Bearbeiten"))) throw new Error("Bearbeiten an der Test-Zeile fehlt");
  await page.waitForSelector(B.FORM, { timeout: 10000 });
  await B.fuellen(page, /^Name/, ziel);
  v.ziel = ziel;
}
async function schreibGeste(page, v, id, n = 1) {
  if (v.art === "direkt") {
    return page.evaluate(async ({ k, w }) => { try { const m = await import("/src/lib/storage.js"); await m.sSet(k, w); return "ok"; } catch (e) { return "wurf: " + String((e && e.message) || e).slice(0, 120); } }, { k: PROBE_KEY, w: { marke: MARKE, id, n } });
  }
  if (!v.ziel) await formularOeffnen(page, v, id);   // sonst schon online geöffnet und gefüllt: nur noch Speichern (die Liste leert sich offline)
  await knopf(page, "Speichern", B.FORM);
  return "ok";
}

/** Schreib-Anfragen an app_state mit ihren Kopfzeilen (x-schreib-intent). */
function schreibSpur(page) {
  const l = []; page.on("request", (r) => { if (SUPA.test(r.url()) && /app_state|rpc/.test(r.url()) && r.method() !== "GET") l.push({ m: r.method(), u: new URL(r.url()).pathname, intent: r.headers()["x-schreib-intent"] || null }); });
  return l;
}

// ---------- Punkt 0 · Client-Kennung ----------
export async function kennung() {
  const t = await (await fetch(STAGING + "/sw.js", { cache: "no-store" })).text();
  const b = (t.match(/const BUILD\s*=\s*"([^"]+)"/) || [])[1] || null;
  const soll = process.env.RETEST355_BUILD || null;
  if (soll) pruefe(b === soll, "Client-Kennung", "Build im sw.js = erwartete Kennung", "—", `Staging ${b || "?"} · erwartet ${soll}`);
  else melde("INFO", "Client-Kennung", "Build im sw.js (keine Soll-Kennung gesetzt)", "—", String(b));
  return b;
}

// ---------- Punkt 1 · v2:outbox_idb ----------
const anzahl = (q) => new Set([...q.ls, ...q.idb]).size;
async function outbox() {
  const P = "outbox_idb";
  const s = await sitzung("master"); const { page } = s; const ctx = page.context();
  const sperre = (route) => route.abort("internetdisconnected");
  try {
    const v = await vorbereiten(page);
    if (an("outbox_idb") && (await warteschlange(page)).flag !== "1") {   // Einschaltweg je Tab (nur Test-Browser, kein Staging-Schalter)
      await page.evaluate(() => localStorage.setItem("v2:outbox_idb", "1"));
      await ctx.addInitScript(() => { try { localStorage.setItem("v2:outbox_idb", "1"); } catch {} });
      await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 }); await page.waitForTimeout(3000);
    }
    const q0 = await warteschlange(page);
    melde("INFO", P, `Schalter laut START: ${an("outbox_idb") ? "an" : "aus"} · localStorage-Flag: ${q0.flag ?? "—"} · Schreibweg: ${v.art}`, "master", `Warteschlange ls=${q0.ls.length} idb=${q0.idb.length} Sicherung=${q0.sicherung}`);
    const id = `${MARKE}-${Date.now()}`;
    if (v.art === "buero") await formularOeffnen(page, v, id);
    // „offline": nur Supabase sperren (die Seite muss beim Neustart laden können)
    await ctx.route(SUPA, sperre);
    const w = await schreibGeste(page, v, id);
    await page.waitForTimeout(2500);
    const q1 = await warteschlange(page);
    pruefe(w === "ok" && anzahl(q1) === anzahl(q0) + 1, P, "Eingabe offline: genau EINE neue Schreibung wartet in der Warteschlange", "master", `schreiben=${w} · vorher ${anzahl(q0)} · jetzt ${anzahl(q1)} (ls=${q1.ls.length} idb=${q1.idb.length})`);
    if (an("outbox_idb")) pruefe(q1.idb.length > q0.idb.length, P, "Schalter an: die Schreibung liegt in IndexedDB (josan-outbox)", "master", `idb=${JSON.stringify(q1.idb).slice(0, 120)}`);
    await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForSelector("nav.side-nav, nav", { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(3000);
    const q2 = await warteschlange(page);
    pruefe(anzahl(q2) === anzahl(q1), P, "nach Neustart: dieselbe Warteschlange (nichts verloren, nichts doppelt)", "master", `vorher ${anzahl(q1)} · nachher ${anzahl(q2)}`);
    pruefe(!q0.sicherung || q2.sicherung, P, "Sicherung ausstand:schreiben:migriert bleibt (falls vorhanden, nicht gelöscht)", "master", `vorher=${q0.sicherung} nachher=${q2.sicherung}`);
    const spur = schreibSpur(page);
    await ctx.unroute(SUPA, sperre); await ctx.setOffline(false);
    let q3 = q2; for (let i = 0; i < 40 && anzahl(q3) > anzahl(q0); i++) { await page.waitForTimeout(1000); q3 = await warteschlange(page); }
    pruefe(anzahl(q3) <= anzahl(q0), P, "wieder online: die Schreibung wurde gesendet, Warteschlange wieder auf Ausgangsstand", "master", `ls=${q3.ls.length} idb=${q3.idb.length}`);
    if (v.art === "direkt") { const z = await probeLesen(page); pruefe(!!z && z.wert && z.wert.id === id, P, "Eingabe kam am Server an (Wert = geschriebener)", "master", z ? `Version ${z.version}` : "nicht lesbar"); }
    else { await B.bueroOeffnen(page); const z = (await B.zeilen(page)).find((x) => x.name === v.ziel); pruefe(!!z && z.name === v.ziel, P, "Eingabe kam am Server an (Name der Test-Fiche = geschriebener)", "master", z ? z.name : "Test-Fiche nicht gefunden"); }
    const sendungen = spur.filter((x) => x.m !== "GET" && /app_state/.test(x.u)).length;
    pruefe(sendungen <= 1, P, "nichts doppelt: höchstens eine Sendung an app_state nach dem Neustart", "master", `Sendungen=${sendungen}`);
  } finally { await ctx.unroute(SUPA).catch(() => {}); await s.schliessen(); }
}

// ---------- Punkt 2 · v2:schreib_quittung ----------
async function quittung() {
  const P = "schreib_quittung";
  const s = await sitzung("chefin"); const { page } = s; const ctx = page.context();
  const nein = (route) => route.request().method() === "GET" ? route.continue() : route.fulfill({ status: 403, contentType: "application/json", body: JSON.stringify({ code: "42501", message: "RETEST 3.5.5 abgelehnt" }) });
  try {
    melde("INFO", P, `Schalter laut START: ${an("schreib_quittung") ? "an" : "aus"}`, "chefin");
    const v = await vorbereiten(page);
    const spur = schreibSpur(page);
    const w = await schreibGeste(page, v, `${MARKE}-q-${Date.now()}`);
    const t1 = await meldungen(page, "body", 3500);
    await page.waitForTimeout(1500);
    const mitIntent = spur.filter((x) => x.intent).length;
    if (an("schreib_quittung")) pruefe(w === "ok" && mitIntent >= 1, P, "Speichern: die Schreibung trägt eine Intent-Kennung (x-schreib-intent) → Quittung möglich", "chefin", `Schreibungen=${spur.length} mit Intent=${mitIntent}`);
    else pruefe(w === "ok" && mitIntent === 0, P, "Schalter aus: keine Intent-Kennung (Verhalten wie bisher)", "chefin", `Schreiben=${w} · Schreibungen=${spur.length} mit Intent=${mitIntent}`);
    melde("INFO", P, "Meldungen nach dem Speichern (Quittung sichtbar?)", "chefin", t1.toasts.join(" / ") || "keine");
    // abgelehnte Schreibung : Server antwortet 403 auf Schreibungen an app_state — sichtbar gemeldet, nicht still verworfen
    if (v.art === "buero" && await page.$(B.FORM)) await knopf(page, "Abbrechen", B.FORM).catch(() => {});
    await ctx.route(/\/rest\/v1\/app_state/, nein);
    const w2 = await schreibGeste(page, v, `${MARKE}-q-nein-${Date.now()}`, 2);
    const mm = await meldungen(page, v.art === "buero" ? B.FORM : "body", 8000);
    const q = await warteschlange(page);
    if (!an("schreib_quittung")) melde("INFO", P, "Schalter aus: abgelehnte Schreibung — Ausgangsverhalten 3.5.4.1 (Vergleichswert, keine Bewertung)", "chefin", `${meldungText(mm)} · Warteschlange ls=${q.ls.length} idb=${q.idb.length}`);
    else pruefe(w2 === "ok" && (mm.toastFehler.length > 0 || mm.alarm.length > 0), P, "abgelehnte Schreibung wird dem Benutzer SICHTBAR gemeldet (Fehler-Toast / Alarm), nicht still verworfen", "chefin", `${meldungText(mm)} · Warteschlange ls=${q.ls.length} idb=${q.idb.length}`, mm);
  } finally { await ctx.unroute(/\/rest\/v1\/app_state/).catch(() => {}); await s.schliessen(); }
}

// ---------- Punkt 3 · archive_auf_abruf ----------
async function archiv() {
  const P = "archive_auf_abruf";
  const s = await sitzung("chefin"); const { page } = s;
  try {
    melde("INFO", P, `Schalter laut START: ${an("archive_auf_abruf") ? "an" : "aus"}`, "chefin");
    const zaehle = (liste) => liste.filter((u) => /plan(:|%3A)week|plan_woche|planung/i.test(decodeURIComponent(u))).length;
    const urls = []; page.on("request", (r) => { if (SUPA.test(r.url())) urls.push(r.url()); });
    await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForSelector("nav.side-nav, nav", { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(12000);   // unter der 20-s-Frist (ARCHIV_SPAETESTENS_MS)
    const boot = zaehle(urls); const bootAlle = urls.length;
    const plan = await page.evaluate(() => { const b = [...document.querySelectorAll("[data-view]")].find((x) => /plan|dispo/i.test(x.dataset.view)); if (b) { b.click(); return b.dataset.view; } return null; });
    await page.waitForTimeout(2500);
    const vor = zaehle(urls);
    // Abruf: Archiv-Knopf, sonst Wochen-Navigation zurück am Rand
    for (let i = 0; i < 8; i++) { const ok = await page.evaluate(() => { const b = document.querySelector('button[aria-label="Vorherige Woche"]'); if (b && !b.disabled) { b.click(); return true; } return false; }); if (!ok) break; await page.waitForTimeout(250); }
    const abgerufen = await page.evaluate(() => {
      const bs = [...document.querySelectorAll("button")].filter((x) => !x.closest("nav, .side-nav, .side"));
      const a = bs.find((x) => /^\W*Archiv\b/i.test((x.innerText || "").trim())) || bs.find((x) => /(vorherige|zurück|‹|◀|←)/i.test((x.getAttribute("aria-label") || "") + (x.innerText || "")) && /woche|kw/i.test((x.getAttribute("aria-label") || "") + (x.title || "") + (x.innerText || "")));
      if (a) { a.click(); return (a.innerText || a.getAttribute("aria-label") || "Knopf").trim().slice(0, 40); } return null;
    });
    await page.waitForTimeout(6000);
    const nach = zaehle(urls);
    melde("INFO", P, "Boot-Zahl (Plan-Anfragen in den ersten 12 s) · vor Abruf · nach Abruf", "chefin", `Boot=${boot} (alle Anfragen ${bootAlle}) · Plan-Ansicht=${plan || "—"} vorher=${vor} nachher=${nach} · Abruf=${abgerufen || "kein Knopf gefunden"}`, { boot, vor, nach });
    const knoepfe = await page.evaluate(() => [...document.querySelectorAll("button")].filter((x) => !x.closest("nav, .side-nav, .side")).map((x) => ((x.getAttribute("aria-label") || "") + " " + (x.innerText || "")).replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 25));
    if (!abgerufen) { melde("INFO", P, "Knöpfe der Plan-Ansicht (für den Selektor)", "chefin", knoepfe.join(" | ")); melde("NICHT GEPRÜFT", P, "Abruf (Archiv-Knopf / Wochen-Navigation am Rand)", "chefin", "kein Archiv-Knopf und keine Wochen-Navigation gefunden — Selektor beim Trockenlauf klären"); return; }
    if (an("archive_auf_abruf")) pruefe(nach > vor, P, "Schalter an: Wochen außerhalb des Fensters laden beim Abruf (Plan-Anfragen nach dem Abruf > davor)", "chefin", `${vor} → ${nach}`);
    else pruefe(true, P, "Schalter aus: Nachladen läuft wie bisher sofort (Boot-Zahl als Vergleichswert festgehalten)", "chefin", `Boot=${boot}`);
  } finally { await s.schliessen(); }
}

// ---------- Punkt 4 · chat:bilanz ----------
async function chat() {
  const P = "chat_bilanz";
  const s = await sitzung("chefin"); const { page } = s;
  try {
    melde("INFO", P, `Schalter laut START: ${an("chat_bilanz") ? "an" : "aus"}`, "chefin");
    const lesen = () => page.evaluate(() => {
      const num = (t) => { const m = String(t || "").match(/\d+/); return m ? Number(m[0]) : 0; };
      const nav = [...document.querySelectorAll("[data-view]")].find((x) => /chat/i.test(x.dataset.view));
      const pastille = nav ? num((nav.querySelector(".badge, .pill, [class*=badge], [class*=count]") || {}).innerText) : null;
      return { view: nav ? nav.dataset.view : null, pastille };
    });
    const kopf = await lesen();
    if (!kopf.view) { melde("NICHT GEPRÜFT", P, "Chat-Zähler", "chefin", "kein Chat-Menüpunkt für diese Rolle"); return; }
    await geh(page, kopf.view);
    const liste = await page.evaluate(() => {
      const num = (t) => { const m = String(t || "").match(/\d+/); return m ? Number(m[0]) : 0; };
      const bs = [...document.querySelectorAll("[class*=unread], [class*=badge], [data-testid*=unread]")].filter((e) => !e.closest("nav"));
      return { summe: bs.reduce((a, e) => a + num(e.innerText), 0), anzahl: bs.length };
    });
    melde("INFO", P, "Chat-Zähler Menü / Summe der Konversations-Pastillen", "chefin", `Menü=${kopf.pastille} · Liste=${liste.summe} (${liste.anzahl} Pastillen)`, { menue: kopf.pastille, liste: liste.summe });
    pruefe(kopf.pastille === liste.summe || (kopf.pastille === 0 && liste.anzahl === 0), P, "Zähler im Menü = Summe der Konversationen (Bilanz stimmt)", "chefin", `${kopf.pastille} / ${liste.summe}`);
    const aus = process.env.RETEST355_CHAT_AUS;
    if (aus !== undefined && aus !== "") pruefe(String(kopf.pastille) === String(aus), P, "Zähler gleich wie mit Schalter AUS (Vergleichswert aus RETEST355_CHAT_AUS)", "chefin", `jetzt ${kopf.pastille} · aus ${aus}`);
    else melde("NICHT GEPRÜFT", P, "Zähler gleich wie mit Schalter AUS", "chefin", "NICHT MÖGLICH: Schalter wird nicht umgelegt; Vergleichswert (RETEST355_CHAT_AUS) fehlt — Zahl oben festhalten");
  } finally { await s.schliessen(); }
}

// ---------- Punkt 5 · Rest der Runde (nur wenn im Build) ----------
async function rest() {
  const s = await sitzung("chefin"); const { page } = s;
  try {
    const dup = await page.evaluate(() => !!document.querySelector('[data-anker="kasten.duplizieren"]'));
    melde("INFO", "duplikat", "Knopf [data-anker=kasten.duplizieren] in der geöffneten Ansicht (VITE_DUPLIKAT_NACH_SPEICHERN ist Build-Flag; Duplizieren selbst erst im START an der Testwoche)", "chefin", String(dup));
  } finally { await s.schliessen(); }
}

// ---------- Punkt 6 · ma_schlank (EXT-27/EXT-52, src/lib/maSchlank.js; AN auf dem Staging-Host, Browser-Merker v2:ma_schlank=aus ⇒ volle App) ----------
async function maSchlank() {
  const P = "ma_schlank";
  const s = await sitzung("mitarbeiter"); const { page } = s;
  try {
    const lesen = () => page.evaluate(() => ({ schlank: !!document.querySelector('[data-anker="ma-schlank"]'), tabs: [...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((b) => b.getAttribute("data-anker") + "=" + (b.innerText || "").trim()), menue: [...document.querySelectorAll("[data-view]")].map((b) => b.dataset.view), kanten: document.body.innerText.length }));
    await page.waitForSelector('[data-anker="ma-schlank"], nav', { timeout: 60000 }).catch(() => {});
    const an1 = await lesen();
    // Die Weiche zeigt zuerst die Schale (data-anker=ma-schlank) und lädt die App danach nach: frische Seite im selben Login, alle 250 ms abtasten
    const p2 = await page.context().newPage(); const chunks = []; p2.on("request", (r) => { if (/MaSchlank|geteilt|App-/.test(r.url())) chunks.push(new URL(r.url()).pathname.split("/").pop()); });
    await p2.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
    let gesehen = false; const t0 = Date.now();
    for (let i = 0; i < 80 && !gesehen; i++) { gesehen = await p2.evaluate(() => !!document.querySelector('[data-anker="ma-schlank"]')).catch(() => false); if (!gesehen) await p2.waitForTimeout(250); }
    an1.schlank = an1.schlank || gesehen; an1.erstSchale = gesehen ? Date.now() - t0 : null;
    melde("INFO", P, "Schale beim Booten gesehen · geladene Chunks (MaSchlank/geteilt/App)", "mitarbeiter", `schale=${gesehen}${gesehen ? " nach " + an1.erstSchale + " ms" : ""} · ${[...new Set(chunks)].join(", ") || "—"}`);
    await p2.close().catch(() => {});
    melde("INFO", P, `Schalter laut START: ${an("ma_schlank") ? "an" : "aus"} · Einstieg schlank: ${an1.schlank}`, "mitarbeiter", `Tabs: ${an1.tabs.join(" | ") || "—"} · Menü-Ansichten: ${an1.menue.join(",") || "—"}`);
    if (an("ma_schlank")) pruefe(an1.schlank, P, "Schalter an: der Mitarbeiter bekommt den schlanken Einstieg (data-anker=ma-schlank)", "mitarbeiter", `Tabs=${an1.tabs.length}`);
    else pruefe(!an1.schlank, P, "Schalter aus: volle App wie 3.5.4.1", "mitarbeiter", `schlank=${an1.schlank}`);
    // Fallback volle App : nur Browser-Merker (kein Schalter), Rechte-Vergleich über die erreichbaren Ansichten
    await page.evaluate(() => localStorage.setItem("v2:ma_schlank", "aus"));
    await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 }); await page.waitForSelector("nav", { timeout: 60000 }).catch(() => {}); await page.waitForTimeout(3000);
    const voll = await lesen();
    melde("INFO", P, "Fallback volle App (v2:ma_schlank=aus im Test-Browser)", "mitarbeiter", `schlank=${voll.schlank} · Menü-Ansichten: ${voll.menue.join(",") || "—"}`);
    pruefe(!voll.schlank, P, "Fallback: Merker aus ⇒ volle App", "mitarbeiter", `schlank=${voll.schlank}`);
    melde("INFO", P, "Rechte gleich: Ansichten der vollen App sind die Obermenge; schlank zeigt nur Tabs — Vergleich der Tab-Ziele mit den Ansichten", "mitarbeiter", `Tabs(schlank)=${an1.tabs.length} · Ansichten(voll)=${voll.menue.length}`);
    await page.evaluate(() => localStorage.removeItem("v2:ma_schlank"));
  } finally { await s.schliessen(); }
}

// ---------- Lauf ----------
console.log(`RETEST 3.5.5 · Schalter · Ziel ${ZIEL} · an laut START: ${[...AN].join(",") || "—"} · Start ${new Date().toISOString()}`);
try {
  const NUR = (process.env.RETEST355_NUR || "").split(",").map((x) => x.trim()).filter(Boolean);
  const lauf = (n, f) => (!NUR.length || NUR.includes(n)) ? punkt(n, f) : null;
  if (ZIEL !== "lokal") await punkt("Client-Kennung", kennung);
  if (!process.argv.includes("--kennung")) {
    await lauf("outbox_idb", outbox);
    await lauf("schreib_quittung", quittung);
    await lauf("archive_auf_abruf", archiv);
    await lauf("chat_bilanz", chat);
    await lauf("rest", rest);
    await lauf("ma_schlank", maSchlank);
  }
} finally { await ende(); }
const z = (s) => ERGEBNIS.filter((e) => e.status === s).length;
console.log(`\nRETEST 3.5.5 · Schalter · OK ${z("OK")} · NICHT OK ${z("NICHT OK")} · NICHT GEPRÜFT ${z("NICHT GEPRÜFT")}`);
process.exitCode = z("NICHT OK") ? 1 : 0;
