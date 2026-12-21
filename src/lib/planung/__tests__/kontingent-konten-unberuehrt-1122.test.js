// ============================================================
//  HOTFIX 22.11.2026 (3) · PLANUNG NACH VERTRAG NE TOUCHE AUCUN COMPTE DE TRAVAILLEUR.
//  Question du propriétaire (22.11) : « Cette fonctionnalité créait des problèmes avec les
//  budgets et les comptes des travailleurs. Est-ce que tu as vérifié ? »
//  Ce banc épingle : le Soll et la Gutschrift du Stundenkonto sont les MÊMES, au caractère près,
//   · que le Wochenkontingent du plan (`ma.planKontingentH`) soit saisi ou non ;
//   · que les clés de Planung nach Vertrag (19.11, 20.11, 22.11) et le réglage « Gezählt wird
//     nach » soient éteints ou allumés ;
//   · avant et après les jugements (pastille, porte d'écriture) — qui ne modifient ni les
//     Stammdaten ni la semaine qu'on leur donne.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { emptyBlock } from "../../woche.js";
import { weekTagFor } from "../../dates.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { stundenkontoSoll, vertragsWochenstunden } from "../../../modules/lohn/vertragsWochen.js";
import { stundenkontoGutschrift } from "../../../modules/lohn/stundenkontoGutschrift.js";
import { kontingentFuerName, kontingentWochenMerken, _kontingentRegelungLokalLeeren,
  KONTINGENT_SCHALTER, KONTINGENT_SPERRE_SCHALTER, KONTINGENT_DURCHGEHEND_SCHALTER, KONTINGENT_MONAT_SCHALTER, KONTINGENT_BASIS_SCHLUESSEL } from "../vertragsKontingent.js";
import { kontingentUeberschreitungen } from "../kontingentDurchgehend.js";

const MO = [new Date(2026, 10, 2), new Date(2026, 10, 9), new Date(2026, 10, 16)];
const mas = (plan) => [
  { id: "ma-1", name: "Monat Testperson", vertrag: "geringfuegig_40" },
  { id: "ma-2", name: "Woche Testperson" },
  { id: "ma-3", name: "Ohne Testperson", ...(plan ? { planKontingentH: 20 } : {}) },
];
const sdVon = (plan) => ({ mitarbeiter: mas(plan), vertragsWochenstunden: { "ma-2": [{ ab: "2026-01-01", stunden: 10 }] } });
const einsaetze = MO.map((m) => ({ weekTag: weekTagFor(m), date: m }));
const tage = { "2026-11-03": "urlaub", "2026-11-12": "krank" };
const konten = (sd) => JSON.stringify(sd.mitarbeiter.map((ma) => ({
  woche: MO.map((m) => vertragsWochenstunden(sd, ma, `2026-11-${String(m.getDate()).padStart(2, "0")}`)),
  soll: stundenkontoSoll(sd, ma, einsaetze),
  gutschrift: stundenkontoGutschrift(sd, ma, einsaetze, tage, new Date(2026, 10, 23)),
})));
function woche(m) {
  const b = emptyBlock();
  for (const d of [0, 1, 2]) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:30", kunde: "Musterbahn" }; }
  b.pers = mas(false).map((x) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d < 3 ? { funktion: "100 SI", gemeldet: x.name, maId: x.id, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }));
  return { tag: weekTagFor(m), monday: m.toISOString(), blocks: [b] };
}
const KARTEN = {
  "tout éteint": {},
  "19.11 + 20.11 (la prod d'hier)": { [KONTINGENT_SCHALTER]: "an", [KONTINGENT_SPERRE_SCHALTER]: "an", [KONTINGENT_DURCHGEHEND_SCHALTER]: "an" },
  "avec la clé du mois": { [KONTINGENT_SCHALTER]: "an", [KONTINGENT_SPERRE_SCHALTER]: "an", [KONTINGENT_DURCHGEHEND_SCHALTER]: "an", [KONTINGENT_MONAT_SCHALTER]: "an" },
  "clé du mois + « beide »": { [KONTINGENT_SCHALTER]: "an", [KONTINGENT_SPERRE_SCHALTER]: "an", [KONTINGENT_DURCHGEHEND_SCHALTER]: "an", [KONTINGENT_MONAT_SCHALTER]: "an", [KONTINGENT_BASIS_SCHLUESSEL]: "beide" },
};
let karte = {};
beforeEach(() => { karte = {}; schalterLeserSetzen(() => karte); _kontingentRegelungLokalLeeren(); });
afterEach(() => { schalterLeserSetzen(null); kontingentWochenMerken(null); });

describe("Stundenkonto (Soll, Gutschrift) : rien ne bouge", () => {
  const REFERENZ = (() => { schalterLeserSetzen(() => ({})); const r = konten(sdVon(false)); schalterLeserSetzen(null); return r; })();
  for (const [name, k] of Object.entries(KARTEN)) it(name + " : même Soll, même Gutschrift, Wochenkontingent du plan saisi ou non, avant et après les jugements", () => {
    karte = k;
    expect(konten(sdVon(false))).toBe(REFERENZ);
    expect(konten(sdVon(true))).toBe(REFERENZ);
    const sd = sdVon(true); const weeks = MO.map(woche);
    const sdVorher = JSON.stringify(sd), wochenVorher = JSON.stringify(weeks);
    kontingentWochenMerken(weeks);
    for (const ma of sd.mitarbeiter) kontingentFuerName({ week: weeks[2], sd, name: ma.name });
    kontingentUeberschreitungen({ alt: null, neu: weeks[2], sd, toleranz: 15 });
    expect(JSON.stringify(sd)).toBe(sdVorher);          // les Stammdaten ne sont pas modifiés
    expect(JSON.stringify(weeks)).toBe(wochenVorher);   // la semaine non plus
    expect(konten(sd)).toBe(REFERENZ);
  });
  it("sans contrat : le Stundenkonto garde son défaut (40 h, « fehlt ») — le Wochenkontingent du plan (20 h) n'y entre pas", () => {
    const sd = sdVon(true);
    expect(vertragsWochenstunden(sd, sd.mitarbeiter[2], "2026-11-16")).toEqual({ stunden: 40, quelle: "standard", ab: null, fehlt: true });
  });
});
