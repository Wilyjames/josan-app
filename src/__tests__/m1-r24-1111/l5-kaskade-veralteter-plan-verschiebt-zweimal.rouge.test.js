// ============================================================
//  M1.r24 · lot 5 — DEUX POSTES SUPPRIMENT LA MÊME BAUSTELLE : LE SECOND, SUR
//  UN ÉCRAN PÉRIMÉ, RENUMÉROTE UNE DEUXIÈME FOIS.
//
//  La cascade renumérote les magasins tenus par POSITION (`state:ist`,
//  `state:anwesen`, `state:psaq`, conf2, Durchführung, LN… : `<semaine>_<bi>_…`)
//  d'après le plan que l'ÉCRAN lui passe (`data.weeks`, legacy/App.jsx `delB`).
//  Elle ne compare jamais ce plan à la semaine ENREGISTRÉE. Ses gardes contre
//  la double renumérotation (HOTFIX 06.11.2026, tour 5 / R4-01) ne lisent que
//  les intentions OUVERTES du journal : une suppression RÉUSSIE est fermée.
//
//  LE SCÉNARIO : semaine [WEG, C, D]. Le poste A supprime WEG ; la cascade
//  passe (C : position 1 → 0, D : 2 → 1), l'écran A enregistre [C, D].
//  Le poste B, dont l'écran porte encore [WEG, C, D] (temps réel pas encore
//  arrivé, onglet resté ouvert), supprime WEG à son tour.
//  JUSTE : les heures réelles de C restent sur C et celles de D sur D (le
//  second geste est refusé, ou ne renumérote plus rien).
//  OBTENU : les Ist-Zeiten de C sont EFFACÉES et celles de D passent sur C —
//  la classe de dégât de l'incident staging du 06.11 (paie).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock } from "../../lib/woche.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../lib/baustelleCascade.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const TAG = "26.10-01.11.26";
const WEG = "P-L5-WEG", C = "P-L5-C03", D = "P-L5-D04";
const mk = (titel) => { const b = emptyBlock(); b.titles[0] = titel;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde A", anr: "A-" + titel, status: "Erfolgreich" }; return b; };
const woche = (...titel) => ({ tag: TAG, monday: "2026-10-26", blocks: titel.map(mk) });
const IST_C = { von: "07:00", bis: "15:00", wer: "MA-1" };
const IST_D = { von: "22:00", bis: "06:00", wer: "MA-2" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Person A", rolle: "Master" });
});

describe("lot 5 · un plan périmé ne renumérote pas une seconde fois", () => {
  it("après la suppression du poste A, le même geste du poste B (écran périmé) laisse les Ist-Zeiten de C et D à leur Kasten", async () => {
    // État de départ, enregistré : la semaine et les heures réelles de C (bi 1) et D (bi 2).
    await planungRepository.writeWeek(TAG, woche(WEG, C, D));
    await sSet("state:ist", { [`${TAG}_1_0_0`]: IST_C, [`${TAG}_2_0_0`]: IST_D });
    const schirmB = [woche(WEG, C, D)];   // ce que l'écran du poste B montre encore

    // Poste A : supprime WEG, puis son écran enregistre la semaine (legacy/App.jsx, après la cascade).
    const planA = baustellenLoeschplan([woche(WEG, C, D)], { baustelle: WEG });
    await baustelleSidecarsLoeschen(planA, { wer: "Person A", grund: "lot 5" });
    await planungRepository.writeWeek(TAG, planA.weeks[0]);
    expect(await sGet("state:ist", null), "après A : C en 0, D en 1").toEqual({ [`${TAG}_0_0_0`]: IST_C, [`${TAG}_1_0_0`]: IST_D });
    expect(((await planungRepository.readWeek(TAG)) || {}).blocks.map((b) => b.titles[0])).toEqual([C, D]);

    // Poste B : même geste, depuis son écran périmé.
    setVerlaufAkteur({ name: "Person B", rolle: "Master" });
    const planB = baustellenLoeschplan(schirmB, { baustelle: WEG });
    await baustelleSidecarsLoeschen(planB, { wer: "Person B", grund: "lot 5" }).catch(() => {});   // un refus nommé est une réponse juste

    expect(await sGet("state:ist", null), "les heures réelles de C et de D restent à leur Kasten")
      .toEqual({ [`${TAG}_0_0_0`]: IST_C, [`${TAG}_1_0_0`]: IST_D });
  });
});
