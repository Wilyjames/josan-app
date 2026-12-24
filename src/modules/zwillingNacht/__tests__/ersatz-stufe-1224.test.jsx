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
import { ersatzAuftraege, ersatzAnkuendigen, ersatzAbsagen, ankuendigungSatz } from "../sofortStufe.js";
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
  for (const [stand, satz] of [[STAND.veraltet, NICHT_GESCHRIEBEN.veraltet], [STAND.ohneRecht, NICHT_GESCHRIEBEN.ohne_recht], [STAND.gesperrt, NICHT_GESCHRIEBEN.gesperrt], [STAND.nichtGelesen, NICHT_GESCHRIEBEN.nicht_gelesen], [STAND.fehlt, NICHT_GESCHRIEBEN.angabe_fehlt], [STAND.unbekannt, NICHT_GESCHRIEBEN.sonst]]) {
    it(`« ${stand} » : rien n'est écrit, la phrase fixe le dit`, async () => {
      const H = hand({ plan: stand });
      const f = await ersatzTun(E, { hand: H, stand: STANDW }).catch((x) => x);
      expect(f.sagbar).toBe(true); expect(f.message).toBe(satz); expect(H.handAusfuehren).not.toHaveBeenCalled();
    });
  }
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
  const F = { stammdaten: STANDW.sd, weeks: [{ tag: E.weekTag }], week: { tag: E.weekTag }, updateWeek: () => {}, darf: () => ({ erlaubt: true }) }, da = { im: () => true };
  it("prêt seulement dans « Mein digitaler Zwilling », les Stammdaten et la semaine lues", async () => {
    expect(await ersatzBereit(E, { ...da, fenster: F })).toBe(true);
    expect(await ersatzBereit(E, { im: () => false, fenster: F })).toBe(false);
    for (const f of [null, { ...F, stammdaten: { mitarbeiter: [] } }, { ...F, stammdaten: null }, { ...F, weeks: [] }, { ...F, week: null }, { ...F, darf: null }, { ...F, updateWeek: null }]) expect(await ersatzBereit(E, { ...da, fenster: f })).toBe(false);
  });
  it("le plan arrive après : les ordres échus repartent tout de suite, une seule fois", async () => {
    vi.useFakeTimers();
    try {
      let f = null; const los = vi.fn(async () => {}), porten = { ...da, fenster: () => f, los };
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
  const S = () => ({ erledigt: vi.fn(async (a) => ({ ...F, status: a.p_ok ? "ausgefuehrt" : "fehler", ergebnis: a.p_ergebnis })), rueckgaengig: vi.fn(async () => ({ ...F, status: "rueckgaengig" })) });
  const mit = (H) => { vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
    gesteRegistrieren({ ...ERSATZ_GESTE, id: "t.ersatz", darf: () => true, bereit: () => true, ausfuehren: (e) => ersatzTun(e, { hand: H, stand: STANDW }), rueckgaengig: (e, c, r) => ersatzZurueck(e, r, { hand: H, stand: STANDW }) }); };
  it("fait : l'ordre garde la chaîne, et le Rückgängig la retrouve", async () => {
    const H = hand(), s = S(); mit(H);
    expect((await auftragAusfuehren(F, {}, s)).lief).toBe(true);
    expect(s.erledigt).toHaveBeenCalledWith({ p_id: "1", p_ok: true, p_ergebnis: { ketteId: "k-77" } });
    expect((await rueckgaengigMachen({ ...F, status: "ausgefuehrt", ergebnis: { ketteId: "k-77" } }, {}, s)).lief).toBe(true);
    expect(H.handZurueck).toHaveBeenCalledTimes(1);
  });
  it("semaine changée entre-temps : pas d'écriture, l'ordre porte la phrase fixe", async () => {
    const H = hand({ plan: STAND.veraltet }), s = S(); mit(H);
    expect(await auftragAusfuehren(F, {}, s)).toEqual({ lief: false, grund: "fehler", text: NICHT_GESCHRIEBEN.veraltet });
    expect(s.erledigt).toHaveBeenCalledWith({ p_id: "1", p_ok: false, p_ergebnis: { fehler: "ausfuehren", text: NICHT_GESCHRIEBEN.veraltet } });
    expect(H.handAusfuehren).not.toHaveBeenCalled();
  });
  it("une erreur quelconque d'un autre geste n'est jamais répétée", async () => {
    vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
    gesteRegistrieren({ id: "t.x", ablauf: "B.plan", text: "x", entwurf: () => ({}), ausfuehren: async () => { throw Object.assign(new Error("Person eins ist krank"), { code: "42501" }); }, rueckgaengig: async () => {} });
    const s = S(); expect(await auftragAusfuehren({ ...F, geste: "t.x" }, {}, s)).toEqual({ lief: false, grund: "fehler" });
    expect(s.erledigt).toHaveBeenCalledWith({ p_id: "1", p_ok: false, p_ergebnis: { fehler: "ausfuehren" } });
  });
});

describe("④ le niveau est lu, jamais écrit", () => {
  const plan = { art: "person", id: "p1", option: { aktionen: [
    { art: "plan.ersatz", werte: { weekTag: E.weekTag, block: 0, tag: 1, pi: 2, abwesender: "Person eins", ersatz: "Person zwei", ersatzMaId: "p2" } },
    { art: "plan.ersatz", werte: { weekTag: E.weekTag, block: 1, tag: 1, pi: 0, abwesender: "Person eins", ersatz: "Person drei", ersatzMaId: "p3" } },
    { art: "plan.ersatz", werte: { weekTag: E.weekTag, block: 1, tag: 2, pi: 0, abwesender: "Person eins", ersatz: "Ohne Nummer" } },
    { art: "plan.senden", werte: { weekTag: E.weekTag } }] } };
  const teile = ({ wirksam = 4, deckel = 4, geste = { ablauf: "D1.app.ersatzKette", schritt: "app.ersatzSchichtUebernehmen", ausfuehren() {}, rueckgaengig() {} }, status = "einspruch_frist" } = {}) => {
    const T = { laden: vi.fn(async () => {}), quellen: () => ({}), gesteVon: () => geste, gesteDeckel: () => deckel, stufeFuer: vi.fn(() => ({ wirksam })),
      stufeHandeln: vi.fn(async (o) => ({ lief: true, stufe: 4, auftrag: { id: o.schluessel, status, einspruch_bis: "2026-12-24T21:30:00Z" } })), neinSagen: vi.fn(async () => ({ lief: true })) };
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
    expect(await ersatzAnkuendigen(plan, { an: () => false, teile: t })).toEqual({ stufe: null, angekuendigt: [], grund: "aus" });
    expect(T.laden).not.toHaveBeenCalled();
  });
  for (const w of [0, 1, 2, 3]) it(`niveau réglé ${w} : aucun ordre, la carte d'aujourd'hui`, async () => {
    const { T, teile: t } = teile({ wirksam: w });
    expect(await ersatzAnkuendigen(plan, { an: () => true, teile: t })).toEqual({ stufe: w, angekuendigt: [], grund: "stufe" });
    expect(T.stufeHandeln).not.toHaveBeenCalled();
  });
  it("niveau réglé 4 mais geste sans exécuteur, ou plafond plus bas : aucun ordre", async () => {
    const a = teile({ geste: { ablauf: "x", schritt: "y" } });
    expect((await ersatzAnkuendigen(plan, { an: () => true, teile: a.teile })).grund).toBe("ohne_ausfuehrer");
    const b = teile({ deckel: 1 });
    expect(await ersatzAnkuendigen(plan, { an: () => true, teile: b.teile })).toEqual({ stufe: 1, angekuendigt: [], grund: "stufe" });
    expect(a.T.stufeHandeln).not.toHaveBeenCalled(); expect(b.T.stufeHandeln).not.toHaveBeenCalled();
  });
  it("niveau réglé 4 : un ordre annoncé par remplaçant, par la porte commune ; le niveau n'est écrit nulle part", async () => {
    const { T, teile: t } = teile();
    const r = await ersatzAnkuendigen(plan, { an: () => true, teile: t });
    expect(r.stufe).toBe(4); expect(r.angekuendigt.length).toBe(2);
    expect(T.stufeHandeln.mock.calls.map((c) => c[0])).toEqual(ersatzAuftraege(plan).map((x) => ({ geste: ERSATZ_GESTE_ID, ctx: x.ctx, schluessel: x.schluessel })));
    expect(Object.keys(T).sort()).toEqual(["gesteDeckel", "gesteVon", "laden", "neinSagen", "quellen", "stufeFuer", "stufeHandeln"]);
  });
  it("le serveur refuse ou rend un autre état : rien n'est dit « angekündigt »", async () => {
    const { teile: t } = teile({ status: "wartet_ja" });
    expect(await ersatzAnkuendigen(plan, { an: () => true, teile: t })).toEqual({ stufe: 4, angekuendigt: [], grund: "server" });
  });
  it("« Nicht einsetzen » : l'Einspruch sur chaque ordre", async () => {
    const { T, teile: t } = teile(), r = await ersatzAnkuendigen(plan, { an: () => true, teile: t });
    expect(await ersatzAbsagen(r.angekuendigt, { teile: t })).toBe(true); expect(T.neinSagen).toHaveBeenCalledTimes(2);
    T.neinSagen.mockResolvedValueOnce({ lief: false }); expect(await ersatzAbsagen(r.angekuendigt, { teile: t })).toBe(false);
  });
  it("la phrase de l'annonce : l'heure de Berlin, aucun nom", () => {
    const j = Date.parse("2026-12-24T19:00:00Z");
    expect(ankuendigungSatz([{ bis: "2026-12-24T21:30:00Z" }], j)).toBe("Angekündigt: Wily setzt den Ersatz heute um 22:30 Uhr ein, wenn niemand widerspricht. Bis dahin geht keine Nachricht hinaus.");
    expect(ankuendigungSatz([{ bis: "2026-12-25T07:00:00Z" }, { bis: "2026-12-25T09:00:00Z" }], j)).toBe("Angekündigt: Wily setzt die 2 Ersatzleute am 25.12. um 08:00 Uhr ein, wenn niemand widerspricht. Bis dahin geht keine Nachricht hinaus.");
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
