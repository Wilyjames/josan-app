// Ordre n°119 (compte 3, lot c3/v2-zuordnung-server-1220) — « Zuordnung bestätigen » gardé AUSSI au serveur, sous fix:v2_zuordnung_server_1220.
// Stockage existant (public.v2_signal_marken, ligne « zuordnung-1220:<empreinte> »), aucune migration. Clé AUS = le bloc d'hier, à l'octet
// (fixtures/zuordnung-server-1220.vorher.json = sortie de 97cb936e80) ; AN = le serveur d'abord, localStorage en repli. Aucun nom, motif ni montant.
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

vi.mock("../signale.js", async (orig) => {
  const m = await orig();
  return { ...m, v2Signale: (...a) => { const x = m.v2Signale(...a); const zb = globalThis.__ZB; return zb ? { ...x, dossiers: x.dossiers.map((d) => ({ ...d, zuBestaetigen: zb })) } : x; } };
});
const { SignalMarken } = await import("../SignalMarken.jsx");
const { zuordnungBestaetigen, zuordnungStandZuruecksetzen } = await import("../ZuordnungBestaetigen1220.jsx");
const { zuordnungFuer } = await import("../../propagation/sichtbarkeit.js");
const Z = await import("../zuordnungServer1220.js");
const { markenAusZeilen } = await import("../marken.js");
const { getanAusMarken } = await import("../l1.js");

const VORHER = JSON.parse(readFileSync(new URL("./fixtures/zuordnung-server-1220.vorher.json", import.meta.url), "utf8"));
const S = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const VS = [{ a: "ereignis:panne:fahrzeug:v1", b: "ereignis:panne:fahrzeug:v2", stand: "zu_bestaetigen", grund: "Nur ähnlicher Text — Zuordnung bitte bestätigen" }];
const BASIS = { "concept:v2_signal_zustaende_1218": "an", "concept:v2_zuordnung_bestaetigen_1220": "an" };
const AN = { ...BASIS, [Z.V2_ZUORDNUNG_SERVER]: "an" };
const mit = (k) => schalterLeserSetzen(() => k);
const html = (p) => r(h(SignalMarken, { stand: S(), engagementId: "KW51-2026|2|2", profil: p }));
const sk = (p) => zuordnungFuer(VS, p)[0].schluessel;
const filt = (s) => s.replace(/[0-9][0-9.,]*[\s]*(€|EUR|Std\.?|h)([^A-Za-z]|$)/g, "###$2");
/** Une base en mémoire : mêmes règles que v2_signal_marken (une ligne par (dossier_id, profil), la première heure reste). */
function basis({ kaputt = false } = {}) {
  const zeilen = new Map(); const rufe = [];
  return { zeilen, rufe, tor: {
    lesen: async (p) => { rufe.push(["lesen", p]); if (kaputt) throw Object.assign(new Error("relation does not exist"), { code: "42P01" }); return [...zeilen.values()].filter((z) => z.profil === p); },
    schreiben: async (z) => { rufe.push(["schreiben", z]); if (kaputt) throw Object.assign(new Error("permission denied"), { code: "42501" }); const k = `${z.dossier_id}|${z.profil}`; const alt = zeilen.get(k); zeilen.set(k, { ...z, gelesen_am: (alt && alt.gelesen_am) || z.gelesen_am }); return true; },
  } };
}

afterEach(() => { schalterLeserSetzen(null); globalThis.__ZB = undefined; zuordnungStandZuruecksetzen(); Z._zuordnungServerLeeren(); });

describe("① AUS : à l'octet", () => {
  for (const p of ["chefin", "einsatzleiter"]) it(`${p} : clé absente, « aus », « AN », « 1 » → la sortie de 97cb936e80, avant et après le geste local`, () => {
    alsProfil(p);
    for (const w of [undefined, "aus", "AN", "1"]) {
      mit(w === undefined ? BASIS : { ...BASIS, [Z.V2_ZUORDNUNG_SERVER]: w }); globalThis.__ZB = VS; zuordnungStandZuruecksetzen();
      expect(html(p)).toBe(VORHER[`${p}|vor`]);
      zuordnungBestaetigen(p, sk(p), "2026-12-20T10:00:00.000Z");
      expect(html(p)).toBe(VORHER[`${p}|nach`]);
    }
  });
  it("AUS : rien n'est lu ni écrit, même avec une porte ; un état serveur présent ne change pas la sortie", async () => {
    alsProfil("chefin"); mit(BASIS); globalThis.__ZB = VS;
    const b = basis(); Z.zuordnungTorSetzen(b.tor);
    expect(await Z.zuordnungServerLaden("chefin")).toBe(false);
    expect(await Z.zuordnungServerSchreiben("chefin", sk("chefin"), "2026-12-20T10:00:00.000Z")).toEqual({ ok: false, grund: "aus" });
    expect(b.rufe).toEqual([]);
    mit(AN); await Z.zuordnungServerSchreiben("chefin", sk("chefin"), "2026-12-20T10:00:00.000Z");   // un état serveur existe…
    mit(BASIS); expect(html("chefin")).toBe(VORHER["chefin|vor"]);                                     // …la clé AUS l'ignore
  });
  it("sans la clé du lot 2 : la clé serveur seule ne montre rien de plus", () => {
    alsProfil("chefin"); mit({ "concept:v2_signal_zustaende_1218": "an", [Z.V2_ZUORDNUNG_SERVER]: "an" }); globalThis.__ZB = VS;
    expect(html("chefin")).not.toContain("data-v2-zuordnung");
  });
});

describe("② AN : le serveur d'abord", () => {
  it("écrit UNE ligne « zuordnung-1220:<empreinte> » au profil (heure, version 0), une seule fois", async () => {
    mit(AN); const b = basis(); Z.zuordnungTorSetzen(b.tor);
    expect(await Z.zuordnungServerSchreiben("chefin", sk("chefin"), "2026-12-20T10:00:00.000Z")).toEqual({ ok: true });
    expect(await Z.zuordnungServerSchreiben("chefin", sk("chefin"), "2026-12-20T11:00:00.000Z")).toEqual({ ok: true, schon: true });
    expect(b.rufe.filter(([a]) => a === "schreiben").map(([, z]) => z)).toEqual([{ dossier_id: `zuordnung-1220:${sk("chefin")}`, profil: "chefin", gelesen_am: "2026-12-20T10:00:00.000Z", version: 0 }]);
    expect(Z.zuordnungServerStand()).toEqual({ [`chefin|${sk("chefin")}`]: "2026-12-20T10:00:00.000Z" });
  });
  it("un autre appareil : la lecture du serveur montre « bestätigt (gespeichert) », bouton grisé, sans marque locale", async () => {
    alsProfil("chefin"); mit(AN); globalThis.__ZB = VS;
    const b = basis(); b.zeilen.set("x", { dossier_id: `zuordnung-1220:${sk("chefin")}`, profil: "chefin", gelesen_am: "2026-12-19T08:00:00+00:00" });
    b.zeilen.set("y", { dossier_id: "KW51-2026|2|2", profil: "chefin", gelesen_am: "2026-12-19T08:00:00+00:00" });   // une marque de signal : ignorée ici
    Z.zuordnungTorSetzen(b.tor);
    expect(html("chefin")).toBe(VORHER["chefin|vor"]);   // avant la lecture : le bouton d'hier
    expect(await Z.zuordnungServerLaden("chefin")).toBe(true);
    expect(await Z.zuordnungServerLaden("chefin")).toBe(false);   // une fois par profil
    expect(b.rufe.filter(([a]) => a === "lesen")).toEqual([["lesen", "chefin"]]);
    const x = html("chefin");
    expect(x).toContain('data-v2-zuordnung-zeile="bestaetigt"'); expect(x).toContain("Zuordnung bestätigt (gespeichert).");
    expect(x).not.toContain("nur bei dir gemerkt"); expect(x).toMatch(/data-v2-zuordnung-knopf=""[^>]*disabled/);
    expect(x).toContain('title="Zuordnung schon bestätigt (gespeichert)"');   // S38 (audit-knopf-ohne-grund) : le bouton refusé dit pourquoi, sous la clé serveur seule (AUS : aucun title)
    expect(html("einsatzleiter")).not.toContain("gespeichert");   // pour ce profil seulement
  });
  it("repli : table absente ou droit refusé → false, état vide, la marque locale d'hier", async () => {
    alsProfil("chefin"); mit(AN); globalThis.__ZB = VS;
    const b = basis({ kaputt: true }); Z.zuordnungTorSetzen(b.tor);
    expect(await Z.zuordnungServerLaden("chefin")).toBe(false);
    const w = await Z.zuordnungServerSchreiben("chefin", sk("chefin"), "2026-12-20T10:00:00.000Z");
    expect(w.ok).toBe(false); expect(w.grund).toMatch(/permission/);
    expect(Z.zuordnungServerStand()).toEqual({});
    zuordnungBestaetigen("chefin", sk("chefin"), "2026-12-20T10:00:00.000Z");
    const x = html("chefin"); const T = ' title="Zuordnung schon bestätigt (nur bei dir gemerkt)"';
    expect(x).toContain(T); expect(x.replace(T, "")).toBe(VORHER["chefin|nach"]);   // « nur bei dir gemerkt », comme hier ; seul ajout sous la clé AN : le title du bouton refusé (S38)
  });
  it("sans porte (pas de client de la base) : rien, repli local", async () => {
    mit(AN);
    expect(await Z.zuordnungServerLaden("chefin")).toBe(false);
    expect(await Z.zuordnungServerSchreiben("chefin", "abc", "2026-12-20T10:00:00.000Z")).toEqual({ ok: false, grund: "keine Verbindung" });
  });
});

describe("③ les lignes sont inertes pour les marques des signaux", () => {
  it("zuordnungAusZeilen ne garde que le préfixe ; markenAusZeilen / getanAusMarken n'en tirent aucun geste", () => {
    const zeilen = [{ dossier_id: "zuordnung-1220:abc", profil: "chefin", gelesen_am: "2026-12-20T10:00:00Z" }, { dossier_id: "KW51", profil: "chefin", gelesen_am: "2026-12-20T10:00:00Z" }, { dossier_id: "zuordnung-1220:", profil: "chefin", gelesen_am: "x" }, { dossier_id: "zuordnung-1220:d", profil: "", gelesen_am: "x" }];
    expect(Z.zuordnungAusZeilen(zeilen)).toEqual({ "chefin|abc": "2026-12-20T10:00:00Z" });
    const m = markenAusZeilen([zeilen[0]]);
    expect(m["zuordnung-1220:abc|chefin"]).toEqual({ gelesen: true, uebernommen: false, ausgefuehrt: false, ergebnisGeprueft: false });
    expect(getanAusMarken(m)).toEqual({});
  });
  it("aucun nom, motif ni montant ; l'empreinte seule part au serveur", async () => {
    alsProfil("chefin"); mit(AN); globalThis.__ZB = VS; const b = basis(); Z.zuordnungTorSetzen(b.tor);
    await Z.zuordnungServerSchreiben("chefin", sk("chefin"), "2026-12-20T10:00:00.000Z");
    expect(JSON.stringify(b.rufe)).not.toMatch(/ereignis|fahrzeug|panne/);
    expect(filt(html("chefin"))).not.toMatch(/Krank|Urlaub|Lohn|€|EUR|ereignis:/i);
  });
});
