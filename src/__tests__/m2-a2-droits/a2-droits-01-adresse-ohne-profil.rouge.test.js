// ============================================================
//  M2.a2-droits (13.11.2026) — FAUTE-A2-droits-01 (MAJEUR), banc ROUGE.
//
//  hatRecht(name) sans profil juge le profil AKTUELL de lib/rechte.js. Ce
//  profil n'est posé que par setRechteProfil(), et AUCUN fichier de src/ ne
//  l'appelle : AKTUELL vaut toujours null, hatRecht(name) est toujours FAUX.
//  adresseNurRechtGesperrt() (lib/baustelleCascade.js:3182) l'appelle ainsi :
//  sous EIN (read_from["stammdaten.adresse_nur_recht"] = "ein"), le verrou est
//  fermé pour TOUT le monde, même pour un profil qui porte
//  baustellen.adresse_bearbeiten — l'adresse d'un chantier supprimé reste au
//  carnet et le rendu dit « adresse conservée ».
//  Le banc l-refus-6/w4-kaskade-adresse-ohne-recht ne le voit pas : il
//  remplace hatRecht par un double (vi.mock) et passe `darf` à la main.
//  Données inventées. Aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { setRechteZeilen, setRechteKatalog } from "../../lib/rechteSpeicher.js";
import { hatRecht } from "../../lib/rechte.js";
import { adresseNurRechtGesperrt } from "../../lib/baustelleCascade.js";

const RECHT = "baustellen.adresse_bearbeiten";
const EIN = { "stammdaten.adresse_nur_recht": "ein" };

function alleDateien(d, aus = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__") alleDateien(p, aus); }
    else if (/\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name)) aus.push(p);
  }
  return aus;
}

describe("FAUTE-A2-droits-01 — hatRecht(name) sans profil, porte de l'adresse sous EIN", () => {
  beforeEach(() => {
    // la table vivante : l'Administrator et la Verwaltung portent le droit
    setRechteKatalog([RECHT]);
    setRechteZeilen([{ rolle: "administrator", permission: RECHT }, { rolle: "verwaltung", permission: RECHT }]);
  });

  it("① le profil de la session n'est posé nulle part dans src/ (setRechteProfil sans appelant)", () => {
    const appelants = alleDateien(path.join(process.cwd(), "src"))
      .filter((f) => !f.endsWith(path.join("lib", "rechte.js")))
      .filter((f) => /setRechteProfil\s*\(/.test(fs.readFileSync(f, "utf8")));
    expect(appelants.length).toBeGreaterThan(0);   // ROUGE : 0 appelant → AKTUELL reste null
  });

  it("② la table dit OUI pour master, mais hatRecht(name) sans profil répond NON", () => {
    expect(hatRecht(RECHT, "master")).toBe(true);
    expect(hatRecht(RECHT)).toBe(true);            // ROUGE : false (profil vide)
  });

  it("③ sous EIN, un profil qui porte le droit n'est pas verrouillé (l'adresse part)", () => {
    expect(adresseNurRechtGesperrt({ karte: EIN })).toBe(false);   // ROUGE : true pour tout le monde
  });
});
