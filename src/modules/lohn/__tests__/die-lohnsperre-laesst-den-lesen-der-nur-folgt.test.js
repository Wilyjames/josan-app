// ============================================================
//  Q23 — LA SERRURE DE LA PAIE LAISSE LIRE CELUI QUI NE FAIT QUE SUIVRE.
//  Décision de Wilfrid, 02.09.2026.
//
//  Le Bloc 15 (mission 48) du Wortlaut dit mot pour mot : « Le suivi doit être
//  accessible au : Lohnmanager ; Einsatzleiter ; Geschäftsführer ; Admin. »
//  L'écran le savait déjà — LohnBereich ne montre à l'Einsatzleitung que le
//  suivi, sans saisie ni validation. La base, elle, lui fermait la porte : la
//  serrure du 13.08 ne nommait que trois rôles.
//
//  LA DIFFICULTÉ QUE CE BANC GARDE : jusqu'au 02.09, UNE seule permission
//  gouvernait lire ET écrire — `app_state_lesbar` jugeait la lecture et, faute
//  de mieux, l'écriture. Donner la lecture à l'Einsatzleitung lui aurait donné
//  l'écriture par la même porte. La part restante du n°403 a séparé les deux
//  prédicats ; Q23 s'en sert. Si demain quelqu'un refait de `lohn.select` la
//  clé de l'écriture, ③ tombe.
//
//  Ce banc lit LE TEXTE de la migration et celui de l'écran, jamais un résumé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit des FICHIERS,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");
const SQL = lies("supabase", "migrations", "20260902190000_q23_lohn_lesen_einsatzleitung.sql");
const SUITE = lies("supabase", "migrations", "20260902180000_n403_suite_schreibrecht.sql");
const ECRAN = lies("src", "modules", "lohn", "components", "LohnBereich.jsx");

describe("Q23 — la serrure de la paie laisse lire celui qui ne fait que suivre", () => {
  it("① l'Einsatzleitung entre dans la serrure, en LECTURE", () => {
    expect(SQL).toMatch(/\('einsatzleiter',\s*'lohn\.select'\)/);
  });

  it("② l'ÉCRITURE de la paie devient une permission à elle, pour les trois rôles qui l'écrivaient hier", () => {
    const genannt = [...SQL.matchAll(/\('([a-z_]+)',\s*'lohn\.write'\)/g)].map((m) => m[1]).sort();
    expect(genannt).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
  });

  it("③ LA CHARNIÈRE : l'Einsatzleitung n'écrit pas la paie, et `lohn.select` n'est jamais la clé d'écriture", () => {
    expect(SQL).not.toMatch(/\('einsatzleiter',\s*'lohn\.write'\)/);
    expect(SQL).toMatch(/when public\.app_state_ist_lohn\(p_key\)\s*then public\.authorize\('lohn\.write'\)/);
    const fkt = SQL.slice(SQL.indexOf("create or replace function public.app_state_schreibbar"));
    expect(fkt).not.toMatch(/lohn\.select/);
  });

  it("④ la part restante du n°403 reste intacte dans le même prédicat", () => {
    expect(SQL).toMatch(/when p_key = 'state:verwaltung'\s*then public\.authorize\('verwaltung\.write'\)/);
    expect(SUITE).toMatch(/verwaltung\.write/);
  });

  it("⑤ hors paie et hors state:verwaltung, écrire vaut exactement lire — rien d'autre ne change", () => {
    expect(SQL).toMatch(/else public\.app_state_lesbar\(p_key\)/);
    expect(SQL).not.toMatch(/alter policy/i);
    expect(SQL).not.toMatch(/drop /i);
  });

  it("⑥ l'écran tenait déjà sa part : l'Einsatzleitung n'y voit que le suivi", () => {
    expect(ECRAN).toMatch(/const nurSuivi = drole === "einsatzleiter"/);
  });
});
