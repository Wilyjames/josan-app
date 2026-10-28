// ============================================================
//  R34 · R1 — « ✓ Rechnung dieser Baustelle zuordnen » : UN clic, puis
//  rechargement → zugeordnet DANS LES DEUX MAGASINS (state:rechnungzuordnung
//  ET la semaine du plan). Avant : le plan partait par la file de l'écran,
//  sans attente, et le premier clic ne laissait que la Zuordnung.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { planungRepository } from "../../../data/repositories/planung.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { sSet } from "../../../lib/storage.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } from "../rechnungRepository.js";
import { rechnungZuordnenMitPlan } from "../rechnungInsPlan.js";

const TAG = "2026-11-02";
const als = (drole) => setVerlaufAkteur(drole ? { name: "Test " + drole, drole } : null);
function semaine() {
  const b = emptyBlock(); b.titles[0] = "ECRAN-TEST";
  b.days[0].uhrzeit = "06:00-18:00"; b.days[0].kunde = "DB"; b.days[0].anr = "A1";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0].funktion = "100"; b.pers[0].perDay[0].gemeldet = "M01 Jonas Weber";
  return { tag: TAG, monday: new Date("2026-11-02T12:00:00.000Z"), blocks: [b] };
}
const BOX = { key: `${TAG}|0`, bi: 0, title: "ECRAN-TEST", tage: [0] };

describe("R34 · R1 — un clic écrit la Zuordnung ET le plan", () => {
  beforeEach(async () => {
    await sSet(RECHNUNG_ZUORDNUNG_KEY, {});
    als("einsatzleiter");
    await planungRepository.writeWeek(TAG, semaine());
    als("lnb");
  });
  afterAll(() => als(null));

  it("① un seul clic → rechargement : la Zuordnung ET la Nr. + RE du Kasten", async () => {
    await planungRepository.readWeek(TAG);   // l'écran a lu sa semaine
    await rechnungZuordnenMitPlan({ e: BOX, nr: "RE-1", betrag: 100, akteur: "LN", manuell: true });
    const relu = await planungRepository.readWeek(TAG);
    expect(relu.blocks[0].rechnr).toBe("RE-1");
    expect(relu.blocks[0].days[0].re).toBe("X");
    expect((await rechnungRepository.list())[BOX.key]).toMatchObject({ nr: "RE-1", bestaetigt: true });
  });

  it("② l'écran périmé ne défait pas le collègue : sa saisie reste, la Nr. s'ajoute", async () => {
    await planungRepository.readWeek(TAG);
    als("einsatzleiter");
    const autre = await planungRepository.readWeek(TAG, { basis: false });
    autre.blocks[0].days[0].uhrzeit = "07:00-19:00";
    await planungRepository.writeWeek(TAG, autre);
    als("lnb");
    const { woche } = await rechnungZuordnenMitPlan({ e: BOX, nr: "RE-1", betrag: 100, akteur: "LN", manuell: true });
    expect(woche.blocks[0].days[0].uhrzeit).toBe("07:00-19:00");
    const relu = await planungRepository.readWeek(TAG);
    expect(relu.blocks[0].days[0].uhrzeit).toBe("07:00-19:00");
    expect(relu.blocks[0].rechnr).toBe("RE-1");
  });

  it("③ le plan refusé se DIT, et la Zuordnung n'est pas laissée seule", async () => {
    const fremd = { ...BOX, key: "2026-11-09|0" };   // semaine absente du magasin
    await expect(rechnungZuordnenMitPlan({ e: fremd, nr: "RE-2", betrag: 50, akteur: "LN", manuell: true }))
      .rejects.toThrow(/nicht zugeordnet.*Plan/);
    expect((await rechnungRepository.list())[fremd.key]).toBeUndefined();
  });

  it("④ l'écran passe par ce geste, pour le Vorschlag comme pour le choix manuel", () => {
    const src = fs.readFileSync(path.resolve("src/modules/ln/hooks.js"), "utf8");
    const corps = (nom) => { const i = src.indexOf(`const ${nom} = async`); return src.slice(i, src.indexOf("\n    };", i)); };
    for (const nom of ["rechnungBestaetigen", "rechnungManuellZuordnen"]) {
      expect(corps(nom), nom).toContain("rechnungZuordnenMitPlan(");
      expect(corps(nom), nom).not.toContain("setRechnung(e, nr, true)");
    }
  });
});
