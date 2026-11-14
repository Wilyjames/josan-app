// ============================================================
//  F1 · 28.09.2026 — LE NUMÉRO DE DOSSIER D'UN CHANTIER (AKTE).
//
//  Diagnostic, phrase cinq : « Le numéro AKTE n'existe nulle part. » Les 38
//  fiches réelles de D4 portent « AKTE 01 » à « 38 », posés à la main, sans
//  rien dans l'application pour les tenir. Décision 3 du concept : « La maison,
//  par son compteur, à la première consolidation ; corrigeable tant que rien
//  n'est sorti. »
//
//  LE COMPTEUR N'EST PAS INVENTÉ ICI. Il est celui de la Dokumentation
//  (`modules/dokumentation/archiv.js`, décision ⑮ du 12.09) : un registre
//  `{ eintraege, zaehler }`, le prochain numéro tiré de `zaehler[<année>]`, et
//  le compteur qui SURVIT à une sortie d'usine — `modules/demo/global.js`
//  ré-écrit `state:dokumentationen` avec `{ eintraege: [], zaehler }` pour que
//  « la maison neuve ne puisse citer aucune pièce ancienne, et que le prochain
//  numéro qu'elle émettra soit le suivant, jamais un déjà sorti » (clause 209).
//  LE COMPTEUR VIT LÀ-BAS, PAS ICI (29.09.2026, gardes de la sortie d'usine).
//  Un magasin mixte de plus aurait exigé une table « référence » de plus au
//  second étage (banc wache2, « ce qui reste au premier étage a une maison au
//  second »). Le carnet à souches des documentations EST cette maison : ses
//  compteurs sont indexés par « <service>|<année> », survivent à la sortie
//  d'usine et ont leur table (`dokumentation_nummernkreise`, classe
//  référence). Le compteur des AKTE y entre donc sous « akte|<année> ». Le
//  registre `state:akten` ne porte que des ENTRÉES (saisie, vidée en entier
//  par la sortie d'usine). `aktenRegisterAus` et `aktenRegisterZurueck`, plus
//  bas, font la couture entre les deux magasins ; le reste de ce fichier
//  raisonne sur le registre recousu `{ eintraege, zaehler }`.
//
//  LA GRAPPE, ET POURQUOI JAMAIS LE KUNDE. `baustellenRegister`
//  (modules/projekte/logic.js) fusionne deux entrées dès qu'elles partagent un
//  NOM, une A-Nummer ou une Projekt-Nr — jamais le Kunde, qui n'identifie rien
//  (« deux chantiers du même Kunde ne fusionnent pas », F1). L'AKTE se raccroche
//  donc aux MÊMES clés que le registre, et à elles seules.
//
//  DEUX CONSOLIDATIONS DE LA MÊME GRAPPE DONNENT LE MÊME NUMÉRO : la deuxième
//  retrouve le dossier par l'intersection des clés, elle n'en ouvre pas un
//  second. Une grappe qui a GRANDI (une A-Nummer de plus) reste le même
//  dossier ; ses clés s'ajoutent aux siennes.
//
//  QUAND DEUX DOSSIERS SONT TOUCHÉS, RIEN N'EST FUSIONNÉ. F1 : « un
//  rapprochement ambigu est proposé puis confirmé ». Le cas est rendu comme
//  `mehrdeutig`, avec les numéros concernés ; c'est un humain qui tranche.
//
//  Fichier PUR : aucune I/O, aucun import de module métier — la porte qui lit
//  et écrit le registre appellera ces fonctions, comme `repository.js` le fait
//  pour `archiv.js`.
// ============================================================

const text = (v) => String(v == null ? "" : v).trim();
const norm = (v) => text(v).toLowerCase();

export const AKTEN_KEY = "state:akten";

/** Le registre normalisé — jamais `{}` nu (même forme que `normArchiv`). */
export const normAktenRegister = (r) => ({
  eintraege: r && Array.isArray(r.eintraege) ? r.eintraege.filter(Boolean) : [],
  zaehler: r && r.zaehler && typeof r.zaehler === "object" ? { ...r.zaehler } : {},
});

/** Le prochain numéro de l'année : AKTE-2026-0001. Même mécanique que
 *  `naechsteNummer` (dokumentation/archiv.js) : le compteur est rendu à part,
 *  l'appelant ne l'écrit que s'il garde l'entrée.
 *
 *  29.09.2026 — LE PLANCHER DES ENTRÉES. Le compteur et les entrées vivent
 *  dans DEUX magasins (voir l'en-tête). Une photo d'avant les AKTE, restaurée,
 *  remet le carnet en arrière et laisse `state:akten` tel quel (la
 *  restauration n'écrase pas ce qu'elle ne contient pas) : le compteur dirait
 *  zéro devant un dossier AKTE-2026-0003 déjà sorti. Le numéro suivant part
 *  donc du plus haut des deux, le compteur ou le plus grand numéro de l'année
 *  qu'une entrée porte déjà. Un numéro porté n'est jamais réémis. */
export function naechsteAkteNummer(register, jahr) {
  const A = normAktenRegister(register);
  const j = String(jahr || new Date().getFullYear());
  const k = zaehlerSchluessel(j);
  const praefix = `AKTE-${j}-`;
  let getragen = 0;
  for (const e of A.eintraege) {
    const s = text(e && e.nummer);
    const m = s.startsWith(praefix) ? Number(s.slice(praefix.length)) : 0;
    if (Number.isInteger(m) && m > getragen) getragen = m;
  }
  const n = Math.max(Number(A.zaehler[k]) || 0, getragen) + 1;
  return { nummer: `${praefix}${String(n).padStart(4, "0")}`, zaehlerKey: k, n };
}

/** La clé du compteur des AKTE dans le carnet à souches des documentations :
 *  « akte|<année> », le même tiret vertical que « <service>|<année> ». */
export const AKTE_ZAEHLER_DIENST = "akte";
export const zaehlerSchluessel = (jahr) => `${AKTE_ZAEHLER_DIENST}|${String(jahr)}`;
const istAkteZaehler = (k) => String(k).startsWith(AKTE_ZAEHLER_DIENST + "|");

/**
 *  LA COUTURE ENTRE LES DEUX MAGASINS (lecture). Rend le registre recousu
 *  `{ eintraege, zaehler }` à partir de `state:akten` (les entrées) et du
 *  carnet `state:dokumentationen` (dont on ne prend que les compteurs
 *  « akte|… »). Pur : aucune I/O, c'est la porte qui lit les deux clés.
 */
export function aktenRegisterAus(aktenState, dokState) {
  const eintraege = normAktenRegister(aktenState).eintraege;
  const zaehler = {};
  const dz = dokState && dokState.zaehler && typeof dokState.zaehler === "object" ? dokState.zaehler : {};
  for (const [k, v] of Object.entries(dz)) if (istAkteZaehler(k)) zaehler[k] = v;
  return { eintraege, zaehler };
}

/**
 *  LA COUTURE (écriture). Rend ce que la porte doit écrire dans CHAQUE magasin :
 *  `akten` = les entrées seules, `dok` = le carnet reçu avec les compteurs
 *  « akte|… » du registre posés par-dessus, sans toucher aux autres services.
 */
export function aktenRegisterZurueck(register, dokState) {
  const A = normAktenRegister(register);
  const dok = dokState && typeof dokState === "object" ? dokState : {};
  const zaehler = { ...(dok.zaehler && typeof dok.zaehler === "object" ? dok.zaehler : {}) };
  for (const [k, v] of Object.entries(A.zaehler)) if (istAkteZaehler(k)) zaehler[k] = v;
  return { akten: { eintraege: A.eintraege }, dok: { ...dok, eintraege: Array.isArray(dok.eintraege) ? dok.eintraege : [], zaehler } };
}

/**
 *  Les clés d'identité d'une grappe — LES MÊMES que `baustellenRegister` :
 *  nom (`n:`), A-Nummer (`a:`), Projekt-Nr (`p:`). Jamais le Kunde.
 *
 *  @param gruppe une entrée des `eintraege` d'un des groupes que rend
 *                `baustellenRegister()` : il rend une LISTE de
 *                `{ kunde, eintraege }`, jamais un objet (29.09.2026 : lire
 *                `.eintraege` sur la liste avait rendu la grappe introuvable
 *                dans deux fichiers) ; l'entrée est
 *                `{ baustelle, namen[], anrs[], pnrs[], … }`.
 */
export function akteSchluessel(gruppe) {
  const g = gruppe && typeof gruppe === "object" ? gruppe : {};
  const keys = new Set();
  for (const n of [g.baustelle, ...(g.namen || [])]) if (norm(n) && norm(n) !== "—") keys.add("n:" + norm(n));
  for (const a of g.anrs || []) if (norm(a)) keys.add("a:" + norm(a));
  for (const p of g.pnrs || []) if (norm(p)) keys.add("p:" + norm(p));
  return [...keys].sort();
}

/** Les dossiers dont les clés RECOUPENT celles de la grappe. Zéro = dossier
 *  neuf ; un = le même dossier ; plusieurs = rapprochement ambigu. */
export function akteKandidaten(register, schluessel) {
  const A = normAktenRegister(register);
  const gesucht = new Set(schluessel || []);
  if (!gesucht.size) return [];
  return A.eintraege.filter((e) => (e.schluessel || []).some((k) => gesucht.has(k)));
}

/**
 *  LA CONSOLIDATION. Rend `{ neu, mehrdeutig, eintrag, register }`.
 *
 *    `neu === true`         un dossier vient d'être ouvert, le compteur a avancé ;
 *    `neu === false`        le dossier existait, ses clés ont pu s'élargir ;
 *    `mehrdeutig` non vide  DEUX dossiers ou plus sont touchés : rien n'est
 *                           écrit, rien n'est fusionné, l'écran pose la
 *                           question. `eintrag` est alors `null`.
 *
 *  `register` est TOUJOURS rendu (inchangé dans le cas ambigu), pour que
 *  l'appelant n'ait qu'une chose à écrire.
 */
export function akteKonsolidieren(register, { gruppe, kunde = "", jetzt = new Date(), jahr = null } = {}) {
  const A = normAktenRegister(register);
  const schluessel = akteSchluessel(gruppe);
  if (!schluessel.length) return { neu: false, mehrdeutig: [], eintrag: null, register: A };
  const treffer = akteKandidaten(A, schluessel);
  if (treffer.length > 1) {
    return { neu: false, mehrdeutig: treffer.map((e) => e.nummer), eintrag: null, register: A };
  }
  const zeit = (jetzt instanceof Date ? jetzt : new Date(jetzt)).toISOString();
  if (treffer.length === 1) {
    const alt = treffer[0];
    // La grappe a pu grandir : ses clés entrent, aucune ne sort. Retirer une
    // clé déferait un rattachement qu'un humain a peut-être confirmé.
    const vereint = [...new Set([...(alt.schluessel || []), ...schluessel])].sort();
    const gewachsen = vereint.length !== (alt.schluessel || []).length;
    const eintrag = gewachsen
      ? { ...alt, schluessel: vereint, geaendertAm: zeit }
      : alt;
    return { neu: false, mehrdeutig: [], eintrag,
      register: gewachsen
        ? { ...A, eintraege: A.eintraege.map((e) => (e.nummer === alt.nummer ? eintrag : e)) }
        : A };
  }
  const j = jahr || String((jetzt instanceof Date ? jetzt : new Date(jetzt)).getFullYear());
  const nr = naechsteAkteNummer(A, j);
  const eintrag = {
    nummer: nr.nummer, schluessel,
    // Le nom porteur et le Kunde sont là pour SE LIRE, pas pour identifier :
    // le rattachement se fait par `schluessel`, jamais par ces deux champs.
    baustelle: text(gruppe && gruppe.baustelle), kunde: text(kunde),
    angelegtAm: zeit, geaendertAm: zeit, ausgegangen: false,
  };
  return { neu: true, mehrdeutig: [], eintrag,
    register: { eintraege: [...A.eintraege, eintrag], zaehler: { ...A.zaehler, [nr.zaehlerKey]: nr.n } } };
}

/** Le dossier d'une grappe, sans rien écrire — pour un écran qui affiche. */
export function akteFuerGruppe(register, gruppe) {
  const treffer = akteKandidaten(register, akteSchluessel(gruppe));
  return treffer.length === 1 ? treffer[0] : null;
}

/** Ce dossier a-t-il produit une pièce qui a quitté la maison ? Tant que non,
 *  son numéro se corrige ; après, il est opposable et ne bouge plus. */
export const akteIstAusgegangen = (eintrag) => !!(eintrag && eintrag.ausgegangen);

export const AKTE_GESPERRT = "Die Aktennummer ist vergeben: es ist bereits ein Dokument herausgegangen.";
export const AKTE_UNBEKANNT = "Diese Aktennummer gibt es nicht.";
export const AKTE_BELEGT = "Diese Aktennummer ist schon vergeben.";

/**
 *  LA CORRECTION, « tant que rien n'est sorti » (décision 3).
 *  Rend `{ ok, grund, register }`. Un refus dit TOUJOURS son motif — un refus
 *  muet est le défaut du 09.08 (« un refus exige son motif »).
 *  Le compteur n'est PAS touché : corriger un numéro ne rend pas disponible
 *  celui qu'on abandonne, sinon deux dossiers finiraient par le porter.
 */
export function akteNummerKorrigieren(register, alteNummer, neueNummer) {
  const A = normAktenRegister(register);
  const alt = A.eintraege.find((e) => e.nummer === text(alteNummer));
  if (!alt) return { ok: false, grund: AKTE_UNBEKANNT, register: A };
  if (akteIstAusgegangen(alt)) return { ok: false, grund: AKTE_GESPERRT, register: A };
  const neu = text(neueNummer);
  if (!neu) return { ok: false, grund: AKTE_UNBEKANNT, register: A };
  if (neu !== alt.nummer && A.eintraege.some((e) => e.nummer === neu))
    return { ok: false, grund: AKTE_BELEGT, register: A };
  return { ok: true, grund: "",
    register: { ...A, eintraege: A.eintraege.map((e) => (e.nummer === alt.nummer ? { ...e, nummer: neu } : e)) } };
}

/** La pièce est sortie : le numéro se verrouille. Idempotent. */
export function akteAlsAusgegangen(register, nummer, jetzt = new Date()) {
  const A = normAktenRegister(register);
  const zeit = (jetzt instanceof Date ? jetzt : new Date(jetzt)).toISOString();
  return { ...A, eintraege: A.eintraege.map((e) =>
    (e.nummer === text(nummer) ? { ...e, ausgegangen: true, ausgegangenAm: e.ausgegangenAm || zeit } : e)) };
} export function akteZuordnen(register, gruppe, nummer, jetzt = new Date()) { const A = normAktenRegister(register), s = akteSchluessel(gruppe), nr = text(nummer), treffer = akteKandidaten(A, s); if (!s.length || !treffer.some((e) => e.nummer === nr)) return { ok: false, grund: AKTE_UNBEKANNT, register: A }; const zeit = (jetzt instanceof Date ? jetzt : new Date(jetzt)).toISOString(), raus = new Set(s), andere = new Set(treffer.map((e) => e.nummer).filter((x) => x !== nr)); return { ok: true, grund: "", register: { ...A, eintraege: A.eintraege.map((e) => (e.nummer === nr ? { ...e, schluessel: [...new Set([...(e.schluessel || []), ...s])].sort(), geaendertAm: zeit } : andere.has(e.nummer) ? { ...e, schluessel: (e.schluessel || []).filter((k) => !raus.has(k)), geaendertAm: zeit } : e)) } }; }   // A3-lib-08 (13.11) — « ein Mensch entscheidet » : le dossier CHOISI prend toutes les clés de la grappe, les autres dossiers touchés les rendent (ils gardent leur numéro, leurs pièces et leurs autres clés). Un numéro hors des candidats : refus avec motif.
