// ============================================================
//  FIL 1218 · E3 (hôte) — le journal « Seit deinem letzten Blick » dans la ville (host/seitHost.jsx, appDaten.jsx, leser.js,
//  pulsLesen.js ; clé planspiel:seit_blick_1218 ; audit H3, CV:779 ; lecteur lesen/fil.js et vue seit/SeitBlick.jsx de PLANSPIEL-2).
//   ① l'heure « von » : dernier regard (ou dernière lecture) moins 2 min (lesen/fil.js#vonFuer) ; aucun regard : minuit de Berlin
//      du jour, passage d'heure compris ;
//   ② la lecture : journal éteint → « Verlauf nicht gelesen » (jamais 0) ; sans doublon (id) ; au plus 200, les plus récentes,
//      « nur die neuesten » ; une lecture tombée garde la dernière image ;
//   ③ « zuletzt gesehen » : posé sur ce poste seulement quand la ville est à l'écran ET en « Jetzt » (ZEIT) ; jamais envoyé ;
//   ④ un bâtiment du journal : son univers s'il en a un (Quartiere, Zentrale) ; sinon ses lignes soulignées, un second clic rend tout ;
//   ⑤ l'hôte : clé AUS → rien de lu, rien de posé (les six lectures d'hier) ; AN → le fil lu, rangé par lesen/fil.js, la paie
//      jamais montrée ; le pouls relit le Verlauf à chaque réveil.
//  DONNÉES INVENTÉES. Aucun réseau : les portes du Verlauf sont remplacées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { tagesBeginn, filStand, filLesen, filQuellen, merkLesen, merkSchluessel, gebaeudeWahl, seitZeigen, seitLesen, GEBAEUDE_INNEN, FIL_MAX, MARGE_MS } from "../seitHost.jsx";
import { vonFuer, MARGE_MINUTEN } from "../../lesen/fil.js";
import { alleLesen } from "../leser.js";
import { pulsRelesenBauen } from "../pulsLesen.js";

const speicher = (anfang = {}) => { const m = new Map(Object.entries(anfang)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: vi.fn((k, v) => m.set(k, v)), _m: m }; };
const porten = ({ lesbar = true, eintraege = [], abgeschnitten = false, jetzt = "2026-12-19T09:00:00.000Z", sp = null, sichtbar = true, fehler = false } = {}) => ({
  lesbar: vi.fn(async () => lesbar),
  lesen: vi.fn(async () => { if (fehler) throw new Error("tombée"); return { eintraege, abgeschnitten }; }),
  speicher: () => sp, jetzt: vi.fn(() => jetzt), sichtbar: () => sichtbar,
});
const e = (id, ts, domaene = "plan", extra = {}) => ({ id, ts, domaene, aktion: "bestaetigt", ...extra });

describe("① l'heure « von »", () => {
  it("aucun regard : minuit de Berlin du jour (hiver, été, passages d'heure) ; illisible → null", () => {
    expect(tagesBeginn("2026-12-19T09:00:00.000Z")).toBe("2026-12-18T23:00:00.000Z");
    expect(tagesBeginn("2026-12-18T23:30:00.000Z")).toBe("2026-12-18T23:00:00.000Z");   // 00:30 à Berlin : déjà le 19
    expect(tagesBeginn("2027-07-01T12:00:00.000Z")).toBe("2027-06-30T22:00:00.000Z");
    expect(tagesBeginn("2027-03-28T08:00:00.000Z")).toBe("2027-03-27T23:00:00.000Z");   // le jour où l'heure avance
    expect(tagesBeginn("2027-10-31T09:00:00.000Z")).toBe("2027-10-30T22:00:00.000Z");   // le jour où l'heure recule
    expect(tagesBeginn("x")).toBeNull();
  });
  it("la marge est celle du lecteur (2 min) ; première lecture sans regard : le jour ; avec « zuletzt gesehen » : moins 2 min ; ensuite : la dernière lecture moins 2 min", async () => {
    expect(MARGE_MS).toBe(MARGE_MINUTEN * 60000); expect(MARGE_MINUTEN).toBe(2);
    const P = porten();
    const S = filStand("chefin", { porten: P });
    expect(S.zuletzt).toBeNull(); expect(S.gesehen).toEqual([]);
    expect(await filLesen(S, { porten: P })).toBe(true);
    expect(P.lesen).toHaveBeenLastCalledWith({ von: "2026-12-18T23:00:00.000Z", max: FIL_MAX });
    P.jetzt.mockReturnValue("2026-12-19T09:05:00.000Z");
    await filLesen(S, { porten: P });
    expect(P.lesen).toHaveBeenLastCalledWith({ von: vonFuer("2026-12-19T09:00:00.000Z"), max: 200 });
    expect(P.lesen.mock.calls[1][0].von).toBe("2026-12-19T08:58:00.000Z");
    const sp = speicher({ [merkSchluessel("chefin")]: JSON.stringify({ zuletzt: "2026-12-19T07:30:00.000Z", gesehen: ["a", 7] }) });
    const P2 = porten({ sp }); const S2 = filStand("chefin", { porten: P2 });
    expect(S2.zuletzt).toBe("2026-12-19T07:30:00.000Z"); expect(S2.gesehen).toEqual(["a", "7"]);
    await filLesen(S2, { porten: P2 });
    expect(P2.lesen).toHaveBeenLastCalledWith({ von: "2026-12-19T07:28:00.000Z", max: 200 });
  });
  it("« zuletzt gesehen » illisible ou d'un autre profil : première fois", () => {
    expect(merkLesen(speicher({ [merkSchluessel("chefin")]: "{kaputt" }), "chefin")).toBeNull();
    expect(merkLesen(speicher({ [merkSchluessel("chefin")]: JSON.stringify({ zuletzt: "nie" }) }), "chefin")).toBeNull();
    expect(merkLesen(speicher({ [merkSchluessel("master")]: JSON.stringify({ zuletzt: "2026-12-19T07:30:00.000Z" }) }), "chefin")).toBeNull();
    expect(merkLesen(null, "chefin")).toBeNull();
  });
});

describe("② la lecture", () => {
  it("journal éteint ou hors table : rien n'est demandé, le lecteur dit « Verlauf nicht gelesen » (jamais 0)", async () => {
    const P = porten({ lesbar: false }); const S = filStand("chefin", { porten: P });
    expect(await filLesen(S, { porten: P })).toBe(false);
    expect(P.lesen).not.toHaveBeenCalled();
    expect(S.lesbar).toBe(false); expect(filQuellen(S)).toEqual({ verlauf: null });
    const l = alleLesen({ fil: filQuellen(S) }, { profil: "chefin", heute: "2026-12-19" });
    expect(l.fil.stand).toBe("nicht gelesen"); expect(l.fil.anzahl).toBeNull();
  });
  it("sans doublon : une entrée relue dans la marge n'est gardée qu'une fois", async () => {
    const P = porten({ eintraege: [e("a", "2026-12-19T08:59:00Z"), e("b", "2026-12-19T08:30:00Z")] }); const S = filStand("chefin", { porten: P });
    await filLesen(S, { porten: P });
    P.lesen.mockResolvedValueOnce({ eintraege: [e("a", "2026-12-19T08:59:00Z"), e("c", "2026-12-19T09:01:00Z")], abgeschnitten: false });
    await filLesen(S, { porten: P });
    expect(filQuellen(S).verlauf.map((x) => x.id).sort()).toEqual(["a", "b", "c"]);
  });
  it("au plus 200, les plus récentes ; au-delà, « abgeschnitten » (le lecteur dit « nur die neuesten »)", async () => {
    const viele = Array.from({ length: 230 }, (_, i) => e(`id${i}`, new Date(Date.parse("2026-12-19T08:00:00Z") + i * 1000).toISOString()));
    const P = porten({ eintraege: viele }); const S = filStand("chefin", { porten: P });
    await filLesen(S, { porten: P });
    const q = filQuellen(S);
    expect(q.verlauf).toHaveLength(200); expect(q.abgeschnitten).toBe(true);
    expect(q.verlauf.some((x) => x.id === "id0")).toBe(false); expect(q.verlauf.some((x) => x.id === "id229")).toBe(true);
    expect(alleLesen({ fil: q }, { profil: "chefin", heute: "2026-12-19" }).fil.stand).toBe("teilweise");
  });
  it("une lecture tombée garde la dernière image (et la dernière heure lue)", async () => {
    const P = porten({ eintraege: [e("a", "2026-12-19T08:59:00Z")] }); const S = filStand("chefin", { porten: P });
    await filLesen(S, { porten: P });
    const bis = S.bis;
    P.lesen.mockRejectedValueOnce(new Error("tombée"));
    expect(await filLesen(S, { porten: P })).toBe(false);
    expect(S.bis).toBe(bis); expect(filQuellen(S).verlauf.map((x) => x.id)).toEqual(["a"]);
  });
});

describe("③ « zuletzt gesehen » : ce poste, ville à l'écran, « Jetzt »", () => {
  it("ville à l'écran : l'heure de la lecture et les ids de la marge sont gardés (rien n'est envoyé : aucune autre porte)", async () => {
    const sp = speicher();
    const P = porten({ sp, eintraege: [e("alt", "2026-12-19T08:00:00Z"), e("neu", "2026-12-19T08:59:00Z")] }); const S = filStand("chefin", { porten: P });
    await filLesen(S, { porten: P });
    expect(JSON.parse(sp._m.get(merkSchluessel("chefin")))).toEqual({ zuletzt: "2026-12-19T09:00:00.000Z", gesehen: ["neu"] });
    expect(Object.keys(P).sort()).toEqual(["jetzt", "lesbar", "lesen", "sichtbar", "speicher"]);
  });
  it("ville cachée, ou hors « Jetzt » (ZEIT : le journal n'est pas montré) : rien n'est marqué « vu »", async () => {
    const sp = speicher();
    const P = porten({ sp, sichtbar: false, eintraege: [e("a", "2026-12-19T08:59:00Z")] });
    await filLesen(filStand("chefin", { porten: P }), { porten: P });
    expect(sp.setItem).not.toHaveBeenCalled();
    const P2 = porten({ sp, eintraege: [e("a", "2026-12-19T08:59:00Z")] });
    const app = { zeit: { jetzt: false }, _filPorten: P2 };
    const q = await seitLesen(app, "chefin");
    expect(q.verlauf.map((x) => x.id)).toEqual(["a"]); expect(app._seit.ok).toBe(true);
    expect(sp.setItem).not.toHaveBeenCalled();
    app.zeit = { jetzt: true };
    await seitLesen(app, "chefin");
    expect(sp.setItem).toHaveBeenCalledTimes(1);
  });
});

describe("④ un bâtiment du journal", () => {
  it("les univers : les cinq quartiers V2 (E5) et la Zentrale (E6), rien d'autre", () => {
    expect(GEBAEUDE_INNEN).toEqual({ woche: ["quartiere", "quartier:woche"], garage: ["quartiere", "quartier:garage"], gaestehaeuser: ["quartiere", "quartier:gaestehaeuser"],
      lager: ["quartiere", "quartier:lager"], rathaus: ["quartiere", "quartier:rathaus"], zentrale: ["zentrale", null] });
  });
  it("un univers ouvert → « innen » ; refusé (clés, profil) ou sans univers → ses lignes soulignées, un second clic rend tout", () => {
    const platz = { attr: {}, setAttribute(k, v) { this.attr[k] = v; }, removeAttribute(k) { delete this.attr[k]; } };
    const wurzel = { render: vi.fn(), unmount: vi.fn() };
    const app = { _seit: { fokus: null, offen: true, wurzel: null, platz: null } };
    const pl = { innenStart: vi.fn((d, a) => d === "quartiere" && a === "quartier:garage"), seitPlatz: () => platz };
    expect(gebaeudeWahl(app, "garage", { pl })).toBe("innen");
    expect(pl.innenStart).toHaveBeenLastCalledWith("quartiere", "quartier:garage");
    expect(app._seit.fokus).toBeNull();
    app._seit.wurzel = wurzel; app._seit.platz = platz;
    expect(gebaeudeWahl(app, "zentrale", { pl })).toBe("fokus");   // la Zentrale refusée (hors Leitung, clé AUS) : souligner
    expect(pl.innenStart).toHaveBeenLastCalledWith("zentrale", null);
    expect(platz.attr["data-seit-fokus"]).toBe("zentrale");
    expect(gebaeudeWahl(app, "post", { pl })).toBe("fokus");
    expect(pl.innenStart).toHaveBeenCalledTimes(2);   // la Post n'a pas d'univers : la ville n'est pas appelée
    expect(platz.attr["data-seit-fokus"]).toBe("post");
    expect(gebaeudeWahl(app, "post", { pl })).toBe("alle");
    expect(platz.attr["data-seit-fokus"]).toBeUndefined();
    expect(gebaeudeWahl({}, "post", { pl })).toBe("nichts");
  });
  it("la place du journal : posée par la ville (PL.seitPlatz) ; sans place, rien n'est monté", () => {
    const wurzel = { render: vi.fn(), unmount: vi.fn() };
    const app = { _seit: { fokus: null, offen: false, wurzel: null, platz: null }, lesen: { fil: { stand: "gelesen", eintraege: [], gebaeude: {} } } };
    expect(seitZeigen(app, { pl: { seitPlatz: () => null }, wurzelBauen: () => wurzel })).toBe(false);
    expect(wurzel.render).not.toHaveBeenCalled();
    const platz = { setAttribute: vi.fn(), removeAttribute: vi.fn() };
    expect(seitZeigen(app, { pl: { seitPlatz: () => platz }, wurzelBauen: () => wurzel })).toBe(true);
    expect(wurzel.render).toHaveBeenCalledTimes(1);
    const el = wurzel.render.mock.calls[0][0];
    expect(el.props.fil).toBe(app.lesen.fil); expect(el.props.offen).toBe(false);
    el.props.onUmschalten();
    expect(app._seit.offen).toBe(true); expect(wurzel.render).toHaveBeenCalledTimes(2);
    expect(seitZeigen({}, { pl: { seitPlatz: () => platz }, wurzelBauen: () => wurzel })).toBe(false);
  });
});

describe("⑤ l'hôte (appDaten.jsx, leser.js, pulsLesen.js)", () => {
  it("clé AUS : rien de lu, rien de posé — les six lectures d'hier, pas de « fil »", async () => {
    const SK = await import("../../../../lib/schalterKarte.js");
    SK.schalterLeserSetzen(() => ({}));
    try {
      const { appDatenLaden } = await import("../PlanspielTor.jsx");
      const P = porten({ eintraege: [e("a", "2026-12-19T08:59:00Z")] });
      const app = {}, laden = Object.assign(async () => ({ soll: null }), { filPorten: P });
      await appDatenLaden(app, "chefin", laden);
      expect(P.lesbar).not.toHaveBeenCalled(); expect(P.lesen).not.toHaveBeenCalled();
      expect(app._seit).toBeUndefined(); expect(app._filPorten).toBeUndefined();
      expect("fil" in app._q).toBe(false); expect("fil" in app.lesen).toBe(false);
      if (app._relesen) clearTimeout(app._relesen);
    } finally { SK.schalterLeserSetzen(null); }
  });
  it("clé AN, profil du bureau : le Verlauf lu par la porte, rangé par lesen/fil.js ; la paie jamais montrée, seulement comptée", async () => {
    const SK = await import("../../../../lib/schalterKarte.js");
    SK.schalterLeserSetzen(() => ({ "planspiel:seit_blick_1218": "an" }));
    try {
      const { appDatenLaden } = await import("../PlanspielTor.jsx");
      const jetzt = new Date().toISOString();
      const P = porten({ jetzt, eintraege: [e("a", jetzt, "fuhrpark", { ref: { kennzeichen: "XX-0 7 (erfunden)" } }), e("b", jetzt, "lohnfreigabe")] });
      const app = {}, laden = Object.assign(async () => ({ soll: null }), { filPorten: P });
      await appDatenLaden(app, "chefin", laden);
      expect(P.lesen).toHaveBeenCalledTimes(1);
      expect(app._seit.ok).toBe(true);
      expect(app.lesen.fil.eintraege.map((z) => [z.id, z.gebaeude])).toEqual([["a", "garage"]]);
      expect(app.lesen.fil.ausgeblendet.paie).toBe(1);
      expect(JSON.stringify(app.lesen.fil)).not.toMatch(/lohn/i);
      if (app._relesen) clearTimeout(app._relesen);
    } finally { SK.schalterLeserSetzen(null); }
  });
  it("clé AN, profil hors bureau : rien n'est lu", async () => {
    const SK = await import("../../../../lib/schalterKarte.js");
    SK.schalterLeserSetzen(() => ({ "planspiel:seit_blick_1218": "an" }));
    try {
      const { appDatenLaden } = await import("../PlanspielTor.jsx");
      const P = porten();
      const app = {}, laden = Object.assign(async () => ({ soll: null }), { filPorten: P });
      await appDatenLaden(app, "mitarbeiter", laden);
      expect(P.lesen).not.toHaveBeenCalled(); expect(app._seit).toBeUndefined();
      if (app._relesen) clearTimeout(app._relesen);
    } finally { SK.schalterLeserSetzen(null); }
  });
  it("le pouls : AUS (fil faux) rien ne change ; AN, à chaque réveil le Verlauf est relu (« fil » dans _teil), même sans autre lecture touchée", async () => {
    const teil = vi.fn(async () => {});
    const app = { _q: {}, _seit: { ok: true } };
    const L = {};
    expect(await pulsRelesenBauen({ app, leser: L, voll: vi.fn(), teil })([{ quelle: "app_state", schluessel: "state:material" }])).toBe(false);
    expect(teil).not.toHaveBeenCalled();
    expect(await pulsRelesenBauen({ app, leser: L, voll: vi.fn(), teil, fil: true })([{ quelle: "app_state", schluessel: "state:material" }])).toBe(true);
    expect(teil).toHaveBeenCalledTimes(1);
    expect([...teil.mock.calls[0][0]._teil]).toEqual(["fil"]);
    app._seit.ok = false;
    expect(await pulsRelesenBauen({ app, leser: L, voll: vi.fn(), teil, fil: true })([{ quelle: "app_state", schluessel: "state:material" }])).toBe(false);
  });
});
