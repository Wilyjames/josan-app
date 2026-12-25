// ============================================================
//  SMART · CH13 (PLAN-SMART-1112) — LA FRONTIÈRE DES DONNÉES, TENUE PAR UN BANC.
//  (V5 §15 réponse 4 « aucun modèle », 07.10 ; appel `assistent-ki` du 27.10.)
//
//  RIEN N'EST RETIRÉ : la décision appartient au propriétaire
//  (docs/smart/CH13-FRONTIERE-DES-DONNEES.md). Le retrait est PRÉPARÉ derrière
//  l'interrupteur `smart.kein_modell` :
//   ① EIN : zéro appel au serveur, `kiBereit()` faux, rien n'est même
//     pseudonymisé ; l'assistant répond comme avant le 27.10 ;
//   ② AUS (défaut) : comme aujourd'hui — l'appel part, et le corps envoyé est
//     la sortie de `pseudonymisieren` : aucun nom en clair ;
//   ③ source : dans src/modules/assistent, `supabase.functions` n'est appelé
//     qu'à un seul endroit (ki.js), qui passe par la garde.
//  Rouge avant le chantier : ① (l'appel part malgré l'interrupteur).
//  Monde inventé. Aucun réseau : l'appel est un espion.
// ============================================================
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { kiUmschreiben, kiZuruecksetzen, kiBereit } from "../ki.js";
import { kiBereitFuer } from "../kiFluss.js";
import { pseudonymisieren } from "../../../lib/ki/pseudonym.js";
import { setSmartSchalterLeser } from "../../smart/schalter.js";

const WOERTER = { personen: ["Jonas Weber (erfunden)"], baustellen: ["Musterstadt Hbf"], kunden: ["Kunde X (erfunden)"] };
const FRAGE = "Kann Jonas Weber (erfunden) morgen in Musterstadt Hbf für Kunde X (erfunden)?";
const spion = () => {
  const aufrufe = [];
  const aufruf = async (body) => { aufrufe.push(body); return { data: { art: "umschreibung", satz: body.frage } }; };
  return { aufrufe, aufruf };
};
const EIN = () => setSmartSchalterLeser(() => ({ "smart.kein_modell": "ein" }));
const AUS = () => setSmartSchalterLeser(() => ({}));

beforeEach(() => kiZuruecksetzen());
afterEach(() => setSmartSchalterLeser(null));

describe("SMART · CH13 — aucun modèle quand l'interrupteur le dit", () => {
  it("① EIN : zéro appel, zéro pseudonymisation, kiBereit faux", async () => {
    EIN();
    const s = spion();
    expect(await kiUmschreiben(FRAGE, { woerter: WOERTER, aufruf: s.aufruf })).toBeNull();
    expect(s.aufrufe).toHaveLength(0);
    expect(kiBereit()).toBe(false);
    expect(kiBereitFuer(kiUmschreiben)).toBe(false);
  });

  it("① EIN : seule la valeur « ein » coupe", async () => {
    setSmartSchalterLeser(() => ({ "smart.kein_modell": "an" }));
    const s = spion();
    await kiUmschreiben(FRAGE, { woerter: WOERTER, aufruf: s.aufruf });
    expect(s.aufrufe).toHaveLength(1);
  });

  it("② AUS : comme aujourd'hui, l'appel part — et seulement pseudonymisé", async () => {
    AUS();
    expect(kiBereit()).toBe(true);
    const s = spion();
    const r = await kiUmschreiben(FRAGE, { woerter: WOERTER, aufruf: s.aufruf });
    expect(s.aufrufe).toHaveLength(1);
    const body = JSON.stringify(s.aufrufe[0]);
    for (const geheim of ["Jonas", "Weber", "Musterstadt", "Kunde X"]) expect(body, geheim).not.toContain(geheim);
    expect(s.aufrufe[0].frage).toBe(pseudonymisieren(FRAGE, WOERTER).text);
    // Les noms reviennent intacts dans la phrase reformulée.
    expect(r && r.satz).toBe(FRAGE);
  });

  it("③ source : deux appels serveur dans src/modules/assistent (ki.js, et ohrServer.js depuis le 25.12.), et chacun passe par la garde", () => {
    const dir = path.resolve(__dirname, "..");
    const dateien = [];
    const lauf = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === "__tests__") continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) lauf(p); else if (/\.(js|jsx|mjs)$/.test(e.name)) dateien.push(p);
    } };
    lauf(dir);
    const mit = dateien.filter((f) => /supabase\.functions|functions\.invoke/.test(fs.readFileSync(f, "utf8")));
    expect(mit.map((f) => path.basename(f)).sort()).toEqual(["ki.js", "ohrServer.js"]);
    const ohr = fs.readFileSync(path.join(dir, "ohrServer.js"), "utf8"), h = ohr.slice(ohr.indexOf("export async function ohrHoeren"));
    expect(ohr).toMatch(/ohrServerAn = \(\) => .*KEIN_MODELL/); expect(h.indexOf("ohrServerAn()")).toBeGreaterThan(-1); expect(h.indexOf("ohrServerAn()")).toBeLessThan(h.indexOf("aufruf({"));
    const ki = fs.readFileSync(path.join(dir, "ki.js"), "utf8");
    // La garde est lue AVANT toute pseudonymisation et tout appel.
    const k = ki.slice(ki.indexOf("export async function kiUmschreiben"));
    expect(k.indexOf("keinModell()")).toBeGreaterThan(-1);
    expect(k.indexOf("keinModell()")).toBeLessThan(k.indexOf("pseudonymisieren("));
  });
});
