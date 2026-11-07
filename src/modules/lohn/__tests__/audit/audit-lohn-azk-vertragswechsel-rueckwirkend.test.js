// AUDIT (adverse, 06.11.2026) — volet azk-statuts. Données inventées (« P-Vic »).
// `ma.vertrag` est UN champ sans date (lib/vertrag.js:44 vertragVon) ; la chaîne AZK
// (nachweis.js:943 azkVormonatAuto → azkVormonatAufbauFuer:779) RECALCULE les mois passés
// avec le contrat d'AUJOURD'HUI. Octobre (Werkstudent 80, 120 h) : 40 h d'Aufbau retenues
// (− 40 × 15 € = − 600 € sur la paie d'octobre). En novembre le contrat passe à Vollzeit
// 168 : octobre est rejoué contre Soll 168 → Aufbau 0 → les 600 € retenus ne sont JAMAIS versés.
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto } from "../../nachweis.js";
import { berechneLohnMonat } from "../../logic.js";
import { vertragWechsel } from "../../../../lib/vertrag.js";

const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ein = (name, iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "v" + i, name, monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
const werktage = (j, m) => { const out = []; const n = new Date(Date.UTC(j, m, 0)).getUTCDate(); for (let t = 1; t <= n; t++) { const d = new Date(Date.UTC(j, m - 1, t)); if (d.getUTCDay() % 6) out.push(d.toISOString().slice(0, 10)); } return out; };
const NAME = "P-Vic";
// octobre : 15 jours × 8 h = 120 h ; novembre : 10 jours × 8 h = 80 h
const OKT = werktage(2026, 10).slice(0, 15).map((d, i) => ein(NAME, d, "o" + i));
const NOV = werktage(2026, 11).slice(0, 10).map((d, i) => ein(NAME, d, "n" + i));
const ALLE = [...OKT, ...NOV];
const sdMit = (vertrag, ma = {}) => normSd({ mitarbeiter: [{ id: "p-vic", name: NAME, vertrag, ...ma }], loehne: { "p-vic": { std: 15 } } });
// 06.11.2026 · lot lohn-buero (B.lohn) — RÉÉCRIT : sans date, aucune donnée ne dit que le contrat a CHANGÉ (une fiche
// « vollzeit_168 » nue est un Vollzeit depuis toujours). Le changement passe désormais par l'écrivain daté
// `vertragWechsel` (lib/vertrag.js, appelé par le geste Stammdaten) : c'est lui que le banc rejoue.
const gewechselt = (alt, neu, ab) => sdMit(neu, vertragWechsel({ vertrag: alt }, neu, ab));
const nov = (sd) => {
  const k = azkVormonatAuto({ monat: "2026-11", name: NAME, sd, einsaetze: ALLE, maId: "p-vic", bereich: "baustelle", mitAufbau: true });
  return nachweisMonat({ monat: "2026-11", name: NAME, sd, einsaetze: ALLE, azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar });
};

describe("AZK : un changement de Vertragsart ne réécrit pas le mois passé", () => {
  const okt = nachweisMonat({ monat: "2026-10", name: NAME, sd: sdMit("werkstudent_80"), einsaetze: ALLE });
  it("témoin : octobre Werkstudent retient 40 h × 15 € = 600 €", () => {
    expect(okt.azk.einbehalten).toBe(40);
    expect(okt.lohnkosten.gesamt).toBe(1320);   // 120 h × 15 € − 600 € + VMA 15 × 8 €
  });
  it("témoin : sans changement, novembre verse les 600 € retenus", () => {
    expect(nov(sdMit("werkstudent_80")).lohnkosten.gesamt).toBe(1880);   // 80 h × 15 + 40 h × 15 + VMA 10 × 8 €
  });
  it("Vertragsart passée à Vollzeit en novembre : les 600 € retenus en octobre sont toujours versés", () => {
    // mesuré : 1280 € (80 h × 15 + VMA) — octobre est rejoué contre Soll 168, l'Aufbau disparaît, les 600 € sont perdus
    expect(nov(gewechselt("werkstudent_80", "vollzeit_168", "2026-11-01")).lohnkosten.gesamt).toBe(1880);
  });
});

describe("Vertragsart changée le 15 : les jours d'avant gardent leur contrat", () => {
  it("Vollzeit jusqu'au 14.11, Teilzeit 80 dès le 15.11 : la nuit du Do 05.11 (sous Vollzeit) garde son Nachtzuschlag", () => {
    const d = new Date(2026, 10, 5);
    const nacht = { id: "nz1", name: NAME, monday: new Date(2026, 10, 2), tag: 3, date: d, funktion: "100 SI", von: "22:00", bis: "06:00", uhrzeit: "22:00-06:00", net: netMinutes("22:00", "06:00", d), baustelle: "P", status: "", wirk: statusWirkung("") };
    const vorher = berechneLohnMonat({ einsaetze: [nacht], sd: sdMit("vollzeit_168"), konfig: {}, monat: "2026-11" }).rows[0].zuschlagSum;
    const nachher = berechneLohnMonat({ einsaetze: [nacht], sd: gewechselt("vollzeit_168", "teilzeit_80", "2026-11-15"), konfig: {}, monat: "2026-11" }).rows[0].zuschlagSum;
    expect(vorher).toBeGreaterThan(0);
    // mesuré : 0 — `ma.vertrag` n'a pas de date, le contrat du 15 s'applique au 05
    expect(nachher).toBe(vorher);
  });
});
