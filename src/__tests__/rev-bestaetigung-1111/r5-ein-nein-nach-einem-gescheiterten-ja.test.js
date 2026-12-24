// ============================================================
//  REVUE bestaetigung · 11.11.2026 · D1 — TRANCHÉ (délégation du 10.11).
//  Au board, « ✓ » dont la validation échoue, puis « ✕ » sur la même
//  Schicht : la porte `erfassen` dédoublonne par clef d'envoi et rendait le
//  PREMIER retour — le refus s'écrivait « bestätigt ». Joué sur le magasin
//  avec la clef que le board fabrique (`rufSchluesselFuer`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { rueckRepository, RUECK_KEY } from "../../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../../modules/bestaetigung/rueck.js";
import { rufSchluesselFuer } from "../../modules/bestaetigung/sendeSchluessel.js";

const TAG = "12.10-18.10.26";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(null); });

const OFFENE = new Map();   // comme OFFENE_RUFE du board : la clef vit tant que la chaîne n'a pas réussi
async function erfasse(antwort) {
  const ruf = rufSchluesselFuer({ tag: TAG, name: "Ada Beispiel", umfang: "schicht", schichtKey: "b0:t2:p0", antwort });
  if (!OFFENE.has(ruf)) OFFENE.set(ruf, "r-" + OFFENE.size + "-" + antwort);
  const r = { ...neueRueckmeldung({ tag: TAG, name: "Ada Beispiel", umfang: "schicht", schichtKey: "b0:t2:p0", antwort, grund: "telefonisch", quelle: "telefon", erfasstVon: "Dispo" }),
    clientRequestId: OFFENE.get(ruf) };
  return rueckRepository.erfassen(r);
}

describe("D1 · ✓ échoué puis ✕ : c'est le refus qui part", () => {
  it("le second geste (autre réponse) pose son propre retour, « abgelehnt »", async () => {
    const ja = await erfasse("bestaetigt");          // … la validation qui suit échoue : la clef reste
    const nein = await erfasse("abgelehnt");
    expect(nein.antwort).toBe("abgelehnt");
    expect(nein.id).not.toBe(ja.id);
  });

  it("GARDE · le même geste rejoué garde sa clef : un seul retour au magasin", async () => {
    const a = await erfasse("abgelehnt");
    const b = await erfasse("abgelehnt");
    expect(b.id).toBe(a.id);
    expect(MEM[RUECK_KEY]).toHaveLength(1);
  });

  it("GARDE · nom (graphie), étendue et Schicht restent dans la clef", () => {
    const k = (o) => rufSchluesselFuer({ tag: TAG, name: "Ada Beispiel", umfang: "schicht", schichtKey: "b0:t2:p0", antwort: "bestaetigt", ...o });
    expect(k({ name: "ada  beispiel" })).toBe(k({}));
    expect(k({ umfang: "woche" })).not.toBe(k({}));
    expect(k({ schichtKey: "b0:t3:p0" })).not.toBe(k({}));
    expect(k({ tag: "19.10-25.10.26" })).not.toBe(k({}));
  });

  it("le board fabrique sa clef avec la réponse (même fonction)", () => {
    const ub = readFileSync(new URL("../../modules/bestaetigung/components/UnbestaetigtBoard.jsx", import.meta.url), "utf8");
    expect(ub).toContain("const rufSchluessel = rufSchluesselFuer({ tag: week.tag, name, maId, umfang, schichtKey, antwort });");
  });
});
