// ============================================================
//  09.11.2026 · KOMM-12 · lot ③ (le propriétaire : « créer un nouveau groupe avec les Mitarbeiter de la Dispo qu'on veut ;
//  les fonctionnalités d'une messagerie, à part l'appel, côté Dispo ») :
//   ① « Neue Gruppe » native : tri des candidats (Dispo d'abord), vérification avant l'envoi ;
//   ② quitter un groupe (démo = serveur : le dernier Verwalter ne part pas seul) ;
//   ③ le câblage dans KommTeam : panneau « grp », « Gruppe verlassen », « Stummschalten », « Für alle löschen »
//      sur MES messages de Ganzes Team, d'Alle et des groupes — par les RPC déjà en prod.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { gruppeKandidaten, neueGruppeFehler } from "../komm/neueGruppe.js";
import { _gruppenDemo, _demoZuruecksetzen, _gruppenRpc, GRUPPE_NAME_MAX } from "../../chat/gruppen.js";
import { _stummDemo, _stummRpc, dmStumm } from "../komm/dmStumm.js";
import { sSet } from "../../../lib/storage.js";

const K = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");
const G = readFileSync(new URL("../gruppe.js", import.meta.url), "utf8");

describe("KOMM-12 ③ · Neue Gruppe et gestes de messagerie", () => {
  it("① candidats : la Dispo d'abord, par nom, filtre sans accents ; vérification", () => {
    const l = [{ id: "b", name: "Zoé", seite: "baustelle" }, { id: "a", name: "Ömer", seite: "dispo" }, { id: "c", name: "Anna", seite: "dispo" }, { name: "sans id", seite: "dispo" }];
    const r = gruppeKandidaten(l);
    expect(r.dispo.map((k) => k.id)).toEqual(["c", "a"]);
    expect(r.andere.map((k) => k.id)).toEqual(["b"]);
    expect(gruppeKandidaten(l, "omer").dispo.map((k) => k.id)).toEqual(["a"]);
    expect(gruppeKandidaten(null)).toEqual({ dispo: [], andere: [] });
    expect(neueGruppeFehler("  ", ["a"])).toBe("Gruppenname fehlt");
    expect(neueGruppeFehler("x".repeat(GRUPPE_NAME_MAX + 1), ["a"])).toBe("Gruppenname ist zu lang");
    expect(neueGruppeFehler("Nord", [])).toBe("Mindestens ein Mitglied wählen");
    expect(neueGruppeFehler("Nord", ["a"])).toBeNull();
  });

  describe("② quitter un groupe", () => {
    beforeEach(() => _demoZuruecksetzen());
    it("créer avec les membres choisis, puis le groupe s'ouvre ; un membre qui n'est pas Verwalter part", async () => {
      const id = await _gruppenDemo.anlegen("Nord", "allgemein", ["demo-eva", "demo-anna"]);
      const g = await _gruppenDemo.lesen(id);
      expect(g.mitglieder.map((m) => m.id).sort()).toEqual(["demo-anna", "demo-eva", "demo-ich"]);
      await expect(_gruppenDemo.verlassen(id)).rejects.toThrow(/Verwalter/);   // seul Verwalter, d'autres restent → refus (comme le serveur)
    });
    it("le RPC est bien team_gruppe_verlassen", () => {
      expect(String(_gruppenRpc.verlassen)).toContain('rpc("team_gruppe_verlassen", { p_gruppe: g })');
    });
  });

  it("③ câblage KommTeam (aucun bouton d'appel ajouté)", () => {
    expect(K).toContain('else if (panel === "grp") links = <NeueGruppe kandidatenLaden={gKandidaten} onAnlegen={gAnlegen}');
    expect(K).toContain('const id = await gruppenServer.anlegen(name, "allgemein", ids);');
    expect(K).toContain('data-anker="team.neu.gruppe"');
    expect(K).not.toMatch(/<TeamGruppen /);
    expect(K).toContain('{ k: "verlassen", i: "back", l: "Gruppe verlassen"');
    expect(K).toContain('l: gruppe.stumm ? "Stummschaltung aufheben" : "Stummschalten"');
    expect(K).toContain("await dispoGruppeRepository.zurueckziehen(meinIch, m.id)");
    expect(K).toContain("await teamServer.alleZurueckziehen(m.id)");
    expect(K).toContain("await gruppenServer.zurueckziehen(m.id)");
    expect(K).toContain('{onLoeschen && mein && m.roh && !m.poll && !m.event && !m.zurueckgezogen && <button');
    expect(K).toContain("kopfMehr={[...kopfMehr, archivPunkt(zeile)].filter(Boolean)} onLoeschen={onLoeschen}");
    expect(G).toContain('zurueckziehen: (_ich, id) => rpc("dispo_gruppe_zurueckziehen", { p_id: id })');
    expect(K).not.toMatch(/Anruf starten|Videoanruf/);
  });
  it("④ sourdine d'une conversation privée : RPC de prod, démo réversible, icône dans la liste", async () => {
    await sSet("demo:dispo-dm-stumm", []);
    await _stummDemo.setzen("u-1", true); await _stummDemo.setzen("u-1", true);
    expect(await _stummDemo.lesen()).toEqual([{ partner: "u-1", stumm: true }]);
    await _stummDemo.setzen("u-1", false);
    expect(await _stummDemo.lesen()).toEqual([]);
    await expect(dmStumm.setzen(null, true)).rejects.toThrow(/ohne Konto/);
    expect(String(_stummRpc.setzen)).toMatch(/"dispo_dm_stumm_setzen",\s*\{\s*p_partner: partner,\s*p_stumm: !!an\s*\}/);
    expect(String(_stummRpc.lesen)).toMatch(/"dispo_dm_stumm_lesen"/);
    expect(K).toContain("await dmStumm.setzen(kollege.id, !stummDm.has(String(kollege.id)));");
    expect(K).toContain('{stummZeilen.has(z.id) && <span className="km-stumm"');
  });
});
