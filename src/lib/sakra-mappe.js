// ============================================================
//  D5 · 30.09.2026 (clause 219, section 5, écran 16) — LA SAKRA-MAPPE.
//
//  « Sakra-Mappe, sur le téléphone : Schicht du jour, contacts, consignes,
//  propriété de la mesure, Einweisung à faire signer, checklist, LNW à faire
//  signer, matériel attendu, chat de la Schicht. L'écran où toutes les
//  fondations deviennent visibles pour celui qui est sur la voie. »
//
//  ────────────────────────────────────────────────────────────────────
//  LA RÈGLE DE CE FICHIER, ET IL N'EN A QU'UNE : ON NE FABRIQUE RIEN.
//
//  Neuf sections. Cinq existent vraiment aujourd'hui (la Schicht, les
//  contacts, les consignes, la propriété, l'Einweisung — toutes dans le Zusatz
//  de la cellule, posé par la phase B2) ; trois se lisent ailleurs (le
//  Nachweis, le matériel, le fil de discussion) ; une n'existe PAS ENCORE
//  (la Checkliste automatique par Baustelle, clause 235).
//
//  Chaque section rend donc l'un de TROIS états, et jamais autre chose :
//    · `{ gemessen: true,  … }`  — la source a répondu, voici ce qu'elle dit ;
//    · `{ gemessen: false }`     — la source n'a pas été lue, l'écran écrit
//                                  « nicht gemessen » et ne rassure personne ;
//    · `null`                    — il n'y a rien à montrer, et c'est MESURÉ
//                                  (pas de consigne aujourd'hui, par exemple).
//
//  Un `[]` rendu pour une lecture qui n'a pas eu lieu serait exactement le
//  n°450 : un inconnu montré comme un fait. Un `|| {}` sur un champ absent
//  serait le garde-fou qui cache le manque (24.09). Ni l'un ni l'autre n'a le
//  droit d'entrer ici.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE CE FICHIER NE DÉCIDE PAS. Il ne signe rien, il n'accuse aucune
//  lecture, il n'écrit dans aucun magasin : c'est une LECTURE, et une lecture
//  n'est pas un acte (Q8). Les gestes — signer une Einweisung, déposer un
//  Nachweis, répondre au fil — appartiennent aux écrans qui les portent
//  déjà, et la Mappe y envoie.
// ============================================================
import { clean, gleicherName, splitUhrzeit } from "./format.js";
import { dayDate, isoDay } from "./dates.js";
import { nextShifts } from "./woche.js";
import {
  zusatzNormalisieren, hinweiseSortiert, EIGENTUM_FELDER, EIGENTUM_WERT,
  EIGENTUM_FELD_LABEL, EINWEISUNG_LABEL, EIGENTUM_LABEL, KONTAKT_LABEL, KATEGORIE_LABEL,
} from "../modules/einsatzsteuerung/zusatz.js";

/** Le mot que l'écran écrit quand une source ne s'est pas exprimée. Il est le
 *  MÊME que celui de la file unique : deux mots pour une seule idée finiraient
 *  par vouloir dire deux choses. */
export const NICHT_GEMESSEN = "nicht gemessen";

/** Les neuf sections, dans l'ordre où le concept les nomme. L'écran les rend
 *  dans cet ordre, et un banc peut vérifier qu'aucune n'a disparu. */
export const MAPPE_ABSCHNITTE = Object.freeze([
  "schicht", "kontakte", "hinweise", "eigentum", "einweisung",
  "checkliste", "nachweis", "material", "chat",
]);

/** Le NOM de chaque section, en allemand. Un identifiant technique
 *  (« eigentum ») n'est pas un mot : le donner à traduire ferait cinq langues
 *  d'un jeton de code, et l'homme sur la voie lirait « eigentum ». */
export const ABSCHNITT_LABEL = Object.freeze({
  schicht: "Schicht", kontakte: "Kontakte", hinweise: "Hinweise",
  eigentum: "Eigentum", einweisung: "Einweisung", checkliste: "Checkliste",
  nachweis: "Leistungsnachweis", material: "Material", chat: "Schicht-Chat",
});

const txt = (v) => clean(v == null ? "" : String(v));
const nichtGemessen = () => ({ gemessen: false });

/** Le jour ISO d'une date, sans inventer de fuseau : `isoDay` est l'autorité
 *  de la maison pour cette question. */
const tagVon = (d) => isoDay(d instanceof Date ? d : new Date(d));

/**
 * LA SCHICHT DU JOUR. Rend l'Einsatz de CETTE personne dont la date tombe
 * aujourd'hui, ou `null` quand elle n'en a pas — et `{gemessen:false}` quand
 * le plan n'a pas été lu.
 *
 * DEUX SCHICHTEN LE MÊME JOUR, ÇA EXISTE (un chantier le matin, un autre la
 * nuit). La Mappe les rend TOUTES, dans l'ordre de départ : n'en montrer
 * qu'une serait décider à la place de l'homme laquelle compte.
 */
export function schichtenHeute(data, name, jetzt = new Date()) {
  if (!data || !Array.isArray(data.weeks)) return nichtGemessen();
  const n = txt(name);
  if (!n) return nichtGemessen();
  const heute = tagVon(jetzt);
  // `nextShifts` part de MAINTENANT moins six heures : une Schicht de nuit
  // commencée hier soir reste la Schicht de celui qui est encore dessus.
  const liste = nextShifts(data, n, jetzt)
    .filter((e) => tagVon(dayDate(e.monday, e.tag)) === heute);
  return { gemessen: true, liste };
}

/** Le Zusatz de la cellule qui porte cet Einsatz. `null` quand la cellule n'en
 *  porte aucun — jamais `{}` : un objet vide rendrait les six familles muettes
 *  sans que rien ne tombe (« le garde-fou qui cache le manque »). */
export function zusatzDerSchicht(data, e) {
  if (!data || !Array.isArray(data.weeks) || !e) return null;
  const w = data.weeks.find((x) => x && x.tag === e.weekTag);
  const b = w && Array.isArray(w.blocks) ? w.blocks[e.block] : null;
  const tag = b && Array.isArray(b.days) ? b.days[e.tag] : null;
  return tag ? zusatzNormalisieren(tag.z) : null;
}

/**
 * LES CONTACTS DU JOUR. Ceux du Zusatz, plus l'Ansprechpartner de la cellule
 * quand il est écrit — c'est le même fait, et l'homme sur la voie n'a pas à
 * savoir dans quel champ la Disposition l'a rangé.
 */
export function kontakteDerSchicht(e, zusatz) {
  const aus = [];
  const ap = txt(e && e.ap);
  if (ap) aus.push({ name: ap, art: "ansprechpartner",
    label: KONTAKT_LABEL.ansprechpartner, quelle: "kasten" });
  for (const k of (zusatz && Array.isArray(zusatz.kontakte) ? zusatz.kontakte : [])) {
    if (!k) continue;
    const art = txt(k.art);
    aus.push({ name: txt(k.name), art, label: KONTAKT_LABEL[art] || art,
      telefon: txt(k.telefon), quelle: "zusatz" });
  }
  if (!zusatz && !ap) return nichtGemessen();
  return { gemessen: true, liste: aus };
}

/** LES CONSIGNES, dans l'ordre que le module a déjà fixé (critique d'abord).
 *  Aucun tri neuf ici : deux ordres pour une seule liste divergeraient. */
export function hinweiseDerSchicht(zusatz) {
  if (!zusatz) return nichtGemessen();
  const liste = hinweiseSortiert(zusatz.hinweise)
    .map((h) => ({ ...h, kategorieLabel: KATEGORIE_LABEL[h.kategorie] || h.kategorie || "" }));
  return { gemessen: true, liste };
}

/**
 * LA PROPRIÉTÉ DE LA MESURE. Quatre champs : la mesure, le personnel, le
 * matériel, la prestation. Chacun vaut « Josan », « Fremdfirma » ou
 * « unbekannt » — et `unbekannt` N'EST PAS une firme étrangère : c'est une
 * question sans réponse, et elle se montre comme telle.
 */
export function eigentumDerSchicht(zusatz) {
  if (!zusatz || !zusatz.eigentum) return nichtGemessen();
  const liste = EIGENTUM_FELDER.map((feld) => ({
    feld,
    label: EIGENTUM_FELD_LABEL[feld] || feld,
    wert: zusatz.eigentum[feld] || EIGENTUM_WERT.UNBEKANNT,
    wertLabel: EIGENTUM_LABEL[zusatz.eigentum[feld] || EIGENTUM_WERT.UNBEKANNT]
      || EIGENTUM_WERT.UNBEKANNT,
    fremd: zusatz.eigentum[feld] === EIGENTUM_WERT.FREMD,
  }));
  return { gemessen: true, liste };
}

/**
 * L'EINWEISUNG À FAIRE SIGNER. Le Zusatz porte son état ; ce fichier ne
 * décide pas si elle est due — c'est la Disposition qui pose `pflicht`.
 * `offen` dit seulement si le compte n'est pas encore soldé, pour que l'écran
 * puisse la mettre en tête sans rien affirmer d'autre.
 */
export function einweisungDerSchicht(zusatz) {
  if (!zusatz) return nichtGemessen();
  const e = zusatz.einweisung;
  if (!e) return { gemessen: true, einweisung: null };
  const status = txt(e.status);
  return {
    gemessen: true,
    einweisung: {
      pflicht: e.pflicht === true,
      status: status || null,
      label: status ? (EINWEISUNG_LABEL[status] || status) : null,
      offen: status !== "nachweis_erhalten",
    },
  };
}

/**
 * LA CHECKLISTE DE LA BAUSTELLE (clause 235 : « une Checkliste automatique et
 * unique par Baustelle »).
 *
 * ELLE N'EXISTE PAS ENCORE, ET LA MAPPE LE DIT. Aucun module ne l'engendre
 * aujourd'hui ; la fabriquer ici, même vide, ferait croire à l'homme sur la
 * voie qu'il n'a rien à cocher. La section rend donc « pas mesuré », sous son
 * nom, jusqu'au jour où la source existera — et ce jour-là, une seule ligne
 * changera ici.
 */
export function checklisteDerBaustelle(quelle) {
  if (!quelle || typeof quelle !== "object") return nichtGemessen();
  const liste = Array.isArray(quelle.punkte) ? quelle.punkte : null;
  if (liste === null) return nichtGemessen();
  return { gemessen: true, liste, offen: liste.filter((p) => p && !p.erledigt).length };
}

/**
 * LE NACHWEIS À FAIRE SIGNER. Le magasin des LN est indexé par
 * `<weekTag>|<bloc>|<jour>` ; la Mappe demande l'état de la case du jour, et
 * l'appelant lui donne le magasin. Sans magasin, elle ne dit rien — et
 * surtout pas « rien à signer ».
 */
export function nachweisDerSchicht(e, lnState) {
  if (!lnState || typeof lnState !== "object") return nichtGemessen();
  if (!e) return nichtGemessen();
  const key = `${e.weekTag}|${e.block}|${e.tag}`;
  const rec = lnState[key];
  // Une case JAMAIS touchée n'est pas une case sans Nachweis dû : c'est une
  // case dont personne n'a encore parlé. On rend son absence telle quelle.
  return { gemessen: true, key, zustand: rec ? txt(rec.st) || "offen" : null, pflichtig: e.ln !== true };
}

/**
 * LE MATÉRIEL ATTENDU. Ce que l'Einsatz nomme sur sa cellule et ce que le
 * magasin dit être chez cette personne : ce sont DEUX faits, et la Mappe ne
 * les confond pas. Elle rend ce qu'on lui donne, et `{gemessen:false}` pour
 * chaque moitié qu'on ne lui a pas donnée.
 */
export function materialDerSchicht(erwartet, beiMir) {
  const a = Array.isArray(erwartet) ? erwartet : null;
  const b = Array.isArray(beiMir) ? beiMir : null;
  if (a === null && b === null) return nichtGemessen();
  return { gemessen: true, erwartet: a, beiMir: b };
}

/**
 * LE FIL DE LA SCHICHT. La Mappe ne porte pas le fil : elle porte son ADRESSE.
 * Le recopier ici ferait une seconde vérité pour une seule conversation.
 */
export function chatDerSchicht(e) {
  if (!e) return nichtGemessen();
  return { gemessen: true, weekTag: e.weekTag, block: e.block, tag: e.tag, baustelle: txt(e.baustelle) };
}

/**
 * LA MAPPE ENTIÈRE, pour une personne et un jour.
 *
 * @param {object} data     `{ weeks, stammdaten }` — le plan.
 * @param {string} name     la personne.
 * @param {object} quellen  { jetzt, lnState, materialErwartet, materialBeiMir, checkliste }
 * @returns {{ tag, schichten, abschnitte: Array }}
 *
 * UNE SECTION PAR SCHICHT, PAS UNE SECTION POUR TOUTES. Deux chantiers dans la
 * même journée n'ont ni les mêmes contacts, ni les mêmes consignes, ni la même
 * propriété : les fondre donnerait une Mappe qui ne correspond à aucune des
 * deux journées. Chaque Schicht porte donc ses neuf sections.
 */
export function sakraMappe(data, name, quellen = {}) {
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const jetzt = q.jetzt instanceof Date ? q.jetzt : new Date(q.jetzt || Date.now());
  const heute = tagVon(jetzt);
  const sch = schichtenHeute(data, name, jetzt);
  if (!sch.gemessen) return { tag: heute, gemessen: false, schichten: null };
  const schichten = sch.liste.map((e) => {
    const z = zusatzDerSchicht(data, e);
    const [von, bis] = splitUhrzeit(e.uhrzeit);
    return {
      einsatz: {
        id: e.id, weekTag: e.weekTag, block: e.block, tag: e.tag,
        baustelle: txt(e.baustelle), kunde: txt(e.kunde), anr: txt(e.anr),
        funktion: txt(e.funktion), zweitfunktion: txt(e.zweitfunktion),
        uhrzeit: txt(e.uhrzeit), von: txt(von), bis: txt(bis),
        treffpunkt: txt(e.tp), ansprechpartner: txt(e.ap),
      },
      kontakte: kontakteDerSchicht(e, z),
      hinweise: hinweiseDerSchicht(z),
      eigentum: eigentumDerSchicht(z),
      einweisung: einweisungDerSchicht(z),
      checkliste: checklisteDerBaustelle(q.checkliste),
      nachweis: nachweisDerSchicht(e, q.lnState),
      material: materialDerSchicht(q.materialErwartet, q.materialBeiMir),
      chat: chatDerSchicht(e),
    };
  });
  return { tag: heute, gemessen: true, schichten };
}

/** Les sections d'une Schicht qui n'ont PAS été mesurées, par leur nom. La
 *  Mappe les nomme à l'écran : un manque tu serait un défaut muet. */
export function stummeAbschnitte(schicht) {
  if (!schicht || typeof schicht !== "object") return MAPPE_ABSCHNITTE.filter((a) => a !== "schicht");
  return MAPPE_ABSCHNITTE.filter((a) => a !== "schicht" && schicht[a] && schicht[a].gemessen === false);
}

/** Une personne est-elle bien celle-là ? Un seul juge dans toute la maison
 *  (`gleicherName`, n°322) — comparer à l'octet près a déjà coûté un dossier. */
export const istDieselbePerson = (a, b) => gleicherName(a, b);
