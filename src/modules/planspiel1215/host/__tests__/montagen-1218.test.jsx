// ============================================================
//  MONTAGES 1218 — les vues des fenêtres sœurs montées dans la couche des intérieurs (host/montagen.js, host/innenMotor.jsx,
//  host/innenSchicht.jsx) et D1 (catalogue 1217 : host/schalter.js, host/quellenLeser.js, host/innen.js) :
//   ① E6 Zentrale : les entrées de PLANSPIEL-2 (21:47Z) → « Eingestellt » / « Getan », le filtre d'un Bereich ; clé AUS, hors
//      Leitung, élément hors liste → null (l'intérieur d'hier) ;
//   ② zentraleLesen : les lectures du Steuerpult à l'ouverture → lesenZentrale ; ce que la couche reçoit ; lecture tombée →
//      lesenZentrale sans elles (« nicht gelesen »), lecteur tombé → « fehler » ;
//   ③ E5 Quartiere : les deux clés ET un profil du bureau ; le calcul de la semaine du relais (lauf sur appStand) → lesenQuartiere ;
//      relais vide → lauf null (la vue dit « nicht gelesen »), jamais une valeur ;
//   ④ QUELLEN : un tampon par source, le mot allemand (jamais une clé de code), « nicht gelesen » sans heure, l'heure de la
//      lecture ; CHAQUE clé des QUELLEN des intérieurs (lesen/innen/**) a son mot ; clé AUS → rien ;
//   ⑤ le moteur : la Zentrale avant l'intérieur générique ; lesen « aus » quand la clé tombe ; quartiereDa / quartiereOeffnen ;
//      la minute du tampon = celle de la lecture à l'ouverture ;
//   ⑥ la couche (rendu serveur) : la feuille des tampons en rem (1px seulement), sous .ps1215 ;
//   ⑦ D1 : le catalogue 1217 pour la ville (AUS : la même référence qu'hier), katalog1217 pour les intérieurs seulement AN ;
//   ⑧ AUS (aucune clé de ce lot) : was / quartiereDa / innenQuellen / quellenFuer comme hier.
//  DONNÉES INVENTÉES (« (erfunden) »).
// ============================================================
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as SK from "../../../../lib/schalterKarte.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../../../..");
const M = await import("../montagen.js");
const { innenMotorBauen, standZusatzAus, QUELLE_WORT, quelleWort, QUELLEN_CSS } = await import("../innenMotor.jsx");
const { INNEN_MOTOR_SCHALTER, innenQuellen } = await import("../innen.js");
const { SCHICHT_CSS } = await import("../innenSchicht.jsx");
const { KATALOG_1217_SCHALTER, katalog1217An } = await import("../schalter.js");
const { quellenFuer } = await import("../quellenLeser.js");
const K1217 = await import("../../lesen/katalog1217.js");

const Z = M.QUARTIER_AUTOPILOT_SCHALTER, Q = M.QUARTIERE_ECHT_SCHALTER, V2E = "concept:v2_echte_daten_1217", QU = M.V2_QUELLEN_SCHALTER;
const nur = (...k) => (x) => k.includes(x);
const karte = (...k) => () => Object.fromEntries(k.map((x) => [x, "an"]));
afterEach(() => { SK.schalterLeserSetzen(null); });

describe("① E6 Zentrale : les entrées de la ville", () => {
  it("clés : les littéraux de PLANSPIEL-2 ; Leitung seulement", () => {
    expect(Z).toBe("planspiel:quartier_autopilot_1218");
    expect(Q).toBe("planspiel:quartiere_echt_1218");
    expect(QU).toBe("concept:v2_quellen_1218");
    expect(M.zentraleAn("chefin", nur(Z))).toBe(true);
    expect(M.zentraleAn("master", nur(Z))).toBe(true);
    for (const p of ["einsatzleiter", "lohnbuchhaltung", "mitarbeiter", null]) expect(M.zentraleAn(p, nur(Z))).toBe(false);
    expect(M.zentraleAn("chefin", () => false)).toBe(false);
    expect(M.zentraleAn("chefin", () => { throw new Error("illisible"); })).toBe(false);
  });
  it("les Bereiche ouvrent « Eingestellt » filtré ; niveaux et main « Eingestellt » ; trace et Verlauf « Getan »", () => {
    const an = nur(Z);
    for (const id of ["ap.geld", "ap.komm", "ap.ln", "ap.netz", "ap.plan", "ap.res", "ap.terrain", "ap.verw"]) {
      expect(M.zentraleWas(id, { profil: "chefin", an })).toEqual({ art: "innen", ref: { domaene: "zentrale", auswahl: "quartier:eingestellt", filter: { element: id } } });
    }
    for (const id of ["auto.1", "auto.5", "as.Z21", "as.T14", "regler.autonomie", "hand"]) {
      expect(M.zentraleWas(id, { profil: "master", an })).toEqual({ art: "innen", ref: { domaene: "zentrale", auswahl: "quartier:eingestellt" } });
    }
    for (const id of ["hand.spur", "auto.verlauf"]) expect(M.zentraleWas(id, { profil: "chefin", an }).ref.auswahl).toBe("quartier:getan");
  });
  it("hors liste (assistants de domaine, phase, schritt), hors Leitung, clé AUS : null", () => {
    for (const id of ["as.KS5", "as.P14", "as.T11", "as.T12", "as.T13", "phase.p1214", "schritt.7", "prof.chefin", "", null]) expect(M.zentraleWas(id, { profil: "chefin", an: nur(Z) })).toBe(null);
    expect(M.zentraleWas("ap.geld", { profil: "einsatzleiter", an: nur(Z) })).toBe(null);
    expect(M.zentraleWas("ap.geld", { profil: "chefin", an: () => false })).toBe(null);
  });
});

describe("② zentraleLesen : les lectures du Steuerpult à l'ouverture", () => {
  const roh = async () => ({ karte: { a: "an" }, ablaufStufen: [{ id: "x" }], autopilot: { stufe: 2 }, auftraege: [{ id: "a1" }], netzVerlauf: [] });
  it("passe les lectures au lecteur pur et rend l'entrée de la couche", async () => {
    let gesehen = null;
    const lesen = (q, o) => { gesehen = { q, o }; return { titel: "Autopilot", quartiere: [] }; };
    const r = await M.zentraleLesen({ domaene: "zentrale", auswahl: "quartier:eingestellt", filter: { element: "ap.geld" } }, { profil: "chefin", heute: "2026-12-18", roh, schutz: () => ({ s: 1 }), lesen, gen: { g: 1 } });
    expect(r).toEqual({ art: "innen", domaene: "zentrale", modell: { titel: "Autopilot", quartiere: [] }, auswahl: "quartier:eingestellt", filter: { element: "ap.geld" }, anker: null });
    expect(gesehen.q).toEqual({ pupitreGen: { g: 1 }, karte: { a: "an" }, ablaufStufen: [{ id: "x" }], autopilotStufen: { stufe: 2 }, auftraege: [{ id: "a1" }], netzVerlauf: [], schutzRegler: { s: 1 } });
    expect(gesehen.o).toEqual({ profil: "chefin", heute: "2026-12-18" });
  });
  it("lecture tombée : le lecteur pur reçoit seulement ce qui est lu (rien d'inventé) ; lecteur tombé : « fehler »", async () => {
    let q = null;
    await M.zentraleLesen({ domaene: "zentrale" }, { profil: "chefin", roh: async () => { throw new Error("aus"); }, schutz: () => { throw new Error("aus"); }, lesen: (x) => { q = x; return {}; }, gen: null });
    expect(q).toEqual({ pupitreGen: null, schutzRegler: null });
    expect(await M.zentraleLesen({}, { roh, schutz: () => null, lesen: () => { throw new Error("x"); } })).toEqual({ art: "fehler", domaene: "zentrale" });
    expect(await M.zentraleLesen({}, { roh, schutz: () => null, lesen: () => null })).toEqual({ art: "fehler", domaene: "zentrale" });
  });
});

describe("③ E5 Quartiere : le calcul de la semaine du relais", () => {
  it("les deux clés ET un profil du bureau", () => {
    expect(M.quartiereAn("einsatzleiter", nur(Q, V2E))).toBe(true);
    expect(M.quartiereAn("chefin", nur(Q, V2E))).toBe(true);
    expect(M.quartiereAn("chefin", nur(Q))).toBe(false);
    expect(M.quartiereAn("chefin", nur(V2E))).toBe(false);
    expect(M.quartiereAn("mitarbeiter", nur(Q, V2E))).toBe(false);
    expect(M.quartiereAn(null, nur(Q, V2E))).toBe(false);
  });
  it("lauf sur l'état du relais, les noms des intérieurs ; relais vide → lauf null", async () => {
    let eingang = null;
    const lesen = (q, o) => { eingang = { q, o }; return { quartiere: [] }; };
    const quellen = { mitarbeiter: [{ id: "m1", name: "Person A (erfunden)" }], baustellen: [{ id: "b1", name: "Nordring 12 (erfunden)" }] };
    const r = await M.quartiereLesen({ domaene: "quartiere", auswahl: "quartier:garage" }, { profil: "einsatzleiter", heute: "2026-12-18", rechte: ["plan"], quellen,
      stand: () => ({ s: 1 }), laufen: (s, o) => ({ lauf: s, heute: o.heute }), lesen });
    expect(r).toEqual({ art: "innen", domaene: "quartiere", modell: { quartiere: [] }, auswahl: "quartier:garage" });
    expect(eingang.q).toEqual({ lauf: { lauf: { s: 1 }, heute: "2026-12-18" }, mitarbeiter: quellen.mitarbeiter, baustellen: quellen.baustellen });
    expect(eingang.o).toEqual({ profil: "einsatzleiter", heute: "2026-12-18", rechte: ["plan"], selbst: null });
    await M.quartiereLesen({}, { stand: () => null, laufen: () => ({ x: 1 }), lesen });
    expect(eingang.q).toEqual({ lauf: null, mitarbeiter: null, baustellen: null });
    expect(await M.quartiereLesen({}, { stand: () => ({}), laufen: () => ({}), lesen: () => null })).toEqual({ art: "fehler", domaene: "quartiere" });
  });
});

describe("④ QUELLEN : le tampon « Stand hh:mm · Quelle »", () => {
  const html = (n) => (n ? renderToStaticMarkup(n) : "");
  it("le mot allemand de chaque source, jamais la clé de code ; une source déjà allemande passe ; une clé inconnue ne s'affiche pas", () => {
    expect(quelleWort("weeks")).toBe("Wochenplan");
    expect(quelleWort("tbStand")).toBe("Tagesberichte");
    expect(quelleWort("profilNamen")).toBe("Profile");
    expect(quelleWort("Fahrzeug-Zuordnungen")).toBe("Fahrzeug-Zuordnungen");
    expect(quelleWort("unbekannteQuelle")).toBe(null);
    expect(quelleWort("")).toBe(null);
    const modell = { stand: { quellen: { weeks: "gelesen", mitarbeiter: "gelesen", signale: "nicht gelesen", geheimCode: "gelesen", auftraege: "12 gelesen (höchstens 200)", Stammdaten: "verweigert" } } };
    const h = html(standZusatzAus(modell, { minute: Math.floor(Date.UTC(2026, 11, 18, 13, 5) / 60000), an: () => true, jetzt: Math.floor(Date.UTC(2026, 11, 18, 13, 20) / 60000) }));
    expect(h).toContain("Stand 14:05");   // 13:05 UTC = 14:05 à Berlin, le même jour : l'heure seule
    expect(h).toContain('class="pli-quellen"');
    for (const w of ["Wochenplan", "Mitarbeiter", "Signale", "Aufträge", "Stammdaten"]) expect(h).toContain(w);
    for (const k of ["weeks", "geheimCode", "auftraege"]) expect(h).not.toContain(k);
    expect(h).toMatch(/data-quelle="Signale" data-zustand="nicht gelesen"/);
    expect(h).toMatch(/data-quelle="Aufträge" data-zustand="gelesen"/);
    expect(h).toMatch(/data-quelle="Stammdaten" data-zustand="nicht erlaubt"/);
  });
  it("chaque clé des QUELLEN des intérieurs (lesen/innen/**) a son mot", () => {
    const dir = path.join(WURZEL, "src/modules/planspiel1215/lesen/innen");
    const dateien = [...fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => path.join(dir, f)),
      ...fs.readdirSync(path.join(dir, "profil")).filter((f) => f.endsWith(".js")).map((f) => path.join(dir, "profil", f))];
    const keys = new Set();
    for (const d of dateien) for (const m of fs.readFileSync(d, "utf8").matchAll(/QUELLEN[A-Z_]*\s*=\s*Object\.freeze\(\[([^\]]*)\]/g)) for (const k of m[1].matchAll(/"([^"]+)"/g)) keys.add(k[1]);
    expect(keys.size).toBeGreaterThan(30);
    const ohne = [...keys].filter((k) => !QUELLE_WORT[k]);
    expect(ohne).toEqual([]);
    for (const w of Object.values(QUELLE_WORT)) expect(w).toMatch(/^[A-ZÄÖÜ]/);
  });
  it("sans heure de lecture : « nicht gelesen » reste sans heure ; clé AUS, modèle sans sources : rien", () => {
    const m = { stand: { quellen: { weeks: "gelesen" } } };
    expect(html(standZusatzAus(m, { minute: null, an: () => true }))).not.toMatch(/\d\d:\d\d/);
    expect(standZusatzAus(m, { minute: 1, an: () => false })).toBe(null);
    expect(standZusatzAus({ stand: { quellen: {} } }, { an: () => true })).toBe(null);
    expect(standZusatzAus({ stand: {} }, { an: () => true })).toBe(null);
    expect(standZusatzAus(null, { an: () => true })).toBe(null);
  });
});

describe("⑤ le moteur : Zentrale, Quartiere, minute de lecture", () => {
  const bauen = ({ profil = "chefin", an, montageLeser, quellen = null } = {}) => {
    const app = { _innenQ: quellen || {}, _innenMinute: 7 };
    const gerendert = [];
    const wurzelBauen = () => ({ render: (x) => gerendert.push(x), unmount: () => {} });
    const I = innenMotorBauen({ app, profil, heute: "2026-12-18", ansichtLaden: async () => null, an, wurzelBauen, montageLeser });
    return { I, app, gerendert };
  };
  const leser = {
    zentrale: async () => ({ roh: async () => null, schutz: () => null, lesen: () => ({ titel: "Autopilot", stand: { quellen: { ablaufStufen: "gelesen", schutzRegler: "Standard" } } }), gen: null }),
    quartiere: async () => ({ stand: () => null, laufen: () => null, lesen: () => ({ quartiere: [], stand: { quellen: { Wochenplan: "nicht gelesen" } } }) }),
  };
  it("motor + clé Zentrale, Leitung : ap.geld ouvre la Zentrale ; lesen la lit ; clé tombée → « aus »", async () => {
    let schalter = new Set([INNEN_MOTOR_SCHALTER, Z]);
    const an = (k) => schalter.has(k);
    const { I } = bauen({ an, montageLeser: leser });
    expect(I.was("ap.geld")).toEqual({ art: "innen", ref: { domaene: "zentrale", auswahl: "quartier:eingestellt", filter: { element: "ap.geld" } } });
    const r = await I.lesen({ domaene: "zentrale", auswahl: "quartier:eingestellt" });
    expect(r.art).toBe("innen"); expect(r.domaene).toBe("zentrale"); expect(r.auswahl).toBe("quartier:eingestellt");
    schalter = new Set([INNEN_MOTOR_SCHALTER]);
    expect(await I.lesen({ domaene: "zentrale" })).toEqual({ art: "aus", domaene: "zentrale" });
    expect(I.was("ap.geld") && I.was("ap.geld").ref && I.was("ap.geld").ref.domaene).not.toBe("zentrale");
  });
  it("hors Leitung : ap.geld n'ouvre jamais la Zentrale", () => {
    const { I } = bauen({ profil: "einsatzleiter", an: nur(INNEN_MOTOR_SCHALTER, Z), montageLeser: leser });
    const w = I.was("ap.geld");
    expect(!w || !w.ref || w.ref.domaene !== "zentrale").toBe(true);
  });
  it("Quartiere : quartiereDa suit les deux clés, le motor et le profil ; quartiereOeffnen monte la couche", async () => {
    expect(bauen({ profil: "einsatzleiter", an: nur(INNEN_MOTOR_SCHALTER, Q, V2E) }).I.quartiereDa()).toBe(true);
    expect(bauen({ profil: "einsatzleiter", an: nur(Q, V2E) }).I.quartiereDa()).toBe(false);
    expect(bauen({ profil: "einsatzleiter", an: nur(INNEN_MOTOR_SCHALTER, Q) }).I.quartiereDa()).toBe(false);
    expect(bauen({ profil: "mitarbeiter", an: nur(INNEN_MOTOR_SCHALTER, Q, V2E) }).I.quartiereDa()).toBe(false);
    const { I, app, gerendert } = bauen({ profil: "einsatzleiter", an: nur(INNEN_MOTOR_SCHALTER, Q, V2E), montageLeser: leser });
    expect(I.quartiereOeffnen({}, {})).toBe(true);
    expect(app._innenSchicht.props.start).toEqual({ domaene: "quartiere" });
    expect(app._innenSchicht.props.startTitel).toBe("Quartiere");
    expect(gerendert.length).toBe(1);
    const r = await I.lesen({ domaene: "quartiere" });
    expect(r.art).toBe("innen");
    const aus = bauen({ profil: "einsatzleiter", an: nur(INNEN_MOTOR_SCHALTER) });
    expect(aus.I.quartiereOeffnen({}, {})).toBe(false);
    expect(aus.app._innenSchicht).toBeUndefined();
  });
  it("la minute du tampon : celle de la lecture à l'ouverture (Zentrale), sinon celle de l'hôte", async () => {
    const { I, gerendert } = bauen({ an: nur(INNEN_MOTOR_SCHALTER, Z, QU), montageLeser: leser });
    const vor = Math.floor(Date.now() / 60000);
    const r = await I.lesen({ domaene: "zentrale" });
    const nach = Math.floor(Date.now() / 60000);
    I.oeffnen({}, "ap.geld", {});
    const schicht = gerendert[gerendert.length - 1];
    const zusatz = schicht.props.standZusatz(r.modell);
    const h = renderToStaticMarkup(zusatz);
    expect(h).toContain("Stufen der Abläufe");
    expect(h).toContain("Schutzregler");
    expect(h).not.toContain("ablaufStufen");
    const um = (m) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(new Date(m * 60000));
    expect([um(vor), um(nach)].some((t) => h.includes(t))).toBe(true);
  });
});

describe("⑥ la feuille des tampons", () => {
  it("posée avec les tampons seulement : la feuille de la couche n'en a aucune règle (clé AUS = la couche d'hier)", () => {
    expect(SCHICHT_CSS).not.toMatch(/pli-quellen|v2e-/);
    const h = renderToStaticMarkup(standZusatzAus({ stand: { quellen: { weeks: "gelesen" } } }, { minute: 1, an: () => true, jetzt: 1 }));
    expect(h.indexOf("<style>")).toBeGreaterThan(h.indexOf('class="pli-quellen"'));
    expect(standZusatzAus({ stand: { quellen: { weeks: "gelesen" } } }, { minute: 1, an: () => false, jetzt: 1 })).toBe(null);
  });
  it("rem seulement (1px pour le trait), tout sous .ps1215", () => {
    const regeln = QUELLEN_CSS.split("\n").filter((l) => /pli-quellen/.test(l));
    expect(regeln.length).toBeGreaterThanOrEqual(3);
    for (const r of regeln) {
      expect(r.startsWith(".ps1215 ")).toBe(true);
      expect(r.replace(/1px/g, "")).not.toMatch(/\d+px/);
    }
  });
});

describe("⑦ D1 : le catalogue 1217", () => {
  it("la clé : littérale, la même que lesen/katalog1217.js ; seul « an » allume", () => {
    expect(KATALOG_1217_SCHALTER).toBe("planspiel:katalog_1217_1218");
    expect(KATALOG_1217_SCHALTER).toBe(K1217.KATALOG_1217_SCHALTER);
    expect(katalog1217An(nur(KATALOG_1217_SCHALTER))).toBe(true);
    expect(katalog1217An(() => false)).toBe(false);
    expect(katalog1217An(() => { throw new Error("x"); })).toBe(false);
  });
  it("la ville : AN → le 1217 (700) ; AUS → la même référence qu'hier", () => {
    SK.schalterLeserSetzen(() => ({}));
    const heute = quellenFuer({}, { heute: "2026-12-18", karte: {} }).ablaeufe.verteilung;
    SK.schalterLeserSetzen(karte(KATALOG_1217_SCHALTER));
    const an = quellenFuer({}, { heute: "2026-12-18", karte: {} }).ablaeufe.verteilung;
    expect(an).toBe(K1217.KATALOG_1217);
    expect(an).not.toBe(heute);
    expect(an.ablaeufe.length).toBe(700);
    SK.schalterLeserSetzen(() => ({ [KATALOG_1217_SCHALTER]: "AN" }));
    expect(quellenFuer({}, { heute: "2026-12-18", karte: {} }).ablaeufe.verteilung).toBe(heute);
  });
  it("les intérieurs : katalog1217 seulement AN ; AUS : la sortie d'hier", () => {
    const q = { karte: { x: "an" }, leitstand: { weeks: [] } };
    const aus = innenQuellen(q, { an: () => false });
    expect("katalog1217" in aus).toBe(false);
    const an = innenQuellen(q, { an: nur(KATALOG_1217_SCHALTER) });
    expect(an.katalog1217).toBe(true);
    const { katalog1217: _k, ...rest } = an;
    expect(rest).toEqual(aus);
  });
});

describe("⑧ AUS : aucune clé de ce lot", () => {
  it("le moteur seul : ap.geld → son intérieur d'hier ; pas de Quartiere ; aucun lecteur de montage chargé", async () => {
    let geladen = 0;
    const montageLeser = { zentrale: async () => { geladen += 1; return {}; }, quartiere: async () => { geladen += 1; return {}; } };
    const app = { _innenQ: {} };
    const I = innenMotorBauen({ app, profil: "chefin", heute: "2026-12-18", ansichtLaden: async () => null, an: nur(INNEN_MOTOR_SCHALTER), wurzelBauen: () => ({ render() {}, unmount() {} }), montageLeser });
    const w = I.was("ap.geld");
    expect(!w || !w.ref || w.ref.domaene !== "zentrale").toBe(true);
    expect(I.quartiereDa()).toBe(false);
    expect(await I.lesen({ domaene: "zentrale" })).toEqual({ art: "aus", domaene: "zentrale" });
    expect(await I.lesen({ domaene: "quartiere" })).toEqual({ art: "aus", domaene: "quartiere" });
    expect(geladen).toBe(0);
  });
  it("le texte : montagen.js ne lit ni n'écrit en base ; aucun appel serveur neuf dans les fichiers du lot", () => {
    for (const f of ["montagen.js", "montageAnsichten.jsx"]) {
      const s = fs.readFileSync(path.join(HIER, "..", f), "utf8");
      expect(s).not.toMatch(/\.rpc\(|\.from\(|supabase|fetch\(/);
    }
  });
});
