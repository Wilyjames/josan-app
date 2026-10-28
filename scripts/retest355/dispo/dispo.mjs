#!/usr/bin/env node
// ============================================================
// OFFEN FÜR START (RETEST-355-R6 · Konto 3 · Vorbereitung Phase A — nur aus dem Code gelesen, Staging/Prod nicht berührt)
//  Rolle: einsatzleiter (roles.js DISPO_PLAN_SCHREIBT = master, chefin, einsatzleiter ; master ist R1). Konto 3 / Leitstand-3 = Sitzung « Ersatz ».
//  ① Geo-Cache EXT-25 (f4cbd1a9b): nach Kaltstart + Öffnen von lage/fahrgemeinschaft/unterkunft kein POST app_state « geo:… » vor der ersten Geste ; danach erlaubt.
//  ② Boot Dispo EXT-27 (fix/r355-boot @ 26ab5a1fe, Migration 20261030350100): Antworten der Kopf-Lesung (RPC dokumente_koepfe*/…offene_pflicht*) vor/nach « bedienbar »,
//     kein « data:image » im Kopf ; Menü-Badges (offenePflicht = [data-view=dokumente] .badge, nur wenn die Rolle den Eintrag hat). Gegenstück: node scripts/r355/boot-zeit.mjs (lokal, Netzmodell).
//  ③ Duplizieren EXT-26 (aa7115e17): data-anker kasten.duplizieren + postfach.gleicher-tag — NUR Wochen mit Marke « RETEST 3.5.5 » ; als einsatzleiter (nicht doppelt zu R1).
//  ④ Papierkorb Wochenplan EXT-21 (442ab75ee): Löschgeste je ein Eintrag der Testwoche ✓ als einsatzleiter ; Wiederherstellen (Menü « dokumente ») und Verlauf (« verlauf »)
//     hat einsatzleiter NICHT (roles.js) → NICHT MÖGLICH, außer START nennt ZWEITROLLE (RETEST355_ZWEITROLLE=chefin|verwaltung) — Rechte werden nie gelockert.
//  ⑤ Audit-Mappe (b91192773, .amp ≤ 1080 zentriert) : Menü « auditmappe » nur master/chefin → NICHT MÖGLICH als einsatzleiter, außer ZWEITROLLE.
//     Dossier-Tiroir (.jd-tiroir-knoepfe rechts, eine Zeile) bei 1280 und 390: Öffnung über data-anker dossier.* / dossiers.* (« Dossiers » im Lage-Schirm).
//  Testwoche: Baustellentitel « RETEST 3.5.5 » in VT2609 ; ohne Marke wird nichts dupliziert oder gelöscht. Dashboards-Reset und « 🗑 Baustelle » bleiben UNBERÜHRT.
//  Passwort nur aus process.env.JOSAN_V10_KAMPAGNE_PASSWORT. Trockenlauf: RETEST354_ZIEL=lokal node scripts/retest355/dispo/dispo.mjs
// ============================================================
import path from "node:path";
import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url));
process.env.RETEST354_BELEG ||= path.resolve(HIER, "../../../docs/AUTOPILOT/RETEST355/dispo", (process.env.RETEST354_ZIEL || "staging").toLowerCase() === "lokal" ? "lokal" : "staging");
const { sitzung, ende, punkt, pruefe, melde, ampel, finde, klick, gehErsten, ansichten, dialogText, toasts, beleg, ERGEBNIS, ZIEL, MARKE355, istHaupt } = await import("../master/tuer355.mjs");

const rolle = "einsatzleiter";
const nichtMoeglich = (punkt, pruefung, grund) => melde("NICHT MÖGLICH", punkt, pruefung, rolle, grund);
const ZWEITROLLE = process.env.RETEST355_ZWEITROLLE || "";
const WOCHENPLAN = ["plan", "wochenplan"];
const warte = (page, ms) => page.waitForTimeout(ms);
const hatMarke = (page) => page.evaluate((m) => (document.body.innerText || "").includes(m), MARKE355);

// ---------- ① Geo-Cache erst mit Geste (EXT-25) ----------
export async function geoCache(s) {
  const P = "Geo-Cache erst mit Geste (EXT-25)";
  const { page } = s;
  const posts = []; const h = (rq) => { if (rq.method() === "POST" && /\/rest\/v1\/app_state/.test(rq.url()) && /geo:/.test(rq.postData() || "")) posts.push(Date.now()); };
  page.on("request", h);
  try {
    await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav.side-nav, .side", { timeout: 60000 }).catch(() => {});
    const alle = await ansichten(page);
    const ziele = ["lage", "fahrgemeinschaft", "unterkunft", "fzliste"].filter((v) => alle.includes(v));
    if (!ziele.length) return nichtMoeglich(P, "Ansichten mit Geokodierung öffnen", `Menü-Ids ${alle.join(",") || "—"}: keine von lage/fahrgemeinschaft/unterkunft`);
    for (const v of ziele) { await page.evaluate((x) => document.querySelector(`[data-view="${x}"]`)?.click(), v); await warte(page, 3000); }
    pruefe(posts.length === 0, P, `Kaltstart + Öffnen (${ziele.join(", ")}) ohne Geste: 0 × POST app_state « geo:… »`, rolle, `${posts.length} Schreibungen`);
    const vor = posts.length;
    await page.mouse.click(700, 400); await warte(page, 2500);   // echte Geste im Inhalt (main.main); Menü zählt nicht
    melde("INFO", P, "nach erster echter Geste im Inhalt", rolle, `${posts.length - vor} Schreibungen (erlaubt: je Schlüssel einmal)`);
  } finally { page.off("request", h); }
}

// ---------- ② Boot Dispo: Kopf-Lesung vor/nach bedienbar (EXT-27) ----------
export async function bootKoepfe(s) {
  const P = "Boot Dispo · H5-Köpfe (EXT-27)";
  const { page } = s;
  const lese = []; let t0 = 0;
  const h = async (r) => { const u = r.url(); if (!/\/rest\/v1\/rpc\/dokumente_(koepfe|offene_pflicht)|\/rest\/v1\/rpc\/[a-z_]*koepfe/.test(u)) return;
    let b = ""; try { b = (await r.body()).toString("utf8"); } catch { /* Körper weg */ }
    lese.push({ t: Date.now() - t0, name: u.split("/rpc/")[1]?.split("?")[0] || u, bytes: b.length, bild: /data:image/.test(b) }); };
  page.on("response", h);
  try {
    t0 = Date.now();
    await page.reload({ waitUntil: "domcontentloaded" });
    const bedienbar = await page.waitForFunction(() => document.querySelector("nav.side-nav, .side") && !document.querySelector(".boot") && !/Lädt/.test((document.querySelector("main.main") || {}).innerText || ""), null, { timeout: 60000 }).then(() => Date.now() - t0).catch(() => null);
    await warte(page, 4000);
    if (bedienbar === null) return melde("NICHT GEPRÜFT", P, "bedienbar erreicht", rolle, "kein bedienbarer Zustand in 60 s");
    const vor = lese.filter((x) => x.t <= bedienbar), nach = lese.filter((x) => x.t > bedienbar);
    const sum = (a) => a.reduce((n, x) => n + x.bytes, 0);
    melde("INFO", P, "bedienbar nach (ms)", rolle, String(bedienbar));
    melde("INFO", P, "Bytes Kopf-Lesung vor bedienbar", rolle, `${sum(vor)} B in ${vor.length} Antworten (${[...new Set(vor.map((x) => x.name))].join(", ") || "—"})`);
    melde("INFO", P, "Bytes Kopf-Lesung nach bedienbar", rolle, `${sum(nach)} B in ${nach.length} Antworten (${[...new Set(nach.map((x) => x.name))].join(", ") || "—"})`);
    if (!lese.length) melde("NICHT GEPRÜFT", P, "Kopf ohne data:-Bilder", rolle, "keine Kopf-Lesung beobachtet (Rolle liest keine Köpfe oder Weiche aus)");
    else pruefe(!lese.some((x) => x.bild), P, "Kopf ohne data:-Bilder (Whitelist)", rolle, `${lese.length} Antworten geprüft`);
    const badges = await page.evaluate(() => [...document.querySelectorAll("[data-view]")].map((b) => ({ v: b.dataset.view, z: (b.querySelector(".badge") || {}).innerText })).filter((x) => x.z));
    melde("INFO", P, "Menü-Badges (offenePflicht = dokumente ; LN-Zähler = ln/wa)", rolle, badges.map((b) => `${b.v}=${b.z}`).join(", ") || "keine");
    melde("NICHT GEPRÜFT", P, "planFolger-Kopf unverändert", rolle, "kein Vorher-Beleg der Kopf-Form außerhalb von boot-zeit.mjs (Bank) — START benennt die Referenz");
  } finally { page.off("response", h); }
}

// ---------- ③ Duplizieren (EXT-26) — nur Testwoche ----------
const reihe = (page) => page.evaluate(() => [...document.querySelectorAll("[data-kasten]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 60)));
export async function duplizieren(s) {
  const P = "Duplizieren EXT-26";
  const { page, netz } = s;
  if (!(await gehErsten(page, WOCHENPLAN))) return nichtMoeglich(P, "Wochenplan öffnen", "kein Menüeintrag");
  const dup = await finde(page, /kasten\.duplizieren/);
  if (!dup.length) return nichtMoeglich(P, "Knopf kasten.duplizieren sichtbar", "keiner sichtbar (Testwoche nicht gewählt oder Staging ohne EXT-26)");
  if (!(await hatMarke(page))) return nichtMoeglich(P, `Testwoche « ${MARKE355} » sichtbar`, "keine Woche mit der Marke offen — nichts dupliziert");
  const vorher = await reihe(page); const m = netz.marke();
  await klick(page, /kasten\.duplizieren/); await warte(page, 800);
  await beleg(page, "01-duplizieren-dialog", "[role=dialog],.modal");
  const dlg = await dialogText(page);
  pruefe(/Baustellenkasten duplizieren\?/.test(dlg), P, "Dialog « Baustellenkasten duplizieren? »", rolle, dlg.slice(0, 200));
  const ok = await klick(page, /^Duplizieren$/, "[role=dialog],.modal,.modal-bg");
  const t = await toasts(page, 5000); await warte(page, 1500);
  const nach = await reihe(page);
  pruefe(ok && nach.length === vorher.length + 1, P, "Kopie angelegt (genau ein Kasten mehr)", rolle, `${vorher.length} → ${nach.length} · Toast: ${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
  const i = nach.findIndex((x, k) => x !== vorher[k]);   // erster Unterschied = die eingefügte Kopie
  pruefe(i > 0 && nach[i] === nach[i - 1], P, "Kopie direkt hinter dem Original (Nachbar gleicher Titel)", rolle, i > 0 ? `Position ${i + 1} von ${nach.length}` : "keine Abweichung gefunden");
  await page.reload({ waitUntil: "domcontentloaded" }); await warte(page, 3500); await gehErsten(page, WOCHENPLAN); await warte(page, 1500);
  const rl = await reihe(page);
  pruefe(JSON.stringify(rl) === JSON.stringify(nach), P, "Reihenfolge nach Reload gleich", rolle, `${nach.length} → ${rl.length} Kästen`);
  melde("NICHT GEPRÜFT", P, "Kollisions-Garde (zweites Gerät ändert die Woche)", rolle, "zweites Gerät nötig — nur auf START-Vorschlag");
  if (!(await gehErsten(page, ["postfach"]))) return nichtMoeglich(P, "Postfach öffnen", "kein Menüeintrag postfach");
  await warte(page, 2500);
  const hinw = await page.evaluate(() => [...document.querySelectorAll("[data-anker='postfach.gleicher-tag']")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
  pruefe(hinw.some((x) => /Kästen am selben Tag: Original und Kopie erhalten dasselbe LN/.test(x)), P, "Postfach-Hinweis postfach.gleicher-tag", rolle, hinw.join(" | ") || "kein Hinweis sichtbar (Ziel der Testwoche im Postfach wählen)");
}

// ---------- ④ Papierkorb Wochenplan (EXT-21) ----------
export async function papierkorb(s) {
  const P = "Papierkorb Wochenplan EXT-21";
  const { page, netz } = s;
  if (!(await gehErsten(page, WOCHENPLAN))) return nichtMoeglich(P, "Wochenplan öffnen", "kein Menüeintrag");
  if (!(await hatMarke(page))) return nichtMoeglich(P, `Testwoche « ${MARKE355} » sichtbar`, "keine Woche mit der Marke offen; nichts gelöscht");
  const k = await finde(page, /wochenplan\.zeile-loeschen/);
  if (!k.length) nichtMoeglich(P, "Löschgeste « 🗑 Zeile » (wochenplan.zeile-loeschen)", "nicht sichtbar");
  else {
    const m = netz.marke(); await klick(page, /wochenplan\.zeile-loeschen/); await warte(page, 600);
    const txt = await dialogText(page);
    pruefe(/30 Tage im Papierkorb/.test(txt), P, "Dialogtext « 30 Tage im Papierkorb »", rolle, txt.slice(0, 200) || "kein Dialog");
    await page.evaluate(() => { const i = document.querySelector("[role=dialog] input,[role=alertdialog] input,.modal input"); if (i) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, "LÖSCHEN"); i.dispatchEvent(new Event("input", { bubbles: true })); } });
    await klick(page, /^(OK, Zeile löschen|OK|Löschen)$/i, "[role=dialog],[role=alertdialog],.modal,.modal-bg");
    const t = await toasts(page, 4000);
    pruefe(t.length > 0, P, "Zeile gelöscht (Toast)", rolle, `${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
  }
  const alle = await ansichten(page);
  if (!alle.includes("dokumente")) {
    if (!ZWEITROLLE) {
      nichtMoeglich(P, "Wiederherstellen (Papierkorb, data-testid=papierkorb-wiederherstellen)", `Rolle ${rolle} hat die Ansicht « dokumente » nicht (roles.js) — Rechte werden nicht gelockert; START kann RETEST355_ZWEITROLLE nennen`);
      return nichtMoeglich(P, "1 Verlauf-Zeile « wiederhergestellt von … » / Fiche bytegleich", `Ansichten verlauf/dokumente nicht für ${rolle}`);
    }
    return melde("NICHT GEPRÜFT", P, "Wiederherstellen/Verlauf", ZWEITROLLE, "ZWEITROLLE-Pfad: nach START in eigener Sitzung (sitzung(ZWEITROLLE)) — hier nur gemeldet");
  }
}

// ---------- ⑤ Audit-Mappe + Dossier-Tiroir bei 1280 / 390 ----------
const GROESSEN = [["1280", { width: 1280, height: 900 }], ["390", { width: 390, height: 844 }]];
export async function auditMappe(s) {
  const P = "Audit-Mappe (b91192773)";
  const { page } = s;
  const alle = await ansichten(page);
  if (!alle.includes("auditmappe")) return nichtMoeglich(P, ".amp ≤ 1080 px zentriert bei 1280 und 390", `Rolle ${rolle} hat « auditmappe » nicht (nur master/chefin, roles.js) — keine Rechte gelockert`);
  await gehErsten(page, ["auditmappe"]); await warte(page, 2500);
  for (const [name, vp] of GROESSEN) {
    await page.setViewportSize(vp); await warte(page, 600);
    const r = await page.evaluate(() => { const a = document.querySelector(".amp"); if (!a) return null; const b = a.getBoundingClientRect(); return { w: Math.round(b.width), l: Math.round(b.left), rechts: Math.round(innerWidth - b.right), scroll: document.documentElement.scrollWidth > innerWidth + 1 }; });
    if (!r) { melde("NICHT GEPRÜFT", P, `.amp bei ${name}`, rolle, "Element .amp nicht gefunden"); continue; }
    const mitte = name === "1280" ? Math.abs(r.l - r.rechts) <= 2 : true;
    pruefe(r.w <= 1080 && mitte && !r.scroll, P, `.amp ≤ 1080 px${name === "1280" ? " zentriert" : ""}, kein Quer-Scroll bei ${name}`, rolle, `Breite ${r.w} · links ${r.l} · rechts ${r.rechts} · Quer-Scroll ${r.scroll}`);
    await beleg(page, `02-auditmappe-${name}`, ".amp");
  }
}
export async function dossierTiroir(s) {
  const P = "Dossier-Tiroir (b91192773)";
  const { page } = s;
  await page.setViewportSize(GROESSEN[0][1]);
  const alle = await ansichten(page);
  if (alle.includes("lage")) { await gehErsten(page, ["lage"]); await warte(page, 2500); }
  const dossierKnopf = await finde(page, /^dossiers?\b|Alle Dossiers|dossier/i);
  if (!dossierKnopf.length) return nichtMoeglich(P, "Dossier-Tiroir öffnen", "kein Dossier-Zugang in der Lage sichtbar (Testdaten ohne Dossier) — START nennt den Einstieg");
  await klick(page, /^dossiers?\b|Alle Dossiers|dossier/i); await warte(page, 1500);
  if (!(await page.$(".jd-tiroir-knoepfe"))) return nichtMoeglich(P, ".jd-tiroir-knoepfe sichtbar", "Dossier (Einzelansicht) nicht geöffnet — nur die Liste (dossiers.tor) liegt offen");
  for (const [name, vp] of GROESSEN) {
    await page.setViewportSize(vp); await warte(page, 600);
    const r = await page.evaluate(() => { const c = document.querySelector(".jd-tiroir-knoepfe"); if (!c) return null; const kn = [...c.children].map((e) => e.getBoundingClientRect()); const cb = c.getBoundingClientRect(); const t = c.closest(".jd-tiroir").getBoundingClientRect();
      return { n: kn.length, eineZeile: kn.every((b) => Math.abs(b.top - kn[0].top) <= 4), rechts: Math.round(t.right - Math.max(...kn.map((b) => b.right))), flex: getComputedStyle(c).justifyContent }; });
    if (!r) { melde("NICHT GEPRÜFT", P, `Knöpfe bei ${name}`, rolle, "Tiroir geschlossen"); continue; }
    pruefe(r.eineZeile && r.rechts <= 24 && /flex-end/.test(r.flex), P, `Tiroir-Knöpfe rechts in einer Zeile bei ${name}`, rolle, `${r.n} Knöpfe · Abstand rechts ${r.rechts} px · justify ${r.flex} · eine Zeile ${r.eineZeile}`);
    await beleg(page, `03-dossier-tiroir-${name}`, ".jd-tiroir-kopf");
  }
}

export async function lauf() {
  const s = await sitzung(rolle);
  try {
    await punkt("Geo-Cache erst mit Geste (EXT-25)", () => geoCache(s));
    await punkt("Boot Dispo · H5-Köpfe (EXT-27)", () => bootKoepfe(s));
    await punkt("Duplizieren EXT-26", () => duplizieren(s));
    await punkt("Papierkorb Wochenplan EXT-21", () => papierkorb(s));
    await punkt("Audit-Mappe (b91192773)", () => auditMappe(s));
    await punkt("Dossier-Tiroir (b91192773)", () => dossierTiroir(s));
  } finally { await s.schliessen(); }
}

if (istHaupt(import.meta.url)) {
  console.log(`RETEST 3.5.5 dispo (R6) · Ziel ${ZIEL} · Rolle ${rolle} · Start ${new Date().toISOString()}`);
  try { await lauf(); } finally { await ende(); }
  for (const z of ERGEBNIS) if (z.status !== "INFO") console.log(`${ampel(z.status).padEnd(13)} | ${z.punkt} | ${z.pruefung} | ${z.extra}`);
  const n = (f) => ERGEBNIS.filter((z) => f(z.status)).length;
  console.log(`ENDE · grün ${n((x) => x === "OK")} · rot ${n((x) => x === "NICHT OK")} · offen ${n((x) => x !== "OK" && x !== "NICHT OK" && x !== "INFO")}`);
  process.exitCode = n((x) => x === "NICHT OK") ? 1 : 0;
}
