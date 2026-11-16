// ============================================================
//  10.11.2026 · audit2 restes R9 (Team N1) — le client de la création de groupe
//  (chat/gruppeAnlegen.js), par le VRAI chemin (`_gruppenRpc.anlegen`, celui de
//  TeamGruppen.jsx et de KommTeam.jsx).
//
//  ORDRE « client tolérant → migration » : le code est en prod AVANT la
//  migration 20261110110500. Le banc joue donc LES DEUX ÉTATS du serveur :
//   ÉTAT A — migration absente : PostgREST répond PGRST202 (ou Postgres 42883)
//            à team_gruppe_anlegen_einmal ; le client appelle l'ancienne
//            fonction EXACTEMENT comme avant, et ne redemande la neuve que dix
//            minutes plus tard ;
//   ÉTAT B — migration posée : réponse perdue puis nouvel essai = la MÊME clé,
//            donc UN groupe ; après un succès, clé neuve.
//  Le serveur inventé suit la règle prouvée au banc PGlite
//  (audit2-serveur/sql3-gruppe-anlegen-einmal-pglite). Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const srv = vi.hoisted(() => ({ rufe: [], antwort: () => ({ data: null, error: null }) }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { srv.rufe.push([name, args]); return srv.antwort(name, args); } } }));

import { _gruppenRpc } from "../gruppen.js";
import { gruppeAnlegenEinmal, anlegenSignatur, _anlegenZuruecksetzen } from "../gruppeAnlegen.js";
import { SCHLANK_WIEDER_MS } from "../bilderSchlank.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const A = "u-anna", B = "u-ben";

/** Le serveur inventé. `verliere` : la prochaine réponse se perd APRÈS l'écriture (réseau). */
function welt({ migration }) {
  const w = { migration, gruppen: [], schluessel: new Map(), verliere: 0, fehlCode: "PGRST202", ablehnen: null };
  const anlegen = (args) => { const id = "g-" + (w.gruppen.length + 1); w.gruppen.push({ id, name: args.p_name, typ: args.p_typ, mitglieder: args.p_mitglieder }); return id; };
  srv.antwort = (name, args) => {
    if (name === "team_gruppe_anlegen_einmal" && !w.migration)
      return { data: null, error: { code: w.fehlCode, message: "Could not find the function public.team_gruppe_anlegen_einmal(p_anfrage, p_mitglieder, p_name, p_typ) in the schema cache" } };
    if (w.ablehnen) return { data: null, error: w.ablehnen };
    let id;
    if (name === "team_gruppe_anlegen_einmal") {
      id = w.schluessel.get(args.p_anfrage);
      if (!id) { id = anlegen(args); w.schluessel.set(args.p_anfrage, id); }
    } else if (name === "team_gruppe_anlegen") id = anlegen(args);
    else return { data: null, error: { code: "PGRST202", message: "unbekannt" } };
    if (w.verliere > 0) { w.verliere -= 1; return { data: null, error: { message: "TypeError: Failed to fetch" } }; }
    return { data: id, error: null };
  };
  return w;
}
const namen = () => srv.rufe.map((r) => r[0]);
const schluessel = () => srv.rufe.filter((r) => r[0] === "team_gruppe_anlegen_einmal").map((r) => r[1].p_anfrage);

beforeEach(() => { _anlegenZuruecksetzen(); srv.rufe.length = 0; });

describe("ÉTAT A — la migration n'est pas posée : exactement comme avant", () => {
  it("le groupe se crée par l'ancienne fonction, avec les arguments d'avant (aucune clé)", async () => {
    const w = welt({ migration: false });
    expect(await _gruppenRpc.anlegen("Nachtschicht Nord", "allgemein", [A, B])).toBe("g-1");
    expect(namen()).toEqual(["team_gruppe_anlegen_einmal", "team_gruppe_anlegen"]);
    expect(srv.rufe[1][1]).toEqual({ p_name: "Nachtschicht Nord", p_typ: "allgemein", p_mitglieder: [A, B] });
    expect(w.gruppen).toEqual([{ id: "g-1", name: "Nachtschicht Nord", typ: "allgemein", mitglieder: [A, B] }]);
  });

  it("Postgres 42883 est lu comme PGRST202 : même repli", async () => {
    const w = welt({ migration: false }); w.fehlCode = "42883";
    expect(await _gruppenRpc.anlegen("Tagschicht", "projekt", [])).toBe("g-1");
    expect(namen()).toEqual(["team_gruppe_anlegen_einmal", "team_gruppe_anlegen"]);
  });

  it("« la fonction manque » se retient dix minutes, puis le client retrouve la migration seul", async () => {
    const w = welt({ migration: false });
    const rpc = async (name, args) => { srv.rufe.push([name, args]); const { data, error } = srv.antwort(name, args); if (error) { const e = new Error(error.message); e.code = error.code; throw e; } return data; };
    const t0 = 1_800_000_000_000;
    await gruppeAnlegenEinmal(rpc, "Eins", "allgemein", [], t0);
    await gruppeAnlegenEinmal(rpc, "Zwei", "allgemein", [], t0 + 1000);
    await gruppeAnlegenEinmal(rpc, "Drei", "allgemein", [], t0 + SCHLANK_WIEDER_MS - 1);
    expect(namen()).toEqual(["team_gruppe_anlegen_einmal", "team_gruppe_anlegen", "team_gruppe_anlegen", "team_gruppe_anlegen"]);
    w.migration = true; srv.rufe.length = 0;
    await gruppeAnlegenEinmal(rpc, "Vier", "allgemein", [], t0 + SCHLANK_WIEDER_MS + 1);
    expect(namen()).toEqual(["team_gruppe_anlegen_einmal"]);
    expect(w.gruppen.map((g) => g.name)).toEqual(["Eins", "Zwei", "Drei", "Vier"]);
  });

  it("un refus de l'ancienne fonction remonte tel quel (pas de repli silencieux, pas de second appel)", async () => {
    const w = welt({ migration: false }); w.ablehnen = { code: "42501", message: "Keine Berechtigung" };
    await expect(_gruppenRpc.anlegen("Verboten", "allgemein", [])).rejects.toMatchObject({ code: "42501", message: "Keine Berechtigung" });
    expect(namen()).toEqual(["team_gruppe_anlegen_einmal", "team_gruppe_anlegen"]);
    expect(w.gruppen).toEqual([]);
  });
});

describe("ÉTAT B — la migration est posée : une demande, un groupe", () => {
  it("la clé part avec la demande : un uuid, et les arguments d'avant", async () => {
    welt({ migration: true });
    expect(await _gruppenRpc.anlegen("Nachtschicht Nord", "allgemein", [A, B])).toBe("g-1");
    expect(namen()).toEqual(["team_gruppe_anlegen_einmal"]);
    const { p_anfrage, ...rest } = srv.rufe[0][1];
    expect(p_anfrage).toMatch(UUID);
    expect(rest).toEqual({ p_name: "Nachtschicht Nord", p_typ: "allgemein", p_mitglieder: [A, B] });
  });

  it("LE CAS DE L'AUDIT — le groupe est créé, la réponse se perd, on retape « Anlegen » : la MÊME clé, UN seul groupe", async () => {
    const w = welt({ migration: true }); w.verliere = 2;
    await expect(_gruppenRpc.anlegen("Nachtschicht Nord", "allgemein", [A, B])).rejects.toThrow(/Failed to fetch/);
    await expect(_gruppenRpc.anlegen("Nachtschicht Nord", "allgemein", [A, B])).rejects.toThrow(/Failed to fetch/);
    expect(await _gruppenRpc.anlegen("Nachtschicht Nord", "allgemein", [B, A]), "l'ordre des membres ne fait pas une autre demande").toBe("g-1");
    const k = schluessel();
    expect(k.length).toBe(3);
    expect(new Set(k).size, "trois envois, une clé").toBe(1);
    expect(w.gruppen.length, "sans la clé : trois groupes du même nom").toBe(1);
    expect(namen().includes("team_gruppe_anlegen"), "jamais l'ancienne fonction quand la neuve répond").toBe(false);
  });

  it("après un succès, la clé est neuve : créer exprès un second groupe identique reste possible", async () => {
    const w = welt({ migration: true });
    expect(await _gruppenRpc.anlegen("Nachtschicht Nord", "allgemein", [A])).toBe("g-1");
    expect(await _gruppenRpc.anlegen("Nachtschicht Nord", "allgemein", [A])).toBe("g-2");
    expect(new Set(schluessel()).size).toBe(2);
    expect(w.gruppen.length).toBe(2);
  });

  it("une saisie DIFFÉRENTE après un échec est une autre demande : clé neuve (jamais le groupe d'une autre saisie)", async () => {
    const w = welt({ migration: true }); w.verliere = 1;
    await expect(_gruppenRpc.anlegen("Nachtschicht Nord", "allgemein", [A])).rejects.toThrow();
    expect(await _gruppenRpc.anlegen("Tagschicht Süd", "projekt", [B])).toBe("g-2");
    const k = schluessel();
    expect(k[0]).not.toBe(k[1]);
    expect(w.gruppen.map((g) => g.name)).toEqual(["Nachtschicht Nord", "Tagschicht Süd"]);
    expect(anlegenSignatur("N", "allgemein", [A, B])).toBe(anlegenSignatur("N", "allgemein", [B, A]));
    expect(anlegenSignatur("N", "allgemein", [A])).not.toBe(anlegenSignatur("N", "projekt", [A]));
    expect(anlegenSignatur("N", "allgemein", [A])).not.toBe(anlegenSignatur("N ", "allgemein", [A]));
  });

  it("un refus du serveur (droit, nom) remonte tel quel ; la saisie corrigée garde sa propre clé", async () => {
    const w = welt({ migration: true }); w.ablehnen = { code: "22023", message: "Name fehlt oder ist zu lang" };
    await expect(_gruppenRpc.anlegen("x".repeat(81), "allgemein", [])).rejects.toMatchObject({ code: "22023" });
    expect(namen(), "un refus n'est pas « la fonction manque » : pas d'ancien appel").toEqual(["team_gruppe_anlegen_einmal"]);
    w.ablehnen = null;
    expect(await _gruppenRpc.anlegen("Kurzer Name", "allgemein", [])).toBe("g-1");
    expect(w.gruppen.length).toBe(1);
  });
});

describe("les écrans passent par ce chemin, et rien n'est écrit sur l'appareil", () => {
  const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
  it("gruppen.js : `anlegen` délègue à gruppeAnlegenEinmal ; plus d'appel direct à l'ancienne RPC", () => {
    const g = lies("../gruppen.js");
    expect(g).toContain("anlegen: (name, typ, mitglieder) => gruppeAnlegenEinmal(rpc, name, typ, mitglieder),");
    expect(g).not.toContain('rpc("team_gruppe_anlegen"');
    expect(g).toContain('import { gruppeAnlegenEinmal } from "./gruppeAnlegen.js";');
  });
  it("les deux écrans appellent `anlegen` du serveur de groupes", () => {
    expect(lies("../components/TeamGruppen.jsx")).toContain("await server.anlegen(n, typ, hinzu)");
    expect(lies("../../dispoteam/komm/KommTeam.jsx")).toContain('await gruppenServer.anlegen(name, "allgemein", ids)');
  });
  it("la clé vit en mémoire : aucun localStorage / sessionStorage, import statique (aucun morceau paresseux)", () => {
    const s = lies("../gruppeAnlegen.js").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(s).not.toMatch(/localStorage|sessionStorage|import\(/);
  });
});
