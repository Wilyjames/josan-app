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
//                oder eine `transaktion`). Offen, solange der Beleg nicht
//                zurück ist — dieselbe Regel wie der rote Kasten « Tankbeleg
//                FEHLT » (`belegFehlt`, mit ihren Gardes : Belegverlust,
//                Rückzahlung, fehlendes Geld schließen die Jagd).
//   · RÜCKGABE = der Tankbeleg ist zurück (`beleg`, Status ≠ « fehlt ») oder
//                das Geld ist zurückgezahlt (`rueckzahlungStatus` « erledigt »).
//  Die Zeile kommt aus `kraftstoffZeile` (navigation.js, K4-KRAFTSTOFF-NAVI) :
//  Baustelle, Person, Kennzeichen, Betrag sind dort schon gelesen. Hier wird
//  nichts gerechnet, was das Modul schon weiß, und nichts geschrieben.
//  Die Woche : das Datum der Anfrage (`anfrageZeitpunkt`, wie der Bericht),
//  geordnet über `kwVon` der gemeinsamen Navigation.
// ============================================================
import { kraftstoffZeile } from "./navigation.js";
import { belegFehlt, istGenehmigt, anfrageZeitpunkt } from "./logic.js";

const euro = (n) => (n == null ? "" : `${Number(n).toFixed(2).replace(".", ",")} €`);
const kmText = (n) => (n == null || !Number.isFinite(Number(n)) ? "" : `${String(Math.round(Number(n) * 10) / 10).replace(".", ",")} km`);

function grundzeile(a, z) {
  return {
    baustelle: z.baustelle || "",
    datum: anfrageZeitpunkt(a) || a.createdAt || null,
    titel: [z.person, z.kennzeichen].filter(Boolean).join(" · ") || "Anfrage",
    anfrage: a,
  };
}

export const BELEG_MARKE = Object.freeze({
  eingereicht: { text: "Beleg zu prüfen", ton: "blue" },
  geprueft: { text: "Beleg geprüft", ton: "green" },
});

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
      const fehlt = belegFehlt(a);
      const marke = belegZurueck ? { text: "Beleg zurück", ton: "green" }
        : geldZurueck ? { text: "Geld zurückgezahlt", ton: "green" }
        : fehlt ? { text: "Beleg fehlt", ton: "red" }
        : a.belegVerlust ? { text: "Belegverlust erfasst", ton: "gold" }
        : { text: "Beleg offen", ton: "amber" };
      ausgabe.push({ ...g, id: `a:${a.id}`, meta: [euro(betrag), kmText(z.km), a.transaktion ? "ausgezahlt" : "freigegeben"].filter(Boolean),
        marke, offen: fehlt, status: fehlt ? "offen" : "zurueck" });
    }
    if (belegZurueck) {
      rueckgabe.push({ ...g, id: `r:${a.id}`, datum: a.beleg.createdAt || g.datum,
        meta: [euro(a.beleg.betrag != null ? a.beleg.betrag : betrag), z.tankstelle, "Tankbeleg"].filter(Boolean),
        marke: BELEG_MARKE[a.beleg.status] || { text: "Beleg zurück", ton: "green" },
        status: a.beleg.status === "eingereicht" ? "offen" : "erledigt", typ: "beleg" });
      if (a.beleg.status === "eingereicht") {
        maAnfragen.push({ ...g, id: `mb:${a.id}`, datum: a.beleg.createdAt || g.datum, meta: [euro(a.beleg.betrag), "Tankbeleg eingereicht"].filter(Boolean), marke: BELEG_MARKE.eingereicht });
      }
    }
    if (geldZurueck) {
      rueckgabe.push({ ...g, id: `rz:${a.id}`, meta: [euro(betrag), "Rückzahlung"].filter(Boolean),
        marke: { text: "Geld zurück", ton: "green" }, status: "erledigt", typ: "rueckzahlung" });
    }
    if (a.status === "eingereicht") {
      maAnfragen.push({ ...g, id: `ma:${a.id}`, meta: [euro(z.betragVorschlag), kmText(z.km), "Anfrage"].filter(Boolean), marke: { text: "Anfrage offen", ton: "amber" } });
    }
  }
  return { ausgabe, rueckgabe, maAnfragen };
}
