// ============================================================
//  TAGESBERICHT · HOTFIX 27.11 « Aufgaben bearbeiten » (Lesen › personne → Stamm filtré) — clé tagesbericht:design.
//  ① PersonLeser : le bouton « Aufgaben bearbeiten » n'existe que si TagesberichteTeam le pose (onAufgaben) et sous la clé
//    design ; il rend le profil lu. Sans onAufgaben, ou clé AUS : aucun bouton.
//  ② StammEditor fokus : l'onglet « Aufgaben » d'emblée, la ligne de la personne (ses Funktionen, haupt / vertretung),
//    le choix de Funktion limité aux siennes ; « Aufgabe anlegen » part pour SA fonction, gültig ab = aujourd'hui (Berlin) ;
//    « ‹ Zurück zum Bericht » appelle onZurueck ; « Alle Funktionen » lève le filtre.
//  ③ sans fokus : le rendu d'hier (aucune ligne de focus, toutes les Funktionen).
//  Aucune personne réelle : comptes et adresses inventés.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const H = vi.hoisted(() => ({ slots: [], i: 0 }));
vi.mock("react", async (orig) => {
  const m = await orig();
  const useState = (init) => {
    const i = H.i++;
    if (!(i in H.slots)) H.slots[i] = typeof init === "function" ? init() : init;
    return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }];
  };
  const useMemo = (fn) => fn();
  const useEffect = () => {};   // appel direct de PersonLeser (hors rendu) : aucun abonnement
  const useId = () => "gfa";
  return { ...m, default: { ...m.default, useState, useMemo, useEffect, useId }, useState, useMemo, useEffect, useId };
});
const S = vi.hoisted(() => ({ design: true }));
const D = vi.hoisted(() => ({ hook: null, gesendet: [] }));
vi.mock("../hooks.js", () => ({ useStamm: () => D.hook, useSchwaerzen: () => ({ schwaerzen: () => {} }) }));
vi.mock("../repository.js", async (orig) => {
  const echt = await orig();
  return { tagesberichtRepository: { stammSchreiben: async (ops) => { D.gesendet.push(ops); return { angewendet: ops.length }; } }, rangOp: echt.rangOp, geteiltOp: echt.geteiltOp };
});
vi.mock("../schalter.js", async (orig) => ({ ...(await orig()), tagesberichtDesignAn: () => S.design, tagesberichtDatenschutzAn: () => false,
  tagesberichtVertretungAn: () => false, tagesberichtFristenAn: () => false }));
vi.mock("../components/MeinTagesbericht.jsx", () => ({ default: function MeinTagesbericht() { return null; } }));

import StammEditor, { FOKUS_SATZ } from "../components/StammEditor.jsx";
import PersonLeser from "../components/PersonLeser.jsx";
import { fokusFunktionen } from "../stammOps.js";

const A = "00000000-0000-4000-8000-0000000000a1", B = "00000000-0000-4000-8000-0000000000b2", C = "00000000-0000-4000-8000-0000000000c3";
const STAMM = {
  einstellungen: { standardzeit: { von: "08:00", bis: "16:30" } },
  funktionen: [{ id: "dispo", name: "Disposition", position: 0, archiviert: false }, { id: "qm", name: "Qualitätsmanagement", position: 1, archiviert: false },
    { id: "kasse", name: "Kasse", position: 2, archiviert: false }],
  themen: [
    { id: "10000000-0000-4000-8000-000000000001", funktion_id: "dispo", titel: "Tourenplanung", position: 0, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "10000000-0000-4000-8000-000000000002", funktion_id: "qm", titel: "Audit vorbereiten", position: 0, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "10000000-0000-4000-8000-000000000003", funktion_id: "kasse", titel: "Kassenbuch", position: 0, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
  ],
  zuordnungen: [
    { id: "20000000-0000-4000-8000-000000000001", profil_id: A, funktion_id: "dispo", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "20000000-0000-4000-8000-000000000002", profil_id: B, funktion_id: "dispo", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "20000000-0000-4000-8000-000000000003", profil_id: B, funktion_id: "qm", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    // passées ou archivées : jamais dans le focus
    { id: "20000000-0000-4000-8000-000000000004", profil_id: B, funktion_id: "kasse", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-06-30", archiviert: false },
    { id: "20000000-0000-4000-8000-000000000005", profil_id: C, funktion_id: "kasse", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: true },
  ],
  personen: [],
  signale: [],
};
const KONTEN = [{ profil_id: A, name: "Anna", aktiv: true }, { profil_id: B, name: "Ben", aktiv: true }, { profil_id: C, name: "Clara", aktiv: true }];

function montieren(props) {
  H.slots = [];
  let baum = null;
  const rendern = () => { H.i = 0; baum = StammEditor({ konten: KONTEN, ...props }); return baum; };
  rendern();
  const alle = () => { const out = []; const lauf = (n) => { if (Array.isArray(n)) return n.forEach(lauf); if (!n || typeof n !== "object" || !n.props) return; out.push(n); lauf(n.props.children); }; lauf(baum); return out; };
  const finde = (pred, was) => { const e = alle().find(pred); if (!e) throw new Error(`introuvable : ${was}`); return e; };
  return {
    html: () => renderToStaticMarkup(baum),
    hat: (aktion) => alle().some((e) => e.type === "button" && e.props["data-aktion"] === aktion),
    setze: (name, wert) => { const e = finde((x) => x.props && x.props.name === name, name); e.props.onChange({ target: { value: wert } }); rendern(); },
    klick: (aktion) => { finde((e) => e.type === "button" && e.props["data-aktion"] === aktion, aktion).props.onClick(); rendern(); },
    async speichern() { await finde((e) => e.type === "button" && e.props["data-aktion"] === "speichern", "speichern").props.onClick(); rendern(); },
    funktionOptionen: () => { const w = finde((x) => x.props && x.props.name === "aufgabenFunktion", "aufgabenFunktion");
      return [].concat(w.props.children).map((o) => o.props.value); },
  };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-27T22:30:00Z"));   // 23:30 à Berlin : « heute » = le 27.11 (pas le jour UTC suivant)
  D.hook = { data: STAMM, isLoading: false, error: null, refetch: () => {} };
  D.gesendet = [];
  S.design = true;
});
afterEach(() => { vi.useRealTimers(); });

describe("① PersonLeser · « Aufgaben bearbeiten »", () => {
  const PERSONEN = [{ profil_id: A, email: "anna@demo.invalid" }, { profil_id: B, email: "ben@demo.invalid" }];
  it("posé par l'équipe et sous la clé design : le bouton rend le profil lu", () => {
    const erhalten = [];
    const html = renderToStaticMarkup(<PersonLeser profil={B} personen={PERSONEN} namen={{ [B]: "Ben" }} onAufgaben={(id) => erhalten.push(id)} />);
    expect(html).toContain('data-anker="tagesbericht.leser.aufgaben"');
    expect(html).toContain(">Aufgaben bearbeiten<");
    H.i = 0;
    const baum = PersonLeser({ profil: B, personen: PERSONEN, namen: { [B]: "Ben" }, onAufgaben: (id) => erhalten.push(id) });
    const knopf = []; const lauf = (n) => { if (Array.isArray(n)) return n.forEach(lauf); if (!n || typeof n !== "object" || !n.props) return;
      if (n.props["data-anker"] === "tagesbericht.leser.aufgaben") knopf.push(n); lauf(n.props.children); };
    lauf(baum);
    knopf[0].props.onClick();
    expect(erhalten).toEqual([B]);
  });
  it("sans onAufgaben, ou clé design AUS : aucun bouton", () => {
    expect(renderToStaticMarkup(<PersonLeser profil={B} personen={PERSONEN} />)).not.toContain("tagesbericht.leser.aufgaben");
    S.design = false;
    expect(renderToStaticMarkup(<PersonLeser profil={B} personen={PERSONEN} onAufgaben={() => {}} />)).not.toContain("tagesbericht.leser.aufgaben");
  });
});

describe("② StammEditor fokus · les Aufgaben d'une personne", () => {
  it("fokusFunktionen : les Funktionen d'aujourd'hui ou plus tard, haupt l'emporte, sans passé ni archive", () => {
    expect(fokusFunktionen(STAMM, B, "2026-11-27")).toEqual([{ funktion_id: "dispo", art: "vertretung" }, { funktion_id: "qm", art: "haupt" }]);
    expect(fokusFunktionen(STAMM, C, "2026-11-27")).toEqual([]);
  });
  it("l'onglet Aufgaben d'emblée, la ligne de la personne, le choix limité à ses Funktionen", () => {
    const m = montieren({ fokus: { profil_id: B, name: "Ben" }, onZurueck: () => {} });
    const html = m.html();
    expect(html).toContain('data-anker="tagesbericht.stamm.fokus"');
    expect(html).toContain("Aufgaben von <strong>Ben</strong>");
    expect(html).toContain("Funktionen: Disposition (Vertretung) · Qualitätsmanagement (Haupt)");
    expect(html).toContain(FOKUS_SATZ);
    expect(m.funktionOptionen()).toEqual(["dispo", "qm"]);
    expect(html).toContain("Tourenplanung");
    expect(html).not.toContain("Kassenbuch");
  });
  it("« Aufgabe anlegen » part pour SA fonction, gültig ab = aujourd'hui à Berlin ; la RPC d'hier", async () => {
    const m = montieren({ fokus: { profil_id: B, name: "Ben" } });
    m.setze("aufgabenFunktion", "qm");
    m.setze("neueAufgabe.titel", "Prüfbericht ablegen");
    m.klick("tanlegen");
    await m.speichern();
    expect(D.gesendet).toHaveLength(1);
    expect(D.gesendet[0]).toEqual([expect.objectContaining({ art: "thema", funktion_id: "qm", titel: "Prüfbericht ablegen", gueltig_ab: "2026-11-27", gueltig_bis: null, archiviert: false, position: 1 })]);
  });
  it("« Umbenennen ab Datum » (Vorgabe heute) : l'ancienne finit hier, la neuve commence aujourd'hui", async () => {
    const m = montieren({ fokus: { profil_id: B, name: "Ben" } });
    m.setze("ttitel.10000000-0000-4000-8000-000000000001", "Tourenplanung und Rückmeldung");
    m.klick("tumbenennen.10000000-0000-4000-8000-000000000001");
    await m.speichern();
    const [alt, neu] = D.gesendet[0];
    expect(alt).toEqual(expect.objectContaining({ id: "10000000-0000-4000-8000-000000000001", titel: "Tourenplanung", gueltig_bis: "2026-11-26" }));
    expect(neu).toEqual(expect.objectContaining({ funktion_id: "dispo", titel: "Tourenplanung und Rückmeldung", gueltig_ab: "2026-11-27" }));
  });
  it("« ‹ Zurück zum Bericht » appelle onZurueck ; « Alle Funktionen » lève le filtre", () => {
    let zurueck = 0;
    const m = montieren({ fokus: { profil_id: B, name: "Ben" }, onZurueck: () => { zurueck += 1; } });
    m.klick("fokus-zurueck");
    expect(zurueck).toBe(1);
    m.klick("fokus-aus");
    expect(m.html()).not.toContain("tagesbericht.stamm.fokus");
    expect(m.funktionOptionen()).toEqual(["dispo", "qm", "kasse"]);
  });
});

describe("③ sans fokus : l'écran d'hier", () => {
  it("Funktionen d'abord, aucune ligne de focus, toutes les Funktionen aux Aufgaben", () => {
    const m = montieren({});
    expect(m.html()).not.toContain("tagesbericht.stamm.fokus");
    expect(m.hat("fanlegen")).toBe(true);
  });
});
