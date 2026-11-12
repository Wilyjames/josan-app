// rmh0 (Wilfrid, 09.11.2026) — « MINIMUM 8 H PAR JOUR TRAVAILLÉ ».
// Décision nommée : à partir de MINDEST_V2_AB (09.11.2026, jour du
// déploiement) le plancher du 22.10 revient, PAR-DESSUS LN-KONFORMITÄT
// (mindestAusAb, qui l'éteignait depuis le 01.09) ; un jour TRAVAILLÉ seulement
// (Ausfall seul, Urlaub, Krank : rien) ; modèle « argent 1006 », minutes
// réelles intactes ; AVANT le 09.11 rien ne change (⑥ de ln-konformitaet
// reste vrai, à l'octet).
import { describe, it, expect } from "vitest";
import { normSd, netMinutes, statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat, mindestJeTag, MINDEST_V2_AB, mindestZeileIstAusfall } from "../logic.js";

const R2 = (x) => Math.round(x * 100) / 100;
const VZ = { id: "m8-v", name: "M8-Voll", vertrag: "vollzeit_168" };
const sd = normSd({ mitarbeiter: [VZ], loehne: { [VZ.id]: { std: 15 } }, funktionsZusaetze: {} });
const schicht = (von, bis, iso, status = "Erfolgreich") => {
  const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; const mon = new Date(d); mon.setDate(d.getDate() - wd);
  return { id: `${VZ.id}-${iso}-${von}`, name: VZ.name, funktion: "100 SI", von, bis, net: netMinutes(von, bis, d), date: d,
    monday: new Date(Date.UTC(mon.getFullYear(), mon.getMonth(), mon.getDate())).toISOString(), tag: wd, status, wirk: statusWirkung(status), baustelle: "BS-M8" };
};
const zeile = (iso, netMin, extra = {}) => ({ date: iso, L: { netMin, rate: 15 }, ...extra });

describe("rmh0 · le juge du jour", () => {
  it("la date d'effet est le 09.11.2026", () => expect(MINDEST_V2_AB).toBe("2026-11-09"));
  it("à partir du 09.11 : 2 h travaillées → 6 h d'Aufstockung, malgré mindestAusAb (Standard 01.09)", () => {
    const m = mindestJeTag([zeile("2026-11-10", 120)], { sd: {} });
    expect(m.tage).toEqual([{ tag: "2026-11-10", minuten: 360, satz: 15, eur: 90 }]);
  });
  it("avant le 09.11 : rien ne change (LN-KONFORMITÄT)", () => {
    expect(mindestJeTag([zeile("2026-11-08", 120)], { sd: {} }).eur).toBe(0);
    expect(mindestJeTag([zeile("2026-10-27", 120)], { sd: {} }).eur).toBe(0);
  });
  it("Ausfall seul : aucun plancher ; Ausfall + travail : le jour compte, total jusqu'à 8 h", () => {
    expect(mindestJeTag([zeile("2026-11-10", 240, { status: "Ausfallschicht bezahlt" })], { sd: {} }).eur).toBe(0);
    expect(mindestJeTag([zeile("2026-11-10", 240, { ausfall: true })], { sd: {} }).eur).toBe(0);
    expect(R2(mindestJeTag([zeile("2026-11-10", 240), zeile("2026-11-10", 120, { status: "Ausfallschicht bezahlt" })], { sd: {} }).eur)).toBe(30);
  });
  it("8 h ou plus : rien ; jour sans minute : rien", () => {
    expect(mindestJeTag([zeile("2026-11-10", 480)], { sd: {} }).eur).toBe(0);
    expect(mindestJeTag([zeile("2026-11-10", 0)], { sd: {} }).tage).toEqual([]);
  });
  it("mindestZeileIstAusfall lit le statut du plan, de la ligne, ou le drapeau", () => {
    expect(mindestZeileIstAusfall({ status: "Ausfallschicht bezahlt" })).toBe(true);
    expect(mindestZeileIstAusfall({ e: { status: "ausfallschicht" } })).toBe(true);
    expect(mindestZeileIstAusfall({ ausfall: true })).toBe(true);
    expect(mindestZeileIstAusfall({ status: "Erfolgreich" })).toBe(false);
  });
});

describe("rmh0 · le Lohn-Monat paie la ligne 1006, minutes réelles intactes", () => {
  it("novembre : une Schicht de 2 h le 10.11 → 90 € d'Aufstockung (Lohnart 1006), Grund sur 2 h", () => {
    const res = berechneLohnMonat({ einsaetze: [schicht("08:00", "10:00", "2026-11-10")], sd, konfig: { nurBestaetigt: false }, monat: "2026-11" });
    const A = res.rows[0];
    expect(A.mindest).toBe(90);
    expect(A.mindestLohnart).toBe(1006);
    expect(A.mindestTage).toBe(1);
    expect(A.grund).toBe(30);
  });
  it("une Schicht de 2 h le 05.11 (avant la date) : pas de ligne", () => {
    const res = berechneLohnMonat({ einsaetze: [schicht("08:00", "10:00", "2026-11-05")], sd, konfig: { nurBestaetigt: false }, monat: "2026-11" });
    expect(res.rows[0].mindest || 0).toBe(0);
  });
});

// rmh0 L2 — décision nommée (choix provisoire de A, dit à Wilfrid) : l'Ist du
// Lohn-Manager (décompte, istEinsatz → abrechnung) l'emporte sur le plancher,
// même sous 8 h ; une seule constante (LOHN_MANAGER_IST_VOR_BODEN) bascule.
import { LOHN_MANAGER_IST_VOR_BODEN } from "../logic.js";
describe("rmh0 L2 · le décompte du Lohn-Manager est final", () => {
  it("la constante est posée (true)", () => expect(LOHN_MANAGER_IST_VOR_BODEN).toBe(true));
  it("6 h décomptées le 10.11 → 6 h payées, pas d'Aufstockung", () => {
    const befund = { istFuer: () => ({ von: "08:00", bis: "14:00", abrechnung: { minuten: 360 } }) };
    const res = berechneLohnMonat({ einsaetze: [schicht("08:00", "16:30", "2026-11-10")], sd, konfig: { nurBestaetigt: false }, monat: "2026-11", befund });
    const A = res.rows[0];
    expect(A.rows[0].L.netMin).toBe(360);
    expect(A.rows[0].L.lmEntschieden).toBe(true);
    expect(A.mindest || 0).toBe(0);
  });
  it("sans décompte (même jour, 6 h au plan) : le plancher paie 2 h", () => {
    const res = berechneLohnMonat({ einsaetze: [schicht("08:00", "14:00", "2026-11-10")], sd, konfig: { nurBestaetigt: false }, monat: "2026-11" });
    expect(res.rows[0].mindest).toBe(30);
    expect(res.rows[0].rows[0].L.lmEntschieden).toBeUndefined();
  });
  it("le juge : une ligne lmEntschieden ferme le jour entier", () => {
    expect(mindestJeTag([zeile("2026-11-10", 120, { L: { netMin: 120, rate: 15, lmEntschieden: true } })], { sd: {} }).eur).toBe(0);
    expect(mindestJeTag([zeile("2026-11-10", 120), { date: "2026-11-10", lmEntschieden: true, L: { netMin: 60, rate: 15 } }], { sd: {} }).eur).toBe(0);
  });
});

// j1r1 (A, mesuré sur les 117 Nachweise réels) — deux gardes nommées :
//  MINDEST_NUR_BAUSTELLE : seule une Schicht de CHANTIER (code ≠ 999) ouvre le plancher ;
//  MINDEST_OHNE_MINIJOB : tranché par le propriétaire (12.11 13:00Z, T47 d) — le Minijobber de la Baustelle a lui aussi le plancher : false.
import { MINDEST_NUR_BAUSTELLE, MINDEST_OHNE_MINIJOB, mindestZeileIstBuero, mindestIstMinijob } from "../logic.js";
describe("rmh0 · j1r1 · Büro 999 et Minijob", () => {
  it("les constantes sont posées", () => { expect(MINDEST_NUR_BAUSTELLE).toBe(true); expect(MINDEST_OHNE_MINIJOB).toBe(false); });   // T47 d)
  it("jour Büro (999) seul 2 h → 2 h ; Büro 2 h + chantier 4 h → 8 h (le jour entier)", () => {
    expect(mindestJeTag([zeile("2026-11-10", 120, { funktion: "999 Büro" })], { sd: {} }).eur).toBe(0);
    expect(mindestJeTag([zeile("2026-11-10", 120, { buero: true })], { sd: {} }).eur).toBe(0);
    expect(mindestJeTag([zeile("2026-11-10", 120, { funktion: "999 Büro" }), zeile("2026-11-10", 240, { funktion: "100 SI" })], { sd: {} }).tage[0].minuten).toBe(120);
  });
  it("mindestZeileIstBuero : plan, drapeau, ligne ; « 9990 » ou « 100 » ne le sont pas", () => {
    expect(mindestZeileIstBuero({ funktion: "999" })).toBe(true);
    expect(mindestZeileIstBuero({ e: { funktion: "999 Büro" } })).toBe(true);
    expect(mindestZeileIstBuero({ L: { buero: true } })).toBe(true);
    expect(mindestZeileIstBuero({ funktion: "9990" })).toBe(false);
    expect(mindestZeileIstBuero({ funktion: "100 SI" })).toBe(false);
  });
  it("T47 d) Minijob de chantier : plancher ; Vollzeit : plancher ; Minijob Büro : pas de plancher", () => {
    const sdM = normSd({ mitarbeiter: [{ id: "m8-g", name: "M8-Mini", vertrag: "geringfuegig_40" }, VZ], loehne: { "m8-g": { std: 15 }, [VZ.id]: { std: 15 } }, funktionsZusaetze: {} });
    expect(mindestIstMinijob(sdM, "M8-Mini")).toBe(true);
    expect(mindestJeTag([zeile("2026-11-10", 120)], { sd: sdM, name: "M8-Mini" }).eur).toBe(90);
    expect(mindestJeTag([zeile("2026-11-10", 120, { funktion: "999 Büro" })], { sd: sdM, name: "M8-Mini" }).eur).toBe(0);
    expect(mindestJeTag([zeile("2026-11-10", 120)], { sd: sdM, name: VZ.name }).eur).toBe(90);
  });
  it("T47 d) le Lohn-Monat : Minijob 2 h de chantier le 10.11 → plancher 6 h (90 €)", () => {
    const MJ = { id: "m8-g2", name: "M8-Mini2", vertrag: "geringfuegig_40" };
    const sdM = normSd({ mitarbeiter: [MJ], loehne: { [MJ.id]: { std: 15 } }, funktionsZusaetze: {} });
    const e = { ...schicht("08:00", "10:00", "2026-11-10"), id: "mj-1", name: MJ.name };
    const res = berechneLohnMonat({ einsaetze: [e], sd: sdM, konfig: { nurBestaetigt: false }, monat: "2026-11" });
    expect(res.rows[0].mindest || 0).toBe(90);
  });
});
