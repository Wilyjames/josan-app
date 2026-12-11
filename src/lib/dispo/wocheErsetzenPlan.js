// ============================================================
//  WORTLAUT 527 : UNE SEULE SEMAINE REMPLACÉE PAR LE CLASSEUR DE LA DISPO.
//
//  L'ORDRE, MOT POUR MOT. Proprietaire, CEO, 09.10.2026 vers 13 h 20, avec le
//  classeur « Einsatzplanung Dispo 2026 (7).xlsx » : « dsponieren ce plan dans
//  le KW 42. adapte et n oublie aucune info..,,le kw42 doit a 100% entprechen
//  ce plan », puis « corrige ».
//
//  LA PARTIE PURE. L'outil `scripts/dispo/woche-ersetzen.mjs` lit la base et
//  écrit ; ici on décide, sans base, ce qui s'écrit. Le banc lit ce fichier.
//
//  CE QUE « ADAPTER » VEUT DIRE ICI, ET RIEN DE PLUS. Le contenu de la semaine
//  est celui du classeur, case pour case. Deux gestes seulement s'ajoutent, et
//  tous deux sont déjà des décisions de Proprietaire ou des liens que l'écran garde :
//    ① LES NOMS DÉJÀ TRANCHÉS (`NAMEN_ENTSCHIEDEN`). La clause 432 a décidé
//       que « Demeuni Prado Dimitri » s'écrit « Dimitri Deumeni », le nom de sa
//       fiche (0pufre4). Le classeur écrit encore l'ancien : sans ce geste, le
//       remplacement défairait une décision de Proprietaire.
//    ② L'IDENTIFIANT DE LA SCHICHT (`sid`) GARDÉ quand la même Schicht existe
//       déjà dans la base : même jour, même Baustelle, même A-Nummer, même
//       heure. Les Leistungsnachweise et Checklisten dérivés (clause 516) se
//       rattachent par ce `sid` ; une Schicht identique qui changerait de `sid`
//       laisserait ses documents orphelins. Une correspondance AMBIGUË (deux
//       candidats d'un côté ou de l'autre) ne garde rien : un nouveau `sid`
//       vaut mieux qu'un document posé sur la mauvaise Schicht.
// ============================================================
import { unpackWeek } from "../woche.js"; import { standardFunktion } from "../funktionen.js";

const t = (v) => String(v == null ? "" : v).trim();
const norm = (v) => t(v).toLowerCase().replace(/\s+/g, " ");

/** Les noms que Proprietaire a déjà tranchés. `von` est l'écriture du classeur. */
//  09.10.2026 · clause 528 : à la question « Six noms du classeur sont
//  incomplets, et chacun a une seule fiche proche. Je les relie à cette
//  fiche ? », Proprietaire répond « Oui, les six ». Les identifiants sont ceux que
//  le plan joué sur la production a imprimés (sauvegarde 11-49-37).
export const NAMEN_ENTSCHIEDEN = Object.freeze([
  //  Clause 432 (09.10.2026) : « Demeuni Prado Dimitri » → « Dimitri Deumeni »
  //  (fiche 0pufre4). 06.11.2026, décision du coordinateur (Proprietaire absent,
  //  « gère tout seul »), sur l'essai à blanc d'octobre : Proprietaire a dit le
  //  06.11 « demeuni c'est kounge », et la fiche 0pufre4 n'existe plus en
  //  production. L'entrée vise désormais « Prado Koungoue » (uv0sq6l).
  Object.freeze({ von: "Demeuni Prado Dimitri", nach: "Prado Koungoue", maId: "uv0sq6l", klausel: 432, am: "2026-11-06" }),
  Object.freeze({ von: "Rodrigue Marc Wandji", nach: "Rodrigue Marc Wandji Nkami", maId: "wandji-nkami-marc", klausel: 528 }),
  Object.freeze({ von: "Hononore Nzoupet", nach: "Honnore Nzoupet Kaptuemen", maId: "honnore-nzoupet-kaptuemen", klausel: 528 }),
  //  09.10.2026, classeur (8) : la même personne, écrite sans la faute.
  Object.freeze({ von: "Honnore Nzoupet", nach: "Honnore Nzoupet Kaptuemen", maId: "honnore-nzoupet-kaptuemen", klausel: 528 }),
  Object.freeze({ von: "Evrey Vaneck Nya", nach: "Vaneck Evrey Nya Mendjiadeu", maId: "nvpvdq7", klausel: 528 }),
  Object.freeze({ von: "Tchouami Brice", nach: "Brice Tchouami Yaho", maId: "eci14so", klausel: 528 }),
  Object.freeze({ von: "Mbatchou Boris", nach: "Boris Kevin Mbatchou Tchenko", maId: "e1ht2ha", klausel: 528 }),
  Object.freeze({ von: "Keitchoum Lutrin", nach: "Lutrin Keitchoum Nzouabet", maId: "ijjn63x", klausel: 528 }),
  //  06.11.2026 · OKT-ENTSCHEIDUNGEN — décisions du coordinateur (Proprietaire
  //  absent : « gère tout seul »), prises sur l'essai à blanc d'octobre.
  Object.freeze({ von: "Dimitri Deumeni", nach: "Prado Koungoue", maId: "uv0sq6l", am: "2026-11-06" }),
  Object.freeze({ von: "Arten Zuntin", nach: "Artem Zuentin", maId: "artem-zuentin", am: "2026-11-06" }),
  Object.freeze({ von: "Fabian Manga Ndi", nach: "Fabian Manga", maId: "v7entnk", am: "2026-11-06" }),
  Object.freeze({ von: "Medard Keitchoum", nach: "Medard Nyanda", maId: "ioucze1", am: "2026-11-06" }),
  Object.freeze({ von: "Medard Keitchoum Nyanda", nach: "Medard Nyanda", maId: "ioucze1", am: "2026-11-06" }),
  Object.freeze({ von: "Josan und Bezad", nach: "Behzad Khairi", maId: "80ziq1g", am: "2026-11-06" }),
]);

//  09.10.2026 · clause 528 : « Frau von Juri » (Abgerechnet als, Pforzheim,
//  jeudi) ne désigne aucune fiche. Proprietaire : « anlegen un compte au nom de
//  Frau von Juri ». La fiche naît comme l'écran la fait naître
//  (`neuerMitarbeiterMitSpur`, App.jsx) : un identifiant, le nom, start, tel
//  et email vides. Aucun accès de connexion n'est créé ici : un compte de
//  connexion est un autre geste, dans l'écran des comptes.
export const FICHES_ANLEGEN = Object.freeze([Object.freeze({ name: "Frau von Juri", klausel: 528 }),
  //  06.11.2026 · OKT-ENTSCHEIDUNGEN : deux fiches décidées par le coordinateur.
  Object.freeze({ name: "Ringo Fischer", am: "2026-11-06" }),
  Object.freeze({ name: "Tchapda Romeo", am: "2026-11-06" })]);

// ------------------------------------------------------------
//  06.11.2026 · OKT-ENTSCHEIDUNGEN — LES NOMS QUI RESTENT SANS FICHE.
//  Décision du coordinateur (Proprietaire absent : « gère tout seul ») sur l'essai
//  à blanc d'octobre. Pour ces textes, AUCUNE fiche n'est créée ni reliée,
//  même égale ou proche : la case reste telle que le classeur l'écrit, et
//  l'outil la liste. Liste littérale et gelée, comme KEINE_NAMEN.
//  `OFFEN_BLEIBEN` : le nom reste à trancher (rapporté « mehrdeutig »), sans
//  fiche, même quand aucune fiche ne lui ressemble.
// ------------------------------------------------------------
export const OHNE_FICHE = Object.freeze(["78", "Josan", "JOSAN", "Saif", "Nya Wilfried"]);
export const OFFEN_BLEIBEN = Object.freeze(["Kaka Yaffo Thierry"]);
const literalIn = (liste, roh) => liste.some((x) => t(x) === t(roh).replace(/\s+/g, " "));
export const istOhneFiche = (roh) => literalIn(OHNE_FICHE, roh);
export const istOffenBleiben = (roh) => literalIn(OFFEN_BLEIBEN, roh);

// ------------------------------------------------------------
//  06.11.2026 · OKT-ENTSCHEIDUNGEN — LE MATÉRIEL RATTACHÉ AU LAGER.
//  Décision du coordinateur : ces écritures du classeur désignent l'article
//  du Lager ; le nom devient le sien et `artikelId` son identifiant.
//  Le reste du texte (« + 10 Seilen », « MIT SCHIENENBEFESTIGUNG ») ne doit
//  pas se perdre. L'entrée matériel n'a AUCUN champ libre (tag, name, menge,
//  status, standort, artikelId, empfaenger*, einheit, boxen, regel : woche.js
//  packWeek/unpackWeek) ; détourner `standort` ou `status` mentirait. Pour
//  ces écritures-là, le texte du classeur est donc GARDÉ dans `name`,
//  `artikelId` est posé, et le reste est déclaré (`textGehalten`).
//  Tout autre matériel reste tel quel, sans artikelId. Liste littérale.
// ------------------------------------------------------------
export const MATERIAL_ENTSCHIEDEN = Object.freeze([
  ...["erdungsgarniture", "Erungsgarnituren"].map((von) => Object.freeze({ von, nach: "Erdungsgarnitur", artikelId: "std-erdungsgarnitur", rest: "" })),
  Object.freeze({ von: "Erdungsgarnitur + 10 Seilen", nach: "Erdungsgarnitur", artikelId: "std-erdungsgarnitur", rest: "+ 10 Seilen" }),
  Object.freeze({ von: "Erdungsgarniture + 4 Seilen", nach: "Erdungsgarnitur", artikelId: "std-erdungsgarnitur", rest: "+ 4 Seilen" }),
  ...["Sh2 Scheiben", "Sh2 Sheiben", "Sh2 scheiben"].map((von) => Object.freeze({ von, nach: "SH2 Scheibe", artikelId: "std-sh2-scheibe", rest: "" })),
  Object.freeze({ von: "Sh2 Scheiben MIT SCHIENENBEFESTIGUNG", nach: "SH2 Scheibe", artikelId: "std-sh2-scheibe", rest: "MIT SCHIENENBEFESTIGUNG" }),
  //  Les écritures déjà justes ne changent pas de nom ; elles reçoivent l'identifiant.
  Object.freeze({ von: "Erdungsgarnitur", nach: "Erdungsgarnitur", artikelId: "std-erdungsgarnitur", rest: "" }),
  Object.freeze({ von: "SH2 Scheibe", nach: "SH2 Scheibe", artikelId: "std-sh2-scheibe", rest: "" }),
]);

/** Applique MATERIAL_ENTSCHIEDEN sur une semaine DÉPLIÉE (modifiée). */
export function materialAnwenden(week, liste = MATERIAL_ENTSCHIEDEN) {
  const treffer = [], textGehalten = [];
  (week.blocks || []).forEach((b, bi) => (b.mat || []).forEach((m, mi) => {
    if (!m) return;
    const roh = t(m.name).replace(/\s+/g, " ");
    const e = liste.find((x) => x.von === roh);
    if (!e) return;
    if (e.rest) { m.artikelId = e.artikelId; textGehalten.push({ bi, mi, name: roh, artikelId: e.artikelId, rest: e.rest }); }
    else { m.name = e.nach; m.artikelId = e.artikelId; }
    treffer.push({ bi, mi, von: roh, nach: e.rest ? roh : e.nach, artikelId: e.artikelId });
  }));
  return { treffer, textGehalten };
}

// ------------------------------------------------------------
//  24.10.2026 (relève KW44) — UN TEXTE QUI N'EST PAS UN NOM NE DEVIENT PAS
//  UN SALARIÉ.
//
//  MESURÉ, pas supposé. La sauvegarde de production du 16.10
//  (`docs/AUTOPILOT/KW-MATERIAL-SAUVEGARDE-1910251026-prod-2026-10-16T12-22-05-979Z.json`,
//  clé `plan:week:19.10-25.10.26`, version 28) porte QUATRE cases
//  `blocks[8].p[1][1..4]` de la forme
//    ['300 SAS', 'Kein Bestellung', '', '', 'dzhwyb0', '', '250 BAE']
//  « Kein Bestellung » — « pas de commande » — est une REMARQUE de la Dispo
//  écrite dans une colonne de NOM. Aucune fiche ne partageait un mot de
//  quatre lettres avec elle, donc `alleNamenAufloesen` a fait ce qu'elle fait
//  pour un nom inconnu sans candidat : elle a CRÉÉ la fiche (`dzhwyb0`). La
//  semaine suivante l'a trouvée par égalité exacte et l'a classée « gleich » —
//  une affectation ordinaire. Chaque import la confirmait davantage, et
//  l'Einsatzleiter lisait une Schicht 300 SAS POURVUE là où le classeur
//  disait justement qu'il n'y a pas de commande.
//
//  LA LISTE EST LITTÉRALE ET GELÉE : on ne devine pas une famille (« Kein… »
//  pourrait commencer un vrai nom). Un texte s'ajoute ici quand Proprietaire le
//  nomme, comme pour `NAMEN_ENTSCHIEDEN`.
//
//  CE QUE FAIT LA GARDE, et pas plus : aucune fiche n'est créée pour ces
//  textes, et chaque case qui les porte est RENDUE (`keineNamen`) pour que
//  l'outil l'imprime. Vider la case, ou déplacer le texte dans les
//  `bemerkungen` de la Schicht, est une décision de contenu : elle reste à la
//  main qui pose, jamais à cette fonction.
// ------------------------------------------------------------
export const KEINE_NAMEN = Object.freeze(["Kein Bestellung"]);
export const istKeinName = (roh) => KEINE_NAMEN.some((x) => norm(x) === norm(roh));

/** Les fiches à créer qui n'existent pas encore (casse mise à part). Idempotent :
 *  une fiche déjà là n'est jamais créée deux fois. `idGeber` fabrique l'identifiant. */
export function fichenPlanen(mitarbeiter, idGeber, anlegen = FICHES_ANLEGEN) {
  const da = new Set((mitarbeiter || []).map((m) => norm(m && m.name)));
  return anlegen.filter((f) => !da.has(norm(f.name)))
    .map((f) => ({ id: idGeber(), name: f.name, start: "", tel: "", email: "", funktionen: [standardFunktion()] }));   // Meldung 10 : Helfer par défaut
}

/** ① Applique les noms tranchés sur une semaine DÉPLIÉE. Rend la liste des cases touchées. */
export function namenAnwenden(week, namen = NAMEN_ENTSCHIEDEN) {
  const treffer = [];
  (week.blocks || []).forEach((b, bi) => (b.pers || []).forEach((p, pi) => (p.perDay || []).forEach((x, d) => {
    if (!x) return;
    for (const n of namen) {
      if (norm(x.gemeldet) === norm(n.von)) { x.gemeldet = n.nach; if (n.maId) x.maId = n.maId; treffer.push({ bi, pi, d, feld: "gemeldet", von: n.von, nach: n.nach }); }
      if (norm(x.abgerechnet) === norm(n.von)) { x.abgerechnet = n.nach; if (n.maId) x.abMaId = n.maId; treffer.push({ bi, pi, d, feld: "abgerechnet", von: n.von, nach: n.nach }); }
    }
  })));
  return treffer;
}

const aktiv = (D) => !!(D && (t(D.uhrzeit) || t(D.kunde) || t(D.anr)));
const titelAm = (b, d) => t((b.titles || [])[d]) || t((b.titles || []).find(Boolean));
const schluessel = (b, d) => [d, norm(titelAm(b, d)), norm(b.days[d].anr), norm(b.days[d].uhrzeit).replace(/\s/g, "")].join("|");

/** ② Garde le `sid` des Schichten identiques. `alt` et `neu` sont DÉPLIÉES ; `neu` est modifiée. */
export function sidsUebernehmen(alt, neu) {
  const sammeln = (week) => {
    const m = new Map();
    (week.blocks || []).forEach((b, bi) => (b.days || []).forEach((D, d) => {
      if (!aktiv(D) || !t(D.sid)) return;
      const k = schluessel(b, d);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push({ bi, d, sid: D.sid });
    }));
    return m;
  };
  const a = sammeln(alt || { blocks: [] }), n = sammeln(neu);
  const behalten = [], mehrdeutig = [];
  for (const [k, liste] of n) {
    const vor = a.get(k);
    if (!vor) continue;
    if (vor.length !== 1 || liste.length !== 1) { mehrdeutig.push({ schluessel: k, alt: vor.length, neu: liste.length }); continue; }
    const z = liste[0];
    neu.blocks[z.bi].days[z.d].sid = vor[0].sid;
    behalten.push({ bi: z.bi, d: z.d, sid: vor[0].sid });
  }
  return { behalten, mehrdeutig };
}

/** Le compte d'une semaine COMPACTE (forme de la base) ou dépliée. */
export function wocheZaehlen(week, schonEntpackt = false) {
  const w = schonEntpackt ? week : unpackWeek(week || {});
  const blocks = (w && w.blocks) || [];
  let schichten = 0, personen = 0, material = 0, mitId = 0;
  const baustellen = new Set();
  for (const b of blocks) {
    (b.days || []).forEach((D, d) => { if (aktiv(D)) { schichten += 1; baustellen.add(titelAm(b, d)); } });
    for (const p of b.pers || []) for (const x of p.perDay || []) {
      if (t(x && x.gemeldet) || t(x && x.abgerechnet)) personen += 1;
      if (t(x && x.maId) || t(x && x.abMaId)) mitId += 1;
    }
    material += (b.mat || []).filter((m) => t(m && m.name)).length;
  }
  return { kaesten: blocks.length, schichten, personen, material, zellenMitId: mitId, baustellen: [...baustellen].filter(Boolean).sort() };
}

/** Les Schichten (jour, Baustelle, heure, A-Nr) présentes avant et absentes après, et l'inverse. */
export function schichtenVergleich(alt, neu) {
  const liste = (w) => {
    const s = new Map();
    for (const b of (w && w.blocks) || []) (b.days || []).forEach((D, d) => { if (aktiv(D)) { const k = schluessel(b, d); s.set(k, (s.get(k) || 0) + 1); } });
    return s;
  };
  const a = liste(alt), n = liste(neu);
  const weg = [], neuDa = [];
  for (const [k, c] of a) for (let i = (n.get(k) || 0); i < c; i++) weg.push(k);
  for (const [k, c] of n) for (let i = (a.get(k) || 0); i < c; i++) neuDa.push(k);
  return { weg, neu: neuDa };
}

// ============================================================
//  ③ LES NOMS RATTACHÉS À LEUR FICHE, SELON LA RÈGLE DE L'APPLICATION.
//
//  Proprietaire, 09.10.2026 : « u dois le faire selon les aufforderung de l app ».
//  La règle de la maison : un nom du plan désigne une fiche s'il lui est
//  ÉGAL, casse mise à part (`namensSchluessel`, n°321 et n°345) ; sinon la
//  porte du planning le refuse (n°343, « Kein Mitarbeiter mit diesem Namen »)
//  et la paie, qui retrouve l'homme PAR SON NOM, perd sa ligne. Le classeur
//  écrit souvent les noms dans un autre ordre (« Reza, Ansari »).
//
//  Trois paliers, et seulement trois :
//    · égal à une seule fiche : le nom de la fiche et son identifiant ;
//    · les MÊMES mots dans un autre ordre (virgules ôtées), une seule fiche :
//      même geste, et la ligne est imprimée comme « réordonné » ;
//    · sinon RIEN n'est inventé : le nom reste tel que le classeur l'écrit,
//      sans identifiant, et l'outil le liste avec les fiches qui partagent un
//      mot avec lui, pour que Proprietaire tranche. Deviner une faute de frappe
//      serait poser un homme sur la Schicht d'un autre.
// ============================================================
const woerter = (v) => t(v).toLowerCase().replace(/[,;]/g, " ").split(/\s+/).filter(Boolean);
const wortSchluessel = (v) => woerter(v).sort().join(" ");

export function namenZuordnen(week, mitarbeiter, tabellen = null) {   // NOMS-A : `tabellen` = namenTabellen(…) ; null = les constantes (repli)
  const fiches = (mitarbeiter || []).filter((m) => m && t(m.name) && t(m.id));
  const exakt = new Map(), umgestellt = new Map();
  for (const m of fiches) {
    const a = norm(m.name), b = wortSchluessel(m.name);
    exakt.set(a, [...(exakt.get(a) || []), m]);
    umgestellt.set(b, [...(umgestellt.get(b) || []), m]);
  }
  const bericht = new Map();
  const melden = (roh, art, ma, kandidaten) => {
    // ------------------------------------------------------------
    //  S049-5 (BUGS-947) — LE RAPPORT SE CLASSAIT PAR LE NOM BRUT, LA SUITE
    //  PAR LE NOM NORMALISE.
    //
    //  Deux ecritures du MEME nom inconnu (« Max Muster » et « max  muster »)
    //  faisaient deux lignes « unbekannt ». `alleNamenAufloesen` cree une fiche
    //  par ligne, puis range les deux sous `ziel.set(norm(roh))` : la seconde
    //  ecrase la premiere, et la fiche creee pour la premiere reste au depot
    //  SANS qu aucune cellule ne la nomme — un salarie fantome dans les
    //  Stammdaten, et deux lignes a trancher pour un seul nom.
    //  Le rapport se classe donc par la MEME clef que la suite : le nom
    //  normalise. Les deux ecritures redeviennent une ligne, et ses `zellen`
    //  comptent les deux cellules.
    //  L identifiant reste dans la clef pour les cellules DEJA tranchees : la
    //  meme orthographe peut y porter deux fiches differentes, et les fondre
    //  en perdrait une.
    // ------------------------------------------------------------
    const k = art === "schon-entschieden"
      ? `${art}|${norm(roh)}|${ma && ma.id ? ma.id : ""}`
      : `${art}|${norm(roh)}`;
    const e = bericht.get(k) || { roh, art, nach: ma ? t(ma.name) : roh, maId: ma ? ma.id : "", zellen: 0, kandidaten: kandidaten || [] };
    e.zellen += 1; bericht.set(k, e);
  };
  for (const b of week.blocks || []) for (const p of b.pers || []) for (const x of p.perDay || []) {
    if (!x) continue;
    for (const [feld, idFeld] of [["gemeldet", "maId"], ["abgerechnet", "abMaId"]]) {
      const roh = t(x[feld]);
      if (!roh) continue;
      if (t(x[idFeld])) { melden(roh, "schon-entschieden", { name: roh, id: x[idFeld] }); continue; }
      //  06.11.2026 : décidé sans fiche, ou laissé ouvert — rien n'est relié.
      if (tabellen ? literalIn(tabellen.ohneFiche, roh) : istOhneFiche(roh)) { melden(roh, "ohne-fiche", null); continue; }
      if (tabellen ? literalIn(tabellen.offenBleiben, roh) : istOffenBleiben(roh)) { melden(roh, "mehrdeutig", null); continue; }
      const e = exakt.get(norm(roh)) || [];
      if (e.length === 1) { x[feld] = t(e[0].name); x[idFeld] = e[0].id; melden(roh, "gleich", e[0]); continue; }
      const u = umgestellt.get(wortSchluessel(roh)) || [];
      if (e.length === 0 && u.length === 1) { x[feld] = t(u[0].name); x[idFeld] = u[0].id; melden(roh, "umgestellt", u[0]); continue; }
      if (e.length > 1 || u.length > 1) { melden(roh, "mehrdeutig", null, [...e, ...u].map((m) => `${t(m.name)} (${m.id})`)); continue; }
      const w = new Set(woerter(roh).filter((s) => s.length >= 4));
      const kand = fiches.filter((m) => woerter(m.name).some((s) => w.has(s))).map((m) => `${t(m.name)} (${m.id})`);
      melden(roh, "unbekannt", null, kand);
    }
  }
  return [...bericht.values()];
}

// ============================================================
//  09.10.2026 · KW 42 depuis le classeur (8). Proprietaire : « tu dois prendre
//  tous les noms... tu dois écrire les noms avant de mettre la fonction pour
//  que ça ne bloque pas... rassure-toi que tu as tout mis ».
//
//  Après le rattachement par la règle (égal, réordonné), il restait des noms
//  « unbekannt » écrits SANS fiche : la porte du planning et la paie ne les
//  retrouvent pas. Cette passe les résout TOUS, dans l'ordre que Proprietaire a
//  déjà tranché le 09.10 pour six noms (clause 528, « Oui, les six ») :
//    · UNE seule fiche proche (un nom incomplet) → reliée à cette fiche ;
//    · AUCUNE fiche proche → une fiche est créée, comme l'écran la crée,
//      AVANT l'écriture de la semaine ;
//    · PLUSIEURS fiches proches → rien n'est deviné : le nom reste écrit tel
//      quel et la liste le nomme (`offen`).
//  `week` est DÉPLIÉE et modifiée. Rend { neueFiches, verknuepft, offen }.
//
//  24.10.2026 · KW 44, ordre du propriétaire : « N'ajoute pas de nouveaux
//  mitarbeiter dans la liste... ça doit rester à 86... la liste des
//  mitarbeiter c'est manuellement qu'on ajoute... si les infos manquent tu
//  laisses mais n'invente rien. » `anlegen: false` coupe donc la SEULE
//  branche qui crée : un nom sans aucune fiche proche reste écrit tel que le
//  classeur le porte et part en `offen`, à trancher par un humain. Le
//  rattachement à une fiche EXISTANTE (nom incomplet, une seule fiche
//  proche) ne change pas : c'est le « tu zuordnen au nom à quoi ça fait
//  allusion dans l'app » du même ordre.
// ============================================================
export function alleNamenAufloesen(week, mitarbeiter, idGeber, { anlegen = true, tabellen = null } = {}) {
  const probe = JSON.parse(JSON.stringify(week));
  const bericht = namenZuordnen(probe, mitarbeiter, tabellen);
  const neueFiches = [], verknuepft = [], offen = [], keineNamen = [], ohneFiche = [];
  const ziel = new Map(); // nom brut normalisé → fiche
  const fichesNachText = new Map((mitarbeiter || []).filter((m) => m && t(m.id)).map((m) => [`${t(m.name)} (${m.id})`, m]));
  //  Plusieurs fiches proches, mais UNE SEULE porte tous les mots du classeur
  //  (« Ngassom Yves Fabrice » → « Yves Fabrice Ngassom Tchoukouassi », pas
  //  « Mitarbeiter 10 ») : c'est le nom incomplet de la clause 528, pas un choix.
  const alleWoerter = (roh, kand) => {
    const m = fichesNachText.get(kand); if (!m) return false;
    const w = new Set(woerter(m.name)); return woerter(roh).every((x) => w.has(x));
  };
  for (const n of bericht) {
    //  Le texte qui n'est pas un nom : il est DIT, et aucune fiche ne naît
    //  pour lui. S'il porte déjà une fiche (`schon-entschieden`, le cas de
    //  « Kein Bestellung » depuis le 09.10), la garde ne la défait pas — elle
    //  la nomme, pour que la main qui pose la voie.
    if (istKeinName(n.roh)) {
      keineNamen.push({ roh: n.roh, art: n.art, maId: n.maId || "", zellen: n.zellen });
      continue;
    }
    if (n.art === "ohne-fiche") { ohneFiche.push({ roh: n.roh, zellen: n.zellen }); continue; }
    const voll = n.art === "unbekannt" && n.kandidaten.length > 1 ? n.kandidaten.filter((k) => alleWoerter(n.roh, k)) : [];
    if (voll.length === 1) n.kandidaten = voll;
    if (n.art === "unbekannt" && n.kandidaten.length === 1 && fichesNachText.get(n.kandidaten[0]) && alleWoerter(n.roh, n.kandidaten[0])) {   // D-2 (11.11.2026, décision A.chef-lib, clause 528) : un candidat unique porte TOUS les mots du classeur, sinon le nom reste `offen` (« Thomas Becker » ≠ « Thomas Schmidt »)
      const m = fichesNachText.get(n.kandidaten[0]);
      ziel.set(norm(n.roh), m); verknuepft.push({ roh: n.roh, nach: t(m.name), maId: m.id, zellen: n.zellen });
    } else if (n.art === "unbekannt" && n.kandidaten.length === 0 && anlegen) {
      const f = { id: idGeber(), name: t(n.roh).replace(/\s*,\s*/g, " ").replace(/\s+/g, " "), start: "", tel: "", email: "", funktionen: [standardFunktion()] };   // Meldung 10
      ziel.set(norm(n.roh), f); neueFiches.push(f);
    } else if (n.art === "unbekannt" || n.art === "mehrdeutig") offen.push(n);
  }
  (week.blocks || []).forEach((b) => (b.pers || []).forEach((p) => (p.perDay || []).forEach((x) => {
    if (!x) return;
    for (const [feld, idFeld] of [["gemeldet", "maId"], ["abgerechnet", "abMaId"]]) {
      const m = ziel.get(norm(x[feld]));
      if (m && !t(x[idFeld])) { x[feld] = t(m.name); x[idFeld] = m.id; }
    }
  })));
  return { neueFiches, verknuepft, offen, keineNamen, ohneFiche };
}

// ============================================================
//  NOMS-A (train 44, décisions M4 cgu2 + anl2, 15.11.2026) — LES 4 TABLES DE
//  NOMS DE L'IMPORT SORTENT DU CODE, DERRIÈRE UN INTERRUPTEUR QUI VIT DANS LA
//  DONNÉE ELLE-MÊME (pas dans read_from). Une seule lecture, une seule clé :
//  la ligne app_config « dispo:import_namen » = {"version":1,"an":true,…}.
//  Pas de ligne, ou « an » absent / différent de true : AUS = les constantes
//  ci-dessus, mot pour mot (repli). an:true avec une donnée mal formée :
//  erreur claire, l'import s'arrête — jamais de retour silencieux au repli.
//  Les constantes restent dans le code jusqu'à l'allumage. Allumer = écrire la
//  ligne en prod, ce qui demande la phrase du propriétaire.
//  Fiche : docs/schalter/dispo-import-alias-aus-daten.md
// ============================================================
export const IMPORT_NAMEN_KEY = "dispo:import_namen";
// 11.12.2026 · dispo:g_projektnr_1211 (AUS) — l'outil woche-ersetzen-tabellen
// lit l'interrupteur dans `app_config.read_from` du MONDE VISÉ (lecture seule),
// puis le passe à `dispoLesen(wb, { …, gProjektnr })`. Pas de ligne, valeur
// illisible ou ≠ « an » : AUS (le défaut de toute la carte).
export const READ_FROM_SQL = "select value from public.app_config where key = 'read_from'";
export const DISPO_G_PROJEKTNR_KEY = "dispo:g_projektnr_1211";
export function gProjektnrAusReadFrom(zeilen) {
  const z = Array.isArray(zeilen) ? zeilen[0] : null;
  let karte = z ? z.value : null;
  if (typeof karte === "string") { try { karte = JSON.parse(karte); } catch { karte = null; } }
  return !!(karte && typeof karte === "object" && !Array.isArray(karte) && karte[DISPO_G_PROJEKTNR_KEY] === "an");
}

export const IMPORT_KONFIG_SQL = "select key, value from public.app_config where key = 'dispo:import_namen'";

/** Les 4 tables : sous AUS les constantes (repli), sous EIN la donnée validée. */
export function namenTabellen(daten, an) {
  if (!an) return { namenEntschieden: NAMEN_ENTSCHIEDEN, fichesAnlegen: FICHES_ANLEGEN, ohneFiche: OHNE_FICHE, offenBleiben: OFFEN_BLEIBEN };
  const fehler = (w) => { throw new Error(`${IMPORT_NAMEN_KEY} : ${w} — Import gestoppt (an: true).`); };
  if (!daten || typeof daten !== "object" || Array.isArray(daten)) fehler("Daten fehlen");
  if (daten.version !== 1) fehler(`Version ${daten.version} unbekannt`);
  const liste = (k) => (Array.isArray(daten[k]) ? daten[k] : fehler(`Feld ${k} fehlt`));
  const ne = liste("namenEntschieden"), fa = liste("fichesAnlegen"), of = liste("ohneFiche"), ob = liste("offenBleiben");
  if (!ne.every((n) => n && typeof n === "object" && t(n.von) && t(n.nach))) fehler("namenEntschieden : von/nach fehlt");
  if (!fa.every((f) => f && typeof f === "object" && t(f.name))) fehler("fichesAnlegen : name fehlt");
  if (![...of, ...ob].every((s) => typeof s === "string" && t(s))) fehler("ohneFiche/offenBleiben : Text erwartet");
  const fr = (a) => Object.freeze(a.map((x) => (x && typeof x === "object" ? Object.freeze({ ...x }) : x)));
  return Object.freeze({ namenEntschieden: fr(ne), fichesAnlegen: fr(fa), ohneFiche: fr(of), offenBleiben: fr(ob) });
}

/** Les lignes de IMPORT_KONFIG_SQL ([{ key, value }]) → les 4 tables. Pas de ligne, ou an ≠ true = AUS.
 *  Une valeur illisible (texte qui n'est pas du JSON) ne dit pas son « an » : erreur, jamais AUS par défaut. */
export function namenTabellenAusZeilen(zeilen) {
  const z = (zeilen || []).find((r) => r && r.key === IMPORT_NAMEN_KEY);
  if (!z || z.value == null) return namenTabellen(null, false);
  let wert = z.value;
  if (typeof wert === "string") { try { wert = JSON.parse(wert); } catch { throw new Error(`${IMPORT_NAMEN_KEY} : Wert unlesbar (kein JSON) — Import gestoppt.`); } }
  const an = !!(wert && typeof wert === "object" && !Array.isArray(wert) && wert.an === true);
  return namenTabellen(an ? wert : null, an);
}

/** Le même test que `istOhneFiche`/`istOffenBleiben`, sur une liste donnée. */
export const inNamenListe = (liste, roh) => literalIn(liste || [], roh);