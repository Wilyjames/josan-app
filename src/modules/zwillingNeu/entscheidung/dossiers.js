// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LES DOSSIERS que le bureau a écrits lui-même (zwilling_entscheidungen), dans le même écran. PUR, lecture seule.
//  Entrée : schirmLesen("entscheidungen") (server/schirm.js, Z5). Les dossiers ouverts à part, les décidés dans « Entschieden », avec l'issue mesurée.
//  Une option s'y prend toujours à son endroit d'aujourd'hui ; ici on la lit. Pas lu : null. Éteint ou sans droit : undefined, la partie n'est pas montrée.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim();
const ROLLE = { erster: "von dir", zweiter: "du bist die zweite Person" }, STAND = { entschieden: "entschieden", verworfen: "verworfen" };

/** @returns { offen: [{ id, titel, um, wer, optionen }], mehr, gemacht: [même forme que modell.js#entschieden, avec `ms`] } | null | undefined */
export function dossiersAus(r, { zeit = (x) => x } = {}) {
  if (!r) return undefined;
  if (r.fehler) return r.weil === "fehler" && r.code && r.code !== "PGRST202" && r.code !== "42883" ? null : undefined;   // la fonction n'est pas encore posée : rien à dire
  const luecke = (n) => (L(r.nichtGelesen).find((x) => x.teil === n) || {}).weil, D = r.teile.dossiers;
  if (!Array.isArray(D)) return luecke("dossiers") === "fehler" ? null : undefined;
  const mess = new Map(); for (const m of L(r.teile.messungen)) mess.set(txt(m.entscheidung_id), m);   // rangées par heure : la dernière reste
  const name = (d, id) => txt((L(d.optionen).find((o) => o && o.id === id) || {}).name);
  const offen = D.filter((d) => d && d.phase === "gespeichert"), gemacht = D.filter((d) => d && STAND[d.phase]);
  return {
    offen: offen.map((d) => ({ id: txt(d.id), titel: txt(d.objekt), um: zeit(d.erstellt_am), wer: ROLLE[d.rolle] || "", optionen: L(d.optionen).map((o) => txt(o && o.name)).filter(Boolean) })),
    mehr: Math.max(0, (Number(r.teile.zahlen && r.teile.zahlen.offen) || 0) - offen.length),
    gemacht: gemacht.map((d) => { const m = mess.get(txt(d.id)); return { id: `dossier:${txt(d.id)}`, ms: Date.parse(d.entschieden_am || d.erstellt_am) || 0, um: zeit(d.entschieden_am || d.erstellt_am), titel: txt(d.objekt), wo: "", von: "", grund: txt(d.grund), schritte: "", stand: [STAND[d.phase], name(d, d.gewaehlt)].filter(Boolean).join(": "), zurueck: d.phase === "verworfen", noch: "",
      ausgang: m && txt(m.ergebnis) ? [txt(m.ergebnis), txt(m.referenzzeit)].filter(Boolean).join(", ") : luecke("messungen") === "fehler" ? "nicht gelesen" : "noch nicht gemessen" }; }),
  };
}
/** Les décisions du Planspiel et les dossiers décidés, la plus récente d'abord. */
export const zusammen = (wahlen, dossiers) => (wahlen && dossiers ? [...wahlen, ...dossiers.gemacht].sort((a, b) => (b.ms || 0) - (a.ms || 0)) : wahlen);
