// ============================================================
//  I166e (C2, 19.12.2026) — R28 et R36 SUR LE CHEMIN RÉEL (banc seul, aucune ligne d'app, aucune clé neuve).
//  REPLI-22 les classait « NON (pas de donnée, comportement du client) ». Le comportement existe : anschluss/rechnen.js
//  (neueAnfrage → « veraltet », abbruch → « abgebrochen », Teilergebnis qualifié). Ici il est rejoué sur le relais réel
//  (concept:v2_echte_daten_1217 = "an"), pas sur la Kopie : 0 data-v2-kopie, aucune valeur inventée.
//   · R28 : quitter une période pendant son calcul puis ouvrir une autre semaine → aucun résultat tardif de l'ancienne.
//   · R36 : interrompre volontairement un calcul long → ce qui est déjà vérifié est qualifié « Teilergebnis », jamais une
//     fausse preuve (ni « bereit », ni « nicht möglich » inventé, ni 0).
//  Données inventées (KW51/KW52 2026, Baustelle Ost). À lancer en TZ=UTC ET TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, appStand, _appStandLeeren } from "../../anschluss/appStand.js";
import { _laufLeeren } from "../../anschluss/echt.js";
import { _werkzeugeLeeren } from "../../anschluss/werkzeugTor.js";
import { rechnenSchrittweise, neueAnfrage } from "../../anschluss/rechnen.js";

const P = [["MA-01", "e01"], ["MA-02", "e02"], ["MA-03", "e03"]];
const kasten = (titel, tage, uhr, leute) => {
  const days = Array.from({ length: 7 }, () => ({})); const titles = Array(7).fill("");
  for (const t of tage) { days[t] = { uhrzeit: uhr }; titles[t] = titel; }
  return { titles, days, soll: [{ funktion: "SIPO", anzahl: leute.length }],
    pers: leute.map(([k, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (tage.includes(i) ? { gemeldet: k, maId: id, funktion: "SIPO" } : {})) })) };
};
const KW51 = { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [kasten("Ost", [0, 1], "06:00-14:00", [P[0], P[1]]), kasten("Nord", [0], "06:00-14:00", [P[0]])] };
const KW52 = { tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z", blocks: [kasten("Ost", [0], "06:00-14:00", [P[2]])] };
const tage = (von, n) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 11, von + i)).toISOString().slice(0, 10));
function relais(week) {
  appStandMelden({ weeks: [KW51, KW52], week, antraege: [], sd: { mitarbeiter: P.map(([k, id]) => ({ id, kuerzel: k })) },
    verf: Object.fromEntries(P.map(([, id]) => [id, Object.fromEntries(tage(13, 16).map((t) => [t, "ja"]))])),
    qualis: P.map(([, maId]) => ({ maId, name: "Prüfungsschein SIPO", ablauf: "2027-06-30" })) });
  return appStand();
}
const tief = (x) => JSON.stringify(x);

beforeEach(() => { _appStandLeeren(); _laufLeeren(); _werkzeugeLeeren(); schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" })); });
afterEach(() => { _appStandLeeren(); _laufLeeren(); _werkzeugeLeeren(); schalterLeserSetzen(null); });

describe("R28 · changer de période pendant le calcul : aucun résultat tardif de l'ancienne période", () => {
  it("KW51 lancée, KW52 demandée avant la fin → KW51 rend « veraltet » sans contenu montré ; KW52 rend son propre plan", async () => {
    const s51 = relais(KW51);
    const a51 = neueAnfrage();
    let gewechselt = null;
    const alt = rechnenSchrittweise(s51, { heute: "2026-12-16", anfrage: a51, pause: async () => {
      if (!gewechselt) { const s52 = relais(KW52); gewechselt = rechnenSchrittweise(s52, { heute: "2026-12-22", anfrage: neueAnfrage(), pause: async () => {} }); }
    } });
    const r51 = await alt;
    const r52 = await gewechselt;
    expect(r51.status).toBe("veraltet");
    expect(r51.hinweis).toBe("Veraltet: eine neuere Anfrage gilt, dieses Ergebnis wird nicht gezeigt.");
    expect(a51.aktuell()).toBe(false);
    expect(r52.status).toBe("fertig");
    expect(r52.teilweise).toBe(false);
    // la nouvelle semaine ne porte rien de l'ancienne (ni Baustelle Nord, ni le 14.12.)
    expect(tief(r52.lage)).not.toContain("Nord");
    expect(r52.rechnungsId).not.toBe(r51.rechnungsId);
  });
  it("sans changement : même semaine, « fertig », aucune mention « veraltet »", async () => {
    const r = await rechnenSchrittweise(relais(KW51), { heute: "2026-12-16", anfrage: neueAnfrage(), pause: async () => {} });
    expect(r.status).toBe("fertig");
    expect(r.hinweis).toBeNull();
  });
});

describe("R36 · interrompre volontairement : résultat partiel qualifié, jamais une fausse preuve", () => {
  it("Abbrechen après la lecture → « abgebrochen », Teilergebnis nommé, la Lage déjà vérifiée gardée, rien d'inventé", async () => {
    let n = 0;
    const r = await rechnenSchrittweise(relais(KW51), { heute: "2026-12-16", anfrage: neueAnfrage(), pause: async () => {}, abbruch: () => (n += 1) > 0 });
    expect(r.status).toBe("abgebrochen");
    expect(r.teilweise).toBe(true);
    expect(r.lage).not.toBeNull();
    expect(r.fehlt).toEqual(expect.arrayContaining(["Vergleich P1", "Krise"]));
    expect(r.hinweis).toMatch(/^Teilergebnis: .*nicht gerechnet\.$/);
    expect(r.vergleich).toBeNull();
    expect(r.krise).toBeNull();
    expect(r.hinweis).not.toMatch(/unmöglich|nicht möglich|bereit|\b0\b/);
    expect(tief(r)).not.toContain("data-v2-kopie");
  });
  it("contre-épreuve : sans interruption le même calcul est complet (le partiel vient bien de l'interruption)", async () => {
    const r = await rechnenSchrittweise(relais(KW51), { heute: "2026-12-16", anfrage: neueAnfrage(), pause: async () => {} });
    expect(r.teilweise).toBe(false);
    expect(r.vergleich).not.toBeNull();
  });
});
