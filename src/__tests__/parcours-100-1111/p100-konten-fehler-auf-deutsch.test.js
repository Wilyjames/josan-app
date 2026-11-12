// ROUGE VOULU : « Mein Konto › Team & Rollen » affiche « Edge Function returned a non-2xx status code » quand la porte admin-accounts répond 404/500/502 sans corps {error} — à verdir par la correction dans src/lib/kontenFehler.js
//
// PARCOURS 100 (11.11.2026, Administrator, Mein Konto). Mesuré à l'écran
// local : la liste des accès (et le bouton « Speichern » du profil) montre
// la phrase ANGLAISE et technique de supabase-js. Le module promet pourtant
// (son en-tête) : « Ce que l'écran doit DIRE, selon le statut — et jamais
// selon la seule phrase du serveur, qui sort en anglais ». La phrase brute
// vient de `error.message` (FunctionsHttpError), recopiée dans
// `serverWortlaut` puis rendue telle quelle par `kontenFehlerText` pour tout
// statut hors 0/401/403/402/429.
import { describe, it, expect } from "vitest";
import { adminAntwortFehler } from "../../lib/kontenFehler.js";

/** La forme exacte que rend `supabase.functions.invoke` quand la passerelle
 *  répond sans le corps JSON de la porte (fonction absente, 502 du proxy…). */
const httpFehler = (status, corps) => ({
  name: "FunctionsHttpError",
  message: "Edge Function returned a non-2xx status code",
  context: { status, json: async () => corps },
});

describe("P100-02 · le refus de la porte des comptes se dit en allemand", () => {
  for (const [st, corps] of [[404, {}], [500, null], [502, {}], [503, { message: "upstream" }], [504, {}]]) {
    it(`HTTP ${st} sans {error} : la phrase de la maison, pas la phrase de supabase-js`, async () => {
      const e = await adminAntwortFehler(httpFehler(st, corps));
      expect(e.message).not.toMatch(/Edge Function|non-2xx/);
      expect(e.message).toContain("Dieser Bereich konnte nicht geladen werden.");
      expect(e.message).toContain(String(st));
    });
  }
  it("le corps illisible (pas de JSON) : même règle", async () => {
    const e = await adminAntwortFehler({ name: "FunctionsHttpError", message: "Edge Function returned a non-2xx status code",
      context: { status: 502, json: async () => { throw new Error("kein JSON"); } } });
    expect(e.message).not.toMatch(/non-2xx/);
    expect(e.status).toBe(502);
  });
  it("le diagnostic garde le mot brut (serverWortlaut) — rien n'est jeté", async () => {
    const e = await adminAntwortFehler(httpFehler(502, {}));
    expect(e.serverWortlaut).toBe("Edge Function returned a non-2xx status code");
  });
  it("la phrase que la porte a ÉCRITE (corps {error}) reste montrée — inchangé", async () => {
    const e = await adminAntwortFehler(httpFehler(400, { error: "Unbekannte Rolle: controlling" }));
    expect(e.message).toBe("Unbekannte Rolle: controlling");
  });
});
