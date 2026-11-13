// ============================================================
//  nachweis.js — LE MODELE DOCUMENTAIRE DE LA SCHICHT, EN TROIS NIVEAUX.
//
//  29.09.2026, mission S1 de la phase S (clause 231 du Wortlaut ; la
//  specification est celle des trois manuels Cockpit, clause 230 :
//  docs/handbuch/leistungsnachweis/lnw-fwd-cockpit.html, lnw-fsg-cockpit.html,
//  lnw-infrago-cockpit.html).
//
//  CE FICHIER PORTE Wortlaut 230 : les trois manuels Cockpit SONT la
//  specification du Leistungsnachweis, et ce modele n ecrit rien qu ils ne
//  disent. Il porte aussi Wortlaut 231 : le Schicht-Detail est la source de
//  tous les documents, et ce modele est ce que le panneau ecrit.
//
//  CE QU IL REPARE. Le Leistungsnachweis se fabriquait a partir de ce que la
//  Schicht portait deja — des heures, des noms, des fonctions. Tout le reste
//  du document (le Kunde et son gabarit, les numeros du donneur d'ordre, la
//  commande de materiel de la Baustelle avec sa periode, la Sakra du jour, les
//  quantites qu'elle declare, la lettre du gabarit pour chaque personne)
//  n'avait AUCUNE place dans le modele. On le retapait a la main sur le
//  formulaire, ou on ne le mettait pas. Clause 231 : « le Schicht-Detail est
//  la source de tous les documents ».
//
//  CE QU IL N EST PAS. Ce fichier ne lit aucun magasin, n'ecrit nulle part, et
//  n'importe RIEN — ni `lib/woche.js`, ni `lib/excel.js`, ni `i18n.js`. Il
//  tient la REGLE ; l'ecran la montre ; App.jsx (l'integrateur) ecrit. Meme
//  doctrine que `zusatz.js`, son voisin de la mission B2.
//
//  POURQUOI IL VIT DANS `lib/` ET PAS DANS `modules/einsatzsteuerung/`.
//  Parce qu'il doit etre lu des DEUX cotes. La maison porte deja deux
//  normalisations du Zusatz — `lib/woche.js` et `modules/einsatzsteuerung/
//  zusatz.js` — qui se recopient l'une l'autre, et le commentaire de `woche.js`
//  dit lui-meme pourquoi c'est un risque : « deux copies d'une regle finissent
//  toujours par diverger ». Poser ce modele dans `modules/` aurait oblige
//  `lib/woche.js` a remonter d'un etage, ce qui ne se fait pas ; le poser ici
//  laisse les deux normalisations CITER la meme fonction
//  (`lnwTagNormalisieren`) au lieu de la recopier. Une seule regle, deux
//  appelants.
//
//  ============================================================
//  OU VIT CHAQUE NIVEAU — LA DECISION, ET SON MOTIF.
//  ============================================================
//
//  (1) AU KASTEN — `block.nachweis`, porte au format compact par la CLE `n`
//      de l'objet de bloc (`{a, rn, t, d, p, m, n}`), et seulement quand il
//      reste quelque chose apres normalisation.
//
//      POURQUOI UNE CLE ET PAS UN INDEX. Le bloc compact est un OBJET, pas un
//      tableau : il n'a pas de position a tenir, donc pas de piege de `push`.
//      Une semaine sans Nachweis garde exactement le volume qu'elle avait, et
//      une semaine ancienne se relit sans rien perdre — meme invariant
//      d'aller-retour que `sid`, `boxen` et `z`.
//
//  (2) AU JOUR — `day.z.lnw`, c'est a dire A L INTERIEUR du Zusatz de la
//      cellule, lui meme a l'INDEX 14.
//
//      POURQUOI DANS `z` ET PAS A L INDEX 15. Trois raisons, et la premiere
//      suffirait :
//       · l'index 13 (`sid`) est pose par un `push`, et un `push` ne connait
//         pas son index : il connait la longueur. Le commentaire de `zusatz.js`
//         dit le piege deja mesure une fois — une cellule sans `sid` mais avec
//         `z` verrait `z` atterrir en 13. Un index 15 ajouterait un troisieme
//         etage a ce meme equilibre, pour rien ;
//       · `z` traverse DEJA tous les chemins d'un seul tenant : `packWeek`,
//         `unpackWeek`, la ligne `Z` de l'export Excel (en JSON) et les tables
//         P1 passent tous par `zusatzNormalisieren`. Un champ pose dans `z`
//         herite de ce chemin sans qu'un seul lecteur ait a l'apprendre ;
//       · la doctrine de `woche.js` est « `z` seulement quand il y a quelque
//         chose a dire ». `lnw` obeit a la meme porte : `lnwTagLeer` rend vrai
//         tant que rien n'a ete declare, et la cellule ne gagne pas un octet.
//
//      ATTENTION, ET C EST LE POINT QUI SE CASSE EN SILENCE : la maison a DEUX
//      normalisations de `z`, `lib/woche.js` et `modules/einsatzsteuerung/
//      zusatz.js`. Les deux JETTENT ce qu'elles ne connaissent pas. Un `lnw`
//      ajoute ici et nulle part ailleurs disparaitrait au premier
//      enregistrement, sans une erreur. Les deux ont donc ete completees, et
//      le banc de round-trip mesure les deux chemins.
//
//  (3) A LA PERSONNE — `perDay[7] = lnwBuchstabe`, la surcharge de la lettre
//      du gabarit. Pose seulement quand il existe, les index 4 a 6 etant alors
//      completes a vide pour que la position reste stable : exactement la
//      doctrine de `zweitfunktion` (index 6), qui complete 4-5 avant d'ecrire.
//
//      LA PERSONALNUMMER N EST PAS STOCKEE ICI. Elle vit dans le profil du
//      Mitarbeiter (Stammdaten) et se LIT. L'ecrire dans la semaine en ferait
//      une deuxieme verite, qui divergerait au premier profil corrige. Le
//      manuel FWD, repere 3 : « Bleibt leer, es sei denn, der Auftraggeber hat
//      dem Mitarbeiter eine Nummer gegeben (Profil) ».
//
//  ============================================================
//  AUCUNE VALEUR INVENTEE, A AUCUN NIVEAU.
//  ============================================================
//  Tout champ vide reste vide et se lit « zu ergänzen ». Il n'y a pas de
//  Vorlage par defaut, pas de Kunde par defaut, pas de Sakra par defaut
//  ECRITE — `sakraVorschlag` propose la premiere fonction Sakra/SAS de la
//  cellule, mais c'est une PROPOSITION que l'ecran montre et que personne n'a
//  encore posee ; tant que `lnw.sakra` est absent, le modele dit qu'il est
//  absent. Une valeur hors catalogue s'EFFACE, elle ne retombe pas sur un
//  defaut (lecon du n°450 et de `dokumenttyp-kategorie-defaut`).
//
//  LES DEUX QUESTIONS OUVERTES SONT CLOSES.
//
//  La premiere etait la forme de l'« interne Nr. / Objektnr. » du gabarit FWD.
//  Clause 250 (3), Proprietaire le 29.09 au soir : « 3 texte libre..on va l ecrire
//  pendant la planification ». Il n'y a donc PAS de forme a respecter, pas de
//  catalogue et pas de controle : c'est un TEXTE LIBRE, saisi pendant la
//  planification dans le Schicht-Detail (panneau du Nachweis, section
//  « Nummern des Auftraggebers »). Le champ EXISTE, il attend une frappe et il
//  ne s'invente toujours pas : vide, il se lit « zu ergänzen », et le
//  Leistungsnachweis le RECLAME en nommant l'endroit ou il se saisit, au lieu
//  de renvoyer a un donneur d'ordre que personne n'ira interroger.
//
//  La seconde question ouverte — ce que recouvrait « GS/SR » — est CLOSE
//  (clause 233, 29.09) : il n'y a pas de « GS/SR », la colonne InfraGO est
//  GSM-R, le terminal radio, compte en pieces.
// ============================================================

// ------------------------------------------------------------
//  LE VOCABULAIRE DU CONTRAT — TENU PAR `lib/lnwMaterial.js`.
//
//  29.09.2026, mission L1 : le vocabulaire des gabarits et la regle du
//  materiel ont quitte ce fichier pour `lib/lnwMaterial.js`, qui est PUR et
//  n'importe rien. Le motif est celui que cet en-tete donne deja pour
//  `lnwTagNormalisieren` : `lib/lnw.js` (le moteur des feuilles) et ce modele
//  ont besoin des MEMES colonnes, du MEME catalogue et du MEME statut du jour.
//  Deux copies auraient diverge au premier article ajoute.
//
//  Les noms restent exportes ICI : un lecteur de `nachweis.js` continue de
//  tout trouver par `nachweis.js`, et rien de ce que S1 a livre ne change de
//  porte. C'est une source unique, pas une porte de plus a connaitre.
//
//  CE QUE CE DEPLACEMENT A CORRIGE (clauses 233 et 238 du 29.09, posterieures
//  a la redaction de ce fichier) : la colonne InfraGO « GS/SR » n'existe pas —
//  c'est « GSM-R », le terminal radio, et sa question ouverte est close ; les
//  colonnes InfraGO WGH et EB sont retirees ; la FA s'ecrit avec son nombre ET
//  ses metres. `lib/lnwMaterial.js` porte la regle et son Wortlaut.
// ------------------------------------------------------------
import {
  VORLAGE, VORLAGEN, AUFTRAGNEHMER, AUFTRAGGEBER_INFRAGO,
  MATERIAL_MODUS, MATERIAL_MODI, MATERIAL_STATUS,
  SPALTEN, ARTIKEL_KATALOG, ARTIKEL_IDS, NUR_SPALTE, ZEILEN_PRO_BLATT,
  artikelVon, spaltenFuer, materialStatusAmTag, mengeAmTag,
  postenText, bemerkungBefund, spaltenAmTag, pauseMinuten, zahlSchreiben,
  statusProTagLesen, statusVon, MATERIAL_STATI, OHNE_STATUS, istAmTag, tagEchtesDatum,
  statusTeile, statusUmschalten, statusVerbinden, STATUS_TRENNER, HAUS_STATI, planEinheit,
} from "./lnwMaterial.js";
import { LNW_SPALTEN } from "./lnwVordruck.js";

export {
  VORLAGE, VORLAGEN, AUFTRAGNEHMER, AUFTRAGGEBER_INFRAGO,
  MATERIAL_MODUS, MATERIAL_MODI, MATERIAL_STATUS,
  SPALTEN, ARTIKEL_KATALOG, ARTIKEL_IDS, NUR_SPALTE, ZEILEN_PRO_BLATT,
  artikelVon, zahlSchreiben,
  MATERIAL_STATI, statusVon, statusProTagLesen,
  // 01.10.2026 : la marque « sans statut » et le test de PRESENCE passent par
  // cette porte, comme le reste du moteur du materiel. L ecran du
  // Schicht-Detail n importe que d ici ; les bancs, eux, lisent lnwMaterial.js
  // en direct, et c est pourquoi ils n ont pas vu l export manquant. Le
  // navigateur l a vu tout de suite.
  OHNE_STATUS, istAmTag,
  // 07.10.2026 · Wortlaut 413 : plusieurs statuts le meme jour. Meme porte,
  // meme lecon : le navigateur a vu l export manquant avant tout banc.
  statusTeile, statusUmschalten, statusVerbinden, STATUS_TRENNER, HAUS_STATI,
};

/** Les sept champs du Kopf, dans l'ordre ou les manuels les nomment.
 *
 *  « BÜNDELMASSNAHME ZU » N EN FAIT PLUS PARTIE (clause 239, 29.09 :
 *  « le numero "Bündelmaßnahme zu" n'est pas important. tu enleve ca »). La
 *  case existe sur le gabarit FWD et elle reste VIDE : le moteur ne l'ecrit
 *  jamais, et les numeros du donneur d'ordre ne la nomment plus. Le champ
 *  `buendel` d'un Kasten deja saisi se relit encore (voir `kopfNormalisieren`),
 *  parce qu'effacer ce que quelqu'un a tape serait pire que de ne pas
 *  l'imprimer. */
export const KOPF_FELDER = Object.freeze([
  "anr", "ort", "sapIh", "interneNr", "aar", "bahnstelle", "rahmenkostenstelle",
]);

/** Les colonnes du gabarit. FSG lit celles de FWD (manuels : meme formulaire,
 *  seul l'Auftragnehmer change). Un gabarit inconnu n'a pas de colonne — et
 *  pas une colonne inventee. Le nom d'origine de S1 reste une porte valide ;
 *  la regle, elle, vit desormais dans `lib/lnwMaterial.js#spaltenFuer`. */
export const spaltenVorlage = spaltenFuer;
export { spaltenFuer };

// ------------------------------------------------------------
//  OUTILS DE FORME — aucun repli, aucune valeur par defaut
// ------------------------------------------------------------

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
/** Pose `feld` sur `o` seulement si la valeur dit quelque chose. */
const setzen = (o, feld, wert) => { if (wert !== "" && wert != null) o[feld] = wert; };

/**
 *  UN NOMBRE, OU `null`. Jamais zero par defaut — c'est le point 9 des
 *  interdits de DESIGN-PREMIUM : « ni un zero a la place d'un inconnu ».
 *  Accepte la virgule allemande (« 8,00 »), parce que c'est ce qu'on tape.
 *  Un nombre NEGATIF n'est pas une quantite : il est refuse, pas rabote.
 */
export function zahlVon(v) {
  if (v === true || v === false) return null;
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 ? v : null;   // K1-KLEIN 30.10 : un VRAI nombre n'est jamais relu comme texte allemand (5.625 → 5625)
  let s = txt(v);
  if (!s) return null;
  // DEFAUTS S071-3, S071-4 et S075-4 — LE POINT DES MILLIERS.
  // On ne remplacait que la PREMIERE virgule : « 1.234,5 » devenait
  // « 1.234.5 », donc NaN, donc une quantite effacee sans un mot, et
  // « 1.500 » se lisait 1,5. En allemand le point groupe les milliers par
  // TROIS, et la virgule seule porte les decimales :
  //   · une virgule presente → les points sont des milliers, on les ote ;
  //   · sinon, un groupage strict (1.000, 1.234, 1.000.000) → milliers ;
  //   · tout autre point (8.5, 0.1) reste une decimale.
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^-?[1-9]\d{0,2}(?:\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");   // audit 11.11 (mod-lib N1) : « 0.125 » reste un huitième (un groupe de milliers ne commence pas par 0 — règle de deZahl)
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Une date ISO courte `AAAA-MM-JJ`, ou « ». Une date illisible ne devient
 *  pas aujourd'hui : elle disparait, et le champ se relit « zu ergänzen ». */
export function tagVon(v) {
  const s = txt(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // Un objet Date se laisse lire, parce que les magasins en rendent.
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    const p = (n) => String(n).padStart(2, "0");
    return `${v.getFullYear()}-${p(v.getMonth() + 1)}-${p(v.getDate())}`;
  }
  return "";
}

/** Le gabarit, ou « ». Une valeur hors des trois s'efface. */
export function vorlageVon(v) {
  const s = txt(v);
  return VORLAGEN.includes(s) ? s : "";
}

/** Le mode d'une commande, ou « ». Il n'y a PAS de mode par defaut : une
 *  commande sans mode ne sait pas si son materiel reste ou repart chaque
 *  soir, et l'apercu le dit au lieu de choisir. */
export function modusVon(v) {
  const s = txt(v).toLowerCase();
  return MATERIAL_MODI.includes(s) ? s : "";
}

// ------------------------------------------------------------
//  NIVEAU 1 — LE KASTEN : `block.nachweis`
// ------------------------------------------------------------

/** Le Kopf normalise, ou `null`. `buendel` garde l'ordre de saisie et perd
 *  ses doublons et ses vides — une liste de numeros du donneur d'ordre. */
export function kopfNormalisieren(k) {
  if (!k || typeof k !== "object") return null;
  const o = {};
  for (const f of KOPF_FELDER) setzen(o, f, txt(k[f]));
  const b = [];
  for (const x of liste(k.buendel)) { const s = txt(x); if (s && !b.includes(s)) b.push(s); }
  if (b.length) o.buendel = b;
  return Object.keys(o).length ? o : null;
}

/**
 *  Une ligne de commande de materiel, normalisee, ou `null`.
 *
 *  ELLE SURVIT SANS SA PERIODE. C'est voulu : on connait souvent l'article et
 *  la quantite avant de connaitre les dates. Une ligne sans `von`/`bis` reste,
 *  et c'est l'APERCU qui dit qu'il manque la periode — au lieu de jeter en
 *  silence ce que quelqu'un vient de taper. Elle disparait seulement quand il
 *  ne reste ni article ni quantite.
 *
 *  `von` et `bis` a l'envers sont REMIS DANS L ORDRE, pas refuses : une
 *  periode « du 20 au 15 » est une faute de frappe dont le sens ne fait aucun
 *  doute, et la refuser perdrait la saisie.
 */
export function materialZeileNormalisieren(m) {
  if (!m || typeof m !== "object") return null;
  const o = {};
  const art = artikelVon(m.artikel);
  // Un article HORS catalogue garde son texte : il partira dans la remarque,
  // jamais dans une colonne. L'effacer ferait disparaitre une commande reelle.
  setzen(o, "artikel", art ? art.id : txt(m.artikel));
  const menge = zahlVon(m.menge);
  if (menge != null) o.menge = menge;
  // LES METRES, A COTE DU NOMBRE (clause 238 ⑤, 29.09). La feste Absperrung
  // porte DEUX quantites que rien ne deduit l'une de l'autre : combien de FA,
  // et combien de metres. Le FWD compte les metres dans sa Baustellenlänge ;
  // l'InfraGO n'a pas de colonne et ecrit « 1 x FA 350 m » dans la remarque.
  // Un seul champ `menge` ne pouvait pas porter les deux.
  const meter = zahlVon(m.meter);
  if (meter != null) o.meter = meter;
  // L'unite suit le catalogue quand il connait l'article, sinon ce qui a ete
  // tape. Elle ne s'invente pas quand les deux manquent.
  setzen(o, "einheit", txt(m.einheit) || (art ? art.einheit : ""));
  let von = tagVon(m.von), bis = tagVon(m.bis);
  if (von && bis && von > bis) { const t = von; von = bis; bis = t; }
  setzen(o, "von", von); setzen(o, "bis", bis);
  setzen(o, "modus", modusVon(m.modus));
  // Wortlaut 262 (30.09) : le statut posé par jour (Aufbau, Vorhaltung, Abbau,
  // Aufbau und Abbau) est une donnée de la commande ; il prime sur la déduction.
  const spt = statusProTagLesen(m.statusProTag);
  if (spt) o.statusProTag = spt;
  return (o.artikel || o.menge != null || o.meter != null) ? o : null;
}

/**
 *  Le Nachweis d'un Kasten, normalise, ou `null` quand il ne reste rien.
 *
 *  C'est LA PORTE UNIQUE du niveau Kasten : `packWeek`, `unpackWeek`, l'export
 *  Excel et les tables P1 y passent tous. Deux normalisations separees
 *  auraient diverge au premier champ ajoute — c'est le motif exact de
 *  `zusatzNormalisieren` et de `matNormalisieren`.
 *  Fonction PURE : elle rend un objet neuf, l'entree n'est jamais touchee.
 */
export function nachweisNormalisieren(n) {
  if (!n || typeof n !== "object") return null;
  const o = {};
  setzen(o, "kunde", txt(n.kunde));
  setzen(o, "vorlage", vorlageVon(n.vorlage));
  const kopf = kopfNormalisieren(n.kopf); if (kopf) o.kopf = kopf;
  const mat = liste(n.material).map(materialZeileNormalisieren).filter(Boolean);
  if (mat.length) o.material = mat;
  // 01.10.2026 — le statut du jour posé sur un article DU PLAN, rangé par
  // article (`nachweisMaterial`). Sans ces lignes il partirait au premier
  // enregistrement : cette porte jette ce qu'elle ne nomme pas.
  if (n.planStatus && typeof n.planStatus === "object") {
    const ps = {};
    for (const [k, v] of Object.entries(n.planStatus)) {
      const key = txt(k).toLowerCase();
      const spt = statusProTagLesen(v);
      if (key && spt) ps[key] = spt;
    }
    if (Object.keys(ps).length) o.planStatus = ps;
  }
  if (n.vorbereitet === true) o.vorbereitet = true; return Object.keys(o).length ? o : null;   // HOTFIX LN-PAPIER 12.11 : « LN vorbereitet » commandé au Kasten (lu par dokument/planFolger.js, lnPapierGilt) ; absent = papier
}

/** VRAI quand rien ne merite d'etre stocke au niveau du Kasten. C'est la porte
 *  de la cle `n` : tant qu'elle rend vrai, le bloc compact ne gagne pas une
 *  cle, et une semaine ancienne se relit sans changer d'octet. */
export const nachweisLeer = (n) => nachweisNormalisieren(n) == null;

// ------------------------------------------------------------
//  NIVEAU 2 — LE JOUR : `day.z.lnw`
// ------------------------------------------------------------

/** Une quantite declaree par la Sakra. `menge` peut valoir 0 : c'est une
 *  DECLARATION (« rien n'a ete utilise »), pas une absence, et elle se
 *  distingue d'un champ jamais rempli. */
export function gemeldetZeileNormalisieren(g) {
  if (!g || typeof g !== "object") return null;
  const o = {};
  const art = artikelVon(g.artikel);
  setzen(o, "artikel", art ? art.id : txt(g.artikel));
  const menge = zahlVon(g.menge);
  if (menge != null) o.menge = menge;
  // La Sakra declare aussi des METRES quand l'article en porte (la feste
  // Absperrung) : « il doit ecrire le nombre de metres de FA qui a ete ecrit
  // sur le schicht » (clause 238 ⑤).
  const meter = zahlVon(g.meter);
  if (meter != null) o.meter = meter;
  // Sans article, une quantite ne sait pas de quoi elle parle.
  return o.artikel ? o : null;
}

/**
 *  Le volet documentaire d'un JOUR, normalise, ou `null`.
 *
 *  `sakra` est l'identifiant (ou le nom) de la personne responsable du jour —
 *  celle dont la ligne portera le materiel et la remarque sur le formulaire.
 *  Il n'a PAS de defaut stocke : `sakraVorschlag` propose, personne ne pose a
 *  la place de l'humain.
 */
export function lnwTagNormalisieren(l) {
  if (!l || typeof l !== "object") return null;
  const o = {};
  setzen(o, "sakra", txt(l.sakra));
  const g = liste(l.gemeldet).map(gemeldetZeileNormalisieren).filter(Boolean);
  if (g.length) o.gemeldet = g;
  // Le nom du champ est `bemerkung` DANS `lnw` : « lnw.bemerkung » se lit deja
  // « la remarque du Leistungsnachweis », et `bemerkungLnw` y aurait repete son
  // propre conteneur. Les `bemerkungen` du Zusatz (les notes de la Schicht)
  // restent a cote, et ne partent PAS sur le formulaire : deux roles, deux
  // champs, aucun melange.
  setzen(o, "bemerkung", txt(l.bemerkung));
  return Object.keys(o).length ? o : null;
}

export const lnwTagLeer = (l) => lnwTagNormalisieren(l) == null;

// ------------------------------------------------------------
//  NIVEAU 3 — LA PERSONNE
// ------------------------------------------------------------

/** L'INDEX DU CONTRAT, NOMME UNE SEULE FOIS. `perDay[7]` porte la surcharge de
 *  la lettre du gabarit. Expose ici pour que `lib/woche.js` cite un nom plutot
 *  qu'un chiffre, et pour que le banc puisse epingler le contrat. */
export const LNW_BUCHSTABE_INDEX = 7;
export const ZWEITFUNKTION_INDEX = 6;

/** Une lettre de gabarit : UNE majuscule de A a Z, ou « ». Les deux legendes
 *  (FWD : douze lettres, InfraGO : quatorze) n'en emploient pas d'autre, et
 *  une saisie a deux caracteres serait une faute qu'on imprimerait. */
export function buchstabeVon(v) {
  const s = txt(v).toUpperCase();
  return /^[A-Z]$/.test(s) ? s : "";
}

/**
 *  La lettre a imprimer pour une personne, et D OU elle vient.
 *
 *  L'ordre est celui du Wortlaut : la surcharge de la cellule d'abord (un
 *  humain a tranche pour CE jour), puis ce que le mapping du Kunde rend (C4,
 *  `rollenCodeFuer`). Sans ni l'un ni l'autre, la lettre est ABSENTE et le
 *  motif est nomme — jamais une lettre approchante.
 *
 *  `vomKunden` est ce que l'appelant a obtenu de `rollenCodeFuer` : soit une
 *  lettre, soit un refus. Ce fichier n'importe pas `kunden.js` — il reste pur,
 *  et l'ecran fait la jointure.
 */
export function buchstabeFuer({ ueberschrieben, vomKunden, grund } = {}) {
  const eigen = buchstabeVon(ueberschrieben);
  if (eigen) return { buchstabe: eigen, quelle: "schicht", grund: "" };
  const k = buchstabeVon(vomKunden);
  if (k) return { buchstabe: k, quelle: "kunde", grund: "" };
  return {
    buchstabe: "", quelle: "",
    grund: txt(grund) || "Für diese Funktion kennt die Vorlage keinen Buchstaben",
  };
}

/**
 *  LA SAKRA PROPOSEE POUR UN JOUR — une PROPOSITION, jamais une ecriture.
 *
 *  Les manuels disent « die Sakra der Schicht zuerst » ; la mission dit « par
 *  defaut la premiere fonction Sakra/SAS de la cellule ». `personen` est la
 *  liste que l'ecran a deja sous la main : `{ id, name, funktion }`. La
 *  fonction est lue par son CODE JOSAN (150 = Sakra, 300 = SAS), parce que le
 *  libelle change de langue et pas le code.
 *
 *  Rend `null` quand aucune personne du jour ne porte l'une des deux
 *  fonctions : l'ecran dit alors qu'il n'a personne a proposer, au lieu de
 *  designer le premier venu.
 */
export const SAKRA_CODES = Object.freeze(["150", "300"]);
export function sakraVorschlag(personen) {
  for (const code of SAKRA_CODES) {
    const t = liste(personen).find((p) => {
      const f = txt(p && p.funktion);
      return f.startsWith(code) || f === code;
    });
    if (t) return t;
  }
  return null;
}

// ------------------------------------------------------------
//  LES GESTES — purs, ils rendent la forme NEUVE, jamais en place
// ------------------------------------------------------------

const kopie = (o) => JSON.parse(JSON.stringify(o == null ? {} : o));

/** Le Kunde et le gabarit du Kasten. Une valeur vide EFFACE — c'est un geste,
 *  pas une absence : celui qui vide un champ le vide vraiment. */
export function vorlageSetzen(nachweis, { kunde, vorlage } = {}) {
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  if (kunde !== undefined) { const s = txt(kunde); if (s) n.kunde = s; else delete n.kunde; }
  if (vorlage !== undefined) { const v = vorlageVon(vorlage); if (v) n.vorlage = v; else delete n.vorlage; }
  return nachweisNormalisieren(n);
}

/** Un champ du Kopf. `buendel` passe par `buendelSetzen` : c'est une liste. */
export function kopfSetzen(nachweis, feld, wert) {
  if (!KOPF_FELDER.includes(feld)) {
    // LE MESSAGE EST TRADUISIBLE, LE NOM DU CHAMP VOYAGE A COTE. Concatener
    // le nom dans le texte aurait fabrique une phrase differente a chaque
    // appel : `tt()` n'aurait jamais trouve de clef, et l'ecran aurait montre
    // de l'allemand a un lecteur turc. Le nom sert au developpeur, pas au
    // lecteur — il est donc sur l'erreur, pas dans sa phrase.
    const e = new Error("Dieses Feld gehört nicht zum Kopf des Nachweises");
    e.feld = String(feld);
    throw e;
  }
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const k = kopie(n.kopf || {});
  const s = txt(wert);
  if (s) k[feld] = s; else delete k[feld];
  const kn = kopfNormalisieren(k);
  if (kn) n.kopf = kn; else delete n.kopf;
  return nachweisNormalisieren(n);
}

/** La liste des numeros « Bündelmaßnahme zu ». */
export function buendelSetzen(nachweis, liste_) {
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const k = kopie(n.kopf || {});
  k.buendel = liste(liste_);
  const kn = kopfNormalisieren(k);
  if (kn) n.kopf = kn; else delete n.kopf;
  return nachweisNormalisieren(n);
}

/**
 *  Pose ou remplace la ligne de commande `index`. Un `index` hors liste AJOUTE
 *  a la fin — c'est le geste « nouvelle ligne » de l'ecran, et il n'a pas
 *  besoin d'une deuxieme porte.
 *  Une ligne qui ne dit plus rien (ni article ni quantite) est RETIREE : vider
 *  une ligne est la facon dont on la supprime a l'ecran.
 */
export function materialSetzen(nachweis, index, zeile) {
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const m = liste(n.material).slice();
  const z = materialZeileNormalisieren(zeile);
  const i = Number(index);
  if (Number.isInteger(i) && i >= 0 && i < m.length) {
    if (z) m[i] = z; else m.splice(i, 1);
  } else if (z) m.push(z);
  if (m.length) n.material = m; else delete n.material;
  return nachweisNormalisieren(n);
}

/** Wortlaut 262 : pose (ou retire, avec `status` vide) le statut d'UN jour sur une
 *  ligne de matériel. Le jour et le statut passent par les normaliseurs : un jour
 *  invalide ou un statut hors des quatre est refusé, jamais deviné. */
export function materialStatusSetzen(nachweis, index, tag, status) {
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const m = liste(n.material).slice();
  const i = Number(index);
  if (!Number.isInteger(i) || i < 0 || i >= m.length) {
    throw new Error("Diese Materialzeile gibt es nicht");
  }
  const t = tagVon(tag);
  if (!t || !tagEchtesDatum(t)) throw new Error("Ohne gültiges Datum lässt sich kein Status setzen");
  const st = statusVon(status);
  if (status && !st) throw new Error("Diesen Materialstatus gibt es nicht");
  const zeile = { ...m[i], statusProTag: { ...(m[i].statusProTag || {}) } };
  if (st) zeile.statusProTag[t] = st; else delete zeile.statusProTag[t];
  if (!Object.keys(zeile.statusProTag).length) delete zeile.statusProTag;
  return materialSetzen(n, i, zeile);
}

export function materialEntfernen(nachweis, index) {
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const m = liste(n.material).slice();
  const i = Number(index);
  if (!Number.isInteger(i) || i < 0 || i >= m.length) {
    throw new Error("Diese Materialzeile gibt es nicht");
  }
  m.splice(i, 1);
  if (m.length) n.material = m; else delete n.material;
  return nachweisNormalisieren(n);
}

/** La Sakra du jour. Rend le `z` ENTIER, pas le seul `lnw` : c'est `z` que
 *  l'appelant enregistre, et rendre un morceau obligerait chaque appelant a
 *  refaire la couture (et l'un d'eux l'oublierait). */
export function sakraSetzen(z, sakra) {
  return lnwSetzen(z, (l) => { const s = txt(sakra); if (s) l.sakra = s; else delete l.sakra; });
}

/** Une quantite declaree par la Sakra. `menge` vide RETIRE la declaration —
 *  « je n'ai rien declare » n'est pas « j'ai declare zero ». */
export function gemeldetSetzen(z, artikel, menge) {
  const a = txt(artikel);
  if (!a) throw new Error("Ohne Artikel lässt sich keine Menge melden");
  // DEFAUT S075-3 — POSER UNE QUANTITE EFFACAIT LES METRES, ET POUVAIT
  // DOUBLER LA LIGNE.
  //
  //  · `g[i] = { artikel, menge }` remplacait l ENTREE ENTIERE : les metres
  //    de FA que la Sakra avait deja declares (350 m, par exemple, clause
  //    238 ⑤) partaient en silence au premier re-reglage de la quantite. Les
  //    metres sont ce qui est FACTURE sur une feste Absperrung.
  //  · La recherche comparait le TEXTE BRUT, alors que
  //    `gemeldetZeileNormalisieren` range les entrees sous l IDENTIFIANT du
  //    catalogue : poser « SH2 » ou « Sh2-Scheibe » ne retrouvait pas l entree
  //    rangee sous « sh2 », et une DEUXIEME ligne du meme article s ajoutait.
  //    Deux lignes du meme article, c est deux quantites du meme article.
  //
  // On cherche donc par l identifiant du catalogue, et on ne remplace que ce
  // qu on vient de poser.
  //
  // BUGS-947 / S124-7 — DEFAUT REFUSE (route par le lot L10), MOTIF ICI.
  // Le lot L10 demande une cle de LIGNE au lieu d une cle d ARTICLE, pour
  // qu un article planifie deux fois le meme jour puisse etre declare deux
  // fois. Trois mesures le refusent (banc src/__tests__/bugs947/l03/S124-7) :
  //  ① LE FORMULAIRE N A QU UNE CASE PAR ARTICLE ET PAR JOUR. La colonne se
  //    choisit sur `art.spalte[gabarit]` — l ARTICLE, jamais la ligne de plan
  //    (`spaltenAmTag`). Une SECONDE ligne du meme article le meme jour part
  //    deja dans la remarque, motif « spalte_belegt ». Une Meldung par ligne
  //    n aurait nulle part a s imprimer.
  //  ② UNE LIGNE DE MATERIEL N A PAS D IDENTITE STABLE.
  //    `materialZeileNormalisieren` ne pose aucun id ; `materialSetzen` et
  //    `materialEntfernen` travaillent par INDEX, et `splice` decale les
  //    suivants. Ranger `lnw.gemeldet` sous l index rattacherait en silence
  //    une declaration a un AUTRE article des la premiere suppression — la
  //    faute exacte de la famille que ce lot repare.
  //  ③ LA PERTE N EN EST PLUS UNE AU DOCUMENT. `gemeldetTabelle` ADDITIONNE
  //    desormais les lignes du meme article (S071-6, corrige dans ce lot), et
  //    c est cette somme que la colonne ET la remarque lisent. Une cle de
  //    ligne ne changerait pas un chiffre du document imprime.
  // CE QU IL FAUDRAIT, le jour ou la maison voudra une declaration par ligne :
  // un `id` STABLE sur la ligne de materiel, pose a la creation et migre pour
  // les Nachweise deja stockes, puis le panneau qui le passe et le relit
  // (`modules/einsatzsteuerung/components/NachweisPanel.jsx:561,571`, seul
  // appelant et seul lecteur en production — hors du perimetre L03).
  const id = (artikelVon(a) || {}).id || a;
  return lnwSetzen(z, (l) => {
    const g = liste(l.gemeldet).slice();
    const i = g.findIndex((x) => {
      const xa = txt(x && x.artikel);
      return xa === id || ((artikelVon(xa) || {}).id || xa) === id;
    });
    const m = zahlVon(menge);
    if (m == null) { if (i >= 0) g.splice(i, 1); }
    else if (i >= 0) g[i] = { ...g[i], artikel: id, menge: m };
    else g.push({ artikel: id, menge: m });
    if (g.length) l.gemeldet = g; else delete l.gemeldet;
  });
}

/** La remarque libre du jour, celle qui s'ajoute AVANT le statut. */
export function bemerkungLnwSetzen(z, text) {
  return lnwSetzen(z, (l) => { const s = txt(text); if (s) l.bemerkung = s; else delete l.bemerkung; });
}

/** La couture commune : elle prend `z`, travaille sur `z.lnw`, et rend un `z`
 *  NEUF ou `null`. Un `lnw` vide est RETIRE de `z`, pour que la cellule ne
 *  garde jamais une coquille — meme porte que `z` lui-meme a l'index 14. */
function lnwSetzen(z, fn) {
  const zed = kopie(z && typeof z === "object" ? z : {});
  const l = kopie(lnwTagNormalisieren(zed.lnw) || {});
  fn(l);
  const ln = lnwTagNormalisieren(l);
  if (ln) zed.lnw = ln; else delete zed.lnw;
  return Object.keys(zed).length ? zed : null;
}

/** La lettre de gabarit d'une personne pour un jour. Rend la cellule
 *  `perDay[d]` NEUVE. Une lettre vide efface la surcharge : la personne
 *  retombe alors sur le mapping du Kunde, ce qui est le comportement normal. */
export function lnwBuchstabeSetzen(zelle, buchstabe) {
  const c = kopie(zelle && typeof zelle === "object" ? zelle : {});
  const b = buchstabeVon(buchstabe);
  if (b) c.lnwBuchstabe = b; else delete c.lnwBuchstabe;
  return c;
}

// ============================================================
//  L APERCU — « SO STEHT ES AUF DEM NACHWEIS »
//
//  CE QUE C EST, ET CE QUE CE N EST PAS. Ces fonctions sont PURES et n'ecrivent
//  aucun document : elles montrent, dans le Schicht-Detail, la ligne que le
//  MOTEUR ecrira sur le formulaire. Elles portent le prefixe `vorschau` pour
//  qu'aucune ne se prenne pour le moteur.
//
//  L1 A LIVRE, ET LEUR CORPS A DISPARU (29.09.2026). Ce que S1 avait ecrit
//  contre les manuels en attendant le moteur delegue desormais, mot pour mot,
//  a `lib/lnwMaterial.js` : `materialStatusAmTag`, `mengeAmTag`, `postenText`,
//  `bemerkungBefund`, `spaltenAmTag`, `pauseMinuten`. L'apercu du panneau et
//  la feuille imprimee lisent donc LA MEME regle — c'etait tout l'enjeu : un
//  apercu qui montre autre chose que ce qui s'imprime est un faux vert, et le
//  banc de concordance ne pourrait plus rien prouver.
//
//  LES NOMS `vorschau*` RESTENT DES PORTES VALIDES. Le panneau `NachweisPanel`
//  et les bancs de S1 les appellent ; les renommer aurait casse des appelants
//  pour un gain de vocabulaire. Ce qui compte est qu'il n'existe plus qu'UNE
//  regle, pas qu'elle n'ait qu'un nom.
// ============================================================

/** Le statut du materiel a un jour — `lib/lnwMaterial.js#materialStatusAmTag`. */
export function vorschauStatusAmTag(bestellung, tag) {
  return materialStatusAmTag(materialZeileNormalisieren(bestellung), tag);
}

/** La quantite d'un jour — `lib/lnwMaterial.js#mengeAmTag`. */
export const vorschauMengeAmTag = mengeAmTag;

/** Un poste de la remarque — `lib/lnwMaterial.js#postenText`.
 *  `vorlage` decide l'ecriture de la FA (« 350 m FA » cote FWD, « 1 x FA
 *  350 m » cote InfraGO, clause 238 ⑤) ; sans gabarit, le poste sort dans
 *  l'ecriture commune. */
export function vorschauPosten(zeile, gemeldet, vorlage = "", gemeldetMeter = null) {
  return postenText(materialZeileNormalisieren(zeile), { gemeldet, gemeldetMeter, vorlage });
}

/** La remarque de la ligne de la Sakra — `lib/lnwMaterial.js#bemerkungBefund`.
 *  Rend le TEXTE seul ; `vorschauSakraZeile` porte, lui, ce qui manque. */
export function vorschauBemerkung({ material, tag, gemeldet, freitext, vorlage } = {}) {
  return bemerkungBefund({ vorlage, material, tag, gemeldet, freitext }).text;
}

/** Les colonnes du gabarit remplies pour un jour —
 *  `lib/lnwMaterial.js#spaltenAmTag`. */
export function vorschauSpalten({ vorlage, material, tag, gemeldet } = {}) {
  return spaltenAmTag({ vorlage, material, tag, gemeldet });
}

/** La pause du Nachweis, 30 ou 60 minutes — `lib/lnwMaterial.js#pauseMinuten`.
 *  Ce n'est PAS la Pausenregel de la paie, et c'est pour cela qu'elle ne
 *  l'emprunte pas. */
export const vorschauPause = pauseMinuten;

/**
 *  LA LIGNE DE LA SAKRA TELLE QU ELLE S IMPRIMERA — l'apercu que l'ecran
 *  montre sous « So steht es auf dem Nachweis ».
 *
 *  Rend `{ vorlage, auftragnehmer, auftraggeber, name, tag, datum, buchstabe,
 *  von, bis, pause, spalten, nurBemerkung, bemerkung, offen }`.
 *
 *  `offen` est la LISTE NOMMEE de ce qui manque encore. Ce n'est pas du
 *  decor : un apercu qui montrerait une belle ligne sans dire qu'il n'a ni
 *  gabarit ni periode serait un faux vert. Chaque entree porte `feld` et
 *  `grund`, et l'ecran les traduit.
 */
export function vorschauSakraZeile({
  nachweis, lnwTag, tag, sakraName, buchstabe, von, bis, wochentag,
} = {}) {
  const n = nachweisNormalisieren(nachweis) || {};
  const l = lnwTagNormalisieren(lnwTag) || {};
  const v = vorlageVon(n.vorlage);
  const t = tagVon(tag);
  const offen = [];
  if (!v) offen.push({ feld: "vorlage", grund: "Ohne Vorlage steht nicht fest, welche Spalten der Nachweis hat" });
  if (!txt(n.kunde)) offen.push({ feld: "kunde", grund: "Der Kunde der Baustelle ist noch einzutragen" });
  if (!txt(sakraName)) offen.push({ feld: "sakra", grund: "Für diesen Tag ist keine Sakra benannt" });
  if (!t) offen.push({ feld: "tag", grund: "Ohne Datum lässt sich der Materialstatus nicht bestimmen" });
  const { spalten, nurBemerkung } = vorschauSpalten({ vorlage: v, material: n.material, tag: t, gemeldet: l.gemeldet });
  // Ce qui manque AU MATERIEL est nomme par le moteur lui-meme (periode, mode,
  // metres de la feste Absperrung) : une seconde liste ecrite ici aurait
  // diverge de ce que la feuille constate vraiment.
  const befund = bemerkungBefund({ vorlage: v, material: n.material, tag: t, gemeldet: l.gemeldet, freitext: l.bemerkung });
  for (const o of befund.offen) offen.push(o);
  return {
    vorlage: v,
    auftragnehmer: v ? AUFTRAGNEHMER[v] : "",
    // InfraGO imprime son Auftraggeber d'office ; les deux autres le tiennent
    // du Kunde de la Baustelle, et ne l'inventent pas quand il manque.
    auftraggeber: v === VORLAGE.INFRAGO ? AUFTRAGGEBER_INFRAGO : txt(n.kunde),
    name: txt(sakraName),
    tag: txt(wochentag),
    // Le formulaire ne porte que le QUANTIEME : « 15. » (InfraGO) ou « MO 15 »
    // (FWD). Le mois et l'annee sont dans le Kopf (manuels, repere 2).
    datum: t ? String(Number(t.slice(8, 10))) : "",
    buchstabe: buchstabeVon(buchstabe),
    von: txt(von), bis: txt(bis),
    pause: vorschauPause(von, bis),
    spalten, nurBemerkung,
    bemerkung: befund.text,
    // Ce que la remarque ECARTE volontairement, et pourquoi : GSM-R ne quitte
    // pas sa colonne (clause 238 ④). Sans cette liste, une remarque vide se
    // lirait comme un oubli.
    ausgelassen: befund.ausgelassen,
    offen,
  };
}

// ============================================================
//  LES EXPLICATIONS DE CHAQUE CHAMP — « Wozu · Landet auf »
//
//  Clause 231 : « CHAQUE champ porte une explication courte dans les cinq
//  langues ». Le dictionnaire vit ici, en ALLEMAND, et l'ecran le passe par
//  `tt()` : `lib/` et les modeles ne tirent jamais `i18n.js` (le demarrage est
//  mesure, banc « les 841 Ko ne partent plus au demarrage »).
//
//  `wozu` dit a quoi sert le champ. `landet` dit OU il atterrit sur le
//  document — c'est ce qui manquait le plus : personne ne savait, en tapant
//  une case, ce qu'elle allait imprimer.
// ============================================================
export const FELD_ERKLAERUNG = Object.freeze({
  kunde: Object.freeze({
    wozu: "Der Auftraggeber der Baustelle. Er entscheidet die Vorlage und die Buchstaben der Funktionen.",
    landet: "LNW Kopf · Auftraggeber",
  }),
  vorlage: Object.freeze({
    wozu: "Das Formular, das erzeugt wird. FSG ist das FWD-Formular mit „FSG GmbH“ als Auftragnehmer.",
    landet: "LNW Kopf · Spalten · Legende",
  }),
  anr: Object.freeze({
    wozu: "Die A-Nummer der Baumaßnahme, so wie sie an den Tagen des Baustellenkastens geplant ist.",
    landet: "LNW Kopf · Baumaßnahme (FWD) / Projekt (InfraGO)",
  }),
  ort: Object.freeze({
    wozu: "Ort oder Strecke der Baustelle, so wie der Auftraggeber sie nennt.",
    landet: "LNW Kopf · Ort / Strecke (FWD) / Einsatzort (InfraGO)",
  }),
  sapIh: Object.freeze({
    wozu: "Die SAP- oder IH-Nummer des Auftraggebers.",
    landet: "LNW Kopf · zur SAP / IH-Nummer",
  }),
  // Clause 250 (3) : plus aucune forme a attendre — texte libre, saisi ici
  // meme, pendant la planification.
  interneNr: Object.freeze({
    wozu: "Die interne Nr. / Objektnr. des Auftraggebers. Sie ist ein freier Text und wird während der Planung hier im Schicht-Detail eingetragen.",
    landet: "LNW Kopf · interne Nr. / Objektnr.",
  }),
  // `buendel` n'a PLUS d'explication, parce qu'il n'a plus de champ à l'écran
  // (clause 239). `feldErklaerung("buendel")` rend donc `null`, comme pour
  // tout champ inconnu : c'est exactement vrai, et il n'y a pas de raison
  // d'expliquer une case que le système ne remplit jamais.
  aar: Object.freeze({
    wozu: "Die AAR-Nummer, nur wenn sie bekannt ist. Sie wird nie geraten.",
    landet: "LNW Kopf · zur AAR Nummer",
  }),
  bahnstelle: Object.freeze({
    wozu: "Die Bahnstelle, nur wenn sie bekannt ist.",
    landet: "LNW Kopf · Bahnstelle",
  }),
  rahmenkostenstelle: Object.freeze({
    wozu: "Die Rahmenkostenstelle, nur wenn sie bekannt ist.",
    landet: "LNW Kopf · Rahmenkostenstelle",
  }),
  artikel: Object.freeze({
    wozu: "Das bestellte Material. Was die Vorlage als Spalte kennt, bekommt eine Spalte; alles andere steht in der Bemerkung.",
    landet: "LNW Materialspalte oder Bemerkung · nur Sakra-Zeile",
  }),
  menge: Object.freeze({
    wozu: "Die im Baustellenkasten geplante Menge, die größte über den Zeitraum. Meldet die Sakra mehr, ersetzt die gemeldete Menge sie und die Differenz wird benannt.",
    landet: "LNW Materialspalte · jeden Tag, an dem das Material da ist",
  }),
  zeitraum: Object.freeze({
    wozu: "Die Tage, an denen das Material im Baustellenkasten geplant ist; aufeinanderfolgende Tage sind ein Zeitraum. Daraus kommt der Status jedes Tages.",
    landet: "LNW Bemerkung · Aufbau / Vorhaltung / Abbau",
  }),
  modus: Object.freeze({
    wozu: "Bleibt das Material auf der Baustelle (Aufenthalt) oder wird es jeden Tag auf- und abgebaut (täglich)?",
    landet: "LNW Bemerkung · Status des Tages",
  }),
  status: Object.freeze({
    wozu: "Der Status des Materials an diesem Tag, wie die Einsatzleitung ihn setzt: Aufbau, Vorhaltung, Abbau oder Aufbau und Abbau (FA, ATWS, Sh2, Lf-Signale, EL6, TD …). Gesetzt schlägt er den aus dem Zeitraum abgeleiteten Status.",
    landet: "LNW Bemerkung der Sakra-Zeile · Checkliste · Kontrolle",
  }),
  sakra: Object.freeze({
    wozu: "Die verantwortliche Person des Tages. Nur ihre Zeile trägt Material und Bemerkung.",
    landet: "LNW · erste Zeile des Tages",
  }),
  // 01.10.2026 · Wortlaut 313 — « Comment se fait il que tu sais que c est
  // un kunde infrago mais u parle de vorlage Fsg/Fwd? » : la phrase « Landet
  // auf » suit LA Vorlage du Kasten (`je`), et une colonne qu'un gabarit n'a
  // pas (la Personalnummer sur InfraGO) ne reçoit AUCUNE phrase : l'écran ne
  // la montre pas.
  lnwBuchstabe: Object.freeze({
    wozu: "Der Buchstabe der Funktion nach der Legende dieser Vorlage. Leer lassen heißt: der Buchstabe des Kunden gilt.",
    landet: "LNW · beschäftigt als (FWD) / Tätigkeit (InfraGO)",
    je: Object.freeze({ FWD: "LNW · beschäftigt als", FSG: "LNW · beschäftigt als", InfraGO: "LNW · Tätigkeit" }),
  }),
  personalnummer: Object.freeze({
    wozu: "Nur wenn der Auftraggeber dieser Person eine Nummer gegeben hat. Sie steht im Profil und wird hier nur gelesen.",
    landet: "LNW · Personalnummer (FWD/FSG)",
    je: Object.freeze({ FWD: "LNW · Personalnummer", FSG: "LNW · Personalnummer", InfraGO: null }),
  }),
  gemeldet: Object.freeze({
    wozu: "Was die Sakra an diesem Tag wirklich genutzt hat. Mehr als bestellt ersetzt die Bestellung, weniger ändert nichts.",
    landet: "LNW Materialspalte · Bemerkung erklärt die Differenz",
  }),
  bemerkung: Object.freeze({
    wozu: "Freier Text der Sakra für diesen Tag. Er steht vor dem Status, nie an seiner Stelle.",
    landet: "LNW Bemerkung · Sakra-Zeile",
  }),
});

/** L'explication d'un champ, ou `null`. Un champ sans explication ne recoit
 *  pas une phrase generique : l'ecran n'affiche alors rien, et cela se voit. */
export function feldErklaerung(feld, vorlage = null) {
  const e = FELD_ERKLAERUNG[txt(feld)] || null;
  if (!e) return null;
  const v = txt(vorlage);
  // Sans Vorlage connue, la phrase générale ; avec, la phrase DE cette
  // Vorlage, et `null` quand le gabarit n'a pas ce champ (Wortlaut 313).
  if (!v || !e.je || !Object.prototype.hasOwnProperty.call(e.je, v)) return e;
  if (e.je[v] === null) return null;
  return { wozu: e.wozu, landet: e.je[v] };
}

/** Le gabarit porte-t-il une colonne Personalnummer ? FWD et FSG oui, InfraGO
 *  non (lnwVordruck.js) ; une Vorlage inconnue : `null`, pas « non ». */
export function vorlageHatPersonalnummer(vorlage) {
  const v = txt(vorlage);
  if (!v) return null;
  const sp = LNW_SPALTEN[v];
  if (!Array.isArray(sp)) return null;
  return sp.some((s) => s && s.feld === "personalnr");
}

// ============================================================
//  01.10.2026 · Wortlaut 293 · Proprietaire — LE MATÉRIEL DU NACHWEIS VIENT DU PLAN.
//
//  « il ya bcp d information qui devait etre diectement übernomen dans le
//  planning comme les mitarbeiter , le materiel usw...pourquoi faire une
//  repetion et entrer les info dans le planning et encore dans le schicht
//  details?. le maxi de details doivent etre deja sur le baustelle kaste »
//
//  LE DÉFAUT. Le Baustellenkasten planifie son matériel jour par jour
//  (`block.mat`, `{tag, name, menge}`), et le Schicht-Detail en demandait une
//  SECONDE liste (`block.nachweis.material` : article, quantité, période,
//  mode), que rien ne reliait à la première. Le même matériel se saisissait
//  deux fois, et les deux listes divergeaient au premier oubli.
//
//  LA RÈGLE. La liste du Nachweis se LIT dans le plan :
//   · un article par nom planifié, rapproché du catalogue des manuels
//     (`artikelAusName`) ; un nom hors catalogue garde son texte et part dans
//     la remarque, comme les manuels le veulent pour le matériel sans colonne ;
//   · la PÉRIODE est faite des jours où le plan le pose : des jours qui se
//     suivent forment une seule commande (premier jour « Aufbau », dernier
//     « Abbau », entre les deux « Vorhaltung », un jour seul « Aufbau und
//     Abbau ») ; un trou dans les jours ouvre une nouvelle commande ;
//   · la QUANTITÉ est la plus grande planifiée sur la période ;
//   · le statut posé à la main pour un jour (Wortlaut 262) se range au Kasten,
//     par article (`planStatus`), et prime sur la déduction.
//  Une liste saisie avant ce jour dans le Schicht-Detail n'est pas effacée :
//  ses articles que le plan ne porte pas restent, à la suite.
// ============================================================

/** Les mots par lesquels le plan nomme les articles du catalogue. Un nom ne
 *  se rapproche que d'UN article ; un nom qui n'en évoque aucun reste texte. */
const NAME_REGELN = Object.freeze([
  ["gsmr", /\bgsm[\s-]?r\b|\bgsmr\b|funkger/i],
  ["sh2", /\bsh\s?2\b/i],
  ["fa", /feste\s+absperr|\bfa\b/i],
  ["eg", /erdungsgarnitur|\beg\b/i],
  ["eb", /erdungsbesteck|\beb\b/i],
  ["wgh", /warnsignalgeber|\bwgh\b/i],
  ["warngeber", /warngeber/i],
  ["mfw", /\bmfw\b/i],
  ["handeinschalter", /handeinschalt/i],
  ["einschaltstellen", /einschaltstelle/i],
]);

/** L'article du catalogue que ce nom désigne, ou « ». Un identifiant déjà
 *  posé (`artikelId` du catalogue) gagne sur le nom. */
export function artikelAusName(name, artikelId = "") {
  const id = artikelVon(artikelId);
  if (id) return id.id;
  const s = txt(name);
  if (!s) return "";
  const direkt = artikelVon(s);
  if (direkt) return direkt.id;
  for (const [art, re] of NAME_REGELN) if (re.test(s)) return art;
  return "";
}

const tagPlus = (iso, n) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

/**
 *  La liste du Nachweis, lue dans le plan.
 *  `tage` : `[{ datum: "AAAA-MM-JJ", mat: [lignes de block.mat de ce jour] }]`,
 *  de toutes les semaines du chantier que l'appelant connaît : un chantier qui
 *  passe le dimanche garde ainsi une seule commande.
 *  Rend des lignes de commande normalisées, chacune avec `quelle: "plan"` et
 *  le `name` tel que le plan l'écrit. `[]` quand le plan ne porte rien.
 */
export function materialAusPlan(tage) {
  const proArtikel = new Map();
  for (const t of liste(tage)) {
    const datum = tagVon(t && t.datum);
    if (!datum) continue;
    for (const m of liste(t.mat)) {
      const name = txt(m && m.name);
      if (!name) continue;
      const art = artikelAusName(name, m.artikelId);
      const schluessel = art || name.toLowerCase();
      const e = proArtikel.get(schluessel) || { artikel: art || name, name, einheit: "", tage: new Map() };
      const menge = zahlVon(m.menge); if (!e.einheit) e.einheit = planEinheit(e.artikel, m.einheit); // K4-FA-METER : l'unité du plan (« Meter ») suit la commande, « h » du catalogue tient
      const vorher = e.tage.has(datum) ? e.tage.get(datum) : null;
      e.tage.set(datum, vorher == null ? menge : (menge == null ? vorher : Math.max(vorher, menge)));
      proArtikel.set(schluessel, e);
    }
  }
  const out = [];
  for (const e of proArtikel.values()) {
    let lauf = null;
    const schliessen = () => {
      if (!lauf) return;
      const z = materialZeileNormalisieren({
        artikel: e.artikel, menge: lauf.menge, einheit: e.einheit, von: lauf.von, bis: lauf.bis,
        modus: MATERIAL_MODUS.AUFENTHALT,
      });
      if (z) out.push({ ...z, quelle: "plan", name: e.name });
      lauf = null;
    };
    for (const d of [...e.tage.keys()].sort()) {
      const menge = e.tage.get(d);
      if (lauf && tagPlus(lauf.bis, 1) === d) {
        lauf.bis = d;
        if (menge != null) lauf.menge = lauf.menge == null ? menge : Math.max(lauf.menge, menge);
      } else {
        schliessen();
        lauf = { von: d, bis: d, menge };
      }
    }
    schliessen();
  }
  return out.sort((a, b) => (a.von || "").localeCompare(b.von || "")
    || String(a.artikel).localeCompare(String(b.artikel)));
}

/** La clé d'un article dans `planStatus` : l'identifiant du catalogue, ou le
 *  nom en minuscules pour un article hors catalogue. */
export const planStatusSchluessel = (artikel) => txt(artikel).toLowerCase();

/**
 *  LA LISTE QUE LE NACHWEIS IMPRIME : le plan d'abord, puis les lignes saisies
 *  avant le 01.10 dont le plan ne porte pas l'article (`quelle: "schicht"`,
 *  avec leur `index` dans `nachweis.material`). Le statut posé au Kasten
 *  (`planStatus`) s'applique aux lignes du plan.
 */
export function nachweisMaterial(nachweis, planZeilen) {
  const n = nachweisNormalisieren(nachweis) || {};
  const plan = liste(planZeilen);
  const ps = n.planStatus || {};
  const ausPlan = plan.map((z) => {
    const st = ps[planStatusSchluessel(z.artikel)];
    return st ? { ...z, statusProTag: { ...(z.statusProTag || {}), ...st } } : z;
  });
  const imPlan = new Set(plan.map((z) => planStatusSchluessel(z.artikel)));
  const alt = liste(n.material)
    .map((z, i) => ({ ...z, quelle: "schicht", index: i }))
    .filter((z) => !imPlan.has(planStatusSchluessel(z.artikel)));
  return [...ausPlan, ...alt];
}

/** Pose (ou retire, avec `status` vide) le statut d'un jour pour un article
 *  du plan. Mêmes portes que `materialStatusSetzen` : un jour invalide ou un
 *  statut hors des quatre est refusé, jamais deviné. */
export function planStatusSetzen(nachweis, artikel, tag, status) {
  const k = planStatusSchluessel(artikel);
  if (!k) throw new Error("Diese Materialzeile gibt es nicht");
  const t = tagVon(tag);
  if (!t || !tagEchtesDatum(t)) throw new Error("Ohne gültiges Datum lässt sich kein Status setzen");
  const st = statusVon(status);
  if (status && !st) throw new Error("Diesen Materialstatus gibt es nicht");
  const n = kopie(nachweisNormalisieren(nachweis) || {});
  const ps = { ...(n.planStatus || {}) };
  const z = { ...(ps[k] || {}) };
  if (st) z[t] = st; else delete z[t];
  if (Object.keys(z).length) ps[k] = z; else delete ps[k];
  if (Object.keys(ps).length) n.planStatus = ps; else delete n.planStatus;
  return nachweisNormalisieren(n);
}

/**
 *  LE KOPF QUE LE NACHWEIS IMPRIME : l'A-Nummer vient du PLAN (le Kasten la
 *  porte déjà, jour par jour), les autres numéros du donneur d'ordre du Kasten
 *  (`block.nachweis.kopf`). Un numéro saisi à la main ne remplace jamais
 *  l'A-Nummer du plan ; le lieu du plan ne sert que si le Kopf n'en a pas.
 */
export function kopfMitPlan(nachweis, { anr = "", ort = "" } = {}) {
  const n = nachweisNormalisieren(nachweis) || {};
  const k = { ...(n.kopf || {}) };
  if (txt(anr)) k.anr = txt(anr);
  if (txt(ort) && !txt(k.ort)) k.ort = txt(ort);
  return k;
}
