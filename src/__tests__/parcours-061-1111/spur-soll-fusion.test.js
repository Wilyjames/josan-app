// FAUTE FERMÉE le 11.11.2026 (src/lib/planMerge.js, blockFusion) — constat d'origine : la fusion à trois voies du plan efface `zeile`, `spur` et `soll` de chaque Kasten — à verdir par la correction dans src/lib/planMerge.js (blockFusion, l. 418-444)
// ============================================================
//  PARCOURS 061 (Geschäftsführung · Plan / Schichten) — 11.11.2026.
//
//  Vu dans l'app locale (build réel, monde de banc PGlite) :
//   ① « ＋ Früh » / « ＋ Nacht » sur un Kasten sans Spur → « Schichten anlegen (1) » :
//      le toast dit « Früh — ohne Uhrzeit angelegt », mais rien ne part au serveur
//      et l'écran revient à l'état d'avant (la Spur posée sur le Kasten de départ
//      est perdue par la fusion, la semaine fusionnée = celle du serveur → aucun envoi).
//   ② Une semaine qui PORTE déjà au serveur une Spur « F », une ligne et une
//      Sollbesetzung « Soll: 2 × 100 SI » : une simple saisie d'A-Nr. à l'écran
//      les efface toutes les trois du serveur, sans conflit ni avertissement.
//  Cause : `blockFusion` reconstruit le Kasten champ par champ (addr, rechnr,
//  titles, days, pers, mat, eigentum, nachweis) et oublie `zeile`, `spur`, `soll`
//  — que `packWeek`/`unpackWeek` (lib/woche.js:531-536, 651-656) portent pourtant.
//  Même famille que l'oubli d'`eigentum`/`nachweis` réparé le 01.10 (Wortlaut 293).
//  Tout est inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, packWeek, unpackWeek } from "../../lib/woche.js";
import { planZusammenfuehren } from "../../lib/planMerge.js";
import { ohneStand } from "../../lib/planStand.js";
import { spurenAnlegen } from "../../lib/schichtSpuren.js";

const kasten = (titel) => {
  const b = emptyBlock();
  b.titles[0] = titel;
  b.days[0].uhrzeit = "07:00-15:00";
  b.days[0].kunde = "Kunde Erfunden";
  b.days[0].anr = "A-9001";
  return b;
};
const woche = (blocks) => unpackWeek(packWeek({ tag: "14.09-20.09.26", monday: "2026-09-13T22:00:00.000Z", blocks }));
const kopie = (x) => JSON.parse(JSON.stringify(x));
const fusion = (basis, meins, server) => planZusammenfuehren(ohneStand(basis), ohneStand(meins), ohneStand(server)).ergebnis;

describe("parcours 061 · la fusion du plan garde la ligne, la Spur et la Sollbesetzung du Kasten", () => {
  it("① ＋ Nacht sur un Kasten sans Spur : la Spur posée par moi survit à la fusion", () => {
    const server = woche([kasten("Baustelle Nord"), kasten("Baustelle Süd")]);
    const r = spurenAnlegen(server, 0, ["N"]);
    expect(r.neu).toEqual([]);                       // le Kasten de départ reçoit la Spur
    const ergebnis = fusion(server, r.woche, server);
    expect(ergebnis.blocks[0].spur).toBe("N");
    expect(ergebnis.blocks[0].zeile).toBe(r.zeile);
  });

  it("① bis — Früh + Spät : le Kasten de départ garde Früh ET la ligne commune avec la nouvelle Spät", () => {
    const server = woche([kasten("Baustelle Nord")]);
    const r = spurenAnlegen(server, 0, ["F", "S"]);
    const ergebnis = fusion(server, r.woche, server);
    expect(ergebnis.blocks.map((b) => b.spur)).toEqual(["F", "S"]);
    expect(ergebnis.blocks[0].zeile).toBe(ergebnis.blocks[1].zeile);
  });

  it("② une saisie ordinaire (A-Nr.) n'efface pas la Spur, la ligne ni la Sollbesetzung déjà enregistrées", () => {
    const b0 = kasten("Baustelle Nord");
    b0.zeile = "zl-nord-0001"; b0.spur = "F"; b0.soll = [{ funktion: "SI", anzahl: 2 }];
    const server = woche([b0, kasten("Baustelle Süd")]);
    expect(server.blocks[0].spur).toBe("F");          // l'aller-retour du stockage les garde
    expect(server.blocks[0].soll).toBeTruthy();
    const meins = kopie(server);
    meins.blocks[0].days[0].anr = "A-9002";
    const ergebnis = fusion(server, meins, server);
    expect(ergebnis.blocks[0].days[0].anr).toBe("A-9002");
    expect(ergebnis.blocks[0].spur).toBe("F");
    expect(ergebnis.blocks[0].zeile).toBe("zl-nord-0001");
    expect(ergebnis.blocks[0].soll).toEqual(server.blocks[0].soll);
  });

  it("② bis — la Sollbesetzung posée par moi (bouton « Soll ») part au serveur", () => {
    const server = woche([kasten("Baustelle Nord")]);
    const meins = kopie(server);
    meins.blocks[0].soll = [{ funktion: "SA", anzahl: 1 }];
    const ergebnis = fusion(server, meins, server);
    expect(ergebnis.blocks[0].soll).toEqual(unpackWeek(packWeek(meins)).blocks[0].soll);   // forme normalisée de la maison (« 150 SA »)
    expect(ergebnis.blocks[0].soll).toHaveLength(1);
  });

  it("③ un collègue a posé la Spur au serveur pendant que je change l'A-Nr. : rien ne se perd", () => {
    const basis = woche([kasten("Baustelle Nord")]);
    const server = kopie(basis); server.blocks[0].zeile = "zl-nord-0002"; server.blocks[0].spur = "S";
    const meins = kopie(basis); meins.blocks[0].days[0].anr = "A-9003";
    const ergebnis = fusion(basis, meins, server);
    expect(ergebnis.blocks[0].days[0].anr).toBe("A-9003");
    expect(ergebnis.blocks[0].spur).toBe("S");
    expect(ergebnis.blocks[0].zeile).toBe("zl-nord-0002");
  });
});
