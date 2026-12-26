// ============================================================
//  06.09.2026 · KONF2, ÉLÉMENT S63 (« Die Glocke des negativen Befunds »),
//  PASSAGE DE CORRECTION — LE CADENAS SE FERMAIT SUR UNE CONTRADICTION.
//
//  CE QUE LES DEUX MESUREURS ONT VU, ET CE QU'ILS N'ONT PAS VU.
//  · KONF1, voie5 : 🔴 abwesend posé sur Ionuț Marinescu AVEC son motif
//    (« unentschuldigt · Am rămas blocat, mașina nu a pornit », lu verbatim
//    à l'écran), 🟢 anwesend sur Ayşe Demir, puis « 🔒 Kontrolle abschließen »
//    cliqué CINQ FOIS, boîte de confirmation traversée à chaque fois — et
//    « 0 DURCHGEFÜHRT · 0 NICHT DURCHGEFÜHRT », immobile. Rendu : « la
//    fermeture complète de la Kontrolle exige vraisemblablement les Ist-Zeiten
//    en amont ». Ce n'était pas cela.
//  · KONF2, voie2 : « les 4 lignes repariert[] dépendent TOUTES du même
//    déclencheur, `durchfuehrungRepository.setzen()`, atteint en fermant une
//    Kontrolle de présence sur une Schicht réelle ». Faux aussi.
//
//  LE FAIT. Deux magasins, sur le MÊME écran, pour le même homme et la même
//  Schicht : `state:anwesen` (Präsenz-Kontrolle, 🟢/🔴) et
//  `state:durchfuehrung` (« BEENDETE SCHICHTEN »). Seul le second commande
//  l'argent et la cloche. Fermer le contrôle n'écrit QUE `state:elkontrolle`.
//  Un Einsatzleiter qui marque un homme absent, écrit son motif et ferme le
//  contrôle a donc laissé la Schicht PAYÉE et l'homme NON PRÉVENU — pendant
//  que la boîte lui disait « die Anwesenheiten … gehen so in den Lohn ».
//
//  CE BANC PROUVE QUATRE CHOSES :
//   ① la règle pure : qui est « absent sans constat », et qui ne l'est plus ;
//   ② que la paie ne lit JAMAIS la présence — donc que le défaut est d'argent ;
//   ③ que la porte REFUSE de verrouiller ce silence, avant toute écriture ;
//   ④ que le vrai bouton de S63 est ailleurs (le FAUX ROUGE, nommé).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { emptyBlock } from "../../../lib/woche.js";
import { offeneAbwesenheiten, wirkungVon, statusVon, dsKey, istFaellig,
  DURCH_STATUS, DURCH_KEY, DURCH_QK } from "../logic.js";
import PraesenzKontrolle from "../components/PraesenzKontrolle.jsx";

const lies = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");

const PKX = lies("../components/PraesenzKontrolle.jsx");
const BOARD = lies("../components/DurchfuehrungBoard.jsx");
const KONTROLLE = lies("../kontrolle.js");
const LOHN = lies("../../../lib/lohn.js");

/** Le corps de `entscheiden` seul — la porte de la clôture. */
const PORTE = PKX.slice(PKX.indexOf("const entscheiden = async"),
  PKX.indexOf("const korrekturFreigabe"));

/** Les deux hommes du récit, tels que `praesenzVergleich` les rend. */
const IONUT = { id: "KW36_0_1_0", pi: 0, name: "Ionuț Marinescu",
  geplant: { von: "22:00", bis: "06:00" }, anwesend: "abwesend",
  grund: "unentschuldigt · Am rămas blocat, mașina nu a pornit" };
const AYSE = { id: "KW36_0_1_1", pi: 1, name: "Ayşe Demir",
  geplant: { von: "22:00", bis: "06:00" }, anwesend: "anwesend" };

describe("S63 ① la règle pure — qui est « absent sans que personne n'ait constaté »", () => {
  it("l'homme marqué abwesend sans constat est nommé, avec SON motif", () => {
    const r = offeneAbwesenheiten([IONUT, AYSE]);
    expect(r).toHaveLength(1);
    expect(r[0].name).toBe("Ionuț Marinescu");
    expect(r[0].pi).toBe(0);
    // Le motif suit : c'est lui qui distingue « Krank (AU) » d'« unentschuldigt »,
    // et un refus qui ne le montre pas oblige à rouvrir la fiche pour comprendre.
    expect(r[0].grund).toBe("unentschuldigt · Am rămas blocat, mașina nu a pornit");
  });

  it("le constat NÉGATIF referme la brèche : plus rien à signaler", () => {
    expect(offeneAbwesenheiten([{ ...IONUT, befund: "nicht_durchgefuehrt" }, AYSE]))
      .toEqual([]);
  });

  it("le constat POSITIF aussi — absent mais payé quand même est une DÉCISION, pas un silence", () => {
    // C'est la sortie qui évite le mur : personne n'est enfermé, la clôture
    // passe dès qu'un humain a tranché, dans un sens OU dans l'autre.
    expect(offeneAbwesenheiten([{ ...IONUT, befund: "durchgefuehrt" }])).toEqual([]);
  });

  it("les trois seuls constats de la maison sont ceux-là — et « offen » est le seul qui bloque", () => {
    expect(DURCH_STATUS).toEqual(["offen", "durchgefuehrt", "nicht_durchgefuehrt"]);
    for (const st of DURCH_STATUS)
      expect(offeneAbwesenheiten([{ ...IONUT, befund: st }]).length)
        .toBe(st === "offen" ? 1 : 0);
    // `undefined` vaut « rien constaté » : l'absence de donnée est justement
    // le cas que la règle attrape (c'était l'état d'Ionuț après les 5 clics).
    expect(offeneAbwesenheiten([{ ...IONUT, befund: undefined }])).toHaveLength(1);
    expect(offeneAbwesenheiten([{ ...IONUT, befund: "" }])).toHaveLength(1);
  });

  it("un PRÉSENT, et un homme dont personne n'a rien dit, n'accusent personne", () => {
    expect(offeneAbwesenheiten([AYSE])).toEqual([]);
    expect(offeneAbwesenheiten([{ ...IONUT, anwesend: null }])).toEqual([]);
    expect(offeneAbwesenheiten([])).toEqual([]);
    expect(offeneAbwesenheiten()).toEqual([]);
    expect(offeneAbwesenheiten([null, undefined])).toEqual([]);
  });

  it("une Schicht PAS ENCORE FINIE sort de la règle — on n'exige pas un constat qu'aucune porte n'accepte", () => {
    // `istFaellig` est le juge de la liste de travail : tant qu'il dit non,
    // « BEENDETE SCHICHTEN » ne montre pas la ligne, donc aucun bouton ne peut
    // trancher. Exiger le constat là serait le mur que ce banc refuse.
    expect(offeneAbwesenheiten([{ ...IONUT, faellig: false }])).toEqual([]);
    expect(offeneAbwesenheiten([{ ...IONUT, faellig: true }])).toHaveLength(1);
    const lundi = new Date("2026-08-31T00:00:00.000Z").toISOString();
    const nuit = { tag: 1, von: "22:00", bis: "06:00" };   // Di 01.09, 22:00→06:00
    expect(istFaellig(nuit, lundi, new Date("2026-09-02T03:00:00.000Z"))).toBe(false);
    expect(istFaellig(nuit, lundi, new Date("2026-09-05T12:00:00.000Z"))).toBe(true);
  });
});

describe("S63 ② POURQUOI c'est un défaut d'ARGENT : la paie ne lit jamais la présence", () => {
  it("`lib/lohn.js` ne connaît pas un seul `anwesen` — seul le constat commande", () => {
    expect(LOHN).not.toMatch(/anwesen/);
    // Et le constat, lui, coupe la paie : c'est la cellule « 0,00 h » de S63.
    expect(wirkungVon("nicht_durchgefuehrt")).toMatchObject({ lohn: false, zaehlt: false });
    // « offen » ne se prononce pas : la Schicht reste payée. C'est exactement
    // l'état dans lequel les cinq clics de KONF1 ont laissé Ionuț Marinescu.
    expect(wirkungVon("offen")).toBeNull();
    expect(wirkungVon("durchgefuehrt")).toBeNull();
  });

  it("les deux magasins ne se touchent pas : la clôture écrit `state:elkontrolle`, jamais le constat", () => {
    expect(KONTROLLE).toMatch(/KONTROLLE_KEY = "state:elkontrolle"/);
    expect(KONTROLLE).toMatch(/await sSet\(KONTROLLE_KEY, neu\)/);
    // La clôture n'APPELLE aucune porte de la Durchführung : c'est la mesure.
    // (le nom paraît bien dans un commentaire du §5.2 — d'où le `(` exigé :
    //  ce banc juge un appel, pas une phrase.)
    expect(KONTROLLE).not.toMatch(/durchfuehrungRepository\.setzen\(/);
    expect(KONTROLLE).not.toMatch(/import \{[^}]*durchfuehrungRepository/);
    expect(PORTE).not.toMatch(/durchfuehrungRepository\.setzen\(/);
  });

  it("la clé du constat est la MÊME des deux côtés — une seule autorité, `dsKey`", () => {
    expect(dsKey({ block: 0, tag: 1, pi: 0 })).toBe("b0:t1:p0");
    // La clé est celle de `dwKey` : `${tag}_${namensSchluessel(name)}` — et
    // `namensSchluessel` est un simple `clean().toLowerCase()`, il GARDE le ț
    // roumain. Un banc qui écrirait « ionut » mesurerait un autre homme.
    const state = { "KW36_ionuț marinescu": { schichten: {
      "b0:t1:p0": { st: "nicht_durchgefuehrt" } } } };
    expect(statusVon(state, "KW36", "Ionuț Marinescu", dsKey({ block: 0, tag: 1, pi: 0 })))
      .toBe("nicht_durchgefuehrt");
    expect(statusVon(state, "KW36", "Ayşe Demir", dsKey({ block: 0, tag: 1, pi: 1 })))
      .toBe("offen");
    expect(PKX).toMatch(/dsKey\(\{ block: g\.bi, tag: g\.tag, pi: p\.pi \}\)/);
  });
});

describe("S63 ③ LA PORTE — le cadenas refuse le silence, avant toute écriture", () => {
  it("« abgeschlossen » passe d'abord par `luecken`, et REND LA MAIN sans rien écrire", () => {
    expect(PORTE).toMatch(/if \(status === "abgeschlossen"\) \{/);
    // La porte VA CHERCHER la table du constat si l'écran vient d'ouvrir : un
    // cadenas ne se pose pas — et ne se refuse pas — sur une donnée non lue.
    expect(PORTE).toMatch(/const stand = durchQ\.data\s*\n\s*\|\| await durchfuehrungRepository\.list\(\)/);
    expect(PORTE).toMatch(/const fehlt = luecken\(g, stand\);/);
    const garde = PORTE.indexOf("const fehlt = luecken(g, stand)");
    const ecriture = PORTE.indexOf("kontrolleRepository.setzen");
    const frageDerBox = PORTE.indexOf("Kontrolle abschließen?");
    expect(garde).toBeGreaterThan(-1);
    // Le refus tombe AVANT le magasin — et avant même la question de la boîte :
    // on ne pose pas une question dont on jettera la réponse.
    expect(garde).toBeLessThan(ecriture);
    expect(garde).toBeLessThan(frageDerBox);
    expect(PORTE.slice(garde, ecriture)).toMatch(/return;/);
  });

  it("le refus NOMME les hommes, leur motif, et le bouton qui tranche", () => {
    expect(PORTE).toMatch(/Abwesend, aber nichts festgestellt — die Schicht würde bezahlt/);
    expect(PORTE).toMatch(/fehlt\.map\(\(l\) => l\.name \+ \(l\.grund \?/);
    expect(PORTE).toMatch(/BEENDETE SCHICHTEN.+✓ Durchgeführt oder ✗ Nicht durchgeführt/);
    // Un refus se dit en rouge, pas en gris : c'est un acte empêché.
    expect(PORTE).toMatch(/"err"\)/);
  });

  it("la contradiction se LIT sans cliquer — la ligne est dans la carte, pas seulement dans le toast", () => {
    expect(PKX).toMatch(/const fehltBefund = luecken\(g\);/);
    expect(PKX).toMatch(/\{!zu && darf && fehltBefund\.length > 0 &&/);
    // Les deux phrases passent par tt() : elles se liront en ro et en tr.
    expect(PKX).toMatch(/tt\("Abwesend, aber nichts festgestellt — die Schicht würde bezahlt"\)/);
    expect(PKX).toMatch(/tt\("Die Anwesenheit allein geht nicht in den Lohn/);
  });

  it("« ✓ Situation bestätigen » et « ↩ wieder öffnen » ne sont PAS bloqués — seul le cadenas l'est", () => {
    // Le verrou (n°95) est ce qui rend la contradiction irrattrapable ; confirmer
    // une situation ou rouvrir n'enferme rien et ne promet pas le Lohn.
    // 04.11.2026 · AUD-D07-G2-007 : « bestätigt » a désormais SA garde (début de Schicht, liste des
    // non-contrôlés) — à part ; le cadenas, lui, ne bloque toujours ni bestätigt ni offen.
    const garde = PORTE.slice(PORTE.indexOf('if (status === "abgeschlossen")'),
      PORTE.indexOf('if (pruefungGilt(status))'));   // 13.11 OUI M1 (…5maz) : repère de fin seul (faute 11, même ligne 204)
    expect(garde).not.toMatch(/bestaetigt/);
    expect(garde).not.toMatch(/"offen"/);
  });
});

// ============================================================
//  ④ À L'ÉCRAN, AU BANC — la ligne que le mesureur n'a jamais eue.
//
//  Le récit de S63 joué en dur : Baustelle P-4103, nuit du mardi 22:00→06:00,
//  Ionuț Marinescu marqué ABSENT avec son motif, Ayşe Demir PRÉSENTE, aucun
//  constat de Durchführung. On rend le composant réel — pas une maquette —
//  et on lit dans le HTML ce que l'Einsatzleitung a sous les yeux.
// ============================================================
const TAG = "24.08-30.08";
const MONTAG = new Date("2026-08-24T00:00:00.000Z").toISOString();

/** Une semaine à UNE Baustelle, un service de NUIT le mardi, deux hommes. */
function woche() {
  const b = emptyBlock();
  b.titles[1] = "P-KETTE-S63 Frankfurt Ost Gleis 7";
  b.days[1] = { ...b.days[1], uhrzeit: "22:00-06:00", kunde: "DB Netz", anr: "A-4103" };
  const poste = (nom) => ({ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d === 1 ? "150 SA" : "", gemeldet: d === 1 ? nom : "",
    abgerechnet: "", auto: "" })) });
  b.pers = [poste("Ionuț Marinescu"), poste("Ayşe Demir")];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

/** `durch` = l'état de `state:durchfuehrung`. On le pose DANS LE MAGASIN et
 *  DANS LE CACHE : un rendu serveur n'a qu'une passe, la requête n'a pas le
 *  temps de revenir — et c'est justement la garde `!stand` de l'écran, qui
 *  n'accuse personne tant que la table n'est pas lue. */
const rendre = (anwesen, durch = {}) => {
  queryClient.setQueryData(DURCH_QK, durch);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(PraesenzKontrolle, {
      week: woche(), drole: "einsatzleiter", ist: {}, anwesen,
      setAnwesen: () => {}, setIst: () => {}, toast: () => {},
    })));
};

/** Les clés de `state:anwesen` : `${weekTag}_${bi}_${d}_${pi}`. */
const IONUT_KEY = `${TAG}_0_1_0`;
const AYSE_KEY = `${TAG}_0_1_1`;

describe("S63 ④ À L'ÉCRAN (banc de rendu) — la contradiction se lit sans cliquer", () => {
  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    setActiveLang("de");
    queryClient.clear();
    await sSet(DURCH_KEY, {});
  });

  it("l'absent SANS constat est nommé sur la carte, avec la phrase qui dit l'argent", () => {
    const html = rendre({ [IONUT_KEY]: { st: "abwesend", grund: "unentschuldigt · nicht erschienen" },
      [AYSE_KEY]: { st: "anwesend" } });
    expect(html, "la carte de la Schicht est bien rendue").toContain("P-KETTE-S63");
    expect(html).toContain("Abwesend, aber nichts festgestellt");
    expect(html).toContain("die Schicht würde bezahlt");
    expect(html).toContain("Ionu");                       // l'homme est NOMMÉ
    expect(html).toContain("BEENDETE SCHICHTEN");         // et la sortie aussi
    // La présente n'est jamais accusée par cette ligne.
    expect(html.slice(html.indexOf("Abwesend, aber nichts"),
      html.indexOf("Abwesend, aber nichts") + 400)).not.toContain("Ay");
  });

  it("personne d'absent : la ligne n'existe pas — l'écran ne crie pas dans le vide", () => {
    const html = rendre({ [IONUT_KEY]: { st: "anwesend" }, [AYSE_KEY]: { st: "anwesend" } });
    expect(html).toContain("P-KETTE-S63");
    expect(html).not.toContain("Abwesend, aber nichts festgestellt");
  });

  it("le CONSTAT posé fait disparaître la ligne — et le bouton de clôture reste offert", async () => {
    // « ✗ Nicht durchgeführt » a été cliqué dans BEENDETE SCHICHTEN : le
    // magasin du constat porte la Schicht d'Ionuț.
    const constat = { [`${TAG}_ionuț marinescu`]: { schichten: {
      "b0:t1:p0": { st: "nicht_durchgefuehrt", grundId: "nicht_erschienen" } } } };
    await sSet(DURCH_KEY, constat);
    const html = rendre({ [IONUT_KEY]: { st: "abwesend", grund: "unentschuldigt" },
      [AYSE_KEY]: { st: "anwesend" } }, constat);
    expect(html).toContain("P-KETTE-S63");
    expect(html).not.toContain("Abwesend, aber nichts festgestellt");
    expect(html).toContain("Kontrolle abschließen");
  });

  it("MÊME CHOSE quand on décide de PAYER quand même — la décision vaut, le silence non", () => {
    const html = rendre({ [IONUT_KEY]: { st: "abwesend", grund: "Krank (AU)" } },
      { [`${TAG}_ionuț marinescu`]: { schichten: {
        "b0:t1:p0": { st: "durchgefuehrt" } } } });
    expect(html).toContain("P-KETTE-S63");
    expect(html).not.toContain("Abwesend, aber nichts festgestellt");
  });

  it("TANT QUE LA TABLE N'EST PAS LUE, l'écran n'accuse personne", () => {
    queryClient.setQueryData(DURCH_QK, undefined);
    const html = renderToStaticMarkup(createElement(
      QueryClientProvider, { client: queryClient },
      createElement(PraesenzKontrolle, {
        week: woche(), drole: "einsatzleiter", ist: {},
        anwesen: { [IONUT_KEY]: { st: "abwesend", grund: "unentschuldigt" } },
        setAnwesen: () => {}, setIst: () => {}, toast: () => {},
      })));
    expect(html).toContain("P-KETTE-S63");
    expect(html).not.toContain("Abwesend, aber nichts festgestellt");
  });
});

describe("S63 ⑤ LE FAUX ROUGE, dit en toutes lettres : le vrai bouton est ailleurs", () => {
  it("le déclencheur des 4 corrections de S63 est « ✗ Nicht durchgeführt », dans BEENDETE SCHICHTEN", () => {
    // C'est CE bouton — pas « 🔒 Kontrolle abschließen » — qui ouvre le motif
    // Pflicht, appelle la commande, écrit `state:durchfuehrung` et fait sonner
    // la cloche `kritisch` du Mitarbeiter.
    expect(BOARD).toMatch(/✗ \{tt\("Nicht durchgeführt"\)\}/);
    expect(BOARD).toMatch(/onClick=\{\(\) => ausfallSpeichern\(z\)\}/);
    expect(BOARD).toMatch(/await setze\(z, "nicht_durchgefuehrt", \{ grundId, notiz \}\)/);
    expect(BOARD).toMatch(/befundZuerstLegen\(\{/); expect(BOARD).toMatch(/z\.status, durchfuehrungAbschliessen\)/);   // Z3 26.12 : le constat passe toujours par la commande, rangé d abord sur l appareil (befundWarten1226.js)
    // et le compteur que les deux mesureurs regardaient est celui de CE panneau
    expect(BOARD).toMatch(/<Kpi l="Nicht durchgeführt" v=\{df\.bilanz\.nichtDurchgefuehrt\}/);
  });

  it("les deux panneaux vivent bien sur le même écran — la confusion était lisible", () => {
    expect(BOARD).toMatch(/PRÄSENZ-KONTROLLE — PLAN ⇄ REALITÄT/);
    expect(BOARD).toMatch(/BEENDETE SCHICHTEN/);
    expect(BOARD).toMatch(/<PraesenzKontrolle week=\{week\}/);
  });
});
