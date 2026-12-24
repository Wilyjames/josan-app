// ============================================================
//  M10-B1 (04.12.2026) — circuit Bestätigung, saisie WhatsApp au board.
//  ✓ dont la validation échoue (la clef ✓ reste vivante), puis ✕ validé,
//  puis ✓ quand l'homme se ravise : le troisième geste reprenait la clef du
//  PREMIER, `erfassen` rendait le PREMIER retour (horodaté avant le ✕) et la
//  validation le sautait (« neuere Entscheidung gilt ») — la Schicht restait
//  rouge alors que la dernière décision est « ✓ ». Une réponse différente
//  invalide désormais la clef de la réponse opposée. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { rueckRepository } from "../../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../../modules/bestaetigung/rueck.js";
import { rufSchluesselFuer, rufGegenSchluesselFuer } from "../../modules/bestaetigung/sendeSchluessel.js";

const TAG = "07.12-13.12.26";
const ARGS = { tag: TAG, name: "Ada Beispiel", umfang: "schicht", schichtKey: "b0:t2:p0" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(null); });

// Le board, geste par geste (mêmes lignes que `erfasse`).
const OFFENE = new Map();
let n = 0;
async function erfasse(antwort) {
  const ruf = rufSchluesselFuer({ ...ARGS, antwort });
  OFFENE.delete(rufGegenSchluesselFuer({ ...ARGS, antwort }));
  if (!OFFENE.has(ruf)) OFFENE.set(ruf, "r-b1-" + (++n));
  const r = { ...neueRueckmeldung({ ...ARGS, antwort, grund: "telefonisch", quelle: "telefon", erfasstVon: "Dispo" }),
    clientRequestId: OFFENE.get(ruf) };
  return { ruf, ret: await rueckRepository.erfassen(r) };
}

describe("B1 · ✓ échoué → ✕ validé → ✓ : le dernier ✓ pose son propre retour", () => {
  beforeEach(() => { OFFENE.clear(); n = 0; });
  it("le troisième geste ne reprend pas le retour du premier", async () => {
    const ja1 = await erfasse("bestaetigt");            // validation échouée : la clef ✓ reste
    const nein = await erfasse("abgelehnt");             // validé : la chaîne efface sa clef
    OFFENE.delete(nein.ruf);
    const ja2 = await erfasse("bestaetigt");
    expect(ja2.ret.antwort).toBe("bestaetigt");
    expect(ja2.ret.id).not.toBe(ja1.ret.id);
  });
  it("TÉMOIN · la logique d'hier (sans invalidation) rend le retour du PREMIER ✓", async () => {
    const alt = new Map(); let i = 0;
    const erfasseAlt = async (antwort) => {
      const ruf = rufSchluesselFuer({ ...ARGS, antwort });
      if (!alt.has(ruf)) alt.set(ruf, "r-alt-" + (++i));
      return { ruf, ret: await rueckRepository.erfassen({ ...neueRueckmeldung({ ...ARGS, antwort, grund: "telefonisch", quelle: "telefon", erfasstVon: "Dispo" }), clientRequestId: alt.get(ruf) }) };
    };
    const ja1 = await erfasseAlt("bestaetigt");
    const nein = await erfasseAlt("abgelehnt"); alt.delete(nein.ruf);
    const ja2 = await erfasseAlt("bestaetigt");
    expect(ja2.ret.id).toBe(ja1.ret.id);   // le défaut : le ✓ du jour est l'ancien retour, plus vieux que le ✕
  });
  it("GARDE · le même geste rejoué garde sa clef (un seul retour)", async () => {
    const a = await erfasse("bestaetigt");
    const b = await erfasse("bestaetigt");
    expect(b.ret.id).toBe(a.ret.id);
  });
  it("la clef opposée est bien celle de l'autre réponse", () => {
    expect(rufGegenSchluesselFuer({ ...ARGS, antwort: "abgelehnt" })).toBe(rufSchluesselFuer({ ...ARGS, antwort: "bestaetigt" }));
    expect(rufGegenSchluesselFuer({ ...ARGS, antwort: "bestaetigt" })).toBe(rufSchluesselFuer({ ...ARGS, antwort: "abgelehnt" }));
  });
  it("le board invalide la clef opposée AVANT de poser la sienne", () => {
    const ub = readFileSync(new URL("../../modules/bestaetigung/components/UnbestaetigtBoard.jsx", import.meta.url), "utf8");
    const iDel = ub.indexOf("OFFENE_RUFE.delete(rufGegenSchluesselFuer({ tag: week.tag, name, maId, umfang, schichtKey, antwort }));");
    const iSet = ub.indexOf("if (!OFFENE_RUFE.has(rufSchluessel)) OFFENE_RUFE.set(rufSchluessel");
    expect(iDel).toBeGreaterThan(0);
    expect(iDel).toBeLessThan(iSet);
  });
});
