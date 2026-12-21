// ============================================================
//  C2-PS-KONZEPT-KRISE P2 · 21.12.2026 — banc de planspiel:konzept_krise_1640_1221 (concept §9.5, §9.6 dans le Planspiel).
//   ① la clé : littérale, exactement « an » ; une ligne dans v2/pilot/plan.js ; une fiche Empfehlung: an avec son retour ;
//   ② AUS : la section du P1 à l'octet (même HTML, aucun bouton de choix, aucune partie 5–7) ;
//   ③ le modèle : chronologie TT.MM.JJJJ HH:MM (Berlin), écran 16:40 sur un plan choisi, plan sans solution → null ;
//      aucun montant inventé (coût du moteur ou « nicht gemessen », dépensé : rien) ;
//   ④ AN : boutons de choix, parties 5, 6, 7 ; le vrai écran n'est chargé qu'au geste ;
//   ⑤ la ville : l'étiquette du plan choisi.
//  DONNÉES INVENTÉES (welt4Wochen). Rien n'est lu au serveur, rien n'est écrit.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as SK from "../../../../lib/schalterKarte.js";
import { KRISE_1640_SCHALTER, krise1640An, zeitText, durchgespieltEreignis, wahlEreignis, probeBild1640, ereignis } from "../kriseProbe1640.js";
import { KONZEPT_KRISE_SCHALTER } from "../konzeptKrise1221.js";
import { kriseDurchspielen } from "../konzeptKriseModell1221.js";
import { KonzeptKrise, Ergebnis, Probe1640, EchtesDossier } from "../KonzeptKrise1221.jsx";
import { stadtMarkieren } from "../krisenStadt1221.js";
import { SCHLUESSEL } from "../../../v2/pilot/plan.js";
import { welt4Wochen } from "../../../v2/ziel/__tests__/_welt4wochen.js";

const RACINE = resolve(__dirname, "../../../../..");
afterEach(() => { SK.schalterLeserSetzen(null); });
const welt = () => welt4Wochen({ wochen: 1 });
const ergebnis = () => { const w = welt(); return kriseDurchspielen({ weeks: w.wochen, sd: w.stammdaten, verf: null }, { heute: w.von, rolle: "chefin" }); };
const UHR = Date.UTC(2026, 11, 14, 15, 40);   // 14.12.2026 16:40 Berlin

describe("① la clé", () => {
  it("littérale ; exactement « an » ; illisible = AUS", () => {
    expect(KRISE_1640_SCHALTER).toBe("planspiel:konzept_krise_1640_1221");
    expect(krise1640An((k) => k === KRISE_1640_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(krise1640An(an)).toBe(false);
  });
  it("une ligne dans plan.js ; une fiche avec Rückweg et Empfehlung: an", () => {
    expect(SCHLUESSEL.filter((s) => s.key === KRISE_1640_SCHALTER)).toHaveLength(1);
    const f = readFileSync(resolve(RACINE, "docs/schalter/planspiel-konzept-krise-1640-1221.md"), "utf8");
    expect(f.split("\n")[0].startsWith(`# ${KRISE_1640_SCHALTER} — `)).toBe(true);
    expect(f).toContain(`read_from["${KRISE_1640_SCHALTER}"]`);
    expect(f).toMatch(/## Rückweg/);
    expect(f).toMatch(/\*\*Empfehlung: an\*\*/);
  });
});

describe("② AUS = le P1 à l'octet", () => {
  it("même HTML avec la clé absente ou « aus » ; rien des parties 5–7", () => {
    const r = ergebnis();
    SK.schalterLeserSetzen(() => ({ [KONZEPT_KRISE_SCHALTER]: "an" }));
    const ohne = renderToStaticMarkup(<KonzeptKrise stand={null} heute="2026-12-14" rolle="chefin" start={r} />);
    SK.schalterLeserSetzen(() => ({ [KONZEPT_KRISE_SCHALTER]: "an", [KRISE_1640_SCHALTER]: "aus" }));
    expect(renderToStaticMarkup(<KonzeptKrise stand={null} heute="2026-12-14" rolle="chefin" start={r} />)).toBe(ohne);
    expect(ohne).toBe(renderToStaticMarkup(<KonzeptKrise stand={null} heute="2026-12-14" rolle="chefin" start={r} />));
    for (const t of ["krise-1640-wahl", "data-krise-1640", "data-krise-echt-1221", "16:40"]) expect(ohne).not.toContain(t);
  });
});

describe("③ le modèle", () => {
  it("l'heure : TT.MM.JJJJ HH:MM en heure de Berlin (hiver et été), illisible → ''", () => {
    expect(zeitText(UHR)).toBe("14.12.2026 16:40");
    expect(zeitText(Date.UTC(2026, 6, 1, 14, 5))).toBe("01.07.2026 16:05");
    expect(zeitText(Number.NaN)).toBe("");
  });
  it("la chronologie : calcul, choix, changement de plan", () => {
    const r = ergebnis();
    const a = durchgespieltEreignis(r, UHR);
    expect(a.zeit).toBe("14.12.2026 16:40");
    expect(a.text).toMatch(/^Krise durchgespielt: engste Nacht \d{2}\.\d{2}\.\d{4}, \d eigene[rn]? Pl(an|äne) von 3$/);
    expect(durchgespieltEreignis({ gelesen: false }, UHR).text).toContain("nicht gelesen");
    const p = r.plaene.find((x) => !x.fehlt);
    expect(wahlEreignis(p, null, UHR).text).toBe(`„${p.titel}“ gewählt (nur Probe)`);
    expect(wahlEreignis(p, "Robust", UHR).text).toBe(`„${p.titel}“ statt „Robust“ gewählt (nur Probe)`);
  });
  it("l'écran de 16:40 sur la Probe : erreicht / offen / Rückzug / deux coûts / chronique ; aucun montant inventé", () => {
    const r = ergebnis();
    const p = r.plaene.find((x) => !x.fehlt);
    const b = probeBild1640(r, p.key, [ereignis(UHR, "x", "gerechnet")]);
    expect(b.kopf).toContain(p.titel);
    expect(b.kopf).toContain("Nur Probe: nichts ausgeführt.");
    expect(b.erreicht).toEqual(["Nichts ausgeführt, nichts gebucht, nichts gesendet (nur Probe)."]);
    expect(b.offen.length).toBeGreaterThan(0);
    expect(b.rueckzug).toMatch(/nichts zurückzunehmen/);
    expect(b.kosten.seitErster).toBe(`ausgegeben: nichts (Plan: ${p.kosten})`);
    expect(b.kosten.vermeidbar).toBe(`noch alles vermeidbar (Plan: ${p.kosten})`);
    expect(`${b.unter} ${b.kosten.seitErster}`).not.toMatch(/(^|[^\d])0 €/);
    expect(b.chronik).toEqual([{ zeit: "14.12.2026 16:40", text: "x", art: "gerechnet" }]);
  });
  it("plan absent, sans solution propre ou crise non lue → null", () => {
    const r = ergebnis();
    expect(probeBild1640(r, "gibtsnicht")).toBeNull();
    const leer = r.plaene.find((x) => x.fehlt);
    if (leer) expect(probeBild1640(r, leer.key)).toBeNull();
    expect(probeBild1640({ gelesen: false }, "referenz")).toBeNull();
    expect(probeBild1640(null, "referenz")).toBeNull();
  });
  it("Offen dit les sources non lues et un plan « nicht möglich »", () => {
    const r = { gelesen: true, goulot: null, nichtGelesen: ["Fahrzeuge"], plaene: [{ key: "referenz", titel: "T", fehlt: false, zustand: "nicht_moeglich", zustandText: "nicht möglich", stunden: "0 Std.", kosten: "nicht gemessen", haelt: false }] };
    const b = probeBild1640(r, "referenz");
    expect(b.offen.join(" ")).toMatch(/nicht alle festen Einsätze/);
    expect(b.offen.join(" ")).toMatch(/Hält die Absage nicht aus/);
    expect(b.offen.join(" ")).toMatch(/1 Quelle nicht gelesen \(Fahrzeuge\)/);
  });
});

describe("④ AN : la section", () => {
  it("boutons de choix sur les plans avec solution, parties 5, 6, 7 ; le vrai écran pas chargé avant le geste", () => {
    const r = ergebnis();
    SK.schalterLeserSetzen(() => ({ [KONZEPT_KRISE_SCHALTER]: "an", [KRISE_1640_SCHALTER]: "an" }));
    const h = renderToStaticMarkup(<KonzeptKrise stand={null} heute="2026-12-14" rolle="chefin" start={r} />);
    expect((h.match(/data-geste="krise-1640-wahl"/g) || []).length).toBe(r.plaene.filter((p) => !p.fehlt).length);
    for (const t of ["5 · Entscheidung um 16:40 (Probe)", "6 · Chronik dieser Probe", "7 · Ein echtes Entscheidungsdossier", 'data-geste="krise-1640-echt"', "Wähle oben einen Plan"]) expect(h).toContain(t);
    expect(h).not.toMatch(/<select/);
  });
  it("Ergebnis : le plan choisi est pressé", () => {
    const r = ergebnis();
    const p = r.plaene.find((x) => !x.fehlt);
    const h = renderToStaticMarkup(<Ergebnis r={r} markiert={0} wahl={p.key} onWahl={() => {}} />);
    expect(h).toContain(`data-wahl="${p.key}" aria-pressed="true"`);
    expect(h).toContain("Gewählt (nur Probe)");
  });
  it("Probe1640 : l'écran rempli et la chronique", () => {
    const r = ergebnis();
    const p = r.plaene.find((x) => !x.fehlt);
    const ch = [durchgespieltEreignis(r, UHR), wahlEreignis(p, null, UHR + 60000)];
    const h = renderToStaticMarkup(<Probe1640 bild={probeBild1640(r, p.key, ch)} chronik={ch} />);
    for (const t of ["Schon erreicht", "Offen", "Rückzug jetzt", "Seit der ersten Entscheidung", "14.12.2026 16:40", "14.12.2026 16:41"]) expect(h).toContain(t);
  });
  it("EchtesDossier : un bouton, aucun import tant qu'on ne clique pas", () => {
    let geladen = 0;
    const h = renderToStaticMarkup(<EchtesDossier laden={() => { geladen += 1; return Promise.resolve({}); }} />);
    expect(h).toContain("Echte Dossiers lesen");
    expect(geladen).toBe(0);
  });
});

describe("⑤ la ville", () => {
  it("l'étiquette du plan choisi remplace celle de la crise", () => {
    const t = { tagName: "text", textContent: "Krise · nur Probe" };
    const a = { "data-o": "rk.stoerung", "aria-label": "Störungen" };
    const g = { tagName: "g", classList: { contains: () => false }, getAttribute: (k) => (k in a ? a[k] : null), setAttribute: (k, v) => { a[k] = v; },
      querySelector: (s) => (s.startsWith("text") ? t : null), appendChild: () => {} };
    stadtMarkieren([], { wurzel: { querySelectorAll: () => [g] }, dok: null, etikett: "Plan „Sparsam“ · Probe" });
    expect(t.textContent).toBe("Plan „Sparsam“ · Probe");
    stadtMarkieren([], { wurzel: { querySelectorAll: () => [g] }, dok: null });
    expect(t.textContent).toBe("Plan „Sparsam“ · Probe");
  });
});
