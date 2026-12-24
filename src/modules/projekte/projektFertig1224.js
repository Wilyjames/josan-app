// 24.12.2026 — EIN FERTIGES PROJEKT WIRD NICHT MEHR KNAPP. « LV fast verbraucht — Nachtrag prüfen » restait ouvert sur un projet terminé : plus rien n'y
// sera fait, un reste de 3 % est un bon résultat. Fini : la fin du Zeitraum est passée ET aucun LN n'est daté après elle (sinon on y travaille encore).
// Ce qui DÉPASSE le LV reste dit : ces heures-là se facturent encore par un Nachtrag. PUR. Miroir au serveur : _n3_lv_verbrauch_soll.
const tag = (x) => { const m = /^\d{4}-\d{2}-\d{2}/.exec(String(x ?? "").trim()); return m ? m[0] : ""; };

/** @param {object} p  projet de state:projekte ; @param {string} heute  « JJJJ-MM-TT » (sans jour lu : pas fini) */
export function projektFertig(p, heute) {
  const bis = tag(p && p.zeitraum && p.zeitraum.bis), h = tag(heute);
  if (!bis || !h || bis >= h) return false;
  return !((p && p.lose) || []).some((l) => ((l && l.abrufe) || []).some((a) => tag(a && a.datum) > bis));
}
