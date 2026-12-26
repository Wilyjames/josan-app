// ============================================================
//  T5, lot 6 (24.12.2026) · LE PLAN B SUIT LE NIVEAU RÉGLÉ. Monde inventé, aucune base, aucun message.
//   ① clé éteinte : le geste d'hier (plafond 1, sans exécuteur) ; clé allumée : exécuteur + Rückgängig, plafond 4, brouillon sans nom ;
//   ② l'exécuteur écrit par la main (la même que le « Ja ») ; semaine changée, droit absent, mois fermé, plan pas lu : rien n'est écrit,
//      et la phrase fixe le dit ; une réponse perdue n'est jamais « nichts geschrieben » ; le Rückgängig passe par la porte de retour ;
//   ③ la porte commune répète la phrase fixe dans l'ordre (ausfuehren.js : `sagbar`), et rien d'autre ;
//   ④ le niveau est LU : sous 4 aucun ordre n'est posé ; à 4 un ordre par remplaçant, annoncé ; « Nicht einsetzen » = l'Einspruch ;
//   ⑤ la carte : l'annonce remplace « Übernehmen ».
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { wirkungKarteSetzen, _bancLaufLeeren } from "../../../lib/vernetzung/lauf.js";
import { gesteVon, gesteDeckel, gesteRegistrieren, _bancGestenLeeren } from "../../../lib/vernetzung/gesten.js";
import { VERNETZUNG_SCHALTER } from "../../../lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../../../lib/vernetzung/leser.js";
import { auftragAusfuehren, rueckgaengigMachen } from "../../../lib/vernetzung/ausfuehren.js";
import { registrieren as planRegistrieren } from "../../../lib/vernetzung/wirkung/plan.js";
import { ERSATZ_GESTE, ERSATZ_GESTE_ID, ERSATZ_STUFE_SCHALTER } from "../../../lib/vernetzung/wirkung/planErsatz1224.js";
import { ART, STAND } from "../../planspiel1215/host/plan1222/hand/_vertrag.js";
import { ersatzTun, ersatzBereit, WECKER_MS, _bancWeckerLeeren, ersatzZurueck, aktionAus, NICHT_GESCHRIEBEN, NICHT_GESCHRIEBEN_TEXTE } from "../ersatzTun.js";
import { ersatzAuftraege, ersatzAnkuendigen, ersatzAbsagen, ankuendigungSatz, eiltSatz, eiltGlocken, ersatzEiltMelden, eiltLesen } from "../sofortStufe.js";
import { berlinMs, schichtBeginn, einspruchStundenFuer } from "../frist.js"; import { eiltAus } from "../eilt.js"; import { ErsatzEiltBild } from "../ErsatzEilt.jsx";
import { handFensterLeihen, leiheFuer, handLeihe } from "../../planspiel1215/host/plan1222/hand/leihe.js";
import { SofortBild } from "../Sofort.jsx";

afterEach(() => { wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); vernetzungLeserKarteSetzen(null); });

const STANDW = { sd: { mitarbeiter: [{ id: "p1", name: "Person eins" }, { id: "p2", name: "Person zwei" }] } };
const E = { weekTag: "21.12-27.12.26", block: 0, tag: 1, pi: 2, ersatzMaId: "p2", abwesenderMaId: "p1" };
const hand = ({ plan = STAND.bereit, tun = STAND.erledigt, zurueck = STAND.zurueck } = {}) => ({ ART, STAND,
  handPlan: vi.fn(async (aktionen) => ({ id: "pl", schritte: aktionen.map((a) => ({ id: a.id, art: a.art, stand: plan, aktion: a })) })),
  handAusfuehren: vi.fn(async () => ({ stand: "ganz", schritte: [{ id: "ersatz", stand: tun, ergebnis: tun === STAND.erledigt ? { merk: { ketteId: "k-77" } } : null }] })),
  handZurueck: vi.fn(async () => ({ schritte: [{ id: "ersatz", stand: zurueck, grund: "Die Kette ist schon weiter." }] })) });

describe("① le geste, clé éteinte et clé allumée", () => {
  it("clé éteinte : le geste d'hier, plafond 1, sans exécuteur", () => {
    wirkungKarteSetzen((k) => k !== ERSATZ_STUFE_SCHALTER); planRegistrieren();
    const g = gesteVon(ERSATZ_GESTE_ID);
    expect(g).toBeTruthy(); expect(g.ausfuehren).toBeFalsy(); expect(gesteDeckel(g)).toBe(1);
  });
  it("clé allumée : exécuteur et Rückgängig, plafond 4, brouillon sans nom", () => {
    wirkungKarteSetzen(() => true); planRegistrieren();
    const g = gesteVon(ERSATZ_GESTE_ID);
    expect(typeof g.ausfuehren).toBe("function"); expect(typeof g.rueckgaengig).toBe("function"); expect(gesteDeckel(g)).toBe(4);
    expect(g.ablauf).toBe("D1.app.ersatzKette"); expect(g.vierAugen).toBeFalsy();
    const e = g.entwurf({ ...E, abwesender: "Person eins", ersatz: "Person zwei", name: "Person zwei" });
    expect(e).toEqual(E); expect(JSON.stringify(e)).not.toMatch(/Person/);
  });
});

describe("② l'exécuteur : la main du « Ja », ou rien", () => {
  it("le plan tient : écrit par la main avec ja, et rend de quoi défaire", async () => {
    const H = hand();
    expect(await ersatzTun(E, { hand: H, stand: STANDW })).toEqual({ ketteId: "k-77" });
    const a = H.handPlan.mock.calls[0][0][0];
    expect(a.art).toBe("plan.ersatz"); expect(a.werte).toEqual({ weekTag: E.weekTag, block: 0, tag: 1, pi: 2, abwesender: "Person eins", ersatz: "Person zwei", ersatzMaId: "p2" });
    expect(H.handAusfuehren).toHaveBeenCalledTimes(1); expect(H.handAusfuehren.mock.calls[0][1]).toEqual({ ja: true });
  });
  for (const [stand, satz] of [[STAND.veraltet, NICHT_GESCHRIEBEN.veraltet], [STAND.ohneRecht, NICHT_GESCHRIEBEN.ohne_recht], [STAND.gesperrt, NICHT_GESCHRIEBEN.sonst], [STAND.nichtGelesen, NICHT_GESCHRIEBEN.nicht_gelesen], [STAND.fehlt, NICHT_GESCHRIEBEN.angabe_fehlt], [STAND.unbekannt, NICHT_GESCHRIEBEN.sonst]]) {
    it(`« ${stand} » : rien n'est écrit, la phrase fixe le dit`, async () => {
      const H = hand({ plan: stand });
      const f = await ersatzTun(E, { hand: H, stand: STANDW }).catch((x) => x);
      expect(f.sagbar).toBe(true); expect(f.message).toBe(satz); expect(H.handAusfuehren).not.toHaveBeenCalled();
    });
  }
  it("« gesperrt » dit laquelle de ses raisons, sans nom ; les mots sont ceux de la main de l'app, un mois clos vient du serveur", async () => {
    const { genauWarum } = await import("../ersatzTun.js"), { ersatz } = await import("../../planspiel1215/host/plan1222/hand/handgriffe/plan.js");
    const w = { weekTag: "KW", abwesender: "Person eins", ersatz: "Person zwei", ersatzMaId: "p2" }, l = { abwesender: "Person eins", datum: "2026-12-22", funktion: "" }, krank = [{ typ: "krank", status: "genehmigt", name: "Person eins", maId: "p1", von: "2026-12-22", bis: "2026-12-22" }];
    const f = (o) => ({ fenster: () => ({ updateWeek: () => {}, week: { tag: "KW", monday: "2026-12-21" }, stammdaten: { mitarbeiter: [{ id: "p1", name: "Person eins" }, { id: "p2", name: "Person zwei" }] }, antraege: krank, darf: () => ({ erlaubt: false, gruende: [{ text: "Urlaub genehmigt" }] }), ...o }) });
    expect(genauWarum("gesperrt", ersatz.pruefen(w, l, f({})))).toBe("nicht_planbar"); expect(genauWarum("gesperrt", ersatz.pruefen(w, l, f({ antraege: [] })))).toBe("ohne_abwesenheit"); expect(genauWarum("gesperrt", ersatz.pruefen(w, { abwesender: "" }, f({})))).toBe("angabe_fehlt");
    expect(genauWarum("gesperrt", ersatz.pruefen(w, { ...l, abwesender: "Person drei" }, f({})).veraltet)).toBe("veraltet"); expect(genauWarum("fehler", "Monat 2026-12 ist abgeschlossen — keine Änderung mehr möglich.")).toBe("monat_zu");
    expect(genauWarum("gesperrt", "Etwas Neues")).toBe("sonst"); expect(genauWarum("ohne_recht", "ist abgeschlossen")).toBe("ohne_recht");
  });
  it("une personne n'est plus dans les Stammdaten, ou la case manque : la main n'est même pas appelée", async () => {
    const H = hand();
    expect((await ersatzTun({ ...E, ersatzMaId: "weg" }, { hand: H, stand: STANDW }).catch((x) => x)).message).toBe(NICHT_GESCHRIEBEN.person);
    expect((await ersatzTun({ ...E, pi: -1 }, { hand: H, stand: STANDW }).catch((x) => x)).message).toBe(NICHT_GESCHRIEBEN.angabe_fehlt);
    expect(H.handPlan).not.toHaveBeenCalled();
    expect(aktionAus(E, {}, ART)).toEqual({ fehlt: "person" });
  });
  it("le serveur n'a pas répondu : jamais « nichts geschrieben »", async () => {
    for (const s of [STAND.unklar, STAND.wartet, STAND.teil]) {
      const f = await ersatzTun(E, { hand: hand({ tun: s }), stand: STANDW }).catch((x) => x);
      expect(f.sagbar).toBeUndefined(); expect(f.code).toBe("nicht_bestaetigt"); expect(NICHT_GESCHRIEBEN_TEXTE).not.toContain(f.message);
    }
    const f = await ersatzTun(E, { hand: hand({ tun: STAND.ausgelassen }), stand: STANDW }).catch((x) => x);
    expect(f.message).toBe(NICHT_GESCHRIEBEN.veraltet);
  });
  it("les phrases fixes ne portent ni nom ni chiffre", () => { for (const t of NICHT_GESCHRIEBEN_TEXTE) { expect(t).toMatch(/^Nichts geschrieben: /); expect(t).not.toMatch(/\d|Person eins|Person zwei/); } });
  it("Rückgängig : par la porte de retour de la main, avec la chaîne gardée", async () => {
    const H = hand();
    expect(await ersatzZurueck(E, { ketteId: "k-77" }, { hand: H, stand: STANDW })).toBe(true);
    const s = H.handZurueck.mock.calls[0][0].schritte[0];
    expect(s.ergebnis).toEqual({ merk: { ketteId: "k-77" } }); expect(s.art).toBe("plan.ersatz"); expect(s.aktion.werte.ersatzMaId).toBe("p2");
    await expect(ersatzZurueck(E, {}, { hand: H, stand: STANDW })).rejects.toThrow(/Rückgängig nicht möglich/);
    await expect(ersatzZurueck(E, { ketteId: "k-77" }, { hand: hand({ zurueck: STAND.fehler }), stand: STANDW })).rejects.toThrow(/schon weiter/);
  });
});

describe("②b l'ordre attend que l'app tienne le plan (lot 6b)", () => {
  const W = { tag: E.weekTag }, A = { tag: "14.12-20.12.26" }, fuer = vi.fn((w) => Object.assign(() => ({ erlaubt: true }), { woche: w.tag }));
  const F = { stammdaten: STANDW.sd, weeks: [A, W], week: A, antraege: [], updateWeek: () => {}, darf: Object.assign(() => ({ erlaubt: true }), { fuer }), ziel: vi.fn() }, da = { tippt: async () => false };
  it("lot 6c : n'importe quel écran ; la fenêtre est celle de la semaine de l'ordre, l'écran de la personne ne bouge pas", () => {
    const f = leiheFuer(E.weekTag, F);
    expect(f.week).toBe(W); expect(f.darf.woche).toBe(E.weekTag); expect(f.ziel).toBe(null); expect(F.week).toBe(A); expect(F.ziel).not.toHaveBeenCalled();
    expect(leiheFuer(A.tag, F).darf).toBe(F.darf);   // la semaine affichée garde son jugement
  });
  it("pas tout lu : rien n'est prêté", () => {
    for (const f of [null, { ...F, stammdaten: { mitarbeiter: [] } }, { ...F, stammdaten: null }, { ...F, weeks: [A] }, { ...F, antraege: null }, { ...F, darf: null }, { ...F, darf: () => {} }, { ...F, updateWeek: null }]) expect(leiheFuer(E.weekTag, f)).toBe(null);
  });
  it("clé éteinte ou coque partie : rien n'est gardé", () => {
    handFensterLeihen(F, () => false); expect(handLeihe()).toBe(null);
    handFensterLeihen(F, () => true); expect(handLeihe()).toBe(F); handFensterLeihen(null, () => true); expect(handLeihe()).toBe(null);
    handFensterLeihen(F, () => { throw new Error("Karte"); }); expect(handLeihe()).toBe(null);
  });
  it("quelqu'un tape dans cette semaine : l'ordre attend", async () => {
    try {
      expect(await ersatzBereit(E, { ...da, leihe: () => F })).toBe(true);
      expect(await ersatzBereit(E, { tippt: async () => true, leihe: () => F, los: async () => {} })).toBe(false);
      expect(await ersatzBereit({}, { ...da, leihe: () => F, los: async () => {} })).toBe(false);
    } finally { _bancWeckerLeeren(); }
  });
  it("le plan arrive après : les ordres échus repartent tout de suite, une seule fois", async () => {
    vi.useFakeTimers();
    try {
      let f = null; const los = vi.fn(async () => {}), porten = { ...da, leihe: () => f, los };
      expect(await ersatzBereit(E, porten)).toBe(false); expect(await ersatzBereit(E, porten)).toBe(false);
      await vi.advanceTimersByTimeAsync(WECKER_MS * 3); expect(los).not.toHaveBeenCalled();
      f = F; await vi.advanceTimersByTimeAsync(WECKER_MS * 5); expect(los).toHaveBeenCalledTimes(1);
    } finally { _bancWeckerLeeren(); vi.useRealTimers(); }
  });
  const lauf = async (bereit) => {
    vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
    const ausfuehren = vi.fn(async () => ({ ketteId: "k-1" })), erledigt = vi.fn(async (p) => ({ status: p.p_ok ? "ausgefuehrt" : "fehler" }));
    gesteRegistrieren({ id: "t.bereit", text: "Probe", entwurf: () => ({}), ausfuehren, rueckgaengig: async () => {}, bereit });
    return { r: await auftragAusfuehren({ id: "a1", geste: "t.bereit", status: "faellig", entwurf: E }, {}, { erledigt, lesen: async () => [] }), ausfuehren, erledigt };
  };
  it("pas prêt, ou la question échoue : rien n'est fait, rien n'est marqué, l'ordre reste « faellig »", async () => {
    for (const b of [() => false, async () => { throw new Error("weg"); }]) {
      const { r, ausfuehren, erledigt } = await lauf(b);
      expect(r).toMatchObject({ lief: false, grund: "nicht_bereit" }); expect(ausfuehren).not.toHaveBeenCalled(); expect(erledigt).not.toHaveBeenCalled();
    }
  });
  it("prêt : exécuté et marqué", async () => {
    const { r, ausfuehren, erledigt } = await lauf(async () => true);
    expect(r.lief).toBe(true); expect(ausfuehren).toHaveBeenCalledTimes(1); expect(erledigt.mock.calls[0][0].p_ok).toBe(true);
  });
});

describe("③ la porte commune", () => {
  const F = { id: "1", geste: "t.ersatz", ablauf: "D1.app.ersatzKette", stufe: 4, status: "faellig", entwurf: E };
  const S = () => ({ reservieren: vi.fn(async () => ({ reserviert: true, marke: "m1" })), abschliessen: vi.fn(async (a) => ({ ...F, status: a.p_ok ? "ausgefuehrt" : "fehler", ergebnis: a.p_ergebnis })), erledigt: vi.fn(), rueckgaengig: vi.fn(async () => ({ ...F, status: "rueckgaengig" })) });
  const mit = (H) => { vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
    gesteRegistrieren({ ...ERSATZ_GESTE, id: "t.ersatz", darf: () => true, bereit: () => true, ausfuehren: (e) => ersatzTun(e, { hand: H, stand: STANDW }), rueckgaengig: (e, c, r) => ersatzZurueck(e, r, { hand: H, stand: STANDW }) }); };
  it("fait : l'ordre garde la chaîne, et le Rückgängig la retrouve", async () => {
    const H = hand(), s = S(); mit(H);
    expect((await auftragAusfuehren(F, {}, s)).lief).toBe(true);
    expect(s.abschliessen).toHaveBeenCalledWith({ p_id: "1", p_marke: "m1", p_ok: true, p_ergebnis: { ketteId: "k-77" } });
    expect((await rueckgaengigMachen({ ...F, status: "ausgefuehrt", ergebnis: { ketteId: "k-77" } }, {}, s)).lief).toBe(true);
    expect(H.handZurueck).toHaveBeenCalledTimes(1);
  });
  it("semaine changée entre-temps : pas d'écriture, l'ordre porte la phrase fixe", async () => {
    const H = hand({ plan: STAND.veraltet }), s = S(); mit(H);
    expect(await auftragAusfuehren(F, {}, s)).toEqual({ lief: false, grund: "fehler", text: NICHT_GESCHRIEBEN.veraltet });
    expect(s.abschliessen).toHaveBeenCalledWith({ p_id: "1", p_marke: "m1", p_ok: false, p_ergebnis: { fehler: "ausfuehren", text: NICHT_GESCHRIEBEN.veraltet } });
    expect(H.handAusfuehren).not.toHaveBeenCalled();
  });
  it("trois postes ouverts : un seul écrit ; sans réservation du serveur, personne", async () => {
    const H = hand(); mit(H); let frei = true;
    const s = { ...S(), reservieren: vi.fn(async () => (frei ? ((frei = false), { reserviert: true, marke: "m1" }) : { reserviert: false, grund: "laeuft" })) };
    const r = await Promise.all([1, 2, 3].map(() => auftragAusfuehren(F, {}, s)));
    expect(r.filter((x) => x.lief).length).toBe(1); expect(r.filter((x) => x.grund === "laeuft").length).toBe(2);
    expect(H.handAusfuehren).toHaveBeenCalledTimes(1); expect(s.abschliessen).toHaveBeenCalledTimes(1);
    const ohne = { ...S(), reservieren: undefined };
    expect((await auftragAusfuehren(F, {}, ohne)).grund).toBe("vergeben"); expect(H.handAusfuehren).toHaveBeenCalledTimes(1);
  });
  it("une erreur quelconque d'un autre geste n'est jamais répétée", async () => {
    vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
    gesteRegistrieren({ id: "t.x", ablauf: "B.plan", text: "x", entwurf: () => ({}), ausfuehren: async () => { throw Object.assign(new Error("Person eins ist krank"), { code: "42501" }); }, rueckgaengig: async () => {} });
    const s = S(); expect(await auftragAusfuehren({ ...F, geste: "t.x" }, {}, s)).toEqual({ lief: false, grund: "fehler" });
    expect(s.erledigt).toHaveBeenCalledWith({ p_id: "1", p_ok: false, p_ergebnis: { fehler: "ausfuehren" } });
  });
});

const WOCHE = { tag: E.weekTag, monday: "2026-12-21", blocks: [{ days: [{}, { uhrzeit: "14:00-22:00" }] }, { days: [{}, { uhrzeit: "22:00-06:00" }, {}] }] };   // mardi 22.12.
const ZEIT = { weeks: [WOCHE], jetzt: Date.parse("2026-12-21T06:00:00Z") };
describe("④ le niveau est lu, jamais écrit", () => {
  const plan = { art: "person", id: "p1", option: { aktionen: [
    { art: "plan.ersatz", werte: { weekTag: E.weekTag, block: 0, tag: 1, pi: 2, abwesender: "Person eins", ersatz: "Person zwei", ersatzMaId: "p2" } },
    { art: "plan.ersatz", werte: { weekTag: E.weekTag, block: 1, tag: 1, pi: 0, abwesender: "Person eins", ersatz: "Person drei", ersatzMaId: "p3" } },
    { art: "plan.ersatz", werte: { weekTag: E.weekTag, block: 1, tag: 2, pi: 0, abwesender: "Person eins", ersatz: "Ohne Nummer" } },
    { art: "plan.senden", werte: { weekTag: E.weekTag } }] } };
  const teile = ({ wirksam = 4, deckel = 4, geste = { ablauf: "D1.app.ersatzKette", schritt: "app.ersatzSchichtUebernehmen", ausfuehren() {}, rueckgaengig() {} }, status = "einspruch_frist", offene = [] } = {}) => {
    const T = { laden: vi.fn(async () => {}), quellen: () => ({}), gesteVon: () => geste, gesteDeckel: () => deckel, stufeFuer: vi.fn(() => ({ wirksam })),
      stufeHandeln: vi.fn(async (o) => ({ lief: true, stufe: 4, auftrag: { id: o.schluessel, status, einspruch_bis: "2026-12-24T21:30:00Z" } })), neinSagen: vi.fn(async () => ({ lief: true })), offene: vi.fn(async () => offene) };
    return { T, teile: async () => T };
  };
  it("un ordre par remplaçant connu par son numéro ; ni nom dans la clé ni dans le contexte", () => {
    const l = ersatzAuftraege(plan);
    expect(l.map((x) => x.schluessel)).toEqual([`ersatz:${E.weekTag}:0:1:2:p2`, `ersatz:${E.weekTag}:1:1:0:p3`]);
    expect(l[0].ctx).toEqual(E); expect(JSON.stringify(l)).not.toMatch(/Person|Ohne/);
    expect(ersatzAuftraege({ ...plan, art: "fahrzeug" })).toEqual([]); expect(ersatzAuftraege(null)).toEqual([]);
  });
  it("clé éteinte : rien n'est chargé", async () => {
    const { T, teile: t } = teile();
    expect(await ersatzAnkuendigen(plan, { an: () => false, teile: t })).toEqual({ stufe: null, angekuendigt: [], eilt: [], grund: "aus" });
    expect(T.laden).not.toHaveBeenCalled();
  });
  for (const w of [0, 1, 2, 3]) it(`niveau réglé ${w} : aucun ordre, la carte d'aujourd'hui`, async () => {
    const { T, teile: t } = teile({ wirksam: w });
    expect(await ersatzAnkuendigen(plan, { an: () => true, teile: t })).toEqual({ stufe: w, angekuendigt: [], eilt: [], grund: "stufe" });
    expect(T.stufeHandeln).not.toHaveBeenCalled();
  });
  it("niveau réglé 4 mais geste sans exécuteur, ou plafond plus bas : aucun ordre", async () => {
    const a = teile({ geste: { ablauf: "x", schritt: "y" } });
    expect((await ersatzAnkuendigen(plan, { an: () => true, teile: a.teile })).grund).toBe("ohne_ausfuehrer");
    const b = teile({ deckel: 1 });
    expect(await ersatzAnkuendigen(plan, { an: () => true, teile: b.teile })).toEqual({ stufe: 1, angekuendigt: [], eilt: [], grund: "stufe" });
    expect(a.T.stufeHandeln).not.toHaveBeenCalled(); expect(b.T.stufeHandeln).not.toHaveBeenCalled();
  });
  it("niveau réglé 4 : un ordre annoncé par remplaçant, par la porte commune ; le niveau n'est écrit nulle part", async () => {
    const { T, teile: t } = teile();
    const r = await ersatzAnkuendigen(plan, { an: () => true, teile: t, ...ZEIT });
    expect(r.stufe).toBe(4); expect(r.angekuendigt.length).toBe(2);
    expect(T.stufeHandeln.mock.calls.map((c) => c[0])).toEqual(ersatzAuftraege(plan, ZEIT.weeks).map((x) => ({ geste: ERSATZ_GESTE_ID, ctx: x.ctx, schluessel: x.schluessel })));
    expect(Object.keys(T).sort()).toEqual(["gesteDeckel", "gesteVon", "laden", "neinSagen", "offene", "quellen", "stufeFuer", "stufeHandeln"]);
  });
  it("le serveur refuse ou rend un autre état : rien n'est dit « angekündigt »", async () => {
    const { teile: t } = teile({ status: "wartet_ja" });
    expect(await ersatzAnkuendigen(plan, { an: () => true, teile: t, ...ZEIT })).toEqual({ stufe: 4, angekuendigt: [], eilt: [], grund: "server" });
  });
  it("« Nicht einsetzen » : l'Einspruch sur chaque ordre", async () => {
    const { T, teile: t } = teile(), r = await ersatzAnkuendigen(plan, { an: () => true, teile: t, ...ZEIT });
    expect(await ersatzAbsagen(r.angekuendigt, { teile: t })).toBe(true); expect(T.neinSagen).toHaveBeenCalledTimes(2);
    T.neinSagen.mockResolvedValueOnce({ lief: false }); expect(await ersatzAbsagen(r.angekuendigt, { teile: t })).toBe(false);
  });
  it("la phrase de l'annonce : l'heure de Berlin, aucun nom", () => {
    const j = Date.parse("2026-12-24T19:00:00Z");
    expect(ankuendigungSatz([{ bis: "2026-12-24T21:30:00Z" }], j)).toBe("Angekündigt: Wily setzt den Ersatz heute um 22:30 Uhr ein, wenn niemand widerspricht. Bis dahin geht keine Nachricht hinaus.");
    expect(ankuendigungSatz([{ bis: "2026-12-25T07:00:00Z" }, { bis: "2026-12-25T09:00:00Z" }], j)).toBe("Angekündigt: Wily setzt die 2 Ersatzleute am 25.12. um 08:00 Uhr und am 25.12. um 10:00 Uhr ein, wenn niemand widerspricht. Bis dahin geht keine Nachricht hinaus.");
    expect(ankuendigungSatz([], j)).toBe("");
  });
});

describe("⑤ la carte", () => {
  const sicht = { kannNehmen: true, kopf: "Ersatzplan", satz: "Der Plan hält.", karte: null };
  it("sans annonce : « Übernehmen » et « Später », comme hier", () => {
    const h = renderToStaticMarkup(<SofortBild sicht={sicht} onNehmen={() => {}} onSpaeter={() => {}} />);
    expect(h).toMatch(/ersatzplan-uebernehmen/); expect(h).toMatch(/Später/); expect(h).not.toMatch(/ersatzplan-absagen|class="zes-an"/);
  });
  it("annoncé : la phrase, « Nicht einsetzen », « Schließen » ; plus de « Übernehmen »", () => {
    const h = renderToStaticMarkup(<SofortBild sicht={sicht} onNehmen={() => {}} onSpaeter={() => {}} ankuendigung="Angekündigt: Wily setzt den Ersatz heute um 22:30 Uhr ein." onAbsagen={() => {}} />);
    expect(h).toMatch(/zwilling\.ersatzplan-angekuendigt/); expect(h).toMatch(/Nicht einsetzen/); expect(h).toMatch(/Schließen/); expect(h).not.toMatch(/ersatzplan-uebernehmen/);
  });
});

describe("⑥ le délai suit le début de la Schicht (COORD, 24.12. 20:15)", () => {
  const h = 3600000, B = berlinMs("2026-12-22", "14:00");
  it("l'heure du plan se lit à Berlin, hiver comme été ; sans heure : le début du jour", () => {
    expect(new Date(B).toISOString()).toBe("2026-12-22T13:00:00.000Z"); expect(new Date(berlinMs("2026-07-01", "06:00")).toISOString()).toBe("2026-07-01T04:00:00.000Z");
    expect(schichtBeginn(WOCHE, E)).toEqual({ ms: B, mitUhr: true });
    expect(schichtBeginn(WOCHE, { block: 0, tag: 0 })).toEqual({ ms: berlinMs("2026-12-21", "00:00"), mitUhr: false });
    expect(schichtBeginn(WOCHE, { block: 7, tag: 1 })).toBe(null); expect(schichtBeginn(null, E)).toBe(null);
  });
  it("24 h au plus ; sinon fini au plus tard 2 h avant ; 1 h au moins ; sinon null", () => {
    for (const [vor, soll] of [[72, 24], [26, 24], [25.99, 23], [10, 8], [3.5, 1], [3, 1], [2.99, null], [2, null], [0, null], [-5, null]]) {
      const n = einspruchStundenFuer(B, B - vor * h); expect(n, `${vor} h`).toBe(soll); if (n) expect(B - vor * h + n * h).toBeLessThanOrEqual(B - 2 * h);
    }
    expect(einspruchStundenFuer(undefined, 0)).toBe(null); expect(einspruchStundenFuer(NaN, 0)).toBe(null);
  });
  const porte = (an) => { wirkungKarteSetzen(() => true); vernetzungLeserKarteSetzen(() => true); planRegistrieren(); return an; };
  it("le geste donne ce délai au serveur, et le brouillon ne garde pas l'heure", () => {
    porte(); const g = gesteVon(ERSATZ_GESTE_ID); expect(g.reservieren).toBe(true);
    expect(g.einspruchFuer({ beginn: Date.now() + 5.5 * h })).toBe(3); expect(g.einspruchFuer({ beginn: Date.now() + 2.5 * h })).toBe(null); expect(g.einspruchFuer({})).toBe(null);
    expect(g.entwurf({ ...E, beginn: B, mitUhr: true })).toEqual(E);
  });
  it("la porte commune : un délai trop court ne pose aucun ordre", async () => {
    vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k)); let n = null;
    gesteRegistrieren({ id: "t.frist", ablauf: "D1.app.ersatzKette", schritt: "s", text: "Probe", entwurf: () => ({}), ausfuehren: async () => {}, rueckgaengig: async () => {}, einspruchFuer: () => n });
    const anlegen = vi.fn(async (a) => ({ id: "x", status: "einspruch_frist", p: a })), quellen = { ablauf: { "D1.app.ersatzKette": 4 }, standard: 1 };
    const { stufeHandeln } = await import("../../../lib/vernetzung/ausfuehren.js"), { stufeFuer } = await import("../../../lib/vernetzung/stufe.js");
    if (Number(stufeFuer({ ablauf: "D1.app.ersatzKette", schritt: "s" }, quellen).wirksam) !== 4) return expect.fail("la source du banc ne règle pas le niveau 4");
    expect(await stufeHandeln({ geste: "t.frist", schluessel: "k" }, quellen, { anlegen })).toEqual({ lief: false, grund: "frist_zu_kurz", stufe: 4 }); expect(anlegen).not.toHaveBeenCalled();
    n = 3; expect((await stufeHandeln({ geste: "t.frist", schluessel: "k" }, quellen, { anlegen })).lief).toBe(true); expect(anlegen.mock.calls[0][0].p_einspruch_stunden).toBe(3);
  });
  const plan = { art: "person", id: "p1", key: "person:p1", tag: "2026-12-22", bis: "2026-12-22", option: { aktionen: [
    { art: "plan.ersatz", werte: { ...E, ersatz: "Person zwei" } }, { art: "plan.ersatz", werte: { weekTag: E.weekTag, block: 1, tag: 1, pi: 0, ersatzMaId: "p3" } }] } };
  const T = (offene = [], wirksam = 4) => ({ laden: async () => {}, quellen: () => ({}), gesteVon: () => ({ ausfuehren() {}, rueckgaengig() {} }), gesteDeckel: () => 4, stufeFuer: () => ({ wirksam }), offene: vi.fn(async () => offene), stufeHandeln: vi.fn(async () => ({ lief: true, stufe: 4, auftrag: { status: "einspruch_frist", einspruch_bis: "2026-12-22T10:00:00Z" } })) });
  const spaet = { an: () => true, weeks: [WOCHE], jetzt: B - 2.5 * h };
  it("une Schicht trop proche : aucun ordre, tout le plan revient à la personne", async () => {
    const t = T(), r = await ersatzAnkuendigen(plan, { ...spaet, teile: async () => t });
    expect(r.grund).toBe("eilt"); expect(r.eilt.length).toBe(1); expect(r.angekuendigt).toEqual([]); expect(t.stufeHandeln).not.toHaveBeenCalled();
  });
  it("déjà annoncé à temps : l'annonce reste, sans cloche ni second ordre", async () => {
    const t = T([{ schluessel: `ersatz:${E.weekTag}:0:1:2:p2`, einspruch_bis: "2026-12-22T11:00:00Z" }]), r = await ersatzAnkuendigen(plan, { ...spaet, teile: async () => t });
    expect(r.eilt).toEqual([]); expect(r.angekuendigt.length).toBe(2); expect(t.stufeHandeln).toHaveBeenCalledTimes(1);
  });
  it("la phrase et la cloche : l'heure, aucun nom, une cloche par Schicht, toujours la même", async () => {
    const e = ersatzAuftraege(plan, [WOCHE]).slice(0, 1);
    expect(eiltSatz(e, spaet.jetzt)).toBe("Die Schicht beginnt heute um 14:00 Uhr. Für eine Einspruchsfrist ist es zu spät: Wily setzt hier niemanden allein ein. Bitte jetzt entscheiden.");
    expect(eiltSatz(e, B + h)).toMatch(/^Die Schicht hat heute um 14:00 Uhr begonnen\. /); expect(eiltSatz([])).toBe("");
    const [g] = eiltGlocken(e, spaet.jetzt, { lage: true }); expect(g).toMatchObject({ id: `ersatz-eilt:${E.weekTag}:0:1:2`, an: "dispo:einsatzleiter", prioritaet: "kritisch", ziel: { view: "lage" } });
    expect(eiltGlocken(e, spaet.jetzt, { lage: false })[0].ziel).toEqual({ view: "plan", weekTag: E.weekTag, bi: 0 }); expect(JSON.stringify(g)).not.toMatch(/Person/);
    const senden = vi.fn(async () => {}); await ersatzEiltMelden(e, { senden }); await ersatzEiltMelden([], { senden }); expect(senden).toHaveBeenCalledTimes(1);
  });
  it("la Lage : devant « Bei dir », la plus proche d'abord, seulement au niveau 4 et sans ordre en cours", async () => {
    const schon = { gelesen: true, plaene: [plan], stand: { weeks: [WOCHE], ...STANDW } };
    expect(eiltAus(schon, { jetzt: spaet.jetzt }).map((x) => x.eilt.length)).toEqual([1]); expect(eiltAus(schon, { jetzt: B - 40 * h })).toEqual([]); expect(eiltAus(null)).toEqual([]);
    const l = await eiltLesen(schon, { jetzt: spaet.jetzt, teile: async () => T() }); expect(l.length).toBe(1); expect(l[0].wer).toBe("Person eins"); expect(l[0].satz).toMatch(/heute um 14:00 Uhr/); expect(l[0].ersatz).toHaveLength(1); expect(l[0].ersatz[0]).toMatch(/^Person \S+ könnte einspringen · .*14–/);
    expect(await eiltLesen(schon, { jetzt: spaet.jetzt, teile: async () => T([], 3) })).toEqual([]);
    expect(await eiltLesen(schon, { jetzt: spaet.jetzt, teile: async () => T([{ schluessel: `ersatz:${E.weekTag}:0:1:2:p2` }]) })).toEqual([]);
    const html = renderToStaticMarkup(<ErsatzEiltBild liste={l} onPlan={() => {}} />); expect(html).toMatch(/ersatz-eilt-uebernehmen/); expect(html).toContain("könnte einspringen"); expect(html).not.toContain("springt ein"); expect(html).toContain(">Vorschlag</b>"); expect(html).toContain(">Ersatzplan ansehen<"); expect(renderToStaticMarkup(<ErsatzEiltBild liste={[]} />)).toBe("");
  });
  it("aucun poste ouvert à temps : jamais écrit après le début de la Schicht", async () => {
    const H = hand(), f = await ersatzTun(E, { hand: H, stand: STANDW, woche: WOCHE, jetzt: B + 1 }).catch((x) => x);
    expect(f.message).toBe(NICHT_GESCHRIEBEN.begonnen); expect(H.handPlan).not.toHaveBeenCalled();
    expect(await ersatzTun(E, { hand: H, stand: STANDW, woche: WOCHE, jetzt: B - h })).toEqual({ ketteId: "k-77" });
  });
});

// Lot 6f (MA-TELEFON, ordre du Chef de 23:08) : le bouton doré nomme la personne et agit ; « Ansehen » passe en second.
describe("la carte « Ersatz jetzt entscheiden » agit elle-même", () => {
  const x = { key: "person:p1", wer: "Person eins", satz: "Die Schicht beginnt heute.", ersatz: ["Person zwei könnte einspringen · Ort, 07–15 Uhr"], ersatzName: "Person zwei", panne: {}, eilt: [{ ctx: { n: 1 } }, { ctx: { n: 2 } }] }, los = () => {};
  const bild = (o) => renderToStaticMarkup(<ErsatzEiltBild liste={[x]} onPlan={los} onTun={los} onZurueck={los} onSenden={los} {...o} />);
  it("le bouton doré nomme la personne ; plusieurs remplaçants : « Ersatz einsetzen » ; aucun nom connu : seulement « Ansehen »", () => {
    expect(bild()).toMatch(/btn-prim"[^>]*ersatz-eilt-einsetzen"[^>]*>Person zwei einsetzen</); expect(bild()).toMatch(/btn-ghost"[^>]*ersatz-eilt-uebernehmen/); expect(bild({ liste: [{ ...x, ersatzName: "" }] })).toContain("Ersatz einsetzen"); expect(bild({ liste: [{ ...x, ersatz: [] }] })).not.toContain("ersatz-eilt-einsetzen");
  });
  it("fait : la carte le dit, avec « Rückgängig », même si la liste ne l'a plus ; repris : la carte à décider revient", () => {
    const g = bild({ liste: [], lauf: { [x.key]: { stand: "getan", x } } }); expect(g).toContain("Ersatz eingesetzt"); expect(g).toContain("Rückgängig"); expect(g).toContain("Noch weiß es niemand"); expect(g).not.toContain("Person zwei einsetzen");
    const z = bild({ liste: [], lauf: { [x.key]: { stand: "zurueck", x } } }); expect(z).toContain("Zurückgenommen."); expect(z).toContain("Person zwei einsetzen"); expect(bild({ lauf: { [x.key]: { stand: "laeuft", x } } })).toMatch(/disabled=""[^>]*>Wird eingesetzt/);
  });
  it("chaque Schicht une fois ; au premier refus on s'arrête, on dit combien ; le retour défait tout, le dernier d'abord", async () => {
    const { eiltEinsetzen, eiltZuruecknehmen } = await import("../eiltTun.js"), rufe = [], tun = async (c, o) => { rufe.push([c.n, o.jetzt]); return { ketteId: `k${c.n}` }; };
    const r = await eiltEinsetzen(x, { tun }); expect(rufe).toEqual([[1, 0], [2, 0]]); expect(r.erg.map((e) => e.ergebnis.ketteId)).toEqual(["k1", "k2"]); expect(r.fehler).toBe("");
    const nein = async (c) => { if (c.n === 2) throw Object.assign(new Error("Nichts geschrieben: Grund."), { sagbar: true }); return { ketteId: "k1" }; }; expect((await eiltEinsetzen(x, { tun: nein })).fehler).toBe("Nur 1 von 2 Schichten sind besetzt. Nichts geschrieben: Grund.");
    const zu = []; expect(await eiltZuruecknehmen(r.erg, { zurueck: async (c) => { zu.push(c.n); } })).toEqual({ rest: [], fehler: "" }); expect(zu).toEqual([2, 1]);
    const h = await eiltZuruecknehmen(r.erg, { zurueck: async (c) => { if (c.n === 1) throw new Error("x"); } }); expect(h.rest).toHaveLength(1); expect(h.fehler).toBeTruthy();
  });
  // ordre du Chef de 23:08 : « des alternatives proposées, un bouton et ça va »
  it("deux autres noms au plus, aussi bien couverts, jamais deux fois le même ; un clic sur un nom inscrit cette personne", async () => {
    const { andereWege } = await import("../probe.js"), o = (id, offen = 0) => ({ titel: id, lage: { minutenOffen: offen }, aktionen: id ? [{ art: "plan.ersatz", werte: { ersatzMaId: id } }] : [] });
    expect(andereWege("person", [o("a"), o("a"), o("b", 60), o("c"), o("c"), o(""), o("d"), o("e")]).map((x) => [x.nr, x.titel])).toEqual([[3, "c"], [6, "d"]]); expect(andereWege("person", [o(""), o("b")])).toEqual([]); expect(andereWege("haus", [o("a"), o("b")])).toEqual([]);
    const y = { ...x, andere: [{ ersatzName: "Person drei", ersatz: ["Person drei könnte einspringen"], eilt: [] }] }, h = bild({ liste: [y] }); expect(h).toMatch(/ersatz-eilt-andere"[^>]*aria-label="Person drei einsetzen"[^>]*>Person drei</); expect(h).toContain("Oder jemand anderes einsetzen"); expect(bild()).not.toContain("Oder jemand anderes");
    const g = bild({ liste: [], lauf: { [x.key]: { stand: "getan", x: y, statt: y.andere[0] } } }); expect(g).toContain("Person drei springt ein"); expect(g).not.toContain("könnte"); expect(g).not.toContain("Person zwei");
  });
  it("repris, puis réglé ailleurs (la feuille) : la vieille carte ne reste pas", () => {
    const lauf = { [x.key]: { stand: "zurueck", x, runde: 2 } }; expect(bild({ liste: [], lauf, runde: 2 })).toContain("Person zwei einsetzen"); expect(bild({ liste: [], lauf, runde: 3 })).toBe("");
  });
  it("les mêmes Schichten seulement : un autre chemin qui ne couvre pas la Schicht pressée n'est pas proposé", async () => {
    const plan = { art: "person", id: "p1", key: "person:p1", tag: "2026-12-22", bis: "2026-12-22", option: { aktionen: [{ art: "plan.ersatz", werte: { weekTag: E.weekTag, block: 0, tag: 1, pi: 2, ersatzMaId: "p2" } }] } };
    const schon = (andere) => ({ gelesen: true, plaene: [{ ...plan, andere }], stand: { weeks: [WOCHE], ...STANDW } }), jetzt = berlinMs("2026-12-22", "11:30"), wie = (o) => ({ nr: 1, aktionen: plan.option.aktionen.map((a) => (a.art === "plan.ersatz" ? { ...a, werte: { ...a.werte, ...o } } : a)) });
    const l0 = eiltAus(schon([]), { jetzt }); expect(l0[0].andere).toBe(undefined);
    expect(eiltAus(schon([wie({ ersatzMaId: "p9" })]), { jetzt })[0].andere[0].eilt[0].ctx.ersatzMaId).toBe("p9"); expect(eiltAus(schon([wie({ ersatzMaId: "p9", pi: 7 })]), { jetzt })[0].andere).toBe(undefined);
  });
  it("la feuille : les autres noms ; fait : la phrase et « Rückgängig », sans « Übernehmen » ; annoncé : on peut encore choisir quelqu'un d'autre", async () => {
    const { SofortBild } = await import("../Sofort.jsx"), { andereNamen } = await import("../sofort.js"), sicht = { zustand: "bereit", titel: "Ersatzplan", satz: "Alter Plan.", karte: null, kannNehmen: true, andere: [{ nr: 3, art: "person", name: "Person drei" }] }, f = (o) => renderToStaticMarkup(<SofortBild sicht={sicht} onAndere={los} onGetanZurueck={los} {...o} />);
    expect(f()).toMatch(/ersatzplan-andere"[^>]*aria-label="Person drei einsetzen"[^>]*>Person drei</); expect(f({ ankuendigung: "Angekündigt", onAbsagen: los })).toContain("Person drei einsetzen"); const g = f({ getan: { name: "Person drei", erg: [1] } }); expect(g).toContain("ist eingesetzt"); expect(g).not.toContain("Alter Plan."); expect(g).toContain("Rückgängig"); expect(g).not.toContain("Übernehmen"); expect(g).not.toContain("Person drei einsetzen");
    const a = (id) => ({ nr: 1, aktionen: [{ art: "fahrzeug.zuordnen", werte: { fahrzeugId: id } }] }); expect(andereNamen({ art: "fahrzeug", andere: [a("f1"), a("f2")] }, { fahrzeug: (id) => (id === "f1" ? "M-XX 1" : "") })).toEqual([{ nr: 1, art: "fahrzeug", name: "M-XX 1" }]);
  });
  it("la feuille : le bouton dit qui, et l'inscrit ; un véhicule, deux personnes, un autre geste ou un nom inconnu : « Übernehmen » reste", async () => {
    const { SofortBild } = await import("../Sofort.jsx"), { direktWeg } = await import("../sofort.js"), e = (id) => ({ art: "plan.ersatz", werte: { ersatzMaId: id } }), name = (id) => ({ p1: "Person eins", p2: "Person zwei" })[id] || "";
    const w = (aktionen, art = "person") => direktWeg({ art, option: { aktionen } }, { name });
    expect(w([e("p1"), e("p1"), { art: "unterkunft.belegen" }, { art: "plan.senden" }])).toEqual({ nr: 0, art: "person", name: "Person eins" });
    for (const nein of [w([e("p1"), e("p2")]), w([e("p1"), { art: "fahrzeug.zuordnen" }]), w([e("weg")]), w([]), w([e("p1")], "fahrzeug"), direktWeg({ art: "person" }), direktWeg(null)]) expect(nein).toBe(null);
    const sicht = { zustand: "bereit", titel: "Ersatzplan", satz: "Plan.", karte: null, kannNehmen: true, direkt: { nr: 0, art: "person", name: "Person eins" } }, f = (o) => renderToStaticMarkup(<SofortBild sicht={sicht} onAndere={los} {...o} />);
    expect(f()).toMatch(/btn-prim"[^>]*ersatzplan-uebernehmen"[^>]*>Person eins einsetzen</); expect(f()).not.toContain("Übernehmen"); expect(f({ getan: { name: "Person eins", erg: [], laeuft: true } })).toMatch(/ersatzplan-uebernehmen" disabled=""/); expect(f({ getan: { name: "Person eins", erg: [], laeuft: true } })).not.toContain("Zurückgenommen");
    expect(f({ sicht: { ...sicht, direkt: null } })).toMatch(/ersatzplan-uebernehmen"[^>]*>Übernehmen</);
  });
});
