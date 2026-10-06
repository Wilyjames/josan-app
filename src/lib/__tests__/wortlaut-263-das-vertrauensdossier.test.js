// ============================================================
//  Wortlaut 260 et 263 (30.09.2026) — LE DOSSIER DE CONFIANCE DU
//  LEISTUNGSNACHWEIS. Palier 2 du concept « LN digital : le dossier vivant de
//  la prestation » (version du 30.09.2026) : §3.2, §3.3, §3.4, §3.5, §3.6, §4,
//  §5, §6.1, §6.2, §6.3, §11.
//
//  CE QUE WILFRID A DIT. Wortlaut 263 (30.09, vers 17h40) : « une fois que le
//  leistungsnachweis a ete vorbereitet par l app..le leistungsnachweis manager
//  peut modifier manuellement toutes les infos..ensuite le Ln conforme doit
//  etre envoyer au sakra ou a kide droit via l app et via whassap… le
//  bauüberwacher doit pouvoir signer au nr 12… Ensuite le ln signer doit
//  pouvoir etre tellecharger en pdf, et egalement renvoyer par pdf au
//  leistungsnachweis manager ». Puis, le 30.09 vers 23h20 : « lit et execute
//  docs/KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md … execute egalement ce
//  concept ».
//
//  ============================================================
//  LES SIX DÉFAUTS QUE CE BANC FERME, ET QUI ÉTAIENT TOUS DES FAUX VERTS.
//
//  ① LE DOSSIER SE DISAIT COMPLET SANS L'ÊTRE. `unterschriftenStand` savait,
//     depuis le 30.09, séparer les zones signables du reste du bloc. Il ne
//     savait pas qu'une colonne du FWD porte la ligne que CHAQUE Mitarbeiter
//     signe de sa main : le document passait « unterschrieben », le retour
//     partait, et rien ne disait qu'il manquait deux signatures manuscrites.
//     §4 : « Le dossier complet vérifie également les obligations papier
//     applicables. »
//
//  ② UN CONTENU PARTI SE RÉÉCRIVAIT. `inhaltGesperrt` n'arrêtait le contenu
//     qu'à la PREMIÈRE SIGNATURE. Entre l'envoi et cette signature, le manager
//     pouvait réécrire les cellules du papier que la Sakra avait déjà sur son
//     téléphone : deux feuilles différentes, même numéro de version, deux
//     lecteurs. §3.3 : « dès qu'une version est envoyée, son contenu distribué
//     est conservé ».
//
//  ③ RIEN NE DISAIT QU'UNE VERSION AVAIT ÉTÉ CONTRÔLÉE. Aucune libération,
//     donc aucune façon de savoir si le PDF qu'on fait signer est celui qu'un
//     humain a vu. §3.3, et les quatre vérifications qui vont avec.
//
//  ④ UN NOUVEL ESSAI FAISAIT UN SECOND FAIT. Le retour au manager se rejouait
//     à chaque clic et à chaque reprise réseau ; une signature retentée se
//     heurtait à un refus énigmatique au lieu de rendre son propre événement.
//     §6.3 et §3.6.
//
//  ⑤ LES QUATRE CANAUX ÉTAIENT UN SEUL MOT. « gesendet » couvrait l'app, le
//     partage du téléphone et le téléchargement ; personne ne pouvait dire si
//     la pièce avait été ouverte. §3.4 : quatre faits, et « le Cockpit ne
//     déduit ni réception ni lecture WhatsApp de l'ouverture du partage ».
//
//  ⑥ RECEVOIR LE PDF ET RÉPONDRE DE LA COLLECTE ÉTAIENT CONFONDUS. §3.4 :
//     « Recevoir le PDF ne donne aucun droit supplémentaire de signature. »
//
//  ============================================================
//  TROIS ÉTAGES.
//    UNITÉ  — les fonctions pures : le contrat des trois modèles, le digital
//             contre le dossier, les cinq dimensions et leur vocabulaire fermé,
//             la libération et ses quatre refus, son retrait, l'idempotence par
//             `ereignisId`, les quatre faits de circulation, le responsable
//             manquant, et les six langues de chaque table de phrases.
//    CHAÎNE — les VRAIES portes contre le VRAI storage.js en mémoire : freigeben
//             puis korrigieren retire la libération ; versenden fige la version
//             et une correction fait v2 sans signature ni libération ; deux
//             appareils sur la même zone ; le retour dupliqué par nouvel essai ;
//             le scan de v1 qui arrive quand v2 circule rejoint v1 ; l'ouverture
//             idempotente ; la demande de correction qui ne touche aucune
//             cellule.
//    RENDU  — DokumentAnsicht par react-dom/server : le bouton de libération et
//             son motif, les pastilles, la synthèse à l'ouverture, les quatre
//             faits de circulation, le choix du responsable.
//
//  CE QUE CE BANC NE PROUVE PAS. UN BANC N'EST PAS UN NAVIGATEUR :
//  `renderToStaticMarkup` ne clique sur rien et ne pose aucun pixel. Que le
//  bouton de libération parte vraiment au clic et que la pastille apparaisse se
//  voit à l'écran, par une recette. La cloche est DOUBLÉE (ses envois sont
//  relus) ; le magasin des documents est le VRAI.
//
//  DONNÉES INVENTÉES : « Musterstadt », « Berta Muster », « Cem Muster »,
//  « Frida Muster », « Herr Beispiel, Bauüberwacher », « Beispiel Bahn GmbH »,
//  A-Nummer « A-MUSTER-L4 ». Aucun nom réel, aucune donnée personnelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PAUSE_DEF, setPausenregel } from "../lohn.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// LA CLOCHE EST DOUBLÉE, ET SES ENVOIS SONT GARDÉS : le banc lit EXACTEMENT ce
// que la porte lui a remis, adresse par adresse. Le magasin des documents, lui,
// reste le vrai (storage.js).
const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

// LE CHARGEMENT SE PAIE AVANT LA MONTRE (jspdf, les écrans).
await import("../dokument/ablage.js");
await import("../dokument/pdf.js");
await import("../../modules/dateien/components/DokumentAnsicht.jsx");
vi.resetModules();

const O = await import("../dokument/objekt.js");
const U = await import("../dokument/unterschrift.js");
const V = await import("../dokument/vertrauen.js");
const P = await import("../dokument/pdf.js");
const VOR = await import("../lnwVordruck.js");
const AUTO = (await import("../../i18n.auto.js")).default;
const { normKunde, LNW_FWD, LNW_FSG, LNW_INFRAGO } = await import("../kunden.js");
const { lnwEntwurf, lnwPerioden } = await import("../lnw.js");

/** Un vrai PNG de 1 × 1 : jsPDF le lit comme un trait. */
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const JETZT = "2026-10-07T08:00:00.000Z";
const SPAETER = "2026-10-07T09:30:00.000Z";

beforeEach(() => { setPausenregel(PAUSE_DEF()); GLOCKE.lots.length = 0; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

// ------------------------------------------------------------
//  LE MONDE : deux jours à Musterstadt, Berta Muster en 150 SA (la Sakra),
//  Cem Muster en 100 SI. La forme des Einsätze est celle de `lnwZeilen`.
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
const KOPF = { baustelle: "Musterstadt", anr: "A-MUSTER-L4" };
const KUNDEN = {
  [LNW_FWD]: () => normKunde({ name: "Beispiel Bahn GmbH", lnwTyp: LNW_FWD }),
  [LNW_FSG]: () => normKunde({ name: "FSG GmbH", lnwTyp: LNW_FSG }),
  [LNW_INFRAGO]: () => normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }),
};
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const FRIDA = { name: "Frida Muster", maId: "ma-frida", drole: "einsatzleiter" };
const KUNDE_NAME = "Herr Beispiel, Bauüberwacher";
const LESER = [{ name: "Berta Muster", maId: "ma-berta", an: "ma:ma-berta", tel: "", funktionen: [], grund: "sakra", schichten: 2 }];
const PROFILE = [{ name: "Frida Muster", maId: "ma-frida", drole: "einsatzleiter", an: "ma:ma-frida" }];

/** Le brouillon réel d'un LNW de ce type, et son document né. */
function lnw(typ, id = "lnw-l4") {
  const r = lnwEntwurf({
    kunde: KUNDEN[typ](), periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-06" })[0],
    einsaetze: EINS(), kopf: KOPF,
  });
  expect(r.refus, `lnwEntwurf ${typ}`).toBeUndefined();
  return { gabarit: r.gabarit, dok: O.neuesDokument({ id, ...r.entwurf, jetzt: JETZT }) };
}

/** `unterschriftenStand` AVEC les obligations manuscrites du modèle : c'est la
 *  seule lecture qui peut dire si le DOSSIER est complet. */
const stand = (dok, gabarit) =>
  U.unterschriftenStand(dok, U.zonenVon(gabarit), { papier: U.papierPflichten(gabarit, dok) });

/** Signe une zone, en pur, avec une preuve serveur complète. */
const signe = (dok, gabarit, zone, person, opt = {}) =>
  U.unterschreiben(dok, U.zonenVon(gabarit), {
    zone, person, bild: STRICH, zeit: JETZT, einsaetze: EINS(),
    empfangAm: SPAETER, inhaltEmpreinte: "abc123", papier: U.papierPflichten(gabarit, dok),
    ...opt,
  });

// ------------------------------------------------------------
//  LA LIBERATION ET LA DEMANDE DE CORRECTION SONT DES DECISIONS (Wortlaut 266),
//  et ce banc les fabrique comme la porte les ecrit : par `entscheidungEintrag`,
//  dans la liste `entscheidungen` de la version. Les fabriquer autrement
//  prouverait une forme que personne n'ecrit.
// ------------------------------------------------------------
const freigabeDec = ({ von = "Frida Muster", am = JETZT, version = 1, dateiId = "dokp-1", empreinte = "abc", pruefungen = null, grund = "" } = {}) =>
  O.entscheidungEintrag({
    art: O.D_FREIGABE, am, von, version, grund,
    beweise: pruefungen || [...V.FREIGABE_PRUEFUNGEN],
    nachher: { dateiId, empreinte },
  });
const zurueckDec = ({ von = "Frida Muster", am = SPAETER, version = 1 } = {}) =>
  O.entscheidungEintrag({ art: O.D_FREIGABE_ZURUECK, am, von, version, grund: "Nach der Freigabe geaendert" });
const anfrageDec = ({ art = "feld", von = "Berta Muster", am = JETZT, version = 1, zellen = null, grund = "Pause falsch" } = {}) =>
  O.entscheidungEintrag({ art: O.D_KORREKTUR, am, von, version, grund, anfrageArt: art, zellen });
const annahmeDec = ({ von = "Frida Muster", am = SPAETER, version = 1, beweise = ["unterschrift:sakra"] } = {}) =>
  O.entscheidungEintrag({ art: O.D_ANGENOMMEN, am, von, version, beweise, grund: "" });
/** Le document avec ces decisions posees, sous la forme normale du magasin. */
const mitDec = (dok, ...dec) => O.normDokument({ ...dok, entscheidungen: dec.filter(Boolean) });

// ============================================================
//  UNITÉ ① — LE CONTRAT DE COMPLÉTUDE DES TROIS MODÈLES (§4).
// ============================================================
describe("UNITÉ · §4 — chaque élément du bloc des signatures porte son ART, et il est DÉCLARÉ", () => {
  it("les trois modèles déclarent l'art de chacun de leurs quatre éléments, sans contradiction", () => {
    for (const typ of [LNW_INFRAGO, LNW_FWD, LNW_FSG]) {
      const { gabarit } = lnw(typ);
      const zonen = U.zonenVon(gabarit);
      expect(zonen.length, typ).toBe(4);
      for (const z of zonen) {
        expect(Object.values(U.UNTERSCHRIFT_ART), `${typ}/${z.id} : art hors vocabulaire`).toContain(z.art);
        // L'ART EST DÉCLARÉ, PAS DEVINÉ. Un art déduit d'un `id` absent se
        // tairait le jour où une zone perdrait son `recht`, et le dossier se
        // dirait complet sans que personne ait signé.
        expect(z.artErklaert, `${typ}/${z.id} : art non déclaré sur le gabarit`).toBe(true);
        // Et la contradiction, s'il y en avait une, ne se tairait pas.
        expect(z.artWiderspruch, `${typ}/${z.id} : « zone » déclarée sans droit`).toBe(false);
      }
      // Une ZONE a toujours son droit ; une KENNUNG et un PAPIER n'en ont
      // jamais — sinon ce serait une zone.
      for (const z of zonen) {
        if (z.art === U.UNTERSCHRIFT_ART.ZONE) expect(z.papier, `${typ}/${z.id}`).toBe(false);
        else expect(z.papier, `${typ}/${z.id}`).toBe(true);
      }
    }
  });

  it("InfraGO : deux zones de signature et deux Blockschrift ; FWD et FSG : deux zones, une Blockschrift, une case manuscrite", () => {
    const art = (typ) => U.zonenVon(lnw(typ).gabarit).map((z) => z.art);
    expect(art(LNW_INFRAGO)).toEqual(["zone", "kennung", "zone", "kennung"]);
    expect(art(LNW_FWD)).toEqual(["papier", "kennung", "zone", "zone"]);
    expect(art(LNW_FSG)).toEqual(["papier", "kennung", "zone", "zone"]);
    // Le n° 12 reste la zone `auftraggeber` sur les trois (Wortlaut 263 ④) :
    // le contrat des arts ne l'a pas déplacée.
    for (const typ of [LNW_INFRAGO, LNW_FWD, LNW_FSG]) {
      const douze = U.zonenVon(lnw(typ).gabarit).filter((z) => z.label.includes("12"));
      expect(douze.map((z) => z.id), typ).toEqual(["auftraggeber"]);
      expect(douze[0].art, typ).toBe("zone");
    }
  });

  it("les obligations manuscrites viennent des DEUX endroits du gabarit, et les colonnes du bureau n'en sont pas", () => {
    const fwd = lnw(LNW_FWD);
    const pf = U.papierPflichten(fwd.gabarit, fwd.dok);
    expect(pf.map((p) => p.id).sort())
      .toEqual(["blatt1.unterschrift", "papier-1"]);
    // La ligne de chaque Mitarbeiter : une obligation PAR LIGNE non vide, parce
    // que chaque salarié signe la sienne. Quatre Einsätze sur deux jours, et la
    // ligne vide du vordruck ne compte pas.
    const zeile = pf.find((p) => p.quelle === "spalte");
    expect(zeile.wer).toBe("mitarbeiter");
    expect(zeile.zeilen, "la ligne vide du vordruck a été comptée").toBe(4);
    // LES SEPT COLONNES DU BUREAU DU DONNEUR D'ORDRE PORTENT LE MÊME
    // `art: "frei"` et NE SONT PAS des obligations de la maison : les compter
    // ferait attendre un dossier que personne chez nous ne peut fermer.
    const infrago = lnw(LNW_INFRAGO);
    expect(U.papierPflichten(infrago.gabarit, infrago.dok), "une colonne du bureau est comptée comme notre obligation")
      .toEqual([]);
    const buero = VOR.INFRAGO_SPALTEN.filter((c) => c.art === "frei");
    expect(buero.length, "les sept colonnes du bureau ont changé de nombre").toBe(7);
    for (const c of buero) expect(c.papierpflicht, c.feld).toBeUndefined();
  });

  it("sans gabarit lisible, les obligations valent `null` — jamais `[]`", () => {
    // « on n'a pas lu le modèle » n'est pas « le modèle n'en demande aucune ».
    expect(U.papierPflichten(null)).toBeNull();
    expect(U.papierPflichten({})).toBeNull();
    expect(U.papierPflichten({ unterschriften: [] })).toEqual([]);
  });
});

// ============================================================
//  UNITÉ ② — « DIGITAL VOLLSTÄNDIG » N'EST PAS « DOSSIER VOLLSTÄNDIG » (§4).
// ============================================================
describe("UNITÉ · §4 — le total digital et le dossier complet sont deux comptes", () => {
  it("FWD : les deux zones digitales signées, le dossier reste INCOMPLET — deux obligations manuscrites sont ouvertes", () => {
    const { gabarit } = lnw(LNW_FWD);
    let dok = lnw(LNW_FWD).dok;
    let r = signe(dok, gabarit, "auftraggeber", BERTA, { kundenName: KUNDE_NAME });
    expect(r.refus).toBeUndefined();
    r = signe(r.dokument, gabarit, "vorgesetzter", FRIDA);
    expect(r.refus).toBeUndefined();
    const s = stand(r.dokument, gabarit);
    // Le total digital est complet : c'est lui qui fait passer l'état et qui
    // déclenche le retour au manager (§3.6). La garde du 30.09 ne faiblit pas.
    expect(s.digitalVollstaendig).toBe(true);
    expect(s.vollstaendig, "`vollstaendig` a changé de sens").toBe(true);
    // Le DOSSIER, lui, ne l'est pas : la case « OE, Datum » du Bauüberwacher et
    // la ligne de chaque Mitarbeiter restent à signer de la main.
    expect(s.dossierVollstaendig).toBe(false);
    expect(s.papierOffen.map((p) => p.id).sort()).toEqual(["blatt1.unterschrift", "papier-1"]);
    dok = r.dokument;
    expect(dok.zustand).toBe(O.Z_UNTERSCHRIEBEN);
  });

  it("sans les obligations du modèle, le dossier n'est ni complet ni incomplet : il est INCONNU", () => {
    const { gabarit, dok } = lnw(LNW_FWD);
    let r = signe(dok, gabarit, "auftraggeber", BERTA, { kundenName: KUNDE_NAME, papier: null });
    r = signe(r.dokument, gabarit, "vorgesetzter", FRIDA, { papier: null });
    const ohne = U.unterschriftenStand(r.dokument, U.zonenVon(gabarit));
    expect(ohne.digitalVollstaendig).toBe(true);
    // `null`, et surtout PAS `true` : un appelant qui n'a pas lu le modèle
    // n'obtient pas « complet » par omission.
    expect(ohne.dossierVollstaendig).toBeNull();
    expect(ohne.papier).toBeNull();
    expect(ohne.papierOffen).toBeNull();
  });

  it("InfraGO : le modèle ne demande AUCUNE obligation manuscrite — les deux zones signées ferment le dossier", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    let r = signe(dok, gabarit, "sakra", BERTA);
    r = signe(r.dokument, gabarit, "auftraggeber", BERTA, {
      kundenName: KUNDE_NAME,
      angaben: { name: KUNDE_NAME, organisation: "Beispiel Bahn GmbH" },
    });
    const s = stand(r.dokument, gabarit);
    expect(s.digitalVollstaendig).toBe(true);
    expect(s.dossierVollstaendig, "une Blockschrift renseignée bloque encore le dossier").toBe(true);
    expect(s.papierOffen).toEqual([]);
  });
});

// ============================================================
//  UNITÉ ③ — LES CHAMPS D'IDENTIFICATION (§4).
// ============================================================
describe("UNITÉ · §4 — une Blockschrift ne bloque rien, et ne fait disparaître aucune obligation", () => {
  it("avant la signature de sa zone, la case n'est ni remplie ni due", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const k = stand(dok, gabarit).kennungen;
    expect(k.map((x) => x.vonZone)).toEqual(["sakra", "auftraggeber"]);
    for (const x of k) {
      expect(x.zoneUnterschrieben).toBe(false);
      expect(x.gefuellt).toBe(false);
      // Tant que personne n'a signé, la case n'est PAS une obligation ouverte :
      // elle n'a pas encore de raison d'exister.
      expect(x.nachPapier).toBe(false);
    }
  });

  it("après la signature de la Sakra, « Josan GmbH » et son nom se remplissent ; la case du client sans donnée déclarée RESTE au papier", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    let r = signe(dok, gabarit, "sakra", BERTA);
    // Le client signe SANS rien déclarer de son organisation.
    r = signe(r.dokument, gabarit, "auftraggeber", BERTA, { kundenName: KUNDE_NAME });
    const k = stand(r.dokument, gabarit).kennungen;
    const sakra = k.find((x) => x.vonZone === "sakra");
    const kunde = k.find((x) => x.vonZone === "auftraggeber");
    // La firme de la MAISON est connue : le gabarit la porte.
    expect(sakra.gefuellt).toBe(true);
    expect(sakra.nachPapier).toBe(false);
    // Celle du CLIENT, non : « aucune organisation déduite ». Elle reste une
    // obligation manuscrite, et le dossier ne se dit pas complet.
    expect(kunde.gefuellt).toBe(false);
    expect(kunde.nachPapier).toBe(true);
    const s = stand(r.dokument, gabarit);
    expect(s.digitalVollstaendig).toBe(true);
    expect(s.dossierVollstaendig, "une case jamais remplie a disparu du dossier").toBe(false);
    expect(s.papierOffen.map((p) => p.quelle)).toEqual(["kennung"]);
  });

  it("le moteur PDF n'écrit que les données DÉCLARÉES, et jamais le Kunde du chantier", () => {
    // Le Kunde du document est « DB InfraGO AG ». Le client déclare une AUTRE
    // organisation : c'est la sienne qui s'imprime, et le Kunde n'apparaît pas.
    const mitAngaben = P.kundenBlockschrift(
      { name: KUNDE_NAME, angaben: { organisation: "Beispiel Bahn GmbH" } },
      ["organisation", "name"]);
    expect(mitAngaben).toEqual({ firma: "Beispiel Bahn GmbH", name: KUNDE_NAME });
    // Sans donnée déclarée de l'organisation, seule la ligne du nom sort.
    expect(P.kundenBlockschrift({ name: KUNDE_NAME, angaben: null }, ["organisation", "name"]))
      .toEqual({ firma: KUNDE_NAME, name: "" });
    // Rien du tout déclaré : `null`, donc la case sort VIDE sur la feuille.
    expect(P.kundenBlockschrift({ name: "", angaben: null }, ["organisation", "name"])).toBeNull();
    expect(P.kundenBlockschrift(null, ["name"])).toBeNull();
  });
});

// ============================================================
//  UNITÉ ④ — LA LIBÉRATION EXPLICITE ET SES QUATRE VÉRIFICATIONS (§3.3).
// ============================================================
describe("UNITÉ · §3.3 — « Zur Unterschrift freigeben » : quatre vérifications, quatre refus nommés", () => {
  const PLAN_OK = (gabarit) => ({
    seiten: 1, ueberlaeufe: [],
    unterschriften: gabarit.unterschriften.map((u) => ({ label: u.label })),
  });

  it("le libellé « Bereit zur Unterschrift » n'est PAS un huitième état", () => {
    expect(V.BEREIT_ZUR_UNTERSCHRIFT).toBe("Bereit zur Unterschrift");
    expect(O.DOKUMENT_ZUSTAENDE.length, "un huitième état est né").toBe(7);
    expect(O.DOKUMENT_ZUSTAENDE, "le libellé est entré dans les états")
      .not.toContain(V.BEREIT_ZUR_UNTERSCHRIFT);
  });

  // 02.10.2026 · DÉCISION DE WILFRID : « tout ne doit pas être complet pour
  // aller faire signer… dès que le LN-Manager freigeben, ça doit être considéré
  // comme complet ». Une Pflichtangabe ouverte REFUSAIT la libération ; elle ne
  // la refuse plus. Ce qui doit rester vrai, et que ce banc tient : le manque
  // n'est pas effacé, il reste NOMMÉ sur le document.
  it("① une Pflichtangabe ouverte ne refuse plus la libération, et reste nommée", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const mitLuecke = { ...dok, zuErgaenzen: [{ feld: "projektNr", label: "Projekt-Nr.:", pflicht: true, grund: "aus dem Plan nicht bekannt" }] };
    const r = V.freigabePruefen(mitLuecke, gabarit, { plan: PLAN_OK(gabarit), einsaetze: EINS(), empfaenger: LESER });
    expect(r.refus ? r.refus.code : null, "le manque ne bloque plus la libération").not.toBe("pflichtfelder_offen");
    expect(O.offenePflicht(mitLuecke).map((o) => o.label), "il reste nommé sur le document").toEqual(["Projekt-Nr.:"]);
  });

  it("① une ligne sans fonction du vordruck refuse, et nomme la personne", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const t = dok.tabellen.blatt1.slice();
    const i = t.findIndex((z) => z && z.leer !== true && z.name);
    t[i] = { ...t[i], taetigkeit: "" };
    const ohne = { ...dok, tabellen: { ...dok.tabellen, blatt1: t } };
    const nein = V.freigabePflichtPruefen(ohne, gabarit);
    expect(nein.code).toBe("freigabe_funktion_ohne_zuordnung");
    expect(nein.zeilen.map((z) => z.name)).toEqual([t[i].name]);
  });

  it("① sans gabarit lisible, la vérification NE PASSE PAS : elle dit qu'elle n'a pas pu lire", () => {
    // Un `|| []` ici aurait rendu la vérification inerte — « le garde-fou qui
    // cache le manque ».
    const { dok } = lnw(LNW_INFRAGO);
    const nein = V.freigabePflichtPruefen(dok, null);
    expect(nein.code).toBe("freigabe_funktion_ohne_zuordnung");
    expect(nein.gelesen).toBeNull();
  });

  it("② sans mesure du PDF, rien n'est libéré ; un débordement nomme ses champs ; un emplacement manquant se dit", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    expect(V.freigabePdfPruefen(null, gabarit).code).toBe("freigabe_ohne_pdf_mass");
    expect(V.freigabePdfPruefen({ seiten: 0, ueberlaeufe: [], unterschriften: [] }, gabarit).code)
      .toBe("freigabe_ohne_pdf_mass");
    // `ueberlaeufe: null` — on n'a pas mesuré les débordements. Ce n'est pas
    // « aucun débordement ».
    expect(V.freigabePdfPruefen({ seiten: 1, ueberlaeufe: null, unterschriften: [] }, gabarit).ueberlaeufe)
      .toBeNull();
    const ueber = V.freigabePdfPruefen({
      seiten: 2, ueberlaeufe: [{ label: "Bemerkungen", feld: "bemerkungen" }],
      unterschriften: PLAN_OK(gabarit).unterschriften,
    }, gabarit);
    expect(ueber.code).toBe("freigabe_pdf_laeuft_ueber");
    expect(ueber.felder).toEqual(["Bemerkungen"]);
    const ohnePlatz = V.freigabePdfPruefen({ seiten: 1, ueberlaeufe: [], unterschriften: [{ label: "x" }] }, gabarit);
    expect(ohnePlatz.code).toBe("freigabe_ohne_unterschriftsplatz");
    expect(ohnePlatz.erwartet).toBe(4);
    expect(ohnePlatz.gemessen).toBe(1);
    expect(V.freigabePdfPruefen(PLAN_OK(gabarit), gabarit), "un plan complet refuse encore").toBeNull();
    void dok;
  });

  it("③ une zone sans ayant droit refuse et NOMME la zone ; un profil non lu n'est pas « servi » pour autant", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    // Aucun Einsatz : personne ne porte le code Sakra, donc ni la zone `sakra`
    // ni l'appareil de la zone `kunde` n'ont de personne.
    const ohne = V.freigabeRechtePruefen(dok, gabarit, { einsaetze: [], empfaenger: LESER });
    expect(ohne.code).toBe("freigabe_zone_ohne_person");
    expect(ohne.zonen.map((z) => z.zone).sort()).toEqual(["auftraggeber", "sakra"]);
    // EINSÄTZE NON LUS : la troisième voie. Ni refus, ni « servi » — la
    // vérification N'A PAS EU LIEU, et c'est `freigabePruefen` qui le dit par
    // `nichtGemessen`. Un refus ici aurait fermé la libération à tout appelant
    // qui n'a pas le plan en main ; une acceptation l'aurait déclarée vérifiée
    // sans l'avoir été.
    expect(V.freigabeRechtePruefen(dok, gabarit, { einsaetze: null, empfaenger: LESER })).toBeNull();
    const ohnePlan = V.freigabePruefen(dok, gabarit, { plan: PLAN_OK(gabarit), einsaetze: null, empfaenger: LESER });
    expect(ohnePlan.refus).toBeUndefined();
    expect(ohnePlan.nichtGemessen).toEqual([V.FREIGABE_PRUEFUNG.RECHTE]);
    expect(ohnePlan.pruefungen, "une vérification qui n'a pas eu lieu s'inscrit comme preuve")
      .not.toContain(V.FREIGABE_PRUEFUNG.RECHTE);
    expect(ohnePlan.pruefungen).toHaveLength(3);
    // Et avec le plan ET les destinataires, les quatre sont mesurées.
    const voll = V.freigabePruefen(dok, gabarit, { plan: PLAN_OK(gabarit), einsaetze: EINS(), empfaenger: LESER });
    expect(voll.nichtGemessen).toEqual([]);
    expect(voll.pruefungen).toEqual([...V.FREIGABE_PRUEFUNGEN]);
    // FWD : la zone `vorgesetzter` est une zone de PROFIL, et elle se juge sur
    // LE DROIT, pas sur un dénombrement de comptes — il n'y a pas d'annuaire
    // des comptes dans le navigateur, et en inventer un serait pire que de ne
    // pas compter. Sans liste, la matrice suffit : le profil existe, donc la
    // zone a un ayant droit possible, et la porte de signature le vérifiera sur
    // le compte réel.
    const fwd = lnw(LNW_FWD);
    expect(V.freigabeRechtePruefen(fwd.dok, fwd.gabarit, { einsaetze: EINS(), empfaenger: LESER, profile: null }))
      .toBeNull();
    expect(V.freigabeRechtePruefen(fwd.dok, fwd.gabarit, { einsaetze: EINS(), empfaenger: LESER, profile: PROFILE }))
      .toBeNull();
    // AVEC une liste de comptes, la vérification se SERRE : aucun compte du
    // profil attendu, et la zone n'est pas servie.
    const falscheKonten = V.freigabeRechtePruefen(fwd.dok, fwd.gabarit, {
      einsaetze: EINS(), empfaenger: LESER,
      profile: [{ name: "Cem Muster", maId: "ma-cem", drole: "mitarbeiter" }],
    });
    expect(falscheKonten.code).toBe("freigabe_zone_ohne_person");
    expect(falscheKonten.zonen.map((z) => z.zone)).toEqual(["vorgesetzter"]);
    // Et un profil que la matrice ne connaît pas n'est jamais « servi ».
    const erfunden = V.freigabeRechtePruefen(fwd.dok, {
      ...fwd.gabarit,
      unterschriften: [{ art: "zone", id: "x", label: "x", recht: { art: "profil", drolen: ["gibtesnicht"] } }],
    }, { einsaetze: EINS(), empfaenger: LESER, profile: null });
    expect(erfunden.zonen[0].grund).toBe("unbekanntes_profil");
  });

  it("③ sans destinataire qui ait accès à l'app, libérer ne mène nulle part", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    // LA LISTE A ÉTÉ LUE, ET ELLE EST VIDE : c'est un fait, et le refus l'est aussi.
    const ohne = V.freigabeRechtePruefen(dok, gabarit, { einsaetze: EINS(), empfaenger: [] });
    expect(ohne.code).toBe("keine_empfaenger");
    expect(ohne.gelesen).toBe(0);
    // Une liste lue où PERSONNE n'a d'adresse de cloche : même fait, même refus.
    const ohneZugang = V.freigabeRechtePruefen(dok, gabarit, {
      einsaetze: EINS(), empfaenger: [{ name: "Cem Muster", an: null }],
    });
    expect(ohneZugang.code).toBe("keine_empfaenger");
    // ELLE N'A PAS ÉTÉ LUE : rien n'est refusé, et rien n'est déclaré vérifié.
    expect(V.freigabeRechtePruefen(dok, gabarit, { einsaetze: EINS(), empfaenger: null })).toBeNull();
    expect(V.freigabePruefen(dok, gabarit, { plan: PLAN_OK(gabarit), einsaetze: EINS(), empfaenger: null }).nichtGemessen)
      .toEqual([V.FREIGABE_PRUEFUNG.RECHTE]);
    // Et sans PDF mesuré non plus, ce sont DEUX vérifications qui manquent au
    // dossier — mais la mesure, elle, refuse : « sans mesure, pas de libération ».
    expect(V.freigabeGemessen(gabarit, { plan: null, einsaetze: null, empfaenger: null }).nichtGemessen)
      .toEqual([V.FREIGABE_PRUEFUNG.PDF, V.FREIGABE_PRUEFUNG.RECHTE]);
    // Sans gabarit lisible, les quatre sont non mesurées.
    expect(V.freigabeGemessen(null, {}).gemessen).toEqual([]);
  });

  it("④ une obligation manuscrite sans PDF n'a pas de chemin ; le modèle non lu se dit", () => {
    const fwd = lnw(LNW_FWD);
    const ohnePlan = V.freigabePapierPruefen(fwd.dok, fwd.gabarit, null);
    expect(ohnePlan.code).toBe("freigabe_ohne_papierweg");
    expect(ohnePlan.pflichten.length).toBe(2);
    expect(V.freigabePapierPruefen(fwd.dok, fwd.gabarit, { seiten: 1 })).toBeNull();
    // Gabarit illisible : `null`, et la vérification REFUSE au lieu de passer.
    expect(V.freigabePapierPruefen(fwd.dok, null, { seiten: 1 }).gelesen).toBeNull();
    // InfraGO n'a aucune obligation manuscrite : rien à vérifier, et c'est un
    // oui — pas un « on ne sait pas ».
    const ig = lnw(LNW_INFRAGO);
    expect(V.freigabePapierPruefen(ig.dok, ig.gabarit, null)).toBeNull();
  });

  it("les quatre vérifications passent : la décision se range avec l'auteur, l'heure, la version et le PDF contrôlé", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const ok = V.freigabePruefen(dok, gabarit, { plan: PLAN_OK(gabarit), einsaetze: EINS(), empfaenger: LESER });
    expect(ok.refus).toBeUndefined();
    expect(ok.pruefungen).toEqual([...V.FREIGABE_PRUEFUNGEN]);
    const f = freigabeDec({ pruefungen: ok.pruefungen });
    const mit = mitDec(dok, f);
    expect(V.istFreigegeben(mit)).toBe(true);
    expect(V.freigabeStand(mit).label).toBe(V.BEREIT_ZUR_UNTERSCHRIFT);
    // Une décision incomplète n'est pas une décision : sans auteur ou sans
    // heure, `entscheidungEintrag` ne la range pas — et la porte le dit alors
    // par `ohne_person` au lieu d'écrire une libération que personne n'a signée.
    expect(O.entscheidungEintrag({ art: O.D_FREIGABE, am: JETZT, version: 1 })).toBeNull();
    expect(O.entscheidungEintrag({ art: O.D_FREIGABE, von: "Frida Muster", version: 1 })).toBeNull();
    // Une version déjà libérée ne se libère pas deux fois, et le refus nomme qui.
    const nochmal = V.freigabePruefen(mit, gabarit, { plan: PLAN_OK(gabarit), einsaetze: EINS(), empfaenger: LESER });
    expect(nochmal.refus.code).toBe("freigabe_schon_erteilt");
    expect(nochmal.refus.von).toBe("Frida Muster");
  });

  it("une libération ne vaut QUE pour SA version — c'est tout le point du §6.1", () => {
    const { dok } = lnw(LNW_INFRAGO);
    const v2 = O.normDokument({ ...dok, version: 2, entscheidungen: [freigabeDec({ version: 1 })] });
    expect(V.freigabeStand(v2), "une libération de v1 vaut pour v2").toBeNull();
    expect(V.istFreigegeben(v2)).toBe(false);
  });

  it("le retrait se trace, et retirer ce qui n'existe pas n'est pas un refus", () => {
    const { dok } = lnw(LNW_INFRAGO);
    expect(V.freigabeZuruecknehmen(dok, { am: JETZT, von: "Frida Muster" }), "un retrait inventé").toBeNull();
    const mit = mitDec(dok, freigabeDec());
    const r = V.freigabeZuruecknehmen(mit, { am: SPAETER, von: "Frida Muster", grund: "Korrektur nach dem Versand" });
    // LA DÉCISION N'EST PAS EFFACÉE : elle est suivie d'un retrait, et c'est la
    // DERNIÈRE des deux qui décide. L'histoire reste entière.
    expect(r.dokument.entscheidungen.length).toBe(2);
    expect(r.dokument.entscheidungen[0].art).toBe(O.D_FREIGABE);
    expect(r.dokument.entscheidungen[1].art).toBe(O.D_FREIGABE_ZURUECK);
    expect(V.freigabeStand(r.dokument), "la libération vaut encore après son retrait").toBeNull();
    expect(r.freigabe.von).toBe("Frida Muster");
    // Et une nouvelle libération après le retrait vaut de nouveau.
    const wieder = mitDec(dok, freigabeDec(), zurueckDec(), freigabeDec({ am: "2026-10-07T11:00:00.000Z" }));
    expect(V.istFreigegeben(wieder)).toBe(true);
    expect(r.dokument.verlauf[r.dokument.verlauf.length - 1])
      .toMatchObject({ am: SPAETER, wer: "Frida Muster", grund: "Korrektur nach dem Versand" });
  });

  it("une version NEUVE n'hérite ni de la libération, ni de la distribution, ni du retour, ni du responsable (§6.1, §6.3)", () => {
    const { dok } = lnw(LNW_INFRAGO);
    const voll = O.normDokument({
      ...dok,
      entscheidungen: [freigabeDec(), anfrageDec()],
      verteilt: V.verteiltEintrag({ am: JETZT, von: "Frida Muster", dateiId: "dokp-1", weg: "app" }),
      umlauf: [V.umlaufEintrag({ art: V.UMLAUF_ART.GESENDET, am: JETZT, von: "Frida Muster", version: 1 })],
      rueckmeldung: { am: JETZT, von: "Berta Muster", dateiId: "dokp-9", version: 1, unterschriften: 2 },
      sammelverantwortlicher: { name: "Berta Muster", maId: "ma-berta", drole: null, grund: "schicht" },
    });
    const r = O.neueVersion(voll, { id: "lnw-l4-v2", jetzt: SPAETER, von: "Frida Muster" });
    expect(r.refus).toBeUndefined();
    for (const feld of ["verteilt", "umlauf", "rueckmeldung", "sammelverantwortlicher"]) {
      expect(r.dokument[feld], `v2 a hérité de ${feld}`).toBeNull();
    }
    // Les DÉCISIONS repartent à vide : une libération, une acceptation ou une
    // correction demandée portaient sur la version précédente.
    expect(r.dokument.entscheidungen, "v2 a hérité des décisions").toEqual([]);
    expect(V.freigabeStand(r.dokument)).toBeNull();
    expect(V.korrekturAnfragen(r.dokument)).toEqual([]);
    expect(r.dokument.unterschriften).toEqual([]);
    expect(r.dokument.ausgabe).toBeNull();
    expect(r.dokument.rueckgabe).toBeNull();
    // Et la version de départ n'est pas touchée.
    expect(V.istFreigegeben(voll)).toBe(true);
  });
});

// ============================================================
//  UNITÉ ⑤ — LES PREUVES SERVEUR ET L'IDEMPOTENCE (§6.2, §6.3).
// ============================================================
describe("UNITÉ · §6.2 et §6.3 — les trois preuves, l'idempotence, et une seule signature par zone", () => {
  it("l'entrée porte l'identifiant d'événement, l'heure de réception et l'empreinte — nommés à part de l'heure du geste", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = signe(dok, gabarit, "sakra", BERTA, { ereignisId: "ev-1" });
    const u = r.dokument.unterschriften[0];
    expect(u.ereignisId).toBe("ev-1");
    // L'heure de l'appareil et celle de la porte sont DEUX champs : les
    // confondre ferait d'une heure de confort une preuve.
    expect(u.zeit).toBe(JETZT);
    expect(u.empfangAm).toBe(SPAETER);
    expect(u.zeit).not.toBe(u.empfangAm);
    expect(u.inhaltEmpreinte).toBe("abc123");
  });

  it("le même `ereignisId` rend le MÊME événement — jamais une seconde signature", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r1 = signe(dok, gabarit, "sakra", BERTA, { ereignisId: "ev-1" });
    expect(r1.dokument.unterschriften.length).toBe(1);
    // Le nouvel essai : même identifiant, et le reste peut différer (un autre
    // trait, une autre heure). Rien ne bouge, et la fonction LE DIT.
    const r2 = signe(r1.dokument, gabarit, "sakra", BERTA, { ereignisId: "ev-1", zeit: SPAETER });
    expect(r2.refus, "le nouvel essai est refusé au lieu de rendre son événement").toBeUndefined();
    expect(r2.wiederholung).toBe(true);
    expect(r2.dokument, "le nouvel essai a changé le document").toStrictEqual(r1.dokument);
    expect(r2.dokument.unterschriften.length).toBe(1);
    expect(r2.unterschrift.ereignisId).toBe("ev-1");
    // Sans identifiant, pas d'idempotence possible — et la seconde tentative se
    // heurte alors à la garde de la zone, qui tient toujours.
    const sans1 = signe(dok, gabarit, "sakra", BERTA);
    const sans2 = signe(sans1.dokument, gabarit, "sakra", BERTA);
    expect(sans2.refus.code).toBe("zone_schon_unterschrieben");
  });

  it("deux appareils ne remplacent pas la même zone, et le refus nomme la version, l'heure et le nom", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = signe(dok, gabarit, "sakra", BERTA, { ereignisId: "ev-1" });
    const zweite = signe(r.dokument, gabarit, "sakra", BERTA, { ereignisId: "ev-2" });
    expect(zweite.refus.code).toBe("zone_schon_unterschrieben");
    expect(zweite.refus.zone).toBe("sakra");
    expect(zweite.refus.version).toBe(1);
    expect(zweite.refus.am).toBe(JETZT);
    expect(zweite.refus.empfangAm).toBe(SPAETER);
    expect(zweite.refus.name).toBe("Berta Muster");
  });

  it("recevoir le PDF ne donne AUCUN droit de signature — la zone le juge elle-même (§3.4)", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const zonen = U.zonenVon(gabarit);
    const sakraZone = zonen.find((z) => z.id === "sakra");
    // Cem Muster est destinataire en lecture (il est de l'équipe), et il n'est
    // pas Sakra : sa fonction est 100 SI. La zone le refuse, et nomme qui a le
    // droit.
    const leser = { name: "Cem Muster", maId: "ma-cem", drole: "mitarbeiter" };
    const nein = U.darfZoneUnterschreiben(sakraZone, leser, dok, EINS());
    expect(nein.code).toBe("nicht_zustaendig");
    expect(nein.personen).toEqual(["Berta Muster"]);
    // Et la porte pure refuse de même : le droit ne vient pas de la réception.
    expect(signe(dok, gabarit, "sakra", leser).refus.code).toBe("nicht_zustaendig");
  });
});

// ============================================================
//  UNITÉ ⑥ — LES QUATRE ÉVÉNEMENTS DE CIRCULATION (§3.4).
// ============================================================
describe("UNITÉ · §3.4 — quatre faits distincts, et rien n'est déduit", () => {
  it("les quatre sortes sont nommées, et une sorte inconnue ou sans heure se refuse séparément", () => {
    expect(Object.values(V.UMLAUF_ART).sort())
      .toEqual(["app_geoeffnet", "app_gesendet", "heruntergeladen", "whatsapp_angefragt"]);
    const { dok } = lnw(LNW_INFRAGO);
    expect(V.umlaufHinzufuegen(dok, { art: "geliefert", am: JETZT }).refus.code).toBe("umlauf_unbekannte_art");
    expect(V.umlaufHinzufuegen(dok, { art: V.UMLAUF_ART.GESENDET }).refus.code).toBe("umlauf_ohne_zeit");
    expect(V.umlaufHinzufuegen(dok, { art: V.UMLAUF_ART.GEOEFFNET, am: JETZT }).refus.code).toBe("umlauf_ohne_person");
  });

  it("l'ouverture est idempotente par personne ET par version ; les trois autres s'empilent", () => {
    const { dok } = lnw(LNW_INFRAGO);
    let d = dok;
    const oeffne = (von, maId) => V.umlaufHinzufuegen(d, { art: V.UMLAUF_ART.GEOEFFNET, am: JETZT, von, maId, version: d.version });
    let r = oeffne("Berta Muster", "ma-berta");
    expect(r.wiederholung).toBe(false);
    d = r.dokument;
    // La même personne rouvre : elle n'a pas ouvert deux fois un document.
    r = oeffne("Berta Muster", "ma-berta");
    expect(r.wiederholung).toBe(true);
    expect(r.dokument.umlauf.length).toBe(1);
    // Une AUTRE personne, c'est un autre fait.
    r = oeffne("Cem Muster", "ma-cem");
    expect(r.wiederholung).toBe(false);
    d = r.dokument;
    expect(d.umlauf.length).toBe(2);
    // Deux envois SONT deux envois : les taire ferait disparaître une sortie.
    for (const i of [1, 2]) {
      const z = V.umlaufHinzufuegen(d, { art: V.UMLAUF_ART.GESENDET, am: JETZT, von: "Frida Muster", version: d.version, anzahl: i });
      expect(z.wiederholung).toBe(false);
      d = z.dokument;
    }
    const s = V.umlaufStand(d);
    expect(s.gelesen).toBe(true);
    expect(s.gesendetMal).toBe(2);
    expect(s.geoeffnetVon.sort()).toEqual(["Berta Muster", "Cem Muster"]);
    // Rien n'est déduit : ni partage demandé, ni téléchargement.
    expect(s.geteiltAngefragt).toBeNull();
    expect(s.heruntergeladen).toBeNull();
  });

  it("« rien n'a été relevé » ne se lit pas comme « rien n'est parti »", () => {
    const { dok } = lnw(LNW_INFRAGO);
    expect(dok.umlauf, "une liste vide a remplacé l'inconnu").toBeNull();
    const s = V.umlaufStand(dok);
    expect(s.gelesen).toBe(false);
    expect(s.gesendet).toBeNull();
    expect(s.gesendetMal).toBeNull();
    expect(s.geoeffnetVon).toBeNull();
    // Relevé mais vide : c'est une réponse, et elle est différente.
    const leer = O.normDokument({ ...dok, umlauf: [] });
    const sl = V.umlaufStand(leer);
    expect(sl.gelesen).toBe(true);
    expect(sl.gesendetMal).toBe(0);
    expect(sl.geoeffnetVon).toEqual([]);
  });

  it("les faits d'une AUTRE version ne parlent pas de celle-ci", () => {
    const { dok } = lnw(LNW_INFRAGO);
    const v2 = O.normDokument({
      ...dok, version: 2,
      umlauf: [V.umlaufEintrag({ art: V.UMLAUF_ART.GESENDET, am: JETZT, von: "Frida Muster", version: 1 })],
    });
    const s = V.umlaufStand(v2);
    expect(s.gelesen).toBe(true);
    expect(s.gesendet, "un envoi de la v1 est compté pour la v2").toBeNull();
    expect(s.gesendetMal).toBe(0);
  });

  it("la marque de distribution ne se pose que complète, et le partage n'est jamais « livré »", () => {
    expect(V.verteiltEintrag({ am: JETZT, dateiId: "dokp-1", weg: "app" })).toMatchObject({ weg: "app" });
    expect(V.verteiltEintrag({ am: JETZT, dateiId: "dokp-1", weg: "post" }), "un chemin inventé").toBeNull();
    expect(V.verteiltEintrag({ dateiId: "dokp-1", weg: "app" }), "sans heure").toBeNull();
    expect(V.verteiltEintrag({ am: JETZT, weg: "app" }), "sans pièce nommée").toBeNull();
    expect(Object.values(V.VERTEIL_WEG).sort()).toEqual(["app", "herunterladen", "teilen"]);
  });
});

// ============================================================
//  UNITÉ ⑦ — LES DEUX DEMANDES DE CORRECTION (§3.2, §3.5).
// ============================================================
describe("UNITÉ · §3.2 et §3.5 — trois motifs, et « Auf Papier unterschreiben » n'est pas un refus", () => {
  it("une demande sans motif n'est pas une demande ; une sorte inconnue non plus", () => {
    const dec = (o) => O.entscheidungEintrag({ art: O.D_KORREKTUR, version: 1, ...o });
    // Sans motif : l'entrée se range (c'est une décision), mais ce n'est pas une
    // DEMANDE — et la porte, elle, la refuse par `ohne_genannten_mangel`.
    expect(V.korrekturAnfrageAusEntscheidung(dec({ anfrageArt: "feld", von: "Berta Muster", am: JETZT }))).toBeNull();
    // Sans heure : ce n'est même pas une décision.
    expect(dec({ anfrageArt: "feld", von: "Berta Muster", grund: "x" })).toBeNull();
    // Une sorte de demande inconnue ne se lit pas comme une demande.
    expect(V.korrekturAnfrageAusEntscheidung(dec({ anfrageArt: "telefon", von: "Berta Muster", am: JETZT, grund: "x" }))).toBeNull();
    // Et une décision d'une AUTRE sorte n'en est pas une non plus.
    expect(V.korrekturAnfrageAusEntscheidung(freigabeDec())).toBeNull();
  });

  it("le terrain et le client ouvrent une tâche ; le choix du papier n'en ouvre AUCUNE", () => {
    const lis = (o) => V.korrekturAnfrageAusEntscheidung(anfrageDec(o));
    const feld = lis({ art: V.KORREKTUR_ANFRAGE_ART.FELD, grund: "Pause stimmt nicht" });
    const kunde = lis({ art: V.KORREKTUR_ANFRAGE_ART.KUNDE, von: KUNDE_NAME, grund: "Pause stimmt nicht" });
    const manager = lis({ art: V.KORREKTUR_ANFRAGE_ART.MANAGER, von: "Frida Muster", grund: "Die Pause fehlt" });
    const papier = lis({ art: V.KORREKTUR_ANFRAGE_ART.PAPIER, grund: "Der Bauüberwacher unterschreibt auf Papier" });
    expect(feld.aufgabe).toBe(true);
    expect(kunde.aufgabe).toBe(true);
    // La demande du MANAGER (Wortlaut 266) est une tâche aussi — dans l'autre
    // sens : c'est le terrain qui doit agir.
    expect(manager.aufgabe).toBe(true);
    expect(papier.aufgabe, "le choix du papier ouvre une tâche de correction").toBe(false);
    // ET AUCUN DES TROIS N'EST UN REFUS DE LA PRESTATION.
    for (const a of [feld, kunde, manager, papier]) expect(a.keineLeistungsablehnung).toBe(true);
  });

  it("une demande qui ne nomme aucune cellule reste une demande ; `null` et `[]` ne disent pas la même chose", () => {
    const lis = (o) => V.korrekturAnfrageAusEntscheidung(anfrageDec({ grund: "Alles falsch", ...o }));
    expect(lis({}).zellen, "une liste vide a remplacé l'inconnu").toBeNull();
    expect(lis({ zellen: [] }).zellen).toEqual([]);
    expect(lis({ zellen: [{ tabelle: "blatt1", zeile: 0, feld: "pause" }] }).zellen)
      .toEqual([{ tabelle: "blatt1", zeile: 0, feld: "pause" }]);
  });

  it("les demandes de la version se lisent, et seules celles qui attendent une décision sont des tâches", () => {
    const { dok } = lnw(LNW_INFRAGO);
    // Un document SANS décision n'a aucune demande, et c'est une réponse : la
    // liste des décisions est toujours lue (`[]` par construction du modèle).
    expect(V.korrekturAnfragen(dok)).toEqual([]);
    expect(V.korrekturAnfragenOffen(dok)).toEqual([]);
    // Un document qu'on n'a PAS lu, lui, rend `null`.
    expect(V.korrekturAnfragen(null)).toBeNull();
    const mit = mitDec(dok,
      anfrageDec({ art: "feld" }),
      anfrageDec({ art: "papier", von: KUNDE_NAME, grund: "Auf Papier" }),
      // Une demande posée sur une AUTRE version ne parle pas de celle-ci.
      anfrageDec({ art: "feld", von: "Cem Muster", version: 2, grund: "Andere Fassung" }));
    expect(V.korrekturAnfragen(mit).length).toBe(2);
    expect(V.korrekturAnfragenOffen(mit).map((a) => a.art)).toEqual(["feld"]);
  });
});

// ============================================================
//  UNITÉ ⑧ — LE RESPONSABLE DE COLLECTE (§3.4).
// ============================================================
describe("UNITÉ · §3.4 — le responsable de collecte vient des Einsätze et de la matrice, sans annuaire neuf", () => {
  it("les Sakras des Schichten, et les comptes des profils que les zones nomment", () => {
    const fwd = lnw(LNW_FWD);
    const k = V.sammelKandidaten(EINS(), fwd.gabarit, { profile: PROFILE });
    expect(k.map((x) => x.name)).toEqual(["Berta Muster", "Frida Muster"]);
    expect(k.find((x) => x.name === "Berta Muster").grund).toBe(V.SAMMEL_GRUND.SCHICHT);
    expect(k.find((x) => x.name === "Frida Muster").grund).toBe(V.SAMMEL_GRUND.PROFIL);
    // Cem Muster reçoit le PDF (il est de l'équipe) et n'est PAS admissible :
    // recevoir ne donne aucun droit.
    expect(k.map((x) => x.name)).not.toContain("Cem Muster");
    // InfraGO n'a aucune zone de profil : un compte Einsatzleiter n'y entre pas.
    const ig = lnw(LNW_INFRAGO);
    expect(V.sammelKandidaten(EINS(), ig.gabarit, { profile: PROFILE }).map((x) => x.name))
      .toEqual(["Berta Muster"]);
  });

  it("rien lu du tout rend `null`, et une lecture sans personne rend `[]`", () => {
    const { gabarit } = lnw(LNW_FWD);
    expect(V.sammelKandidaten(null, gabarit, { profile: null })).toBeNull();
    expect(V.sammelKandidaten([], gabarit, { profile: [] })).toEqual([]);
  });

  it("sans personne admissible, le refus est « Zuständige Person fehlt » et il PROPOSE LE PAPIER", () => {
    const nein = V.sammelverantwortlicherPruefen("Berta Muster", []);
    expect(nein.code).toBe("zustaendige_person_fehlt");
    expect(nein.papierweg).toBe(true);
    expect(nein.kandidaten).toEqual([]);
    // Pas lu du tout : le refus le dit autrement, par `gelesen: null`.
    expect(V.sammelverantwortlicherPruefen("Berta Muster", null).gelesen).toBeNull();
    // Sans choix, le refus propose encore le papier ET nomme les candidats.
    const ohneWahl = V.sammelverantwortlicherPruefen("", [{ name: "Berta Muster" }]);
    expect(ohneWahl.code).toBe("zustaendige_person_fehlt");
    expect(ohneWahl.kandidaten).toEqual(["Berta Muster"]);
  });

  it("un choix hors liste est un AUTRE refus : la personne existe, elle n'a pas ce droit", () => {
    const nein = V.sammelverantwortlicherPruefen("Cem Muster", [{ name: "Berta Muster" }]);
    expect(nein.code).toBe("sammelverantwortlicher_nicht_berechtigt");
    expect(nein.person).toBe("Cem Muster");
    expect(nein.kandidaten).toEqual(["Berta Muster"]);
    expect(V.sammelverantwortlicherPruefen({ name: "Berta Muster" }, [{ name: "Berta Muster" }])).toBeNull();
  });
});

// ============================================================
//  UNITÉ ⑨ — LES CINQ DIMENSIONS (§5).
// ============================================================
describe("UNITÉ · §5 — les cinq dimensions, leur preuve, et la phrase qui explique", () => {
  it("les cinq dimensions existent, chacune avec une situation du vocabulaire FERMÉ et sa phrase", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const D = V.dokumentDimensionen(dok, gabarit, EINS());
    expect(Object.keys(D).filter((k) => V.DIMENSIONEN.includes(k)).sort())
      .toEqual([...V.DIMENSIONEN].sort());
    for (const k of V.DIMENSIONEN) {
      expect(V.DIMENSION_LAGEN[k], `${k} : situation inventée`).toContain(D[k].lage);
      expect(D[k].satz, `${k} : phrase absente`).toBe(V.DIMENSION_SATZ[`${k}.${D[k].lage}`]);
      expect(D[k].satz, `${k} : la phrase porte un chiffre, elle n'est plus une clé`).not.toMatch(/\d/);
      expect(D[k].satz, `${k} : la phrase porte un gabarit`).not.toMatch(/\$\{/);
    }
  });

  it("« Kunde unterschrieben — interne Kontrolle fehlt » : la phrase du concept, composée de clés", () => {
    const { gabarit, dok } = lnw(LNW_FWD);
    // Avant : personne n'a signé.
    expect(V.dokumentDimensionen(dok, gabarit, EINS()).satzTeile)
      .toEqual([V.KUNDE_SATZ.offen, V.INTERN_SATZ.offen]);
    // Le client signe, le contrôle interne manque encore : la phrase exacte du
    // §2 du concept.
    const r = signe(dok, gabarit, "auftraggeber", BERTA, { kundenName: KUNDE_NAME });
    const D = V.dokumentDimensionen(r.dokument, gabarit, EINS());
    expect(D.satzTeile[0]).toBe(V.KUNDE_SATZ.erfasst);
    expect(D.satzTeile[1]).toBe(V.INTERN_SATZ.offen);
    expect(D.satz).toBe("Kunde unterschrieben — interne Kontrolle fehlt");
  });

  it("le digital complet et le papier ouvert : la phrase le DIT, au lieu de se taire", () => {
    const { gabarit, dok } = lnw(LNW_FWD);
    let r = signe(dok, gabarit, "auftraggeber", BERTA, { kundenName: KUNDE_NAME });
    r = signe(r.dokument, gabarit, "vorgesetzter", FRIDA);
    const D = V.dokumentDimensionen(r.dokument, gabarit, EINS());
    expect(D.unterschriften.lage).toBe("papier_zu_pruefen");
    expect(D.satzTeile).toContain(V.DIMENSION_SATZ["unterschriften.papier_zu_pruefen"]);
    expect(V.naechsteAktion(D)).toBe(V.NAECHSTE_AKTION.PAPIER);
  });

  it("qui doit agir est NOMMÉ quand les Einsätze ont été lus, et `null` quand ils ne l'ont pas été", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const mit = V.dokumentDimensionen(dok, gabarit, EINS());
    const wer = mit.unterschriften.wer;
    expect(wer.map((w) => w.zone).sort()).toEqual(["auftraggeber", "sakra"]);
    expect(wer.find((w) => w.zone === "sakra").personen).toEqual(["Berta Muster"]);
    // La zone du client : c'est sur l'appareil de la Sakra qu'il signe.
    expect(wer.find((w) => w.zone === "auftraggeber").aufGeraetVon).toEqual(["Berta Muster"]);
    // Einsätze non lus : « on ne sait pas qui » n'est pas « personne ».
    expect(V.dokumentDimensionen(dok, gabarit, null).unterschriften.wer).toBeNull();
  });

  it("une version REMPLACÉE ne se sait telle que par la chaîne — sans elle, elle ne le prétend pas", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const ohne = V.dokumentDimensionen(dok, gabarit, EINS());
    expect(ohne.inhalt.lage).not.toBe("ersetzt");
    const v2 = O.normDokument({ ...dok, id: "lnw-l4-v2", vorgaenger: dok.id, version: 2 });
    const mit = V.dokumentDimensionen(dok, gabarit, EINS(), { kette: [dok, v2] });
    expect(mit.inhalt.lage).toBe("ersetzt");
    expect(mit.inhalt.nachweis.durchVersion).toBe(2);
    expect(V.naechsteAktion(mit), "une version remplacée réclame encore une action").toBeNull();
  });

  it("la libération se lit dans la dimension du contenu, avec sa PREUVE", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const mit = mitDec(dok, freigabeDec());
    const D = V.dokumentDimensionen(mit, gabarit, EINS());
    expect(D.inhalt.lage).toBe("freigegeben");
    expect(D.inhalt.nachweis).toMatchObject({ von: "Frida Muster", am: JETZT, version: 1, dateiId: "dokp-1", empreinte: "abc" });
    expect(D.label).toBe(V.BEREIT_ZUR_UNTERSCHRIFT);
    expect(V.naechsteAktion(D)).toBe(V.NAECHSTE_AKTION.SENDEN);
  });

  it("une demande de correction prend la tête de la prochaine action, et un papier demandé N'EN EST PAS UNE", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const mitFeld = mitDec(dok, anfrageDec({ art: "feld" }));
    const D1 = V.dokumentDimensionen(mitFeld, gabarit, EINS());
    expect(D1.kontrolle.lage).toBe("korrektur_angefordert");
    expect(V.naechsteAktion(D1)).toBe(V.NAECHSTE_AKTION.KORREKTUR_ENTSCHEIDEN);
    const mitPapier = mitDec(dok, anfrageDec({ art: "papier", von: KUNDE_NAME, grund: "Auf Papier" }));
    const D2 = V.dokumentDimensionen(mitPapier, gabarit, EINS());
    expect(D2.kontrolle.lage, "le papier demandé est devenu une correction").not.toBe("korrektur_angefordert");
    expect(V.naechsteAktion(D2)).not.toBe(V.NAECHSTE_AKTION.KORREKTUR_ENTSCHEIDEN);
  });

  it("UNE SIGNATURE COMPLÈTE N'EST PAS UNE ACCEPTATION : seule la décision du manager l'est (§3.6)", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    let r = signe(dok, gabarit, "sakra", BERTA);
    // Le client DÉCLARE son organisation : sa Blockschrift se remplit, et le
    // dossier n'a plus d'obligation manuscrite ouverte. Sans cette déclaration,
    // c'est le papier qui passerait devant (le cas d'à côté le mesure).
    r = signe(r.dokument, gabarit, "auftraggeber", BERTA, {
      kundenName: KUNDE_NAME, angaben: { name: KUNDE_NAME, organisation: "Beispiel Bahn GmbH" },
    });
    // Le document est passé « unterschrieben » par la route de l'app. C'est
    // juste, et ce n'est PAS une acceptation : « Une signature complète ne
    // déclenche ni acceptation du manager ni facturation automatique. »
    expect(r.dokument.zustand).toBe(O.Z_UNTERSCHRIEBEN);
    const ohne = V.dokumentDimensionen(r.dokument, gabarit, EINS());
    expect(ohne.kontrolle.lage, "l'état a été lu comme une acceptation").toBe("zu_pruefen");
    // Sur l'InfraGO, aucune obligation manuscrite ne reste : la prochaine action
    // est donc bien le regard du manager. (Sur le FWD, c'est le papier qui passe
    // devant — voir le cas plus haut.)
    expect(ohne.unterschriften.lage).toBe("papier_geprueft");
    expect(V.naechsteAktion(ohne)).toBe(V.NAECHSTE_AKTION.RUECKGABE_PRUEFEN);
    // La DÉCISION du manager, elle, l'accepte — et elle NOMME les preuves
    // examinées (Wortlaut 266 : « l'acceptation identifie la version et les
    // preuves examinées »).
    const mit = V.dokumentDimensionen(
      mitDec(r.dokument, annahmeDec({ beweise: ["unterschrift:sakra", "unterschrift:auftraggeber"] })),
      gabarit, EINS());
    expect(mit.kontrolle.lage).toBe("angenommen");
    expect(mit.kontrolle.nachweis.von).toBe("Frida Muster");
    expect(mit.kontrolle.nachweis.beweise).toEqual(["unterschrift:sakra", "unterschrift:auftraggeber"]);
    expect(V.naechsteAktion(mit), "un dossier accepté réclame encore une action").toBeNull();
    // Et une correction demandée APRÈS l'acceptation la rouvre : « une
    // acceptation affectée est à réexaminer », elle ne disparaît pas.
    const wieder = V.dokumentDimensionen(
      mitDec(r.dokument, annahmeDec(), anfrageDec({ am: "2026-10-07T12:00:00.000Z", art: "manager", von: "Frida Muster", grund: "Seite 2 fehlt" })),
      gabarit, EINS());
    expect(wieder.kontrolle.lage).toBe("korrektur_angefordert");
  });

  it("une dimension qu'on n'a pas pu mesurer le DIT, et un document inconnu rend `null`", () => {
    expect(V.dokumentDimensionen(null, {}, [])).toBeNull();
    const { dok } = lnw(LNW_INFRAGO);
    // Gabarit sans bloc de signatures : les signatures ne sont pas « toutes
    // là », elles ne sont pas mesurées.
    const D = V.dokumentDimensionen(dok, { id: "x", titel: "x", abschnitte: [], unterschriften: [] }, EINS());
    expect(D.unterschriften.lage).toBe("nicht_gemessen");
    expect(D.umlauf.lage).toBe("nicht_gemessen");
    expect(V.NICHT_GEMESSEN).toBe("nicht gemessen");
  });
});

// ============================================================
//  UNITÉ ⑩ — LES SIX LANGUES DE CHAQUE TABLE DE PHRASES.
// ============================================================
describe("UNITÉ · six langues — aucune phrase du dossier de confiance ne reste en allemand", () => {
  const LANGS = ["fr", "en", "tr", "pl", "ro"];
  const alle = () => [
    ...Object.values(V.DIMENSION_SATZ),
    ...Object.values(V.DIMENSION_LABEL),
    ...Object.values(V.KUNDE_SATZ),
    ...Object.values(V.INTERN_SATZ),
    ...Object.values(V.NAECHSTE_AKTION_SATZ),
    ...Object.values(V.KORREKTUR_ANFRAGE_LABEL),
    ...Object.values(V.KORREKTUR_ANFRAGE_LAGE),
    V.BEREIT_ZUR_UNTERSCHRIFT, V.NICHT_GEMESSEN,
  ];

  it("le balayage VOIT quelque chose — sinon il rendrait vert sur rien", () => {
    expect(alle().length).toBeGreaterThan(40);
  });

  for (const l of LANGS) {
    it(`${l} : chaque phrase des dimensions, de la synthèse et des actions est traduite`, () => {
      const ohne = alle().filter((s) => !AUTO[l][s]);
      expect(ohne, `sans ${l} : ${ohne.join(" | ")}`).toEqual([]);
    });
  }

  for (const l of LANGS) {
    it(`${l} : chaque motif de refus du palier 2 est traduit`, () => {
      const codes = [
        "freigabe_funktion_ohne_zuordnung",
        "freigabe_ohne_pdf_mass", "freigabe_pdf_laeuft_ueber",
        "freigabe_ohne_unterschriftsplatz", "freigabe_zone_ohne_person",
        "freigabe_ohne_papierweg", "freigabe_nicht_erteilt", "freigabe_schon_erteilt",
        "zustaendige_person_fehlt", "sammelverantwortlicher_nicht_berechtigt",
        "ereignis_ohne_kennung", "korrektur_unbekannte_art",
        "umlauf_unbekannte_art", "umlauf_ohne_person", "umlauf_ohne_zeit",
        // CONVERGENCE DU 01.10 : trois motifs du palier 2 ont été RETIRÉS,
        // parce que la maison en avait déjà le code — `pflichtfelder_offen`
        // depuis F4, `revision_kollision` et `ohne_genannten_mangel` depuis le
        // Wortlaut 266. Deux codes pour un fait sont deux vérités, et ce sont
        // les siens que les portes emploient. Ils sont nommés ici pour que le
        // banc garde leurs six langues, et pour qu'un quatrième doublon posé un
        // jour par distraction se voie.
        "pflichtfelder_offen", "revision_kollision", "ohne_genannten_mangel",
      ];
      const ohne = codes.filter((c) => {
        const text = O.DOKUMENT_REFUS[c];
        return !text || !AUTO[l][text];
      });
      expect(ohne, `sans ${l} : ${ohne.join(" | ")}`).toEqual([]);
    });
  }
});

// ============================================================
//  CHAÎNE — les VRAIES portes, le VRAI storage.js en mémoire.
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
    dok: (id) => { const r = tisch.get("state:dokumente"); const l = r ? JSON.parse(r.value) : []; return l.find((x) => x.id === id) || null; },
    alle: () => { const r = tisch.get("state:dokumente"); return r ? JSON.parse(r.value) : []; },
  };
}

/**
 *  LE JOURNAL S'ÉCRIT DANS SA PROPRE FILE, ET LE LIRE TOUT DE SUITE, C'EST LE
 *  LIRE AVANT. `dokumentSpur` appelle `logEreignis` SANS l'attendre — à dessein :
 *  « une trace qui échoue ne change pas le fait ». Le banc, lui, doit attendre
 *  que la file de `state:eventlog` soit vide, sinon il mesure un journal qui
 *  n'est pas encore écrit et rougit sur une vérité. On rejoint la file en y
 *  posant une tâche vide : elle ne se termine qu'après celles d'avant.
 */
async function journalFertig() {
  const { sSeriell } = await import("../storage.js");
  const { EVENTLOG_KEY } = await import("../verlauf.js");
  await sSeriell(EVENTLOG_KEY, async () => null);
  await sSeriell(EVENTLOG_KEY, async () => null);
}

/** Un LNW réellement rangé par la porte, et son gabarit reconstruit depuis le
 *  document — celui-là même que l'hôte passe aux portes. */
async function abgelegt(typ = LNW_INFRAGO) {
  const { dokumentAblage } = await import("../dokument/ablage.js");
  const { lnwEntwurf: LE, lnwPerioden: LP } = await import("../lnw.js");
  const { normKunde: NK } = await import("../kunden.js");
  const { gabaritFuerDokument } = await import("../dokument/gabarite.js");
  const kunde = typ === LNW_INFRAGO ? NK({ name: "DB InfraGO AG", lnwTyp: typ })
    : NK({ name: "Beispiel Bahn GmbH", lnwTyp: typ });
  const r = LE({ kunde, periode: LP({ von: "2026-10-05", bis: "2026-10-06" })[0], einsaetze: EINS(), kopf: KOPF });
  const a = await dokumentAblage.entwurfAnlegen({ ...r.entwurf, von: "Frida Muster" });
  expect(a.refus, "la porte range le brouillon").toBeUndefined();
  return { dokumentAblage, dok: a.dokument, gabarit: gabaritFuerDokument(a.dokument), einsaetze: EINS() };
}

const FREI = { von: "Frida Muster", einsaetze: EINS(), empfaenger: LESER, profile: PROFILE };

describe("CHAÎNE · §3.3 — la libération passe la porte, et une correction la retire", () => {
  it("freigeben range la décision avec le PDF contrôlé et son empreinte ; aucun état neuf n'apparaît", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    const r = await dokumentAblage.freigeben(dok.id, { ...FREI, gabarit });
    expect(r.refus).toBeUndefined();
    expect(r.label).toBe("Bereit zur Unterschrift");
    const g = W.dok(dok.id);
    // LA DÉCISION EST DANS LA LISTE DES DÉCISIONS (Wortlaut 266), pas dans un
    // champ à elle : un seul endroit pour un fait.
    expect(g.entscheidungen.map((e) => e.art)).toEqual([O.D_FREIGABE]);
    const f = V.freigabeStand(g);
    expect(f.von).toBe("Frida Muster");
    expect(f.version).toBe(1);
    expect(f.dateiId).toBe(g.ausgabe.dateiId);
    // LES QUATRE VÉRIFICATIONS SONT INSCRITES comme preuves examinées : c'est ce
    // qui distingue « un manager a cliqué » de « un manager a vu, et voici quoi ».
    expect(f.pruefungen).toEqual([...V.FREIGABE_PRUEFUNGEN]);
    // Et un second appel ne libère pas deux fois : il rend la décision qui existe.
    const nochmal = await dokumentAblage.freigeben(dok.id, { ...FREI, gabarit });
    expect(nochmal.refus).toBeUndefined();
    expect(nochmal.unveraendert).toBe(true);
    expect(W.dok(dok.id).entscheidungen.length, "une seconde libération a été écrite").toBe(1);
    // LES SEPT ÉTATS RESTENT LES SEPT : la libération ne déplace pas l'état.
    expect(g.zustand).toBe(dok.zustand);
    expect(O.DOKUMENT_ZUSTAENDE).toContain(g.zustand);
    // L'empreinte est celle des octets du PDF rangé, et PAS un second hachage.
    const { getFile } = await import("../files.js");
    const datei = await getFile(g.ausgabe.dateiId);
    const { sha256VonDatenUrl } = await import("../dokument/empreinte.js");
    expect(g.ausgabe.empreinte).toBe(await sha256VonDatenUrl(datei.data));
    expect(f.empreinte).toBe(g.ausgabe.empreinte);
  });

  // 02.10.2026 · décision de Wilfrid (voir ① plus haut) : la libération passe
  // malgré une Pflichtangabe ouverte, de bout en bout par la porte, et le
  // manque reste sur le document RANGÉ, pas seulement sur celui qu'on a tenu.
  it("une Pflichtangabe ouverte : la libération passe la porte, et le manque reste rangé", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    const mitLuecke = { ...dok, zuErgaenzen: [{ feld: "projektNr", label: "Projekt-Nr.:", pflicht: true, grund: "nicht bekannt" }] };
    await dokumentAblage.speichern(mitLuecke);
    const r = await dokumentAblage.freigeben(dok.id, { ...FREI, gabarit });
    expect(r.refus, "la libération est refusée").toBeUndefined();
    expect(V.istFreigegeben(W.dok(dok.id)), "la version est libérée").toBe(true);
    expect(O.offenePflicht(W.dok(dok.id)).map((o) => o.label), "le manque reste rangé avec le document")
      .toEqual(["Projekt-Nr.:"]);
  });

  it("une correction après la libération la RETIRE, et le Verlauf la nomme", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    expect((await dokumentAblage.freigeben(dok.id, { ...FREI, gabarit })).refus).toBeUndefined();
    expect(V.istFreigegeben(W.dok(dok.id))).toBe(true);
    const k = await dokumentAblage.korrigieren(dok.id, gabarit, {
      aenderungen: [{ art: "zelle", tabelle: "blatt1", zeile: 0, feld: "pause", wert: "45" }],
      von: "Frida Muster",
    });
    expect(k.refus).toBeUndefined();
    expect(k.freigabeZurueckgenommen).not.toBeNull();
    // LE RETRAIT N'EFFACE PAS LA DÉCISION : il en ajoute une. « Une décision ne
    // s'efface pas » — l'histoire reste entière, et c'est la DERNIÈRE des deux
    // qui décide.
    const nach = W.dok(dok.id);
    expect(nach.entscheidungen.map((e) => e.art)).toEqual([O.D_FREIGABE, O.D_FREIGABE_ZURUECK]);
    expect(V.freigabeStand(nach), "la libération a survécu à la correction").toBeNull();
    await journalFertig();
    const verlauf = W.lies("state:eventlog") || [];
    const codes = verlauf.map((v) => v.aktion);
    expect(codes).toContain("ausgangsdokument_freigegeben");
    expect(codes).toContain("ausgangsdokument_freigabe_zurueck");
  });

  it("une Checkliste n'est pas un Leistungsnachweis : la libération du LN ne s'y applique pas", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../dokument/ablage.js");
    const C = await import("../checkliste.js");
    const g = C.checklisteGabarit();
    const a = await dokumentAblage.entwurfAnlegen({
      vorlage: g.id, vorlageVersion: g.version, baustelle: "2026-10-05|0", von: "Frida Muster",
    });
    const r = await dokumentAblage.freigeben(a.dokument.id, { ...FREI, gabarit: g });
    expect(r.refus.code).toBe("kein_leistungsnachweis");
  });
});

describe("CHAÎNE · §3.3 et §6.1 — une version partie ne se réécrit plus : la correction fait la suivante", () => {
  it("versenden fige la version, note l'envoi, et une correction produit v2 sans signature ni libération", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    expect((await dokumentAblage.freigeben(dok.id, { ...FREI, gabarit })).refus).toBeUndefined();
    const s = await dokumentAblage.versenden(dok.id, gabarit, {
      empfaenger: LESER, von: "Frida Muster",
      sammelverantwortlicher: "Berta Muster", einsaetze: EINS(), profile: PROFILE,
    });
    expect(s.refus).toBeUndefined();
    expect(s.sammelverantwortlicher).toMatchObject({ name: "Berta Muster", grund: "schicht" });
    const v1 = W.dok(dok.id);
    expect(v1.verteilt.weg).toBe("app");
    expect(v1.verteilt.dateiId).toBe(v1.ausgabe.dateiId);
    expect(v1.umlauf.map((u) => u.art)).toEqual(["app_gesendet"]);
    expect(v1.sammelverantwortlicher.name).toBe("Berta Muster");

    // LA CORRECTION APRÈS L'ENVOI : elle ne réécrit PAS le papier que la Sakra
    // a déjà sur son téléphone.
    const k = await dokumentAblage.korrigieren(dok.id, gabarit, {
      aenderungen: [{ art: "zelle", tabelle: "blatt1", zeile: 0, feld: "pause", wert: "45" }],
      von: "Frida Muster", grund: "Pause nach Rückmeldung",
    });
    expect(k.refus).toBeUndefined();
    expect(k.neueVersion).toBe(true);
    expect(k.vorgaengerVersion).toBe(1);
    const nachher = W.dok(dok.id);
    // v1 est intacte, cellule par cellule, et son PDF reste rangé.
    expect(nachher.tabellen.blatt1[0].pause, "la version partie a été réécrite").toBe(v1.tabellen.blatt1[0].pause);
    expect(nachher.ausgabe.dateiId).toBe(v1.ausgabe.dateiId);
    // Et sa libération vaut toujours : elle portait sur CE contenu-là, qui n'a
    // pas bougé. Ce n'est pas une version corrigée, c'est la version partie.
    expect(V.istFreigegeben(nachher), "la libération de la version partie a été retirée").toBe(true);
    // v2 porte la correction, et rien de ce qui appartenait à v1.
    const v2 = W.alle().find((x) => x.wurzel === dok.id && x.version === 2);
    expect(v2.tabellen.blatt1[0].pause).toBe("45");
    expect(v2.vorgaenger).toBe(dok.id);
    for (const feld of ["verteilt", "umlauf", "rueckmeldung", "sammelverantwortlicher", "ausgabe"]) {
      expect(v2[feld], `v2 a hérité de ${feld}`).toBeNull();
    }
    expect(v2.entscheidungen, "v2 a hérité des décisions de v1").toEqual([]);
    expect(V.freigabeStand(v2)).toBeNull();
    expect(v2.unterschriften).toEqual([]);
    // Le PDF de v1 est toujours retrouvable TEL QU'IL EST PARTI.
    const { getFile } = await import("../files.js");
    expect((await getFile(v1.ausgabe.dateiId)).data.startsWith("data:application/pdf")).toBe(true);
  });

  // 01.10.2026 . DÉCISION 21-57 n°22 . CE CAS DISAIT L'INVERSE, ET IL AVAIT
  // RAISON DE LE DIRE TANT QUE LE CONCEPT FAISAIT FOI : « un téléchargement est
  // un artefact PARTI : il note son fait et fige la version ». Wilfrid a tranché
  // autrement, et la raison est une mesure d'usage : « un manager qui descend la
  // feuille pour la RELIRE ne pourrait plus la corriger, et sa correction ferait
  // une v2 pour rien. Un fichier descendu sur son propre appareil n'est pas un
  // artefact parti. » L'assertion suit la décision, elle ne s'y ajoute pas : le
  // FAIT reste exigé ici, c'est le FIGEMENT qui disparaît.
  it("un téléchargement note son fait et NE fige PAS la version (décision n°22)", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    expect((await dokumentAblage.exportieren(dok.id, gabarit, { von: "Frida Muster" })).refus).toBeUndefined();
    const r = await dokumentAblage.heruntergeladen(dok.id, { von: "Frida Muster" });
    expect(r.refus).toBeUndefined();
    const g = W.dok(dok.id);
    // LA TRACE RESTE ENTIÈRE : le fait, sa personne, son instant, sa pièce.
    expect(g.umlauf.map((u) => u.art)).toEqual(["heruntergeladen"]);
    expect(g.umlauf[0].dateiId).toBe(g.ausgabe.dateiId);
    // ET LA MARQUE DE DISTRIBUTION N'EST PAS POSÉE : rien n'a quitté la maison.
    expect(g.verteilt, "le téléchargement a posé une marque de distribution").toBeNull();
    // C'EST UN ENVOI QUI FIGE, et le voici : la marque arrive avec `versenden`.
    await dokumentAblage.versenden(dok.id, gabarit, { empfaenger: LESER, von: "Frida Muster" });
    expect(W.dok(dok.id).verteilt.weg, "l'envoi doit poser la marque, lui").toBe("app");
  });

  it("le partage du téléphone est DEMANDÉ, jamais livré", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    await dokumentAblage.exportieren(dok.id, gabarit, { von: "Frida Muster" });
    const r = await dokumentAblage.geteilt(dok.id, { von: "Frida Muster" });
    expect(r.refus).toBeUndefined();
    const g = W.dok(dok.id);
    expect(g.umlauf.map((u) => u.art)).toEqual(["whatsapp_angefragt"]);
    expect(g.verteilt.weg).toBe("teilen");
    await journalFertig();
    const spur = (W.lies("state:eventlog") || []).filter((v) => v.aktion === "ausgangsdokument_gesendet");
    expect(spur.length).toBe(1);
    expect(spur[0].details.weg).toBe("teilen");
    // RIEN ne prétend une remise : le détail du journal le dit par `null`.
    expect(spur[0].details.zustellung).toBeNull();
  });

  it("l'ouverture est idempotente par personne et version — un second appel n'écrit RIEN", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok } = await abgelegt();
    const r1 = await dokumentAblage.geoeffnet(dok.id, { von: "Berta Muster", maId: "ma-berta" });
    expect(r1.wiederholung).toBe(false);
    const vorher = W.lies("state:dokumente");
    const r2 = await dokumentAblage.geoeffnet(dok.id, { von: "Berta Muster", maId: "ma-berta" });
    expect(r2.wiederholung).toBe(true);
    expect(W.lies("state:dokumente"), "le second appel a réécrit le magasin").toEqual(vorher);
    expect(W.dok(dok.id).umlauf.length).toBe(1);
    await journalFertig();
    const spur = (W.lies("state:eventlog") || []).filter((v) => v.aktion === "ausgangsdokument_geoeffnet");
    expect(spur.length, "le journal porte deux ouvertures pour une").toBe(1);
  });
});

describe("CHAÎNE · §3.6 et §6.3 — une seule signature par zone, un seul retour par version", () => {
  it("deux appareils sur la même zone : le second est refusé, avec la version et l'heure", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt();
    const geste = (ereignisId) => dokumentAblage.unterschreiben(dok.id, gabarit, {
      zone: "sakra", bild: STRICH, person: BERTA, einsaetze, ereignisId, zeit: JETZT,
    });
    expect((await geste("ev-1")).refus).toBeUndefined();
    const zweite = await geste("ev-2");
    expect(zweite.refus.code).toBe("zone_schon_unterschrieben");
    expect(zweite.refus.version).toBe(1);
    expect(zweite.refus.name).toBe("Berta Muster");
    // Le MÊME identifiant d'événement rend le même événement, sans écrire.
    const nochmal = await geste("ev-1");
    expect(nochmal.refus, "le nouvel essai est refusé au lieu de rendre son événement").toBeUndefined();
    expect(nochmal.wiederholung).toBe(true);
  });

  it("une révision périmée demande une nouvelle lecture", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt();
    const rev = await dokumentAblage.revision();
    expect(rev, "le magasin ne rend pas sa révision").not.toBeNull();
    // Quelqu'un d'autre écrit entre la lecture de l'écran et son geste.
    await dokumentAblage.korrigieren(dok.id, gabarit, {
      aenderungen: [{ art: "zelle", tabelle: "blatt1", zeile: 0, feld: "bemerkungen", wert: "Aufbau" }],
      von: "Frida Muster",
    });
    const r = await dokumentAblage.unterschreiben(dok.id, gabarit, {
      zone: "sakra", bild: STRICH, person: BERTA, einsaetze, ereignisId: "ev-1", zeit: JETZT, revision: rev,
    });
    expect(r.refus.code).toBe("revision_kollision");
    expect(r.refus.erwartet).toBe(rev.v);
    expect(r.refus.aktuell).toBeGreaterThan(rev.v);
    // Relue, la révision laisse passer.
    const frisch = await dokumentAblage.revision();
    const ok = await dokumentAblage.unterschreiben(dok.id, gabarit, {
      zone: "sakra", bild: STRICH, person: BERTA, einsaetze, ereignisId: "ev-1", zeit: JETZT, revision: frisch,
    });
    expect(ok.refus).toBeUndefined();
  });

  it("chaque signature porte l'empreinte du PDF LIBÉRÉ, l'heure de réception, et son identifiant", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt();
    const f = await dokumentAblage.freigeben(dok.id, { ...FREI, gabarit });
    expect(f.refus).toBeUndefined();
    const r = await dokumentAblage.unterschreiben(dok.id, gabarit, {
      zone: "sakra", bild: STRICH, person: BERTA, einsaetze, ereignisId: "ev-1", zeit: JETZT,
    });
    expect(r.refus).toBeUndefined();
    const u = W.dok(dok.id).unterschriften[0];
    expect(u.ereignisId).toBe("ev-1");
    expect(u.zeit).toBe(JETZT);
    expect(u.empfangAm, "l'heure de réception manque").toBeTruthy();
    expect(u.empfangAm).not.toBe(u.zeit);
    // Celle du PDF que la personne a VU, pas un second hachage.
    expect(u.inhaltEmpreinte).toBe(f.freigabe.empreinte);
    // Le journal porte les trois preuves, et PAS le trait.
    await journalFertig();
    const spur = (W.lies("state:eventlog") || []).find((v) => v.aktion === "ausgangsdokument_unterschrieben");
    expect(spur.details).toMatchObject({ ereignisId: "ev-1", zeit: JETZT, inhaltEmpreinte: f.freigabe.empreinte });
    expect(JSON.stringify(spur), "le trait est entré dans le journal").not.toContain("data:image/");
  });

  it("le retour au manager est UNIQUE par version, et un nouvel essai le retrouve", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt();
    const signiere = (zone, opt = {}) => dokumentAblage.unterschreiben(dok.id, gabarit, {
      zone, bild: STRICH, person: BERTA, einsaetze, zeit: JETZT, ...opt,
    });
    expect((await signiere("sakra", { ereignisId: "ev-1" })).refus).toBeUndefined();
    const letzte = await signiere("auftraggeber", { ereignisId: "ev-2", kundenName: KUNDE_NAME });
    expect(letzte.refus).toBeUndefined();
    expect(letzte.vollstaendig).toBe(true);
    // Le retour est parti SEUL, et il est rangé sur la version.
    expect(letzte.rueckmeldung.wiederholung).toBe(false);
    const g1 = W.dok(dok.id);
    expect(g1.rueckmeldung.version).toBe(1);
    expect(g1.rueckmeldung.unterschriften).toBe(2);
    const lots = GLOCKE.lots.length;
    // Le geste explicite du receveur, après le retour automatique : il RETROUVE
    // le retour, il n'en crée pas un second.
    const nochmal = await dokumentAblage.anManagerZurueck(dok.id, gabarit, { von: "Berta Muster" });
    expect(nochmal.refus).toBeUndefined();
    expect(nochmal.wiederholung).toBe(true);
    expect(nochmal.gemeldet).toBe(0);
    expect(nochmal.dateiId).toBe(g1.rueckmeldung.dateiId);
    expect(GLOCKE.lots.length, "une seconde réception a sonné").toBe(lots);
    expect(W.dok(dok.id).rueckmeldung.dateiId).toBe(g1.rueckmeldung.dateiId);
  });

  it("le retour DÉCLARE les obligations manuscrites encore ouvertes, dans la fiche et dans la cloche", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt(LNW_FWD);
    expect((await dokumentAblage.unterschreiben(dok.id, gabarit, {
      zone: "auftraggeber", bild: STRICH, person: BERTA, einsaetze, zeit: JETZT,
      kundenName: KUNDE_NAME, ereignisId: "ev-1",
    })).refus).toBeUndefined();
    const letzte = await dokumentAblage.unterschreiben(dok.id, gabarit, {
      zone: "vorgesetzter", bild: STRICH, person: FRIDA, einsaetze, zeit: JETZT, ereignisId: "ev-2",
    });
    expect(letzte.refus).toBeUndefined();
    expect(letzte.vollstaendig, "le digital complet n'a pas déclenché le retour").toBe(true);
    // Le digital est complet, le DOSSIER non — et le retour le dit.
    expect(letzte.stand.dossierVollstaendig).toBe(false);
    expect(letzte.rueckmeldung.papierOffen.length).toBe(2);
    expect(W.dok(dok.id).rueckmeldung.papierOffen.length).toBe(2);
    const cloche = GLOCKE.lots.flat().find((n) => n.typ === "dokument_unterschrieben_zurueck");
    expect(cloche, "aucune cloche n'est partie chez le manager").toBeTruthy();
    expect(cloche.text).toContain("Noch von Hand zu unterschreiben");
    expect(cloche.ziel).toEqual({ view: "ln" });
  });

  it("un scan de v1 qui arrive quand v2 circule rejoint v1, et ne valide pas v2", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    // v1 part, puis une correction fait v2.
    await dokumentAblage.versenden(dok.id, gabarit, { empfaenger: LESER, von: "Frida Muster" });
    const k = await dokumentAblage.korrigieren(dok.id, gabarit, {
      aenderungen: [{ art: "zelle", tabelle: "blatt1", zeile: 0, feld: "pause", wert: "45" }],
      von: "Frida Muster",
    });
    expect(k.neueVersion).toBe(true);
    const v2 = k.dokument;
    // La pièce papier déposée porte la version 1 : elle rejoint v1.
    const datei = { name: "scan-v1.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" };
    const auf1 = await dokumentAblage.rueckgabe(dok.id, { datei, woche: "2026-W41", version: 1, von: "Berta Muster" });
    expect(auf1.refus).toBeUndefined();
    expect(W.dok(dok.id).rueckgabe.version).toBe(1);
    expect(W.dok(dok.id).zustand).toBe("zurück erhalten");
    // Et v2 n'est pas validée par elle : sa pièce est toujours absente.
    expect(W.dok(v2.id).rueckgabe, "le scan de v1 a validé v2").toBeNull();
    // Déposer la MÊME pièce sur v2 en la déclarant version 1 est refusé.
    const falsch = await dokumentAblage.rueckgabe(v2.id, { datei, woche: "2026-W41", version: 1, von: "Berta Muster" });
    expect(falsch.refus.code).toBe("kein_uebergang");
  });
});

describe("CHAÎNE · §3.2, §3.4 et §3.5 — la demande de correction et le responsable de collecte", () => {
  it("la demande ne réécrit AUCUNE cellule, et elle nomme son auteur, son heure et son motif", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    const vorher = JSON.stringify(W.dok(dok.id).tabellen);
    const r = await dokumentAblage.korrekturAnfordern(dok.id, { gabarit,
      von: "Berta Muster", art: "feld", grund: "Die Pause am Montag stimmt nicht",
      zellen: [{ tabelle: "blatt1", zeile: 0, feld: "pause" }],
    });
    expect(r.refus).toBeUndefined();
    expect(r.aufgabe).toBe(true);
    const g = W.dok(dok.id);
    expect(JSON.stringify(g.tabellen), "une cellule a été réécrite par une demande").toBe(vorher);
    expect(g.entscheidungen.map((e) => e.art)).toEqual([O.D_KORREKTUR]);
    const alle = V.korrekturAnfragen(g);
    expect(alle.length).toBe(1);
    expect(alle[0]).toMatchObject({
      art: "feld", von: "Berta Muster", version: 1, grund: "Die Pause am Montag stimmt nicht",
    });
    expect(alle[0].zellen).toEqual([{ tabelle: "blatt1", zeile: 0, feld: "pause" }]);
    await journalFertig();
    const spur = (W.lies("state:eventlog") || []).find((v) => v.aktion === "ausgangsdokument_korrektur_angefordert");
    expect(spur.details).toMatchObject({ art: "feld", wer: "Berta Muster", aufgabe: true });
  });

  it("sans motif, sans personne, ou sur une cellule qui n'existe pas : trois refus nommés", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    expect((await dokumentAblage.korrekturAnfordern(dok.id, { gabarit, von: "Berta Muster", grund: "" })).refus.code)
      .toBe("ohne_genannten_mangel");
    // Un LIBELLÉ DE PROFIL n'est pas quelqu'un (n°159) : la porte le refuse.
    expect((await dokumentAblage.korrekturAnfordern(dok.id, { gabarit, von: "Einsatzleitung", grund: "x" })).refus.code)
      .toBe("ohne_person");
    expect((await dokumentAblage.korrekturAnfordern(dok.id, { gabarit,
      von: "Berta Muster", grund: "x", zellen: [{ tabelle: "blatt9", zeile: 0, feld: "pause" }],
    })).refus.code).toBe("unbekannte_tabelle");
    expect((await dokumentAblage.korrekturAnfordern(dok.id, { gabarit,
      von: "Berta Muster", grund: "x", zellen: [{ tabelle: "blatt1", zeile: 0, feld: "gibtesnicht" }],
    })).refus.code).toBe("unbekannte_spalte");
  });

  it("le choix du papier est tracé et n'ouvre AUCUNE tâche de correction", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    const r = await dokumentAblage.korrekturAnfordern(dok.id, { gabarit,
      von: KUNDE_NAME, art: "papier", grund: "Der Bauüberwacher unterschreibt auf Papier",
    });
    expect(r.refus).toBeUndefined();
    expect(r.aufgabe).toBe(false);
    const g = W.dok(dok.id);
    const offen = V.korrekturAnfragenOffen(g);
    expect(offen, "le choix du papier est devenu une tâche").toEqual([]);
    // Et ce n'est pas un refus de la prestation.
    expect(V.korrekturAnfragen(g)[0].keineLeistungsablehnung).toBe(true);
    expect(g.zustand, "le choix du papier a refusé le document").not.toBe("abgelehnt");
  });

  it("sans personne admissible, l'envoi refuse « Zuständige Person fehlt » et ne sonne chez personne", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    const lots = GLOCKE.lots.length;
    const r = await dokumentAblage.versenden(dok.id, gabarit, {
      empfaenger: LESER, von: "Frida Muster",
      sammelverantwortlicher: "Berta Muster", einsaetze: [], profile: [],
    });
    expect(r.refus.code).toBe("zustaendige_person_fehlt");
    expect(r.refus.papierweg, "le refus ne propose pas le papier").toBe(true);
    expect(GLOCKE.lots.length, "une cloche est partie malgré le refus").toBe(lots);
  });

  it("un lecteur qui n'est pas admissible ne devient pas responsable par sa réception", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit } = await abgelegt();
    const r = await dokumentAblage.versenden(dok.id, gabarit, {
      empfaenger: [...LESER, { name: "Cem Muster", maId: "ma-cem", an: "ma:ma-cem", tel: "", funktionen: [], grund: "team", schichten: 1 }],
      von: "Frida Muster", sammelverantwortlicher: "Cem Muster", einsaetze: EINS(), profile: PROFILE,
    });
    expect(r.refus.code).toBe("sammelverantwortlicher_nicht_berechtigt");
    expect(r.refus.kandidaten).toEqual(["Berta Muster"]);
  });
});

// ============================================================
//  RENDU — DokumentAnsicht, par react-dom/server.
// ============================================================
/** La balise `<button>` qui porte ce `data-testid`, pour juger son état sans
 *  dépendre de l'ORDRE des attributs que React écrit (le premier jet de ce banc
 *  cherchait `disabled` APRÈS `data-testid`, et React l'écrit avant). */
const knopf = (html, testid) => {
  const i = html.indexOf(`data-testid="${testid}"`);
  if (i < 0) return null;
  const start = html.lastIndexOf("<button", i);
  return start < 0 ? null : html.slice(start, html.indexOf(">", i) + 1);
};

describe("RENDU · DokumentAnsicht — le bouton, ses motifs, les pastilles et la synthèse", () => {
  const peins = async (props) => {
    const mod = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    return renderToStaticMarkup(createElement(mod.default, props));
  };
  const basis = (dok, gabarit, extra = {}) => ({
    dokument: O.normDokument(dok), gabarit, kette: [], darfSchreiben: true, darfSenden: true,
    akteur: "Frida Muster", einsaetze: EINS(), empfaenger: LESER, profile: PROFILE,
    onFreigeben: () => ({ freigabe: {} }), onKorrigieren: () => ({ geaendert: 1 }),
    onKorrekturAnfordern: () => ({ anfrage: {} }),
    onAppSenden: () => ({ gesendet: 1 }), onTeilen: () => ({ art: "geteilt" }),
    ...extra,
  });

  // 02.10.2026 · décision de Wilfrid : une Pflichtangabe ouverte ne grise plus
  // le bouton. La garantie S38 (« un bouton grisé dit pourquoi ») n'est pas
  // perdue pour autant : elle est tenue ci-dessous par une vérification qui
  // refuse ENCORE, une ligne de travail sans fonction du modèle.
  it("une Pflichtangabe ouverte ne grise plus le bouton de libération", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const mitLuecke = { ...dok, zuErgaenzen: [{ feld: "projektNr", label: "Projekt-Nr.:", pflicht: true, grund: "nicht bekannt" }] };
    const html = await peins(basis(mitLuecke, gabarit));
    expect(html).toContain('data-anker="dokument.freigeben"');
    expect(knopf(html, "dka-freigeben"), "le manque grise encore le bouton").not.toContain("disabled");
  });

  it("le bouton de libération est grisé AVEC le motif de la vérification qui refuse encore (S38)", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const t = dok.tabellen.blatt1.slice();
    const i = t.findIndex((z) => z && z.leer !== true && z.name);
    t[i] = { ...t[i], taetigkeit: "" };
    const ohne = { ...dok, tabellen: { ...dok.tabellen, blatt1: t } };
    const nein = V.freigabePflichtPruefen(ohne, gabarit);
    expect(nein && nein.code, "TÉMOIN : cette feuille refuse bien encore").toBe("freigabe_funktion_ohne_zuordnung");
    const html = await peins(basis(ohne, gabarit));
    expect(knopf(html, "dka-freigeben"), "le bouton de libération n'est pas grisé").toContain("disabled");
  });

  it("les quatre vérifications passées : le bouton est pressable et dit ce qu'il vérifie", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const html = await peins(basis(dok, gabarit));
    expect(knopf(html, "dka-freigeben"), "le bouton de libération reste grisé").not.toContain("disabled");
    expect(html).toContain("Geprüft werden:");
    // PAS DE COCHE sur cet écran : il ne coche aucune case.
    expect(html).not.toMatch(/[☑☒✔]/);
  });

  it("une version libérée porte « Bereit zur Unterschrift » dans SA pastille, et le bouton disparaît", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const html = await peins(basis(mitDec(dok, freigabeDec()), gabarit));
    expect(html).toContain('data-testid="dka-freigabe"');
    expect(html).toContain("Bereit zur Unterschrift");
    expect(html, "le bouton de libération est resté sur une version libérée")
      .not.toContain('data-testid="dka-freigeben"');
  });

  it("la synthèse à l'ouverture porte ses quatre lignes, et deux savent dire « non mesuré »", async () => {
    const { gabarit, dok } = lnw(LNW_FWD);
    const html = await peins(basis(dok, gabarit, { einsaetze: null }));
    expect(html).toContain('data-testid="dka-synthese"');
    for (const t of ["dka-synthese-pflicht", "dka-synthese-funktion", "dka-synthese-feldmeldung", "dka-synthese-zonen"]) {
      expect(html, t).toContain(`data-testid="${t}"`);
    }
    // Les obligations manuscrites du FWD sont NOMMÉES.
    expect(html).toContain("Von Hand noch offen");
    expect(html).toContain("Unterschrift Mitarbeiter");
    // Les écarts du terrain n'ont pas été relevés : « non mesuré », pas zéro.
    expect(html).toContain("nicht gemessen");
  });

  it("les cinq dimensions et la phrase de synthèse sont peintes, et « nicht gemessen » n'est jamais vert", async () => {
    const { gabarit, dok } = lnw(LNW_FWD);
    const r = signe(dok, gabarit, "auftraggeber", BERTA, { kundenName: KUNDE_NAME });
    const html = await peins(basis(r.dokument, gabarit));
    expect(html).toContain('data-testid="dka-dimensionen"');
    for (const k of V.DIMENSIONEN) expect(html, k).toContain(`data-dimension="${k}"`);
    // La phrase du concept, traduite morceau par morceau.
    expect(html).toContain("Kunde unterschrieben");
    expect(html).toContain("interne Kontrolle fehlt");
    expect(html).toContain('data-testid="dka-naechste-aktion"');
    // Une situation non mesurée porte la pastille neutre, jamais la verte.
    expect(html).toMatch(/data-lage="nicht_gemessen"[\s\S]{0,160}wchip slate/);
  });

  it("les quatre faits de circulation sont peints, et celui qui n'a pas été observé le dit", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const mit = O.normDokument({
      ...dok,
      umlauf: [V.umlaufEintrag({ art: V.UMLAUF_ART.GESENDET, am: JETZT, von: "Frida Muster", version: 1, anzahl: 1 })],
    });
    const html = await peins(basis(mit, gabarit));
    expect(html).toContain('data-testid="dka-umlauf"');
    for (const art of Object.values(V.UMLAUF_ART)) expect(html, art).toContain(`data-umlauf="${art}"`);
    expect(html).toContain("nicht beobachtet");
    expect(html).toContain("Ein angefragtes Teilen belegt keine Zustellung");
  });

  it("les demandes de correction reçues sont peintes, et le choix du papier porte SA phrase", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const mit = mitDec(dok,
      anfrageDec({ art: "feld" }),
      anfrageDec({ art: "papier", von: KUNDE_NAME, grund: "Auf Papier" }));
    const html = await peins(basis(mit, gabarit));
    expect(html).toContain('data-testid="dka-korrekturanfragen"');
    expect(html).toContain('data-art="feld"');
    expect(html).toContain('data-art="papier"');
    expect(html).toContain("Entscheidung des Managers offen");
    expect(html).toContain("Kein Leistungsabbruch");
  });

  it("le responsable de collecte est choisi à part des lecteurs, sans présélection ; sans candidat, le papier est proposé", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const mit = await peins(basis(dok, gabarit, {
      sammelKandidaten: V.sammelKandidaten(EINS(), gabarit, { profile: PROFILE }),
    }));
    expect(mit).toContain('data-anker="dokument.sammelverantwortlicher"');
    expect(mit).toContain("Noch nicht gewählt");
    expect(mit).toContain("Berta Muster");
    expect(mit).toContain("Das PDF zu erhalten gibt kein Recht zu unterschreiben");
    const ohne = await peins(basis(dok, gabarit, { sammelKandidaten: [] }));
    expect(ohne).toContain('data-testid="dka-sammel-fehlt"');
    expect(ohne).toContain("Zuständige Person fehlt");
    // Pas lu du tout : la phrase est AUTRE.
    const nie = await peins(basis(dok, gabarit, { sammelKandidaten: null }));
    expect(nie).toContain("Die zuständigen Personen wurden nicht gelesen");
  });

  it("une version distribuée le DIT, et une obligation manuscrite ouverte aussi", async () => {
    const { gabarit, dok } = lnw(LNW_FWD);
    let r = signe(dok, gabarit, "auftraggeber", BERTA, { kundenName: KUNDE_NAME });
    r = signe(r.dokument, gabarit, "vorgesetzter", FRIDA);
    const mit = O.normDokument({
      ...r.dokument,
      verteilt: V.verteiltEintrag({ am: JETZT, von: "Frida Muster", dateiId: "dokp-1", weg: "app" }),
    });
    const html = await peins(basis(mit, gabarit));
    expect(html).toContain('data-testid="dka-verteilt"');
    expect(html).toContain('data-testid="dka-papier-offen"');
    expect(html).toContain("Handschriftliche Pflicht offen");
  });

  it("chaque ancre peinte par cet écran appartient au registre des écrans", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const html = await peins(basis(dok, gabarit, {
      sammelKandidaten: V.sammelKandidaten(EINS(), gabarit, { profile: PROFILE }),
      onZurueckAnManager: () => ({ gemeldet: 1 }),
      onAnsehen: () => ({ anzahl: 1, seiten: [] }),
      onHerunterladen: () => ({ plan: null }), onDrucken: () => ({}),
    }));
    const { default: register } = await import("../../diagnose/schirme-nach-abbildung.json", { with: { type: "json" } });
    const schirm = register.schirme.find((s) => s.titel === "Dokument-Ansicht");
    expect(schirm, "l'écran Dokument-Ansicht a disparu du registre").toBeTruthy();
    // UNE ANCRE APPARTIENT AU REGISTRE, PAS FORCÉMENT À LA LISTE DE CET ÉCRAN.
    // `dokument.bearbeiten` est la PORTE de l'écran `lnw-bearbeiten`, et le
    // registre la range là-bas exprès : « une ancre d'écran ne sert jamais aussi
    // d'ancre de porte ». La chercher dans la seule liste de Dokument-Ansicht
    // ferait rougir le banc sur une règle de la maison.
    const bekannt = new Set(register.schirme.flatMap((x) => [
      ...(Array.isArray(x.anker) ? x.anker : []),
      ...(Array.isArray(x.tueren) ? x.tueren.flatMap((t) => (Array.isArray(t.anker) ? t.anker : [])) : []),
    ]));
    const eigene = new Set(schirm.anker);
    const gemalt = [...html.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]);
    const unbekannt = [...new Set(gemalt)].filter((a) => !bekannt.has(a));
    expect(unbekannt, `ancres hors registre : ${unbekannt.join(", ")}`).toEqual([]);
    // Et les sept ancres du palier 2 sont bien au registre.
    for (const a of ["dokument.freigeben", "dokument.korrektur-anfordern", "dokument.dimensionen",
      "dokument.synthese", "dokument.umlauf", "dokument.korrekturanfragen",
      "dokument.sammelverantwortlicher"]) {
      expect(eigene.has(a), `${a} manque à la liste de cet écran`).toBe(true);
    }
  });
});
