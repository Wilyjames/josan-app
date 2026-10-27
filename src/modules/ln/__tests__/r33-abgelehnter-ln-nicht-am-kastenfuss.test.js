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

it("am Fuß nur der geprüfte Papier-LN : abgelehnt, hochgeladen, WhatsApp- oder Excel-Vermerk nicht (Regel 17.10)", () => {
  for (const st of ["abgelehnt", "hochgeladen", "whatsapp", "excel"]) {
    const d = lies({ st, fileId: "f-papier", fname: "LN.pdf", motiv: "x" });
    expect(fuerKasten(d, { kastenKey: KASTEN.key, ...fenster, kaesten: [KASTEN] }), st).toEqual([]);
  }
  const ok = lies({ st: "geprueft", fileId: "f-papier", fname: "LN.pdf" });
  expect(fuerKasten(ok, { kastenKey: KASTEN.key, ...fenster, kaesten: [KASTEN] })).toHaveLength(1);
});
