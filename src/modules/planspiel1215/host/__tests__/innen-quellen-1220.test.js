// P-INNEN-QUELLEN · 20.12.2026 — banc de fix:planspiel_innen_quellen_1220 (host/innenQuellen1220.js, host/innenQuellenJe.js).
// HOTFIX PROD (ordre n°86/87) : le point d'accroche des sources d'un intérieur, derrière planspiel:innen_quellen_1218.
// DONNÉES INVENTÉES (le dépôt Kraftstoff est remplacé par une doublure ; aucune écriture n'existe dans la doublure).
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";

const D = vi.hoisted(() => ({ leitstand: null, fahrzeuge: null, aufrufe: [] }));
vi.mock("../../../kraftstoff/repository.js", () => ({
  FUELREQ_KEY: "state:fuelreq",
  kraftstoffRepository: {
    leitstand: async () => { D.aufrufe.push("leitstand"); return D.leitstand; },
    fahrzeuge: async () => { D.aufrufe.push("fahrzeuge"); return D.fahrzeuge; },
  },
}));

import { innenQuellenJe, INNEN_QUELLEN_SCHALTER } from "../innenQuellenJe.js";
import { JE_QUELLEN_1220, QUELLEN_1220_SCHALTER, leitstandAuszug, tankanfragenFlach, baustelleFahrzeugeFlach, quellen1220An } from "../innenQuellen1220.js";
import { innenLesen, INNEN_SCHALTER } from "../innen.js";
import { leseFehlerMelden, leseFehlerFrei, leseFehlerFuer } from "../../../../lib/leseFehler.js";

const LEITSTAND = {
  anfragen: [{ id: "a1", maId: "m1", name: "Person A", status: "eingereicht", fahrzeugId: "f1", schichtInfo: { datum: "2026-12-17", baustelle: "Baustelle Nord" }, createdAt: "2026-12-16T08:00:00Z" }],
  bewegungen: [{ id: "b1", betrag: 12.4 }], konten: { m1: { saldo: -12.4 } }, chats: [{ id: "c1" }], lohnabzuege: [{ id: "l1", betrag: 5 }],
  rueckzahlungen: [], belegverluste: [], tankbelegPapierkorb: [],
};
const FAHRZEUGE = [{ id: "f1", kennzeichen: "B-JS 101", typ: "Transporter", status: "verfuegbar" }];
const basis = () => ({ karte: {}, mitarbeiter: [{ id: "m1", name: "Person A" }], baustellen: [{ id: "bn", name: "Baustelle Nord" }] });
const ng = (r) => ((r && r.modell && r.modell.nichtGelesen) || []).map((x) => x.id);
const nur = (...an) => (k) => an.includes(k) || (k !== QUELLEN_1220_SCHALTER && k !== INNEN_QUELLEN_SCHALTER);
const KRAFT = { domaene: "kraftstoff" };
// le point d'accroche RÉEL est testé seul (③ ⑥) ; dans innenLesen, une doublure de même forme et de même règle passe par le paramètre je1220
// (l'import dynamique du dépôt par l'hôte n'atteint pas toujours la doublure vi.mock dans ce processus)
const J = { kraftstoff: {
  leitstand: async () => { D.aufrufe.push("leitstand"); return leseFehlerFuer("state:fuelreq") ? null : leitstandAuszug(D.leitstand); },
  fahrzeuge: async () => { D.aufrufe.push("fahrzeuge"); return Array.isArray(D.fahrzeuge) ? D.fahrzeuge : null; },
}, mitarbeiter: {
  tankanfragen: async ({ rechte = null } = {}) => { if (!Array.isArray(rechte) || !rechte.includes("fuel")) return null; D.aufrufe.push("leitstand"); return leseFehlerFuer("state:fuelreq") ? null : tankanfragenFlach(D.leitstand); },
} };
const mitJ = (d, b, o) => innenQuellenJe(d, b, { ...o, je1220: J });
afterEach(() => { D.leitstand = null; D.fahrzeuge = null; D.aufrufe.length = 0; leseFehlerFrei("state:fuelreq"); });

describe("fix:planspiel_innen_quellen_1220", () => {
  it("① AUS : rendu identique à l'octet (référence calculée ici, sans le point d'accroche) et aucune lecture de plus", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-20T06:00:00.000Z"));   // les tampons d'heure des autres lots
    D.leitstand = LEITSTAND; D.fahrzeuge = FAHRZEUGE;
    // sans planspiel:innen_quellen_1218 : le même objet, rien n'est lu — même clé 1220 AN (elle s'ajoute derrière la porte 1218)
    const b = basis();
    expect(await innenQuellenJe("kraftstoff", b, { an: nur(), rechte: ["fuel"], mod: { ANSICHTEN: ["fuel"] } })).toBe(b);
    expect(await innenQuellenJe("kraftstoff", b, { an: nur(QUELLEN_1220_SCHALTER), rechte: ["fuel"], mod: { ANSICHTEN: ["fuel"] } })).toBe(b);
    expect(D.aufrufe).toEqual([]);
    // avec planspiel:innen_quellen_1218 AN : tous les intérieurs, 3 profils, rendu = celui sans le point d'accroche (je1220 vide)
    const an = nur(INNEN_QUELLEN_SCHALTER);
    for (const profil of ["chefin", "kraftstoff", "einsatzleiter"]) for (const d of Object.keys(INNEN_SCHALTER)) {
      if (d === "ablauf" || d === "profil") continue;
      const o = { profil, heute: "2026-12-18", an, quellen: basis(), jetzt: undefined };
      const fest = (dd, bb, oo) => innenQuellenJe(dd, bb, { ...oo, jetzt: () => "2026-12-20T06:00:00.000Z" });
      const neu = JSON.stringify(await innenLesen({ domaene: d }, { ...o, jeLaden: fest }));
      const ref = JSON.stringify(await innenLesen({ domaene: d }, { ...o, jeLaden: (dd, bb, oo) => fest(dd, bb, { ...oo, je1220: {} }) }));
      expect(neu).toBe(ref);
    }
    // et sans aucune des deux clés : rendu = l'hôte sans lecture (jeLaden identité)
    for (const profil of ["chefin", "kraftstoff"]) {
      const o = { profil, heute: "2026-12-18", an: nur(), quellen: basis() };
      expect(JSON.stringify(await innenLesen(KRAFT, o))).toBe(JSON.stringify(await innenLesen(KRAFT, { ...o, jeLaden: async (d, x) => x })));
    }
    expect(quellen1220An(nur())).toBe(false);
    vi.useRealTimers();
  });

  it("② AN (avec planspiel:innen_quellen_1218) : Kraftstoff reçoit leitstand et fahrzeuge (objets réels, plus de « nicht gelesen » pour eux)", async () => {
    D.leitstand = LEITSTAND; D.fahrzeuge = FAHRZEUGE;
    const vorher = await innenLesen(KRAFT, { profil: "chefin", heute: "2026-12-18", an: nur(QUELLEN_1220_SCHALTER), quellen: basis(), jeLaden: mitJ });
    expect(ng(vorher)).toEqual(expect.arrayContaining(["leitstand", "fahrzeuge"]));
    expect(vorher.modell.objekte.length).toBe(0);
    const r = await innenLesen(KRAFT, { profil: "chefin", heute: "2026-12-18", an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), quellen: basis(), jeLaden: mitJ });
    expect(r.art).toBe("innen");
    expect(ng(r)).not.toContain("leitstand");
    expect(ng(r)).not.toContain("fahrzeuge");
    expect(r.modell.objekte.map((o) => o.id)).toContain("anfrage:a1");
    expect(r.modell.stand.quellen.fahrzeuge).toBe("gelesen");
    expect(Object.keys(r.modell.stand.gelesenAm || {})).toContain("leitstand");
    const q = await innenQuellenJe("kraftstoff", basis(), { an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), rechte: ["fuel"], mod: { ANSICHTEN: ["fuel"] }, jetzt: () => "2026-12-20T06:00:00.000Z", je1220: J });
    expect(q.quellenAm).toEqual({ leitstand: "2026-12-20T06:00:00.000Z", fahrzeuge: "2026-12-20T06:00:00.000Z", buchung: "2026-12-20T06:00:00.000Z" });
    expect(q.buchung).toEqual({ zu: true });   // sans profil, aucun droit : rien n'est demandé (host/innenBuchung1223.js)
    expect(q.fahrzeuge).toEqual(FAHRZEUGE);
    expect([...new Set(D.aufrufe)].sort()).toEqual(["fahrzeuge", "leitstand"]);   // seulement les deux lectures, rien d'autre
  });

  it("③ state:fuelreq tombée (sGet ne jette pas) → leitstand « nicht gelesen », jamais un 0 pris pour vrai", async () => {
    D.leitstand = { ...LEITSTAND, anfragen: [] }; D.fahrzeuge = FAHRZEUGE;
    leseFehlerMelden("state:fuelreq", new Error("503"));
    const r = await innenLesen(KRAFT, { profil: "chefin", heute: "2026-12-18", an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), quellen: basis(), jeLaden: mitJ });
    expect(ng(r)).toContain("leitstand");
    expect(r.modell.stand.quellen.leitstand).toBe("nicht gelesen");
    leseFehlerFrei("state:fuelreq");
    const r2 = await innenLesen(KRAFT, { profil: "chefin", heute: "2026-12-18", an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), quellen: basis(), jeLaden: mitJ });
    expect(ng(r2)).not.toContain("leitstand");
    // le point d'accroche RÉEL : sa forme (domaine → source → fonction) et sa règle de garde (Auszug, leseFehler)
    expect(Object.keys(JE_QUELLEN_1220).sort()).toEqual(["baustelle", "berichte", "fuhrpark", "kraftstoff", "mitarbeiter", "qm"]);   // liste EXACTE des domaines du point d'accroche ; tout domaine ajouté doit être ajouté ici
    expect(Object.keys(JE_QUELLEN_1220.mitarbeiter).sort()).toEqual(["antraege", "tankanfragen"]);   // + antraege (P-INNEN-QUELLEN-A)
    expect(await JE_QUELLEN_1220.mitarbeiter.tankanfragen({ rechte: ["material"] })).toBe(null);   // sans l'écran fuel : rien n'est lu
    expect(Object.keys(JE_QUELLEN_1220.kraftstoff).sort()).toEqual(["fahrzeuge", "leitstand"]);
    expect(leitstandAuszug({ kaputt: true })).toBe(null);
    expect(leitstandAuszug(null)).toBe(null);
  });

  it("④ jamais la paie : lohnabzuege, konten, bewegungen et chats retirés avant le lecteur", async () => {
    const a = leitstandAuszug(LEITSTAND);
    expect(Object.keys(a).sort()).toEqual(["anfragen", "belegverluste", "rueckzahlungen", "tankbelegPapierkorb"]);
    D.leitstand = LEITSTAND; D.fahrzeuge = FAHRZEUGE;
    const q = await innenQuellenJe("kraftstoff", basis(), { an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), rechte: ["fuel"], mod: { ANSICHTEN: ["fuel"] }, je1220: J });
    const s = JSON.stringify(q.leitstand);
    for (const w of ["lohnabzuege", "konten", "bewegungen", "chats", "saldo"]) expect(s).not.toContain(w);
  });

  it("⑤ sans la vue du lecteur : rien n'est lu (même clé AN)", async () => {
    D.leitstand = LEITSTAND; D.fahrzeuge = FAHRZEUGE;
    const b = basis();
    expect(await innenQuellenJe("kraftstoff", b, { an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), rechte: ["material"], mod: { ANSICHTEN: ["fuel"] } })).toBe(b);
    expect(await innenQuellenJe("kraftstoff", b, { an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), rechte: ["material"], mod: { ANSICHTEN: ["fuel"] }, je1220: J })).toBe(b);
    expect(D.aufrufe).toEqual([]);
  });

  it("⑥ le fichier : lecture seule, aucune paie, aucun Projekte, clé littérale", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenQuellen1220.js"), "utf8");
    const code = src.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(src).toContain('"fix:planspiel_innen_quellen_1220"');
    expect(code).not.toMatch(/lohn\//i);
    expect(code).not.toMatch(/projekte/i);
    expect(code).not.toMatch(/sSet|sEntfernen|\.rpc\(|insert|update\(|upsert|delete\(/);
    const methoden = [...code.matchAll(/kraftstoffRepository\.([a-zA-Z]+)/g)].map((m) => m[1]);
    expect([...new Set(methoden)].sort()).toEqual(["fahrzeuge", "leitstand"]);
  });

  it("⑦ Mitarbeiter : tankanfragen à plat depuis la même lecture du Leitstand (liste blanche, seulement avec fuel)", async () => {
    expect(tankanfragenFlach(LEITSTAND)).toEqual([{ ma: "m1", datum: "2026-12-17", status: "eingereicht" }]);
    expect(tankanfragenFlach({ anfragen: [{ id: "x", maId: "m2", status: "angenommen", geloescht: true }, { id: "y", status: "x" }] })).toEqual([]);
    expect(tankanfragenFlach(null)).toBe(null);
    D.leitstand = LEITSTAND;
    const o = { profil: "chefin", heute: "2026-12-18", quellen: basis(), jeLaden: mitJ };
    const vorher = await innenLesen({ domaene: "mitarbeiter" }, { ...o, an: nur(INNEN_QUELLEN_SCHALTER) });
    expect(ng(vorher)).toContain("tankanfragen");
    const r = await innenLesen({ domaene: "mitarbeiter" }, { ...o, an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER) });
    expect(r.art).toBe("innen");
    expect(ng(r)).not.toContain("tankanfragen");
    const m1 = r.modell.objekte.find((x) => x.id === "m1");
    expect(m1.kraftstoff).toEqual([{ datum: "2026-12-17", status: "eingereicht" }]);
    expect(JSON.stringify(r.modell)).not.toMatch(/betrag|kmBerechnet|Baustelle Nord.*tank/);
  });

  it("⑧ Baustelle : fahrzeuge = Schichten de l'hôte × attribution du Fuhrpark (Kennzeichen seul, seulement avec fzliste)", async () => {
    const sch = [
      { baustelle: "bn", datum: "2026-12-17", kasten: 0, ma: "m1" }, { baustelle: "bn", datum: "2026-12-17", kasten: 0, ma: "m1" },
      { baustelle: "bn", datum: "2026-12-18", kasten: 1, ma: "m2" }, { baustelle: "bn", datum: "2026-12-16", kasten: 0, ma: "m1", abwesend: true },
    ];
    const fz = [{ id: "f1", kennzeichen: "B-JS 101" }];
    const zu = [{ mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-12-01", bis: null }];
    const { fahrzeugFuerMitarbeiterAm } = await import("../../../fuhrpark/logic.js");
    expect(baustelleFahrzeugeFlach(sch, fz, zu, fahrzeugFuerMitarbeiterAm)).toEqual([{ baustelle: "bn", datum: "2026-12-17", kasten: 0, fahrzeug: "B-JS 101" }]);
    expect(baustelleFahrzeugeFlach(null, fz, zu, fahrzeugFuerMitarbeiterAm)).toBe(null);
    // le point d'accroche RÉEL : sans fzliste ou sans Schichten de l'hôte, rien n'est lu
    expect(await JE_QUELLEN_1220.baustelle.fahrzeuge({ rechte: ["material"], basis: { schichten: sch } })).toBe(null);
    expect(await JE_QUELLEN_1220.baustelle.fahrzeuge({ rechte: ["fzliste"], basis: {} })).toBe(null);
    // par innenQuellenJe : le lecteur Baustelle n'exporte pas ANSICHTEN — le point d'accroche seul passe, avec basis
    const JB = { baustelle: { fahrzeuge: async ({ rechte, basis: b }) => (Array.isArray(rechte) && rechte.includes("fzliste") ? baustelleFahrzeugeFlach(b.schichten, fz, zu, fahrzeugFuerMitarbeiterAm) : null) } };
    const b0 = { ...basis(), schichten: sch };
    const an = nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER);
    const mod = await import("../../lesen/innen/baustelle.js");
    const q = await innenQuellenJe("baustelle", b0, { an, rechte: ["fzliste"], mod, je1220: JB, jetzt: () => "2026-12-20T06:00:00.000Z" });
    expect(q.fahrzeuge).toEqual([{ baustelle: "bn", datum: "2026-12-17", kasten: 0, fahrzeug: "B-JS 101" }]);
    expect(await innenQuellenJe("baustelle", b0, { an, rechte: ["material"], mod, je1220: JB })).toEqual({ ...b0, quellenAm: {} });
    expect(await innenQuellenJe("baustelle", b0, { an: nur(INNEN_QUELLEN_SCHALTER), rechte: ["fzliste"], mod, je1220: JB })).toBe(b0);   // clé AUS : le même objet
    const r = await innenLesen({ domaene: "baustelle", ziel: "bn" }, { profil: "chefin", heute: "2026-12-18", an, quellen: b0, jeLaden: (d, x, o) => innenQuellenJe(d, x, { ...o, je1220: JB }) });
    expect(r.art).toBe("innen");
    expect(ng(r)).not.toContain("fahrzeuge");
    expect(JSON.stringify(r.modell)).toContain("B-JS 101");
  });
});
