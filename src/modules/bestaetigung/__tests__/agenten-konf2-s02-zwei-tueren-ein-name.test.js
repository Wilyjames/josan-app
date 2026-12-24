// ============================================================
//  S02 · KONF2 — « DAS TOR DER BESTÄTIGUNG (VOLLMACHT §3.4) », APRÈS LE
//  ROUGE DE CONFIRMATION DU 06.09.2026 (01 h).
//
//  CE QUI S'EST PASSÉ À L'ÉCRAN. Le correctif de S02 (rueck.js#wendeRueckAn,
//  UnbestaetigtBoard.jsx, SchichtBestaetigung.jsx) n'a PAS pu être lu vrai :
//  le rapport de confirmation ne conclut rien contre lui — « seulement non
//  confirmé ». Trois obstacles, tous NOMMÉS dans ce rapport, deux d'INSTRUMENT
//  et un de PRÉALABLE. Ce banc les répare à la porte, et fixe pour le prochain
//  mesureur ce qu'il ne faut plus deviner.
//
//  ① NAVIGATION AMBIGUË — « deux entrées de menu homonymes Bestätigungen ».
//     C'est vrai, à la lettre, et c'est mécanique : `unbest` sous KOMMUNIKATION
//     (le board « wer hat nicht bestätigt ») et `bestaetigungen` sous
//     PERSONAL & KOSTEN (la Personalakte) portent le MÊME libellé. `naviZu`
//     cherchait l'entrée DANS TOUT LE MENU et cliquait la première — celle dont
//     on venait, déjà active. La sonde lisait alors « WER HAT NICHT BESTÄTIGT
//     (5) » en croyant être dans la Personalakte, et rendait « écran non
//     atteint » sur un écran parfaitement sain (BestaetigungenTab est rendu
//     sans aucune garde dès `view="bestaetigungen"`). ROUGE D'INSTRUMENT.
//
//  ② COMPARAISON DE TEXTE CASSÉE PAR L'AVATAR — l'entrée du témoin dans
//     « Mitarbeiter-Ansicht » porte DEUX lignes (initiales, puis nom) : une
//     égalité stricte sur `innerText` ne matche jamais. Le banc S37 l'a écrit
//     le même soir ; la sonde de S02 ne l'avait pas encore appris.
//
//  ③ LE PRÉALABLE, ET SA CAUSE SUPPOSÉE FAUSSE. Le rapport avance « Funktion
//     non persistante sur la ligne, donc jamais comptée unbestätigt par
//     `unbestaetigteZeilen` ». RELECTURE DU CODE : la Funktion n'entre dans
//     AUCUNE de ces portes. `weekEinsaetze` compte le jour s'il porte
//     uhrzeit|kunde|anr|titre et la ligne si elle porte un nom
//     (gemeldet|abgerechnet) ; `funktion` n'y est jamais testé. Ce qui décide,
//     c'est LA SEMAINE : le board reçoit `data.weeks[wi]` — une seule — et son
//     panneau liste `alleVon(name)`, c'est-à-dire TOUTES les Schichten de cet
//     homme DANS CETTE SEMAINE, confirmées comprises. Une ligne absente ne peut
//     donc PAS vouloir dire « déjà confirmée par un lauf antérieur » (le motif
//     qu'écrivait la sonde) : elle dit « pas cette semaine-là », ou « pas ce
//     nom-là ». C'est la seule lecture qui explique le rapport — cinq lignes
//     lues pour le témoin, aucune ne nommant le Kasten.
//
//  CE BANC NE SÈME RIEN, N'OUVRE AUCUN NAVIGATEUR, N'ÉCRIT DANS AUCUN MAGASIN
//  RÉEL : logique pure, rendu statique, et relecture des sources servies.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../../lib/woche.js";
import { unbestaetigteZeilen, wendeRueckAn, neueRueckmeldung } from "../rueck.js";
import { sKey, statusFuer, schnappschuss, wochenStatus } from "../logic.js";
import { gleicherName, namensSchluessel } from "../../../lib/format.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { verlaufSuchen, refText } from "../../../lib/konsequenzen.js";
import { akteurPerson } from "../../../lib/verlauf.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import SchichtBestaetigung from "../components/SchichtBestaetigung.jsx";

const HIER = dirname(fileURLToPath(import.meta.url));
const lis = (p) => readFileSync(join(HIER, p), "utf8");
const APP = lis("../../../legacy/App.jsx");
const NAVI = lis("../../../../scripts/v10/schirm/proben/_a9-navi.mjs");
const SONDE = lis("../../../../scripts/v10/schirm/proben/s01-s02-s03-konf2-voie1.schirm.mjs");
const BOARD = lis("../components/UnbestaetigtBoard.jsx");

// Le sol du 06.09, tel qu'il a été joué : la semaine courante, le témoin
// partagé, notre Kasten le lundi — et la Schicht ÉTRANGÈRE du même homme que
// la sonde a réellement lue sur le board (« Di 22:00-06:00 · P-4103 »).
const MONTAG = new Date(2026, 7, 31);          // lundi 31.08.2026
const TAG = "31.08-06.09.26";
const TEMOIN = "P-R01-VOLLZEIT";
const KASTEN = "P-KETTE-KONF2-S01";
const FREMD = "P-4103 Frankfurt Ost Gleis 7";
const NADINE = "Nadine Roth";
const GRUND = "telefonisch bestaetigt, Akku leer";

const leereZeile = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function bloc(tag, titel, uhrzeit, funktion) {
  const b = emptyBlock();
  b.titles[tag] = titel;
  b.days[tag] = { ...b.days[tag], uhrzeit, kunde: "InfraGo" };
  const row = leereZeile();
  row.perDay[tag] = { funktion, gemeldet: TEMOIN, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return b;
}

/** La semaine du lauf. `funktion` : ce que le rapport soupçonne — on le fera
 *  varier. `mitKasten:false` : la MÊME semaine sans notre Kasten, c'est-à-dire
 *  ce que le board montre quand il regarde une AUTRE semaine que le plan. */
function woche({ funktion = "275 MO LF", mitKasten = true } = {}) {
  const blocks = [];
  if (mitKasten) blocks.push(bloc(0, KASTEN, "07:00-15:00", funktion));
  blocks.push(bloc(1, FREMD, "22:00-06:00", "100 SI"));
  return { tag: TAG, monday: MONTAG.toISOString(), blocks };
}

const porteNue = () => setBestaetigungsTor({ ab: "2026-08-04", conf: {}, conf2: {} });
const porteAvec = (conf2) => setBestaetigungsTor({ ab: "2026-08-04", conf: {}, conf2 });
const notre = (w) => weekEinsaetze(w).find((e) => e.baustelle === KASTEN);
// LA MÊME LIGNE QUE L'ÉCRAN, jamais une copie de la règle : `alleVon` est
// relu du source à l'assertion suivante.
const alleVon = (w, name) => weekEinsaetze(w).filter((e) => (e.wirk.zaehlt || e.unbestaetigt) && gleicherName(e.name, name));

afterEach(() => setBestaetigungsTor(null));

describe("S02 ① — le menu porte DEUX FOIS le même nom : la cause mécanique du rouge", () => {
  it("« Bestätigungen » est une entrée de KOMMUNIKATION *et* une entrée de PERSONAL & KOSTEN", () => {
    expect(APP).toMatch(/\["unbest","Bestätigungen",I\.clock\]/);
    expect(APP).toMatch(/\["bestaetigungen","Bestätigungen",I\.check\]/);
    // Deux entrées, deux ids, un seul libellé — dans DEUX groupes différents.
    const kom = APP.match(/\["KOMMUNIKATION",\[\[.*?\]\]\]/);
    const pers = APP.match(/\["PERSONAL & KOSTEN",\[\[.*?\]\]\]/);
    expect(kom, "le groupe KOMMUNIKATION").toBeTruthy();
    expect(pers, "le groupe PERSONAL & KOSTEN").toBeTruthy();
    expect(kom[0]).toContain('"Bestätigungen"');
    expect(pers[0]).toContain('"Bestätigungen"');
    expect(kom[0]).toContain('"unbest"');
    expect(pers[0]).toContain('"bestaetigungen"');
  });

  it("les deux sortent du MÊME `items.map` : le libellé seul ne peut pas les séparer", () => {
    // 30.09.2026 · P5 — LE FAIT EST LA BOUCLE UNIQUE, PAS LA PONCTUATION DE
    // SA BALISE. Ce cas citait le `<div>` au caractère près : le corps du
    // groupe porte désormais un `id` (c'est lui que l'`aria-controls` du
    // titre vise, menus 4A) et le cas rougissait alors que la boucle est
    // toujours la même, et toujours unique.
    expect(APP).toMatch(/<div className="side-grp-items"[^>]*>\{items\.map\(\(\[id,lbl,ic\]\)=>\{/);
    expect((APP.match(/\{items\.map\(\(\[id,lbl,ic\]\)=>/g) || []).length,
      "une seule boucle rend les entrées du menu").toBe(1);
    // …et le groupe « Mitarbeiter-Ansicht » emprunte la MÊME classe : ses
    // entrées sont des NOMS DE SALARIÉS, jamais des entrées de navigation.
    expect(APP).toMatch(/<div className=\{"side-grp mvs-grp"\+\(open\?" gopen":""\)\}/);
  });

  it("l'écran visé EXISTE et n'a aucune garde — ce n'était donc pas un refus de l'app", () => {
    const VB = lis("../../verwaltung/components/VerwaltungBereich.jsx");
    expect(VB).toMatch(/case "bestaetigungen":/);
    const TAB = lis("../../verwaltung/components/BestaetigungenTab.jsx");
    expect(TAB).toMatch(/data-testid="bestaetigungen-ma"/);
    expect(TAB).toMatch(/data-testid="bestaetigungen-vertreten"/);
  });
});

describe("S02 ② — `data-view` : le seul nom unique de ce menu (posé le 06.09)", () => {
  it("chaque entrée de nav descend son id de vue dans le DOM", () => {
    // 30.09.2026 · P5 — la boucle rend désormais un corps (`=>{ … return`)
    // pour calculer le libellé sans parenthèse et son chiffre ; le bouton
    // porte en plus son ancre. CE QUE CE CAS TIENT n'a pas bougé d'un mot :
    // `data-view={id}` est là, sur le bouton de l'entrée, et c'est le SEUL
    // nom unique de ce menu.
    expect(APP).toMatch(/\{items\.map\(\(\[id,lbl,ic\]\)=>\{[\s\S]{0,800}?<button key=\{id\} data-view=\{id\}/);
    expect(APP).toMatch(/<button key=\{id\} data-view=\{id\}[\s\S]{0,200}?className=\{view===id\?"on":""\}/);
  });

  it("rien d'autre ne bouge sur ce bouton : même classe active, même `go(id)`", () => {
    // AUDIT-2 G1 (07.11, jeton A ld37) : la tête comptée ouvre l'écran qui porte le compte (zentraleZiel) ; toujours par go(), le menu se ferme seulement si go() a ouvert.
    expect(APP).toMatch(/onClick=\{\(\)=>\{if\(go\(zk\?zentraleZiel\(zk\.glieder,zaehler,id\):id\)\)setMenuOpen\(false\);\}\}/);
    // Le bouton de la liste « Mitarbeiter-Ansicht » reste NU (piège épinglé
    // par le banc S37) : c'est ce qui garde les deux listes distinguables.
    const liste = APP.match(/\{list\.map\(m=><button key=\{m\.id\} onClick=\{\(\)=>onPick\(m\.name\)\}[\s\S]{0,140}?<\/button>\)\}/);
    expect(liste).toBeTruthy();
    expect(liste[0]).not.toMatch(/className=/);
    expect(liste[0]).not.toMatch(/data-view=/);
    expect(liste[0]).toMatch(/<span>\{m\.name\}<\/span>/);
  });
});

describe("S02 ③ — `naviZu` ne balaie plus tout le menu", () => {
  it("il préfère l'id de vue, puis le GROUPE nommé, et ne retombe qu'ensuite sur le menu entier", () => {
    expect(NAVI).toMatch(/const b = parVue\[0\] \|\| waehle\(dansGruppe\) \|\| waehle\(ueberall\);/);
    expect(NAVI).toMatch(/button\[data-view="\$\{vue\}"\]/);
    // Le repli reste VOLONTAIRE : une vingtaine de sondes nomment aujourd'hui
    // un groupe qui n'est pas celui de l'entrée (« LOHN » pour Lohn-Monat,
    // « SYSTEM » pour le Verlauf) et ne marchent que par lui.
    expect(NAVI).toMatch(/const ueberall = \[\.\.\.document\.querySelectorAll\(".side-grp:not\(\.mvs-grp\) \.side-grp-items button"\)\];/);
  });

  it("il n'attrape JAMAIS un nom de salarié : les trois listes excluent `.mvs-grp`", () => {
    // (1) par id de vue, (3) le menu entier : l'exclusion est dans le sélecteur.
    expect(NAVI).toContain('.side-grp:not(.mvs-grp) .side-grp-items button[data-view="${vue}"]');
    expect(NAVI).toContain('.side-grp:not(.mvs-grp) .side-grp-items button"');
    // (2) dans le groupe : la liste est ENRACINÉE dans un groupe qui n'est
    // déjà plus `.mvs-grp` — donc aucune entrée de salarié ne peut y entrer.
    expect(NAVI).toContain('document.querySelectorAll(".side-grp:not(.mvs-grp)")');
    expect(NAVI).toContain('const dansGruppe = grpEl ? [...grpEl.querySelectorAll(".side-grp-items button")] : [];');
  });

  it("le CHEMIN emprunté se mesure — deux entrées homonymes rendaient le même « ok »", () => {
    expect(NAVI).toMatch(/const wo = parVue\[0\] \? "data-view" : \(grpEl && dansGruppe\.includes\(b\) \? "gruppe" : "menu-global"\);/);
    expect(NAVI).toMatch(/o\.mesure\(`navi_wahl_/);
  });

  it("les trois repères que le banc S37 épingle sur cet outil sont intacts", () => {
    // 08.10.2026, chaine 15 : la branche de la parenthese devenue infobulle
    // (LAUF 3, fde022a2e) suit l egalite stricte ; celle ci reste la premiere.
    expect(NAVI).toMatch(/\.filter\(\(x\) => nu\(x\.innerText\) === nu\(e\)(\)|\s*\|\|)/);
    expect(NAVI).toContain('document.querySelector(".side-grp-items button.on")');
    // 14.09.2026 — CE BANC EPINGLAIT UNE LIGNE, PAS UNE PROPRIETE.
    // Il exigeait le texte exact `return { ok: sansBadge(aktiv) === ... };`.
    // Le 13.09 au soir, naviZu a cesse de lire l'entree active UNE fois apres
    // un delai fixe de 2 500 ms — un pari, perdu des que la machine peine :
    // trois profils ont rendu « aucune entree n'est active », et le MEME ecran
    // du MEME profil avait REUSSI trois heures plus tot. Il attend desormais le
    // FAIT, en relisant jusqu'a vingt secondes.
    // Ce que ce banc garde vraiment est INTACT : le verdict se lit sur `.on` et
    // se compare badge retire. On epingle donc les DEUX FAITS, plus l'attente
    // neuve — une propriete se garde par ce qu'elle affirme, jamais par
    // l'orthographe d'une ligne.
    expect(NAVI).toContain("sansBadge(aktiv) === sansBadge(eintrag)");
    expect(NAVI, "le verdict se lit sur l entree active du menu")
      .toContain('document.querySelector(".side-grp-items button.on")');
    expect(NAVI, "on attend le FAIT, jamais un delai devine")
      .toMatch(/finAktiv|for \(;;\) \{[\s\S]{0,400}lireAktiv\(\)/);
  });
});

describe("S02 ④ — l'avatar est du texte : la sonde lit le NŒUD DU NOM", () => {
  it("l'entrée du témoin se clique par `button > span`, jamais par égalité stricte", () => {
    expect(SONDE).toMatch(/document\.querySelectorAll\("\.mvs-grp \.side-grp-items button"\)/);
    expect(SONDE).toMatch(/const sp = b\.querySelector\("span"\);/);
    expect(SONDE).not.toMatch(/\[\.\.\.document\.querySelectorAll\("\.side-grp-items button"\)\]\.find\(\(b\) => \(b\.innerText \|\| ""\)\.trim\(\) === nom\)/);
  });

  it("le nœud existe bien, et l'avatar qui le précède imprime des initiales", () => {
    const avatar = APP.slice(APP.indexOf("function Avatar({id,name,size=44})"), APP.indexOf("function LogoChip"));
    expect(avatar).toMatch(/\{initials\(name\|\|"\?"\)\}/);
    expect(avatar).toMatch(/<div className="av" aria-hidden="true"/);   // retire du nom ACCESSIBLE, pas de innerText
  });
});

describe("S02 ⑤ — LE PRÉALABLE : ce n'est pas la Funktion, c'est LA SEMAINE", () => {
  it("la Funktion n'entre dans aucune de ces portes — la cause avancée par le rapport est fausse", () => {
    porteNue();
    const avec = notre(woche({ funktion: "275 MO LF" }));
    const sans = notre(woche({ funktion: "" }));
    expect(avec, "l'Einsatz du Montag AVEC Funktion").toBeTruthy();
    expect(sans, "l'Einsatz du Montag SANS Funktion").toBeTruthy();
    expect(sans.id).toBe(avec.id);
    expect(sans.unbestaetigt).toBe(true);
    expect(avec.unbestaetigt).toBe(true);
    expect(sans.zusagePflicht).toBe(avec.zusagePflicht);
    // Ce que la porte lit VRAIMENT : le jour, et un nom sur la ligne.
    const muet = woche();
    muet.blocks[0].pers[0].perDay[0].gemeldet = "";
    expect(notre(muet), "sans nom, aucun Einsatz — voilà la vraie porte").toBeFalsy();
  });

  it("avec la bonne semaine, le témoin EST sur le board, notre Kasten compris", () => {
    porteNue();
    const w = woche();
    const st = wochenStatus(w, {}, {});
    const zeilen = unbestaetigteZeilen(w, st, { waState: {}, erinnerungen: {} });
    const ligne = zeilen.find((z) => gleicherName(z.name, TEMOIN));
    expect(ligne, "la ligne du témoin sur le board").toBeTruthy();
    expect(ligne.gesamt).toBe(2);                       // notre Montag + la Schicht étrangère
    expect(alleVon(w, TEMOIN).map((e) => e.baustelle)).toContain(KASTEN);
  });

  it("UNE CONFIRMATION NE FAIT PAS DISPARAÎTRE LA LIGNE DU PANNEAU — le motif écrit à 1 h était faux", () => {
    porteNue();
    const w = woche();
    const e = notre(w);
    // La procuration §3.4, par le seul chemin d'écran : erfassen → validieren.
    const rueck = neueRueckmeldung({ tag: TAG, name: TEMOIN, umfang: "schicht", schichtKey: sKey(e),
      antwort: "bestaetigt", grund: GRUND, quelle: "telefon", erfasstVon: NADINE });
    const { schichten } = wendeRueckAn({}, rueck, [{ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }]);
    porteAvec({ [`${TAG}_${namensSchluessel(TEMOIN)}`]: { schichten } });

    const w2 = woche();
    const apres = notre(w2);
    expect(apres.unbestaetigt, "confirmée : elle n'est plus en attente").toBeFalsy();
    expect(apres.wirk.zaehlt, "…mais elle compte toujours").toBe(true);
    // DONC elle reste dans la liste du panneau « Rückmeldung erfassen ».
    expect(alleVon(w2, TEMOIN).map((x) => x.baustelle)).toContain(KASTEN);
  });

  it("sur une AUTRE semaine, elle n'y est pas — la seule lecture qui explique le rapport", () => {
    porteNue();
    const autre = woche({ mitKasten: false });
    expect(alleVon(autre, TEMOIN).map((e) => e.baustelle)).not.toContain(KASTEN);
    expect(alleVon(autre, TEMOIN)).toHaveLength(1);          // la seule Schicht étrangère, « P-4103 » — exactement ce qui a été lu
    expect(alleVon(autre, TEMOIN)[0].baustelle).toBe(FREMD);
  });

  it("l'écran ne montre qu'UNE semaine, et elle se CHOISIT : la sonde la lit et la repose", () => {
    // La règle, dans le source servi.
    expect(BOARD).toContain("const alleVon = (name, maId) => weekEinsaetze(week)");
    expect(BOARD).toContain(".filter((e) => (e.wirk.zaehlt || e.unbestaetigt) && gehoertPerson(e, { name, maId }));   // n°320");
    // PRÉMISSE RÉÉCRITE AVEC SA SOURCE (train 4) : 37d0a8c56 (O1, « le câblage
    // du stand A16 ») pose BestaetigungsStand AU-DESSUS du board, dans la même
    // branche `week?` — la même semaine, lue par les deux.
    expect(APP).toMatch(/\{view==="unbest"&&\(week\?<><BestaetigungsStand week=\{week\} statusMap=\{ub\.statusMap\} antraege=\{props\.antraege\}\/><UnbestaetigtBoard/);
    expect(APP).toMatch(/const week=data\.weeks\[wi\];/);
    // …et le sélecteur de semaine est bien rendu sur cet écran-là.
    expect(APP).toMatch(/\["plan","bilanz","wa","unbest","fuel","material","ln","durchfuehrung","msgs"\]\.includes\(view\)&&week&&<WeekPicker/);
    // Le geste de la sonde, désormais.
    expect(SONDE).toMatch(/async function lireSemaine\(page\)/);
    expect(SONDE).toMatch(/async function poseSemaine\(page, index\)/);
    expect(SONDE).toMatch(/s02_semaine_affichee_par_le_board/);
    expect(SONDE).not.toMatch(/probablement DEJA confirme par un lauf anterieur/);
  });
});

describe("S02 ⑥ — le Verlauf : « bestät » ne pouvait voir qu'une moitié du chemin", () => {
  it("des DEUX lignes que la procuration écrit, une seule porte le mot cherché", () => {
    expect(AKTION_LABEL.whatsapp_rueckmeldung_erfasst).toBe("WhatsApp-Rückmeldung erfasst");
    expect(AKTION_LABEL.whatsapp_rueckmeldung_validiert).toBe("WhatsApp-Rückmeldung bestätigt");
    expect(/bestät/i.test(AKTION_LABEL.whatsapp_rueckmeldung_erfasst), "la SAISIE ne dit pas « bestät »").toBe(false);
    expect(/R.ckmeldung/i.test(AKTION_LABEL.whatsapp_rueckmeldung_erfasst)).toBe(true);
    expect(/R.ckmeldung/i.test(AKTION_LABEL.whatsapp_rueckmeldung_validiert)).toBe(true);
    // …d'où le repère commun, posé dans la sonde.
    expect(SONDE).toMatch(/R\.ckmeldung\|bestät\|bestaet/);
  });

  it("la ligne se retrouve bien par le NOM de l'homme : `ref` le porte, la recherche le lit", () => {
    const eintrag = { ts: "2026-09-06T00:30:00.000Z", domaene: "bestaetigung", akteur: NADINE,
      aktion: "whatsapp_rueckmeldung_erfasst", vorher: null, nachher: "offen", grund: GRUND,
      ref: { tag: TAG, name: TEMOIN, rueckId: "wr-1" } };
    expect(refText(eintrag.ref)).toContain(TEMOIN);
    expect(verlaufSuchen([eintrag], { text: TEMOIN })).toHaveLength(1);
    expect(verlaufSuchen([eintrag], { text: "Rückmeldung" }), "cherchée par son action").toHaveLength(0); // l'action est un CODE dans l'entrée…
    expect(verlaufSuchen([eintrag], { text: "rueckmeldung" }), "…et le code, lui, se cherche").toHaveLength(1);
  });

  it("la trace est best-effort : un échec ne fait pas échouer le geste, et se lit en console", () => {
    const REPO = lis("../repository.js");
    expect(REPO).toMatch(/catch \(err\) \{ console\.warn\("\[bestaetigung\] Verlauf", err\); \}/);
    expect(REPO).toMatch(/aktion: "whatsapp_rueckmeldung_erfasst"/);
    expect(REPO).toMatch(/aktion: "whatsapp_rueckmeldung_validiert"/);
  });
});

describe("S02 ⑦ — les trois lignes de `repariert[]`, relues au banc sur le code servi", () => {
  it("[1] le magasin garde motif, canal, procuration et NOM (wendeRueckAn)", () => {
    porteNue();
    const w = woche();
    const e = notre(w);
    const rueck = neueRueckmeldung({ tag: TAG, name: TEMOIN, umfang: "schicht", schichtKey: sKey(e),
      antwort: "bestaetigt", grund: GRUND, quelle: "telefon", erfasstVon: NADINE });
    const { schichten, angewendet } = wendeRueckAn({}, rueck, [{ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }]);
    expect(angewendet).toEqual([sKey(e)]);
    const entree = schichten[sKey(e)];
    expect(entree.st).toBe("bestaetigt");
    expect(entree.quelle).toBe("telefon");
    expect(entree.grund).toBe(GRUND);
    expect(entree.stellvertretend).toBe(true);
    expect(entree.erfasst_von).toBe(NADINE);
  });

  it("[2] le nom qui signe est une PERSONNE : un libellé de rôle n'atteint pas le dossier", () => {
    expect(akteurPerson(DROLE_LABEL.einsatzleiter)).toBeNull();
    expect(akteurPerson({ name: NADINE })).toBe(NADINE);
    expect(BOARD).toContain('const wer = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "Disposition";');
  });

  it("[3] la carte de la Schicht porte le badge §3.4, son nom et son motif", () => {
    porteNue();
    const w = woche();
    const e = notre(w);
    const rueck = neueRueckmeldung({ tag: TAG, name: TEMOIN, umfang: "schicht", schichtKey: sKey(e),
      antwort: "bestaetigt", grund: GRUND, quelle: "telefon", erfasstVon: NADINE });
    const { schichten } = wendeRueckAn({}, rueck, [{ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }]);
    const status = statusFuer(e, w.monday, null, schichten[sKey(e)], true);
    expect(status.stellvertretend).toBe(true);
    const html = renderToStaticMarkup(createElement(SchichtBestaetigung, { e, status, onAntwort: () => {}, busy: false }));
    expect(html).toContain("🖊");
    expect(html).toContain(NADINE);
    expect(html).toContain("§3.4");
    expect(html).toContain(GRUND);
    // NOMMÉ, PAS ACCUSATEUR : le nom du Mitarbeiter n'apparaît nulle part
    // comme signataire de ce qu'il n'a pas signé.
    expect(html).not.toContain(TEMOIN);
  });

  it("une confirmation donnée EN PERSONNE n'affiche aucune mention", () => {
    porteNue();
    const w = woche();
    const e = notre(w);
    const status = { st: "bestaetigt", ts: "2026-09-06T00:00:00.000Z" };
    const html = renderToStaticMarkup(createElement(SchichtBestaetigung, { e, status, onAntwort: () => {}, busy: false }));
    expect(html).not.toContain("§3.4");
    expect(html).not.toContain("🖊");
  });
});
