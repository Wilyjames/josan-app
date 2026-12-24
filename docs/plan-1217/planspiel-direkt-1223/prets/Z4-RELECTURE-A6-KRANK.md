# Relecture Z4 du lot d'A6 « Krank et Schicht le même jour » (24.12)
**308c2b829d3 : BON** (24.12.). Les deux cas « non » du tableau sont justes : 160 € et 430 €, Krank et l'alerte restent. lohn + durchfuehrung : 4 363 verts. Écran pas joué.
**Avant d'allumer la clé, une règle à trancher par le Chef** : la personne part malade après 2 h, le Lohn-Manager décompte 2 h → 40 €, Krank ne compte plus. Le reste de ce jour doit-il être payé ?

`c4/h98-krank-gearbeitet-1224` @ 15bc47c687c. **Pas encore BON : deux défauts, seulement clé allumée.** Monde inventé, 20 €/h, un jour Krank, les clés de paie du banc ci-dessous allumées.

| Cas | clé éteinte | clé allumée | juste ? |
|---|---|---|---|
| une Schicht, « Hat gearbeitet » | 320 € (les deux) | 160 € (Schicht) | oui |
| une Schicht, constat sans réponse | 320 € | 320 € | oui |
| une Schicht, une réponse, puis décompte du Lohn-Manager à 0 minute | 160 € (Krank) | **0 €, ni Schicht ni Krank** | **non** |
| deux Schichten : « Hat gearbeitet », puis « Ist krank gegangen » sans Ist-Zeit | 430 € | **270 € : la 2e Schicht entière est payée, Krank ne compte plus** | **non** |
| pareil, Ist-Zeit freigegeben (2 h) | 320 € | 160 € | oui |

Le quatrième cas est le plus gênant : l'écran dit que « Schicht und Krank » comptent et que le mois ne se clôt pas. Or Krank a disparu, donc l'alerte du Prüfassistent aussi (elle se calcule sur les jours Krank, pruefassistent.js:153), et rien ne retient plus ce trop-payé.

Correction proposée, dans `krankTageGearbeitet` : juger par jour. Un jour ne sort que si (1) aucune Schicht payée de ce jour n'attend encore son Ist-Zeit après « Ist krank gegangen », et (2) les Schichten répondues donnent plus de 0 minute à la paie.

Clé éteinte : aucun écart dans ces huit cas. Pas rejoués : les 600 mois d'A6, l'app montée.

## Le banc (à poser dans `src/modules/lohn/__tests__/`)
```js
import { it, vi } from "vitest";
const AN = vi.hoisted(() => new Set(["zeitbefund:abrechnung_ohne_sid", "lohn:abrechnung_gilt_bestaetigt_1117", "lohn:gilt_case_nach_plan_1119", "lohn:ist_gilt_bestaetigt_1117", "lohn:doppelzeile_einmal_1117", "lohn:krank_tag_antwort_1224"]));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => AN.has(k) }));
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";
import { emptyBlock, setDurchfuehrung } from "../../../lib/woche.js";
import { normSd } from "../../../lib/lohn.js";
import { eKey, zeitbefundAus } from "../../zeitbefund/adapter.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { berechneLohnMonat } from "../logic.js";
import { kategorienJeMaBauer, lohnEinsaetzeAus, lohnMonatKonfig, lohnZaehltMarkiert } from "../lohnMonatQuelle.js";
const TAG = "16.11-22.11.26", D = 1, N = "Nora Erfunden", sd = normSd({ mitarbeiter: [{ id: "m0", name: N, vertrag: "vollzeit_168" }], loehne: { m0: { std: 20 } } });
const block = (z) => { const b = emptyBlock(); b.titles[D] = "Probe"; b.days[D] = { ...b.days[D], uhrzeit: z, sid: "s" + z.slice(0, 2) }; b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === D ? "100 SI" : "", gemeldet: d === D ? N : "", maId: d === D ? "m0" : "", abgerechnet: "", auto: "" })) }]; return b; };
const krank = { id: "k1", typ: "krank", status: "genehmigt", name: N, maId: "m0", von: "2026-11-17", bis: "2026-11-17" }, K = `${TAG}_nora erfunden`;
function lauf(zeiten, antworten, { ist = {}, abr = null } = {}) {
  const week = { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: zeiten.map(block) };
  setDurchfuehrung({ [K]: { schichten: Object.fromEntries(antworten.map((a, i) => [`b${i}:t${D}:p0`, a === null ? null : { st: "durchgefuehrt", ...(a ? { tagAntwort: a } : {}) }]).filter(([, x]) => x)) } });
  const mag = { anwesen: {}, ist, durchfuehrung: {}, antraege: [krank], conf: {}, zusatz: {} };
  if (abr != null) { const z = zeitbefundAus({ ...mag, week })[0]; mag.zusatz = { [z.id]: { sid: z.sid, tag: z.tag, person: z.person, ort: z.ort, korrekturen: [{ id: "a", art: "abrechnung", minuten: abr, kategorie: "sonstiges", text: "x", akteur: "L", rolle: "lohn", ts: "2026-11-20T08:00:00Z" }] } }; }
  const konfig = lohnMonatKonfig({}, "2026-12-01", null), statusMap = new Map(zeiten.map((_, i) => [eKey(TAG, i, D, 0), { st: "bestaetigt" }])), einsaetze = lohnZaehltMarkiert(lohnEinsaetzeAus({ weeks: [week], stammdaten: sd }), konfig, statusMap), befund = befundKarte(mag);
  const kat = kategorienJeMaBauer({ antraege: [krank], verwaltung: { schulungen: [] }, sd, einsaetze, ist, befund })("2026-11");
  const r = berechneLohnMonat({ einsaetze, sd, konfig, ist, monat: "2026-11", statusMap, befund, kategorienJeMa: kat }).rows.find((x) => x.name === N);
  return { brutto: r && r.brutto, min: r && r.netMin, krank: [...kat.values()].flat().filter((k) => k.kuerzel === "Krank").length };
}
it("Z4", () => {
  for (const on of [false, true]) { lohnEntscheidSetzen("lohn:krank_tag_antwort_1224", on);
    const o = { eine_ohne: lauf(["08:00-16:00"], [""]), eine_gearb: lauf(["08:00-16:00"], ["gearbeitet"]), abr0_gearb: lauf(["08:00-16:00"], ["gearbeitet"], { abr: 0 }), abr0_weg: lauf(["08:00-16:00"], ["frueher_weg"], { abr: 0 }),
      zwei_gearb_weg_ohneIst: lauf(["06:00-12:00", "13:00-21:00"], ["gearbeitet", "frueher_weg"]), zwei_gearb_weg_mitIst: lauf(["06:00-12:00", "13:00-21:00"], ["gearbeitet", "frueher_weg"], { ist: { [eKey(TAG, 1, D, 0)]: { von: "13:00", bis: "15:00", st: "ok" } } }), zwei_gearb_offen: lauf(["06:00-12:00", "13:00-21:00"], ["gearbeitet", ""]), zwei_weg_null: lauf(["06:00-12:00", "13:00-21:00"], ["frueher_weg", null], { ist: { [eKey(TAG, 0, D, 0)]: { von: "06:00", bis: "08:00", st: "ok" } } }) };
    console.warn("Z4T", on, JSON.stringify(o)); }
});
```
