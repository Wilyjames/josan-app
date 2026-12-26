// VERWALTUNG · DIE TÜREN DER BESTELLKETTE (Z1, 26.12.2026) — der Stand « bestellt » (der Schirm konnte ihn nur beim Anlegen wählen) und die Papiere an der Bestellung. Gelesen, geschrieben und notiert wird mit den Händen von repository.js, in derselben Reihe.
import { papierDazu, papierWeg } from "./bestellKette1226.js";
const STAENDE = ["offen", "bestellt"];
export function bestellTueren({ lesen, schreiben, spure }) {
  const mit = async (id) => { const S = await lesen(), b = S.psaBestellungen.find((x) => x.id === id); if (!b) throw new Error("Bestellung nicht gefunden"); return { S, b }; }, setzen = (S, neu) => schreiben({ ...S, psaBestellungen: S.psaBestellungen.map((x) => (x.id === neu.id ? neu : x)) });
  return {
    /** « bestellt » oder wieder « offen ». Geliefert wird durch psaBestellungLiefern. */
    async psaBestellungStand({ id, status } = {}) {
      if (!STAENDE.includes(status)) throw new Error("Stand unbekannt"); const { S, b } = await mit(id); if (b.status === "geliefert") throw new Error("Gelieferte Bestellung kann nicht geändert werden"); if (b.status === status) return b;
      const neu = { ...b, status }; await setzen(S, neu); await spure({ aktion: "psa_bestellung_geaendert", ref: id, vorher: b.status, nachher: status, details: { artikelName: b.artikelName || null, status } }); return neu;
    },
    /** Der Lieferschein oder die Rechnung. `weg` : entfernen, mit Grund ; das Papier bleibt mit seinem Grund stehen. */
    async psaBestellungPapier({ id, art, dateiId, name, akteur = null, weg = false, grund = "" } = {}) {
      const { S, b } = await mit(id), am = new Date().toISOString(), neu = weg ? papierWeg(b, { dateiId, grund, am, von: akteur }) : papierDazu(b, { art, dateiId, name, am, von: akteur }); if (neu === b) return b;
      await setzen(S, neu); await spure({ aktion: "psa_bestellung_geaendert", akteur: akteur || null, ref: id, vorher: weg ? art || "papier" : null, nachher: weg ? null : art, ...(weg ? { grund } : {}), dateien: [dateiId], details: { artikelName: b.artikelName || null, papier: weg ? "entfernt" : art } }); return neu;
    },
  };
}
