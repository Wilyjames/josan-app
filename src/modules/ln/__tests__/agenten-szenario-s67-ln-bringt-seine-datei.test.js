// ============================================================
//  AGENT S67 · 05.09.2026 — « DER LN, DER SEINE DATEI MITBRINGT ».
//
//  SCÉNARIO (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md § S67) : le LN de
//  P-4103 arrive avec sa photo ; le LN-Manager la compare aux Ist-Zeiten,
//  PUIS accepte ; l'acceptation coche `LN ✓` et fait sortir la Baustelle
//  de « ohne LN ».
//
//  MESURÉ À L'ÉCRAN LE 05.09 (rendu 67.json, voie (c) — le LN-Manager
//  dépose lui-même le fichier, Wortlaut §92) : le fichier est CONFIRMÉ
//  arrivé par deux portes indépendantes (Datencenter · Baustellen-Postfach),
//  mais la carte de la Box n'a pas été vue basculer sur son panneau
//  « 🗓 Vorschlag Leistungszeitraum / ✓ Vorschlag akzeptieren » dans le
//  délai d'attente de la sonde (2 s fixes après `uploadFile`). Les deux
//  cellules « LN ✓ » et « compteur OHNE LN −1 » sont donc restées NON LUES.
//
//  CE BANC LIT CE QUE LA SONDE N'A PAS PU LIRE, par les PORTES RÉELLES
//  (`lnManagementRepository.lnHochladen` / `.boxAkzeptieren`) et les
//  LECTEURS RÉELS de l'écran (`lnBaustellenboxen`, `lnManagementListe`,
//  `mgmtBilanz`, `boxenBilanz`) — jamais une lecture du code.
//
//  IL GARDE AUSSI LA LOI QUE LA NUIT DU 05.09 A REMISE D'APLOMB dans
//  `ln/hooks.js` (`gleicheBaustellenLnRec`) : LE DÉPÔT N'EST PAS LA
//  PRÜFUNG. Tant que l'upload posait lui-même le haken `days[d].ln = "X"`,
//  `boxStatus` (`alleGecoched`) rendait `akzeptiert` À L'INSTANT DU DÉPÔT :
//  `needsLn` tombait, et les DEUX panneaux de la carte — tous deux gardés
//  par `box.needsLn` — disparaissaient. Le LN était ACCEPTÉ sans qu'aucun
//  LN-Manager ne l'ait ouvert ni comparé aux Ist-Zeiten : le contraire de
//  `logic.js` l.122 (« 'hochgeladen' → 'eingereicht' (attend la Prüfung) »),
//  du n°61 et du récit S67 (15 h 05 : Ralf compare, PUIS accepte).
//  L'étage ⑤ nomme cet état comme INTERDIT, avec le lecteur réel.
//
//  Sol : aucun. Le banc ne travaille qu'en mémoire (`setDemo(true)`, MEM).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { lnKey } from "../logic.js";
import {
  lnBaustellenboxen, lnManagementListe, mgmtBilanz, boxenBilanz,
  boxKey, boxenGleicherBaustelle,
} from "../management.js";
import { lnManagementRepository, verlaufListe } from "../managementRepository.js";
import { LN_KEY } from "../repository.js";

// Le vendredi 25.09.2026 du récit, dans sa semaine.
const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21);
const FR = 4;                                   // vendredi 25.09
const TITEL = "P-KETTE-4103 Frankfurt Ost Gleis 7";
const ANR = "A-KETTE-4103";
const FILE_ID = "f-kette-s67";
const FNAME = "LN_P-KETTE-4103_2026-09-25.jpg";
const AKTEUR = "P-KETTE Ralf (LN-Management)";

const mkPers = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Deux Baustellenboxen du MÊME chantier (même nom, même A-Nummer) sur le
 *  même vendredi : la box source et sa sœur — le groupe du Wortlaut 24.07. */
function mkWeek() {
  const mk = (sakra) => {
    const b = emptyBlock();
    b.titles[FR] = TITEL;
    b.days[FR] = { ...b.days[FR], uhrzeit: "06:00-14:00", kunde: "InfraGo", anr: ANR };
    b.pers = [mkPers()];
    b.pers[0].perDay[FR] = { funktion: "150 SA", gemeldet: sakra, abgerechnet: "", auto: "" };
    return b;
  };
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [mk("P-KETTE Dorian"), mk("P-KETTE Marek")] };
}

const SD = { mitarbeiter: [
  { id: "p-kette-dorian", name: "P-KETTE Dorian", sprache: "de" },
  { id: "p-kette-marek", name: "P-KETTE Marek", sprache: "pl" },
] };

const lnLesen = () => sGet(LN_KEY, {});
const boxen = (week, ln) => lnBaustellenboxen(week, ln, SD);
const box0 = (week, ln) => boxen(week, ln).find((b) => b.bi === 0);
const box1 = (week, ln) => boxen(week, ln).find((b) => b.bi === 1);

/** LA CONDITION EXACTE DE L'ÉCRAN (LnManagementView.jsx l.325) : la carte ne
 *  montre son panneau « Vorschlag Leistungszeitraum / ✓ Vorschlag akzeptieren »
 *  que si la box a reçu un fichier. On lit la MÊME règle, jamais une copie. */
const hatUpload = (box) => (box.tage || []).some((t) => ["eingereicht", "abgelehnt"].includes(t.lnStatus));
/** Panneau 1 : « ⏳ Wartet auf den Leistungsnachweis des Sakra ». */
const zeigtWartepanel = (box) => !!box.needsLn && !hatUpload(box);
/** Panneau 2 : celui qui porte « ✓ Vorschlag akzeptieren ». */
const zeigtAkzeptPanel = (box) => !!box.needsLn && hatUpload(box);

/** Le geste que le hook (`boxAkzeptieren`) confie à `updateWeek` : le haken
 *  LN sur chaque jour zählend du Zeitraum. On l'applique tel quel. */
const hakenSetzen = (week, bi, tage) => {
  tage.forEach((d) => { week.blocks[bi].days[d].ln = "X"; });
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ------------------------------------------------------------
//  ÉTAGE 1 — LE SOL : la Box attend son Nachweis.
// ------------------------------------------------------------
describe("S67 · ① le sol — une Baustellenbox sans LN", () => {
  it("la box est « ohne LN » et sa carte montre le panneau d'attente", () => {
    const w = mkWeek();
    const b = box0(w, {});
    expect(b.title).toBe(TITEL);
    expect(b.zaehlendTage).toEqual([FR]);
    expect(b.lnStatus).toBe("angefordert");
    expect(b.needsLn).toBe(true);
    expect(hatUpload(b)).toBe(false);
    expect(zeigtWartepanel(b)).toBe(true);
    expect(zeigtAkzeptPanel(b)).toBe(false);
  });

  it("les deux compteurs de l'écran partent à 2 — celui des boxes et celui des Schichten", () => {
    const w = mkWeek();
    expect(boxenBilanz(boxen(w, {})).ohneLn).toBe(2);
    expect(mgmtBilanz(lnManagementListe(w, {}, SD)).ohneLn).toBe(2);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — LE DÉPÔT (source (c), Wortlaut §92) : LA CELLULE NON LUE.
// ------------------------------------------------------------
describe("S67 · ② le LN apporte sa datei — la carte bascule sur « Vorschlag akzeptieren »", () => {
  it("⭐ après la porte `lnHochladen`, la box lit « eingereicht » et sa carte OFFRE l'acceptation", async () => {
    const w = mkWeek();
    await lnManagementRepository.lnHochladen({
      key: lnKey(TAG, 0, FR), fileId: FILE_ID, fname: FNAME, akteur: AKTEUR,
      baustelle: TITEL, von: "2026-09-25", bis: "2026-09-25", tage: [FR],
    });
    const ln = await lnLesen();
    const b = box0(w, ln);
    expect(b.lnStatus).toBe("eingereicht");
    expect(b.quelle).toBe("ln_manager");
    // C'est la cellule que la sonde n'a pas pu lire : le panneau d'attente
    // s'efface, celui qui porte « ✓ Vorschlag akzeptieren » s'affiche.
    expect(hatUpload(b)).toBe(true);
    expect(zeigtWartepanel(b)).toBe(false);
    expect(zeigtAkzeptPanel(b)).toBe(true);
  });

  it("le fichier déposé est NOMMÉ sur la carte (fileId + fname), et rattaché à SON chantier", async () => {
    const w = mkWeek();
    await lnManagementRepository.lnHochladen({
      key: lnKey(TAG, 0, FR), fileId: FILE_ID, fname: FNAME, akteur: AKTEUR,
      baustelle: TITEL, von: "2026-09-25", bis: "2026-09-25", tage: [FR],
    });
    const ln = await lnLesen();
    const tag = lnManagementListe(w, ln, SD).find((e) => e.bi === 0 && e.d === FR);
    expect(tag.fileId).toBe(FILE_ID);
    expect(tag.fname).toBe(FNAME);
    expect(tag.verdachtFalschZugeordnet).toBe(false);
  });

  it("⭐ LE DÉPÔT N'EST PAS LA PRÜFUNG : rien n'est accepté, rien n'est décompté", async () => {
    const w = mkWeek();
    await lnManagementRepository.lnHochladen({
      key: lnKey(TAG, 0, FR), fileId: FILE_ID, fname: FNAME, akteur: AKTEUR,
      baustelle: TITEL, von: "2026-09-25", bis: "2026-09-25", tage: [FR],
    });
    const ln = await lnLesen();
    // Aucun haken posé par le dépôt (le plan n'a pas bougé).
    expect(w.blocks[0].days[FR].ln).toBe("");
    expect(box0(w, ln).needsLn).toBe(true);
    expect(boxenBilanz(boxen(w, ln)).ohneLn).toBe(2);
    // Le LN reçu compte comme « à prüfen », pas comme « complet ».
    expect(mgmtBilanz(lnManagementListe(w, ln, SD)).zuPruefen).toBe(1);
    expect(mgmtBilanz(lnManagementListe(w, ln, SD)).ohneLn).toBe(2);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 3 — LE GROUPE (Wortlaut 24.07) : même nom + même A-Nummer.
// ------------------------------------------------------------
describe("S67 · ③ les Baustellen sœurs reçoivent LE MÊME LN — et l'attendent, elles aussi", () => {
  it("le groupe est trouvé sur les DEUX critères (nom ET A-Nummer)", () => {
    const w = mkWeek();
    const src = box0(w, {});
    const treffer = boxenGleicherBaustelle([w], {}, SD,
      { titel: src.title, anr: ANR, von: src.von, bis: src.bis });
    expect(treffer.map((t) => t.bi).sort()).toEqual([0, 1]);
    expect(treffer.every((t) => t.vollGedeckt)).toBe(true);
  });

  it("⭐ la sœur reçoit le MÊME fichier et lit « eingereicht » — jamais « akzeptiert »", async () => {
    const w = mkWeek();
    // Ce que fait `gleicheBaustellenLnRec` : le MÊME rec sur la box sœur.
    for (const bi of [0, 1]) {
      await lnManagementRepository.lnHochladen({
        key: lnKey(TAG, bi, FR), fileId: FILE_ID, fname: FNAME, akteur: AKTEUR,
        baustelle: TITEL, von: "2026-09-25", bis: "2026-09-25", tage: [FR],
      });
    }
    const ln = await lnLesen();
    const s = box1(w, ln);
    expect(s.lnStatus).toBe("eingereicht");
    expect(s.needsLn).toBe(true);
    expect(zeigtAkzeptPanel(s)).toBe(true);
    expect((s.tage.find((t) => t.d === FR) || {}).lnStatus).toBe("eingereicht");
    // Même octet : le fichier est partagé, pas dupliqué.
    expect(ln[lnKey(TAG, 1, FR)].fileId).toBe(FILE_ID);
    // Et aucune des deux n'est sortie de « ohne LN » sans Prüfung.
    expect(boxenBilanz(boxen(w, ln)).ohneLn).toBe(2);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 4 — L'ACCEPTATION : « LN ✓ » et le compteur qui descend.
// ------------------------------------------------------------
describe("S67 · ④ Ralf accepte — LN ✓ posé, « OHNE LN » décompté", () => {
  const deposerUndAkzeptieren = async (w) => {
    await lnManagementRepository.lnHochladen({
      key: lnKey(TAG, 0, FR), fileId: FILE_ID, fname: FNAME, akteur: AKTEUR,
      baustelle: TITEL, von: "2026-09-25", bis: "2026-09-25", tage: [FR],
    });
    const src = box0(w, await lnLesen());
    // Le hook pose le haken (updateWeek) PUIS appelle la porte.
    hakenSetzen(w, 0, src.vorschlag.tage);
    await lnManagementRepository.boxAkzeptieren({
      tag: TAG, bi: 0, von: "2026-09-25", bis: "2026-09-25",
      vonD: src.vonD, bisD: src.bisD, tage: src.vorschlag.tage,
      baustelle: TITEL, akteur: AKTEUR, lnId: null,
    });
    return lnLesen();
  };

  it("⭐ la box passe « akzeptiert », le haken LN est posé sur tout le Zeitraum", async () => {
    const w = mkWeek();
    const ln = await deposerUndAkzeptieren(w);
    const b = box0(w, ln);
    expect(b.lnStatus).toBe("akzeptiert");
    expect(b.needsLn).toBe(false);
    expect(b.bestaetigt).toBe(true);
    expect(w.blocks[0].days[FR].ln).toBe("X");
    expect(ln[boxKey(TAG, 0)].bestaetigt).toBe(true);
    expect(ln[boxKey(TAG, 0)].tage).toEqual([FR]);
    // Plus aucun panneau à traiter sur cette carte.
    expect(zeigtWartepanel(b)).toBe(false);
    expect(zeigtAkzeptPanel(b)).toBe(false);
  });

  it("⭐ le compteur « OHNE LN » de l'écran descend de 1 — et SEULEMENT de 1", async () => {
    const w = mkWeek();
    const ln = await deposerUndAkzeptieren(w);
    expect(boxenBilanz(boxen(w, ln)).ohneLn).toBe(1);          // badge de l'onglet
    expect(mgmtBilanz(lnManagementListe(w, ln, SD)).ohneLn).toBe(1); // KPI « Ohne LN »
    // La sœur, elle, n'a rien reçu : elle reste due.
    expect(box1(w, ln).needsLn).toBe(true);
  });

  it("l'original n'est jamais touché : le fichier déposé reste celui du rec du jour", async () => {
    const w = mkWeek();
    const ln = await deposerUndAkzeptieren(w);
    expect(ln[lnKey(TAG, 0, FR)].fileId).toBe(FILE_ID);
    expect(ln[lnKey(TAG, 0, FR)].fname).toBe(FNAME);
  });

  it("la trace n158 nomme les deux gestes, leur auteur et leur chantier", async () => {
    const w = mkWeek();
    await deposerUndAkzeptieren(w);
    const v = await verlaufListe("ln");
    const hoch = v.find((e) => e.aktion === "ln_hochgeladen");
    const akz = v.find((e) => e.aktion === "ln_zeitraum_akzeptiert");
    expect(hoch).toBeTruthy();
    expect(hoch.akteur).toBe(AKTEUR);
    expect(hoch.details.baustelle).toBe(TITEL);
    expect(hoch.details.quelle).toBe("ln_manager");
    expect(akz).toBeTruthy();
    expect(akz.akteur).toBe(AKTEUR);
    expect(akz.ref).toBe(boxKey(TAG, 0));
    expect(akz.details.anzahl).toBe(1);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 5 — L'ÉTAT INTERDIT : le dépôt qui s'accepte tout seul.
// ------------------------------------------------------------
describe("S67 · ⑤ l'état que la nuit du 05.09 a fermé — un LN accepté sans Prüfung", () => {
  it("⭐ un haken posé DÈS LE DÉPÔT ferme les deux panneaux : plus personne ne peut prüfen", async () => {
    const w = mkWeek();
    await lnManagementRepository.lnHochladen({
      key: lnKey(TAG, 0, FR), fileId: FILE_ID, fname: FNAME, akteur: AKTEUR,
      baustelle: TITEL, von: "2026-09-25", bis: "2026-09-25", tage: [FR],
    });
    // L'ANCIEN geste (`gleicheBaustellenZuordnen({ feld: "ln" })`) : le haken
    // du plan, posé par l'upload lui-même.
    hakenSetzen(w, 0, [FR]);
    const b = box0(w, await lnLesen());
    // Voilà ce que la carte devenait — c'est la mesure de l'écart, pas un vœu.
    expect(b.lnStatus).toBe("akzeptiert");
    expect(b.needsLn).toBe(false);
    expect(zeigtWartepanel(b)).toBe(false);
    expect(zeigtAkzeptPanel(b)).toBe(false);
    // Et AUCUNE décision n'a été écrite : pas de box rec, donc pas d'auteur.
    const ln = await lnLesen();
    expect(ln[boxKey(TAG, 0)]).toBeUndefined();
    const v = await verlaufListe("ln");
    expect(v.some((e) => e.aktion === "ln_zeitraum_akzeptiert")).toBe(false);
  });

  it("⭐ À HORODATAGE ÉGAL, LA PRÜFUNG L'EMPORTE — le KPI « Ohne LN » descend quand même", () => {
    // Le défaut trouvé en jouant S67 au banc : `>` strict tranchait
    // l'égalité en faveur du DÉPÔT. La box disait « akzeptiert », la vue
    // « Nach Tag » et le KPI de l'écran disaient « ohne LN » — les deux
    // vues du n°50 divergeaient à nouveau, et le Mitarbeiter continuait
    // d'être averti pour un Nachweis déjà accepté.
    const TS = "2026-09-25T15:06:00.000Z";
    const w = mkWeek();
    hakenSetzen(w, 0, [FR]);
    const ln = {
      [lnKey(TAG, 0, FR)]: { st: "hochgeladen", quelle: "ln_manager", fileId: FILE_ID, fname: FNAME, ts: TS },
      [boxKey(TAG, 0)]: { typ: "vorschlag", bestaetigt: true, tage: [FR], akteur: AKTEUR, ts: TS },
    };
    const tag = lnManagementListe(w, ln, SD).find((e) => e.bi === 0 && e.d === FR);
    expect(tag.lnStatus).toBe("akzeptiert");
    expect(tag.needsLn).toBe(false);
    expect(mgmtBilanz(lnManagementListe(w, ln, SD)).ohneLn).toBe(1); // 2 → 1
    expect(box0(w, ln).lnStatus).toBe("akzeptiert");                 // les deux vues d'accord
  });

  it("le point dur du n°50 tient toujours : un REFUS du jour gagne l'égalité", () => {
    const TS = "2026-09-25T15:06:00.000Z";
    const w = mkWeek();
    hakenSetzen(w, 0, [FR]);
    const ln = {
      [lnKey(TAG, 0, FR)]: { st: "abgelehnt", motiv: "unleserlich", ts: TS },
      [boxKey(TAG, 0)]: { typ: "vorschlag", bestaetigt: true, tage: [FR], akteur: AKTEUR, ts: TS },
    };
    const tag = lnManagementListe(w, ln, SD).find((e) => e.bi === 0 && e.d === FR);
    expect(tag.lnStatus).toBe("abgelehnt");
    expect(tag.needsLn).toBe(true);
  });

  it("la loi du module reste écrite : un rec `hochgeladen` attend la Prüfung", async () => {
    const w = mkWeek();
    await lnManagementRepository.lnHochladen({
      key: lnKey(TAG, 0, FR), fileId: FILE_ID, fname: FNAME, akteur: AKTEUR,
      baustelle: TITEL, von: "2026-09-25", bis: "2026-09-25", tage: [FR],
    });
    const ln = await lnLesen();
    expect(ln[lnKey(TAG, 0, FR)].st).toBe("hochgeladen");
    expect(box0(w, ln).lnStatus).toBe("eingereicht");
  });
});
