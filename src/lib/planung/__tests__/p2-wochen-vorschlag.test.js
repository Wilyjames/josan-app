// ============================================================
//  P2 · 01.10.2026 — LE PLANUNGSASSISTENT PROPOSE UN PLAN.
//  Wortlaut 332 et Wortlaut 333 ; docs/KONZEPT-PLANUNGSASSISTENT-V2.md.
//
//  Deux étages. UNITÉ : les postes ouverts et les phrases. CHAÎNE : le
//  brouillon de la semaine sur le monde inventé de S8 (Musterstadt), avec la
//  VRAIE porte (`planungsKontext`) et le VRAI classement. Un banc n'est pas
//  un navigateur : l'écran se mesure à part.
// ============================================================
import { describe, it, expect } from "vitest";
import { offenePosten, wochenVorschlag, zuTun, vorschlagGruende, uebergangenText, offenText,
  OFFEN_GRUND, UEBERGANGEN, ZU_TUN, VORSCHLAG_SATZ } from "../wochenVorschlag.js";
import { welt, woche, MITARBEITER } from "../../assistent/__tests__/s8-welt.js";
import auto from "../../../i18n.auto.js";

const leer7 = () => Array.from({ length: 7 }, () => ({}));
/** Un Kasten à postes OUVERTS : la fonction est là, le nom manque. */
function offenerKasten(titel, tage) {
  const titles = Array(7).fill(""), days = leer7(), zeilen = [];
  for (const [d, { uhrzeit, funktionen }] of Object.entries(tage)) {
    titles[d] = titel;
    days[d] = { uhrzeit, kunde: "Musterbahn", anr: "A-9", ln: "", status: "", ap: "" };
    funktionen.forEach((f, i) => {
      if (!zeilen[i]) zeilen[i] = { perDay: leer7() };
      zeilen[i].perDay[d] = { gemeldet: "", funktion: f, abgerechnet: "", maId: "" };
    });
  }
  return { addr: `${titel}, 76870 Musterstadt`, rechnr: "", titles, days, pers: zeilen };
}
/** La semaine de S8, plus un chantier à pourvoir le vendredi (jour 4). */
function wocheMitLuecken(extra) {
  const w = woche();
  w.blocks.push(offenerKasten("Musterstadt Ost", extra || { 4: { uhrzeit: "08:00-16:00", funktionen: ["150 SA", "150 SA"] } }));
  return w;
}
const W = welt();

describe("P2 · unité — les postes ouverts", () => {
  it("un poste ouvert est une ligne qui porte une fonction et aucun nom, sur un jour actif", () => {
    const p = offenePosten(wocheMitLuecken());
    expect(p.map((x) => [x.d, x.funktion, x.baustelle, x.von, x.bis])).toEqual([
      [4, "150 SA", "Musterstadt Ost", "08:00", "16:00"], [4, "150 SA", "Musterstadt Ost", "08:00", "16:00"],
    ]);
    expect(p[0].datum).toBe("2026-10-02");
  });
  it("la semaine de S8, toute pourvue, n'a aucun poste ouvert ; une Schicht stornée n'en ouvre pas", () => {
    expect(offenePosten(woche())).toEqual([]);
    const w = wocheMitLuecken();
    w.blocks[w.blocks.length - 1].days[4].status = "Storniert";
    expect(offenePosten(w)).toEqual([]);
  });
  it("le filtre des jours ne garde que les jours demandés", () => {
    expect(offenePosten(wocheMitLuecken(), { tage: [0, 1] })).toEqual([]);
    expect(offenePosten(wocheMitLuecken(), { tage: [4] })).toHaveLength(2);
  });
});

describe("P2 · chaîne — le brouillon de la semaine", () => {
  const w = wocheMitLuecken();
  const r = wochenVorschlag({ week: w, ctxFuer: W.ctxFuer });

  it("chaque poste ouvert reçoit une proposition ou un motif, jamais un silence", () => {
    expect(r.gemessen).toBe(true);
    expect(r.zahl.offen).toBe(2);
    expect(r.zahl.vorgeschlagen + r.zahl.leer).toBe(2);
    for (const z of r.zeilen) expect(!!z.vorschlag || !!z.offenGrund).toBe(true);
  });
  it("le premier poste va à Adel : il s'est déclaré volontaire et son titre est valable", () => {
    expect(r.zeilen[0].vorschlag).toBe("Adel Muster");
    expect(r.zeilen[0].fakten).toMatchObject({ gemeldet: true, schein: "ja" });
  });
  it("un homme proposé pour le premier poste n'est PAS proposé pour le second du même jour", () => {
    expect(r.zeilen[1].vorschlag).not.toBe("Adel Muster");
    const namen = r.zeilen.filter((z) => z.vorschlag).map((z) => z.vorschlag);
    expect(new Set(namen).size).toBe(namen.length);
  });
  it("Ion, dont le Sakra-Schein est échu, n'est jamais proposé pour la SA ; il est nommé avec sa cause", () => {
    for (const z of r.zeilen) expect(z.vorschlag).not.toBe("Ion Muster");
    const passe = r.zeilen.flatMap((z) => z.uebergangen).filter((u) => u.name === "Ion Muster");
    expect(passe.length).toBeGreaterThan(0);
    expect(passe.every((u) => u.grund === UEBERGANGEN.NACHWEIS)).toBe(true);
  });
  it("Gerda, en congé approuvé ce jour-là, est écartée par la PORTE : ni proposée ni candidate", () => {
    for (const z of r.zeilen) {
      expect(z.vorschlag).not.toBe("Gerda Beispiel");
      expect(z.alternativen.map((a) => a.name)).not.toContain("Gerda Beispiel");
      expect(z.gesperrt).toBeGreaterThan(0);
    }
  });
  it("la semaine reçue n'est JAMAIS touchée : le brouillon vit sur une copie", () => {
    const zelle = w.blocks[w.blocks.length - 1].pers[0].perDay[4];
    expect(zelle.gemeldet).toBe("");
  });
  it("le repos compte : Stefan, en Schicht le samedi à 13 h, n'est pas proposé pour la nuit de vendredi", () => {
    const nacht = wocheMitLuecken({ 4: { uhrzeit: "22:00-06:00", funktionen: ["150 SA", "150 SA", "150 SA"] } });
    const rn = wochenVorschlag({ week: nacht, ctxFuer: W.ctxFuer });
    for (const z of rn.zeilen) expect(z.vorschlag).not.toBe("Stefan Beispiel");
    const stefan = rn.zeilen.flatMap((z) => z.uebergangen).find((u) => u.name === "Stefan Beispiel");
    expect(stefan).toMatchObject({ grund: UEBERGANGEN.RUHE });
    expect(stefan.minuten).toBeLessThan(11 * 60);
  });
  it("un poste que personne ne peut tenir reste VIDE et dit pourquoi", () => {
    const viele = wocheMitLuecken({ 4: { uhrzeit: "08:00-16:00", funktionen: Array(8).fill("150 SA") } });
    const rv = wochenVorschlag({ week: viele, ctxFuer: W.ctxFuer });
    const leer = rv.zeilen.filter((z) => !z.vorschlag);
    expect(leer.length).toBeGreaterThan(0);
    for (const z of leer) expect(Object.values(OFFEN_GRUND)).toContain(z.offenGrund);
    expect(rv.zahl.leer).toBe(leer.length);
  });
  it("trois états : sans plan ou sans contexte, « non mesuré », jamais un brouillon vide", () => {
    expect(wochenVorschlag({ week: null, ctxFuer: W.ctxFuer })).toEqual({ gemessen: false, grund: "plan_ungelesen" });
    expect(wochenVorschlag({ week: w, ctxFuer: null })).toEqual({ gemessen: false, grund: "kontext_ungelesen" });
  });
});

describe("P2 · chaîne — « Zu tun » : ce que la semaine demande", () => {
  const sd = { mitarbeiter: MITARBEITER.map((m) => ({ ...m })) };
  const tk = W.ctxFuer(new Date(2026, 8, 29)).tuerKontext;
  it("les postes ouverts ET ce que la porte refuserait aujourd'hui, dans l'ordre du calendrier", () => {
    const z = zuTun({ week: wocheMitLuecken(), stammdaten: sd, tuerKontext: tk });
    expect(z.gemessen).toBe(true);
    expect(z.zahl.offen).toBe(2);
    expect(z.punkte.map((p) => p.d)).toEqual([...z.punkte.map((p) => p.d)].sort((a, b) => a - b));
    for (const p of z.punkte.filter((x) => x.art === ZU_TUN.TUER)) expect(p.grund).toBeTruthy();
  });
  it("sans le contexte de la porte, les refus ne sont PAS mesurés et la liste le dit", () => {
    const z = zuTun({ week: wocheMitLuecken(), stammdaten: sd, tuerKontext: null });
    expect(z.tuerGemessen).toBe(false);
    expect(z.zahl.tuer).toBe(0);
  });
});

describe("P2 · unité — les raisons en phrases", () => {
  it("seuls les faits LUS deviennent des phrases", () => {
    expect(vorschlagGruende({ gemeldet: true, schein: "ja", ruheGemessen: true, ruheMinuten: null }).map((g) => g.text))
      .toEqual(["hat sich für den Tag gemeldet", "Nachweis gültig", "Ruhezeit eingehalten"]);
    // Une déclaration non lue (null) et un repos non mesuré ne disent RIEN.
    expect(vorschlagGruende({ gemeldet: null, schein: "unbekannt", ruheGemessen: false })).toEqual([]);
    expect(vorschlagGruende({ gemeldet: false, schein: "unbekannt", ruheGemessen: true, ruheMinuten: 780 }).map((g) => g.text))
      .toEqual(["ohne Meldung für den Tag", "13 h Ruhe zur nächsten Schicht"]);
  });
  it("un candidat passé et un poste vide ont chacun leur phrase", () => {
    expect(uebergangenText({ grund: UEBERGANGEN.RUHE, minuten: 420 })).toBe("nur 7 h Ruhe");
    expect(uebergangenText({ grund: UEBERGANGEN.NACHWEIS })).toBe("ohne gültigen Nachweis für diese Funktion");
    expect(offenText({ offenGrund: OFFEN_GRUND.KEIN_NACHWEIS })).toBe("Niemand mit gültigem Nachweis für diese Funktion ist frei.");
    expect(offenText({ offenGrund: null })).toBe("");
  });
  for (const s of ["fr", "en", "tr", "pl", "ro"]) {
    it(`${s} : chaque phrase est traduite, avec ses marques`, () => {
      const fehlt = Object.values(VORSCHLAG_SATZ).filter((x) => !auto[s][x]);
      expect(fehlt).toEqual([]);
      const marken = (x) => (String(x).match(/\{[a-z]+\}/g) || []).sort().join();
      expect(Object.values(VORSCHLAG_SATZ).filter((x) => marken(auto[s][x]) !== marken(x))).toEqual([]);
    });
  }
});
