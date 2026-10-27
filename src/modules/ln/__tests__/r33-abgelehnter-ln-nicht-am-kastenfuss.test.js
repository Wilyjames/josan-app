// R3.3 · Wochenplan › Kasten-Fuß — ein vom LN-Manager ABGELEHNTER Papier-LN
// stand am Fuß seines Kastens (rotes « abgelehnt »), weil der Rec seine Datei
// behält. Gesetz vom 17.10 : nur der vollständige, zugeordnete LN steht dort.
import { it, expect } from "vitest";
import { postfachLesen } from "../postfach.js";
import { fuerKasten } from "../kastenNachweise.js";

const KASTEN = { key: "05.10-11.10.26|2", weekTag: "05.10-11.10.26", bi: 2, anr: "A-77", titel: "Baustelle Mainz",
  kunde: "Kunde", tage: { 0: "2026-10-05" } };
const fenster = { anrs: ["A-77"], von: "2026-10-05", bis: "2026-10-11" };
const lies = (rec) => postfachLesen({ dokumente: [], klassisch: { "05.10-11.10.26|2|0": rec }, kaesten: [KASTEN] }).dossiers;

it("abgelehnt: nicht am Fuß ; hochgeladen (Wortlaut 526 ⑤) bleibt", () => {
  const ab = lies({ st: "abgelehnt", fileId: "f-papier", fname: "LN.pdf", motiv: "unleserlich" });
  expect(fuerKasten(ab, { kastenKey: KASTEN.key, ...fenster, kaesten: [KASTEN] })).toEqual([]);
  const hoch = lies({ st: "hochgeladen", fileId: "f-papier", fname: "LN.pdf" });
  expect(fuerKasten(hoch, { kastenKey: KASTEN.key, ...fenster, kaesten: [KASTEN] })).toHaveLength(1);
});
