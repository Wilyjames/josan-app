// ============================================================
//  KRAFTSTOFF · AUSGABE UND RÜCKGABE, je Baustelle und KW.
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) : « dans les
//  modules comme Kraftstoff … on doit bien différencier le Ausgabe et le
//  Rückgabe. Ça doit être bien dit et bien différencié. Et ça doit être par
//  Baustelle. »
//
//  WAS HIER AUSGABE UND RÜCKGABE IST (ENTSCHIEDEN, K1-AUSGABE-RUECKGABE) :
//   · AUSGABE  = Geld/Tankkarte freigegeben oder ausgezahlt (`istGenehmigt`
//                oder eine `transaktion`).
//   · RÜCKGABE = der Tankbeleg ist zurück (`beleg`, Status ≠ « fehlt ») oder
//                das Geld ist zurückgezahlt (`rueckzahlungStatus` « erledigt »).
//
//  DER STAND, EIN WORTSCHATZ FÜR BEIDE SEITEN (DELTA K1-BAU-AR2, ROT #43
//  6542285729 ③) : die Ordnungsleiste legt EINEN Stand-Filter auf beide
//  Spalten. Jede Zeile trägt deshalb den Stand IHRES Paars, aus demselben
//  Wortschatz `standDerAnfrage` :
//    offen     — noch nichts zurück (kein Beleg, kein Geld zurück ; auch ein erfasster Belegverlust) ;
//    zurueck   — der Beleg ist zurück und liegt zur Prüfung (« eingereicht ») ;
//    erledigt  — Beleg geprüft oder Geld zurückgezahlt. (Q13c, 04.11.2026 : ein
//                erfasster Belegverlust bleibt « offen » — jede Auszahlung braucht
//                ihren Tankbeleg.)
//  So zeigt jede Stellung auf beiden Seiten dieselben Paare : bei « zurück »
//  steht links die Ausgabe und rechts ihr Beleg, nie « kein Beleg ».
//  `offen` ist NICHT `belegFehlt` : dessen Gardes (keine `transaktion`,
//  `fehlendesGeld`, `rueckzahlungStatus` « offen ») legen nur die Mahnung
//  still, sie sagen nicht « zurück ». Der rote Kasten bleibt `belegFehlt`.
//  Die Zeile kommt aus `kraftstoffZeile` (navigation.js, K4-KRAFTSTOFF-NAVI) :
//  Baustelle, Person, Kennzeichen, Betrag sind dort schon gelesen. Hier wird
//  nichts gerechnet, was das Modul schon weiß, und nichts geschrieben.
//  Die Woche : das Datum der Anfrage (`anfrageZeitpunkt`, wie der Bericht),
//  geordnet über `kwVon` der gemeinsamen Navigation.
// ============================================================
import { kraftstoffZeile } from "./navigation.js";
import { belegFehlt, istGenehmigt, anfrageZeitpunkt } from "./logic.js";
import { tagVon } from "./zeitOrdnung.js";
import { kwVon, datumDe } from "../gemeinsam/modulNavigation.js";

import { euro as euroFormat } from "../../lib/format.js"; const euro = (n) => (n == null ? "" : euroFormat(n));   // n°91 : das € kommt aus lib/format.js (r363.6 FEHLER 126)
const kmText = (n) => (n == null || !Number.isFinite(Number(n)) ? "" : `${String(Math.round(Number(n) * 10) / 10).replace(".", ",")} km`);

function grundzeile(a, z) {
  return {
    baustelle: z.baustelle || "",
    datum: anfrageZeitpunkt(a) || a.createdAt || null,
    titel: [z.person, z.kennzeichen].filter(Boolean).join(" · ") || "Anfrage",
    anfrage: a,
  };
}

/** HOTFIX bureau ③ (le propriétaire 11.11, capture KW 44) : « Beleg zurück » sur une
 *  Ausgabe de KW 44 pendant que la Rückgabe de KW 44 est vide — le Beleg est
 *  arrivé une AUTRE semaine. La marque le dit : le jour et la KW d'arrivée. */
export function belegZurueckText(eingang) {
  const t = tagVon(eingang);
  if (!t) return "Beleg zurück";
  const k = kwVon(t);
  return `Beleg zurück am ${datumDe(t)}${k ? ` (KW ${k.kw})` : ""}`;
}

/** Der Stand eines Paars Ausgabe ↔ Rückgabe : « offen » | « zurueck » | « erledigt ». */
export function standDerAnfrage(a) {
  if (!a) return "offen";
  if (a.beleg && a.beleg.status !== "fehlt") return a.beleg.status === "eingereicht" ? "zurueck" : "erledigt";
  // Q13c (04.11.2026, décision du propriétaire) : « chaque virement doit avoir son Tankbeleg » —
  // un Belegverlust enregistré arrête la relance (cahier §7), il ne JUSTIFIE pas le versement :
  // la paire reste « offen », jamais « erledigt ». L'argent revenu, lui, solde la paire.
  if (a.rueckzahlungStatus === "erledigt") return "erledigt";
  return "offen";
}

/** Die Stand-Knöpfe der Ordnungsleiste, derselbe Wortschatz für beide Spalten. */
export const KRAFTSTOFF_AR_STAND = Object.freeze({ id: "status", label: "Stand", optionen: Object.freeze([
  Object.freeze({ wert: "offen", label: "offen" }),
  Object.freeze({ wert: "zurueck", label: "zurück · zu prüfen" }),
  Object.freeze({ wert: "erledigt", label: "erledigt" }),
]) });

/** Die Worte des Reiters. Solange ein Stand oder eine Baustelle gewählt ist,
 *  behauptet der Leertext keine Wochen-Tatsache : er sagt nur, dass zur Auswahl
 *  nichts passt (ROT #43 6542285729, Auflage 1). */
export function kraftstoffArWorte(filter = {}) {
  const gefiltert = !!(filter && (String(filter.status || "").trim() || String(filter.baustelle || "").trim()));
  return {
    ausgabeUnter: "Geld oder Tankkarte freigegeben bzw. ausgezahlt, je Anfrage.",
    rueckgabeUnter: "Tankbeleg zurück oder Geld zurückgezahlt.",
    leerAusgabe: gefiltert ? "Keine Ausgabe passt zu dieser Auswahl." : "In dieser Woche ist nichts ausgegeben.",
    leerRueckgabe: gefiltert ? "Keine Rückgabe passt zu dieser Auswahl." : "In dieser Woche ist kein Beleg zurückgekommen.",
  };
}

export const BELEG_MARKE = Object.freeze({
  eingereicht: { text: "Beleg zu prüfen", ton: "blue" },
  geprueft: { text: "Beleg geprüft", ton: "green" },
});

/** AUD-D11-305 (04.11.2026) — le titre du tiroir dit CE QU'IL CONTIENT.
 *  L'en-tête disait « 9 neue Anfragen » et le tiroir « Neue Anfragen von
 *  Mitarbeitern (16) » : 9 Anfragen + 7 Belege à prüfen. Le titre les sépare. */
export function kraftstoffMaEingangTitel(maAnfragen = []) {
  const liste = Array.isArray(maAnfragen) ? maAnfragen : [];
  const anf = liste.filter((z) => String(z && z.id).startsWith("ma:")).length;
  const bel = liste.length - anf;
  const teile = [];
  if (anf) teile.push(`${anf} ${anf === 1 ? "Anfrage" : "Anfragen"}`);
  if (bel) teile.push(`${bel} ${bel === 1 ? "Beleg" : "Belege"}`);
  return teile.length ? `Neu von Mitarbeitern: ${teile.join(" · ")}` : "Neu von Mitarbeitern";
}

/** Ausgabe-, Rückgabe- und MA-Liste. `undefined`, solange nicht gelesen. */
export function kraftstoffAusgabeRueckgabe(anfragen, { fahrzeuge = [] } = {}) {
  if (!Array.isArray(anfragen)) return undefined;
  const ausgabe = [], rueckgabe = [], maAnfragen = [];
  for (const a of anfragen) {
    if (!a) continue;
    const z = kraftstoffZeile(a, { fahrzeuge });
    if (!z) continue;
    const g = grundzeile(a, z);
    const betrag = z.betragFreigegeben != null ? z.betragFreigegeben : z.betrag;
    const belegZurueck = !!(a.beleg && a.beleg.status !== "fehlt");
    const geldZurueck = a.rueckzahlungStatus === "erledigt";
    if (istGenehmigt(a.status) || a.transaktion) {
      const fehlt = belegFehlt(a), stand = standDerAnfrage(a);
      const marke = belegZurueck ? { text: belegZurueckText(a.beleg.createdAt), ton: "green" }
        : geldZurueck ? { text: "Geld zurückgezahlt", ton: "green" }
        : fehlt ? { text: "Beleg fehlt", ton: "red" }
        : a.belegVerlust ? { text: "Belegverlust erfasst — kein Tankbeleg", ton: "red" }   // Q13c (04.11.2026)
        : { text: "Beleg offen", ton: "amber" };
      ausgabe.push({ ...g, id: `a:${a.id}`, meta: [euro(betrag), kmText(z.km), a.transaktion ? "ausgezahlt" : "freigegeben"].filter(Boolean),
        marke, offen: stand === "offen", status: stand });
    }
    if (belegZurueck) {
      // HOTFIX bureau ③ (11.11) : la Rückgabe se range au jour où le Beleg est ARRIVÉ ; sans ce jour, on ne
      // le remplace pas par celui de l'Anfrage (il tomberait dans la mauvaise semaine) : « ohne Eingangsdatum ».
      rueckgabe.push({ ...g, id: `r:${a.id}`, datum: a.beleg.createdAt || null, ohneDatum: !a.beleg.createdAt,
        // Audit 10.11.2026 (tank-fuhrpark M2) : le montant du TICKET (`belegBetrag`, fixé par la Prüfung), comme « Belege & Konten ».
        // `beleg.betrag` n'existe pas : la ligne montrait le montant libéré. Sans montant saisi, on le dit, on ne le remplace pas.
        meta: [a.beleg.belegBetrag != null ? euro(a.beleg.belegBetrag) : "Betrag offen", z.tankstelle, "Tankbeleg"].filter(Boolean),
        marke: BELEG_MARKE[a.beleg.status] || { text: "Beleg zurück", ton: "green" },
        status: a.beleg.status === "eingereicht" ? "zurueck" : "erledigt", typ: "beleg" });
      if (a.beleg.status === "eingereicht") {
        maAnfragen.push({ ...g, id: `mb:${a.id}`, datum: a.beleg.createdAt || g.datum, meta: [a.beleg.belegBetrag != null ? euro(a.beleg.belegBetrag) : "Betrag offen", "Tankbeleg eingereicht"].filter(Boolean), marke: BELEG_MARKE.eingereicht });
      }
    }
    if (geldZurueck) {
      // HOTFIX bureau ③ : l'argent rendu se range au jour du REMBOURSEMENT (`rueckzahlungAm`), pas de l'Anfrage.
      rueckgabe.push({ ...g, id: `rz:${a.id}`, datum: a.rueckzahlungAm || null, ohneDatum: !a.rueckzahlungAm, meta: [euro(betrag), "Rückzahlung"].filter(Boolean),
        marke: { text: "Geld zurück", ton: "green" }, status: "erledigt", typ: "rueckzahlung" });
    }
    if (a.status === "eingereicht") {
      maAnfragen.push({ ...g, id: `ma:${a.id}`, meta: [euro(z.betragVorschlag), kmText(z.km), "Anfrage"].filter(Boolean), marke: { text: "Anfrage offen", ton: "amber" } });
    }
  }
  return { ausgabe, rueckgabe, maAnfragen };
}
