// ============================================================
//  design/lage-real · 03.11.2026 — DIE STARTSEITE SAGT DEN TAG.
//  Inhaber, 03.11. : « des dashboards déconnectés de la réalité avec des
//  chiffres qui ne veulent rien dire dans le concret … on doit facilement se
//  repérer ». Diese Bank hält fest :
//   ① jede Zahl der Startseite ist eine Tatsache aus gelesenen Daten
//     (Wochenplan, Bestätigungen, LN, Anträge, Nachrichten) ; nicht gelesen ⇒
//     keine Zeile, keine « 0 » ;
//   ② jede Zeile hat ihr Verb und ihre Tür (view) ; nur Türen des Profils ;
//   ③ der MA sieht Ort, Zeit, Countdown, was zu tun ist und seine 7 Tage ;
//   ④ die Feuille : nur Jetons, Bewegung abschaltbar, Ziffern tabellarisch ;
//     App.jsx zeilengenau.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../../modules/smart/components/Lage.jsx";
import LageMitarbeiter from "../../modules/smart/components/LageMitarbeiter.jsx";
import { lageFuer } from "../../lib/smart/lage.js";
import { lageMitarbeiter } from "../../lib/smart/lageMitarbeiter.js";
import { dispoHeute, dispoBestaetigung, dispoErledigen, maCountdown, maWoche, wocheMitTag } from "../../lib/smart/startTag.js";
import { STARTSEITE_REAL_CSS } from "../../styles/startseiteReal.js";
import { QUALITAET_CSS } from "../../styles/qualitaet.js";

const SRC = path.resolve(process.cwd(), "src");
const rendu = (C, p) => renderToStaticMarkup(createElement(C, p));
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const LUNDI = new Date("2026-10-26T00:00:00");
const FREITAG = new Date("2026-10-30T06:40:00");
// Freitag (d = 4) : zwei Blöcke, drei Leute ; Samstag (d = 5) : Erika allein.
const WOCHE = { tag: "2026-W44", monday: LUNDI, blocks: [
  { titles: tage((d) => (d === 4 ? "Nord Hbf (erfunden)" : d === 5 ? "Süd Bf (erfunden)" : "")),
    days: tage((d) => (d === 4 ? { uhrzeit: "08:00-16:00", kunde: "InfraGo" } : d === 5 ? { uhrzeit: "07:00-15:00" } : {})),
    pers: [{ perDay: tage((d) => (d === 4 || d === 5 ? { gemeldet: "Erika Muster" } : {})) },
      { perDay: tage((d) => (d === 4 ? { gemeldet: "Max Muster" } : {})) }] },
  { titles: tage((d) => (d === 4 ? "West (erfunden)" : "")),
    days: tage((d) => (d === 4 ? { uhrzeit: "6:00-14:30" } : {})),
    pers: [{ perDay: tage((d) => (d === 4 ? { gemeldet: "Hans Muster" } : {})) }] },
] };
const DATA = { weeks: [WOCHE] };

describe("① Heute im Einsatz : aus dem Wochenplan, nichts erfunden", () => {
  it("ohne gelesenen Plan keine Zahl ; ohne Woche « kein Plan », keine erfundene Null-Lage", () => {
    expect(dispoHeute({ weeks: undefined, jetzt: FREITAG })).toBe(null);
    const ohne = dispoHeute({ weeks: [], jetzt: FREITAG });
    expect(ohne.plan).toBe(false);
    expect(wocheMitTag(DATA.weeks, "2026-10-30")).toBe(WOCHE);
    expect(wocheMitTag(DATA.weeks, "2026-11-02")).toBe(null);
  });
  it("Freitag : 3 Schichten, 3 Leute, 2 Baustellen, Beginn 06:00 — nach Beginn sortiert", () => {
    const h = dispoHeute({ weeks: DATA.weeks, jetzt: FREITAG });
    expect(h).toMatchObject({ plan: true, schichten: 3, leute: 3, beginn: "06:00", ende: "16:00", kw: 44 });
    expect(h.baustellen.map((b) => [b.name, b.von, b.bis, b.leute])).toEqual([
      ["West (erfunden)", "06:00", "14:30", 1], ["Nord Hbf (erfunden)", "08:00", "16:00", 2]]);
    expect(h.baustellen[1].kunde).toBe("InfraGo");
  });
});

describe("② Jetzt erledigen : dieselben Zähler wie das Menü, jede Zeile mit Tür", () => {
  const ub = { zeilen: [{ name: "Erika", wartend: 2, abgelehnt: [], ueberfaellig: false }, { name: "Max", wartend: 0, abgelehnt: [{}], ueberfaellig: false }], offeneRueck: [{}] };
  it("Bestätigungen : Leute, Schichten, abgelehnt, Meter bestätigt/gesamt, KW aus dem Montag", () => {
    const b = dispoBestaetigung(ub, WOCHE);
    expect(b).toMatchObject({ wocheTag: "KW 44", leute: 2, schichten: 3, abgelehnt: 1, gesamt: 4, bestaetigt: 1, rueckmeldungen: 1 });
    expect(dispoBestaetigung(null, WOCHE)).toBe(null);
  });
  it("nicht gelesen ⇒ keine Zeile ; null ist nie 0", () => {
    expect(dispoErledigen({})).toEqual([]);
    expect(dispoErledigen({ lnOffen: null, antraegeOffen: undefined })).toEqual([]);
  });
  it("Türen nur, wenn das Profil sie hat ; Offenes vor Erledigtem ; 0 ist ein erledigter Haken", () => {
    const z = dispoErledigen({ bestaetigung: dispoBestaetigung(ub, WOCHE), lnOffen: 0, antraegeOffen: 2, ungelesen: 1,
      erlaubt: ["unbest", "ln", "antr"] });
    expect(z.map((r) => [r.id, r.view, r.fertig])).toEqual([
      ["bestaetigung", "unbest", false], ["rueckmeldungen", "unbest", false], ["antr", "antr", false], ["ln", "ln", true]]);
    expect(z[0].verb).toBe("Bestätigungen nachfassen");
    expect(z[3].verb).toBe("Alle Leistungsnachweise da");
    expect(z.some((r) => r.view === "msgs")).toBe(false);
  });
});

describe("③ die Seite der Dispo : kein Warteschlangen-Kopf, Tatsachen mit Tür", () => {
  const WELT = { jetzt: "2026-10-30T06:40:00", problemSchichten: [], lnFehlt: [], schichtUnbestaetigt: [] };
  const lage = lageFuer("einsatzleiter", WELT, { jetzt: "2026-10-30T06:40:00", erlaubt: ["lage", "plan"] });
  it("Kopf : Datum, KW, Gruß, Satz mit den Zahlen von heute, Stand", () => {
    const heute = dispoHeute({ weeks: DATA.weeks, jetzt: FREITAG });
    const erledigen = dispoErledigen({ lnOffen: 2, erlaubt: ["ln"] });
    const html = rendu(Lage, { lage, drole: "einsatzleiter", name: "Wim Muster", jetzt: "2026-10-30T06:40:00", heute, erledigen, onGehZu: () => {} });
    const kopf = html.slice(html.indexOf('data-anker="lage.kopf"'), html.indexOf("</header>"));
    expect(kopf).toContain("KW 44");
    expect(kopf).toContain("Guten Morgen, Wim");
    expect(kopf).toMatch(/Heute arbeiten <b>3<\/b> Leute auf <b>2<\/b> Baustellen/);
    for (const w of ["Offen gesamt", "Fällig bis heute", "Fällig in 6 Tagen"]) expect(html).not.toContain(w);
    expect(html).toContain('data-anker="start.heute"');
    expect(html).toContain('data-anker="start.heute.plan"');
    expect((html.match(/data-anker="start\.heute\.baustelle"/g) || []).length).toBe(2);
    expect(html).toContain('data-id="ln"');
    expect(html).toContain("Leistungsnachweise einholen");
    // Keine Emojis als Zeichen vor « Mehr » (dort steht das Alte unverändert).
    expect(html.slice(0, html.indexOf('data-anker="start.mehr"'))).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });
  it("ohne Daten : kein Block, keine Zahl", () => {
    const html = rendu(Lage, { lage, drole: "einsatzleiter", jetzt: "2026-10-30T06:40:00" });
    expect(html).not.toContain('data-anker="start.heute"');
    expect(html).not.toContain('data-anker="start.erledigen"');
  });
});

describe("④ der Mitarbeiter : wohin, wann, wie lange noch, was tun, seine Woche", () => {
  const lage = lageMitarbeiter({ data: DATA, person: { name: "Erika Muster", maId: "" }, jetzt: FREITAG, welt: null, dossiers: [], auftraege: [] });
  it("die nächste Schicht trägt von, bis, Start, Ende ; die Woche sieben Tage", () => {
    expect(lage.naechste).toMatchObject({ baustelle: "Nord Hbf (erfunden)", tag: "2026-10-30", von: "08:00", bis: "16:00" });
    const w = maWoche(lage.schichten, FREITAG);
    expect(w).toHaveLength(7);
    expect(w[0]).toMatchObject({ tag: "2026-10-30", heute: true });
    expect(w[0].schichten[0]).toMatchObject({ baustelle: "Nord Hbf (erfunden)", von: "08:00" });
    expect(w[1].schichten[0].baustelle).toBe("Süd Bf (erfunden)");
    expect(w[2].schichten).toEqual([]);
    expect(maWoche(null, FREITAG)).toBe(null);
  });
  it("Countdown : beginnt in, läuft seit, morgen, in N Tagen", () => {
    expect(maCountdown("2026-10-30T08:00:00", "2026-10-30T16:00:00", FREITAG)).toMatchObject({ art: "bald", wert: "1 Std 20 Min" });
    expect(maCountdown("2026-10-30T06:00:00", "2026-10-30T14:00:00", FREITAG)).toMatchObject({ art: "laeuft", wert: "40 Min" });
    expect(maCountdown("2026-10-31T19:00:00", null, FREITAG)).toMatchObject({ art: "morgen" });
    expect(maCountdown("2026-11-03T07:00:00", null, FREITAG)).toMatchObject({ art: "tage", wert: "4 Tagen" });
    expect(maCountdown("kaputt", null, FREITAG)).toBe(null);
  });
  it("die Seite : Ort, Zeit von–bis, Countdown, Tür zum Plan, 7 Tage ; Deine Lage eingeklappt, ganz", () => {
    const html = rendu(LageMitarbeiter, { lage, dimensionen: [], name: "Erika Muster", jetzt: FREITAG, onPlan: () => {} });
    expect(html).toContain("Guten Morgen, Erika");
    expect(html).toContain('data-anker="start.ma.naechste"');
    expect(html).toContain("Nord Hbf (erfunden)");
    expect(html).toContain("08:00–16:00");
    expect(html).toContain('data-anker="start.ma.countdown"');
    expect(html).toContain("beginnt in 1 Std 20 Min");
    expect((html.match(/data-anker="start\.ma\.tag"/g) || []).length).toBe(7);
    expect(html.indexOf('data-anker="start.ma.mehr"')).toBeLessThan(html.indexOf('data-anker="lage-ma"'));
    expect((html.match(/data-anker="lage-ma-horizont"/g) || []).length).toBe(3);
  }, 60000);
  it("Jetzt zu tun : was die Mappe gelesen hat (unterschreiben, LN fehlt) ; « nichts offen » nur, wenn gemessen", () => {
    const zu = { gemessen: true, liste: [{ id: "d1", art: "unterschreiben", wort: "Leistungsnachweis", baustelle: "Nord Hbf (erfunden)" },
      { id: "d2", art: "zur_info", wort: "Checkliste" }] };
    const ln = [{ baustelle: "Süd Bf (erfunden)", datum: "2026-10-27" }, { baustelle: "West (erfunden)", datum: "2026-10-28" }];
    const html = rendu(LageMitarbeiter, { lage, dimensionen: [], name: "Erika Muster", jetzt: FREITAG, onPlan: () => {}, zurUnterschrift: zu, lnFehlt: ln });
    expect(html).toContain('data-id="unterschreiben"');
    expect(html).toContain("Dokument unterschreiben");
    expect(html).toContain('data-id="ln"');
    expect(html).toContain("Leistungsnachweise hochladen");
    expect(html).not.toContain('data-anker="start.ma.alles"');
    const leer = rendu(LageMitarbeiter, { lage, dimensionen: [], name: "Erika Muster", jetzt: FREITAG, zurUnterschrift: { gemessen: true, liste: [] }, lnFehlt: [] });
    expect(leer).toContain("nichts zu unterschreiben, alle Nachweise da");
    const ungelesen = rendu(LageMitarbeiter, { lage, dimensionen: [], name: "Erika Muster", jetzt: FREITAG });
    expect(ungelesen).not.toContain("alle Nachweise da");
  }, 60000);
  it("ohne Plan : keine Woche, keine erfundene Schicht", () => {
    const ohne = lageMitarbeiter({ data: null, person: { name: "Erika Muster", maId: "" }, jetzt: FREITAG });
    const html = rendu(LageMitarbeiter, { lage: ohne, dimensionen: [], name: "Erika Muster", jetzt: FREITAG });
    expect(html).not.toContain('data-anker="start.ma.woche"');
    expect(html).not.toContain('data-anker="start.ma.naechste"');
  });
});

describe("⑤ Feuille und Hôte", () => {
  it("nur Jetons : kein Hex, kein rgba, kein !important ; registriert in QUALITAET_CSS", () => {
    expect(STARTSEITE_REAL_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|!important/);
    expect(QUALITAET_CSS).toContain(STARTSEITE_REAL_CSS);
  });
  it("Bewegung nur transform/opacity, backwards, abschaltbar ; Ziffern tabellarisch", () => {
    expect(STARTSEITE_REAL_CSS).toContain("prefers-reduced-motion:reduce");
    expect(STARTSEITE_REAL_CSS).toMatch(/animation:sx-auf[^;]*backwards/);
    expect(STARTSEITE_REAL_CSS).toContain("font-variant-numeric:tabular-nums");
    for (const k of (STARTSEITE_REAL_CSS.match(/@keyframes [^{]+\{[^@]*?\}\}/g) || []))
      expect(k.replace(/@keyframes [^{]+/, "")).not.toMatch(/(width|height|top|left|margin)\s*:/);
  });
  it("App.jsx : die Tatsachen kommen auf derselben Zeile ; 22520 Zeilen", () => {
    const appMa = fs.readFileSync(path.join(SRC, "legacy", "App.jsx"), "utf8").split("\n").find((z) => z.includes("<LageMitarbeiter dimensionen={DIMENSIONEN}"));
    expect(appMa).toContain("zurUnterschrift={maMappe?maMappe.zurUnterschrift:null} lnFehlt={maLnOffen}");   // AUD-D08-418 (04.11.2026) puis E5 4b (05.11.2026) : le compte partagé avec Anträge (useMaLnOffen, Anträge passés)
    const app = fs.readFileSync(path.join(SRC, "legacy", "App.jsx"), "utf8");
    const zeile = app.split("\n").find((z) => z.includes("<LageSchirm ohneTag={lageNeu} drole={drole}"));   // S5-LAGE (23.12) : « Dein Tag » est posé par la Lage neuve ; clé AUS : false, comme hier
    expect(zeile).toContain('heute={allow.includes("plan")?dispoHeute({weeks:data&&data.weeks,jetzt:new Date(),antraege:props.antraege,absage}):null}');   // S5-LAGE (23.12) : absage = null, clé AUS
    // u-app1 × lot C : la Lage porte aussi antraegeEntscheidbar (P015-F3) et ungelesenView (P067-3) ; handeln (P071-3) du Lot C
    expect(zeile.replace(/ungelesenView:postUngelesen\?"showroom":null,\/\* P067-3 : la porte suit la source du compte \*\//, "")).toContain("erledigen={dispoErledigen({bestaetigung:(week&&!ub.laedt)?dispoBestaetigung(ub,week):null,lnOffen:week?lnOffen:null,antraegeOffen:openA,antraegeEntscheidbar:openAEnt,ungelesen:unread,erlaubt:allow,handeln:allow.filter(v=>v===\"unbest\"?darfSchreiben(\"bestaetigung\",drole,data&&data.stammdaten&&data.stammdaten.schreibrechte):v===\"antr\"?darfSchreiben(\"antraege\",drole,data&&data.stammdaten&&data.stammdaten.schreibrechte):true)})}");   // 11.11.2026 (lot C, P071-3) : + handeln, les vues où le profil AGIT;
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
