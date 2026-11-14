// ============================================================
//  H9 (train 42) — LA GARDE DU BANC DE MESURE.
//
//  H9 demande des mesures. Une mesure qui irait les chercher dans le staging
//  ou en prod serait une faute : ce lot n'ouvre ni l'un ni l'autre, et ne lit
//  jamais la prod. Ce banc le PROUVE sur le texte du script, et tient aussi
//  l'autre moitié de l'honnêteté : un banc cassé sort en 2, il n'écrit pas un
//  chiffre inventé, et le CSV dit dans quel monde il a été mesuré.
//
//  `pruefen()` est exporté : si un jour un autre script de mesure entre au
//  couloir PERF, on le passe au même tamis.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const SCRIPT = "scripts/perf/h9-mesure/mesure-ecrans.mjs";

/** Les hôtes qu'un banc de mesure n'a RIEN à connaître. */
const VERBOTEN = [
  [/\bjosan[a-z0-9-]*\.(de|com|app|net)\b/i, "un domaine de production"],
  [/https:\/\/[a-z0-9-]+\.supabase\.co(?!")/i, "une URL Supabase qui n'est pas le double local"],
  [/\bstaging\.(?!localhost)[a-z]/i, "un hôte de staging"],
  [/process\.env\.(VITE_)?SUPABASE_(URL|ANON|SERVICE)/i, "les clés du vrai serveur"],
  [/\bSUPABASE_SERVICE_ROLE\b/i, "la clé service_role"],
];

/** Rend la liste des raisons de REFUSER un script de mesure. Vide = il passe. */
export function pruefen(texte) {
  const raisons = [];
  for (const [re, quoi] of VERBOTEN) if (re.test(texte)) raisons.push("cite " + quoi);
  if (!/127\.0\.0\.1/.test(texte)) raisons.push("ne sert rien depuis 127.0.0.1");
  if (!/route\.abort\(\)/.test(texte)) raisons.push("ne coupe pas le réseau extérieur");
  if (!/process\.exit\(2\)/.test(texte)) raisons.push("ne sort pas en 2 quand le banc est cassé");
  return raisons;
}

describe("H9 · le banc de mesure ne touche jamais le staging ni la prod", () => {
  const S = lire(SCRIPT);

  it("① le script passe le tamis", () => {
    expect(pruefen(S)).toEqual([]);
  });

  it("② témoins : le tamis attrape ce qu'il doit attraper", () => {
    expect(pruefen('const u = "https://app.josan.de/";' + S)).toContain("cite un domaine de production");
    // Deux motifs attrapent cette ligne (les clés du vrai serveur, et service_role) :
    // le tamis doit la REFUSER, peu importe lequel parle le premier.
    expect(pruefen('const k = process.env.SUPABASE_SERVICE_ROLE_KEY;' + S).join(" "))
      .toMatch(/service_role|vrai serveur/);
    expect(pruefen(S.replace(/127\.0\.0\.1/g, "0.0.0.0"))).toContain("ne sert rien depuis 127.0.0.1");
    expect(pruefen(S.replace(/route\.abort\(\)/g, "route.continue()"))).toContain("ne coupe pas le réseau extérieur");
    expect(pruefen(S.replace(/process\.exit\(2\)/g, "process.exit(0)"))).toContain("ne sort pas en 2 quand le banc est cassé");
  });

  it("③ tout ce qui n'est pas le double local est COMPTÉ et bloqué, pas laissé passer", () => {
    expect(S, "les appels extérieurs sont retenus pour être dits").toMatch(/fremd\.push/);
    expect(S, "et le rapport les nomme").toMatch(/réseau extérieur/);
  });

  it("④ un banc cassé ne rend aucun chiffre : il sort en 2", () => {
    expect(S).toMatch(/aucun tirage n'est allé au bout — rien à écrire/);
    expect(S, "le build absent sort aussi en 2").toMatch(/kaputt\("dist"/);
    expect(S, "le monde qui ne se bâtit pas sort en 2").toMatch(/kaputt\("welt"/);
  });

  it("⑤ le CSV dit dans quel monde il a été mesuré, et ce qu'il ne prouve pas", () => {
    expect(S, "le monde est nommé").toMatch(/Monde de banc LOCAL/);
    expect(S, "ni staging ni prod, écrit dans le fichier lui-même").toMatch(/NI staging NI prod/);
    expect(S, "les secondes ne sont pas comparables, et c'est dit").toMatch(/PAS comparables/);
    expect(S, "l'heure de la mesure est dans l'en-tête").toMatch(/mesure=\$\{JETZT\}/);
    expect(S, "la colonne que ce banc NE PEUT PAS remplir vaut '-'").toMatch(/req_plus_1s/);
    expect(S).toMatch(/"-"/);
  });

  it("⑥ les cinq constats de l'audit sont nommés, avec leur numéro", () => {
    for (const n of ["AUD-D19-G1-001", "AUD-D19-G1-002", "AUD-D19-G1-011", "AUD-D19-G1-013", "AUD-D03-G1-005"]) {
      expect(S, n + " doit être cité : sinon on ne sait pas ce qui est mesuré").toContain(n);
    }
  });

  it("⑦ le « +530 ms » exige la médiane de 5 tirages au moins, et le script sait les faire", () => {
    expect(S, "la réserve de la relecture est écrite").toMatch(/MÉDIANE d'au moins 5 tirages/);
    expect(S, "et l'outil existe").toMatch(/--tirages/);
    expect(S, "la médiane est une vraie médiane, pas une moyenne").toMatch(/const med =/);
  });

  it("⑧ aucune donnée de paie ni nom de personne n'est lu", () => {
    expect(S).not.toMatch(/lohnabrechnung|gehalt|iban|stundenlohn/i);
    expect(S, "le compte vient du monde de banc, pas d'un nom écrit ici").toMatch(/KONTEN\.find/);
  });

  it("⑨ les CSV de la mesure sont au dépôt, avec leur en-tête", () => {
    for (const f of ["scripts/perf/h9-mesure/PERF.csv", "scripts/perf/h9-mesure/PERF-salarie.csv"]) {
      expect(fs.existsSync(path.resolve(process.cwd(), f)), f + " manque : H9 sans chiffres n'est pas H9").toBe(true);
      const t = lire(f);
      expect(t, f + " : le monde").toMatch(/Monde de banc LOCAL/);
      expect(t, f + " : ni staging ni prod").toMatch(/NI staging NI prod/);
      expect(t, f + " : l'heure").toMatch(/mesure=20\d\d-\d\d-\d\dT/);
      expect(t, f + " : le nombre de tirages ABOUTIS").toMatch(/aboutis=\d+/);
      expect(t, f + " : les colonnes").toMatch(/ecran,tirages,ms_median/);
      expect(t.split("\n").filter((l) => l && !l.startsWith("#") && !l.startsWith("ecran")).length,
        f + " : au moins une ligne mesurée").toBeGreaterThan(0);
    }
  });

  it("⑩ le rapport dit ce que la mesure NE prouve pas", () => {
    const R = lire("scripts/perf/h9-mesure/RAPPORT-H9.md");
    expect(R, "les secondes ne sont pas comparables").toMatch(/PAS comparables/);
    expect(R, "le Verlauf n'a pas été exercé : le monde n'a aucun journal").toMatch(/aucune ligne\s*\n?\s*de journal|aucune ligne de journal/);
    expect(R, "le crash n'est pas reproduit, et c'est dit").toMatch(/non reproduit/i);
    expect(R, "le +530 ms n'est ni confirmé ni infirmé").toMatch(/n'est pas confirmé ni infirmé/);
    for (const n2 of ["AUD-D19-G1-001", "AUD-D19-G1-002", "AUD-D19-G1-011", "AUD-D19-G1-013", "AUD-D03-G1-005"]) {
      expect(R, n2 + " doit figurer au rapport").toContain(n2);
    }
    expect(R, "et les correctifs sont NOMMÉS, c'est ce que le train 42 demande").toMatch(/H9-C1/);
  });
});
