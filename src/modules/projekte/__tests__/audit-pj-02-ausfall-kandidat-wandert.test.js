// AUDIT-PROJEKTE PJ-02 (ROUGE attendu sur la prod 9af5ce11f et sur k3/deploy-t24d)
// Wortlaut n°108 (5) : « AUSFALLSCHICHT BEZAHLT = TOUJOURS candidate ».
// Le candidat porte `ref: "af:" + e.id` (logic.js:449) et e.id vaut
// `${week.tag}_${bi}_${d}_${pi}` (woche.js:813) — pi = RANG de la ligne
// Personal dans le Kasten. Le Nachtrag déjà saisi bloque son candidat par ce ref
// (logic.js:372-375). Scénario : Ausfall bezahlt du jeudi, deux hommes ; le PM
// saisit N-001 (Anna, ligne 2). Le Dispo retire ensuite la ligne 1 (Bernd, qui
// n'était pas venu) : Anna passe au rang 0, son ref change, et la machine
// repropose l'Ausfall d'Anna comme NON réclamé → seconde créance au même client.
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

describe("PJ-02 — le candidat Ausfall suit-il l'homme ou la ligne ?", () => {
  it("après saisie de l'Ausfall d'Anna, retirer la ligne de Bernd ne le repropose pas", () => {
    const vorher = projektIst({ weeks: woche(["Bernd Muster", "Anna Weber"]), projekt });
    const annaK = nachtragKandidaten({ projekt, ist: vorher }).find((k) => k.typ === "ausfall" && /Anna/.test(k.betreff));
    expect(annaK).toBeTruthy();
    const vorhandene = [{ projektId: "p1", ref: annaK.ref, status: "eingereicht", typ: "ausfall" }];
    const nachher = projektIst({ weeks: woche(["Anna Weber"]), projekt });
    const wieder = nachtragKandidaten({ projekt, ist: nachher, vorhandene }).filter((k) => k.typ === "ausfall" && /Anna/.test(k.betreff));
    expect(wieder).toEqual([]);
  });
});
