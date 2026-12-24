// JUMEAU-2 · 24.12.2026 — Quellen ZWILLING für die Fragen an Wily (leser/zwilling.js) : dieselben Türen und dieselben Regeln wie « Mein digitaler Zwilling »
// (mein/MeinZwillingTor.jsx) und der Schirm « Abläufe » (ablaeufe/laden.js). Dieselben Zahlen, kein Recht mehr, nichts wird geschrieben. Nicht gelesen : null.
const L = (x) => (Array.isArray(x) ? x : []);
const heuteBerlin = async () => (await import("../../../../lib/dates.js")).berlinTag(new Date());

export const QUELLEN = {
  /** Die Aufträge des Zwillings : was auf ein Ja wartet, was von selbst läuft, was heute getan wurde. → { gruppen, mindestens, getan } */
  async zwAuftraege(ctx) {
    const profil = ctx && ctx.drole; if (!profil) return null;
    const [{ schirmLesen }, { gruppenAusServer, getanAusServer, auftraegeGruppieren, getanHeute, OFFEN }, { gesteVon }, { wirkungLaden }, zu, heute] = await Promise.all([import("../../../zwillingNeu/server/schirm.js"), import("../../../zwillingNeu/mein/auftraege.js"),
      import("../../../../lib/vernetzung/gesten.js"), import("../../../../lib/vernetzung/lauf.js"), import("../../../zwillingNeu/mein/zustaendig.gen.json").then((m) => m.default, () => null), heuteBerlin()]);
    const [r] = await Promise.all([schirmLesen("mein").catch(() => ({ fehler: true })), wirkungLaden()]);
    if (r && !r.fehler) {
      const o = { profil, leitung: !!(r.ich && r.ich.leitung), zustaendig: zu }, g = gruppenAusServer(r.teile.auftraege, gesteVon, o);
      return g ? { ...g, getan: getanAusServer(r.teile.getan, heute, gesteVon, o) } : null;
    }
    const { AUFTRAG_PORTEN } = await import("../../../../lib/vernetzung/ausfuehren.js");
    const [offen, getan] = await Promise.all([AUFTRAG_PORTEN.lesen({ p_status: [...OFFEN] }), AUFTRAG_PORTEN.lesen({ p_status: ["ausgefuehrt"] })]), g = auftraegeGruppieren(offen, gesteVon), z = getanHeute(getan, heute, gesteVon);
    return g ? { ...g, getan: z && { zeilen: z, andere: [], mehr: 0 } } : null;
  },
  /** Heute getan und heute Nacht geplant, nach Sorte : dieselben Zeilen wie « Heute passiert » in der Zwilling-Steuerung, alle, nicht nur die letzten dreißig. */
  async zwTag(ctx) {
    const profil = ctx && ctx.drole; if (!profil) return null;
    const [{ tagUndNacht }, { AUFTRAG_PORTEN }, { auftraegeGanz, istGekuerzt }, { gesteVon }, { wirkungLaden }, { gestopptAus }, { ABLAUF_DOMAENE }, { istAdmin }, zu] = await Promise.all([import("../../../zwillingBericht/tag.js"), import("../../../../lib/vernetzung/ausfuehren.js"), import("../../../../lib/vernetzung/auftraegeGanz.js"),
      import("../../../../lib/vernetzung/gesten.js"), import("../../../../lib/vernetzung/lauf.js"), import("../../../zwillingNeu/mein/auftraege.js"), import("../../../../lib/vernetzung/domaenen.gen.js"), import("../../../../lib/roles.js"), import("../../../zwillingNeu/mein/zustaendig.gen.json").then((m) => m.default, () => null)]);
    const [alle, stopp] = await Promise.all([auftraegeGanz(AUFTRAG_PORTEN.lesen), Promise.resolve().then(() => AUFTRAG_PORTEN.stopp()).then(gestopptAus, () => null), wirkungLaden()]);
    const ganz = istAdmin(profil) === true, meine = new Set(L(zu && zu[profil])), mein = ganz ? () => true : (a) => meine.has(a.ablauf) || (typeof a.fuer_dich === "boolean" ? a.fuer_dich : L(a.profile).includes(profil));
    const r = tagUndNacht(alle, { jetzt: new Date(), gesteVon, mein, gestoppt: stopp, domaeneVon: (id) => (Object.hasOwn(ABLAUF_DOMAENE, id) ? ABLAUF_DOMAENE[id] : null) });
    return r && { ganz, gekuerzt: istGekuerzt(alle), ...r };
  },
  /** Die laufenden Abläufe, wie der Schirm sie ordnet. → { ganz, zahl, haengt, beiMir, eintraege } */
  async zwAblaeufe(ctx) {
    const profil = ctx && ctx.drole; if (!profil) return null;
    const [{ zuerst }, { ablaeufeSicht }, { istAdmin }, heute] = await Promise.all([import("../../../zwillingNeu/ablaeufe/laden.js"), import("../../../zwillingNeu/ablaeufe/sicht.js"), import("../../../../lib/roles.js"), heuteBerlin()]);
    // den Schirm « Abläufe » der ganzen Firma hat nur die Leitung ; jedes andere Profil bekommt die, die bei ihm liegen (wie « Mein digitaler Zwilling »)
    const ganz = istAdmin(profil) === true, s = ablaeufeSicht(await zuerst(), { heute, profil, darf: ganz }); if (!s.gelesen) return null;
    const l = ganz ? s.eintraege : s.eintraege.filter((e) => e.beiMir);
    return { ganz, zahl: l.length, haengt: l.filter((e) => e.zustand !== "gruen").length, beiMir: s.beiMir, eintraege: l.map((e) => ({ id: e.id, name: e.name, anlass: e.anlass, zustand: e.zustand, beiMir: e.beiMir, jetzt: e.lohn ? "" : e.jetzt, schritt: e.schritt, von: e.von, wer: e.wer, haengt: e.lohn ? [] : L(e.haengt).slice(0, 1), tag: e.tag })) };
  },
  /** Die Liste von « Mein digitaler Zwilling » (dieselbe wie « Was liegt bei mir? ») : für die eine Sache, nach der gefragt wird. */
  async zwListe(ctx) {
    const profil = ctx && ctx.drole; if (!profil) return null;
    const [{ listeAusApp }, { gemerkt }, { werVon }, { ohneMedizin }, { sacheForm, gezeigteSache }] = await Promise.all([import("../../../zwillingNeu/kern/teile.js"), import("../../../zwillingNeu/kern/faelle.js"), import("../../../zwillingNeu/kern/konto.js"), import("../../../planspielFassung/josan/liegt.js"), import("../../../zwillingNeu/wily/wily.js")]);
    const b = gemerkt(werVon(profil)), l = ohneMedizin(listeAusApp(profil, { dazu: b ? { ...(b.FAELLE ? { FAELLE: b.FAELLE } : {}), ...(b.DRAN ? { DRAN: b.DRAN } : {}), BERECHNET: { gelesen: b.gelesen, frisch: b.frisch, rechnet: b.rechnet } } : {} }), profil), g = gezeigteSache();
    if (!l) return g ? [g] : null;
    const m = new Map(); for (const e of [...(g ? [g] : []), ...[...L(l.karten), ...L(l.eintraege), ...L(l.andere)].map(sacheForm)]) { const k = [e.was, e.wo, e.wann].join("|"); if (!m.has(k)) m.set(k, e); }   // dieselbe Zeile steht in mehreren Teilen der Liste : einmal
    return [...m.values()];
  },
};
