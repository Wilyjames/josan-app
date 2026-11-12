// doku-d123 · D-1 (AUDIT-dokumente, 06.11.2026) — « Speicher freigeben » ne détruit plus
// le binaire qu'un AUTRE LN désigne encore.
//
// Depuis perf-0311 (`saveFile(…, { einmal: true })`, ln/hooks.js:85 et :782), deux LN
// peuvent partager le même `file:<id>` (même PDF redéposé). SpeicherView.freigebenWoche
// et freigebenAlle (legacy/App.jsx) appelaient `dateiEntfernen` pour chaque LN libéré,
// sans regarder les autres clés de `state:ln`. Même garde que le bouton « entfernen » du
// Mitarbeiter (App.jsx, `gleicheDatei` / `bleibt`) et que `dokumentEndgueltigLoeschen`
// (verwaltung/repository.js, `nochBeansprucht`) : un binaire ne part que si TOUT ce qui le
// désigne (fileId d'un LN, ou dateiPapierkorb.fileId d'un billet de corbeille LN) est
// libéré par ce même geste.

/** Les fileId qu'un enregistrement `state:ln` désigne (pièce vivante et billet de corbeille). */
export function lnDateiVerweise(rec) {
  if (!rec || typeof rec !== "object") return [];
  const ids = [];
  if (rec.fileId) ids.push(rec.fileId);
  if (rec.dateiPapierkorb && rec.dateiPapierkorb.fileId) ids.push(rec.dateiPapierkorb.fileId);
  return ids;
}

/**
 * Parmi les LN libérés (`freiKeys`), les binaires qu'on peut effacer sans priver un autre LN.
 * Un enregistrement libéré ne garde que son billet de corbeille : son `fileId` part, son
 * `dateiPapierkorb` (s'il en a un) continue de réclamer le binaire.
 * @param {Record<string, any>} lnState  la valeur de `state:ln`
 * @param {string[]} freiKeys            les clés que ce geste libère
 * @returns {{ entfernen: string[], behalten: string[] }}  fileId uniques
 */
export function lnFreigabeDateien(lnState, freiKeys) {
  const st = lnState && typeof lnState === "object" ? lnState : {};
  const frei = new Set(freiKeys || []);
  const kandidaten = new Set();
  for (const k of frei) { const r = st[k]; if (!r) continue; for (const id of [r.fileId, ...(Array.isArray(r.dateien) ? r.dateien.map((d) => d && d.fileId) : [])]) if (id) kandidaten.add(id); }   // L10 (M1.ba-03b) : les PDF 2..n du LN libéré aussi — sinon orphelins
  const beansprucht = new Set();
  for (const [k, rec] of Object.entries(st)) {
    if (!rec || typeof rec !== "object") continue;
    if (!frei.has(k)) for (const id of [rec.fileId, ...(Array.isArray(rec.dateien) ? rec.dateien.map((d) => d && d.fileId) : [])]) if (id) beansprucht.add(id);   // MOD-LN 1111 · 8 : les PDF 2..n d'un LN vivant réclament aussi leur binaire
    if (rec.dateiPapierkorb && rec.dateiPapierkorb.fileId) beansprucht.add(rec.dateiPapierkorb.fileId);
  }
  const entfernen = [], behalten = [];
  for (const id of kandidaten) (beansprucht.has(id) ? behalten : entfernen).push(id);
  return { entfernen, behalten };
}
