// PS-C5 · 20.12.2026 — banc de fix:planspiel_innen_qm_lesen_1220 (host/qmLesen1220.js) : l'intérieur QM reçoit auditmappen, schulungen
// et unfaelle ; einweisungen reste « nicht gelesen ». DONNÉES INVENTÉES.
// ① AUS = l'octet d'avant (empreintes prises sur la prod 437ee538df) ; ② AN : l'intérieur se remplit ; ③ données absentes →
// « nicht gelesen », listes vides → 0 réel ; ④ droits par source ; ⑤ liste blanche (aucun motif médical, aucun nom) ; ⑥ lecture seule.
import { describe, it, expect, vi } from "vitest";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import InnenAnsicht from "../../lesen/innen/ansicht/InnenAnsicht.jsx";
import { innenLesen } from "../innen.js";
import { innenQuellenJe } from "../innenQuellenJe.js";
import { verwaltungAuszug } from "../verwaltungLesen1220.js";
import { QM_LESEN_SCHALTER, auditmappenAuszug, unfaelleAuszug, jeQmBauen, JE_QM_1220 } from "../qmLesen1220.js";

const nurAus = (k) => k !== QM_LESEN_SCHALTER && k !== "fix:planspiel_innen_grund_1222" && k !== "fix:planspiel_belege_heute_1222";   // le GOLD est d'avant ces deux clés (22.12.)
const alleAn = () => true;
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex") + " len=" + s.length;
// les empreintes de l'état d'AVANT (prod 437ee538df), mêmes entrées, TZ=UTC et TZ=Europe/Berlin (les 3 profils donnent le même rendu)
const GOLD = "6a58abd8445b0d347ef80d9566a6357ac0c93873d70deeb6348105066f2104fa len=16193";
const QUELLEN = { karte: {}, mitarbeiter: [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bernd Muster" }], baustellen: [{ id: "b1", name: "Baustelle Nord" }], signale: [] };
const rendern = (r) => renderToStaticMarkup(h(InnenAnsicht, { innen: r.modell }));
const lies = (profil, o = {}) => innenLesen({ domaene: "qm" }, { profil, heute: "2026-12-18", quellen: QUELLEN, ...o });
const ngIds = (r) => ((r && r.modell && r.modell.nichtGelesen) || []).map((x) => x.id);

const MAPPEN = [
  { id: "AM-1", titel: "TITEL-GEHEIM", zurueckgezogen: null, auswahl: { zeitraum: { von: "2026-12-01", bis: "2026-12-31" }, kunde: "KUNDE-GEHEIM" }, hand: { x: "HAND-GEHEIM" }, gleis: { y: "GLEIS-GEHEIM" } },
  { id: "AM-2", titel: "TITEL-GEHEIM", zurueckgezogen: { grund: "GRUND-GEHEIM" }, auswahl: null },
];
const VERBANDBUCH = [
  { id: "u1", profil: "PROFIL-GEHEIM", ma_id: "m1", ma_name: "PERSON-GEHEIM", unfall_am: "2026-12-17T10:00:00Z", baustelle: "Baustelle Nord", hergang: "HERGANG-GEHEIM", koerperteil: "KOERPER-GEHEIM",
    zeuge: "ZEUGE-GEHEIM", erste_hilfe: true, arbeitsunfaehig: true, foto_datei: "FOTO-GEHEIM", krank_antrag_id: "KRANK-GEHEIM", gemeldet_am: "2026-12-17T11:00:00Z", bearbeitet_am: null, bg_anzeige: null },
  { id: "u2", ma_id: "m2", ma_name: "PERSON-GEHEIM", unfall_am: "2026-12-01T10:00:00Z", baustelle: "Baustelle Nord", hergang: "HERGANG-GEHEIM", bearbeitet_am: "2026-12-02T10:00:00Z", bg_anzeige: "erstattet" },
  { id: "u3", ma_id: "m2", unfall_am: "2026-12-17T10:00:00Z", baustelle: "Baustelle Nord", archiviert_am: "2026-12-18T10:00:00Z" },
];
const STATE = { schulungen: [{ id: "s1", mitarbeiterId: "m1", thema: "THEMA-GEHEIM", datum: "2026-12-16", ablaufAm: "2026-12-31", kosten: 99999 }], maDokumente: [{ id: "d1", fname: "AKTE-GEHEIM.pdf" }] };
const GEHEIM = /GEHEIM|99999|Personalakte/;
const lesenMit = (o = {}) => ({ mappen: async () => MAPPEN, verbandbuch: async () => VERBANDBUCH, verwaltung: async () => verwaltungAuszug(STATE), ...o });
const jeMit = (lesen) => (d, b, o) => innenQuellenJe(d, b, { ...o, je: {}, jeNeu: {}, jeQm: jeQmBauen({ lesen }) });

describe("fix:planspiel_innen_qm_lesen_1220", () => {
  it("① AUS : l'intérieur QM est celui d'avant, à l'octet ; rien n'est lu", async () => {
    const lesen = { mappen: vi.fn(async () => MAPPEN), verbandbuch: vi.fn(async () => VERBANDBUCH), verwaltung: vi.fn(async () => verwaltungAuszug(STATE)) };
    for (const profil of ["qm", "chefin", "verwaltung"]) {
      const r = await lies(profil, { an: nurAus, jeLaden: (d, b, o) => innenQuellenJe(d, b, { ...o, je: {}, jeNeu: {}, jeQm: jeQmBauen({ lesen }) }) });
      expect(r.art).toBe("innen");
      expect(sha(rendern(r))).toBe(GOLD);
    }
    expect(lesen.mappen).not.toHaveBeenCalled();
    expect(lesen.verbandbuch).not.toHaveBeenCalled();
    expect(lesen.verwaltung).not.toHaveBeenCalled();
    const basis = { karte: {} };
    expect(await innenQuellenJe("qm", basis, { an: nurAus, rechte: ["qmcockpit", "auditmappe", "schulungen"], mod: { ANSICHTEN: ["qmcockpit"] }, je: {}, jeNeu: {}, jeQm: jeQmBauen({ lesen }) })).toBe(basis);
    const an = await lies("chefin", { an: alleAn, jeLaden: jeMit(lesenMit()) });
    expect(sha(rendern(an))).not.toBe(GOLD);   // la clé fait seule la différence
  });

  it("② AN : QM se remplit — Auditmappe, Schulung, Arbeitsunfall (date + Baustelle + état) ; einweisungen reste « nicht gelesen »", async () => {
    const r = await lies("chefin", { an: alleAn, jeLaden: jeMit(lesenMit()) });
    expect(r.art).toBe("innen");
    const ids = r.modell.objekte.map((o) => o.id);
    expect(ids).toContain("audit:AM-1");
    expect(ids).not.toContain("audit:AM-2");        // retirée
    expect(ids).toContain("schulung:s1");
    expect(ids).toContain("unfall:u1");              // dans la KW 51
    expect(ids).not.toContain("unfall:u2");          // clos, hors KW
    expect(ids).not.toContain("unfall:u3");          // archivé
    const ng = ngIds(r);
    for (const k of ["auditmappen", "schulungen", "unfaelle"]) expect(ng).not.toContain(k);
    expect(ng).toContain("einweisungen");
    const u = r.modell.objekte.find((o) => o.id === "unfall:u1");
    expect(u.stand).toBe("2026-12-17");
    expect(u.zustand).toBe("offen");
    expect(u.werte).toEqual({});
    // aucun lien d'un Unfall vers une personne
    expect(r.modell.links.filter((l) => l.von === "unfall:u1").map((l) => l.nach)).toEqual(["baustelle:b1"]);
    const html = rendern(r);
    expect(GEHEIM.test(html)).toBe(false);
    expect(r.modell.stand.quellen.unfaelle).toBe("gelesen");
    expect(r.modell.stand.gelesenAm.unfaelle).toBeTruthy();
  });

  it("② le jour d'un accident est celui de Berlin, quel que soit le fuseau du processus", () => {
    const a = unfaelleAuszug([{ id: "x", unfall_am: "2026-12-17T23:30:00Z", baustelle: "B" }, { id: "y", unfall_am: "2026-06-30T22:30:00Z", baustelle: "B" }, { id: "z", unfall_am: "kaputt", baustelle: "B" }]);
    expect(a.map((x) => x.datum)).toEqual(["2026-12-18", "2026-07-01", null]);
  });

  it("③ lecture absente, refusée ou tombée → « nicht gelesen », jamais 0 ; listes vides réelles → 0, pas un défaut", async () => {
    const aus = async () => { throw new Error("42501"); };
    for (const lesen of [lesenMit({ mappen: aus, verbandbuch: aus, verwaltung: aus }), lesenMit({ mappen: async () => null, verbandbuch: async () => ({ fehler: "x" }), verwaltung: async () => null })]) {
      const r = await lies("chefin", { an: alleAn, jeLaden: jeMit(lesen) });
      expect(r.art).toBe("innen");
      for (const k of ["auditmappen", "schulungen", "unfaelle"]) { expect(ngIds(r)).toContain(k); expect(r.modell.stand.quellen[k]).toBe("nicht gelesen"); }
    }
    const leer = await lies("chefin", { an: alleAn, jeLaden: jeMit(lesenMit({ mappen: async () => [], verbandbuch: async () => [], verwaltung: async () => verwaltungAuszug(null) })) });
    for (const k of ["auditmappen", "schulungen", "unfaelle"]) { expect(ngIds(leer)).not.toContain(k); expect(leer.modell.stand.quellen[k]).toBe("gelesen"); }
    expect(leer.modell.objekte.filter((o) => ["audit", "schulung", "unfall"].includes(o.art)).length).toBe(0);
  });

  it("④ droits : l'Auditmappe exige l'écran auditmappe, les Schulungen l'écran schulungen ; sans eux, rien ne part", async () => {
    const lesen = { mappen: vi.fn(async () => MAPPEN), verbandbuch: vi.fn(async () => VERBANDBUCH), verwaltung: vi.fn(async () => verwaltungAuszug(STATE)) };
    const je = jeQmBauen({ lesen });
    expect(await je.qm.auditmappen({ rechte: ["qmcockpit"] })).toBeNull();
    expect(await je.qm.schulungen({ rechte: ["qmcockpit"] })).toBeNull();
    expect(await je.qm.auditmappen({})).toBeNull();
    expect(lesen.mappen).not.toHaveBeenCalled();
    expect(lesen.verwaltung).not.toHaveBeenCalled();
    expect((await je.qm.auditmappen({ rechte: ["auditmappe"] })).length).toBe(1);
    expect((await je.qm.schulungen({ rechte: ["schulungen"] })).length).toBe(1);
    // un Mitarbeiter n'a pas de vue du lecteur : innenQuellenJe ne lit rien
    const basis = {};
    expect(await innenQuellenJe("qm", basis, { an: alleAn, rechte: [], mod: { ANSICHTEN: ["qmcockpit"] }, je: {}, jeNeu: {}, jeQm: jeQmBauen({ lesen }) })).toBe(basis);
    expect(lesen.verbandbuch).not.toHaveBeenCalled();
  });

  it("⑤ extraits à LISTE BLANCHE : ni titre, ni constat, ni personne, ni déroulement, ni partie du corps, ni arbeitsunfaehig", () => {
    const m = auditmappenAuszug(MAPPEN), u = unfaelleAuszug(VERBANDBUCH);
    expect(m).toEqual([{ id: "AM-1", status: "in Vorbereitung", von: "2026-12-01", bis: "2026-12-31" }]);
    expect(u).toEqual([{ id: "u1", datum: "2026-12-17", baustelle: "Baustelle Nord", status: "offen" }, { id: "u2", datum: "2026-12-01", baustelle: "Baustelle Nord", status: "abgeschlossen" }]);
    const j = JSON.stringify([m, u]);
    expect(/GEHEIM|ma_id|ma_name|hergang|koerperteil|zeuge|foto|arbeitsunfaehig|erste_hilfe|krank|profil/i.test(j)).toBe(false);
    expect(auditmappenAuszug(null)).toBeNull();
    expect(auditmappenAuszug({ refus: { code: "keine_berechtigung" } })).toBeNull();
    expect(unfaelleAuszug("x")).toBeNull();
    expect(Object.isFrozen(JE_QM_1220)).toBe(true);
  });

  it("⑥ lecture seule : le fichier n'appelle que liste() et verbandbuch(), aucune écriture, aucune paie, aucun Projekte", () => {
    const quelle = fs.readFileSync(path.join(__dirname, "..", "qmLesen1220.js"), "utf8").replace(/\/\/.*$/gm, "");
    expect(/\b(sSet|sEntfernen|sSeriell|dualSchreiben|insert|upsert|delete|remove|setItem|rpc|fetch|setInterval|setTimeout|postMessage|sende|melde|melden|bearbeiten|anlegen|zurueckziehen|wiederherstellen)\b|\.update\(/.test(quelle)).toBe(false);
    expect([...quelle.matchAll(/return (auditMappeRepository|arbeitsunfallRepository)\.(\w+)\(/g)].map((m) => `${m[1]}.${m[2]}`).sort()).toEqual(["arbeitsunfallRepository.verbandbuch", "auditMappeRepository.liste"]);
    const imports = [...quelle.matchAll(/(?:import|from)\s*\(?\s*["']([^"']+)["']/g)].map((m) => m[1]).sort();
    expect(imports).toEqual(["../../../data/repositories/auditMappe.js", "../../../lib/schalterKarte.js", "../../arbeitsunfall/repository.js", "../lesen/innen/_innen.js", "./verwaltungLesen1220.js"]);
    expect(new RegExp(["l", "ohn"].join(""), "i").test(quelle)).toBe(false);
    expect(/projekt/i.test(quelle)).toBe(false);
    expect(quelle.includes("state:personalakte")).toBe(false);
  });
});
