// ============================================================
//  18.12.2026 · R7 PERF (LISTE-RESTE-V2-1218 §3.G, concept 16.4) — la partie PURE de
//  scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs : seuils, statistiques, verdict.
//  « Le calcul ne bloque pas l'écran » se mesure par trois nombres, pris DANS la page :
//   · la plus longue tâche du fil principal pendant le calcul (PerformanceObserver « longtask ») ;
//   · l'écho du clavier pendant le calcul : de la frappe (event.timeStamp) à l'image suivante (requestAnimationFrame) ;
//   · le premier résultat exploitable (la bande « n von m » ou le contenu) et la fin du calcul.
//  Aucun réseau ; le banc à sec la joue telle quelle.
// ============================================================

export const SEUILS = Object.freeze({
  laengsteAufgabeMs: 200,   // aucune tâche > 200 ms pendant le calcul (au-delà, un geste « accroche »)
  echoP95Ms: 100,           // l'écho de 95 % des frappes en moins de 100 ms
  ersteAntwortMs: 2000,     // la bande ou le contenu en moins de 2 s
});

/** Les tailles jouées à sec (Kästen × personnes, graine fixe) ; « voll » = une semaine pleine de l'entreprise. */
export const GROESSEN = Object.freeze({
  klein: { kaesten: 12, personen: 36, doppelt: 0.1 },
  voll: { kaesten: 30, personen: 90, doppelt: 0.05 },
  gross: { kaesten: 60, personen: 180, doppelt: 0.05 },
});

export function quantil(werte, q) {
  const w = (werte || []).filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!w.length) return null;
  const i = Math.min(w.length - 1, Math.max(0, Math.ceil(q * w.length) - 1));
  return w[i];
}
const rund = (x) => (x == null ? null : Math.round(x));

/** Les mesures brutes d'un passage → les nombres du verdict. */
export function auswerten(m) {
  const aufgaben = (m.aufgaben || []).filter((a) => a.start >= (m.start ?? 0) && a.start <= (m.ende ?? Infinity));
  return {
    groesse: m.groesse || "",
    ersteAntwortMs: m.ersteAntwort != null && m.start != null ? rund(m.ersteAntwort - m.start) : null,
    erstesErgebnisMs: m.erstesErgebnis != null && m.start != null ? rund(m.erstesErgebnis - m.start) : null,   // PERF-LAUF : le premier VRAI résultat (Lage : « 1 von n »), pas la bande d'attente
    gesamtMs: m.ende != null && m.start != null ? rund(m.ende - m.start) : null,
    fertig: !!m.fertig,
    laengsteAufgabeMs: aufgaben.length ? rund(Math.max(...aufgaben.map((a) => a.dauer))) : 0,
    aufgabenUeber50: aufgaben.length,
    echoP95Ms: rund(quantil(m.echo, 0.95)),
    echoMaxMs: rund(quantil(m.echo, 1)),
    echoAnzahl: (m.echo || []).length,
    schritte: m.schritte || 0,
  };
}

/** Le verdict d'une taille. `beobachtbar` = le navigateur sait mesurer les longues tâches. */
export function urteil(z, { beobachtbar = true } = {}) {
  const f = [];
  const fall = (pruefung, ok, detail) => f.push({ pruefung: `${z.groesse} · ${pruefung}`, ok: !!ok, detail: String(detail ?? "") });
  fall("Rechnung fertig", z.fertig, z.gesamtMs != null ? `${z.gesamtMs} ms` : "nicht fertig");
  fall(`erste Antwort ≤ ${SEUILS.ersteAntwortMs} ms`, z.ersteAntwortMs != null && z.ersteAntwortMs <= SEUILS.ersteAntwortMs, z.ersteAntwortMs ?? "nicht gemessen");
  fall(`erstes Ergebnis (Lage) ≤ ${SEUILS.ersteAntwortMs} ms`, z.erstesErgebnisMs != null && z.erstesErgebnisMs <= SEUILS.ersteAntwortMs, z.erstesErgebnisMs ?? "nicht gemessen");
  fall(`längste Aufgabe ≤ ${SEUILS.laengsteAufgabeMs} ms`, beobachtbar && z.laengsteAufgabeMs <= SEUILS.laengsteAufgabeMs,
    beobachtbar ? `${z.laengsteAufgabeMs} ms (${z.aufgabenUeber50} Aufgaben > 50 ms)` : "nicht gemessen (longtask fehlt)");
  fall(`Tastatur-Echo p95 ≤ ${SEUILS.echoP95Ms} ms`, z.echoAnzahl >= 5 && z.echoP95Ms != null && z.echoP95Ms <= SEUILS.echoP95Ms,
    z.echoAnzahl ? `p95 ${z.echoP95Ms} ms · max ${z.echoMaxMs} ms · ${z.echoAnzahl} Anschläge` : "nicht gemessen");
  return f;
}

export function tabelle(faelle, zahlen = []) {
  const a = ["| Prüfung | Ergebnis | Detail |", "|---|---|---|", ...faelle.map((x) => `| ${x.pruefung} | ${x.ok ? "grün" : "ROT"} | ${x.detail.replace(/\|/g, "/")} |`)];
  if (zahlen.length) a.push("", "| Größe | erste Antwort | erstes Ergebnis | gesamt | längste Aufgabe | Aufgaben > 50 ms | Echo p95 | Echo max | Schritte |", "|---|---|---|---|---|---|---|---|---|",
    ...zahlen.map((z) => `| ${z.groesse} | ${z.ersteAntwortMs ?? "—"} ms | ${z.erstesErgebnisMs ?? "—"} ms | ${z.gesamtMs ?? "—"} ms | ${z.laengsteAufgabeMs} ms | ${z.aufgabenUeber50} | ${z.echoP95Ms ?? "—"} ms | ${z.echoMaxMs ?? "—"} ms | ${z.schritte} |`));
  return a.join("\n");
}

/** La sonde posée dans la page AVANT tout script (addInitScript) : longues tâches et écho du clavier. Texte pur. */
export const SONDE = `(() => {
  const M = window.__r7 = { aufgaben: [], echo: [], beobachtbar: false };
  try {
    const po = new PerformanceObserver((l) => { for (const e of l.getEntries()) M.aufgaben.push({ start: e.startTime, dauer: e.duration }); });
    po.observe({ type: "longtask", buffered: true }); M.beobachtbar = true;
  } catch { /* longtask inconnu : dit tel quel, jamais 0 */ }
  window.addEventListener("keydown", (ev) => {
    if (!ev.target || ev.target.id !== "r7-echo") return;
    const t0 = ev.timeStamp;
    requestAnimationFrame(() => { M.echo.push(performance.now() - t0); });
  }, true);
})();`;
