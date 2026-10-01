// ============================================================
//  LE DÉCOMPTE DU LOHN-MANAGER — LA SECONDE VALEUR, ET SON ÉCART.
//  30.09.2026 · update 16 du concept (Wortlaut 219), clauses 222 et 223.
//
//  CE QUE WILFRID A DIT, MOT POUR MOT.
//   (222) « le lohn manager doit egalement avoir la possibilite de reajuster
//   les heures de tout le monde. il doitavoir ce que le systeme propose et ce
//   que lui il abrechnen aufinal..mais quand il s eloigne de ce que le systeme
//   propose..il doit pouvoir s expliquer sous l oeil attentif du
//   geschaftfuhrer , teamleiter et l admin »
//   (223) « parcek le lohnmanager peut avoir des infos sur le terrain qui ne
//   sont pas erfass par le systeme..pour quelque raison que ce soit il peut
//   ajouter ou retirer des heures,,aux mitarbeiter..mais ca doit etre streng
//   geregelt..il doit obligatoirement s expliquer.. »
//
//  DEUX VALEURS, ET UNE SEULE EST RÉÉCRITE.
//
//  La PROPOSITION est ce que le système sait : les heures réelles quand
//  quelqu'un les a saisies, le plan quand personne ne les a saisies, et RIEN
//  du tout quand ni l'un ni l'autre n'existe. Elle ne bouge jamais. Le
//  DÉCOMPTE est une couche au-dessus : l'auteur, l'heure, la version, le
//  motif, la pièce. C'est LUI qui commande la paie ; la proposition reste
//  lisible à côté, et l'écart entre les deux se lit en minutes et en euros.
//
//  POURQUOI CE FICHIER N'OUVRE PAS UN SECOND MAGASIN. Le Zeitbefund porte
//  déjà les corrections (clause 226, `korrekturen`) avec leur catégorie, leur
//  texte obligatoire et leur « gesehen ». Un décompte EST une correction, avec
//  des nombres en plus. Deux listes pour un seul fait divergeraient au premier
//  correctif — la leçon de `mutiereAnwesen` et de S-072. Ce fichier ne fait
//  donc que NOMMER, en logique pure, ce que la liste existante sait déjà
//  porter, et la porte du repository l'y écrit.
//
//  CE QU'IL NE FAIT PAS.
//   · Il n'invente aucun nombre. Sans taux connu, l'écart en euros vaut
//     `null` et se lit « unbekannt », jamais « 0,00 € ».
//   · Il ne dit pas « pas d'écart » quand il n'a pas pu mesurer. Une
//     proposition absente ET un décompte posé, c'est un écart ENTIER, pas un
//     écart nul : le Lohn-Manager paie une journée que le système ignorait
//     (motif « Einsatz nicht erfasst », le premier des quatre).
//   · Il ne juge aucun droit et ne lit aucun magasin. Les droits, le mois
//     clos, la trace, la cloche et le chemin de retour vivent dans la porte.
// ============================================================
import { clean } from "../../lib/format.js";
import { netMinutes } from "../../lib/lohn.js";
import { GESEHEN_ROLLEN, KORREKTUR_KATEGORIEN } from "./logic.js";

// ------------------------------------------------------------
//  ① LES QUATRE MOTIFS DE L'UPDATE 16.
//
//  Le concept les énumère et les ferme : « catégorie de motif (`Einsatz nicht
//  erfasst`, `Schicht vor Ort verlängert oder verkürzt`, `Fehler im Plan`,
//  `Sonstiges`) ». Ce sont les motifs du TERRAIN, et ils ne se confondent pas
//  avec ceux d'une correction de saisie (`tippfehler`, `falsche_person` …) :
//  un homme dont la Schicht s'est prolongée sur place n'a pas fait de faute
//  de frappe. Les trois premiers sont donc AJOUTÉS au catalogue commun de
//  `logic.js`, et `sonstiges`, qui y est déjà, est repris tel quel : un même
//  identifiant pour un même mot, jamais un doublon qui dirait la même chose.
// ------------------------------------------------------------
export const ABRECHNUNG_KATEGORIE_IDS = Object.freeze([
  "einsatz_nicht_erfasst",
  "schicht_vor_ort_geaendert",
  "fehler_im_plan",
  "sonstiges",
]);

/** Les quatre motifs, avec le libellé que le catalogue commun leur donne.
 *  La liste est DÉRIVÉE de `KORREKTUR_KATEGORIEN` et non recopiée : un
 *  libellé changé là-bas change ici, et un identifiant retiré là-bas casse
 *  le banc plutôt que de se taire. */
export const ABRECHNUNG_KATEGORIEN = Object.freeze(
  ABRECHNUNG_KATEGORIE_IDS
    .map((id) => KORREKTUR_KATEGORIEN.find((k) => k.id === id) || null)
    .filter(Boolean)
    .map((k) => Object.freeze({ id: k.id, label: k.label })),
);

export const abrechnungKategorieLabel = (id) =>
  (ABRECHNUNG_KATEGORIEN.find((k) => k.id === clean(id)) || { label: "" }).label;

// ------------------------------------------------------------
//  ② QUI CORRIGE, ET QUI REGARDE.
//
//  Le concept : « Corrigent : Lohnbuchhaltung, Geschäftsführung,
//  Administrator. » La garde de domaine (`torWache("zeitbefund")`) laisse
//  aussi entrer l'Einsatzleitung, le Teamleiter et le LN-Management : ils
//  saisissent des heures, ils ne décomptent pas une paie. Cette règle-ci
//  RESSERRE, elle n'élargit rien — un garde existant ne s'affaiblit jamais.
//
//  Et les trois qui REGARDENT sont exactement les trois de la clause 222 :
//  Geschäftsführung, Teamleiter, Administrator. Ce sont déjà ceux de
//  `GESEHEN_ROLLEN` (clause 226) ; on les importe au lieu de les réécrire.
// ------------------------------------------------------------
export const ABRECHNUNG_ROLLEN = Object.freeze(["lohn", "chefin", "master"]);
export const BLICK_ROLLEN = Object.freeze([...GESEHEN_ROLLEN]);

/** Les destinataires de la cloche, DÉRIVÉS des trois rôles et non réécrits :
 *  un quatrième nom tapé à la main ici enverrait la cloche à quelqu'un que la
 *  clause 222 n'a pas nommé, et personne ne s'en apercevrait. */
export const BLICK_ZIELE = Object.freeze(BLICK_ROLLEN.map((r) => "dispo:" + r));

export const ABRECHNUNG_FALSCHE_ROLLE =
  "Nur Lohnbuchhaltung, Geschäftsführung und Administrator rechnen Stunden ab";
export const ABRECHNUNG_OHNE_KATEGORIE =
  "Kategorie ist Pflicht — ohne sie lässt sich die Abweichung später nicht einordnen";
export const ABRECHNUNG_KATEGORIE_UNBEKANNT =
  "Diese Kategorie gehört nicht zu den vier Gründen der Lohn-Abrechnung";
export const ABRECHNUNG_OHNE_TEXT =
  "Text ist Pflicht — die Kategorie sagt was, der Text sagt den Fakt vom Einsatzort";
export const ABRECHNUNG_OHNE_MINUTEN =
  "Ohne abgerechnete Minuten gibt es nichts zu entscheiden";
export const ABRECHNUNG_MINUTEN_UNGUELTIG =
  "Abgerechnete Minuten müssen eine ganze Zahl zwischen 0 und 1440 sein";

/** Ce qui empêche ce profil de décompter — "" quand il le peut. */
export function abrechnungRolleFehler(rolle) {
  return ABRECHNUNG_ROLLEN.includes(clean(rolle).toLowerCase())
    ? "" : ABRECHNUNG_FALSCHE_ROLLE;
}

/** Ce qui empêche de poser le « gesehen » — "" quand ce profil le peut. */
export function blickRolleFehler(rolle) {
  return BLICK_ROLLEN.includes(clean(rolle).toLowerCase())
    ? "" : "Dieses Profil kann eine Korrektur nicht als gesehen markieren";
}

// ------------------------------------------------------------
//  ③ LES MINUTES, LUES SANS JAMAIS ÊTRE DEVINÉES.
//
//  `null` n'est pas zéro, et "" n'est pas zéro non plus. Un champ vide veut
//  dire « le Lohn-Manager n'a pas encore dit », un zéro veut dire « il retire
//  toutes les heures » — et la clause 223 lui en donne le droit. Les deux ne
//  se confondent jamais : c'est la moitié de cette fonction.
// ------------------------------------------------------------
export const MINUTEN_MAX = 1440;

export function minutenZahl(v) {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
  if (!Number.isFinite(n)) return null;
  if (!Number.isInteger(n)) return null;
  if (n < 0 || n > MINUTEN_MAX) return null;
  return n;
}

/** Ce qui empêche d'écrire un décompte — "" quand il est recevable.
 *  La garde du MOIS CLOS n'est pas ici : elle vit dans `korrekturPruefen`
 *  (durchfuehrung/abschluss.js) et la porte l'appelle. Deux verrous pour une
 *  seule serrure finissent toujours par se contredire. */
export function abrechnungFehler({ kategorie = "", text = "", minuten = null } = {}) {
  const k = clean(kategorie);
  if (!k) return ABRECHNUNG_OHNE_KATEGORIE;
  if (!ABRECHNUNG_KATEGORIE_IDS.includes(k)) return ABRECHNUNG_KATEGORIE_UNBEKANNT;
  if (!clean(text)) return ABRECHNUNG_OHNE_TEXT;
  if (minuten == null || minuten === "") return ABRECHNUNG_OHNE_MINUTEN;
  if (minutenZahl(minuten) == null) return ABRECHNUNG_MINUTEN_UNGUELTIG;
  return "";
}

// ------------------------------------------------------------
//  ④ LA PROPOSITION DU SYSTÈME.
//
//  Trois réponses possibles, et la troisième est la plus importante :
//   · `ist`  — quelqu'un a saisi des heures réelles et le relevé est tranché ;
//   · `plan` — personne n'a saisi, mais la Schicht a des heures planifiées ;
//   · rien   — ni l'un ni l'autre : `minuten: null`, `herkunft: null`. C'est
//     le cas du motif « Einsatz nicht erfasst », et répondre « 0 minute »
//     serait montrer un inconnu comme un fait ([[ein-unbekanntes-als-tatsache-zeigen]]).
//
//  LA RÈGLE N'EST PAS RÉÉCRITE ICI. Quand un relevé remplace le plan, c'est
//  `istEinsatz` (lib/lohn.js) qui le décide depuis toujours : relevé TRANCHÉ
//  (`abgleich === "ok"`), deux bornes, et une durée nette strictement
//  positive. La même condition, écrite deux fois, aurait fini par payer sur
//  une valeur que l'écran n'affiche pas. Les minutes viennent de `netMinutes`,
//  seule autorité de la maison sur la durée d'une plage.
// ------------------------------------------------------------
export const IST_MARKE_OK = "ok";

/** La marque de tranchage, sous ses deux graphies. `abgleich` dans la branche
 *  d'un Zeitbefund, `st` dans la case brute : le même champ, renommé pour ne
 *  pas se confondre avec le `status` du plan (lib/lohn.js l. 586). */
const istMarke = (r) => clean(r && r.abgleich != null ? r.abgleich : (r ? r.st : ""));

export function vorschlagVon(zb) {
  const leer = { minuten: null, herkunft: null, von: null, bis: null };
  if (!zb) return leer;
  const ist = zb.ist || null;
  if (ist && istMarke(ist) === IST_MARKE_OK && clean(ist.von) && clean(ist.bis)) {
    const n = netMinutes(ist.von, ist.bis);
    if (n > 0) {
      return { minuten: n, herkunft: "ist",
        von: clean(ist.von), bis: clean(ist.bis) };
    }
  }
  const plan = zb.plan || null;
  const planMin = plan ? minutenZahl(plan.netto) : null;
  if (plan && planMin != null && planMin > 0) {
    return { minuten: planMin, herkunft: "plan",
      von: clean(plan.von) || null, bis: clean(plan.bis) || null };
  }
  return leer;
}

// ------------------------------------------------------------
//  ⑤ L'ÉCART, EN MINUTES ET EN EUROS.
//
//  QUATRE ÉTATS, ET AUCUN NE SE REPLIE SUR UN AUTRE :
//   · un écart mesuré (les deux valeurs sont là) ;
//   · un décompte SANS proposition : l'écart vaut le décompte entier, et
//     `vorschlagFehlt` le dit — le système ne savait rien de cette journée ;
//   · pas de décompte du tout : `null`, il n'y a rien à comparer ;
//   · un taux inconnu : les minutes se disent, les euros valent `null` et
//     l'écran écrit « unbekannt ». Jamais « 0,00 € », qui se lirait
//     « ça ne coûte rien » ([[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]]).
//
//  LES EUROS SE COMPTENT EN CENTIMES ENTIERS, arrondis UNE seule fois, à la
//  fin (invariant MONEY). Un arrondi par ligne puis une somme donnerait deux
//  totaux différents selon l'ordre des lignes.
// ------------------------------------------------------------
export function abweichungVon({ vorschlagMinuten = null, abrechnungMinuten = null,
  satzCentProStunde = null } = {}) {
  const abr = minutenZahl(abrechnungMinuten);
  if (abr == null) return null;
  const vor = minutenZahl(vorschlagMinuten);
  const satz = (typeof satzCentProStunde === "number" && Number.isFinite(satzCentProStunde)
    && satzCentProStunde >= 0) ? satzCentProStunde : null;
  const minuten = abr - (vor == null ? 0 : vor);
  return {
    minuten,
    vorschlagFehlt: vor == null,
    richtung: minuten > 0 ? "mehr" : (minuten < 0 ? "weniger" : "gleich"),
    satzBekannt: satz != null,
    euroCent: satz == null ? null : Math.round((minuten * satz) / 60),
  };
}

// ------------------------------------------------------------
//  ⑥ LE DÉCOMPTE D'UN ZEITBEFUND — LE DERNIER QUI TIENNE.
//
//  La liste est APPEND-ONLY (garde n°158) : une reprise n'efface pas, elle
//  marque. Le décompte en vigueur est donc le dernier de la liste qui ne soit
//  pas repris. La version, elle, compte TOUTES les entrées de décompte, y
//  compris les reprises : c'est un numéro d'ordre, pas un solde.
// ------------------------------------------------------------
export const ABRECHNUNG_ART = "abrechnung";

/** L'art d'une entrée de `korrekturen`. Les entrées d'avant l'update 16 n'ont
 *  pas de champ `art` : elles sont des notes, et le rester est la seule
 *  lecture juste ([[un-inconnu-montre-comme-un-fait]] par l'absurde). */
export const artVon = (k) => (k && k.art === ABRECHNUNG_ART) ? ABRECHNUNG_ART : "notiz";

export const istZurueckgenommen = (k) => !!(k && k.zurueckgenommen);

/** Toutes les entrées de décompte d'une liste de corrections, dans l'ordre. */
export function abrechnungsEintraege(korrekturen) {
  if (!Array.isArray(korrekturen)) return [];
  return korrekturen.filter((k) => artVon(k) === ABRECHNUNG_ART);
}

/** Le décompte EN VIGUEUR — `null` quand il n'y en a pas, ou quand le dernier
 *  a été repris et qu'aucun autre ne le précède. */
export function letzteAbrechnung(korrekturen) {
  const liste = abrechnungsEintraege(korrekturen).filter((k) => !istZurueckgenommen(k));
  return liste.length ? liste[liste.length - 1] : null;
}

/** Le décompte d'un Zeitbefund, prêt pour les lecteurs de la paie — `null`
 *  quand le Lohn-Manager n'a rien décompté sur cette journée. */
export function abrechnungVon(zb) {
  const e = letzteAbrechnung(zb && zb.korrekturen);
  if (!e) return null;
  return {
    id: e.id || null,
    minuten: minutenZahl(e.minuten),
    kategorie: clean(e.kategorie) || null,
    label: abrechnungKategorieLabel(e.kategorie) || null,
    text: clean(e.text) || null,
    beleg: e.beleg || null,
    akteur: clean(e.akteur) || null,
    rolle: clean(e.rolle) || null,
    ts: clean(e.ts) || null,
    version: Number.isInteger(e.version) ? e.version : null,
    vorschlagMinuten: minutenZahl(e.vorschlagMinuten),
    satzCentProStunde: (typeof e.satzCentProStunde === "number"
      && Number.isFinite(e.satzCentProStunde)) ? e.satzCentProStunde : null,
    gesehenVon: e.gesehenVon && typeof e.gesehenVon === "object" ? e.gesehenVon : null,
  };
}

// ------------------------------------------------------------
//  ⑦ LA DOUBLE VALEUR, TELLE QUE L'ÉCRAN LA MONTRE.
//
//  Une seule fonction rend les deux colonnes et l'écart, pour que la grille,
//  le Nachweis et le banc lisent exactement la même chose. L'écran ne
//  recalcule rien : il met en page.
// ------------------------------------------------------------
export function doppelwert(zb, { satzCentProStunde = null } = {}) {
  const vorschlag = vorschlagVon(zb);
  const abrechnung = abrechnungVon(zb);
  // Le taux de l'entrée fait foi sur celui d'aujourd'hui : un décompte écrit
  // hier a chiffré son écart avec le taux d'hier, et le réévaluer au taux du
  // jour réécrirait l'histoire ([[migrations-le-registre-ment]], même famille).
  const satz = (abrechnung && abrechnung.satzCentProStunde != null)
    ? abrechnung.satzCentProStunde
    : ((typeof satzCentProStunde === "number" && Number.isFinite(satzCentProStunde))
      ? satzCentProStunde : null);
  // La proposition COMPARÉE est celle enregistrée au moment du décompte quand
  // elle existe : sinon un relevé saisi après coup ferait bouger un écart déjà
  // expliqué, et le texte du Lohn-Manager ne collerait plus à son nombre.
  const vergleich = (abrechnung && abrechnung.vorschlagMinuten != null)
    ? abrechnung.vorschlagMinuten : vorschlag.minuten;
  return {
    vorschlag,
    abrechnung,
    massgeblich: abrechnung && abrechnung.minuten != null
      ? { minuten: abrechnung.minuten, quelle: "abrechnung" }
      : { minuten: vorschlag.minuten, quelle: vorschlag.herkunft },
    abweichung: abrechnung
      ? abweichungVon({ vorschlagMinuten: vergleich,
        abrechnungMinuten: abrechnung.minuten, satzCentProStunde: satz })
      : null,
    blick: abrechnung ? blickStand(abrechnung) : null,
  };
}

// ------------------------------------------------------------
//  ⑧ LES TROIS REGARDS.
//
//  « sous l'oeil attentif du geschaftfuhrer , teamleiter et l admin » (222).
//  Chacun des trois marque le SIEN : un « gesehen » unique, écrasé par le
//  suivant, ferait passer trois lectures pour une seule, et la clôture ne
//  saurait plus qui manque. Ce regard NE BLOQUE PAS la paie — il la rend
//  visible, dit le concept ; la fonction rend donc un état, jamais un refus.
// ------------------------------------------------------------
export function blickStand(eintrag) {
  const g = (eintrag && eintrag.gesehenVon && typeof eintrag.gesehenVon === "object")
    ? eintrag.gesehenVon : null;
  const gesehen = [], offen = [];
  for (const r of BLICK_ROLLEN) {
    const v = g ? g[r] : null;
    if (v && (clean(v.von) || clean(v.ts))) {
      gesehen.push({ rolle: r, von: clean(v.von) || null, ts: clean(v.ts) || null,
        kommentar: clean(v.kommentar) || null });
    } else offen.push(r);
  }
  return { gesehen, offen, vollstaendig: offen.length === 0 };
}

// ------------------------------------------------------------
//  ⑧ bis · LES SEMAINES QUI PORTENT UN DÉCOMPTE — 30.09.2026, mission I1.
//
//  POURQUOI CETTE FONCTION EXISTE. `ungeseheneAbrechnungen` et
//  `entscheidungsQuelleAbrechnung` lisent des ZEITBEFUNDE COMPOSÉS
//  (`zeitbefundAus`), parce qu'un écart se dit avec la personne, le chantier
//  et la proposition du système à côté — le sidecar seul n'a ni l'un ni
//  l'autre. Or composer TOUTES les semaines du plan pour trouver les deux ou
//  trois journées décomptées ferait payer à chaque rendu un travail dont on
//  sait d'avance qu'il ne rendra rien ([[tout-en-fonction-de-la-ram]]).
//
//  Le sidecar SAIT déjà où regarder : chaque entrée porte son `ort.weekTag`.
//  Cette fonction rend donc les semaines à composer, et elles seules.
//
//  `null` ENTRE, `null` SORT. Un sidecar non lu n'est pas un sidecar vide :
//  rendre `[]` ferait écrire « aucun décompte » à qui n'a rien regardé
//  ([[ein-unbekanntes-als-tatsache-zeigen]]). Une entrée REPRISE ne compte
//  plus (`letzteAbrechnung` l'écarte) : sa semaine sort de la liste dès que
//  plus rien n'y est décompté.
// ------------------------------------------------------------
export function wochenMitAbrechnung(zusatz) {
  if (zusatz == null) return null;
  const werte = Array.isArray(zusatz) ? zusatz : Object.values(zusatz);
  const tags = [];
  for (const z of werte) {
    if (!z || !letzteAbrechnung(z.korrekturen)) continue;
    const tag = clean(z.ort && z.ort.weekTag);
    if (tag && !tags.includes(tag)) tags.push(tag);
  }
  return tags;
}

// ------------------------------------------------------------
//  ⑨ CE QUE LA CLÔTURE DOIT LISTER, ET CE QUE LA FILE DOIT PORTER.
//
//  Le concept : « la clôture du mois liste les écarts non vus ». Une même
//  fonction sert les deux, pour qu'un écart compté à la clôture soit le même
//  que celui qui apparaît dans la file (F5). `null` entre, `null` sort : une
//  liste non lue n'est pas une liste vide.
// ------------------------------------------------------------
export function ungeseheneAbrechnungen(zeitbefunde, { monat = "" } = {}) {
  if (zeitbefunde == null) return null;
  const m = String(monat || "").slice(0, 7);
  const out = [];
  for (const zb of zeitbefunde) {
    if (!zb || !zb.id) continue;
    if (m && String(zb.tag || "").slice(0, 7) !== m) continue;
    const a = abrechnungVon(zb);
    if (!a) continue;
    const stand = blickStand(a);
    if (stand.vollstaendig) continue;
    const d = doppelwert(zb);
    out.push({
      id: zb.id,
      abrechnungId: a.id,
      sid: zb.sid || null,
      tag: zb.tag || null,
      person: { name: clean(zb.person && zb.person.name) || "",
        maId: (zb.person && zb.person.maId) || null },
      baustelle: clean(zb.plan && zb.plan.baustelle) || null,
      kategorie: a.kategorie,
      label: a.label,
      text: a.text,
      abweichung: d.abweichung,
      offen: stand.offen,
      gesehen: stand.gesehen,
    });
  }
  return out;
}

/**
 *  LA SOURCE DE LA FILE UNIQUE (F5, règle `lohn_abrechnung_ungesehen`).
 *
 *  Elle rend la forme que `objektLesen` (lib/entscheidungen.js) sait lire, et
 *  pas une autre : `title` porte la PERSONNE, parce que la file lit ses noms
 *  dans l'ordre `title`, `baustelle`, `name` — un chantier posé sans `title`
 *  se serait affiché à la place de l'homme dont on parle. `sid` et `tag`
 *  donnent à la file son identité stable et son urgence.
 *
 *  `null` entre, `null` sort : une liste non lue vaut « nicht gemessen », et
 *  la file l'écrit ainsi plutôt que d'annoncer « aucun écart ».
 */
export function entscheidungsQuelleAbrechnung(zeitbefunde) {
  const liste = ungeseheneAbrechnungen(zeitbefunde);
  if (liste == null) return null;
  return liste.map((x) => ({
    title: x.person.name,
    baustelle: x.baustelle || "",
    sid: x.sid || "",
    id: x.id,
    tag: x.tag || "",
    person: x.person.name,
    grund: x.text || "",
  }));
}

// ------------------------------------------------------------
//  ⑩ LE POINT DE LECTURE UNIQUE — CE QUE LA PAIE REÇOIT.
//
//  Z3 a fait passer tous les lecteurs d'heures par `befundKarte#istFuer`
//  (leser.js). C'est donc LÀ, et à un seul endroit, que le décompte prend la
//  main : Lohn, Lohn-Monat, Nachweis, la feuille LNW et les exports lisent la
//  même réponse, et aucun d'eux n'a à connaître l'update 16.
//
//  LA PROPOSITION N'EST PAS RÉÉCRITE : elle part sous `vorschlag`, intacte,
//  `null` compris. Le squelette fabriqué quand rien n'a été saisi ne porte
//  QUE des champs vides — aucun 0, aucune heure inventée — et il n'existe que
//  parce qu'un décompte existe.
// ------------------------------------------------------------
export function istMitAbrechnung(ist, abrechnung) {
  if (!abrechnung || abrechnung.minuten == null) return ist;
  // La MÊME forme que `istBrancheVon` (adapter.js l. 77), champ pour champ,
  // et tous vides : un lecteur qui reçoit parfois une forme courte finit par
  // lire un champ absent comme une absence de fait (le n°450).
  const basis = ist ? { ...ist } : {
    von: null, bis: null, pause: null, abgleich: null,
    planNetto: null, ts: null, quelle: null,
  };
  basis.vorschlag = ist;
  basis.abrechnung = abrechnung;
  return basis;
}
