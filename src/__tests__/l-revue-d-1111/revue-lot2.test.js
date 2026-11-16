// ============================================================
//  A.l-revue-d (11.11.2026) — revue en profondeur de la part D, lot 2.
//   U1  unterwegs-mappe.js : la copie hors ligne d'une Schicht de nuit était
//       effacée à minuit, en pleine Schicht.
//   S1  sessionMeldungen.js : un 5xx du service d'authentification disait
//       « E-Mail oder Passwort falsch. »
//   W1  planung/wochenVorschlag.js, wochenLots.js : un jour planifié par la
//       seule marque « geplant » était invisible à l'assistant.
//   W2  planung/wochenLots.js : « personne sans adresse de départ » ne lisait que `start`, le reste de la maison lit `start || adresse`.
//   PS1 planung/planSatz.js : « von 22 bis 6 SA » rendait 6 SA.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import * as M from "../../lib/unterwegs-mappe.js";
import { anmeldeFehlerText } from "../../lib/sessionMeldungen.js";
import { tagAktiv, offenePosten } from "../../lib/planung/wochenVorschlag.js";
import { postenAus } from "../../lib/planung/planSatz.js";
import { fehlendeAdressen } from "../../lib/planung/wochenLots.js";
import { distanzLage } from "../../lib/planung/einstellungen.js";
import { emptyBlock } from "../../lib/woche.js";

function speicher() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => m.delete(k) };
}
const mappe = (von, bis) => ({ gemessen: true, schichten: [{ einsatz: { id: "e1", uhrzeit: `${von}-${bis}`, von, bis }, dokumente: { gemessen: true, liste: [{ id: "d1" }] } }] });
const am = (tag, h, min = 0) => new Date(2026, 10, tag, h, min);

describe("U1 · la copie hors ligne d'une Schicht de nuit vit jusqu'à la fin de la Schicht", () => {
  beforeEach(() => vi.stubGlobal("localStorage", speicher()));
  afterEach(() => vi.unstubAllGlobals());
  const vorbereiten = (von, bis, jetzt) => M.mappeVorbereiten({ mappe: mappe(von, bis), dokumente: [{ id: "d1" }], konto: "k", jetzt });

  it("22:00-06:00 préparée à 21:30 : lisible à 00:01 et à 05:59, effacée à 06:00", () => {
    expect(vorbereiten("22:00", "06:00", am(10, 21, 30)).gespeichert).toBe(true);
    expect(M.mappeLesen({ konto: "k", jetzt: am(11, 0, 1) }).mappe).toBeTruthy();
    expect(M.anzeigeDokumente({ live: null, frisch: false, konto: "k", jetzt: am(11, 5, 59) }).quelle).toBe("geraet");
    expect(M.mappeLesen({ konto: "k", jetzt: am(11, 6, 0) })).toEqual({ mappe: null, grund: "anderer_tag" });
    expect(M.mappeLesen({ konto: "k", jetzt: am(11, 6, 1) }).grund, "effacée pour de bon").toBe("keine");
  });
  it("une Schicht de jour : effacée à minuit, comme avant", () => {
    vorbereiten("07:00", "15:00", am(10, 6, 30));
    expect(M.mappeLesen({ konto: "k", jetzt: am(11, 0, 1) })).toEqual({ mappe: null, grund: "anderer_tag" });
  });
  it("une copie d'avant-hier ne survit jamais, même avec une Schicht de nuit", () => {
    vorbereiten("22:00", "06:00", am(9, 21, 30));
    expect(M.mappeLesen({ konto: "k", jetzt: am(11, 0, 1) })).toEqual({ mappe: null, grund: "anderer_tag" });
  });
  it("la Schicht de nuit de la VEILLE, déjà en cours à la préparation (03:00), ne prolonge pas la copie", () => {
    vorbereiten("22:00", "06:00", am(10, 3, 0));
    expect(M.mappeLesen({ konto: "k", jetzt: am(11, 0, 1) })).toEqual({ mappe: null, grund: "anderer_tag" });
  });
  it("un autre compte ne la lit pas, nuit ou pas", () => {
    vorbereiten("22:00", "06:00", am(10, 21, 30));
    expect(M.mappeLesen({ konto: "autre", jetzt: am(11, 0, 1) })).toEqual({ mappe: null, grund: "anderes_konto" });
  });
});

describe("S1 · une panne du service n'accuse pas le mot de passe", () => {
  const FALSCH = anmeldeFehlerText({ status: 400, code: "invalid_credentials", message: "Invalid login credentials" });
  it("témoin : 400 invalid_credentials reste « falsch »", () => { expect(FALSCH).toMatch(/Passwort falsch/); });
  for (const e of [{ status: 500, code: "unexpected_failure", message: "Database error querying schema" }, { status: 503, message: "Service Unavailable" }, { status: 502, message: "Bad Gateway" }])
    it(`${e.status} « ${e.message} » ne dit pas « Passwort falsch »`, () => {
      const t = anmeldeFehlerText(e);
      expect(t).not.toBe(FALSCH);
      expect(t).toMatch(/NICHT an deinem Passwort/);
    });
  it("les autres causes gardent leur phrase", () => {
    expect(anmeldeFehlerText({ status: 429, message: "rate limit" })).toMatch(/Zu viele Versuche/);
    expect(anmeldeFehlerText({ message: "Failed to fetch" })).toMatch(/Verbindung fehlt/);
    expect(anmeldeFehlerText({ status: 400, message: "Email not confirmed" })).toMatch(/noch nicht aktiviert/);
  });
});

describe("W1 · un jour marqué « geplant » est une Schicht pour l'assistant", () => {
  const kasten = () => {
    const b = emptyBlock(); b.titles[0] = "Hanau";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB Netz" };
    b.days[1] = { ...b.days[1], marken: { geplant: true, kopiertVon: 0 } };
    const pd = () => Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
    b.pers = [{ perDay: pd() }, { perDay: pd() }];
    for (const d of [0, 1]) { b.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "Bank Person", abgerechnet: "", auto: "" }; b.pers[1].perDay[d] = { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "" }; }
    return b;
  };
  it("tagAktiv suit la marque ; un jour vide reste inactif ; Storniert reste inactif", () => {
    const b = kasten();
    expect(tagAktiv(b, 0)).toBe(true);
    expect(tagAktiv(b, 1)).toBe(true);
    expect(tagAktiv(b, 2)).toBe(false);
    b.days[1].status = "Storniert";
    expect(tagAktiv(b, 1)).toBe(false);
  });
  it("offenePosten rend le poste ouvert du jour marqué", () => {
    const w = { tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [kasten()] };
    const tage = offenePosten(w).filter((p) => /SI/.test(p.funktion)).map((p) => p.d).sort();
    expect(tage).toEqual([0, 1]);
  });
});

describe("W2 · « sans adresse de départ » se juge pareil dans tout le panneau (start, sinon adresse)", () => {
  it("une personne dont l'adresse est dans `adresse` n'est pas listée comme manquante", () => {
    const stammdaten = { mitarbeiter: [{ id: "a", name: "Bank Person A", start: "", adresse: "Erfurt" }, { id: "b", name: "Bank Person B", start: "", adresse: "" }, { id: "c", name: "Bank Person C", start: "Köln" }] };
    const week = { blocks: [] };
    const r = fehlendeAdressen({ week, stammdaten });
    expect(r.personen.map((p) => p.id)).toEqual(["b"]);
    const l = distanzLage({ matrix: {}, week, stammdaten });
    if (l.gemessen && l.mitarbeiterOhneStart != null) expect(l.mitarbeiterOhneStart).toBe(r.personen.length);
  });
});

describe("PS1 · le chiffre qui finit une heure n'est pas un nombre de postes", () => {
  const sa = (t) => postenAus(t).filter((p) => / SA$/.test(p.funktion));
  it("« von 22 bis 6 SA » → 1 SA, compte supposé", () => {
    expect(sa("Plane Hanau am Montag von 22 bis 6 SA")).toEqual([{ funktion: "150 SA", anzahl: 1, anzahlAngenommen: true }]);
  });
  it("« 22-6 SA und 2 SI » → 1 SA supposé, 2 SI dits", () => {
    const p = postenAus("Plane Hanau am Montag 22-6 SA und 2 SI");
    expect(p.find((x) => / SA$/.test(x.funktion))).toMatchObject({ anzahl: 1, anzahlAngenommen: true });
    expect(p.find((x) => / SI$/.test(x.funktion))).toMatchObject({ anzahl: 2, anzahlAngenommen: false });
  });
  it("« 1,5 SA » et « 7:30 SA » : compte supposé, jamais 5 ni 30", () => {
    expect(sa("Plane Hanau am Dienstag, 7 bis 15, 1,5 SA")[0]).toMatchObject({ anzahl: 1, anzahlAngenommen: true });
    expect(sa("Plane Hanau am Dienstag ab 7:30 SA")[0]).toMatchObject({ anzahl: 1, anzahlAngenommen: true });
  });
  it("les comptes dits restent dits", () => {
    expect(sa("Plane Hanau am Montag, 22 bis 6 Uhr, 3 SA")[0]).toMatchObject({ anzahl: 3, anzahlAngenommen: false });
    expect(sa("Plane Hanau am Montag mit eine SA, 2 SI")[0]).toMatchObject({ anzahl: 1, anzahlAngenommen: false });
    expect(postenAus("eine SA, 2 SI").find((x) => / SI$/.test(x.funktion))).toMatchObject({ anzahl: 2, anzahlAngenommen: false });
    expect(sa("2 x SA")[0]).toMatchObject({ anzahl: 2, anzahlAngenommen: false });
  });
});
