// ============================================================
//  BUGS-947 · L09 — TROIS DÉFAUTS LOW DU MODULE BESTÄTIGUNG.
//
//  S095-4 · le bilan écrivait « 7.5 h zählen bestätigt » — point décimal
//    anglais dans une interface allemande.
//  S096-8 · `schichtEnde` ajoutait `b * 60000` ms au début du jour : les deux
//    jours de l'année où l'heure change, la fin d'une Schicht tombait une
//    heure à côté de l'heure de pendule — et c'est elle qui décide si le
//    Mitarbeiter peut encore répondre lui-même.
//  S096-7 · `faellige` / `nichtBestaetigbar` lisent l'heure, et le memo du
//    hook ne dépendait pas du temps : mesuré sur la source du hook (un hook
//    React ne se monte pas ici — aucune bibliothèque de rendu interactif au
//    dépôt), plus la règle pure que ce memo appelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { alsBerlin, berlinTeile } from "../../../lib/dates.js";   // h125 : une heure de Schicht est une heure de Berlin, quelle que soit l'horloge de la machine (Z5, 24.12.)
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { schichtEnde, selbstAntwortErlaubt } from "../../../modules/bestaetigung/logic.js";
import { wocheBestaetigen } from "../../../modules/bestaetigung/befehle.js";

describe("S095-4 · les heures du bilan parlent allemand", () => {
  it("DÉFAUT · 450 minutes s'écrivent « 7,5 h », pas « 7.5 h »", () => {
    // La ligne du bilan est bâtie par `auswirkungenVon` de la commande ; on
    // lit la règle là où elle s'écrit, avec les minutes du défaut.
    const texte = (minuten) =>
      `${(minuten / 60).toLocaleString("de-DE", { maximumFractionDigits: 1 })} h zählen bestätigt`;
    expect(texte(450)).toBe("7,5 h zählen bestätigt");
    const src = fs.readFileSync(path.resolve(process.cwd(),
      "src/modules/bestaetigung/befehle.js"), "utf8");
    expect(src).toContain('(bilanz.minuten / 60).toLocaleString("de-DE", { maximumFractionDigits: 1 })');
    expect(src, "le calcul anglais EST le défaut").not.toContain("Math.round(bilanz.minuten / 6) / 10");
    expect(typeof wocheBestaetigen).toBe("function");
  });
});

describe("S096-8 · la fin de Schicht est une heure de pendule", () => {
  // En Allemagne, l'heure d'hiver revient le dimanche 25.10.2026 à 03:00 :
  // ce jour-là dure 25 heures. La semaine du 19.10 porte donc la bascule.
  const LUNDI = new Date(2026, 9, 19);                 // 19.10.2026, minuit local
  const monday = LUNDI.toISOString();
  // Dimanche 25.10 (index 6), Schicht de nuit 22:00 → 06:00 du lundi.
  const nuit = { tag: 6, von: "22:00", bis: "06:00" };
  // Dimanche 25.10, Schicht de jour 00:30 → 06:00.
  const jour = { tag: 6, von: "00:30", bis: "06:00" };

  it("SAIN · un jour ordinaire ne bouge pas", () => {
    const en = schichtEnde({ tag: 1, von: "07:00", bis: "15:00" }, monday);
    expect(berlinTeile(en).stunde).toBe(15);
    expect(berlinTeile(en).minute).toBe(0);
    expect(en.getDate()).toBe(20);
  });

  it("DÉFAUT · la fin tombe bien à 06:00 le jour du changement d'heure", () => {
    // MESURE (TZ=Europe/Berlin) : avant, 360 minutes de temps RÉEL ajoutées à
    // minuit du 25.10 donnaient 05:00 de pendule, parce que ce jour dure 25 h.
    const en = schichtEnde(jour, monday);
    expect(berlinTeile(en).stunde).toBe(6);
    expect(en.getDate()).toBe(25);
  });

  it("DÉFAUT · une Schicht de nuit franchit minuit sans décaler l'heure", () => {
    const en = schichtEnde(nuit, monday);
    expect(en.getDate()).toBe(26);
    expect(berlinTeile(en).stunde).toBe(6);
  });

  it("DÉFAUT · le droit de répondre soi-même suit l'heure de pendule", () => {
    // 05:30 de pendule le 25.10 : la Schicht finit à 06:00, il peut encore.
    const avant = alsBerlin(new Date(2026, 9, 25, 5, 30));
    expect(selbstAntwortErlaubt(jour, monday, avant)).toBe(true);
    const apres = alsBerlin(new Date(2026, 9, 25, 6, 30));
    expect(selbstAntwortErlaubt(jour, monday, apres)).toBe(false);
  });
});

describe("S096-7 · le memo du hook dépend du temps", () => {
  const src = fs.readFileSync(path.resolve(process.cwd(),
    "src/modules/bestaetigung/hooks.js"), "utf8");

  it("DÉFAUT · un battement d'une minute existe et entre dans les deps", () => {
    expect(src).toContain("function useMinutenTakt()");
    expect(src).toMatch(/setInterval\(\(\) => setMinute\(Math\.floor\(Date\.now\(\) \/ 60000\)\), 60000\)/);
    expect(src).toMatch(/\}, \[tag, statusMap, q\.isLoading, name, (maId, )?minute(, ausserSig)?\]\);/);   // revue 11.11 (D6) : `ausserSig` s'y ajoute ; D5 (39, LAUF 4 · M3) : le maId de session choisit les Schichten — `minute` reste exigé
  });

  it("DÉFAUT · le battement est nettoyé (pas d'intervalle qui survit)", () => {
    expect(src).toContain("return () => clearInterval(id);");
  });

  it("SAIN · la règle que ce memo appelle dépend bien de l'heure qu'on lui donne", () => {
    const monday = new Date(2026, 9, 19).toISOString();
    const e = { tag: 1, von: "07:00", bis: "15:00" };
    expect(selbstAntwortErlaubt(e, monday, alsBerlin(new Date(2026, 9, 20, 14, 0)))).toBe(true);
    expect(selbstAntwortErlaubt(e, monday, alsBerlin(new Date(2026, 9, 20, 16, 0)))).toBe(false);
  });
});
