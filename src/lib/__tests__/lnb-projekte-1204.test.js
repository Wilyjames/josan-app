// ============================================================
//  04.12 (décision de la propriétaire, DECISIONS-PROPRIETAIRE.md : « oui c est neccessaire ») — le LN-Management (lnb)
//  VOIT l'écran « Projekte », pour atteindre LN-Versand. Droit de VOIR seulement : l'arrivée ne change pas, « ln » reste son écran de métier,
//  aucun droit d'écrire sur les projets ni les Nachträge (rechteDienst inchangé), aucune migration (le serveur lui
//  donnait déjà projekte.select : ln_manager, 20260912220000).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { DISPO_ALLOW, startAnsicht, metierAnsicht, darfSchreiben, STATS_BASE } from "../roles.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { rechteDienst } from "../dienste.js";
import { lnVersandEinstieg } from "../../modules/projekte/lnVersand/lnVersandEinstieg.js";
import { lnMailSetzen } from "../../modules/projekte/lnVersand/lnVersandDaten.js";

afterEach(() => { lnMailSetzen(null); _readFromFuerBank(null); });

describe("lnb voit Projekte", () => {
  it("« projekte » est dans sa liste, juste après « ln » ; le reste de la liste est celui d'hier", () => {
    expect(DISPO_ALLOW.lnb).toEqual([...STATS_BASE, "ln", "projekte", "speicher", "msgs", "todos", "konto", "showroom"]);
    expect(DISPO_ALLOW.lnb.indexOf("projekte")).toBe(DISPO_ALLOW.lnb.indexOf("ln") + 1);
  });
  it("son arrivée ne change pas (la Lage, comme hier) et son écran de métier reste « ln » — jamais « projekte »", () => {
    const heute = startAnsicht("lnb");
    const liste = DISPO_ALLOW.lnb, gestern = liste.filter((v) => v !== "projekte");
    let vorher;
    try { DISPO_ALLOW.lnb = gestern; vorher = startAnsicht("lnb"); } finally { DISPO_ALLOW.lnb = liste; }
    expect(heute).toBe(vorher);
    expect(heute).not.toBe("projekte");
    expect(metierAnsicht("lnb")).toBe("ln");
  });
  it("aucun droit d'écrire : ni projet, ni Nachtrag, ni décision de Nachtrag", () => {
    for (const b of ["projekte", "nachtrag", "nachtrag_entscheiden"]) {
      expect(rechteDienst.darf(b, "lnb"), b).toBe(false);
      expect(darfSchreiben(b, "lnb"), b).toBe(false);
    }
  });
  it("LN-Versand lui apparaît dans Projekte (sonder.ln_mail_senden, clé AN)", () => {
    lnMailSetzen(true); _readFromFuerBank({ "ln:mail_ms_1203": "an" });
    const e = lnVersandEinstieg([{ id: "projekte", titel: "Projekte & Nachträge" }], {}, "lnb");
    expect(e.sichtbar).toBe(true);
    expect(e.bereiche.map((b) => b.id)).toContain("lnversand");
  });
  it("le serveur lui donnait déjà la lecture des projets (ln_manager : projekte.select) — aucune migration neuve", () => {
    const m = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql"), "utf8");
    expect(m).toContain("('ln_manager', 'projekte.select')");
  });
});
