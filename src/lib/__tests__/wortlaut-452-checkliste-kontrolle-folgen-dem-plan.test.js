// ============================================================
//  08.10.2026 · Wortlaut 452 : LA CHECKLISTE ET LA KONTROLLE SUIVENT LE PLAN,
//  ET LE DERNIER ÉTAT DATÉ EST TRANCHÉ PAR LA FONCTION COMMUNE.
//  « c est le dernier etat de modification qui est reel et tout doit se
//  recalculer » (le propriétaire, 08.10.2026).
//
//  Un banc par règle :
//   ① le plan plus récent que la version rangée : une version neuve est à
//     relier, au nom de celui qui a changé le plan ; le plan plus ancien :
//     rien ; la décision vient de `dokumentLetzterStand` (lot 410), pas d'une
//     seconde fonction (lecture de la source) ;
//   ② plan sans date : on ne sait pas lequel est le dernier ; seul un contenu
//     qui a changé relie une version, et le Verlauf le dit ; « vorbereitet_von »
//     ne compte pas ; une version signée reste, la suivante se relie ;
//   ③ les dates du plan sont lues sur les Schichten (`day.stand`) ;
//   ④ les deux écrans relient la version par la porte `nachfuehren`, une fois
//     par contenu (lecture de la source).
//  Les fixtures sont inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import {
  nachfuehrEntscheid, planStaendeDesKastens, zeilenSchluesselCK, tagVonCK,
  NACHFUEHRUNG, NACHFUEHRUNG_GRUND, NACHFUEHRUNG_GRUND_OHNE_DATUM,
} from "../dokument/nachfuehrung.js";

const quelle = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const f = (wert) => ({ wert, schicht: "plan" });
const letzte = {
  id: "dok-1", vorlage: "JOS-QM-FB-IBK-001", version: 1, zustand: "Entwurf",
  erstelltAm: "2026-10-07T08:00:00.000Z", erstelltVon: "P-Erste Person",
  zeitraum: { von: "2026-10-05", bis: "2026-10-05" },
  felder: { baustelle: f("Musterstrecke"), vorbereitet_von: f("P-Erste Person") },
  tabellen: { personal: [{ name: "P-Anna", datum: "05.10.2026" }] }, zuErgaenzen: [],
};
const neuerPlan = { ...letzte, tabellen: { personal: [{ name: "P-Bodo", datum: "05.10.2026" }] } };
const stand = (am, von) => [{ sid: "s1", datum: "2026-10-05", stand: { am, von }, inhalt: true }];

describe("452 ① le dernier état daté décide", () => {
  it("plan plus récent : version neuve, au nom de qui a changé le plan", () => {
    const u = nachfuehrEntscheid({ letzte, entwurf: neuerPlan, planStaende: stand("2026-10-08T06:00:00.000Z", "P-Planer Erfunden") });
    expect(u.art).toBe(NACHFUEHRUNG.NACHZIEHEN);
    expect(u.von).toBe("P-Planer Erfunden");
    expect(u.ohneDatum).toBe(false);
    expect(u.inhalt.tabellen.personal[0].name).toBe("P-Bodo");
  });
  it("plan plus ancien que la version : rien à relier", () => {
    const u = nachfuehrEntscheid({ letzte, entwurf: neuerPlan, planStaende: stand("2026-10-06T06:00:00.000Z", "P-Planer") });
    expect(u.art).toBe(NACHFUEHRUNG.KEINE);
  });
  it("la décision vient de la fonction commune, il n'y en a pas de seconde", () => {
    const s = quelle("../dokument/nachfuehrung.js");
    expect(s).toContain('import { dokumentLetzterStand, STAND_AKTION } from "../lnwStand.js";');
    expect(existsSync(new URL("../letzterStand.js", import.meta.url))).toBe(false);
  });
});

describe("452 ② sans date du plan, on le dit", () => {
  it("contenu changé : version reliée, « Änderungszeit unbekannt », personne d'inventé", () => {
    const u = nachfuehrEntscheid({ letzte, entwurf: neuerPlan, planStaende: [{ sid: "s1", datum: "2026-10-05", stand: null, inhalt: true }] });
    expect(u.art).toBe(NACHFUEHRUNG.NACHZIEHEN);
    expect(u.ohneDatum).toBe(true);
    expect(u.von).toBe(null);
    expect(NACHFUEHRUNG_GRUND_OHNE_DATUM).toMatch(/unbekannt/);
    expect(NACHFUEHRUNG_GRUND).toMatch(/Wochenplan/);
  });
  it("contenu identique, ou seul « vorbereitet_von » change : rien", () => {
    expect(nachfuehrEntscheid({ letzte, entwurf: letzte, planStaende: [] }).art).toBe(NACHFUEHRUNG.KEINE);
    const anderer = { ...letzte, felder: { ...letzte.felder, vorbereitet_von: f("P-Zweite Person") } };
    expect(nachfuehrEntscheid({ letzte, entwurf: anderer, planStaende: [], ohneFelder: ["vorbereitet_von"] }).art).toBe(NACHFUEHRUNG.KEINE);
    expect(nachfuehrEntscheid({ letzte, entwurf: anderer, planStaende: [] }).art, "sans écarter le champ").toBe(NACHFUEHRUNG.NACHZIEHEN);
  });
  it("une version signée : la suivante se relie, elle reste telle quelle", () => {
    const signiert = { ...letzte, zustand: "unterschrieben", unterschriften: [{ zone: "kontrolleur", name: "P-K", zeit: "2026-10-07T10:00:00.000Z" }] };
    const u = nachfuehrEntscheid({ letzte: signiert, entwurf: neuerPlan, planStaende: stand("2026-10-08T06:00:00.000Z", "P-Planer") });
    expect(u.art).toBe(NACHFUEHRUNG.NACHZIEHEN);
    expect(u.neueVersion).toBe(true);
  });
  it("les lignes se retrouvent par la personne et son jour", () => {
    expect(zeilenSchluesselCK("personal", { mitarbeiter: "P-Anna", einsatzdatum: "05.10.2026" })).toBe("p-anna|05.10.2026");
    expect(zeilenSchluesselCK("a1", { position: "FA" })).toBe(null);
    expect(tagVonCK("personal", { datum: "05.10.2026" })).toBe("2026-10-05");
    expect(tagVonCK("personal", { einsatzdatum: "05.10. - 07.10." })).toBe(null);
  });
});

describe("452 ③ les dates du plan sont lues sur les Schichten", () => {
  it("une entrée par case du jour, avec sa date ou `null`", () => {
    const week = { tag: "KW41", monday: new Date(2026, 9, 5).toISOString(), blocks: [{
      days: [{ sid: "s-mo", stand: { am: "2026-10-04T10:00:00.000Z", von: "P-Planer" } }, { sid: "s-di" }],
      pers: [], mat: [], titles: [],
    }] };
    const p = planStaendeDesKastens(week, 0);
    expect(p.map((x) => [x.sid, x.datum, x.stand && x.stand.von])).toEqual([["s-mo", "2026-10-05", "P-Planer"], ["s-di", "2026-10-06", null]]);
    expect(planStaendeDesKastens(week, 3)).toEqual([]);
  });
});

describe("452 ④ les deux écrans relient la version par la porte", () => {
  it("Checkliste : l'hôte appelle `nachfuehren`, au nom de qui a changé le plan, une fois par contenu", () => {
    const s = quelle("../../modules/phasec/PhaseCSchirme.jsx");
    expect(s).toContain("const u = nachfuehrEntscheid({ letzte, entwurf: checklisteLive, planStaende: planStaendeDerGruppe(weeks, checklistenGruppe) });");
    expect(s).toContain("baustellen: checklistenKaesten, von: u.von || akteur,");
    expect(s).toContain("if (checklisteNachgefuehrt.current === zeichen) return;");
    expect(s).toContain('grund: (o && o.grund) || "Baustellenkontrolle aus dem aktuellen Plan erzeugt",');
  });
  it("Kontrolle : seule la Kontrolle vivante de la même portée suit, sans « vorbereitet_von »", () => {
    const s = quelle("../../modules/projekte/components/KontrolleVorbereiten.jsx");
    expect(s).toContain("if (!aktuellesDokument || !schonDa.some((d) => d && d.id === aktuellesDokument.id)) return;");
    // R34 : le brouillon du plan porte la saisie de l'app (`erfassungUebernehmen`) avant la comparaison.
    expect(s).toContain('letzte: aktuellesDokument, entwurf: erfassungUebernehmen(entwurf, aktuellesDokument) /* R34 : la saisie suit, sans version de plus */, planStaende: planStaendeDesKastens(week, bi), ohneFelder: ["vorbereitet_von"],');
    expect(s).toContain("if (nachgefuehrt.current === zeichen) return;");
  });
});
