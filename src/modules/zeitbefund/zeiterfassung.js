// ============================================================
//  L'ÉCRAN ZEITERFASSUNG, SA MOITIÉ CALCULABLE.
//  29.09.2026 · Z2 de la phase C bis, update 17, clause 226 du Wortlaut ;
//  clause 228 (le rendu est une exigence) pour ce qui touche à l'affichage.
//
//  POURQUOI CE FICHIER EXISTE À CÔTÉ DU COMPOSANT.
//
//  Un écran qui décide dans son JSX ne se mesure que par un navigateur, et
//  [[banc-nest-pas-navigateur]] dit ce que vaut alors un « PASS ». Tout ce que
//  la Zeiterfassung DÉCIDE — quelles lignes elle montre, ce qu'un filtre
//  retient, ce qu'un geste en masse va vraiment écrire, ce qu'une flèche du
//  clavier atteint, ce qui empêche de clore le mois — vit donc ici, en
//  fonctions pures, et le banc les joue sans rendre un seul pixel.
//
//  Le composant voisin (`components/Zeiterfassung.jsx`) ne garde que ce qu'un
//  banc ne peut pas prouver : la disposition, les pastilles, les `title` de
//  refus, et l'appel des sept commandes de Z1.
//
//  CE FICHIER NE LIT NI N'ÉCRIT AUCUN MAGASIN. Tout ce qu'il sait, on le lui
//  donne — y compris la liste des Klärungen et le jour d'aujourd'hui.
//
//  UNE RÈGLE TRAVERSE TOUT LE FICHIER : `null` N'EST PAS `[]`.
//  Une lecture REFUSÉE ou pas encore faite entre en `null`, et ressort en
//  `null` — jamais en liste vide. C'est la leçon du n°450 (une fiche de paie
//  refusée rendue comme « aucun ») et du 15e faux vert. L'écran, lui, montre
//  alors « nicht gemessen » et pas « keine ».
// ============================================================
import { clean, namensSchluessel, gleicherName } from "../../lib/format.js"; import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";
import { istAbweichung } from "../durchfuehrung/differenz.js";
import { durchMeta } from "../durchfuehrung/logic.js";
// Le fil de Klärung existe déjà et il a SA clé de référence. On l'importe au
// lieu de la recopier : deux formes pour un seul fait divergent toujours
// (doctrine S-072, déjà payée par le n°323).
import { refKey } from "../ln/klaerung.js";
import { praesenzMeta, wasFehlt, offeneNamen, KANAELE, istBruttoMinuten, uhrzeitMinuten, IST_PLAUSIBEL_MAX_MINUTEN, BEFUND_IN_DER_ZUKUNFT, tagInDerZukunft } from "./logic.js";
import { zurueckInAlteSchluessel } from "./adapter.js";
import { doppelwert } from "./abrechnung.js"; import { istTagVon, abweichungAmGelebtenTag } from "./zeitTag.js";   // audit 11.11
import { rateFor } from "../../lib/lohn.js";

/** Le taux horaire, en centimes, de la personne d'un Zeitbefund — `null`
 *  quand la table n'a pas été donnée, ou quand elle ne connaît pas cette
 *  personne. Les deux se lisent « unbekannt », et JAMAIS « 0 » : un écart
 *  chiffré à 0,00 € se lirait « ça ne coûte rien », ce qui est un mensonge
 *  quand la vérité est « on ne sait pas encore ». */
//  01.10.2026 · MISSION E2b (décision 43, et décision 40 pour le Nachtrag) :
//  la table peut aussi être une FONCTION `(maId, tag) → centimes | null`, que
//  l'hôte bâtit sur `rateFor(sd, maId, "", tag)`. L'écart d'un décompte, et
//  le taux que la porte du Nachtrag range avec lui (`satzCentProStunde`), se
//  lisent alors au barème du JOUR DE LA SCHICHT (`zb.tag`), jamais à celui
//  du jour où la Geschäftsführung rattrape. La forme objet d'hier reste lue
//  telle quelle : un taux par personne, sans date.
export function satzFuer(saetzeCent, zb) {
  if (!saetzeCent || (typeof saetzeCent !== "object" && typeof saetzeCent !== "function")) return null;
  const maId = zb && zb.person ? zb.person.maId : null;
  if (!maId) return null;
  const v = typeof saetzeCent === "function"
    ? saetzeCent(maId, zb && zb.tag ? zb.tag : null)
    : saetzeCent[maId];
  return (typeof v === "number" && Number.isFinite(v) && v >= 0) ? v : null;
}

/** LA TABLE DATÉE que l'hôte passe à la Zeiterfassung : le Grundlohn d'un
 *  homme au jour de la Schicht, en centimes, ou `null` (homme inconnu, ou
 *  sans Grundlohn : ZÉRO N'EST PAS UN TAUX, l'écran écrit « unbekannt »).
 *  `rateFor` reçoit le jour : sans Kondition datée, c'est exactement le
 *  nombre de la table d'hier. */
export function saetzeCentAm(sd) {
  const liste = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null;
  if (!liste) return null;
  const bekannt = new Set(liste.filter((m) => m && m.id).map((m) => m.id));
  return (maId, tag) => {
    if (!bekannt.has(maId)) return null;
    const satz = rateFor(sd, maId, "", tag || undefined);
    return (typeof satz === "number" && Number.isFinite(satz) && satz > 0) ? Math.round(satz * 100) : null;
  };
}

// ------------------------------------------------------------
//  LES QUATRE PORTES, ET LA MÊME DONNÉE DERRIÈRE CHACUNE.
//
//  Clause 226 et mission Z2 : « la même donnée et les mêmes droits quelle que
//  soit la porte ». `sicht` ne change donc NI les faits NI la matrice — elle
//  change le CADRAGE (ce qu'on regarde d'abord) et, pour le seul Sakra, le
//  périmètre que la clause lui fixe : sa propre équipe, le jour même.
//
//  Le canal d'écriture suit la porte : c'est lui que `quelleVon` range sur
//  chaque valeur, et c'est lui qui permettra plus tard de dire, ligne par
//  ligne, qui a saisi quoi.
// ------------------------------------------------------------
export const SICHTEN = ["durchfuehrung", "ln", "lohn", "sakra"];

export const SICHT_REGEL = {
  durchfuehrung: { kanal: "einsatzleiter", nurHeute: false, nurEigenesTeam: false,
    titel: "Zeiterfassung", zweck: "Plan und Wirklichkeit nebeneinander" },
  ln: { kanal: "lnb", nurHeute: false, nurEigenesTeam: false,
    titel: "Zeiterfassung — Leistungsnachweis", zweck: "Was der Nachweis noch braucht" },
  lohn: { kanal: "lohn", nurHeute: false, nurEigenesTeam: false,
    titel: "Zeiterfassung — Lohn", zweck: "Was vor dem Abschluss noch offen ist" },
  sakra: { kanal: "sakra", nurHeute: true, nurEigenesTeam: true, abrechnungKnapp: true,   // 18.11.2026 (Inhaber, option 2) : sous lohn:sakra_abrechnung_knapp_1118, les heures oui, le reste du décompte non
    titel: "Zeiterfassung — mein Team", zweck: "Wer heute da ist" },
};
export const sichtRegel = (s) => SICHT_REGEL[clean(s)] || SICHT_REGEL.durchfuehrung;

// 18.11.2026 · DÉCISION DU PROPRIÉTAIRE (option 2, via M6) : dans la colonne « Abrechnung (Lohn-Manager) », le Sakra GARDE
// le Vorschlag et les heures (minutes retenues, écart en heures) et NE VOIT PLUS le texte libre, la catégorie, le motif
// 8-h-Minimum, le nom du décompteur, l'heure, la version, le nom du Beleg ni le motif du Nachtrag. Écran seulement :
// le serveur ne change pas. Clé lohn:sakra_abrechnung_knapp_1118 — AUS = toutes les vues comme aujourd'hui.
export const SAKRA_ABRECHNUNG_KNAPP_SCHALTER = "lohn:sakra_abrechnung_knapp_1118";
/** `true` si la vue montre le détail du décompte (texte, catégorie, motifs, auteur, Beleg) ; `false` = les heures seules. */
export function abrechnungDetailsZeigen(sicht) {
  if (!sichtRegel(sicht).abrechnungKnapp) return true;
  return !lohnEntscheidAn(SAKRA_ABRECHNUNG_KNAPP_SCHALTER);
}

export const SAKRA_OHNE_TEAM =
  "Ohne bekanntes Team zeigt diese Ansicht nichts — die Zuordnung zur Baustelle fehlt";
export const SAKRA_OHNE_TAG =
  "Ohne Tagesdatum zeigt diese Ansicht nichts — der Sakra meldet für heute";

/** Ce qui empêche la vue de montrer quoi que ce soit, NOMMÉ — "" si rien.
 *
 *  Elle ne montre pas « tout » quand elle ne sait pas de quel team il s'agit :
 *  ce serait ouvrir à un Sakra les journées d'un autre chantier. Elle ne montre
 *  pas non plus « rien » en silence : l'écran a besoin du motif pour l'écrire
 *  dans son `.empty-grund` (§5.2, un refus dit pourquoi). */
export function sichtHindernis({ sicht = "durchfuehrung", heute = "", eigenesTeam = "" } = {}) {
  const r = sichtRegel(sicht);
  if (r.nurEigenesTeam && !clean(eigenesTeam)) return SAKRA_OHNE_TEAM;
  if (r.nurHeute && !String(heute || "").slice(0, 10)) return SAKRA_OHNE_TAG;
  return "";
}

// ------------------------------------------------------------
//  LES LIGNES DE L'ÉCRAN.
// ------------------------------------------------------------
const OHNE_BAUSTELLE = "__ohne_baustelle__";

/** Le nom du chantier d'un Zeitbefund — `null` quand il n'y en a pas (une
 *  absence sans Schicht n'appartient à aucun chantier, et lui en inventer un
 *  la rangerait sous un chantier qui ne l'a jamais vue). */
export const baustelleVon = (zb) => clean(zb && zb.plan && zb.plan.baustelle) || null;

/** Les Klärungen qui portent sur la case d'une ligne, ET les fils eux-mêmes —
 *  l'écran les MONTRE dans la case, il n'en ouvre pas une seconde copie : le
 *  fil vit dans `modules/ln/klaerung.js` et une seconde version divergerait.
 *
 *  Rend `null` quand la ligne n'a pas de Schicht (aucun fil n'y est possible)
 *  — `null`, et non `{ anzahl: 0 }`, qui se lirait « on a regardé, il n'y en
 *  a pas ».
 *
 *  « OUVERT » EST UN MOT DU MODULE, PAS UNE DEVINETTE : `klaerung.js` ne
 *  connaît que trois statuts, `offen`, `beantwortet` et `abgeschlossen`. Les
 *  compter « par la négative » (tout ce qui n'est pas répondu) ferait entrer
 *  les fils CLOS dans le compte des questions en attente. */
function klaerungFuer(kl, ort) {
  if (!kl || !ort || ort.weekTag == null || ort.bi == null || ort.d == null) return null;
  // Les index voyagent tantôt en nombre, tantôt en chaîne (PraesenzKontrolle
  // compare déjà `+k.ref.bi === +bi` pour cette raison). On les ramène au même
  // type AVANT de composer la clé : « 0 » et 0 désignent le même Kasten.
  const norm = (r) => refKey({ weekTag: r.weekTag, bi: Number(r.bi), tag: Number(r.tag) });
  const k = norm({ weekTag: ort.weekTag, bi: ort.bi, tag: ort.d });
  const treffer = kl.filter((x) => x && x.ref && norm(x.ref) === k);
  return {
    anzahl: treffer.length,
    offen: treffer.filter((x) => clean(x.status) === "offen").length,
    fils: treffer.map((x) => ({ id: x.id, status: clean(x.status) || null,
      frage: clean(x.frage) || null, von: clean(x.von) || null,
      antwort: clean(x.antwort) || null, antwortVon: clean(x.antwortVon) || null })),
  };
}

/** Les canaux qui ont écrit sur cette journée, sans doublon et dans l'ordre
 *  des six canaux de la clause 226. Une liste VIDE dit « aucune valeur n'a
 *  encore de provenance », ce qui est un fait mesuré ; elle ne dit pas que
 *  la journée est vide. */
function kanaeleVon(zb) {
  const vus = [];
  for (const q of [zb.praesenz && zb.praesenz.quelle, zb.ist && zb.ist.quelle,
    zb.durchfuehrung && zb.durchfuehrung.quelle, zb.abwesenheit && zb.abwesenheit.quelle]) {
    const k = q && clean(q.kanal);
    if (k && KANAELE.includes(k) && !vus.includes(k)) vus.push(k);
  }
  return KANAELE.filter((k) => vus.includes(k));
}

/**
 *  Les lignes que la grille montre, une par personne et par journée.
 *
 *  @param zeitbefunde la liste de Z1 (`zeitbefundAus`). `null` = pas lue.
 *  @param klaerungen  la liste des fils (`klaerungRepository.liste`). `null` = pas lue.
 *  @param sicht       l'une des quatre portes.
 *  @param heute       le jour ISO du jour, pour la vue `sakra`.
 *  @param eigenesTeam le chantier du Sakra.
 *  @returns {?object[]} `null` quand la lecture n'a pas eu lieu.
 */
export function zeilenAus({ zeitbefunde = null, klaerungen = null,
  sicht = "durchfuehrung", heute = "", eigenesTeam = "", saetzeCent = null } = {}) {
  if (zeitbefunde == null) return null;
  const regel = sichtRegel(sicht);
  const kl = Array.isArray(klaerungen) ? klaerungen : null;
  const heuteIso = String(heute || "").slice(0, 10);
  const team = namensSchluessel(clean(eigenesTeam));
  // La vue du Sakra ne montre rien tant qu'on ne sait pas de quel team ni de
  // quel jour il s'agit : le silence vaut mieux que la journée d'un autre.
  if (sichtHindernis({ sicht, heute, eigenesTeam })) return [];

  const out = [];
  for (const zb of zeitbefunde) {
    if (!zb || !zb.id) continue;
    const bau = baustelleVon(zb);
    if (regel.nurEigenesTeam && (!bau || namensSchluessel(bau) !== team)) continue;
    if (regel.nurHeute && zb.tag !== heuteIso) continue;

    const plan = zb.plan || null;
    const ist = zb.ist || null;
    const abw = (plan && ist)
      ? (istTagVon(zb) !== (zb.tag || null) ? abweichungAmGelebtenTag(zb)   // audit 11.11 : une Ist décalée après minuit se compte à SON jour (nuit du changement d'heure)
        : istAbweichung({ plan: { von: plan.von, bis: plan.bis }, ist: { von: ist.von, bis: ist.bis }, datum: zb.tag || null }))
      : null;
    const pm = praesenzMeta(zb.praesenz && zb.praesenz.status);
    const dm = durchMeta((zb.durchfuehrung && zb.durchfuehrung.status) || "offen");
    out.push({
      id: zb.id,
      sid: zb.sid || null,
      tag: zb.tag || null,
      person: { name: clean(zb.person && zb.person.name),
        maId: (zb.person && zb.person.maId) || null },
      baustelle: bau,
      gruppe: bau ? namensSchluessel(bau) : OHNE_BAUSTELLE,
      // Le Kasten-jour : l'unité des gestes en masse, et la seule qui ait un
      // sens pour « tous présents » (une équipe, un jour, un chantier).
      kasten: (zb.ort && zb.ort.weekTag != null)
        ? `${zb.ort.weekTag}|${zb.ort.bi}|${zb.ort.d}` : null,
      ort: zb.ort || null,
      plan,
      // Clause 311 : la même personne une seconde fois sur la Schicht ; la
      // fonction de la ligne fondue reste nommée sur la ligne qui fait foi.
      weitereFunktionen: Array.isArray(zb.weitereFunktionen) ? zb.weitereFunktionen : [],
      versprechen: zb.versprechen || null,
      ist,
      abweichung: abw,
      praesenz: { status: (zb.praesenz && zb.praesenz.status) || "offen",
        grund: (zb.praesenz && zb.praesenz.grund) || null,
        chip: pm.chip, wort: pm.wort,
        // La provenance ENTIÈRE, pas seulement son canal : c'est elle que
        // l'historique de la case montre (qui, quand, par quel canal).
        quelle: (zb.praesenz && zb.praesenz.quelle) || null,
        kanal: (zb.praesenz && zb.praesenz.quelle && zb.praesenz.quelle.kanal) || null },
      durchfuehrung: { status: (zb.durchfuehrung && zb.durchfuehrung.status) || "offen",
        grundId: (zb.durchfuehrung && zb.durchfuehrung.grundId) || null,
        chip: dm.chip, label: dm.label,
        quelle: (zb.durchfuehrung && zb.durchfuehrung.quelle) || null,
        kanal: (zb.durchfuehrung && zb.durchfuehrung.quelle
          && zb.durchfuehrung.quelle.kanal) || null },
      abwesenheit: zb.abwesenheit || null,
      // 30.09.2026 · UPDATE 16 (clauses 222 et 223) — LA DOUBLE VALEUR.
      // Ce que le système propose, ce que le Lohn-Manager décompte, et
      // l'écart entre les deux. L'écran ne recalcule rien : il met en page.
      // Sans taux connu, `abweichung.euroCent` vaut `null` et la case écrit
      // « unbekannt » — jamais « 0,00 € », qui se lirait « ça ne coûte rien ».
      doppel: doppelwert(zb, { satzCentProStunde: satzFuer(saetzeCent, zb) }),
      ...(zb.abrechnungNurFuerEine ? { abrechnungNurFuerEine: true } : {}),   // zeitbefund:abrechnung_homonym_1224
      korrekturen: Array.isArray(zb.korrekturen) ? zb.korrekturen : [],
      fehlt: wasFehlt(zb),
      // A2-TERRAIN 1223 — une Schicht à venir n'est pas « à saisir » : ni présence, ni heures, ni constat n'existent encore
      // (les portes les refusent, P022-1). La clôture du mois garde sa propre question (`abschlussHindernis`).
      zukunft: tagInDerZukunft(zb.tag, heuteIso),
      klaerung: kl == null ? null : klaerungFuer(kl, zb.ort),
      klaerungUnbekannt: kl == null,
      kanaele: kanaeleVon(zb),
    });
  }
  // AUDIT 10.11.2026 · LOHN m2 — le Grund « unter 8 h » se jugeait Schicht par Schicht : un jour 5 h + 4 h dont une
  // Schicht était décomptée à 4 h exigeait un motif, alors que le JOUR fait 9 h et n'ouvre aucun plancher
  // (`mindestJeTag` somme le jour). Chaque ligne porte les minutes retenues des AUTRES lignes du même homme ce jour-là.
  const tagKey = (r) => `${r.tag}|${r.person.maId || namensSchluessel(r.person.name)}`;
  const minutenVonZeile = (r) => +((r.doppel && r.doppel.massgeblich && r.doppel.massgeblich.minuten) || 0) || 0;
  const tagSumme = new Map();
  for (const r of out) tagSumme.set(tagKey(r), (tagSumme.get(tagKey(r)) || 0) + minutenVonZeile(r));
  for (const r of out) r.andereMinutenTag = (tagSumme.get(tagKey(r)) || 0) - minutenVonZeile(r);
  return out;
}

// ------------------------------------------------------------
//  LES FILTRES.
//
//  Quatre marques et trois valeurs, exactement celles que la mission nomme.
//  Les marques se CUMULENT (et non s'additionnent) : deux marques actives
//  rendent les lignes qui portent les deux. C'est le seul cumul prévisible —
//  un « ou » ferait grossir la liste quand on croit la resserrer — et l'écran
//  le dit en montrant, sur chaque marque, ce qu'elle retiendrait SEULE.
// ------------------------------------------------------------
export const FILTER_MARKEN = [
  { id: "vor_abschluss", label: "Vor dem Abschluss zu erfassen" },
  { id: "ohne_befund", label: "Abwesend ohne Befund" },
  { id: "abweichung", label: "Abweichung Ist zum Plan" },
  { id: "klaerung", label: "In Klärung" },
];
export const FILTER_MARKE_IDS = FILTER_MARKEN.map((f) => f.id);

const MARKE_PRUEFUNG = {
  // « à saisir avant la clôture » : tout ce que `wasFehlt` nomme.
  vor_abschluss: (z) => !z.zukunft && z.fehlt.length > 0,
  // « absents sans constat » : la règle S05 — une absence sans motif n'est
  //   pas un constat. Elle se lit ici sur la ligne, pas dans un bouton.
  ohne_befund: (z) => z.praesenz.status === "abwesend" && !clean(z.praesenz.grund),
  // « écarts » : une différence MESURÉE et non nulle. `null` (une des quatre
  //   heures manque) n'est pas un écart : c'est un inconnu (P4).
  abweichung: (z) => !!(z.abweichung && z.abweichung.minuten !== 0),
  // « en Klärung » : un fil OUVERT. Une ligne dont la liste n'a pas été lue
  //   ne compte pas — on ne range pas un inconnu du côté du « non ».
  klaerung: (z) => !!(z.klaerung && z.klaerung.offen > 0),
};

/** Les lignes qui passent les filtres. `null` entre, `null` sort. */
export function filtern(zeilen, { marken = [], baustelle = "", person = "", kanal = "" } = {}) {
  if (zeilen == null) return null;
  const m = (Array.isArray(marken) ? marken : []).filter((x) => MARKE_PRUEFUNG[x]);
  const b = namensSchluessel(clean(baustelle));
  const p = namensSchluessel(clean(person));
  const k = clean(kanal);
  return zeilen.filter((z) => {
    for (const x of m) if (!MARKE_PRUEFUNG[x](z)) return false;
    if (b && namensSchluessel(z.baustelle || "") !== b) return false;
    if (p && namensSchluessel(z.person.name) !== p) return false;
    if (k && !z.kanaele.includes(k)) return false;
    return true;
  });
}

/** Ce que chaque marque retiendrait SEULE, plus le total. `null` entre,
 *  `null` sort — un compteur à zéro sur une lecture refusée serait un
 *  mensonge tranquille. */
export function zaehler(zeilen) {
  if (zeilen == null) return null;
  const out = { gesamt: zeilen.length };
  for (const f of FILTER_MARKEN) out[f.id] = zeilen.filter(MARKE_PRUEFUNG[f.id]).length;
  return out;
}

/** Les valeurs proposées aux trois listes déroulantes, tirées des lignes
 *  elles-mêmes : on ne propose jamais un chantier qui n'est pas à l'écran. */
export function filterWerte(zeilen) {
  if (zeilen == null) return null;
  const bau = [], pers = [], kan = [];
  for (const z of zeilen) {
    if (z.baustelle && !bau.includes(z.baustelle)) bau.push(z.baustelle);
    if (z.person.name && !pers.includes(z.person.name)) pers.push(z.person.name);
    for (const k of z.kanaele) if (!kan.includes(k)) kan.push(k);
  }
  const abc = (a, b) => a.localeCompare(b);
  return { baustellen: bau.sort(abc), personen: pers.sort(abc),
    kanaele: KANAELE.filter((k) => kan.includes(k)) };
}

// ------------------------------------------------------------
//  LES GROUPES : PAR CHANTIER, PUIS PAR KASTEN-JOUR.
//
//  Le Kasten-jour est l'unité des gestes en masse. Les journées SANS Schicht
//  (les absences) n'en ont pas : elles se rangent dans un groupe nommé, et
//  aucun geste de Kasten ne leur est proposé — elles n'ont pas de case où
//  l'écrire.
// ------------------------------------------------------------
export function gruppieren(zeilen) {
  if (zeilen == null) return null;
  const gruppen = new Map();
  for (const z of zeilen) {
    if (!gruppen.has(z.gruppe)) {
      gruppen.set(z.gruppe, { id: z.gruppe, baustelle: z.baustelle,
        ohneBaustelle: z.gruppe === OHNE_BAUSTELLE, kaesten: new Map(), zeilen: [] });
    }
    const g = gruppen.get(z.gruppe);
    g.zeilen.push(z);
    const kid = z.kasten || `${z.gruppe}|ohne-schicht`;
    if (!g.kaesten.has(kid)) {
      g.kaesten.set(kid, { id: kid, kasten: z.kasten, tag: z.tag,
        baustelle: z.baustelle, ort: z.ort, zeilen: [] });
    }
    g.kaesten.get(kid).zeilen.push(z);
  }
  return [...gruppen.values()].map((g) => ({
    ...g,
    kaesten: [...g.kaesten.values()].sort((a, b) => String(a.tag || "").localeCompare(String(b.tag || ""))),
    offen: g.zeilen.filter(MARKE_PRUEFUNG.vor_abschluss).length,
  })).sort((a, b) => {
    if (a.ohneBaustelle !== b.ohneBaustelle) return a.ohneBaustelle ? 1 : -1;
    return String(a.baustelle || "").localeCompare(String(b.baustelle || ""));
  });
}

/** Les lignes de la grille, à plat et dans l'ordre où l'œil les parcourt —
 *  c'est cet ordre-là que les flèches du clavier suivent. */
export function flachAusGruppen(gruppen) {
  if (gruppen == null) return null;
  const out = [];
  for (const g of gruppen) for (const k of g.kaesten) for (const z of k.zeilen) out.push(z);
  return out;
}

// ------------------------------------------------------------
//  LES GESTES EN MASSE — CE QU'ILS VONT VRAIMENT ÉCRIRE.
//
//  Chacun rend DEUX listes : les ordres à passer, et ce qui est SAUTÉ avec
//  son motif. Rien ne tombe en silence ([[le-garde-fou-qui-cache-le-manque]]),
//  et l'écran montre les deux avant de demander la confirmation.
//
//  Aucune de ces fonctions n'écrit : elles préparent. C'est le repository de
//  Z1 qui tient les droits, le mois clos et la trace — ces trois-là ne se
//  recopient pas dans un écran (S-072).
// ------------------------------------------------------------
export const SPRUNG_SCHON_QUALIFIZIERT = "schon qualifiziert — ein Sammelklick hebt das nicht auf";
export const SPRUNG_OHNE_SCHICHT = "ohne Schicht — es gibt keine Kastenzelle";
export const SPRUNG_OHNE_PLANZEIT = "ohne Planzeit — es gibt nichts zu übernehmen";
export const SPRUNG_SCHON_ERFASST = "schon erfasst — der Plan überschreibt keine Messung";
export const SPRUNG_SCHON_BEFUNDET = "schon befundet — ein Sammelklick hebt das nicht auf";

/** « Tous présents pour ce Kasten ». Ne touche QUE les lignes encore `offen` :
 *  une absence déjà qualifiée ne se retourne pas d'un clic de masse, elle se
 *  reprend ligne par ligne, avec son motif. */
export function kastenAnwesendAuftrag(kasten, { akteur = null, rolle = null,
  kanal = "einsatzleiter", heute = null } = {}) {
  const auftraege = [], uebersprungen = [];
  for (const z of (kasten && kasten.zeilen) || []) {
    if (!z.ort) { uebersprungen.push({ name: z.person.name, grund: SPRUNG_OHNE_SCHICHT }); continue; } if (tagInDerZukunft(z.tag, heute)) { uebersprungen.push({ name: z.person.name, grund: BEFUND_IN_DER_ZUKUNFT }); continue; }   // P022-1 : le geste de masse NOMME la ligne future au lieu de buter sur la porte
    if (z.praesenz.status !== "offen") {
      uebersprungen.push({ name: z.person.name, grund: SPRUNG_SCHON_QUALIFIZIERT }); continue;
    }
    auftraege.push({ sid: z.sid, tag: z.tag, person: z.person, ort: z.ort,
      status: "anwesend", grund: "", akteur, rolle, kanal, erwartet: "offen" });   // REV-ZB-19 : « offen » à l'écran — une ligne qualifiée entre-temps est laissée telle quelle
  }
  return { auftraege, uebersprungen };
}

/** « Heures du plan reprises comme réel ». Les entrées partent en UN SEUL
 *  appel à `kastenNachPlan`, qui porte la confirmation explicite et le canal
 *  `nach_plan` : ce geste-là ne se fait jamais ligne par ligne en douce. */
export function kastenNachPlanAuftrag(kasten) {
  const eintraege = [], uebersprungen = [];
  for (const z of (kasten && kasten.zeilen) || []) {
    if (!z.ort) { uebersprungen.push({ name: z.person.name, grund: SPRUNG_OHNE_SCHICHT }); continue; }
    if (!z.plan || !clean(z.plan.von) || !clean(z.plan.bis)) {
      uebersprungen.push({ name: z.person.name, grund: SPRUNG_OHNE_PLANZEIT }); continue;
    }
    if (z.ist && (clean(z.ist.von) || clean(z.ist.bis))) {
      uebersprungen.push({ name: z.person.name, grund: SPRUNG_SCHON_ERFASST }); continue;
    }
    eintraege.push({ sid: z.sid, tag: z.tag, person: z.person, ort: z.ort,
      von: z.plan.von, bis: z.plan.bis,
      planNetto: z.plan.netto == null ? null : z.plan.netto });
  }
  return { eintraege, uebersprungen };
}

/** 08.10.2026 · Lot H4 (473, 517), recette U-ZE-05 : « avec motif, seules les heures posées
 *  "nach Plan" partent, la mesure saisie reste et son nom apparaît dans les sautées ». Le retrait
 *  ne reçoit que ce que le geste a POSÉ (la pile de la session) : une mesure que le geste avait
 *  sautée n'y entrait pas, et l'écran disait « Zurückgenommen. » sans la nommer. Les lignes que
 *  le geste n'a pas touchées voyagent donc avec la pile, et se disent au retrait, à côté de celles
 *  que la porte sœur a sautées. Un nom ne se dit qu'une fois ; le motif de la porte l'emporte. */
export function ruecknahmeUebersprungen(vonDerTuer = [], unberuehrt = []) {
  const out = [], gesehen = new Set();
  for (const u of [...(Array.isArray(vonDerTuer) ? vonDerTuer : []), ...(Array.isArray(unberuehrt) ? unberuehrt : [])]) {
    const name = clean(u && u.name);
    if (!name || gesehen.has(name)) continue;
    gesehen.add(name);
    out.push({ name, grund: clean(u.grund) || "" });
  }
  return out;
}

/** « Durchführung d'un Kasten entier ». Une ligne déjà constatée n'est pas
 *  réécrite : le constat commande la paie, et le reposer en masse effacerait
 *  un « nicht durchgeführt » motivé. */
export function kastenDurchfuehrungAuftrag(kasten, { status = "durchgefuehrt",
  grundId = null, notiz = null, akteur = null, rolle = null,
  kanal = "einsatzleiter", baustelle = null, datumLabel = null, heute = null } = {}) {
  const auftraege = [], uebersprungen = [];
  for (const z of (kasten && kasten.zeilen) || []) {
    if (!z.ort) { uebersprungen.push({ name: z.person.name, grund: SPRUNG_OHNE_SCHICHT }); continue; } if (status === "durchgefuehrt" && tagInDerZukunft(z.tag, heute)) { uebersprungen.push({ name: z.person.name, grund: BEFUND_IN_DER_ZUKUNFT }); continue; }   // P022-1
    if (z.durchfuehrung.status !== "offen") {
      uebersprungen.push({ name: z.person.name, grund: SPRUNG_SCHON_BEFUNDET }); continue;
    }
    auftraege.push({ sid: z.sid, tag: z.tag, person: z.person, ort: z.ort,
      schichtDatum: z.tag, status, grundId, notiz, akteur, rolle, kanal,
      baustelle: baustelle || z.baustelle, datumLabel, maId: z.person.maId, erwartet: "offen" });   // REV-ZB-19
  }
  return { auftraege, uebersprungen };
}

// ------------------------------------------------------------
//  LA CLÔTURE DU MOIS — ELLE REFUSE EN NOMMANT.
//
//  §5.2 : « une Ampel qui dit rouge sans dire pourquoi ne fait que déplacer
//  la question ». Les noms viennent de `offeneNamen` (Z1), la règle vit là-bas
//  et pas ici.
// ------------------------------------------------------------
// 01.10.2026 · clause 311, constat ③ (validé par la fenêtre 1) — UNE PORTE
// QUI NE FAIT PAS DIT OÙ CELA SE FAIT. « Ohne Ziel eingebunden » disait vrai
// et ne servait à personne : celui qui cherchait la clôture ne savait pas où
// aller. Trois portes sur cinq ne ferment ni n'exportent ; leur bouton nomme
// maintenant l'endroit (le Lohn-Monat, le LN-Management), en clair.
export const ABSCHLUSS_OHNE_ZIEL =
  "Der Monat wird im Lohn-Monat abgeschlossen.";
export const EXPORT_WO = {
  nachweis: "Der Nachweis wird im Lohn-Monat übergeben.",
  lnw: "Die LNW-Vorbereitung liegt im LN-Management.",
};
/** Ce que le bouton d'export dit quand cette porte ne remet pas `ziel` :
 *  "" quand elle le remet. `ziele` = ce que l'hôte accepte (`null` = tout ce
 *  qu'`onExport` reçoit). Sans `onExport`, rien n'est remis. */
export function exportWo({ ziel = "", hatExport = false, ziele = null } = {}) {
  const angenommen = hatExport && (!Array.isArray(ziele) || ziele.includes(ziel));
  return angenommen ? "" : (EXPORT_WO[ziel] || EXPORT_WO.nachweis);
}
export const ABSCHLUSS_OHNE_MONAT =
  "Ohne Monat gibt es nichts abzuschließen — den Monat wählen.";
export const ABSCHLUSS_UNGEMESSEN =
  "Noch nicht gemessen — es gibt nichts abzuschließen.";
export const ABSCHLUSS_NOCH_OFFEN = "Noch offen";
export const ABSCHLUSS_OHNE_RECHT = "Dieses Profil darf hier nicht schreiben";

/**
 *  LE REFUS DE LA CLÔTURE, EN UN SEUL ENDROIT ET EN QUATRE CAUSES DISTINCTES.
 *
 *  Il vit ici et pas dans le JSX pour une raison qui a déjà coûté : un `title`
 *  écrit en ligne porte la moitié d'une règle, le `disabled` d'à côté en porte
 *  l'autre, et les deux divergent au premier correctif — c'est ainsi qu'on
 *  obtient un bouton grisé qui ne dit rien, ou un bouton vif qui refuse.
 *  Une seule expression rend LE MOTIF ; le bouton se désactive s'il y en a un,
 *  et l'affiche. Rendre "" veut dire « rien ne s'y oppose ».
 *
 *  Les quatre causes ne se confondent pas : pas de destination, pas de droit,
 *  pas de mois, rien de mesuré — et, en dernier, les personnes qui restent.
 *
 *  IL REND UNE CLÉ ET DES NOMS À CÔTÉ, jamais une phrase déjà composée : une
 *  clé qui porte un compte ou un nom ne se retrouve dans aucun dictionnaire
 *  (S74, 05.09), et le refus resterait allemand pour quatre lecteurs sur cinq.
 *  C'est l'écran qui traduit la clé puis accroche les noms.
 *
 *  @returns {{grund:string, namen:string[]}} — `grund: ""` veut dire « rien ne
 *      s'y oppose », et c'est la seule valeur qui ouvre le bouton.
 */
export function abschlussSperrGrund({ hatZiel = false, darf = false, refus = "",
  monat = "", hindernis = null } = {}) {
  const nu = (grund) => ({ grund, namen: [] });
  if (!hatZiel) return nu(ABSCHLUSS_OHNE_ZIEL);
  if (!darf) return nu(clean(refus) || ABSCHLUSS_OHNE_RECHT);
  if (!/^\d{4}-\d{2}$/.test(String(monat || "").slice(0, 7))) return nu(ABSCHLUSS_OHNE_MONAT);
  if (!hindernis) return nu(ABSCHLUSS_UNGEMESSEN);
  if (!hindernis.erlaubt) return { grund: ABSCHLUSS_NOCH_OFFEN, namen: hindernis.namen };
  return nu("");
}

export function abschlussHindernis({ zeitbefunde = null, monat = "" } = {}) {
  if (zeitbefunde == null) return null;
  const m = String(monat || "").slice(0, 7);
  const imMonat = m
    ? zeitbefunde.filter((z) => z && String(z.tag || "").slice(0, 7) === m)
    : zeitbefunde;
  const namen = offeneNamen(imMonat);
  return { monat: m || null, erlaubt: namen.length === 0, namen,
    anzahl: imMonat.filter((z) => wasFehlt(z).length > 0).length };
}

// ------------------------------------------------------------
//  LE CLAVIER — FLÈCHES, ENTRÉE, ÉCHAP.
//
//  Trois colonnes se saisissent : la présence, les heures, le constat. Les
//  flèches horizontales restent DANS la ligne et butent aux bords : sauter à
//  la ligne suivante en fin de ligne ferait perdre la personne qu'on avait
//  sous les yeux. Les flèches verticales suivent l'ordre où l'œil lit.
//
//  Tout est rendu en NOM D'INTENTION (`gehe`, `oeffnen`, `schliessen`), jamais
//  en effet : l'écran décide quoi en faire, le banc mesure l'intention.
// ------------------------------------------------------------
export const SPALTEN = ["praesenz", "ist", "durchfuehrung"];
export const zellId = (zeileId, spalte) => `${zeileId}::${spalte}`;
export function zellTeile(id) {
  const s = String(id || "");
  const i = s.lastIndexOf("::");
  if (i < 0) return null;
  const spalte = s.slice(i + 2);
  return SPALTEN.includes(spalte) ? { zeileId: s.slice(0, i), spalte } : null;
}

export function tastenZiel({ zeilen = [], aktuell = "", taste = "" } = {}) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const t = String(taste || "");
  if (t === "Escape") return { art: "schliessen" };
  if (!liste.length) return null;
  const teile = zellTeile(aktuell);
  // Sans case active, la première flèche pose le regard sur la première case.
  if (!teile) {
    return (t === "ArrowDown" || t === "ArrowUp" || t === "ArrowRight" || t === "ArrowLeft")
      ? { art: "gehe", ziel: zellId(liste[0].id, SPALTEN[0]) }
      : null;
  }
  const li = liste.findIndex((z) => z.id === teile.zeileId);
  if (li < 0) return null;
  const si = SPALTEN.indexOf(teile.spalte);
  if (t === "Enter") return { art: "oeffnen", ziel: aktuell, zeileId: teile.zeileId, spalte: teile.spalte };
  if (t === "ArrowDown" && li < liste.length - 1)
    return { art: "gehe", ziel: zellId(liste[li + 1].id, teile.spalte) };
  if (t === "ArrowUp" && li > 0)
    return { art: "gehe", ziel: zellId(liste[li - 1].id, teile.spalte) };
  if (t === "ArrowRight" && si < SPALTEN.length - 1)
    return { art: "gehe", ziel: zellId(teile.zeileId, SPALTEN[si + 1]) };
  if (t === "ArrowLeft" && si > 0)
    return { art: "gehe", ziel: zellId(teile.zeileId, SPALTEN[si - 1]) };
  if (t === "Home") return { art: "gehe", ziel: zellId(teile.zeileId, SPALTEN[0]) };
  if (t === "End") return { art: "gehe", ziel: zellId(teile.zeileId, SPALTEN[SPALTEN.length - 1]) };
  return null;
}

// ------------------------------------------------------------
//  L'HISTORIQUE D'UNE CASE.
//
//  Ce qu'une journée porte de son passé : la provenance de chacune de ses
//  quatre valeurs, ses corrections, et les lignes de Verlauf qui la nomment.
//  Les lignes de journal arrivent LUES (le fichier reste pur) ; `null` dit
//  qu'elles n'ont pas été lues, et l'écran l'écrit ainsi.
// ------------------------------------------------------------
export function historieVon(zeile, verlauf = null) {
  if (!zeile) return null;
  // Le fil de Klärung est MONTRÉ ici, tel que le module le porte — jamais
  // recopié : `klaerung.js` reste la seule autorité sur son état et sur ses
  // écritures (clause 226, « référence au fil […], jamais une copie »).
  const klaerung = zeile.klaerung || null;
  const quellen = [];
  const poser = (feld, q) => { if (q && q.kanal) quellen.push({ feld, ...q }); };
  poser("praesenz", zeile.praesenz.quelle);
  poser("ist", zeile.ist && zeile.ist.quelle ? zeile.ist.quelle : null);
  poser("durchfuehrung", zeile.durchfuehrung.quelle);
  poser("abwesenheit", zeile.abwesenheit && zeile.abwesenheit.quelle
    ? zeile.abwesenheit.quelle : null);
  const eintraege = verlauf == null
    ? null
    : verlauf.filter((e) => e && e.ref && e.ref.id === zeile.id)
      .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
  return { quellen, korrekturen: zeile.korrekturen, verlauf: eintraege,
    verlaufUnbekannt: verlauf == null,
    klaerung, klaerungUnbekannt: !!zeile.klaerungUnbekannt };
}

// ------------------------------------------------------------
//  LES DEUX SORTIES — LE NACHWEIS (update 10) ET LA LNW-VORBEREITUNG
//  (update 5).
//
//  Elles ne fabriquent AUCUNE valeur : elles reposent la journée dans la
//  forme que chaque lecteur attend déjà, et NOMMENT ce qui manque. Un
//  Nachweis qui recevrait des zéros à la place d'inconnus serait faux, et
//  personne ne le verrait.
// ------------------------------------------------------------
export const LNW_OHNE_IST = "Keine Ist-Zeit erfasst — der Nachweis nimmt die Planzeit";
export const LNW_NICHT_FREIGEGEBEN =
  "Ist-Zeit erfasst, aber nicht freigegeben — der Nachweis nimmt die Planzeit";

/** La carte `ist` que `lnwZeile` lit par `ist[e.id]` (lib/lnw.js), plus ce
 *  qui reste ouvert, nommé. La clé et la forme viennent de l'adaptateur de
 *  Z1 : ce fichier n'en écrit aucune. */
export function fuerLnwVorbereitung(zeitbefunde) {
  if (zeitbefunde == null) return null;
  const ist = {}, offen = [], nichtFreigegeben = [];
  for (const zb of zeitbefunde) {
    if (!zb) continue;
    const spiegel = zurueckInAlteSchluessel(zb);
    const k = spiegel.ist && spiegel.ist.schluessel;
    if (!k) continue;                       // journée sans Schicht : rien à rendre ici
    const name = clean(zb.person && zb.person.name);
    const wert = spiegel.ist.wert;
    if (!wert) { offen.push({ name, tag: zb.tag, grund: LNW_OHNE_IST }); continue; }
    ist[k] = wert;
    // `istEinsatz` (lib/lohn.js) ne prend le réel que sur `st === "ok"`. Sans
    // cette marque, la ligne retombe sur le PLAN — silencieusement. On le dit.
    if (clean(wert.st) !== "ok")
      nichtFreigegeben.push({ name, tag: zb.tag, grund: LNW_NICHT_FREIGEGEBEN });
  }
  return { ist, offen, nichtFreigegeben };
}

/** Ce que le Nachweis du mois reçoit : par personne, ses journées mesurées et
 *  ce qui lui manque encore. La carte `ist` voyage avec, pour que le Nachweis
 *  passe par `istEinsatz` comme il le fait déjà. */
export function fuerNachweis(zeitbefunde, { monat = "" } = {}) {
  if (zeitbefunde == null) return null;
  const m = String(monat || "").slice(0, 7);
  const proPerson = new Map();
  const ist = {};
  for (const zb of zeitbefunde) {
    if (!zb) continue;
    const tag = String(zb.tag || "").slice(0, 10);
    if (m && tag.slice(0, 7) !== m) continue;
    const name = clean(zb.person && zb.person.name);
    if (!name) continue;
    const schl = namensSchluessel(name);
    if (!proPerson.has(schl))
      proPerson.set(schl, { name, maId: (zb.person && zb.person.maId) || null,
        tage: [], fehlt: [] });
    const p = proPerson.get(schl);
    if (!p.maId && zb.person && zb.person.maId) p.maId = zb.person.maId;
    p.tage.push({ tag: tag || null, sid: zb.sid || null,
      praesenz: (zb.praesenz && zb.praesenz.status) || "offen",
      grund: (zb.praesenz && zb.praesenz.grund) || null,
      ist: zb.ist ? { von: zb.ist.von, bis: zb.ist.bis, pause: zb.ist.pause } : null,
      durchfuehrung: (zb.durchfuehrung && zb.durchfuehrung.status) || "offen",
      abwesenheit: zb.abwesenheit ? zb.abwesenheit.art : null });
    const fehlt = wasFehlt(zb);
    if (fehlt.length) p.fehlt.push({ tag: tag || null, was: fehlt });
    const spiegel = zurueckInAlteSchluessel(zb);
    if (spiegel.ist && spiegel.ist.schluessel && spiegel.ist.wert)
      ist[spiegel.ist.schluessel] = spiegel.ist.wert;
  }
  const personen = [...proPerson.values()].sort((a, b) => a.name.localeCompare(b.name));
  return { monat: m || null, personen, ist,
    vollstaendig: personen.every((p) => p.fehlt.length === 0) };
}

// ------------------------------------------------------------
//  R3.3 — LA PERSONNE D'UNE ABSENCE SAISIE À LA VOLÉE.
//
//  « anna meier; Urlaub; … » décomptait le congé et payait l'Urlaub (les deux
//  lisent par `gleicherName`), mais le Wochenplan, qui lit par la graphie,
//  la croyait disponible. Le nom saisi se résout donc sur la fiche : la
//  graphie de la fiche et son identifiant partent à la porte. Un nom qu'aucune
//  fiche ne porte est refusé et nommé — quand les Stammdaten sont là.
// ------------------------------------------------------------
export const ABWESENHEIT_PERSON_UNBEKANNT = "Kein Mitarbeiter mit diesem Namen in den Stammdaten";
export const ABWESENHEIT_PERSON_MEHRERE = "Mehrere Mitarbeiter mit diesem Namen — gib statt des Namens die Personalnummer ein";
export function abwesenheitPerson(sd, eingabe) {
  const name = clean(eingabe);
  if (!name) return { name: "", maId: null, fehler: "" };
  const liste = (sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : [];
  if (!liste.length) return { name, maId: null, fehler: "" };
  const treffer = liste.filter((x) => x && gleicherName(x.name, name));
  if (new Set(treffer.map((x) => x.id)).size > 1) return { name, maId: null, fehler: ABWESENHEIT_PERSON_MEHRERE };   // jamais la première fiche d'office
  const m = treffer[0] || liste.find((x) => x && (clean(x.personalnr) === name || clean(x.datevPersonalnr) === name));
  if (!m) return { name, maId: null, fehler: ABWESENHEIT_PERSON_UNBEKANNT };
  return { name: clean(m.name), maId: m.id || null, fehler: "" };
}

/** rev-zeitbefund 1111 · ② — LA COURSE D'UN GESTE DE L'ÉCRAN (ex-`mitLauf` du
 *  composant, même corps). Un refus de la porte n'est PAS relancé : il est dit
 *  (`sage`, « err ») et le geste rend `null`. Conséquence que le formulaire du
 *  décompte ignorait : son `catch` ne voyait jamais rien, et il se vidait sur
 *  un refus. Un geste qui doit dire « écrit » rend donc `true`, et le
 *  formulaire ne se vide que sur ce `true`. */
export async function imLauf(fn, { setLaeuft = () => {}, sage = () => {} } = {}) {
  setLaeuft(true);
  try { return await fn(); }
  catch (e) { sage((e && e.message) || "Aktion fehlgeschlagen", "err"); return null; }
  finally { setLaeuft(false); }
}

/** rev-zeitbefund 1111 — LA QUESTION À POSER AVANT D'ENREGISTRER UNE IST-ZEIT,
 *  ou "" quand il n'y en a pas. Rien n'est refusé ici : l'écran demande, la
 *  personne confirme ou corrige (la saisie reste dans la ligne).
 *   · P092-2 : plus de IST_PLAUSIBEL_MAX_MINUTEN (seuil provisoire, décision
 *     de Proprietaire) — la porte exige alors `langBestaetigt` ;
 *   · TRANCHÉ (P062, délégation de Proprietaire du 10.11) : une Ist qui passe
 *     minuit alors que la Schicht du plan ne le fait pas (15:00 → 07:00 pour
 *     07:00–15:00) se fait confirmer — Beginn et Ende sont souvent inversés. */
export function istRueckfrage(plan, von, bis) {
  const brutto = istBruttoMinuten(von, bis);
  if (brutto == null) return "";
  const v = uhrzeitMinuten(von), b = uhrzeitMinuten(bis);
  const std = String(Math.round((brutto / 60) * 100) / 100).replace(".", ",");
  const pv = plan ? uhrzeitMinuten(plan.von) : null, pb = plan ? uhrzeitMinuten(plan.bis) : null;
  const planNacht = pv != null && pb != null && pb <= pv;
  if (b < v && pv != null && pb != null && !planNacht)
    return `Die Ist-Zeit geht über Mitternacht (${clean(von)} → ${clean(bis)} = ${std} Std.), die Schicht laut Plan nicht (${clean(plan.von)}–${clean(plan.bis)}). Beginn und Ende vertauscht? So speichern?`;
  if (brutto > IST_PLAUSIBEL_MAX_MINUTEN)
    return `${clean(von)} → ${clean(bis)} sind ${std} Std. — mehr als ${IST_PLAUSIBEL_MAX_MINUTEN / 60} Std. Wirklich so gearbeitet? So speichern?`;
  return "";
}
