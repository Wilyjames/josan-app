// ============================================================
//  Q27 — LE TÜV EXPIRÉ SE DIT AUSSI LÀ OÙ PERSONNE NE CONDUIT.
//  Décision de le propriétaire, 02.09.2026 : « un signal visible, jamais un refus ».
//
//  MESURÉ À L'ÉCRAN LE 22.08 (différentiel A → B sur P-TEST70-FZ, TÜV ramené du
//  11.09.26 au 01.08.26) : les trois surfaces d'écriture COMPTABLE — Kfz-Kosten,
//  Versicherung, Ereignisse — rendaient le véhicule expiré exactement comme un
//  véhicule sain. La réserve d'alors avait un motif juste : « y choisir un
//  véhicule ne met personne au volant ». C'est pourquoi ce banc tient DEUX
//  choses ensemble, et la seconde compte autant que la première :
//    · la marque paraît là où l'on choisit un véhicule pour écrire un coût ;
//    · RIEN N'EST REFUSÉ — la Sperre reste seule sur les surfaces qui mettent
//      quelqu'un au volant. Si un jour ce label se met à bloquer, ⑤ tombe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit un FICHIER,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";
import { fahrzeugAuswahlLabel, fahrzeugNutzungssperre, TUEV_ABGELAUFEN_MARKE } from "../logic.js";

const ECRAN = readFileSync(
  join(process.cwd(), "src", "modules", "fuhrpark", "components", "FuhrparkBereich.jsx"), "utf8");
const HEUTE = new Date("2026-09-02T12:00:00Z");
const FZ = (tuevBis) => ({ id: "f1", kennzeichen: "AB-CD 123", name: "Bus 1", tuevBis });

describe("Q27 — le TÜV expiré se dit aussi au bureau", () => {
  it("① un véhicule au TÜV dépassé porte sa marque dans le libellé de choix", () => {
    const l = fahrzeugAuswahlLabel(FZ("2026-08-01"), HEUTE);
    expect(l).toContain("AB-CD 123");
    expect(l).toContain(TUEV_ABGELAUFEN_MARKE);
  });

  it("② un véhicule sain ne porte AUCUNE marque — la marque doit rester rare pour être lue", () => {
    expect(fahrzeugAuswahlLabel(FZ("2027-01-01"), HEUTE)).toBe("AB-CD 123 · Bus 1");
    expect(fahrzeugAuswahlLabel(FZ(null), HEUTE)).toBe("AB-CD 123 · Bus 1");
  });

  it("③ le jour même de l'échéance n'est pas dépassé — on ne crie pas un jour trop tôt", () => {
    expect(fahrzeugAuswahlLabel(FZ("2026-09-02"), HEUTE)).not.toContain(TUEV_ABGELAUFEN_MARKE);
    expect(fahrzeugAuswahlLabel(FZ("2026-09-01"), HEUTE)).toContain(TUEV_ABGELAUFEN_MARKE);
  });

  it("④ les surfaces comptables choisissent leur véhicule par ce libellé", () => {
    const options = [...ECRAN.matchAll(/<option key=\{f\.id\} value=\{f\.id\}>([^<]*)<\/option>/g)].map((m) => m[1]);
    expect(options.length).toBeGreaterThanOrEqual(4);
    for (const o of options) expect(o).toBe("{fahrzeugAuswahlLabel(f)}");
  });

  it("⑤ RIEN N'EST REFUSÉ : la Sperre reste seule à bloquer, et le label ne bloque jamais", () => {
    // le label ne rend qu'un texte, jamais un refus
    expect(typeof fahrzeugAuswahlLabel(FZ("2026-08-01"), HEUTE)).toBe("string");
    // et la Sperre, elle, continue de dire non là où quelqu'un prend le volant
    expect(fahrzeugNutzungssperre(FZ("2026-08-01"), HEUTE)).toMatch(/TÜV abgelaufen/);
    expect(fahrzeugNutzungssperre(FZ("2027-01-01"), HEUTE)).toBe(null);
  });
});
