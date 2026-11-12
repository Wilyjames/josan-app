// ============================================================
//  21.08 · DÉFAUT n°313 — L'AUSWEIS EXPIRÉ NE PORTAIT AUCUN BORD.
//
//  MESURÉ À L'ÉCRAN, en production, profil Administrator, chunk
//  `index-DXwvFUKv.js`, cloche 84, période « Woche » — bords gauches
//  CALCULÉS (`getComputedStyle().borderLeftColor`), pas des noms de classe :
//
//      .nc-item.p-kritisch   rgb(162, 51, 47)     · pastille rouge
//      .nc-item.p-wichtig    rgb(176, 106, 34)    · pastille ambre
//      .nc-item.p-info       rgb(234, 229, 219)   · pastille grise
//      .nc-item.p-hoch       rgba(0, 0, 0, 0)     ← ENTIÈREMENT TRANSPARENT
//      .nc-item.p-normal     rgba(0, 0, 0, 0)     ← ENTIÈREMENT TRANSPARENT
//
//  Population du jour : 4 × `p-hoch`, 4 × `p-normal`, 2 × `p-kritisch`,
//  29 × `p-info`. Et les quatre `p-hoch` portaient ces titres-là :
//
//      « Dokument ABGELAUFEN » — T14-MA-C · BÜP-Ausweis, expiré depuis le
//      2026-08-01, « nicht mehr planbar »
//      « TÜV-Termin planen »  — FINALTEST-FZ-02, TÜV expiré depuis le
//      2026-08-09
//
//  LA CONTRADICTION EST DANS UNE SEULE LIGNE DE CODE. `VerwaltungBereich`
//  l.76 écrit `prioritaet: weg ? "hoch" : "wichtig"` : le document EXPIRÉ
//  reçoit délibérément la priorité la PLUS HAUTE des deux — et rendait un
//  bord transparent, pendant que son cadet « Dokument läuft ab » recevait
//  son ambre. Le plus grave était le moins visible. Ce n'est pas une règle
//  de métier qui manquait : c'est la table d'affichage qui n'était appliquée
//  qu'à moitié.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. Le mot est écrit, il est
//  transporté, il est stocké, il arrive jusqu'au `className` — et là, plus
//  aucun lecteur ne le connaît. `.nc-item` déclare `border-left:3px solid
//  transparent` : une classe inconnue ne rate pas sa couleur, elle hérite du
//  NÉANT. Un défaut d'habit qui ne lève aucune erreur, dans aucun log.
//
//  LA TABLE N'EST PAS INVENTÉE — l'application se l'est donnée trois fois :
//    · `PRIO_WORT` (lib/aktionen.js)    : `hoch → "wichtig"`
//    · l'en-tête de groupe (l.87-88)    : `stufe "hoch" → p-wichtig`, reste → p-info
//    · `TODO_PRIO` (koordination)       : `info · wichtig · kritisch`, et tout
//                                         autre mot = « Unbekannte Priorität »
//  On applique donc à l'ITEM la table que le GROUPE applique déjà.
//
//  POURQUOI NORMALISER À L'AFFICHAGE ET NON AUX 20 SITES D'ÉCRITURE — et le
//  motif est MESURÉ, pas esthétique : `notifications/logic.js#istOffen` lit le
//  champ STOCKÉ et traite `kritisch` (exige un accusé) autrement que `wichtig`
//  (exige une lecture). Réécrire les sources `hoch → wichtig` ferait basculer
//  EN SILENCE huit notifications de « Infos » vers « Zu erledigen » et
//  changerait le compteur de la cloche : un changement de DEVOIR, pas d'habit.
//  Le cas ⑫ ci-dessous épingle que ce comportement-là ne bouge pas.
//
//  LES VALEURS ATTENDUES viennent de la mesure d'écran ci-dessus et des tables
//  que l'application déclare elle-même — jamais du code corrigé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

import { prioKlasse, PRIO_KLASSEN, PRIO_WORT, PRIO_STUFEN } from "../aktionen.js";
// Les VRAIS voisins métier — aucune de ces tables n'est recopiée ici.
import { MAHN_STUFEN } from "../../modules/kraftstoff/logic.js";
import { AU_MAHN_STUFEN } from "../../modules/abwesenheit/logic.js";
import { tuevMeldungStufen } from "../../modules/fuhrpark/logic.js";
import { materialUebergabeAnnahmeNotif } from "../../modules/notifications/ereignisse.js";
import { istOffen, gruppiere } from "../../modules/notifications/logic.js";
import { TODO_PRIO } from "../../modules/koordination/logic.js";

const src = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const STYLES = src("../../styles.js");
const CENTER = src("../../modules/notifications/components/NotificationCenter.jsx");
// 03.09 (17 h 30) : le bloc d emission des echeances est descendu au magasin
// (dokumentAblaufMelden, reparation R07 ⑥) — le banc lit la source d aujourd hui.
const VERWALTUNG = src("../../modules/verwaltung/repository.js");
const FZ_WAECHTER = src("../../modules/fuhrpark/components/FuhrparkWaechter.jsx");
const FG_KONFLIKT = src("../../modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx");
const UK_REPO = src("../../modules/unterkunft/repository.js");

/** Ce que la FEUILLE DE STYLE habille réellement — lu dans styles.js, jamais
 *  écrit à la main : c'est le consommateur, et c'est lui qui décide. Dédupliqué
 *  parce que `p-info` y figure deux fois (le thème sombre le repeint). */
const HABILLEES = [...new Set([...STYLES.matchAll(/\.nc-item\.p-([a-z]+)\s*\{[^}]*border-left-color/g)]
  .map((m) => m[1]))];

/** L'ANCIENNE expression de la ligne 47, telle qu'elle était avant ce défaut.
 *  Elle sert au rouge-avant : on ne devine pas le passé, on le rejoue. */
const ancienneKlasse = (prioritaet) => prioritaet || "info";

// ============================================================
//  ÉTAGE UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n°313 · UNIT — `prioKlasse` ne rend jamais un habit que la feuille de style ignore", () => {
  it("① la feuille de style habille exactement trois mots, et ce sont ceux de PRIO_KLASSEN", () => {
    expect([...HABILLEES].sort()).toEqual(["info", "kritisch", "wichtig"]);
    expect([...PRIO_KLASSEN].sort()).toEqual([...HABILLEES].sort());
  });

  it("② `.nc-item` déclare un bord TRANSPARENT par défaut — d'où le néant, et non une erreur", () => {
    expect(STYLES).toMatch(/\.nc-item\{[^}]*border-left:3px solid transparent/);
  });

  it("③ les trois mots connus sont rendus à l'identique", () => {
    expect(prioKlasse("kritisch")).toBe("kritisch");
    expect(prioKlasse("wichtig")).toBe("wichtig");
    expect(prioKlasse("info")).toBe("info");
  });

  it("④ `hoch → wichtig` n'est pas un choix de ce correctif : c'est PRIO_WORT", () => {
    expect(PRIO_WORT.hoch).toBe("wichtig");
    expect(prioKlasse("hoch")).toBe("wichtig");
  });

  it("⑤ `normal` et `niedrig` retombent sur `info` — la table de l'en-tête de groupe", () => {
    expect(prioKlasse("normal")).toBe("info");
    expect(prioKlasse("niedrig")).toBe("info");
  });

  it("⑥ une priorité ABSENTE garde le défaut d'avant : `info`", () => {
    expect(prioKlasse(undefined)).toBe("info");
    expect(prioKlasse(null)).toBe("info");
    expect(prioKlasse("")).toBe("info");
  });

  it("⑦ un mot qu'AUCUNE table ne connaît retombe sur `info` — et non sur le néant", () => {
    for (const inconnu of ["warnung", "mittel", "mega", "extrem", "dringend", "42"])
      expect(prioKlasse(inconnu)).toBe("info");
  });

  it("⑧ quoi qu'on lui donne, la sortie appartient aux classes habillées", () => {
    const bizarres = [0, 1, {}, [], true, false, " KRITISCH ", "Wichtig", "HOCH"];
    for (const x of bizarres) expect(HABILLEES).toContain(prioKlasse(x));
    // La casse et les espaces ne changent pas le rang.
    expect(prioKlasse(" KRITISCH ")).toBe("kritisch");
    expect(prioKlasse("Wichtig")).toBe("wichtig");
    expect(prioKlasse("HOCH")).toBe("wichtig");
  });
});

// ============================================================
//  ÉTAGE KETTE — les VRAIS modules voisins, dans LES DEUX SENS
//  amont : producteur → prioKlasse    aval : prioKlasse → feuille de style
// ============================================================
describe("n°313 · KETTE amont — ce que les modules voisins écrivent réellement", () => {
  it("⑨ Kraftstoff : les trois étages de relance (table réelle) trouvent tous leur habit", () => {
    const mots = MAHN_STUFEN.map((s) => s.prioritaet);
    expect(mots).toContain("normal"); // l'étage 3 jours — le transparent d'hier
    for (const m of mots) expect(HABILLEES).toContain(prioKlasse(m));
    expect(prioKlasse(MAHN_STUFEN[0].prioritaet)).toBe("info");
    expect(prioKlasse(MAHN_STUFEN[1].prioritaet)).toBe("wichtig");
    expect(prioKlasse(MAHN_STUFEN[2].prioritaet)).toBe("kritisch");
  });

  it("⑩ Abwesenheit : la table AU réelle, même chaîne, même résultat", () => {
    const mots = AU_MAHN_STUFEN.map((s) => s.prioritaet);
    expect(mots).toContain("normal");
    for (const m of mots) expect(HABILLEES).toContain(prioKlasse(m));
  });

  it("⑪ Fuhrpark : un véhicule dont le TÜV est EXPIRÉ ne lève plus que le plancher critique, et il est habillé", () => {
    // Le véhicule mesuré en production : FINALTEST-FZ-02, TÜV au 2026-08-09.
    // Depuis le 02.09 (campagne des 245, R12) : un TÜV DÉJÀ expiré ne rejoue plus les
    // paliers 60 et 30 — ils sont derrière nous ; il ne lève que le plancher 7.
    const stufen = tuevMeldungStufen({ id: "fz-n313", kennzeichen: "FINALTEST-FZ-02",
      tuevBis: "2026-08-09" }, new Date("2026-08-21T08:00:00"));
    expect(stufen.map((s) => s.stufe)).toEqual([7]);
    // Le mot est choisi par le composant : `stufe <= 7 ? kritisch : <= 30 ? hoch : normal`.
    expect(FZ_WAECHTER).toMatch(/stufe <= 7 \? "kritisch" : stufe <= 30 \? "hoch" : "normal"/);
    const mots = stufen.map((s) => (s.stufe <= 7 ? "kritisch" : s.stufe <= 30 ? "hoch" : "normal"));
    expect(mots).toEqual(["kritisch"]);
    expect(mots.map(prioKlasse)).toEqual(["kritisch"]);
    for (const m of mots) expect(HABILLEES).toContain(prioKlasse(m));
  });

  it("⑫ Verwaltung : le document EXPIRÉ n'est plus MOINS visible que celui qui va expirer", () => {
    // La ligne qui porte la contradiction, lue dans le module lui-même.
    expect(VERWALTUNG).toMatch(/prioritaet: weg \? "hoch" : "wichtig"/);
    const expire = prioKlasse("hoch");     // « Dokument ABGELAUFEN »
    const bientot = prioKlasse("wichtig"); // « Dokument läuft ab »
    expect(HABILLEES).toContain(expire);
    expect(expire).toBe(bientot); // même rang déclaré → même habit, jamais moins
    // ROUGE-AVANT : hier, l'expiré n'avait AUCUNE règle et l'autre en avait une.
    expect(HABILLEES).not.toContain(ancienneKlasse("hoch"));
    expect(HABILLEES).toContain(ancienneKlasse("wichtig"));
  });

  it("⑬ Notifications : les builders réels d'`ereignisse.js` restent intacts", () => {
    const refus = materialUebergabeAnnahmeNotif({ artikel: "P-TEST40-Kegel", menge: 0,
      mengeAbgelehnt: 2, maName: "Alex Nguefack", annahme: "abgelehnt" });
    const ok = materialUebergabeAnnahmeNotif({ artikel: "P-TEST40-Kegel", menge: 2,
      maName: "Alex Nguefack", annahme: "voll" });
    expect(refus.prioritaet).toBe("wichtig");
    expect(ok.prioritaet).toBe("info");
    expect(prioKlasse(refus.prioritaet)).toBe("wichtig");
    expect(prioKlasse(ok.prioritaet)).toBe("info");
  });

  it("⑭ Fahrgemeinschaft et Unterkunft écrivent `warnung` — un mot hors des DEUX vocabulaires", () => {
    // Le constat est nommé, pas déguisé : ces quatre sites existent bel et bien.
    expect(FG_KONFLIKT).toMatch(/prioritaet: "warnung"/);
    expect(UK_REPO).toMatch(/prioritaet: "warnung"/);
    expect(PRIO_STUFEN).not.toContain("warnung");
    expect(TODO_PRIO).not.toContain("warnung");
    // ROUGE-AVANT : `p-warnung` n'a jamais existé dans la feuille de style.
    expect(HABILLEES).not.toContain("warnung");
    // Après : l'habit par défaut, pas le néant.
    expect(prioKlasse("warnung")).toBe("info");
  });
});

describe("n°313 · KETTE aval — ce que la feuille de style et les autres lecteurs reçoivent", () => {
  it("⑮ l'item construit sa classe par `prioKlasse`, plus par le champ brut", () => {
    expect(CENTER).toMatch(/className=\{"nc-item p-" \+ prioKlasse\(n\.prioritaet\)/);
    expect(CENTER).not.toMatch(/"nc-item p-" \+ \(n\.prioritaet \|\| "info"\)/);
    expect(CENTER).toMatch(/import \{[^}]*prioKlasse[^}]*\} from "\.\.\/\.\.\/\.\.\/lib\/aktionen\.js"/);
  });

  it("⑯ l'en-tête de GROUPE garde sa table intacte — et `prioKlasse` la reproduit mot pour mot", () => {
    // Q12 est GELÉE sur le sujet de l'en-tête : cette ligne ne bouge pas.
    expect(CENTER).toMatch(/"nc-gruppe p-" \+ \(g\.stufe === "kritisch" \? "kritisch"[\s\S]{0,80}g\.stufe === "hoch" \? "wichtig" : "info"\)/);
    const entete = (stufe) => (stufe === "kritisch" ? "kritisch" : stufe === "hoch" ? "wichtig" : "info");
    for (const s of PRIO_STUFEN) expect(prioKlasse(s)).toBe(entete(s));
  });

  it("⑰ ROUGE-AVANT MESURÉ — hier, les mots réels des producteurs tombaient hors de la feuille de style", () => {
    const motsReels = [
      ...MAHN_STUFEN.map((s) => s.prioritaet),
      ...AU_MAHN_STUFEN.map((s) => s.prioritaet),
      "hoch", "normal", "warnung", // Fuhrpark, Verwaltung, Fahrgemeinschaft, Unterkunft
    ];
    const orphelins = [...new Set(motsReels.map(ancienneKlasse).filter((c) => !HABILLEES.includes(c)))];
    expect(orphelins.sort()).toEqual(["hoch", "normal", "warnung"]);
    // Et aujourd'hui : plus un seul orphelin.
    expect(motsReels.map(prioKlasse).filter((c) => !HABILLEES.includes(c))).toEqual([]);
  });

  it("⑱ L'AUTRE LECTEUR A ÉTÉ DÉCIDÉ — `hoch` porte désormais le devoir d'un `wichtig`", () => {
    // HISTOIRE DE CE CAS, ET POURQUOI IL A CHANGÉ DE SENS.
    // Le 21.08, le n°313 réparait l'HABIT et disait, à raison, qu'un habit
    // n'est pas un rang : il refusait de normaliser à la source parce que
    // cela aurait fait basculer ces avis de « Infos » vers « Zu erledigen »
    // SANS décision. Ce cas gardait donc la mesure d'alors : `istOffen` ne
    // bougeait pas, et la question partait en file (Q13).
    // Le 27.08, le propriétaire a tranché — Wortlaut 173, branche (a) : « partout où
    // la cloche et ses suites jugent une priorité, `hoch` est entendu comme
    // `wichtig` ». Le n°344 l'exécute. Le cas garde son objet (l'AUTRE
    // lecteur), il porte maintenant la règle décidée.
    const dok = { id: "n313-dok", prioritaet: "hoch", titel: "Dokument ABGELAUFEN",
      created_at: "2026-08-20T09:00:00Z" };
    const tuev = { id: "n313-tuev", prioritaet: "normal", titel: "TÜV-Termin planen",
      created_at: "2026-08-20T09:00:00Z" };
    const echt = { id: "n313-echt", prioritaet: "wichtig", titel: "Dokument läuft ab",
      created_at: "2026-08-20T09:00:00Z" };
    expect(istOffen(dok)).toBe(true);    // n°344 — le périmé demande enfin un geste
    expect(istOffen(tuev)).toBe(false);  // `normal` n'est PAS décidé : il ne bouge pas
    expect(istOffen(echt)).toBe(true);
    const { zuErledigen, infos } = gruppiere([dok, tuev, echt]);
    expect(zuErledigen.map((n) => n.id).sort()).toEqual(["n313-dok", "n313-echt"]);
    expect(infos.map((n) => n.id)).toEqual(["n313-tuev"]);
    // L'HABIT, LUI, EST INCHANGÉ — c'est ce que ce banc-ci garde : la classe
    // d'un `hoch` reste `p-wichtig`, et celle d'un `normal` reste `p-info`.
    expect(prioKlasse(dok.prioritaet)).toBe("wichtig");
    expect(prioKlasse(tuev.prioritaet)).toBe("info");
  });
});
