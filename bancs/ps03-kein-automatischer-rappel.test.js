// ============================================================
//  AUDIT plan-schicht · PS-03 (06.11.2026, banc ROUGE sur a1f95e4a4) — banc de SOURCE.
//  Wortlaut : « le Einsatzplaner doit pouvoir avoir la notification et il doit
//  avoir des rappels pour dire que tel mitarbeiter n'a pas bestätigt son programme ».
//  En prod, le seul rappel automatique (erinnerungen_verarbeiten, déclencheurs
//  zuweisung_basis / bestaetigung_erinnerung_setzen) vit sur `zuweisungen`, et
//  `zuweisungen` n'est écrite QUE par le backfill manuel (20261026200200). Côté
//  client, l'avis Dispo « bestaetigung_offen » n'existe que dans les données démo
//  (notifications/repository.js:86). La recette prod (lecture, pour A) est dans l'audit.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const MIG = path.join(process.cwd(), "supabase", "migrations");
const migs = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql"));
function walk(d, out = []) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) { if (f.name !== "__tests__") walk(p, out); }
    else if (/\.(js|jsx)$/.test(f.name)) out.push(p);
  }
  return out;
}

describe("PS-03 · aucun rappel automatique « tel MA n'a pas bestätigt » n'atteint l'Einsatzplaner", () => {
  it("① `zuweisungen` (support du rappel serveur) est écrite par autre chose que le backfill", () => {
    const schreiber = migs.filter((f) => /insert\s+into\s+(public\.)?zuweisungen\b/i.test(fs.readFileSync(path.join(MIG, f), "utf8")))
      .filter((f) => !/backfill/.test(f));
    expect(schreiber).not.toEqual([]);
  });

  it("② un producteur NON démo émet un avis Dispo « bestätigung offen / überfällig »", () => {
    const prod = walk(path.join(process.cwd(), "src")).filter((p) => !/\/demo\//.test(p))
      .filter((p) => /typ:\s*"bestaetigung_offen"/.test(fs.readFileSync(p, "utf8")))
      .filter((p) => !/notifications\/repository\.js$/.test(p));   // :86 = jeu démo (DEMO_NOTIFS)
    expect(prod).not.toEqual([]);
  });
});
