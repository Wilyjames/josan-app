// ============================================================
//  ZEIT 1218 — le Zeitregler du Leitstand pour toute la ville (clé planspiel:zeit_1218, avec zwilling:q6_konzept_1213) :
//  host/zeit.js, host/ZeitLeiste.jsx, host/zeitHost.jsx, les lignes de host/quellenLeser.js, host/leser.js, host/montagen.js,
//  host/innenMotor.jsx et host/appDaten.jsx. Question du Chef (18.12.) : « peut-on aller dans le passé ou dans le futur ? » ;
//  CV:937 (le curseur agit sur tout ce qui est visible ; date de référence permanente ; les actes réels retrouvent le présent),
//  CV:984-986 (semaine non lue ≠ semaine sans ligne ; une réponse tardive ne remplace jamais la semaine choisie), CV:931/953.
//   ① zeitAn : les DEUX clés, sinon AUS ;
//   ② les positions du curseur (zeitKey, zeitWert, zeitVonMontag) : mêmes clés et mêmes bornes que q6 (−12 … +4) ;
//   ③ zeitLage : « Jetzt » (départ du Leitstand OU semaine en cours), passé, Vorschau, le lundi (hotfix:anzeige_1214) ;
//   ④ hors « Jetzt » : seules les sources du plan passent (zeitQuellen) ; aucun droit (KEINE_RECHTE) ;
//   ⑤ zeitAnwenden : « Jetzt » rend les lectures telles quelles ; une autre semaine = les mêmes lecteurs, jamais la valeur
//      d'aujourd'hui pour ce qui n'est pas lu pour cette semaine ;
//   ⑥ la chaîne de la semaine : ketteAus garde une valeur par position ; sans position = la même référence qu'hier ;
//   ⑦ la barre (rendu serveur) : le Zeitregler du Leitstand ; hors « Jetzt » le bandeau (icône + mot + couleur, phrase, source,
//      heure ou « Stand nicht gelesen », « Jetzt ») ; feuille en rem sous .ps1215 ; jamais de <select> ;
//   ⑧ standText (Europe/Berlin), pultSperren (le Steuerpult inerte hors « Jetzt », rendu tel quel à « Jetzt ») ;
//   ⑨ H5 · les Quartiere suivent la KW de la ville : le calcul V2 de CETTE semaine si le relais l'a lue, sinon rien ;
//   ⑩ zeitBauen : la semaine reste d'une lecture à l'autre ; l'intérieur ouvert prend la KW et se relit au même niveau ;
//   ⑪ AUS : l'hôte du Zeitregler n'est chargé que par import() derrière zeitAn ; la ville sans hôte ne pose rien ;
//   ⑫ un intérieur hors « Jetzt » (CV:937) : la ligne de la semaine au-dessus de la vue, sans bouton ; la Zentrale ne reçoit pas
//      les lectures faites pour maintenant (Steuerpult, plafonds) → « nicht gelesen » ; « Einstellen » dit les mêmes mots.
//  DONNÉES INVENTÉES (« (erfunden) »).
// ============================================================
import { ohneSchnell1222 } from "./_komplemente-schnell-1222.js";
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as SK from "../../../../lib/schalterKarte.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../../../..");
const Z = await import("../zeit.js");
const { ZeitLeiste, ZEIT_CSS, ZEIT_TEXT } = await import("../ZeitLeiste.jsx");
const ZH = await import("../zeitHost.jsx");
const { ketteAus } = await import("../quellenLeser.js");
const { quartiereLesen } = await import("../montagen.js");
const { innenMotorBauen, ZEIT_ZEILE_CSS } = await import("../innenMotor.jsx");
const { INNEN_MOTOR_SCHALTER } = await import("../innen.js");
const { InnenSchicht } = await import("../innenSchicht.jsx");
const { QUARTIERE_ECHT_SCHALTER } = await import("../montagen.js");

const DO = "2026-12-17";   // un jeudi (KW 51 : 14.12.–20.12.)
const MO = "2026-12-14";   // le lundi de la même semaine
const karte = (...k) => () => Object.fromEntries(k.map((x) => [x, "an"]));
afterEach(() => { SK.schalterLeserSetzen(null); });

describe("① zeitAn : planspiel:zeit_1218 ET zwilling:q6_konzept_1213", () => {
  it("les deux clés AN → AN ; l'une AUS, illisible ou ≠ « an » → AUS", () => {
    expect(Z.ZEIT_SCHALTER).toBe("planspiel:zeit_1218");
    expect(Z.zeitAn((k) => k === Z.ZEIT_SCHALTER, () => true)).toBe(true);
    expect(Z.zeitAn((k) => k === Z.ZEIT_SCHALTER, () => false)).toBe(false);
    expect(Z.zeitAn(() => false, () => true)).toBe(false);
    expect(Z.zeitAn(() => "an", () => true)).toBe(false);   // seul `true` compte
    expect(Z.zeitAn(() => { throw new Error("Karte kaputt"); }, () => true)).toBe(false);
    expect(Z.zeitAn((k) => k === Z.ZEIT_SCHALTER, () => { throw new Error("q6 kaputt"); })).toBe(false);
  });
  it("lecteur par défaut : la carte des clés (« AN » en majuscules = AUS)", () => {
    SK.schalterLeserSetzen(() => ({ "planspiel:zeit_1218": "AN" }));
    expect(Z.zeitAn(undefined, () => true)).toBe(false);
    SK.schalterLeserSetzen(karte("planspiel:zeit_1218"));
    expect(Z.zeitAn(undefined, () => true)).toBe(true);
  });
});

describe("② les positions du curseur : celles du Zeitregler du Leitstand", () => {
  it("zeitKey : 0 woche, −1 vorwoche, 1 naechste, sinon w:N", () => {
    expect([0, -1, 1, -5, 3].map(Z.zeitKey)).toEqual(["woche", "vorwoche", "naechste", "w:-5", "w:3"]);
  });
  it("zeitWert : une position connue telle quelle ; hors bornes (−12 … +4) ou illisible → le départ", () => {
    expect(Z.zeitWert(null, DO)).toBe("woche");
    expect(Z.zeitWert("w:-12", DO)).toBe("w:-12");
    expect(Z.zeitWert("w:-13", DO)).toBe("woche");
    expect(Z.zeitWert("w:4", DO)).toBe("w:4");
    expect(Z.zeitWert("w:5", DO)).toBe("woche");
    expect(Z.zeitWert("vorwoche", DO)).toBe("vorwoche");
    expect(Z.zeitWert("w:0", DO)).toBe("woche");   // la position du départ s'écrit comme le départ
    expect(Z.zeitWert("irgendwas", DO)).toBe("woche");
  });
  it("zeitVonMontag : un lundi lu → sa position ; un jour de la semaine → la même ; hors bornes ou illisible → null", () => {
    expect(Z.zeitVonMontag("2026-12-07", DO)).toBe("vorwoche");
    expect(Z.zeitVonMontag("2026-12-09", DO)).toBe("vorwoche");
    expect(Z.zeitVonMontag(MO, DO)).toBe("woche");
    expect(Z.zeitVonMontag("2026-12-21", DO)).toBe("naechste");
    expect(Z.zeitVonMontag("2026-11-23", DO)).toBe("w:-3");
    expect(Z.zeitVonMontag("2026-09-21", DO)).toBe("w:-12");
    expect(Z.zeitVonMontag("2026-09-14", DO)).toBe(null);   // 13 semaines en arrière : le Leitstand ne les lit pas
    expect(Z.zeitVonMontag("2027-01-11", DO)).toBe("w:4");
    expect(Z.zeitVonMontag("2027-01-18", DO)).toBe(null);
    expect(Z.zeitVonMontag("14.12.2026", DO)).toBe(null);
    expect(Z.zeitVonMontag(null, DO)).toBe(null);
  });
});

describe("③ zeitLage : ce que la ville montre pour une position", () => {
  it("« Jetzt » (jeudi) : la semaine en cours, aucune phrase ni bandeau", () => {
    const l = Z.zeitLage(null, DO);
    expect(Object.isFrozen(l)).toBe(true);
    expect(l).toMatchObject({ wert: "woche", n: 0, start: "woche", jetzt: true, art: "jetzt", montag: MO, kw: "KW 51", satz: null, min: -12, max: 4 });
    expect(l.text).toBe("KW 51 · 14.12.–20.12.");
  });
  it("une semaine passée : « vergangenheit », la phrase du Leitstand, son lundi", () => {
    const l = Z.zeitLage("w:-3", DO);
    expect(l).toMatchObject({ wert: "w:-3", n: -3, jetzt: false, art: "vergangenheit", montag: "2026-11-23", kw: "KW 48" });
    expect(l.satz).toBe("Eine vergangene Woche, nachgespielt.");
    expect(Z.zeitLage("vorwoche", DO).satz).toBe("Die vergangene Woche, nachgespielt.");
  });
  it("une semaine à venir : « vorschau », la phrase du Leitstand", () => {
    const l = Z.zeitLage("w:2", DO);
    expect(l).toMatchObject({ n: 2, jetzt: false, art: "vorschau", montag: "2026-12-28", kw: "KW 53" });
    expect(l.satz).toBe("Vorschau: geplant und bestätigt — noch nichts ist fällig.");
  });
  it("le lundi (hotfix:anzeige_1214) : le départ est la dernière semaine close ; elle ET la semaine en cours sont « Jetzt »", () => {
    SK.schalterLeserSetzen(karte("hotfix:anzeige_1214"));
    const l = Z.zeitLage(null, MO);
    expect(l).toMatchObject({ wert: "vorwoche", start: "vorwoche", jetzt: true, art: "jetzt", montag: "2026-12-07", zu: true });
    expect(Z.zeitLage("woche", MO)).toMatchObject({ jetzt: true, art: "jetzt", montag: MO });
    expect(Z.zeitLage("w:-2", MO)).toMatchObject({ jetzt: false, art: "vergangenheit" });
  });
});

describe("④ hors « Jetzt » : le plan de la ville seulement, aucun droit", () => {
  it("zeitQuellen garde STRUKTUR et rien d'autre (jamais une lecture faite pour maintenant)", () => {
    const q = Object.fromEntries([...Z.STRUKTUR, "soll", "regler", "selbst", "autonomie", "meinZwilling", "dossiers", "eskalation", "draehte", "netzVerlauf", "ereignisStarts", "autopilotStufen", "fil"].map((k) => [k, { k }]));
    const z = Z.zeitQuellen(q);
    expect(Object.keys(z).sort()).toEqual([...Z.STRUKTUR].sort());
    for (const k of Z.STRUKTUR) expect(z[k]).toBe(q[k]);
    expect(Z.zeitQuellen({ karte: null })).toEqual({ karte: null });   // une source absente n'est pas inventée
    expect(Z.zeitQuellen(null)).toEqual({});
  });
  it("KEINE_RECHTE : tous les droits des gestes à false, gelé", () => {
    expect(Object.isFrozen(Z.KEINE_RECHTE)).toBe(true);
    expect(Object.values(Z.KEINE_RECHTE).every((v) => v === false)).toBe(true);
  });
});

describe("⑤ zeitAnwenden", () => {
  const jetzt = () => ({ lesen: { l: "jetzt" }, fiche: () => "fiche", projekte: [{ id: "p1" }], werte: { w: 1 }, meineSchritte: [1], rechte: { sollRegeln: true }, _innenQ: { iq: 1 } });
  it("« Jetzt » : les champs lus, à la référence près ; ableiten n'est pas appelé", () => {
    const J = jetzt(); let gerufen = 0;
    const app = { _q: { karte: {} } };
    const l = Z.zeitAnwenden(app, null, { heute: DO, jetztFelder: J, ableiten: () => { gerufen += 1; return {}; } });
    expect(l.jetzt).toBe(true); expect(gerufen).toBe(0); expect(app.zeit).toBe(l);
    for (const k of Z.ZEIT_FELDER) expect(app[k]).toBe(J[k]);
  });
  it("une autre semaine : les mêmes lecteurs sur le plan et la position ; ce qu'ils ne rendent pas reste null ; aucun droit", () => {
    const J = jetzt(); const vu = [];
    const app = { _q: { karte: { k: 1 }, leitstand: { weeks: [] }, soll: { s: 1 }, dossiers: { d: 1 } } };
    Z.zeitAnwenden(app, "w:-2", { heute: DO, jetztFelder: J, ableiten: (qz, zr) => { vu.push([qz, zr]); return { lesen: { l: "w-2" }, projekte: null }; } });
    expect(vu.length).toBe(1);
    expect(Object.keys(vu[0][0]).sort()).toEqual(["karte", "leitstand"]);   // ni soll ni dossiers : lus pour maintenant seulement
    expect(vu[0][1]).toBe("w:-2");
    expect(app.lesen).toEqual({ l: "w-2" });
    expect(app.fiche).toBe(null); expect(app._innenQ).toBe(null); expect(app.projekte).toBe(null);
    expect(app.rechte).toBe(Z.KEINE_RECHTE); expect(app.meineSchritte).toBe(null); expect(app.werte).toBe(null);
    expect(app.zeit).toMatchObject({ jetzt: false, art: "vergangenheit", wert: "w:-2" });
    Z.zeitAnwenden(app, null, { heute: DO, jetztFelder: J, ableiten: () => ({}) });   // retour : tout ce qui avait été lu
    for (const k of Z.ZEIT_FELDER) expect(app[k]).toBe(J[k]);
  });
});

describe("⑥ la chaîne de la semaine : une valeur par position, AUS = la référence d'hier", () => {
  it("sans données : null ; sans position : le chemin d'hier (même référence) ; par position : gardée", () => {
    expect(ketteAus(null, DO, "w:-2")).toBe(null);
    const d = { weeks: [] };
    const hier = ketteAus(d, DO);
    expect(ketteAus(d, DO, undefined)).toBe(hier);
    const a = ketteAus(d, DO, "w:-2");
    expect(ketteAus(d, DO, "w:-2")).toBe(a);
  });
});

describe("⑦ la barre du temps (rendu serveur)", () => {
  const html = (lage, stand) => renderToStaticMarkup(<ZeitLeiste lage={lage} heute={DO} setzen={() => {}} stand={stand} />);
  it("« Jetzt » : le Zeitregler seul, sans bandeau", () => {
    const h = html(Z.zeitLage(null, DO), "18.12. 21:40");
    expect(h).toContain('class="pl-zeitleiste"');
    expect(h).toContain('data-zeit="jetzt"');
    expect(h).toContain("KW 51");
    expect(h).not.toContain("pl-zeitband");
    expect(h).not.toMatch(/<select/i);
  });
  it("passé : icône + mot + KW, la phrase, la source et l'heure de lecture, « Jetzt »", () => {
    const h = html(Z.zeitLage("w:-3", DO), "18.12. 21:40");
    expect(h).toContain('data-art="vergangenheit"');
    expect(h).toContain(`${ZEIT_TEXT.vergangenheit.wort} · KW 48`);
    expect(h).toContain(ZEIT_TEXT.vergangenheit.zeichen);
    expect(h).toContain("Eine vergangene Woche, nachgespielt.");
    expect(h).toContain(`${ZEIT_TEXT.quelle} · Stand 18.12. 21:40`);
    expect(h).toContain('data-geste="zeit-jetzt"');
    expect(h).not.toMatch(/<select/i);
  });
  it("Vorschau ; heure illisible → « Stand nicht gelesen », jamais une heure inventée", () => {
    const h = html(Z.zeitLage("w:2", DO), null);
    expect(h).toContain('data-art="vorschau"');
    expect(h).toContain("Vorschau · KW 53");
    expect(h).toContain("Stand nicht gelesen");
  });
  it("sans lage ou sans geste : rien", () => {
    expect(renderToStaticMarkup(<ZeitLeiste lage={null} heute={DO} setzen={() => {}} />)).toBe("");
    expect(renderToStaticMarkup(<ZeitLeiste lage={Z.zeitLage(null, DO)} heute={DO} setzen={null} />)).toBe("");
  });
  it("la feuille : chaque règle sous .ps1215, rem seulement (1px pour les traits)", () => {
    const regeln = ZEIT_CSS.replace(/@media[^{]*\{/g, "").split("}").map((r) => r.trim()).filter((r) => r.includes("{"));
    expect(regeln.length).toBeGreaterThan(10);
    for (const r of regeln) for (const s of r.split("{")[0].split(",")) expect(s.trim().startsWith(".ps1215")).toBe(true);
    expect((ZEIT_CSS.match(/\d*\.?\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
  });
});

describe("⑧ standText et le Steuerpult inerte", () => {
  it("standText : l'heure de Berlin ; illisible → null", () => {
    expect(ZH.standText("2026-12-18T20:40:00Z")).toBe("18.12. 21:40");
    expect(ZH.standText("2026-06-18T20:40:00Z")).toBe("18.06. 22:40");
    expect(ZH.standText(null)).toBe(null);
    expect(ZH.standText("gestern")).toBe(null);
  });
  it("pultSperren : hors « Jetzt » inert + marque ; « Jetzt » : rendu tel quel (seulement ce que la ZEIT avait posé)", () => {
    const el = () => { const a = new Map(); return { a, setAttribute: (k, v) => a.set(k, v), removeAttribute: (k) => a.delete(k), hasAttribute: (k) => a.has(k) }; };
    const p = el(), fremd = el(); fremd.setAttribute("inert", "");   // un « inert » posé par quelqu'un d'autre
    const doc = { querySelectorAll: (s) => (s === ".ps1215-tor .ps-pult" ? [p, fremd] : []) };
    ZH.pultSperren(true, doc);
    expect(p.a.get("inert")).toBe(""); expect(p.a.get("data-zeit-nur-lesen")).toBe("1");
    ZH.pultSperren(false, doc);
    expect(p.a.has("inert")).toBe(false); expect(p.a.has("data-zeit-nur-lesen")).toBe(false);
    fremd.removeAttribute("data-zeit-nur-lesen"); fremd.setAttribute("inert", "");
    ZH.pultSperren(false, doc);
    expect(fremd.a.has("inert")).toBe(true);
    expect(() => ZH.pultSperren(true, null)).not.toThrow();
  });
});

describe("⑨ H5 · les Quartiere suivent la KW de la ville", () => {
  const W = (m) => ({ monday: m, tag: `${m}-erfunden` });
  const montag = (w) => w.monday;
  const bauen = () => {
    const vu = [];
    const S = { weeks: [W("2026-12-07"), W(MO)], week: W(MO) };
    return { vu, opt: { stand: () => S, laufen: (s, o) => { vu.push({ week: s.week && s.week.monday, heute: o.heute }); return { lauf: s.week.monday }; }, montag, lesen: (q) => ({ quartiere: [], q }) } };
  };
  it("sans semaine : le calcul d'hier (la semaine du relais, heute)", async () => {
    const { vu, opt } = bauen();
    const r = await quartiereLesen({ domaene: "quartiere" }, { profil: "chefin", heute: DO, ...opt });
    expect(vu).toEqual([{ week: MO, heute: DO }]);
    expect(r.modell.q.lauf).toEqual({ lauf: MO });
  });
  it("la semaine de la ville, lue par le relais : son calcul V2 (la semaine posée, heute inchangé)", async () => {
    const { vu, opt } = bauen();
    const r = await quartiereLesen({ domaene: "quartiere" }, { profil: "chefin", heute: DO, woche: "2026-12-07", ...opt });
    expect(vu).toEqual([{ week: "2026-12-07", heute: DO }]);
    expect(r.modell.q.lauf).toEqual({ lauf: "2026-12-07" });
  });
  it("une semaine que le relais n'a pas lue : lauf null (« Daten fehlen »), jamais une autre semaine à sa place", async () => {
    const { vu, opt } = bauen();
    const r = await quartiereLesen({ domaene: "quartiere" }, { profil: "chefin", heute: DO, woche: "2026-11-23", ...opt });
    expect(vu).toEqual([]);
    expect(r.modell.q.lauf).toBe(null);
    const ohneMontag = await quartiereLesen({ domaene: "quartiere" }, { profil: "chefin", heute: DO, woche: "2026-12-07", ...opt, montag: null });
    expect(ohneMontag.modell.q.lauf).toBe(null);
  });
  it("le moteur passe app.zeit.montag (AUS : app.zeit absent → aucune semaine)", async () => {
    const an = (k) => [INNEN_MOTOR_SCHALTER, QUARTIERE_ECHT_SCHALTER, "concept:v2_echte_daten_1217"].includes(k);
    const gesehen = [];
    const montageLeser = { zentrale: async () => ({}), quartiere: async () => ({ stand: () => ({ weeks: [W("2026-12-07"), W(MO)], week: W(MO) }), laufen: (s) => { gesehen.push(s.week.monday); return {}; }, montag, lesen: () => ({ quartiere: [] }) }) };
    const app = { _innenQ: {} };
    const I = innenMotorBauen({ app, profil: "chefin", heute: DO, ansichtLaden: async () => null, an, wurzelBauen: () => ({ render() {}, unmount() {} }), montageLeser });
    await I.lesen({ domaene: "quartiere" });
    app.zeit = Z.zeitLage("vorwoche", DO);
    await I.lesen({ domaene: "quartiere" });
    expect(gesehen).toEqual([MO, "2026-12-07"]);
  });
});

describe("⑩ zeitBauen (sans fenêtre) : la semaine reste, l'intérieur suit", () => {
  const appBauen = () => {
    const app = { lesen: { l: "jetzt" }, fiche: null, projekte: null, werte: { w: 1 }, meineSchritte: [1], rechte: { sollRegeln: true }, _innenQ: { iq: 1 }, _q: { karte: {}, soll: { s: 1 } } };
    return app;
  };
  it("pose app.zeit (« Jetzt »), app.zeitSetzen, app.zeitMontag ; une autre semaine : lecture seule, aucun droit", () => {
    const app = appBauen(); let gemalt = 0;
    const l = ZH.zeitBauen(app, { profil: "chefin", heute: DO, malen: () => { gemalt += 1; } });
    expect(l.jetzt).toBe(true); expect(app.rechte).toEqual({ sollRegeln: true });
    app.zeitSetzen("w:-2");
    expect(app.zeit).toMatchObject({ jetzt: false, art: "vergangenheit", montag: "2026-11-30" });
    expect(app.rechte).toBe(Z.KEINE_RECHTE); expect(app.werte).toBe(null); expect(app.meineSchritte).toBe(null);
    expect(app.lesen).not.toBe(app._jetzt.lesen);
    expect(gemalt).toBe(1);
    app.zeitMontag(null);
    expect(app.zeit.jetzt).toBe(true); expect(app.lesen).toEqual({ l: "jetzt" }); expect(app.rechte).toEqual({ sollRegeln: true });
    app.zeitMontag("2026-09-14");   // hors des bornes du Leitstand : le départ, jamais une semaine non lue
    expect(app.zeit.jetzt).toBe(true);
  });
  it("une nouvelle lecture garde la semaine choisie", () => {
    const app = appBauen();
    ZH.zeitBauen(app, { profil: "chefin", heute: DO, malen: () => {} });
    app.zeitSetzen("w:-1");
    const nachher = { ...appBauen(), zeit: app.zeit, lesen: { l: "jetzt-2" } };
    ZH.zeitBauen(nachher, { profil: "chefin", heute: DO, malen: () => {} });
    expect(nachher.zeit).toMatchObject({ wert: "vorwoche", jetzt: false });
    expect(nachher._jetzt.lesen).toEqual({ l: "jetzt-2" });
    expect(nachher.rechte).toBe(Z.KEINE_RECHTE);
  });
  it("H5 : l'intérieur ouvert prend la KW de la ville et se relit au même niveau ; aucun intérieur : rien", () => {
    const app = appBauen(); let neu = 0;
    ZH.zeitBauen(app, { profil: "chefin", heute: DO, malen: () => {} });
    app.innen = { neu: () => { neu += 1; } };
    app.zeitSetzen("w:-3");
    expect(neu).toBe(0); expect(app._innenKw).toBeUndefined();
    app._innenSchicht = { props: {} };
    app.zeitSetzen("w:-3");
    expect(neu).toBe(1); expect(app._innenKw).toBe("2026-11-23");
    app.zeitSetzen(null);
    expect(neu).toBe(2); expect(app._innenKw).toBe(MO);
  });
});

describe("⑪ AUS : rien n'est chargé ni posé", () => {
  const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
  it("appDaten.jsx : l'hôte du Zeitregler seulement par import() derrière zeitAn ; aucun import statique de zeitHost / ZeitLeiste", () => {
    const t = lies("src/modules/planspiel1215/host/appDaten.jsx");
    const importe = t.split("\n").map((x) => x.replace(/\/\/.*$/, "")).filter((x) => /^import\b/.test(x));
    expect(importe.filter((x) => /zeitHost|ZeitLeiste/.test(x))).toEqual([]);   // le commentaire de la ligne de zeit.js ne compte pas
    expect(t).toMatch(/if \(zeitAn\(\)\) \{ try \{ const \{ zeitBauen \} = await import\("\.\/zeitHost\.jsx"\)/);
    for (const x of t.split("\n").filter((z) => /import\("\.\/zeitHost\.jsx"\)/.test(z))) expect(x).toMatch(/if \(zeitAn\(\)\) [^;]*import\("\.\/zeitHost/);   // perf:planspiel_schnell_1222 le charge aussi d'avance : derrière zeitAn() lui aussi
    const code = ohneSchnell1222(t).split("\n").map((x) => x.replace(/\/\/.*$/, "")).filter((x) => /zeitHost\.jsx|ZeitLeiste/.test(x));
    expect(code.length).toBe(1);   // hors commentaires : le seul import(), derrière zeitAn()
  });
  it("les lignes posées dans l'hôte ne s'allument que par app.zeit (absent sans la clé)", () => {
    const t = lies("src/modules/planspiel1215/host/appDaten.jsx");
    for (const l of t.split("\n").filter((x) => /ZEIT 1218/.test(x) && !/^\s*\/\//.test(x) && !/^import/.test(x))) expect(l).toMatch(/app\.zeit|zeitAn\(\)/);
    const m = lies("src/modules/planspiel1215/host/innenMotor.jsx").split("\n").filter((x) => /ZEIT 1218/.test(x) && !/^\s*(\/\/|\/\*|\*)/.test(x) && !/^import/.test(x));   // commentaires exclus
    expect(m.length).toBe(3);   // la semaine des Quartiere, la Zentrale hors « Jetzt », la ligne de la semaine
    for (const l of m) expect(l).toMatch(/app\.zeit &&/);
  });
  it("la ville sans hôte : PL.nurLesen() faux, aucune place posée tant que personne ne la demande", () => {
    const t = lies("docs/planspiel-1215/plan/p7b-zeit.js");
    expect(t).toMatch(/PL\.nurLesen = \(\) => \{ const a = window\.PL_APP; return !!\(a && a\.zeit && a\.zeit\.jetzt === false\); \};/);
    expect(t).not.toMatch(/addEventListener|setInterval|setTimeout|fetch\(|supabase/);
    for (const f of ["p2-motor.js", "p4-blatt.js", "p6-seite.js"]) {
      const s = lies(`docs/planspiel-1215/plan/${f}`).split("\n").filter((x) => /ZEIT 1218/.test(x));
      expect(s.length).toBeGreaterThan(0);
      for (const l of s) expect(l).toMatch(/PL\.nurLesen && PL\.nurLesen\(\)/);
    }
  });
});

describe("⑫ un intérieur hors « Jetzt »", () => {
  const an = (k) => [INNEN_MOTOR_SCHALTER, QUARTIERE_ECHT_SCHALTER, "concept:v2_echte_daten_1217", "planspiel:quartier_autopilot_1218"].includes(k);
  const bauen = (leser = {}) => {
    const app = { _innenQ: {} }, gerendert = [];
    const montageLeser = { zentrale: async () => ({}), quartiere: async () => ({ stand: () => null, laufen: () => null, lesen: () => ({ quartiere: [] }) }), ...leser };
    const I = innenMotorBauen({ app, profil: "chefin", heute: DO, ansichtLaden: async () => null, an, wurzelBauen: () => ({ render: (x) => gerendert.push(x), unmount() {} }), montageLeser });
    return { app, I, gerendert };
  };
  it("« Jetzt » ou clé AUS : aucune ligne ; une semaine passée / à venir : la ligne, ses mots, sans bouton", () => {
    const { app, I, gerendert } = bauen();
    expect(I.quartiereOeffnen({}, {})).toBe(true);
    expect(gerendert[0].props.kopfZeile).toBe(null);
    app.zeit = Z.zeitLage(null, DO); I.neu();
    expect(gerendert[1].props.kopfZeile).toBe(null);
    app.zeit = Z.zeitLage("w:-2", DO); I.neu();
    const h = renderToStaticMarkup(gerendert[2].props.kopfZeile);
    expect(h).toContain('class="pli-zeit"'); expect(h).toContain('data-art="vergangenheit"'); expect(h).toContain('role="status"');
    expect(h).toContain(`${Z.ZEIT_ART.vergangenheit.zeichen}`); expect(h).toContain("Vergangenheit · KW 49"); expect(h).toContain(Z.ZEIT_NUR_LESEN);
    expect(h).not.toMatch(/<button/);
    expect(h.indexOf("<style>")).toBeGreaterThan(-1); expect(h.indexOf("<style>")).toBeLessThan(h.indexOf('class="pli-zeit"'));   // la feuille vient avec la ligne
    expect(ZEIT_CSS).not.toMatch(/pli-zeit/);
    const regeln = ZEIT_ZEILE_CSS.split("\n").filter((l) => l.trim());
    expect(regeln.length).toBe(5);
    for (const r of regeln) { expect(r.startsWith(".ps1215 .pli-zeit")).toBe(true); expect(r.replace(/1px/g, "")).not.toMatch(/\d+px/); }
    app.zeit = Z.zeitLage("w:1", DO); I.neu();
    expect(renderToStaticMarkup(gerendert[3].props.kopfZeile)).toContain('data-art="vorschau"');
  });
  it("la couche : la ligne au-dessus du défilement ; kopfZeile absent = la couche d'hier, à l'octet", () => {
    const p = { start: { domaene: "quartiere" }, lesen: async () => null, ansichtLaden: async () => null, zu: () => {} };
    const ohne = renderToStaticMarkup(<InnenSchicht {...p} />);
    expect(renderToStaticMarkup(<InnenSchicht {...p} kopfZeile={null} />)).toBe(ohne);
    const mit = renderToStaticMarkup(<InnenSchicht {...p} kopfZeile={<p className="pli-zeit">Vergangenheit · KW 49</p>} />);
    expect(mit.indexOf('class="pli-zeit"')).toBeGreaterThan(-1);
    expect(mit.indexOf('class="pli-zeit"')).toBeLessThan(mit.indexOf('class="pli-rumpf"'));
    expect(mit.replace(/<p class="pli-zeit">[^<]*<\/p>/, "")).toBe(ohne);
  });
  it("la Zentrale hors « Jetzt » : ni le Steuerpult ni les plafonds ne sont lus ; « Jetzt » : lus comme avant", async () => {
    let roh = 0, schutz = 0; const vu = [];
    const { app, I } = bauen({ zentrale: async () => ({ roh: async () => { roh += 1; return { karte: { k: 1 }, ablaufStufen: [], autopilot: [], auftraege: [], netzVerlauf: [] }; }, schutz: () => { schutz += 1; return { a: 1 }; }, lesen: (q) => { vu.push(q); return { titel: "Autopilot" }; }, gen: null }) });
    app.zeit = Z.zeitLage("w:-2", DO);
    expect((await I.lesen({ domaene: "zentrale" })).art).toBe("innen");
    expect(roh).toBe(0); expect(schutz).toBe(0); expect(Object.keys(vu[0]).sort()).toEqual(["pupitreGen", "schutzRegler"]); expect(vu[0].schutzRegler).toBe(null);
    app.zeit = Z.zeitLage(null, DO);
    await I.lesen({ domaene: "zentrale" });
    expect(roh).toBe(1); expect(schutz).toBe(1); expect(vu[1].karte).toEqual({ k: 1 });
  });
  it("« Einstellen » hors « Jetzt » : l'hôte ne monte aucun geste ; la ville dit « Nur lesen » à sa place (p4-blatt.js)", () => {
    const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
    const t = lies("src/modules/planspiel1215/host/appDaten.jsx");
    const l = t.split("\n").find((x) => /ZEIT 1218 : hors « Jetzt », aucun geste monté/.test(x));
    expect(l).toMatch(/if \(app\.zeit && app\.zeit\.jetzt === false\) return;/);
    expect(t).not.toMatch(/pl-nurlesen/);
    const p4 = lies("docs/planspiel-1215/plan/p4-blatt.js");
    expect((p4.match(/<p class="pl-nurlesen" data-zeit-nur-lesen="1">\$\{ic\("schloss", 15\)\}<span>\$\{esc\(PL\.NUR_JETZT\)\}<\/span><\/p>/g) || []).length).toBe(2);   // la fiche et la ligne du catalogue
    expect(p4).toMatch(/if \(O5 && !NL5\) window\.PL_APP\.einstellenMontieren/);
    expect(p4).toMatch(/if \(ZO5 && !ZNL\) PA\.einstellenMontieren/);
    expect(Z.ZEIT_ART.vergangenheit.wort).toBe(ZEIT_TEXT.vergangenheit.wort); expect(Z.ZEIT_ART.vorschau.zeichen).toBe(ZEIT_TEXT.vorschau.zeichen);
  });
});
