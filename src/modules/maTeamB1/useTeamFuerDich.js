// ============================================================
//  08.11.2026 · LAUF 4 · B1-r3 — « Für dich · Offen » : lectures et réponses.
//  Lectures : teamLeser(nurLesen) SEULEMENT (M3) — en Nur-Ansicht aucune RPC sous auth.uid ne part,
//  et aucune écriture non plus (chaque réponse rend la main sans appel).
//  Réponses : Checkliste → team_anforderung_antworten ; Tausch an mich → team_tausch_antworten ;
//  TS-02 (Antrag TS-1 « kollege ») → tauschKollegeAntwort, un refus exige son motif (n°220 : frage pflicht).
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react"; import { useTabellenRuf } from "../../lib/useTabellenRunde.js";
import { anforderungenRepository } from "../anforderungen/anforderungen.js";
import { tauschRepository } from "../anforderungen/tauschRepository.js";
import { sonstigeAntraegeRepository } from "../antraege/repository.js";
import { frage } from "../../lib/frage.js";
import { teamLeser } from "./teamLeser.js";
import { fuerDichOffen } from "./fuerDichPalette.js";
import { DEMO } from "../../lib/storage.js"; import { tausch403An, tauschVerweigert } from "./tauschGesperrt.js";   // n°301

// mod-mateam 2 : `laedt` = pas encore lu (l'écran ne dit pas « Alles erledigt » avant de savoir)
export const FUER_DICH_LEER = Object.freeze({ gruppen: [], tausch: [], ts1: [], n: 0, laedt: true });
const LEER = FUER_DICH_LEER;
const wert = (r) => (r.status === "fulfilled" ? r.value : null);
/** mod-mateam 2 · pur : les trois lectures (allSettled) → le modèle ; `fehler` si l'une a échoué (hors ligne, serveur) —
 *  jamais en démo, où il n'y a pas de serveur à joindre. Ce qui a été lu se montre quand même. */
export function fuerDichStand([f, t, a], meId, demo = DEMO) {
  const gesperrt = tausch403An() && tauschVerweigert(t); return { ...fuerDichOffen({ fuerDich: wert(f), tausch: wert(t), uebersicht: wert(a), meId }), fehler: !demo && (gesperrt ? [f, a] : [f, t, a]).some((r) => r.status === "rejected"), ...(gesperrt ? { tauschGesperrt: true } : {}) };   // n°301 : un 403 de team_tausch_lesen n'est pas une panne (team:tausch_403_text_1121, AUS : comme avant)
}

/** Les écritures, sans React (banc) : chacune rend false SANS APPEL en Nur-Ansicht. */
export function fuerDichSchreiber({ nurLesen = false, meId = null, schreiber, frageFn = frage, tt = (x) => x }) {
  const zu = nurLesen || !meId;
  return {
    async tausch(t, ja) { if (zu) return false; await schreiber.tausch.antworten(t.id, ja === true); return true; },
    // TS-02 : un refus exige son motif (n°220) — false = abandon (Abbrechen ou motif vide), null = pas de motif (oui)
    async ts1Grund(antwort) {
      if (zu) return false;
      if (antwort !== "nein") return null;
      const r = await frageFn({ titel: tt("Warum geht es nicht?"), text: tt("Dein Kollege muss wissen, was er suchen soll."),
        eingabe: { label: "Grund", pflicht: true, platzhalter: tt("z. B. Ich bin an dem Tag selbst eingeplant") }, gefahr: false, okLabel: tt("Absage senden") });
      return r && r.ok && String(r.text || "").trim() ? r.text : false;
    },
    async ts1(a, antwort, grund = null) { if (zu) return false; await schreiber.antraege.tauschKollegeAntwort({ id: a.id, mitarbeiterId: meId, antwort, grund }); return true; },
    async checkliste(k, punkte) { if (zu) return false; await schreiber.anforderung.antworten(k.id, { punkte }); return true; },
    async gesehen(k, antwort = {}) { if (zu) return false; await schreiber.anforderung.antworten(k.id, antwort); return true; },   // rev-mateam F24 : Erinnerung
  };
}

export function useTeamFuerDich({ me = null, nurLesen = false, toast = null, tt = (s) => s,
  schreiber = { anforderung: anforderungenRepository, tausch: tauschRepository, antraege: sonstigeAntraegeRepository }, frageFn = frage } = {}) {
  const [gelesen, setDaten] = useState(LEER);
  const [nach, setNach] = useState(0); const [sonstige, setSonstige] = useState(null);
  const [sendet, setSendet] = useState({});
  const laufend = useRef(new Set());
  const meId = (me && me.id) || null;

  useEffect(() => {
    if (nurLesen) return undefined;
    let tot = false;
    const l = teamLeser(nurLesen);
    Promise.allSettled([l.fuerDich(), l.tauschLesen(), l.antraege()]).then(([f, t, a]) => {
      if (!tot) { setDaten(fuerDichStand([f, t, a], meId)); setSonstige(wert(a)); }   // rev-mateam P005-03 : la même lecture sert à Gesendet
    });
    return () => { tot = true; };
  }, [nurLesen, meId, nach]); useTabellenRuf(/^team_(anforderung|tausch)/, () => setNach((n) => n + 1), !nurLesen);

  const sperre = useCallback(async (id, fn) => {
    if (nurLesen || laufend.current.has(id)) return;
    laufend.current.add(id); setSendet((x) => ({ ...x, [id]: true }));
    try { await fn(); setNach((n) => n + 1); }
    catch (e) { toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err"); }
    finally { laufend.current.delete(id); setSendet((x) => { const n = { ...x }; delete n[id]; return n; }); }
  }, [nurLesen, toast, tt]);

  const w = fuerDichSchreiber({ nurLesen, meId, schreiber, frageFn, tt });
  const tausch = (t, ja) => sperre(t.id, async () => {
    if (await w.tausch(t, ja)) toast && toast(tt(ja ? "Tausch angenommen · wartet auf die Disposition" : "Tausch abgelehnt"));
  });
  const ts1 = async (a, antwort) => {
    const grund = await w.ts1Grund(antwort);
    if (grund === false) return;
    await sperre(a.id, async () => {
      if (await w.ts1(a, antwort, grund)) toast && toast(antwort === "ja" ? "✓ " + tt("Zusage gesendet — die Einsatzleitung entscheidet jetzt") : tt("Absage gesendet"));
    });
  };
  const checkliste = (k, punkte) => sperre(k.id, async () => {
    if (await w.checkliste(k, punkte)) toast && toast(tt(punkte.length === k.punkte.length ? "Erledigt gemeldet" : "Gespeichert, noch nicht alle Punkte"));
  });
  const gesehen = (k, antwort) => sperre(k.id, async () => { if (await w.gesehen(k, antwort)) toast && toast(tt(antwort ? "Antwort gesendet" : "Gesehen gemeldet")); });
  const daten = nurLesen ? null : gelesen;   // Nur-Ansicht : jamais une lecture d'avant (compte connecté) montrée
  return { daten, sendet, tausch, ts1, checkliste, gesehen, neu: () => setNach((n) => n + 1), sonstige: nurLesen ? null : sonstige };
}
