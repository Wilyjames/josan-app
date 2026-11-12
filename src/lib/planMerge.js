// ============================================================
//  W2 · 29.09.2026 (clause 241 ② du Wortlaut) — PLUSIEURS PLANIFICATEURS
//  SUR LA MÊME SEMAINE, SANS COLLISION.
//
//  CE QUE LE PROPRIÉTAIRE A DIT : « Plusieur personne doivent pouvoir programmer le
//  plan en meme temps sans qu il y ai collision. »
//
//  LE FAIT, MESURÉ DANS LE CODE LE 29.09. Une semaine entière est UN seul
//  objet de magasin, `plan:week:<tag>` : `planungRepository.writeWeek` écrit
//  `packWeek(week)` d'un bloc (data/repositories/planung.js l.107). Deux
//  Einsatzleiter qui travaillent la même semaine — deux Kästen différents,
//  deux jours du même Kasten, peu importe — envoient chacun LEUR copie
//  complète. Le compare-and-swap du magasin (lib/storage.js, `versionen`)
//  refuse le second, et c'est la seule chose qui sauve aujourd'hui le
//  travail du premier : sans lui, le second l'effacerait sans un bruit.
//
//  ET LA REPRISE NE POUVAIT PAS AIDER. `mitWiederholung` (storage.js) rejoue
//  dix fois la mutation sur l'état frais — mais la mutation du plan, c'est
//  « écris CE blob ». Le rejouer réapplique exactement l'état périmé : « il
//  faut refaire la LECTURE aussi », dit l'en-tête de `mitWiederholung`, et
//  pour le plan il n'y avait rien à relire, puisque l'écran tient la semaine
//  entière en mémoire. Le plan ne passait d'ailleurs même pas par la file
//  (`planungRepository` est monté par `mitWache`, pas par
//  `seriellesRepository`) : le refus remontait tel quel au toast de l'écran.
//
//  CE QUE CE FICHIER APPORTE, ET RIEN DE PLUS. Une fonction PURE qui prend
//  trois semaines dépliées — celle que j'avais lue (`basis`), celle que je
//  viens de taper (`meins`), celle que le serveur porte maintenant
//  (`server`) — et rend la semaine à écrire, la liste de MES chemins qui
//  s'y sont appliqués, et les conflits RÉELS. Elle n'écrit rien, ne lit
//  aucun magasin, ne connaît ni React ni réseau : la porte qui s'en sert vit
//  dans `data/repositories/planung.js`.
//
//  LES CINQ RÈGLES QU'ELLE SUIT, ET AUCUNE N'EST UN GOÛT :
//
//  ① LA GARDE DU n°428 NE S'AFFAIBLIT PAS — LA FUSION EST SA CONDITION.
//     « Une page périmée ne réécrit pas sans condition. » Ici la page
//     périmée ne réécrit JAMAIS son blob : elle réécrit la version SERVEUR
//     sur laquelle ses propres changements ont été reposés, chemin par
//     chemin. Ce qu'elle n'a pas touché, elle ne le touche toujours pas.
//     Sans `basis` de confiance, il n'y a pas de fusion possible et la porte
//     retombe sur l'écriture d'avant, refus compris (voir la porte).
//
//  ② UN CONFLIT RÉEL NE SE TRANCHE PAS EN SILENCE. Quand le MÊME chemin a
//     changé des deux côtés vers deux valeurs différentes, le résultat garde
//     la valeur du SERVEUR — parce qu'elle est ENREGISTRÉE et que la mienne
//     ne l'est pas, et que détruire ce qui est enregistré est le seul acte
//     vraiment irréparable ici — et le conflit est RENDU avec les deux
//     valeurs. Ce n'est pas « le serveur gagne » : c'est « rien n'est
//     détruit tant que personne n'a choisi ». L'écran `PlanKonflikte` pose
//     la question, la porte `planKonfliktUebernehmen` exécute la réponse.
//
//  ③ L'IDENTITÉ D'UN KASTEN N'EST PAS SON INDEX. Elle se lit dans le `sid`
//     de ses cellules (lib/schichtId.js, F1 du 28.09). Un Kasten inséré par
//     l'un ne décale donc pas les modifications de l'autre. Quand un Kasten
//     n'a AUCUN sid — un objet bâti à la main, une fixture — la position
//     sert de pont, exactement comme `abgeleiteteSid` sert de pont pour une
//     cellule ; et ce pont est NOMMÉ dans `hinweise`, jamais tu.
//
//  ④ LES LIGNES DE PERSONNEL ET LES POSITIONS DE MATÉRIEL N'ONT PAS
//     D'IDENTITÉ DU TOUT. On les aligne donc par leur CONTENU (plus longue
//     sous-suite commune sur une empreinte de ligne), puis on apparie ce qui
//     reste, run par run. Une ligne ajoutée par l'un et une ligne modifiée
//     par l'autre ne se marchent plus dessus ; deux lignes ajoutées au même
//     endroit tiennent toutes les deux.
//
//  ⑤ « VIDE » ET « ABSENT » SONT LE MÊME FAIT, et c'est la convention de la
//     maison : `pfadeGeaendert` (planung.js l.510) ne compte pas `null` vs
//     `""` comme une différence. On la reprend mot pour mot, sinon deux
//     lectures de la même semaine se verraient en conflit sur des cases
//     vides.
//
//  CE QU'ELLE NE FAIT PAS. Elle ne fusionne pas l'INTÉRIEUR d'un tableau
//  niché dans le Zusatz d'une cellule (`z.kontakte`, `z.hinweise`) : ces
//  listes sont comparées ENTIÈRES. Deux personnes qui touchent le Zusatz de
//  la MÊME cellule le même jour obtiennent donc un conflit sur la liste,
//  jamais un mélange inventé. C'est nommé, mesuré au banc, et c'est le bon
//  défaut : une liste de contacts à demi fusionnée serait pire qu'une
//  question posée.
//
//  Bancs : src/lib/__tests__/w2-planmerge-drei-wege.test.js (UNIT) et
//  src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js (KETTE).
// ============================================================
import { packWeek, unpackWeek } from "./woche.js";
import { istAbgeleiteteSid } from "./schichtId.js";

/** Les codes de `hinweise` : un fait nommé, jamais un silence. */
export const HINWEIS = {
  /** Un Kasten sans aucun `sid` : son identité est retombée sur la position. */
  kastenOhneKennung: "kasten_ohne_kennung",
  /** Un Kasten supprimé d'un côté, modifié de l'autre. */
  kastenGeloeschtUndGeaendert: "kasten_geloescht_und_geaendert",
  /** L'ordre des Kästen a changé des deux côtés : celui du serveur reste. */
  reihenfolgeStrittig: "reihenfolge_strittig",
  /** Une liste nichée (Zusatz) a été reprise ENTIÈRE, faute d'identité. */
  listeGanzUebernommen: "liste_ganz_uebernommen",
};

/** Le chemin que porte l'ordre des Kästen, quand il se dispute. */
export const PFAD_REIHENFOLGE = "blocks.reihenfolge";

// ------------------------------------------------------------
//  LA MATIÈRE : comparer sans se tromper de vide.
// ------------------------------------------------------------
const istLeer = (v) => v === null || v === undefined || v === "";

/** Une forme canonique pour la COMPARAISON seule : les clés triées (deux
 *  chemins de construction ne posent pas les champs dans le même ordre), et
 *  tout vide ramené à `null` — la convention de `pfadeGeaendert`. */
function kanon(x) {
  if (istLeer(x)) return null;
  if (Array.isArray(x)) return x.map(kanon);
  if (typeof x === "object") {
    const o = {};
    for (const k of Object.keys(x).sort()) {
      const v = kanon(x[k]);
      if (v !== null) o[k] = v;
    }
    return o;
  }
  return x;
}
const marke = (x) => JSON.stringify(kanon(x));
/** L'égalité de la maison : `null`, `undefined` et `""` sont le même fait. */
export const gleichwertig = (a, b) => marke(a) === marke(b);
const kopie = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

// ------------------------------------------------------------
//  L'IDENTITÉ D'UN KASTEN (règle ③).
// ------------------------------------------------------------
/** Le `sid` de la première cellule qui en porte un, ou "" si le Kasten n'a
 *  aucune identité — et alors l'appelant le NOMME dans `hinweise`. */
export function kastenSchluessel(block) {
  // DEFAUT S077-1 — UN SID POSE PASSE DEVANT UN SID DERIVE. `unpackWeek`
  // pose un sid DERIVE sur toute cellule qui n en a pas, et ce sid-la est la
  // position deguisee (`schichtId.js` : « pont de migration, pas un
  // identifiant »). Un Kasten dont le lundi est encore sur le pont mais dont
  // le mercredi porte un vrai sid a bien une identité : on la cherche
  // partout avant de se rabattre sur le pont.
  let bruecke = "";
  for (const d of (block && block.days) || []) {
    const s = d && d.sid ? String(d.sid).trim() : "";
    if (!s) continue;
    if (!istAbgeleiteteSid(s)) return s;
    if (!bruecke) bruecke = s;
  }
  return bruecke;
}

/** Les clés d'une liste de Kästen, avec le pont de position pour ceux qui
 *  n'en ont pas. Le pont porte l'index : deux lectures de la MÊME semaine
 *  stockée le rendent identique, c'est tout ce qu'on lui demande. */
function kastenSchluessels(blocks) {
  const raus = [];
  const gesehen = new Set();
  (blocks || []).forEach((b, i) => {
    let k = kastenSchluessel(b);
    // DEFAUT S077-1 — UN SID DERIVE N EST PAS UNE IDENTITE. Il se recalcule
    // a chaque lecture depuis `tag|index|jour` : apres une insertion, le
    // Kasten de Nordstrecke et celui de Suedtunnel echangent leurs clés, et
    // la fusion apparie le mauvais Kasten chez l un avec le mauvais chez l
    // autre. `istAbgeleiteteSid` existe pour que le lecteur le SACHE au lieu
    // de le croire : un Kasten dont tous les sid sont sur le pont n a pas
    // d identité, et il se rapproche par son CONTENU (voir
    // `planZusammenfuehren`).
    if (istAbgeleiteteSid(k)) k = "";
    // Un sid en double (semaine bâtie à la main, duplication sans
    // `blockMitNeuenSids`) ne doit pas faire disparaître un Kasten : on le
    // distingue par sa position, et l'appelant l'apprend.
    if (!k || gesehen.has(k)) k = "@pos:" + i;
    gesehen.add(k);
    raus.push(k);
  });
  return raus;
}

// ------------------------------------------------------------
//  L'ALIGNEMENT D'UNE LISTE SANS IDENTITÉ (règle ④).
// ------------------------------------------------------------
/** Plus longue sous-suite commune sur les empreintes. Rend les couples
 *  d'index `[iA, iB]` des éléments IDENTIQUES, dans l'ordre. */
function gemeinsameFolge(a, b) {
  const n = a.length, m = b.length;
  // Table (n+1)×(m+1) : les listes d'un Kasten se comptent en dizaines.
  const t = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    }
  }
  const paare = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { paare.push([i, j]); i++; j++; }
    else if (t[i + 1][j] >= t[i][j + 1]) i++;
    else j++;
  }
  return paare;
}

/** L'alignement d'une liste latérale sur la base : pour chaque index de la
 *  base, l'index correspondant dans la liste (ou -1 = retiré) ; et les index
 *  de la liste qui n'existent pas dans la base (= ajoutés), chacun avec
 *  l'index de base APRÈS lequel il se pose.
 *
 *  Entre deux ancres, ce qui reste de part et d'autre est apparié
 *  POSITIONNELLEMENT : c'est ainsi qu'une ligne MODIFIÉE se reconnaît comme
 *  la même ligne, et non comme une suppression suivie d'un ajout. */
export function ausrichten(basis, seite) {
  const mb = (basis || []).map(marke);
  const ms = (seite || []).map(marke);
  const anker = gemeinsameFolge(mb, ms);
  const zu = new Array(mb.length).fill(-1);
  const neu = [];                       // { index, nach } — `nach` = index base
  let ib = 0, is = 0;
  const lauf = (bisB, bisS, nach) => {
    const restB = [], restS = [];
    for (let i = ib; i < bisB; i++) restB.push(i);
    for (let i = is; i < bisS; i++) restS.push(i);
    const paare = Math.min(restB.length, restS.length);
    for (let k = 0; k < paare; k++) zu[restB[k]] = restS[k];
    for (let k = paare; k < restS.length; k++) neu.push({ index: restS[k], nach });
    // restB au-delà de `paare` reste à -1 : retiré de ce côté.
  };
  for (const [ab, as] of anker) {
    lauf(ab, as, ib - 1);
    zu[ab] = as;
    ib = ab + 1; is = as + 1;
  }
  lauf(mb.length, ms.length, ib - 1);
  return { zu, neu };
}

// ------------------------------------------------------------
//  LA FUSION D'UNE VALEUR (règles ② et ⑤).
// ------------------------------------------------------------
function neuerLauf() {
  return { uebernommen: [], konflikte: [], hinweise: [] };
}
const merkeHinweis = (lauf, code, pfad) => {
  if (!lauf.hinweise.some((h) => h.code === code && h.pfad === pfad)) {
    lauf.hinweise.push({ code, pfad });
  }
};

/** Le cœur : trois valeurs, un verdict.
 *   · les deux côtés d'accord            → cette valeur ;
 *   · moi seul ai changé                 → la mienne, et le chemin est repris ;
 *   · le serveur seul a changé           → la sienne, sans un mot ;
 *   · les deux, différemment             → CELLE DU SERVEUR + un conflit.
 *  `atomar` : cette valeur se compare ENTIÈRE (un tableau niché du Zusatz). */
function werteFusion(lauf, pfad, b, m, s, atomar) {
  if (gleichwertig(m, s)) return kopie(s);
  if (gleichwertig(m, b)) return kopie(s);          // le serveur seul a bougé
  if (gleichwertig(s, b)) { lauf.uebernommen.push(pfad); return kopie(m); }
  lauf.konflikte.push({ pfad, meins: kopie(m), server: kopie(s), basis: kopie(b) });
  if (atomar) merkeHinweis(lauf, HINWEIS.listeGanzUebernommen, pfad);
  return kopie(s);                                   // ② rien d'enregistré ne meurt
}

/** Un objet quelconque, champ par champ. Un tableau niché est ATOMIQUE (il
 *  n'a pas d'identité, et en inventer une serait pire que la question). */
function objektFusion(lauf, pfad, b, m, s) {
  const basis = b && typeof b === "object" ? b : {};
  const meins = m && typeof m === "object" ? m : {};
  const server = s && typeof s === "object" ? s : {};
  // Un côté qui n'est plus un objet du tout : la valeur se tranche entière.
  if ([b, m, s].some((x) => x != null && typeof x !== "object")) {
    return werteFusion(lauf, pfad, b, m, s, false);
  }
  const felder = [...new Set([...Object.keys(basis), ...Object.keys(meins), ...Object.keys(server)])].sort();
  const raus = {};
  for (const f of felder) {
    const p = pfad ? `${pfad}.${f}` : f;
    const bv = basis[f], mv = meins[f], sv = server[f];
    const wert = (bv && typeof bv === "object" && !Array.isArray(bv))
      || (mv && typeof mv === "object" && !Array.isArray(mv))
      || (sv && typeof sv === "object" && !Array.isArray(sv))
      ? objektFusion(lauf, p, bv, mv, sv)
      : werteFusion(lauf, p, bv, mv, sv, Array.isArray(bv) || Array.isArray(mv) || Array.isArray(sv));
    // ON GARDE LA CASE VIDE. Un champ que `unpackWeek` pose à `""` fait partie
    // de la FORME que la maison promet : le retirer ferait revenir `undefined`
    // dans le tableau plié, et l'invariant « aller-retour sans perte » tombe
    // (mesuré au banc ㉘). Seul un objet devenu VIDE s'en va — il n'ajoute
    // rien qui n'était pas stocké.
    const leeresObjekt = wert && typeof wert === "object" && !Array.isArray(wert) && Object.keys(wert).length === 0;
    if (!leeresObjekt) raus[f] = wert;
  }
  return raus;
}

/** L'alignement par une ANCRE : une ligne de personnel est « la ligne d'une
 *  personne », une position de matériel est « la position d'un article. » Quand
 *  chaque élément porte une ancre, et qu'aucune ne se répète, l'identité est
 *  VRAIE et un réordonnancement cesse de ressembler à une suppression suivie
 *  d'un ajout (mesuré au banc ⑳). Rend `null` quand l'ancre ne tient pas. */
function ausrichtenNachAnker(basis, seite, anker) {
  const schluessel = (liste) => {
    const raus = [], gesehen = new Set();
    for (const e of liste) {
      const k = anker(e);
      if (!k || gesehen.has(k)) return null;                 // ancre absente ou répétée
      gesehen.add(k); raus.push(k);
    }
    return raus;
  };
  const kB = schluessel(basis), kS = schluessel(seite);
  if (!kB || !kS) return null;
  const idx = new Map(kS.map((k, i) => [k, i]));
  const zu = kB.map((k) => (idx.has(k) ? idx.get(k) : -1));
  const bekannt = new Set(kB);
  const neu = [];
  let nach = -1;
  kS.forEach((k, i) => {
    if (bekannt.has(k)) { nach = kB.indexOf(k); return; }
    neu.push({ index: i, nach });
  });
  return { zu, neu };
}

/** Une liste sans identité PROPRE (lignes de personnel, positions de
 *  matériel). `anker` est facultatif : quand il tient des trois côtés, il
 *  donne une identité vraie ; sinon on retombe sur le contenu. */
function listeFusion(lauf, pfad, b, m, s, elementFusion, anker) {
  const basis = b || [], meins = m || [], server = s || [];
  if (gleichwertig(meins, basis)) return kopie(server);      // je n'y ai pas touché
  if (gleichwertig(server, basis)) {
    lauf.uebernommen.push(pfad);
    return kopie(meins);
  }
  const nachAnker = anker
    ? [ausrichtenNachAnker(basis, meins, anker), ausrichtenNachAnker(basis, server, anker)]
    : [null, null];
  const aM = nachAnker[0] && nachAnker[1] ? nachAnker[0] : ausrichten(basis, meins);
  const aS = nachAnker[0] && nachAnker[1] ? nachAnker[1] : ausrichten(basis, server);
  const raus = [];
  // DEFAUT JOSAN-V2-R16 — LE CHEMIN D UN CONFLIT EST CELUI DU RESULTAT.
  // Les chemins se batissaient sur l index de la BASE (`${pfad}.${i}`), et
  // `konfliktAnwenden` les applique a la semaine FUSIONNEE, ou l index n est
  // pas le meme des qu une ligne a ete ajoutee ou retiree avant. « Garder la
  // mienne » reposait donc ma valeur sur la LIGNE D UN AUTRE. L index du
  // resultat est `raus.length` au moment ou l element y entre.
  const verschwunden = [];
  const einfuegen = (nach) => {
    // Le serveur d'abord (c'est l'enregistré), puis moi : deux ajouts au même
    // endroit tiennent tous les deux, et l'ordre est le même à chaque rejeu.
    for (const n of aS.neu) if (n.nach === nach) raus.push(kopie(server[n.index]));
    for (const n of aM.neu) if (n.nach === nach) { lauf.uebernommen.push(`${pfad}.+${raus.length}`); raus.push(kopie(meins[n.index])); }
  };
  einfuegen(-1);
  for (let i = 0; i < basis.length; i++) {
    const im = aM.zu[i], is = aS.zu[i];
    if (im < 0 && is < 0) { einfuegen(i); continue; }        // retiré des deux côtés
    if (im < 0) {
      // Je l'ai retiré ; le serveur l'a gardé. S'il l'a aussi MODIFIÉ, la
      // modification enregistrée ne meurt pas d'une suppression non
      // enregistrée : elle reste, et la question est posée.
      if (gleichwertig(server[is], basis[i])) { einfuegen(i); continue; }
      lauf.konflikte.push({ pfad: `${pfad}.${raus.length}`, meins: null, server: kopie(server[is]), basis: kopie(basis[i]) });
      raus.push(kopie(server[is])); einfuegen(i); continue;
    }
    if (is < 0) {
      // Le serveur l'a retiré. Ma modification ne ressuscite pas en silence
      // ce que quelqu'un a supprimé : la suppression tient, et ce que
      // j'avais tapé part dans le conflit — rien n'est perdu du rapport.
      if (!gleichwertig(meins[im], basis[i])) {
        // L element n est PAS dans le resultat : son chemin ne doit designer
        // aucune autre ligne. Il se fixe apres la boucle, au-dela de la
        // longueur finale, pour que `konfliktAnwenden` reponde « ce chemin
        // n existe plus » au lieu d ecrire sur la ligne du voisin.
        const k = { pfad: "", meins: kopie(meins[im]), server: null, basis: kopie(basis[i]) };
        verschwunden.push(k);
        lauf.konflikte.push(k);
      }
      einfuegen(i); continue;
    }
    raus.push(elementFusion(lauf, `${pfad}.${raus.length}`, basis[i], meins[im], server[is]));
    einfuegen(i);
  }
  verschwunden.forEach((k, n) => { k.pfad = `${pfad}.${raus.length + n}`; });
  return raus;
}

// ------------------------------------------------------------
//  LES PIÈCES DU PLAN
// ------------------------------------------------------------
const zelleFusion = (lauf, pfad, b, m, s) => objektFusion(lauf, pfad, b, m, s);

/** L'ancre d'une ligne de personnel : LA PERSONNE. L'identifiant d'abord
 *  (`maId` / `abMaId`, posés depuis U0.1), le nom ensuite — c'est ce que la
 *  maison a de plus stable sur une ligne, et c'est ce qu'un planificateur
 *  déplace quand il réordonne. Une ligne encore vide n'a pas d'ancre : la
 *  liste retombe alors sur l'alignement par contenu, et c'est juste. */
export function zeilenAnker(zeile) {
  for (const x of (zeile && zeile.perDay) || []) {
    if (!x) continue;
    const k = String(x.maId || x.abMaId || x.abgerechnet || x.gemeldet || "").trim().toLowerCase();
    if (k) return k;
  }
  return "";
}

/** L'ancre d'une position de matériel : l'article, à son jour. */
export function materialAnker(pos) {
  if (!pos) return "";
  const id = String(pos.artikelId || "").trim();
  if (id) return "id:" + id.toLowerCase();
  const name = String(pos.name || "").trim().toLowerCase();
  return name ? `${String(pos.tag || "").trim().toLowerCase()}|${name}` : "";
}

function tageFusion(lauf, pfad, b, m, s) {
  const a = (x) => (Array.isArray(x) ? x : []);
  const n = Math.max(a(b).length, a(m).length, a(s).length);
  return Array.from({ length: n }, (_, i) => zelleFusion(lauf, `${pfad}.${i}`, a(b)[i], a(m)[i], a(s)[i]));
}

function personenFusion(lauf, pfad, b, m, s) {
  return listeFusion(lauf, pfad, b, m, s, (l, p, bb, mm, ss) => ({
    // l-revue-c 11.11 (R24 lot 6, planMerge:414) : les cases `perDay` sont des POSITIONS FIXES (lundi…dimanche),
    // comme `days` : l'index EST l'identité. Aligner par contenu faisait glisser une entrée sur un autre jour.
    perDay: tageFusion(l, `${p}.perDay`, (bb || {}).perDay, (mm || {}).perDay, (ss || {}).perDay),
  }), zeilenAnker);
}

function blockFusion(lauf, pfad, b, m, s) {
  const raus = {};
  raus.addr = werteFusion(lauf, `${pfad}.addr`, b.addr, m.addr, s.addr, false) || "";
  raus.rechnr = werteFusion(lauf, `${pfad}.rechnr`, b.rechnr, m.rechnr, s.rechnr, false) || "";
  raus.titles = Array.from({ length: 7 }, (_, i) =>
    werteFusion(lauf, `${pfad}.titles.${i}`, (b.titles || [])[i], (m.titles || [])[i], (s.titles || [])[i], false) || "");
  // Les sept jours sont une position FIXE (lundi…dimanche) : l'index EST
  // l'identité, et `unpackWeek` garantit les sept cases (S60).
  raus.days = Array.from({ length: 7 }, (_, i) =>
    zelleFusion(lauf, `${pfad}.days.${i}`, (b.days || [])[i], (m.days || [])[i], (s.days || [])[i]));
  raus.pers = personenFusion(lauf, `${pfad}.pers`, b.pers, m.pers, s.pers);
  raus.mat = listeFusion(lauf, `${pfad}.mat`, b.mat, m.mat, s.mat, objektFusion, materialAnker);
  // 01.10.2026 · Wortlaut 293 — le propriétaire : « quand on choisi josan ca ne se
  // choisi tjrs po ». LES DEUX CHAMPS DU KASTEN QUE CETTE FUSION OUBLIAIT. Elle
  // reconstruit le Kasten champ par champ, et `eigentum` (la marque Josan ou
  // Fremdfirma) comme `nachweis` (Kunde, Vorlage, numéros du donneur d'ordre)
  // n'y figuraient pas : au premier enregistrement croisé, les deux tombaient
  // sans un conflit. Ils se fusionnent comme tout objet, champ par champ ; un
  // objet vide ne s'écrit pas, comme l'absence qu'il est.
  for (const feld of ["eigentum", "nachweis"]) {
    const wert = objektFusion(lauf, `${pfad}.${feld}`, b[feld], m[feld], s[feld]);
    if (wert && typeof wert === "object" && Object.keys(wert).length) raus[feld] = wert;
  }
  // 11.11.2026 · parcours 031, 061, 091 — MÊME OUBLI, TROIS AUTRES CHAMPS : la
  // ligne (`zeile`), la Spur (`spur`) et la Sollbesetzung (`soll`) du Kasten,
  // que `packWeek` porte (`zl`, `sp`, `sl`). « Schichten anlegen » et « Soll »
  // se perdaient à l'enregistrement, sans conflit ni message. Ligne et Spur
  // sont des valeurs simples ; la Sollbesetzung est une liste sans identité,
  // elle se tranche ENTIÈRE. Un champ vide ne s'écrit pas (aller-retour sans
  // perte ni gain, comme `packWeek`).
  for (const feld of ["zeile", "spur", "soll"]) {
    const liste = [b[feld], m[feld], s[feld]].some(Array.isArray);
    const wert = werteFusion(lauf, `${pfad}.${feld}`, b[feld], m[feld], s[feld], liste);
    if (wert != null && wert !== "" && !(Array.isArray(wert) && !wert.length)) raus[feld] = wert;
  }
  return raus;
}

/** L'ordre des Kästen se fusionne comme une valeur : c'est une donnée du
 *  planificateur, pas un hasard de tableau. */
function reihenfolgeFusion(lauf, kB, kM, kS, gemeinsam) {
  const nur = (ks) => ks.filter((k) => gemeinsam.has(k));
  const b = nur(kB).join("|"), m = nur(kM).join("|"), s = nur(kS).join("|");
  if (m === s || m === b) return "server";
  if (s === b) { lauf.uebernommen.push(PFAD_REIHENFOLGE); return "meins"; }
  lauf.konflikte.push({ pfad: PFAD_REIHENFOLGE, meins: nur(kM), server: nur(kS), basis: nur(kB) });
  merkeHinweis(lauf, HINWEIS.reihenfolgeStrittig, PFAD_REIHENFOLGE);
  return "server";
}

// ------------------------------------------------------------
//  LA PORTE DU FICHIER
// ------------------------------------------------------------
/**
 * Fusion à trois voies d'une semaine de plan.
 *
 * @param {object} basis  la semaine telle que CETTE page l'avait lue
 * @param {object} meins  la semaine telle que CETTE page la porte maintenant
 * @param {object} server la semaine telle que le magasin la porte maintenant
 * @returns {{ergebnis:object, uebernommen:string[], konflikte:Array, hinweise:Array}}
 *
 * Les trois entrées sont normalisées par `unpackWeek(packWeek(x))` — la même
 * normalisation que `planRechtFehler` — pour que deux semaines venues de
 * chemins différents se comparent sur la MÊME forme.
 */
export function planZusammenfuehren(basis, meins, server) {
  // 05.11.2026 · LAUF 4 — UNE SEMAINE ABSENTE N'A PAS DÉCIDÉ D'UN TAG VIDE.
  // L'index peut nommer une semaine que personne n'a encore écrite (l'index
  // part avant la semaine). Le serveur rend alors `null`, normalisé ici en
  // semaine vide : avec `tag: ""`, la fusion lisait « le collègue a vidé le
  // tag » et l'imposait — la semaine s'écrivait SANS tag, et toutes ses
  // confirmations (clés `${tag}_${name}`) devenaient introuvables (mesuré :
  // 103 confirmations du 30.11 au 09.12 relues « offen »). Une semaine absente
  // porte le tag que les deux autres connaissent ; un tag n'est jamais un
  // choix de personne.
  const tagBekannt = (meins && meins.tag) || (basis && basis.tag) || (server && server.tag) || "";
  const norm = (w) => unpackWeek(packWeek(w || { tag: tagBekannt, monday: null, blocks: [] }));
  const B = norm(basis), M = norm(meins), S = norm(server);
  const lauf = neuerLauf();

  const kB = kastenSchluessels(B.blocks), kM = kastenSchluessels(M.blocks), kS = kastenSchluessels(S.blocks);
  // ------------------------------------------------------------
  //  DEFAUT S077-1 — LE PONT DE POSITION SE DECALE AVEC UNE INSERTION.
  //
  //  Un Kasten sans `sid` (ou avec un `sid` en double) retombe sur la clé
  //  `@pos:<son index>`, et cet index est celui de SON cote. Des qu un cote
  //  insere un Kasten devant, TOUS les Kästen sans identité qui suivent se
  //  retrouvent apparies au mauvais : le Kasten de Nordstrecke de l un se
  //  fusionnait avec celui de Suedtunnel de l autre, et la regle ③ qui
  //  promet « un Kasten insere par l un ne decale pas les modifications de
  //  l autre » tombait precisement ou elle est le plus fragile.
  //
  //  Ces Kästen se rapprochent donc par leur CONTENU, par le meme
  //  alignement que les lignes de personnel (regle ④, `ausrichten`) : les
  //  ancres identiques d abord, puis l appariement positionnel DANS chaque
  //  intervalle — c est ce qui fait qu un Kasten MODIFIE se reconnait comme
  //  le meme et non comme une suppression suivie d un ajout. Un Kasten sans
  //  identité qui ne correspond a rien dans la base recoit une clé PROPRE
  //  (`@neu:`), pour qu il ne se confonde avec aucun autre.
  // ------------------------------------------------------------
  const ohneKennung = (k) => k.startsWith("@pos:") || k.startsWith("@neu:");
  const posIndizes = (ks) => ks.reduce((a, k, i) => (k.startsWith("@pos:") ? [...a, i] : a), []);
  // L empreinte de comparaison LAISSE DE COTE les `sid` : ceux qui restent sur
  // ces Kästen sont des ponts de migration, recalcules depuis la POSITION. Les
  // garder dans l empreinte ferait differer deux Kästen identiques des qu un
  // voisin est insere — et c est exactement le decalage qu on repare.
  const ohneSid = (b) => ({
    ...(b && typeof b === "object" ? b : {}),
    days: (((b && b.days) || []).map((d) => {
      if (!d || typeof d !== "object") return d;
      const kopieTag = { ...d };
      delete kopieTag.sid;
      return kopieTag;
    })),
  });
  const basisOhne = posIndizes(kB);
  const neuKeyen = (ks, blocks, seite) => {
    const eigene = posIndizes(ks);
    if (!eigene.length) return;
    const a = ausrichten(basisOhne.map((i) => ohneSid(B.blocks[i])), eigene.map((i) => ohneSid(blocks[i])));
    const zuSchluessel = new Array(eigene.length).fill(null);
    a.zu.forEach((js, j) => { if (js >= 0) zuSchluessel[js] = `@pos:${basisOhne[j]}`; });
    eigene.forEach((i, j) => { ks[i] = zuSchluessel[j] || `@neu:${seite}:${i}`; });
  };
  neuKeyen(kM, M.blocks, "m");
  neuKeyen(kS, S.blocks, "s");
  for (const ks of [kB, kM, kS]) {
    ks.forEach((k, i) => { if (ohneKennung(k)) merkeHinweis(lauf, HINWEIS.kastenOhneKennung, `blocks.${i}`); });
  }
  const idxB = new Map(kB.map((k, i) => [k, i]));
  const idxM = new Map(kM.map((k, i) => [k, i]));
  const idxS = new Map(kS.map((k, i) => [k, i]));

  // Ce qui survit des deux côtés — l'ordre se décide dessus.
  const gemeinsam = new Set(kB.filter((k) => idxM.has(k) && idxS.has(k)));
  const ordnung = reihenfolgeFusion(lauf, kB, kM, kS, gemeinsam);

  const blocks = [];
  const gelegt = new Set();
  // DEFAUT JOSAN-V2-R16 — LE CHEMIN D UN CONFLIT EST CELUI DU RESULTAT.
  // `blocks.${iB}` est l index du Kasten dans la BASE ; `konfliktAnwenden`
  // applique ce chemin a la semaine FUSIONNEE, ou un Kasten ajoute ou
  // supprime decale tout ce qui suit. « Garder la mienne » ecrivait donc ma
  // valeur dans UN AUTRE Kasten. L index du resultat est `blocks.length` au
  // moment ou le Kasten y entre.
  const verschwundeneKaesten = [];
  const lege = (k) => {
    if (gelegt.has(k)) return;
    gelegt.add(k);
    const iB = idxB.get(k), iM = idxM.get(k), iS = idxS.get(k);
    if (iB === undefined) {
      // UN KASTEN NEUF — il se pose LÀ OÙ SON AUTEUR l'a mis, pas à la fin.
      if (iS !== undefined) { blocks.push(kopie(S.blocks[iS])); return; }
      lauf.uebernommen.push(`blocks.+${blocks.length}`);
      blocks.push(kopie(M.blocks[iM]));
      return;
    }
    const pfad = `blocks.${blocks.length}`;
    if (iM === undefined && iS === undefined) return; // supprimé des deux côtés
    if (iM === undefined) {
      if (gleichwertig(S.blocks[iS], B.blocks[iB])) return;   // je l'ai supprimé, lui pas touché
      lauf.konflikte.push({ pfad, meins: null, server: kopie(S.blocks[iS]), basis: kopie(B.blocks[iB]) });
      merkeHinweis(lauf, HINWEIS.kastenGeloeschtUndGeaendert, pfad);
      blocks.push(kopie(S.blocks[iS]));               // ② l'enregistré ne meurt pas
      return;
    }
    if (iS === undefined) {
      if (!gleichwertig(M.blocks[iM], B.blocks[iB])) {
        // Ce Kasten n est PAS dans le resultat : son chemin ne doit designer
        // aucun autre Kasten. Il se fixe apres la marche, au-dela de la
        // longueur finale, pour que `konfliktAnwenden` reponde « ce chemin
        // n existe plus » plutot que d ecrire sur le Kasten du voisin.
        const kf = { pfad: "", meins: kopie(M.blocks[iM]), server: null, basis: kopie(B.blocks[iB]) };
        verschwundeneKaesten.push(kf);
        lauf.konflikte.push(kf);
        merkeHinweis(lauf, HINWEIS.kastenGeloeschtUndGeaendert, pfad);
      }
      return;                                          // la suppression enregistrée tient
    }
    blocks.push(blockFusion(lauf, pfad, B.blocks[iB], M.blocks[iM], S.blocks[iS]));
  };

  // L'ORDRE QUI A GAGNÉ mène la marche, avec SES Kästen neufs à leur place ;
  // puis ceux que l'autre côté a ajoutés ; puis ce que la base portait encore
  // et que ni l'un ni l'autre n'a cité (un Kasten supprimé d'un côté).
  const reihe = ordnung === "meins" ? kM : kS;
  const andere = ordnung === "meins" ? kS : kM;
  // EXT-26 · 28.10.2026 (RETEST-354d) — LE KASTEN NEUF DE L'AUTRE CÔTÉ SE POSE
  // DERRIÈRE SON VOISIN DE GAUCHE, pas à la fin. Une insertion pure laisse
  // l'ordre des Kästen communs intact (`m === b`) : l'ordre « server » menait
  // la marche et la copie de « Duplizieren » (daneben) partait au bout, alors
  // que `dupB` venait de décaler state:ln & co. d'un cran — le LN du Kasten 3
  // pendait au Kasten 4. Les Kästen neufs de `andere` (ni base, ni `reihe`)
  // suivent donc le Kasten qui les précède dans `andere` ; ceux d'avant le
  // premier voisin connu ouvrent la marche. L'ordre strittig, lui, ne change pas.
  const inReihe = new Set(reihe);
  const nurAndere = (k) => !idxB.has(k) && !inReihe.has(k);
  const folger = new Map();
  let links = null;
  const vorne = [];
  for (const k of andere) {
    if (nurAndere(k)) { if (links === null) vorne.push(k); else folger.get(links).push(k); continue; }
    if (!inReihe.has(k)) continue;   // un voisin absent de la marche (supprimé de l'autre côté) n'ancre rien : le précédent tient
    links = k;
    if (!folger.has(k)) folger.set(k, []);
  }
  for (const k of vorne) lege(k);
  // Égalité (les deux côtés ajoutent derrière le même voisin) : les Kästen
  // neufs de `reihe` d'abord, ceux de `andere` ensuite — comme avant (W2 ⑧).
  let offen = [];
  for (const k of reihe) {
    if (!idxB.has(k) && !folger.has(k)) { lege(k); continue; }   // neuf de ce côté seul
    for (const n of offen) lege(n);
    lege(k);
    offen = folger.get(k) || [];
  }
  for (const n of offen) lege(n);
  for (const k of andere) lege(k);
  for (const k of kB) lege(k);
  verschwundeneKaesten.forEach((kf, n) => { kf.pfad = `blocks.${blocks.length + n}`; });

  const ergebnis = {
    tag: werteFusion(lauf, "tag", B.tag, M.tag, S.tag, false),
    monday: werteFusion(lauf, "monday", B.monday, M.monday, S.monday, false),
    blocks,
  };
  // 08.10.2026 · Wortlaut 455, lot E — L'ORDRE MANUEL DES LIGNES (`reihenfolge`,
  // concept Wochenplan §2.4). C'est un réglage d'affichage, pas une décision
  // sur une personne : il ne fait jamais conflit. Mon ordre passe quand je
  // suis seul à l'avoir changé ; sinon celui du magasin tient. Sans cette
  // ligne, la fusion le PERDAIT à chaque enregistrement croisé.
  const rfText = (w) => (Array.isArray(w.reihenfolge) ? w.reihenfolge.join("|") : "");
  const rfB = rfText(B), rfM = rfText(M), rfS = rfText(S);
  let rf = S.reihenfolge || null;
  if (rfM !== rfS && rfM !== rfB && rfS === rfB) { rf = M.reihenfolge || null; lauf.uebernommen.push("reihenfolgeZeilen"); }
  if (Array.isArray(rf) && rf.length) ergebnis.reihenfolge = rf.slice();
  return { ergebnis, uebernommen: lauf.uebernommen, konflikte: lauf.konflikte, hinweise: lauf.hinweise };
}

/**
 * OÙ un conflit se trouve, en STRUCTURE et jamais en mots : l'écran seul sait
 * nommer un Kasten et traduire un champ. Rend `{ art, bi, d, zeile, position,
 * feld }` — les cases sans objet valent `null`, jamais `0` par défaut.
 *
 *  art : "woche" | "reihenfolge" | "kasten" | "kastenfeld" | "titel"
 *      | "tag" | "zusatz" | "zeile" | "zelle" | "material" | "unbekannt"
 */
export function konfliktOrt(pfad) {
  const leer = { art: "unbekannt", bi: null, d: null, zeile: null, position: null, feld: null };
  const p = String(pfad || "");
  if (!p) return leer;
  if (p === PFAD_REIHENFOLGE) return { ...leer, art: "reihenfolge" };
  if (p === "tag" || p === "monday") return { ...leer, art: "woche", feld: p };
  const t = p.split(".");
  if (t[0] !== "blocks" || !/^\d+$/.test(t[1] || "")) return leer;
  const bi = Number(t[1]);
  if (t.length === 2) return { ...leer, art: "kasten", bi };
  if (["addr", "rechnr", "zeile", "spur", "soll"].includes(t[2]) && t.length === 3) return { ...leer, art: "kastenfeld", bi, feld: t[2] };
  if (t[2] === "titles") return { ...leer, art: "titel", bi, d: Number(t[3]) };
  if (t[2] === "days" && /^\d+$/.test(t[3] || "")) {
    const d = Number(t[3]);
    if (t[4] === "z") return { ...leer, art: "zusatz", bi, d, feld: t.slice(5).join(".") || "z" };
    return { ...leer, art: "tag", bi, d, feld: t[4] || null };
  }
  if (t[2] === "pers" && /^\d+$/.test(t[3] || "")) {
    const zeile = Number(t[3]);
    if (t[4] === "perDay" && /^\d+$/.test(t[5] || "")) {
      return { ...leer, art: "zelle", bi, d: Number(t[5]), zeile, feld: t[6] || null };
    }
    return { ...leer, art: "zeile", bi, zeile };
  }
  if (t[2] === "mat" && /^\d+$/.test(t[3] || "")) {
    return { ...leer, art: "material", bi, position: Number(t[3]), feld: t[4] || null };
  }
  return leer;
}

/**
 * Applique UNE décision de conflit sur une semaine : reposer MA valeur au
 * chemin que le conflit nomme. Pure, et volontairement étroite — elle ne
 * connaît que les chemins que `planZusammenfuehren` fabrique.
 *
 * Rend `{ woche, gesetzt }` ; `gesetzt` est faux quand le chemin ne désigne
 * plus rien (le Kasten a disparu entre-temps) — et alors RIEN n'est inventé :
 * l'appelant l'apprend au lieu de croire que c'est posé.
 */
export function konfliktAnwenden(woche, pfad, wert) {
  const w = unpackWeek(packWeek(woche || { tag: "", monday: null, blocks: [] }));
  const teile = String(pfad || "").split(".");
  if (!teile.length || !teile[0]) return { woche: w, gesetzt: false };
  if (teile.length === 1 && (teile[0] === "tag" || teile[0] === "monday")) {
    w[teile[0]] = kopie(wert);
    return { woche: w, gesetzt: true };
  }
  // DEFAUT JOSAN-V2-R17 — L ORDRE DES KAESTEN N EST PAS UN CHAMP DE TABLEAU.
  // `blocks.reihenfolge` menait la marche jusqu a `w.blocks`, puis posait
  // `blocks["reihenfolge"] = valeur` sur le TABLEAU. La fonction rendait
  // `gesetzt: true` alors que rien ne changeait : `packWeek` jette cette
  // propriete au premier enregistrement. Un chemin qu on ne sait pas appliquer
  // se dit, il ne se simule pas — l appelant annonce alors « Pfad gibt es
  // nicht mehr » au lieu de certifier un ordre qui n a pas bouge.
  if (pfad === PFAD_REIHENFOLGE) return { woche: w, gesetzt: false };
  let ziel = w;
  for (let i = 0; i < teile.length - 1; i++) {
    const t = teile[i];
    const k = /^\d+$/.test(t) ? Number(t) : t;
    if (ziel == null || typeof ziel !== "object") return { woche: w, gesetzt: false };
    if (Array.isArray(ziel) ? ziel[k] === undefined : !(k in ziel)) return { woche: w, gesetzt: false };
    ziel = ziel[k];
  }
  const letzt = teile[teile.length - 1];
  if (ziel == null || typeof ziel !== "object") return { woche: w, gesetzt: false };
  const k = /^\d+$/.test(letzt) ? Number(letzt) : letzt;
  if (Array.isArray(ziel) && (k < 0 || k >= ziel.length)) return { woche: w, gesetzt: false };
  // DEFAUT S077-2 — « MA VALEUR ETAIT UNE SUPPRESSION ».
  // `planKonfliktWahlSetzen` (planung.js) appelle cette porte avec `k.meins`,
  // et sur un conflit « je l ai retire, le serveur l a garde » ce `meins`
  // vaut `null` : c est la SUPPRESSION qu il faut reposer. La ligne
  // `ziel[k] = null` ecrivait une entree NULLE dans `blocks`, `pers` ou
  // `mat` au lieu de retirer l element, et toute la maison compte ensuite
  // des lignes — `weekEinsaetze`, `packWeek`, les bancs. Dans un TABLEAU,
  // retirer veut dire `splice`. Dans un objet, `null` reste une valeur vide
  // legitime (la convention de `pfadeGeaendert` : vide et absent sont le
  // meme fait), et rien ne change la.
  if (wert === null && Array.isArray(ziel)) {
    ziel.splice(k, 1);
    return { woche: w, gesetzt: true };
  }
  ziel[k] = kopie(wert);
  return { woche: w, gesetzt: true };
}
