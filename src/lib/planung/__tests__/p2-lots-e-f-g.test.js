// ============================================================
//  P2 · 02.10.2026 — LE PLANUNGSASSISTENT, LOTS E, F ET G.
//  Wortlaut 340 ; docs/KONZEPT-PLANUNGSASSISTENT-V2.md, sections 6, 7 et 8.
//
//  Deux étages. UNITÉ : les heures, la file des adresses, les refus nommés.
//  CHAÎNE : le remplacement, les variantes et « Was wäre wenn » sur le monde
//  inventé de S8, avec la VRAIE porte et le VRAI classement.
//
//  Un banc n'est pas un navigateur : ce fichier ne dit rien de l'écran. Les
//  lots E, F et G n'ont pas encore de panneau ; il prouve la logique seule.
// ============================================================
import { describe, it, expect } from "vitest";
import { wochenVorschlag } from "../wochenVorschlag.js";
import { stundenJePerson, fairness, ersatzVorschlag, variantenVergleich, wasWaereWenn, fehlendeAdressen } from "../wochenLots.js";
import { STRATEGIE } from "../../../modules/einsatzsteuerung/logic.js";
import { netMinutes } from "../../lohn.js";
import { welt, woche, MITARBEITER } from "../../assistent/__tests__/s8-welt.js";

const leer7 = () => Array.from({ length: 7 }, () => ({}));
function offenerKasten(titel, tage, addr = `${titel}, 76870 Musterstadt`) {
  const titles = Array(7).fill(""), days = leer7(), zeilen = [];
  for (const [d, { uhrzeit, funktionen }] of Object.entries(tage)) {
    titles[d] = titel;
    days[d] = { uhrzeit, kunde: "Musterbahn", anr: "A-9", ln: "", status: "", ap: "" };
    funktionen.forEach((f, i) => {
      if (!zeilen[i]) zeilen[i] = { perDay: leer7() };
      zeilen[i].perDay[d] = { gemeldet: "", funktion: f, abgerechnet: "", maId: "" };
    });
  }
  return { addr, rechnr: "", titles, days, pers: zeilen };
}
function wocheMitLuecken() {
  const w = woche();
  w.blocks.push(offenerKasten("Musterstadt Ost", { 4: { uhrzeit: "08:00-16:00", funktionen: ["150 SA", "150 SA"] } }));
  return w;
}
const W = welt();
const TAG = netMinutes("07:00", "15:00");

describe("lot F · unité — les heures de la semaine, par personne", () => {
  it("chaque Schicht nommée compte ses minutes nettes, une Schicht stornée ne compte pas", () => {
    const { minuten, ungemessen } = stundenJePerson(woche());
    expect(minuten.get("Adel Muster")).toBe(3 * TAG);
    expect(minuten.get("Stefan Beispiel")).toBe(netMinutes("13:00", "21:00"));
    expect(ungemessen).toBe(0);
    const w = woche();
    w.blocks[0].days[0].status = "Storniert";
    expect(stundenJePerson(w).minuten.get("Adel Muster")).toBe(2 * TAG);
  });
  it("un horaire illisible ne vaut pas zéro heure : il se compte à part", () => {
    const w = woche();
    w.blocks[1].days[5].uhrzeit = "nach Absprache";
    const r = stundenJePerson(w);
    expect(r.ungemessen).toBe(1);
    expect(r.minuten.get("Stefan Beispiel")).toBe(0);
  });
  it("sans plan, rien n'est mesuré et rien n'est inventé", () => {
    expect(stundenJePerson(null)).toMatchObject({ ungemessen: 0 });
    expect(fairness({ week: null })).toEqual({ gemessen: false, grund: "plan_ungelesen" });
  });
});

describe("lot F · chaîne — la barre d'équité, avant et après le brouillon", () => {
  const w = wocheMitLuecken();
  const v = wochenVorschlag({ week: w, ctxFuer: W.ctxFuer });
  const f = fairness({ week: w, vorschlag: v });

  it("la personne proposée gagne exactement les minutes de son poste, les autres ne bougent pas", () => {
    expect(f.gemessen).toBe(true);
    const erste = v.zeilen[0].vorschlag;
    const p = f.personen.find((x) => x.name === erste);
    expect(p.nachher - p.vorher).toBe(netMinutes("08:00", "16:00"));
    const gerda = f.personen.find((x) => x.name === "Gerda Beispiel");
    expect(gerda.nachher).toBe(gerda.vorher);
  });
  it("le plus et le moins d'heures sont NOMMÉS, avant et après", () => {
    expect(f.vorher.max.name).toBe("Adel Muster");
    expect(f.vorher.spanne).toBe(f.vorher.max.minuten - f.vorher.min.minuten);
    expect(f.nachher.spanne).toBe(f.nachher.max.minuten - f.nachher.min.minuten);
  });
  it("sans brouillon, l'après vaut l'avant", () => {
    const nur = fairness({ week: w });
    for (const p of nur.personen) expect(p.nachher).toBe(p.vorher);
  });
});

describe("lot E · chaîne — « Ersatz vorschlagen » sur place", () => {
  const w = woche();
  const r = ersatzVorschlag({ week: w, ctxFuer: W.ctxFuer, punkt: { bi: 0, pi: 0, d: 0 } });

  it("le poste d'Adel du lundi reçoit un remplaçant, qui n'est jamais Adel", () => {
    expect(r.gemessen).toBe(true);
    expect(r.ersetzt).toBe("Adel Muster");
    expect(r.zeile.vorschlag).toBeTruthy();
    expect(r.zeile.vorschlag).not.toBe("Adel Muster");
    expect(r.zeile.alternativen.map((a) => a.name)).not.toContain("Adel Muster");
  });
  it("Ion, dont le titre est échu, n'est pas le remplaçant ; Gerda non plus, sans titre", () => {
    expect(["Stefan Beispiel", "Malik Beispiel"]).toContain(r.zeile.vorschlag);
  });
  it("le coût dit les heures du remplaçant, avant et après ; les km et les nuits ne sont PAS mesurés", () => {
    expect(r.kosten.minuten).toBe(TAG);
    expect(r.kosten.wocheNachher).toBe(r.kosten.wocheVorher + TAG);
    expect(r.kosten.km).toBeNull();
    expect(r.kosten.naechte).toBeNull();
  });
  it("la semaine reçue n'est jamais touchée", () => {
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Adel Muster");
  });
  it("un poste inconnu, vide ou sans contexte est refusé en le nommant", () => {
    expect(ersatzVorschlag({ week: w, ctxFuer: W.ctxFuer, punkt: { bi: 9, pi: 0, d: 0 } }).grund).toBe("posten_unbekannt");
    expect(ersatzVorschlag({ week: w, ctxFuer: W.ctxFuer, punkt: { bi: 0, pi: 0, d: 6 } }).grund).toBe("posten_unbesetzt");
    expect(ersatzVorschlag({ week: w, punkt: { bi: 0, pi: 0, d: 0 } }).grund).toBe("kontext_ungelesen");
    expect(ersatzVorschlag({ week: null, ctxFuer: W.ctxFuer }).grund).toBe("plan_ungelesen");
  });
});

describe("lot F · chaîne — deux variantes, et « Was wäre wenn »", () => {
  it("deux ordres de préférence rendent deux brouillons comparables, et leurs écarts sont nommés", () => {
    const w = wocheMitLuecken();
    const r = variantenVergleich({ week: w, ctxFuer: W.ctxFuer });
    expect(r.gemessen).toBe(true);
    expect(r.varianten.map((x) => x.strategie)).toEqual([STRATEGIE.GUENSTIG, STRATEGIE.WENIGSTE_AENDERUNGEN]);
    for (const x of r.varianten) {
      expect(x.zahlen.besetzt + x.zahlen.leer).toBe(2);
      expect(x.zahlen.personen).toBe(new Set(x.vorschlag.zeilen.filter((z) => z.vorschlag).map((z) => z.vorschlag)).size);
      expect(x.zahlen.km, "non mesuré ici, et dit").toBeNull();
    }
    const [a, b] = r.varianten;
    const erwartet = a.vorschlag.zeilen.filter((z, i) => z.vorschlag !== b.vorschlag.zeilen[i].vorschlag).length;
    expect(r.unterschiede).toHaveLength(erwartet);
    for (const u of r.unterschiede) expect(u.a).not.toBe(u.b);
  });
  it("retirer Adel de la semaine : ses trois postes reçoivent une proposition ou un motif, jamais Adel", () => {
    const w = woche();
    const r = wasWaereWenn({ week: w, ctxFuer: W.ctxFuer, ohne: "Adel Muster" });
    expect(r.gemessen).toBe(true);
    expect(r.posten).toBe(3);
    expect(r.zeilen).toHaveLength(3);
    expect(r.zahl.uebernommen + r.zahl.offen).toBe(3);
    for (const z of r.zeilen) {
      expect(z.vorschlag).not.toBe("Adel Muster");
      expect(!!z.vorschlag || !!z.offenGrund).toBe(true);
    }
    expect(w.blocks[0].pers[0].perDay[1].gemeldet, "rien n'est écrit").toBe("Adel Muster");
  });
  it("sans nom, la question est refusée", () => {
    expect(wasWaereWenn({ week: woche(), ctxFuer: W.ctxFuer, ohne: " " }).grund).toBe("person_fehlt");
  });
});

describe("lot G · unité — les adresses qui manquent, comme une file", () => {
  it("un chantier actif sans adresse est nommé ; un chantier avec adresse ne l'est pas", () => {
    const w = woche();
    w.blocks.push(offenerKasten("Musterstadt Ost", { 4: { uhrzeit: "08:00-16:00", funktionen: ["150 SA"] } }, ""));
    const r = fehlendeAdressen({ week: w, stammdaten: { mitarbeiter: MITARBEITER } });
    expect(r.baustellen).toEqual([{ bi: 4, titel: "Musterstadt Ost" }]);
  });
  it("les personnes sans adresse de départ sont nommées, avec le compte sur le total", () => {
    const r = fehlendeAdressen({ week: woche(), stammdaten: { mitarbeiter: MITARBEITER } });
    expect(r.personen.map((p) => p.name)).toEqual(["Ion Muster"]);
    expect(r.zahl).toEqual({ baustellen: 0, personen: 1, personenGesamt: 5 });
  });
  it("sans Stammdaten, les personnes ne sont PAS lues : `null`, jamais une liste vide", () => {
    const r = fehlendeAdressen({ week: woche() });
    expect(r.personenGelesen).toBe(false);
    expect(r.personen).toBeNull();
    expect(r.zahl.personen).toBeNull();
  });
});
