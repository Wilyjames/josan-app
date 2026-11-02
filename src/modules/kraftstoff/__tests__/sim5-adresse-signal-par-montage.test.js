// ============================================================
//  SIM5 — relecture « lot A » (23.10), point relayé depuis une relecture
//  Istzeiten voisine : KraftstoffAnfrage.jsx partageait UN SEUL signal
//  (adrSuchSignal.ziel) entre DEUX montages différents de
//  <AdressVorschlag> — celui de l'étape 1 (Besonderheit) et celui de
//  l'étape 2 (Schicht). Au changement d'étape, le second montage recevait
//  d'emblée la valeur déjà non nulle laissée par le premier : son effet
//  de montage voyait `signal` vrai, `wert` rempli, et cherchait AVANT tout
//  blur/Entrée — exactement ce que la règle interdit (« jamais autrement
//  qu'au blur/Entrée »).
//
//  CORRECTIF : une carte `{ [emplacement]: compteur }`, même idiome que
//  `verlassen` dans AdressenErfassen.jsx (une clé par MONTAGE, pas par nom
//  de champ) — AUCUNE AUTORITE NEUVE, le composant <AdressVorschlag> et sa
//  règle de déclenchement restent ceux d'AdressenErfassen.jsx, inchangés.
//
//  Pas de DOM/effets dans ce dépôt (pas de jsdom, pas de
//  @testing-library/react — vérifié : aucun import réel, package.json
//  non plus) : la preuve se fait comme dans
//  sim5-adresse-vorschlag-unter-dem-feld.test.jsx (point ⑥), par lecture
//  de la source — même convention, pas une nouvelle.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const src = fs.readFileSync(
  path.join(process.cwd(), "src/modules/kraftstoff/components/KraftstoffAnfrage.jsx"),
  "utf8",
);

describe("signal d'adresse par montage, jamais par nom de champ seul", () => {
  it("① le signal part vide — aucun compteur pré-rempli partagé par champ", () => {
    expect(src).toMatch(/const \[adrSuchSignal, setAdrSuchSignal\] = useState\(\{\}\);/);
    expect(src).not.toMatch(/useState\(\{\s*ziel:\s*0,\s*start:\s*0\s*\}\)/);
  });

  it("② les trois montages de <AdressVorschlag> lisent trois clés distinctes", () => {
    const signaux = [...src.matchAll(/<AdressVorschlag[^>]*signal=\{adrSuchSignal(?:\.(\w+)|\["([^"]+)"\])/g)]
      .map((m) => m[1] || m[2]);
    expect(signaux, "trois montages attendus (Besonderheit-Ziel, Start, Schicht-Ziel)").toHaveLength(3);
    expect(new Set(signaux).size, "aucune clé ne doit être partagée entre deux montages : " + signaux.join(", ")).toBe(3);
  });

  it("③ les deux montages « Ziel-Adresse » (Besonderheit et Schicht) n'utilisent jamais la même clé", () => {
    expect(src).toMatch(/adrSuchSignal\["besonderheit-ziel"\]/);
    expect(src).toMatch(/adrSuchSignal\["schicht-ziel"\]/);
    // L'ancienne clé partagée, commune aux deux montages, ne doit plus exister.
    expect(src).not.toMatch(/signal=\{adrSuchSignal\.ziel\}/);
  });

  it("④ chaque lecture de signal retombe sur 0 par défaut — un montage neuf part toujours à zéro", () => {
    expect(src).toMatch(/adrSuchSignal\["besonderheit-ziel"\]\s*\|\|\s*0/);
    expect(src).toMatch(/adrSuchSignal\.start\s*\|\|\s*0/);
    expect(src).toMatch(/adrSuchSignal\["schicht-ziel"\]\s*\|\|\s*0/);
  });

  it("⑤ la règle « jamais à chaque frappe » tient : seule la touche Entrée agit au clavier, le reste est ignoré", () => {
    expect(src).toMatch(/if \(e && e\.type === "keydown" && e\.key !== "Enter"\) return;/);
    expect(src).not.toMatch(/onChange=\{[^}]*adrAbgeschlossen\(/);
  });
});
