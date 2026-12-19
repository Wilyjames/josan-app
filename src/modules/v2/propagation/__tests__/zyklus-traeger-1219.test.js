// AUDIT FINAL V2 12-20 (lot I99, compte 2) · 12-31 / AUDIT-12 n° 4 — zyklus.js déduisait la marque « ausgefuehrt » pour
// reagieren[0] (= chefin pour « Schicht ohne Besetzung ») et n'excluait que `geld`, pas les dossiers Projekte.
// Clé fix:v2_zyklus_traeger_1219 : AUS (livrée) = sortie d'hier à l'octet ; AN = porteur du signal, Projekte sans marque.
// UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { berlinMinuten } from "../../kern/zeit.js";
import { dossiersBilden } from "../dossier.js";
import { signaleBilden } from "../benachrichtigung.js";
import { MANUELL as VOREINSTELLUNG_MANUELL } from "../voreinstellung.js";
import { MANUELL as AUDIT12_MANUELL } from "../audit12.js";
import { markenAusSpuren, zyklusTraegerAn, ZYKLUS_TRAEGER_SCHALTER, ZYKLUS_MANUELL } from "../zyklus.js";

const T0 = berlinMinuten("2026-12-14", "06:00");
const AN = { [ZYKLUS_TRAEGER_SCHALTER]: "an" };
const op = { status: "bestaetigt", antworten: [{ status: "gesendet" }, { status: "bestaetigt" }] };
const spur = (dossierId) => ({ dossierId, op });

// « Schicht ohne Besetzung » : la direction est en tête de reagieren, la Einsatzleitung porte (signalPlan / A13).
const AUSFALL = { id: "dossier:schicht:s1", reagieren: ["chefin", "einsatzleiter"], geld: false, ursachen: [{ typ: "ausfall", meldungen: 1 }] };
const SIGNALE_AUSFALL = [
  { dossierId: AUSFALL.id, an: { profil: "chefin" }, handeln: "einsatzleiter" },
  { dossierId: AUSFALL.id, an: { profil: "einsatzleiter" }, handeln: "du" },
];
const { dossiers: PROJEKT } = dossiersBilden({ ereignisse: [
  { typ: "anfrage", objektRef: "p1", zeit: T0, frist: T0 + 240, engagementIds: ["e1"] },
  { typ: "panne", objektRef: "fz1", zeit: T0, frist: T0 + 240, engagementIds: ["e2"] },
] });
const anfrage = PROJEKT.find((d) => d.ursachen.some((u) => u.typ === "anfrage"));
const panne = PROJEKT.find((d) => d.ursachen.some((u) => u.typ === "panne"));

describe("I99 · 12-31 zyklus : porteur du signal, Projekte manuels (fix:v2_zyklus_traeger_1219)", () => {
  it("① AUS (sans opts, clé absente, autre valeur) = la sortie d'hier à l'octet", () => {
    const hier = markenAusSpuren({}, [AUSFALL, ...PROJEKT], [spur(AUSFALL.id), spur(anfrage.id), spur(panne.id)]);
    for (const opts of [undefined, {}, { karte: {} }, { karte: { [ZYKLUS_TRAEGER_SCHALTER]: "aus" }, signale: SIGNALE_AUSFALL }, { karte: null }]) {
      const r = markenAusSpuren({}, [AUSFALL, ...PROJEKT], [spur(AUSFALL.id), spur(anfrage.id), spur(panne.id)], opts);
      expect(JSON.stringify(r)).toBe(JSON.stringify(hier));
    }
    expect(Object.keys(hier.marken)).toContain(`${AUSFALL.id}|chefin`);   // le défaut d'hier, gardé à l'octet sous AUS
    expect(Object.keys(hier.marken)).toContain(`${anfrage.id}|${anfrage.reagieren[0]}`);
  });

  it("② AN : la marque déduite va au porteur du signal (einsatzleiter), pas à la direction", () => {
    const r = markenAusSpuren({}, [AUSFALL], [spur(AUSFALL.id)], { karte: AN, signale: SIGNALE_AUSFALL });
    expect(Object.keys(r.marken)).toEqual([`${AUSFALL.id}|einsatzleiter`]);
    expect(r.marken[`${AUSFALL.id}|einsatzleiter`]).toMatchObject({ ausgefuehrt: true });
  });

  it("③ AN : porteur pris des vrais signaux (signaleBilden) — même règle que la ligne « Meine Signale »", () => {
    const signale = signaleBilden([panne], { jetzt: T0 });
    const traeger = signale.find((s) => s.handeln === "du").an.profil;
    const r = markenAusSpuren({}, [panne], [spur(panne.id)], { karte: AN, signale });
    expect(Object.keys(r.marken)).toEqual([`${panne.id}|${traeger}`]);
  });

  it("④ AN : un dossier Projekte (anfrage) ne reçoit aucune marque déduite ; sans signal, repli sur reagieren[0]", () => {
    const r = markenAusSpuren({}, [anfrage, panne], [spur(anfrage.id), spur(panne.id)], { karte: AN });
    expect(r.abgeleitet.map((a) => a.schluessel)).toEqual([`${panne.id}|${panne.reagieren[0]}`]);
  });

  it("⑤ la liste manuelle est celle de voreinstellung.js et d'audit12.js (concordance)", () => {
    expect([...ZYKLUS_MANUELL]).toEqual([...VOREINSTELLUNG_MANUELL]);
    expect([...ZYKLUS_MANUELL]).toEqual([...AUDIT12_MANUELL]);
  });

  it("⑥ la clé n'allume que sur « an »", () => {
    expect(zyklusTraegerAn(AN)).toBe(true);
    for (const k of [null, undefined, {}, { [ZYKLUS_TRAEGER_SCHALTER]: "AN" }, { [ZYKLUS_TRAEGER_SCHALTER]: true }]) expect(zyklusTraegerAn(k)).toBe(false);
  });
});
