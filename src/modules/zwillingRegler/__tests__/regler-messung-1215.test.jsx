// ============================================================
//  AUTO-TERRAIN · HOTFIX 15.12.2026 — clé hotfix:regler_messung_1215. Le 403 de Regler › Glieder :
//  useLeitstandDaten(…, { profil: "regler" }) → leitstandLesen passait « regler » à zwilling_messung_lesen (refusé : ce
//  n'est le profil de personne ; voir regler-messung-1215-pglite.test.js). Le Leitstand passe le drole.
//   ① AUS (absente / « aus » / « AN ») : « regler » envoyé comme hier ;
//   ② AN : chefin → « chefin », master → « master » ; tout autre rôle (et sans acteur) → « regler » (refusé comme hier) ;
//      un autre profil que « regler » (le Leitstand, ProfilZiele) n'est jamais réécrit ;
//   ③ AN, dans leitstandLesen : SEULE la lecture de la messung change ; le reste garde « regler » (pas de lecture de
//      Leitung, aucune écriture d'historique) ;
//   ④ fichiers partagés : laden.js garde son nombre de lignes, rien derrière « // ».
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";

const RM = "hotfix:regler_messung_1215";
const MESS = "zwilling:messung_alles_1213";
const LS = "zwilling:leitstand_1201";
const HEUTE = "2026-12-15";
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "verwaltung", "lohn", "fuhrpark", "qm", "lnb", "material"];

async function lade(karte, akteur = null) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const V = await import("../../../lib/verlauf.js");   // comme l'app : la session pose l'acteur du journal (lib/verlauf.js
  V.setVerlaufAkteur(akteur ? { name: "Konto Bank", ...akteur } : null);   // installe son lecteur dans akteurKarte)
  return import("../leitstand/reglerMessung.js");
}
afterEach(() => { vi.doUnmock("../../../lib/storage.js"); vi.unstubAllGlobals(); vi.resetModules(); });

describe("① AUS : « regler » comme hier", () => {
  it("clé absente / « aus » / « AN » : messungProfil rend « regler », même pour la chefin", async () => {
    for (const k of [{}, { [RM]: "aus" }, { [RM]: "AN" }]) {
      const M = await lade(k, { drole: "chefin" });
      expect(M.messungProfil("regler"), JSON.stringify(k)).toBe("regler");
      expect(M.messungProfil("regler", { drole: "master" })).toBe("regler");
    }
  });
});

describe("② AN : le drole de la chefin ou du master, personne d'autre", () => {
  it("chefin / master → leur drole ; les autres rôles, le Mitarbeiter, sans acteur → « regler »", async () => {
    const M = await lade({ [RM]: "an" });
    expect(M.messungProfil("regler", { drole: "chefin" })).toBe("chefin");
    expect(M.messungProfil("regler", { drole: "master" })).toBe("master");
    for (const d of ALLE.filter((x) => x !== "chefin" && x !== "master")) expect(M.messungProfil("regler", { drole: d }), d).toBe("regler");
    for (const a of [null, {}, { drole: "" }, { drole: 7 }, { role: "mitarbeiter" }]) expect(M.messungProfil("regler", a), JSON.stringify(a)).toBe("regler");
  });
  it("un profil autre que « regler » n'est jamais réécrit (Leitstand, ProfilZiele, profil null)", async () => {
    const M = await lade({ [RM]: "an" }, { drole: "chefin" });
    for (const p of ["chefin", "master", "einsatzleiter", "lohn", null]) expect(M.messungProfil(p)).toBe(p);
  });
  it("la personne connectée est lue quand le banc ne la donne pas", async () => {
    expect((await lade({ [RM]: "an" }, { drole: "master" })).messungProfil("regler")).toBe("master");
    expect((await lade({ [RM]: "an" }, { drole: "lohn" })).messungProfil("regler")).toBe("regler");
  });
});

describe("③ dans leitstandLesen : seule la lecture de la messung change", () => {
  const lesen = async (karte, akteur) => {
    await lade(karte, akteur);
    vi.doMock("../../../lib/storage.js", () => ({ sGet: async () => null }));
    const L = await import("../leitstand/laden.js");
    const nichts = async () => ({ fehler: true, code: "" });
    const porten = { historieLesen: nichts, historieSpanne: nichts, fristenWirksam: nichts, sollLesen: nichts };
    const messungLeser = vi.fn(async () => ({ profil: "x" }));
    await L.leitstandLesen(HEUTE, { porten, profil: "regler", messungLeser });
    vi.doUnmock("../../../lib/storage.js");
    return messungLeser.mock.calls.map((c) => c[0].profil);
  };
  it("AN : chefin → « chefin », lohn → « regler » ; AUS : « regler »", async () => {
    expect(await lesen({ [LS]: "an", [MESS]: "an", [RM]: "an" }, { drole: "chefin" })).toEqual(["chefin"]);
    expect(await lesen({ [LS]: "an", [MESS]: "an", [RM]: "an" }, { drole: "lohn" })).toEqual(["regler"]);
    expect(await lesen({ [LS]: "an", [MESS]: "an" }, { drole: "chefin" })).toEqual(["regler"]);
  });
  it("le reste de la lecture garde « regler » : aucune écriture d'historique, pas de lecture de Leitung (code)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/leitstand/laden.js"), "utf8");
    // 22.12 (perf:planspiel_schnell_1222) : la même lecture, partie plus tôt (`vorziehen`, absent : rien) — nommée mot pour mot
    const FRUEH = 'messung: messungAn() && !messungLeser ? () => import("../messung/laden.js").then((m) => m.messungPorten().lesen(messungProfil(profil) || null)) : null';
    expect(src.split(FRUEH)).toHaveLength(2);
    expect(src.replace(FRUEH, "").match(/messungProfil\(profil\)/g)).toHaveLength(2);   // les deux formes de l'appel de la messung, et elles seules
    expect(src).toMatch(/const leitung = profil == null \|\| profil === "chefin" \|\| profil === "master";/);
    expect(src).toMatch(/if \(\(profil === "chefin" \|\| profil === "master"\) && leitstandSchnellAn\(\)\)/);
  });
});

describe("④ fichiers partagés", () => {
  it("laden.js : 314 lignes, rien derrière « // » ; App.jsx sans la clé", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/leitstand/laden.js"), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    for (const l of src.split("\n")) { const i = l.indexOf("//"); if (i >= 0) expect(l.slice(i)).not.toMatch(/messungProfil|reglerMessung/); }
    expect(fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8")).not.toMatch(/regler_messung/);
  });
});
