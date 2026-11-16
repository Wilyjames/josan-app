// VERT (était rouge voulu) : Mein Konto → Team & Rollen affiche « Edge Function returned a non-2xx status code » (anglais technique) quand la liste des accès ne se lit pas — verdi par la correction dans src/lib/kontenFehler.js (kontenFehlerText, dernière ligne)
// ============================================================
//  PARCOURS 070 (Geschäftsführung · Mein Konto / réglages), 11.11.2026.
//
//  JOUÉ AU NAVIGATEUR : GF → Mein Konto. Sous « TEAM & ROLLEN », à la place
//  du tableau, et dans le toast : « Edge Function returned a non-2xx status
//  code ». Au banc la porte `admin-accounts` répondait 404 ; en production
//  c'est le cas de tout 404/5xx dont le corps ne porte pas `error` (crash
//  ou délai de la fonction, passerelle 502/503/504).
//
//  CAUSE : `kontenFehlerText` garde le wortlaut du serveur en dernier
//  recours (`return wortlaut || …`) ; or ce wortlaut-là n'est pas le
//  serveur, c'est la phrase générique de supabase-js (`FunctionsHttpError`)
//  que `adminAntwortFehler` reprend de `error.message` faute de corps. La
//  doctrine du module (« jamais selon la seule phrase du serveur, qui sort
//  en anglais ») n'est pas tenue pour ce cas.
// ============================================================
import { describe, it, expect } from "vitest";
import { adminAntwortFehler, kontenFehlerText } from "../../lib/kontenFehler.js";

const SDK = "Edge Function returned a non-2xx status code";
const fehlerMit = (status, body) => ({ name: "FunctionsHttpError", message: SDK,
  context: { status, json: async () => { if (body === undefined) throw new SyntaxError("Unexpected end of JSON input"); return body; } } });

describe("P070-04 · l'échec de la liste des accès se dit en allemand", () => {
  for (const st of [404, 500, 502, 503, 504]) {
    it(`HTTP ${st} sans corps : pas la phrase anglaise du SDK`, async () => {
      const e = await adminAntwortFehler(fehlerMit(st, undefined));
      expect(e.message).not.toMatch(/Edge Function|non-2xx/i);
      expect(e.message).toMatch(/konnte nicht geladen werden/);
      expect(e.status).toBe(st);
      expect(e.serverWortlaut, "le mot brut reste pour le diagnostic").toBe(SDK);
    });
  }
  it("un refus que le serveur explique garde sa phrase (doctrine inchangée)", async () => {
    const e = await adminAntwortFehler(fehlerMit(400, { error: "Unbekannte Rolle" }));
    expect(e.message).toBe("Unbekannte Rolle");
    expect(kontenFehlerText(403, SDK)).toBe("Keine Berechtigung");
  });
});
