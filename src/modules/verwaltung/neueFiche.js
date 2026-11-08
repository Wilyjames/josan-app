// ============================================================
//  29.10.2026 · K4-BUERO-NAME — « + MITARBEITER » LEGT BEIM DOPPELKLICK
//  EINE FICHE AN, NICHT ZWEI.
//
//  Gemessen (Browser-Probe, PGlite, Rolle master, Stammdaten) : ein
//  Doppelklick auf « + Mitarbeiter » legte zwei Fichen « Neuer Mitarbeiter »
//  an — zwei uid(), beide in `app:stammdaten`, auch nach Neuladen. Die
//  Mutation von `add` ist je id idempotent (STAMM-NEUE-FICHE-ZWEIMAL), aber
//  jeder Klick erfand eine neue id. Der Inhaber (Koordinator #43 6492872660) :
//  « le panel d'invitation beugait… » — danach stand der Name doppelt.
//
//  DIE REGEL : solange die neue Fiche geschrieben wird (höchstens die Frist)
//  und mindestens `min` ms nach ihrer Geburt, gibt ein weiterer Klick
//  DIESELBE Fiche zurück — sie wird nicht ein zweites Mal geschrieben und
//  nicht ein zweites Mal im Verlauf angelegt. Danach legt ein Klick wieder
//  eine neue Person an (zwei Personen hintereinander bleiben möglich). Hängt
//  das Schreiben, gibt die Frist den Knopf frei : keine Dauersperre.
//  Kein Recht, kein Schalter — nur die Geste.
// ============================================================
export const NEUE_FICHE_MIN_MS = 800;   // das Doppelklick-Fenster nach der Geburt ; danach sperrt nur noch das laufende Schreiben
export const NEUE_FICHE_FRIST_MS = 20000;

export function neueFicheSperre({ min = NEUE_FICHE_MIN_MS, frist = NEUE_FICHE_FRIST_MS, jetzt = () => Date.now() } = {}) {
  let offen = null;   // { fiche, seit, laeuft: Promise|null }
  const frei = () => {
    if (!offen) return true;
    const alter = jetzt() - offen.seit;
    if (alter >= frist || (!offen.laeuft && alter >= min)) { offen = null; return true; }
    return false;
  };
  return {
    /** Die neue Fiche, deren Anlage noch läuft — oder null. */
    laeuft() { return frei() ? null : offen.fiche; },
    /** Merkt die eben geborene Fiche. Rend sie unverändert. */
    halten(fiche) { offen = { fiche, seit: jetzt(), laeuft: null }; return fiche; },
    /** Schreibt `fiche` über `schreib()` — läuft für DIESE Fiche schon ein Schreiben, wird es nicht wiederholt. */
    schreiben(fiche, schreib) {
      if (offen && offen.fiche === fiche && offen.laeuft) return offen.laeuft;
      const eintrag = offen && offen.fiche === fiche ? offen : null;
      let p; try { p = Promise.resolve(schreib()); } catch (e) { p = Promise.reject(e); }   // sofort : die optimistische Zeile erscheint im selben Klick
      if (eintrag) eintrag.laeuft = p.finally(() => { if (eintrag.laeuft) eintrag.laeuft = null; });
      return eintrag ? eintrag.laeuft : p;
    },
  };
}

/** Die eine Sperre des Stammdaten-Schirms (ein Schirm, eine Liste). */
export const stammNeueFiche = neueFicheSperre();
