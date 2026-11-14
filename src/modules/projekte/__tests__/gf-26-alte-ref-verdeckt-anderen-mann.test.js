// GF-26 · PJ-02 (réserve) — UNE ANCIENNE REF NE DOIT PAS VERDECKEN LE CANDIDAT D'UN AUTRE HOMME.
// Wortlaut n°108 (5) : « Ausfallschicht bezahlt = toujours candidate », une fois par homme.
// La ref stable (einsatzRefStabil) règle le cas de l'homme qui change de rang.
// Il reste l'ALIAS : logic.js accepte encore l'ancienne ref, qui porte le RANG de la ligne
// (`af:${tag}_${bi}_${d}_${rang}`), pour que les Nachträge saisis avant le 07.11.2026
// bloquent toujours leur candidat. Mais le rang n'appartient à personne : quand un AUTRE
// homme occupe ce rang, son propre Ausfall est pris pour celui du premier et ne sort jamais.
// Le client n'est alors jamais facturé pour lui.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { projektIst, nachtragKandidaten } from "../logic.js";

const TAG = "21.09-27.09.26";
const zeile = (name) => ({ perDay: Array.from({ length: 7 }, (_, d) => d === 3
  ? { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }
  : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });
function woche(namen) {
  const b = emptyBlock();
  b.titles[3] = "Mannheim Hbf";
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", status: "Ausfallschicht bezahlt" };
  b.pers = namen.map(zeile);
  return [{ tag: TAG, monday: new Date(2026, 8, 21).toISOString(), blocks: [b] }];
}
const projekt = { id: "p1", titel: "X (erfunden)", anrs: ["A-1"], preise: { 100: 40 } };

describe("GF-26 — l'alias de l'ancienne ref et l'homme qui occupe le rang", () => {
  it("l'Ausfall de Bernd reste candidat, même si une vieille ref du même rang parle d'Anna", () => {
    // Nachtrag saisi avant la ref stable, pour ANNA, qui tenait alors le rang 0.
    const vorhandene = [{
      projektId: "p1", status: "eingereicht", typ: "ausfall",
      ref: `af:${TAG}_0_3_0`,
      betreff: "2026-09-24 · Mannheim Hbf · Anna Weber — Ausfallschicht bezahlt",
    }];
    // Anna est partie ; BERND tient maintenant le rang 0.
    const ist = projektIst({ weeks: woche(["Bernd Muster"]), projekt });
    const bernd = nachtragKandidaten({ projekt, ist, vorhandene })
      .filter((k) => k.typ === "ausfall" && /Bernd/.test(k.betreff));
    expect(bernd).toHaveLength(1);
  });

  it("et l'Ausfall d'Anna, lui, reste bien bloqué par sa vieille ref", () => {
    const vorhandene = [{
      projektId: "p1", status: "eingereicht", typ: "ausfall",
      ref: `af:${TAG}_0_3_0`,
      betreff: "2026-09-24 · Mannheim Hbf · Anna Weber — Ausfallschicht bezahlt",
    }];
    const ist = projektIst({ weeks: woche(["Anna Weber"]), projekt });
    const anna = nachtragKandidaten({ projekt, ist, vorhandene })
      .filter((k) => k.typ === "ausfall" && /Anna/.test(k.betreff));
    expect(anna).toEqual([]);
  });
});
