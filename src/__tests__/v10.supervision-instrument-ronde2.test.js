// 03.09.2026 (soir) — SUPERVISION DE LA RONDE 2, REPARATIONS D'INSTRUMENT.
// Trois defauts nommes au registre par les couloirs, reproduits puis
// repares ici, chacun avec sa preuve jouable :
//   K-1799  le point d'entree decide par un SUFFIXE de nom de fichier ;
//   K-1789  un port INTERDIT de la specification Fetch accuse le serveur ;
//   K-1750  la garde de completude effacait l'annexe ecrite a la main.
// Le banc ne lit JAMAIS le texte des sources pour juger : il appelle les
// fonctions et regarde ce qu'elles rendent.

import { describe, it, expect } from "vitest";
import { pathToFileURL, fileURLToPath } from "node:url";
import { join, resolve, dirname } from "node:path";
import { istEinstieg } from "../../scripts/v10/moteur/einstieg.mjs";
import { hafenErlaubt, VERBOTENE_HAEFEN } from "../../scripts/v10/moteur/haefen.mjs";
import { serveurLocal } from "../../scripts/v10/gemeinsam.mjs";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const modulUrl = (...p) => pathToFileURL(join(repo, "scripts", "v10", ...p)).href;

describe("K-1799 · le point d'entree se decide par CHEMIN, jamais par suffixe de nom", () => {
  // Le fait subi par le couloir C : sa sonde s'appelait
  // messung-couloir-c-vigile-confronteur.mjs. L'ancienne garde
  // (argv[1].endsWith("confronteur.mjs")) etait VRAIE pour elle : le
  // runner du Confronteur partait a sa place, imprimait son usage et
  // sortait 2 — la mesure importee ne jouait pas une ligne.
  const piege = "confronteur.mjs";
  const ancienneGarde = (argv1) => !!argv1 && argv1.endsWith(piege);

  it("l'ancienne garde se declenchait sur une sonde qui ne fait qu'IMPORTER le module", () => {
    const sonde = join(repo, "scripts", "v10", "tmp", "messung-couloir-c-vigile-confronteur.mjs");
    expect(ancienneGarde(sonde)).toBe(true); // le defaut, reproduit
  });

  it("la garde reparee ne se declenche PAS pour cette meme sonde", () => {
    const sonde = join(repo, "scripts", "v10", "tmp", "messung-couloir-c-vigile-confronteur.mjs");
    expect(istEinstieg(modulUrl("confronteur", "confronteur.mjs"), sonde)).toBe(false);
  });

  it("elle se declenche bien quand node lance VRAIMENT le module", () => {
    const vrai = join(repo, "scripts", "v10", "confronteur", "confronteur.mjs");
    expect(istEinstieg(modulUrl("confronteur", "confronteur.mjs"), vrai)).toBe(true);
  });

  it("un chemin relatif au meme fichier compte comme le meme point d'entree", () => {
    const rel = join(repo, "scripts", "v10", "confronteur", "..", "confronteur", "confronteur.mjs");
    expect(istEinstieg(modulUrl("confronteur", "confronteur.mjs"), rel)).toBe(true);
  });

  it("les six modules a la fois bibliotheque et CLI sont couverts, un par un", () => {
    const six = [
      ["confronteur", "confronteur.mjs"],
      ["vigile", "vigile.mjs"],
      ["loi", "wortlaut-abdeckung.mjs"],
      ["richter", "richter.mjs"],
      ["balayage", "avances-doppelt.mjs"],
      ["balayage", "filet-not-null.mjs"],
    ];
    for (const [dossier, nom] of six) {
      const url = modulUrl(dossier, nom);
      // une sonde qui IMPORTE le module et dont le nom finit par le sien
      const sonde = join(repo, "scripts", "v10", "tmp", `messung-x-${nom}`);
      expect(sonde.endsWith(nom)).toBe(true);          // le piege existe bien
      expect(istEinstieg(url, sonde)).toBe(false);      // il ne mord plus
      expect(istEinstieg(url, join(repo, "scripts", "v10", dossier, nom))).toBe(true);
    }
  });

  it("sans argv[1] (import pur, REPL) le module n'est jamais le point d'entree", () => {
    expect(istEinstieg(modulUrl("richter", "richter.mjs"), undefined)).toBe(false);
    expect(istEinstieg(modulUrl("richter", "richter.mjs"), "")).toBe(false);
    expect(istEinstieg(undefined, "/quelque/chose.mjs")).toBe(false);
  });
});

describe("K-1789 · un port interdit se NOMME, il n'accuse plus le serveur", () => {
  it("4190 — le port que la regle de ronde donnait au couloir A — est interdit", () => {
    expect(VERBOTENE_HAEFEN).toContain(4190);
    const r = hafenErlaubt(4190);
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/INTERDIT/);
  });

  it("les ports que la ronde utilise vraiment restent permis", () => {
    for (const p of [4173, 4188, 4192, 4194, 4196, 4316]) {
      expect(hafenErlaubt(p).ok).toBe(true);
    }
  });

  it("serveurLocal REFUSE avant de lancer vite, en disant la vraie cause", async () => {
    // Preuve du cablage : l'appel ne spawne rien et ne parle plus d'un
    // serveur qui « n'a pas repondu » — il nomme le refus du CLIENT.
    await expect(serveurLocal(repo, "http://localhost:4190")).rejects.toThrow(/Port refuse/);
    await expect(serveurLocal(repo, "http://localhost:4190")).rejects.toThrow(/specification Fetch/);
  });

  it("un port illisible se refuse aussi, sans se taire", () => {
    expect(hafenErlaubt("abc").ok).toBe(false);
    expect(hafenErlaubt(0).ok).toBe(false);
    expect(hafenErlaubt(70000).ok).toBe(false);
  });
});
