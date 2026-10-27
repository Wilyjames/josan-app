// ============================================================
//  R34 · 27.10.2026 — DIE ERFASSUNG EINER KONTROLLE SPEICHERN.
//
//  Ein Weg für das Formular „In der App ausfüllen“ (KontrolleErfassung.jsx) :
//    ① der Bogen geht durch die Tür `dokumentAblage.kontrolleErfassen`
//       (Koordinator 27.10, Variante a : „dateien“ ODER „qm_freigabe“ — der
//       Bogen ist ein QM-Formular ; nur die Erfassungsfelder ändern sich).
//       Ein unterschriebener Bogen wird nicht überschrieben : die Tür lehnt
//       ab (`inhalt_unterschrieben`).
//    ② die Mängel mit Frist und Verantwortlichem laufen in das bestehende
//       Nichtkonformitäten-Register (`herkunft: "kontrolle"`) : erfassen
//       (Domäne „nichtkonformitaet_melden“), dann die Korrekturmaßnahme mit
//       Frist (Domäne „nichtkonformitaet_massnahme“). Beide Türen sind
//       idempotent (`schon_erfasst`, `clientRequestId`) : ein zweites
//       Speichern legt nichts doppelt an. Fehlt ein Recht, bleibt der Mangel
//       auf dem Bogen, und die Antwort sagt es. KEIN neues Recht.
// ============================================================
import { erfassungAnwenden, erfassungPruefen, maengelFuerNk } from "../../lib/kontrolleErfassung.js";

/**
 *  @param dokument  der gespeicherte Bogen
 *  @param erfassung `erfassungLesen`-Form, wie das Formular sie hält
 *  @param ablage    `dokumentAblage` (oder eine Doublure) : `kontrolleErfassen`
 *  @param nk        `nichtkonformitaetenRepository` oder `null`
 *  @param darf      `(bereich) => boolean` — die Matrix der Person
 *  @param von, drole, jetzt
 */
export async function kontrolleErfassungSpeichern({ dokument, erfassung, ablage, nk = null,
  darf = () => false, von = "", drole = "", jetzt = null } = {}) {
  if (!dokument || !erfassung || !ablage) return { refus: { code: "unvollstaendig", text: "Kein Bogen zum Speichern." } };
  const fehler = erfassungPruefen(erfassung);
  if (fehler) return { refus: fehler };
  const am = jetzt || new Date().toISOString();
  const neu = erfassungAnwenden(dokument, erfassung, { am, von });
  const r = await ablage.kontrolleErfassen(neu, { von });
  if (!r || r.refus) return r || { refus: { code: "keine_antwort", text: "Speichern ohne Antwort." } };
  const gespeichert = r.dokument || neu;

  const bilanz = { erfasst: [], schon: [], massnahmen: [], ohneRecht: [], refus: [] };
  const auftraege = maengelFuerNk(gespeichert);
  if (nk && auftraege.length) {
    for (const a of auftraege) {
      if (!darf("nichtkonformitaet_melden")) { bilanz.ohneRecht.push(a.erfassen.herkunftRef); continue; }
      const e = await nk.erfassen({ ...a.erfassen, von, drole, jetzt: am });
      let id = null;
      if (e && e.refus && e.refus.code === "schon_erfasst") { id = e.refus.id; bilanz.schon.push(id); }
      else if (e && !e.refus && e.nichtkonformitaet) { id = e.nichtkonformitaet.id; bilanz.erfasst.push(id); }
      else { bilanz.refus.push(e && e.refus ? e.refus.code : "keine_antwort"); continue; }
      if (!darf("nichtkonformitaet_massnahme")) { bilanz.ohneRecht.push(`${id}:massnahme`); continue; }
      const m = await nk.massnahmeHinzufuegen({ id, ...a.massnahme, von, drole, jetzt: am });
      if (m && m.refus) bilanz.refus.push(m.refus.code); else bilanz.massnahmen.push(id);
    }
  }
  return { dokument: gespeichert, nk: bilanz };
}
