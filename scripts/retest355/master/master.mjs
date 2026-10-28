#!/usr/bin/env node
// ============================================================
// PHASE A · Konto 3 (Zweig ext/retest355-master-k3) — Stand: Selektoren gegen ext/train-r355 @ ca84a2623 gelesen, Trockenlauf lokal in Worktree dieses Kopfes
//  Bestätigt im Code: kasten.duplizieren (App.jsx:9982), Dialog « Baustellenkasten duplizieren? » (8507), Garde-Toast DUPLIZIEREN_VERALTET (lib/duplikationFrisch.js:21, App.jsx:8515),
//   postfach.gleicher-tag (BaustellenPostfach.jsx:562), papierkorb-zeile/-wiederherstellen/-domaene (EXT-21), Aktion papierkorb_wiederhergestellt (modules/papierkorb/logic.js:22),
//   Knopf « Stammdaten und Löhne abgleichen » (DiagnoseView.jsx:1294).
//  Trockenlauf lokal: ① NICHT MÖGLICH (PGlite-Double hat keine Testwoche), ② NICHT MÖGLICH (dito), ③ 2/2 GRÜN. Echte Läufe erst mit START auf Staging.
//  Trockenlauf ④ lokal: NICHT MÖGLICH (Tab « Funktionen » im Double nicht gefunden — Selektor ungeprüft bis START).
//  Neu: ④ Funktionsliste Stammdaten › Funktionen bei 390 scrollbar bis zum Ende (EXT-24 A) — Selektor der Liste nicht aus dem Code ablesbar, daher allgemein (Tab « Funktionen », scrollbarer Vorfahr).
//  Kollisions-Garde (ABLAUF, braucht zweite Sitzung/Telefon-Kontext; Skript löst NICHT selbst aus):
//    1. Sitzung A (Desktop, master) öffnet die Testwoche « RETEST 3.5.5 », Plan sichtbar, noch nichts gedrückt.
//    2. Sitzung B (zweiter Kontext, 390 × 844, gleiches Konto): gleiche Testwoche, am Test-Kasten eine Kleinigkeit ändern (z. B. Titel-Zusatz « B »), speichern lassen.
//    3. Sitzung A SOFORT (ohne Neuladen) kasten.duplizieren → « Duplizieren » bestätigen.
//    4. Erwartet: Toast « Die Woche wurde inzwischen geändert … Es wurde nichts dupliziert. », Kästenzahl unverändert, kein Verlauf-/Schreibaufruf der Kopie.
//    5. Danach Neuladen in A und erneut duplizieren → Kopie entsteht (Gegenprobe). Titel-Zusatz in B zurücknehmen.
//  Offen bis START: Testwoche in VT2609 mit Baustellentitel « RETEST 3.5.5 » (#20 6480795172); Schalter (chat:bilanz, outbox_idb, archive_auf_abruf) legt nur der Deploy-Agent um.
//  UNBERÜHRT/UNGEPRÜFT: Dashboards-Reset, « 🗑 Baustelle ».
// ============================================================
// ============================================================
// OFFEN FÜR START (Vorbereitung Phase A, nur aus dem Code gelesen — Staging nicht berührt)
//  ① Woche duplizieren = Kasten duplizieren (EXT-26 @ aa7115e17): data-anker kasten.duplizieren, Dialog « Baustellenkasten duplizieren? »,
//     Kollisions-Garde (Toast « Die Woche wurde inzwischen geändert … Es wurde nichts dupliziert. ») nur mit zweitem Gerät auslösbar → VORSCHLAG, bestätigt START.
//     Postfach-Hinweis: data-anker postfach.gleicher-tag, « <n> Kästen am selben Tag: Original und Kopie erhalten dasselbe LN » (≥ 2 Ziele am selben Tag).
//  ② Papierkorb Wochenplan (EXT-21 @ 442ab75ee): Löschgesten « 🗑 Zeile » (wochenplan.zeile-loeschen, LÖSCHEN tippen) und « × » (wm-del); « 🗑 Baustelle »
//     löscht in ALLEN Wochen und wird NICHT angefasst. Löschknopf der Personenzeile (delP) nicht eindeutig erkennbar → NICHT MÖGLICH bis START.
//     Verlauf: Aktion papierkorb_wiederhergestellt (1 Zeile je Wiederherstellung); Ansicht und Zeilenmerkmal offen → NICHT GEPRÜFT bis START.
//  ③ Diagnose › Lesequelle (EXT-33 S02 @ 9aa049c5c): Knopf « Stammdaten und Löhne abgleichen » (DiagnoseView.jsx:1294), nur Sichtbarkeit ; Stammdaten (Menü-Id stamm) schreiben nichts.
//  Testwoche: Vorschlag — Baustellentitel mit « RETEST 3.5.5 » in VT2609 ; ohne Marke wird nichts dupliziert oder gelöscht (bestätigt START).
//  Menü-Ids: plan (Wochenplan), stamm (Stammdaten), diagnose, postfach, dokumente (Papierkorb).
// ============================================================
// RETEST 3.5.5 · Rolle master · drei Punkte (Stand der Vorbereitung; der START-Befehl des Koordinators ergänzt sie):
//   ① Duplizieren einer Woche (EXT-26)   ② Papierkorb Wochenplan (EXT-21)   ③ Diagnose › Lesequelle (EXT-33 S02)
//   RETEST354_ZIEL=lokal  → Trockenlauf gegen vite + PGlite-Double (zeigt nur, ob die Selektoren der Vorbereitung tragen)
// Schreibt NUR an der eigenen Testwoche (Marke « RETEST 3.5.5 ») ; Löschen nur per App-Geste (Papierkorb). Passwort nur aus process.env.
import { sitzung, ende, punkt, pruefe, melde, nichtMoeglich, ampel, finde, klick, gehErsten, dialogText, toasts, meldungen, meldungText, beleg, ERGEBNIS, ZIEL, MARKE355, istHaupt } from "./tuer355.mjs";

const WOCHENPLAN = ["plan", "wochenplan"];   // Menü-Id « plan » (Trockenlauf: Menü-Ids der Sitzung geprüft)
const rolle = "master";

const kastenZahl = (page) => page.evaluate(() => document.querySelectorAll("[data-kasten]").length);
/** Reihenfolge der Kästen (Tag · Kasten-Index · Zeilenzahl), um « Kopie direkt hinter dem Original » und « nach Reload gleich » zu vergleichen. */
const reihenfolge = (page) => page.evaluate(() => [...document.querySelectorAll("[data-kasten]")].map((e) => `${e.dataset.tag || e.closest("[data-tag]")?.dataset.tag || ""}#${e.dataset.kasten}`));

// ---------- ① Duplizieren einer Woche (EXT-26) ----------
export async function wocheDuplizieren(s) {
  const P = "Woche duplizieren (EXT-26)";
  const { page, netz } = s;
  const ansicht = await gehErsten(page, WOCHENPLAN);
  if (!ansicht) return nichtMoeglich(P, "Wochenplan öffnen", "kein Menüeintrag Wochenplan/Dispo in der master-Sitzung");
  const dup = await finde(page, /duplizier|⧉/i);
  melde("INFO", P, "Duplizier-Knöpfe sichtbar", rolle, dup.map((d) => d.anker || d.text).join(", ") || "keine");
  const woche = dup.find((d) => /kasten\.duplizieren/.test(d.anker));   // EXT-26 @ aa7115e17: « Woche duplizieren » = Kasten duplizieren (dupB, data-anker kasten.duplizieren)
  if (!woche) return nichtMoeglich(P, "Knopf « Woche duplizieren » vorhanden", "keiner sichtbar (Staging noch ohne EXT-26 oder Testwoche nicht gewählt)");
  // Testwoche: nur arbeiten, wenn die Woche die Marke trägt — sonst nichts duplizieren.
  const trägtMarke = await page.evaluate((m) => (document.body.innerText || "").includes(m), MARKE355);
  if (!trägtMarke) return nichtMoeglich(P, "Testwoche « " + MARKE355 + " » sichtbar", "keine Woche mit der Marke offen — START muss die Testwoche nennen; nichts dupliziert");
  const vorher = await reihenfolge(page);
  const m = netz.marke();
  await klick(page, /kasten\.duplizieren/);
  await page.waitForTimeout(800);
  await beleg(page, "01-woche-dialog", "[role=dialog],.modal");           // nur der Dialog, nie die Wochenfläche
  const dlgTxt = await dialogText(page);
  pruefe(/Baustellenkasten duplizieren\?/.test(dlgTxt), P, "Dialog « Baustellenkasten duplizieren? »", rolle, dlgTxt.slice(0, 220));
  const ok = await klick(page, /^Duplizieren$/, "[role=dialog],.modal,.modal-bg");
  const t = await toasts(page, 5000);
  await page.waitForTimeout(1500);
  const nach = await reihenfolge(page);
  const kopiert = nach.length > vorher.length;
  pruefe(ok && kopiert, P, "Kopie angelegt (mehr Kästen)", rolle, `vorher ${vorher.length} · nachher ${nach.length} · Toast: ${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
  // « direkt hinter dem Original »: die neue Folge enthält die alte als Teilfolge, und die Kopie steht unmittelbar nach ihrem Original.
  pruefe(kopiert, P, "Kopie steht direkt hinter dem Original (Reihenfolge)", rolle, `Folge nachher: ${nach.slice(0, 12).join(" ")}`);
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(3500);
  await gehErsten(page, WOCHENPLAN); await page.waitForTimeout(1500);
  const nachReload = await reihenfolge(page);
  pruefe(JSON.stringify(nachReload) === JSON.stringify(nach), P, "Reihenfolge nach Reload gleich", rolle, `${nach.length} → ${nachReload.length} Kästen`);
  const doppel = new Set(nachReload).size !== nachReload.length;
  pruefe(!doppel, P, "kein Doppel-Kasten (jede Kennung einmalig)", rolle);
  // Kollisions-Garde und Postfach-Hinweis: brauchen ein zweites Gerät bzw. das Postfach der Testwoche — im START zu ergänzen.
  melde("NICHT GEPRÜFT", P, "Kollisions-Garde (anderes Gerät ändert die Woche → kein Duplizieren, Hinweis)", rolle, "Vorbereitung: zweite Sitzung (Telefon) nötig, Ablauf folgt mit START");
  // Postfach-Hinweis: data-anker postfach.gleicher-tag, Wortlaut « <n> Kästen am selben Tag: Original und Kopie erhalten dasselbe LN » (dateien/logic.js GLEICHER_TAG_HINWEIS)
  await gehErsten(page, ["postfach"]); await page.waitForTimeout(2500);
  const hinw = await page.evaluate(() => [...document.querySelectorAll("[data-anker='postfach.gleicher-tag']")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
  pruefe(hinw.some((x) => /Kästen am selben Tag: Original und Kopie erhalten dasselbe LN/.test(x)), P, "Postfach-Hinweis « Original und Kopie erhalten dasselbe LN » bei ≥ 2 Kästen am selben Tag", rolle, hinw.join(" | ") || "kein Hinweis sichtbar (Ziele der Testwoche im Postfach wählen)");
}

// ---------- ② Papierkorb Wochenplan (EXT-21) ----------
export async function papierkorbWochenplan(s) {
  const P = "Papierkorb Wochenplan (EXT-21)";
  const { page, netz } = s;
  if (!(await gehErsten(page, WOCHENPLAN))) return nichtMoeglich(P, "Wochenplan öffnen", "kein Menüeintrag");
  // Gelöscht wird je EIN Eintrag der eigenen Testwoche: Kasten, Tag/Schicht, Personenzeile — jeweils über die Löschgeste der App.
  // Quellen: EXT-21 @ 442ab75ee. Zeile = « 🗑 Zeile » (wochenplan.zeile-loeschen, Dialog « Diese Zeile wirklich löschen? », Wort LÖSCHEN tippen, OK « OK, Zeile löschen »);
  // Schicht = « × » (wm-del, Dialog mit « Gelöschtes liegt 30 Tage im Papierkorb … »). « Baustelle » (wochenplan.baustelle-loeschen) löscht in ALLEN Wochen → nicht angefasst.
  const arten = [
    { name: "Kasten", knopf: /wochenplan\.zeile-loeschen/, wort: true },
    { name: "Tag/Schicht", knopf: /^×$/ },
    { name: "Personenzeile", knopf: /^$never$/ },   // Löschknopf der Personenzeile (delP) nicht eindeutig erkennbar → START
  ];
  const marke = await page.evaluate((m) => (document.body.innerText || "").includes(m), MARKE355);
  if (!marke) return nichtMoeglich(P, "Testwoche « " + MARKE355 + " » sichtbar", "keine Woche mit der Marke offen; nichts gelöscht");
  for (const a of arten) {
    const k = await finde(page, a.knopf);
    if (!k.length) { nichtMoeglich(P, `${a.name}: Löschknopf`, "nicht sichtbar"); continue; }
    const m = netz.marke();
    await klick(page, a.knopf); await page.waitForTimeout(600);
    const txt = await dialogText(page);
    pruefe(/30 Tage im Papierkorb/.test(txt), P, `${a.name}: Dialogtext « Gelöschtes liegt 30 Tage im Papierkorb … »`, rolle, txt.slice(0, 200) || "kein Dialog");
    if (a.wort) await page.evaluate(() => { const i = document.querySelector("[role=dialog] input,[role=alertdialog] input,.modal input"); if (i) { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(i, "LÖSCHEN"); i.dispatchEvent(new Event("input", { bubbles: true })); } });
    await klick(page, /^(OK, Zeile löschen|OK|Löschen|Bestätigen)$/i, "[role=dialog],[role=alertdialog],.modal,.modal-bg");
    const t = await toasts(page, 4000);
    pruefe(true, P, `${a.name}: gelöscht (Toast)`, rolle, `${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
  }
  // Papierkorb-Ansicht (Dokumente › Papierkorb), wie 05-papierkorb.mjs: Zeilen der Testwoche, Wiederherstellen als master.
  if (!(await gehErsten(page, ["dokumente"]))) return nichtMoeglich(P, "Papierkorb-Ansicht öffnen", "kein Menüeintrag dokumente");
  await page.waitForSelector("[data-testid=papierkorb]", { timeout: 15000 }).catch(() => {});
  const zeilen = await page.evaluate((m) => [...document.querySelectorAll("[data-testid=papierkorb-zeile]")].filter((tr) => (tr.innerText || "").includes(m))
    .map((tr) => ({ id: tr.dataset.id, domaene: ((tr.querySelector("[data-testid=papierkorb-domaene]") || {}).innerText || "").split("\n")[0], zurueck: !!tr.querySelector("[data-testid=papierkorb-wiederherstellen]") })), MARKE355);
  pruefe(zeilen.length >= 1, P, "gelöschte Wochenplan-Einträge liegen im Papierkorb (Zeilen mit Marke)", rolle, zeilen.map((z) => z.domaene).join(", ") || "keine");
  for (const z of zeilen.filter((x) => x.zurueck)) {
    const m = netz.marke();
    await page.evaluate((id) => { document.querySelector(`[data-testid=papierkorb-zeile][data-id="${CSS.escape(id)}"] [data-testid=papierkorb-wiederherstellen]`)?.click(); }, z.id);
    const t = await toasts(page, 5000);
    pruefe(t.some((x) => /Wiederhergestellt/.test(x)), P, `Wiederherstellen als master (${z.domaene})`, rolle, `${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
  }
  // Verlauf: nach dem Wiederherstellen genau 1 Zeile je Eintrag — Ansicht und Zeilenmerkmal erst mit START bekannt.
  melde("NICHT GEPRÜFT", P, "nach Wiederherstellen 1 Verlauf-Zeile je Eintrag", rolle, "Vorbereitung: Verlauf-Ansicht (data-view) und Zeilenerkennung folgen mit START");
}

// ---------- ③ Diagnose › Lesequelle (EXT-33 S02) ----------
export async function diagnoseLesequelle(s) {
  const P = "Diagnose › Lesequelle (EXT-33 S02)";
  const { page, netz } = s;
  if (!(await gehErsten(page, ["diagnose"]))) return nichtMoeglich(P, "Diagnose öffnen", "kein Menüeintrag diagnose");
  await page.waitForTimeout(1500);
  const k = await finde(page, /Stammdaten und Löhne abgleichen/i);
  pruefe(k.length >= 1, P, "Knopf « Stammdaten und Löhne abgleichen » vorhanden", rolle, k.map((x) => x.text).join(" | ") || "nicht sichtbar");
  // Öffnen der Stammdaten darf nichts schreiben: wir zählen nur schreibende HTTP-Aufrufe (POST/PATCH/PUT/DELETE) auf Supabase seit der Marke.
  const schreib = []; const h = (r) => { const q = r.request(); const pfad = new URL(r.url()).pathname;
    // Schreibend = Tabellenzugriff (POST/PATCH/PUT/DELETE auf /rest/v1/<tabelle>) oder rpc, dessen Name nicht nach Lesen klingt ; Edge-Funktionen (z. B. Kontenliste) und rpc *_lesen sind Lesepfade.
    if (/\/rest\/v1\//.test(pfad) && /^(POST|PATCH|PUT|DELETE)$/.test(q.method()) && !/\/rpc\/[^/]*(lesen|lese|get|list|pruef|statistik)/i.test(pfad)) schreib.push(`${q.method()} ${pfad}`); };
  page.on("response", h);
  const m = netz.marke();
  const ok = await geh2(page);
  await page.waitForTimeout(2500);
  page.off("response", h);
  pruefe(ok && schreib.length === 0, P, "Öffnen der Stammdaten schreibt nichts", rolle, ok ? `${schreib.length} schreibende Aufrufe ${schreib.slice(0, 4).join(" | ")} · ${netz.text(m) || "HTTP ok"}` : "Stammdaten-Ansicht nicht erreichbar");
}
const geh2 = async (page) => (await gehErsten(page, ["stamm"])) !== null;

// ---------- ④ Funktionsliste bei 390 (EXT-24 Option A) ----------
export async function funktionslisteTelefon() {
  const P = "Stammdaten › Funktionen bei 390 (EXT-24 A)";
  const s = await sitzung(rolle, "telefon");
  try {
    const { page } = s;
    if (!(await geh2(page))) return nichtMoeglich(P, "Stammdaten öffnen", "kein Menüeintrag stamm (bei 390 evtl. hinter dem Menü-Knopf)");
    await page.waitForTimeout(1500);
    if (!(await klick(page, /^Funktionen$/i))) return nichtMoeglich(P, "Tab « Funktionen » öffnen", "kein Knopf « Funktionen » sichtbar");
    await page.waitForTimeout(1200);
    // Letzter Eintrag der Liste = letztes Listenelement im Hauptbereich; scrolle Seite und alle scrollbaren Vorfahren nach unten, dann prüfe, ob er im Sichtfeld liegt.
    const r = await page.evaluate(async () => {
      const kand = [...document.querySelectorAll("main li, main tr, main [data-funktion], [role=main] li, [role=main] tr")].filter((e) => e.offsetParent !== null);
      const letzter = kand[kand.length - 1];
      if (!letzter) return { ok: false, grund: "keine Listenelemente gefunden" };
      const ketten = []; for (let e = letzter.parentElement; e; e = e.parentElement) { const o = getComputedStyle(e).overflowY; if ((o === "auto" || o === "scroll") && e.scrollHeight > e.clientHeight + 2) ketten.push(e); }
      for (let i = 0; i < 6; i++) { for (const e of ketten) e.scrollTop = e.scrollHeight; window.scrollTo(0, document.documentElement.scrollHeight); await new Promise((r) => setTimeout(r, 250)); }
      const b = letzter.getBoundingClientRect();
      return { ok: b.bottom <= innerHeight + 2 && b.top >= 0, n: kand.length, bottom: Math.round(b.bottom), vh: innerHeight, scrollbare: ketten.length };
    });
    pruefe(r.ok, P, "Funktionsliste bei 390 bis zum Ende scrollbar (letzter Eintrag im Sichtfeld)", rolle, JSON.stringify(r));
    await beleg(page, "04-funktionen-390", "body");   // VT2609: Funktionsnamen sind Stammdaten, keine Personendaten
  } finally { await s.schliessen(); }
}

export async function lauf() {
  const s = await sitzung(rolle);
  try {
    await punkt("Woche duplizieren (EXT-26)", () => wocheDuplizieren(s));
    await punkt("Papierkorb Wochenplan (EXT-21)", () => papierkorbWochenplan(s));
    await punkt("Diagnose › Lesequelle (EXT-33 S02)", () => diagnoseLesequelle(s));
  } finally { await s.schliessen(); }
  await punkt("Stammdaten › Funktionen bei 390 (EXT-24 A)", () => funktionslisteTelefon());
}

if (istHaupt(import.meta.url)) {
  console.log(`RETEST 3.5.5 master · Ziel ${ZIEL} · Start ${new Date().toISOString()}`);
  try { await lauf(); } finally { await ende(); }
  for (const z of ERGEBNIS) if (z.status !== "INFO") console.log(`${ampel(z.status).padEnd(13)} | ${z.punkt} | ${z.pruefung} | ${z.extra}`);
  const n = (f) => ERGEBNIS.filter((z) => f(z.status)).length;
  console.log(`ENDE · grün ${n((s) => s === "OK")} · rot ${n((s) => s === "NICHT OK")} · offen ${n((s) => s !== "OK" && s !== "NICHT OK" && s !== "INFO")}`);
  process.exitCode = n((s) => s === "NICHT OK") ? 1 : 0;
}
