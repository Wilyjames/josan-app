// ============================================================
//  V2 · GEDÄCHTNIS · einstellen.js (fenêtre V2, Lot R9.1, 18.12.2026) — « PERSONAL EINSTELLEN? » (concept 15.3, exemple
//  « Dois-je recruter 53 personnes ? », E2-273 à E2-277).
//  La réponse cible : le déficit estimé par fonction (« −53 », Deckung), les postes ouverts contrôlés bloc par bloc
//  (V1 Machbarkeit), le contrôle COMMUN de la semaine (V2) — trois chiffres qui mesurent des choses différentes
//  (zeit/lage.js deckungUndMachbarkeit) ; puis les dates et fonctions qui justifieraient un renfort, les hypothèses de
//  disponibilité, ce qui a déjà été essayé ; et la conclusion « besoin durable » reste OUVERTE tant que les semaines
//  suivantes ne sont pas lues (E2-277). Deux gestes : ouvrir le contrôle commun de la semaine ; « als Übung öffnen » (copie).
//  Ce fichier n'est pas l'un des six types du tableau 15.3 (FRAGETYPEN reste à 6) : c'est la question-exemple du concept.
//  Aucun chiffre sans source moteur ; un chiffre absent est « nicht gelesen », jamais inventé. Aucun nom, aucun montant.
//  PUR : importe seulement zeit/lage.js.
// ============================================================
import { deckungUndMachbarkeit } from "../zeit/lage.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const ganz = (n) => Number.isInteger(n) && n >= 0;

/** La demande vise-t-elle l'embauche ? (« einstellen », « rekrutieren », « mehr Personal », « neue Mitarbeiter »…) */
export function istEinstellenFrage(text) {
  const t = txt(text).toLowerCase();
  return /(einstell(en|ung)|rekrutier\w*|neue[ns]?\s+(leute|mitarbeiter\w*|kräfte|personal)|mehr\s+(leute|personal|mitarbeiter\w*)|personal\s+(aufstocken|aufbauen))/.test(t);
}

export const ZIEL_GEMEINSAM = Object.freeze({ view: "plan", anker: "v2.dossier.172" });
export const ZIEL_UEBUNG = Object.freeze({ view: "plan", anker: "v2.vergleich" });

/**
 * @param o.deckung    { personentageFehlen, kw } | null — Deckung par fonction (V1) ; null = nicht gelesen
 * @param o.v1         { gelesen, posten, luecken, text } | null — Machbarkeit bloc par bloc (anschluss gesamtEcht v1Machbarkeit)
 * @param o.verdikte   verdicts V2 de la semaine, DÉJÀ filtrés par les droits du lecteur (forme des écrans)
 * @param o.vergleich  { vorher, nachher } postes tenus sans / avec un renfort par poste ouvert (copie) | null
 * @param o.folgewochen  nombre de semaines suivantes lues (0 / null = non lues)
 * @returns { kopf, zeilen: [{ text, ziel? }], schluss, offen: bool, zahlen: [{ name, wert, einheit, quelle }], fehlendeDaten, aktionen }
 */
export function einstellenAntwort({ deckung = null, v1 = null, verdikte = [], vergleich = null, folgewochen = null } = {}) {
  const v = Array.isArray(verdikte) ? verdikte : [];
  const nicht = v.filter((x) => x && x.zustand === "nicht_moeglich");
  const bedingt = v.filter((x) => x && x.zustand === "zu_bestaetigen");
  const fehlendeDaten = [];
  const deckungGelesen = !!deckung && ganz(deckung.personentageFehlen);
  const v1Gelesen = !!v1 && v1.gelesen === true && ganz(v1.posten);
  if (!deckungGelesen) fehlendeDaten.push("Deckung je Funktion (Personentage) nicht gelesen");
  if (!v1Gelesen) fehlendeDaten.push("V1 (Machbarkeit) nicht gelesen");
  if (!ganz(folgewochen) || folgewochen === 0) fehlendeDaten.push("Folgewochen nicht gelesen");

  const zeilen = [];
  if (deckungGelesen && v1Gelesen) {
    const d = deckungUndMachbarkeit({ deckung, machbarkeit: { offen: v1.posten, machbar: v1.posten - (ganz(v1.luecken) ? v1.luecken : 0) },
      gemeinsam: { posten: v.length, gedeckt: v.length - nicht.length, fehlen: nicht.length, vollstaendig: true } });
    for (const z of d.zeilen) zeilen.push({ text: z.key === "gemeinsam" ? `${v.length - nicht.length} von ${v.length} Schichten gemeinsam besetzbar · ${nicht.length} nicht` : z.satz });
    zeilen.push({ text: d.erklaerung });
  } else {
    zeilen.push({ text: deckungGelesen ? `${deckung.personentageFehlen} Personentage fehlen rechnerisch${deckung.kw ? ` · KW ${deckung.kw}` : ""} · nach Funktion` : "Deckung je Funktion: nicht gelesen" });
    zeilen.push({ text: v1Gelesen ? `${v1.posten} offene Stellen einzeln geprüft (V1)` : "Offene Stellen einzeln (V1): nicht gelesen" });
    zeilen.push({ text: `${v.length - nicht.length} von ${v.length} Schichten gemeinsam besetzbar · ${nicht.length} nicht` });
  }
  // les dates et fonctions qui justifieraient un renfort (E2-276)
  for (const x of nicht) zeilen.push({ text: `Begründet Verstärkung: ${txt(x.tag) || "Tag ?"} · ${txt(x.baustelle) || "—"}${Array.isArray(x.fehlend) && x.fehlend.length ? ` · fehlt ${x.fehlend.join(", ")}` : ""}`, ziel: ZIEL_GEMEINSAM });
  if (bedingt.length) zeilen.push({ text: `Annahme: ${bedingt.length} ${bedingt.length === 1 ? "Schicht hängt" : "Schichten hängen"} an noch offenen Bestätigungen (Verfügbarkeit, Qualifikation) – nicht als sicher gezählt` });
  if (vergleich && ganz(vergleich.vorher) && ganz(vergleich.nachher)) zeilen.push({ text: `Schon geprüft (Kopie): mit Verstärkung je offenem Posten ${vergleich.vorher} → ${vergleich.nachher} Posten besetzt, Kosten nicht gemessen`, ziel: ZIEL_UEBUNG });

  const offen = !ganz(folgewochen) || folgewochen === 0;
  const schluss = nicht.length === 0
    ? "Diese Woche ist gemeinsam besetzbar: aus dieser Woche folgt keine Einstellung."
    : `Diese Woche fehlen gemeinsam ${nicht.length} ${nicht.length === 1 ? "Schicht" : "Schichten"}. ${offen ? "Ob der Bedarf dauerhaft ist, bleibt offen: die Folgewochen sind nicht gelesen." : `In ${folgewochen} gelesenen Folgewochen prüfen, bevor eingestellt wird.`} Eine Einstellung entscheidest du.`;
  const zahlen = [
    { name: "Schichten", wert: v.length, einheit: "", quelle: "motor" },
    { name: "nicht gemeinsam besetzbar", wert: nicht.length, einheit: "", quelle: "motor" },
    ...(deckungGelesen ? [{ name: "Personentage fehlen", wert: deckung.personentageFehlen, einheit: "", quelle: "motor" }] : []),
    ...(v1Gelesen ? [{ name: "offene Stellen (V1)", wert: v1.posten, einheit: "", quelle: "motor" }] : []),
  ];
  return {
    kopf: "Personal einstellen? Drei Zahlen, die Verschiedenes messen:",
    zeilen, schluss, offen: nicht.length > 0 && offen, zahlen, fehlendeDaten,
    aktionen: [{ text: "Gemeinsame Prüfung dieser Woche öffnen", ziel: ZIEL_GEMEINSAM }, { text: "Als Übung öffnen (Kopie)", ziel: ZIEL_UEBUNG }],
  };
}
