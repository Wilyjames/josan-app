// ============================================================
//  TAGESBERICHT · F3 — CE QUE JOSAN PROPOSE LE SOIR (concept v7 §4 « F2+ · Brouillon et Josan », §0 Q7 ;
//  axe T5 §2.5 ; clé CLIENT `tagesbericht:josan`, en plus de `tagesbericht:modul`).
//
//  CE FICHIER EST PUR. Il reçoit la liste des ordres que Josan tient déjà (son livre des ordres,
//  `lib/assistent/auftraege.js`, lue par l'écran) et rend des LIGNES PROPOSÉES. Il n'écrit rien, ne lit
//  aucun réseau, n'appelle aucun modèle de langue, ne connaît ni le dépôt du module ni ses hooks :
//  JOSAN N'A AUCUNE PORTE D'ÉCRITURE vers le Tagesbericht. C'est l'écran de la personne (TagEditor) qui
//  écrit, par la RPC existante tagesbericht_tag_schreiben, APRÈS le geste nommé « In den Tagesbericht ».
//
//  LES RÈGLES (refus compris, chacune a son banc dans __tests__/josan-abend.test.jsx) :
//   · proposer ≠ écrire : une ligne proposée vit à l'écran ; elle n'entre dans le brouillon que par le geste ;
//   · jamais un statut, jamais Von/Bis, jamais Urlaub/Krank/Frei, jamais un autre jour qu'aujourd'hui :
//     une proposition n'a QUE { feld: "erledigt" | "geplant", text } — rien d'autre ne sort d'ici ;
//   · jamais un champ écrasé : la ligne s'ajoute à la fin (`vorschlagAnhaengen`) ; déjà présente, rien ne change ;
//   · le texte du rapport n'est JAMAIS envoyé à un modèle de langue (Q7, limite du propriétaire), et ce
//     fichier n'en appelle aucun : le brouillon se fait règle par règle, sans modèle ;
//   · aucune donnée de paie : un ordre qui nomme la paie (liste fermée PAIE_WOERTER) n'est jamais proposé ;
//   · ce qui décrit, pas ce qui juge : le titre de l'ordre tel que la personne l'a donné, sans personne, sans
//     question, sans geste, sans heure ; au plus MAX_ZEILEN par temps.
//  Trois états : la liste non lue (`null`) se dit « nicht gelesen », jamais « rien fait aujourd'hui ».
// ============================================================
import { berlinTag } from "../../lib/dates.js";

/** La carte du soir paraît à partir de cette heure (Berlin), comme la Lage (smart/morgenAbend.js : 16 h). */
export const ABEND_AB_STUNDE = 16;
/** Au plus tant de lignes par temps (erledigt, offen) : une carte, pas un relevé. */
export const MAX_ZEILEN = 8;
/** Les champs qu'une proposition de Josan peut viser. JAMAIS zielbezug, jamais status, von, bis. */
export const JOSAN_FELDER = Object.freeze(["erledigt", "geplant"]);
/** Les états d'un ordre que lit la carte (ceux de lib/assistent/auftraege.js, recopiés : aucun import). */
const ERLEDIGT = "erledigt";
const OFFEN = "offen";

/** LISTE FERMÉE des mots de paie : un ordre qui en porte un n'est jamais proposé (P2/P6 : NON ; aucun lien paie). */
export const PAIE_WOERTER = Object.freeze([
  "lohn", "gehalt", "entgelt", "vorschuss", "abrechnung", "urlaub", "abwesenheit", "krank", "zeitbefund",
  "stundenzettel", "arbeitszeitkonto", "überstunden", "ueberstunden", "lohnsteuer", "sozialversicherung", "netto", "brutto",
]);
const PAIE_RE = new RegExp("(" + PAIE_WOERTER.join("|") + ")", "i");

const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();

/** Un titre d'ordre nomme-t-il la paie ? */
export const nenntLohn = (titel) => PAIE_RE.test(txt(titel));

/** L'heure de Berlin d'un instant (0–23), ou null. */
export function berlinStunde(jetzt) {
  try {
    const d = jetzt instanceof Date ? jetzt : new Date(jetzt == null ? Date.now() : jetzt);
    if (isNaN(d)) return null;
    const h = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "numeric", hourCycle: "h23" }).format(d);
    const n = parseInt(h, 10);
    return Number.isFinite(n) ? n % 24 : null;
  } catch { return null; }
}

/** Est-ce le soir (≥ ABEND_AB_STUNDE, Berlin) ? */
export const istAbend = (jetzt) => { const h = berlinStunde(jetzt); return h != null && h >= ABEND_AB_STUNDE; };

/**
 *  LES LIGNES PROPOSÉES DU SOIR.
 *  @param auftraege la liste du livre des ordres, ou null (non lue)
 *  @param opt { heute: "YYYY-MM-DD" (jour de Berlin) }
 *  @returns { gelesen, erledigt: [{ id, feld:"erledigt", text }], offen: [{ id, feld:"geplant", text }] }
 *  Rien d'autre : ni statut, ni heure, ni personne, ni question, ni geste.
 */
export function josanVorschlaege(auftraege, { heute } = {}) {
  if (!Array.isArray(auftraege)) return { gelesen: false, erledigt: [], offen: [] };
  const tag = txt(heute);
  const gesehen = new Set();
  const zeile = (a, feld) => {
    const text = txt(a && a.titel);
    if (!text || nenntLohn(text)) return null;
    const schluessel = feld + "|" + text.toLowerCase();
    if (gesehen.has(schluessel)) return null;
    gesehen.add(schluessel);
    return { id: feld + ":" + (txt(a.id) || text), feld, text };
  };
  const liste = auftraege.filter((a) => a && typeof a === "object");
  const erledigt = liste
    .filter((a) => txt(a.stand) === ERLEDIGT && tag && berlinTag(txt(a.geaendert) || txt(a.zeit)) === tag)
    .map((a) => zeile(a, "erledigt")).filter(Boolean).slice(0, MAX_ZEILEN);
  const offen = liste
    .filter((a) => txt(a.stand) === OFFEN)
    .map((a) => zeile(a, "geplant")).filter(Boolean).slice(0, MAX_ZEILEN);
  return { gelesen: true, erledigt, offen };
}

/**
 *  AJOUTER une ligne proposée à un champ, sans jamais l'écraser : à la fin, sur une ligne neuve ;
 *  déjà présente (même ligne), le texte revient tel quel. Une ligne vide ne change rien.
 */
export function vorschlagAnhaengen(alt, zeile) {
  const a = alt == null ? "" : String(alt);
  const z = txt(zeile);
  if (!z) return a;
  if (a.split("\n").some((l) => txt(l.replace(/^\s*[-*]\s+/, "")) === z)) return a;
  if (!a.trim()) return "- " + z;
  return a.replace(/\s+$/, "") + "\n- " + z;
}
