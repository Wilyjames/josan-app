// RETEST 3.5.5 · R8 (Konto 3, Zweig ext/retest355-chefin-k3) — Sichtprüfung bei 1280 und 390, NUR LESEND (keine Testdaten, nichts anlegen).
//   · Audit-Mappe: .amp zentrierte Spalte ≤ 1080 px              (view auditmappe, Rolle chefin; sonst master)
//   · Dossier-Tiroir: .jd-tiroir-knoepfe in EINER Zeile, rechts  (aside[data-anker="dossier.tor"])
//   · Funktionsliste Stammdaten > Funktionen bis zum Ende scrollbar (EXT-24 Option A: .fnl-liste max-height + overflow-y:auto, overscroll auto)
// Lauf:  RETEST354_ZIEL=lokal node scripts/retest355/chefin/r8.mjs          (Trockenlauf: vite + PGlite-Double, erfundene Daten)
//        node scripts/retest355/chefin/r8.mjs                               (Staging, erst nach „STAGING FREI 3.5.5 <SHA>"; Passwort nur aus process.env)
//        RETEST355_ROLLE=master  wenn chefin eine Ansicht nicht sieht.
// Jeder Punkt: grün/rot mit Zahl/Selektor + Screenshot (nur VT2609-/Bankdaten, im BELEG-Ordner, nie committen).
import { KONTO } from "../../retest354/gemeinsam.mjs";
import { sitzung, ende, melde, pruefe, geh, beleg, punkt, GERAET, LOKAL } from "../../retest354/tuer.mjs";

KONTO.unterkunft ??= "p-rolle-unterkunft@josan-test.invalid";
const ROLLE = process.env.RETEST355_ROLLE || "chefin";
const NUR = process.env.RETEST355_NUR || "";   // "tiroir" : nur den Dossier-Tiroir (Nachtrag mit einsatzleiter/unterkunft)
const P = { amp: "R8 Audit-Mappe .amp", tiroir: "R8 Dossier-Tiroir-Knöpfe", fnl: "R8 Funktionsliste scrollbar" };

async function amp(page, g) {
  const ok = await geh(page, "auditmappe");
  if (!ok) return melde("NICHT MÖGLICH", P.amp, `Menü Audit-Mappe (${g})`, ROLLE, "data-view=auditmappe nicht im Menü dieser Rolle");
  await page.waitForSelector(".amp", { timeout: 20000 }).catch(() => {});
  const m = await page.evaluate(() => {
    const e = document.querySelector(".amp"); if (!e) return null;
    const r = e.getBoundingClientRect(), vw = document.documentElement.clientWidth, par = e.parentElement.getBoundingClientRect();
    return { b: Math.round(r.width), l: Math.round(r.left), re: Math.round(vw - r.right), pl: Math.round(r.left - par.left), pr: Math.round(par.right - r.right), vw, hscroll: document.documentElement.scrollWidth > vw + 1 };
  });
  if (!m) return melde("NICHT OK", P.amp, `.amp vorhanden (${g})`, ROLLE, "Selektor .amp fehlt");
  const zentriert = Math.abs(m.pl - m.pr) <= 2;
  pruefe(m.b <= 1080 && zentriert && !m.hscroll, P.amp, `.amp ≤1080 px, zentriert, kein Quer-Scroll (${g})`, ROLLE,
    `Breite ${m.b} px · Rand links ${m.pl} / rechts ${m.pr} · Fenster ${m.vw}${m.hscroll ? " · QUER-SCROLL" : ""} · ${await beleg(page, `r8-amp-${g}`, ".amp")}`);
}

async function tiroir(page, g) {
  // Tiroir öffnen: vorhandener Dossier-Anker (Posteingang/Smart) anklicken; sonst NICHT GEPRÜFT mit Grund.
  let offen = await page.$('aside[data-anker="dossier.tor"]');
  if (!offen) {
    for (const v of ["lage", "abweichungen"]) {
      if (!(await page.$(`[data-view="${v}"]`)) || !(await geh(page, v))) continue;
      const k = await page.evaluate(() => { const b = document.querySelector('[data-anker="lage.dossiers.oeffnen"], [data-anker="nk.dossier"], button[data-dossier-id]'); if (b) { b.click(); return true; } return false; });
      await page.waitForTimeout(1200);
      if (k && (offen = await page.$('aside[data-anker="dossier.tor"]'))) break;
    }
  }
  if (!offen) return melde("NICHT GEPRÜFT", P.tiroir, `Tiroir öffnen (${g})`, ROLLE, "kein Dossier erreichbar (Lage → „Dossiers öffnen“ zeigt die Dossier-Liste; leer (dossiers.leer) oder ohne Eintrag) — es braucht ein bestehendes Dossier");
  const m = await page.evaluate(() => {
    const k = document.querySelector(".jd-tiroir-knoepfe"), a = document.querySelector('aside[data-anker="dossier.tor"]'); if (!k) return null;
    const bs = [...k.querySelectorAll("button")].map((b) => b.getBoundingClientRect()), r = k.getBoundingClientRect(), ar = a.getBoundingClientRect();
    return { n: bs.length, zeilen: new Set(bs.map((b) => Math.round(b.top))).size, rechtsLuecke: Math.round(ar.right - r.right), lage: getComputedStyle(k).display };
  });
  if (!m) return melde("NICHT OK", P.tiroir, `.jd-tiroir-knoepfe vorhanden (${g})`, ROLLE, "Selektor fehlt");
  // 1280: eine Zeile, rechts. 390: Umbruch erlaubt (flex-wrap), aber rechtsbündig.
  const einZeile = m.zeilen === 1;
  pruefe(g === "desktop" ? einZeile && m.rechtsLuecke < 40 : m.rechtsLuecke < 40, P.tiroir, `Knöpfe ${g === "desktop" ? "in einer Zeile, rechts" : "rechtsbündig (Umbruch erlaubt)"} (${g})`, ROLLE,
    `${m.n} Knöpfe · ${m.zeilen} Zeile(n) · Abstand zum rechten Rand ${m.rechtsLuecke} px · ${await beleg(page, `r8-tiroir-${g}`, 'aside[data-anker="dossier.tor"]')}`);
  await page.keyboard.press("Escape");
}

async function fnl(page, g) {
  if (!(await geh(page, "stamm"))) return melde("NICHT MÖGLICH", P.fnl, `Menü Stammdaten (${g})`, ROLLE, "data-view=stamm nicht im Menü dieser Rolle");
  const da = await page.waitForSelector('[data-testid="fnl-liste"]', { timeout: 20000, state: "attached" }).catch(() => null);
  if (!da) return melde("NICHT GEPRÜFT", P.fnl, `Funktionsliste (${g})`, ROLLE, "fnl-liste nicht gerendert (Reiter/Abschnitt Funktionen nicht erreicht oder nicht für diese Rolle)");
  await da.scrollIntoViewIfNeeded();
  const m = await page.evaluate(async () => {
    const l = document.querySelector('[data-testid="fnl-liste"]'), cs = getComputedStyle(l);
    const vorher = { sh: l.scrollHeight, ch: l.clientHeight, mh: cs.maxHeight, oy: cs.overflowY, ob: cs.overscrollBehaviorY, zeilen: l.querySelectorAll('[data-anker="funktionsliste.zeile"]').length };
    l.scrollTop = l.scrollHeight; await new Promise((r) => setTimeout(r, 300));
    const ende = Math.abs(l.scrollTop + l.clientHeight - l.scrollHeight) <= 2;
    const letzte = l.querySelector('[data-anker="funktionsliste.zeile"]:last-child')?.getBoundingClientRect();
    const lr = l.getBoundingClientRect();
    return { ...vorher, ende, letzteSichtbar: !!letzte && letzte.bottom <= lr.bottom + 2 };
  });
  const begrenzt = m.sh > m.ch;   // sonst nichts zu scrollen (wenige Zeilen) → trotzdem Regel prüfen
  pruefe(m.oy === "auto" && m.ob === "auto" && m.ende && m.letzteSichtbar, P.fnl, `bis zum Ende scrollbar, letzte Zeile erreichbar (${g})`, ROLLE,
    `${m.zeilen} Zeilen · scrollHeight ${m.sh} / clientHeight ${m.ch} · max-height ${m.mh} · overflow-y ${m.oy} · overscroll ${m.ob}${begrenzt ? "" : " · Liste kürzer als Fenster, nichts zu scrollen"} · ${await beleg(page, `r8-fnl-${g}`, '[data-testid="fnl-liste"]')}`);
}

for (const g of ["desktop", "telefon"]) {
  let s; try { s = await sitzung(ROLLE, g); } catch (e) { melde("NICHT GEPRÜFT", "R8 Sitzung", g, ROLLE, String(e.message).split("\n")[0]); continue; }
  const b = GERAET[g]; await s.page.setViewportSize(b).catch(() => {});
  if (!NUR) await punkt(P.amp, () => amp(s.page, g));
  await punkt(P.tiroir, () => tiroir(s.page, g));
  if (!NUR) await punkt(P.fnl, () => fnl(s.page, g));
  await s.schliessen();
}
await ende();
console.log(`R8 fertig · Ziel ${LOKAL ? "lokal (Trockenlauf)" : "Staging"}`);
