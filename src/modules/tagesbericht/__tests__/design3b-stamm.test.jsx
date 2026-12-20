// ============================================================
//  TAGESBERICHT · DESIGN 3b (planches TB.2 « Team · Stamm », clé tagesbericht:design) — M8, 26.11.2026.
//  ① CLÉ AUS = LE RENDU D'HIER, MÊMES OCTETS : chaque onglet du Stamm (Funktionen, Aufgaben, Zuordnungen, Funktion
//    übergeben, Personen, Einstellungen) et « Was sich ändert » ouvert, sous des cartes où la clé design est ABSENTE,
//    « aus », d'une autre valeur, ou « an » SANS le module. Les empreintes sha256 ont été prises par CE banc sur
//    df25e5eebc (base du lot, avant lui), mêmes doubles, même date figée.
//  ② CLÉ AN : l'en-tête « Stammdaten Tagesbericht » et sa phrase, en tête de la section (avant les onglets) ; rien d'autre
//    ne change dans le balisage (le reste est de la feuille, banc design3b-ecrans).
//  Aucune personne réelle : comptes et adresses inventés.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { appendFileSync } from "node:fs";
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
  return { ...m, default: { ...m.default, useState, useMemo }, useState, useMemo };
});
const D = vi.hoisted(() => ({ hook: null }));
vi.mock("../hooks.js", () => ({ useStamm: () => D.hook }));
vi.mock("../repository.js", async (orig) => {
  const echt = await orig();
  return { tagesberichtRepository: { stammSchreiben: async (ops) => ({ angewendet: ops.length }) }, rangOp: echt.rangOp, geteiltOp: echt.geteiltOp };
});

import * as SE from "../components/StammEditor.jsx";   // espace de noms : le banc se mesure aussi sur la base (sans ces exports)
const StammEditor = SE.default, STAMM_TITEL = SE.STAMM_TITEL, STAMM_SATZ = SE.STAMM_SATZ;
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const A = "00000000-0000-4000-8000-0000000000a1", B = "00000000-0000-4000-8000-0000000000b2", C = "00000000-0000-4000-8000-0000000000c3";
const STAMM = {
  einstellungen: { standardzeit: { von: "08:00", bis: "16:30" } },
  funktionen: [{ id: "dispo", name: "Disposition", position: 0, archiviert: false }, { id: "qm", name: "Qualitätsmanagement", position: 1, archiviert: false, geteilt: true },
    { id: "fuhr", name: "Fuhrpark", position: 2, archiviert: true }],
  themen: [
    { id: "10000000-0000-4000-8000-000000000001", funktion_id: "dispo", titel: "Tourenplanung", position: 0, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "10000000-0000-4000-8000-000000000002", funktion_id: "dispo", titel: "Fahrzeugeinsatz", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "10000000-0000-4000-8000-000000000003", funktion_id: "dispo", titel: "Telefonliste", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: "2026-05-31", archiviert: true },
  ],
  zuordnungen: [
    { id: "20000000-0000-4000-8000-000000000001", profil_id: A, email: "anna@demo.invalid", funktion_id: "dispo", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "20000000-0000-4000-8000-000000000002", profil_id: B, email: "ben@demo.invalid", funktion_id: "dispo", art: "vertretung", rang: 1, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "20000000-0000-4000-8000-000000000003", profil_id: C, email: "clara@demo.invalid", funktion_id: "qm", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-02-28", archiviert: false },
  ],
  personen: [{ profil_id: A, std_von: "08:00", std_bis: "16:30", farbe: "saphir" }],
  signale: [],
};
const KONTEN = [{ profil_id: A, name: "Anna", aktiv: true }, { profil_id: B, name: "Ben", aktiv: true }, { profil_id: C, name: "Clara", aktiv: true }];

function montieren() {
  H.slots = [];
  let baum = null;
  const rendern = () => { H.i = 0; baum = StammEditor({ konten: KONTEN }); return baum; };
  rendern();
  const alle = () => { const out = []; const lauf = (n) => { if (Array.isArray(n)) return n.forEach(lauf); if (!n || typeof n !== "object" || !n.props) return; out.push(n); lauf(n.props.children); }; lauf(baum); return out; };
  const finde = (pred, was) => { const e = alle().find(pred); if (!e) throw new Error(`introuvable : ${was}`); return e; };
  return {
    html: () => renderToStaticMarkup(baum),
    reiter: (k) => { finde((e) => e.props["data-reiter"] === k, k).props.onClick(); rendern(); },
    klick: (aktion) => { finde((e) => e.type === "button" && e.props["data-aktion"] === aktion, aktion).props.onClick(); rendern(); },
  };
}

const M = "tagesbericht:modul", DS = "tagesbericht:design", V = "tagesbericht:vertretung";
const KARTEN_AUS = {
  "ohne Karte": undefined,
  "Modul": { [M]: "an" },
  "Modul + Vertretung, design aus": { [M]: "an", [V]: "an", [DS]: "aus" },
  "Modul + Vertretung, design autre valeur": { [M]: "an", [V]: "an", [DS]: "ja" },
  "design an ohne Modul": { [V]: "an", [DS]: "an" },
};
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const FAELLE = {
  funktionen: (m) => m,
  aufgaben: (m) => { m.reiter("aufgaben"); return m; },
  zuordnungen: (m) => { m.reiter("zuordnungen"); return m; },
  uebergabe: (m) => { m.reiter("uebergabe"); return m; },
  personen: (m) => { m.reiter("personen"); return m; },
  einstellungen: (m) => { m.reiter("einstellungen"); return m; },
  "was sich ändert": (m) => { m.klick("frunter.dispo"); return m; },
};
// Les empreintes de df25e5eebc (avant le lot), les mêmes pour toutes les cartes AUS (la clé design n'y agit pas).
const EMPREINTE = {
  funktionen: "c42d40b9fbf7ea9bac90478e64dbb40abc567b38a9993dc02e13fa5b26fdaae4",
  aufgaben: "00df944b5742d6f82e6a342212a9f7387041a937bdcbc9f17d37acfbb81990b2",
  zuordnungen: "9426630a058e089f4d674d242a4c0b245b0e6c39e41add56e54bbcf9ee9f036b",
  uebergabe: "6b0b6f6dd5023d7b98cf8829f8a1188aa18906ecbe0f219e6efe985cb60c6c25",
  personen: "26736a9db92d5e8cf51a394d38719cf31c6a016ceaa222e0049254a277185675",
  einstellungen: "00ad0ba81e26856ac53d44078f015511f4e1c6492821514c83a361e7401c5c89",
  "was sich ändert": "c11f66f79ae949344d97ffb0e4f857f468dfd32384b43dea661a4f9049d270d2",
};

// Le rendu design AN de df25e5eebc (même carte : modul, vertretung, design), par onglet.
const EMPREINTE_AN = {
  funktionen: "4879a0d66e59e29707d9541ca87227f718c978407d4ff0aa5d0da6ef8cbda415",
  aufgaben: "94394fe07291addc2d0c14db80231bb00d81047d41318e8bee53faceba40ba7a",
  zuordnungen: "5fa93fb65312d89e8aa716c632adfb889a763285a6c6dfc37e16289b6a793d47",
  uebergabe: "6b0b6f6dd5023d7b98cf8829f8a1188aa18906ecbe0f219e6efe985cb60c6c25",
  personen: "26736a9db92d5e8cf51a394d38719cf31c6a016ceaa222e0049254a277185675",
  einstellungen: "00ad0ba81e26856ac53d44078f015511f4e1c6492821514c83a361e7401c5c89",
  "was sich ändert": "bcd9e21d8c99ba41a6092909be109e260976f6e56892381f210205c3aef8053a",
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-25T10:00:00Z"));
  D.hook = { data: STAMM, isLoading: false, error: null, refetch: () => {} };
});
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); });

describe("① design3b · Stamm — clé AUS : les octets d'hier", () => {
  for (const [kn, k] of Object.entries(KARTEN_AUS)) {
    for (const [fn, f] of Object.entries(FAELLE)) {
      it(`${kn} · ${fn}`, () => {
        karte(k);
        const html = f(montieren()).html();
        if (process.env.D3B_MESSEN) { appendFileSync(process.env.D3B_MESSEN, JSON.stringify({ banc: "stamm", karte: kn, fall: fn, sha: sha(html) }) + "\n"); return; }
        expect(html).not.toContain("tb-stamm-kopf");
        expect(sha(html), `${kn} · ${fn}`).toBe(EMPREINTE[fn]);
      });
    }
  }
});

describe("② design3b · Stamm — clé AN : l'en-tête des planches", () => {
  it("« Stammdaten Tagesbericht » et sa phrase, en tête, avant les onglets, dans chaque onglet", () => {
    if (process.env.D3B_MESSEN) return;
    karte({ [M]: "an", [V]: "an", [DS]: "an" });
    for (const [fn, f] of Object.entries(FAELLE)) {
      const html = f(montieren()).html();
      const kopf = html.indexOf('<header class="tb-stamm-kopf"');
      expect(kopf, fn).toBeGreaterThan(-1);
      expect(html, fn).toContain(`<h2 class="tb-stamm-titel">${STAMM_TITEL}</h2>`);
      expect(html, fn).toContain(`<p class="tb-stamm-satz">${STAMM_SATZ}</p>`);
      expect(kopf, fn).toBeLessThan(html.indexOf('role="tablist"'));
    }
  });
  it("le texte des planches, mot pour mot", () => {
    if (process.env.D3B_MESSEN) return;
    expect(STAMM_TITEL).toBe("Stammdaten Tagesbericht");
    expect(STAMM_SATZ).toBe("Funktionen, Aufgaben und Zuordnungen. Nichts wird gelöscht: Änderungen gelten ab einem Datum, die Vergangenheit bleibt.");
  });
  it("AN ne change QUE l'en-tête : sans lui, chaque onglet est le rendu design AN d'hier (df25e5eebc), à l'octet", () => {
    karte({ [M]: "an", [V]: "an", [DS]: "an" });
    for (const [fn, f] of Object.entries(FAELLE)) {
      const html = f(montieren()).html();
      const ohne = html.replace(/<header class="tb-stamm-kopf"[\s\S]*?<\/header>/, "");
      if (process.env.D3B_MESSEN) { appendFileSync(process.env.D3B_MESSEN, JSON.stringify({ banc: "stamm-an", fall: fn, sha: sha(ohne) }) + "\n"); continue; }
      expect(sha(ohne), fn).toBe(EMPREINTE_AN[fn]);
    }
  });
});
