// ============================================================
//  Planspiel 1215 · O5 EINSTELLEN — banc de l'onglet « Einstellen » (données INVENTÉES, espions à la place des gestes).
//   ① Probe n'écrit rien (aucun port appelé, geschrieben: false)
//   ② Ja appelle le geste existant (son port), avec la saisie de la Probe ; Zurücknehmen passe par le même geste
//   ③ les profils sans droit ne peuvent rien cliquer (boutons gris, raison en allemand simple), et rien n'est appelé
//   ④ la paie reste grise (Lohn, Glied 6), comme Machbarkeit et Lexoffice
//   ⑤ Netz : Grund 3 à 300 signes → Simulieren → Übernehmen
//   ⑦ REPRISE 16.12. : « Wie selbstständig bei diesem Signal » (Stufe d'une ligne du catalogue, rpc simulé), valeur relue après « Ja »
//   ⑥ le source : aucun <select>, aucun champ date/heure, pas de px sauf 1px, pas de #000, « Std. » jamais « h »
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Einstellen from "../Einstellen.jsx";
import { zeilenFuer, probeMachen, jaMachen, zuruecknehmen, eingabeAus, gesteFuer, TEXT, LOHN_GRAU } from "../steuerung.js";
import { NUR_LESEN } from "../../../gesten/index.js";
import { reglerPorten, REFUS } from "../../../../zwillingRegler/etape7/stand.js";
import { autonomieEinstellung, autonomieWert, einstellenZusatz, eingabeAus as hostEingabeAus } from "../../gestenBruecke.js";

vi.mock("../../../../../lib/verlauf.js", () => ({ logEreignis: async () => {}, verlaufAkteur: () => null }));   // ⑦ : le Verlauf de l'app, sans base

const ALLE = { sollRegeln: true, reglerRegeln: true, selbstDarf: true, netzLeitung: true };
const KEINE = { sollRegeln: false, reglerRegeln: false, selbstDarf: false, netzLeitung: false };

const ELEMENT = {
  id: "g3", name: "Bahnhof Drei",
  einstellungen: [
    { key: "soll.glied.3", name: "Soll · Glied 3", art: "zahl", einheit: "%", start: 80, heute: 80, min: 1, max: 100, regeln: ["Nie über dem vorigen Glied."], fenster: "Zwilling-Steuerung › Glieder" },
    { key: "soll.gesamt", name: "Gesamt-Soll", art: "zahl", einheit: "%", start: null, heute: 90, min: 1, max: 100 },
    { key: "frist.objektiv.ln_3t", name: "Frist LN", art: "zahl", einheit: "Tage", start: 3, heute: 3, min: 1, max: 30 },
    { key: "profil.teamleiter.vertretung", name: "Vertretung Teamleitung", art: "wahl", heute: null, optionen: [{ w: "einsatzleiter", n: "Einsatzleitung" }, { w: "chefin", n: "Geschäftsführung" }] },
    { key: "selbst.global", name: "Wie selbstständig", art: "stufe", heute: 2, optionen: [1, 2, 3, 4].map((n) => ({ w: n, n: `Stufe ${n}` })) },
    { key: "soll.glied.6", name: "Soll · Glied 6", art: "zahl", einheit: "%", heute: null },
    { key: "lohn.stundensatz", name: "Lohn", art: "zahl", einheit: "€" },
    { key: "machbarkeit.pruefen", name: "Machbarkeit", art: "geste" },
    { key: "lexoffice.export", name: "Lexoffice", art: "geste" },
  ],
};

function spione() {
  const sollSetzen = vi.fn(async () => ({ ok: true }));
  const fristSetzen = vi.fn(async () => ({ ok: true }));
  const vertretungSetzen = vi.fn(async () => ({ ok: true }));
  const selbstSetzen = vi.fn(async () => ({ ok: true }));
  const nachher = vi.fn(async () => {});
  const porten = {
    quellen: { soll: { soll: [], historie: [], gemessen: [2, 3, 4, 5, 6, 7] }, fristen: { fristen: [] }, vertretung: { matrix: [{ profil: "teamleiter", vertretung: null, abwesend: false }] }, selbst: { lesen: { global: 2, vorschau: [], bereiche: [] } } },
    jaOptionen: { soll: { porten: { sollSetzen } }, fristen: { porten: { fristSetzen } }, vertretung: { setzen: vertretungSetzen }, selbst: { porten: { setzen: selbstSetzen } } },
    nachher,
  };
  return { porten, sollSetzen, fristSetzen, vertretungSetzen, selbstSetzen, nachher, alle: [sollSetzen, fristSetzen, vertretungSetzen, selbstSetzen] };
}
const zeile = (key, profil = "chefin", rechte = ALLE) => zeilenFuer(ELEMENT, profil, rechte).find((z) => z.key === key);

describe("① Probe n'écrit rien", () => {
  it("Soll, Frist, Vertretung, Selbstständigkeit : geschrieben false, aucun port appelé", async () => {
    const s = spione();
    for (const [k, v] of [["soll.glied.3", 70], ["frist.objektiv.ln_3t", 5], ["profil.teamleiter.vertretung", "einsatzleiter"], ["selbst.global", 3]]) {
      const p = await probeMachen(zeile(k), v, { porten: s.porten });
      expect(p.ok, k).toBe(true);
      expect(p.geschrieben).toBe(false);
      expect(p.satz).toMatch(/^Probe · nichts wird gespeichert/);
    }
    s.alle.forEach((f) => expect(f).not.toHaveBeenCalled());
    expect(s.nachher).not.toHaveBeenCalled();
  });
  it("la saisie est celle de l'écran d'aujourd'hui", () => {
    expect(eingabeAus("soll.glied.3", 70)).toEqual({ id: "soll", eingabe: { ziel: "glied:3", geste: "ersetzen", wert: 0.7 } });
    expect(eingabeAus("frist.objektiv.ln_3t", 5, { einheit: "Std." }).eingabe).toMatchObject({ art: "objektiv", element: "ln_3t", portee: "firma", wert: 5, einheit: "stunden" });
    expect(eingabeAus("selbst.bereich.planung", 3).eingabe).toEqual({ stufe: 3, bereich: "planung" });
    expect(gesteFuer("frist.objektiv.ln_3t").geste.id).toBe("fristen");
  });
});

describe("② Ja appelle le geste", () => {
  it("Soll : sollSetzen avec la saisie de la Probe, puis l'hôte relit ; Zurücknehmen = zuruecksetzen", async () => {
    const s = spione(), z = zeile("soll.glied.3");
    const p = await probeMachen(z, 70, { porten: s.porten });
    const j = await jaMachen(z, p, { profil: "chefin", rechte: ALLE, porten: s.porten });
    expect(j.ok).toBe(true);
    expect(j.text).toBe(TEXT.gespeichert);
    expect(s.sollSetzen).toHaveBeenCalledTimes(1);
    expect(s.sollSetzen).toHaveBeenCalledWith({ ziel: "glied:3", geste: "ersetzen", wert: 0.7, einheit: "anteil", abgeleitet: null });
    expect(s.nachher).toHaveBeenCalledWith("soll.glied.3");
    const zr = await zuruecknehmen(j.eintrag, { profil: "chefin", rechte: ALLE, porten: s.porten });
    expect(zr.ok).toBe(true);
    expect(s.sollSetzen).toHaveBeenLastCalledWith({ ziel: "glied:3", geste: "zuruecksetzen", wert: null, einheit: null, abgeleitet: null });
  });
  it("Frist, Vertretung, Selbstständigkeit (Administrator pour les deux premiers, GF pour la troisième)", async () => {
    const s = spione();
    for (const [k, v, prof, f] of [["frist.objektiv.ln_3t", 5, "master", s.fristSetzen], ["profil.teamleiter.vertretung", "einsatzleiter", "master", s.vertretungSetzen], ["selbst.global", 3, "chefin", s.selbstSetzen]]) {
      const z = zeile(k, prof);
      const j = await jaMachen(z, await probeMachen(z, v, { porten: s.porten }), { profil: prof, rechte: ALLE, porten: s.porten });
      expect(j.ok, k).toBe(true);
      expect(f).toHaveBeenCalledTimes(1);
    }
    expect(s.fristSetzen.mock.calls[0][0]).toMatchObject({ art: "objektiv", element: "ln_3t", portee: "firma", wert: 5, einheit: "tage" });
    expect(s.vertretungSetzen).toHaveBeenCalledWith({ profil: "teamleiter", vertretung: "einsatzleiter" });
    expect(s.selbstSetzen).toHaveBeenCalledWith({ stufe: 3 });
  });
  it("sans Probe réussie, Ja n'appelle rien ; un refus du serveur est dit en allemand", async () => {
    const s = spione(), z = zeile("soll.glied.3");
    expect((await jaMachen(z, null, { profil: "chefin", rechte: ALLE, porten: s.porten })).text).toBe(TEXT.erstProbe);
    expect(s.sollSetzen).not.toHaveBeenCalled();
    s.sollSetzen.mockResolvedValueOnce({ fehler: true, code: "42501" });
    const j = await jaMachen(z, await probeMachen(z, 70, { porten: s.porten }), { profil: "chefin", rechte: ALLE, porten: s.porten });
    expect(j.ok).toBe(false);
    expect(j.text).toMatch(/[a-zäöü]/);
    expect(s.nachher).not.toHaveBeenCalled();
  });
});

describe("③ sans droit : lecture seule, rien n'est cliquable", () => {
  const PROFILE = [["teamleiter", ALLE, NUR_LESEN], ["einsatzleiter", ALLE, NUR_LESEN], ["lohn", ALLE, NUR_LESEN], ["chefin", KEINE, TEXT.keinRecht], ["master", KEINE, TEXT.keinRecht]];
  it.each(PROFILE)("%s : darf false, raison dite, aucun geste appelé", async (profil, rechte, satz) => {
    const s = spione();
    for (const z of zeilenFuer(ELEMENT, profil, rechte).filter((x) => x.stand === "geste")) {
      expect(z.darf).toBe(false);
      expect(z.warum).toBe(profil === "master" && z.gesteId === "selbst" ? TEXT.nurGf : satz);
      // REPRISE 16.12. : une Probe n'écrit rien — Admin/GF (profils du geste) la lancent sans droit lu ; « Ja » reste refusé
      const p = await probeMachen(z, 5, { porten: s.porten });
      if (z.probeDarf) expect(p.geschrieben).toBe(false); else expect(p.ok).toBe(false);
      const j = await jaMachen(z, { ok: true, id: z.gesteId, eingabe: eingabeAus(z.key, 5).eingabe }, { profil, rechte, porten: s.porten });
      expect(j.ok).toBe(false);
    }
    s.alle.forEach((f) => expect(f).not.toHaveBeenCalled());   // aucune écriture : une Probe n'appelle aucune porte d'écriture
  });
  it("le Administrator ne règle pas la Selbstständigkeit (Geschäftsführung seule)", () => {
    const z = zeile("selbst.global", "master");
    expect(z.darf).toBe(false);
    expect(z.warum).toBe(TEXT.nurGf);
  });
  it.each(["teamleiter"])("rendu : %s sans droit → Probe, Ja, −, + tous désactivés", (profil) => {
    for (const k of ["soll.glied.3", "selbst.global", "profil.teamleiter.vertretung"]) {
      const html = r(h(Einstellen, { element: ELEMENT, profil, rechte: profil === "chefin" ? KEINE : ALLE, porten: {}, offen: k }));
      const knoepfe = html.match(/<button[^>]*>/g).filter((b) => !/← Alle/.test(b) && !b.includes("data-key"));
      const aktiv = knoepfe.filter((b) => !/disabled=""/.test(b));
      expect(aktiv.length, `${profil} ${k} ${aktiv.join(" ")}`).toBeLessThanOrEqual(1);   // seul « ← Alle Einstellungen »
      expect(html).toMatch(/data-warum/);
      expect(html).toMatch(/data-probe[^>]*disabled=""|disabled=""[^>]*data-probe/);
    }
  });
  // REPRISE 16.12. : la GF sans droit lu — la Probe et −/+ actifs, « Ja » désactivé, la phrase dit pourquoi
  it("rendu : chefin sans droit lu → Probe possible, « Ja » désactivé", () => {
    const html = r(h(Einstellen, { element: ELEMENT, profil: "chefin", rechte: KEINE, porten: {}, offen: "soll.glied.3" }));
    expect(html.match(/<button[^>]*aria-label="mehr"[^>]*>/)[0]).not.toMatch(/disabled=""/);
    expect(html.match(/<button[^>]*data-ja[^>]*>/)[0]).toMatch(/disabled=""/);
    expect(html).toMatch(/data-nur-probe/);
  });
  it("rendu : la GF avec droit voit les réglages actifs", () => {
    const html = r(h(Einstellen, { element: ELEMENT, profil: "chefin", rechte: ALLE, porten: {}, offen: "soll.glied.3" }));
    expect(html.match(/<button[^>]*aria-label="mehr"[^>]*>/)[0]).not.toMatch(/disabled=""/);
    expect(html).not.toMatch(/data-warum/);
  });
});

describe("④ la paie reste grise", () => {
  it("Lohn et Glied 6 gris, comme Machbarkeit et Lexoffice ; jamais de Probe ni de Ja", async () => {
    const s = spione();
    const L = zeilenFuer(ELEMENT, "chefin", ALLE);
    for (const k of ["lohn.stundensatz", "soll.glied.6", "machbarkeit.pruefen", "lexoffice.export"]) {
      const z = L.find((x) => x.key === k);
      expect(z.stand, k).toBe("grau");
      expect(z.darf).toBe(false);
      expect((await probeMachen(z, 50, { porten: s.porten })).ok).toBe(false);
      expect((await jaMachen(z, { ok: true, id: "soll", eingabe: { ziel: "glied:6", geste: "ersetzen", wert: 0.5 } }, { profil: "chefin", rechte: ALLE, porten: s.porten })).ok).toBe(false);
    }
    s.alle.forEach((f) => expect(f).not.toHaveBeenCalled());
  });
  it("décision REPRISE : Soll Lohn, Frist vorschuss_2t, Vertretung et Träger de la paie gris, avec la phrase simple", async () => {
    const s = spione();
    const LOHN = { einstellungen: ["soll.profilziel.lohn", "frist.objektiv.vorschuss_2t", "profil.lohn.vertretung", "profil.lohn.traeger", "netz.funktion.personal_lohn.traeger", "schraube.g6.vorschuss_2t", "profil.lohn.ziel.vorschuss_2t.soll"].map((key) => ({ key, name: key, art: "zahl", heute: 2 })) };
    for (const z of zeilenFuer(LOHN, "chefin", ALLE)) {
      expect(z.stand, z.key).toBe("grau");
      expect(z.warum).toBe("Lohn stellst du im Lohnbereich ein, nicht hier.");
      expect((await probeMachen(z, 3, { porten: s.porten })).ok).toBe(false);
    }
    expect(LOHN_GRAU.satz).toBe("Lohn stellst du im Lohnbereich ein, nicht hier.");
    s.alle.forEach((f) => expect(f).not.toHaveBeenCalled());
    const html = r(h(Einstellen, { element: { einstellungen: [{ key: "profil.teamleiter.vertretung", name: "V", art: "wahl", optionen: [{ w: "chefin", n: "GF" }, { w: "lohn", n: "Lohnbuchhaltung" }] }] }, profil: "chefin", rechte: ALLE, porten: {}, offen: "profil.teamleiter.vertretung" }));
    expect(html.match(/<button[^>]*>Lohnbuchhaltung/)[0]).toMatch(/disabled=""/);
  });
  it("rendu : les lignes grises sont des boutons désactivés", () => {
    const html = r(h(Einstellen, { element: ELEMENT, profil: "chefin", rechte: ALLE, porten: {} }));
    for (const k of ["lohn.stundensatz", "soll.glied.6", "machbarkeit.pruefen", "lexoffice.export"]) {
      const b = html.match(new RegExp(`<button[^>]*data-key="${k.replace(/\./g, "\\.")}"[^>]*>`))[0];
      expect(b, k).toMatch(/disabled=""/);
      expect(b).toMatch(/data-stand="grau"/);
    }
    expect(html.match(/<button[^>]*data-key="soll\.glied\.3"[^>]*>/)[0]).not.toMatch(/disabled=""/);
  });
});

describe("⑤ Netz : Grund → Simulieren → Übernehmen", () => {
  const NETZ = { id: "netz", name: "Netz", einstellungen: [{ key: "netz.steuerung.simulieren", name: "Netz steuern", art: "zahl" }] };
  it("sans Grund de 3 signes, pas de Simulieren ; sans Simulieren, pas d'Übernehmen", async () => {
    const z = zeilenFuer(NETZ, "chefin", ALLE)[0];
    expect(z.gesteId).toBe("netz");
    expect(z.darf).toBe(true);
    expect((await probeMachen(z, {}, { grund: "ab", porten: {} })).satz).toBe(TEXT.grund);
    expect((await jaMachen(z, null, { profil: "chefin", rechte: ALLE, grund: "Weil es so besser ist", porten: {} })).text).toBe(TEXT.erstSimulieren);
    expect((await jaMachen(z, { ok: true, id: "netz", eingabe: {} }, { profil: "chefin", rechte: ALLE, grund: "x".repeat(301), porten: {} })).text).toBe(TEXT.grund);
  });
  it("rendu : champ Grund, boutons « Simulieren » et « Übernehmen »", () => {
    const html = r(h(Einstellen, { element: NETZ, profil: "chefin", rechte: ALLE, porten: {}, offen: "netz.steuerung.simulieren" }));
    expect(html).toMatch(/Grund \(nötig, 3 bis 300 Zeichen\)/);
    expect(html).toMatch(/>Simulieren</);
    expect(html).toMatch(/>Übernehmen</);
  });
});

describe("⑥ les règles du source", () => {
  const dir = path.resolve(__dirname, "..");
  const src = ["Einstellen.jsx", "steuerung.js"].map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  it("pas de <select>, pas de type date/time, pas de px sauf 1px, pas de #000", () => {
    expect(src).not.toMatch(/<select/i);
    expect(src).not.toMatch(/type=["'](date|time|datetime-local)["']/);
    expect(src.match(/\d+px/g) || []).toEqual((src.match(/\d+px/g) || []).filter((x) => x === "1px"));
    expect(src).not.toMatch(/#000\b|#000000/);
  });
  it("aucun appel direct en base ni réseau", () => {
    expect(src).not.toMatch(/supabase|fetch\(|\.rpc\(/);
  });
  it("« Std. » jamais « h » dans l'affichage", () => {
    const html = r(h(Einstellen, { element: { einstellungen: [{ key: "frist.objektiv.ln_3t", name: "Frist", art: "zahl", einheit: "h", heute: 48 }] }, profil: "chefin", rechte: ALLE, porten: {} }));
    expect(html).toMatch(/48 Std\./);
    expect(html).not.toMatch(/48 h\b/);
  });
});

describe("⑦ Wie selbstständig bei diesem Signal (REPRISE 16.12.)", () => {
  const ZEILEN = () => [
    { id: "a1", d: "planung", m: "einsatz", art: "aktion", stufe: 2, grenze: 4, gesetzt: false, verlauf: { erlaubt: 2 } },
    { id: "g1", d: "geld", m: "rechnung", art: "aktion", stufe: 2, grenze: 3, gesetzt: false, verlauf: { erlaubt: 2 } },
    { id: "l1", d: "personal", m: "lohn", art: "aktion", stufe: 1, grenze: 1, gesetzt: false, verlauf: { erlaubt: 2 } },
  ];
  // l'hôte en petit (comme appDaten.jsx) : la lecture vit dans `app`, un serveur simulé répond, nachher relit tout
  function welt({ als = "chefin" } = {}) {
    const server = new Map(ZEILEN().map((z) => [z.id, z]));
    const fehl = (code) => { const e = new Error(code); e.code = code; throw e; };
    const rpc = vi.fn(async (name, a) => {
      if (name === "zwilling_autonomie_lesen") return { zeilen: [...server.values()].map((z) => ({ ...z })), darf_autonomie: als === "chefin" };
      if (als !== "chefin") fehl("42501");
      const z = server.get(a.p_id); if (a.p_stufe > z.grenze) fehl("23514");
      const vorher = z.stufe; z.stufe = a.p_stufe; return { id: z.id, stufe: z.stufe, vorher, grenze: z.grenze };
    });
    const P = reglerPorten(rpc);
    const app = { _q: { autonomie: null } };
    const lesen = async () => { app._q = { ...app._q, autonomie: await P.autonomieLesen() }; };
    const nachher = vi.fn(lesen);
    const porten = {
      quellen: { get autonomie() { return app._q.autonomie; } },
      eingabeAus: (k, v) => hostEingabeAus(k, v, app._q),
      wert: (k) => autonomieWert(k, app._q.autonomie),
      jaOptionen: { autonomie: { porten: P } },
      nachher,
    };
    return { rpc, app, lesen, porten, nachher };
  }
  const signalLesen = { signale: { eintraege: [{ art: "signal", id: "schicht_problem", katalogZeile: "a1" }, { art: "signal", id: "ohne", katalogZeile: null }] } };

  it("la ligne : sig.<regel> → katalogZeile ; kat.<id> ; ailleurs rien ; Schloss au-dessus de la Grenze et pour 5 ; Lohn gris", async () => {
    const w = welt(); await w.lesen();
    const [z] = einstellenZusatz("sig.schicht_problem", { lesen: signalLesen, autonomie: w.app._q.autonomie });
    expect(z).toMatchObject({ key: "autonomie.a1", name: "Wie selbstständig bei diesem Signal", art: "stufe", heute: 2, start: 2 });
    expect(z.optionen.map((o) => [o.w, o.zu])).toEqual([[1, false], [2, false], [3, false], [4, false], [5, true]]);
    expect(einstellenZusatz("sig.ohne", { lesen: signalLesen, autonomie: w.app._q.autonomie })).toEqual([]);
    expect(einstellenZusatz("org.haende", { lesen: signalLesen, autonomie: w.app._q.autonomie })).toEqual([]);
    expect(einstellenZusatz("kat.g1", { autonomie: w.app._q.autonomie })[0].optionen.filter((o) => o.zu).map((o) => o.w)).toEqual([4, 5]);
    expect(einstellenZusatz("kat.zz", { autonomie: w.app._q.autonomie })).toEqual([]);   // lue, mais pas dans le catalogue
    const lohn = autonomieEinstellung("l1", w.app._q.autonomie);
    expect(lohn.key).toBe("autonomie.lohn.l1");
    const zl = zeilenFuer({ einstellungen: [lohn] }, "chefin", { autonomieDarf: true })[0];
    expect(zl).toMatchObject({ stand: "grau", darf: false });
    expect(zl.warum).toBe(LOHN_GRAU.satz);
    // pas lue (profil sans lecture) : la ligne est là, valeur « nicht gelesen », jamais 0
    const ng = zeilenFuer({ einstellungen: [autonomieEinstellung("a1", null)] }, "teamleiter", {}, { wert: (k) => autonomieWert(k, null) })[0];
    expect(ng).toMatchObject({ stand: "geste", gesteId: "autonomie", darf: false, heute: null });
    expect(ng.warum).toBe(NUR_LESEN);
  });

  it("Probe n'écrit rien ; Ja = autonomieSetzen ; après nachher la valeur affichée change", async () => {
    const w = welt(); await w.lesen(); w.rpc.mockClear();
    const element = { id: "sig.schicht_problem", einstellungen: einstellenZusatz("sig.schicht_problem", { lesen: signalLesen, autonomie: w.app._q.autonomie }) };
    const rechte = { autonomieDarf: true };
    const z = zeilenFuer(element, "chefin", rechte, { wert: w.porten.wert })[0];
    expect(z).toMatchObject({ stand: "geste", gesteId: "autonomie", darf: true, heute: 2 });
    const p = await probeMachen(z, 1, { porten: w.porten });
    expect(p).toMatchObject({ ok: true, geschrieben: false, id: "autonomie", eingabe: { id: "a1", stufe: 1 } });
    expect(p.satz).toBe("Probe · nichts wird gespeichert: Stufe 2 · Vorschlagen → Stufe 1 · Informieren");
    expect(w.rpc).not.toHaveBeenCalled();
    expect((await probeMachen(z, 2, { porten: w.porten })).satz).toBe("Diese Stufe gilt schon.");
    const j = await jaMachen(z, p, { profil: "chefin", rechte, porten: w.porten });
    expect(j).toMatchObject({ ok: true, text: TEXT.gespeichert, eintrag: { vorher: 2, rueck: { id: "a1", stufe: 2 } } });
    expect(w.rpc).toHaveBeenCalledWith("zwilling_autonomie_setzen", { p_id: "a1", p_stufe: 1, p_grund: null });
    expect(w.nachher).toHaveBeenCalledWith("autonomie.a1");
    const danach = zeilenFuer(element, "chefin", rechte, { wert: w.porten.wert })[0];
    expect(danach.heute).toBe(1);
    expect(r(h(Einstellen, { element, profil: "chefin", rechte, porten: w.porten, offen: "autonomie.a1" }))).toContain("Stufe 1 · Informieren");
    // Zurücknehmen : le même geste, la Stufe d'avant
    expect((await zuruecknehmen(j.eintrag, { profil: "chefin", rechte, porten: w.porten })).ok).toBe(true);
    expect(zeilenFuer(element, "chefin", rechte, { wert: w.porten.wert })[0].heute).toBe(2);
  });

  it("refus : au-dessus de la Grenze (23514) et sans droit serveur (42501), en allemand ; Administrator : rien n'est appelé", async () => {
    const w = welt(); await w.lesen();
    const el = { einstellungen: [autonomieEinstellung("g1", w.app._q.autonomie)] };
    const z = zeilenFuer(el, "chefin", { autonomieDarf: true }, { wert: w.porten.wert })[0];
    const p = await probeMachen(z, 4, { porten: w.porten });
    expect(p).toMatchObject({ ok: false, satz: REFUS["23514"] });
    expect((await jaMachen(z, p, { profil: "chefin", rechte: { autonomieDarf: true }, porten: w.porten })).text).toBe(TEXT.erstProbe);
    // la lecture dit « droit », le serveur refuse quand même (droit retiré entre-temps) : 42501 → refusText
    const w2 = welt({ als: "master" }); await w2.lesen();
    const z2 = zeilenFuer({ einstellungen: [autonomieEinstellung("a1", w2.app._q.autonomie)] }, "chefin", { autonomieDarf: true }, { wert: w2.porten.wert })[0];
    const j2 = await jaMachen(z2, await probeMachen(z2, 1, { porten: w2.porten }), { profil: "chefin", rechte: { autonomieDarf: true }, porten: w2.porten });
    expect(j2).toMatchObject({ ok: false, text: REFUS["42501"] });
    expect(w2.nachher).not.toHaveBeenCalled();
    // Administrator : lecture seule, Probe et Ja grises, aucun appel
    const w3 = welt(); await w3.lesen(); w3.rpc.mockClear();
    const za = zeilenFuer({ einstellungen: [autonomieEinstellung("a1", w3.app._q.autonomie)] }, "master", { autonomieDarf: true }, { wert: w3.porten.wert })[0];
    expect(za).toMatchObject({ darf: false, probeDarf: false, warum: TEXT.nurGf });
    expect((await probeMachen(za, 1, { porten: w3.porten })).ok).toBe(false);
    expect((await jaMachen(za, { ok: true, id: "autonomie", eingabe: { id: "a1", stufe: 1 } }, { profil: "master", rechte: { autonomieDarf: true }, porten: w3.porten })).ok).toBe(false);
    expect(w3.rpc).not.toHaveBeenCalled();
  });
});
