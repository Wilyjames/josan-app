// P5-MAIL-LN (23.12.2026) — les règles pures : le secours sans fonction de bord, les phrases du passage, la liste vue. Données inventées.
import { describe, it, expect } from "vitest";
import { lageAusEinstellungen, laufSatz, ruecklaufSatz } from "../lnVersandLageText.js";
import { ruecklaufUebernehmen } from "../lnRuecklauf.js";
import { gleicheListe, darfAlleine, laufErgebnis, eindeutigeNamen } from "../lnMailLage.js";

const jetzt = new Date("2026-12-23T09:00:00Z");
const d = { absender: [{ adresse: "a@example.com", testmail_status: "ok", aktiv: true, abwesend: false }],
  einstellungen: [{ projekt_key: "*", an: [], zustaendig: "a@example.com", plan: {} }, { projekt_key: "p1", aktiv: true, an: ["k@example.com"], zustaendig: null, plan: {} }] };
const buero = [{ id: "p1", titel: "Eins" }, { id: "p2", titel: "Zwei" }];
const codes = (l) => l.maengel.map((m) => m.code);

describe("secours : les réglages seuls, jamais « keine LN » ni « nicht bestätigt » (pas lus)", () => {
  it("l'Absender du Standard ne vaut que sous ln:mail_regeln_1204", () => {
    const [p1, p2] = lageAusEinstellungen(d, buero, { mailRegeln: false, jetzt });
    expect(codes(p1)).toEqual(["absender_nicht_gewaehlt"]);
    expect(codes(p2)).toEqual(["inaktiv", "absender_nicht_gewaehlt", "keine_empfaenger"]);
    expect(codes(lageAusEinstellungen(d, buero, { mailRegeln: true, jetzt })[0])).toEqual([]);
    expect(p1.zahlen).toBeNull(); expect(p1.bestaetigt).toBeNull();
  });
});
describe("le passage dit ce qu'il a donné", () => {
  it("jamais, inconnu, rien, avec cause, envoyé", () => {
    const am = "2026-12-21T07:13:00Z";
    expect(laufSatz({ am: null })).toBe("Der automatische Versand ist noch nie gelaufen.");
    expect(laufSatz({ am })).toContain("Ergebnis nicht bekannt");
    expect(laufSatz({ am, ergebnis: laufErgebnis([], { ok: true }) })).toBe("Letzter Durchgang: 21.12.26, 08:13 · nichts gesendet");
    expect(laufSatz({ am, ergebnis: laufErgebnis([{ ok: false, grund: "kein_absender" }, { abgewiesen: [] }], {}) })).toContain("nichts gesendet: kein Absender bereit");
    expect(laufSatz({ am, ergebnis: laufErgebnis([{ ok: true, lns: 2 }, { ok: true, schon: true }], {}) })).toContain("2 LN gesendet");
    expect(laufSatz({ am, ergebnis: { ok: false, grund: "nicht_eingerichtet" } })).toContain("Microsoft nicht eingerichtet");
    expect(ruecklaufSatz({ am }, 0)).toContain("erst nach dem ersten Versand");
    expect(ruecklaufSatz({ am, ergebnis: laufErgebnis([], { ok: false, fehler: "403:ErrorAccessDenied" }) }, 3)).toContain("403:ErrorAccessDenied");
  });
});
it("la liste vue : même contenu, versions comprises ; le oui n'est requis que pour ce que personne n'a déclenché", () => {
  const w = [{ id: "a", version: 1 }, { id: "b", version: 2 }];
  expect(gleicheListe(["b:2", "a:1"], w)).toBe(true);
  expect(gleicheListe(["b:1", "a:1"], w)).toBe(false);
  expect(gleicheListe(["a:1"], w)).toBe(false);
  expect(["termin", "nachtrag", "manuell", "erneut"].map((x) => darfAlleine({}, x))).toEqual([false, false, true, true]);
  expect(eindeutigeNamen([{ name: "s.pdf" }, { name: "s.pdf" }, { name: "" }, { name: "" }]).map((x) => x.name)).toEqual(["s.pdf", "s (2).pdf", "Anhang.pdf", "Anhang (2).pdf"]);
});

describe("reprendre un retour signé", () => {
  const lauf = async (antwort) => { const erledigt = []; const gerufen = [];
    const p = ruecklaufUebernehmen({ eingang: { id: 5, versand_id: 7, anhang_name: "x.pdf" }, dokId: "a", versandLn: [{ versand_id: 9, dok_id: "a", version: 2 }, { versand_id: 7, dok_id: "a", version: 1 }],
      datei: async () => "data:application/pdf;base64,AA", rueckgabe: async (id, w) => { gerufen.push([id, w.version]); return antwort; }, erledigen: async (...x) => { erledigt.push(x); } });
    return { fehler: await p.then(() => null, (e) => e), erledigt, gerufen }; };
  it("refusé ({ refus }), vide ou ok:false : l'erreur est levée et le retour N'EST PAS marqué « bestätigt »", async () => {
    for (const r of [{ refus: { text: "Nein" } }, null, { ok: false }]) { const x = await lauf(r); expect(x.fehler).toBeTruthy(); expect(x.erledigt).toEqual([]); }
    expect((await lauf({ refus: { text: "Nein" } })).fehler.refus.text).toBe("Nein");
  });
  it("rangé : marqué ensuite, avec la version de l'envoi auquel on a répondu (pas la plus récente)", async () => {
    const x = await lauf({ dokument: { id: "a" } });
    expect(x).toEqual({ fehler: null, erledigt: [[5, "bestaetigt", "a"]], gerufen: [["a", 1]] });
  });
});
