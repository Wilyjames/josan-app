// P-INNEN-QUELLEN-B · 20.12.2026 — banc de la source qm.nichtkonformitaeten de fix:planspiel_innen_quellen_1220 (host/innenQuellen1220.js).
// DONNÉES INVENTÉES (le dépôt est une doublure, sans écriture). qm.einweisungen, wochenplan.sperren, signale.meldungen : « nicht gelesen » (BESOIN).
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";

const D = vi.hoisted(() => ({ liste: null, aufrufe: [] }));
vi.mock("../../../../lib/audit/nichtkonformitaeten.js", async (orig) => {
  const m = await orig();
  return { ...m, nichtkonformitaetenRepository: { liste: async () => { D.aufrufe.push("liste"); return D.liste; } } };
});

import { innenQuellenJe, INNEN_QUELLEN_SCHALTER } from "../innenQuellenJe.js";
import { JE_QUELLEN_1220, QUELLEN_1220_SCHALTER, nkAuszug } from "../innenQuellen1220.js";
import { innenLesen } from "../innen.js";
import { nkStatus, NK_KEY } from "../../../../lib/audit/nichtkonformitaeten.js";
import { leseFehlerMelden, leseFehlerFrei, leseFehlerFuer } from "../../../../lib/leseFehler.js";

const NK = [
  { id: "n1", titel: "GEHEIMER TITEL", beschreibung: "GEHEIMER TEXT", verantwortlich: "Person B", herkunft: { art: "audit", ref: "r" }, ziel: { art: "baustelle", id: "bn" }, erfasstAm: "2026-12-16T08:00:00Z",
    bewertung: { schwere: "hoch", begruendung: "GEHEIM" }, massnahmen: [{ frist: "2026-12-10", verantwortlich: "Person C", text: "GEHEIM" }, { frist: "2026-12-01", zurueckgezogenAm: "x" }] },
  { id: "n2", herkunft: { art: "meldung" }, ziel: { art: "person", id: "m1" }, erfasstAm: "2026-12-17T08:00:00Z", massnahmen: [] },
];
const basis = () => ({ karte: {}, mitarbeiter: [{ id: "m1", name: "Person A" }], baustellen: [{ id: "bn", name: "Baustelle Nord" }] });
const ng = (r) => ((r && r.modell && r.modell.nichtGelesen) || []).map((x) => x.id);
const nur = (...an) => (k) => an.includes(k) || (k !== QUELLEN_1220_SCHALTER && k !== INNEN_QUELLEN_SCHALTER);
const QM = { domaene: "qm" };
// doublure de même forme et de même règle que l'entrée réelle (l'import dynamique de l'hôte n'atteint pas toujours vi.mock dans innenLesen)
const J = { qm: { nichtkonformitaeten: async () => { D.aufrufe.push("liste"); return leseFehlerFuer(NK_KEY) ? null : nkAuszug(D.liste, nkStatus); } } };
const mitJ = (d, b, o) => innenQuellenJe(d, b, { ...o, je1220: J });
afterEach(() => { D.liste = null; D.aufrufe.length = 0; leseFehlerFrei(NK_KEY); });

describe("fix:planspiel_innen_quellen_1220 · QM (B)", () => {
  it("① AUS : le même objet, rien n'est lu (clé 1220 AUS, ou 1218 AUS)", async () => {
    D.liste = NK; const b = basis(); const o = { rechte: ["qmcockpit"], mod: { ANSICHTEN: ["qmcockpit"] } };
    expect(await innenQuellenJe("qm", b, { ...o, an: nur() })).toBe(b);
    expect(await innenQuellenJe("qm", b, { ...o, an: nur(QUELLEN_1220_SCHALTER) })).toBe(b);
    expect(D.aufrufe).toEqual([]);
  });

  it("② AN : la forme du lecteur (status calculé, schwere, fristen, herkunft) ; Kraftstoff reste intact", async () => {
    D.liste = NK;
    const r = await innenLesen(QM, { profil: "chefin", heute: "2026-12-18", an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), quellen: basis(), jeLaden: mitJ });
    expect(r.art).toBe("innen");
    expect(ng(r)).not.toContain("nichtkonformitaeten");
    expect(r.modell.stand.quellen.nichtkonformitaeten).toBe("gelesen");
    const o = r.modell.objekte.find((x) => x.id === "nk:n1");
    expect(o.zustand).toBe("massnahmen");          // nkStatus(n1) : une mesure vivante
    expect(o.werte.schwere).toBe("hoch");
    expect(o.werte.fristUeberschritten).toBe(1);   // la mesure retirée ne compte pas
    expect(r.modell.objekte.find((x) => x.id === "nk:n2").zustand).toBe("erfasst");
    expect(Object.keys(JE_QUELLEN_1220).sort()).toEqual(["baustelle", "berichte", "fuhrpark", "kraftstoff", "mitarbeiter", "qm"]);   // liste exacte des domaines du point d'accroche après fusion de A, B et de la tête (mitarbeiter)
    expect(Object.keys(JE_QUELLEN_1220.qm)).toEqual(["nichtkonformitaeten"]);
  });

  it("③ lecture tombée (state:nichtkonformitaeten) ou non-liste → « nicht gelesen », jamais 0", async () => {
    D.liste = NK; leseFehlerMelden(NK_KEY, new Error("503"));
    const r = await innenLesen(QM, { profil: "chefin", heute: "2026-12-18", an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), quellen: basis(), jeLaden: mitJ });
    expect(ng(r)).toContain("nichtkonformitaeten");
    leseFehlerFrei(NK_KEY); D.liste = { kaputt: true };
    const r2 = await innenLesen(QM, { profil: "chefin", heute: "2026-12-18", an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), quellen: basis(), jeLaden: mitJ });
    expect(ng(r2)).toContain("nichtkonformitaeten");
    // l'entrée RÉELLE (dépôt doublé) : mêmes règles
    D.liste = NK; const ok = await JE_QUELLEN_1220.qm.nichtkonformitaeten();
    expect(ok.map((x) => x.id)).toEqual(["n1", "n2"]);
    leseFehlerMelden(NK_KEY, new Error("503")); expect(await JE_QUELLEN_1220.qm.nichtkonformitaeten()).toBe(null);
    expect(nkAuszug(null, nkStatus)).toBe(null);
  });

  it("④ liste blanche : ni titre, texte, personne, begründung, ni l'id d'une personne visée", () => {
    const s = JSON.stringify(nkAuszug(NK, nkStatus));
    for (const w of ["GEHEIM", "Person B", "Person C", "verantwortlich", "titel", "beschreibung", "m1"]) expect(s).not.toContain(w);
    expect(nkAuszug(NK, nkStatus)[1].ziel).toEqual({ art: "person", id: "" });
  });

  it("⑤ sans la vue du lecteur : rien n'est lu ; einweisungen, sperren, meldungen : « nicht gelesen »", async () => {
    D.liste = NK; const b = basis();
    expect(await innenQuellenJe("qm", b, { an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), rechte: ["material"], mod: { ANSICHTEN: ["qmcockpit"] }, je1220: J })).toBe(b);
    expect(D.aufrufe).toEqual([]);
    const r = await innenLesen(QM, { profil: "chefin", heute: "2026-12-18", an: nur(QUELLEN_1220_SCHALTER, INNEN_QUELLEN_SCHALTER), quellen: basis(), jeLaden: mitJ });
    expect(ng(r)).toContain("einweisungen");
    expect(Object.keys(JE_QUELLEN_1220)).not.toContain("wochenplan");
    expect(Object.keys(JE_QUELLEN_1220)).not.toContain("signale");
  });

  it("⑥ le fichier : lecture seule, aucune paie, aucun Projekte, une seule méthode du dépôt QM", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenQuellen1220.js"), "utf8");
    const code = src.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(code).not.toMatch(/lohn\//i);
    expect(code).not.toMatch(/projekte/i);
    expect(code).not.toMatch(/sSet|sEntfernen|\.rpc\(|insert|update\(|upsert|delete\(/);
    expect([...new Set([...code.matchAll(/nichtkonformitaetenRepository\.([a-zA-Z]+)/g)].map((m) => m[1]))]).toEqual(["liste"]);
  });
});
