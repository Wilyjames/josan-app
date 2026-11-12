// ------------------------------------------------------------
//  S36 « Nebenläufigkeit : die Freigabe und die Erfassung in derselben
//  Minute » — mesuré À L'ÉCRAN le 05.09.2026 (voie 2), rendu ROUGE.
//
//  CE QUE LE SCÉNARIO EXIGE (SZENARIEN-100-TERRAIN.md, l.1407) :
//    « 11 h 03 min 07 s. P-A2-VW clique Speichern. Un jour ne compte jamais
//      deux fois : la saisie doit être refusée (chevauchement intégral avec
//      un congé déjà approuvé), avec un motif qui nomme la période
//      conflictuelle — et non pas créer une seconde absence. »
//    Tableau d'impact : « Abwesenheit (chevauchement) | le refus nomme la
//    période en conflit | message de la saisie bureau | 05.10–09.10 bereits
//    erfasst ». Puis : 05–06.10 refusé (chevauchement PARTIEL), 12–13.10
//    accepté (aucun chevauchement).
//    Signatures d'échec : « deux absences pour les mêmes jours », « genommen
//    à 30 », « un refus muet sur le chevauchement partiel ».
//
//  CE QUE LA MESURE A MONTRÉ : la saisie bureau (`telErfassen`, n°103)
//  écrivait sans jamais regarder les Anträge déjà posés. Le compteur, lui,
//  ne recompte pas un jour déjà pris (invariant VERT mesuré en S25 :
//  genommen reste à 11) — mais l'écran portait DEUX lignes pour les mêmes
//  jours, et aucun refus n'était prononcé. Un compteur qui se rattrape n'est
//  pas un refus.
//
//  CE QUE CE BANC TIENT : la porte pure `abwesenheitUeberschneidung` et le
//  fait que la saisie bureau la CONSULTE AVANT d'écrire — et qu'elle ne
//  désarme pas le n°111 (« Krank im Urlaub » reste légitime).
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  abwesenheitUeberschneidung, ueberschneidungWort, ueberschneidungZeitraum,
  UEBERSCHNEIDUNG_TEXT, urlaubstageImKrank,
} from "../logic.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// Le sol de S36 : l'Urlaub d'Adem, 05–09.10.2026, déjà approuvé.
const ADEM = { id: "a-1", typ: "urlaub", name: "Adem Kılıç",
  status: "genehmigt", von: "2026-10-05", bis: "2026-10-09" };

describe("S36 — un jour ne compte jamais deux fois, et le refus nomme sa période", () => {
  it("① le chevauchement INTÉGRAL est vu, et il nomme les jours en conflit", () => {
    const k = abwesenheitUeberschneidung([ADEM],
      { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-05", bis: "2026-10-09" });
    expect(k, "la saisie bureau des MÊMES jours doit trouver le congé approuvé").toBeTruthy();
    expect(k.inKraft, "un congé genehmigt est EN VIGUEUR — le motif le plus fort").toBe(true);
    expect(k.konfliktVon).toBe("2026-10-05");
    expect(k.konfliktBis).toBe("2026-10-09");
    expect(ueberschneidungWort(k)).toBe(UEBERSCHNEIDUNG_TEXT.inKraft);
    // La période se lit dans le motif — « un refus muet » est une signature
    // d'échec nommée par le scénario.
    const z = ueberschneidungZeitraum(k);
    expect(z, "le motif doit nommer la période").toContain("–");
    expect(z.startsWith("05.10"), `période lisible attendue, lu « ${z} »`).toBe(true);
    expect(z).toContain("09.10");
  });

  it("② le chevauchement PARTIEL (05–06.10) est refusé comme le total", () => {
    const k = abwesenheitUeberschneidung([ADEM],
      { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-05", bis: "2026-10-06" });
    expect(k, "deux jours pris sur cinq restent deux jours déjà pris").toBeTruthy();
    expect(k.konfliktVon).toBe("2026-10-05");
    expect(k.konfliktBis).toBe("2026-10-06");
    // Chevauchement par la fin, et par englobement complet : mêmes réponses.
    expect(abwesenheitUeberschneidung([ADEM],
      { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-09", bis: "2026-10-12" })).toBeTruthy();
    expect(abwesenheitUeberschneidung([ADEM],
      { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-01", bis: "2026-10-31" })).toBeTruthy();
  });

  it("③ 12–13.10 passe : aucun jour en commun, aucun refus inventé", () => {
    expect(abwesenheitUeberschneidung([ADEM],
      { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-12", bis: "2026-10-13" })).toBeNull();
    // La veille et le lendemain touchent la borne SANS la franchir.
    expect(abwesenheitUeberschneidung([ADEM],
      { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-02", bis: "2026-10-04" })).toBeNull();
    expect(abwesenheitUeberschneidung([ADEM],
      { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-10", bis: "2026-10-11" })).toBeNull();
    // Un autre homme, les mêmes jours : ce n'est pas son congé.
    expect(abwesenheitUeberschneidung([ADEM],
      { typ: "urlaub", name: "Marek Nowak", von: "2026-10-05", bis: "2026-10-09" })).toBeNull();
  });

  it("④ le n°111 n'est pas désarmé — un Krank DANS un Urlaub reste légitime", () => {
    const krank = { typ: "krank", name: "Adem Kılıç", von: "2026-10-06", bis: "2026-10-07" };
    expect(abwesenheitUeberschneidung([ADEM], krank),
      "un Krank pendant un congé approuvé se saisit — la maison PRÉVIENT, elle ne refuse pas")
      .toBeNull();
    // Et la règle qui le prévient continue de compter ses jours ouvrés.
    expect(urlaubstageImKrank([ADEM], { ...krank, id: "k-1" }))
      .toEqual(["2026-10-06", "2026-10-07"]);
  });

  it("⑤ une absence tranchée négativement n'occupe plus aucun jour", () => {
    for (const status of ["abgelehnt", "storniert", "hinfaellig", "entfallen"]) {
      expect(abwesenheitUeberschneidung([{ ...ADEM, status }],
        { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-05", bis: "2026-10-09" }),
      `un congé « ${status} » ne prend pas les jours de personne`).toBeNull();
    }
  });

  it("⑥ une demande encore OUVERTE se refuse aussi — avec son propre mot", () => {
    for (const status of ["eingereicht", "in_pruefung", "beantragt", "pruefung"]) {
      const k = abwesenheitUeberschneidung([{ ...ADEM, status }],
        { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-05", bis: "2026-10-09" });
      expect(k, `« ${status} » : les jours sont déjà demandés`).toBeTruthy();
      expect(k.inKraft).toBe(false);
      expect(ueberschneidungWort(k)).toBe(UEBERSCHNEIDUNG_TEXT.offen);
    }
    // Le congé EN VIGUEUR l'emporte sur la simple demande, quel que soit
    // l'ordre de la liste : c'est le motif que l'écran doit montrer.
    const offen = { ...ADEM, id: "a-2", status: "eingereicht" };
    const k = abwesenheitUeberschneidung([offen, ADEM],
      { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-05", bis: "2026-10-09" });
    expect(k.id).toBe("a-1");
    expect(k.inKraft).toBe(true);
  });

  it("⑦ on ne se refuse pas à soi-même — `ignoriereId` saute sa propre ligne", () => {
    expect(abwesenheitUeberschneidung([ADEM],
      { typ: "urlaub", name: "Adem Kılıç", von: "2026-10-05", bis: "2026-10-09" },
      { ignoriereId: "a-1" })).toBeNull();
  });

  // 05.09.2026 · S36, TROISIÈME OUVERTURE — CE BANC SE RESSERRE, IL NE SE
  // DÉSARME PAS. Le bilan des cent (5.4, point 7) a rendu à le propriétaire ce que
  // cette clause ⑧ ne pouvait pas voir : la garde qu'elle mesure lit l'état
  // REACT du poste qui saisit, et deux postes à trois secondes d'écart la
  // franchissent tous les deux. Décision de la session, sur mandat : la garde
  // définitive descend dans la PORTE, avec relecture-avant-écriture.
  // Ce que ⑧ tenait, elle le tient toujours — l'écran prévient TÔT, avant la
  // décision immédiate. Deux bornes seulement ont bougé : la saisie ATTEND
  // désormais (`async`), et l'écriture ne part plus d'ici mais de la porte.
  // ⑨ mesure la moitié neuve : sans elle, ⑧ resterait verte sur un écran qui
  // décide seul.
  it("⑧ la saisie bureau consulte la porte AVANT d'écrire, et nomme la période", () => {
    const i = APP.indexOf("const telErfassen=async()=>{");
    expect(i, "la saisie bureau (n°103) doit exister, et elle attend son verdict").toBeGreaterThan(0);
    const corps = APP.slice(i, APP.indexOf("const tor=await abwesenheitTor.erfassen(", i));
    expect(corps, "la porte du chevauchement se pose avant toute écriture")
      .toContain("abwesenheitUeberschneidung(antraege,");
    expect(corps, "un chevauchement arrête la saisie").toMatch(/if\(konflikt\)\{/);
    expect(corps, "et le refus nomme la période en conflit")
      .toContain("ueberschneidungZeitraum(konflikt)");
    expect(corps, "avec le mot de la maison, traduit").toContain("tt(ueberschneidungWort(konflikt))");
    // La garde tombe AVANT la décision immédiate : une saisie refusée ne
    // décompte rien et ne libère aucune Schicht.
    expect(corps.indexOf("abwesenheitUeberschneidung"))
      .toBeLessThan(corps.indexOf("const sofort=darfEntscheiden(teTyp);"));
    // Et l'écran importe la règle, il n'en réécrit pas une seconde.
    expect(APP).toContain("abwesenheitUeberschneidung, ueberschneidungWort, ueberschneidungZeitraum } from \"../modules/abwesenheit/logic.js\"");
  });

  it("⑨ … mais l'écran ne décide plus SEUL — la garde définitive est dans la porte", () => {
    // Bilan des cent, 5.4 point 7 : « la garde définitive vit dans une porte
    // de repository ». Elle relit l'état des absences juste avant d'écrire ;
    // ce que le rendu ne pouvait pas savoir, elle le sait. Son propre banc
    // joue les deux écritures concurrentes :
    // agenten-szenario-s36-die-tuer-liest-vor-dem-schreiben.
    expect(APP, "le monolithe importe la porte")
      .toContain('import { abwesenheitTor } from "../modules/abwesenheit/repository.js"');
    const i = APP.indexOf("const telErfassen=async()=>{");
    const suite = APP.slice(i, APP.indexOf("const sees=(a)=>{", i));
    expect(suite, "la saisie bureau écrit PAR la porte, plus jamais à côté d'elle")
      .toContain("let tor;try{tor=await abwesenheitTor.erfassen({neu,schreibe:setAntraege});}catch(e){toast(tt(fehlerKlartext(e)),\"err\");return;}");   // LOT C 11.11 (P015-F2) : même appel, et son refus se dit
    expect(suite, "et un conflit né dans l'intervalle nomme sa période")
      .toContain("ueberschneidungZeitraum(tor.konflikt)");
    // n°119 : la trace et les effets attendent le verdict de l'écriture.
    expect(suite.indexOf("if(tor.konflikt)")).toBeLessThan(suite.indexOf("logEreignis("));
    // L'écriture ne part plus de l'écran : une seconde plume rouvrirait le trou.
    expect(suite, "l'écran ne pose plus la liste lui-même")
      .not.toContain("setAntraege([...antraege,neu]);");
  });
});
