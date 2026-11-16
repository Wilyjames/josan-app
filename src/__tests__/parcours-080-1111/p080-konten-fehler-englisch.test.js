// ROUGE VOULU : Mein Konto › Team & Rollen affiche l'anglais brut de supabase-js « Edge Function returned a non-2xx status code » quand admin-accounts répond 404/500/502/503 sans phrase — à verdir par la correction dans src/lib/kontenFehler.js
// ============================================================
//  PARCOURS 080 (QM · navigation, profil, réglages) — F-080-3.
//
//  Joué au navigateur (build local, monde de banc) : le QM ouvre « Mein Konto ».
//  La section « TEAM & ROLLEN » (QM lit la liste par ansicht.diagnose) appelle
//  admin-accounts ; la fonction répond sans corps `{error}` (404 non déployée,
//  500 plantée, 502/503 passerelle) → la ligne du tableau ET le toast disent :
//      « Edge Function returned a non-2xx status code »
//  Phrase anglaise, technique, sans issue. La doctrine du module (kontenFehler.js,
//  en tête de kontenFehlerText) : « jamais selon la seule phrase du serveur, qui
//  sort en anglais » — seul un 400 (ou un `grund` posé par la porte) garde la phrase.
//  Ici, le mot gardé n'est même pas celui du serveur : c'est le `message` générique
//  de FunctionsHttpError, recopié par adminAntwortFehler (l.137) faute de corps.
// ============================================================
import { describe, it, expect } from "vitest";
import { adminAntwortFehler, kontenFehlerText } from "../../lib/kontenFehler.js";

const GENERISCH = "Edge Function returned a non-2xx status code";
/** La forme exacte que rend `supabase.functions.invoke` (même modèle que agenten-szenario-s32). */
const httpFehler = (status, corps) => ({ name: "FunctionsHttpError", message: GENERISCH, context: { status, json: async () => corps } });

describe("P080 · F-080-3 — une panne d'admin-accounts se dit en allemand", () => {
  for (const st of [404, 500, 502, 503]) {
    it(`HTTP ${st} sans phrase du serveur : l'écran ne recrache pas le message générique anglais`, async () => {
      const e = await adminAntwortFehler(httpFehler(st, {}));
      expect(e.status).toBe(st);                       // le fait reste porté (S32)
      expect(e.serverWortlaut).toBe(GENERISCH);        // le mot brut reste pour le diagnostic (S32)
      expect(e.message).not.toMatch(/Edge Function|non-2xx/i);
      expect(e.message).toMatch(/konnte nicht geladen werden/);
      expect(e.message).toContain(String(st));
    });
  }
  it("un corps illisible (502 de passerelle, HTML) ne fait pas non plus parler supabase-js", async () => {
    const e = await adminAntwortFehler({ name: "FunctionsHttpError", message: GENERISCH, context: { status: 502, json: async () => { throw new Error("kein JSON"); } } });
    expect(e.message).not.toMatch(/Edge Function|non-2xx/i);
  });
  it("garde-fou : un 400 GARDE sa phrase (décision S32), un `grund` aussi", () => {
    expect(kontenFehlerText(400, "Unbekannte Rolle: controlling")).toBe("Unbekannte Rolle: controlling");
    expect(kontenFehlerText(409, "Konto besteht schon", "konto_besteht")).toBe("Konto besteht schon");
  });
});
