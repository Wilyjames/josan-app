// S1-FRAGEN · Quellen WIRTSCHAFT. Nur Summen je Baustelle und Kostenpositionen der Statistik ; keine Lohnsätze, kein Lohn einer Person.
import { berlinTag } from "../../../../lib/dates.js";

/** Wer die Beträge der Baustellen sieht : die Regel der Finanzen, und wer im Controlling arbeitet (sein Schirm « Rentabilität » zeigt dieselben Zahlen). */
async function geldSicht(drole) {
  const [{ betraegeSicht }, { ansichtenVon }] = await Promise.all([import("../../../planspiel1215/host/wirtschaftGeld1222.js"), import("../../../../lib/roles.js")]), s = betraegeSicht(drole), menue = ansichtenVon(drole) || [];
  return s.darf || (menue.includes("rentab") && menue.includes("statkosten")) ? { darf: true, hinweis: "" } : s;
}

/** S2 26.12 : der Schirm warnt « Mietmaterial nicht gemessen » (mieteNichtGemessen.js), Wily nannte denselben zu kleinen Betrag ohne ein Wort (QM : 18 statt 1.128 €). Nach der Rechnung gefragt : dann steht fest, ob der Server die Mietpreise doch gegeben hat. */
async function mitMiete(drole, w) {
  if (!w || w.verborgen || w.unklar) return w;
  try { const [{ sGetStand }, { mieteNichtGemessen }] = await Promise.all([import("../../../../lib/storage.js"), import("../../../statistik/mieteNichtGemessen.js")]), { wert } = await sGetStand("state:material", null); return mieteNichtGemessen(drole, wert) ? { ...w, mieteFehlt: true } : w; } catch { return w; }
}

export const QUELLEN = {
  /** Das Bild der Finanzen (wirtschaftModell1222.js): Kosten, Erlös und Ergebnis je Baustelle. Beträge nur für die Profile, die sie heute sehen. */
  async wirtschaftBild(ctx) {
    const s = await geldSicht(ctx && ctx.drole);
    if (!s.darf) return { verborgen: true, hinweis: s.hinweis || "" };
    const { wirtschaftGemerkt } = await import("../../../planspiel1215/host/wirtschaftLesen1222.js");
    const w = await wirtschaftGemerkt({ heute: berlinTag(new Date()), neu: true });
    return mitMiete(ctx && ctx.drole, w && w.bild && Array.isArray(w.bild.baustellen) ? { baustellen: w.bild.baustellen, jahre: w.bild.jahre || [], wochenFehlen: w.bild.wochenFehlen || 0, gesamt: w.bild.gesamt || null, quellen: w.bild.quellen || {} } : null);
  },
  /** Z2 24.12 : Umsatz, Kosten und Gewinn der Wochen oder Monate, die der Satz nennt (wi-f34), gerechnet wie der Schirm « Rentabilität je Baustelle ». */
  async statistikZeit(ctx, f) {
    const s = await geldSicht(ctx && ctx.drole); if (!s.darf) return { verborgen: true, hinweis: s.hinweis || "" };
    const [{ geldZeit, zeitenVon }, { zeitraeumeHinten }, { siehtLohnJePerson }] = await Promise.all([import("../../../../lib/assistent/wissen/fragen/geldZeit1224.js"), import("../../../planspielFassung/josan/lesungHinten.js"), import("../../../../lib/roles.js")]), g = geldZeit(f);
    const zeiten = await zeitraeumeHinten(ctx && ctx.drole, { zeiten: zeitenVon(g), jePerson: siehtLohnJePerson(ctx && ctx.drole) }); return mitMiete(ctx && ctx.drole, zeiten ? { zeiten } : null);
  },
  /** Z2 24.12 : was der Satz an Zahlen der Statistik braucht (wi-f35) ; Geld mit dem Recht der Beträge, Stunden mit « Monat & Statistik ». */
  async statistikZahlen(ctx, f) {
    const drole = ctx && ctx.drole, [{ statFrage, statZeiten, brauchtGeld, brauchtStunden }, { siehtLohnJePerson, ansichtenVon }] = await Promise.all([import("../../../../lib/assistent/wissen/fragen/statFrage1224.js"), import("../../../../lib/roles.js")]), spec = f.stat || statFrage(f); if (!spec) return { unklar: true };   // nicht verstanden ist kein stummer Server : der Leser fragt dann nach (Z2, 26.12.2026)
    const heute = f.zeit.heute, zeiten = statZeiten(spec, heute), menue = ansichtenVon(drole) || [], geldJa = brauchtGeld(spec), stdJa = brauchtStunden(spec), s = geldJa ? await geldSicht(drole) : { darf: true };
    if (!s.darf) return { verborgen: true, hinweis: s.hinweis || "" }; if (stdJa && !menue.includes("monat")) return { verborgen: true, hinweis: "" };
    const [geld, stunden] = await Promise.all([geldJa ? import("../../../planspielFassung/josan/lesungHinten.js").then((m) => m.zeitraeumeHinten(drole, { zeiten, jePerson: siehtLohnJePerson(drole), positionen: spec.je === "art" })) : {}, stdJa ? import("../../../statistik/stundenZeit1224.js").then((m) => m.stundenLesen({ zeiten, heute })) : {}]);
    return geldJa ? mitMiete(drole, geld && stunden ? { geld, stunden } : null) : geld && stunden ? { geld, stunden } : null;
  },
  /** Z2 25.12 : Krankenstand, Unfälle, Kosten je Fahrzeug, Zahlungsdauer oder Schichtliste (wi-f36) ; die Rechte prüft die Tür der Statistik. */
  async betriebZahlen(ctx, f) {
    const { betriebFrage, betriebZeiten } = await import("../../../../lib/assistent/wissen/fragen/betriebFrage1225.js"), s = f.betrieb || betriebFrage(f); if (!s) return { unklar: true }; const { betriebLesen } = await import("../../../statistik/betriebLesen1225.js"), n = (art) => (s.namen.find((x) => x.art === art) || {}).n || null;
    return (await betriebLesen({ drole: ctx && ctx.drole, themen: [s.thema], zeiten: betriebZeiten(s, f.zeit.heute), heute: f.zeit.heute, wer: s.thema === "schichten" ? { person: s.person, baustelle: n("baustelle"), kunde: n("kunde") } : {} }))[s.thema];
  },
  /** Z0 24.12 (Recht 9) : die Mieten mit den Preisen, die der Server DIESEM Konto gibt (mietpreise1224.js) ; ohne Kaution, ohne Vermieter, ohne Mietschein. */
  async mietmaterial() {
    const [{ sGetStand }, { mitMietpreisen }] = await Promise.all([import("../../../../lib/storage.js"), import("../../../statistik/mietpreise1224.js")]);
    const { wert, gefallen } = await sGetStand("state:material", null); if (wert == null && gefallen) return null;
    const { miete } = await mitMietpreisen(wert || {});
    return (Array.isArray(miete) ? miete : []).filter(Boolean).map((m) => ({ id: m.id, bezeichnung: m.bezeichnung, menge: m.menge, beginn: m.beginn, rueckgabeIst: m.rueckgabeIst, rueckgabeGeplant: m.rueckgabeGeplant, baustelle: m.baustelle, preisArt: m.preisArt, preis: m.preis, status: m.status, deletedAt: m.deletedAt, archiv: m.archiv ? { art: m.archiv.art, am: m.archiv.am } : null, nebenkosten: (Array.isArray(m.nebenkosten) ? m.nebenkosten : []).filter((n) => n && n.art !== "kaution").map((n) => ({ art: n.art, betrag: n.betrag })) }));
  },
  /** Was angelegt ist und noch keinen Betrag hat (kostenFehlen1224.js) ; der Server gibt jedem Konto nur seine Zeilen. */
  async kostenFehlen(ctx) { const { kostenFehlenLesen } = await import("../../../statistik/kostenFehlenLesen1224.js"); const l = await kostenFehlenLesen({ drole: ctx && ctx.drole }); return l.length && l.every((b) => b.stand === "ungelesen") ? null : l; },
  /** Dieselbe Rechnung wie die Rentabilität, für « Woraus besteht die Zahl? » (zahlLesen1224.js). Beträge nur für die Profile, die sie heute sehen. */
  async zahlDetail(ctx, f) {
    const drole = ctx && ctx.drole, { betraegeSicht } = await import("../../../planspiel1215/host/wirtschaftGeld1222.js"), s = betraegeSicht(drole);
    if (!s.darf) return { verborgen: true, hinweis: s.hinweis || "" };
    const M = await import("../../../statistik/zahlLesen1224.js"); return mitMiete(drole, (f && f.zahlOffen && M.offeneZahlWelt(drole)) || await M.zahlLesen({ drole }));
  },
  /** Die Kostenpositionen aller Abteilungen, wie die Statistik sie liest, ohne Lohnpositionen. */
  async wirtschaftKosten(ctx) {
    const { KOSTEN_TUEREN } = await import("../../../statistik/baustellenKosten1222.js");
    const { LOHN_KOSTEN_KATEGORIEN } = await import("../../../../lib/lohn.js");
    const st = await KOSTEN_TUEREN.statistik();
    if (!st || !Array.isArray(st.alleKosten)) return null;
    return mitMiete(ctx && ctx.drole, { positionen: st.alleKosten.filter((k) => k && !LOHN_KOSTEN_KATEGORIEN.includes(String(k.kategorie || "").toLowerCase())), zuordnungen: st.zuordnungen || {}, einstellungen: st.einstellungen || null });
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
