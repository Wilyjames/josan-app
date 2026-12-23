// S5-LAGE · 23.12.2026 — « 3 fehlen · 13 kommen noch » : un jour dû dit où il en est ; la somme reste celle d'hier. Noms inventés.
import { describe, it, expect } from "vitest";
import { lnManagementListe, mgmtBilanz } from "../management.js";
import { lnKey, lnSchichtBeendet, lnRecMitInhalt } from "../logic.js";
import { lnOffenSatz, lnZahlenSatz } from "../lnZahlen1223.js";
import { kopfZahlen } from "../lnStruktur.js";
import { kopfSatz } from "../components/LnStrukturKopf.jsx";
import { emptyBlock } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";

const TAG = "21.12-27.12.26", MI = new Date(2026, 11, 23, 17, 0);
function woche(tage = 7) {
  const b = emptyBlock(); b.titles[0] = "Musterbaustelle";
  for (let d = 0; d < tage; d++) b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde A", anr: "A-1", status: "Bestätigt" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d < tage ? "150 SA" : "", gemeldet: d < tage ? "MA 1" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 11, 21).toISOString(), blocks: [b] };
}
const rec = (st) => ({ st, fileId: "f-" + st, fname: "ln.pdf", ts: "2026-12-22T10:00:00.000Z" });
const LN = { [lnKey(TAG, 0, 0)]: rec("abgelehnt"), [lnKey(TAG, 0, 1)]: rec("hochgeladen") };
/** Le compte du menu, comme App.jsx (`lnOffen`) l'écrit. */
const menue = (w, ln, jetzt) => w.blocks.flatMap((b, bi) => b.days.map((D, d) => [D, bi, d])).filter(([D, bi, d]) => { if (!D.uhrzeit || !lnSchichtBeendet(D, dayDate(w.monday, d), jetzt)) return false; const r = lnRecMitInhalt(ln[lnKey(TAG, bi, d)]); return !r || r.st === "abgelehnt"; }).length;

describe("LN : fehlen, zu prüfen, kommen noch", () => {
  it("refusé hier = fehlt, reçu = zu prüfen, fini sans rien = fehlt, pas fini = kommt ; la somme est le dû d'hier", () => {
    const l = lnManagementListe(woche(), LN, null, null, MI), b = mgmtBilanz(l);
    expect(Object.fromEntries(l.map((e) => [e.d, e.lnStand]))).toEqual({ 0: "fehlt", 1: "pruefen", 2: "fehlt", 3: "kommt", 4: "kommt", 5: "kommt", 6: "kommt" });
    expect([b.fehlen, b.pruefen, b.kommen, b.ohneLn]).toEqual([2, 1, 4, 7]);
  });
  it("« fehlen » est le nombre du menu, à toute heure", () => {
    for (const h of [0, 24, 47, 60, 64, 100, 200]) { const jetzt = new Date(2026, 11, 21, h); expect(mgmtBilanz(lnManagementListe(woche(), LN, null, null, jetzt)).fehlen).toBe(menue(woche(), LN, jetzt)); }
  });
  it("les phrases : singulier, zéro, rien de dû", () => {
    expect(lnZahlenSatz({ fehlen: 3, kommen: 13 })).toBe("3 fehlen · 13 kommen noch");
    expect(lnZahlenSatz({ fehlen: 1, kommen: 1, pruefen: 2, abgelehnt: 1 })).toBe("1 fehlt (1 abgelehnt) · 2 zu prüfen · 1 kommt noch");
    expect(lnZahlenSatz({ fehlen: 0, kommen: 4 })).toBe("0 fehlen · 4 kommen noch");
    expect(lnOffenSatz({ fehlen: 3, kommen: 13, abgelehnt: 1 })).toBe("16 offen: 3 fehlen (1 abgelehnt) · 13 kommen noch");
    expect([lnZahlenSatz({}), lnOffenSatz()]).toEqual(["", ""]);
  });
  it("la tête du LN-Management : la pastille « Fehlend » compte les Schichten finies, la phrase dit aussi le reste", () => {
    const z = kopfZahlen({ bilanz: mgmtBilanz(lnManagementListe(woche(), LN, null, null, MI)), boxBilanz: { ohneLn: 1 }, pruefenAnzahl: 1 });
    expect(z.fehlend).toBe(2); expect(kopfSatz(z)).toBe("1 zu prüfen · 2 fehlen (1 abgelehnt) · 4 kommen noch · 7 in der Abrechnung offen");
  });
});
