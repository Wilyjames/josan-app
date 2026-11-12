// ============================================================
//  S21 — KONF2 · « LA COLONNE QUE LA SONDE NE POUVAIT PAS LIRE ».
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S21.confirm.json —
//   verdikt ROUGE du 05.09 au soir, trois lignes.)
//
//  CE QUE LA CONFIRMATION A RENDU, ET CE QUE CE BANC TRANCHE.
//
//  Trois des six lignes repariert[] de S21 sont revenues ROUGES — et les
//  trois motifs disent la meme chose : « non lu », « non rejoue ». Aucune
//  cellule contraire n'a ete observee. Trois faux rouges, donc, et la regle
//  de la maison est explicite : un faux rouge se corrige DANS LA SONDE et
//  SE DIT. Ce banc est le « se dit » — il fixe les faits pour que personne
//  ne « repare » a l'aveugle une colonne qui n'a rien.
//
//  ------------------------------------------------------------
//  L4 — « la valeur de Sprache pour Elena n'a pas ete lue de facon fiable ;
//        en-tetes groupes, extrait hors-sujet (zone Vertragsart/Zusätze) ».
//
//  LA CAUSE EST DOUBLE, ET ELLE EST DANS L'INSTRUMENT :
//
//   (1) LE NOM D'UN MITARBEITER N'EST PAS DU TEXTE. Table MITARBEITER des
//       Stammdaten, App.jsx l.12046 :
//         <td data-lbl={tt("Name")}><input className="inp cell" value={m.name} …>
//       La valeur d'un <input> n'appartient pas a `innerText`. Le
//       `rows.find(r => r.innerText.includes("Elena Popa"))` du complement 4
//       ne pouvait donc JAMAIS tomber sur cette ligne. Il tombait sur la
//       seule table de l'ecran qui ecrit le nom en TEXTE — STUNDENLÖHNE,
//       App.jsx l.8186 : <td className="b">{m.name} — celle qui porte
//       Vertrag / StKl. / Std. / Zusätze. L'« extrait hors-sujet » rapporte
//       par la voie2 EST cette ligne-la : l'instrument a lu juste, dans la
//       mauvaise table.
//
//   (2) LES EN-TETES ETAIENT PRIS SUR TOUTE LA PAGE, et le chiffre le
//       prouve. `document.querySelectorAll("table.tbl thead th")` ramasse
//       les `th` des tables de l'ecran a la file :
//         Schreibrechte  → Bereich · Rollen · (vide)        = 3
//         MITARBEITER    → Name · Startpunkt · Telefon ·
//                          Geburtstag · E-Mail              = 5
//       3 + 5 = « Sprache / Language » en position 8, EXACTEMENT le rang
//       lu par la voie2. Dans SA table, elle est la sixieme (index 5). Les
//       « en-tetes groupes/repetes » observes (« 100 SI », « STD. »,
//       « MITARBEITER » en double) ne sont pas un colspan : ce sont les
//       en-tetes des tables VOISINES (les trois `tbl loehne`), concatenees.
//
//  ------------------------------------------------------------
//  L5 / L6 — « non rejoues : Elena etait deja semee ».
//
//  Le bloc de creation de la sonde est idempotent — c'est bien. Mais il
//  portait AUSSI les deux mesures qui n'ont rien a voir avec Elena : le
//  rang du bouton « + Mitarbeiter » et la FORME du geste (une LIGNE, pas
//  un modal). Attachees a un semis qui ne se refait jamais, elles etaient
//  condamnees a ne plus jamais etre prises. Un instrument qu'on ne peut
//  plus declencher ne mesure rien. Elles sont detachees du sol partage et
//  jouees sur un TEMOIN JETABLE, cree et rendu dans le meme passage.
//
//  ------------------------------------------------------------
//  RIEN N'EST REPARE DANS src/ PAR CE BANC, ET C'EST LE VERDICT : la
//  colonne existe, elle est a sa place, elle ecrit par `upd`. Ce qui est
//  repare est l'INSTRUMENT — sorti du navigateur dans
//  `scripts/v10/schirm/proben/_s21-stammdaten-lesen.mjs` pour etre prouve
//  ici, comme `_lohn-urteil.mjs` l'a fait pour R01 le 03.09.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  CODES_LANGUE, PREFIXE_TEMOIN,
  lireSpracheMA, lireSpracheAncienne,
  darfEntfernen, nomTemoin, boutonsVorAddP, coupeGenuegt,
} from "../../../../scripts/v10/schirm/proben/_s21-stammdaten-lesen.mjs";
import { neuerMitarbeiterMitSpur as ficheMitSpurAnlegen } from "../mitarbeiterAnlegen.js";
import { standardFunktion } from "../../../lib/funktionen.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const ANLEGEN = readFileSync(new URL("../mitarbeiterAnlegen.js", import.meta.url), "utf8");

// FEHLER 82 / B1 (31.10.2026) — un extrait borne par deux reperes. Si un
// repere manque, le banc ROMPT au lieu de lire jusqu'a la fin du fichier :
// avant ce garde, `indexOf(fin) === -1` donnait `slice(debut, -1)`, un
// extrait de 4 000 lignes, et la clause ne mesurait plus le geste.
const ausschnitt = (src, debut, fin, ou) => {
  const i = src.indexOf(debut);
  expect(i, `repere de debut introuvable dans ${ou} : ${debut}`).toBeGreaterThan(-1);
  expect(src.indexOf(debut, i + 1), `repere de debut ambigu dans ${ou} : ${debut}`).toBe(-1);
  const j = src.indexOf(fin, i + debut.length);
  expect(j, `repere de fin introuvable dans ${ou} apres le debut : ${fin}`).toBeGreaterThan(i);
  return src.slice(i, j);
};
// Ce qui s'interposerait entre le clic et la ligne : une boite (`frage(`,
// `confirm(`) ou un bouton « Speichern ».
const HALT = /frage\(|confirm\(|Speichern/;
const SONDE_SUPP4 = readFileSync(
  new URL("../../../../scripts/v10/schirm/proben/s21-supplement4-konf2-voie2.schirm.mjs", import.meta.url), "utf8");
const SONDE_LOT = readFileSync(
  new URL("../../../../scripts/v10/schirm/proben/s21-hommes-lot-voie5.schirm.mjs", import.meta.url), "utf8");

// Les deux sondes CITENT le selecteur fautif dans leur en-tete — c'est le
// « se dit » de la regle du faux rouge, et il doit y rester mot pour mot.
// Le garde ci-dessous juge donc le CODE, pas ce que le code explique.
const codeSeul = (src) => src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

// ------------------------------------------------------------------
//  L'ECRAN STAMMDATEN, TEL QUE LA SOURCE LE DECRIT.
//  Chaque trait de ce faux-ecran est asserte contre App.jsx dans le premier
//  describe : ce n'est pas une maquette de complaisance, c'est la page
//  reduite a ce que les deux lectures touchent.
// ------------------------------------------------------------------
const cel = (i, lbl, { texte = "", inputs = [], selects = [] } = {}) => ({ i, lbl, texte, inputs, selects });
const selLangue = (valeur) => ({ valeur, optionsValeurs: [...CODES_LANGUE] });

function ecranStammdaten({ nom = "Elena Popa", sprache = "ro", spracheEnColonne = 5 } = {}) {
  // La ligne MITARBEITER : le nom dans un CHAMP DE SAISIE, la langue dans
  // un select a six codes, chaque cellule porteuse de son `data-lbl`.
  const entetesMA = ["Name", "Startpunkt", "Telefon", "Geburtstag", "E-Mail",
    "Sprache / Language", "Urlaub/J.", "Konto", ""];
  const cellulesMA = [
    cel(0, "Name", { inputs: [nom] }),
    cel(1, "Startpunkt", { inputs: ["Kassel"] }),
    cel(2, "Telefon", { inputs: ["+49 170 0000000"] }),
    cel(3, "Geburtstag", { inputs: ["14.02.1991"] }),
    cel(4, "E-Mail", { inputs: [""] }),
    cel(5, "Sprache / Language", { selects: [selLangue(sprache)] }),
    cel(6, "Urlaub/J.", { inputs: [""] }),
    cel(7, "Konto", { texte: "Einladen" }),
    cel(8, "", { texte: "×" }),
  ];
  // Le cas de la contradiction : la langue glisse d'une colonne, l'en-tete
  // ne bouge pas. L'instrument doit REFUSER, jamais rendre la voisine.
  if (spracheEnColonne !== 5) {
    cellulesMA[5] = cel(5, "Sprache / Language", { inputs: [""] });
    cellulesMA[spracheEnColonne] = cel(spracheEnColonne, "Urlaub/J.", { selects: [selLangue(sprache)] });
  }
  // La ligne STUNDENLÖHNE : le nom en TEXTE — le leurre.
  const entetesLoehne = ["Mitarbeiter", "Vertrag", "StKl.", "Std.",
    "100 SI", "150 SA", "200 SIPO", "250 BÜ", "325 BÜP", "425 WS HFE"];
  const cellulesLoehne = [
    cel(0, "", { texte: nom }),
    cel(1, "", { texte: "Vollzeit 173 Std.", selects: [{ valeur: "vz", optionsValeurs: ["", "vz", "tz", "mj"] }] }),
    cel(2, "", { texte: "1", selects: [{ valeur: "1", optionsValeurs: ["", "1", "2", "3", "4", "5", "6"] }] }),
    cel(3, "", { inputs: ["16,50"] }),
    ...[4, 5, 6, 7, 8, 9].map((i) => cel(i, "", { inputs: [""] })),
  ];
  const tables = [
    { idx: 0, classe: "tbl", entetes: ["Bereich", "Rollen", ""], nLignes: 9, ligneParInput: null, ligneParTexte: null },
    {
      idx: 1, classe: "tbl tbl-karten", entetes: entetesMA, nLignes: 66,
      ligneParInput: { extrait: "Einladen ×", cellules: cellulesMA },
      // LE POINT DE BASCULE : dans cette table, le nom n'est PAS du texte.
      ligneParTexte: null,
    },
    { idx: 2, classe: "tbl loehne", entetes: ["Vollzeit", "Teilzeit", "Minijob"], nLignes: 1, ligneParInput: null, ligneParTexte: null },
    {
      idx: 3, classe: "tbl loehne", entetes: entetesLoehne, nLignes: 66,
      ligneParInput: null,
      ligneParTexte: { extrait: `${nom} Vollzeit 173 Std. 1 16,50`, cellules: cellulesLoehne },
    },
  ];
  return {
    nom,
    entetesGlobales: tables.flatMap((t) => t.entetes),
    boutonsTotal: 214,
    indexBoutonAjout: 198,
    tables,
  };
}

describe("S21/KONF2 ① — les faits de l'ecran, lus dans App.jsx (le faux-ecran du banc n'invente rien)", () => {
  it("le nom d'un Mitarbeiter vit dans un <input> : il n'est PAS du texte", () => {
    expect(APP, "table MITARBEITER, cellule Name — la valeur d'un input n'appartient pas a innerText")
      .toMatch(/<td data-lbl=\{tt\("Name"\)\}><StammTextFeld className="inp cell" wert=\{m\.name\}/);
  });

  it("la table STUNDENLÖHNE, elle, ecrit le nom en TEXTE — c'est le leurre", () => {
    expect(APP).toMatch(/<td className="b">\{m\.name\}/);
    // Et elle porte bien les colonnes que la voie2 a vues dans son extrait.
    expect(APP).toMatch(/<th>\{tt\("Mitarbeiter"\)\}<\/th>/);
    expect(APP).toMatch(/\{tt\("Vertrag"\)\}/);
    expect(APP).toMatch(/\{tt\("Zusätze"\)\}/);
  });

  
  });

describe("S21/KONF2 ② — L4 : le faux rouge rejoue, puis ferme", () => {
  it("l'ancien instrument ne pouvait PAS lire la colonne — il changeait de table", () => {
    const ecran = ecranStammdaten();
    const vieux = lireSpracheAncienne(ecran, "Elena Popa");
    // Il vise la colonne 8 — le rang de la PAGE, qui n'a de sens dans aucune table.
    expect(vieux.colIdx).toBe(8);
    // Et il atterrit dans STUNDENLÖHNE, pas dans MITARBEITER.
    expect(vieux.tableClasse).toBe("tbl loehne");
    expect(vieux.tableClasse).not.toContain("tbl-karten");
    // Donc : jamais « ro ». Voila le ROUGE du 05.09 au soir, reproduit.
    expect(vieux.valeur).not.toBe("ro");
    expect(vieux.extrait, "l'« extrait hors-sujet » de la confirmation : la zone Vertrag/Std.")
      .toMatch(/Vollzeit|Std\./);
  });

  it("l'instrument corrige lit « ro » dans la bonne table, par deux reperes concordants", () => {
    const lu = lireSpracheMA(ecranStammdaten(), "Elena Popa");
    expect(lu.lisible).toBe(true);
    expect(lu.valeur).toBe("ro");
    expect(lu.tableClasse).toBe("tbl tbl-karten");
    expect(lu.colIdx).toBe(5);
    expect(lu.parEntete, "repere A — l'en-tete de SA table").toBe(5);
    expect(lu.parOptions, "repere B — le selecteur des six codes de langue").toBe(5);
    expect(lu.lblConcorde, "repere C — le data-lbl de la forme carte").toBe(true);
  });

  it("il lit la meme colonne quand l'ecran n'est pas en allemand (le repere B ne parle aucune langue)", () => {
    const ecran = ecranStammdaten();
    // Ecran roumain : l'en-tete traduit, la cellule aussi. Seuls les CODES
    // des options restent — et ils suffisent.
    ecran.tables[1].entetes[5] = "Limbă / Language";
    ecran.tables[1].ligneParInput.cellules[5].lbl = "Limbă / Language";
    const lu = lireSpracheMA(ecran, "Elena Popa");
    expect(lu.lisible).toBe(true);
    expect(lu.valeur).toBe("ro");
    expect(lu.parEntete, "le mot allemand a disparu — l'instrument ne s'y accroche pas").toBe(-1);
    expect(lu.parOptions).toBe(5);
  });

  it("QUAND IL NE SAIT PAS, IL REFUSE — il ne rend jamais la valeur d'une voisine", () => {
    // (a) les deux reperes se contredisent
    const contradiction = lireSpracheMA(ecranStammdaten({ spracheEnColonne: 6 }), "Elena Popa");
    expect(contradiction.lisible).toBe(false);
    expect(contradiction.valeur).toBeNull();
    expect(contradiction.motif).toMatch(/se contredisent/);
    // (b) la table MITARBEITER n'est pas a l'ecran : le nom n'existe qu'en texte
    const sansTable = ecranStammdaten();
    sansTable.tables[1].ligneParInput = null;
    const absent = lireSpracheMA(sansTable, "Elena Popa");
    expect(absent.lisible).toBe(false);
    expect(absent.valeur).toBeNull();
    expect(absent.motif, "et le motif NOMME le piege, pour le prochain")
      .toMatch(/champ de saisie/);
    // (c) aucune colonne de langue dans la table trouvee
    const sansColonne = ecranStammdaten();
    sansColonne.tables[1].ligneParInput.cellules[5] = cel(5, "Sprache / Language", { inputs: [""] });
    const rien = lireSpracheMA(sansColonne, "Elena Popa");
    expect(rien.lisible).toBe(false);
    expect(rien.valeur).toBeNull();
    expect(rien.motif).toMatch(/six langues/);
  });
});

describe("S21/KONF2 ③ — L5 : pourquoi 100 ne pouvait pas voir le bouton", () => {
  it("la table rend un bouton × par ligne, plus la cellule Konto de l'Administrator", () => {
    expect(APP, "le × de chaque ligne").toMatch(/<td><button className="edp-del" onClick=\{\(\)=>del\(i\)\}/);
    expect(APP, "Einladen — une ligne sans compte").toMatch(/onClick=\{\(\)=>inviteMA\(m\)\}/);
    expect(APP, "Reset + Löschen — une ligne avec compte").toMatch(/onClick=\{\(\)=>resetPw\(a\)\}/);
    expect(APP).toMatch(/onClick=\{\(\)=>deleteAcc\(a\)\}/);
    // Et « + Mitarbeiter » vient APRES la table entiere.
    expect(APP.indexOf('className="btn-addp" style={{marginTop:10}} onClick={add}'))
      .toBeGreaterThan(APP.indexOf('<td><button className="edp-del" onClick={()=>del(i)}'));
  });

  it("66 hommes = au moins 132 boutons avant lui : la coupe a 100 le manquait, 600 le trouve", () => {
    const sansCompte = boutonsVorAddP({ nMitarbeiter: 66, isAdmin: true, mitKonto: 0 });
    const avecCompte = boutonsVorAddP({ nMitarbeiter: 66, isAdmin: true, mitKonto: 66 });
    expect(sansCompte).toBe(132);
    expect(avecCompte).toBe(198);
    expect(coupeGenuegt(100, sansCompte).suffisante, "l'ancienne coupe — le faux rouge « ecran manquant »").toBe(false);
    expect(coupeGenuegt(600, avecCompte).suffisante, "la coupe posee le 05.09").toBe(true);
    // Jusqu'ou elle tient — la marge se dit en hommes, c'est ce qui vieillit :
    // 199 hommes tous pourvus d'un compte = 597 boutons, encore sous la coupe.
    expect(coupeGenuegt(600, boutonsVorAddP({ nMitarbeiter: 199, mitKonto: 199 })).suffisante).toBe(true);
    expect(coupeGenuegt(600, boutonsVorAddP({ nMitarbeiter: 201, mitKonto: 201 })).suffisante).toBe(false);
  });

  it("la sonde ne cherche plus le bouton par balayage de libelles : elle le clique par sa classe", () => {
    expect(SONDE_LOT).toMatch(/querySelectorAll\("button\.btn-addp"\)/);
    expect(SONDE_LOT, "et elle CONSIGNE son rang — le chiffre qui prouve la ligne L5")
      .toMatch(/s21_L5_rang_bouton_plus_mitarbeiter/);
  });
});

describe("S21/KONF2 ④ — L6 : le geste de creation est une LIGNE, et il se rejoue a chaque passage", () => {
  it("« + Mitarbeiter » ajoute une ligne « Neuer Mitarbeiter » — ni modal, ni Speichern", () => {
    // 25.10.2026 — borne DERIVEE (lecon L01/R22). Le fait mesure : le geste
    // demarre par l'appel direct, sans etape intermediaire. Ce qui suit sur la
    // ligne a change (hotfix STAMM-NEUE-FICHE-ZWEIMAL) ; le fait, non.
    //
    // 31.10.2026 — FEHLER 82 / B1. M16 (`5f227f484`) a porte l'anlage dans
    // src/modules/verwaltung/mitarbeiterAnlegen.js. Le repere de fin
    // `const neuerMitarbeiterMitSpur=()=>{` n'existait plus : l'extrait courait
    // jusqu'a la fin d'App.jsx et trouvait un « Speichern » etranger (faux
    // rouge). Le geste se mesure maintenant sur TOUT son chemin, chaque
    // morceau borne par `ausschnitt` (un repere absent rompt le banc) :
    //   (a) `add` dans App.jsx, jusqu'a la closure ;
    //   (b) la closure d'App.jsx, qui appelle le module avec SA uid, SA
    //       standardFunktion, SON logEreignis ;
    //   (c) les deux fonctions du module qui posent la fiche.
    const blocAdd = ausschnitt(APP, "const add=()=>{const m=neuerMitarbeiterMitSpur();",
      "const neuerMitarbeiterMitSpur=()=>ficheMitSpurAnlegen(", "App.jsx (add)");
    expect(blocAdd, "aucune boite ne s'interpose").not.toMatch(HALT);
    const blocTuer = ausschnitt(APP, "const neuerMitarbeiterMitSpur=()=>ficheMitSpurAnlegen(",
      "const neueFicheZeigen=", "App.jsx (closure)");
    expect(blocTuer, "la closure passe par le module, avec les outils de l'ecran")
      .toMatch(/^const neuerMitarbeiterMitSpur=\(\)=>ficheMitSpurAnlegen\(\{sperre:stammNeueFiche,uid,standardFunktion,logEreignis\b/);
    expect(blocTuer, "ni boite ni Speichern dans la closure").not.toMatch(HALT);
    expect(APP, "et ce module-la est bien celui qu'App.jsx importe")
      .toContain('import { neuerMitarbeiterMitSpur as ficheMitSpurAnlegen } from "../modules/verwaltung/mitarbeiterAnlegen.js";');
    const blocModule = ausschnitt(ANLEGEN, "export function neueMitarbeiterFiche(",
      "/** Eine Zeile im Verlauf der Stammdaten", "mitarbeiterAnlegen.js");
    expect(blocModule, "le module ne demande rien et n'enregistre rien").not.toMatch(HALT);
    expect(blocModule, "ni ecriture ni attente dans le geste").not.toMatch(/\bawait\b|sSet\(|stammdatenSchreiben\(/);
    // Le COMPORTEMENT : le geste rend la ligne tout de suite (pas une
    // promesse a attendre), la fiche neuve nait Helfer (Meldung 10, 30.10),
    // et elle porte UNE premiere borne au Verlauf.
    const spuren = [];
    const m = ficheMitSpurAnlegen({ sperre: null, uid: () => "f82-s21", standardFunktion,
      logEreignis: (z) => { spuren.push(z); return Promise.resolve(); } });
    expect(typeof m?.then, "la ligne arrive sans attendre un enregistrement").toBe("undefined");
    expect(m).toEqual({ id: "f82-s21", name: "Neuer Mitarbeiter", start: "", tel: "", email: "", funktionen: [standardFunktion()] });   // Meldung 10 (30.10) : la fiche neuve naît Helfer
    expect(spuren.map((z) => z.aktion), "et la creation porte sa premiere borne au Verlauf").toEqual(["mitarbeiter_angelegt"]);
    expect(spuren[0]).toMatchObject({ domaene: "stammdaten", ref: "f82-s21", vorher: null, nachher: "Neuer Mitarbeiter" });
  });

  it("les deux mesures L5/L6 sont SORTIES du bloc idempotent — sinon elles ne se reprennent jamais", () => {
    const debut = SONDE_LOT.indexOf("if (!elenaDejaLa) {");
    const fin = SONDE_LOT.indexOf("creationOk = true;");
    expect(debut).toBeGreaterThan(-1);
    expect(fin).toBeGreaterThan(debut);
    const blocIdempotent = SONDE_LOT.slice(debut, fin);
    expect(blocIdempotent, "L5 n'est plus attachee au semis d'Elena").not.toContain("s21_L5_");
    expect(blocIdempotent, "L6 non plus").not.toContain("s21_L6_");
    expect(SONDE_LOT.indexOf("s21_L5_rang_bouton_plus_mitarbeiter")).toBeGreaterThan(fin);
    expect(SONDE_LOT.indexOf("s21_L6_forme_du_geste")).toBeGreaterThan(fin);
  });

  it("la forme est mesuree telle qu'elle est : ligne trouvee, modal absent", () => {
    expect(SONDE_LOT).toMatch(/ligneUsineTrouvee/);
    expect(SONDE_LOT).toMatch(/modalOuverte/);
    expect(SONDE_LOT).toMatch(/boutonSpeichernDansUnModal/);
  });
});

describe("S21/KONF2 ⑤ — la garde de l'incident : ce qu'une sonde a le droit de retirer", () => {
  it("un temoin jetable se retire ; un homme de la maison, JAMAIS", () => {
    expect(darfEntfernen(nomTemoin("2", "193045"))).toBe(true);
    expect(nomTemoin("2", "193045")).toMatch(/^P-KETTE-S21-NEU-V2-193045$/);
    // Les noms de l'incident du 05.09 et de la troupe partagee.
    for (const nom of ["Elena Popa", "Alain Pierre Nguemnang", "Adem Kılıç", "Dorian Frei", "Neuer Mitarbeiter"]) {
      expect(darfEntfernen(nom), `« ${nom} » n'est pas un temoin de sonde`).toBe(false);
    }
    // Ni le prefixe nu, ni l'absence de nom.
    expect(darfEntfernen(PREFIXE_TEMOIN)).toBe(false);
    expect(darfEntfernen("")).toBe(false);
    expect(darfEntfernen(undefined)).toBe(false);
    expect(darfEntfernen(null)).toBe(false);
  });

  it("la sonde consulte la garde AVANT le clic, et rend le sol dans un finally", () => {
    expect(SONDE_LOT).toMatch(/garde: darfEntfernen\(TEMOIN\)/);
    const iGarde = SONDE_LOT.indexOf("garde: darfEntfernen(TEMOIN)");
    const iClic = SONDE_LOT.indexOf('l.querySelector("button.edp-del")');
    expect(iGarde).toBeGreaterThan(-1);
    expect(iClic, "la garde precede le clic destructeur").toBeGreaterThan(iGarde);
    expect(SONDE_LOT).toMatch(/\} finally \{/);
    expect(SONDE_LOT, "et le retrait se dit, reussi ou non").toMatch(/s21_sol_rendu_temoin/);
  });
});

describe("S21/KONF2 ⑥ — l'instrument fautif ne peut plus revenir", () => {
  it("le complement 4 ne lit plus les en-tetes de toute la page", () => {
    const code = codeSeul(SONDE_SUPP4);
    expect(code, "les th de la page entiere — la faute (2)")
      .not.toMatch(/querySelectorAll\("table\.tbl thead th"\)/);
    expect(code, "le nom cherche dans du texte — la faute (1)")
      .not.toMatch(/innerText \|\| ""\)\.includes\(/);
    expect(code).toMatch(/instantaneStammdaten/);
    expect(code).toMatch(/lireSpracheMA/);
    // …mais l'en-tete, lui, garde le selecteur fautif ecrit mot pour mot :
    // un faux rouge se corrige DANS la sonde et SE DIT.
    expect(SONDE_SUPP4, "la faute reste nommee la ou le prochain la lira")
      .toMatch(/querySelectorAll\("table\.tbl thead th"\)/);
  });

  it("il rejoue les DEUX lectures dans le meme instantane — c'est ce qui ferme un faux rouge", () => {
    expect(SONDE_SUPP4).toMatch(/lireSpracheAncienne/);
    expect(SONDE_SUPP4).toMatch(/piece_a_conviction/);
    expect(SONDE_SUPP4, "et il nomme les deux tables cote a cote").toMatch(/supp4_s21_les_deux_tables/);
  });

  it("le jugement vit hors du navigateur : il est importable, donc prouvable", () => {
    // Ce banc lui-meme est la preuve — mais on fixe la porte, pour que
    // personne ne remette un `page.evaluate` avec un jugement en dur dedans.
    expect(typeof lireSpracheMA).toBe("function");
    expect(typeof lireSpracheAncienne).toBe("function");
    expect(CODES_LANGUE).toEqual(["de", "fr", "en", "tr", "pl", "ro"]);
  });
});
