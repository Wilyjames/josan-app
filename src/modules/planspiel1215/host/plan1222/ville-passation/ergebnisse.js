// ============================================================
//  START-APP-TEILE 24.12.2026 — LES RÉSULTATS D'UN DOSSIER, SEULS (sortis tels quels de dossiers.js, qui les redonne). « Wer ist dran? »
//  (planspielFassung/direkt/dran.js), chargé au démarrage, ne voulait que `ergebnisseVon` et faisait venir le calcul V2 et tout le catalogue.
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const FERTIG = new Set(["erledigt", "geprueft"]), HAKT = new Set(["blockiert", "unzureichend", "storniert", "verworfen"]), LAEUFT = new Set(["in_arbeit"]);
const fristLage = (d, heute) => (!d || !heute ? null : d < heute ? "ueberfaellig" : d === heute ? "heute" : "offen");
/** Une tâche reprise : elle repart après un blocage ou un retour. */
const neuStarts = (a) => liste(a && a.statusVerlauf).filter((v) => v && (v.von === "blockiert" || v.von === "unzureichend") && (v.nach === "in_arbeit" || v.nach === "offen" || v.nach === "zugewiesen")).length;

/** Les résultats d'un dossier, à plat : une ligne par étape ou par partie d'étape. */
export function ergebnisseVon({ kette, lage }, heute) {
  const ss = liste(kette && kette.kontext && kette.kontext.folge && kette.kontext.folge.schritte), out = [];
  let vor = [];
  for (const z of liste(lage)) {
    const s = ss.find((x) => x && Number(x.nr) === Number(z.nr)) || {}, lauf = liste(kette.schritte).find((x) => x && x.code === `folge_${z.nr}`) || {};
    const teile = liste(z.teile).length ? z.teile.map((t) => ({ k: t.k, profil: txt(t.profil), titel: txt(t.titel), a: t.aufgabe || null })) : [{ k: 0, profil: txt(s.profil) || txt(z.aufgabe && z.aufgabe.besitzerRolle), titel: txt(z.titel), a: z.aufgabe || null }];
    const hier = teile.map((t) => {
      const st = txt(t.a && t.a.status), frist = t.a && t.a.deadline ? txt(t.a.deadline).slice(0, 10) : null;
      const stand = FERTIG.has(st) ? "erledigt" : HAKT.has(st) ? "hakt" : t.a ? "offen" : z.stand === "wartet" || (z.stand === "offen" && !t.a) ? "wartet" : "spaeter";
      return { id: `${z.nr}${t.k ? `.${t.k}` : ""}`, nr: Number(z.nr), k: t.k, titel: t.titel, profil: t.profil || null, funktion: txt(z.funktion_name) || null, stand, status: st || null,
        angenommen: LAEUFT.has(st) || FERTIG.has(st) || HAKT.has(st), geprueft: st === "geprueft", grund: txt(t.a && t.a.blockGrund) || null, frist: stand === "erledigt" ? null : frist, fristLage: stand === "erledigt" ? null : fristLage(frist, heute),
        nach: vor, versuche: t.a ? Math.max(1, Number(lauf.versuche) || 1) + neuStarts(t.a) : Number(lauf.versuche) || 0, aufgabe: t.a }; // garde:null-ok compteur de départs : sans tâche, aucun départ
    });
    out.push(...hier); vor = hier.map((x) => x.id);
  }
  return out;
}

export { txt };
