// ============================================================
//  AUDIT REMONTÉE (LAUF 4, 06.11.2026) · R1 — L'IST-ZEIT GLISSE SUR LE VOISIN
//  APRÈS « Zeile löschen ».
//
//  Chemin : App.jsx delPersonenZeile → `w.blocks[bi].pers.splice(pi,1)`
//  (src/legacy/App.jsx ~l.9471) ; la réindexation qui suit ne traite que
//  `state:conf2` (bestaetigungRepository.zeileEntfernt) et
//  `state:durchfuehrung` (lib/schichtSpeicher.js nachZeilenLoeschungReindexieren).
//  `state:ist` est clé `${weekTag}_${bi}_${d}_${pi}` (lib/woche.js weekEinsaetze,
//  `e.id`) et la paie le lit PAR CETTE CLÉ, sans contrôle du nom
//  (zeitbefund/adapter.js zeitbefundFuerEinsatz : `zb.ist = istBrancheVon(I[k])`).
//  Attendu : supprimer la ligne de A ne change PAS les minutes payées de B et C.
//  Données inventées. Joué seul : TZ=Europe/Berlin npx vitest run <ce fichier>
// ============================================================
import "../_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { normSd } from "../../lib/lohn.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { nachZeilenLoeschungReindexieren } from "../../lib/schichtSpeicher.js";

const MAS = [
  { id: "x-a", name: "Testa Alpha", vertrag: "vollzeit_168" },
  { id: "x-b", name: "Testb Beta", vertrag: "vollzeit_168" },
  { id: "x-c", name: "Testc Gamma", vertrag: "vollzeit_168" },
];
const SD = normSd({ mitarbeiter: MAS, loehne: { "x-a": { std: 20 }, "x-b": { std: 20 }, "x-c": { std: 20 } },
  zuschlaege: { feiertage: [], regeln: [] } });
const KONFIG = { nurBestaetigt: false };
const zelle = (name) => ({ gemeldet: name, status: "Erfolgreich" });
const TAG = "KW37-2026";
const woche = (namen) => ({
  tag: TAG, monday: new Date(2026, 8, 7).toISOString(),   // forme du plan : Date ISO du lundi 00:00 local
  blocks: [{ titles: ["AUD-Baustelle-1"], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }],
    pers: namen.map((n) => ({ perDay: [zelle(n)] })) }],
});
// Ist pointé par chacun, durées DIFFÉRENTES : A 10 h, B 6 h, C 4 h (bruts).
const IST = {
  [`${TAG}_0_0_0`]: { von: "06:00", bis: "16:00", st: "ok", ts: "2026-09-07T16:00:00Z" },
  [`${TAG}_0_0_1`]: { von: "07:00", bis: "13:00", st: "ok", ts: "2026-09-07T13:00:00Z" },
  [`${TAG}_0_0_2`]: { von: "07:00", bis: "11:00", st: "ok", ts: "2026-09-07T11:00:00Z" },
};
const paie = (data, ist) => {
  const einsaetze = allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }));
  const r = berechneLohnMonat({ einsaetze, sd: SD, konfig: KONFIG, ist, monat: "2026-09" });
  return Object.fromEntries(r.rows.map((A) => [A.name, A.netMin]));
};

describe("R1 · Zeile löschen : l'Ist reste à son homme", () => {
  it("avant : chacun est payé sur SON pointage", () => {
    const p = paie({ weeks: [woche(["Testa Alpha", "Testb Beta", "Testc Gamma"])] }, IST);
    expect(p["Testb Beta"]).toBeGreaterThan(p["Testc Gamma"]);
    expect(p["Testa Alpha"]).toBeGreaterThan(p["Testb Beta"]);
  });
  it("après la suppression de la ligne de A (chemin de l'App) : B et C gardent leurs minutes", () => {
    const vorher = paie({ weeks: [woche(["Testa Alpha", "Testb Beta", "Testc Gamma"])] }, IST);
    // Le geste de l'App : splice, puis réindexation des SEULS magasins prévus.
    const w = woche(["Testa Alpha", "Testb Beta", "Testc Gamma"]);
    w.blocks[0].pers.splice(0, 1);
    const r = nachZeilenLoeschungReindexieren({ weekTag: TAG, speicher: { "state:durchfuehrung": {}, "state:ist": IST } }, 0, 0);
    const istNachher = r.speicher["state:ist"];
    expect(istNachher, "state:ist n'est pas dans DUPLIKATION_SCHICHT_SPEICHER : rendu tel quel").toEqual(IST);
    const nachher = paie({ weeks: [w] }, istNachher);
    expect(nachher["Testb Beta"], "B payé sur le pointage de A ?").toBe(vorher["Testb Beta"]);
    expect(nachher["Testc Gamma"], "C payé sur le pointage de B ?").toBe(vorher["Testc Gamma"]);
  });
});
