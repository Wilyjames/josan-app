// 23.12.2026 — UNE ABSENCE, UNE LIGNE : la réunion des Planungs-Fälle, pure (rendu : fallGruppe1223.jsx).
const MUSTER = /^(.*) ist am (\d{2}\.\d{2}\.)\d{4} abwesend \((.*?)\), war aber für (.*?) bestätigt eingeplant\./;
/** Même personne, même motif, même Baustelle, même semaine → un groupe, dans l'ordre reçu. Un texte écrit autrement reste seul. */
export function fallGruppen(faelle) {
  const je = new Map(), aus = [];
  for (const f of faelle || []) {
    const m = MUSTER.exec(String((f && f.beschreibung) || ""));
    const k = m && f.quelle === "abwesenheit" ? [f.tag, f.name, m[3], m[4]].join("|") : null;
    const da = k && je.get(k);
    if (da) { da.faelle.push(f); da.tage.push(m[2]); continue; }
    const g = { faelle: [f], tage: m ? [m[2]] : [], grund: m ? m[3] : "", baustelle: m ? m[4] : "", name: (f && f.name) || "" };
    if (k) je.set(k, g);
    aus.push(g);
  }
  return aus;
}
/** Le compte de l'en-tête = ce que la liste montre : « 4 » lignes, ou « 1 · 4 Schichten » quand des jours sont réunis. */
export function fallZahl(faelle, tt = (x) => x) {
  const n = (faelle || []).length, g = fallGruppen(faelle).length;
  return g === n ? String(n) : `${g} · ${n} ${tt("Schichten")}`;
}
