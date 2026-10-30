// ============================================================
//  M1 · 30.09.2026 — LA SA, LA SAKRA OUVRE ET SIGNE LE DOCUMENT DEPUIS SA
//  MAPPE.  Wortlaut 260 ; Wortlaut 263 ④⑤⑥ ; concept clause 219 §5 n°16.
//
//  CE QUE WILFRID A DIT. Wortlaut 260 : « chaque signataire (Einsatzleitung,
//  SA, Lagerist, Sakra) signe depuis son propre compte, d'un trait au doigt ou
//  à la souris, daté ; le client peut signer sur l'appareil du Sakra ».
//  Wortlaut 263 ④⑤ : « celui qui le reçoit (le Sakra ou qui de droit) fait
//  signer le Bauüberwacher dans l'app au n° 12 … sur le LN InfraGO seulement,
//  le Sakra signe lui-même à l'endroit indiqué ».
//
//  LE FAIT MESURÉ AVANT CE BANC (tête v2-socle 22f33dbd). Les trois documents
//  portaient déjà leurs zones signables (`unterschrift.js`, les gabarits) et
//  `DokumentAnsicht` offrait déjà le pad — mais le SEUL hôte qui lui passait
//  ses deux fils était celui de la DISPOSITION (`PhaseCSchirme.jsx`). Côté
//  Mitarbeiter, RIEN : aucun écran n'ouvrait un document, donc aucune zone
//  « sa », « sakra », « auftraggeber » ne se signait jamais. La règle était
//  juste, et rien ne l'appelait.
//
//  CE QUE CE BANC JOUE, contre les VRAIS gabarits et la VRAIE porte :
//    · `einsaetzeDesDokuments` — la semaine et le bloc de `dok.baustelle`, les
//      jours de `zeitraum.tage` sinon la fourchette, l'A-Nummer qui borne, et
//      la date d'un Einsatz composée du lundi (`weekEinsaetze` ne porte PAS de
//      `datum` : lire `e.datum` rendrait « hors période » pour tous) ;
//    · `dokumenteDerSchicht` — une SEULE version par chaîne (l'archivée est
//      écartée), un autre Kasten écarté, et `fuerMich` jugé par la porte :
//      la SA sous son nom « abgerechnet als » (Wortlaut 245), jamais le 100 SI ;
//    · le RENDU de la Mappe — la section, ses ancres, le bouton qui n'existe
//      que s'il mène quelque part, et « nicht gemessen » sans source ;
//    · le RENDU de MaDokument — le pad pour la SA, pas pour un autre, rien du
//      tout en vue empruntée.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT : un banc n'est pas un navigateur. Il
//  ne rend aucun pixel, ne touche aucun écran tactile, et ne sait pas si le
//  trait du doigt arrive au pad. La preuve d'écran reste due.
//
//  DONNÉES INVENTÉES DE BOUT EN BOUT : « Musterstrecke Nord-Ost », « Berta
//  Muster », « Cem Muster », « Anna Muster ». Aucun nom réel.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

import { emptyBlock } from "../woche.js";
import {
  checklisteGrappen, postfachDerGruppe, checklisteEntwurf, checklisteGabarit,
} from "../checkliste.js";
import {
  kontrolleVorbereiten, UMFANG_SCHICHT, KONTROLLE_INTERNE_VERSION,
} from "../kontrolle.js";
import { lnwEntwurf, lnwPerioden } from "../lnw.js";
import { normKunde, LNW_INFRAGO } from "../kunden.js";
import { neuesDokument, normDokument, Z_ARCHIVIERT } from "../dokument/objekt.js";
import { zonenVon } from "../dokument/unterschrift.js";
import {
  MAPPE_ABSCHNITTE, ABSCHNITT_LABEL, NICHT_GEMESSEN,
  einsaetzeDesDokuments, dokumenteDerSchicht, wortDerVorlage, sakraMappe, stummeAbschnitte,
} from "../sakra-mappe.js";
import SakraMappe from "../../components/SakraMappe.jsx";
import MaDokument from "../../components/MaDokument.jsx";

const ANR = "A-MUSTER-260";
const WTAG = "19.10-25.10.26";
const MONTAG = new Date(2026, 9, 19);                 // lundi 19.10.2026
const HEUTE = new Date(2026, 9, 19, 8, 0, 0);         // le lundi, 08h00
const JETZT = "2026-09-30T08:00:00.000Z";

// ------------------------------------------------------------
//  LE MONDE : un chantier de deux jours, Auftrag de JOSAN.
//  Lundi : Anna Muster « gemeldet » en 150 SA, BERTA Muster « abgerechnet
//  als » — c'est Berta la personne de la ligne (Wortlaut 245). Mardi : Berta.
//  Cem Muster est en 100 SI les deux jours : il ne signe AUCUNE zone de SA.
// ------------------------------------------------------------
function wochen() {
  const b = emptyBlock();
  for (const d of [0, 1]) {
    b.titles[d] = "Musterstrecke Nord-Ost";
    b.days[d] = {
      ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Muster Bahn AG", anr: ANR,
      tp: "Tor 3, Halle Nord", ap: "Bravo Muster",
      z: { eigentum: { massnahme: "josan" } },
    };
  }
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p(), p()];
  b.pers[0].perDay[0] = { gemeldet: "Anna Muster", abgerechnet: "Berta Muster", funktion: "150 SA" };
  b.pers[0].perDay[1] = { gemeldet: "Berta Muster", funktion: "150 SA" };
  b.pers[1].perDay[0] = { gemeldet: "Cem Muster", funktion: "100 SI" };
  b.pers[1].perDay[1] = { gemeldet: "Cem Muster", funktion: "100 SI" };
  return [{ tag: WTAG, monday: MONTAG.toISOString(), blocks: [b] }];
}
const WEEKS = wochen();
const DATA = { weeks: WEEKS, stammdaten: { mitarbeiter: [{ id: "ma-berta", name: "Berta Muster" }] } };

const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const CEM = { name: "Cem Muster", maId: "ma-cem", drole: "mitarbeiter" };

// ------------------------------------------------------------
//  LES TROIS DOCUMENTS, nés des VRAIES portes de la maison.
// ------------------------------------------------------------
const bund = () => postfachDerGruppe(WEEKS, { ...checklisteGrappen({ weeks: WEEKS })[0], nurAnr: ANR }, null);

function checkliste(id = "chk-1") {
  const e = checklisteEntwurf(bund(), { akte: "AKTE-2026-0260" });
  return neuesDokument({
    id, vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte, anr: e.anr,
    baustelle: e.baustelle, zeitraum: e.zeitraum, felder: e.felder,
    tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen, jetzt: JETZT,
  });
}
function kontrolle(id = "kon-1") {
  const r = kontrolleVorbereiten({
    week: WEEKS[0], bi: 0, tage: [0], umfang: UMFANG_SCHICHT,
    sd: { mitarbeiter: [{ name: "Berta Muster", tel: "0171 0000000" }] },
    akte: "AKTE-2026-0260", vorbereitetVon: "Dispo Muster",
    freigabe: { version: KONTROLLE_INTERNE_VERSION },
  });
  expect(r.refus, "kontrolleVorbereiten").toBeUndefined();
  return neuesDokument({ id, ...r.entwurf, jetzt: JETZT });
}
function lnw(id = "lnw-1") {
  const periode = lnwPerioden({ von: "2026-10-19", bis: "2026-10-20" })[0];
  const einsaetze = [0, 1].flatMap((d) => [
    { id: `e${d}-berta`, datum: d === 0 ? "2026-10-19" : "2026-10-20", name: "Berta Muster",
      funktion: "150 SA", zweitfunktion: "", von: "07:00", bis: "15:00", status: "", sid: null },
    { id: `e${d}-cem`, datum: d === 0 ? "2026-10-19" : "2026-10-20", name: "Cem Muster",
      funktion: "100 SI", zweitfunktion: "", von: "07:00", bis: "15:00", status: "", sid: null },
  ]);
  const r = lnwEntwurf({
    kunde: normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }),
    periode, einsaetze, baustelleKey: `${WTAG}|0`,
    kopf: { baustelle: "Musterstrecke Nord-Ost", anr: ANR },
  });
  expect(r.refus, "lnwEntwurf").toBeUndefined();
  return neuesDokument({ id, ...r.entwurf, jetzt: JETZT });
}

/** La version archivée d'une chaîne : elle EXISTE, et elle ne fait plus foi. */
const archiviert = (dok, id) => normDokument({
  ...dok, id, wurzel: dok.wurzel || dok.id, vorgaenger: dok.id,
  version: (dok.version || 1) + 1, zustand: Z_ARCHIVIERT,
});

/** L'Einsatz du jour de Berta, tel que la Mappe le tient. */
const einsatzVon = (person = BERTA) => {
  const m = sakraMappe(DATA, person.name, { jetzt: HEUTE });
  expect(m.gemessen, "le plan doit se lire").toBe(true);
  expect(m.schichten.length, `${person.name} doit avoir sa Schicht le 19.10`).toBe(1);
  return m.schichten[0].einsatz;
};

// ============================================================
describe("Wortlaut 260 · les Einsätze d'un document se lisent au plan, jamais sur un `datum` absent", () => {
  it("la clé du Kasten donne la semaine et le bloc ; les jours viennent de `zeitraum.tage`", () => {
    const eins = einsaetzeDesDokuments(DATA, kontrolle());
    expect(Array.isArray(eins), "une lecture faite rend une liste").toBe(true);
    expect(eins.map((x) => [x.tag, x.name]).sort())
      .toEqual([[0, "Berta Muster"], [0, "Cem Muster"]]);
  });

  it("SANS `tage`, la fourchette von..bis borne — et la date se COMPOSE du lundi", () => {
    // `weekEinsaetze` ne porte pas de `datum` : lire `e.datum` rendrait "" pour
    // tous, donc « hors période » pour tous, et la zone d'une SA ne s'ouvrirait
    // jamais. Le banc le prouve en bornant au SEUL lundi.
    const nurMontag = normDokument({
      ...checkliste(), zeitraum: { von: "2026-10-19", bis: "2026-10-19" },
    });
    expect(einsaetzeDesDokuments(DATA, nurMontag).map((x) => x.tag)).toEqual([0, 0]);
    const beideTage = normDokument({
      ...checkliste(), zeitraum: { von: "2026-10-19", bis: "2026-10-20" },
    });
    expect([...new Set(einsaetzeDesDokuments(DATA, beideTage).map((x) => x.tag))]).toEqual([0, 1]);
  });

  it("l'A-Nummer du document BORNE encore : un jour d'un autre Auftrag n'est pas sa Schicht", () => {
    const fremd = normDokument({ ...checkliste(), anr: "A-MUSTER-AUTRE" });
    expect(einsaetzeDesDokuments(DATA, fremd)).toEqual([]);
  });

  it("`null` (rien à lire) et `[]` (lu, rien trouvé) ne disent PAS la même chose", () => {
    expect(einsaetzeDesDokuments(null, checkliste()), "sans plan, rien n'est mesuré").toBeNull();
    expect(einsaetzeDesDokuments(DATA, null)).toBeNull();
    expect(einsaetzeDesDokuments(DATA, normDokument({ ...checkliste(), baustelle: null })),
      "un document sans Kasten n'a pas « aucune » Schicht : il n'en a aucune de MESURÉE").toBeNull();
    expect(einsaetzeDesDokuments(DATA, normDokument({ ...checkliste(), baustelle: "KW-INCONNUE|0" })),
      "une semaine hors du plan chargé est une lecture faite, et vide").toEqual([]);
  });
});

// ============================================================
describe("Wortlaut 260 et 263 ④⑤ · les documents de la Schicht, et ce que CETTE personne peut y signer", () => {
  const e = einsatzVon();

  it("une source NON LUE ne se lit pas « aucun document »", () => {
    expect(dokumenteDerSchicht(DATA, e, null, BERTA)).toEqual({ gemessen: false });
    expect(dokumenteDerSchicht(DATA, e, undefined, BERTA)).toEqual({ gemessen: false });
    expect(dokumenteDerSchicht(DATA, e, "nein", BERTA)).toEqual({ gemessen: false });
    // …et une source LUE et vide est mesurée, elle.
    expect(dokumenteDerSchicht(DATA, e, [], BERTA)).toEqual({ gemessen: true, liste: [] });
  });

  it("les trois documents de la Schicht paraissent, dans l'ordre Checkliste · Kontrolle · Leistungsnachweis", () => {
    const r = dokumenteDerSchicht(DATA, e, [lnw(), checkliste(), kontrolle()], BERTA);
    expect(r.gemessen).toBe(true);
    expect(r.liste.map((d) => d.wort)).toEqual(["Checkliste", "Kontrolle", "Leistungsnachweis"]);
    expect(r.liste.every((d) => d.gabarit), "chaque modèle doit se reconstruire").toBe(true);
  });

  it("UNE SEULE VERSION PAR CHAÎNE : l'archivée existe et ne fait plus foi", () => {
    const v1 = checkliste("chk-1");
    const v2 = archiviert(v1, "chk-2");
    const r = dokumenteDerSchicht(DATA, e, [v1, v2], BERTA);
    expect(r.liste).toHaveLength(1);
    expect(r.liste[0].id, "la version archivée ne se signe plus").toBe("chk-1");
    expect(r.liste[0].version).toBe(1);
    expect(r.liste[0].wurzel).toBe("chk-1");
  });

  it("UN AUTRE KASTEN N'EST PAS CETTE SCHICHT", () => {
    const anderswo = normDokument({ ...checkliste("chk-9"), baustelle: `${WTAG}|1` });
    expect(dokumenteDerSchicht(DATA, e, [anderswo], BERTA).liste).toEqual([]);
    const andereWoche = normDokument({ ...checkliste("chk-8"), baustelle: "26.10-01.11.26|0" });
    expect(dokumenteDerSchicht(DATA, e, [andereWoche], BERTA).liste).toEqual([]);
  });

  it("Wortlaut 245 — la SA signe sous son nom « abgerechnet als », et le 100 SI ne signe RIEN", () => {
    const dok = [checkliste(), lnw()];
    const berta = dokumenteDerSchicht(DATA, e, dok, BERTA).liste;
    const cem = dokumenteDerSchicht(DATA, einsatzVon(CEM), dok, CEM).liste;
    // Checkliste : la zone « sa » est celle des codes 150/175.
    expect(berta[0].fuerMich, "Berta est la SA de la ligne (abgerechnet als)").toContain("sa");
    expect(cem[0].fuerMich, "Cem est 100 SI : aucune zone de SA").not.toContain("sa");
    // LN InfraGO (Wortlaut 263 ⑤) : la Sakra signe sa zone, et le client signe
    // sur SON appareil — `kunde_ohne_name` n'est pas un refus de droit, c'est
    // un nom qui reste à taper.
    expect(berta[1].fuerMich.sort()).toEqual(["auftraggeber", "sakra"]);
    expect(cem[1].fuerMich, "un 100 SI ne tient pas l'appareil du client").toEqual([]);
  });

  it("sans personne, personne ne signe — et ce n'est pas une erreur muette", () => {
    expect(dokumenteDerSchicht(DATA, e, [lnw()], null).liste[0].fuerMich).toEqual([]);
  });

  it("le compte des signatures est celui de l'écran du document : `imApp`, pas le bloc entier", () => {
    const d = dokumenteDerSchicht(DATA, e, [lnw()], BERTA).liste[0];
    const zonen = zonenVon({ unterschriften: [] });
    expect(zonen).toEqual([]);
    // Le LN InfraGO porte quatre entrées, dont DEUX « Blockschrift » que
    // personne ne peut signer : le compte de l'écran ne les réclame pas.
    expect(d.zonen, "les quatre entrées du bloc").toBe(4);
    expect(d.imApp, "les deux zones qu'un doigt peut signer").toBe(2);
    expect(d.unterschrieben).toBe(0);
    expect(d.offen.sort()).toEqual(["auftraggeber", "sakra"]);
  });

  it("UN MAGASIN PLEIN ne change ni le résultat ni la règle", () => {
    // La Mappe se recalcule à chaque rendu, sur un téléphone. Le premier jet
    // demandait `aktuelleVersion(LISTE ENTIÈRE, wurzel)` une fois par chaîne :
    // juste, et carré. La liste se groupe désormais en un passage. Ce banc ne
    // regarde pas la montre — une montre sur une machine chargée ment — il
    // vérifie que le tri reste EXACT quand le magasin est plein.
    const fremd = [];
    for (let i = 0; i < 400; i++) {
      const w = `fremd-${i}`;
      for (let v = 1; v <= 3; v++) {
        fremd.push(normDokument({
          ...checkliste(w), id: `${w}-v${v}`, wurzel: w, version: v,
          baustelle: `KW-${i}|0`,
        }));
      }
    }
    const r = dokumenteDerSchicht(DATA, e, [...fremd, checkliste(), kontrolle(), lnw()], BERTA);
    expect(r.liste.map((d) => d.wort)).toEqual(["Checkliste", "Kontrolle", "Leistungsnachweis"]);
  });

  it("le MOT d'un modèle inconnu ne s'invente pas", () => {
    expect(wortDerVorlage("baustellen-checkliste")).toBe("Checkliste");
    expect(wortDerVorlage("JOS-QM-FB-IBK-001")).toBe("Kontrolle");
    expect(wortDerVorlage("LNW-INFRAGO")).toBe("Leistungsnachweis");
    expect(wortDerVorlage("ein-modell-das-es-nicht-gibt"), "jamais un mot fabriqué").toBeNull();
    expect(wortDerVorlage("")).toBeNull();
  });
});

// ============================================================
describe("Wortlaut 260 · la Mappe porte une DIXIÈME section, et elle ne ment pas", () => {
  it("« dokumente » entre après « nachweis », et elle a son NOM", () => {
    expect(MAPPE_ABSCHNITTE).toEqual([
      "schicht", "kontakte", "hinweise", "eigentum", "einweisung",
      "checkliste", "nachweis", "dokumente", "material", "chat"]);
    expect(ABSCHNITT_LABEL.dokumente).toBe("Dokumente");
  });

  it("sans magasin lu, la section est MUETTE et se nomme au pied de la carte", () => {
    const m = sakraMappe(DATA, BERTA.name, { jetzt: HEUTE });
    expect(m.schichten[0].dokumente).toEqual({ gemessen: false });
    expect(stummeAbschnitte(m.schichten[0])).toContain("dokumente");
  });

  it("avec le magasin, elle porte les documents de CETTE Schicht", () => {
    const m = sakraMappe(DATA, BERTA.name, {
      jetzt: HEUTE, dokumente: [checkliste(), lnw()], person: BERTA,
    });
    expect(m.schichten[0].dokumente.gemessen).toBe(true);
    expect(m.schichten[0].dokumente.liste.map((d) => d.wort))
      .toEqual(["Checkliste", "Leistungsnachweis"]);
    expect(stummeAbschnitte(m.schichten[0])).not.toContain("dokumente");
  });
});

// ============================================================
describe("Wortlaut 260 · l'écran de la Mappe — un bouton n'existe que s'il mène quelque part", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(SakraMappe, props));

  it("la section, ses ancres, le mot du modèle et le compte des signatures", () => {
    const mappe = sakraMappe(DATA, BERTA.name, {
      jetzt: HEUTE, dokumente: [checkliste(), lnw()], person: BERTA,
    });
    const h = rendre({ mappe, name: BERTA.name, onDokument: () => {} });
    expect(h).toContain('data-anker="sakra-mappe-dokumente"');
    expect(h).toContain('data-anker="sakra-mappe-dokument"');
    expect(h).toContain('data-vorlage="baustellen-checkliste"');
    expect(h).toContain('data-vorlage="LNW-INFRAGO"');
    expect(h).toContain('data-anker="sakra-mappe-dokument-oeffnen"');
    expect(h).toContain("0/2");
    // La SA a deux zones à signer sur l'InfraGO : le bouton le DIT.
    expect(h).toContain("Öffnen und unterschreiben");
  });

  it("SANS `onDokument`, la section reste — et AUCUN bouton n'est rendu", () => {
    const mappe = sakraMappe(DATA, BERTA.name, {
      jetzt: HEUTE, dokumente: [checkliste()], person: BERTA,
    });
    const h = rendre({ mappe, name: BERTA.name });
    expect(h).toContain('data-anker="sakra-mappe-dokumente"');
    expect(h, "un geste sans porte est un geste mort")
      .not.toContain('data-anker="sakra-mappe-dokument-oeffnen"');
  });

  it("le magasin LU et VIDE dit une phrase ; le magasin NON LU en dit une autre", () => {
    const leer = sakraMappe(DATA, BERTA.name, { jetzt: HEUTE, dokumente: [], person: BERTA });
    const hl = rendre({ mappe: leer, name: BERTA.name, onDokument: () => {} });
    expect(hl).toContain('data-anker="sakra-mappe-dokumente-leer"');
    expect(hl).toContain("Für diese Schicht liegt kein Dokument vor.");

    const stumm = sakraMappe(DATA, BERTA.name, { jetzt: HEUTE });
    const hs = rendre({ mappe: stumm, name: BERTA.name, onDokument: () => {} });
    expect(hs).toContain('data-anker="sakra-mappe-dokumente-stumm"');
    expect(hs).toContain(NICHT_GEMESSEN);
    expect(hs, "un manque de lecture ne se lit pas comme un vide")
      .not.toContain("Für diese Schicht liegt kein Dokument vor.");
  });

  it("SANS MODÈLE, la ligne ne compte aucune zone — elle dit ce qui manque", () => {
    const ohne = normDokument({ ...lnw("x-1"), vorlage: "ein-modell-das-es-nicht-gibt" });
    const mappe = sakraMappe(DATA, BERTA.name, { jetzt: HEUTE, dokumente: [ohne], person: BERTA });
    const d = mappe.schichten[0].dokumente.liste[0];
    expect(d.gabarit).toBe(false);
    expect(d.wort, "un modèle inconnu ne reçoit pas un mot fabriqué").toBeNull();
    const h = rendre({ mappe, name: BERTA.name, onDokument: () => {} });
    expect(h).toContain("Für dieses Dokument ist keine Vorlage hinterlegt.");
    expect(h, "un compte de zones sur une feuille qu'on ne sait pas peindre")
      .not.toContain("0/0");
    expect(h).toContain("Dokument");
  });

  it("qui n'a rien à signer lit « Öffnen », pas « Öffnen und unterschreiben »", () => {
    const mappe = sakraMappe(DATA, CEM.name, {
      jetzt: HEUTE, dokumente: [lnw()], person: CEM,
    });
    const h = rendre({ mappe, name: CEM.name, onDokument: () => {} });
    expect(h).toContain('data-anker="sakra-mappe-dokument-oeffnen"');
    expect(h).not.toContain("Öffnen und unterschreiben");
  });
});

// ============================================================
describe("Wortlaut 260 et 263 ⑥ · MaDokument — le pad pour la personne, jamais pour un visiteur", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(
    QueryClientProvider, { client: new QueryClient() },
    createElement(MaDokument, props)));

  const DOK = () => [lnw("lnw-ma")];

  it("la SA de ces Schichten se voit offrir le pad de sa zone", () => {
    const h = rendre({ id: "lnw-ma", dokumente: DOK(), data: DATA, person: BERTA });
    expect(h).toContain('data-anker="ma-dokument"');
    expect(h).toContain('data-anker="dokument.unterschrift-zone"');
    expect(h).toContain('data-anker="dokument.unterschrift-oeffnen"');
  });

  it("un autre que la Sakra lit le MOTIF du refus, et aucun pad ne s'ouvre", () => {
    const h = rendre({ id: "lnw-ma", dokumente: DOK(), data: DATA, person: CEM });
    expect(h).toContain('data-anker="dokument.unterschrift-zone"');
    expect(h, "une zone qui n'est pas la sienne reste fermée")
      .not.toContain('data-anker="dokument.unterschrift-oeffnen"');
  });

  it("LA VUE EMPRUNTÉE REGARDE, ELLE N'AGIT PAS : `nurLesen` n'offre aucun pad", () => {
    const h = rendre({ id: "lnw-ma", dokumente: DOK(), data: DATA, person: BERTA, nurLesen: true });
    expect(h).toContain('data-anker="dokument.unterschrift-zone"');
    expect(h).not.toContain('data-anker="dokument.unterschrift-oeffnen"');
    expect(h, "Wortlaut 263 ⑥ — rendre le LN est un acte, pas un regard")
      .not.toContain('data-anker="dokument.zurueck-an-manager"');
  });

  it("Wortlaut 263 ⑥ — le retour au Manager est offert à qui reçoit, et son refus porte son MOTIF (S38)", () => {
    const h = rendre({ id: "lnw-ma", dokumente: DOK(), data: DATA, person: BERTA });
    expect(h).toContain('data-anker="dokument.zurueck-an-manager"');
    // Avant toute signature il n'y a rien à rendre : le bouton est grisé ET il
    // dit pourquoi — un bouton grisé muet laisserait croire à une panne.
    expect(h).toMatch(/data-anker="dokument\.zurueck-an-manager"[^>]*title="Ohne Unterschrift/);
    expect(h).toMatch(/disabled=""[^>]*data-anker="dokument\.zurueck-an-manager"/);
  });

  it("un magasin NON LU, un document parti et un modèle inconnu disent chacun leur phrase", () => {
    const ungelesen = rendre({ id: "lnw-ma", dokumente: null, data: DATA, person: BERTA });
    expect(ungelesen).toContain('data-anker="ma-dokument-ungelesen"');
    expect(ungelesen).toContain("Wird geladen");

    const weg = rendre({ id: "gibt-es-nicht", dokumente: DOK(), data: DATA, person: BERTA });
    expect(weg).toContain('data-anker="ma-dokument-weg"');

    const ohneVorlage = rendre({
      id: "x-1", data: DATA, person: BERTA,
      dokumente: [normDokument({ ...lnw("x-1"), vorlage: "ein-modell-das-es-nicht-gibt" })],
    });
    expect(ohneVorlage).toContain('data-anker="ma-dokument-ohne-vorlage"');
    expect(ohneVorlage).toContain("keine Vorlage hinterlegt");
  });

  it("un Mitarbeiter ne réécrit pas le document : aucun geste d'écriture n'est rendu", () => {
    const h = rendre({ id: "lnw-ma", dokumente: DOK(), data: DATA, person: BERTA });
    for (const tot of ["dokument.neue-version", "dokument.rueckgabe-waehlen",
      "dokument.app-senden", "dokument.versenden", "dokument.empfaenger-waehlen",
      "dokument.unterschrieben", "dokument.abgelehnt"]) {
      expect(h, `${tot} ne doit pas paraître chez le Mitarbeiter`).not.toContain(`data-anker="${tot}"`);
    }
    // 30.10.2026 · K3-SAKRA-LN-AENDERN (Punkt 22, Inhaber : « Der Sakra muss den LN selbst ändern können ») :
    // « Bearbeiten » NUR für den Sakra DIESES LN (Berta, 150 SA im Kasten) — als neue Fassung (sakraAendern.js).
    // Ein Mitarbeiter, der nicht Sakra des LN ist, sieht es weiterhin nicht.
    expect(h, "der Sakra des LN ändert ihn (Punkt 22)").toContain('data-anker="dokument.bearbeiten"');
    const nichtSakra = rendre({ id: "lnw-ma", dokumente: DOK(), data: DATA, person: { name: "Cem Muster", maId: null } });
    for (const tot of ["dokument.bearbeiten", "dokument.neue-version", "dokument.versenden"]) {
      expect(nichtSakra, `${tot} ne doit pas paraître chez un Mitarbeiter qui n'est pas Sakra`).not.toContain(`data-anker="${tot}"`);
    }
    // La SECTION « Unterschriebene Rückgabe » reste, elle : c'est une LECTURE,
    // et elle dit honnêtement qu'aucune pièce n'est déposée. Ce qui manque,
    // c'est le geste de dépôt — et lui n'est pas offert.
    expect(h).toContain('data-anker="dokument.rueckgabe"');
    expect(h).toContain("Noch keine Rückgabe hinterlegt.");
    // Le gabarit se reconstruit bien : la feuille est là, pas un panneau vide.
    expect(h).toContain('data-anker="dokument.schirm"');
    expect(zonenVon(checklisteGabarit(2026)).length, "témoin : les gabarits répondent").toBe(3);
  });
});
