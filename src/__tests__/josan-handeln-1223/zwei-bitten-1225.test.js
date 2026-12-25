// Z0 · 25.12.2026 : deux demandes dans une phrase, aucune ne se perd ; une phrase entière reste entière.
import { it, expect, vi } from "vitest"; vi.mock("../../supabase.js", () => ({ supabase: {} })); const { zweiBitten } = await import("../../modules/assistent/zweiBitten1225.js");
const W = { data: { stammdaten: { mitarbeiter: ["Joris Fernbach", "Alba Testmann", "Piet Entwurf", "Linus Tannreich"].map((name, i) => ({ id: `m${i}`, name })) }, weeks: [{ monday: "2026-12-28", blocks: [{ titles: ["Modellingen Hbf"] }] }] } };
it.each([
  ["Bus 5 schtoht der immer no en dr Werkschtatt, ond was koscht der Schbaß", ["Bus 5 schtoht der immer no en dr Werkschtatt", "was koscht der Schbaß"]],
  ["Wo wir schlafen in Modellingen und hat dort Parkplatz", ["Wo wir schlafen in Modellingen", "hat in Modellingen Hbf Parkplatz"]],
  ["Wen nehme ich mit morgen und wo einsteigen bitte", ["Wen nehme ich mit morgen", "wo einsteigen bitte"]],
  ["is der Unfallbericht vom Joris fertsch und hat der ooch unterschrieben", ["is der Unfallbericht vom Joris fertsch", "hat Joris Fernbach ooch unterschrieben"]],
  ["wann schicht fertig samstag und wer kommt nach mir", ["wann schicht fertig samstag", "wer kommt nach mir"]],
  ["wieviel stunde diese woche und ist alles unterschreiben von chef", ["wieviel stunde diese woche", "ist alles unterschreiben von chef"]],
  ["Trag bitte acht Stunden für heute ein und zeig mir die Summe vom Monat.", ["Trag bitte acht Stunden für heute ein", "zeig mir die Summe vom Monat."]],
  ["bin krank, morgen nix kommen, sag auch meine Leute", ["bin krank, morgen nix kommen", "sag auch meine Leute"]],
  ["gib mir andere zimmer und sag dem piet er soll nicht rauchen drin", ["gib mir andere zimmer", "sag dem piet er soll nicht rauchen drin"]],
])("%s", (q, l) => expect(zweiBitten(q, W)).toEqual(l));
it.each(["dor bus 6 steht mitn plattn hinten rechts, meld das ma fix nu", "linus hat neue iban, trag ich gleich ein, mach mir schonmal die maske auf", "elif ist krank, schreib bis mittwoch", "Schreib Joris, er soll kommen und was mitbringen", "Wer ist krank und wie lange", "Plane Alba und Piet am Montag ein", "lohnkosten november wie viel warn dit nochma und wat davon warn zulagen", "Sag Bescheid, wenn der Bus voll ist und wer fehlt noch", "Wie viele Leute sind in Modellingen und Musterstadt", "Schreib allen: Morgen 7 Uhr und wer krank ist meldet sich", "Alba ist krank", "Frag Piet, ob er kommt und wann er da ist", "Absperrung aufbauen und Material mitnehmen", "Kontrolle am 15.01. und am 16.01."])("bleibt ganz : %s", (q) => expect(zweiBitten(q, W)).toBe(null));
