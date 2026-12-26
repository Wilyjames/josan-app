// ============================================================
//  S6 · 01.10.2026 — L'ERFAHRUNGSGEDÄCHTNIS : LA LEÇON (partie pure).
//  (Concept concret v1, §4 ; concept « entreprise vivante » v1, §11 ;
//   Wortlaut 268 et Wortlaut 274 : seules les versions 1 font foi.)
//
//  CE QU'EST UNE LEÇON. Une phrase écrite par un humain après une expérience
//  (« Le contact de nuit n'est pas toujours le signataire attendu »), avec :
//    · son AUTEUR et sa DATE ;
//    · sa PORTÉE (`geltung`) : client, type de chantier ou de prestation,
//      fonction, matériel, logement — et JAMAIS une personne ;
//    · son ÉCRAN de relecture (`bereich`) : la préparation du LN, l'examen
//      d'une Unterkunft, la préparation du matériel ;
//    · l'ACTION proposée, prise dans un catalogue fermé de gestes qui
//      OUVRENT quelque chose (un contact, une offre, une Checkliste) — aucun
//      ne pose un fait, aucun ne touche le plan, la paie ou les droits ;
//    · sa SOURCE : les entrées du Verlauf ou les documents d'où elle vient
//      (« Chaque suggestion ouvre son expérience source », §4) ;
//    · son ÉTAT, DÉRIVÉ de ses événements : active, ou close avec motif.
//
//  CE QU'ELLE N'EST PAS. Une règle. « Le droit, les qualifications exigées
//  et les conditions financières restent issus des règles écrites » (§4) ;
//  « une corrélation ne les remplace pas et ne justifie pas une décision
//  automatique sur une personne » (§11). La leçon PROPOSE ; la porte décide.
//  Aucune fonction de ce dossier n'est lue par une porte de planification,
//  de paie ou de droits — un banc le vérifie dans la source.
//
//  UNE LEÇON NE SE SUPPRIME PAS. Elle se clôt avec un motif, et se rouvre
//  avec un motif. Les deux restent dans sa liste d'événements, avec leur
//  rang : l'ordre des faits se lit sur le rang, pas sur l'horloge (deux
//  écritures du même tour portent le même `ts` à la milliseconde).
//
//  FICHIER PUR : aucune I/O. La porte est `repository.js`, à côté.
// ============================================================
import { clean, slug } from "../format.js";

export const LEHREN_KEY = "state:lehren";
export const LEHREN_QK = ["lehren"];
/** Le domaine de la matrice qui garde la leçon (roles.js). */
export const LEHREN_BEREICH = "erfahrung";

/** Les écrans de préparation où une leçon réapparaît (§4) ; « plan » (24.12.2026, V5 §7.4.7) : le Wochenplan, sans action proposée. */
export const LEHRE_BEREICHE = Object.freeze(["ln", "unterkunft", "material", "plan"]);

/**
 *  LES CINQ DIMENSIONS DE LA PORTÉE — celles que la mission nomme, et elles
 *  seules. Il n'y en a pas une sixième pour la personne, et c'est voulu :
 *  « une corrélation ne justifie pas une décision automatique sur une
 *  personne » (§11). Une clé hors de cette liste est REFUSÉE et nommée, pas
 *  ignorée : ignorée, elle ferait croire à son auteur que sa portée tient.
 */
export const GELTUNG_FELDER = Object.freeze(["kunde", "art", "funktion", "material", "unterkunft"]);
export const GELTUNG_TEXT = Object.freeze({
  kunde: "Kunde",
  art: "Art der Baustelle oder Leistung",
  funktion: "Funktion",
  material: "Material",
  unterkunft: "Unterkunft",
});
/** Les mots qui désignent une PERSONNE. Une portée qui en porte un est
 *  refusée avec ce motif, pour que l'auteur sache POURQUOI. */
const PERSON_WOERTER = new Set(["person", "personen", "mitarbeiter", "maid", "name", "wer",
  "sakra", "akteur", "mitarbeitername", "personalnummer"]);

/**
 *  LE CATALOGUE DES ACTIONS — trois gestes, un par écran, chacun pris du
 *  §4 mot pour mot, et chacun n'OUVRE que quelque chose qui existe déjà.
 *   · `kontakt` : la carte montre les contacts du chantier (Ansprechpartner
 *     du Kasten), avec leur lien d'appel ;
 *   · `angebot` : l'hôte ouvre l'offre examinée (son lien) ;
 *   · `checkliste` : l'hôte ouvre la Baustellen-Checkliste du chantier.
 *  Aucun n'écrit. Un geste qui écrirait serait une décision prise par une
 *  leçon, et c'est exactement ce que le §11 interdit.
 */
export const LEHRE_AKTIONEN = Object.freeze({
  kontakt_unterschrift: Object.freeze({
    bereich: "ln", art: "kontakt", schreibt: false,
    label: "Kontakt für die Unterschrift bestätigen",
  }),
  ankunft_pruefen: Object.freeze({
    bereich: "unterkunft", art: "angebot", schreibt: false,
    label: "Ankunftsbedingungen des Angebots prüfen",
  }),
  materialbedarf_pruefen: Object.freeze({
    bereich: "material", art: "checkliste", schreibt: false,
    label: "Materialbedarf im Auftrag prüfen",
  }),
});

export const LEHRE_REFUS = Object.freeze({
  ohne_text: "Ohne Text wird keine Lehre festgehalten.",
  text_zu_lang: "Eine Lehre hat höchstens 1000 Zeichen.",
  unbekannter_bereich: "Diese Vorbereitung kennt das Erfahrungsgedächtnis nicht.",
  ohne_geltung: "Eine Lehre braucht einen Geltungsbereich: Kunde, Art, Funktion, Material oder Unterkunft.",
  geltung_person: "Eine Lehre gilt nie für eine Person — nur für Kunde, Art, Funktion, Material oder Unterkunft.",
  unbekanntes_feld: "Dieses Feld gehört nicht zum Geltungsbereich einer Lehre.",
  unbekannte_aktion: "Diese Aktion steht nicht im Katalog der Lehren.",
  aktion_anderer_bereich: "Diese Aktion gehört zu einer anderen Vorbereitung.",
  ohne_quelle: "Eine Lehre ohne Erfahrung ist eine Meinung: mindestens eine Quelle aus dem Verlauf oder ein Dokument angeben.",
  ohne_grund: "Grund ist Pflicht.",
  unbekannte_lehre: "Diese Lehre gibt es nicht.",
  nicht_eigene: "Nur eigene Lehren: diese hat jemand anderes festgehalten.",
  schon_geschlossen: "Diese Lehre ist schon geschlossen.",
  nicht_geschlossen: "Diese Lehre ist nicht geschlossen — es gibt nichts wieder zu öffnen.",
  // S061-5 (BUGS-947) : une lecture TOMBEE n est pas un magasin vide. Sans ce
  //  refus, les trois portes d ecriture travaillaient sur une liste vide.
  //  Libelle EXISTANT, deja traduit dans les cinq langues (garde `i18n.logik`) :
  //  les cles neuves de `src/i18n.auto.js` appartiennent au lot L02.
  speicher_stumm: "Der Speicher des Geräts hat nicht geantwortet.",
});

/** Un refus NOMMÉ, dans la forme de la maison. */
export const lehreRefus = (code, extra) => ({
  refus: { code, text: LEHRE_REFUS[code] || code, ...(extra || null) },
});

const txt = (v) => clean(v);
const nurListe = (v) => (Array.isArray(v) ? v : []);

/** Deux valeurs de portée sont la même quand leur forme sans accents ni
 *  ponctuation est la même — « Musterbahn » et « MUSTERBAHN » ; une valeur
 *  vide n'est égale à rien. */
export const gleicheGeltung = (a, b) => {
  const x = slug(a), y = slug(b);
  return !!x && x === y;
};

/** Une empreinte courte et STABLE (FNV-1a, 32 bits). Elle sert l'identité
 *  d'une leçon : le même texte, pour la même portée, dans le même écran,
 *  donne le même identifiant — le second clic retrouve la première leçon au
 *  lieu d'en empiler une seconde. Elle n'authentifie rien. */
export function empreinte(s) {
  let h = 0x811c9dc5;
  const t = String(s == null ? "" : s);
  for (let i = 0; i < t.length; i += 1) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

/** La portée nettoyée : les cinq champs, `null` quand un champ n'est pas dit.
 *  `null` n'est pas `""` : « ne vaut pas pour une fonction précise » n'est pas
 *  « vaut pour la fonction vide ». */
export function normGeltung(g) {
  const raus = {};
  for (const f of GELTUNG_FELDER) {
    const w = g && typeof g === "object" ? txt(g[f]) : "";
    raus[f] = w || null;
  }
  return raus;
}

/** L'identifiant déterministe d'une leçon. */
export function lehreId({ bereich, geltung, text } = {}) {
  const g = normGeltung(geltung);
  const schluessel = [txt(bereich), ...GELTUNG_FELDER.map((f) => slug(g[f] || "")), slug(text)].join("|");
  return `lehre:${txt(bereich)}:${empreinte(schluessel)}`;
}

/** La source nettoyée. `verlaufIds` et `dokumente` sont des listes ; une
 *  source vide n'est pas une source. */
export function normQuelle(q) {
  const o = q && typeof q === "object" ? q : null;
  const verlaufIds = [...new Set(nurListe(o && o.verlaufIds).map(txt).filter(Boolean))];
  const dokumente = nurListe(o && o.dokumente)
    .map((d) => (d && typeof d === "object" ? { id: txt(d.id), version: Number(d.version) > 0 ? Number(d.version) : null } : null))
    .filter((d) => d && d.id);
  const faelle = [...new Set(nurListe(o && o.faelle).map(txt).filter(Boolean))];
  return { verlaufIds, dokumente, faelle };
}

export const quelleLeer = (q) => {
  const n = normQuelle(q);
  return !n.verlaufIds.length && !n.dokumente.length;
};

/**
 *  LA VÉRIFICATION D'UNE LEÇON NEUVE — pure, avant toute écriture. Rend
 *  `null` (rien à redire) ou un refus nommé. Chaque refus dit à son auteur
 *  ce qu'il doit changer : un refus muet fait abandonner, un refus nommé
 *  fait corriger.
 */
export function lehrePruefen({ text, bereich, geltung, aktion = null, quelle } = {}) {
  const t = txt(text);
  if (!t) return lehreRefus("ohne_text");
  if (t.length > 1000) return lehreRefus("text_zu_lang", { laenge: t.length });
  const b = txt(bereich);
  if (!LEHRE_BEREICHE.includes(b)) return lehreRefus("unbekannter_bereich", { bereich: b || null });
  if (geltung && typeof geltung === "object") {
    for (const k of Object.keys(geltung)) {
      if (GELTUNG_FELDER.includes(k)) continue;
      if (PERSON_WOERTER.has(String(k).toLowerCase())) return lehreRefus("geltung_person", { feld: k });
      return lehreRefus("unbekanntes_feld", { feld: k });
    }
  }
  const g = normGeltung(geltung);
  if (!GELTUNG_FELDER.some((f) => g[f])) return lehreRefus("ohne_geltung");
  const a = aktion == null ? "" : txt(aktion);
  if (a) {
    const def = Object.prototype.hasOwnProperty.call(LEHRE_AKTIONEN, a) ? LEHRE_AKTIONEN[a] : null;
    if (!def) return lehreRefus("unbekannte_aktion", { aktion: a });
    if (def.bereich !== b) return lehreRefus("aktion_anderer_bereich", { aktion: a, bereich: def.bereich });
  }
  if (quelleLeer(quelle)) return lehreRefus("ohne_quelle");
  return null;
}

/** Les événements d'une leçon, triés par RANG. */
const ereignisseVon = (l) => nurListe(l && l.ereignisse)
  .filter((e) => e && (e.art === "geschlossen" || e.art === "wiedergeoeffnet"))
  .slice().sort((a, b) => (Number(a.rang) || 0) - (Number(b.rang) || 0));

/** L'état DÉRIVÉ : « geschlossen » si le dernier événement est une clôture,
 *  « aktiv » sinon. Aucun champ `stand` ne se saisit, donc aucun ne peut
 *  contredire les événements. */
export function lehreStand(l) {
  const ev = ereignisseVon(l);
  const letzter = ev.length ? ev[ev.length - 1] : null;
  return letzter && letzter.art === "geschlossen" ? "geschlossen" : "aktiv";
}

/** Le dernier motif de clôture, ou `null`. */
export function letzterSchluss(l) {
  const ev = ereignisseVon(l).filter((e) => e.art === "geschlossen");
  return ev.length ? ev[ev.length - 1] : null;
}

/** Le prochain rang d'une leçon. */
export const naechsterRang = (l) =>
  ereignisseVon(l).reduce((m, e) => Math.max(m, Number(e.rang) || 0), 0) + 1;

/** « Stimmt noch » (lehreRevision1225.js) : le moment de la dernière confirmation encore valable, ou `null`. Elle ne change jamais l'état de la leçon. */
export function bestaetigtAm(l) {
  const ev = nurListe(l && l.ereignisse).filter((e) => e && e.art === "bestaetigt"), weg = new Set(nurListe(l && l.ereignisse).filter((e) => e && e.art === "bestaetigung_zurueck").map((e) => txt(e.zu)));
  return ev.map((e) => txt(e.am)).filter((am) => am && !weg.has(am)).sort().pop() || txt(l && l.geprueftAm) || null;
}

/** Une leçon NORMALISÉE, ou `null` si ce n'en est pas une (sans id, sans
 *  texte, sans écran connu). Rien n'est complété : une portée absente reste
 *  absente, un auteur inconnu reste `null`. */
export function normLehre(l) {
  if (!l || typeof l !== "object") return null;
  const id = txt(l.id), text = txt(l.text), bereich = txt(l.bereich);
  if (!id || !text || !LEHRE_BEREICHE.includes(bereich)) return null;
  const aktion = txt(l.aktion);
  return {
    id, text, bereich,
    geltung: normGeltung(l.geltung),
    aktion: aktion && Object.prototype.hasOwnProperty.call(LEHRE_AKTIONEN, aktion) ? aktion : null,
    quelle: normQuelle(l.quelle),
    autor: txt(l.autor) || null,
    autorRolle: txt(l.autorRolle) || null, ...(txt(l.autorKonto) ? { autorKonto: txt(l.autorKonto) } : {}),
    am: txt(l.am) || null,
    ereignisse: ereignisseVon(l), ...(bestaetigtAm(l) ? { geprueftAm: bestaetigtAm(l) } : {}),
  };
}

/** La leçon, augmentée de ce qu'on LIT d'elle (état, dernier motif). */
export function lehreGelesen(l) {
  const n = normLehre(l);
  if (!n) return null;
  return { ...n, stand: lehreStand(n), schluss: letzterSchluss(n) };
}

/** La règle, une seule fois : `null` = un champ contredit ; sinon les champs de la portée INCONNUS ici ([] = elle vaut).
 *  `kontext[f]` : une valeur, ou la liste de toutes celles du chantier (26.12 : deux clients, plusieurs fonctions) — une seule égale suffit. */
export function geltungFehlt(geltung, kontext, gleich = gleicheGeltung) {
  const fehlt = [];
  for (const f of GELTUNG_FELDER) {
    if (!geltung[f]) continue;
    const w = Array.isArray(kontext[f]) ? kontext[f] : kontext[f] ? [kontext[f]] : [];
    if (!w.length) fehlt.push(f); else if (!w.some((x) => gleich(geltung[f], x))) return null;
  }
  return fehlt;
}

/**
 *  LA RELECTURE À LA PRÉPARATION (§4 : « cette leçon réapparaît dans la
 *  préparation, avec une action »).
 *
 *  Pour l'écran `bereich` et la situation `kontext` (les mêmes cinq champs
 *  que la portée), chaque leçon tombe dans UN des trois paniers :
 *   · `treffen`  — chaque champ de sa portée est connu ici ET égal ;
 *   · `unklar`   — aucun champ ne contredit, mais un champ de sa portée est
 *                  INCONNU dans cette situation : la leçon n'est ni montrée
 *                  comme valable, ni cachée. Elle porte le nom du champ qui
 *                  manque. La cacher serait le garde-fou qui cache le manque ;
 *                  la montrer comme valable serait un inconnu montré comme
 *                  un fait ;
 *   · rien       — un champ contredit : elle ne parle pas de cette situation.
 *
 *  Une leçon CLOSE ne réapparaît pas : elle part dans `geschlossen`, que
 *  l'écran range à part pour qui veut la rouvrir avec un motif. Elle n'est
 *  jamais dans `treffen` ni dans `unklar`.
 *
 *  `lehren` vaut `null` quand le magasin n'a pas été lu : la relecture rend
 *  alors `null`, et l'écran dit « nicht gelesen » — pas « aucune leçon ».
 */
export function lehrenFuer({ lehren = null, bereich, kontext = null } = {}) {
  if (lehren == null) return null;
  const b = txt(bereich);
  const k = normGeltung(kontext);
  const raus = { treffen: [], unklar: [], geschlossen: [] };
  for (const roh of nurListe(lehren)) {
    const l = lehreGelesen(roh);
    if (!l || l.bereich !== b) continue;
    const fehlt = geltungFehlt(l.geltung, k);
    if (!fehlt) continue;
    if (l.stand === "geschlossen") { raus.geschlossen.push({ lehre: l, fehlt }); continue; }
    if (fehlt.length) raus.unklar.push({ lehre: l, fehlt });
    else raus.treffen.push({ lehre: l, fehlt: [] });
  }
  const neu = (a, z) => txt(z.lehre.am).localeCompare(txt(a.lehre.am)) || a.lehre.id.localeCompare(z.lehre.id);
  raus.treffen.sort(neu); raus.unklar.sort(neu); raus.geschlossen.sort(neu);
  return raus;
}
