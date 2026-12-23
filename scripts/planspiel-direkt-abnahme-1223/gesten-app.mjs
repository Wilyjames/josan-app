// C2-PLAN-ABNAHME · 23.12.2026 — les vrais gestes dans l'app (salarié, téléphone), par ce qui est écrit sur les boutons.
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
/** Le geste du salarié : répondre à sa prochaine Schicht ouverte (elle peut être la semaine suivante). Rend l'heure de l'écriture. */
export async function antworten(ma, wort) {
  const p = ma.page, knopf = p.locator("button").filter({ hasText: wort }).first();
  for (let i = 0; i < 3 && !(await knopf.count()); i++) { await p.getByLabel("Nächste Woche").first().click().catch(() => {}); await schlaf(1200); }
  if (!(await knopf.count())) return { grund: `Knopf ${wort} fehlt beim Mitarbeiter` };
  await ma.ruhig(6000, 900);   // les écritures tardives du geste d'avant ne comptent pas pour celui-ci
  const n = ma.schreiben.length; await knopf.scrollIntoViewIfNeeded(); await knopf.tap(); await schlaf(600);
  // la feuille « Schicht ablehnen? » demande une raison, puis le même mot une deuxième fois
  const grund = p.locator("textarea:visible").first();
  if (ma.schreiben.length === n && (await grund.count())) { await grund.fill("Termin (erfunden)"); await p.locator("button:visible:enabled").filter({ hasText: /^\s*Ablehnen\s*$/ }).first().tap({ timeout: 4000 }).catch(() => {}); }
  for (let i = 0; i < 20 && ma.schreiben.length === n; i++) await schlaf(150);
  const w = ma.schreiben.slice(n).filter((x) => !/fehler|telemetr|nutzung|praesenz|presence/i.test(x.pfad)); return w.length ? { ab: w[0].wann, wege: [...new Set(w.map((x) => x.pfad.split("/").pop()))] } : { grund: `nichts geschrieben nach ${wort}` };
}
