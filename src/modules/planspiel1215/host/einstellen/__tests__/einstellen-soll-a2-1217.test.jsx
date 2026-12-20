// ============================================================
//  PLANSPIEL A2 17.12. — l'onglet « Einstellen » d'un Bahnhof avec la clé planspiel:soll_gesten_1217 (données INVENTÉES,
//  espion à la place du setter du Leitstand ; le banc PGlite gesten-soll-a2-1217-pglite joue le vrai serveur).
//   ① clé AUS : aucune ligne ajoutée, aucune valeur lue (la ville d'hier)
//   ② clé AN : bestätigen / zurück par Bahnhof, « Alle abgeleiteten Sollwerte bestätigen » ; droits : Leitung + droit lu
//   ③ Probe n'appelle rien ; « Ja » : un appel par Bahnhof, la valeur exacte de la règle ; « Zurücknehmen » = zuruecksetzen
//   ④ « Abgeleiteten Wert nehmen » : zuruecksetzen, sans « Zurücknehmen » ; refus du serveur dit en allemand
//   ⑤ le source : aucun <select>, pas de px sauf 1px, aucun mot « Glied » / « Soll » seul à l'écran
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Einstellen from "../Einstellen.jsx";
import { zeilenFuer, probeMachen, jaMachen, zuruecknehmen, TEXT } from "../steuerung.js";
import { sollZusatz, sollGestenAn, sollGestenWert, eingabeAus as hostEingabeAus, SOLL_GESTEN_SCHALTER } from "../../gestenBruecke.js";
import { REFUS } from "../../../../zwillingRegler/leitstand/laden.js";

// heures de banc inventées ; lundi fixe (aucune horloge lue)
const HIST = [[1, 100], [2, 98], [3, 95], [5, 90], [7, 88]].map(([glied, stunden]) => ({ montag: "2026-12-07", glied, stunden }));
const Q = (soll = []) => ({ soll: { soll, darf_regeln: true }, leitstand: { historie: { zeilen: HIST, montag_heute: "2026-12-14" } }, karte: { [SOLL_GESTEN_SCHALTER]: "an" } });
const BAHNHOF = { id: "bhf.3", name: "Bahnhof Drei", einstellungen: [{ k: "soll.glied.2", n: "Ziel Bahnhof 2", art: "zahl", e: "%" }, { k: "soll.glied.3", n: "Ziel Bahnhof 3", art: "zahl", e: "%" }, { k: "soll.glied.4", n: "Ziel Bahnhof 4", art: "zahl", e: "%" }] };
const LEITUNG_2 = [{ ziel: "glied:2", wert: 0.95, einheit: "anteil", art: "ersetzt" }];

/** Les porten que l'hôte (appDaten.jsx) donne à <Einstellen/>, avec un espion à la place du setter. */
function porten(q, P) {
  return {
    quellen: { soll: { soll: q.soll.soll, historie: q.leitstand.historie.zeilen, gemessen: null } },
    eingabeAus: (k, v) => hostEingabeAus(k, v, q),
    wert: (k) => (sollGestenAn(q.karte) ? sollGestenWert(k, q) : undefined),
    jaOptionen: { soll: { porten: P } },
  };
}
const spion = (antwort = (a) => ({ ziel: a.ziel, geste: a.geste, wert: a.wert })) => ({ sollSetzen: vi.fn(async (a) => antwort(a)) });

describe("① clé AUS : la ville d'hier", () => {
  it("aucune ligne, aucune valeur", () => {
    const q = { ...Q(), karte: {} };
    expect(sollGestenAn(q.karte)).toBe(false);
    expect(sollGestenAn(null)).toBe(false);
    expect(sollGestenAn({ [SOLL_GESTEN_SCHALTER]: "aus" })).toBe(false);
    expect(sollZusatz(BAHNHOF, q, { an: sollGestenAn(q.karte) })).toEqual([]);
    expect(porten(q, spion()).wert("soll.alle_bestaetigen")).toBeUndefined();
    // l'onglet rendu sans ligne ajoutée = celui d'hier
    const vorher = r(h(Einstellen, { element: BAHNHOF, profil: "chefin", rechte: { sollRegeln: true }, porten: {} }));
    const el2 = { ...BAHNHOF, einstellungen: [...BAHNHOF.einstellungen, ...sollZusatz(BAHNHOF, q, { an: false })] };
    expect(r(h(Einstellen, { element: el2, profil: "chefin", rechte: { sollRegeln: true }, porten: {} }))).toBe(vorher);
    // une clé A2 sans la clé n'a de toute façon aucune valeur lue par l'hôte
    expect(sollGestenWert("soll.glied.3", Q())).toBeUndefined();
  });
});

describe("② clé AN : les lignes", () => {
  it("Bahnhof 2 de la Leitung → zurück ; 3 → bestätigen ; 4 non mesuré → Schloss ; « alle » = 3, 5, 7", () => {
    const q = Q(LEITUNG_2);
    const z = sollZusatz(BAHNHOF, q, { an: true });
    expect(z.map((x) => x.key)).toEqual(["soll.zurueck.glied.2", "soll.bestaetigen.glied.3", "soll.bestaetigen.glied.4", "soll.alle_bestaetigen"]);
    expect(z[1].optionen[0].zu).toBe(false);
    expect(z[2].optionen[0].zu).toBe(true);
    expect(z[3].optionen[0]).toMatchObject({ w: "alle", n: "3 Bahnhöfe übernehmen", zu: false });
    expect(sollGestenWert("soll.zurueck.glied.2", q)).toBe("95 % · von der Leitung");
    expect(sollGestenWert("soll.bestaetigen.glied.4", q)).toMatch(/ · nicht gemessen$/);
    expect(sollGestenWert("soll.alle_bestaetigen", q)).toBe("3 abgeleitet, noch nicht bestätigt");
    const el = { ...BAHNHOF, einstellungen: [...BAHNHOF.einstellungen, ...z] };
    const P = porten(q, spion());
    const chefin = zeilenFuer(el, "chefin", { sollRegeln: true }, { wert: P.wert }).filter((x) => /^soll\.(zurueck|bestaetigen|alle)/.test(x.key));
    expect(chefin.map((x) => [x.stand, x.gesteId, x.darf])).toEqual(Array(4).fill(["geste", "soll", true]));
    const admin = zeilenFuer(el, "master", { sollRegeln: false }, { wert: P.wert }).filter((x) => x.key === "soll.alle_bestaetigen")[0];
    expect(admin).toMatchObject({ darf: false, probeDarf: true, warum: TEXT.keinRecht });
    const tl = zeilenFuer(el, "teamleiter", { sollRegeln: true }, { wert: P.wert }).filter((x) => x.key === "soll.alle_bestaetigen")[0];
    expect(tl).toMatchObject({ darf: false, probeDarf: false, warum: TEXT.nurLesen });
    const html = r(h(Einstellen, { element: el, profil: "chefin", rechte: { sollRegeln: true }, porten: P, offen: "soll.alle_bestaetigen" }));
    expect(html).toContain("Alle abgeleiteten Sollwerte bestätigen");
    expect(html).toContain("3 Bahnhöfe übernehmen");
    expect(html).toContain("3 abgeleitet, noch nicht bestätigt");
  });
});

describe("③ Probe, Ja, Zurücknehmen", () => {
  it("« alle » : Probe sans appel ; Ja = un appel par Bahnhof (3, 5, 7), valeur exacte et { wert, quelle } ; Zurücknehmen = zuruecksetzen", async () => {
    const q = Q(LEITUNG_2);
    const S = spion();
    const P = porten(q, S);
    const el = { ...BAHNHOF, einstellungen: sollZusatz(BAHNHOF, q, { an: true }) };
    const zeile = zeilenFuer(el, "chefin", { sollRegeln: true }, { wert: P.wert }).find((x) => x.key === "soll.alle_bestaetigen");
    const pr = await probeMachen(zeile, "alle", { porten: P });
    expect(pr).toMatchObject({ ok: true, geschrieben: false, id: "soll" });
    expect(pr.satz).toMatch(/^Probe · nichts wird gespeichert: Bahnhof 3 .* bestätigt · Bahnhof 5 .* · Bahnhof 7 /);
    expect(S.sollSetzen).not.toHaveBeenCalled();
    const ja = await jaMachen(zeile, pr, { profil: "chefin", rechte: { sollRegeln: true }, porten: P });
    expect(ja.ok).toBe(true);
    expect(S.sollSetzen.mock.calls.map(([a]) => a.ziel)).toEqual(["glied:3", "glied:5", "glied:7"]);
    for (const [a] of S.sollSetzen.mock.calls) {
      expect(a).toMatchObject({ geste: "bestaetigen", einheit: "anteil" });
      expect(a.abgeleitet).toEqual({ wert: a.wert, quelle: expect.any(String) });
      expect(a.abgeleitet.quelle).not.toBe("leitung");
    }
    expect(ja.eintrag.rueck).toMatchObject({ ziel: "alle", geste: "zuruecksetzen" });
    S.sollSetzen.mockClear();
    const zr = await zuruecknehmen(ja.eintrag, { profil: "chefin", rechte: { sollRegeln: true }, porten: P });
    expect(zr.ok).toBe(true);
    expect(S.sollSetzen.mock.calls.map(([a]) => [a.ziel, a.geste, a.wert, a.abgeleitet])).toEqual([["glied:3", "zuruecksetzen", null, null], ["glied:5", "zuruecksetzen", null, null], ["glied:7", "zuruecksetzen", null, null]]);
  });

  it("« bestätigen » d'un Bahnhof : la valeur exacte de la règle (pas le % arrondi affiché)", async () => {
    const q = Q(LEITUNG_2);
    const S = spion();
    const P = porten(q, S);
    const zeile = zeilenFuer({ einstellungen: sollZusatz(BAHNHOF, q, { an: true }) }, "chefin", { sollRegeln: true }, { wert: P.wert }).find((x) => x.key === "soll.bestaetigen.glied.3");
    const w = sollZusatz(BAHNHOF, q, { an: true })[1].optionen[0].w;
    const pr = await probeMachen(zeile, w, { porten: P });
    expect(pr.ok).toBe(true);
    await jaMachen(zeile, pr, { profil: "chefin", rechte: { sollRegeln: true }, porten: P });
    const [[a]] = S.sollSetzen.mock.calls;
    expect(a).toMatchObject({ ziel: "glied:3", geste: "bestaetigen" });
    expect(a.wert).toBe(a.abgeleitet.wert);
    expect(Math.round(a.wert * 1000) / 10).toBe(w);
  });
});

describe("④ zurück et refus", () => {
  it("« Abgeleiteten Wert nehmen » : zuruecksetzen, pas de « Zurücknehmen » ; refus 23514 au milieu de « alle » : dit et arrêté", async () => {
    const q = Q(LEITUNG_2);
    const S = spion();
    const P = porten(q, S);
    const zeile = zeilenFuer({ einstellungen: sollZusatz(BAHNHOF, q, { an: true }) }, "chefin", { sollRegeln: true }, { wert: P.wert }).find((x) => x.key === "soll.zurueck.glied.2");
    const pr = await probeMachen(zeile, "zurueck", { porten: P });
    expect(pr.ok).toBe(true);
    const ja = await jaMachen(zeile, pr, { profil: "chefin", rechte: { sollRegeln: true }, porten: P });
    expect(S.sollSetzen).toHaveBeenCalledWith({ ziel: "glied:2", geste: "zuruecksetzen", wert: null, einheit: null, abgeleitet: null });
    expect(ja.ok).toBe(true);
    expect(ja.eintrag.rueck).toBe(null);
    // le serveur refuse le 2e Bahnhof : arrêt, le nombre déjà fait est dit
    let n = 0;
    const N = spion((a) => (++n === 2 ? { fehler: true, code: "23514" } : { ziel: a.ziel }));
    const P2 = porten(q, N);
    const alle = zeilenFuer({ einstellungen: sollZusatz(BAHNHOF, q, { an: true }) }, "chefin", { sollRegeln: true }, { wert: P2.wert }).find((x) => x.key === "soll.alle_bestaetigen");
    const pa = await probeMachen(alle, "alle", { porten: P2 });
    const r2 = await jaMachen(alle, pa, { profil: "chefin", rechte: { sollRegeln: true }, porten: P2 });
    expect(r2).toMatchObject({ ok: false, text: `${REFUS["23514"]} (1 davor gespeichert)` });
    expect(N.sollSetzen).toHaveBeenCalledTimes(2);
    // sans le droit lu : rien n'est appelé
    const R = spion();
    expect((await jaMachen(alle, pa, { profil: "chefin", rechte: { sollRegeln: false }, porten: porten(q, R) })).ok).toBe(false);
    expect(R.sollSetzen).not.toHaveBeenCalled();
  });
});

describe("⑤ le source", () => {
  it("aucun <select>, pas de px sauf 1px, aucun « Glied » / « Soll » seul dans les textes A2", () => {
    const wurzel = path.resolve(__dirname, "../../..");
    for (const f of ["host/gestenBruecke.js", "gesten/soll.js", "host/einstellen/steuerung.js", "host/appDaten.jsx"]) {
      const t = fs.readFileSync(path.join(wurzel, f), "utf8");
      expect(t, f).not.toMatch(/<select/i);
      expect(t.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px\b/);
    }
    const z = sollZusatz(BAHNHOF, Q(LEITUNG_2), { an: true });
    const text = z.map((x) => [x.name, ...x.optionen.map((o) => o.n), ...x.regeln].join(" ")).join(" ");
    expect(text).not.toMatch(/\bGlied\b|\bSoll\b|\d\s?h\b/);
  });
});
