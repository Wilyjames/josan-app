// ============================================================
//  22.11.2026 · M8 nuit — BANC SEUL demandé par M3 (paie), PAR LE CALCUL, sur 1b24a72e31 :
//  « Ist "ok", pause déclarée 45, Schicht 21:00–09:45, novembre 2026 : quelle pause la paie retient-elle
//    (berechneLohnMonat) ? »
//  La paie est appelée par la même porte que le cmp de M6 (modules/lohn/lnAbgleichVergleich.js →
//  berechneLohnMonat), avec un state:ist au format de la Zeiterfassung (clé eKey, { von, bis, st: "ok", pause }),
//  le champ `pause` tel que ZF-m3 l'écrit (minutes entières, null = pas de pause déclarée).
//  On lit les MINUTES PAYÉES (stundenNeu = row.netMin / 60 de berechneLohnMonat) ; la pause retenue X = 765 (12h45 brut) − minutes payées.
//   (1) Ist ok 21:00–09:45, pause déclarée 45 → X = 60 (la Pausenregel ≥ 10 h), pas 45 ;
//   (2) même Ist sans pause déclarée (null, absente), avec 0, avec 90 → mêmes minutes : le champ n'est pas lu ;
//   (3) témoins : Ist 21:00–08:45 → 60 minutes de moins ; sans state:ist → le plan (21:00–08:00) : l'Ist est LU ;
//   (4) zeit:zf_mineurs AN/AUS × zeit:lnw_pause_deklariert_1122 AN/AUS → même pause retenue.
//  DONNÉES INVENTÉES : un MA inventé, un salaire horaire inventé. Aucun montant dans les messages.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { lnAbgleichVergleich } from "../../modules/lohn/lnAbgleichVergleich.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { pauseMinFor } from "../../lib/lohn.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";

const MA = { id: "erf-ma-nacht", name: "Erfunden Nacht", vertrag: "vollzeit_168" };
const TAG = "ERF-2026-11-02";                // semaine du lundi 02.11.2026
const DATUM = "2026-11-02";
const BRUTTO_IST = 12 * 60 + 45;              // 21:00–09:45 = 765 min
const PLAN = "21:00-08:00";                   // le plan diffère de l'Ist : sans Ist, d'autres heures

function welt(istRec) {
  const zelle = { funktion: "100 SI", gemeldet: MA.name, abgerechnet: "", auto: "", maId: MA.id };
  const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
  const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "", status: "" })), pers: [] };
  b.days[0] = { uhrzeit: PLAN, status: "Erfolgreich" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? { ...zelle } : { ...leer })) }];
  const K = {
    "plan:index": [TAG],
    ["plan:week:" + TAG]: { tag: TAG, monday: new Date(Date.UTC(2026, 10, 2)).toISOString(), blocks: [b] },
    "app:stammdaten": { mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } },   // salaire horaire inventé
    "state:lohnkonfig": { nurBestaetigt: false },
    "state:buero": [],
  };
  if (istRec !== undefined) K["state:ist"] = { [eKey(TAG, 0, 0, 0)]: istRec };
  return K;
}

// minutes payées par la paie (berechneLohnMonat) en novembre pour le MA inventé
function minutenBezahlt(istRec, karte = {}) {
  schalterLeserSetzen(() => ({ ...karte }));
  const erg = lnAbgleichVergleich({ keys: welt(istRec), monate: ["2026-11"] });
  const r = erg.zeilen.find((z) => z.monat === "2026-11" && z.bereich === "baustelle" && z.name === MA.name);
  expect(r, "la ligne du MA inventé existe").toBeTruthy();
  return Math.round(r.stundenNeu * 60);   // stundenNeu = netMin / 60 de berechneLohnMonat (la paie « neu », celle de l'écran)
}
const ist = (von, bis, extra = {}) => ({ von, bis, st: "ok", ...extra });
const hm = (m) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;

afterEach(() => schalterLeserSetzen(null));

describe("M3 · quelle pause la paie retient-elle pour un Ist « ok » 21:00–09:45, pause déclarée 45 (novembre 2026) ?", () => {
  it("(1) pause déclarée 45 → heures payées = 12h45 − 60 (la règle ≥ 10 h), PAS 12h45 − 45", () => {
    const m = minutenBezahlt(ist("21:00", "09:45", { pause: 45 }));
    const X = BRUTTO_IST - m;
    expect(hm(m), `minutes payées ${m}, pause retenue ${X}`).toBe("11h45");
    expect(X).toBe(60);
    expect(X).not.toBe(45);
    expect(X).toBe(pauseMinFor(BRUTTO_IST, DATUM));   // la Pausenregel (lohn.js pauseMinFor) donne le même chiffre
  }, 600000);

  it("(2) le champ `pause` de l'Ist n'est pas lu : sans pause, null, 0, 90 → mêmes minutes que (1)", () => {
    const ref = minutenBezahlt(ist("21:00", "09:45", { pause: 45 }));
    const faelle = { ohne: ist("21:00", "09:45"), null: ist("21:00", "09:45", { pause: null }), null0: ist("21:00", "09:45", { pause: 0 }), neunzig: ist("21:00", "09:45", { pause: 90 }) };
    for (const [k, rec] of Object.entries(faelle)) expect(minutenBezahlt(rec), k).toBe(ref);
    expect(ref).toBe(BRUTTO_IST - 60);
  }, 600000);

  it("(3) témoins : l'Ist EST lu — 21:00–08:45 donne 60 min de moins ; sans state:ist, le plan 21:00–08:00 (11 h − 60)", () => {
    const ref = minutenBezahlt(ist("21:00", "09:45", { pause: 45 }));
    const kuerzer = minutenBezahlt(ist("21:00", "08:45", { pause: 45 }));
    expect(ref - kuerzer).toBe(60);
    expect(hm(kuerzer)).toBe("10h45");
    const ohneIst = minutenBezahlt(undefined);
    expect(ohneIst).not.toBe(ref);
    expect(hm(ohneIst)).toBe("10h00");
    const nichtOk = minutenBezahlt({ von: "21:00", bis: "09:45", st: "offen", pause: 45 });   // Ist non « ok » : le plan
    expect(nichtOk).toBe(ohneIst);
  }, 600000);

  it("(4) zeit:zf_mineurs AN/AUS × zeit:lnw_pause_deklariert_1122 AN/AUS → même pause retenue (60)", () => {
    const rec = ist("21:00", "09:45", { pause: 45 });
    const vu = [];
    for (const zf of [false, true]) for (const lnw of [false, true]) {
      const karte = { ...(zf ? { "zeit:zf_mineurs": "an" } : {}), ...(lnw ? { "zeit:lnw_pause_deklariert_1122": "an" } : {}) };
      const m = minutenBezahlt(rec, karte);
      vu.push(`${zf ? "AN" : "AUS"}/${lnw ? "AN" : "AUS"}:${BRUTTO_IST - m}`);
    }
    expect(vu).toEqual(["AUS/AUS:60", "AUS/AN:60", "AN/AUS:60", "AN/AN:60"]);
  }, 600000);
});
