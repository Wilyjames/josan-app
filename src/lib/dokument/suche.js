// ============================================================
//  K3 · 01.10.2026 : RETROUVER UNE PIÈCE AVEC LES MOTS DE LA MAISON.
//  (Concept Datencenter v3 §10 « Retrouver » ; mission K3, livrable ①.)
//
//  CE QUI EXISTAIT. `filtereDokumente` (modules/datencenter/logic.js) cherche
//  une sous-chaîne dans quatre champs : le nom, la Zuordnung, l'auteur, le
//  libellé de catégorie. « A-104 », « KW 40 », « 61,20 € » ou « AKTE-2026-0003 »
//  n'y trouvent rien, ou trouvent par hasard.
//
//  CE QUE FAIT CE FICHIER. Il COMPREND la question avant de chercher : chaque
//  mot est rangé dans une des familles de la maison (A-Nummer, AKTE, KW,
//  immatriculation, montant, numéro de pièce, fonction, personne), et chaque
//  famille cherche dans le champ qui la porte (les Zeiger, la période couverte,
//  l'identité économique, le texte extrait). Le reste est du texte libre.
//
//  CHAQUE RÉSULTAT DIT POURQUOI IL EST LÀ (`gruende` : le mot, sa famille, le
//  champ qui l'a trouvé). Aucun score nu : le §10 l'interdit pour les
//  propositions, et la même règle vaut pour une liste qu'un humain va lire.
//  Une pièce n'est rendue que si TOUS les mots de la question la trouvent
//  (un « et », pas un « ou ») : une recherche « A-104 KW 40 » qui rendrait les
//  pièces de A-104 de toute l'année serait une réponse fausse.
//
//  LE TEXTE DES PIÈCES EST UNE DONNÉE, JAMAIS UNE INSTRUCTION (§12). Il se
//  compare, il ne s'exécute pas, et rien de ce qu'il contient ne change la
//  question ni le résultat autrement que par une correspondance de mot.
//
//  `stand` DIT CE QUI A ÉTÉ CHERCHÉ : quelles familles ont été reconnues, si
//  l'index du texte était là, frais ou en retard. Une recherche plein texte
//  sur un index absent ne rend pas « rien trouvé » : elle dit que le texte
//  n'était pas consultable.
//
//  Logique pure : aucune I/O, aucune horloge.
// ============================================================
import { funktionsCode } from "../funktionen.js";
import { isoWeek, isoJahr } from "../dates.js";

export const SUCH_ART = Object.freeze({
  ANR: "anr", AKTE: "akte", KW: "kw", KENNZEICHEN: "kennzeichen", BETRAG: "betrag",
  BELEGNR: "belegNr", FUNKTION: "funktion", PERSON: "person", TEXT: "text",
});

const txt = (v) => String(v == null ? "" : v).trim();
// l-revue-b (11.11.2026) : le pliage de la recherche — forme composée (un nom
// de fichier venu de macOS/iOS est décomposé : « u » + tréma), minuscules, et
// « ß » = « ss ». Appliqué des deux côtés (question et champs).
const klein = (v) => txt(v).normalize("NFC").toLowerCase().replace(/ß/g, "ss");

const RE = {
  akte: /^AKTE-\d{4}-\d{3,5}$/i,
  anr: /^A-[A-Z0-9][A-Z0-9-]*$/i,
  kw: /^KW\s?(\d{1,2})(?:[/.-](\d{2,4}))?$/i,
  kennzeichen: /^[A-ZÄÖÜ]{1,3}-[A-Z]{1,2}\s?\d{1,4}[EH]?$/i,
  //  BUGS-947/S056-8, S057-1 — « 1.234,50 € » est un montant. Le point des
  //  MILLIERS est admis (`1.234`, `1.234.567`), et retire avant la lecture.
  //  Sans « € », la virgule reste obligatoire : « 01.10 » est un jour.
  betrag: /^(\d{1,3}(?:\.\d{3})+|\d{1,6})(?:[.,](\d{1,2}))?\s?€$|^(\d{1,3}(?:\.\d{3})+|\d{1,6}),(\d{2})$/,
  belegNr: /^(?:R|RE|NR|BELEG|LN)[-.:]?\s?\d{2,}$/i,
};

/** Les mots d'une question. Les groupes « KW 40 » et « B-MU 123 » restent
 *  entiers : couper l'espace en ferait deux mots sans famille. */
function woerter(frage) {
  const s = txt(frage).replace(/\s+/g, " ");
  const out = [];
  //  BUGS-947/S056-8 — « 1.234,50 € » doit rester UN mot : coupe en deux, il
  //  perdait sa famille et partait en texte libre.
  const re = /(AKTE-\d{4}-\d{3,5})|(KW\s?\d{1,2}(?:[/.-]\d{2,4})?)|([A-ZÄÖÜ]{1,3}-[A-Z]{1,2}\s\d{1,4}[EH]?)|(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?\s?€)|(\d{1,6}(?:[.,]\d{1,2})?\s€)|("[^"]+")|(\S+)/gi;
  let m;
  while ((m = re.exec(s))) out.push(m[0].replace(/^"|"$/g, ""));
  return out.filter(Boolean);
}

/** Le nom d'une personne dans l'effectif, quand la question le porte (« Anna
 *  Muster » sur deux mots se reconnaît aussi). `personen` = `[{id, name}]`. */
function personTreffer(teile, i, personen) {
  for (const p of personen) {
    const n = klein(p && p.name);
    if (!n) continue;
    const anzahl = n.split(" ").length;
    const kandidat = klein(teile.slice(i, i + anzahl).join(" "));
    if (kandidat === n) return { person: p, laenge: anzahl };
  }
  return null;
}

/**
 *  COMPRENDRE LA QUESTION.
 *    sucheVerstehen(frage, { personen }) → [{ wort, art, wert }]
 *  `wert` est la forme comparable : l'A-Nummer en majuscules, la KW en
 *  `{ kw, jahr }`, le montant en CENTIMES, la fonction en code.
 */
export function sucheVerstehen(frage, { personen = [] } = {}) {
  const teile = woerter(frage);
  const out = [];
  const leute = Array.isArray(personen) ? personen : [];
  for (let i = 0; i < teile.length; i++) {
    const w = teile[i];
    const p = personTreffer(teile, i, leute);
    if (p) { out.push({ wort: teile.slice(i, i + p.laenge).join(" "), art: SUCH_ART.PERSON, wert: txt(p.person.id) }); i += p.laenge - 1; continue; }
    if (RE.akte.test(w)) { out.push({ wort: w, art: SUCH_ART.AKTE, wert: w.toUpperCase() }); continue; }
    const kw = RE.kw.exec(w);
    if (kw) { out.push({ wort: w, art: SUCH_ART.KW, wert: { kw: Number(kw[1]), jahr: kw[2] ? Number(kw[2].length === 2 ? "20" + kw[2] : kw[2]) : null } }); continue; }
    if (RE.kennzeichen.test(w)) { out.push({ wort: w, art: SUCH_ART.KENNZEICHEN, wert: w.toUpperCase().replace(/\s+/g, "") }); continue; }
    const b = RE.betrag.exec(w);
    if (b) {
      const euro = String(b[1] || b[3]).replace(/\./g, "");
      const cent = b[1] ? (b[2] || "0") : b[4];
      out.push({ wort: w, art: SUCH_ART.BETRAG, wert: Number(euro) * 100 + Number(String(cent).padEnd(2, "0")) });
      continue;
    }
    // BUGS-947 (lot L04, 16.10.2026) — DANS UNE ALTERNANCE DE PREFIXES, LE
    // PLUS LONG PASSE DEVANT. `^(R|RE|NR|BELEG|LN)-?` s'arretait au premier
    // membre qui accroche : « RE-0112 » matchait « R », et comme `-?` peut
    // matcher le VIDE, rien ne forcait le moteur a revenir en arriere. Mesure
    // sur le code d'avant : « RE-0112 » rendait « R-E-0112 » et « RE0112 »
    // rendait « R-E0112 ». RE est le prefixe de facture le plus courant de la
    // maison. Aucune erreur, aucun banc rouge : le code faisait autre chose.
    if (RE.belegNr.test(w)) { out.push({ wort: w, art: SUCH_ART.BELEGNR, wert: w.toUpperCase().replace(/[\s.:]/g, "").replace(/^(RE|R|NR|BELEG|LN)-?/, "$1-") }); continue; }
    if (RE.anr.test(w)) { out.push({ wort: w, art: SUCH_ART.ANR, wert: w.toUpperCase() }); continue; }
    const fc = /^\d{3}$/.test(w) || /^[A-ZÄÖÜ]{2,6}$/.test(w) ? funktionsCode(w) : null;
    if (fc) { out.push({ wort: w, art: SUCH_ART.FUNKTION, wert: fc }); continue; }
    out.push({ wort: w, art: SUCH_ART.TEXT, wert: klein(w) });
  }
  return out;
}


/** Les jours d'une entrée sur l'axe de la prestation (`leistung`). */
// l-revue-b (11.11.2026) : sans `tage`, la période `von..bis` est DÉROULÉE —
// regarder les deux bornes seules manquait toute semaine du milieu (« KW 41 »
// pour une période KW 40–42). Au-delà de TAGE_MAX jours, les bornes seules.
const TAGE_MAX = 400;
const spanne = (von, bis) => {
  const a = txt(von).slice(0, 10), b = txt(bis).slice(0, 10);
  const d0 = Date.parse(`${a}T12:00:00Z`), d1 = Date.parse(`${b}T12:00:00Z`);
  if (Number.isNaN(d0) || Number.isNaN(d1) || d1 < d0) return null;
  const n = Math.round((d1 - d0) / 86400000);
  if (n > TAGE_MAX) return null;
  return Array.from({ length: n + 1 }, (_, i) => new Date(d0 + i * 86400000).toISOString().slice(0, 10));
};
const tageVon = (e) => {
  const l = e && e.leistung;
  if (l && Array.isArray(l.tage) && l.tage.length) return l.tage;
  const grenzen = [l && l.von, l && l.bis].filter(Boolean);
  return (grenzen.length === 2 && spanne(grenzen[0], grenzen[1])) || grenzen;
};

/** Les caractères à échapper dans un motif. */
const esc = (v) => txt(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** La frontière d'une A-Nummer : ni lettre, ni chiffre, ni tiret autour.
 *  BUGS-947/S056-6 — sans elle, « A-1 » trouvait « A-104 ». Corps unique : `mitGrenzen` (fin de fichier, n°58). */
const anrGrenze = (wert) => mitGrenzen(esc(wert));

/** Une famille trouve-t-elle CETTE entrée ? Rend le champ qui a trouvé, ou
 *  `null`. `kontext` porte ce qui n'est pas dans l'entrée : l'A-Nummer et la
 *  fonction des Kästen, les immatriculations des véhicules, le texte extrait. */
function trifft(e, t, kontext) {
  const zeiger = Array.isArray(e.zeiger) ? e.zeiger.filter((z) => !z.geschlossenAm) : [];
  const a = e.anzeige || {};
  const textDerPiece = kontext.text ? kontext.text(e) : null;
  const frei = [e.name, a.bezug, a.wer, a.lieferant, a.belegNr, e.typ].map(klein).join(" ");
  switch (t.art) {
    case SUCH_ART.AKTE:
      if (zeiger.some((z) => z.ziel.art === "akte" && txt(z.ziel.id).toUpperCase() === t.wert)) return "zeiger.akte";
      return null;
    case SUCH_ART.ANR: {
      const kaesten = zeiger.filter((z) => z.ziel.art === "kasten").map((z) => z.ziel.id);
      if (kaesten.some((k) => txt(kontext.anrVonKasten(k)).toUpperCase() === t.wert)) return "kasten.anr";
      //  BUGS-947/S056-6 — « A-1 » trouvait « A-104 » : une sous-chaine n'est
      //  pas une A-Nummer. Le mot doit commencer et finir sur une coupure.
      if (anrGrenze(t.wert).test(frei.toUpperCase())) return "name";
      if (textDerPiece && anrGrenze(t.wert).test(textDerPiece.toUpperCase())) return "text";
      return null;
    }
    case SUCH_ART.KW: {
      const tage = tageVon(e);
      // BUGS-947 (lot L04, 16.10.2026) — DEUX CHOSES PARTENT D'ICI.
      // ① L'EMPRUNT DE MIDI : `new Date(d + "T12:00:00")` etait un
      //    contournement de `isoWeek`, qui lisait le jour LOCAL ; `isoWeek`
      //    nomme desormais Europe/Berlin, et le jour ecrit se passe tel quel.
      // ② `dt.getFullYear()` rendait l'annee CALENDAIRE du jour, pas son
      //    annee ISO. Chercher « KW1-2026 » ne trouvait donc PAS le mardi
      //    30.12.2025, qui est pourtant dans la KW 1 de 2026 : la recherche
      //    perdait les jours de la semaine a cheval, chaque 31 decembre.
      //    `isoJahr` rend l'annee du JEUDI, par la meme autorite que le numero.
      if (tage.some((d) => isoWeek(d) === t.wert.kw
        && (!t.wert.jahr || isoJahr(d) === t.wert.jahr))) return "leistung";
      return null;
    }
    case SUCH_ART.KENNZEICHEN: {
      const fz = zeiger.filter((z) => z.ziel.art === "fahrzeug").map((z) => txt(kontext.kennzeichenVon(z.ziel.id)).toUpperCase().replace(/\s+/g, ""));
      if (fz.includes(t.wert)) return "zeiger.fahrzeug";
      if (kennzeichenGrenze(t.wert).test(frei.toUpperCase())) return "name";   // n°58 (fin de fichier)
      return null;
    }
    case SUCH_ART.BETRAG:
      if (Number(a.betragCt) === t.wert) return "betrag";
      return null;
    case SUCH_ART.BELEGNR: {
      const roh = t.wert.replace(/-/g, "");
      //  BUGS-947/S056-7 (L05, `37353f065`) — JE RETIRE MA PROPRE VERSION ICI,
      //  ET C'EST MESURE. J'avais corrige l'alternance de ce repli (« RE0112 »
      //  dont on retirait « R » pour chercher « E0112 »), ce qui etait un vrai
      //  defaut DU SOCLE. Mais L05 avait deja repare le meme site, mieux : son
      //  alternance est ordonnee du plus long au plus court COMME la mienne, et
      //  elle porte en plus la garde que la mienne n'a pas — le numero NU ne
      //  vaut que s'il a au moins QUATRE chiffres et qu'il est un morceau
      //  ENTIER du numero d'origine. Sans cette garde, mon `endsWith` large
      //  laisse sortir des pieces etrangeres. Mesure, piece `RE20260112` :
      //      recherche « R-12 »  ->  version L05 : 0 resultat (refusee)
      //                          ->  ma version  : 1 resultat (ELLE SORT)
      //  Et sa version trouve DEJA le numero nu (`belegNr:"0112"` par la
      //  recherche « RE-0112 » : 1 resultat chez elle aussi), donc la reprendre
      //  ne me coute rien du tout. Les deux correctifs n'etaient pas en
      //  concurrence : le mien etait seulement moins bon.
      const nr = txt(a.belegNr).toUpperCase();
      const flach = nr.replace(/[\s.:-]/g, "");
      if (flach === roh) return "belegNr";
      const ziffern = roh.replace(/^(?:BELEG|RE|NR|LN|R)/, "");
      if (ziffern.length >= 4 && (flach === ziffern
        || nr.split(/[\s.:-]+/).filter(Boolean).includes(ziffern))) return "belegNr";
      if (textDerPiece && textDerPiece.toUpperCase().replace(/[\s.:-]/g, "").includes(roh)) return "text";
      return null;
    }
    case SUCH_ART.FUNKTION: {
      const kaesten = zeiger.filter((z) => z.ziel.art === "kasten").map((z) => z.ziel.id);
      if (kaesten.some((k) => (kontext.funktionenVonKasten(k) || []).includes(t.wert))) return "kasten.funktion";
      return null;
    }
    case SUCH_ART.PERSON:
      if (zeiger.some((z) => z.ziel.art === "person" && txt(z.ziel.id) === t.wert)) return "zeiger.person";
      if (kontext.nameVon(t.wert) && frei.includes(klein(kontext.nameVon(t.wert)))) return "name";
      return null;
    default:
      if (frei.includes(t.wert)) return "name";
      if (textDerPiece && klein(textDerPiece).includes(t.wert)) return "text";
      return null;
  }
}

/**
 *  CHERCHER.
 *    dokumenteSuchen(eintraege, frage, { personen, kaesten, fahrzeuge, textIndex })
 *
 *  `kaesten` : `[{ key, anr, funktionen }]` (le plan) ; `fahrzeuge` :
 *  `[{ id, kennzeichen }]` ; `textIndex` : l'index du texte extrait
 *  (`lib/dokument/textIndex.js`), ou `null` quand il n'est pas là.
 *
 *  Rend `{ verstanden, treffer: [{ eintrag, gruende }], stand }`. Une question
 *  vide rend toutes les entrées, sans motif.
 */
export function dokumenteSuchen(eintraege, frage, { personen = [], kaesten = [], fahrzeuge = [], textIndex = null } = {}) {
  const verstanden = sucheVerstehen(frage, { personen });
  const kIdx = new Map((Array.isArray(kaesten) ? kaesten : []).map((k) => [txt(k.key), k]));
  const fIdx = new Map((Array.isArray(fahrzeuge) ? fahrzeuge : []).map((f) => [txt(f.id), f]));
  const pIdx = new Map((Array.isArray(personen) ? personen : []).map((p) => [txt(p.id), p]));
  const kontext = {
    anrVonKasten: (k) => (kIdx.get(txt(k)) ? kIdx.get(txt(k)).anr : null),
    funktionenVonKasten: (k) => (kIdx.get(txt(k)) && Array.isArray(kIdx.get(txt(k)).funktionen) ? kIdx.get(txt(k)).funktionen : []),
    kennzeichenVon: (id) => (fIdx.get(txt(id)) ? fIdx.get(txt(id)).kennzeichen : null),
    nameVon: (id) => (pIdx.get(txt(id)) ? pIdx.get(txt(id)).name : null),
    text: textIndex && typeof textIndex.textVon === "function"
      ? (e) => (Array.isArray(e.dateien) ? e.dateien.map((d) => textIndex.textVon(d.dateiId)).filter(Boolean).join("\n") : null)
      : null,
  };
  const liste = Array.isArray(eintraege) ? eintraege.filter(Boolean) : [];
  const treffer = [];
  for (const e of liste) {
    if (!verstanden.length) { treffer.push({ eintrag: e, gruende: [] }); continue; }
    const gruende = [];
    let alle = true;
    for (const t of verstanden) {
      const feld = trifft(e, t, kontext);
      if (!feld) { alle = false; break; }
      gruende.push({ wort: t.wort, art: t.art, feld });
    }
    if (alle) treffer.push({ eintrag: e, gruende });
  }
  const brauchtText = verstanden.some((t) => t.art === SUCH_ART.TEXT || t.art === SUCH_ART.ANR || t.art === SUCH_ART.BELEGNR);
  return {
    verstanden,
    treffer,
    stand: {
      arten: [...new Set(verstanden.map((t) => t.art))],
      // Le texte des pièces : consulté, absent, ou en retard. Une recherche
      // qui en avait besoin le DIT, au lieu d'un « rien trouvé » muet.
      text: !brauchtText ? "nicht_noetig" : (textIndex && typeof textIndex.stand === "function" ? textIndex.stand() : { gelesen: false, grund: "kein_index" }),
    },
  };
}

// l-revue-b · n°58 — repliée en fin de fichier (règle de forme s-lib37) ; déclarations de fonction : remontées.
/** LA FRONTIÈRE D'UNE KENNUNG, ÉCRITE UNE FOIS : ni lettre, ni chiffre, ni
 *  tiret autour. BUGS-947/S056-6 — sans elle, « A-1 » trouvait « A-104 ». */
function mitGrenzen(kern) { return new RegExp(`(^|[^A-Z0-9-])${kern}(?![A-Z0-9-])`); }

// ------------------------------------------------------------
//  l-revue-b (11.11.2026) · n°58 — UNE IMMATRICULATION EST UNE KENNUNG, ELLE
//  AUSSI.
//
//  Le repli « cherche dans le nom » de la famille KENNZEICHEN faisait un
//  `includes` NU sur un texte replié sans espaces. Mesuré : la question
//  « B-MU 12 » rendait « Tankbeleg B-MU 123 » en plus du bon, et
//  « Tankbeleg XB-MU 12 » aussi — les papiers d'un AUTRE véhicule, montrés à
//  qui cherche le sien. C'est mot pour mot le défaut que S056-6 a nommé pour
//  l'A-Nummer (« une sous-chaîne n'est pas une A-Nummer »), resté sur l'autre
//  famille d'identifiants du MÊME fichier.
//
//  POURQUOI CE N'EST PAS LA MÊME LIGNE QUE L'A-NUMMER. La forme normalisée
//  d'une plaque n'a pas d'espace (`sucheVerstehen` : « B-MU 12 » → `B-MU12`),
//  mais la maison l'ÉCRIT des deux façons dans un nom de pièce. Replier les
//  espaces du TEXTE, comme avant, collerait la plaque au mot qui la précède
//  (« tankbeleg b-mu 12 » → « TANKBELEGB-MU12 ») et tuerait la frontière de
//  gauche : le bon résultat se perdrait avec le mauvais. On rend donc
//  l'espace OPTIONNEL là où la plaque l'autorise — entre le groupe de lettres
//  et les chiffres, le seul endroit où `RE.kennzeichen` l'admet — et on
//  cherche dans le texte NON replié, avec les deux frontières.
//
//  La frontière, elle, n'a qu'UN corps (`mitGrenzen`) : deux copies d'une
//  règle finissent par différer, et celle-ci avait déjà commencé.
// ------------------------------------------------------------
function kennzeichenGrenze(wert) {
  const m = txt(wert).match(/^([A-ZÄÖÜ]{1,3}-[A-Z]{1,2})(\d{1,4}[EH]?)$/);
  return mitGrenzen(m ? `${esc(m[1])}\\s?${esc(m[2])}` : esc(wert));
}
