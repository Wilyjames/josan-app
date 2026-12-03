// OF-2 (M12) — revue de sécurité M3 : ce que la porte de supabase/functions/ln-mail/index.ts doit tenir (Deno.serve n'est
// pas exécutable sous vitest : le banc lit la source et vérifie l'ordre des gardes).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const src = fs.readFileSync(path.join(process.cwd(), "supabase/functions/ln-mail/index.ts"), "utf8");
const pos = (s) => { const i = src.indexOf(s); expect(i, s).toBeGreaterThan(-1); return i; };

describe("porte de ln-mail", () => {
  it("n°1 : « faellig » réservé au service — un utilisateur reçoit 403 AVANT toute action", () => {
    const garde = pos('if (!dienst && aktion === "faellig") return antworten({ ok: false, grund: "recht" }, 403);');
    expect(garde).toBeLessThan(pos('if (aktion === "faellig") {'));
    expect(pos('} else if (aktion !== "faellig") return antworten({ ok: false, grund: "aktion" }, 400);')).toBeLessThan(garde);
  });
  it("n°6 : texte > 8000 refusé (400) avant toute action", () => {
    const g = pos("b.text.length > K.TEXT_MAX)) return antworten({ ok: false, grund: \"text_zu_lang\"");
    expect(g).toBeLessThan(pos('if (aktion === "testmail") {'));
  });
  it("n°3/n°5 : l'envoi passe par versandAusfuehren avec la re-vérification serveur et la reprise de la même boîte", () => {
    pos('pruefen: async () => { const { data: ok } = await sb.rpc("ln_mail_freigabe_pruefen", { p_id: b.id }); return ok === true; }');
    pos("const absender = b.wieder && b.absender ? b.absender : a.absender;");
    expect(src).not.toMatch(/graphSenden|\/messages\/\$\{|\/send"/);
  });
  it("n°4 : les envois pendants sont rattrapés au début du passage du tic, avec cloche", () => {
    expect(pos('sb.rpc("ln_mail_haengende_aufraeumen")')).toBeLessThan(pos("for (const p of buero) {\n    const projekt = projektSicht"));
  });
  it("n°2 : curseur par boîte ; n°8 : rattachement par projet (lnGehoertZuProjekt + projets Büro)", () => {
    pos('sb.rpc("ln_mail_eingang_seit", { p_postfach: adresse, p_neu: null })');
    pos("K.lnGehoertZuProjekt({ projekt: r.projekt, anr: r.anr, variante: r.variante }, projekt, bueroSichten)");
  });
});
