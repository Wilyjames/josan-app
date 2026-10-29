#!/usr/bin/env node
// RETEST-355 R4 · master · Duplizieren (EXT-26) + Postfach-Hinweis — nur Kasten « RETEST 3.5.5 » in KW 45 (VT2609). Nichts wird gelöscht.
// Kasten = Route /plan/kw45-2026/kasten-<N> (Standard 41, via R4_KASTEN). Passwort nur aus process.env (Tür).
import { sitzung, ende, punkt, pruefe, melde, nichtMoeglich, ERGEBNIS, ZIEL, ampel, klick, dialogText, toasts, beleg, gehErsten, istHaupt, MARKE355 } from "./tuer355.mjs";
const P = "Duplizieren (EXT-26)"; const rolle = "master";
const BASIS = (process.env.RETEST354_URL || process.env.JOSAN_STAGING_URL || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/+$/, "");
const KASTEN = process.env.R4_KASTEN || "41";
const baustellen = async (page) => {   // Liste « Baustellen » (wochenplan.inhalt) in Reihenfolge der Kästen
  await page.evaluate(() => { const d = document.querySelector("[data-anker='wochenplan.inhalt']"); if (d && !d.open) d.querySelector("summary")?.click(); });
  await page.waitForTimeout(800);
  return page.evaluate(() => [...document.querySelectorAll("[data-anker='wochenplan.inhalt'] button,[data-anker='wochenplan.inhalt'] li,[data-anker='wochenplan.inhalt'] a")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean));
};
const oeffnen = async (page) => { await page.goto(`${BASIS}/plan/kw45-2026/kasten-${KASTEN}`); await page.waitForTimeout(6000); };
const name = (page) => page.evaluate(() => document.querySelector("input[placeholder^='Baustellen-Name']")?.value || "");

export async function lauf() {
  const s = await sitzung(rolle); const { page, netz } = s;
  try {
    await oeffnen(page);
    const n0 = await name(page);
    if (n0 !== MARKE355) return nichtMoeglich(P, `Kasten ${KASTEN} trägt die Marke « ${MARKE355} »`, `Name « ${n0} » — es wird nichts dupliziert`);
    const vorher = (await baustellen(page)); const marken = (a) => a.map((t, i) => [t, i]).filter(([t]) => t.startsWith(MARKE355)).map(([, i]) => i);
    melde("INFO", P, "Baustellen vorher", rolle, `${vorher.length} Einträge · Marke an ${marken(vorher).join(",") || "—"}`);
    const m = netz.marke();
    pruefe(await page.evaluate(() => document.querySelectorAll("[data-anker='kasten.duplizieren']").length) === 1, P, "Knopf data-anker=kasten.duplizieren sichtbar (1×)", rolle);
    await klick(page, /kasten\.duplizieren/); await page.waitForTimeout(800);
    await beleg(page, "r4-01-dialog", "[role=dialog],.modal");
    const dlg = await dialogText(page);
    pruefe(/Baustellenkasten duplizieren\?/.test(dlg), P, "Dialog « Baustellenkasten duplizieren? »", rolle, dlg.slice(0, 200));
    const ok = await klick(page, /^Duplizieren$/, "[role=dialog],.modal,.modal-bg");
    const t = await toasts(page, 6000); await page.waitForTimeout(2500);
    const nach = await baustellen(page);
    pruefe(ok && nach.length === vorher.length + 1, P, "Kopie angelegt (+1 Baustelle)", rolle, `${vorher.length} → ${nach.length} · Toast: ${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
    const mi = marken(nach); const orig = marken(vorher)[0];
    pruefe(mi.length === 2 && mi[1] === mi[0] + 1 && mi[0] === orig, P, "Kopie steht direkt hinter dem Original", rolle, `Marke an Position ${mi.join(",")} (Original war ${orig})`);
    await oeffnen(page); const reload = await baustellen(page);
    pruefe(JSON.stringify(reload) === JSON.stringify(nach), P, "Reihenfolge nach Reload gleich", rolle, `${nach.length} → ${reload.length} Einträge`);
    pruefe(marken(reload).length === 2, P, "kein Doppel (genau 2 Kästen mit der Marke)", rolle, `${marken(reload).length}`);
    // Postfach-Hinweis
    await gehErsten(page, ["postfach"]); await page.waitForTimeout(3000);
    const hin = await page.evaluate(() => [...document.querySelectorAll("[data-anker='postfach.gleicher-tag']")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
    melde("INFO", P, "Postfach: Hinweise sichtbar (Liste ohne Filter)", rolle, hin.join(" | ") || "keiner");
    return hin;
  } finally { await s.schliessen(); }
}
// ---------- Kollisions-Garde: zweiter Browser-Kontext, gleiches Konto (EXT-26 3.5.4.1) ----------
export async function garde() {
  const G = "Kollisions-Garde (EXT-26)";
  const a = await sitzung(rolle); const b = await sitzung(rolle, "telefon");
  try {
    // A bekommt die Echtzeit-Nachrichten von B nicht mit (WebSocket in A gekappt) — sonst übernimmt A die Änderung in 1–3 s und die Woche ist nicht « veraltet ».
    await a.page.routeWebSocket(/.*/, () => { /* nie zum Server verbunden: A bleibt auf altem Stand */ });
    await oeffnen(a.page); await oeffnen(b.page);
    if ((await name(a.page)) !== MARKE355 || (await name(b.page)) !== MARKE355) return nichtMoeglich(G, "Kasten mit Marke in beiden Kontexten", "Marke fehlt");
    const vorher = (await baustellen(a.page)).length;
    // B ändert die FOLGE der Tage des Test-Kastens (Tag « Di » dazu): die Garde vergleicht die Kasten-Kennungen (sid der Tage), nicht Feldinhalte (lib/duplikationFrisch.js).
    // erster noch nicht gewählter Tag des Test-Kastens (Di…So) wird in B dazugenommen — nur dann ändert sich die Folge der Tage wirklich
    let neu = "";
    for (const tag of ["Di", "Mi", "Do", "Fr", "Sa", "So"]) { const c = b.page.getByRole("button", { name: tag, exact: true }).first(); if (!/\bon\b/.test((await c.getAttribute("class")) || "")) { await c.click(); neu = tag; break; } }
    if (!neu) return nichtMoeglich(G, "Tag in B dazunehmen", "alle Tage des Test-Kastens schon gewählt");
    melde("INFO", G, "B nimmt Tag dazu", rolle, neu);
    await b.page.waitForTimeout(4500);
    // A drückt SOFORT, ohne Neuladen
    await a.page.evaluate(() => { window.__r4 = []; new MutationObserver(() => { const x = document.body.innerText.match(/Die Woche wurde inzwischen geändert[^\n]{0,200}/); if (x && !window.__r4.includes(x[0])) window.__r4.push(x[0]); }).observe(document.body, { childList: true, subtree: true, characterData: true }); });
    await klick(a.page, /kasten\.duplizieren/); await a.page.waitForTimeout(800);
    const dlgA = await dialogText(a.page);
    if (dlgA) await klick(a.page, /^Duplizieren$/, "[role=dialog],.modal,.modal-bg");
    await a.page.waitForTimeout(2500);
    await beleg(a.page, "r4-02-garde", "body");
    melde("INFO", G, "sichtbare Hinweise in A", rolle, await a.page.evaluate(() => [...document.querySelectorAll("[role=status],[role=alert],.toast,[class*=toast]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").slice(0, 200)).filter(Boolean).join(" | ") || "keine"));
    await a.page.waitForTimeout(1500);
    const t = await a.page.evaluate(() => window.__r4 || []);
    melde("INFO", G, "Dialog vor der Garde", rolle, dlgA ? "Dialog erschien, bestätigt" : "kein Dialog (Garde vor der Frage)");
    await a.page.waitForTimeout(1500);
    const nach = (await baustellen(a.page)).length;
    pruefe(/inzwischen geändert/.test(t.join(" ")) && /nichts dupliziert/i.test(t.join(" ")), G, "Toast « Die Woche wurde inzwischen geändert … Es wurde nichts dupliziert. »", rolle, t.join(" / ") || "kein Toast");
    pruefe(nach === vorher, G, "Baustellenzahl unverändert (nichts dupliziert)", rolle, `${vorher} → ${nach}`);
  } finally { await a.schliessen(); await b.schliessen(); }
}

if (istHaupt(import.meta.url)) {
  console.log(`RETEST-355 R4 · Ziel ${ZIEL} · ${new Date().toISOString()}`);
  try { if (process.env.R4_NUR_GARDE) await punkt("Kollisions-Garde", garde); else { await punkt(P, lauf); await punkt("Kollisions-Garde", garde); } } finally { await ende(); }
  for (const z of ERGEBNIS) if (z.status !== "INFO") console.log(`${ampel(z.status).padEnd(13)} | ${z.pruefung} | ${z.extra}`);
}
