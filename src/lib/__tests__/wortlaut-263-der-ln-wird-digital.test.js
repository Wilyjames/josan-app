// ============================================================
//  Wortlaut 263 (30.09.2026) — LE LN DIGITAL : LE LEISTUNGSNACHWEIS
//  VORBEREITET SE CORRIGE À LA MAIN, S'ENVOIE, SE FAIT SIGNER DANS L'APP ET
//  REVIENT SIGNÉ.
//
//  CE QUE WILFRID A DIT (30.09.2026, vers 17h40) : « une fois que le
//  leistungsnachweis a ete vorbereitet par l app..le leistungsnachweis manager
//  peut modifier manuellement toutes les infos..ensuite le Ln conforme doit
//  etre envoyer au sakra ou a kide droit via l app et via whassap..le
//  Leistungsnachweis vorbereitet conforme doit egalement etre tellecharger…
//  le bauüberwacher doit pouvoir signer au nr 12 ( quelquen soit le type de LN
//  infrago , FWD ou Fsg)… Ensuite le ln signer doit pouvoir etre tellecharger
//  en pdf, et egalement renvoyer par pdf au leistungsnachweis manager ».
//
//  LE FAIT, mesuré sur e21fc26c. Rien ne se corrigeait à la main : la seule
//  écriture sur un document rangé était `speichern`, qui remplace la fiche
//  ENTIÈRE sans couche ni origine, et aucun écran ne l'appelait. Le n° 12
//  n'était nommé nulle part dans le code. La case « Firma und Name des SAKRA
//  in Blockschrift » sortait vide même une fois la Sakra signée. Et rien ne
//  revenait au Leistungsnachweis-Manager : aucune porte, aucune cloche.
//
//  DEUX ÉTAGES.
//    UNITÉ  — les fonctions pures : la cellule et ses trois gestes (une
//             valeur, `null` qui rend à l'inconnu, la chaîne vide qui déclare
//             la case blanche par règle) ; les refus nommés ; ce qui se
//             corrige et ce qui ne se corrige pas ; le repère 12 des manuels ;
//             la case Blockschrift, mesurée par le plan du moteur PDF ; les
//             destinataires du retour, lus à la matrice.
//    CHAÎNE — la vraie porte contre le VRAI storage.js en mémoire : un LNW
//             InfraGO rangé, corrigé case par case, relu au magasin avec sa
//             couche et son origine ; un lot qui ne change rien n'écrit rien ;
//             les deux zones signées font partir le retour au manager, et la
//             cloche de chaque profil qui tient la vue « ln » porte le PDF ;
//             le VRAI moteur PDF écrit « Josan GmbH » et le nom de la Sakra
//             dans la case Blockschrift, et pdf.js les relit ; l'écran rendu
//             offre la correction et dit pourquoi il refuse une colonne du
//             bureau.
//
//  CE QUE CE BANC NE PROUVE PAS. UN BANC N'EST PAS UN NAVIGATEUR :
//  `renderToStaticMarkup` ne clique sur rien et ne pose aucun pixel. Que le
//  champ reçoive vraiment la frappe et que le lot parte au clic se voit à
//  l'écran, par une recette. La cloche est DOUBLÉE (ses envois sont relus,
//  un par un) ; le magasin des documents, lui, est le vrai.
//
//  DONNÉES INVENTÉES : « Musterstrecke Süd », « Berta Muster », « Cem
//  Muster », « Herr Beispiel, Bauüberwacher ». Aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PAUSE_DEF, setPausenregel } from "../lohn.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// LA CLOCHE EST DOUBLÉE, ET SES ENVOIS SONT GARDÉS. Le magasin des documents
// reste le vrai (storage.js) ; ce qui est doublé, c'est le module voisin qui
// distribue les avis — le banc lit alors EXACTEMENT ce que la porte lui a
// remis, adresse par adresse.
const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

// LE CHARGEMENT SE PAIE AVANT LA MONTRE (jspdf, pdf.js, les écrans).
await import("../dokument/ablage.js");
await import("../dokument/pdf.js");
await import("../../modules/dateien/components/DokumentAnsicht.jsx");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
vi.resetModules();

const O = await import("../dokument/objekt.js");
const K = await import("../dokument/korrektur.js");
const V = await import("../lnwVordruck.js");
const T = await import("../dokument/teilen.js");
const R = await import("../roles.js");
const { normKunde, LNW_FWD, LNW_FSG, LNW_INFRAGO } = await import("../kunden.js");
const { lnwEntwurf, lnwPerioden } = await import("../lnw.js");
const C = await import("../checkliste.js");
const { emptyBlock } = await import("../woche.js");

/** Un vrai PNG de 1 × 1 : jsPDF le lit comme un trait. */
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const JETZT = "2026-10-07T08:00:00.000Z";

beforeEach(() => { setPausenregel(PAUSE_DEF()); GLOCKE.lots.length = 0; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

// ------------------------------------------------------------
//  LE MONDE DU LEISTUNGSNACHWEIS : deux jours, Berta Muster en 150 SA (la
//  Sakra du jour), Cem Muster en 100 SI. La forme des Einsätze est celle de la
//  matrice (`lnwZeilen`).
// ------------------------------------------------------------
const e = (o) => ({
  id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name,
  funktion: o.funktion || "100 SI", zweitfunktion: "",
  von: "07:00", bis: "15:30", status: "", sid: null,
});
const EINS = () => [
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
const KOPF = { baustelle: "Musterstrecke Süd", anr: "A-MUSTER-263" };
const periode = () => lnwPerioden({ von: "2026-10-05", bis: "2026-10-06" })[0];

/** Le brouillon réel d'un LNW de ce type, et son document né. */
function lnw(typ, id = "lnw-263") {
  const r = lnwEntwurf({ kunde: KUNDEN[typ], periode: periode(), einsaetze: EINS(), kopf: KOPF });
  expect(r.refus, `lnwEntwurf ${typ}`).toBeUndefined();
  return { r, gabarit: r.gabarit, dok: O.neuesDokument({ id, ...r.entwurf, jetzt: JETZT }) };
}

const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const KUNDE_NAME = "Herr Beispiel, Bauüberwacher";

// ============================================================
//  UNITÉ — les fonctions pures.
// ============================================================
describe("UNITÉ · Wortlaut 263 ② — une cellule se pose à la main, avec sa couche et son origine", () => {
  it("une valeur entre dans la cellule ; la couche et l'origine se relisent", () => {
    const { dok } = lnw(LNW_INFRAGO);
    const r = O.zelleSetzen(dok, "blatt1", 0, "bemerkungen", "2 x EG, 1 x FA 350 m, Aufbau", "befund", "ln-manager");
    expect(r.refus).toBeUndefined();
    const z = O.dokumentZelle(r.dokument, "blatt1", 0, "bemerkungen");
    expect([z.bekannt, z.wert, z.schicht, z.herkunft, z.frei])
      .toEqual([true, "2 x EG, 1 x FA 350 m, Aufbau", "befund", "ln-manager"].concat([false]));
    // LA VALEUR RESTE NUE DANS LA LIGNE : le moteur PDF lit `r[c.feld]`, et un
    // objet y imprimerait « [object Object] » sur une feuille contractuelle.
    expect(r.dokument.tabellen.blatt1[0].bemerkungen).toBe("2 x EG, 1 x FA 350 m, Aufbau");
    expect(r.dokument.tabellen.blatt1[0].quellen.bemerkungen).toEqual({ schicht: "befund", herkunft: "ln-manager" });
    // La version de départ n'a pas bougé : les fonctions pures ne mutent rien.
    expect(O.dokumentZelle(dok, "blatt1", 0, "bemerkungen").bekannt).toBe(false);
  });

  it("la chaîne VIDE déclare la case blanche par règle ; elle entre dans `frei` et ne dit plus « zu ergänzen »", () => {
    const { dok } = lnw(LNW_INFRAGO);
    const mit = O.zelleSetzen(dok, "blatt1", 0, "bemerkungen", "Aufbau", "befund", "ln-manager").dokument;
    const leer = O.zelleSetzen(mit, "blatt1", 0, "bemerkungen", "", "befund", "ln-manager");
    expect(leer.refus).toBeUndefined();
    const z = O.dokumentZelle(leer.dokument, "blatt1", 0, "bemerkungen");
    expect([z.bekannt, z.frei, z.herkunft], "vide PAR RÈGLE, pas inconnue").toEqual([false, true, "ln-manager"]);
    expect(leer.dokument.tabellen.blatt1[0].frei).toContain("bemerkungen");
  });

  it("`null` rend la case à l'inconnu et efface sa provenance", () => {
    const { dok } = lnw(LNW_INFRAGO);
    const mit = O.zelleSetzen(dok, "blatt1", 0, "bemerkungen", "Aufbau", "befund", "ln-manager").dokument;
    const zurueck = O.zelleSetzen(mit, "blatt1", 0, "bemerkungen", null, "befund", "ln-manager");
    const z = O.dokumentZelle(zurueck.dokument, "blatt1", 0, "bemerkungen");
    expect([z.bekannt, z.frei, z.herkunft]).toEqual([false, false, null]);
    expect(Object.prototype.hasOwnProperty.call(zurueck.dokument.tabellen.blatt1[0], "bemerkungen")).toBe(false);
  });

  it("chaque refus porte son motif : table, ligne, ligne vide du vordruck, couche", () => {
    const { dok } = lnw(LNW_INFRAGO);
    const co = (r) => r.refus && r.refus.code;
    expect(co(O.zelleSetzen(dok, "blatt9", 0, "bemerkungen", "x", "befund"))).toBe("unbekannte_tabelle");
    expect(co(O.zelleSetzen(dok, "blatt1", 99, "bemerkungen", "x", "befund"))).toBe("unbekannte_zeile");
    expect(co(O.zelleSetzen(dok, "blatt1", 0, "bemerkungen", "x", "vermutung"))).toBe("unbekannte_schicht");
    expect(co(O.zelleSetzen(dok, "blatt1", 0, "", "x", "befund"))).toBe("kein_feldname");
    // La ligne vide qui suit chaque jour (règle 4 des trois manuels) : elle
    // appartient au vordruck, elle ne se remplit pas.
    const leerZeile = dok.tabellen.blatt1.findIndex((z) => z && z.leer === true);
    expect(leerZeile, "le LNW pose bien une ligne vide après le jour").toBeGreaterThan(0);
    expect(co(O.zelleSetzen(dok, "blatt1", leerZeile, "bemerkungen", "x", "befund"))).toBe("leerzeile_bleibt_leer");
    // Chaque refus rend une PHRASE allemande, jamais son code nu.
    for (const code of ["unbekannte_tabelle", "unbekannte_zeile", "leerzeile_bleibt_leer"]) {
      expect(O.DOKUMENT_REFUS[code], code).toMatch(/[a-zäöüß]/);
    }
  });

  it("un contenu déjà attesté par une signature ne se réécrit pas : la correction passe par une version", () => {
    const { dok } = lnw(LNW_INFRAGO);
    const signiert = O.normDokument({ ...dok, unterschriften: [
      { zone: "sakra", name: "Berta Muster", zeit: JETZT, bild: STRICH },
    ] });
    expect(signiert.unterschriften).toHaveLength(1);
    const r = O.zelleSetzen(signiert, "blatt1", 0, "bemerkungen", "x", "befund", "ln-manager");
    expect(r.refus.code).toBe("inhalt_unterschrieben");
    const figee = { ...dok, zustand: "archiviert" };
    expect(O.zelleSetzen(figee, "blatt1", 0, "bemerkungen", "x", "befund").refus.code).toBe("eingefroren");
  });
});

describe("UNITÉ · Wortlaut 263 ② — ce qui se corrige, et ce qui ne se corrige pas", () => {
  it("les colonnes du bureau du donneur d'ordre et la signature du salarié ne se corrigent pas ; la remarque, oui", () => {
    const { gabarit } = lnw(LNW_INFRAGO);
    for (const feld of ["svs", "nk", "uez", "nz", "sz", "fz", "pkwKm"]) {
      const nein = K.darfZelleAendern(gabarit, "blatt1", feld);
      expect(nein && nein.code, feld).toBe("spalte_nicht_korrigierbar");
    }
    expect(K.darfZelleAendern(gabarit, "blatt1", "bemerkungen")).toBeNull();
    expect(K.darfZelleAendern(gabarit, "blatt1", "pause")).toBeNull();
    expect(K.darfZelleAendern(gabarit, "blatt1", "gsmr")).toBeNull();
    expect(K.darfZelleAendern(gabarit, "blatt1", "gibtsnicht").code).toBe("unbekannte_spalte");
    expect(K.darfZelleAendern(gabarit, "blatt7", "bemerkungen").code).toBe("unbekannte_tabelle");
    // FWD : la colonne que chaque salarié signe de sa main (repère 10).
    const fwd = lnw(LNW_FWD, "lnw-263-fwd");
    expect(K.darfZelleAendern(fwd.gabarit, "blatt1", "unterschrift").code).toBe("spalte_nicht_korrigierbar");
  });

  it("seul un Leistungsnachweis se corrige ici — pas la Checkliste", () => {
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    expect(K.korrekturPruefen(gabarit, dok)).toBeNull();
    const checkliste = C.checklisteGabarit(2026);
    const nein = K.korrekturPruefen(checkliste, { ...dok, vorlage: "JOS-QM-FB-D3" });
    expect(nein.code).toBe("kein_leistungsnachweis");
  });

  it("un lot qui ne change rien n'écrit rien, et le dit ; un ordre impossible arrête tout le lot", () => {
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    // Le même contenu qu'aujourd'hui : rien à écrire. La pause de la première
    // ligne porte « 30 » — c'est une valeur CONNUE, et la renvoyer telle
    // quelle n'est pas une modification.
    expect(O.dokumentZelle(dok, "blatt1", 0, "pause").wert).toBe("30");
    const gleich = K.korrekturPruefenAlle(gabarit, dok, [
      { art: "zelle", tabelle: "blatt1", zeile: 0, feld: "pause", wert: "30" },
    ]);
    expect(gleich.refus.code).toBe("keine_aenderung");
    expect(K.korrekturPruefenAlle(gabarit, dok, []).refus.code).toBe("keine_aenderung");
    // TROIS ÉTATS, ET NON DEUX. Le vordruck laisse la remarque BLANCHE PAR
    // RÈGLE (elle est dans `frei`) ; renvoyer `""` ne change donc rien, tandis
    // que `null` la rendrait à l'inconnu — et cela, c'est un vrai changement,
    // qui ferait réapparaître « zu ergänzen ». Le banc le dit au lieu de le
    // confondre : un inconnu n'est pas un blanc (n°450).
    const bem = O.dokumentZelle(dok, "blatt1", 0, "bemerkungen");
    expect([bem.bekannt, bem.frei], "la remarque naît blanche PAR RÈGLE").toEqual([false, true]);
    expect(K.korrekturPruefenAlle(gabarit, dok, [
      { art: "zelle", tabelle: "blatt1", zeile: 0, feld: "bemerkungen", wert: "" },
    ]).refus.code).toBe("keine_aenderung");
    expect(K.korrekturPruefenAlle(gabarit, dok, [
      { art: "zelle", tabelle: "blatt1", zeile: 0, feld: "bemerkungen", wert: null },
    ]).aenderungen, "rendre un blanc à l'inconnu EST un changement").toEqual([
      { art: "zelle", tabelle: "blatt1", zeile: 0, feld: "bemerkungen", wert: null },
    ]);
    // Un ordre impossible au MILIEU du lot : tout tombe, rien n'est appliqué.
    const kaputt = K.korrekturPruefenAlle(gabarit, dok, [
      { art: "zelle", tabelle: "blatt1", zeile: 0, feld: "bemerkungen", wert: "Aufbau" },
      { art: "zelle", tabelle: "blatt1", zeile: 0, feld: "svs", wert: "8,00" },
    ]);
    expect(kaputt.refus.code).toBe("spalte_nicht_korrigierbar");
    expect(kaputt.aenderungen).toBeUndefined();
    // Un lot juste : normalisé, dans l'ordre reçu.
    const gut = K.korrekturPruefenAlle(gabarit, dok, [
      { art: "zelle", tabelle: "blatt1", zeile: 0, feld: "bemerkungen", wert: "Aufbau" },
      { art: "feld", feld: "baustelle", wert: "Musterstrecke Süd — km 4,2" },
    ]);
    expect(gut.aenderungen.map((a) => a.art)).toEqual(["zelle", "feld"]);
  });

  it("la couche d'une correction est « befund », son origine « ln-manager » — et la couche est l'une des trois de F2", () => {
    expect(K.korrekturHerkunft).toEqual({ schicht: "befund", herkunft: "ln-manager" });
    expect(K.KORREKTUR_SCHICHT_GUELTIG).toBe(true);
    expect(O.F2_SCHICHTEN).toContain(K.KORREKTUR_SCHICHT);
  });
});

describe("UNITÉ · Wortlaut 263 ④ — le n° 12 est la signature du Bauüberwacher, sur les trois types", () => {
  it("pour InfraGO, FWD et FSG, « 12 » est porté par la zone `auftraggeber`, et par elle seule", () => {
    for (const typ of [LNW_INFRAGO, LNW_FWD, LNW_FSG]) {
      const { gabarit } = lnw(typ, "lnw-263-" + typ);
      const mitZwoelf = gabarit.unterschriften.filter((u) => /\bNr\. 12\b/.test(String(u.label)));
      expect(mitZwoelf.map((u) => u.id), typ).toEqual(["auftraggeber"]);
      // Et cette zone est bien celle du CLIENT, signée sur l'appareil de qui
      // reçoit la feuille — jamais un compte de la maison.
      const zone = gabarit.unterschriften.find((u) => u.id === "auftraggeber");
      expect(zone.recht, typ).toEqual({ art: "kunde" });
    }
  });

  it("« est-ce un Leistungsnachweis ? » s'écrit UNE fois, et couvre les trois types, eux seuls", () => {
    // La question que la correction du manager (②) et le retour au manager
    // (⑥) posent avant d'agir. Composer l'identifiant ailleurs en ferait une
    // seconde règle, qui divergerait au premier type ajouté.
    expect(V.LNW_VORLAGEN).toEqual(["LNW-FWD", "LNW-FSG", "LNW-INFRAGO"]);
    for (const typ of [LNW_FWD, LNW_FSG, LNW_INFRAGO]) {
      const { dok, gabarit } = lnw(typ, "v-" + typ);
      expect(V.LNW_VORLAGE_ID(typ), typ).toBe(gabarit.id);
      expect(dok.vorlage, typ + " : le document garde cet identifiant").toBe(gabarit.id);
      expect(V.istLnwVorlage(dok.vorlage), typ).toBe(true);
    }
    // Ni la Checkliste, ni un modèle inconnu, ni le vide.
    expect(V.istLnwVorlage(C.checklisteGabarit(2026).id)).toBe(false);
    expect(V.istLnwVorlage("JOS-QM-FB-D3")).toBe(false);
    expect(V.istLnwVorlage(null)).toBe(false);
  });

  it("la Sakra ne signe que sur l'InfraGO ; le FWD et le FSG ont le supérieur de la maison à la place", () => {
    const ids = (typ) => lnw(typ, "z-" + typ).gabarit.unterschriften.map((u) => u.id || null);
    expect(ids(LNW_INFRAGO)).toEqual(["sakra", null, "auftraggeber", null]);
    expect(ids(LNW_FWD)).toEqual([null, null, "auftraggeber", "vorgesetzter"]);
    expect(ids(LNW_FSG)).toEqual([null, null, "auftraggeber", "vorgesetzter"]);
  });
});

describe("UNITÉ · Wortlaut 263 ⑤ — « Firma und Name des SAKRA in Blockschrift »", () => {
  it("la case le déclare, et elle reste une zone de PAPIER : personne ne la signe", () => {
    const { gabarit } = lnw(LNW_INFRAGO);
    const bs = gabarit.unterschriften.find((u) => u.blockschrift);
    expect(bs.label).toBe("Firma  und Name des SAKRA in Blockschrift");
    expect(bs.blockschrift).toEqual({ vonZone: "sakra", firma: "Josan GmbH" });
    expect(bs.id, "aucune signature ne s'y pose").toBeUndefined();
  });

  it("le plan du moteur PDF n'y écrit RIEN avant la signature, et la firme et le nom après", async () => {
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const { messeDokumentPdf } = await import("../dokument/pdf.js");
    const avant = await messeDokumentPdf(gabarit, dok);
    expect(avant.unterschriften.map((u) => u.blockschrift)).toEqual([null, null, null, null]);
    const signiert = O.normDokument({ ...dok, unterschriften: [
      { zone: "sakra", name: "Berta Muster", zeit: JETZT, bild: STRICH },
    ] });
    const apres = await messeDokumentPdf(gabarit, signiert);
    expect(apres.unterschriften[1].blockschrift).toEqual({ firma: "Josan GmbH", name: "Berta Muster" });
    // Le nom est celui que la SIGNATURE porte, sans retouche de casse : la
    // maison ne réécrit pas un nom.
    expect(apres.unterschriften[1].blockschrift.name).toBe("Berta Muster");
    // Et aucune autre zone ne se remplit toute seule.
    expect(apres.unterschriften[3].blockschrift).toBeNull();
  });
});

describe("UNITÉ · Wortlaut 263 ⑥ — à qui le LN signé revient", () => {
  it("le Leistungsnachweis-Manager, ce sont les profils dont le MENU porte la vue « ln »", () => {
    // 01.10.2026 — LE QUINZIEME PROFIL EST ENTRE, ET LA REGLE L AVAIT PREVU.
    // profileMitAnsicht porte sa propre promesse en commentaire : « le jour ou
    // la Geschaeftsfuehrung ouvre la vue a un quinzieme profil, la cloche part
    // aussi chez lui, sans qu une ligne change ». Le Qualitaetsmanagement a la
    // vue « ln » en LECTURE par le §12 du concept, il entre donc ici. Ce banc
    // mesure l ENSEMBLE attendu et non un nombre : un profil ajoute par
    // megarde se verrait, et un profil retire aussi.
    expect(R.profileMitAnsicht("ln")).toEqual(["master", "chefin", "teamleiter", "lnb", "qm"]);
    // La liste se LIT à la matrice : elle n'est recopiée nulle part.
    for (const drole of R.profileMitAnsicht("ln")) expect(R.ansichtenVon(drole)).toContain("ln");
    expect(R.profileMitAnsicht("gibtsnicht"), "une vue inconnue ne rend personne").toEqual([]);
  });

  it("une cloche par profil, avec le PDF, la vue « ln » pour cible, et un id qui remplace au lieu d'empiler", () => {
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const drolen = R.profileMitAnsicht("ln");
    const m = T.managerMeldungen(dok, gabarit, drolen, {
      dateiId: "dokp-muster", von: "Berta Muster", unterzeichner: ["Berta Muster", KUNDE_NAME],
    });
    expect(m.map((x) => x.an)).toEqual(["dispo:master", "dispo:chefin", "dispo:teamleiter", "dispo:lnb", "dispo:qm"]);
    expect(m[0].ziel).toEqual({ view: "ln" });
    expect(m[0].dateiId).toBe("dokp-muster");
    expect(m[0].id).toBe("dokument-zurueck-lnw-263-master");
    expect(m[0].text).toContain("Berta Muster");
    // Sans pièce, pas de cloche : une cloche sans PDF serait un retour annoncé.
    expect(T.managerMeldungen(dok, gabarit, drolen, { dateiId: "" })).toEqual([]);
  });
});

// ============================================================
//  CHAÎNE — la vraie porte, le vrai storage.js, le vrai moteur PDF.
// ============================================================
function welt() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    atob: (s) => globalThis.atob(s),
    btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return {
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    version: (key) => { const r = tisch.get(key); return r ? r.version : 0; },
  };
}

/** Un LNW InfraGO réellement rangé par la porte, et son gabarit reconstruit
 *  depuis le document — celui-là même que l'hôte passe aux portes. */
async function abgelegt({ frei = false } = {}) {   // QCM K10.6b (30.10.2026) : `frei` — der LN ist freigegeben, bevor der Mitarbeiter unterschreibt
  const { dokumentAblage } = await import("../dokument/ablage.js");
  const { lnwEntwurf: LE, lnwPerioden: LP } = await import("../lnw.js");
  const { normKunde: NK, LNW_INFRAGO: IG } = await import("../kunden.js");
  const { gabaritFuerDokument } = await import("../dokument/gabarite.js");
  const r = LE({
    kunde: NK({ name: "DB InfraGO AG", lnwTyp: IG }),
    periode: LP({ von: "2026-10-05", bis: "2026-10-06" })[0],
    einsaetze: EINS(), kopf: KOPF,
  });
  const a = await dokumentAblage.entwurfAnlegen({ ...r.entwurf, von: "Beispiel" });
  expect(a.refus, "la porte range le brouillon").toBeUndefined();
  const dok = frei ? await (await import("../../__tests__/qcm-los-l2/_freigabe.js")).freigabeEinspielen(a.dokument.id) : a.dokument;
  return { dokumentAblage, dok, gabarit: gabaritFuerDokument(dok), einsaetze: EINS() };
}

describe("CHAÎNE · Wortlaut 263 ② — la correction passe la porte, une fois, et se relit au magasin", () => {
  it("deux cellules et un champ de tête ; la couche et l'origine sont rangées avec la valeur", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    expect(gabarit, "le gabarit se reconstruit depuis le document rangé").toBeTruthy();
    const r = await dokumentAblage.korrigieren(dok.id, gabarit, {
      aenderungen: [
        { art: "zelle", tabelle: "blatt1", zeile: 0, feld: "bemerkungen", wert: "2 x EG, 1 x FA 350 m, Aufbau" },
        { art: "zelle", tabelle: "blatt1", zeile: 0, feld: "pause", wert: "45" },
        { art: "feld", feld: "baustelle", wert: "Musterstrecke Süd — km 4,2" },
      ],
      von: "Frida Muster",
    });
    expect(r.refus).toBeUndefined();
    expect(r.geaendert).toBe(3);
    const gespeichert = W.lies("state:dokumente").find((x) => x.id === dok.id);
    expect(gespeichert.tabellen.blatt1[0].bemerkungen).toBe("2 x EG, 1 x FA 350 m, Aufbau");
    expect(gespeichert.tabellen.blatt1[0].pause).toBe("45");
    // Wortlaut 410 ① (07.10.2026) : la porte date chaque case corrigée et
    // nomme son auteur, pour que « le dernier état modifié » se mesure.
    expect(gespeichert.tabellen.blatt1[0].quellen.pause).toMatchObject({ schicht: "befund", herkunft: "ln-manager", von: "Frida Muster" });
    expect(Number.isNaN(Date.parse(gespeichert.tabellen.blatt1[0].quellen.pause.am))).toBe(false);
    expect(gespeichert.felder.baustelle).toMatchObject({ wert: "Musterstrecke Süd — km 4,2", schicht: "befund", herkunft: "ln-manager", von: "Frida Muster" });
    expect(Number.isNaN(Date.parse(gespeichert.felder.baustelle.am))).toBe(false);
  });

  it("un lot qui ne change rien n'écrit RIEN ; une colonne du bureau est refusée et n'écrit rien non plus", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    await dokumentAblage.korrigieren(dok.id, gabarit, {
      aenderungen: [{ art: "zelle", tabelle: "blatt1", zeile: 0, feld: "bemerkungen", wert: "Aufbau" }],
    });
    const nach = W.version("state:dokumente");
    const wieder = await dokumentAblage.korrigieren(dok.id, gabarit, {
      aenderungen: [{ art: "zelle", tabelle: "blatt1", zeile: 0, feld: "bemerkungen", wert: "Aufbau" }],
    });
    expect(wieder.refus.code).toBe("keine_aenderung");
    expect(W.version("state:dokumente"), "un second clic n'écrit pas").toBe(nach);
    const buero = await dokumentAblage.korrigieren(dok.id, gabarit, {
      aenderungen: [{ art: "zelle", tabelle: "blatt1", zeile: 0, feld: "svs", wert: "8,00" }],
    });
    expect(buero.refus.code).toBe("spalte_nicht_korrigierbar");
    expect(W.version("state:dokumente")).toBe(nach);
    // La colonne du bureau est restée INCONNUE — `null`, la case que le
    // vordruck ouvre et que personne ici ne remplit. Elle ne porte surtout pas
    // le « 8,00 » refusé. (Un inconnu se dit `null` ; il ne disparaît pas.)
    const zeile = W.lies("state:dokumente").find((x) => x.id === dok.id).tabellen.blatt1[0];
    expect(zeile.svs).toBeNull();
    expect(Array.isArray(zeile.frei) && zeile.frei.includes("svs"), "pas davantage blanche par règle").toBe(false);
  });
});

describe("CHAÎNE · Wortlaut 263 ⑥ — la dernière signature rend le LN au manager", () => {
  it("les deux zones signées : le retour part seul, la cloche de chaque profil « ln » porte le PDF", async () => {
    const W = welt();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-07T09:00:00.000Z"));
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt({ frei: true });   // QCM K10.6b
    const a = await dokumentAblage.unterschreiben(dok.id, gabarit,
      { zone: "sakra", bild: STRICH, person: BERTA, einsaetze });
    expect([a.vollstaendig, a.rueckmeldung]).toEqual([false, undefined]);
    // 263 ⑥ : le LN ne REVIENT pas (ni retour, ni PDF) tant que tout n'est pas
    // signé. 526 ② (09.10.2026, « il y a des événements qui sont notifiés et
    // d'autres pas ») : la signature intermédiaire SONNE quand même chez les
    // profils « ln », en « info », sans pièce jointe.
    expect(GLOCKE.lots, "une seule cloche par profil, pour la signature").toHaveLength(1);
    expect(GLOCKE.lots[0].map((x) => x.an)).toEqual(["dispo:master", "dispo:chefin", "dispo:teamleiter", "dispo:lnb", "dispo:qm"]);
    expect(GLOCKE.lots[0].every((x) => x.typ === "dokument_unterschrieben" && x.prioritaet === "info" && !x.dateiId)).toBe(true);
    expect(GLOCKE.lots[0][0].text).toContain("Berta Muster");
    const b = await dokumentAblage.unterschreiben(dok.id, gabarit,
      { zone: "auftraggeber", bild: STRICH, person: BERTA, kundenName: KUNDE_NAME, einsaetze });
    expect(b.vollstaendig).toBe(true);
    expect(b.rueckmeldung.gemeldet).toBe(5);
    expect(b.rueckmeldung.an).toEqual(["master", "chefin", "teamleiter", "lnb", "qm"]);
    const lot = GLOCKE.lots[GLOCKE.lots.length - 1];
    expect(lot.map((x) => x.an)).toEqual(["dispo:master", "dispo:chefin", "dispo:teamleiter", "dispo:lnb", "dispo:qm"]);
    expect(lot[0].ziel).toEqual({ view: "ln" });
    expect(lot[0].dateiId).toBe(b.dokument.ausgabe.dateiId);
    expect(lot[0].text).toContain("Berta Muster");
    expect(lot[0].text).toContain(KUNDE_NAME);
    // Le magasin porte l'état signé ET la pièce rendue, en une seule écriture.
    const gespeichert = W.lies("state:dokumente").find((x) => x.id === dok.id);
    expect(gespeichert.zustand).toBe("unterschrieben");
    expect(gespeichert.ausgabe.dateiId).toBe(b.dokument.ausgabe.dateiId);
    expect(gespeichert.unterschriften.map((u) => [u.zone, u.name])).toEqual([
      ["sakra", "Berta Muster"], ["auftraggeber", KUNDE_NAME],
    ]);
  });

  it("le geste explicite du receveur rejoue le retour ; sans signature, un refus nommé", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt({ frei: true });   // QCM K10.6b
    const ohne = await dokumentAblage.anManagerZurueck(dok.id, gabarit, { von: "Berta Muster" });
    expect(ohne.refus.code).toBe("ohne_unterschrift_kein_rueckweg");
    expect(GLOCKE.lots).toEqual([]);
    await dokumentAblage.unterschreiben(dok.id, gabarit, { zone: "sakra", bild: STRICH, person: BERTA, einsaetze });
    const r = await dokumentAblage.anManagerZurueck(dok.id, gabarit, { von: "Berta Muster" });
    expect(r.refus).toBeUndefined();
    expect([r.gemeldet, typeof r.dateiId]).toEqual([5, "string"]);
    // L'id d'une cloche est déterministe : un second retour REMPLACE le premier.
    const premier = GLOCKE.lots[GLOCKE.lots.length - 1].map((x) => x.id);
    await dokumentAblage.anManagerZurueck(dok.id, gabarit, { von: "Berta Muster" });
    expect(GLOCKE.lots[GLOCKE.lots.length - 1].map((x) => x.id)).toEqual(premier);
  });

  // 01.10.2026 · Wortlaut 312 — QUI PEUT RENDRE. Avant ce jour, tout porteur
  // de l'app pouvait rendre un document signé par un autre.
  it("Wortlaut 312 : un tiers est refusé avec son motif ; le signataire et le profil qui tient les documents passent", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt({ frei: true });   // QCM K10.6b
    const { setVerlaufAkteur } = await import("../verlauf.js");
    await dokumentAblage.unterschreiben(dok.id, gabarit, { zone: "sakra", bild: STRICH, person: BERTA, einsaetze });
    const lotsAvant = GLOCKE.lots.length;
    // ① un tiers nommé, sous une session de Mitarbeiter : la garde du domaine
    //    se tait devant lui, et c'est justement pourquoi elle ne suffit pas.
    setVerlaufAkteur({ name: "Carl Fremd", drole: "mitarbeiter" });
    const fremd = await dokumentAblage.anManagerZurueck(dok.id, gabarit, { von: "Carl Fremd" });
    expect(fremd.refus && fremd.refus.code).toBe("rueckweg_nur_beteiligte");
    // ② un geste sans personne : le retour de personne.
    const anonym = await dokumentAblage.anManagerZurueck(dok.id, gabarit, { von: null });
    expect(anonym.refus && anonym.refus.code).toBe("rueckweg_nur_beteiligte");
    // ③ un libellé de rôle n'est pas une personne.
    const rolle = await dokumentAblage.anManagerZurueck(dok.id, gabarit, { von: "Teamleiter" });
    expect(rolle.refus && rolle.refus.code).toBe("rueckweg_nur_beteiligte");
    expect(GLOCKE.lots.length, "un refus ne sonne pas").toBe(lotsAvant);
    // ④ le signataire passe.
    const berta = await dokumentAblage.anManagerZurueck(dok.id, gabarit, { von: "Berta Muster" });
    expect(berta.refus).toBeUndefined();
    // ⑤ un profil qui tient les documents passe, sans avoir signé.
    setVerlaufAkteur({ name: "Dora Dispo", drole: "chefin" });
    const dora = await dokumentAblage.anManagerZurueck(dok.id, gabarit, { von: "Dora Dispo" });
    expect(dora.refus).toBeUndefined();
    setVerlaufAkteur(null);
  });

  it("une Checkliste entièrement signée ne revient PAS au Leistungsnachweis-Manager", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../dokument/ablage.js");
    const CC = await import("../checkliste.js");
    const b = emptyBlock();
    b.titles[0] = "Musterstrecke Süd";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Muster Bahn AG", anr: "A-MUSTER-263C",
      z: { eigentum: { massnahme: "josan" } } };
    const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
    b.pers = [p()];
    b.pers[0].perDay[0] = { gemeldet: "Berta Muster", funktion: "150 SA" };
    const weeks = [{ tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] }];
    const gruppe = { ...CC.checklisteGrappen({ weeks })[0], nurAnr: "A-MUSTER-263C" };
    const entwurf = CC.checklisteEntwurf(CC.postfachDerGruppe(weeks, gruppe), { akte: "AKTE-2026-0263" });
    const r = await dokumentAblage.nachfuehren({ ...entwurf, baustellen: ["05.10-11.10.26|0"], von: "Beispiel" });
    const gab = CC.checklisteGabarit(entwurf.jahr);
    const eins = CC.postfachDerGruppe(weeks, gruppe).einsaetze;
    await dokumentAblage.unterschreiben(r.dokument.id, gab, { zone: "sa", bild: STRICH, person: BERTA, einsaetze: eins });
    await dokumentAblage.unterschreiben(r.dokument.id, gab, { zone: "einsatzleitung", bild: STRICH,
      person: { name: "Egon Muster", drole: "einsatzleiter" }, einsaetze: eins });
    const letzte = await dokumentAblage.unterschreiben(r.dokument.id, gab, { zone: "lagerist", bild: STRICH,
      person: { name: "Lina Muster", drole: "material" }, einsaetze: eins });
    expect(letzte.vollstaendig).toBe(true);
    expect(letzte.rueckmeldung, "la Checkliste n'est pas un Leistungsnachweis").toBeUndefined();
    expect(GLOCKE.lots).toEqual([]);
    // Et la porte explicite le dit aussi, avec son motif.
    const nein = await dokumentAblage.anManagerZurueck(r.dokument.id, gab, { von: "Berta Muster" });
    expect(nein.refus.code).toBe("kein_leistungsnachweis");
  });
});

describe("CHAÎNE · Wortlaut 263 ⑤ — le vrai moteur PDF écrit la Blockschrift, et pdf.js la relit", () => {
  it("avant la signature la case est vide ; après, elle porte « Josan GmbH » et le nom de la Sakra", async () => {
    welt();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-07T09:00:00.000Z"));
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt({ frei: true });   // QCM K10.6b
    const { dokumentPdfBytes, messeDokumentPdf } = await import("../dokument/pdf.js");
    const lies = async (d) => {
      const bytes = await dokumentPdfBytes(gabarit, d);
      const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false,
        isEvalSupported: false, disableFontFace: true }).promise;
      let text = "";
      for (let i = 1; i <= doc.numPages; i++) {
        text += (await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" ") + "\n";
      }
      return text;
    };
    const zaehle = (t, w) => t.split(w).length - 1;
    // LE NOM DE LA SAKRA EST DÉJÀ SUR LA FEUILLE — une fois par jour travaillé,
    // dans la colonne « Name / Mitarbeiter ». Ce n'est pas la case Blockschrift,
    // et un banc qui chercherait le nom « n'importe où » dirait donc n'importe
    // quoi. Ce qui se mesure ici, c'est la CASE : sa firme, et le nom SOUS elle.
    const avant = await lies(dok);
    expect(zaehle(avant, "Berta Muster"), "les deux jours de la table, rien de plus").toBe(2);
    // 02.10.2026 · Wortlaut 337 — la pièce sort sur le FORMULAIRE OFFICIEL de
    // l'InfraGO, qui imprime lui-même « Josan GmbH » deux fois : dans son
    // en-tête, et dans la case du SAKRA. La firme n'est donc plus une
    // écriture de la maison. Ce qui se mesure, c'est ce que la maison AJOUTE :
    // rien avant la signature, le nom de la Sakra après.
    const { dokumentPdfAusgabe } = await import("../dokument/pdf.js");
    const posee = async (d) => (await dokumentPdfAusgabe(gabarit, d)).protokoll.geschrieben
      .filter((g) => g.ort.startsWith("unterschrift."));
    const firme = zaehle(avant, "Josan GmbH");
    expect(firme, "l'en-tête et la case du SAKRA, imprimés par le formulaire").toBe(2);
    expect(await posee(dok), "avant la signature, rien n'est écrit dans les cases de signature").toEqual([]);
    const r = await dokumentAblage.unterschreiben(dok.id, gabarit,
      { zone: "sakra", bild: STRICH, person: BERTA, einsaetze });
    const plan = await messeDokumentPdf(gabarit, r.dokument);
    expect(plan.ueberlaeufe, "rien ne déborde des cases").toEqual([]);
    const text = await lies(r.dokument);
    // Deux occurrences de plus, et deux seulement : la ligne de la signature
    // (« nom · date ») et la case Blockschrift.
    // Une occurrence de plus, et une seule : le nom en lettres, dans la case
    // Blockschrift. La firme, elle, ne bouge pas : le formulaire la portait.
    expect(zaehle(text, "Berta Muster")).toBe(3);
    expect(zaehle(text, "Josan GmbH")).toBe(firme);
    // ET LA PLACE, pas seulement la présence : le nom est écrit DANS la case
    // du SAKRA, avec le trait et l'heure du geste dans la même case.
    const cases = Object.fromEntries((await posee(r.dokument)).map((g) => [g.ort, g.text]));
    expect(cases["unterschrift.sakra.name"], "le nom que la signature porte").toBe("Berta Muster");
    expect(cases["unterschrift.sakra.bild"]).toBe("(Unterschrift)");
    expect(cases["unterschrift.sakra.datum"]).toMatch(/^\d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}$/);
    expect(Object.keys(cases).filter((k) => k.startsWith("unterschrift.auftraggeber")),
      "la case du client reste vide").toEqual([]);
    // La zone du Bauüberwacher, elle, reste vide : rien n'est fabriqué.
    expect(text).not.toContain(KUNDE_NAME);
    expect(text, "la case du client reste un libellé nu").toContain("Firma und Name des Auftraggebers in Blockschrift");
  });
});

describe("CHAÎNE · Wortlaut 263 ② — l'écran rendu offre la correction, et dit ce qu'il refuse", () => {
  const rendre = (el) => renderToStaticMarkup(el)
    .replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&#x2F;/g, "/");

  it("le mode « Bearbeiten » n'existe que pour un Leistungsnachweis dont la porte est câblée", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const ohne = rendre(createElement(DokumentAnsicht, { dokument: dok, gabarit, darfSchreiben: true }));
    expect(ohne.includes('data-anker="dokument.bearbeiten"'), "sans porte, aucun bouton").toBe(false);
    const mit = rendre(createElement(DokumentAnsicht, {
      dokument: dok, gabarit, darfSchreiben: true, onKorrigieren: async () => ({ geaendert: 1 }),
    }));
    expect(mit).toContain('data-anker="dokument.bearbeiten"');
    // Une Checkliste ne montre pas ce geste, même la porte câblée.
    const chk = rendre(createElement(DokumentAnsicht, {
      dokument: { ...dok, vorlage: "JOS-QM-FB-D3" }, gabarit: C.checklisteGabarit(2026),
      darfSchreiben: true, onKorrigieren: async () => ({ geaendert: 1 }),
    }));
    expect(chk.includes('data-anker="dokument.bearbeiten"')).toBe(false);
  });

  it("l'écran de saisie : un champ par case corrigeable, le MOTIF à la place d'une colonne du bureau", async () => {
    const { default: LnwBearbeiten } = await import("../../modules/ln/components/LnwBearbeiten.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const html = rendre(createElement(LnwBearbeiten, {
      dokument: dok, gabarit, akteur: "Frida Muster", onKorrigieren: async () => ({ geaendert: 1 }),
    }));
    expect(html).toContain('data-anker="lnw-bearbeiten"');
    expect(html).toContain('data-anker="lnw-bearbeiten.zelle"');
    expect(html).toContain('data-anker="lnw-bearbeiten.feld"');
    // S38 — la colonne du bureau ne se grise pas en silence : elle dit pourquoi.
    expect(html).toContain("Diese Spalte füllt das Büro des Auftraggebers aus");
    // Le bouton d'enregistrement refuse AVANT le clic, et porte son motif.
    // (L'ordre des attributs appartient au moteur de rendu : on lit la BALISE
    // entière, on ne parie pas sur la place de `disabled`.)
    const speichern = (html.match(/<button[^>]*data-anker="lnw-bearbeiten\.speichern"[^>]*>/) || [""])[0];
    expect(speichern, "la balise du bouton se trouve").not.toBe("");
    expect(speichern, "S38 — il est grisé …").toMatch(/\bdisabled\b/);
    expect(speichern, "… et il dit pourquoi, dans son title").toContain("Noch nichts geändert");
    expect(html).toContain("Noch nichts geändert");
    // La ligne vide du vordruck le dit, au lieu d'offrir des champs.
    expect(html).toContain("Sie gehört zum Vordruck und bleibt leer");
  });

  it("chaque geste peint porte son ancre, et chaque ancre appartient au registre de cet écran", async () => {
    const { default: LnwBearbeiten } = await import("../../modules/ln/components/LnwBearbeiten.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const html = rendre(createElement(LnwBearbeiten, {
      dokument: dok, gabarit, akteur: "Frida Muster", onKorrigieren: async () => ({ geaendert: 1 }),
      onFertig: () => {},
    }));
    const DECLARE = new Set([
      "lnw-bearbeiten", "lnw-bearbeiten.refus", "lnw-bearbeiten.feld",
      "lnw-bearbeiten.feld-zuruecksetzen", "lnw-bearbeiten.tabelle-oeffnen",
      "lnw-bearbeiten.zeile", "lnw-bearbeiten.zelle", "lnw-bearbeiten.zelle-zuruecksetzen",
      "lnw-bearbeiten.speichern", "lnw-bearbeiten.verwerfen", "lnw-bearbeiten.schliessen",
      "lnw-bearbeiten.gesperrt",
    ]);
    const peintes = [...html.matchAll(/data-anker="([^"]*)"/g)].map((m) => m[1]);
    expect([...new Set(peintes)].filter((a) => !DECLARE.has(a)), "ancre peinte hors du registre").toEqual([]);
    // Et aucun bouton ni champ peint ne reste sans prise (sens ② bis de P2).
    const nus = [...html.matchAll(/<(button|input|select|textarea)((?:"[^"]*"|[^>"])*?)\/?>/g)]
      .filter((m) => !/data-anker="/.test(m[2])).map((m) => m[0]);
    expect(nus, "un geste peint sans ancre").toEqual([]);
  });

  it("un document déjà signé n'offre pas la saisie : il dit que la correction passe par une version", async () => {
    const { default: LnwBearbeiten } = await import("../../modules/ln/components/LnwBearbeiten.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const signiert = O.normDokument({ ...dok, unterschriften: [
      { zone: "sakra", name: "Berta Muster", zeit: JETZT, bild: STRICH },
    ] });
    const html = rendre(createElement(LnwBearbeiten, {
      dokument: signiert, gabarit, onKorrigieren: async () => ({ geaendert: 1 }), onFertig: () => {},
    }));
    expect(html).toContain('data-anker="lnw-bearbeiten.gesperrt"');
    expect(html).toContain("neue, verkettete Version");
    expect(html.includes('data-anker="lnw-bearbeiten.zelle"'), "aucun champ n'est offert").toBe(false);
  });
});

// ============================================================
//  Wortlaut 263 ③ — LE LN CONFORME S'ENVOIE : DANS L'APP, PAR WHATSAPP, ET
//  SE TÉLÉCHARGE.
//
//  « ensuite le Ln conforme doit etre envoyer au sakra ou a kide droit via
//  l app et via whassap..le Leistungsnachweis vorbereitet conforme doit
//  egalement etre tellecharger » (Wilfrid, 30.09).
//
//  CE QUE CE BLOC MESURE. Les trois sorties existaient pour tous les
//  documents du monde `lib/dokument` ; la clause demande qu'elles existent
//  POUR LE LEISTUNGSNACHWEIS, chez l'hôte qui le rouvre, avec la Sakra parmi
//  les destinataires. C'est donc un bloc de PREUVE, pas de pose : chaque
//  point qu'il vérifie était déjà écrit, et il dit lequel.
// ============================================================
describe("CHAÎNE · Wortlaut 263 ③ — le LN conforme s'envoie dans l'app, par WhatsApp, et se télécharge", () => {
  const rendre = (el) => renderToStaticMarkup(el)
    .replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&#x2F;/g, "/");
  /** La balise ENTIÈRE d'un geste : l'ordre des attributs appartient au moteur
   *  de rendu, on ne parie pas sur la place de `disabled`. */
  const knopf = (html, anker) =>
    (html.match(new RegExp('<button[^>]*data-anker="' + anker.replace(".", "\\.") + '"[^>]*>')) || [""])[0];

  it("l'hôte qui rouvre un LNW câble les trois sorties, et l'aperçu qui précède le téléchargement", async () => {
    const { readFileSync } = await import("node:fs");
    const { join, dirname } = await import("node:path");
    const { fileURLToPath } = await import("node:url");
    const racine = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
    const wirt = readFileSync(join(racine, "src/modules/phasec/PhaseCSchirme.jsx"), "utf8");
    // UN GESTE SANS FIL EST UN GESTE MORT : DokumentAnsicht ne peint un bouton
    // que si son hôte lui passe la porte. La branche DOKUMENT les passe toutes.
    for (const fil of [
      "onAppSenden=", "onTeilen=", "onHerunterladen=", "onAnsehen=", "onDrucken=",
      "empfaenger=", "darfSenden=", "onZurueckAnManager=",
    ]) expect(wirt.includes(fil), "la branche DOKUMENT ne câble pas " + fil).toBe(true);
  });

  it("l'écran d'un LNW porte les trois sorties, chacune avec son ancre", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const leute = T.dokumentEmpfaenger(EINS(), { mitarbeiter: [
      { id: "ma-berta", name: "Berta Muster", tel: "+49 000 0000001" },
      { id: "ma-cem", name: "Cem Muster", tel: "" },
    ] });
    // La Sakra du jour est dans la liste, et son motif le dit — c'est elle que
    // la clause nomme la première (« au Sakra ou à qui de droit »).
    expect(leute.map((p) => p.name)).toContain("Berta Muster");
    expect(leute.find((p) => p.name === "Berta Muster").grund).toBe("sakra");
    const html = rendre(createElement(DokumentAnsicht, {
      dokument: dok, gabarit, darfSchreiben: true, darfSenden: true, empfaenger: leute,
      onAppSenden: async () => ({ gesendet: 1 }),
      onTeilen: async () => ({ art: "geteilt" }),
      onHerunterladen: async () => ({ plan: { ueberlaeufe: [] } }),
      onAnsehen: async () => ({ anzahl: 1, seiten: [] }),
    }));
    for (const a of ["dokument.app-senden", "dokument.whatsapp", "dokument.pdf", "dokument.pdf-ansehen"]) {
      expect(html, "sortie manquante : " + a).toContain('data-anker="' + a + '"');
    }
    // Chaque personne à cocher porte sa prise : l'envoi se défait case par case.
    expect(html).toContain('data-anker="dokument.empfaenger-waehlen"');
    // Wortlaut 263 ③ — rien n'est grisé : ce LN n'a aucune obligation ouverte.
    expect(knopf(html, "dokument.app-senden")).not.toMatch(/\bdisabled\b/);
    expect(knopf(html, "dokument.whatsapp")).not.toMatch(/\bdisabled\b/);
  });

  it("S38 — une obligation ouverte grise l'envoi ET dit laquelle ; le téléchargement, lui, reste offert", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const mitPflicht = O.normDokument({
      ...dok, zuErgaenzen: [{ feld: "anr", label: "Auftragsnummer", pflicht: true }],
    });
    const html = rendre(createElement(DokumentAnsicht, {
      dokument: mitPflicht, gabarit, darfSchreiben: true, darfSenden: true,
      empfaenger: [{ name: "Berta Muster", an: "ma:ma-berta", tel: "", grund: "sakra", funktionen: [], schichten: 2 }],
      onAppSenden: async () => ({ gesendet: 1 }),
      onTeilen: async () => ({ art: "geteilt" }),
      onHerunterladen: async () => ({ plan: { ueberlaeufe: [] } }),
    }));
    for (const a of ["dokument.app-senden", "dokument.whatsapp"]) {
      const b = knopf(html, a);
      expect(b, "la balise de " + a + " se trouve").not.toBe("");
      expect(b, "S38 — " + a + " est grisé …").toMatch(/\bdisabled\b/);
      expect(b, "… et son title nomme ce qui manque").toContain("Auftragsnummer");
    }
    // Le PDF se télécharge quand même : un manque n'empêche pas de LIRE.
    expect(knopf(html, "dokument.pdf")).not.toMatch(/\bdisabled\b/);
  });

  it("la porte envoie vraiment : une cloche par personne, le PDF joint, et l'état passe à « gesendet »", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    GLOCKE.lots.length = 0;
    const r = await dokumentAblage.versenden(dok.id, gabarit, {
      empfaenger: [
        { name: "Berta Muster", an: "ma:ma-berta" },
        { name: "Cem Muster", an: "ma:ma-cem" },
      ],
      von: "Frida Muster",
    });
    expect(r.refus, "l'envoi d'un LNW conforme n'est pas refusé").toBeUndefined();
    expect(r.gesendet).toBe(2);
    const lot = GLOCKE.lots.at(-1);
    expect(lot.map((m) => m.an)).toEqual(["ma:ma-berta", "ma:ma-cem"]);
    // LA PIÈCE VOYAGE AVEC LA CLOCHE : un avis sans PDF serait un envoi raconté.
    for (const m of lot) expect(m.dateiId, "la cloche porte le PDF").toBeTruthy();
    expect(lot[0].dateiId).toBe(r.dokument.ausgabe.dateiId);
    const imLager = W.lies("state:dokumente").find((d) => d.id === dok.id);
    expect(imLager.zustand).toBe("gesendet");
    expect(imLager.ausgabe.dateiId, "la pièce rangée est celle qui est partie").toBe(r.dokument.ausgabe.dateiId);
  });

  it("WhatsApp : le lien porte le sujet du document, et le partage se note au document", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    const { dokumentBetreff, teilenText, whatsappLink } = await import("../dokument/teilen.js");
    const betreff = dokumentBetreff(dok, gabarit);
    expect(betreff, "le sujet nomme le Leistungsnachweis").toBeTruthy();
    const text = teilenText(dok, gabarit);
    expect(text).toContain(betreff);
    const lien = whatsappLink(text, "+49 000 0000001");
    // 12.10.2026 : le lien direct api.whatsapp.com/send (wa.me cassait les émoticônes)
    expect(lien.startsWith("https://api.whatsapp.com/send?"), "le lien WhatsApp direct").toBe(true);
    expect(decodeURIComponent(lien)).toContain(betreff);
    // Sans pièce jointe, le message le DIT : un lien wa.me ne porte pas de
    // fichier, et le taire tromperait le Sakra qui l'attend.
    expect(teilenText(dok, gabarit, { mitDatei: false })).toContain("separat gesendet");
    const g = await dokumentAblage.geteilt(dok.id, { von: "Frida Muster" });
    expect(g.refus, "le partage se note").toBeUndefined();
    const imLager = W.lies("state:dokumente").find((d) => d.id === dok.id);
    expect(imLager.zustand).toBe("gesendet");
  });
});

// ============================================================
//  Wortlaut 263 ⑥ — LE GESTE EXPLICITE DU RECEVEUR, À L'ÉCRAN.
//
//  « Ensuite le ln signer doit pouvoir etre tellecharger en pdf, et egalement
//  renvoyer par pdf au leistungsnachweis manager » (Wilfrid, 30.09).
//
//  La porte part DÉJÀ toute seule à la dernière signature (bloc plus haut) ;
//  ici on mesure l'AUTRE chemin, celui du receveur qui le redemande : le
//  bouton n'existe que pour un Leistungsnachweis dont l'hôte câble la porte,
//  et tant que rien n'est signé il porte le motif de la porte, mot pour mot.
// ============================================================
describe("CHAÎNE · Wortlaut 263 ⑥ — le receveur rend le LN signé, et le bouton porte son motif", () => {
  const rendre = (el) => renderToStaticMarkup(el)
    .replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&#x2F;/g, "/");
  const knopf = (html) =>
    (html.match(/<button[^>]*data-anker="dokument\.zurueck-an-manager"[^>]*>/) || [""])[0];

  it("sans le fil de l'hôte, aucun bouton : un geste sans porte serait un geste mort", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const html = rendre(createElement(DokumentAnsicht, { dokument: dok, gabarit, darfSchreiben: true }));
    expect(html.includes('data-anker="dokument.zurueck-an-manager"')).toBe(false);
  });

  it("S38 — sans signature, le bouton est grisé ET porte le refus de la porte, mot pour mot", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const html = rendre(createElement(DokumentAnsicht, {
      dokument: dok, gabarit, darfSchreiben: true,
      onZurueckAnManager: async () => ({ dateiId: "dokp-muster", gemeldet: 4 }),
    }));
    const b = knopf(html);
    expect(b, "la balise du bouton se trouve").not.toBe("");
    expect(b, "S38 — il est grisé …").toMatch(/\bdisabled\b/);
    // Le motif est celui de la porte : l'écran ne réécrit pas le refus qu'il annonce.
    expect(b, "… et il dit pourquoi").toContain(O.DOKUMENT_REFUS.ohne_unterschrift_kein_rueckweg);
  });

  it("une zone signée ouvre le geste, et le receveur n'a pas besoin d'écrire les documents", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO);
    const signiert = O.normDokument({ ...dok, unterschriften: [
      { zone: "sakra", name: "Berta Muster", zeit: JETZT, bild: STRICH },
    ] });
    // `darfSchreiben: false` : la Sakra ne porte AUCUN domaine de la
    // Disposition. Le geste lui reste ouvert — le fait fait le droit.
    const html = rendre(createElement(DokumentAnsicht, {
      dokument: signiert, gabarit, darfSchreiben: false,
      onZurueckAnManager: async () => ({ dateiId: "dokp-muster", gemeldet: 4 }),
    }));
    const b = knopf(html);
    expect(b, "la balise du bouton se trouve").not.toBe("");
    expect(b, "signé : le geste est offert").not.toMatch(/\bdisabled\b/);
    expect(b).toContain("Das unterschriebene PDF geht an die Personen zurück");
  });

  it("une Checkliste ne revient pas au Leistungsnachweis-Manager : le bouton n'est pas là", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const gab = C.checklisteGabarit(2026);
    const chk = O.normDokument({
      id: "chk-263", vorlage: "JOS-QM-FB-D3", felder: {}, tabellen: {},
      unterschriften: [{ zone: "bauleiter", name: "Berta Muster", zeit: JETZT, bild: STRICH }],
      jetzt: JETZT,
    });
    const html = rendre(createElement(DokumentAnsicht, {
      dokument: chk, gabarit: gab, darfSchreiben: true,
      onZurueckAnManager: async () => ({ dateiId: "dokp-muster", gemeldet: 4 }),
    }));
    expect(html.includes('data-anker="dokument.zurueck-an-manager"')).toBe(false);
  });
});

// ============================================================
//  Wortlaut 263 (fin) et 260 — LE PAPIER RESTE.
//
//  « Tous les LN ne se signeront pas digitalement : c'est une alternative qui
//  doit exister, parce que tous les Bauüberwacher n'acceptent pas la
//  signature digitale ; le papier reste (clause 260). »
//
//  CE BLOC EST UN GARDE, PAS UNE POSE. Il ne construit rien : il vérifie que
//  ce que la mission L2 a ajouté — la correction à la main, le retour au
//  manager, la case Blockschrift — n'a RETIRÉ ni l'impression, ni la
//  signature à la main, ni la pièce de retour. Le jour où l'un des trois
//  disparaîtrait d'un écran, c'est ici que cela se dirait.
// ============================================================
describe("CHAÎNE · Wortlaut 263 ⑤ / 260 — le papier reste : imprimer, signer à la main, rendre la pièce", () => {
  const rendre = (el) => renderToStaticMarkup(el)
    .replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&#x2F;/g, "/");

  it("le gabarit d'un LNW garde ses zones de PAPIER, et elles ne comptent pas pour la signature dans l'app", async () => {
    const U = await import("../dokument/unterschrift.js");
    for (const typ of [LNW_INFRAGO, LNW_FWD, LNW_FSG]) {
      const { dok, gabarit } = lnw(typ, "lnw-papier-" + typ);
      const zonen = U.zonenVon(gabarit);
      const stand = U.unterschriftenStand(dok, zonen);
      // `gesamt` reste le nombre de cases du bloc — l'écran les montre toutes,
      // chacune avec son motif ; `imApp` est celui des zones signables ici.
      expect(stand.gesamt, typ + " : toutes les cases du bloc").toBe(zonen.length);
      expect(stand.imApp, typ + " : au moins une zone signable dans l'app").toBeGreaterThan(0);
      expect(stand.imApp, typ + " : et jamais plus que le bloc entier").toBeLessThanOrEqual(stand.gesamt);
      // La règle ne faiblit pas : rien de signé, rien de complet.
      expect(stand.vollstaendig, typ + " : sans une signature, rien n'est complet").toBe(false);
    }
    // InfraGO : la case Blockschrift est une case de PAPIER, et le reste.
    const { gabarit } = lnw(LNW_INFRAGO, "lnw-papier-bs");
    const bs = U.zonenVon(gabarit).find((z) => z.label.includes("Name des SAKRA in Blockschrift"));
    expect(bs, "la case Blockschrift existe").toBeTruthy();
    expect(bs.papier, "elle ne se signe pas dans l'app").toBe(true);
  });

  it("l'écran garde l'impression et la pièce de retour, à côté des gestes neufs de la clause 263", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const { dok, gabarit } = lnw(LNW_INFRAGO, "lnw-papier-schirm");
    const html = rendre(createElement(DokumentAnsicht, {
      dokument: dok, gabarit, darfSchreiben: true, darfSenden: true,
      onDrucken: async () => ({}), onRueckgabe: async () => ({}),
      onKorrigieren: async () => ({ geaendert: 1 }),
      onZurueckAnManager: async () => ({ dateiId: "dokp-muster", gemeldet: 4 }),
    }));
    // LE PAPIER : on imprime, et on dépose la feuille signée à la main.
    expect(html, "l'impression est restée").toContain('data-anker="dokument.drucken"');
    expect(html, "la pièce de retour est restée").toContain('data-anker="dokument.rueckgabe-waehlen"');
    // LE NUMÉRIQUE : les deux gestes de la clause 263 sont là aussi. Les deux
    // chemins coexistent — c'est exactement ce que la clause demande.
    expect(html).toContain('data-anker="dokument.bearbeiten"');
    expect(html).toContain('data-anker="dokument.zurueck-an-manager"');
    // Et chaque zone du bloc de signature est montrée, papier comprise.
    expect(html).toContain('data-anker="dokument.unterschrift-zone"');
  });
});
