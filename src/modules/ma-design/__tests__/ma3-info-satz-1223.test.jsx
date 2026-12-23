// MA-3 · 23.12.2026 (INFO-STANDARD.md) — jede eigene Anfrage sagt : seit wann, warum, was bis dahin gilt, ein Griff.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { belegOffenWort, ohneBetragSatz, abwesenheitSatz, sonstigeSatz, tankSatz, abteilungWofuer, tageSeit } from "../infoSatz.js";
import MaAntragAktionen from "../../abwesenheit/components/MaAntragAktionen.jsx";
import { teamAbteilungZiel } from "../../maTeamB1/teamZiel.js";
import { CHAT_ABTEILUNGEN } from "../../chat/logic.js";

const J = new Date("2026-12-23T12:00:00Z");
const U = (o) => ({ id: "a", typ: "urlaub", status: "eingereicht", erstellt: "2026-12-18T09:00:00Z", von: "2027-02-01", bis: "2027-02-05", ...o });

describe("Abwesenheit", () => {
  it("offener Urlaub : seit wann, und dass der Plan weiter gilt", () => {
    expect(abwesenheitSatz(U(), J)).toEqual({ text: "Von dir vor 5 Tagen eingetragen, liegt beim Büro. Ohne Zusage gilt dein Plan.", fragen: true });
    expect(abwesenheitSatz(U({ erstellt: "2026-12-23T07:00:00Z" }), J)).toEqual({ text: "Von dir heute eingetragen, liegt beim Büro. Ohne Zusage gilt dein Plan.", fragen: false });
  });
  it("Beginn in wenigen Tagen : gesagt, und Nachfragen sofort möglich", () => {
    expect(abwesenheitSatz(U({ erstellt: "2026-12-23T07:00:00Z", von: "2026-12-24" }), J)).toEqual({ text: "Von dir heute eingetragen, liegt beim Büro. Beginn morgen. Ohne Zusage gilt dein Plan.", fragen: true });
  });
  it("0 h 30 in Berlin zählt zum neuen Tag", () => expect(tageSeit("2026-12-22T23:30:00Z", J)).toBe(0));
  it("Ablehnung ohne Grund : es steht da, und man kann fragen ; mit Grund nicht", () => {
    expect(abwesenheitSatz(U({ status: "abgelehnt", entschieden: "2026-12-20T09:00:00Z" }), J)).toEqual({ text: "Abgelehnt am 20.12.2026. Ein Grund ist nicht eingetragen.", fragen: true });
    expect(abwesenheitSatz(U({ status: "abgelehnt", entschieden: "2026-12-20T09:00:00Z", grund: "Zu viele frei" }), J)).toEqual({ text: "Abgelehnt am 20.12.2026.", fragen: false });
  });
  it("sagt, woher die App es weiß : von dir, vom Büro, von der Baustelle ; unbekannte Quelle bleibt ungenannt", () => {
    const k = (quelle) => abwesenheitSatz({ typ: "krank", status: "eingereicht", erstellt: "2026-12-22T09:00:00Z", quelle }, J).text;
    expect(k()).toBe("Von dir gestern gemeldet. Vom Büro noch nicht bestätigt.");
    expect(k("buero")).toContain("Vom Büro für dich gestern gemeldet."); expect(k("durchfuehrung")).toContain("Von der Baustelle gestern gemeldet.");
    expect(k("sonstwas")).toBe("Gemeldet. Vom Büro noch nicht bestätigt.");
  });
  it("ohne Datum wird keines erfunden", () => {
    expect(abwesenheitSatz(U({ erstellt: null }), J).text).toBe("Liegt beim Büro. Ohne Zusage gilt dein Plan.");
    expect(abwesenheitSatz(U({ status: "genehmigt" }), J)).toBe(null);
  });
  it("die Zeile trägt den Satz und den Griff ; in der Nur-Ansicht keinen Griff", () => {
    const z = (p) => renderToStaticMarkup(createElement(MaAntragAktionen, { antrag: U({ status: "abgelehnt" }), zumChat: () => {}, ...p }));
    expect(z()).toContain("Ein Grund ist nicht eingetragen."); expect(z()).toContain("ma-antrag-nachfragen");
    expect(z({ nurLesen: true })).not.toContain("ma-antrag-nachfragen");
  });
});

describe("Vorschuss und Tausch", () => {
  const T = (o) => ({ typ: "tausch", createdAt: "2026-12-21T09:00:00Z", ...o });
  it("wartender Tausch nennt den Kollegen und wem die Schicht bis dahin gehört", () =>
    expect(sonstigeSatz(T({ status: "kollege" }), { kollege: "Joris Fernbach", jetzt: J })).toBe("Seit 2 Tagen wartet die Anfrage auf Joris Fernbach. Bis dahin bleibt deine Schicht bei dir."));
  it("genehmigter Tausch ist noch nicht im Plan", () =>
    expect(sonstigeSatz(T({ status: "genehmigt", entschiedenAm: "2026-12-22T09:00:00Z" }), { jetzt: J })).toBe("Zugesagt am 22.12.2026. Steht noch nicht im Plan. Bis dahin bleibt deine Schicht bei dir."));
  it("abgelehnter Vorschuss : Grund oder dass keiner da ist", () => {
    expect(sonstigeSatz({ typ: "vorschuss", status: "abgelehnt", bearbeitungNotiz: "Schon einer offen" }, { jetzt: J })).toBe("Grund: Schon einer offen");
    expect(sonstigeSatz({ typ: "vorschuss", status: "abgelehnt" }, { jetzt: J })).toBe("Ein Grund ist nicht eingetragen.");
  });
});

describe("Tank", () => {
  it("eingereicht, Geld da, Beleg fehlt, Beleg geprüft", () => {
    expect(tankSatz({ status: "eingereicht", createdAt: "2026-12-22T09:00:00Z" }, J)).toBe("Von dir gestern gestellt, wird geprüft. Das Geld kommt erst, wenn sie angenommen ist.");
    expect(tankSatz({ status: "angenommen", transaktion: { betrag: 20, gesendetAm: "2026-12-18T09:00:00Z" } }, J)).toBe("Geld gesendet am 18.12.2026, vor 5 Tagen. Ohne Beleg kann die Tankfüllung nicht abgerechnet werden.");
    expect(tankSatz({ status: "beleg_erhalten", transaktion: { betrag: 20 }, beleg: { status: "eingereicht" } }, J)).toBe("Dein Beleg wird geprüft. Du musst nichts tun.");
    expect(tankSatz({ status: "eingereicht", zurueckgezogen: true }, J)).toBe("");
  });
});

it("Chat : jede Abteilung sagt, wofür sie da ist, und keine zwei dasselbe", () => {
  const w = CHAT_ABTEILUNGEN.map((a) => abteilungWofuer(a.id));
  expect(w).not.toContain("Direkt an die Abteilung"); expect(new Set(w).size).toBe(w.length);
});

it("« Nachfragen » und « Antworten » öffnen den Faden selbst, nicht die Liste", () => {
  const team = readFileSync(new URL("../../maTeamB1/TeamMaB1.jsx", import.meta.url), "utf8"), app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  expect(app).toMatch(/zumChat=\{\(\)=>\{[^}]*\}\);setTeamZiel\(\{dispo:true\}\)/); expect(team).toContain('oeffne({ art: "dispo" })');   // Weg von A5
  expect(teamAbteilungZiel("lohn")).toEqual({ id: "lohn", label: "Lohnbuchhaltung" });
});

it("Vorschuss nennt, wer entscheidet ; Kachel nennt, seit wann der Beleg fehlt ; ohne Betrag steht der Grund da", () => {
  expect(sonstigeSatz({ typ: "vorschuss", status: "beantragt", createdAt: "2026-12-19T09:00:00Z" }, { jetzt: J })).toBe("Seit 4 Tagen wartet die Anfrage auf die Geschäftsführung oder die Lohnbuchhaltung.");
  const b = (am) => ({ anfrage: { transaktion: { betrag: 20, gesendetAm: am } } });
  expect(belegOffenWort([b("2026-12-18T09:00:00Z")], J)).toBe("Beleg offen, seit 5 Tagen");
  expect(belegOffenWort([b("2026-12-18T09:00:00Z"), b("2026-12-22T09:00:00Z")], J)).toBe("Belege offen, ältester seit 5 Tagen");
  expect(belegOffenWort([], J)).toBe("Belege offen");
  expect(ohneBetragSatz("Adresse fehlt")).toBe("eine Adresse fehlt: deine im Profil oder die der Baustelle. Du kannst trotzdem anfragen.");
});
