// ============================================================
//  02.11.2026 · LN-ZENTRALE — AUSGABE · EINGANG · BEARBEITUNG · ZUORDNUNG.
//
//  Inhaber, 02.11.2026 : « a ausgabe rückgabe où sont les fonctions et les
//  détails pour gérer les documents ? où sont les menus ? … D'un côté les
//  Leistungsnachweise envoyés aux Mitarbeiter (subdivisés : vorbereitet par
//  l'app et papier). De l'autre ceux reçus des Mitarbeiter. Ensuite la
//  Bearbeitung, subdivisée en refusés et acceptés … le tout avec des menus
//  cliquables et tous les détails possibles. Ensuite vient la Zuordnung. »
//
//  CE FICHIER EST PUR : il range les Baustellenboxen de la semaine (celles
//  que lit déjà le Reiter « Ohne LN (Zeitraum) », `lnBaustellenboxen`) dans
//  les quatre menus et leurs sous-menus. Aucune deuxième règle de statut :
//  `lnStatus`, `needsLn`, `bestaetigt`, `dokument` et les remises
//  (`lnEinreichungen`) sont ceux de la tafel. Rien n'est écrit.
//
//  UNE BOX PEUT ÊTRE DANS PLUSIEURS MENUS — c'est voulu : un LN reçu
//  (Eingang) est aussi « à traiter » (Bearbeitung) et attend sa Zuordnung.
//  Chaque menu répond à UNE question, pas à une partition.
// ============================================================
import { lnEinreichungen } from "./lnTafelStand.js";

const TAGE_MIT = (box, liste) => (box && Array.isArray(box.tage) ? box.tage : []).some((t) => liste.includes(t && t.lnStatus));

/** Ce que la box est, en mots simples, pour les menus. Pur. */
export function boxArt(box, lnState = {}) {
  const st = box && box.lnStatus;
  const einreichungen = lnEinreichungen(box, lnState);
  const vorbereitet = !!(box && (box.dokument || st === "abgeleitet" || st === "unterschrieben" || box.quelle === "plan"));
  const zuPruefen = st === "eingereicht" || TAGE_MIT(box, ["eingereicht"]);
  const abgelehnt = st === "abgelehnt" || TAGE_MIT(box, ["abgelehnt"]);
  const angenommen = st === "akzeptiert" || st === "unterschrieben";
  const eingegangen = einreichungen.length > 0 || zuPruefen || abgelehnt || angenommen;
  const zuordnungOffen = !!(box && box.needsLn && (zuPruefen || abgelehnt));
  const zugeordnet = !!(box && box.bestaetigt);
  const quellen = [...new Set(einreichungen.map((e) => e.quelle))];
  return { vorbereitet, papier: !vorbereitet, zuPruefen, abgelehnt, angenommen, eingegangen,
    zuordnungOffen, zugeordnet, einreichungen, quellen, vomMitarbeiter: quellen.includes("mitarbeiter"),
    nochDraussen: !eingegangen && !vorbereitet };
}

/** Die Menüs, in Reihenfolge. `wer` liest die `boxArt`. */
export const LN_ZENTRALE_MENUES = Object.freeze([
  { id: "ausgabe", ic: "📤", titel: "Ausgabe an Mitarbeiter",
    unter: "Was an Sakra/Mitarbeiter ausgegeben ist — ein LN je Baustelle und Leistungszeitraum (Periodizität des Kunden).",   // AUD-D08-422 (04.11.2026) : UNE règle d'unité, dite pareil partout
    teile: [
      { id: "ausgabe-alle", label: "Alle ausgegeben", wer: () => true },
      { id: "ausgabe-app", label: "Vorbereitet (App)", wer: (a) => a.vorbereitet },
      { id: "ausgabe-papier", label: "Papier", wer: (a) => a.papier },
      { id: "ausgabe-draussen", label: "Noch draußen", wer: (a) => a.nochDraussen },
    ] },
  { id: "eingang", ic: "📥", titel: "Eingang von Mitarbeitern",
    unter: "Was ausgefüllt oder unterschrieben zurückgekommen ist.",
    teile: [
      { id: "eingang-alle", label: "Alle eingegangen", wer: (a) => a.eingegangen },
      { id: "eingang-neu", label: "Neu · zu prüfen", wer: (a) => a.zuPruefen },
      { id: "eingang-ma", label: "vom Mitarbeiter", wer: (a) => a.vomMitarbeiter },
    ] },
  { id: "bearbeitung", ic: "⚖", titel: "Bearbeitung",
    unter: "Prüfen, annehmen oder ablehnen — mit Grund, der Sakra wird benachrichtigt.",
    teile: [
      { id: "bearb-pruefen", label: "Zu prüfen", wer: (a) => a.zuPruefen },
      { id: "bearb-angenommen", label: "Angenommen", wer: (a) => a.angenommen },
      { id: "bearb-abgelehnt", label: "Abgelehnt", wer: (a) => a.abgelehnt },
    ] },
  { id: "zuordnung", ic: "🔗", titel: "Zuordnung",
    unter: "Den LN seinem Leistungszeitraum zuordnen: Vorschlag, manuell, nach A-Nummer, aus dem Datencenter.",
    teile: [
      { id: "zuord-offen", label: "Zuordnung offen", wer: (a) => a.zuordnungOffen },
      { id: "zuord-fertig", label: "Zugeordnet", wer: (a) => a.zugeordnet },
    ] },
]);

const TEIL = new Map(LN_ZENTRALE_MENUES.flatMap((m) => m.teile.map((t) => [t.id, { ...t, menue: m.id }])));

/** Die Zahlen aller Menüs und die Boxen des gewählten Teils.
 *  `boxen` = die Baustellenboxen der Woche ; nur nachweispflichtige zählen.
 *  `filter` = { teil, baustelle, suche }. */
export function lnZentrale(boxen, lnState = {}, filter = {}) {
  const alle = (Array.isArray(boxen) ? boxen : []).filter((b) => b && b.nachweisPflichtig)
    .map((box) => ({ box, art: boxArt(box, lnState) }));
  const bsRoh = String(filter.baustelle || "").trim(), bs = alle.some((x) => x.box.title === bsRoh) ? bsRoh : "";   // MOD-LN 1111 · 19 : un filtre resté d'une AUTRE semaine (Baustelle absente ici) ne vide pas l'écran
  const q = String(filter.suche || "").trim().toLowerCase();
  const sicht = alle.filter(({ box }) => (!bs || box.title === bs)
    && (!q || [box.title, box.kunde, box.anr, box.sakra, ...(box.team || [])].join(" ").toLowerCase().includes(q)));
  const zahlen = {};
  for (const [id, t] of TEIL) zahlen[id] = sicht.filter((x) => t.wer(x.art)).length;
  const teil = TEIL.get(filter.teil) || null;
  const eintraege = teil ? sicht.filter((x) => teil.wer(x.art)) : sicht;
  return {
    zahlen, teil: teil ? teil.id : "", menue: teil ? teil.menue : "",
    eintraege, baustellen: [...new Set(alle.map((x) => x.box.title))].sort((a, b) => a.localeCompare(b, "de")),
  };
}

/** Der Teil, der beim Öffnen gewählt ist : was Arbeit verlangt, zuerst. */
export function lnZentraleStart(zahlen = {}) {
  for (const id of ["eingang-neu", "zuord-offen", "bearb-abgelehnt", "ausgabe-draussen"]) if (zahlen[id] > 0) return id;
  return "ausgabe-alle";
}

/** Das Wort und die Farbe des Stands einer Box (Chip). */
export function boxStandChip(box, art) {
  if (art.zuPruefen) return { text: "zu prüfen", ton: "blue" };
  if (art.abgelehnt) return { text: "abgelehnt", ton: "red" };
  if (box.lnStatus === "unterschrieben") return { text: "unterschrieben", ton: "green" };
  if (art.angenommen) return { text: "angenommen", ton: "green" };
  if (box.lnStatus === "abgeleitet") return { text: "zur Unterschrift", ton: "blue" };
  return { text: "noch draußen", ton: "amber" };
}
