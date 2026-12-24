// S1-FRAGEN · Quellen WIRTSCHAFT. Nur Summen je Baustelle und Kostenpositionen der Statistik ; keine Lohnsätze, kein Lohn einer Person.
import { berlinTag } from "../../../../lib/dates.js";

export const QUELLEN = {
  /** Das Bild der Finanzen (wirtschaftModell1222.js): Kosten, Erlös und Ergebnis je Baustelle. Beträge nur für die Profile, die sie heute sehen. */
  async wirtschaftBild(ctx) {
    const { betraegeSicht } = await import("../../../planspiel1215/host/wirtschaftGeld1222.js");
    const s = betraegeSicht(ctx && ctx.drole);
    if (!s.darf) return { verborgen: true, hinweis: s.hinweis || "" };
    const { wirtschaftGemerkt } = await import("../../../planspiel1215/host/wirtschaftLesen1222.js");
    const w = await wirtschaftGemerkt({ heute: berlinTag(new Date()), neu: true });
    return w && w.bild && Array.isArray(w.bild.baustellen) ? { baustellen: w.bild.baustellen, jahre: w.bild.jahre || [], wochenFehlen: w.bild.wochenFehlen || 0, gesamt: w.bild.gesamt || null, quellen: w.bild.quellen || {} } : null;
  },
  /** Was angelegt ist und noch keinen Betrag hat (kostenFehlen1224.js) ; der Server gibt jedem Konto nur seine Zeilen. */
  async kostenFehlen(ctx) { const { kostenFehlenLesen } = await import("../../../statistik/kostenFehlenLesen1224.js"); const l = await kostenFehlenLesen({ drole: ctx && ctx.drole }); return l.length && l.every((b) => b.stand === "ungelesen") ? null : l; },
  /** Die Kostenpositionen aller Abteilungen, wie die Statistik sie liest, ohne Lohnpositionen. */
  async wirtschaftKosten() {
    const { KOSTEN_TUEREN } = await import("../../../statistik/baustellenKosten1222.js");
    const { LOHN_KOSTEN_KATEGORIEN } = await import("../../../../lib/lohn.js");
    const st = await KOSTEN_TUEREN.statistik();
    if (!st || !Array.isArray(st.alleKosten)) return null;
    return { positionen: st.alleKosten.filter((k) => k && !LOHN_KOSTEN_KATEGORIEN.includes(String(k.kategorie || "").toLowerCase())), zuordnungen: st.zuordnungen || {}, einstellungen: st.einstellungen || null };
  },
  /** Die Wochenbilder der Bilanz (state:smart-bilanz), mit dem Recht der Bilanz. */
  async wirtschaftBilanz(ctx) {
    const { rechtOderStandard } = await import("../../../../lib/rechteSpeicher.js");
    const { bilanzRepository, BILANZ_PROFILE } = await import("../../../smart/bilanzRepository.js");
    if (!rechtOderStandard("sonder.josan_bilanz", String((ctx && ctx.drole) || ""), BILANZ_PROFILE)) return { keinRecht: true, wer: (await import("../../../../lib/roles.js")).ALLE_PROFILE.filter((p) => rechtOderStandard("sonder.josan_bilanz", p, BILANZ_PROFILE)) };
    const wochen = await bilanzRepository.wochen();
    return Array.isArray(wochen) ? { wochen } : null;
  },
};
