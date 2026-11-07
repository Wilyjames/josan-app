// MA v22 · « Gesendet » — ce que le collaborateur a envoyé, en 3 étapes
// (Eingereicht → In Bearbeitung → Ergebnis). Modèle pur : aucune horloge, aucune écriture.
// « In Bearbeitung » n'existe QUE si le serveur a déjà un statut intermédiaire
// (in_pruefung, pruefung, rueckfrage, kollege) — rien n'est inventé côté client.
const BEARBEITUNG = ["in_pruefung", "pruefung", "rueckfrage", "kollege"];
const ERGEBNIS = { genehmigt: "Genehmigt", abgelehnt: "Abgelehnt", erledigt: "Erledigt", storniert: "Storniert", uebernommen: "Übernommen" };
const TITEL = { urlaub: "Urlaubsantrag", krank: "Krankmeldung", vorschuss: "Vorschuss", korr: "Korrektur", korrektur: "Korrektur", tausch: "Tauschanfrage" };

const norm = (s) => String(s || "").trim().toLowerCase();
export const schritt = (status) => {
  const s = norm(status);
  if (ERGEBNIS[s]) return { st: 2, res: ERGEBNIS[s] };
  if (BEARBEITUNG.includes(s)) return { st: 1, res: null };
  return { st: 0, res: null };
};
const datum = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };

export function gesendetKarte(a) {
  const { st, res } = schritt(a.status);
  const von = datum(a.von), bis = datum(a.bis);
  const zeitraum = von && bis && von !== bis ? `${von} – ${bis}` : von || "";
  return {
    id: a.id,
    titel: TITEL[norm(a.typ)] || (a.typ ? String(a.typ) : "Antrag"),
    zeile: zeitraum,
    schritte: ["Eingereicht", "In Bearbeitung", res || "Erledigt"],
    st,
    abgelehnt: res === "Abgelehnt",
    am: datum(a.erstellt || a.ts),
  };
}

export function gesendetAnsicht(antraege, istEigener) {
  return (antraege || [])
    .filter((a) => a && !a.deletedAt && istEigener(a))
    .sort((a, b) => String(b.erstellt || b.ts || "").localeCompare(String(a.erstellt || a.ts || "")))
    .map(gesendetKarte);
}
