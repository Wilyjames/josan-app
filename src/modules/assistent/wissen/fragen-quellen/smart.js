// S1 · 24.12.2026 — Quellen SMART : was die Lage und der Assistent-Bildschirm schon lesen, für die Fragen an Josan (leser/smart.js). Dieselben Türen, nichts Neues am Server.
export const QUELLEN = {
  /** Die Dossiers der Firma (state:dossiers) ; was ein Profil davon sieht, entscheidet dossierSichtbar im Leser. */
  async smartDossiers() {
    const [{ dossierRepository, DOSSIER_KEY }, { frischGelesen }, { leseFehlerFuer }] = await Promise.all([import("../../../smart/dossierRepository.js"), import("../../../../lib/storage.js"), import("../../../../lib/leseFehler.js")]);
    const l = await dossierRepository.liste(); return Array.isArray(l) && frischGelesen(DOSSIER_KEY) && !leseFehlerFuer(DOSSIER_KEY) ? l : null;
  },
  /** Das Wörterbuch der Firma (state:woerterbuch) : alle lesen, die Administration schreibt. */
  async smartWoerter() {
    const [{ woerterbuchRepository, WOERTERBUCH_KEY }, { frischGelesen }, { leseFehlerFuer }] = await Promise.all([import("../../../smart/woerterbuchRepository.js"), import("../../../../lib/storage.js"), import("../../../../lib/leseFehler.js")]);
    const l = await woerterbuchRepository.liste(); return Array.isArray(l) && frischGelesen(WOERTERBUCH_KEY) && !leseFehlerFuer(WOERTERBUCH_KEY) ? l : null;
  },
  /** Die Daueraufträge, wie der Assistent-Bildschirm sie liest (Gerät, oder Konto wenn das Auftragsbuch am Server liegt). */
  async smartDauer() {
    const [{ geraeteSpeicher, auftragsbuchServerAn }, { dauerauftraegeLesen }] = await Promise.all([import("../../../smart/speicher.js"), import("../../../../lib/assistent/dauerauftraege.js")]);
    return { liste: dauerauftraegeLesen(geraeteSpeicher()), geraet: !auftragsbuchServerAn() };
  },
  /** Das Auftragsbuch : was die Person Josan aufgetragen hat (offen, erledigt), wie der Bildschirm es zeigt. */
  async smartAuftraege() {
    const [{ geraeteSpeicher }, { auftraegeLesen }] = await Promise.all([import("../../../smart/speicher.js"), import("../../../../lib/assistent/auftraege.js")]);
    return { liste: auftraegeLesen(geraeteSpeicher()) };
  },
  /** Verlauf, Favoriten und Erinnerungen (Wachen) von Josan : derselbe Speicher wie der Bildschirm. */
  async smartGedaechtnis() {
    const [{ geraeteSpeicher }, { verlaufLesen, favoritenLesen }, { wachenLesen }] = await Promise.all([import("../../../smart/speicher.js"), import("../../../../lib/assistent/gedaechtnis.js"), import("../../../../lib/assistent/veille.js")]);
    const sp = geraeteSpeicher(); return { verlauf: verlaufLesen(sp), favoriten: favoritenLesen(sp), wachen: wachenLesen(sp) };
  },
  /** Der Staffelstab : was auf mich wartet, und meine Fragen an andere mit ihren Antworten. Nicht eingeschaltet : { aus }. */
  async smartRelais() {
    const { relaisLageAn, relaisLageLesen } = await import("../../../smart/relaisRepository.js");
    return relaisLageAn() ? relaisLageLesen() : { aus: true };
  },
  /** Die KI : an oder aus, und ob dieses Profil den Schalter bedienen darf. */
  async smartKi(ctx) {
    const { kiIstAn, kiSchalterSichtbar } = await import("../../../smart/kiSchalter.js");
    return { an: kiIstAn(), darf: kiSchalterSichtbar(ctx && ctx.drole) };
  },
  /** Die gezogenen Audit-Proben je Baustelle, mit dem Schalter und dem Recht ihres Bildschirms. Nicht eingeschaltet : { aus } ; kein Recht : { recht }. */
  async smartProben(ctx) {
    const { radarAn, radarRecht, radarLageLesen } = await import("../../../smart/radarRepository.js");
    if (!radarRecht(ctx && ctx.drole)) return { recht: true }; if (!radarAn()) return { aus: true };
    const l = await radarLageLesen(); return Array.isArray(l) ? { liste: l } : null;
  },
};
