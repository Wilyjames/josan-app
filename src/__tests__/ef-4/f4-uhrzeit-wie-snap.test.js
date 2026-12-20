// ============================================================
//  M9 (01.12.2026) · ef-4 (réserve M3 sur ef-3) — F4 : les DEUX chemins (Einsatz, snapshot) jugent le même texte.
//  Le snapshot écrit `u: e.uhrzeit || ""` (lib/woche.js) ; le chemin Einsatz lisait « von-bis » quand `uhrzeit`
//  manquait : un Einsatz sans uhrzeit mais avec von/bis avait une fin précise, son snapshot la fin J+2 du serveur.
//  Désormais : "" sur les deux chemins. Valeurs inventées, clé F4 AN.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { selbstAntwortErlaubt, selbstAntwortErlaubtAusSnap, F4_SCHALTER, f4SchichtEndeWieServer } from "../../modules/bestaetigung/logic.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

afterEach(() => schalterLeserSetzen(null));
const an = () => schalterLeserSetzen(() => ({ [F4_SCHALTER]: "an" }));
const monday = new Date("2026-11-22T23:00:00.000Z");   // lundi 23.11.2026, minuit de Berlin
const TAG = "2026-11-25";   // mercredi (tag 2)

describe("ef-4 · F4 — Einsatz sans uhrzeit = snapshot u:\"\"", () => {
  it("von/bis présents, uhrzeit absente : la fin est celle du serveur pour \"\" (J+2), sur les deux chemins", () => {
    an();
    const e = { tag: 2, von: "07:00", bis: "15:00" };   // pas d'uhrzeit : ce que le snap écrit, c'est u:""
    const snap = { d: TAG, u: e.uhrzeit || "" };
    const fin = f4SchichtEndeWieServer(TAG, "");
    for (const now of [new Date(fin.getTime() - 3600000), new Date(fin.getTime() + 60000), new Date("2026-11-25T16:00:00+01:00")]) {
      expect(selbstAntwortErlaubt(e, monday, now), now.toISOString()).toBe(selbstAntwortErlaubtAusSnap(snap, now));
    }
    // le verdict d'hier divergeait : à 16 h le jour même (après 15:00), l'Einsatz disait « fini », le snap non
    expect(selbstAntwortErlaubt(e, monday, new Date("2026-11-25T16:00:00+01:00"))).toBe(true);
  });
  it("uhrzeit présente : inchangé (le texte du plan)", () => {
    an();
    const e = { tag: 2, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00" };
    const snap = { d: TAG, u: "07:00-15:00" };
    const nach = new Date("2026-11-25T15:01:00+01:00");
    expect(selbstAntwortErlaubt(e, monday, nach)).toBe(selbstAntwortErlaubtAusSnap(snap, nach));
  });
});
