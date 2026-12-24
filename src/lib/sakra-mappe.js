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
//  Dix sections depuis le 30.09 (Wortlaut 260, 263 ④⑤⑥). Cinq existent
//  vraiment dans le Zusatz de la cellule, posé par la phase B2 (la Schicht,
//  les contacts, les consignes, la propriété, l'Einweisung) ; quatre se
//  lisent ailleurs (le Nachweis, LES DOCUMENTS À SIGNER, le matériel, le fil
//  de discussion) ; une n'existe PAS ENCORE (la Checkliste automatique par
//  Baustelle, clause 235).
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
import { alsBerlin, dayDate, isoDay } from "./dates.js";
import { nextShifts, weekEinsaetze } from "./woche.js";
import {
  zusatzNormalisieren, hinweiseSortiert, EIGENTUM_FELDER, EIGENTUM_WERT,
  EIGENTUM_FELD_LABEL, EINWEISUNG_LABEL, EIGENTUM_LABEL, KONTAKT_LABEL, KATEGORIE_LABEL,
} from "../modules/einsatzsteuerung/zusatz.js";
// 30.09.2026 · Wortlaut 260 et 263 ④⑤⑥ — LA MAPPE MÈNE AU DOCUMENT SIGNABLE.
// Les trois lectures viennent des fichiers qui font déjà foi ailleurs : la
// version courante d'une chaîne (`aktuelleVersion`), les zones d'un gabarit et
// le droit d'une personne sur une zone (`unterschrift.js`), le gabarit d'un
// document rangé (`gabarite.js`). Refaire l'une des trois ici ferait deux
// vérités pour une seule feuille — et la seconde finirait par mentir.
import { aktuelleVersion, normDokument, offenePflicht } from "./dokument/objekt.js";
import { zonenVon, unterschriftenStand, darfZoneUnterschreiben } from "./dokument/unterschrift.js";
import { gabaritFuerDokument } from "./dokument/gabarite.js";
// 02.10.2026 — les destinataires d'un document : la SEULE règle côté client
// (« an die Sakra jeder Schicht ; sinon tout le Team »), miroir de
// `ln_zustaendig()` en base. Elle n'est pas réécrite ici.
import { dokumentEmpfaenger } from "./dokument/teilen.js";
// 01.10.2026 · S4 (Wortlaut 268, §5) — L'EN-TÊTE DE LA MAPPE ET LA PROPRIÉTÉ
// DU MATÉRIEL. « À 21 h 35, la Sakra ouvre sa Sakra-Mappe. En haut, elle lit :
// Deux points restent ouverts avant la vacation. » Les points viennent de la
// FILE UNIQUE, pas d'un second calcul : `lib/kompass.js` les filtre sur CETTE
// vacation et CETTE personne, et il dit « nicht gemessen » quand la file n'a
// pas été lue.
import { mappeKopf } from "./kompass.js";
import { materialEigentum } from "../modules/material/nichterhalten.js";
import { CHECKLISTE_VORLAGE, checklisteGrappen, gruppenKaesten } from "./checkliste.js";
import { KONTROLLE_VORLAGE_ID } from "./kontrolle.js";
import { istLnwVorlage } from "./lnwVordruck.js";
// 07.10.2026 — la MÊME définition de « Sakra » que la coque (MaAnschlaege
// reçoit `istSakra(data, name)`) : les avis réservés aux Sakra se lisent sous
// les mêmes jetons dans la Mappe et dans le Schwarzes Brett.
import { istSakra as istSakraVon } from "../modules/ln/logic.js";
import { lnRecMitInhalt } from "../modules/ln/logic.js"; import { naechsteSchichtenVon, istSakraPerson } from "./homonymRestMaId.js";   // M8 nuit 21.11 · n°139 (clé AUS)

/** Le mot que l'écran écrit quand une source ne s'est pas exprimée. Il est le
 *  MÊME que celui de la file unique : deux mots pour une seule idée finiraient
 *  par vouloir dire deux choses. */
export const NICHT_GEMESSEN = "nicht gemessen";

/** Les dix sections, dans l'ordre où le concept les nomme. L'écran les rend
 *  dans cet ordre, et un banc peut vérifier qu'aucune n'a disparu. */
export const MAPPE_ABSCHNITTE = Object.freeze([
  "schicht", "kontakte", "hinweise", "eigentum", "einweisung",
  "checkliste", "nachweis", "dokumente", "material", "chat",
]);

/** Le NOM de chaque section, en allemand. Un identifiant technique
 *  (« eigentum ») n'est pas un mot : le donner à traduire ferait cinq langues
 *  d'un jeton de code, et l'homme sur la voie lirait « eigentum ». */
export const ABSCHNITT_LABEL = Object.freeze({
  schicht: "Schicht", kontakte: "Kontakte", hinweise: "Hinweise",
  eigentum: "Eigentum", einweisung: "Einweisung", checkliste: "Checkliste",
  nachweis: "Leistungsnachweis", dokumente: "Dokumente",
  material: "Material", chat: "Schicht-Chat",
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
export function schichtenHeute(data, name, jetzt = new Date(), maId = "") {   // n°139 : maId (sous la clé ma:homonym_rest_maid_1121)
  if (!data || !Array.isArray(data.weeks)) return nichtGemessen();
  const n = txt(name);
  if (!n) return nichtGemessen();
  const heute = tagVon(jetzt);
  // 01.10.2026 · Wortlaut 331 — LA SCHICHT DU JOUR RESTE LA SCHICHT DU JOUR
  // JUSQU'À MINUIT. `nextShifts` part de MAINTENANT moins six heures : une
  // Schicht de 08:00 disparaissait donc de la Mappe à 14 h 01, alors que
  // l'homme était encore dessus jusqu'à 16 h, et à 17 h il ne pouvait plus
  // ouvrir ni signer le Leistungsnachweis de sa journée (« Heute ist keine
  // Schicht für dich geplant »). On interroge donc depuis HIER 00 h, et on
  // garde : tout ce qui est daté d'aujourd'hui, quelle que soit l'heure, et
  // la Schicht de nuit commencée hier qui n'est pas encore finie.
  const tagBeginn = new Date(jetzt); tagBeginn.setHours(0, 0, 0, 0);
  const gesternBeginn = new Date(tagBeginn); gesternBeginn.setDate(gesternBeginn.getDate() - 1);
  const gestern = tagVon(gesternBeginn);
  const minuten = (hm) => { const m = /^(\d{1,2})[:.](\d{2})/.exec(clean(hm)); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const liste = naechsteSchichtenVon(data, n, maId, new Date(gesternBeginn.getTime() + 6 * 36e5))
    .filter((e) => {
      const t = tagVon(dayDate(e.monday, e.tag));
      if (t === heute) return true;
      if (t !== gestern) return false;
      const [von, bis] = splitUhrzeit(e.uhrzeit);
      const v = minuten(von), b = minuten(bis);
      if (v == null || b == null || b > v) return false;      // pas une Schicht de nuit
      const ende = new Date(tagBeginn); ende.setHours(Math.floor(b / 60), b % 60, 0, 0);
      return alsBerlin(ende) > jetzt;                                    // encore en cours
    });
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
/** L'Ansprechpartner du Kasten est un champ LIBRE : « Hr. Keller · 0170 1234567
 *  · keller@beispiel.de ». Rendu tel quel dans le nom, la Mappe écrivait le
 *  numéro DANS le nom et « keine Nummer hinterlegt » à côté (constat du
 *  redesign 311, 01.10.2026, Wortlaut 330). On en tire le numéro et le
 *  courriel quand ils s'y lisent ; ce qui reste est le nom. Rien n'est
 *  deviné : sans suite de chiffres, pas de numéro. */
export function ansprechpartnerZerlegen(roh) {
  let rest = txt(roh);
  const mailM = rest.match(/[^\s·,;/|]+@[^\s·,;/|]+/);
  const mail = mailM ? mailM[0] : "";
  if (mail) rest = rest.replace(mail, " ");
  const telM = rest.match(/\+?\d[\d\s/().-]{5,}\d/);
  const telefon = telM ? telM[0].replace(/\s+/g, " ").trim() : "";
  if (telefon) rest = rest.replace(telM[0], " ");
  const name = rest.replace(/\s*[·,;|]\s*/g, " ").replace(/\s+/g, " ").replace(/^[\s·,;:|/-]+|[\s·,;:|/-]+$/g, "").trim();
  return { name: name || txt(roh), telefon, mail };
}

export function kontakteDerSchicht(e, zusatz) {
  const aus = [];
  const ap = txt(e && e.ap);
  if (ap) {
    const z = ansprechpartnerZerlegen(ap);
    aus.push({ name: z.name, art: "ansprechpartner", label: KONTAKT_LABEL.ansprechpartner,
      quelle: "kasten", ...(z.telefon ? { telefon: z.telefon } : {}), ...(z.mail ? { mail: z.mail } : {}) });
  }
  for (const k of (zusatz && Array.isArray(zusatz.kontakte) ? zusatz.kontakte : [])) {
    if (!k) continue;
    const art = txt(k.art);
    aus.push({ name: txt(k.name), art, label: KONTAKT_LABEL[art] || art,
      telefon: txt(k.tel || k.telefon), quelle: "zusatz" });   // 13.11 · A3-lib-12 : le Zusatz range le numéro sous `tel` (zusatz.js:297)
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
 *  07.10.2026 — LA CHECKLISTE DE LA SCHICHT, LUE DANS SON DOCUMENT.
 *
 *  LE FAIT, signalé par Proprietaire (« même checkliste n'existe pas chez
 *  franknami ») et mesuré : la section lisait `quellen.checkliste`, et AUCUN
 *  appelant ne la donne. Elle disait donc « nicht gemessen » à tout le monde,
 *  toujours — une clé lue que personne n'écrit. Or la Checkliste existe :
 *  c'est le document de l'AKTE (Wortlaut 246), avec ce qui lui manque encore.
 *
 *  Elle se lit donc ici, dans le magasin des documents, par la même règle de
 *  rattachement que « Zur Unterschrift » (`einsaetzeDesDokuments` : la grappe
 *  entière, pas seulement le premier Kasten). Ses points sont ses manques
 *  NOMMÉS (`zuErgaenzen`), jamais une liste inventée ; une Schicht sans
 *  Checkliste le dit (`dokument: null`), et un magasin non lu reste « pas
 *  mesuré ».
 */
export function checklisteDerSchicht(data, e, dokumente) {
  if (!Array.isArray(dokumente)) return nichtGemessen();
  if (!data || !Array.isArray(data.weeks) || !e) return nichtGemessen();
  const gruppen = new Map();
  for (const d of dokumente) {
    const n = normDokument(d);
    if (!n || !n.id || n.vorlage !== CHECKLISTE_VORLAGE) continue;
    const w = n.wurzel || n.id;
    if (!gruppen.has(w)) gruppen.set(w, []);
    gruppen.get(w).push(n);
  }
  for (const [w, kette] of gruppen) {
    const dok = aktuelleVersion(kette, w);
    if (!dok) continue;
    const ein = einsaetzeDesDokuments(data, dok) || [];
    if (!ein.some((x) => x && x.weekTag === e.weekTag && String(x.block) === String(e.block) && x.tag === e.tag)) continue;
    const liste = (Array.isArray(dok.zuErgaenzen) ? dok.zuErgaenzen : [])
      .filter((z) => z && txt(z.label))
      .map((z) => ({ text: txt(z.label), erledigt: false, pflicht: z.pflicht === true }));
    return { gemessen: true, liste, offen: liste.length,
      dokument: { id: dok.id, version: dok.version, zustand: dok.zustand } };
  }
  return { gemessen: true, liste: [], offen: 0, dokument: null };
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
  const rec = lnRecMitInhalt(lnState[key]);   // la coquille vide = case jamais touchée
  // Une case JAMAIS touchée n'est pas une case sans Nachweis dû : c'est une
  // case dont personne n'a encore parlé. On rend son absence telle quelle.
  return { gemessen: true, key, zustand: rec ? txt(rec.st) || "offen" : null, pflichtig: e.ln !== true };
}

// ------------------------------------------------------------
//  ⑧ LES DOCUMENTS DE LA SCHICHT — 30.09.2026 · Wortlaut 260 et 263 ④⑤⑥.
//
//  « Le client peut signer sur l'appareil du Sakra » (260) ; « celui qui le
//  reçoit … fait signer le Bauüberwacher dans l'app au n° 12 » et « sur le LN
//  InfraGO … le Sakra signe lui-même à l'endroit indiqué » (263 ④⑤).
//
//  LE FAIT MESURÉ AVANT CETTE SECTION : les trois documents portaient déjà
//  leurs zones signables, et DokumentAnsicht offrait déjà le pad — mais le
//  seul hôte qui lui passait ses deux fils était celui de la DISPOSITION. La
//  SA, la Sakra, le Mitarbeiter n'avaient AUCUN écran pour ouvrir un document
//  qui les concerne : la règle était juste, et rien ne l'appelait. Cette
//  section est le chemin qui manquait, et rien d'autre — elle ne signe pas,
//  elle NOMME et elle ENVOIE.
// ------------------------------------------------------------

/** Un jour ISO, quelle que soit la forme reçue ; `""` quand rien ne se lit —
 *  jamais la date du jour en repli, qui ferait passer un inconnu pour un fait. */
export function isoOderLeer(x) {
  if (!x) return "";
  if (typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x)) return x;
  const d = new Date(x);
  return isNaN(d) ? "" : isoDay(d);
}

/** Le jour d'un Einsatz. `weekEinsaetze` ne porte PAS de `datum` : il porte
 *  l'INDEX du jour, et la date se compose du lundi de sa semaine. Lire un
 *  `e.datum` inexistant rendrait `""` partout, donc « hors période » pour tous
 *  — un filtre qui ne filtre rien mais qui écarte tout. */
export const tagDesEinsatzes = (week, e) => isoDay(dayDate(week.monday, e.tag));

/**
 *  LES EINSÄTZE DES SCHICHTEN D'UN DOCUMENT. Même lecture que `einsaetzeVon`
 *  de PhaseCSchirme : la semaine et le bloc du Kasten viennent de la clé
 *  `dok.baustelle` (« weekTag|bi »), les jours de `zeitraum.tage` quand le
 *  document les nomme, sinon de la fourchette `von..bis`, et l'A-Nummer du
 *  document borne encore (un Kasten peut porter deux Aufträge, Wortlaut 246).
 *
 *  `null` = ON N'A PAS PU LIRE (pas de plan, pas de document, pas de Kasten) ;
 *  `[]` = on a lu, et cette semaine n'est pas dans le plan chargé. Les deux ne
 *  disent pas la même chose, et `darfZoneUnterschreiben` ne doit jamais juger
 *  une zone de fonction sur une liste vide prise pour une mesure.
 */
export function einsaetzeDesDokuments(data, dok) {
  if (!data || !Array.isArray(data.weeks) || !dok || !txt(dok.baustelle)) return null;
  const [wtag, biText] = txt(dok.baustelle).split("|");
  const week = data.weeks.find((x) => x && x.tag === wtag);
  if (!week && !(Array.isArray(dok.baustellen) && dok.baustellen.length)) return [];
  const z = dok.zeitraum && typeof dok.zeitraum === "object" ? dok.zeitraum : null;
  const tage = z && Array.isArray(z.tage) ? z.tage.map(Number) : null;
  const von = isoOderLeer(z && z.von), bis = isoOderLeer(z && z.bis);
  const anr = txt(dok.anr).toUpperCase();
  const passt = (w, e) => {
    if (anr && txt(e.anr).toUpperCase() !== anr) return false;
    if (tage) return tage.includes(e.tag);
    const t = tagDesEinsatzes(w, e);
    return (!von || t >= von) && (!bis || t <= bis);
  };
  const desKastens = () => (week ? weekEinsaetze(week) : []).filter((e) => String(e.block) === String(biText) && passt(week, e));
  // ============================================================
  //  06.10.2026 — UN LN COUVRE TOUS LES KÄSTEN DE SA BAUSTELLE.
  //
  //  Mesuré sur la démo : le LN de Karlsruhe Gbf porte `baustelle` =
  //  « 28.09-04.10.26|0 », mais sa grappe a DEUX Kästen, sur deux semaines.
  //  Cette fonction ne lisait que le premier : Mitarbeiter 71, Sakra (325
  //  BÜP) de la seconde semaine, n'était ni destinataire ni compétent pour sa
  //  zone, et le Bauüberwacher ne pouvait pas signer sur son appareil. La
  //  porte `nachfuehren` reçoit pourtant tous les Kästen, mais ne s'en sert que
  //  pour retrouver une chaîne : le document n'en porte qu'un.
  //
  //  LA RÈGLE, selon la FORME de la période, pas selon le modèle :
  //   · une sélection de JOURS (`tage`) appartient à UNE semaine : le Kasten
  //     seul, comme toujours ;
  //   · une PLAGE de dates (le LN, « je Baustelle, für den gesamten
  //     Leistungszeitraum ») : tous les Kästen de la grappe dont ce Kasten fait
  //     partie, filtrés par la même plage et la même A-Nummer.
  //  Une grappe introuvable rend le Kasten seul : jamais moins qu'avant.
  // ============================================================
  if (tage) return desKastens();
  const kaesten = kaestenDerGrappe(data.weeks, txt(dok.baustelle));
  // MA-2 · 23.12.2026 — DER MITARBEITER HAT NUR SEINE EIGENEN KÄSTEN (app_state_eigen_viele_lesen leert die anderen).
  // Hängt der LN am ANDEREN Kasten seiner Baustelle, ist die Grappe hier nicht zu finden : er sah das Dokument nie und
  // las « Alles erledigt ». Das Dokument trägt seine Kästen selbst (`baustellen`, fix:dokument_baustellen_1222).
  if (!kaesten) return Array.isArray(dok.baustellen) && dok.baustellen.length ? ausSeinenKaesten(data.weeks, dok, passt) : desKastens();
  const out = [];
  for (const { kasten, week: w } of kaesten) {
    const bi = txt(kasten && kasten.key).split("|")[1];
    if (!w || bi == null) continue;
    for (const e of weekEinsaetze(w)) if (String(e.block) === String(bi) && passt(w, e)) out.push(e);
  }
  return out;
}

// L'index « clé de Kasten → Kästen de sa grappe », calculé UNE fois par plan.
// La Mappe appelle `einsaetzeDesDokuments` pour chaque document à chaque
// rendu : refaire les grappes à chaque appel coûterait un balayage du plan par
// document, sur un téléphone. Le cache vit tant que l'objet `weeks` vit ; un
// plan qui change est un AUTRE objet, et l'index se refait.
const GRAPPEN_INDEX = new WeakMap();
function ausSeinenKaesten(weeks, dok, passt) {
  const out = [];
  for (const k of new Set([txt(dok.baustelle), ...dok.baustellen.map(txt)])) {
    const [tag, bi] = k.split("|"), w = weeks.find((x) => x && x.tag === tag);
    if (w && bi != null) for (const e of weekEinsaetze(w)) if (String(e.block) === bi && passt(w, e)) out.push(e);
  }
  return out;
}
function kaestenDerGrappe(weeks, key) {
  if (!Array.isArray(weeks) || !key) return null;
  let idx = GRAPPEN_INDEX.get(weeks);
  if (!idx) {
    idx = new Map();
    for (const g of checklisteGrappen({ weeks })) {
      const ks = gruppenKaesten(weeks, g);
      for (const x of ks) {
        const k = x && x.kasten ? txt(x.kasten.key) : "";
        if (k && !idx.has(k)) idx.set(k, ks);
      }
    }
    GRAPPEN_INDEX.set(weeks, idx);
  }
  return idx.get(key) || null;
}

/** Le MOT du modèle, celui que l'homme sur la voie lit. Un modèle que la
 *  maison ne connaît pas ne reçoit pas un mot inventé : `null`, et l'écran
 *  écrit « Dokument ». */
export function wortDerVorlage(vorlage) {
  const v = txt(vorlage);
  if (v === CHECKLISTE_VORLAGE) return "Checkliste";
  if (v === KONTROLLE_VORLAGE_ID) return "Kontrolle";
  if (istLnwVorlage(v)) return "Leistungsnachweis";
  return null;
}

/** L'ordre des trois : la Checkliste, la Kontrolle, le Leistungsnachweis ;
 *  un modèle inconnu ferme la marche, il ne se glisse pas au milieu. */
const WORT_RANG = { Checkliste: 0, Kontrolle: 1, Leistungsnachweis: 2 };

/**
 *  LES DOCUMENTS QUI CONCERNENT CETTE SCHICHT, et ce que CETTE personne peut
 *  y signer.
 *
 *  `dokumente` non lu (tout ce qui n'est pas un tableau, `null` compris) rend
 *  `{ gemessen: false }` : l'écran écrit « nicht gemessen » et ne rassure
 *  personne. Un `[]` rendu pour une lecture qui n'a pas eu lieu serait le
 *  n°450 — « pas de document à signer » affirmé sur rien.
 *
 *  UNE SEULE VERSION PAR CHAÎNE. La liste porte toutes les versions ; la
 *  Mappe ne montre que celle qui FAIT FOI (`aktuelleVersion` : la plus récente
 *  qui n'est ni archivée ni refusée). Montrer les archives ferait signer une
 *  feuille que le plan a déjà remplacée.
 *
 *  `fuerMich` : les zones que cette personne-là peut signer, jugées par
 *  `darfZoneUnterschreiben` — jamais par une règle recopiée ici. Le refus
 *  `kunde_ohne_name` COMPTE comme un droit : c'est la zone du client, sur
 *  l'appareil de la Sakra, et il ne manque que le nom qu'il tapera lui-même
 *  (Wortlaut 260).
 */
export function dokumenteDerSchicht(data, e, dokumente, person) {
  if (!Array.isArray(dokumente)) return nichtGemessen();
  if (!data || !Array.isArray(data.weeks) || !e) return nichtGemessen();
  const week = data.weeks.find((x) => x && x.tag === e.weekTag);
  if (!week) return nichtGemessen();
  const schluessel = `${e.weekTag}|${e.block}`;
  const tagIso = tagDesEinsatzes(week, e);

  // LA CHAÎNE SE GROUPE UNE FOIS, ET LA RÈGLE RESTE CELLE D'`objekt.js`.
  //
  // Premier jet : `wurzeln.map((w) => aktuelleVersion(dokumente, w))`. Il
  // rendait le bon résultat et coûtait un carré : `aktuelleVersion` normalise
  // la LISTE ENTIÈRE à chaque appel, une fois par chaîne — sur un magasin de
  // deux mille pièces, c'est plus d'un million de `normDokument` à CHAQUE
  // rendu de la Mappe, sur un téléphone, pour trois documents affichés. La
  // liste se groupe donc en un passage, et `aktuelleVersion` ne voit que la
  // chaîne dont elle juge : la règle (« la plus récente qui n'est ni archivée
  // ni refusée ») n'est pas recopiée ici, elle reçoit simplement moins.
  const gruppen = new Map();
  for (const d of dokumente) {
    const n = normDokument(d);
    if (!n || !n.id) continue;
    const w = n.wurzel || n.id;
    if (!gruppen.has(w)) gruppen.set(w, []);
    gruppen.get(w).push(n);
  }
  const aktuelle = [...gruppen.entries()]
    .map(([w, kette]) => aktuelleVersion(kette, w)).filter(Boolean);

  const liste = [];
  for (const dok of aktuelle) {
    // S079-7 — LA PIECE D'UNE GRAPPE NE SE VOYAIT QUE DEPUIS SON PREMIER
    // KASTEN. L'egalite stricte `dok.baustelle === "<weekTag>|<block>"` cache
    // un LN de grappe a toutes les Schichten des AUTRES Kaesten de la meme
    // grappe — alors que `einsaetzeDesDokuments` (correctif du 06.10) les
    // compte, et que `checklisteDerSchicht` interroge l'APPARTENANCE et non le
    // nom. L'homme sur la voie ne voyait donc pas la feuille qu'il doit signer.
    // L'ancienne egalite reste une voie d'acces : ce test n'ajoute des pieces,
    // il n'en retire aucune.
    const einsaetzeDok = einsaetzeDesDokuments(data, dok) || [];
    const gehoertDazu = txt(dok.baustelle) === schluessel
      || einsaetzeDok.some((x) => x && x.weekTag === e.weekTag
        && String(x.block) === String(e.block) && x.tag === e.tag);
    if (!gehoertDazu) continue;
    const z = dok.zeitraum && typeof dok.zeitraum === "object" ? dok.zeitraum : null;
    const tage = z && Array.isArray(z.tage) ? z.tage.map(Number) : null;
    if (tage) { if (!tage.includes(e.tag)) continue; }
    else {
      const von = isoOderLeer(z && z.von), bis = isoOderLeer(z && z.bis);
      if (von && tagIso < von) continue;
      if (bis && tagIso > bis) continue;
    }
    const gabarit = gabaritFuerDokument(dok);
    const zonen = gabarit ? zonenVon(gabarit, dok) : [];
    const stand = unterschriftenStand(dok, zonen);
    const einsaetze = einsaetzeDok;
    const fuerMich = zonen.filter((zone) => {
      const nein = darfZoneUnterschreiben(zone, person, dok, einsaetze);
      return nein === null || (nein && nein.code === "kunde_ohne_name");
    }).map((zone) => zone.id);
    const wort = wortDerVorlage(dok.vorlage);
    liste.push({
      id: dok.id, wurzel: dok.wurzel || dok.id, vorlage: dok.vorlage, wort,
      version: dok.version, zustand: dok.zustand,
      // `zonen` = toutes les cases du bloc de signatures ; `imApp` = celles
      // qu'un doigt peut signer ici (une case « Blockschrift » n'en est pas
      // une). L'écran compte en `imApp`, comme DokumentAnsicht : deux comptes
      // pour une feuille finiraient par se contredire.
      zonen: stand.gesamt, imApp: stand.imApp,
      unterschrieben: stand.unterschrieben, offen: stand.offenImApp,
      fuerMich, gabarit: !!gabarit,
    });
  }
  liste.sort((a, b) => {
    const ra = WORT_RANG[a.wort] === undefined ? 3 : WORT_RANG[a.wort];
    const rb = WORT_RANG[b.wort] === undefined ? 3 : WORT_RANG[b.wort];
    return ra - rb || txt(a.id).localeCompare(txt(b.id));
  });
  return { gemessen: true, liste };
}

// ============================================================
//  02.10.2026 — LES DOCUMENTS À SIGNER, TOUTES DATES CONFONDUES.
//
//  ÉLARGI AU-DELÀ DU LN sur le second constat de Proprietaire : « même checkliste
//  n existe pas chez franknami ». La cause est la même pour les trois : la
//  Mappe « Heute » ne montre ses documents QUE pour la Schicht du jour. Une
//  personne sans Schicht aujourd'hui (« Für heute steht keine Schicht in
//  deinem Plan ») ne voyait donc AUCUN document, ni LN, ni Checkliste, ni
//  Kontrolle. Cette liste prend les trois modèles que la maison sait nommer
//  (`wortDerVorlage`) ; un modèle inconnu n'y entre pas.
//
//  LE FAIT, signalé par Proprietaire : « celui qui reçoit le Leistungsnachweis
//  a-t-il un écran pour gérer et pour signer ? » Non. Mesuré dans la source :
//   · l'écran « Leistungsnachweise » de la Sakra (SakraLnBereich) est le
//     circuit d'AOÛT. Son hook lit `["ln","state"]`, les DÉPÔTS photo ou
//     PDF ; il ne lit pas le magasin des documents, où vit le LN que le
//     LN-Manager PRÉPARE. Ce LN n'y apparaît jamais ;
//   · le seul endroit où il apparaît est la Mappe « Heute », par
//     `dokumenteDerSchicht` ci-dessus, et SEULEMENT si sa période couvre la
//     Schicht DU JOUR. Or un LN se signe en fin de période, après ses
//     Schichten : envoyé le lendemain, il n'est visible NULLE PART.
//  La règle de signature était juste et complète ; rien ne menait la Sakra
//  jusqu'à elle. C'est « un écran livré sans hôte ».
//
//  CE QUE CETTE LECTURE REND, ET D'OÙ. Tous les LN COURANTS (la dernière
//  version de chaque chaîne, la règle d'`objekt.js`) dont la personne est
//  DESTINATAIRE, par `dokumentEmpfaenger` — la règle de l'envoi, pas une
//  seconde. Aucun filtre de jour : c'est tout l'objet de cette liste.
//
//  POURQUOI LE DESTINATAIRE ET NON « UNE ZONE QU'ELLE PEUT SIGNER ».
//  `darfZoneUnterschreiben` juge les obligations manquantes AVANT la
//  compétence : un LN encore « zu ergänzen » refuse toutes ses zones, à
//  tout le monde. Filtrer par zone signable aurait caché précisément les LN
//  qui attendent quelque chose de la Sakra. Le compte de ce qui lui reste
//  (`fuerMich`) est rendu à part, pour l'écran.
//
//  `null`/non-tableau = PAS LU, et la liste le dit (`gemessen:false`) ; une
//  liste vide est un fait mesuré. Les deux ne se confondent pas.
// ============================================================
/** 07.10.2026 — ce que la ligne attend de la personne, en un mot. */
export const ZU_ART = Object.freeze({
  UNTERSCHREIBEN: "unterschreiben", // une zone à elle, signable maintenant
  WARTET: "wartet",                 // une zone à elle, des obligations manquent
  KENNTNIS: "kenntnis",             // destinataire sans zone : pour information
  FERTIG: "fertig",                 // tout ce que l'app signe est signé
  GETAN: "getan",                   // il a signé, d'autres doivent encore (MA-2, 23.12.2026) — ni un geste, ni « pour information »
});

export function dokumenteZurUnterschrift(data, dokumente, person) {
  if (!Array.isArray(dokumente)) return nichtGemessen();
  if (!data || !Array.isArray(data.weeks)) return nichtGemessen();
  const wer = txt(person && person.name);
  const werId = txt(person && person.maId);
  if (!wer && !werId) return nichtGemessen();

  const gruppen = new Map();
  for (const d of dokumente) {
    const n = normDokument(d);
    if (!n || !n.id || !wortDerVorlage(n.vorlage)) continue;
    const w = n.wurzel || n.id;
    if (!gruppen.has(w)) gruppen.set(w, []);
    gruppen.get(w).push(n);
  }
  const aktuelle = [...gruppen.entries()]
    .map(([w, kette]) => aktuelleVersion(kette, w)).filter(Boolean);

  const sd = data.stammdaten || null;
  const liste = [];
  for (const dok of aktuelle) {
    const einsaetze = einsaetzeDesDokuments(data, dok);
    if (!Array.isArray(einsaetze) || !einsaetze.length) continue;
    const empfaenger = dokumentEmpfaenger(einsaetze, sd);
    const ich = empfaenger.some((p) =>
      (werId && txt(p.maId) === werId) || (wer && gleicherName(p.name, wer)));
    if (!ich) continue;
    const gabarit = gabaritFuerDokument(dok);
    // Wortlaut 510 : la ligne du Mitarbeiter est une zone à lui.
    const zonen = gabarit ? zonenVon(gabarit, dok) : [];
    const stand = unterschriftenStand(dok, zonen);
    const meine = (d) => zonen.filter((zone) => {
      const nein = darfZoneUnterschreiben(zone, person, d, einsaetze);
      return nein === null || (nein && nein.code === "kunde_ohne_name");
    }).map((zone) => zone.id);
    const fuerMich = meine(dok);
    // 07.10.2026 — « À SIGNER » ET « POUR INFORMATION » NE SONT PAS LA MÊME
    // LIGNE. Un destinataire sans zone (l'équipe du chantier) et une personne
    // dont la zone attend des indications obligatoires voyaient la même ligne
    // muette. La zone qui SERA la sienne se mesure sur la même version, ses
    // obligations mises de côté : c'est la seule différence, et elle se nomme.
    const fehlt = offenePflicht(dok).map((o) => o.label);
    const wartet = fuerMich.length || !fehlt.length
      ? [] : meine({ ...dok, zuErgaenzen: [] }).filter((id) => !fuerMich.includes(id));
    const z = dok.zeitraum && typeof dok.zeitraum === "object" ? dok.zeitraum : null;
    // Une semaine introuvable rend « » et non une exception : le jour se tait.
    const tage = einsaetze.map((e) => {
      const w = data.weeks.find((x) => x && x.tag === e.weekTag);
      return w ? tagDesEinsatzes(w, e) : "";
    }).filter(Boolean).sort();
    liste.push({
      id: dok.id, wurzel: dok.wurzel || dok.id, vorlage: dok.vorlage,
      wort: wortDerVorlage(dok.vorlage),
      version: dok.version, zustand: dok.zustand,
      baustelle: txt(einsaetze[0] && einsaetze[0].baustelle) || "—",
      kunde: txt(dok.kunde) || txt(einsaetze[0] && einsaetze[0].kunde),
      von: isoOderLeer(z && z.von) || tage[0] || "",
      bis: isoOderLeer(z && z.bis) || tage[tage.length - 1] || "",
      zonen: stand.gesamt, imApp: stand.imApp,
      unterschrieben: stand.unterschrieben, offen: stand.offenImApp,
      fuerMich, gabarit: !!gabarit,
      // Tout ce que l'app peut signer l'est : il ne reste rien à faire ici.
      fertig: !!gabarit && stand.imApp > 0 && stand.unterschrieben >= stand.imApp,
      wartet, fehlt: wartet.length ? fehlt : [],
    });
    const e = liste[liste.length - 1];
    e.art = e.fertig ? ZU_ART.FERTIG
      : e.fuerMich.length ? ZU_ART.UNTERSCHREIBEN
        : e.wartet.length ? ZU_ART.WARTET
          : (dok.unterschriften || []).some((u) => u && !txt(u.geraet) && (txt(u.maId) ? !!werId && txt(u.maId) === werId : !!wer && gleicherName(u.name, wer)))
            ? ZU_ART.GETAN : ZU_ART.KENNTNIS;
  }
  // Ce qui attend un geste d'abord, puis le plus ancien : un LN qui traîne
  // bloque de l'argent, c'est lui qu'on doit voir en premier.
  liste.sort((a, b) => (a.fertig - b.fertig)
    || ((b.fuerMich.length > 0) - (a.fuerMich.length > 0))
    || ((b.wartet.length > 0) - (a.wartet.length > 0))
    || txt(a.von).localeCompare(txt(b.von))
    || txt(a.id).localeCompare(txt(b.id)));
  return { gemessen: true, liste };
}

/**
 * LE MATÉRIEL ATTENDU. Ce que l'Einsatz nomme sur sa cellule et ce que le
 * magasin dit être chez cette personne : ce sont DEUX faits, et la Mappe ne
 * les confond pas. Elle rend ce qu'on lui donne, et `{gemessen:false}` pour
 * chaque moitié qu'on ne lui a pas donnée.
 */
export function materialDerSchicht(erwartet, beiMir, eigentum = null) {
  const a = Array.isArray(erwartet) ? erwartet : null;
  const b = Array.isArray(beiMir) ? beiMir : null;
  if (a === null && b === null) return nichtGemessen();
  // 01.10.2026 · S4 — CHAQUE ÉQUIPEMENT ATTENDU EST UNE LIGNE, et une ligne
  // porte le geste « Nicht erhalten ». La liste reçue est faite de chaînes
  // (ce que la cellule nomme) ou d'objets (quand la source sait nommer
  // l'article du Lager) : on rend les deux sous la même forme, parce qu'un
  // lecteur qui reçoit parfois l'une et parfois l'autre finit par lire un
  // champ absent comme une absence de fait.
  const posten = a === null ? null : a.map((x) => (x && typeof x === "object"
    ? { name: txt(x.name) || txt(x.artikel), artikelId: txt(x.artikelId) || null,
      menge: x.menge == null ? null : x.menge, einheit: txt(x.einheit) || null }
    : { name: txt(x), artikelId: null, menge: null, einheit: null }))
    .filter((p) => p.name);
  return {
    gemessen: true,
    erwartet: a,
    posten,
    beiMir: b,
    // LA PROPRIÉTÉ N'EST PAS DEVINÉE : `null` dit que le Zusatz n'a pas été
    // lu, et `unbekannt` dit que la Disposition ne l'a pas renseignée. Ce ne
    // sont pas la même chose, et la tâche du Material n'en tire pas la même
    // phrase (concept §5 : « l'app ne suppose pas que Josan doit le fournir »).
    // LE MOT EST POSÉ ICI, pas dans l'écran : `EIGENTUM_LABEL` est le
    // dictionnaire de la maison pour cette famille, et un second jeu de mots
    // dans le composant aurait divergé au premier libellé changé.
    eigentum: eigentum
      ? { ...eigentum, label: EIGENTUM_LABEL[eigentum.wert] || eigentum.wert }
      : null,
  };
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
 * @param {object} quellen  { jetzt, lnState, materialErwartet, materialBeiMir,
 *                            checkliste, dokumente, person }
 * @returns {{ tag, schichten, abschnitte: Array }}
 *
 * UNE SECTION PAR SCHICHT, PAS UNE SECTION POUR TOUTES. Deux chantiers dans la
 * même journée n'ont ni les mêmes contacts, ni les mêmes consignes, ni la même
 * propriété : les fondre donnerait une Mappe qui ne correspond à aucune des
 * deux journées. Chaque Schicht porte donc ses neuf sections.
 */
/** La demande du plan pour CE Kasten. `null` quand ni la table ni la liste
 *  simple n'ont été passées : la section dira « nicht gemessen ». */
function erwartetVonKasten(q, e) {
  const tabelle = q.materialJeKasten;
  if (!tabelle || typeof tabelle !== "object") return q.materialErwartet;
  const k = `${e.weekTag}|${e.block}`;
  const treffer = tabelle instanceof Map ? tabelle.get(k) : tabelle[k];
  // La table couvre TOUT le plan : une clé absente dit « ce Kasten ne prévoit
  // rien », et c'est une mesure, pas une absence de mesure.
  return Array.isArray(treffer) ? treffer : [];
}

export function sakraMappe(data, name, quellen = {}) {
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const jetzt = q.jetzt instanceof Date ? q.jetzt : new Date(q.jetzt || Date.now());
  const heute = tagVon(jetzt);
  // 02.10.2026 — LES DOCUMENTS À SIGNER NE DÉPENDENT PAS DU JOUR. Ils sont
  // lus ici, une fois, et rendus dans LES DEUX retours : une personne sans
  // Schicht aujourd'hui doit voir ce qu'elle a encore à signer, c'est même
  // exactement le cas qui la laissait sans rien.
  const zurUnterschrift = dokumenteZurUnterschrift(data, q.dokumente, q.person);
  const sch = schichtenHeute(data, name, jetzt, q.person && q.person.maId);   // n°139 : AUS = par le nom, tel quel
  const istSakra = istSakraPerson(data, name, q.person && q.person.maId);
  if (!sch.gemessen) return { tag: heute, gemessen: false, schichten: null, zurUnterschrift, istSakra };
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
      // 07.10.2026 — la source d'avant reste lue si un appelant la donne ;
      // sinon, le document de la Checkliste de cette Schicht.
      checkliste: q.checkliste != null ? checklisteDerBaustelle(q.checkliste)
        : checklisteDerSchicht(data, e, q.dokumente),
      nachweis: nachweisDerSchicht(e, q.lnState),
      // Wortlaut 260 et 263 ④⑤ — les documents de CETTE Schicht, avec ce que
      // CETTE personne peut y signer. Sans magasin lu, la section se tait.
      dokumente: dokumenteDerSchicht(data, e, q.dokumente, q.person),
      // 01.10.2026 · S4 — LE MATÉRIEL ATTENDU SE LIT PAR KASTEN, PAS PAR JOUR.
      //
      // `materialErwartet` était UNE liste pour toute la journée. Deux
      // Schichten dans la même journée (un chantier le matin, un autre la
      // nuit) auraient donc reçu la MÊME liste, et la Sakra aurait signalé un
      // manque sur le mauvais chantier. L'hôte peut maintenant passer la
      // demande du plan rangée par Kasten (`materialJeKasten`, clé
      // `weekTag|block`, la graphie que `postfachMaterial` emploie déjà) ; la
      // clé absente veut alors dire « ce Kasten ne prévoit rien », parce que
      // la table couvre tout le plan. Sans table, l'ancien contrat ne change
      // pas d'un caractère.
      material: materialDerSchicht(erwartetVonKasten(q, e), q.materialBeiMir,
        materialEigentum(z)),
      chat: chatDerSchicht(e),
      // 01.10.2026 · S4 (§5) — LES POINTS ENCORE OUVERTS AVANT CETTE
      // VACATION. Ils viennent de la file unique, filtrés sur cette Schicht
      // et sur cette personne. Sans monde mesuré (`q.welt` absent), la
      // l'en-tête rend `{gelesen:false}` et l'écran écrit « nicht gemessen » :
      // « aucun point » serait un inconnu montré comme un fait. Le mot est
      // `gelesen` et non `gemessen` parce que c'est celui de la file
      // (`fileGelesen`) : deux mots pour une idée finiraient par vouloir dire
      // deux choses.
      kopf: mappeKopf(q.welt, {
        schicht: { sid: txt(e.sid), baustelle: txt(e.baustelle), tag: tagVon(dayDate(e.monday, e.tag)) },
        person: name,
      }),
    };
  });
  return { tag: heute, gemessen: true, schichten, zurUnterschrift, istSakra };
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
