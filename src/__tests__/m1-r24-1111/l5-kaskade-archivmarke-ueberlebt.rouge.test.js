// ============================================================
//  M1.r24 · lot 5 — « BAUSTELLE ÜBERALL LÖSCHEN » LAISSE LA MARQUE D'ARCHIVE
//  (ET LES CHAMPS D'ADRESSE) DANS LES STAMMDATEN.
//
//  La cascade retire `stammdaten.baustellenAdr[nom]` (« une adresse de chantier
//  n'a plus de raison de vivre lorsque ce chantier n'existe plus ») — et rien
//  d'autre : `baustellenArchiv[nom]` (lib/baustellenArchiv.js, 10.11.2026) et
//  `baustellenAdrFelder[nom]` (lib/baustellen-adresse.js, 30.10.2026), nés
//  après elle, restent. Une Baustelle archivée puis supprimée, dont le nom
//  revient plus tard dans la planification (les noms de chantier reviennent),
//  est ARCHIVÉE DÈS SA NAISSANCE : les listes de choix (Unterkunft,
//  Fahrgemeinschaft, Verwaltung — `ohneArchivierte`) ne la proposent pas.
//  Wortlaut (l.497) : « tout ce qui avait trait a ce baustelle dans tout l app
//  doit se loschen ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock } from "../../lib/woche.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../lib/baustelleCascade.js";
import { mitBaustelleArchiviert, istBaustelleArchiviert, ohneArchivierte } from "../../lib/baustellenArchiv.js";
import { mitBaustellenAdresse } from "../../lib/baustellen-adresse.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const TAG = "26.10-01.11.26";
const WEG = "BU Teststadt Nord";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Person A", rolle: "Master" });
});

describe("lot 5 · la cascade emporte la marque d'archive et les champs d'adresse", () => {
  it("après « überall löschen », le même nom, replanifié, n'est pas archivé d'office", async () => {
    const mk = (titel) => { const b = emptyBlock(); b.titles[0] = titel;
      b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde A", anr: "A-L5", status: "Erfolgreich" }; return b; };
    const weeks = [{ tag: TAG, monday: "2026-10-26", blocks: [mk(WEG), mk("BU Teststadt Süd")] }];
    let sd = { mitarbeiter: [] };
    sd = mitBaustellenAdresse(sd, WEG, { strasse: "Nordstraße 1", plz: "11111", ort: "Teststadt", lat: 50.1, lon: 8.6, geprueft: "2026-10-30" });
    sd = mitBaustelleArchiviert(sd, WEG, { am: "2026-11-10T08:00:00.000Z", wer: "Person A" });
    await sSet("app:stammdaten", sd);
    expect(istBaustelleArchiviert(await sGet("app:stammdaten", null), WEG)).toBe(true);

    const plan = baustellenLoeschplan(weeks, { baustelle: WEG });
    await baustelleSidecarsLoeschen(plan, { wer: "Person A", grund: "lot 5" });

    const nach = await sGet("app:stammdaten", null);
    expect(Object.keys(nach.baustellenAdr || {}), "l'adresse part (acquis)").not.toContain(WEG);
    // Le même nom revient dans une semaine suivante : il doit être proposé.
    expect(ohneArchivierte([WEG, "BU Teststadt Süd"], nach), "le nom replanifié est proposé dans les listes de choix")
      .toEqual([WEG, "BU Teststadt Süd"]);
    expect(Object.keys(nach.baustellenAdrFelder || {}), "les champs (coordonnées) de l'adresse supprimée ne restent pas orphelins").not.toContain(WEG);
  });
});
