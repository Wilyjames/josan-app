// ============================================================
//  SMART v2 · LOT H, PARTIE 1 · 07.10.2026 — LE WÖRTERBUCH DE LA MAISON.
//  (Concept V2 §6 : « les corrections nourrissent le Wörterbuch de la maison
//  tenu par l'Administrator » ; §15 réponse 9 de le propriétaire : « L'Administrator
//  seul » — « Les corrections sont proposées par tous, acceptées par
//  l'Administrator, avec provenance et date. »)
//
//  CE QU'IL FAIT : il retient qu'un MOT écrit par quelqu'un (« kandl »,
//  « Herr Adel », « bf neustadt ») veut dire un NOM de la maison (la
//  Baustelle « Kandel », la personne « Adel Muster »…). Rien d'autre.
//
//  CE QU'IL NE FAIT JAMAIS : aucune règle de droit ni d'argent n'en sort. Il
//  ne résout que des noms, cinq sortes nommées (`BEDEUTUNG_ARTEN`). Et une
//  PROPOSITION ne résout rien : seul un mot ACCEPTÉ par une personne nommée
//  est lu par `aufloesen`. Sinon n'importe qui ferait dire à Josan ce qu'il
//  veut en écrivant une correction.
//
//  TROIS ÉTATS : vorgeschlagen, angenommen, abgelehnt. Un refus porte son
//  MOTIF (une décision sans raison se lit comme un caprice). Chaque acte est
//  daté et signé (`von`, `zeit` ; `entschiedenVon`, `entschiedenAm`).
//
//  LA LISTE EST INJECTÉE : ce fichier ne lit ni n'écrit aucun magasin. Le
//  Wörterbuch appartient à la maison, pas à un appareil : le repository de
//  la maison le portera, et c'est lui qui gardera les droits (l'Administrator
//  seul accepte). Les fonctions rendent une NOUVELLE liste, ou un refus
//  nommé ; elles ne modifient jamais celle qu'on leur donne.
// ============================================================
import { namensSchluessel } from "../format.js";

const txt = (v) => String(v == null ? "" : v).trim();

export const WB_STAND = Object.freeze({
  VORGESCHLAGEN: "vorgeschlagen",
  ANGENOMMEN: "angenommen",
  ABGELEHNT: "abgelehnt",
});
export const WB_STAENDE = Object.freeze(Object.values(WB_STAND));

/** Les cinq sortes de NOMS que le Wörterbuch résout, et aucune autre. */
export const BEDEUTUNG_ARTEN = Object.freeze(["baustelle", "person", "kunde", "funktion", "ort"]);
export const BEDEUTUNG_ART_TEXT = Object.freeze({
  baustelle: "Baustelle", person: "Person", kunde: "Kunde", funktion: "Funktion", ort: "Ort",
});

/** Les refus, nommés. Le texte est une clé de traduction. */
export const WB_REFUS = Object.freeze({
  ungelesen: "Das Wörterbuch wurde nicht gelesen: es wird nichts geschrieben.",
  wort_leer: "Ein leeres Wort lässt sich nicht eintragen.",
  art_unbekannt: "Diese Art von Bedeutung kennt das Wörterbuch nicht: nur Namen (Baustelle, Person, Kunde, Funktion, Ort).",
  name_leer: "Die Bedeutung braucht einen Namen.",
  ohne_person: "Wer einträgt oder entscheidet, wird mit Namen eingetragen.",
  unbekannt: "Diesen Eintrag gibt es nicht.",
  schon_entschieden: "Dieser Eintrag ist schon entschieden.",
  grund_fehlt: "Eine Ablehnung braucht einen Grund.",
  schon_angenommen: "Dieses Wort hat schon eine angenommene Bedeutung.",
});
const refus = (code) => ({ refus: { code, text: WB_REFUS[code] } });

/** Le mot normalisé : minuscules, espaces resserrés, SANS diacritiques
 *  (« Kändel » et « kandel » sont le même mot), ß → ss. */
export function wortSchluessel(x) {
  return namensSchluessel(x)
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss").replace(/\s+/g, " ").trim();
}

/** L'identifiant d'une entrée : le mot, la sorte et le nom. Une même
 *  proposition faite deux fois est UNE entrée. */
export const eintragId = (wort, bedeutung) =>
  `${wortSchluessel(wort)}|${txt(bedeutung && bedeutung.art)}|${wortSchluessel(bedeutung && bedeutung.name)}`;

const liesListe = (liste) => (Array.isArray(liste) ? liste : null);

/** PROPOSER : tout le monde peut, la proposition ne résout rien tant
 *  qu'elle n'est pas acceptée. Rejouée, elle ne double pas. */
export function vorschlagen(liste, { wort, bedeutung, von, zeit = null } = {}) {
  const alt = liesListe(liste);
  if (!alt) return refus("ungelesen");
  const w = wortSchluessel(wort);
  if (!w) return refus("wort_leer");
  const art = txt(bedeutung && bedeutung.art);
  if (!BEDEUTUNG_ARTEN.includes(art)) return refus("art_unbekannt");
  const name = txt(bedeutung && bedeutung.name);
  if (!name) return refus("name_leer");
  const wer = txt(von);
  if (!wer) return refus("ohne_person");
  const id = eintragId(w, { art, name });
  const da = alt.find((e) => e && e.id === id);
  if (da) return { liste: alt, eintrag: da, unveraendert: true };
  const eintrag = Object.freeze({
    id, wort: w, bedeutung: Object.freeze({ art, name }),
    von: wer, zeit: txt(zeit) || new Date().toISOString(),
    stand: WB_STAND.VORGESCHLAGEN, grund: null, entschiedenVon: null, entschiedenAm: null,
  });
  return { liste: [...alt, eintrag], eintrag };
}

function entscheiden(liste, id, wer, zeit, stand, grund) {
  const alt = liesListe(liste);
  if (!alt) return refus("ungelesen");
  const person = txt(wer);
  if (!person) return refus("ohne_person");
  const i = alt.findIndex((e) => e && e.id === txt(id));
  if (i < 0) return refus("unbekannt");
  const e = alt[i];
  if (e.stand !== WB_STAND.VORGESCHLAGEN) return refus("schon_entschieden");
  if (stand === WB_STAND.ANGENOMMEN) {
    // UN MOT, UN SENS : accepter une seconde lecture du même mot ferait
    // résoudre au hasard. La première acceptée tient ; l'autre se refuse.
    const konkurrent = alt.find((x) => x && x !== e && x.stand === WB_STAND.ANGENOMMEN && x.wort === e.wort);
    if (konkurrent) return refus("schon_angenommen");
  }
  const neu = Object.freeze({ ...e, stand, grund: grund || null,
    entschiedenVon: person, entschiedenAm: txt(zeit) || new Date().toISOString() });
  const liste2 = alt.slice();
  liste2[i] = neu;
  return { liste: liste2, eintrag: neu };
}

/** ACCEPTER : la personne nommée (la porte de la maison gardera que c'est
 *  l'Administrator). */
export const annehmen = (liste, id, wer, zeit = null) =>
  entscheiden(liste, id, wer, zeit, WB_STAND.ANGENOMMEN, null);

/** REFUSER : avec un motif, toujours. */
export function ablehnen(liste, id, wer, grund, zeit = null) {
  const g = txt(grund);
  if (!g) return refus("grund_fehlt");
  return entscheiden(liste, id, wer, zeit, WB_STAND.ABGELEHNT, g);
}

/** LIRE : la bedeutung ACCEPTÉE d'un mot, ou `null`. Jamais une proposition,
 *  jamais un refus. Une liste non lue rend `null` aussi : on ne devine pas. */
export function aufloesen(liste, text) {
  const alt = liesListe(liste);
  if (!alt) return null;
  const w = wortSchluessel(text);
  if (!w) return null;
  const e = alt.find((x) => x && x.stand === WB_STAND.ANGENOMMEN && x.wort === w);
  return e ? { art: e.bedeutung.art, name: e.bedeutung.name } : null;
}

/** Les entrées par état, pour l'écran. `null` quand la liste n'est pas lue. */
export function woerterbuchLage(liste) {
  const alt = liesListe(liste);
  if (!alt) return null;
  const je = {};
  for (const s of WB_STAENDE) je[s] = alt.filter((e) => e && e.stand === s);
  return { offen: je[WB_STAND.VORGESCHLAGEN], angenommen: je[WB_STAND.ANGENOMMEN],
    abgelehnt: je[WB_STAND.ABGELEHNT], gesamt: alt.length };
}
