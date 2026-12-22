// ============================================================
//  PLANSPIEL · ÜBUNG AUF DER KOPIE DIESER MINUTE (clé planspiel:uebung_minute_1222, konzept §7 n° 12) — le modèle, PUR.
//  Une Aufgabe = une personne de la semaine réelle qui tombe, et ses Schichten touchées. La bonne réponse n'est écrite nulle
//  part : c'est le résultat du moteur de l'app (`ausfall`, donné par l'hôte), le même que « Jemand fällt aus ». Rien n'est inventé :
//  un cas que le moteur ne calcule pas n'est pas posé. Aucun import, aucune lecture, aucune écriture.
// ============================================================
export const ANTWORTEN = Object.freeze([["ja", "Ja, Ersatz steht bereit"], ["bestaetigen", "Ja, aber noch zu bestätigen"], ["nein", "Nein, niemand passt"]]);
export const MAX_PRUEFEN = 24;
const liste = (x) => (Array.isArray(x) ? x : []);

/** La réponse juste d'une Schicht touchée, telle que le moteur la rend. */
export const richtig = (z) => (!z || !z.ersatz ? "nein" : z.zustand === "bereit" ? "ja" : "bestaetigen");
const wort = (id) => (ANTWORTEN.find(([k]) => k === id) || [null, "keine Antwort"])[1];

/**
 * Les cas de la copie : [{ schluessel, name, zeilen, stunden, nichtGelesen }], le plus d'heures touchées d'abord.
 * `personen` : [{ schluessel, name }] ; `ausfall(schluessel)` : { zeilen, fehler?, nichtGelesen } ou null.
 * → { aufgaben, grund } ; `grund` : pourquoi il n'y a aucun cas (mot du moteur s'il en a un).
 */
export function aufgabenAus(personen, ausfall) {
  const P = liste(personen), L = []; let fehler = null;
  for (const p of P.slice(0, MAX_PRUEFEN)) {
    let r = null; try { r = ausfall(p.schluessel); } catch { r = { fehler: "Für diese Woche kann die Probe nicht rechnen." }; }
    if (r && r.fehler) { fehler = fehler || r.fehler; continue; }
    const zeilen = liste(r && r.zeilen); if (!zeilen.length) continue;
    const S = zeilen.map((z) => z.stunden);
    L.push({ schluessel: p.schluessel, name: p.name, zeilen, nichtGelesen: liste(r.nichtGelesen), stunden: S.every((n) => typeof n === "number" && Number.isFinite(n)) ? S.reduce((a, b) => a + b, 0) : null });
  }
  L.sort((a, b) => ((b.stunden ?? -1) - (a.stunden ?? -1)) || a.name.localeCompare(b.name, "de"));
  return { aufgaben: L, grund: L.length ? null : !P.length ? "In dieser Woche ist niemand eingeplant." : fehler || "Kein Ausfall trifft in dieser Woche eine Schicht." };
}

/** Ta réponse face au calcul, Schicht par Schicht. Une Schicht sans réponse compte comme non juste, et le dit. */
export function auswerten(aufgabe, antworten = {}) {
  const zeilen = liste(aufgabe && aufgabe.zeilen).map((z, i) => {
    const soll = richtig(z), ist = antworten[i] || null;
    return { wo: z.wo, wann: z.wann, ok: ist === soll, deine: wort(ist), gerechnet: wort(soll), warum: z.ersatz ? [z.ersatz, z.umbau].filter(Boolean).join(" · ") : z.fehlt ? `Es fehlt: ${z.fehlt}` : "Kein Ersatz gefunden." };
  });
  return { zeilen, richtig: zeilen.filter((z) => z.ok).length, von: zeilen.length };
}
