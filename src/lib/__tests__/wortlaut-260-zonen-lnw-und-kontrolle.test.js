// ============================================================
//  Wortlaut 260 (30.09.2026) — LES ZONES DE SIGNATURE DU LEISTUNGSNACHWEIS ET
//  DE LA BAUSTELLENKONTROLLE PORTENT LEUR AYANT DROIT.
//
//  CE QUE WILFRID A DIT : « Oui, tous » — Checkliste, Kontrolle et LNW ;
//  Einsatzleitung, SA, Lagerist et Sakra signent chacun depuis leur compte, le
//  client sur l'appareil de la Sakra — puis « mais on doit aussi pouvoir signer
//  sur la version papier ».
//
//  LE FAIT, mesuré sur 51a8b0ed. La Checkliste portait déjà ses trois zones
//  (banc f1-jede-zone-unterschreibt-ihre-person) ; les quatre zones du FWD/FSG,
//  les quatre de l'InfraGO et les deux de la Kontrolle n'avaient qu'un libellé :
//  `zonenVon` les rendait toutes « papier », et la porte
//  `darfZoneUnterschreiben` refusait `zone_nur_papier` à quiconque. Le pad ne
//  s'ouvrait donc sur aucun Leistungsnachweis, sur aucune Kontrolle.
//
//  CE QUE CE BANC JOUE, contre les vrais gabarits (lnwVordruck.js,
//  kontrolle.js) et la vraie porte (lib/dokument/unterschrift.js) :
//    · la FORME des zones : id, ayant droit dans le contrat { art, codes |
//      drolen }, et les zones de papier qui restent papier ;
//    · le DROIT : la Sakra planifiée (150/175/325/350) signe la zone SAKRA de
//      l'InfraGO ; le client signe « sachlich richtig » sur l'appareil de la
//      Sakra, son nom tapé ; le supérieur (Einsatzleitung, Teamleiter,
//      Geschäftsführung) signe « firmenintern geprüft » du FWD ; le Kontrolleur
//      est n'importe quel profil de la maison (clause 250 (5) : « tout le
//      monde ») ; la Sicherungsaufsicht de la Kontrolle est la SA planifiée,
//      sous son nom « abgerechnet als » (Wortlaut 245) ;
//    · le REGISTRE : un Leistungsnachweis FSG rangé se rouvre avec ses zones
//      (le registre des gabarits ignorait « LNW-FSG »).
//
//  DONNÉES INVENTÉES : « Musterstrecke Süd », « Berta Muster », « Cem Muster »,
//  « Baustelle Musterfeld ». Aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { PAUSE_DEF, setPausenregel } from "../lohn.js";
import { weekEinsaetze } from "../woche.js";
import { ALLE_PROFILE } from "../roles.js";
import { normKunde, LNW_FWD, LNW_FSG, LNW_INFRAGO } from "../kunden.js";
import { lnwEntwurf, lnwPerioden } from "../lnw.js";
import { lnwGabarit, FWD_UNTERSCHRIFTEN, INFRAGO_UNTERSCHRIFTEN } from "../lnwVordruck.js";
import {
  kontrolleGabarit, kontrolleVorbereiten, UMFANG_SCHICHT, KONTROLLE_INTERNE_VERSION, KONTROLLE_VORLAGE_ID,
} from "../kontrolle.js";
import { neuesDokument, normDokument, offenePflicht, entscheidungEintrag, D_FREIGABE } from "../dokument/objekt.js";
import { zonenVon, darfZoneUnterschreiben, SAKRA_CODES, RECHT_ART } from "../dokument/unterschrift.js";
import { gabaritFuerDokument, GABARIT_VORLAGEN } from "../dokument/gabarite.js";

beforeEach(() => { setPausenregel(PAUSE_DEF()); });

const JETZT = "2026-10-07T08:00:00.000Z";

// ------------------------------------------------------------
//  LES PERSONNES. Les comptes de la maison : { name, maId, drole }.
// ------------------------------------------------------------
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };   // la Sakra / SA planifiée
const ANNA = { name: "Anna Muster", maId: "ma-anna", drole: "mitarbeiter" };      // « gemeldet », remplacée
const CEM = { name: "Cem Muster", maId: "ma-cem", drole: "mitarbeiter" };         // 100 SI, jamais Sakra
const BERT = { name: "Bert Beispiel", maId: "ma-bert", drole: "mitarbeiter" };    // 100 SI / 250 BE
const LEITUNG = { name: "Egon Muster", maId: "ma-egon", drole: "einsatzleiter" };
const TEAM = { name: "Frida Muster", maId: "ma-frida", drole: "teamleiter" };
const CHEFIN = { name: "Gerda Muster", maId: "ma-gerda", drole: "chefin" };
const LAGER = { name: "Lina Muster", maId: "ma-lina", drole: "material" };
const KUNDE_NAME = "Herr Beispiel, Bauüberwacher";

// ------------------------------------------------------------
//  LE MONDE DU LEISTUNGSNACHWEIS : deux jours, Berta Muster en 150 SA (la Sakra
//  du jour), Cem Muster en 100 SI. La forme des Einsätze est celle de la
//  matrice (`lnwZeilen`) : id, datum, name, funktion, von, bis.
// ------------------------------------------------------------
const e = (o) => ({
  id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name,
  funktion: o.funktion || "100 SI", zweitfunktion: o.zweitfunktion || "",
  von: "07:00", bis: "15:30", status: "", sid: null,
});
const EINS_LNW = () => [
  e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" }),
  e({ datum: "2026-10-05", name: "Cem Muster" }),
  e({ datum: "2026-10-06", name: "Berta Muster", funktion: "150 SA" }),
  e({ datum: "2026-10-06", name: "Cem Muster" }),
];
const KUNDEN = {
  [LNW_FWD]: normKunde({ name: "Beispiel Bahn GmbH", lnwTyp: LNW_FWD }),
  [LNW_FSG]: normKunde({ name: "FSG GmbH", lnwTyp: LNW_FSG }),
  [LNW_INFRAGO]: normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }),
};
const KOPF = { baustelle: "Musterstrecke Süd", anr: "A-MUSTER-260" };
const periode = () => lnwPerioden({ von: "2026-10-05", bis: "2026-10-06" })[0];

/** Le brouillon réel d'un LNW de ce type, son document né et ses zones. */
function lnw(typ) {
  const r = lnwEntwurf({ kunde: KUNDEN[typ], periode: periode(), einsaetze: EINS_LNW(), kopf: KOPF });
  expect(r.refus, `lnwEntwurf ${typ}`).toBeUndefined();
  const dok = neuesDokument({ id: `lnw-260-${typ}`, ...r.entwurf, jetzt: JETZT });
  return { r, dok, zonen: zonenVon(r.gabarit), zone: (id) => zonenVon(r.gabarit).find((z) => z.id === id) };
}

// ------------------------------------------------------------
//  LE MONDE DE LA KONTROLLE : un Kasten, un jour, Anna Muster « gemeldet » en
//  150 SA mais Berta Muster « abgerechnet als » (Wortlaut 245 : le nom qui
//  compte), Bert Beispiel en 100 SI avec 250 BE en Zweitfunktion.
// ------------------------------------------------------------
const MONTAG = new Date(2026, 9, 5).toISOString(); // lundi 05.10.2026
const tag = (extra) => ({
  uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "",
  kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "", ...extra,
});
const person = (proTag) => ({ perDay: Array.from({ length: 7 }, (_, d) => proTag[d]
  || { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });
function welt() {
  return {
    tag: "KW41-MUSTER", monday: MONTAG,
    blocks: [{
      addr: "", rechnr: "",
      titles: ["Baustelle Musterfeld", "", "", "", "", "", ""],
      days: [
        tag({
          uhrzeit: "07:00-15:30", kunde: "Kunde Musterbahn", anr: "A-MUSTER-260",
          tp: "Treffpunkt Nordtor", ap: "Herr Muster", sid: "s-260-mo",
          z: {
            artDerArbeit: "Oberbauarbeiten", sipla: "SiPla 2026-77", eigentum: { massnahme: "josan" },
            einweisung: { pflicht: true, status: "erfolgt" },
            kontakte: [{ art: "einweisung_sas", name: "Frau Beispiel", tel: "0170 0000000" }],
          },
        }),
        tag({}), tag({}), tag({}), tag({}), tag({}), tag({}),
      ],
      pers: [
        person({ 0: { funktion: "150 SA", gemeldet: "Anna Muster", abgerechnet: "Berta Muster", auto: "" } }),
        person({ 0: { funktion: "100 SI", gemeldet: "Bert Beispiel", abgerechnet: "", auto: "", zweitfunktion: "250 BE" } }),
      ],
      mat: [],
    }],
  };
}
function kontrolle() {
  const week = welt();
  const r = kontrolleVorbereiten({
    week, bi: 0, tage: [0], umfang: UMFANG_SCHICHT,
    sd: { mitarbeiter: [{ name: "Berta Muster", tel: "0171 1111111" }] },
    akte: "AKTE-2026-0260", vorbereitetVon: "Dispo Muster",
    // La QM-Freigabe de la version interne : sans elle, le brouillon porte un
    // manque OBLIGATOIRE (qm_freigabe) et aucune zone ne se signe — c'est
    // voulu, et ce n'est pas ce que ce banc mesure.
    freigabe: { version: KONTROLLE_INTERNE_VERSION },
  });
  expect(r.refus, "kontrolleVorbereiten").toBeUndefined();
  const dok = neuesDokument({ id: "kon-260", ...r.entwurf, jetzt: JETZT });
  // Les Einsätze des Schichten du document, comme kontrolle.js les prend.
  const einsaetze = weekEinsaetze(week).filter((x) => x.block === 0 && x.tag === 0);
  return { r, dok, einsaetze, zonen: zonenVon(r.gabarit), zone: (id) => zonenVon(r.gabarit).find((z) => z.id === id) };
}

// ============================================================
describe("Wortlaut 260 · la FORME des zones : chaque zone signable nomme son ayant droit", () => {
  it("FWD : le client signe « sachlich richtig », le supérieur « firmenintern geprüft » ; deux zones restent papier", () => {
    const z = zonenVon(lnwGabarit(LNW_FWD, { blaetter: [] }).gabarit);
    expect(z.map((x) => [x.id, x.papier, x.recht && x.recht.art])).toEqual([
      ["papier-1", true, null], ["papier-2", true, null],
      ["auftraggeber", false, RECHT_ART.KUNDE], ["vorgesetzter", false, RECHT_ART.PROFIL],
    ]);
    expect(z[3].recht.drolen).toEqual(["einsatzleiter", "teamleiter", "chefin"]);
    for (const d of z[3].recht.drolen) expect(ALLE_PROFILE, `${d} est un profil de la maison`).toContain(d);
    // 30.09.2026 · Wortlaut 263 ④ — « le bauüberwacher doit pouvoir signer au
    // nr 12 ». Le libellé de CETTE zone porte donc son repère du formulaire,
    // et le dit avec la fonction qui signe. Le reste du libellé n'a pas bougé.
    expect(z[2].label).toBe("Nr. 12 · Unterschrift, Funktion — Bauüberwacher");
    expect(z[3].label).toMatch(/^Firmenintern geprüft/);
    expect(z[3].label, "le 12 n'appartient qu'à la zone du client").not.toMatch(/Nr\. 12/);
  });

  it("FSG : le formulaire du FWD, donc les mêmes zones — pas une quatrième liste", () => {
    expect(lnwGabarit(LNW_FSG, { blaetter: [] }).gabarit.unterschriften).toBe(FWD_UNTERSCHRIFTEN);
    expect(lnwGabarit(LNW_FWD, { blaetter: [] }).gabarit.unterschriften).toBe(FWD_UNTERSCHRIFTEN);
  });

  it("InfraGO : la Sakra (150, 175, 325, 350) signe, le client signe sur son appareil ; les deux Blockschrift restent papier", () => {
    const g = lnwGabarit(LNW_INFRAGO, { blaetter: [] }).gabarit;
    expect(g.unterschriften).toBe(INFRAGO_UNTERSCHRIFTEN);
    const z = zonenVon(g);
    expect(z.map((x) => [x.id, x.papier, x.recht && x.recht.art])).toEqual([
      ["sakra", false, RECHT_ART.FUNKTION], ["papier-2", true, null],
      ["auftraggeber", false, RECHT_ART.KUNDE], ["papier-4", true, null],
    ]);
    // Les codes de la zone SAKRA sont CEUX de la porte (SAKRA_CODES) : deux
    // listes qui divergeraient feraient une Sakra qui tient l'appareil du
    // client sans pouvoir signer sa propre zone.
    expect(z[0].recht.codes).toEqual([...SAKRA_CODES]);
  });

  it("Kontrolle : le Kontrolleur est n'importe quel profil de la maison (clause 250 (5)), la Sicherungsaufsicht la SA planifiée", () => {
    const z = zonenVon(kontrolleGabarit(null));
    expect(z.map((x) => [x.id, x.papier, x.recht && x.recht.art])).toEqual([
      ["kontrolleur", false, RECHT_ART.PROFIL], ["sa", false, RECHT_ART.FUNKTION],
    ]);
    expect(z[0].recht.drolen).toEqual(ALLE_PROFILE);
    expect(z[0].recht.drolen, "une copie, pas la liste vivante des profils").not.toBe(ALLE_PROFILE);
    expect(z[1].recht.codes).toEqual(["150", "175"]);
  });

  it("aucune zone signable n'a un droit vide : des codes ou des profils, jamais une liste creuse", () => {
    const alle = [
      ...zonenVon(lnwGabarit(LNW_FWD, { blaetter: [] }).gabarit),
      ...zonenVon(lnwGabarit(LNW_INFRAGO, { blaetter: [] }).gabarit),
      ...zonenVon(kontrolleGabarit(null)),
    ].filter((z) => !z.papier);
    expect(alle.length).toBe(6);
    for (const z of alle) {
      expect(Object.values(RECHT_ART), z.id).toContain(z.recht.art);
      if (z.recht.art === RECHT_ART.FUNKTION) expect(z.recht.codes.length, z.id).toBeGreaterThan(0);
      if (z.recht.art === RECHT_ART.PROFIL) expect(z.recht.drolen.length, z.id).toBeGreaterThan(0);
    }
  });
});

// ============================================================
describe("Wortlaut 260 · le DROIT sur un Leistungsnachweis InfraGO", () => {
  it("le brouillon réel naît sans manque obligatoire : les zones peuvent se juger", () => {
    const { dok } = lnw(LNW_INFRAGO);
    expect(offenePflicht(dok)).toEqual([]);
    expect(dok.vorlage).toBe("LNW-INFRAGO");
  });

  it("la Sakra planifiée signe la zone SAKRA ; un 100 SI et un Einsatzleiter non planifié sont refusés, et le refus nomme qui a le droit", () => {
    const { dok: entwurf, zone } = lnw(LNW_INFRAGO);
    // QCM K10.6b (Inhaber, 30.10.2026) : la zone Sakra s'ouvre APRÈS la Freigabe du LN-Management.
    const dok = normDokument({ ...entwurf, entscheidungen: [entscheidungEintrag({ art: D_FREIGABE, am: "2026-10-05T07:00:00.000Z", von: "TEST-LNM", version: entwurf.version || 1 })] });
    expect(darfZoneUnterschreiben(zone("sakra"), BERTA, entwurf, EINS_LNW()).code).toBe("freigabe_vor_unterschrift");
    expect(darfZoneUnterschreiben(zone("sakra"), BERTA, dok, EINS_LNW())).toBeNull();
    const cem = darfZoneUnterschreiben(zone("sakra"), CEM, dok, EINS_LNW());
    expect(cem.code).toBe("nicht_zustaendig");
    expect(cem.personen).toEqual(["Berta Muster"]);
    // Le profil ne donne AUCUN droit sur une zone de fonction : la Sakra, c'est
    // la personne planifiée, pas un grade.
    expect(darfZoneUnterschreiben(zone("sakra"), LEITUNG, dok, EINS_LNW()).code).toBe("nicht_zustaendig");
  });

  it("le client signe sur l'appareil de la Sakra, son nom tapé ; sans nom, refus nommé ; sur l'appareil d'un autre, refus", () => {
    const { dok, zone } = lnw(LNW_INFRAGO);
    expect(darfZoneUnterschreiben(zone("auftraggeber"), BERTA, dok, EINS_LNW(), { kundenName: KUNDE_NAME })).toBeNull();
    expect(darfZoneUnterschreiben(zone("auftraggeber"), BERTA, dok, EINS_LNW()).code).toBe("kunde_ohne_name");
    expect(darfZoneUnterschreiben(zone("auftraggeber"), CEM, dok, EINS_LNW(), { kundenName: KUNDE_NAME }).code).toBe("nicht_zustaendig");
    // Personne ne signe pour le client depuis un compte de la maison, fût-il
    // l'Einsatzleiter : le client signe LUI, sur l'appareil de la Sakra.
    expect(darfZoneUnterschreiben(zone("auftraggeber"), LEITUNG, dok, EINS_LNW(), { kundenName: KUNDE_NAME }).code).toBe("nicht_zustaendig");
  });

  it("les deux Blockschrift ne se signent pas dans l'app : le papier les complète", () => {
    const { dok, zone } = lnw(LNW_INFRAGO);
    expect(darfZoneUnterschreiben(zone("papier-2"), BERTA, dok, EINS_LNW()).code).toBe("zone_nur_papier");
    expect(darfZoneUnterschreiben(zone("papier-4"), LEITUNG, dok, EINS_LNW()).code).toBe("zone_nur_papier");
  });
});

// ============================================================
describe("Wortlaut 260 · le DROIT sur un Tagesnachweis FWD / FSG", () => {
  it("« firmenintern geprüft » : Einsatzleitung, Teamleiter et Geschäftsführung signent ; un Mitarbeiter et le Lagerist non", () => {
    const { dok, zone } = lnw(LNW_FWD);
    expect(offenePflicht(dok)).toEqual([]);
    for (const p of [LEITUNG, TEAM, CHEFIN]) expect(darfZoneUnterschreiben(zone("vorgesetzter"), p, dok, EINS_LNW()), p.drole).toBeNull();
    const nein = darfZoneUnterschreiben(zone("vorgesetzter"), BERTA, dok, EINS_LNW());
    expect(nein.code).toBe("nicht_zustaendig");
    expect(nein.rolle).toBe("einsatzleiter, teamleiter, chefin");
    expect(darfZoneUnterschreiben(zone("vorgesetzter"), LAGER, dok, EINS_LNW()).code).toBe("nicht_zustaendig");
  });

  it("« Unterschrift, Funktion » : le client, sur l'appareil de la Sakra du FWD aussi", () => {
    const { dok, zone } = lnw(LNW_FWD);
    expect(darfZoneUnterschreiben(zone("auftraggeber"), BERTA, dok, EINS_LNW(), { kundenName: KUNDE_NAME })).toBeNull();
    expect(darfZoneUnterschreiben(zone("auftraggeber"), CEM, dok, EINS_LNW(), { kundenName: KUNDE_NAME }).code).toBe("nicht_zustaendig");
    expect(darfZoneUnterschreiben(zone("papier-1"), BERTA, dok, EINS_LNW()).code).toBe("zone_nur_papier");
  });

  it("le FSG juge exactement comme le FWD — même formulaire, mêmes zones, mêmes droits", () => {
    const f = lnw(LNW_FSG);
    expect(f.dok.vorlage).toBe("LNW-FSG");
    expect(f.zonen.map((z) => z.id)).toEqual(lnw(LNW_FWD).zonen.map((z) => z.id));
    expect(darfZoneUnterschreiben(f.zone("vorgesetzter"), TEAM, f.dok, EINS_LNW())).toBeNull();
    expect(darfZoneUnterschreiben(f.zone("vorgesetzter"), CEM, f.dok, EINS_LNW()).code).toBe("nicht_zustaendig");
    expect(darfZoneUnterschreiben(f.zone("auftraggeber"), BERTA, f.dok, EINS_LNW(), { kundenName: KUNDE_NAME })).toBeNull();
  });

  it("le registre des gabarits rouvre un FSG rangé avec ses zones — il ne connaissait que FWD et InfraGO", () => {
    const { r, zonen } = lnw(LNW_FSG);
    const dok = normDokument({ ...r.entwurf, id: "lnw-260-fsg-rangé" });
    const g = gabaritFuerDokument(dok);
    expect(g, "un LNW-FSG rangé doit retrouver son gabarit").not.toBeNull();
    expect(g.id).toBe("LNW-FSG");
    expect(zonenVon(g).map((z) => [z.id, z.papier])).toEqual(zonen.map((z) => [z.id, z.papier]));
    expect(GABARIT_VORLAGEN).toContain("LNW-FSG");
    expect(GABARIT_VORLAGEN).toContain("LNW-FWD");
    expect(GABARIT_VORLAGEN).toContain("LNW-INFRAGO");
  });
});

// ============================================================
describe("Wortlaut 260 · le DROIT sur une Baustellenkontrolle", () => {
  it("le brouillon réel, QM-Freigabe posée, naît sans manque obligatoire", () => {
    const { dok, einsaetze } = kontrolle();
    expect(dok.vorlage).toBe(KONTROLLE_VORLAGE_ID);
    expect(offenePflicht(dok)).toEqual([]);
    expect(einsaetze.map((x) => [x.name, x.funktion])).toEqual([["Berta Muster", "150 SA"], ["Bert Beispiel", "100 SI"]]);
  });

  it("le Kontrolleur : chacun des quatorze profils de la maison signe sa zone ; un compte sans profil, non", () => {
    const { dok, zone, einsaetze } = kontrolle();
    for (const drole of ALLE_PROFILE) {
      expect(darfZoneUnterschreiben(zone("kontrolleur"), { name: "Konto Muster", maId: "ma-k", drole }, dok, einsaetze), drole).toBeNull();
    }
    expect(darfZoneUnterschreiben(zone("kontrolleur"), BERTA, dok, einsaetze).code).toBe("nicht_zustaendig");
  });

  it("la Sicherungsaufsicht : la SA planifiée, sous son nom « abgerechnet als » (Wortlaut 245) — pas le nom « gemeldet », pas le 100 SI / 250 BE", () => {
    const { dok, zone, einsaetze } = kontrolle();
    expect(darfZoneUnterschreiben(zone("sa"), BERTA, dok, einsaetze)).toBeNull();
    const anna = darfZoneUnterschreiben(zone("sa"), ANNA, dok, einsaetze);
    expect(anna.code).toBe("nicht_zustaendig");
    expect(anna.personen).toEqual(["Berta Muster"]);
    expect(darfZoneUnterschreiben(zone("sa"), BERT, dok, einsaetze).code).toBe("nicht_zustaendig");
    expect(darfZoneUnterschreiben(zone("sa"), LEITUNG, dok, einsaetze).code).toBe("nicht_zustaendig");
  });

  it("sans les Einsätze des Schichten, la zone SA ne se signe pas : la porte ne devine pas la SA", () => {
    const { dok, zone } = kontrolle();
    const nein = darfZoneUnterschreiben(zone("sa"), BERTA, dok, []);
    expect(nein.code).toBe("nicht_zustaendig");
    expect(nein.personen).toEqual([]);
  });
});
