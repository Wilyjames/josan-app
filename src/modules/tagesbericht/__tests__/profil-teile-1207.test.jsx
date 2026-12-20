// ============================================================
//  M3-P2 (07.12) — LOT 2 « PARTIES PARALLÈLES », CÔTÉ CLIENT (clé netz:profil_teile_1206, avec netz:profil_empfang_1206).
//  Données inventées (ids « u-… »), aucun nom réel, aucune donnée de paie. Pas de DOM : react-dom/server, miniHooks.
//   ① clés AUS = la base bdf5f78bde À L'OCTET : la batterie _profil-teile-vorher-batterie.jsx (entrées À PARTIES : formes,
//      filtres, refus, trois rendus) rend les md5 relevés sur l'arbre de la base (UTC et Europe/Berlin : identiques) ; la
//      batterie du lot 1 aussi ; la clé du lot 2 seule (lot 1 AUS) n'allume rien
//   ② clé AN, logique pure : `teile` gardé (charge, formulaire, copie figée), refus nommés, une tâche par partie, la lage
//      d'une étape à parties, le relais par un membre d'une partie, les parties encore ouvertes
//   ③ clé AN, gestes : le moteur de chaînes pose une tâche par partie ; une partie faite sans les autres ne relaie pas ; la
//      dernière relaie ; relais VERS une étape à parties ; « Meine Schritte » d'une partie ; l'étape d'avant à parties
//   ④ constat (b) : profil vide → la tâche chez le porteur de la Leitung (`leitung` du serveur, la personne que le moteur sonne) ;
//      sans porteur → le rôle Geschäftsführung
//   ⑤ écrans : « Teil k von n » ; l'éditeur ajoute, renomme, retire des parties et les envoie au serveur ; AUS : absent
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const TODO = vi.hoisted(() => ({ liste: [], gespeichert: [] }));
vi.mock("../../todo/repository.js", () => ({ todoRepository: {
  uebersicht: async () => ({ todos: TODO.liste }),
  todoSpeichern: async (t) => { TODO.gespeichert.push(t); TODO.liste.push(t); return t; },
} }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { vorherBatterie, md5, KETTE_T, MODELL_T, F, TEILE, T_TEIL1, T_TEIL2, T_ZWEI } from "./_profil-teile-vorher-batterie.jsx";
import { hierBatterie } from "./_profil-hier-batterie.jsx";
import {
  ablaufPruefen, ablaufNutzlast, ablaufKopie, schritteAusFormular, folgeAufgabeEntwurf, folgeAufgabeId, teilAufgabeId,
  folgeNrVonAufgabe, teilNrVonAufgabe, meineFolgeAufgaben, weitergabePruefen, folgeLage, teileOffen, profilEmpfaengerAus, schrittTeile,
} from "../ablauf.js";
import { ablaufGesten, _bancToreSetzen, _bancClientSetzen } from "../ablaufRepository.js";
import { folgeAusfuehren, folgeVorgaengerLesen, _bancEmpfaengerSetzen, _bancProfilSetzen } from "../ablaufKette.js";
import { PROFIL_SCHALTER, TEILE_SCHALTER } from "../profilEmpfang.js";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";

/** Relevés sur l'arbre de la base bdf5f78bde (même batterie, UTC et Europe/Berlin). */
const VORHER = Object.freeze({ kopie: "85fa90278b5edec51d21efa77d4e44a2", nutzlast: "f07859d64d8e9983991f89b99a50906a",
  formular: "484876dbe3c64d4a9000c0b84c0d444a", pruefen: "f5bf586edd91ad8184075ab301c2e4f4", entwurf: "08c961159884002b6c8908da88f89b8a",
  entwurf3: "e60318b5454cd4acabda057f820c19ad", nr: "84d3a026ee4d64a24880d422e02b82ae", meine_tl: "d751713988987e9331980363e24189ce",
  meine_el: "587d7aa13d0f665a0b98f4fc778d61a5", erledigt_vw: "d751713988987e9331980363e24189ce", pruefen_teil: "ce04253e91c6b9546e30d0b4d36df129",
  pruefen_el: "94dffc41fef894264dc67afcb29decc9", lage: "fa25eabc4fe475371256406186699895", meine_html: "92b2fee22b41fade08e95a5ec953027a",
  verwaltung_html: "5fa3a66d127b9cb31fddd311d4e31200", form_html: "3cb3040fa1376006ea84e835ce423108", gesamt: "31c624a42269e75106c0fe7ca9368ef2" });
/** La batterie du lot 1, relevée sur la prod 8de12a0ec2 (profil-empfang-1206.test.jsx). */
const HIER_LOT1 = "4ba71450d619dc514d4796c80e9066e7";

const BASIS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };
const AN1 = { ...BASIS, [PROFIL_SCHALTER]: "an" };
const AN = { ...AN1, [TEILE_SCHALTER]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
/** Le dossier, sa copie figée prise clé AN (les parties gardées). */
const ketteAN = () => ({ ...KETTE_T, kontext: { ...KETTE_T.kontext, folge: ablaufKopie(MODELL_T, F) } });

beforeEach(() => { karte(BASIS); TODO.liste = []; TODO.gespeichert = []; _bancToreSetzen(null); _bancClientSetzen(null); _bancEmpfaengerSetzen(null); _bancProfilSetzen(null); });

describe("① clés AUS = la base d'avant, à l'octet", () => {
  it("la batterie à parties rend les md5 de bdf5f78bde ; celle du lot 1 ceux de la prod", () => {
    const r = vorherBatterie();
    const ist = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, md5(v)]));
    expect({ ...ist, gesamt: md5(r) }).toEqual(VORHER);
    expect(md5(hierBatterie())).toBe(HIER_LOT1);
    console.log(`[P2] md5 client AUS = ${md5(r)} (base bdf5f78bde : ${VORHER.gesamt}) · lot 1 ${md5(hierBatterie())} · TZ=${process.env.TZ || "?"}`);
  });
  it("la clé du lot 2 seule (lot 1 AUS), ou une autre valeur que an = AUS", () => {
    for (const k of [{ ...BASIS, [TEILE_SCHALTER]: "an" }, { ...AN1, [TEILE_SCHALTER]: "aus" }, { ...AN1, [TEILE_SCHALTER]: "AN" }]) {
      karte(k);
      expect(schrittTeile(MODELL_T.schritte[0])).toBeNull();
      expect(ablaufPruefen(MODELL_T, { funktionen: F }).refus).toMatchObject({ code: "unbekanntes_feld", nr: 1 });
      expect(ablaufNutzlast(MODELL_T).schritte[0]).not.toHaveProperty("teile");
      expect(folgeNrVonAufgabe(T_TEIL2)).toBeNull();
    }
    karte({ ...BASIS, [TEILE_SCHALTER]: "an" });
    expect(md5(vorherBatterie())).toBe(VORHER.gesamt);
  });
});

describe("② clé AN : la logique pure", () => {
  beforeEach(() => karte(AN));
  it("`teile` gardé dans la charge, le formulaire et la copie figée ; refus nommés", () => {
    expect(ablaufPruefen(MODELL_T, { funktionen: F })).toEqual({ ok: true });
    expect(ablaufNutzlast(MODELL_T).schritte[0].teile).toEqual(TEILE);
    expect(ablaufNutzlast(MODELL_T).schritte[1]).not.toHaveProperty("teile");
    expect(schritteAusFormular([{ ...MODELL_T.schritte[0], teile: [{ ...TEILE[0], frist_werktage: "3" }, TEILE[1]] }])[0].teile[0].frist_werktage).toBe(3);
    const k = ablaufKopie(MODELL_T, F);
    expect(k.schritte[0].teile).toEqual(TEILE);
    expect(Object.isFrozen(k.schritte[0].teile[0])).toBe(true);
    const falsch = { ein: [TEILE[0]], fuenf: ["verwaltung", "teamleiter", "qm", "lnb", "master"].map((p) => ({ ...TEILE[0], profil: p })),
      doppelt: [TEILE[0], { ...TEILE[1], profil: "verwaltung" }], gf: [TEILE[0], { ...TEILE[1], profil: "chefin" }],
      titel: [TEILE[0], { ...TEILE[1], titel: "" }], frist: [TEILE[0], { ...TEILE[1], frist_werktage: 31 }], feld: [TEILE[0], { ...TEILE[1], link: "x" }] };
    for (const [n, teile] of Object.entries(falsch)) {
      expect(ablaufPruefen({ ...MODELL_T, schritte: [{ ...MODELL_T.schritte[0], teile }] }, { funktionen: F }).refus, n).toMatchObject({ code: "teile", nr: 1 });
    }
    expect(ablaufPruefen({ ...MODELL_T, schritte: [{ ...MODELL_T.schritte[0], profil: "qm" }] }, { funktionen: F }).refus).toMatchObject({ code: "teile" });
  });
  it("une tâche par partie (id, titre, frist, profil) ; sans `teil` la tâche d'avant", () => {
    const k = ketteAN();
    const t = folgeAufgabeEntwurf({ kette: k, nr: 1, empfaengerId: null, heute: "2026-12-07", rolle: "teamleiter", teil: 2 });
    expect(t).toMatchObject({ id: teilAufgabeId(k.id, 1, 2), titel: "Team informieren", besitzerId: null, besitzerRolle: "teamleiter",
      deadline: "2026-12-09", beschreibung: "Urlaub (Teile) · 1/3 · Teil 2/2" });
    expect(folgeAufgabeEntwurf({ kette: k, nr: 1, empfaengerId: "u", heute: "2026-12-07", teil: 3 })).toBeNull();
    expect(folgeAufgabeEntwurf({ kette: k, nr: 2, empfaengerId: "u-el", heute: "2026-12-07" })).toMatchObject({ id: folgeAufgabeId(k.id, 2), beschreibung: "Urlaub (Teile) · 2/3" });
    expect(folgeNrVonAufgabe(T_TEIL2)).toBe(1);
    expect(teilNrVonAufgabe(T_TEIL2)).toBe(2);
    expect(teilNrVonAufgabe(T_ZWEI)).toBeNull();
  });
  it("Meine Schritte, relais, lage : l'étape est faite quand TOUTES ses parties le sont", () => {
    const k = ketteAN();
    const todos = [{ ...T_TEIL1 }, { ...T_TEIL2 }];
    expect(meineFolgeAufgaben(todos, "u-tl", ["teamleiter"]).map((t) => t.id)).toEqual([T_TEIL2.id]);
    expect(meineFolgeAufgaben(todos, "u-ks", ["kraftstoff"])).toEqual([]);
    expect(weitergabePruefen({ kette: k, aufgabe: T_TEIL2, kontoId: "u-tl", rollen: ["teamleiter"] })).toMatchObject({ nr: 1, teil: 2, naechster: { nr: 2 } });
    expect(weitergabePruefen({ kette: k, aufgabe: T_TEIL2, kontoId: "u-ks", rollen: ["kraftstoff"] }).refus.code).toBe("nicht_dein_schritt");
    expect(weitergabePruefen({ kette: k, aufgabe: { ...T_TEIL2, id: teilAufgabeId(k.id, 1, 3) }, kontoId: "u-tl", rollen: ["teamleiter"] }).refus.code).toBe("nicht_dein_schritt");
    expect(teileOffen(k, 1, todos)).toEqual([2]);
    expect(teileOffen(k, 1, todos, T_TEIL2.id)).toEqual([]);
    let lage = folgeLage(k, todos);
    expect(lage.map((z) => z.stand)).toEqual(["offen", "spaeter", "spaeter"]);
    expect(lage[0].teile.map((x) => x.stand)).toEqual(["erledigt", "offen"]);
    lage = folgeLage(k, [{ ...T_TEIL1 }, { ...T_TEIL2, status: "erledigt" }]);
    expect(lage.map((z) => z.stand)).toEqual(["erledigt", "wartet", "spaeter"]);
    expect(lage[1]).not.toHaveProperty("teile");
  });
});

describe("③ clé AN : les gestes", () => {
  beforeEach(() => karte(AN));
  const tore = (k, todos, eingetragen = 2) => {
    const status = []; const rpc = [];
    _bancToreSetzen({ ketten: { holen: async () => k }, todos: {
      uebersicht: async () => ({ todos }),
      todoStatus: async (a) => { status.push(a); const x = todos.find((y) => y.id === a.id); if (x) { x.status = a.status; x.erledigtAm = "2026-12-07T10:00:00.000Z"; } return x; },
      todoSpeichern: async (a) => { todos.push(a); return a; } } });
    _bancClientSetzen({ rpc: async (n, p) => { rpc.push([n, p]); return { data: { eingetragen }, error: null }; } });
    return { status, rpc };
  };
  const ich = { kontoId: "u-tl", name: "Person TL", drole: "teamleiter" };

  it("le moteur de chaînes pose une tâche PAR PARTIE (profil vide : la Leitung) ; rejouer ne double rien", async () => {
    const k = ketteAN();
    _bancProfilSetzen(async (p) => (p === "teamleiter" ? { profil: p, anzahl: 0, besetzt: false, leitung: "00000000-0000-4000-8000-000011110004" } : { profil: p, anzahl: 1, besetzt: true }));
    _bancEmpfaengerSetzen(async () => { throw new Error("pas de porteur pour une étape à parties"); });
    const r = await folgeAusfuehren(k, "folge_1", { person: "Person GF", drole: "chefin", heute: "2026-12-07" });
    expect(r).toMatchObject({ ok: true, ergebnis: { aufgabe: teilAufgabeId(k.id, 1, 1) } });
    expect(TODO.gespeichert.map((t) => [t.id, t.besitzerId, t.besitzerRolle, t.deadline])).toEqual([
      [teilAufgabeId(k.id, 1, 1), null, "verwaltung", "2026-12-08"],
      [teilAufgabeId(k.id, 1, 2), "00000000-0000-4000-8000-000011110004", null, "2026-12-09"]]);
    const r2 = await folgeAusfuehren(k, "folge_1", { person: "Person GF", drole: "chefin", heute: "2026-12-07" });
    expect(r2.ergebnis.schonDa).toBe(true);
    expect(TODO.gespeichert).toHaveLength(2);
  });
  it("lecture d'un profil tombée : aucune partie écrite", async () => {
    const k = ketteAN();
    _bancProfilSetzen(async (p) => (p === "teamleiter" ? { fehler: "x" } : { profil: p, anzahl: 1 }));
    const r = await folgeAusfuehren(k, "folge_1", { person: "Person GF", drole: "chefin", heute: "2026-12-07" });
    expect(r).toMatchObject({ ok: false, fehler: { code: "empfaenger_ungelesen" } });
    expect(TODO.gespeichert).toEqual([]);
  });
  it("une partie faite, l'autre ouverte : pas de relais ; la dernière relaie (depuis SA tâche) et le serveur l'inscrit", async () => {
    const k = ketteAN();
    const todos = [{ ...T_TEIL1, status: "zugewiesen" }, { ...T_TEIL2 }];
    const { rpc } = tore(k, todos);
    _bancEmpfaengerSetzen(async (f) => ({ funktion_id: f, besetzt: true, empfaenger: ["u-el"] }));
    const a = await ablaufGesten.weitergeben({ aufgabeId: T_TEIL2.id, ich, heute: "2026-12-07" });
    expect(a).toMatchObject({ erledigt: T_TEIL2.id, weitergegeben: null, wartetAufTeile: [1] });
    expect(todos).toHaveLength(2);
    expect(rpc).toEqual([]);
    const b = await ablaufGesten.weitergeben({ aufgabeId: T_TEIL1.id, ich: { kontoId: "u-vw", name: "Person VW", drole: "verwaltung" }, heute: "2026-12-07" });
    expect(b).toMatchObject({ erledigt: T_TEIL1.id, weitergegeben: folgeAufgabeId(k.id, 2), eingetragen: true });
    expect(todos.find((t) => t.id === folgeAufgabeId(k.id, 2))).toMatchObject({ besitzerId: "u-el", abhaengigVon: T_TEIL1.id });
    expect(rpc[0][1]).toMatchObject({ p_kette_id: k.id, p_nr: 1 });
  });
  it("relais VERS une étape à parties : une tâche par partie, tous les destinataires lus avant d'écrire", async () => {
    const k = ketteAN();
    const todos = [{ ...T_TEIL1 }, { ...T_TEIL2, status: "erledigt" }, { ...T_ZWEI }];
    tore(k, todos, 3);
    const gelesen = [];
    _bancProfilSetzen(async (p) => { gelesen.push(p); return { profil: p, anzahl: 2, besetzt: true }; });
    const r = await ablaufGesten.weitergeben({ aufgabeId: T_ZWEI.id, ich: { kontoId: "u-el", name: "Person EL", drole: "einsatzleiter" }, heute: "2026-12-07" });
    expect(r).toMatchObject({ erledigt: T_ZWEI.id, weitergegeben: teilAufgabeId(k.id, 3, 1), eingetragen: true });
    expect(gelesen).toEqual(["lnb", "projektmanager"]);
    expect(todos.filter((t) => /:folge_3:teil_/.test(t.id)).map((t) => [t.id, t.besitzerRolle, t.abhaengigVon])).toEqual([
      [teilAufgabeId(k.id, 3, 1), "lnb", T_ZWEI.id], [teilAufgabeId(k.id, 3, 2), "projektmanager", T_ZWEI.id]]);
    // l'étape d'avant à parties : faite seulement quand toutes le sont
    expect(await folgeVorgaengerLesen(k, { nr: 2 }, { todos })).toBe(true);
    expect(await folgeVorgaengerLesen(k, { nr: 2 }, { todos: [{ ...T_TEIL1 }, { ...T_TEIL2 }] })).toBe(false);
    expect(await folgeVorgaengerLesen(k, { nr: 4 }, { todos })).toBe(false);
  });
  it("Meine Schritte : la partie, ce qui reste ouvert ; le bouton de relais seulement pour la dernière partie", async () => {
    const k = ketteAN();
    const todos = [{ ...T_TEIL1, status: "zugewiesen" }, { ...T_TEIL2 }];
    tore(k, todos);
    const m = await ablaufGesten.meine({ kontoId: "u-tl", rollen: ["teamleiter"], heute: "2026-12-07" });
    expect(m.schritte).toHaveLength(1);
    expect(m.schritte[0]).toMatchObject({ nr: 1, naechster: null, teil: { k: 2, anzahl: 2, profil: "teamleiter", titel: "Team informieren" }, wartetAufTeile: [1] });
    todos[0].status = "erledigt";
    const m2 = await ablaufGesten.meine({ kontoId: "u-tl", rollen: ["teamleiter"], heute: "2026-12-07" });
    expect(m2.schritte[0].naechster).toMatchObject({ nr: 2 });
    expect(m2.schritte[0]).not.toHaveProperty("wartetAufTeile");
  });
});

describe("④ constat (b) : profil vide → la MÊME personne que la cloche", () => {
  it("`leitung` du serveur → la tâche à cette personne ; sans porteur → le rôle Geschäftsführung ; lot 1 seul AN aussi", async () => {
    const L = "00000000-0000-4000-8000-000011110004";
    for (const k of [AN1, AN]) {
      karte(k);
      expect(profilEmpfaengerAus({ profil: "qm", anzahl: 0, besetzt: false, leitung: L }, "qm")).toEqual({ id: L, ohneMitglied: true });
      expect(profilEmpfaengerAus({ profil: "qm", anzahl: 0, besetzt: false, leitung: null }, "qm")).toEqual({ rolle: "chefin", ohneMitglied: true });
      expect(profilEmpfaengerAus({ profil: "qm", anzahl: 0, besetzt: false, leitung: "kein-uuid" }, "qm")).toEqual({ rolle: "chefin", ohneMitglied: true });
      expect(profilEmpfaengerAus({ profil: "qm", anzahl: 3, besetzt: true, leitung: L }, "qm")).toEqual({ rolle: "qm" });
    }
    // le geste du lot 1 (étape suivante à profil vide) : la tâche chez le porteur de la Leitung
    karte(AN1);
    const k = { ...KETTE_T, kontext: { ...KETTE_T.kontext, folge: ablaufKopie({ ...MODELL_T, schritte: [{ ...MODELL_T.schritte[1], nr: 1 }, { nr: 2, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 1, profil: "qm" }] }, F) } };
    const t1 = { id: folgeAufgabeId(k.id, 1), status: "zugewiesen", refTabelle: "ketten", refId: k.id, besitzerId: "u-el" };
    const todos = [t1];
    _bancToreSetzen({ ketten: { holen: async () => k }, todos: { uebersicht: async () => ({ todos }), todoStatus: async (a) => { t1.status = a.status; return t1; }, todoSpeichern: async (a) => { todos.push(a); return a; } } });
    _bancClientSetzen({ rpc: async () => ({ data: { eingetragen: 2 }, error: null }) });
    _bancProfilSetzen(async (p) => ({ profil: p, anzahl: 0, besetzt: false, leitung: L }));
    const r = await ablaufGesten.weitergeben({ aufgabeId: t1.id, ich: { kontoId: "u-el", drole: "einsatzleiter" }, heute: "2026-12-07" });
    expect(r).toMatchObject({ weitergegeben: folgeAufgabeId(k.id, 2) });
    expect(todos[1]).toMatchObject({ besitzerId: L, besitzerRolle: null });
  });
});

describe("⑤ les écrans", async () => {
  it("« Teil k von n » et ce qui reste ouvert ; AUS : absent", () => {
    const k = ketteAN();
    const start = [{ aufgabe: T_TEIL2, nr: 1, anzahl: 3, name: "Urlaub (Teile)", schritt: k.kontext.folge.schritte[0], naechster: null,
      teil: { k: 2, anzahl: 2, profil: "teamleiter", titel: "Team informieren" }, wartetAufTeile: [1] }];
    const html = () => renderToStaticMarkup(createElement(MeineAblaufSchritte, { heute: "2026-12-07", ich: { kontoId: "u-tl", drole: "teamleiter" }, gesten: { meine: async () => ({ schritte: [] }) }, start }));
    karte(AN1);
    expect(html()).not.toContain("data-teil");
    karte(AN);
    expect(html()).toContain('data-teil="2"');
    expect(html()).toContain("Team informieren");
    expect(html()).toContain("weitere Teile noch offen");
    expect(html()).not.toContain('data-geste="weitergeben"');
  });

  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const sk = await import("../../../lib/schalterKarte.js");
  const { default: Verwaltung } = await import("../components/AblaufVerwaltung.jsx");
  beforeEach(() => { zuruecksetzen(); });

  it("l'éditeur : ajouter, renommer, retirer des parties ; elles partent au serveur ; AUS : absent", async () => {
    for (const k of [AN1, AN]) {
      zuruecksetzen();
      sk.schalterLeserSetzen(() => k);
      const an = k === AN;
      const repo = { lesen: vi.fn(async () => []), schreiben: vi.fn(async (m) => ({ ...m, version: 1 })) };
      const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
      const gesten = { liste: vi.fn(async () => ({ ketten: [] })) };
      const e = <Verwaltung heute="2026-12-07" ich={{ kontoId: "u-gf", name: "Person GF", drole: "chefin" }} repo={repo} stamm={stamm} gesten={gesten} netz={false} leitstand={false} qe={false} />;
      let b = await rendern(e, R);
      finden(b, "type", "button").find((x) => text(x) === "Neuer Ablauf").props.onClick();
      b = await rendern(e, R);
      expect(finden(b, "data-geste", "teil-dazu"), String(an)).toHaveLength(an ? 1 : 0);
      if (!an) continue;
      const wahl = async (name, wert) => {
        globalThis.document = { addEventListener() {}, removeEventListener() {} };
        finden(b, "name", name)[0].props.onClick();
        b = await rendern(e, R);
        finden(b, "data-wert", wert)[0].props.onClick();
        b = await rendern(e, R);
        delete globalThis.document;
      };
      finden(b, "name", "name")[0].props.onChange({ target: { value: "Urlaub Banc" } });
      finden(b, "name", "titel-1")[0].props.onChange({ target: { value: "Antrag bearbeiten" } });
      b = await rendern(e, R);
      await wahl("funktion-1", "verwaltung");
      await wahl("profil-1", "verwaltung");
      // « In parallele Teile aufteilen » : deux parties, la première reprend le profil de l'étape ; le choix d'étape disparaît
      expect(text(finden(b, "data-geste", "teil-dazu")[0])).toBe("In parallele Teile aufteilen");
      finden(b, "data-geste", "teil-dazu")[0].props.onClick();
      b = await rendern(e, R);
      expect(finden(b, "name", "profil-1")).toHaveLength(0);
      expect(finden(b, "data-teil", 1)).toHaveLength(1);
      expect(finden(b, "data-teil", 2)).toHaveLength(1);
      await wahl("teil-profil-1-2", "teamleiter");
      // ajouter une troisième, la renommer, puis la retirer
      finden(b, "data-geste", "teil-dazu")[0].props.onClick();
      b = await rendern(e, R);
      expect(finden(b, "data-teil", 3)).toHaveLength(1);
      finden(b, "name", "teil-titel-1-3")[0].props.onChange({ target: { value: "Dritter Teil" } });
      b = await rendern(e, R);
      expect(finden(b, "name", "teil-titel-1-3")[0].props.value).toBe("Dritter Teil");
      finden(b, "data-geste", "teil-weg")[2].props.onClick();
      b = await rendern(e, R);
      expect(finden(b, "data-teil", 3)).toHaveLength(0);
      finden(b, "name", "teil-titel-1-1")[0].props.onChange({ target: { value: "Antrag prüfen" } });
      finden(b, "name", "teil-titel-1-2")[0].props.onChange({ target: { value: "Team informieren" } });
      finden(b, "name", "teil-frist-1-2")[0].props.onChange({ target: { value: "2" } });
      b = await rendern(e, R);
      await finden(b, "data-geste", "speichern")[0].props.onClick();
      expect(repo.schreiben).toHaveBeenCalledTimes(1);
      const s1 = repo.schreiben.mock.calls[0][0].schritte[0];
      expect(s1).not.toHaveProperty("profil");
      expect(s1.teile).toEqual([{ profil: "verwaltung", titel: "Antrag prüfen", frist_werktage: 2 }, { profil: "teamleiter", titel: "Team informieren", frist_werktage: 2 }]);
    }
  });
});
