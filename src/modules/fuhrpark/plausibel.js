// ============================================================
//  30.10.2026 · K3-REPARATUR (Audit 09-K4) — PRÜFUNGEN MIT PLAUSIBILITÄT.
//  Mesuré : `fahrzeugFehler` prenait un TÜV au « 2026-02-30 » (tuevInfo le
//  lisait 242 jours en retard), `ereignisFehler` toute date, et
//  `kfzKostenFehler` 0 € comme 1 000 000 000 €. Ici : la date se lit au
//  CALENDRIER (un 30 février n'existe pas), et un montant hors de l'ordinaire
//  demande une confirmation à l'écran — il ne se refuse pas (un leasing de
//  flotte peut être gros). FZ-02 (train 41) : la confirmation du gros montant est DÉJÀ au gel
//  (kostenPlausibelFrage, AUD-D10-302) ; seule la date au calendrier est reprise ici.
// ============================================================



/** Le refus d'une date qui n'existe pas au calendrier, ou null. Vide = pas de refus. */
export function kalenderDatumFehler(wert, label = "Datum") {
  if (wert == null || wert === "") return null;
  const s = String(wert).trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const [y, mo, d] = [+m[1], +m[2], +m[3]];
    const t = new Date(Date.UTC(y, mo - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? null
      : `${label} ist kein gültiges Kalenderdatum`;
  }
  return Number.isNaN(Date.parse(s)) ? `${label} ist kein gültiges Kalenderdatum` : null;
}
