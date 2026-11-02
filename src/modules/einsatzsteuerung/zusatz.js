// ============================================================
//  zusatz.js — LA REGLE PURE DU ZUSATZ D UNE CELLULE DE JOUR.
//
//  29.09.2026, mission B2 de l'update 2 (concept section 3 phase B,
//  clause 219 du Wortlaut). Ce fichier ne lit aucun magasin, n'ecrit nulle
//  part et n'importe rien de `lib/woche.js`, `lib/excel.js` ni du futur
//  `lib/dispoImport.js` : il tient la REGLE, les deux ecrans la montrent,
//  et c'est App.jsx (mission B4) qui ecrit.
//
//  POURQUOI CE FICHIER EXISTE. Le diagnostic du 28.09 (concept, point six)
//  a mesure 182 cellules sur 4 696 sans destination dans le classeur de
//  Dispo, dont 112 marques « Maßnahme ist nicht von Josan », parce que le
//  modele de Schicht n'avait aucun champ pour la propriete de la mesure,
//  les contacts types, les consignes ou l'etat d'une Einweisung. Le contrat
//  du modele (update 2, phase B) pose l'objet `z` sur `block.days[d]` ;
//  ici vit tout ce qui se calcule sur lui.
//
//  LES QUATRE REGLES QUI NE SE NEGOCIENT PAS (F2, concept section 2) :
//
//   · UNE COUCHE SUPERIEURE NE SE DEDUIT JAMAIS D UNE INFERIEURE. Une note
//     importee ne pose JAMAIS `z.einweisung.status` : `einweisungSetzen`
//     exige une personne et une heure, et marque `quelle: "hand"`. La
//     detection par mots-cles, elle, ne rend qu'un Hinweis en
//     `klassifizierung: "vorgeschlagen"` — jamais un Treffpunkt, jamais une
//     propriete, jamais un fait confirme.
//
//   · LE TEXTE D ORIGINE RESTE. Toute valeur importee garde `roh`. Classer
//     ne detruit pas : `roh` survit a la confirmation, et les ecrans le
//     montrent au survol ou en repli.
//
//   · UN CHAMP INCONNU RESTE A RENSEIGNER. `massnahme`, `personal`,
//     `material` et `leistung` valent `unbekannt` tant que personne n'a
//     tranche — jamais « josan » par defaut (concept, update 3 : « entreprise
//     etrangere inconnue = champ a renseigner, jamais Josan »).
//
//   · UNE PORTEE SE CHOISIT. Copier une consigne sur plusieurs jours passe
//     par `kopieZiele`, qui REFUSE une liste vide : il n'y a pas de defaut,
//     parce qu'un defaut serait une decision prise a la place de quelqu'un.
//
//  LA FORME COMPACTE. `z` est porte a l'INDEX 14 de la cellule de jour,
//  pose SEULEMENT quand il n'est pas vide — meme doctrine que `sid`
//  (index 13) et `boxen` (index 9). `istLeererZusatz` est la fonction que
//  `packWeek` appelle pour ne pas gonfler les semaines qui n'ont rien ;
//  elle vit ici parce que c'est une regle, pas un format.
// ============================================================

// S1 (29.09.2026, clause 231) — LA SEULE CHOSE QUE CE FICHIER IMPORTE.
//
// L'en-tete ci-dessus dit qu'il n'importe rien de `lib/woche.js` : c'est une
// regle contre le FORMAT compact, pour que la regle du Zusatz ne depende pas
// de la facon dont on l'emballe. `lib/nachweis.js` est l'inverse d'un format :
// c'est une REGLE pure, sans magasin et sans import, et c'est justement pour
// qu'elle ne soit ecrite qu'UNE fois qu'elle vit dans `lib/` — les deux
// normalisations du Zusatz (celle-ci et celle de `woche.js`) la CITENT au lieu
// de la recopier. La recopier, c'est l'histoire que `woche.js` raconte
// lui-meme : « deux copies d'une regle finissent toujours par diverger ».
import {
  lnwTagNormalisieren, sakraSetzen, gemeldetSetzen, bemerkungLnwSetzen,
} from "../../lib/nachweis.js";
export { sakraSetzen, gemeldetSetzen, bemerkungLnwSetzen };

// ------------------------------------------------------------
//  LE VOCABULAIRE DU CONTRAT
// ------------------------------------------------------------

/** Les quatre sortes de contact du contrat. `ansprechpartner` est le contact
 *  general ; les trois autres nomment QUI fait l'Einweisung — la Dispo ecrit
 *  « Einweisung SAS » et « Einweisung Flapo » dans deux cellules voisines
 *  (recette D1 : `21.09!M46` et `M47` sont deux contacts differents). */
export const KONTAKT_ART = Object.freeze({
  ANSPRECHPARTNER: "ansprechpartner",
  EINWEISUNG_SAS: "einweisung_sas",
  EINWEISUNG_FLAPO: "einweisung_flapo",
  EINWEISUNG_SONSTIGE: "einweisung_sonstige",
});
export const KONTAKT_ARTEN = Object.freeze([
  KONTAKT_ART.ANSPRECHPARTNER, KONTAKT_ART.EINWEISUNG_SAS,
  KONTAKT_ART.EINWEISUNG_FLAPO, KONTAKT_ART.EINWEISUNG_SONSTIGE,
]);

export const HINWEIS_KATEGORIE = Object.freeze({
  SICHERHEIT: "sicherheit", DOKUMENTE: "dokumente", MATERIAL: "material",
  ORGANISATION: "organisation", SONSTIGES: "sonstiges",
});
/** L'ORDRE COMPTE, et il n'est pas alphabetique : c'est l'ordre de lecture
 *  d'un chef d'equipe sur un quai a cinq heures du matin. La securite
 *  d'abord, le fourre-tout en dernier. `hinweiseSortiert` s'en sert. */
export const HINWEIS_KATEGORIEN = Object.freeze([
  HINWEIS_KATEGORIE.SICHERHEIT, HINWEIS_KATEGORIE.DOKUMENTE,
  HINWEIS_KATEGORIE.MATERIAL, HINWEIS_KATEGORIE.ORGANISATION,
  HINWEIS_KATEGORIE.SONSTIGES,
]);

export const EIGENTUM_WERT = Object.freeze({ JOSAN: "josan", FREMD: "fremd", UNBEKANNT: "unbekannt" });
export const EIGENTUM_WERTE = Object.freeze([EIGENTUM_WERT.JOSAN, EIGENTUM_WERT.FREMD, EIGENTUM_WERT.UNBEKANNT]);
/** Les cinq champs de `z.eigentum` qui portent une valeur d'appartenance.
 *  `firma` n'en est pas : c'est le NOM de l'entreprise etrangere. */
export const EIGENTUM_FELDER = Object.freeze(["massnahme", "personal", "material", "leistung"]);

// ------------------------------------------------------------
//  30.09.2026 - D5 : LES MOTS DE CES DEUX FAMILLES, A LEUR PLACE.
//
//  Ils vivaient dans SchichtDetail.jsx, l ecran qui les montre. La recherche
//  globale (regle 7 de la section 4A : « la loupe couvre aussi Einweisung et
//  Fremdfirma ») a besoin des MEMES mots - et un ecran n est pas un
//  dictionnaire : deux copies auraient diverge au premier libelle change.
//  L ecran les importe desormais d ici ; pas une lettre ne bouge, donc pas une
//  cle de langue.
// ------------------------------------------------------------
/** Le mot de chaque sorte de contact, en allemand. */
export const KONTAKT_LABEL = Object.freeze({
  ansprechpartner: "Ansprechpartner", einweisung_sas: "Einweisung SAS",
  einweisung_flapo: "Einweisung Flapo", einweisung_sonstige: "Einweisung sonstige",
});
/** Le mot de chaque categorie de consigne, en allemand. */
export const KATEGORIE_LABEL = Object.freeze({
  sicherheit: "Sicherheit", dokumente: "Dokumente", material: "Material",
  organisation: "Organisation", sonstiges: "Sonstiges",
});
/** Le mot de chaque valeur de propriete, en allemand. */
export const EIGENTUM_LABEL = Object.freeze({
  josan: "Josan", fremd: "Fremdfirma", unbekannt: "unbekannt",
});
/** Le mot de chaque champ de propriete, en allemand. */
export const EIGENTUM_FELD_LABEL = Object.freeze({
  massnahme: "Maßnahme", personal: "Personal", material: "Material", leistung: "Leistung",
});
/** Le mot de chaque etat d une Einweisung, en allemand. */
export const EINWEISUNG_LABEL = Object.freeze({
  zu_tun: "zu tun", geplant: "geplant", erfolgt: "erfolgt",
  unterschrift_ausstehend: "Unterschrift ausstehend", nachweis_erhalten: "Nachweis erhalten",
});

export const EINWEISUNG_STATUS = Object.freeze({
  ZU_TUN: "zu_tun", GEPLANT: "geplant", ERFOLGT: "erfolgt",
  UNTERSCHRIFT_AUSSTEHEND: "unterschrift_ausstehend", NACHWEIS_ERHALTEN: "nachweis_erhalten",
});
export const EINWEISUNG_STATUS_FOLGE = Object.freeze([
  EINWEISUNG_STATUS.ZU_TUN, EINWEISUNG_STATUS.GEPLANT, EINWEISUNG_STATUS.ERFOLGT,
  EINWEISUNG_STATUS.UNTERSCHRIFT_AUSSTEHEND, EINWEISUNG_STATUS.NACHWEIS_ERHALTEN,
]);

/** L INDEX DU CONTRAT, NOMME UNE SEULE FOIS.
 *  `z` est porte a l'index 14 de la cellule de jour compacte. Il est expose
 *  ici pour que B1 (`lib/woche.js`) et B4 (`App.jsx`) citent un nom plutot
 *  qu'un chiffre, et pour que le banc puisse epingler le contrat.
 *
 *  ATTENTION, 29.09.2026 — LE PIEGE MESURE SUR `packWeek`. L'index 13 (`sid`)
 *  est pose par `a.push(D.sid)` : un `push` ne connait pas son index, il
 *  connait la longueur. Une cellule SANS `sid` mais AVEC `z` verrait donc `z`
 *  atterrir en 13 et se relire comme un `sid`. Qui ecrit l'emballage doit
 *  poser une place vide pour `sid` avant de pousser `z` — ce fichier ne
 *  touche pas a `woche.js`, mais il le DIT, parce qu'un contrat qu'on ne peut
 *  pas tenir en silence doit etre ecrit la ou les deux cotes le lisent. */
export const ZUSATZ_INDEX = 14;
export const SID_INDEX = 13;

/** Les champs de TEXTE que le Schicht-Detail écrit, dans son ordre. Le geste
 *  qui écrit (`textFeldSetzen`) refuse tout autre nom. Chaque porte qui
 *  RECONSTRUIT un Zusatz doit nommer chacun d'eux — le test de vide et la
 *  normalisation ici, `lib/woche.js` (packWeek), `lib/dispoImport.js` (la
 *  fusion d'un réimport) : un champ qu'une porte oublie disparaît en silence,
 *  et c'est ce que la Betra (Wortlaut 247) risquait. Le banc
 *  `f1-die-betra-steht-im-schicht-detail` fait passer chacun par les quatre. */
export const ZUSATZ_TEXTFELDER = Object.freeze(["artDerArbeit", "betra", "sipla", "unterlagen"]);

export const GELTUNG = Object.freeze({ SCHICHT: "schicht", BAUSTELLE: "baustelle" });
export const GELTUNGEN = Object.freeze([GELTUNG.SCHICHT, GELTUNG.BAUSTELLE]);

export const QUELLE = Object.freeze({ IMPORT: "import", HAND: "hand" });
export const KLASSIFIZIERUNG = Object.freeze({ VORGESCHLAGEN: "vorgeschlagen", BESTAETIGT: "bestaetigt" });

/** Les cibles qu'une cellule non reconnue peut recevoir dans l'apercu
 *  d'import, plus la decision « ignorer » — qui EST une decision, et se
 *  compte comme telle (mission B2 : « ignorer est une decision »). */
export const IMPORT_ZIEL = Object.freeze({
  KONTAKT: "kontakt", HINWEIS: "hinweis", BEMERKUNG: "bemerkung",
  ART_DER_ARBEIT: "artDerArbeit", SIPLA: "sipla", UNTERLAGEN: "unterlagen",
  IGNORIEREN: "ignorieren",
});
export const IMPORT_ZIELE = Object.freeze([
  IMPORT_ZIEL.KONTAKT, IMPORT_ZIEL.HINWEIS, IMPORT_ZIEL.BEMERKUNG,
  IMPORT_ZIEL.ART_DER_ARBEIT, IMPORT_ZIEL.SIPLA, IMPORT_ZIEL.UNTERLAGEN,
  IMPORT_ZIEL.IGNORIEREN,
]);

/** La largeur sous laquelle le panneau prend toute la place. 430 px est la
 *  borne de la maison (charte 4B, point 3 : « telephone jusqu'a 430 »), la
 *  meme que celle sous laquelle la langue du profil a deja du etre traitee. */
export const TELEFON_BREITE = 430;
export function istTelefon(breite) {
  const b = Number(breite);
  return Number.isFinite(b) && b > 0 && b <= TELEFON_BREITE;
}

// ------------------------------------------------------------
//  OUTILS DE FORME
// ------------------------------------------------------------

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);

/** Le texte d'origine d'une valeur importee, ou null. Un ecran qui appelle
 *  ceci n'a pas a savoir si `roh` existe : il sait seulement s'il a quelque
 *  chose a montrer en repli. */
export function rohVon(wert) {
  const r = txt(wert && wert.roh);
  return r ? r : null;
}

/** Une valeur d'appartenance inconnue reste inconnue. Toute valeur hors du
 *  catalogue retombe sur `unbekannt` — jamais sur `josan`. */
export function eigentumWert(v) {
  const s = txt(v).toLowerCase();
  return EIGENTUM_WERTE.includes(s) ? s : EIGENTUM_WERT.UNBEKANNT;
}

export function kategorieVon(v) {
  const s = txt(v).toLowerCase();
  return HINWEIS_KATEGORIEN.includes(s) ? s : HINWEIS_KATEGORIE.SONSTIGES;
}

export function geltungVon(v) {
  const s = txt(v).toLowerCase();
  return GELTUNGEN.includes(s) ? s : GELTUNG.SCHICHT;
}

/** VRAI quand rien ne merite d'etre stocke. C'est la porte de l'index 14 :
 *  tant qu'elle rend vrai, la cellule compacte ne gagne pas une case, et une
 *  semaine ancienne se relit sans changer d'octet.
 *
 *  Un `eigentum` entierement `unbekannt` et sans firme compte comme VIDE :
 *  il dit exactement ce que l'absence dit deja, et l'ecrire gonflerait
 *  toutes les semaines du monde pour ne rien apprendre a personne. */
export function istLeererZusatz(z) {
  if (!z || typeof z !== "object") return true;
  if (liste(z.kontakte).length || liste(z.hinweise).length || liste(z.bemerkungen).length) return false;
  // Wortlaut 247 : la Betra de la Baustelle garde la cellule, comme la SiPla.
  if (txt(z.betra)) return false;
  if (txt(z.artDerArbeit) || txt(z.sipla) || txt(z.unterlagen)) return false;
  // S1 (29.09.2026, clause 231) : un volet documentaire pose (Sakra du jour,
  // quantites declarees, remarque du Nachweis) suffit a lui seul a garder la
  // cellule. Sans cette ligne, `packWeek` aurait vu un Zusatz « vide » et
  // n'aurait pose ni la case 14 ni son contenu : la Sakra du jour serait
  // partie au premier enregistrement, sans une erreur.
  if (lnwTagNormalisieren(z.lnw)) return false;
  const ei = z.einweisung;
  if (ei && (ei.pflicht === true || txt(ei.status))) return false;
  const eg = z.eigentum;
  if (eg) {
    if (txt(eg.firma)) return false;
    for (const f of EIGENTUM_FELDER) {
      if (txt(eg[f]) && eigentumWert(eg[f]) !== EIGENTUM_WERT.UNBEKANNT) return false;
    }
  }
  return true;
}

/** Rend une forme propre, ou `null` quand il n'y a rien a garder. Les listes
 *  vides, les chaines vides et les `unbekannt` muets disparaissent ; `roh`
 *  ne disparait jamais tant que l'objet qui le porte reste. */
export function zusatzNormalisieren(z) {
  if (istLeererZusatz(z)) return null;
  const n = {};
  const ko = liste(z.kontakte).map(kontaktNormalisieren).filter(Boolean);
  if (ko.length) n.kontakte = ko;
  const hi = liste(z.hinweise).map(hinweisNormalisieren).filter(Boolean);
  if (hi.length) n.hinweise = hi;
  const be = liste(z.bemerkungen).map(bemerkungNormalisieren).filter(Boolean);
  if (be.length) n.bemerkungen = be;
  const eg = eigentumNormalisieren(z.eigentum);
  if (eg) n.eigentum = eg;
  const ei = einweisungNormalisieren(z.einweisung);
  if (ei) n.einweisung = ei;
  if (txt(z.betra)) n.betra = txt(z.betra);   // Wortlaut 247
  for (const f of ["artDerArbeit", "sipla", "unterlagen"]) if (txt(z[f])) n[f] = txt(z[f]);
  // S1 : le volet documentaire du jour. La regle est CITEE et non recopiee —
  // `lib/woche.js` appelle la MEME fonction, et les deux normalisations du
  // Zusatz ne peuvent donc pas en donner deux lectures.
  const ln = lnwTagNormalisieren(z.lnw);
  if (ln) n.lnw = ln;
  return Object.keys(n).length ? n : null;
}

function mitRoh(ziel, quelle) {
  const r = txt(quelle && quelle.roh);
  if (r) ziel.roh = r;
  const q = txt(quelle && quelle.quelle).toLowerCase();
  if (q === QUELLE.IMPORT || q === QUELLE.HAND) ziel.quelle = q;
  return ziel;
}

export function kontaktNormalisieren(k) {
  if (!k) return null;
  const art = KONTAKT_ARTEN.includes(txt(k.art)) ? txt(k.art) : KONTAKT_ART.ANSPRECHPARTNER;
  const n = { art };
  for (const f of ["name", "tel", "ort", "zeit"]) if (txt(k[f])) n[f] = txt(k[f]);
  n.geltung = geltungVon(k.geltung);
  mitRoh(n, k);
  // Un contact sans aucune donnee ET sans texte d'origine n'est pas un
  // contact : c'est une case vide qu'on aurait ecrite pour rien.
  return (n.name || n.tel || n.ort || n.zeit || n.roh) ? n : null;
}

export function hinweisNormalisieren(h) {
  if (!h) return null;
  const text = txt(h.text);
  const roh = txt(h.roh);
  if (!text && !roh) return null;
  const n = { id: txt(h.id) || null, kategorie: kategorieVon(h.kategorie), kritisch: h.kritisch === true, text: text || roh };
  if (!n.id) delete n.id;
  for (const f of ["autor", "zeit"]) if (txt(h[f])) n[f] = txt(h[f]);
  n.geltung = geltungVon(h.geltung);
  mitRoh(n, h);
  const kl = txt(h.klassifizierung).toLowerCase();
  if (kl === KLASSIFIZIERUNG.VORGESCHLAGEN || kl === KLASSIFIZIERUNG.BESTAETIGT) n.klassifizierung = kl;
  for (const f of ["bestaetigtVon", "bestaetigtAm"]) if (txt(h[f])) n[f] = txt(h[f]);
  return n;
}

export function bemerkungNormalisieren(b) {
  if (!b) return null;
  const text = txt(b.text);
  const roh = txt(b.roh);
  if (!text && !roh) return null;
  const n = { text: text || roh };
  if (txt(b.id)) n.id = txt(b.id);
  for (const f of ["autor", "zeit"]) if (txt(b[f])) n[f] = txt(b[f]);
  if (txt(b.kategorie)) n.kategorie = kategorieVon(b.kategorie);
  n.geltung = geltungVon(b.geltung);
  mitRoh(n, b);
  return n;
}

export function eigentumNormalisieren(e) {
  if (!e) return null;
  const n = {};
  for (const f of EIGENTUM_FELDER) {
    const w = eigentumWert(e[f]);
    if (txt(e[f]) && w !== EIGENTUM_WERT.UNBEKANNT) n[f] = w;
  }
  if (txt(e.firma)) n.firma = txt(e.firma);
  mitRoh(n, e);
  // `roh` seul ne suffit pas : sans aucune valeur tranchee ni firme, il n'y a
  // rien a dire que l'absence ne dise deja.
  return (Object.keys(n).some((k) => k !== "roh" && k !== "quelle")) ? n : null;
}

export function einweisungNormalisieren(e) {
  if (!e) return null;
  const n = {};
  if (e.pflicht === true) n.pflicht = true;
  const st = txt(e.status).toLowerCase();
  if (EINWEISUNG_STATUS_FOLGE.includes(st)) n.status = st;
  for (const f of ["quelle", "zeit", "akteur"]) if (txt(e[f])) n[f] = txt(e[f]);
  return (n.pflicht || n.status) ? n : null;
}

// ------------------------------------------------------------
//  LECTURE : CE QUE LES DEUX ECRANS MONTRENT
// ------------------------------------------------------------

/** L'ordre des consignes : critique d'abord, puis la categorie dans l'ordre
 *  de `HINWEIS_KATEGORIEN`, puis l'heure croissante, puis l'ordre d'arrivee.
 *  Le tri est STABLE : deux consignes egales gardent leur ordre d'origine,
 *  sinon la liste danserait a chaque rendu. */
export function hinweiseSortiert(hinweise) {
  return liste(hinweise)
    .map(hinweisNormalisieren).filter(Boolean)
    .map((h, i) => ({ h, i }))
    .sort((a, b) => {
      if (a.h.kritisch !== b.h.kritisch) return a.h.kritisch ? -1 : 1;
      const ka = HINWEIS_KATEGORIEN.indexOf(a.h.kategorie);
      const kb = HINWEIS_KATEGORIEN.indexOf(b.h.kategorie);
      if (ka !== kb) return ka - kb;
      const za = a.h.zeit || "", zb = b.h.zeit || "";
      if (za !== zb) return za < zb ? -1 : 1;
      return a.i - b.i;
    })
    .map((x) => x.h);
}

/** 16.10.2026 · BUGS-947 JOSAN-V2-R02 — L'INDICE BRUT SURVIT AU TRI. Le tri
 *  range par `KONTAKT_ARTEN` et jette les cases vides : la position d'une
 *  ligne a l'ecran n'est donc PAS sa position dans `z.kontakte`.
 *  `kontaktEntfernen(z, i)` filtre la liste brute par cet indice — avec
 *  l'indice trie, il supprimait un autre contact que celui montre. Les paires
 *  portent `ri`, l'indice brut, et c'est lui que l'ecran rend au contrat. */
export function kontaktePaare(kontakte) {
  return liste(kontakte)
    .map((roh, ri) => { const k = kontaktNormalisieren(roh); return k ? { k, ri } : null; })
    .filter(Boolean)
    .map((p, i) => ({ ...p, i }))
    .sort((a, b) => {
      const ia = KONTAKT_ARTEN.indexOf(a.k.art), ib = KONTAKT_ARTEN.indexOf(b.k.art);
      return ia !== ib ? ia - ib : a.i - b.i;
    })
    .map(({ k, ri }) => ({ k, ri }));
}

export function kontakteSortiert(kontakte) {
  return kontaktePaare(kontakte).map((x) => x.k);
}

/** Les quatre tons d'une pastille, et ce sont EXACTEMENT les quatre classes
 *  que `styles.js` porte deja (`.wchip.slate`, `.wchip.amber`, `.wchip.red`,
 *  `.wchip.green`). 29.09.2026, reprise B2 : le premier jet rendait `ton: ""`
 *  pour le ton neutre. Or `.wchip` NU n'a ni fond ni couleur dans le gabarit
 *  (styles.js l.261 ne pose que la graisse et le rayon ; le fond arrive par
 *  `.wchip.slate` l.2473) — une pastille neutre se serait donc rendue sans
 *  pastille, et un statut qui ne se voit pas n'est pas lu dans sa pastille
 *  (charte 4B, point 6). Le ton neutre est `slate`, nomme. */
export const BADGE_TON = Object.freeze({ NEUTRAL: "slate", WARNUNG: "amber", KRITISCH: "red" });

/** Les pastilles de la cellule du Wochenplan. Le composant traduit ; ici on
 *  ne rend que des JETONS — parce qu'un statut se lit dans sa pastille, et
 *  qu'une pastille se mesure (charte 4B, point 6). */
export function zusatzBadges(z) {
  const b = [];
  if (istLeererZusatz(z)) return b;
  const hi = hinweiseSortiert(z.hinweise);
  const kritisch = hi.filter((h) => h.kritisch).length;
  if (kritisch) b.push({ id: "kritisch", zahl: kritisch, ton: BADGE_TON.KRITISCH });
  if (hi.length) b.push({ id: "hinweise", zahl: hi.length, ton: BADGE_TON.NEUTRAL });
  const offen = hi.filter((h) => h.klassifizierung === KLASSIFIZIERUNG.VORGESCHLAGEN).length;
  if (offen) b.push({ id: "vorgeschlagen", zahl: offen, ton: BADGE_TON.WARNUNG });
  const ko = kontakteSortiert(z.kontakte);
  if (ko.length) b.push({ id: "kontakte", zahl: ko.length, ton: BADGE_TON.NEUTRAL });
  const ei = einweisungNormalisieren(z.einweisung);
  if (ei) {
    const fertig = ei.status === EINWEISUNG_STATUS.NACHWEIS_ERHALTEN;
    b.push({ id: "einweisung", wert: ei.status || EINWEISUNG_STATUS.ZU_TUN,
      ton: fertig ? BADGE_TON.NEUTRAL : BADGE_TON.WARNUNG });
  }
  const eg = eigentumNormalisieren(z.eigentum);
  if (eg && eg.massnahme && eg.massnahme !== EIGENTUM_WERT.JOSAN) {
    b.push({ id: "eigentum", wert: eg.massnahme, ton: BADGE_TON.WARNUNG });
  }
  const be = liste(z.bemerkungen).map(bemerkungNormalisieren).filter(Boolean);
  if (be.length) b.push({ id: "bemerkungen", zahl: be.length, ton: BADGE_TON.NEUTRAL });
  return b;
}

/** Ce que la cellule doit montrer d'un coup d'oeil en plus des pastilles :
 *  le nombre de remarques, et le fait qu'une decision attend. */
export function zusatzZaehler(z) {
  const hi = hinweiseSortiert(z && z.hinweise);
  return {
    hinweise: hi.length,
    kritisch: hi.filter((h) => h.kritisch).length,
    vorgeschlagen: hi.filter((h) => h.klassifizierung === KLASSIFIZIERUNG.VORGESCHLAGEN).length,
    kontakte: kontakteSortiert(z && z.kontakte).length,
    bemerkungen: liste(z && z.bemerkungen).map(bemerkungNormalisieren).filter(Boolean).length,
  };
}

// ------------------------------------------------------------
//  GESTES : CHACUN REND UN `z` NEUF, AUCUN N ECRIT
// ------------------------------------------------------------

const kopie = (z) => JSON.parse(JSON.stringify(z && typeof z === "object" ? z : {}));

/** L ETAT D EINWEISUNG NE SE DEDUIT PAS.
 *  Le contrat le dit mot pour mot : « le status ne se pose JAMAIS a partir
 *  d'une note importee, seulement par un geste humain ». La porte exige donc
 *  une personne ET une heure, refuse un statut hors des cinq, et refuse
 *  `quelle: "import"` — l'appelant ne peut pas se deguiser en classeur. */
export function einweisungSetzen(z, { status, akteur, zeit, quelle = QUELLE.HAND } = {}) {
  const st = txt(status).toLowerCase();
  if (!EINWEISUNG_STATUS_FOLGE.includes(st)) throw new Error("Unbekannter Einweisungs-Status");
  if (!txt(akteur)) throw new Error("Einweisung: ohne Person kein Status");
  if (!txt(zeit)) throw new Error("Einweisung: ohne Zeitpunkt kein Status");
  if (txt(quelle).toLowerCase() !== QUELLE.HAND) throw new Error("Einweisung: ein Status kommt nie aus einem Import");
  const n = kopie(z);
  n.einweisung = { ...(n.einweisung || {}), status: st, akteur: txt(akteur), zeit: txt(zeit), quelle: QUELLE.HAND };
  return n;
}

/** L'obligation, elle, peut venir du plan : « Einweisung Pflicht » est un
 *  fait de la planification, pas une preuve de realisation. Elle n'entraine
 *  AUCUN statut — c'est exactement la ligne que le contrat trace. */
export function einweisungPflichtSetzen(z, pflicht) {
  const n = kopie(z);
  const ei = { ...(n.einweisung || {}) };
  if (pflicht === true) ei.pflicht = true; else delete ei.pflicht;
  n.einweisung = ei;
  return n;
}

/** La propriete se tranche a la main, valeur par valeur. `firma` n'a de sens
 *  qu'avec `fremd` ; une firme posee sur `josan` serait un contresens, et la
 *  porte le dit plutot que de l'accepter en silence. */
export function eigentumSetzen(z, feld, wert) {
  if (feld === "firma") {
    const n = kopie(z);
    const eg = { ...(n.eigentum || {}) };
    // 16.10.2026 · BUGS-947 S130-8 — LA PORTE PROMETTAIT UN REFUS QU'ELLE NE
    // FAISAIT PAS. Le commentaire juste au-dessus dit : « une firme posée sur
    // `josan` serait un contresens, et la porte le dit plutôt que de
    // l'accepter en silence ». La branche `firma` ne regardait JAMAIS la
    // mesure : « Maßnahme : Josan » gardait tranquillement le nom d'une
    // entreprise extérieure, que les écrans et la Checkliste relisent ensuite
    // comme un fait. Effacer la firme se fait toujours (c'est la sortie du
    // contresens) ; en POSER une sur une mesure Josan lève.
    if (txt(wert) && eigentumWert((n.eigentum || {}).massnahme) === EIGENTUM_WERT.JOSAN) {
      throw new Error("Eine Fremdfirma passt nicht zu einer Josan-Maßnahme");
    }
    if (txt(wert)) eg.firma = txt(wert); else delete eg.firma;
    n.eigentum = eg;
    return n;
  }
  if (!EIGENTUM_FELDER.includes(feld)) throw new Error("Unbekanntes Eigentums-Feld");
  const n = kopie(z);
  n.eigentum = { ...(n.eigentum || {}), [feld]: eigentumWert(wert) };
  return n;
}

// ------------------------------------------------------------
//  30.09.2026 · Wortlaut 254 — LA MARQUE DU BAUSTELLENKASTEN.
//
//  « le eigentum du maßnahme se lit egalement dans le panel du baustelle
//  (wochenplannung) ..sur chaque baustelle on doit pouvoir dire si c est de
//  josan ou si c est d une fremdfirma...tu prend tout ces infos la bas ».
//
//  `block.eigentum = { massnahme, firma }` : la MÊME règle que celle du jour
//  — inconnu reste inconnu, jamais « Josan » par habitude —, sur deux champs
//  seulement. Le Kasten dit à qui est la Maßnahme et quelle firme la porte ;
//  qui fournit le personnel, le matériel et la prestation se dit au jour. Le
//  jour, quand il tranche, prime sur le Kasten (`tagEigentum`, checkliste.js).
//  Ce fichier tient la règle ; l'écran du Kasten la montre, et c'est App.jsx
//  qui écrit.
// ------------------------------------------------------------

/** La marque du Kasten, propre, ou `null` quand il n'y a rien à garder : un
 *  `unbekannt` muet ne s'écrit pas, il dit ce que l'absence dit déjà. */
export function kastenEigentumNormalisieren(e) {
  if (!e || typeof e !== "object") return null;
  const n = {};
  const m = eigentumWert(e.massnahme);
  if (txt(e.massnahme) && m !== EIGENTUM_WERT.UNBEKANNT) n.massnahme = m;
  if (txt(e.firma)) n.firma = txt(e.firma);
  return Object.keys(n).length ? n : null;
}

/** Le geste du Kasten, champ par champ. Rend la marque NEUVE (ou `null`),
 *  jamais en place ; `unbekannt` et une firme vidée EFFACENT — c'est un geste,
 *  pas une absence. */
export function kastenEigentumSetzen(e, feld, wert) {
  if (feld !== "massnahme" && feld !== "firma") throw new Error("Unbekanntes Eigentums-Feld");
  const n = { ...(kastenEigentumNormalisieren(e) || {}) };
  if (feld === "firma") {
    if (txt(wert)) n.firma = txt(wert); else delete n.firma;
  } else {
    const w = eigentumWert(wert);
    if (w === EIGENTUM_WERT.UNBEKANNT) delete n.massnahme; else n.massnahme = w;
  }
  return kastenEigentumNormalisieren(n);
}

/** CONFIRMER UNE CLASSIFICATION, ET DATER LA CONFIRMATION.
 *  Un `vorgeschlagen` est une lecture de machine. Le passer a `bestaetigt`
 *  est un acte humain : il porte son auteur et son heure, et `roh` reste —
 *  sinon la confirmation effacerait ce qu'elle a confirme. */
export function klassifizierungBestaetigen(z, hinweisId, { akteur, zeit } = {}) {
  if (!txt(akteur)) throw new Error("Bestätigung: ohne Person keine Bestätigung");
  if (!txt(zeit)) throw new Error("Bestätigung: ohne Zeitpunkt keine Bestätigung");
  const n = kopie(z);
  const hi = liste(n.hinweise);
  const i = hi.findIndex((h) => txt(h && h.id) === txt(hinweisId));
  if (i < 0) throw new Error("Hinweis nicht gefunden");
  hi[i] = { ...hi[i], klassifizierung: KLASSIFIZIERUNG.BESTAETIGT, bestaetigtVon: txt(akteur), bestaetigtAm: txt(zeit) };
  n.hinweise = hi;
  return n;
}

export function hinweisSetzen(z, hinweis) {
  const h = hinweisNormalisieren(hinweis);
  if (!h) throw new Error("Hinweis ohne Text");
  const n = kopie(z);
  const hi = liste(n.hinweise);
  const i = h.id ? hi.findIndex((x) => txt(x && x.id) === h.id) : -1;
  if (i >= 0) hi[i] = h; else hi.push(h);
  n.hinweise = hi;
  return n;
}

export function hinweisEntfernen(z, hinweisId) {
  const n = kopie(z);
  n.hinweise = liste(n.hinweise).filter((h) => txt(h && h.id) !== txt(hinweisId));
  if (!n.hinweise.length) delete n.hinweise;
  return n;
}

export function kontaktSetzen(z, index, kontakt) {
  const k = kontaktNormalisieren(kontakt);
  const n = kopie(z);
  const ko = liste(n.kontakte);
  if (!k) throw new Error("Kontakt ohne Angabe");
  if (index == null || index < 0 || index >= ko.length) ko.push(k); else ko[index] = k;
  n.kontakte = ko;
  return n;
}

export function kontaktEntfernen(z, index) {
  const n = kopie(z);
  n.kontakte = liste(n.kontakte).filter((_, i) => i !== index);
  if (!n.kontakte.length) delete n.kontakte;
  return n;
}

export function textFeldSetzen(z, feld, wert) {
  if (!ZUSATZ_TEXTFELDER.includes(feld)) throw new Error("Unbekanntes Textfeld");
  const n = kopie(z);
  if (txt(wert)) n[feld] = txt(wert); else delete n[feld];
  return n;
}

export function bemerkungHinzufuegen(z, bemerkung) {
  const b = bemerkungNormalisieren(bemerkung);
  if (!b) throw new Error("Bemerkung ohne Text");
  const n = kopie(z);
  n.bemerkungen = [...liste(n.bemerkungen), b];
  return n;
}

// ------------------------------------------------------------
//  LA PORTEE D UNE COPIE : UN CHOIX, JAMAIS UN DEFAUT
// ------------------------------------------------------------

/** Rend les jours vers lesquels une consigne sera copiee. AUCUNE valeur par
 *  defaut : une liste absente, vide ou reduite au jour d'origine leve. Le
 *  concept l'exige (« copier une note sur plusieurs jours exige une portee
 *  explicite ; modifier la note d'un jour ne modifie pas les autres sans
 *  choix conscient ») — un defaut ici serait une decision prise a la place
 *  de la Dispo, et personne ne la verrait passer. */
export function kopieZiele({ vonTag, auswahl } = {}) {
  const von = Number(vonTag);
  if (!Number.isInteger(von) || von < 0 || von > 6) throw new Error("Kopieren: der Ausgangstag fehlt");
  if (!Array.isArray(auswahl)) throw new Error("Kopieren: bitte die Tage auswählen");
  const ziele = [...new Set(auswahl.map(Number))]
    .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6 && d !== von)
    .sort((a, b) => a - b);
  if (!ziele.length) throw new Error("Kopieren: bitte die Tage auswählen");
  return ziele;
}

/** Le plan de copie, rendu a l'appelant. Ce fichier n'ecrit rien : App.jsx
 *  (B4) prend cette liste et pose chaque consigne sur son jour. La copie
 *  porte une identite NEUVE par jour — sinon corriger le lundi corrigerait
 *  le mardi, ce que le concept interdit explicitement. */
export function kopiePlan(hinweis, { vonTag, auswahl, idFabrik } = {}) {
  const h = hinweisNormalisieren(hinweis);
  if (!h) throw new Error("Hinweis ohne Text");
  const ziele = kopieZiele({ vonTag, auswahl });
  const fabrik = typeof idFabrik === "function" ? idFabrik : (d) => `${h.id || "h"}-t${d}`;
  return ziele.map((tag) => ({ tag, hinweis: { ...h, id: String(fabrik(tag)) } }));
}

// ------------------------------------------------------------
//  LA DETECTION PAR MOTS-CLES — ELLE PROPOSE, ELLE NE TRANCHE PAS
// ------------------------------------------------------------

const MOTS = Object.freeze({
  [HINWEIS_KATEGORIE.SICHERHEIT]: ["gefahr", "achtung", "vorsicht", "warnung", "psa", "warnweste",
    "absperrung", "oberleitung", "spannung", "sicherungsposten", "unfall", "sperrpause"],
  [HINWEIS_KATEGORIE.DOKUMENTE]: ["sipla", "unterlagen", "ausweis", "nachweis", "bescheinigung",
    "dokument", "mitbringen", "mitzubringen", "zulassung"],
  [HINWEIS_KATEGORIE.MATERIAL]: ["material", "atws", "werkzeug", "box", "fahrzeug", "anhänger", "gerät"],
  [HINWEIS_KATEGORIE.ORGANISATION]: ["treffpunkt", "abfahrt", "anfahrt", "einweisung", "besprechung",
    "verschoben", "abgesagt", "ausfall"],
});
const KRITISCH_MOTS = Object.freeze(["gefahr", "achtung", "vorsicht", "warnung", "unfall", "sofort", "nicht betreten"]);

/** Lit un texte brut et PROPOSE une consigne. Trois interdits, ecrits ici
 *  parce que c'est ici qu'on serait tente de les franchir :
 *   · elle ne rend jamais un Treffpunkt — meme quand le mot « Treffpunkt »
 *     est dans la phrase, elle rend une consigne de categorie
 *     `organisation`, et `tp` reste la ou la Dispo l'a mis ;
 *   · elle ne rend jamais une propriete — « Maßnahme ist nicht von Josan »
 *     ressort en consigne, pas en `z.eigentum` (voir `eigentumVorschlag`) ;
 *   · elle ne rend jamais un fait confirme — `klassifizierung` vaut
 *     TOUJOURS `vorgeschlagen`, et `roh` porte la phrase d'origine. */
export function hinweisVorschlagen(roh, { id, autor, zeit, geltung } = {}) {
  const r = txt(roh);
  if (!r) return null;
  const bas = r.toLowerCase();
  let kategorie = HINWEIS_KATEGORIE.SONSTIGES;
  for (const k of HINWEIS_KATEGORIEN) {
    const worte = MOTS[k];
    if (worte && worte.some((w) => bas.includes(w))) { kategorie = k; break; }
  }
  const h = {
    kategorie, kritisch: KRITISCH_MOTS.some((w) => bas.includes(w)),
    text: r, roh: r, quelle: QUELLE.IMPORT,
    klassifizierung: KLASSIFIZIERUNG.VORGESCHLAGEN,
    geltung: geltungVon(geltung),
  };
  if (txt(id)) h.id = txt(id);
  if (txt(autor)) h.autor = txt(autor);
  if (txt(zeit)) h.zeit = txt(zeit);
  return h;
}

/** Les 112 marques « Maßnahme ist nicht von Josan » mesurees le 28.09. Ce
 *  que cette fonction rend n'est PAS un `z.eigentum` : c'est un VOEU, que
 *  l'ecran montre et qu'un humain applique d'un geste (`eigentumSetzen`).
 *  Tant que personne n'a clique, le champ reste `unbekannt`. */
export function eigentumVorschlag(roh) {
  const r = txt(roh);
  if (!r) return null;
  const bas = r.toLowerCase();
  if (bas.includes("nicht von josan") || bas.includes("fremdfirma") || bas.includes("nicht josan")) {
    return { feld: "massnahme", wert: EIGENTUM_WERT.FREMD, roh: r };
  }
  return null;
}

/** L'obligation d'Einweisung peut se DEVINER d'une note ; son etat, non.
 *  Cette fonction rend au plus `{ pflicht: true }` — jamais un `status`. */
export function einweisungVorschlag(roh) {
  const r = txt(roh);
  if (!r) return null;
  return r.toLowerCase().includes("einweisung") ? { pflicht: true, roh: r } : null;
}

// ------------------------------------------------------------
//  L APERCU D IMPORT : RIEN D INCONNU SANS DECISION
// ------------------------------------------------------------

/** La cle d'une cellule dans l'apercu. Elle nomme la semaine ET la cellule :
 *  deux semaines peuvent porter `M46`, et une decision prise sur l'une ne
 *  vaut pas pour l'autre. */
export function zellenSchluessel(wocheTag, zelle) {
  return `${txt(wocheTag)}|${txt(zelle && (zelle.adresse || zelle.zelle || zelle.id))}`;
}

/** Une cellule est « non reconnue » quand l'importeur le dit (`unbekannt`),
 *  et, s'il ne le dit pas, quand elle n'a aucune destination. Dans les deux
 *  cas il lui faut un texte : une cellule vide n'a rien a classer, et la
 *  compter ferait 182 decisions imaginaires sur le dos de la Dispo. */
/** Le texte d'une cellule, quel que soit le contrat qui l'apporte : `roh`
 *  (le Zusatz), `wert` (`dispoLesen`, B1), `text` (une fixture ancienne).
 *  29.09, B4 point 1 : sans `wert`, l'aperçu ne voyait AUCUNE cellule de
 *  l'importeur et son bouton s'allumait d'emblée. */
const zellText = (z) => txt(z && (z.roh || z.wert || z.text));
/** Une cellule non reconnue. Contrat de `dispoLesen` (B1) : la cellule porte
 *  `art`, et l'inconnue est NOMMÉE `art:"unbekannt"` — elle a pourtant une
 *  destination (elle entre en consigne « à classifier »), et les étiquettes
 *  de structure (LN, LO, RE, les dates) n'en ont aucune sans être inconnues.
 *  Déduire « inconnue » de « sans destination » se trompait donc dans les
 *  deux sens à la fois (mesuré par B4, 29.09). Sans `art`, l'ancienne règle
 *  tient pour les listes qui ne viennent pas de l'importeur. */
const istUnbekannt = (z) => {
  if (!z) return false;
  const hatText = !!zellText(z);
  if (typeof z.unbekannt === "boolean") return z.unbekannt && hatText;
  if (typeof z.art === "string" && z.art) return z.art === "unbekannt" && hatText;
  return !txt(z.ziel) && hatText;
};

/** Les cellules non reconnues, toutes semaines confondues, dans l'ordre du
 *  classeur. Le contrat de `dispoLesen` est `{ week, zellen, statistik }` par
 *  semaine ; on lit `zellen` et on ne suppose rien d'autre. */
export function unbekannteZellen(vorschau) {
  const out = [];
  for (const w of liste(vorschau)) {
    const tag = txt(w && w.week && (w.week.tag || w.week.monday)) || txt(w && w.tag);
    for (const z of liste(w && w.zellen)) {
      if (!istUnbekannt(z)) continue;
      out.push({
        schluessel: zellenSchluessel(tag, z),
        wocheTag: tag,
        adresse: txt(z.adresse || z.zelle || z.id),
        roh: zellText(z),
        tag: z.tag == null ? null : Number(z.tag),
      });
    }
  }
  return out;
}

/** Ce qui attend encore une decision. « Ignorer » EST une decision : une
 *  cellule marquee `ignorieren` sort de cette liste. Une cellule sans cible,
 *  ou avec une cible hors catalogue, y reste. */
export function unbekannteOhneEntscheidung(vorschau, entscheidungen = {}) {
  return unbekannteZellen(vorschau).filter((z) => {
    const e = txt(entscheidungen && entscheidungen[z.schluessel]);
    return !IMPORT_ZIELE.includes(e);
  });
}

/** LA GARDE DE L ECRAN 2. Le bouton de confirmation ne s'active que si plus
 *  rien n'attend. Un faux succes serait pire qu'un refus : le classeur
 *  ecrirait 4 514 cellules et tairait les 182 autres. */
export function darfBestaetigen(vorschau, entscheidungen = {}) {
  return unbekannteOhneEntscheidung(vorschau, entscheidungen).length === 0;
}

/** Le compte par semaine, plus le total. `duplikate` vient de la statistique
 *  de l'importeur quand elle existe, sinon des cellules marquees. */
export function vorschauZusammenfassung(vorschau) {
  const wochen = liste(vorschau).map((w) => {
    const tag = txt(w && w.week && (w.week.tag || w.week.monday)) || txt(w && w.tag);
    const zellen = liste(w && w.zellen);
    const st = (w && w.statistik) || {};
    const unbekannt = zellen.filter(istUnbekannt).length;
    const vorgeschlagen = zellen.filter((z) => txt(z && z.klassifizierung) === KLASSIFIZIERUNG.VORGESCHLAGEN).length;
    const duplikate = Number.isFinite(Number(st.duplikate))
      ? Number(st.duplikate) : zellen.filter((z) => z && z.duplikat === true).length;
    const uebernommen = Number.isFinite(Number(st.uebernommen))
      ? Number(st.uebernommen) : zellen.length - unbekannt;
    return { tag, gesamt: zellen.length, uebernommen, vorgeschlagen, unbekannt, duplikate };
  });
  const summe = wochen.reduce((a, w) => ({
    tag: "", gesamt: a.gesamt + w.gesamt, uebernommen: a.uebernommen + w.uebernommen,
    vorgeschlagen: a.vorgeschlagen + w.vorgeschlagen, unbekannt: a.unbekannt + w.unbekannt,
    duplikate: a.duplikate + w.duplikate,
  }), { tag: "", gesamt: 0, uebernommen: 0, vorgeschlagen: 0, unbekannt: 0, duplikate: 0 });
  return { wochen, summe };
}

/** Les doublons a montrer, semaine par semaine. L'importeur les marque ; on
 *  les rend lisibles sans jamais en supprimer un tout seul. */
export function duplikateZellen(vorschau) {
  const out = [];
  for (const w of liste(vorschau)) {
    const tag = txt(w && w.week && (w.week.tag || w.week.monday)) || txt(w && w.tag);
    for (const z of liste(w && w.zellen)) {
      if (!z || z.duplikat !== true) continue;
      out.push({ schluessel: zellenSchluessel(tag, z), wocheTag: tag,
        adresse: txt(z.adresse || z.zelle || z.id), roh: zellText(z) });
    }
  }
  return out;
}
