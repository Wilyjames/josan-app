// ============================================================
//  LAUF 4 · D2 · 25.10.2026 — LES LONGUES LISTES DEFILENT DANS LEUR CADRE,
//  PLUS DANS LA PAGE.
//
//  ORDRE DE LE PROPRIÉTAIRE (25.10.2026) : « ouvre l app dans le browser interne..la
//  ou il ya des longues liste qui fait a ce qu on doit bcp scroller..tu repare
//  cela..je t ai dit que la taille des info doit avoir un taille standart..et
//  puis pourque la taille ne soit pas indefinie il faut mettre un systeme de
//  scrollage..repere dans tout l application les zone a long defilement et met
//  ce systeme de scrollage » — puis, capture de l ecran Mitteilungen : « ici
//  par exemple c est enorme..ca doit etre corriger...et pour les miteilung les
//  messages archivees doivent etre en bas ».
//
//  LA LOI ETAIT DEJA ECRITE, ET ELLE N ETAIT PAS TENUE. styles.js l.3515
//  porte depuis le 18.07 : « les tableaux ne doivent pas etre unendlich grand
//  — 40 Mitarbeiter -> taille fixe et on scrolle », et la maison a l idiome
//  (`max-height:min(Xvh,Ypx);overflow:auto` : .tbl-wrap, .kf-liste,
//  .table-scroll, .feed-scroll, .nc-body). Onze listes ne l avaient jamais
//  recu.
//
//  MESURE AU NAVIGATEUR INTERNE (staging, train 12, compte master, 1440x900,
//  scrollHeight du document / hauteur de la fenetre) :
//
//    vue             page       ecrans   conteneur non borne
//    unterkunft      92 013 px  102,2    .uke-liste        91 033 px (90)
//    stamm           68 794 px   76,4    .fnl-liste        58 954 px (125)
//    datencenter     55 659 px   61,8    .dz-tabelle       53 962 px (340) *
//    msgs            10 770 px   12,0    .msgs-list         7 523 px (125)
//    durchfuehrung    9 611 px   10,7    .pkx               6 309 px (26)
//    assistent        9 234 px   10,3    .kat-wrap          7 674 px (17)
//    lohnmonat        8 687 px    9,7    .sec-b > .drow     7 410 px (192)
//    ln               7 887 px    8,8    .sec-b > .ln-card  6 163 px (26)
//    antr             7 092 px    7,9    .sec-b > .antrag-row
//    todos            5 537 px    6,2    .aufg-liste        2 652 px (35)
//    abwesenheiten    5 060 px    5,6    .sec-b > .kf-item  3 930 px (19)
//    qmcockpit        3 450 px    3,8    .qmu-raeume        1 316 px (6)
//    stamm (PSA)         — relevée après la pose —  .sec-b>.psa-row 1 438 px (13)
//
//  * LE DATENCENTER A DEMANDE UNE REPONSE AVANT D ETRE CORRIGE. Sa borne
//    avait ete retiree PAR CLAUSE — la clause 311 du Wortlaut, « le cadre du
//    tableau ne defile plus en hauteur dans la page » (styles.js
//    l.16760-16762), tenue par le banc `wortlaut-311-redesign-fenetre-3` ET
//    son mutant. La question a ete posee avec sa mesure (borne remise : la
//    page tombe de 55 659 a 2 236 px, 61,8 -> 2,5 ecrans) ; reponse recue
//    dans la fenetre du lot le 25.10 : « corrige et continu ». La borne
//    revient AU BUREAU SEULEMENT ; sous 620 px les lignes sont des CARTES et
//    la clause 311 tient toujours « none », ce que son banc exige encore.
//
//  ET L ECRAN QUE LE PROPRIÉTAIRE A MONTRE porte un second defaut, de structure :
//  la liste des fils du Baustellen-Chat (`DispoChatFaeden`) est un
//  `.kf-liste GANZ`, et `.ganz` ANNULE nommement la borne de la maison
//  (styles.js l.3533, posee le 04.09 pour les Stellungnahmen et la
//  Noten-Uebersicht, « jamais dans une lucarne de 60 vh »). La liste des
//  fils n est ni une Stellungnahme ni une note : elle porte UNE CARTE PAR
//  BAUSTELLE DE LA SEMAINE, donc quarante cartes le jour ou la semaine en
//  compte quarante. Mesure du 25.10 : 758 px pour sept fils — le defaut est
//  dans la classe, pas encore dans le chiffre, et c est pour cela qu il faut
//  le prendre maintenant.
//
//  CE QUE CE BANC NE FAIT PAS : il ne juge pas l ORDRE des fils archives.
//  `archivierteNachUnten` existe depuis le 11.09 (logic.js l.345) et
//  `wochenFaeden` la traverse en DERNIER (l.397) ; la mesure a l ecran du
//  25.10 (sept fils, tous archives) ne montre aucun ecart. Ce banc le PROUVE
//  une fois de plus a l ecran, sur une semaine MELANGEE que la mesure du jour
//  ne pouvait pas produire — et il n y a rien a corriger la.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../../styles.js";

const CHAT_QUELLE = readFileSync(
  fileURLToPath(new URL("../../modules/chat/components/DispoChatFaeden.jsx", import.meta.url)), "utf8");

// ------------------------------------------------------------
//  LA CASCADE, LUE SANS NAVIGATEUR. On ne lit pas « la regle existe quelque
//  part » : on lit LA DERNIERE declaration qui gagne pour un selecteur, car
//  c est elle qui s applique. `.dz-tabelle>.table-scroll` est declaree deux
//  fois dans la feuille (l.16762 l annulait) : seule la derniere compte.
// ------------------------------------------------------------
function regeln(selecteur) {
  const out = [];
  const re = new RegExp("(^|[},;\\n])\\s*" + selecteur.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\{([^}]*)\\}", "g");
  for (const m of css.matchAll(re)) out.push(m[2]);
  return out;
}
/** Le groupe de selecteurs de la regle standard : on y cherche un membre. */
const BLOC_STANDARD = (() => {
  const i = css.indexOf("== ANKER-D2-LANGE-LISTEN ==");
  return i < 0 ? "" : css.slice(i);
})();
function imStandard(selecteur) {
  if (!BLOC_STANDARD) return false;
  const i = BLOC_STANDARD.indexOf("max-height:var(--h-lange-liste)");
  if (i < 0) return false;
  const debut = BLOC_STANDARD.lastIndexOf("}", i) + 1;
  return BLOC_STANDARD.slice(debut, i).includes(selecteur);
}

// Les zones mesurees le 25.10, avec leur conteneur.
const ZONEN = [
  ["unterkunft", ".uke-liste"],
  ["stamm", ".fnl-liste"],
  ["msgs", ".msgs-list"],
  ["durchfuehrung", ".pkx"],
  ["assistent", ".kat-wrap"],
  ["lohnmonat", ".sec-b:has(>.drow)"],
  ["ln", ".sec-b:has(>.ln-card)"],
  ["antr", ".sec-b:has(>.antrag-row)"],
  ["todos", ".aufg-liste"],
  ["abwesenheiten", ".sec-b:has(>.kf-item)"],
  ["qmcockpit", ".qmu-raeume"],
  // relevee APRES la pose, en rebalayant ce qui restait non borne
  ["stamm (PSA)", ".sec-b:has(>.psa-row)"],
  // le Datencenter, rentre dans le groupe le 25.10 apres la reponse de le propriétaire
  ["datencenter", ".dz-tabelle>.table-scroll"],
];

describe("D2 · le defilement standard des longues listes", () => {
  it("la maison a UNE regle commune, pas dix regles ad hoc", () => {
    expect(BLOC_STANDARD, "le bloc == ANKER-D2-LANGE-LISTEN == est absent de styles.js").not.toBe("");
    // un jeton, donc une seule valeur a changer si le propriétaire veut une autre taille
    expect(css, "le jeton --h-lange-liste n'est pas declare").toMatch(/--h-lange-liste:\s*min\(\d+vh,\s*\d+px\)/);
    // l idiome de la maison, pas un autre : min(Xvh,Ypx) + overflow auto
    const i = BLOC_STANDARD.indexOf("max-height:var(--h-lange-liste)");
    expect(i, "la regle standard n'emploie pas le jeton").toBeGreaterThan(-1);
    expect(BLOC_STANDARD.slice(i, i + 160)).toMatch(/overflow-y:auto/);
  });

  it("la taille standard est celle que la maison ecrit deja pour .kf-liste", () => {
    // .kf-liste est LA liste de l application (139 emplois, 45 fichiers,
    // styles.js l.17819) : sa borne EST la taille standard d un bloc d info.
    const valeur = (css.match(/--h-lange-liste:\s*(min\([^)]*\))/) || [])[1];
    expect(valeur, "le jeton n'a pas de valeur lisible").toBeTruthy();
    const kf = regeln(".kf-liste").find((d) => d.includes("max-height"));
    expect(kf, "la regle .kf-liste{max-height:…} a disparu de la feuille").toBeTruthy();
    expect(valeur.replace(/\s/g, ""), "la taille standard s'ecarte de celle de .kf-liste")
      .toBe((kf.match(/max-height:(min\([^)]*\))/) || [])[1].replace(/\s/g, ""));
  });

  for (const [vue, sel] of ZONEN) {
    it(`la zone mesuree de « ${vue} » (${sel}) recoit le defilement standard`, () => {
      expect(imStandard(sel), `${sel} n'est pas dans le groupe de la regle standard`).toBe(true);
    });
  }

  it("a l impression, aucune liste n'est coupee : le jeton passe a none", () => {
    // Une borne de 60 vh a l impression couperait la liste au milieu de la
    // feuille — la maison le dit deja pour .table-scroll (l.899).
    const impr = css.slice(css.indexOf("== ANKER-D2-LANGE-LISTEN =="));
    expect(impr).toMatch(/@media\s+print\s*\{[^}]*--h-lange-liste:\s*none/);
  });

  it("le champ de recherche d'une liste bornee reste visible quand elle defile", () => {
    // .msgs-list porte SA recherche DANS la liste (App.jsx l.13824) : bornee
    // sans rien d autre, le champ partirait vers le haut au premier coup de
    // molette et on chercherait un Mitarbeiter sans voir le champ.
    // et au MEME poids que la regle qui pose sa marge (l.1445, .inp.msearch),
    // sinon `margin-top:0` perdrait et le contenu defilerait au-dessus d'elle.
    const r = regeln(".msgs-list>.inp.msearch");
    expect(r.length, "aucune regle ne fixe la recherche de .msgs-list").toBeGreaterThan(0);
    expect(r.join(" ")).toMatch(/position:sticky/);
  });

  it("aucune couleur en dur dans le bloc neuf (charte 4B point 1)", () => {
    const bloc = BLOC_STANDARD.slice(0, BLOC_STANDARD.indexOf("---- fin ANKER-D2-LANGE-LISTEN ----"));
    expect(bloc, "le bloc n'est pas refermé").not.toBe("");
    // on juge les declarations, pas les commentaires
    const sansCommentaire = bloc.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(sansCommentaire.match(/#[0-9a-fA-F]{3,8}\b/g) || [], "couleur ecrite en dur").toEqual([]);
    expect(sansCommentaire.match(/\brgba?\(/g) || [], "couleur ecrite en dur (rgb)").toEqual([]);
  });
});

// ============================================================
//  L ECRAN MITTEILUNGEN : LA LISTE DES FILS N EST PLUS « GANZ ».
// ============================================================
describe("D2 · la liste des fils du Baustellen-Chat est bornee", () => {
  // ------------------------------------------------------------
  //  Inhaber 04.11 (profil LN, capture de cet écran) : « ce n'est pas beau
  //  du tout cette fenêtre, ça doit être optimisé et hyper méga mieux
  //  designé ». La borne du 25.10 avait produit un DOUBLE défilement : une
  //  lucarne de 60 vh avec sa barre et ses flèches DANS la page qui défile,
  //  et une carte coupée en haut sous le bandeau « Nur Lesen ». L'ordre du
  //  04.11 retient UN seul défilement, celui de la page. Ce qui tenait la
  //  page courte (« quarante cartes ») est tenu autrement : les fils
  //  ARCHIVÉS sont repliés sous « Archiv (n) ». L'épingle dit donc
  //  maintenant : pas de lucarne sur la liste des fils, archives repliées.
  // ------------------------------------------------------------
  it("la liste des fils n'est plus une lucarne : un seul defilement, les archives repliees", () => {
    expect(CHAT_QUELLE, "la liste des fils redevient une lucarne bornee").not.toMatch(/className="kf-liste[^"]*"/);
    expect(CHAT_QUELLE).not.toMatch(/className="[^"]*chat-schichtliste[^"]*"/);
    expect(CHAT_QUELLE, "la liste des fils").toContain('className="bc-liste"');
    expect(CHAT_QUELLE, "les archives sont dans un depliant")
      .toContain('<details className="bc-archiv" open={aktive.length === 0}>');
  });

  it("et la classe qui la nomme recoit AUSSI la borne, pour les deux autres ecrans de fils", () => {
    // `.chat-schichtliste` porte les fils chez le Mitarbeiter
    // (MaChatSchichten l.255) et la boite de reception du bureau
    // (DispoPosteingang l.135) : ni l une ni l autre n est un .kf-liste.
    expect(imStandard(".chat-schichtliste"), ".chat-schichtliste hors du groupe standard").toBe(true);
  });
});

// ============================================================
//  LA TAILLE DES BLOCS D INFO — « la taille des info doit avoir un taille
//  standart » (le propriétaire, 25.10).
//
//  MESURE DU 25.10, hauteur MEDIANE d un item, au navigateur, 1440 x 900 :
//    msgs .msgs-item        59 px      todos .aufg-liste>li    68 px
//    durchfuehrung .pkx-card 222 px    assistent .kat-gruppe  428 px
//    stamm .fnl-liste>*     449 px
//  Tous tiennent dans la fenetre standard (540 px a cette hauteur d ecran).
//
//  UN SEUL n y tient pas : `.uke-fall`, le cas d un Mitarbeiter dans l
//  Unterkunft — 972 px de MEDIANE sur 90 cas (939 au plus court, 1 112 au
//  plus long), presque DEUX fenetres. Borner la liste ne suffisait donc pas :
//  on y lisait un cas a la fois, et la moitie d un cas a l ecran. Cela ne se
//  repare pas dans la feuille — c est le CAS qui est hors standard.
//
//  CE QUI CHANGE : le cas se replie. Restent toujours visibles ce qui sert a
//  CHOISIR quel cas ouvrir — le nom, le chantier, la pastille d etat, les
//  motifs, la prochaine action — et, s il y en a une, l ERREUR (role=alert :
//  une alerte cachee dans un depliant ferme n est pas une alerte). Le reste
//  (les huit faits, la recherche externe, l offre, la decision) passe
//  derriere un `summary`, l idiome deja employe sur CET ecran
//  (`.uke-fiche-auf`, styles.js l.14238) et ailleurs dans la maison
//  (`.dz-erkl`, `.antrag-archiv`, `.chat-abt-archiv`). C est aussi la lettre
//  de la clause 502 : « les depliants restent replies pour que la grille
//  reste dans le premier ecran et demi ».
// ============================================================
const UKE_QUELLE = readFileSync(fileURLToPath(
  new URL("../../modules/unterkunft/components/UnterkunftEntscheidung.jsx", import.meta.url)), "utf8");

describe("D2 · le cas de l Unterkunft tient dans la taille standard", () => {
  const i = (motif) => UKE_QUELLE.indexOf(motif);

  it("le cas porte un depliant, et il est ferme a l ouverture", () => {
    expect(i('className="uke-fall-mehr"'), "le cas n'a pas de depliant").toBeGreaterThan(-1);
    // pas d attribut `open` : le depliant nait ferme, comme la clause 502
    const bloc = UKE_QUELLE.slice(i('className="uke-fall-mehr"') - 60, i('className="uke-fall-mehr"') + 120);
    expect(bloc, "le depliant s'ouvre tout seul").not.toMatch(/\bopen\b/);
  });

  it("ce qui sert a CHOISIR un cas reste dehors : identite, etat, motifs, prochaine action", () => {
    const d = i('className="uke-fall-mehr"');
    for (const [quoi, marque] of [["l'identite", 'className="uke-fall-kopf"'],
      ["l'etat", 'unterkunft-entscheidung.fall.stand'],
      ["les motifs", 'unterkunft-entscheidung.fall.motiv'],
      ["la prochaine action", 'unterkunft-entscheidung.fall.aktion']]) {
      expect(i(marque), `${quoi} a disparu`).toBeGreaterThan(-1);
      expect(i(marque), `${quoi} est tombe DANS le depliant`).toBeLessThan(d);
    }
  });

  it("les huit faits et la decision passent DANS le depliant", () => {
    const d = i('className="uke-fall-mehr"');
    expect(d, "le cas n'a pas de depliant : rien n'est dedans").toBeGreaterThan(-1);
    for (const [quoi, marque] of [["les faits", 'className="uke-fakten"'],
      ["la recherche externe", 'unterkunft-entscheidung.fall.suche'],
      ["la decision", 'unterkunft-entscheidung.fall.wahl']]) {
      expect(i(marque), `${quoi} a disparu`).toBeGreaterThan(-1);
      expect(i(marque), `${quoi} est reste DEHORS`).toBeGreaterThan(d);
    }
  });

  it("l'ERREUR reste dehors : une alerte dans un depliant ferme n'est pas une alerte", () => {
    const d = i('className="uke-fall-mehr"');
    expect(d, "le cas n'a pas de depliant").toBeGreaterThan(-1);
    const fin = UKE_QUELLE.indexOf("</details>", d);
    expect(fin, "le depliant n'est pas referme").toBeGreaterThan(-1);
    const err = i('unterkunft-entscheidung.fall.fehler');
    expect(err, "le bloc d'erreur a disparu").toBeGreaterThan(-1);
    expect(err, "l'erreur est tombee dans le depliant").toBeGreaterThan(fin);
    expect(UKE_QUELLE.slice(err - 200, err + 200)).toMatch(/role="alert"/);
  });

  it("le `summary` est une cible de 44 px, comme le reste de l'ecran", () => {
    const r = regeln(".uke-fall-mehr-auf");
    expect(r.length, "la classe du summary n'existe pas dans la feuille").toBeGreaterThan(0);
    expect(r.join(" "), "cible plus petite que le pouce").toMatch(/min-height:var\(--tap\)/);
  });
});

// ============================================================
//  L ORDRE DES FILS ARCHIVES, A L ECRAN, SUR UNE SEMAINE MELANGEE.
// ============================================================
const p2 = (n) => String(n).padStart(2, "0");
const inTagen = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
function wochenTag(montag) {
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  return `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}`
    + `-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}
/** Une semaine dont les Baustellen sont planifiees SUR DES JOURS CHOISIS :
 *  les jours passes rendent le fil archive, les jours a venir le laissent
 *  vivant. L ordre des blocs est volontairement l INVERSE de l ordre voulu —
 *  un tri qui ne ferait rien laisserait les archives en tete. */
function gemischteWoche() {
  const montag = inTagen(-3); // mercredi dernier -> la semaine enjambe aujourd hui
  const blocks = [
    { nom: "A-ARCHIV-1", tage: [0] },       // il y a 3 jours  -> archive
    { nom: "B-ARCHIV-2", tage: [1] },       // il y a 2 jours  -> archive
    { nom: "C-AKTIV-1", tage: [4] },        // dans 1 jour     -> vivant
    { nom: "D-ARCHIV-3", tage: [2] },       // il y a 1 jour   -> archive
    { nom: "E-AKTIV-2", tage: [5, 6] },     // dans 2 et 3     -> vivant
  ].map(({ nom, tage }) => {
    const days = [];
    for (let d = 0; d < 7; d++) days.push(tage.includes(d) ? { uhrzeit: "07:00-16:00", kunde: "K" } : {});
    return { titles: [nom], addr: nom, days,
      pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { gemeldet: "Dorian Hellmann", funktion: "Monteur" } : {})) }] };
  });
  return { tag: wochenTag(montag), monday: montag, blocks };
}

vi.mock("../../modules/chat/hooks.js", async () => {
  const echt = await vi.importActual("../../modules/chat/logic.js");
  return {
    useKonversation: () => ({ list: [], laedt: false, fehler: null, refresh: () => {},
      senden: async () => ({}), alsGelesen: async () => {}, bearbeiten: async () => ({}),
      zuruecknehmen: async () => ({}), alsUngelesen: async () => ({}) }),
    useSchichtUnread: () => ({}),
    useMaBaustellen: (data, name) => echt.maBaustellen(data, name),
    useMaSchichten: (data, name) => echt.maSchichten(data, name),
    chatBilanz: echt.chatBilanz,
  };
});

const { default: DispoChatFaeden } = await import("../../modules/chat/components/DispoChatFaeden.jsx");

describe("D2 · « les messages archivés doivent être en bas » — a l ecran", () => {
  it("sur une semaine melangee, AUCUN fil archive ne parait au-dessus d'un fil vivant", () => {
    const woche = gemischteWoche();
    const data = { weeks: [woche], stammdaten: { mitarbeiter: [{ id: "dh", name: "Dorian Hellmann" }] } };
    const html = renderToStaticMarkup(
      <DispoChatFaeden data={data} week={woche} me={{ id: "s", name: "Sabine" }}
        tt={(s) => s} drole="einsatzleiter" />);
    // l ordre RENDU, lu sur le point d etat de la carte (Inhaber 04.11 : le
    // chip d etat est devenu un point `.bc-status`, et les archives sont
    // repliees sous « Archiv (n) », APRES les vivants)
    const suite = [...html.matchAll(/bc-status ist-(?:archiv|aktiv)"><span class="bc-punkt" aria-hidden="true"><\/span>(archiviert|aktiv)</g)].map((m) => m[1]);
    expect(suite.length, "l'ecran n'a rendu aucune carte de fil").toBeGreaterThan(3);
    expect(suite, "la semaine d'essai ne melange pas les deux etats").toContain("aktiv");
    expect(suite, "la semaine d'essai ne melange pas les deux etats").toContain("archiviert");
    const dernierVivant = suite.lastIndexOf("aktiv");
    const premierArchive = suite.indexOf("archiviert");
    expect(dernierVivant, `ordre rendu : ${suite.join(",")}`).toBeLessThan(premierArchive);
  });
});
