// ============================================================
//  R07 · LA SCHULUNG QUI A DEUX FINS — l'écran en montre une,
//  le verrou du planning obéit à l'autre
//
//  CE QUI L'A FAIT NAÎTRE. Le n°72 a fait de la Schulung une PÉRIODE
//  von–bis. Le repository le dit lui-même (repository.js, schulungSpeichern) :
//     « le lecteur historique (schulungsSperren/inSchulung, assistant) lit
//       `bisDatum` — même période, deux graphies, UNE SEULE VÉRITÉ. »
//  Et il écrit :
//     bis:      s.bis || s.von || s.datum || null,
//     bisDatum: s.bis || s.bisDatum || s.von || s.datum || null,
//  Les deux lignes ne lisent pas les mêmes entrées : `bis` ignore
//  `bisDatum`. Une Schulung de l'ancienne graphie (datum + bisDatum —
//  celle qu'ont TOUTES les Schulungen saisies avant le n°72, et celle
//  que le repository accepte encore en entrée) ressort donc avec deux
//  fins DIFFÉRENTES. L'écran VerwaltungBereich.jsx affiche
//  `const von = s.von || s.datum, bis = s.bis || s.von || s.datum` — il
//  ne regarde jamais `bisDatum` ; `schulungsSperren`, lui, ne regarde
//  que `bisDatum`.
//
//  CE QUI EST MESURÉ : on enregistre par l'API du repository, on relit
//  le magasin, et on demande au verrou (inSchulung) ce qu'il répond
//  pour chaque jour de la période. Aucune valeur n'est supposée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { schulungFehler, schulungsSperren, inSchulung } from "../logic.js";

const RACINE = process.cwd();
const JSX = path.join(RACINE, "src", "modules", "verwaltung", "components", "VerwaltungBereich.jsx");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
});

/** L'ancienne graphie : une Schulung de trois jours, telle qu'elle dort au
 *  magasin depuis avant le n°72 (et telle que le repository l'accepte encore). */
const ALT_GRAPHIE = {
  thema: "P-Erste Hilfe", mitarbeiterId: "P-ma-1",
  datum: "2026-09-10", bisDatum: "2026-09-12", kosten: 300,
};

describe("R07 · la Schulung ressort avec deux fins différentes", () => {
  it.fails("DÉFAUT — enregistrée par l'ancienne graphie, `bis` perd deux jours face à `bisDatum`", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ ...ALT_GRAPHIE });
    expect(s.bis, "« même période, deux graphies, une seule vérité »").toBe(s.bisDatum);
  });

  it("MESURE — les deux fins, en toutes lettres", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ ...ALT_GRAPHIE });
    expect(s.von).toBe("2026-09-10");
    expect(s.bis, "ce que l'écran affiche (s.bis || s.von || s.datum)").toBe("2026-09-10");
    expect(s.bisDatum, "ce que le verrou du planning lit").toBe("2026-09-12");
  });

  it("MESURE — le verrou tient trois jours ; l'écran en annonce un", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ ...ALT_GRAPHIE });
    const sperren = schulungsSperren([s]);
    // Le planning refuse le 11 et le 12 — l'écran, lui, dit « vorbei » dès le 11.
    expect(inSchulung(sperren, "P-ma-1", "2026-09-11")).toBe("P-Erste Hilfe");
    expect(inSchulung(sperren, "P-ma-1", "2026-09-12")).toBe("P-Erste Hilfe");
    const ecranBis = s.bis || s.von || s.datum;          // la formule EXACTE du JSX
    expect(ecranBis < "2026-09-12", "l'écran ferme la période avant le verrou").toBe(true);
  });

  it.fails("KETTE — l'écran doit lire la même fin que le verrou (bisDatum)", () => {
    const src = readFileSync(JSX, "utf8");
    const ligne = src.split("\n").find((l) => l.includes("const von = s.von || s.datum"));
    expect(ligne, "la ligne qui calcule la période affichée existe").toBeTruthy();
    expect(ligne, "l'écran ignore bisDatum — la fin affichée n'est pas la fin verrouillée")
      .toMatch(/bisDatum/);
  });
});

describe("R07 · la période à l'envers passe la validation par l'ancienne graphie", () => {
  it("MESURE — schulungFehler ne regarde que von/bis, jamais datum/bisDatum", () => {
    expect(schulungFehler({ thema: "P-X", von: "2026-09-10", bis: "2026-09-05" }),
      "la graphie neuve est bien gardée").toMatch(/Bis liegt vor Von/);
    expect(schulungFehler({ thema: "P-X", datum: "2026-09-10", bisDatum: "2026-09-05" }),
      "AUJOURD'HUI : l'ancienne graphie passe sans un mot").toBe(null);
  });

  it.fails("DÉFAUT — une Schulung dont la fin précède le début est acceptée", async () => {
    await expect(verwaltungRepository.schulungSpeichern({
      thema: "P-Erste Hilfe", mitarbeiterId: "P-ma-1",
      datum: "2026-09-10", bisDatum: "2026-09-05",
    }), "une période à l'envers doit être refusée, quelle que soit la graphie")
      .rejects.toThrow(/Bis liegt vor Von/);
  });

  it("MESURE — et ce jour-là PERSONNE n'est verrouillé, sans le moindre message", async () => {
    const s = await verwaltungRepository.schulungSpeichern({
      thema: "P-Erste Hilfe", mitarbeiterId: "P-ma-1",
      datum: "2026-09-10", bisDatum: "2026-09-05",
    });
    const sperren = schulungsSperren([s]);
    // `schulungsSperren` fait `if (… bis < von) continue` : la Schulung est
    // enregistrée, elle coûte, l'écran l'affiche — et elle ne bloque rien.
    expect(sperren.size, "aucun jour verrouillé").toBe(0);
    expect(inSchulung(sperren, "P-ma-1", "2026-09-10")).toBe(null);
    const u = await verwaltungRepository.uebersicht();
    expect(u.schulungen, "…mais la Schulung est bien au dossier").toHaveLength(1);
  });
});
