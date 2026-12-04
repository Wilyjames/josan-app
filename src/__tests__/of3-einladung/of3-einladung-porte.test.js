// OF-3 (M12) — la porte admin-accounts (Deno, non exécutable sous vitest) : lecture de la source.
// Les trois appels d'hier restent présents MOT POUR MOT, en repli (`heute`) ; le nouveau chemin n'est qu'un détour.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const src = fs.readFileSync(path.join(process.cwd(), "supabase/functions/admin-accounts/index.ts"), "utf8");
describe("admin-accounts sous auth:einladung_ms_1203", () => {
  it("invite / reinvite / resetPassword passent par einladungOderSupabase avec l'appel d'hier en repli", () => {
    expect(src).toContain('await einladungOderSupabase(admin, "invite", "einladung", email, redirectTo, () => admin.auth.admin.inviteUserByEmail(email, redirectTo ? { redirectTo } : undefined));');
    expect(src).toContain('await einladungOderSupabase(admin, "recovery", "einladung", email, redirectTo, () => admin.auth.resetPasswordForEmail(email,');
    expect(src).toContain('await einladungOderSupabase(admin, "recovery", "passwort", normalizedEmail, redirectTo, () => admin.auth.resetPasswordForEmail(normalizedEmail, redirectTo ? { redirectTo } : undefined));');
    expect(src.match(/inviteUserByEmail\(/g).length).toBe(1);
    expect(src.match(/resetPasswordForEmail\(/g).length).toBe(2);
  });
  it("l'invitation de test @josan-test.invalid reste inchangée (generateLink sans envoi)", () => {
    expect(src).toContain('const ohneMail = Deno.env.get("JOSAN_EINLADUNG_OHNE_MAIL") === "1"');
  });
  it("delivery « ms_graph » seulement quand Microsoft a envoyé ; sinon la valeur d'hier", () => {
    expect(src).toContain('delivery: ohneMail ? "nicht_gesendet_testadresse" : (inv && MS_ZUGESTELLT.has(inv) ? "ms_graph" : "smtp_accepted"),');
    expect(src).toContain('delivery: rMs ? "ms_graph" : "smtp_accepted", art: "passwort_link" });');
    expect(src).toContain('delivery: pMs ? "ms_graph" : "smtp_accepted", spur: gespurt });');
  });
  it("le journal du chemin Microsoft ne reçoit que le code assaini ; aucun action_link hors du module pur", () => {
    const teil = src.slice(src.indexOf("const MS_ZUGESTELLT"));
    expect(teil).toContain('protokoll: (code: string) => console.error("admin-accounts: ms-versand", code)');
    expect(src).not.toMatch(/action_link/);
    expect((teil.match(/console\./g) || []).length).toBe(2);
    expect(teil).toContain('catch { console.error("admin-accounts: ms-versand", "modul_fehlt"); return await heute(); }');
  });
  it("échec Graph (M3) : réponse claire 502, jamais de repli sur Supabase/Brevo, sur les trois chemins", () => {
    expect(src).toContain('if (invErr) { if (msFehlgeschlagen(invErr)) return msFehlerAntwort();');
    expect(src).toContain('if (rErr) { if (msFehlgeschlagen(rErr)) return msFehlerAntwort();');
    expect(src).toContain('if (error) { if (msFehlgeschlagen(error)) return msFehlerAntwort();');
    expect(src).toContain('return json({ error: "Einladung über Microsoft fehlgeschlagen – bitte Absender prüfen", grund: "ms_versand" }, 502);');
    expect(src).toContain('return !!e && e.quelle === "ms_versand";');
  });
  it("F1 (M3) : l'existence du compte est lue AVANT generateLink, pour ne retirer qu'un compte né de cet appel", () => {
    expect(src).toContain('kontoVorhanden: async (e: string) => (await alleAuthKonten(admin)).some((u) => normalizeEmail(u.email) === e) });');
  });
});
