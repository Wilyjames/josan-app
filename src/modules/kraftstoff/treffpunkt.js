// ============================================================
//  KRAFTSTOFF, 3e REGLE DE PROPRIETAIRE — LE TREFFPUNKT DU CHANTIER, PROPOSE.
//
//  « les adresses des chantier sont pour la plus par les adresse donner dans
//  le treffpunkt... dans le anfrage de carburant ca doit donner la possibilite
//  d ubernehmen le treffpunkt quand il s agit d un chantier » — « ca doit
//  proposer le treffpunkt qui est lier au chantier » (22.10, 23 h 45).
//
//  CE QUI MANQUAIT, MESURE : le mot « Treffpunkt » est ABSENT du module
//  kraftstoff. Il vit ailleurs — la bibliotheque lib/treffpunkt.js et le champ
//  `tp` d'une cellule de plan (woche.js, `leererTag`). La maison le connait ;
//  la Tankanfrage ne le connait pas. C'est un LIEN a faire, pas une donnee a
//  creer, et c'est pourquoi ce fichier ne contient aucun magasin.
//
//  LE PIEGE EST NOMME PAR LA MAISON (App.jsx:373) : « le Treffpunkt est un
//  champ LIBRE — parfois une adresse, parfois… ». dispoImport.js compte CENT
//  QUATRE-VINGT-DIX-NEUF cellules du genre « Treffpunkt: 07:00 ». Proposer le
//  `tp` tel quel remplirait une Tankanfrage avec UNE HEURE — et « jamais
//  impose en silence » serait devenu « impose, et faux ».
//
//  D'OU UNE LECTURE CONSERVATRICE. Elle rend une adresse SEULEMENT quand elle
//  en reconnait une ; sinon `null`, qui veut dire « rien a proposer » — et
//  l'ecran n'affiche alors AUCUN bouton. Un bouton absent est honnete ; un
//  bouton qui colle « 07:00 » dans une adresse apprend a ne plus lire les
//  propositions.
//
//  AUCUNE AUTORITE NEUVE (n°326) : le code postal vient de `plzVon`
//  (lib/geo.js), le decoupage du lien de `treffpunktTeile` (lib/treffpunkt.js),
//  et la reconnaissance d'un nom de chantier de `gleicherName` (lib/format.js).
//  Je n'ecris pas un second juge de PLZ a cote du leur.
//
//  ET CE FICHIER NE REND QUE DES FAITS. Le bouton « Treffpunkt ubernehmen »
//  est un ecran ; le champ reste modifiable ; rien n'est ecrit ici.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { treffpunktTeile } from "../../lib/treffpunkt.js";
import { punktAusKartenUrl, punktAusText, istKurzLink, istKartenLink } from "../../lib/kartenpunkt.js";
import { plzVon } from "../../lib/geo.js";
import { adresseGenau } from "./logic.js";   // HOTFIX TANK 07.12 : la même règle que l'étape ② (Straße + Ort)

/** Le motif du refus — ce que le banc relit, et ce que l'ecran peut dire au
 *  lieu de se taire. Un refus dit toujours pourquoi. */
export const TREFFPUNKT_GRUND = Object.freeze({
  zeit: "une heure, pas un lieu",
  ohneStrasse: "ni code postal ni rue avec numero — on ne devine pas",
  nurLink: "un lien de carte, pas un texte d adresse",
});

//  « 07:00 », « 7:00 », « 07.00 », « 07:00 Uhr », « 6:30 h » — les 199 cellules
//  de dispoImport. Ancree des deux cotes : « Gleis 7, 07:00 » n'est PAS une
//  heure nue, c'est un lieu AVEC une heure, et son adresse compte.
const ZEIT_RE = /^\d{1,2}\s*[:.]\s*\d{2}(\s*(uhr|h))?$/i;

//  UNE RUE AVEC SON NUMERO : au moins trois lettres, puis un chiffre quelque
//  part apres. « Rheinhafenstr. 4 » passe, « Herr Berger » non, « 07:00 » non
//  (aucune lettre). Volontairement grossier : ce juge doit se TROMPER DU BON
//  COTE — refuser une vraie adresse coute un bouton qui ne s'affiche pas,
//  accepter une heure coute une Tankanfrage fausse.
const STRASSE_RE = /[A-Za-zÀ-ÿ]{3,}[^\d]*\d/;

/** UN TREFFPUNKT LIBRE, JUGE. Rend `null` quand il n'y a rien du tout ;
 *  sinon `{ adresse, url, host, plz, grund }` ou `adresse` vaut `null` tant
 *  qu'on n'a pas reconnu un lieu — et `grund` dit alors pourquoi. */
export function treffpunktAdresse(tp) {
  const roh = clean(tp);
  if (!roh) return null;
  const { text, url, host } = treffpunktTeile(roh);
  const t = clean(text);
  const lien = url || null;
  if (!t)
    return lien ? { adresse: null, url: lien, host: host || "", plz: "",
      grund: TREFFPUNKT_GRUND.nurLink } : null;
  if (ZEIT_RE.test(t))
    return { adresse: null, url: lien, host: host || "", plz: "",
      grund: TREFFPUNKT_GRUND.zeit };
  const plz = plzVon(t);
  if (plz || STRASSE_RE.test(t))
    return { adresse: t, url: lien, host: host || "", plz, grund: "" };
  return { adresse: null, url: lien, host: host || "", plz: "",
    grund: TREFFPUNKT_GRUND.ohneStrasse };
}

/** LA PROPOSITION A L'ECRAN DE L'ANFRAGE (ordre de Proprietaire, 23.10, §0 bis
 *  point 7, A3) : « ca doit proposer le treffpunkt qui est lier au
 *  chantier », et « ubernehmen » reste un GESTE du Mitarbeiter, jamais un
 *  remplissage automatique. AUCUNE AUTORITE NEUVE : ceci appelle
 *  `treffpunktFuerBaustelle` ci-dessous, rien de plus — pas un second juge.
 *
 *  Rend `null` quand il n'y a RIEN A PROPOSER : pas de Treffpunkt lisible
 *  pour ce chantier, un desaccord entre deux Treffpunkte differents (on ne
 *  choisit pas a la place du demandeur), ou la Ziel-Adresse courante est
 *  DEJA ce Treffpunkt (rien de neuf). Sinon, rend `{ adresse, url, host,
 *  plz }`, pret pour un bouton « Treffpunkt ubernehmen ». */
export function treffpunktVorschlag({ baustelle = "", schichten = [], aktuelleAdresse = "" } = {}) {
  const r = treffpunktFuerBaustelle({ baustelle, eintraege: schichten });
  if (!r || !r.adresse) return null;
  if (clean(r.adresse) === clean(aktuelleAdresse)) return null;
  return r;
}

/** LE TREFFPUNKT LIE A UN CHANTIER, lu dans les cellules du plan.
 *
 *  « ca doit proposer le treffpunkt qui est lier au chantier » : on rassemble
 *  les `tp` LISIBLES des cellules de CE chantier.
 *
 *  ET ON N'IMPOSE PAS EN CAS DE DESACCORD. Deux adresses differentes pour un
 *  meme chantier sont un fait, pas une erreur (un chantier long demenage son
 *  point de rendez-vous) : `eindeutig: false`, `adresse: null`, et les
 *  candidats sont rendus — l'ecran DEMANDE au lieu de choisir a la place du
 *  demandeur. Choisir la premiere serait imposer en silence, ce que l'ordre
 *  refuse mot pour mot.
 *
 *  Rend `null` quand ce chantier n'a aucun Treffpunkt lisible : il n'y a
 *  alors rien a proposer, et rien a afficher. */
export function treffpunktFuerBaustelle({ baustelle = "", eintraege = [] } = {}) {
  const b = clean(baustelle);
  if (!b) return null;
  const gelesen = [];
  for (const e of eintraege || []) {
    if (!e || !gleicherName(e.baustelle, b)) continue;
    const r = treffpunktAdresse(e.tp);
    if (r && r.adresse) gelesen.push(r);
  }
  if (!gelesen.length) return null;
  const kandidaten = [...new Set(gelesen.map((x) => x.adresse))];
  const eindeutig = kandidaten.length === 1;
  const erste = gelesen[0];
  return {
    adresse: eindeutig ? kandidaten[0] : null,
    url: eindeutig ? erste.url : null,
    host: eindeutig ? erste.host : "",
    plz: eindeutig ? erste.plz : "",
    eindeutig,
    kandidaten,
    quelle: "wochenplan",
  };
}

// ============================================================
//  r363.8 · 01.11. — DER TREFFPUNKT DER SCHICHT WIRD DAS ZIEL.
//
//  Inhaber, 01.11. 02:03 Paris (Nachricht an den Koordinator K1, Screenshot
//  MA « Neue Anfrage » ; Auftrag K1-BAU-FUELZIEL) : « Quand on fait le
//  anfrage pour le carburant et qu'on choisit une mission qui est dans le
//  wochebplan, le ziel adresse de la mission, c'est le treffpunkt qui est
//  entré dans le Warenplan concernant cette mission. Corrige »
//
//  Dieser neuere Wortlaut geht der Regel « propose, jamais impose » vom 22.10.
//  vor : der Treffpunkt DIESER Schicht belegt die Ziel-Adresse automatisch
//  vor — sichtbar markiert, jederzeit aenderbar. Was bleibt, ist der Schutz
//  vor der Uhrzeit : eingesetzt wird nur, was nach dem Entfernen von Etikett,
//  Uhrzeiten und Datumsangaben NOCH eine Adresse ist. « Treffpunkt: 07:00 »
//  bleibt draussen, auch wenn `treffpunktAdresse` es als Text gelten liesse.
// ============================================================

/** Woher die Ziel-Adresse kommt — die Marke am Feld liest das. */
export const ZIEL_QUELLE = Object.freeze({
  treffpunkt: "treffpunkt", baustelle: "baustelle", manuell: "manuell",
});

const ETIKETT_RE = /^\s*treffpunkt\s*(ist|am|um|:|-)?\s*/i;
const UHRZEIT_RE = /\b(um|ab|gegen)?\s*\d{1,2}\s*[:.]\s*\d{2}(\s*(uhr|h)\b)?|\b(um|ab|gegen)?\s*\d{1,2}\s*uhr\b/gi;
const DATUM_RE = /\b\d{1,2}\.\s*\d{1,2}\.(\s*\d{2,4})?/g;

/** Der Treffpunkt als ZIEL-Adresse : der Adress-Text ohne Etikett, Uhrzeit
 *  und Datum — oder `null`, wenn danach keine Adresse mehr uebrig ist. */
export function treffpunktZiel(tp) {
  const r = treffpunktAdresse(tp);
  if (!r || !r.adresse) return null;
  const rest = clean(r.adresse.replace(ETIKETT_RE, "").replace(DATUM_RE, " ").replace(UHRZEIT_RE, " ")
    .replace(/\s*,(\s*,)+/g, ",").replace(/^[\s,;·-]+|[\s,;·-]+$/g, ""));
  if (!rest || ZEIT_RE.test(rest)) return null;
  if (!plzVon(rest) && !STRASSE_RE.test(rest)) return null;
  return rest;
}

/** DIE ZIEL-ADRESSE BEI DER WAHL EINER SCHICHT. Rend `{ zielAdresse, zielQuelle }`.
 *  ① Hat der MA das Ziel bei einer vorher gewaehlten Schicht selbst geaendert
 *    (`zielQuelle === "manuell"`, nicht leer) : es bleibt.
 *  ② Sonst : der Treffpunkt dieser Schicht, wenn er eine Adresse ist.
 *  ③ Sonst : wie bisher die Adresse des Kastens/der Baustelle. */
export function zielBeiSchichtwahl({ schicht = null, entwurf = {} } = {}) {
  const s = schicht || {};
  const e = entwurf || {};
  if (!e.besonderheit && e.schichtId && e.zielQuelle === ZIEL_QUELLE.manuell && clean(e.zielAdresse))
    return { zielAdresse: e.zielAdresse, zielQuelle: ZIEL_QUELLE.manuell };
  return zielVorschlagDerSchicht(s);
}

/** Was die Schicht SELBST als Ziel vorschlaegt, ohne Ruecksicht auf eine
 *  Eingabe des MA : der Treffpunkt, wenn er eine Adresse ist, sonst die
 *  Adresse des Kastens/der Baustelle. */
export function zielVorschlagDerSchicht(schicht) {
  const s = schicht || {};
  const ziel = treffpunktZiel(s.tp);
  if (ziel) return { zielAdresse: ziel, zielQuelle: ZIEL_QUELLE.treffpunkt };
  // HOTFIX TANK 07.12 (« l'adresse ne marche pas lorsqu'on met l'adresse du
  // Baustelle ») : sans adresse au Kasten ni au carnet, `zielAdresseVon`
  // (hooks.js) rend le NOM du chantier. Proposé comme « Adresse der
  // Baustelle », il était refusé à l'étape ② (adresseGenau) — une impasse.
  // On ne propose plus que ce que l'étape ② accepte ; sinon le champ reste
  // vide et l'écran dit qu'aucune adresse complète n'est hinterlegt.
  // Une adresse déjà complète passe à l'identique (aucun montant ne change).
  const bau = clean(s.zielAdresse);
  return { zielAdresse: bau && adresseGenau(bau) ? s.zielAdresse : "", zielQuelle: ZIEL_QUELLE.baustelle };
}

/** Folge-Delta B (01.11.) : die Eingabe des MA ist beim Schichtwechsel
 *  GEBLIEBEN (`zielBehalten`) und weicht vom Vorschlag der neuen Schicht ab.
 *  Dann sagt das Ecran es und bietet den Vorschlag an — es ueberschreibt nie.
 *  Rend den Vorschlag `{ zielAdresse, zielQuelle }` oder `null`. */
export function zielBehaltenVorschlag(entwurf, schicht) {
  const e = entwurf || {};
  if (!e.zielBehalten || e.besonderheit || e.zielQuelle !== ZIEL_QUELLE.manuell || !schicht) return null;
  const v = zielVorschlagDerSchicht(schicht);
  if (!clean(v.zielAdresse) || clean(v.zielAdresse) === clean(e.zielAdresse)) return null;
  return v;
}

// ============================================================
//  r363.8 · 01.11. — KARTEN-LINK ODER KOORDINATE : DAS SYSTEM SUCHT DIE ADRESSE.
//
//  Inhaber, 01.11. ~02:10 Paris (Zusatz an den Koordinator K1, Auftrag
//  K1-BAU-FUELZIEL, gekuerzt) : « Le trèffpunkt peut être un lien map ou un
//  point cardinal. Il faudrait que le système puisse [trouver] de ce genre de
//  choses l'adresse correspondante. … Mais le style adresse doit rester
//  éditable. On doit pouvoir, malgré tout, mettre l'adresse qu'on veut. »
//
//  Die Reihenfolge : ① ein Adress-TEXT im Treffpunkt gewinnt (sofort, ohne
//  Netz, `zielBeiSchichtwahl`) ; ② sonst ein Punkt — aus einem Karten-Link
//  oder einer Koordinate im Text, ein Kurz-Link ueber den Server — und dessen
//  Adresse (Rueckwaerts-Geocoding). Scheitert das, bleibt das heutige Ziel,
//  und das Ecran sagt es, mit dem Link zum Oeffnen. Eine Uhrzeit ist nie ein
//  Punkt (`punktAusText` verlangt drei Nachkommastellen).
// ============================================================

/** Was am Treffpunkt ein ORT ist, wenn er keine Adresse als Text ist.
 *  `{ art: "punkt", punkt, url }` | `{ art: "kurzlink", url }` |
 *  `{ art: "link", url }` (Karten-Link ohne lesbaren Punkt) | `null`. */
export function treffpunktOrt(tp) {
  const roh = clean(tp);
  if (!roh || treffpunktZiel(roh)) return null;
  const { text, url } = treffpunktTeile(roh);
  if (url) {
    const p = punktAusKartenUrl(url);
    if (p) return { art: "punkt", punkt: p, url };
    if (istKurzLink(url)) return { art: "kurzlink", url };
  }
  const pt = punktAusText(url ? text : roh);
  if (pt) return { art: "punkt", punkt: pt, url: url || null };
  if (url && istKartenLink(url)) return { art: "link", url };
  return null;
}

/** Die ADRESSE zum Treffpunkt-Ort. Die Wege werden hineingereicht (Bank :
 *  Netz gemockt) : `adresseAusPunkt` (lib/geo.js), `kurzLinkPunkt`
 *  (lib/kartenlink.js). Rend `null` (kein Ort) oder
 *  `{ adresse, url, punkt, grund }` — `adresse` null heisst : gescheitert. */
export async function treffpunktZielAufloesen(tp, { adresseAusPunkt, kurzLinkPunkt } = {}) {
  const ort = treffpunktOrt(tp);
  if (!ort) return null;
  let p = ort.punkt || null;
  if (!p && ort.art === "kurzlink" && kurzLinkPunkt) {
    try { const r = await kurzLinkPunkt(ort.url); p = (r && r.punkt) || null; } catch { p = null; }
  }
  if (!p) return { adresse: null, url: ort.url, punkt: null, grund: ort.art === "kurzlink" ? "kurzlink" : "kein_punkt" };
  let a;
  try { a = adresseAusPunkt ? await adresseAusPunkt(p) : null; } catch { a = null; }
  const anzeige = clean(a && a.adresse && a.adresse.anzeige);
  if (!anzeige || ZEIT_RE.test(anzeige))
    return { adresse: null, url: ort.url, punkt: p, grund: (a && a.grund) || "keine_adresse" };
  return { adresse: anzeige, url: ort.url, punkt: p, grund: "" };
}

/** Das Ergebnis der Aufloesung auf den Entwurf legen — NUR wenn noch dieselbe
 *  Schicht gewaehlt ist und der MA das Ziel nicht inzwischen selbst geaendert
 *  hat. Sonst bleibt der Entwurf, wie er ist (dasselbe Objekt). */
export function zielNachAufloesung(entwurf, schichtId, ergebnis) {
  const e = entwurf || {};
  if (!ergebnis || !ergebnis.adresse) return e;
  if (e.besonderheit || e.schichtId !== schichtId || e.zielQuelle === ZIEL_QUELLE.manuell) return e;
  return { ...e, zielAdresse: ergebnis.adresse, zielQuelle: ZIEL_QUELLE.treffpunkt };
}
