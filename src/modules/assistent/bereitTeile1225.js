// 25.12.2026 · josan:stimme_bereit_1225 — was Wily auf diesem Gerät braucht, in der Reihenfolge, in der es kommt. Nur, was sein eigener Schalter erlaubt.
import * as GERAET from "../../lib/stimme/geraet.js";
import * as ZWEIT from "../../lib/stimme/zweit.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { geraetAn, zweitAn, aufGeraet } from "./stimmeGeraet.js";
import { ohrVon } from "./ohrSprache.js";
import { WILY_STIMME_SCHALTER } from "./stimme.js";
import { wily } from "./stimmeWily.js";

/** `rolle` : « mitarbeiter » für den Mitarbeiter (seine Sprache), sonst Deutsch. */
export function teileVon(rolle, w = window) {
  const teile = []; let sp = null; try { sp = w.localStorage; } catch { /* kein Speicher : Deutsch */ }
  if (geraetAn()) {
    const sprache = rolle === "mitarbeiter" && aufGeraet("fr", w) ? ohrVon(sp) : "de", g = sprache === "de" ? GERAET : GERAET.geraetFuer(sprache);
    if (g) teile.push({ name: "hoeren", stand: g.stand, laden: async (o) => { await g.laden(o); if (aufGeraet("fr", w)) await GERAET.nurSprache(sprache); return true; } });
  }
  if (schalterAn(WILY_STIMME_SCHALTER)) {
    const s = wily(w);
    if (s) teile.push({ name: "stimme", stand: () => s.fragen(), laden: (o) => s.holen(o) });
  }
  if (zweitAn()) teile.push({ name: "genau", stand: ZWEIT.stand, laden: ZWEIT.laden });
  return teile;
}
