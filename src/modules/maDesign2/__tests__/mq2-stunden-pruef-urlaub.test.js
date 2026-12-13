// ============================================================
//  08.11 · MA-DESIGN-2b (inventaire MA, A 10:06Z) — Stunden.
//   ① « wird geprüft » : un Ist déclaré par le Mitarbeiter (`meldung`) sans tampon du Lohn (`geprueft`) donne la
//     pastille « wird geprüft » ; tamponné → « Ist » ; posé par la Dispo (sans `meldung`) → « Ist ». Lu par la VRAIE
//     carte du Befund (befundKarte → istFuer), comme l'écran. Mutant : la règle sans le tampon → rouge.
//   ② « Urlaub beantragen » : le bouton appelle `onUrlaub` (App.jsx → setModal("urlaub") → AntragModal, le vrai
//     chemin de demande) ; sans `onUrlaub` (vue empruntée), désactivé. Mutant : bouton figé `disabled` → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { weekEinsaetze } from "../../../lib/woche.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { istGeprueft } from "../../zeitbefund/maRecht.js";
import { wirdGeprueft, zeile } from "../stunden/Stunden.jsx";
import { stundenPalette, PALETTE_MA_ID } from "../seedPalette.stunden.js";
import { PALETTE_ICH } from "../seedPalette.plan.js";

const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const welt = stundenPalette();
const kw = welt.weeks[welt.weeks.length - 1];
const e = { ...weekEinsaetze(kw).find((x) => x.name === PALETTE_ICH), weekTag: kw.tag };
const fall = (extra) => befundKarte({ ist: { [e.id]: { von: "07:00", bis: "15:30", st: "ok", ts: "2026-11-05T17:00:00.000Z", maId: PALETTE_MA_ID, name: PALETTE_ICH, ...extra } } });
const MELDUNG = { meldung: { von: "07:00", bis: "15:30", wer: PALETTE_ICH, ts: "2026-11-05T17:00:00.000Z" } };
const STEMPEL = { geprueft: { von: "Lohnbüro", rolle: "lohn", am: "2026-11-06T09:00:00.000Z" } };

describe("MA-DESIGN-2b · Stunden : « wird geprüft » et « Urlaub beantragen »", () => {
  it("① vraie carte du Befund : déclaré sans tampon → wird geprüft ; tamponné ou posé par la Dispo → Ist", () => {
    expect(e && e.id).toBeTruthy();
    expect(fall(MELDUNG).istFuer(e)).toBeTruthy();
    expect(wirdGeprueft(fall(MELDUNG), e)).toBe(true);
    expect(wirdGeprueft(fall({ ...MELDUNG, ...STEMPEL }), e)).toBe(false);
    expect(wirdGeprueft(fall({}), e)).toBe(false);
    expect(wirdGeprueft(null, e)).toBe(false);
    const z = zeile({ ...e, date: new Date("2026-11-05T12:00:00"), sp: { istZeit: true, pruef: true, von: "07:00", bis: "15:30", echt: 480 } }, "2026-11-09");
    expect(z.src).toBe("pruef");
    expect(z.ist).toBe("07:00 – 15:30");
    expect(zeile({ ...e, date: new Date("2026-11-05T12:00:00"), sp: { istZeit: true, pruef: false } }, "2026-11-09").src).toBe("ist");
    // mutant : la règle sans le tampon du Lohn compterait aussi l'Ist tamponné comme « wird geprüft »
    const ohneStempel = (b) => { const r = b.istFuer(e); return !!(r && r.meldung); };
    expect(ohneStempel(fall({ ...MELDUNG, ...STEMPEL }))).toBe(true);
    expect(istGeprueft(fall({ ...MELDUNG, ...STEMPEL }).istFuer(e))).toBe(true);
  });
  it("② le bouton suit `onUrlaub` (le vrai AntragModal), ABSENT sans lui (k4 48pl ; rendu : mq2-nurlesen-absent)", () => {
    const knopf = /\{onUrlaub && <button className="mx-btn line full" data-anker="ma-stunden-urlaub" onClick=\{onUrlaub\}>/;
    expect(STUNDEN).toMatch(knopf);
    expect(STUNDEN).toContain("export function Stunden({ data, name, befund, onZuSchicht = null, onUrlaub = null, nurLesen = false, onMeldung = null, lesungAnfang = null })");   // Z1 audit-fix 13.12 : lesungAnfang (bancs seuls, rendu SSR sans effet)
    expect(STUNDEN).not.toContain("Kommt mit der Interaktionskarte");
    // mutant : le bouton figé comme avant
    const m = STUNDEN.replace(knopf, '<button className="mx-btn line full" disabled title="x">');
    expect(m).not.toBe(STUNDEN);
    expect(m).not.toMatch(knopf);
  });
});
