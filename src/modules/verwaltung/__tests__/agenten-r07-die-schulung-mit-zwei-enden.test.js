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
  it("DÉFAUT — enregistrée par l'ancienne graphie, `bis` perd deux jours face à `bisDatum`", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ ...ALT_GRAPHIE });
    expect(s.bis, "« même période, deux graphies, une seule vérité »").toBe(s.bisDatum);
  });

  // 02.09.2026, agents — RÉPARÉ : la mesure disait « bis 10.09, bisDatum
  // 12.09 » — deux fins pour une seule période. `bis` lit désormais aussi
  // `bisDatum` : une seule vérité, comme le promettait le commentaire d'à côté.
  it("MESURE — les deux fins n'en font plus qu'une, en toutes lettres", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ ...ALT_GRAPHIE });
    expect(s.von).toBe("2026-09-10");
    expect(s.bis, "ce que l'écran affiche (s.bis || s.bisDatum || s.von || s.datum)").toBe("2026-09-12");
    expect(s.bisDatum, "ce que le verrou du planning lit").toBe("2026-09-12");
  });

  it("MESURE — le verrou tient trois jours, et l'écran en annonce trois", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ ...ALT_GRAPHIE });
    const sperren = schulungsSperren([s]);
    expect(inSchulung(sperren, "P-ma-1", "2026-09-11")).toBe("P-Erste Hilfe");
    expect(inSchulung(sperren, "P-ma-1", "2026-09-12")).toBe("P-Erste Hilfe");
    const ecranBis = s.bis || s.bisDatum || s.von || s.datum;   // la formule EXACTE du JSX
    expect(ecranBis, "l'écran ferme la période AVEC le verrou").toBe("2026-09-12");
  });

  it("KETTE — l'écran doit lire la même fin que le verrou (bisDatum)", () => {
    const src = readFileSync(JSX, "utf8");
    const ligne = src.split("\n").find((l) => l.includes("const von = s.von || s.datum"));
    expect(ligne, "la ligne qui calcule la période affichée existe").toBeTruthy();
    expect(ligne, "l'écran ignore bisDatum — la fin affichée n'est pas la fin verrouillée")
      .toMatch(/bisDatum/);
  });
});

describe("R07 · la période à l'envers passe la validation par l'ancienne graphie", () => {
  // 02.09.2026, agents — RÉPARÉ : la mesure disait « l'ancienne graphie passe
  // sans un mot ». Les deux graphies passent maintenant la même porte.
  it("MESURE — schulungFehler garde les DEUX graphies : von/bis et datum/bisDatum", () => {
    expect(schulungFehler({ thema: "P-X", von: "2026-09-10", bis: "2026-09-05" }),
      "la graphie neuve est bien gardée").toMatch(/Bis liegt vor Von/);
    expect(schulungFehler({ thema: "P-X", datum: "2026-09-10", bisDatum: "2026-09-05" }),
      "l'ancienne graphie aussi").toMatch(/Bis liegt vor Von/);
  });

  it("DÉFAUT — une Schulung dont la fin précède le début est acceptée", async () => {
    await expect(verwaltungRepository.schulungSpeichern({
      thema: "P-Erste Hilfe", mitarbeiterId: "P-ma-1",
      datum: "2026-09-10", bisDatum: "2026-09-05",
    }), "une période à l'envers doit être refusée, quelle que soit la graphie")
      .rejects.toThrow(/Bis liegt vor Von/);
  });

  // 02.09.2026, agents — RÉPARÉ : la mesure disait « elle est au dossier, elle
  // coûte, et elle ne verrouille personne ». La période à l'envers n'entre
  // plus du tout : rien à afficher, rien à payer, rien à verrouiller.
  it("MESURE — la période à l'envers n'entre plus au dossier", async () => {
    await expect(verwaltungRepository.schulungSpeichern({
      thema: "P-Erste Hilfe", mitarbeiterId: "P-ma-1",
      datum: "2026-09-10", bisDatum: "2026-09-05",
    })).rejects.toThrow(/Bis liegt vor Von/);
    const u = await verwaltungRepository.uebersicht();
    expect(u.schulungen, "aucune Schulung enregistrée").toHaveLength(0);
    const sperren = schulungsSperren(u.schulungen);
    expect(sperren.size, "et donc aucun jour verrouillé").toBe(0);
    expect(inSchulung(sperren, "P-ma-1", "2026-09-10")).toBe(null);
  });
});
