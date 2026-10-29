#!/usr/bin/env node
// ============================================================
// OFFEN FÜR START (Vorbereitung Phase A, nur aus dem Code gelesen — Staging nicht berührt)
//  Vorlage: scripts/r355/lohn-buero-e2e.mjs @ 6404a4397 (lokal, Türen der App im Browser). Auf Staging gibt es kein /src → alles über die OBERFLÄCHE (Büro-Tab, Stammdaten).
//  Code: fix/r355-lohn-buero-e2e @ 717ac5de0 (Krank immer bezahlt, 2e1ae93dc Feldsperre, F2/F3/F4 d49103cc1, 700a7f7f1 Umstellen).
//  ① Schritt 1 Anlegen: OHNE EXT-15 6404a4397 ROT (403 beim Anlegen) → erste Prüfung, einzeln markiert « EXT-15 fehlt ».
//  ② Testperson: « RETEST 3.5.5 Büro-Test », Eintritt 2026-10-01, Stundenlohn 20 €/h, Soll Tag 8 h. Test-Abwesenheiten (Urlaub/Krank/Feiertag) legt START fest: ohne sie Schritt 4/5 « NICHT GEPRÜFT » (Beträge aus Soll/Tag × Basissatz nur lesbar, wenn sie existieren).
//  ③ Fixgehalt anteilig (F2) / Konto nur Anzeige (F3) braucht eine zweite Testperson im Modus fix mit Eintritt mitten im Monat: START nennt sie, sonst NICHT GEPRÜFT.
//  ④ Schritt 7 « Büro-Monat schließen » schließt den GANZEN Büro-Monat (alle Personen, Wort SCHLIESSEN) → NICHT MÖGLICH auf Staging bis der Koordinator es ausdrücklich freigibt; lokal trocken geprüft.
//  ⑤ Feldsperre an Baustellen-Fiches (Stammdaten-Zeile ohne Marke) wird nur GELESEN (Feld disabled / Hinweis), nie geändert.
//  Menü-Ids: lohnauto (Lohn › Büro), stamm (Stammdaten, Einsatzbereich), lohnmonat, monat, bilanz.
// ============================================================
// RETEST 3.5.5 · Rolle lohn · Büro-Lohn, 8 Schritte Ende-zu-Ende. RETEST354_ZIEL=lokal → Trockenlauf (vite + PGlite-Double, Code des Fix-Zweigs).
// Schreibt NUR an der Testperson « RETEST 3.5.5 Büro-Test » ; nichts wird gelöscht. Passwort nur aus process.env.
import { sitzung, ende, punkt, pruefe, melde, nichtMoeglich as nm0, ampel, finde, klick, gehErsten, dialogText, toasts, meldungen, meldungText, beleg, geh, ERGEBNIS, ZIEL, LOKAL, MARKE355, istHaupt } from "../master/tuer355.mjs";

const rolle = "lohn";
const nichtMoeglich = (punkt, pruefung, grund) => melde("NICHT MÖGLICH", punkt, pruefung, rolle, grund);
const NAME = `${MARKE355} Büro-Test`;
const MONAT = "2026-10";
const BP = "[data-anker='lohn.buero-personal']", FORM = "[data-anker='lohn.buero-personal.form']";
const feld = (page, label) => page.locator(`${FORM} label`, { hasText: label }).locator("input").first();
const zeilen = (page) => page.evaluate((bp) => [...document.querySelectorAll(`${bp} tbody tr[data-buero-key]`)].map((tr) => ({ key: tr.dataset.bueroKey, name: ((tr.querySelector("td b") || {}).innerText || "").trim(), text: tr.innerText.replace(/\s+/g, " ").trim() })), BP);
const meine = async (page) => (await zeilen(page)).find((z) => z.name === NAME);   // GENAU die Testperson (nicht irgendeine Zeile mit der Marke)
async function bueroOeffnen(page) {
  if (!(await geh(page, "lohnauto"))) throw new Error("Menüeintrag Lohn (lohnauto) fehlt");
  await page.waitForFunction(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Büro"); if (b) b.click(); return !!b; }, null, { timeout: 30000 });
  await page.waitForSelector(BP, { timeout: 30000 });
  await page.waitForTimeout(1200);
}
async function wahl(page, wurzel, label, wert) {   // JosanWahl: Knopf .jw-knopf, Option [role=option][data-wert]
  await page.locator(`${wurzel} label`, { hasText: label }).first().locator(".jw-knopf").click();
  await page.locator(`[role=option][data-wert="${wert}"]`).first().click(); await page.waitForTimeout(300);
}
const hFeld = (page, wurzel, label, wert) => page.locator(`${wurzel} label`, { hasText: label }).first().locator("input").first().fill(wert);

// Koordinator-Freigabe #19 6485183426 (Monat 2026-10 Büro wieder öffnen mit Grund « RETEST 3.5.5 », Fix-Testperson « RETEST 3.5.5 Fix-Test », Schritt 7 schließen/öffnen, am Ende GESCHLOSSEN mit Grund « RETEST 3.5.5 Ende »).
// Ohne RETEST355_FREIGABE=6485183426 bleibt alles, was den Monat ändert, auf Staging NICHT MÖGLICH.
const FREIGABE = process.env.RETEST355_FREIGABE === "6485183426";
const FIX_NAME = `${MARKE355} Fix-Test`;
const textBody = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const wortSetzen = (page, wert) => page.evaluate((w) => { const i = document.querySelector("[role=dialog] input,[role=alertdialog] input,.modal input,.modal-bg input"); if (i) { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(i, w); i.dispatchEvent(new Event("input", { bubbles: true })); } return !!i; }, wert);
/** Wartet auf einen Toast mit diesem Text (ein älterer Toast eines vorherigen Schritts zählt nicht). */
async function warteToast(page, re, ms = 8000) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) {
    const t = await page.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
    const hit = t.find((x) => re.test(x)); if (hit) return hit;
    await page.waitForTimeout(250);
  }
  return "";
}
async function monatOeffnen(s, grund) {
  const { page, netz } = s; const m = netz.marke();
  if (!(await klick(page, /^Monat wieder öffnen$/))) return { ok: false, grund: "Knopf « Monat wieder öffnen » nicht sichtbar (Monat schon offen oder Recht fehlt)" };
  await page.waitForSelector("textarea", { timeout: 8000 }).catch(() => {});
  await page.locator("textarea").first().fill(grund);
  await klick(page, /^Öffnen$/);
  const t = await warteToast(page, /wieder geöffnet/, 8000); await page.waitForTimeout(1500);
  return { ok: !!t, toast: t, netz: netz.text(m) };
}
async function monatSchliessen(s) {
  const { page, netz } = s; const m = netz.marke();
  if (!(await klick(page, /Monat schließen$/))) return { ok: false, grund: "Knopf « Monat schließen » nicht sichtbar" };
  await page.waitForTimeout(800);
  const dlg = await dialogText(page); await wortSetzen(page, "SCHLIESSEN");
  await klick(page, /^Monat schließen$/, "[role=dialog],[role=alertdialog],.modal,.modal-bg");
  const t = await warteToast(page, /Monat geschlossen/, 10000); await page.waitForTimeout(1500);
  return { ok: !!t, toast: t, dlg: dlg.slice(0, 160), netz: netz.text(m) };
}

// ---------- Schritt 1: Anlegen (EXT-15 6404a4397; ohne → 403) ----------
async function s1(s) {
  const P = "1 Büro-Fiche anlegen"; const { page, netz } = s;
  await bueroOeffnen(page);
  if (await meine(page)) return melde("INFO", P, "Testperson besteht schon", rolle, "Anlegen übersprungen, Folgeschritte nutzen die vorhandene Zeile");
  if (!(await finde(page, /^\+ Büro-Mitarbeiter$/, BP)).length) return nichtMoeglich(P, "Knopf « + Büro-Mitarbeiter » sichtbar", "nicht sichtbar für lohn (Recht darfBueroAnlegen fehlt)");
  const m = netz.marke();
  await klick(page, /^\+ Büro-Mitarbeiter$/, BP); await page.waitForSelector(FORM, { timeout: 10000 });
  await feld(page, /^Name/).fill(NAME); await feld(page, "Funktion im Büro").fill("Retest");
  await feld(page, /^Eintritt/).fill("2026-10-01");
  await wahl(page, FORM, "Modus", "stunden");
  await feld(page, "Stundenlohn (€/h)").fill("20"); await feld(page, "Soll Tag (h)").fill("8");
  await klick(page, /^Anlegen$/, FORM);
  const me = await meldungen(page, FORM, 6000); await page.waitForTimeout(1500);
  const z = await meine(page); const net = netz.seit(m);
  const forbidden = net.some((f) => f.status === 403);
  if (forbidden) melde("NICHT OK", P, "EXT-15 fehlt (6404a4397): 403 beim Anlegen", rolle, netz.text(m));
  pruefe(!!z && !forbidden && me.toasts.some((t) => /angelegt/.test(t)), P, "Fiche angelegt (Zeile, Toast « angelegt », kein 403)", rolle, `Zeile: ${z ? z.text.slice(0, 120) : "—"} · ${meldungText(me)} · ${netz.text(m) || "HTTP ok"}`);
  await beleg(page, "01-buero-zeile", `${BP} tbody tr[data-buero-key]`);
}
// ---------- Freigabe-Schritte: Monat wieder öffnen, Fix-Testperson ----------
async function sOeffnen(s) {
  const P = "0 Büro-Monat 2026-10 wieder öffnen (Freigabe #19 6485183426)"; const { page } = s;
  await bueroOeffnen(page);
  if (!FREIGABE) return nichtMoeglich(P, "Monat wieder öffnen", "ohne Freigabe-Schalter RETEST355_FREIGABE nicht ausgeführt");
  if (!(await finde(page, /^Monat wieder öffnen$/)).length) return melde("INFO", P, "Monat ist schon offen", rolle, "nichts zu öffnen");
  const r = await monatOeffnen(s, "RETEST 3.5.5");
  pruefe(r.ok, P, "Monat 2026-10 Büro als lohn mit Grund « RETEST 3.5.5 » geöffnet", rolle, r.ok ? `${r.toast} · ${r.netz || "HTTP ok"}` : (r.grund || `${r.toast || "kein Toast"} · ${r.netz || ""}`));
}
async function sFix(s) {
  const P = "F2/F3/F4 Fix-Testperson"; const { page, netz } = s;
  await bueroOeffnen(page);
  if (!FREIGABE) return nichtMoeglich(P, "Fix-Testperson anlegen", "ohne Freigabe-Schalter nicht ausgeführt");
  let z = (await zeilen(page)).find((x) => x.name === FIX_NAME);
  if (!z) {
    const m = netz.marke();
    await klick(page, /^\+ Büro-Mitarbeiter$/, BP); await page.waitForSelector(FORM, { timeout: 10000 });
    await feld(page, /^Name/).fill(FIX_NAME); await feld(page, "Funktion im Büro").fill("Retest");
    await feld(page, /^Eintritt/).fill("2026-10-16");
    await wahl(page, FORM, "Modus", "fix");
    await feld(page, "Fixgehalt (€/Monat)").fill("3100"); await feld(page, "Soll Tag (h)").fill("8");
    await klick(page, /^Anlegen$/, FORM);
    const me = await meldungen(page, FORM, 6000); await page.waitForTimeout(1500);
    z = (await zeilen(page)).find((x) => x.name === FIX_NAME);
    pruefe(!!z && me.toasts.some((t) => /angelegt/.test(t)), P, "Fix-Testperson angelegt (Eintritt 16.10., 3100 €/Monat, Soll 8 h)", rolle, `${z ? z.text.slice(0, 120) : "—"} · ${meldungText(me)} · ${netz.text(m) || "HTTP ok"}`);
  } else melde("INFO", P, "Fix-Testperson besteht schon", rolle, z.text.slice(0, 120));
}

// ---------- Schritt 2: Bearbeiten ----------
async function s2(s) {
  const P = "2 Bearbeiten"; const { page, netz } = s;
  await bueroOeffnen(page); const z = await meine(page);
  if (!z) return nichtMoeglich(P, "Testperson bearbeiten", "Testperson nicht vorhanden (Schritt 1)");
  const m = netz.marke();
  await page.evaluate(({ bp, k }) => { const tr = document.querySelector(`${bp} tbody tr[data-buero-key="${CSS.escape(k)}"]`); const b = tr && [...tr.querySelectorAll("button")].find((x) => x.innerText.trim() === "Bearbeiten"); b && b.click(); }, { bp: BP, k: z.key });
  await page.waitForSelector(FORM, { timeout: 10000 });
  await feld(page, "Telefon").fill(`0171 555 ${String(Date.now() % 1000).padStart(3, "0")}`);   // jeder Lauf ein neuer Wert, sonst kein Toast bei « nichts geändert »
  await feld(page, /^Austritt/).fill("2026-12-31");
  await klick(page, /^Speichern$/, FORM);
  const me = await meldungen(page, FORM, 6000); await page.waitForTimeout(1500);
  pruefe(me.toasts.some((t) => /gespeichert/.test(t)) && !me.alarm.length, P, "Telefon + Austritt gespeichert", rolle, `${meldungText(me)} · ${netz.text(m) || "HTTP ok"}`);
  // 2b Stundenlohn muss nach dem Neuladen da sein und « gilt ab » zeigen (Befund 96462dfc0: Toast gespeichert, nach Reload leer)
  const lohnFeld = () => page.locator(`${FORM} label`, { hasText: "Stundenlohn (€/h)" }).locator("input").first();
  const formOffen = async () => { await bueroOeffnen(page); const zz = await meine(page); if (!zz) return false;
    await page.evaluate(({ bp, k }) => { const tr = document.querySelector(`${bp} tbody tr[data-buero-key="${CSS.escape(k)}"]`); [...(tr?.querySelectorAll("button") || [])].find((x) => x.innerText.trim() === "Bearbeiten")?.click(); }, { bp: BP, k: zz.key });
    await page.waitForSelector(FORM, { timeout: 10000 }); return true; };
  if (await formOffen()) {
    if (!(await lohnFeld().inputValue())) { await lohnFeld().fill("20"); await klick(page, /^Speichern$/, FORM); await toasts(page, 6000); await page.waitForTimeout(2000); }
    await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(3500);
    const ok2 = await formOffen(); const wert = ok2 ? await lohnFeld().inputValue() : "";
    const zeile = await meine(page); const gilt = await page.evaluate(() => /gilt ab/i.test(document.body.innerText));
    pruefe(wert === "20", P, "2b Stundenlohn 20 €/h nach Neuladen im Formular da", rolle, `Feld = « ${wert || "leer"} »`);
    pruefe(gilt || /ab \d\d\.\d\d\.\d{4}/.test(zeile ? zeile.text : ""), P, "2b « gilt ab » zum Stundenlohn sichtbar", rolle, (zeile ? zeile.text : "—").slice(0, 160) + (gilt ? " · Text « gilt ab » auf der Seite" : ""));
    await klick(page, /^Abbrechen$/, FORM);
  } else nichtMoeglich(P, "2b Stundenlohn nach Neuladen", "Testperson nicht vorhanden");
  melde("NICHT GEPRÜFT", P, "Vertragswechsel Stunde → Fixgehalt + bueroSoll (F4)", rolle, "Änderung des Modus an der Testperson würde den Lohn der Folgeschritte verändern; START entscheidet (zweite Testperson)");
}
// ---------- Schritt 3: Umstellen Baustelle ↔ Büro (Stammdaten) ----------
async function s3(s) {
  const P = "3 Umstellen Baustelle ↔ Büro"; const { page, netz } = s;
  // Befund aus dem Trockenlauf: das Menü der Rolle lohn hat KEINE Ansicht « stamm » (Einsatzbereich-Feld liegt dort, App.jsx Stammdaten); die Tür der Vorlage (einsatzbereichSetzen) ist auf Staging nicht aufrufbar.
  if (!(await page.evaluate(() => !!document.querySelector('[data-view="stamm"]')))) {
    nichtMoeglich(P, "Einsatzbereich in beide Richtungen umstellen (Oberfläche)", "Rolle lohn hat keine Ansicht Stammdaten (stamm) — Feld ma.einsatzbereich für lohn nicht erreichbar; BEFUND-KANDIDAT « lohn darf umstellen, aber hat die Maske nicht », bei START gegen Staging bestätigen");
    const h = await page.evaluate(() => [...document.querySelectorAll("[data-anker*='einsatzbereich'],[data-anker*='buero-hinweis']")].map((e) => (e.dataset.anker + ": " + (e.innerText || "")).replace(/\s+/g, " ").slice(0, 120)));
    return melde("INFO", P, "Hinweis Baustelle→Büro im Büro-Tab sichtbar (BueroHinweis)", rolle, h.join(" | ") || "keiner (nur bei Büro-Stunden einer Baustellen-Person)");
  }
  await page.waitForTimeout(1500);
  const zeile = () => page.evaluate((n) => { const tr = [...document.querySelectorAll("tr")].find((t) => (t.innerText || "").includes(n)); const w = tr && tr.querySelector("[data-anker='ma.einsatzbereich']"); return w ? { text: (w.innerText || "").replace(/\s+/g, " ").trim(), disabled: !!w.querySelector("button[disabled],[aria-disabled=true]") } : null; }, NAME);
  const a = await zeile();
  if (!a) return nichtMoeglich(P, "Einsatzbereich-Feld der Testperson", "Zeile/Feld nicht sichtbar in Stammdaten");
  melde("INFO", P, "Ausgangszustand", rolle, JSON.stringify(a));
  for (const [ziel, label, ab] of [["baustelle", "Baustelle", "2026-11-01"], ["buero", "Büro", "2026-11-01"]]) {
    const m = netz.marke();
    await page.evaluate(({ n }) => { const tr = [...document.querySelectorAll("tr")].find((t) => (t.innerText || "").includes(n)); tr?.querySelector("[data-anker='ma.einsatzbereich'] .jw-knopf")?.click(); }, { n: NAME });
    await page.locator(`[role=option][data-wert="${ziel}"]`).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(400);
    const ok = await klick(page, /^Umstellen$/);
    const t = await toasts(page, 5000); await page.waitForTimeout(1200);
    const d = await dialogText(page);
    pruefe(ok && t.some((x) => new RegExp(label).test(x)), P, `→ ${label} umgestellt (Toast, lohn darf beide Richtungen)`, rolle, `${t.join(" / ") || d || "—"} · ${netz.text(m) || "HTTP ok"}`);
  }
  // Endzustand wieder Büro (die Testperson soll im Büro-Tab bleiben).
  const b = await zeile(); pruefe(!!b && /Büro/.test(b.text), P, "Endzustand Büro", rolle, JSON.stringify(b));
}
// ---------- Schritt 4: Büro-Stunden erfassen + validieren ----------
const EINTRAEGE = [["2026-10-05", "08:00", "16:00"], ["2026-10-06", "08:00", "15:30"], ["2026-10-07", "22:00", "06:00"], ["2026-10-11", "09:00", "13:00"]];   // 8 + 7,5 + 8 + 4 = 27,5 h (Nacht und Sonntag OHNE Zuschlag)
async function s4(s) {
  const P = "4 Büro-Stunden erfassen + validieren"; const { page, netz } = s;
  await bueroOeffnen(page);
  if (!(await meine(page))) return nichtMoeglich(P, "Testperson wählen", "Testperson nicht vorhanden");
  const KART = "text=Büro-Tag erfassen";
  if (!(await page.locator(KART).count())) return nichtMoeglich(P, "Karte « Büro-Tag erfassen »", "nicht sichtbar (Erfassungsart « Tag für Tag » / Monat geschlossen / Recht)");
  await page.evaluate(() => { const b = [...document.querySelectorAll(".uk-karte")].find((k) => /Büro-Tag erfassen/.test(k.innerText)); if (b) b.setAttribute("data-r355", "erfassen"); });
  const rootSel = "[data-r355=erfassen]";
  let angelegt = 0;
  const koerper = await textBody(page);
  for (const [datum, von, bis] of EINTRAEGE) {
    const [j, mo, tg] = datum.split("-");
    if (new RegExp(`${tg}\\.${mo}\\.${j}\\s+${NAME.replace(/[.]/g, "\\.")}`).test(koerper)) { melde("INFO", P, `schon erfasst ${datum}`, rolle, "nicht doppelt erfasst"); angelegt++; continue; }
    const m = netz.marke();
    await page.locator(`${rootSel} label`, { hasText: "Mitarbeiter" }).first().locator(".jw-knopf").click();   // Option per Text (die Id der Testperson ist serverseitig)
    await page.locator("[role=option]", { hasText: NAME }).first().click();
    await hFeld(page, rootSel, "Datum", datum); await hFeld(page, rootSel, "von", von); await hFeld(page, rootSel, "bis", bis);
    await klick(page, /^Erfassen$/, rootSel);
    const t = await toasts(page, 4000); await page.waitForTimeout(800);
    if (!netz.seit(m).length) angelegt++;
    melde("INFO", P, `erfasst ${datum} ${von}–${bis}`, rolle, `${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
  }
  pruefe(angelegt === EINTRAEGE.length, P, "4 Einträge ohne HTTP-Fehler erfasst", rolle, `${angelegt}/${EINTRAEGE.length}`);
  // Validieren (data-anker lohn.buero.pruefen) — nur Zeilen der Testperson.
  const n = await page.evaluate((nm) => { let c = 0; for (const b of document.querySelectorAll("[data-anker='lohn.buero.pruefen']")) { const tr = b.closest("tr"); if (tr && (tr.innerText || "").includes(nm)) { b.click(); c++; } } return c; }, NAME);
  await page.waitForTimeout(2500);
  pruefe(n >= 1, P, "Einträge der Testperson validiert (Knopf lohn.buero.pruefen)", rolle, `${n} Knöpfe geklickt`);
}
// ---------- Schritt 5: Monat rechnen (Lesen) ----------
async function s5(s) {
  const P = "5 Monat rechnen"; const { page } = s;
  await bueroOeffnen(page);
  const txt = await page.evaluate((nm) => { const tr = [...document.querySelectorAll("tr")].filter((t) => (t.innerText || "").includes(nm)).map((t) => t.innerText.replace(/\s+/g, " ").trim()); return tr; }, NAME);
  melde("INFO", P, "Zeilen der Testperson in der Büro-Übersicht", rolle, txt.join(" || ").slice(0, 280) || "keine");
  const all = txt.join(" ");
  const gefunden = /27[,.]5/.test(all) && /550[,.]00|550 €|550\b/.test(all);
  if (!gefunden) melde("NICHT GEPRÜFT", P, "Selektor für Monatssumme der Testperson", rolle, "Trockenlauf: Zeilen mit dem Namen tragen Stunden/Betrag nicht in einer Zeile; Summenzeile (BueroTab Monatsübersicht) bei START aus dem Bildschirm lesen");
  else pruefe(true, P, "Stunden 27,5 h × 20 € = 550 € ohne Nacht-/Sonntagszuschlag (Büro nach Stunden, ohne Zuschläge)", rolle, all.slice(0, 200) || "—");
  melde("NICHT GEPRÜFT", P, "Urlaub/Krank/Feiertag = Soll/Tag × Basissatz (8 h ohne Soll); Krank bezahlt auch Teilzeit", rolle, "Test-Abwesenheiten der Testperson legt START fest; ohne sie keine Zeile zum Lesen");
  if (FREIGABE) {
    const k = await textBody(page); const i = k.indexOf(FIX_NAME);
    const fixZeile = i >= 0 ? k.slice(i, i + 260) : "";
    if (/1\.600,00|1600,00/.test(fixZeile)) pruefe(true, P, "F2 Fixgehalt 3100 € ab 16.10. anteilig nach Kalendertagen (16/31 = 1600 €)", rolle, fixZeile.slice(0, 220));
    else melde("NICHT GEPRÜFT", P, "F2 Fixgehalt anteilig (16/31 = 1600 €)", rolle, "Betrag der Fix-Testperson steht nicht in der Büro-Ansicht neben dem Namen (Selektor der Monatssumme unbekannt); kein Befund an der Rechnung");
    melde("NICHT GEPRÜFT", P, "F3 Stundenkonto bei Fixgehalt nur Anzeige", rolle, "keine eindeutige Anzeigestelle im Büro-Tab bekannt; Konto-Wert der Testperson nicht gelesen");
  } else melde("NICHT GEPRÜFT", P, "F2 Fixgehalt im Teilmonat anteilig (Kalendertage); F3 Stundenkonto bei Fixgehalt nur Anzeige", rolle, "braucht Testperson im Modus fix mit Eintritt im Monat — START");
}
// ---------- Schritt 6: DATEV (Büro) ----------
async function s6(s) {
  const P = "6 DATEV-Export (Büro)"; const { page, netz } = s;
  await bueroOeffnen(page);
  const k = await finde(page, /DATEV \(Büro\)/);
  if (!k.length) return nichtMoeglich(P, "Knopf « ⬇ DATEV (Büro) »", "nicht sichtbar");
  const m = netz.marke();
  const dl = page.waitForEvent("download", { timeout: 15000 }).catch(() => null);
  await klick(page, /DATEV \(Büro\)/);
  const d = await dl; const t = await toasts(page, 4000);
  let csv = ""; if (d) { try { const fs = await import("node:fs"); csv = fs.readFileSync(await d.path(), "utf8"); } catch { /* Datei nicht lesbar */ } }
  const dlg = await dialogText(page);
  if (!d && /Personalnummer|PNr/i.test(dlg)) return melde("NICHT GEPRÜFT", P, "Export erzeugt", rolle, "Garde EXT-06b verweigert: Testperson ohne DATEV-PNr (Dialog: " + dlg.slice(0, 120) + ") — PNr an der Testperson setzen? START entscheidet");
  if (!d && !t.length && !dlg) return melde("NICHT GEPRÜFT", P, "Export erzeugt", rolle, "Trockenlauf: Knopf geklickt, weder Datei noch Toast noch Dialog (Download im Double nicht abgefangen) — bei START gegen Staging lesen");
  pruefe(!!d || t.some((x) => /DATEV-Export Büro erzeugt/.test(x)), P, "Export erzeugt (Datei oder Toast)", rolle, `${d ? d.suggestedFilename() : "keine Datei"} · ${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
  if (csv) pruefe(/1010/.test(csv), P, "Lohnart 1010 (Stunden) in der Datei", rolle, `${csv.split("\n").length} Zeilen`);   // keine Namen/Beträge ausgeben
}
// ---------- Schritt 7: Monat schließen / öffnen ----------
async function s7(s) {
  const P = "7 Monat schließen und öffnen"; const { page } = s;
  if (!LOKAL && !FREIGABE) return nichtMoeglich(P, "Büro-Monat schließen", "schließt den GANZEN Büro-Monat 2026-10 (alle Personen); nur mit Freigabe #19 6485183426 (RETEST355_FREIGABE)");
  await bueroOeffnen(page);
  if ((await finde(page, /^Monat wieder öffnen$/)).length) return nichtMoeglich(P, "Monat schließen", "Monat ist noch geschlossen (Schritt 0 hat ihn nicht geöffnet)");
  const sperre7 = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Monat schließen$/.test((x.innerText || "").trim())); return b && b.disabled ? (b.title || "gesperrt") : ""; });
  if (sperre7) return nichtMoeglich(P, "Monat schließen", `Knopf gesperrt: « ${sperre7} » — ein fremder, ungeprüfter Eintrag (nicht Testdaten) blockiert das Schließen; ihn zu validieren oder abzulehnen ist nicht freigegeben. Monat bleibt OFFEN.`);
  const zu = await monatSchliessen(s);
  pruefe(zu.ok, P, "Monat geschlossen (Toast)", rolle, `${zu.toast || zu.grund || "—"} · Dialog: ${zu.dlg || "—"} · ${zu.netz || "HTTP ok"}`);
  await beleg(page, "07-monat-geschlossen", "[data-anker='lohn.buero-personal']");
  const zuText = await textBody(page);
  pruefe(zu.ok && /Monat wieder öffnen/.test(zuText) && !/Büro-Tag erfassen/.test(zuText), P, "geschlossen: Erfassung gesperrt, Knopf « Monat wieder öffnen » da", rolle, "Karte « Büro-Tag erfassen » weg");
  const auf = await monatOeffnen(s, "RETEST 3.5.5");
  pruefe(auf.ok, P, "sofort wieder geöffnet mit Grund « RETEST 3.5.5 »", rolle, `${auf.toast || auf.grund || "—"} · ${auf.netz || "HTTP ok"}`);
  const endText = await textBody(page);
  pruefe(auf.ok && /Büro-Tag erfassen/.test(endText), P, "offen: Erfassung wieder möglich", rolle, "Karte « Büro-Tag erfassen » da");
  if (!LOKAL) {   // Endzustand wie vorgefunden: GESCHLOSSEN (Freigabe 4). Grund beim Schließen laut Freigabe « RETEST 3.5.5 Ende » — die Maske fragt beim Schließen keinen Grund ; er steht hier und im Bericht.
    const ende2 = await monatSchliessen(s);
    pruefe(ende2.ok, P, "Endzustand: Monat 2026-10 Büro wieder GESCHLOSSEN (« RETEST 3.5.5 Ende »)", rolle, `${ende2.toast || ende2.grund || "—"} · ${ende2.netz || "HTTP ok"}`);
  }
}
// ---------- Schritt 8: Lohn-Monat, Monat, Bilanz ansehen ----------
async function s8(s) {
  const P = "8 Abrechnung + Statistik ansehen"; const { page, netz } = s;
  for (const view of ["lohnmonat", "monat", "bilanz"]) {
    const m = netz.marke(); const ok = await geh(page, view); await page.waitForTimeout(2500);
    const b = await page.evaluate(() => /Etwas ist schiefgelaufen|Fehler beim Laden|Something went wrong/i.test(document.body.innerText));
    if (!ok) { nichtMoeglich(P, `${view} öffnen`, "Menüeintrag fehlt für lohn"); continue; }
    pruefe(!b, P, `${view}: keine Fehlerseite`, rolle, netz.text(m) || "HTTP ok");
  }
}
// ---------- Feldsperre an Baustellen-Fiches (2e1ae93dc) — nur Lesen ----------
async function sperre(s) {
  const P = "Feldsperre lohn an Baustellen-Fiches (2e1ae93dc)"; const { page } = s;
  if (!(await page.evaluate(() => !!document.querySelector('[data-view="stamm"]')))) return nichtMoeglich(P, "Baustellen-Fiche lesen", "Rolle lohn hat keine Ansicht Stammdaten (stamm); Feldsperre nur über die Büro-Fiche (nur-verwaltung-Hinweis, lohn.buero-personal.nur-verwaltung) lesbar — bei START an einer Baustellen-Fiche der Büro-Liste (Ausgetretene/Baustelle) prüfen");
  await page.waitForTimeout(1500);
  const r = await page.evaluate((marke) => { const tr = [...document.querySelectorAll("tr")].find((t) => !(t.innerText || "").includes(marke) && t.querySelector("input,select,.jw-knopf")); return tr ? { disabled: [...tr.querySelectorAll("input,select")].filter((e) => e.disabled).length, felder: tr.querySelectorAll("input,select").length, hinweis: (tr.innerText || "").includes("nur Verwaltung") } : null; }, MARKE355);
  if (!r) return nichtMoeglich(P, "Baustellen-Fiche lesen", "keine Zeile ohne Marke mit Feldern sichtbar");
  melde("INFO", P, "gesperrte Felder / Felder / Hinweis (nur gelesen, nichts geändert)", rolle, `${r.disabled}/${r.felder} · Hinweis ${r.hinweis}`);
  pruefe(r.disabled > 0 || r.hinweis, P, "Baustellen-Fiche für lohn gesperrt oder mit Hinweis", rolle, `${r.disabled}/${r.felder}`);
}

export async function lauf() {
  const s = await sitzung(rolle);
  try {
    const NUR = process.env.RETEST355_NUR;   // z. B. « 2 » : nur diesen Schritt (Wiederholung eines roten Punktes)
    if (!NUR || NUR === "1") await punkt("1 Anlegen (EXT-15 6404a4397)", () => s1(s));
    if (!NUR || NUR === "2") await punkt("2 Bearbeiten", () => s2(s));
    if (NUR && NUR !== "9") return;
    if (!NUR || NUR === "0") await punkt("0 Monat öffnen", () => sOeffnen(s));
    if (!NUR || NUR === "0") await punkt("F Fix-Testperson", () => sFix(s));
    if (NUR === "0") return;
    await punkt("3 Umstellen Baustelle ↔ Büro", () => s3(s));
    await punkt("4 Büro-Stunden", () => s4(s));
    await punkt("5 Monat rechnen", () => s5(s));
    await punkt("6 DATEV (Büro)", () => s6(s));
    await punkt("7 Monat schließen", () => s7(s));
    await punkt("8 Abrechnung + Statistik", () => s8(s));
    await punkt("Feldsperre", () => sperre(s));
  } finally { await s.schliessen(); }
}

if (istHaupt(import.meta.url)) {
  console.log(`RETEST 3.5.5 lohn · Ziel ${ZIEL} · Start ${new Date().toISOString()}`);
  try { await lauf(); } finally { await ende(); }
  for (const z of ERGEBNIS) if (z.status !== "INFO") console.log(`${ampel(z.status).padEnd(13)} | ${z.punkt} | ${z.pruefung} | ${z.extra}`);
  const n = (f) => ERGEBNIS.filter((z) => f(z.status)).length;
  console.log(`ENDE · grün ${n((s) => s === "OK")} · rot ${n((s) => s === "NICHT OK")} · offen ${n((s) => s !== "OK" && s !== "NICHT OK" && s !== "INFO")}`);
  process.exitCode = n((s) => s === "NICHT OK") ? 1 : 0;
}
