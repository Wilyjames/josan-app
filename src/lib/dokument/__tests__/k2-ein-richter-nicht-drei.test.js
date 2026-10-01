// ============================================================
//  K2 · 01.10.2026 — UN JUGE, PAS TROIS.
//  (Concept Datencenter v3 §8 ; mission K2, livrables ③ et ④ ; la condition de
//  sortie : « les domaines lisent le même résultat ».)
//
//  CE QUE CE BANC A TROUVÉ AVANT D'ÊTRE VERT. La maison juge les pièces d'un
//  homme à trois endroits : `maPlanbar` (la porte de planification et le
//  radar « nicht planbar »), `lib/pflichten/deckung.js` (S1, la file de
//  décision) et `lib/dokument/deckung.js` (le moteur du Datencenter). Le
//  troisième ne portait ni le type de la pièce, ni le contrôle de la
//  Verwaltung, ni la règle « sans échéance », ni la clef des fonctions. Sur
//  le MÊME dossier, il rendait donc :
//    · « fehlt » pour un G25 valable et contrôlé (aucun type lu) ;
//    · « couvert » pour une pièce jamais contrôlée, que la porte bloque ;
//    · « à vérifier » pour un Arbeitsvertrag sans échéance, que la porte
//      accepte ;
//    · « ne s'applique pas » à un homme inscrit « SI » pour une exigence
//      posée sur « 100 SI » — un faux vert.
//  Les bancs du moteur étaient verts parce que leurs pièces étaient
//  fabriquées avec un `typ` que le vrai lecteur ne posait jamais : un banc qui
//  fabrique ce que la production ne fabrique pas ne mesure que lui-même.
//
//  DEUX ÉTAGES. UNITÉ : la règle d'acceptation, pièce par pièce. CHAÎNE : le
//  VRAI lecteur commun sur un dossier inventé, jugé par les trois juges, qui
//  doivent rendre le même verdict type par type, sous les deux régimes.
//
//  UN BANC N'EST PAS UN NAVIGATEUR : rien ne s'affiche ici.
//  DONNÉES INVENTÉES : « Anna Muster », « Bernd Muster », « Clara Muster »,
//  « Dieter Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { leseDatencenter } from "../leser.js";
import { deckungAusLesung, deckeAnforderung, normAnforderung, DECKUNG, ANNAHME, annahmeVon, REGIME, mitDeckung } from "../deckung.js";
import { maPlanbar, dokumentPruefung } from "../../../modules/verwaltung/logic.js";
import { pflichtenFuer, deckungVon, DECKUNG as S1, PFLICHT_ART } from "../../pflichten/index.js";
import { funktionsCode } from "../../funktionen.js";
import { regelVon } from "../../entscheidungen.js";

const STICHTAG = "2026-10-15";
const AUTORITAET = regelVon("ma_nicht_planbar").besitzer;

const TYPEN = [
  { id: "bahnarzt", name: "Bahnarzt-Untersuchung", pflicht: true },
  { id: "bue-si", name: "Prüfungsschein Sicherungsposten", voraussetzungFuerFunktionen: ["100 SI"] },
  { id: "hib", name: "Prüfungsschein Hilfsbediener", voraussetzungFuerFunktionen: ["375"] },
  { id: "sonst", name: "Sonstiges Papier" },
];

const PERSONEN = [
  { id: "ma-a", name: "Anna Muster", funktionen: ["SI"] },
  { id: "ma-b", name: "Bernd Muster", funktionen: ["HIB"] },
  { id: "ma-c", name: "Clara Muster", funktionen: ["SI", "HIB"] },
  { id: "ma-d", name: "Dieter Muster", funktionen: ["SI"] },
];

const NACH_STICHTAG = "2026-09-20T08:00:00.000Z";   // après le Bestandsschutz (04.08)
const BESTAND = "2026-07-01T08:00:00.000Z";
const geprueft = { status: "geprueft", von: "Verwaltung Muster", am: "2026-09-21" };
const dok = (id, ma, typId, { ablaufAm = null, pruefung = null, createdAt = NACH_STICHTAG } = {}) => ({
  id, mitarbeiterId: ma, typId, dateiId: "f-" + id, fname: id + ".pdf", ablaufAm, createdAt,
  ...(pruefung ? { pruefung } : {}),
});

const MA_DOKUMENTE = [
  // Anna : Bahnarzt valable et contrôlé ; son BÜP a expiré, le renouvellement
  // est valable mais JAMAIS contrôlé — la porte la bloque comme SI.
  dok("a1", "ma-a", "bahnarzt", { ablaufAm: "2027-06-30", pruefung: geprueft }),
  dok("a2", "ma-a", "bue-si", { ablaufAm: "2026-09-30", pruefung: geprueft }),
  dok("a3", "ma-a", "bue-si", { ablaufAm: "2028-09-30" }),
  // Bernd : Bahnarzt SANS échéance et contrôlé ; un Schein HIB déclaré
  // invalide, et un autre valable et contrôlé — l'historique ne punit pas.
  dok("b1", "ma-b", "bahnarzt", { pruefung: geprueft }),
  dok("b2", "ma-b", "hib", { ablaufAm: "2027-01-31", pruefung: { status: "ungueltig", von: "Verwaltung Muster", am: "2026-09-22" } }),
  dok("b3", "ma-b", "hib", { ablaufAm: "2027-03-31", pruefung: geprueft }),
  // Clara : Bahnarzt du stock (Bestandsschutz, sans contrôle écrit), aucun
  // BÜP, Schein HIB échu.
  dok("c1", "ma-c", "bahnarzt", { ablaufAm: "2027-12-31", createdAt: BESTAND }),
  dok("c3", "ma-c", "hib", { ablaufAm: "2026-10-01", pruefung: geprueft }),
  // Dieter : rien du tout.
];

const QUELLEN = {
  verwaltung: { maDokumente: MA_DOKUMENTE },
  mitarbeiter: PERSONEN.map(({ id, name }) => ({ id, name })),
  _stand: { gelesenAm: "2026-10-01T05:00:00.000Z", fehlendeQuellen: [] },
};

const lesung = leseDatencenter({ quellen: QUELLEN, weeks: [] });

/** Les types qu'un juge déclare bloquants pour un homme. */
const maPlanbarTypen = (p, regime) => {
  const docs = MA_DOKUMENTE.filter((d) => d.mitarbeiterId === p.id);
  const r = maPlanbar(docs, TYPEN, p.funktionen, new Date(STICHTAG + "T12:00:00"), { dokumentRegel: regime });
  return { planbar: r.planbar, typen: r.gruende.map((g) => TYPEN.find((t) => t.name === g.typName).id).sort() };
};

const datencenterTypen = (p, regime) => {
  const d = deckungAusLesung({ eintraege: lesung.eintraege, stand: lesung.stand, typen: TYPEN, regime,
    autoritaet: AUTORITAET, ziel: { art: "person", id: p.id }, stichtag: STICHTAG, funktionen: p.funktionen });
  return { planbar: d.blockierend.length === 0, typen: d.blockierend.slice().sort(), d };
};

/** S1 : le registre des obligations, avec les pièces de cet homme seulement. */
const s1Typen = (p, regime) => {
  const docs = MA_DOKUMENTE.filter((d) => d.mitarbeiterId === p.id);
  const r = pflichtenFuer({
    objekt: { art: "person", id: p.id, name: p.name },
    zeitraum: { von: STICHTAG, bis: STICHTAG },
    quellen: { dokumentTypen: TYPEN, maDokumente: docs, funktionen: p.funktionen, einstellungen: { dokumentRegel: regime } },
    arten: [PFLICHT_ART.DOKUMENT],
    jetzt: new Date(STICHTAG + "T12:00:00"),
  });
  const nachweise = docs.map((d) => ({ id: d.id, typId: d.typId, gueltigBis: d.ablaufAm, pruefung: dokumentPruefung(d) }));
  const gedeckt = r.pflichten.filter((pf) => deckungVon(pf, nachweise).ergebnis === S1.GEDECKT)
    .map((pf) => pf.nachweisVerlangt.typId).sort();
  return { gedeckt, alle: r.pflichten.map((pf) => pf.nachweisVerlangt.typId).sort() };
};

// ============================================================
describe("UNITÉ · l'acceptation appartient à son autorité", () => {
  const A = normAnforderung({ code: "bahnarzt", typ: "bahnarzt", quelle: "dokumentTypen",
    autoritaet: AUTORITAET, funktionen: [], regime: REGIME.NUR_ABGELAUFEN, blockierend: true });
  const ziel = { art: "person", id: "ma-x" };
  const stueck = (pruefung, gueltig = { von: null, bis: "2027-01-01", quelleFeld: "ablaufAm" }) => ({
    wurzel: "w-" + JSON.stringify(pruefung), typ: "bahnarzt", kategorie: "ma_dokument", gueltig, pruefung,
    zustand: { bearbeitung: "neu" }, geloescht: false,
    zeiger: [{ id: "z", wurzel: "w", ziel, rolle: "betrifft", bestaetigt: true, geschlossenAm: null }],
  });
  const STAND = { fehlendeQuellen: [] };

  it("quatre réponses, jamais deux : angenommen, abgelehnt, offen, unbekannt", () => {
    expect(annahmeVon(stueck({ stand: "geprueft", autoritaet: AUTORITAET }), A)).toBe(ANNAHME.ANGENOMMEN);
    expect(annahmeVon(stueck({ stand: "ungueltig", autoritaet: AUTORITAET }), A)).toBe(ANNAHME.ABGELEHNT);
    expect(annahmeVon(stueck({ stand: "ungeprueft", autoritaet: AUTORITAET }), A)).toBe(ANNAHME.OFFEN);
    expect(annahmeVon(stueck(null), A), "une pièce sans contrôle connu a été tenue pour acceptée").toBe(ANNAHME.UNBEKANNT);
    expect(annahmeVon(stueck({ stand: "geprueft", autoritaet: "lohn" }), A), "le contrôle d'une AUTRE autorité a été compté").toBe(ANNAHME.UNBEKANNT);
    const ohneStelle = normAnforderung({ ...A, autoritaet: null });
    expect(annahmeVon(stueck({ stand: "geprueft", autoritaet: AUTORITAET }), ohneStelle),
      "une exigence sans autorité nommée a reçu une acceptation par défaut").toBe(ANNAHME.UNBEKANNT);
  });

  it("valable mais jamais contrôlée : À VÉRIFIER, et elle BLOQUE comme la porte (Bloc 9)", () => {
    const r = deckeAnforderung(A, [stueck({ stand: "ungeprueft", autoritaet: AUTORITAET })],
      { ziel, stichtag: STICHTAG, stand: STAND });
    expect(r.ergebnis, "une pièce non contrôlée a été dite couverte").toBe(DECKUNG.PRUEFUNG);
    expect(r.blockierend).toBe(true);
    expect(r.fehlend[0].art).toBe("annahme");
  });

  it("sans échéance (Q28) ET contrôlée : COUVERTE, comme la porte l'accepte", () => {
    const r = deckeAnforderung(A, [stueck({ stand: "geprueft", autoritaet: AUTORITAET },
      { von: null, bis: null, quelleFeld: "ablaufAm", unbefristet: true })], { ziel, stichtag: STICHTAG, stand: STAND });
    expect(r.ergebnis).toBe(DECKUNG.GEDECKT);
    // Et une validité VRAIMENT inconnue reste à vérifier : le drapeau seul ouvre.
    const inconnue = deckeAnforderung(A, [stueck({ stand: "geprueft", autoritaet: AUTORITAET },
      { von: null, bis: null, quelleFeld: null })], { ziel, stichtag: STICHTAG, stand: STAND });
    expect(inconnue.ergebnis).toBe(DECKUNG.PRUEFUNG);
  });

  it("déclarée invalide par la Verwaltung : REFUSÉE, et elle bloque", () => {
    const r = deckeAnforderung(A, [stueck({ stand: "ungueltig", autoritaet: AUTORITAET })], { ziel, stichtag: STICHTAG, stand: STAND });
    expect(r.ergebnis).toBe(DECKUNG.ABGELEHNT);
    expect(r.blockierend).toBe(true);
  });

  it("sous droits restreints, la pièce du personnel est NON ÉVALUÉE, jamais « fehlt »", () => {
    const mitKat = normAnforderung({ ...A, kategorie: "ma_dokument" });
    const r = deckeAnforderung(mitKat, [], { ziel, stichtag: STICHTAG, stand: STAND, zugriff: { kategorien: ["ln", "foto"] } });
    expect(r.ergebnis, "une absence d'accès a été lue comme une absence de pièce").toBe(DECKUNG.NICHT_BEWERTET);
    expect(r.fehlend[0].art).toBe("zugriff");
    const darf = deckeAnforderung(mitKat, [], { ziel, stichtag: STICHTAG, stand: STAND, zugriff: { kategorien: ["ma_dokument"] } });
    expect(darf.ergebnis).toBe(DECKUNG.FEHLT);
  });

  it("des entrées jamais passées ne disent pas « aucune pièce »", () => {
    const r = deckeAnforderung(A, null, { ziel, stichtag: STICHTAG, stand: STAND });
    expect(r.ergebnis, "null a été lu comme une liste vide").toBe(DECKUNG.NICHT_BEWERTET);
  });

  it("la clef des fonctions est celle de la maison : « SI » et « 100 SI » sont une", () => {
    expect(funktionsCode("SI")).toBe("100");
    expect(funktionsCode("100 SI")).toBe("100");
    const bue = normAnforderung({ ...A, code: "bue-si", typ: "bue-si", funktionen: ["100 SI"] });
    const r = deckeAnforderung(bue, [], { ziel, stichtag: STICHTAG, funktionen: ["SI"], stand: STAND });
    expect(r.nichtAnwendbar, "une exigence posée sur « 100 SI » a été dite sans objet pour un « SI »").toBeFalsy();
    expect(r.ergebnis).toBe(DECKUNG.FEHLT);
  });
});

describe("CHAÎNE · le vrai lecteur porte ce que la porte sait", () => {
  it("la pièce du personnel porte son type, l'acceptation de la Verwaltung, et « sans échéance »", () => {
    const b1 = lesung.eintraege.find((e) => e.wurzel === "md:b1");
    expect(b1.typ).toBe("bahnarzt");
    expect(b1.pruefung).toEqual({ stand: "geprueft", autoritaet: AUTORITAET, quelleFeld: "pruefung.status" });
    expect(b1.gueltig.unbefristet).toBe(true);
    const c1 = lesung.eintraege.find((e) => e.wurzel === "md:c1");
    expect(c1.pruefung.stand, "le Bestandsschutz de la Verwaltung n'a pas été lu").toBe("geprueft");
    expect(c1.pruefung.quelleFeld).toBe("createdAt");
    const a3 = lesung.eintraege.find((e) => e.wurzel === "md:a3");
    expect(a3.pruefung.stand).toBe("ungeprueft");
  });
});

describe("CHAÎNE · trois juges, un verdict, type par type et sous les deux régimes", () => {
  for (const regime of [REGIME.NUR_ABGELAUFEN, REGIME.AUCH_FEHLEND]) {
    for (const p of PERSONEN) {
      it(`${p.name} (${p.funktionen.join("+")}), régime ${regime}`, () => {
        const mp = maPlanbarTypen(p, regime);
        const dc = datencenterTypen(p, regime);
        expect(dc.typen, "le Datencenter et la porte de planification ne bloquent pas les mêmes types").toEqual(mp.typen);
        expect(dc.planbar).toBe(mp.planbar);
        // S1 : ce qui est couvert pour lui l'est pour le Datencenter.
        const s1 = s1Typen(p, regime);
        const dcGedeckt = dc.d.ergebnisse.filter((r) => r.ergebnis === DECKUNG.GEDECKT && !r.nichtAnwendbar)
          .map((r) => r.anforderung.code).sort();
        expect(dcGedeckt, "le Datencenter et le registre des obligations ne couvrent pas les mêmes types").toEqual(s1.gedeckt);
      });
    }
  }

  it("le champ `deckung` du contrat se remplit par le résultat, et une pièce jamais citée garde null", () => {
    const d = datencenterTypen(PERSONEN[1], REGIME.NUR_ABGELAUFEN).d;
    const mit = mitDeckung(lesung.eintraege, [d]);
    const b1 = mit.find((e) => e.wurzel === "md:b1");
    expect(b1.deckung.anforderungen).toEqual([expect.objectContaining({ code: "bahnarzt", ergebnis: DECKUNG.GEDECKT,
      ziel: { art: "person", id: "ma-b" }, stichtag: STICHTAG })]);
    expect(mit.find((e) => e.wurzel === "md:a1").deckung, "une pièce jamais évaluée a reçu un verdict").toBe(null);
    expect(lesung.eintraege.find((e) => e.wurzel === "md:b1").deckung, "l'entrée reçue a été modifiée").toBe(null);
  });

  it("les verdicts attendus, écrits en clair pour qu'un juge qui dériverait avec les autres se voie", () => {
    const r = (p) => Object.fromEntries(datencenterTypen(p, REGIME.NUR_ABGELAUFEN).d.ergebnisse
      .filter((x) => !x.nichtAnwendbar).map((x) => [x.anforderung.code, x.ergebnis]));
    expect(r(PERSONEN[0])).toEqual({ bahnarzt: DECKUNG.GEDECKT, "bue-si": DECKUNG.PRUEFUNG });
    expect(r(PERSONEN[1])).toEqual({ bahnarzt: DECKUNG.GEDECKT, hib: DECKUNG.GEDECKT });
    expect(r(PERSONEN[2])).toEqual({ bahnarzt: DECKUNG.GEDECKT, "bue-si": DECKUNG.FEHLT, hib: DECKUNG.ABGELAUFEN });
    expect(r(PERSONEN[3])).toEqual({ bahnarzt: DECKUNG.FEHLT, "bue-si": DECKUNG.FEHLT });
  });
});
