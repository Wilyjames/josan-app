// UN CAS, UNE SEULE DÉCISION (einmal.js) : deux personnes, le même Fall. Le serveur du banc tient la règle de verlauf_anhaengen : une id ne s'écrit qu'une fois.
import { describe, it, expect } from "vitest";
import { einmalNeu, kennungVon, sperreVon, standVon, STUMM, ABLAUF_MS, BEGONNEN, FERTIG } from "../einmal.js";
import { wahlLesen, wegFuerVerlauf, KANAL } from "../vertrag.js";

const T0 = Date.parse("2026-12-24T08:00:00Z");
function server({ zeileAn = false } = {}) {
  const S = { t: T0, zeilen: [], ids: new Set(), aus: false, antwortWeg: 0 };
  const inhalt = (z) => JSON.stringify([z.aktion, z.ref, z.nachher ?? null, z.details]);
  S.tuer = (wer) => async () => ({
    lesen: async (ref) => { if (S.aus) throw new Error("Failed to fetch"); await null; return S.zeilen.filter((z) => z.ref === ref).slice().reverse(); },
    schreiben: async (z) => {
      if (S.aus) throw new Error("Failed to fetch");
      let r;
      if (!S.ids.has(z.id)) { S.ids.add(z.id); S.zeilen.push({ ...z, akteur: wer, ts: new Date(S.t).toISOString() }); r = { neu: 1, bereits: 0 }; }
      else if (zeileAn && S.zeilen.some((x) => x.id === z.id && inhalt(x) !== inhalt(z))) { S.zeilen.push({ ...z, id: `${z.id}-kabc`, akteur: wer, ts: new Date(S.t).toISOString() }); r = { neu: 1, bereits: 0, konflikt: 1 }; }
      else r = { neu: 0, bereits: 1 };
      if (S.antwortWeg > 0) { S.antwortWeg -= 1; throw new Error("Failed to fetch"); }
      return r;
    } });
  S.person = (name, mehr = {}) => einmalNeu({ fall: "absage-musterstadt", stand: new Date(T0 - 60000).toISOString(), weg: `Weg von ${name}`, wer: () => ({ name, profil: "Büro" }), tuer: S.tuer(name), jetzt: () => S.t, warten: async (ms) => { S.t += ms; }, ...mehr });
  return S;
}
const erg = (stand, n, von) => ({ stand, schritte: Array.from({ length: von }, (_, i) => ({ stand: i < n ? "erledigt" : "fehler" })) });

describe("ein Fall, eine Entscheidung", () => {
  for (const zeileAn of [false, true]) it(`im selben Augenblick: genau einer bekommt die Hand, der andere liest wer und welchen Weg (Konflikt-Erkennung ${zeileAn ? "ein" : "aus"})`, async () => {
    for (let i = 0; i < 20; i += 1) {
      const S = server({ zeileAn }), l = [S.person("Anna"), S.person("Ben"), S.person("Cem")], r = await Promise.all(l.map((x) => x.nehmen()));
      expect(r.filter((x) => x === "")).toHaveLength(1);
      const wer = ["Anna", "Ben", "Cem"][r.indexOf("")];
      for (const x of r.filter(Boolean)) { expect(x).toContain(`von ${wer} (Büro)`); expect(x).toContain(`„Weg von ${wer}“`); expect(x).toContain("Hier wurde nichts geändert"); }
    }
  });
  it("danach: wer den Fall vorher gelesen hat, darf nicht noch einmal ; wer ihn danach neu liest, darf", async () => {
    const S = server(), a = S.person("Anna"), b = S.person("Ben");
    expect(await b.lage()).toBe(null);
    expect(await a.nehmen()).toBe(""); S.t += 5000; expect((await b.lage()).art).toBe("laeuft");
    await a.fertig(erg("ganz", 3, 3));
    expect(await b.lage()).toMatchObject({ art: "entschieden", titel: "Schon entschieden" });
    expect(await b.nehmen()).toContain("Schon entschieden: „Weg von Anna“, von Anna (Büro), 24.12.2026, 09:00 Uhr. Alles davon ist erledigt.");
    S.t += 60000; expect(await S.person("Cem", { stand: new Date(S.t).toISOString() }).nehmen()).toBe("");
    expect(S.zeilen.filter((z) => z.aktion === BEGONNEN)).toHaveLength(2);
  });
  it("der andere liest, ob es sein Weg ist ; der rohe Titel steht nicht im Verlauf", async () => {
    const S = server(); await S.person("Anna", { weg: "die Person springt ein", wegRoh: "Muster springt ein" }).nehmen();
    expect((await S.person("Ben", { wegRoh: "Muster springt ein" }).lage()).satz).toContain("Das ist derselbe Weg wie deiner."); expect((await S.person("Ben", { wegRoh: "Probe springt ein" }).lage()).satz).not.toContain("derselbe Weg");
    expect(JSON.stringify(S.zeilen)).not.toContain("Muster springt");
  });
  it("nichts geschehen, oder zurückgenommen: der Fall ist wieder offen", async () => {
    for (const st of ["nichts", "zurueck"]) { const S = server(), a = S.person("Anna"), b = S.person("Ben"); await a.nehmen(); await a.fertig(erg(st, 0, 2)); expect(await b.lage()).toBe(null); expect(await b.nehmen()).toBe(""); }
  });
  it("zum Teil zurückgenommen: wieder offen ; nur die Aufgabe zurück: die Entscheidung bleibt", async () => {
    const teil = (art) => ({ stand: "teilweise", schritte: [{ art: "plan.senden", stand: "erledigt" }, { art, stand: "zurueckgenommen" }] });
    const S = server(), a = S.person("Anna"), b = S.person("Ben"); await a.nehmen(); await a.fertig(teil("plan.besetzen")); expect(await b.nehmen()).toBe("");
    const Z = server(), c = Z.person("Cem"), d = Z.person("Ben"); await c.nehmen(); await c.fertig(teil("aufgabe.zuweisen")); expect((await d.lage()).art).toBe("teilweise");
  });
  it("Panne in der Mitte: der andere liest wie viel fertig ist ; die erste Person macht weiter, der andere erst nach « Rest prüfen »", async () => {
    const S = server(), a = S.person("Anna"), b = S.person("Ben"); await a.nehmen(); await a.fertig(erg("teilweise", 1, 3));
    const s = await b.lage(); expect(s.art).toBe("teilweise"); expect(s.satz).toContain("1 von 3 Schritten ist erledigt.");
    expect(await b.nehmen()).toContain("noch nicht fertig");
    expect(await a.nehmen()).toBe(""); expect((await b.lage()).art).toBe("laeuft"); await a.fertig(erg("teilweise", 2, 3));
    await b.lage(); b.weiter(); expect(await b.nehmen()).toBe(""); expect(await a.nehmen()).toContain("von Ben");
  });
  it("der zweite Versuch der ersten Person ändert nichts: das Fertige zählt weiter ; ein Schritt, der dort auf Netz wartet, wird nicht doppelt angeboten", async () => {
    const S = server(), a = S.person("Anna"), b = S.person("Ben"); await a.nehmen(); await a.fertig(erg("teilweise", 1, 3)); await a.nehmen(); await a.fertig(erg("nichts", 0, 2));
    expect((await b.lage()).satz).toContain("1 von 3 Schritten ist erledigt."); await a.nehmen(); await a.fertig(erg("ganz", 2, 2)); expect((await b.lage()).art).toBe("entschieden");
    const Z = server(), c = Z.person("Cem"), d = Z.person("Ben"); await c.nehmen(); await c.fertig({ stand: "teilweise", schritte: [{ stand: "erledigt" }, { stand: "erledigt" }, { stand: "wartet" }] });
    expect(await d.lage()).toMatchObject({ art: "entschieden" }); expect((await d.lage()).satz).toContain("2 von 3 Schritten sind erledigt, einer wartet dort noch auf Netz.");
  });
  it("das Telefon stirbt unterwegs: fünf Minuten gesperrt, dann frei für genau einen", async () => {
    const S = server(), a = S.person("Anna"), b = S.person("Ben"), c = S.person("Cem"); await a.nehmen();
    S.t += ABLAUF_MS - 1000; expect((await b.lage()).art).toBe("laeuft");
    S.t += 2000; expect(await b.lage()).toBe(null); expect((await Promise.all([b.nehmen(), c.nehmen()])).filter((x) => x === "")).toHaveLength(1);
    expect(await a.nehmen()).not.toBe("");   // aufgewacht: die Hand ist weg
  });
  it("Antwort verloren: der Server weiß, wem die Hand gehört ; Server stumm: niemand schreibt", async () => {
    const S = server(), a = S.person("Anna"), b = S.person("Ben"); S.antwortWeg = 1; expect(await a.nehmen()).toBe(""); expect(await b.nehmen()).toContain("von Anna");
    const Z = server(); Z.aus = true; expect(await Z.person("Anna").nehmen()).toBe(STUMM); expect(Z.zeilen).toHaveLength(0);
  });
  it("Ende während der Panne: es wird nachgeholt, sobald das Netz da ist", async () => {
    const S = server(), b = S.person("Ben"); let n = 0; const a = S.person("Anna", { warten: async (ms) => { S.t += ms; n += 1; if (n === 3) S.aus = false; } });
    await a.nehmen(); S.aus = true; expect(await a.fertig(erg("teilweise", 1, 3))).toBe(true); expect((await b.lage()).art).toBe("teilweise"); expect(S.zeilen.filter((z) => z.aktion === FERTIG)).toHaveLength(1);
  });
  it("alte Nummern, die niemand mehr lesen kann (Archiv): die nächste freie", async () => {
    const S = server(), k = kennungVon("absage-musterstadt"); S.ids.add(`ueb-${k}-1`); S.ids.add(`ueb-${k}-2`);
    const r = await Promise.all([S.person("Anna").nehmen(), S.person("Ben").nehmen()]); expect(r.filter((x) => x === "")).toHaveLength(1); expect(S.zeilen[0].id).toBe(`ueb-${k}-3`);
  });
  it("Verlauf ausgeschaltet: wie gestern", async () => { const E = einmalNeu({ fall: "x", tuer: async () => null }); expect(await E.lage()).toBe(null); expect(await E.nehmen()).toBe(""); expect(await E.fertig(erg("ganz", 1, 1))).toBe(false); });
  it("die Kennung ist fest, und trägt nichts vom Fall ; der Vertrag gibt den Fall weiter, ohne ihn bleibt die Wahl wie gestern", () => {
    expect(kennungVon("a")).toMatch(/^[0-9a-f]{16}$/); expect(kennungVon("tuev-1")).not.toBe(kennungVon("tuev-2")); expect(`ueb-${kennungVon("a")}-123456`).toMatch(/^[A-Za-z0-9_-]{4,64}$/);
    const m = { kanal: KANAL, v: 1, art: "uebernehmen", ruf: "r", schichten: [{ id: "21.12-27.12.26|1|2", personen: [{ name: "Muster" }] }] };
    const w = wahlLesen({ ...m, fall: " absage-1 ", titel: "Musterstadt: Nachweis X fehlt: Muster springt ein", weg: "Muster springt ein" }).wahl;
    expect(w).toMatchObject({ fall: "absage-1", weg: "Muster springt ein" }); expect(wegFuerVerlauf(w).nur).toBe("die Person springt ein"); expect("nur" in wegFuerVerlauf(wahlLesen(m).wahl)).toBe(false); expect("fall" in wahlLesen(m).wahl).toBe(false);
    expect(standVon([{ aktion: BEGONNEN, id: "ueb-anders-1" }], "k")).toBe(null); expect(sperreVon(null, {})).toBe(null);
  });
});
