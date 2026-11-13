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
//  13.11 04:00Z — réécrit avec le OUI écrit de M2 (03:58Z) : ① et ② ne testent plus le geste
//  global setRechteProfil (refusé par M2) mais le profil passé par la porte ; ③ pose le profil de
//  session ; (a) (b) cas contraires ; AUS mot pour mot. Le fait vérifié ne change pas : un profil qui
//  porte le droit n'est pas verrouillé sous EIN.
//  Données inventées. Aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { setRechteZeilen, setRechteKatalog } from "../../lib/rechteSpeicher.js";
import { hatRecht } from "../../lib/rechte.js";
import { adresseNurRechtGesperrt } from "../../lib/baustelleCascade.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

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

describe("FAUTE-A2-droits-01 — la porte de l'adresse sous EIN juge un profil", () => {
  beforeEach(() => {
    // la table vivante : l'Administrator et la Verwaltung portent le droit
    setRechteKatalog([RECHT]);
    setRechteZeilen([{ rolle: "administrator", permission: RECHT }, { rolle: "verwaltung", permission: RECHT }]);
  });
  afterEach(() => { setVerlaufAkteur(null); });

  it("① la porte passe un profil : plus aucun hatRecht(name) sans profil dans src/", () => {
    const sansProfil = alleDateien(path.join(process.cwd(), "src"))
      .filter((f) => /hatRecht\(\s*"[^"]+"\s*\)/.test(fs.readFileSync(f, "utf8").split("\n").map((l) => l.replace(/\/\/.*$/, "")).join("\n")));   // le code seul : un commentaire qui cite l'ancien appel ne compte pas
    expect(sansProfil).toEqual([]);
  });

  it("② la table dit OUI pour le profil qui porte le droit : hatRecht(name, profil) = oui", () => {
    expect(hatRecht(RECHT, "master")).toBe(true);
    expect(hatRecht(RECHT, "verwaltung")).toBe(true);
  });

  it("③ sous EIN, session master (porte le droit) : non verrouillé, l'adresse part", () => {
    setVerlaufAkteur({ name: "Test", drole: "master" });
    expect(adresseNurRechtGesperrt({ karte: EIN })).toBe(false);
  });

  it("(a) sous EIN, un profil SANS le droit reste verrouillé", () => {
    setVerlaufAkteur({ name: "Test", drole: "einsatzleiter" });
    expect(adresseNurRechtGesperrt({ karte: EIN })).toBe(true);
    expect(adresseNurRechtGesperrt({ karte: EIN, drole: "lohn" })).toBe(true);
  });

  it("(b) sous EIN, sans aucun acteur de session : verrou fermé (moindre droit)", () => {
    expect(adresseNurRechtGesperrt({ karte: EIN })).toBe(true);
  });

  it("AUS = comme avant, mot pour mot : jamais de verrou", () => {
    expect(adresseNurRechtGesperrt({ karte: {} })).toBe(false);
    setVerlaufAkteur({ name: "Test", drole: "einsatzleiter" });
    expect(adresseNurRechtGesperrt({ karte: {} })).toBe(false);
    expect(adresseNurRechtGesperrt({ karte: { "stammdaten.adresse_nur_recht": "an" } })).toBe(false);
  });
});
