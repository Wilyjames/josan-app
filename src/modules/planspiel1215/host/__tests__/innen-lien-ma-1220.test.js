// P-INNEN-LIEN-MA · 20.12.2026 (ordre n°91) — banc des sources Mitarbeiter.tagesberichte et Mitarbeiter.nachrichten
// (host/innenQuellen1220.js, clé fix:planspiel_innen_quellen_1220). Le lien compte ↔ Mitarbeiter = profiles.mitarbeiter_id.
// DONNÉES INVENTÉES. Les dépôts sont des doublures sans aucune écriture ; aucune requête réseau.
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";

const D = vi.hoisted(() => ({ team: null, konten: null, kontenFehler: null, msgs: null, aufrufe: [], fenster: null }));
vi.mock("../../../tagesbericht/repository.js", () => ({
  istFehler: (r) => !!r && typeof r === "object" && !Array.isArray(r) && typeof r.fehler === "string",
  tagesberichtRepository: { team: async (f) => { D.aufrufe.push("team"); D.fenster = f; return D.team; } },
}));
vi.mock("../../../../supabase.js", () => ({
  supabase: { functions: { invoke: async (name, { body } = {}) => { D.aufrufe.push(`${name}:${body && body.action}`); return { data: D.konten == null ? null : { profiles: D.konten }, error: D.kontenFehler }; } } },
}));
vi.mock("../../../kraftstoff/repository.js", () => ({
  FUELREQ_KEY: "state:fuelreq",
  kraftstoffRepository: { leitstand: async () => { D.aufrufe.push("leitstand"); return null; }, fahrzeuge: async () => [] },
}));
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => { D.aufrufe.push(`sGet:${k}`); return k === "state:msgs" ? D.msgs : d; } }));
import { innenQuellenJe, INNEN_QUELLEN_SCHALTER } from "../innenQuellenJe.js";
import { JE_QUELLEN_1220, JE_LIEN_MA_1220, QUELLEN_1220_SCHALTER, LIEN_MA_SCHALTER, jeQuellen1220, lienMaAn, kontoZuMa, tagesberichteFlach, nachrichtenFlach, MSGS_KEY } from "../innenQuellen1220.js";
import { leseFehlerMelden, leseFehlerFrei } from "../../../../lib/leseFehler.js";
import { lesenInnenMitarbeiter } from "../../lesen/innen/mitarbeiter.js";

const FICHES = [{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }];
const KONTEN = [
  { id: "p1", mitarbeiter_id: "m1", email: "a@josan-test.invalid", role: "disposition" },
  { id: "p2", mitarbeiter_id: "m9", email: "b@josan-test.invalid" },   // fiche inconnue : ne sort pas
  { id: "p3", mitarbeiter_id: null },                                // sans fiche
  { id: "p4", mitarbeiter_id: "m2" }, { id: "p5", mitarbeiter_id: "m2" },   // doublon : ne sort pas
];
const TEAM = { standard: { von: "07:00" }, personen: [
  { profil_id: "p1", email: "a@josan-test.invalid", person: { farbe: "#fff" }, funktionen: [{ funktion_id: "f" }],
    tage: [{ datum: "2026-12-16", status: "erfasst", von: "07:00", bis: "15:00", n_erledigt: 3, n_geplant: 1, n_ziel: 0 }, { datum: "kaputt", status: "x" }] },
  { profil_id: "p3", tage: [{ datum: "2026-12-16", status: "erfasst" }] },
  { profil_id: "p4", tage: [{ datum: "2026-12-17", status: "erfasst" }] },
] };
const MSGS = [
  { id: "1", maId: "m1", name: "Person A (erfunden)", from: "ma", topic: "kraftstoff", text: "geheim", ts: "2026-12-16T08:00:00Z", rd: false, rm: true },
  { id: "2", maId: "m1", from: "dispo", topic: "ln", text: "geheim", von: "LN-Management", ts: "2026-12-17T08:00:00Z" },
  { id: "3", maId: "m2", from: "dispo", topic: "lohn", text: "geheim", ts: "2026-12-17T09:00:00Z" },
  { id: "4", maId: "m2", from: "ma", text: "geheim", ts: "2026-12-18T09:00:00Z" },   // sans sujet : allgemein
  { id: "5", maId: "m2", from: "ma", topic: "kraftstoff", ts: "2026-12-18T09:00:00Z", zurueckgezogen: true },
  { id: "6", from: "ma", topic: "allgemein", ts: "2026-12-18T09:00:00Z" },   // sans maId
];
const nur = (...an) => (k) => an.includes(k);
const AN = nur(INNEN_QUELLEN_SCHALTER, QUELLEN_1220_SCHALTER, LIEN_MA_SCHALTER);
const OHNE_LIEN = nur(INNEN_QUELLEN_SCHALTER, QUELLEN_1220_SCHALTER);                                    // clé lien absente
const LIEN_AUS = (k) => (k === LIEN_MA_SCHALTER ? "aus" : OHNE_LIEN(k));                                  // clé lien « aus »
const basis = () => ({ karte: {}, mitarbeiter: FICHES });
const RECHTE = ["berichte", "stamm", "msgs", "fuel", "antr"];
afterEach(() => { D.team = D.konten = D.kontenFehler = D.msgs = D.fenster = null; D.aufrufe.length = 0; leseFehlerFrei(MSGS_KEY); });

describe("P-INNEN-LIEN-MA : la clé fix:planspiel_innen_lien_ma_1220 (AUS par défaut)", () => {
  it("clé absente puis « aus » : le point d'accroche de 769ffb5d03, le même objet, la même liste exacte", () => {
    for (const an of [OHNE_LIEN, LIEN_AUS, () => { throw new Error("x"); }]) {
      expect(lienMaAn(an)).toBe(false);
      expect(jeQuellen1220(an)).toBe(JE_QUELLEN_1220);
      expect(Object.keys(jeQuellen1220(an)).sort()).toEqual(["baustelle", "berichte", "fuhrpark", "kraftstoff", "mitarbeiter", "qm"]);
      expect(Object.keys(jeQuellen1220(an).mitarbeiter).sort()).toEqual(["antraege", "tankanfragen"]);
    }
    expect(Object.keys(JE_QUELLEN_1220.mitarbeiter).sort()).toEqual(["antraege", "tankanfragen"]);
  });
  it("clé AN : la liste exacte avec les deux sources du lien ; ln n'y est pas (BESOIN, docs/plan-1217/compte3/P-INNEN-LIEN-MA.md)", () => {
    expect(lienMaAn(AN)).toBe(true);
    expect(Object.keys(JE_LIEN_MA_1220)).toEqual(["mitarbeiter"]);
    expect(Object.keys(jeQuellen1220(AN)).sort()).toEqual(["baustelle", "berichte", "fuhrpark", "kraftstoff", "mitarbeiter", "qm"]);
    expect(Object.keys(jeQuellen1220(AN).mitarbeiter).sort()).toEqual(["antraege", "nachrichten", "tagesberichte", "tankanfragen"]);
    expect(jeQuellen1220(AN).mitarbeiter.antraege).toBe(JE_QUELLEN_1220.mitarbeiter.antraege);
    expect(jeQuellen1220(AN).kraftstoff).toBe(JE_QUELLEN_1220.kraftstoff);
  });
  it("clé absente puis « aus » : la même lecture qu'à 769ffb5d03 — ni team, ni comptes, ni state:msgs ; profil passé sans effet", async () => {
    D.team = TEAM; D.konten = KONTEN; D.msgs = MSGS;
    for (const an of [OHNE_LIEN, LIEN_AUS]) {
      D.aufrufe.length = 0;
      const q = await innenQuellenJe("mitarbeiter", basis(), { an, rechte: RECHTE, profil: "chefin" });
      expect(Object.keys(q).sort()).toEqual(["karte", "mitarbeiter", "quellenAm"]);   // antraege et tankanfragen lues, ici vides de doublure (null)
      expect(D.aufrufe.sort()).toEqual(["leitstand", "sGet:state:sonstige_antraege"]);
      const sansProfil = await innenQuellenJe("mitarbeiter", basis(), { an, rechte: RECHTE });
      expect(sansProfil).toEqual(q);
    }
  });
});

describe("P-INNEN-LIEN-MA : le lien compte ↔ Mitarbeiter (profiles.mitarbeiter_id)", () => {
  it("kontoZuMa : seulement une fiche connue, visée par UN compte", () => {
    expect([...kontoZuMa(KONTEN, FICHES)]).toEqual([["p1", "m1"]]);
    expect(kontoZuMa(null, FICHES)).toBe(null);
    expect(kontoZuMa(KONTEN, null)).toBe(null);
  });
  it("tagesberichteFlach : { ma, datum, status } et rien d'autre", () => {
    const l = tagesberichteFlach(TEAM, kontoZuMa(KONTEN, FICHES));
    expect(l).toEqual([{ ma: "m1", datum: "2026-12-16", status: "erfasst" }]);
    expect(JSON.stringify(l)).not.toMatch(/@|p1|07:00|farbe|funktion/);
    expect(tagesberichteFlach({ fehler: "x" }, new Map())).toBe(null);
    expect(tagesberichteFlach(TEAM, null)).toBe(null);
  });
});

describe("P-INNEN-LIEN-MA : Mitarbeiter.tagesberichte", () => {
  it("AUS (clé 1220 ou porte 1218) : le même objet, rien n'est lu", async () => {
    D.team = TEAM; D.konten = KONTEN; const b = basis();
    expect(await innenQuellenJe("mitarbeiter", b, { an: nur(INNEN_QUELLEN_SCHALTER), rechte: RECHTE, profil: "chefin" })).toBe(b);
    expect(await innenQuellenJe("mitarbeiter", b, { an: nur(QUELLEN_1220_SCHALTER), rechte: RECHTE, profil: "chefin" })).toBe(b);
    expect(D.aufrufe).toEqual([]);
  });
  it("AN : lu par le lien, fenêtre ≤ 62 jours, heure de lecture posée", async () => {
    D.team = TEAM; D.konten = KONTEN;
    const q = await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: ["berichte", "stamm"], profil: "chefin", jetzt: () => "T" });
    expect(q.tagesberichte).toEqual([{ ma: "m1", datum: "2026-12-16", status: "erfasst" }]);
    expect(q.quellenAm.tagesberichte).toBe("T");
    expect(D.aufrufe.sort()).toEqual(["admin-accounts:list", "team"]);
    expect((Date.parse(D.fenster.bis) - Date.parse(D.fenster.von)) / 864e5).toBeLessThanOrEqual(62);
  });
  it("sans « berichte » ou sans « stamm » : rien n'est lu", async () => {
    D.team = TEAM; D.konten = KONTEN;
    for (const r of [["berichte"], ["stamm"], [], null]) {
      const q = await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: r, profil: "chefin" });
      expect("tagesberichte" in q).toBe(false);
    }
    expect(D.aufrufe.filter((a) => a !== "sGet:state:sonstige_antraege")).toEqual([]);
  });
  it("tombé (RPC refusée, comptes refusés, fiches absentes) → « nicht gelesen » (source non posée)", async () => {
    D.konten = KONTEN; D.team = { fehler: "Keine Berechtigung", code: "42501" };
    expect("tagesberichte" in await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: ["berichte", "stamm"], profil: "chefin" })).toBe(false);
    D.team = TEAM; D.kontenFehler = { message: "403" };
    expect("tagesberichte" in await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: ["berichte", "stamm"], profil: "chefin" })).toBe(false);
    D.kontenFehler = null;
    expect("tagesberichte" in await innenQuellenJe("mitarbeiter", { karte: {} }, { an: AN, rechte: ["berichte", "stamm"], profil: "chefin" })).toBe(false);
  });
});

describe("P-INNEN-LIEN-MA : Mitarbeiter.nachrichten (state:msgs, maId)", () => {
  it("nachrichtenFlach : les sujets permis seulement ; jamais la paie, jamais le texte", () => {
    const l = nachrichtenFlach(MSGS, ["allgemein", "kraftstoff", "ln", "lohn"]);
    expect(l).toEqual([
      { ma: "m1", profil: "kraftstoff", datum: "2026-12-16", richtung: "an" },
      { ma: "m1", profil: "lnb", datum: "2026-12-17", richtung: "von" },
      { ma: "m2", profil: "allgemein", datum: "2026-12-18", richtung: "an" },
    ]);
    expect(JSON.stringify(l)).not.toMatch(/geheim|Person|LN-Management|lohn/i);
    expect(nachrichtenFlach(MSGS, ["kraftstoff"])).toEqual([{ ma: "m1", profil: "kraftstoff", datum: "2026-12-16", richtung: "an" }]);
    expect(nachrichtenFlach({}, ["allgemein"])).toBe(null);
    expect(nachrichtenFlach(MSGS, null)).toBe(null);
  });
  it("AN, vue « msgs » : les sujets du profil (roles.js#themenVon) ; kraftstoff ne voit que son sujet", async () => {
    D.msgs = MSGS;
    const k = await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: ["msgs"], profil: "kraftstoff" });
    expect(k.nachrichten).toEqual([{ ma: "m1", profil: "kraftstoff", datum: "2026-12-16", richtung: "an" }]);
    const c = await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: ["msgs"], profil: "chefin" });
    expect(c.nachrichten.map((n) => n.profil)).toEqual(["kraftstoff", "lnb", "allgemein"]);   // le sujet de la paie : jamais, même pour la Geschäftsführung
  });
  it("sans la vue « msgs », sans profil, lecture tombée → « nicht gelesen »", async () => {
    D.msgs = MSGS;
    expect("nachrichten" in await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: ["fuel"], profil: "chefin" })).toBe(false);
    expect("nachrichten" in await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: ["msgs"] })).toBe(false);
    leseFehlerMelden(MSGS_KEY, new Error("503"));
    expect("nachrichten" in await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: ["msgs"], profil: "chefin" })).toBe(false);
  });
});

describe("P-INNEN-LIEN-MA : le lecteur Mitarbeiter reçoit les deux sources ; ln reste « nicht gelesen »", () => {
  it("tagesberichte et nachrichten lues, ln non lue", async () => {
    D.team = TEAM; D.konten = KONTEN; D.msgs = MSGS;
    const q = await innenQuellenJe("mitarbeiter", basis(), { an: AN, rechte: ["berichte", "stamm", "msgs"], profil: "chefin" });
    const m = lesenInnenMitarbeiter(q, { profil: "chefin", heute: "2026-12-17" });
    expect(m.stand.gelesen).toEqual(["mitarbeiter", "tagesberichte", "nachrichten"]);
    expect(m.stand.nichtGelesen).toEqual(["schichten", "antraege", "tankanfragen", "ln", "unterkunft", "fahrgemeinschaft", "dossiers"]);
    expect(m.objekte.find((o) => o.id === "m1").tagesberichte).toEqual([{ datum: "2026-12-16", status: "erfasst" }]);
    expect(JSON.stringify(m)).not.toMatch(/geheim|@josan|lohn/i);
  });
});

describe("P-INNEN-LIEN-MA : le fichier", () => {
  it("lecture seule : admin-accounts seulement en « list », aucune écriture", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenQuellen1220.js"), "utf8");
    const code = src.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    // 23.12.2026 : par la porte commune, qui ne demande que « list », et seulement pour qui a le droit
    expect(code).not.toMatch(/functions\.invoke\(/); expect(code.match(/kontenListeRufen\(S\.supabase\)/g)).toHaveLength(1);
    expect([...fs.readFileSync(path.resolve(__dirname, "../../../../lib/kontenListe1223.js"), "utf8").matchAll(/functions\.invoke\(([^)]*)\)/g)].map((m) => m[1])).toEqual(['"admin-accounts", { body: { action: "list" } }']);
    expect(code).not.toMatch(/sSet|sEntfernen|\.rpc\(|insert|update\(|upsert|delete\(/);
  });
});
