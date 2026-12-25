// WILY · DIE GÜTE DER ANTWORTEN (S2, 25.12.2026) : die Antwort zuerst, dann der Grund, dann was man tun kann. Erfundene Welt (welt.js), JETZT = Mittwoch, 16.12.2026.
import { beforeAll, afterAll, it, expect } from "vitest";
import { frageStellen } from "../../../faktenraum.js"; import { fragenTuerLaden } from "../tuer.js"; import { _readFromFuerBank } from "../../../../../data/backendFlag.js"; import { welt } from "./welt.js"; import { mitMaterial } from "./welt-material.js";
beforeAll(async () => { _readFromFuerBank({ "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "josan:wochentag_1121": "an" }); await fragenTuerLaden(); }); afterAll(() => _readFromFuerBank(null));
const frag = (q, drole, w = mitMaterial(welt())) => { const e = frageStellen(q, { drole, person: { name: "Max" }, akte: { id: "m1", name: "Max Muster" } }, w); return e.antwort ? [e.antwort.kopf, ...(e.antwort.zeilen || []).map((z) => z.text), e.antwort.grenze || ""].join(" | ") : JSON.stringify(e.refus || e); };
it.each([
  ["material", "Wer hat noch Material nicht zurückgegeben?", /^Anna Musterfrau hat noch Material\. 1 Rückgabe ist überfällig\. \| Warnbake, Altbau Fertig, 2 Stück bei Anna Musterfrau/],
  ["material", "Wo ist die Seilwinde?", /„?Seilwinde|Welchen Artikel/],
  ["lohn", "Wer ist im Minus?", /1 Person liegt unter dem Soll\. \| Max Muster: 10 Std\./],
  ["lohn", "Wie viele Überstunden hat Max Muster?", /Auf dem Stundenkonto stehen 2 h\. \| Soll 160 h, gearbeitet 150 h/],
  ["verwaltung", "Wann hat Max Muster Geburtstag?", /Sag zum Beispiel: Trag bei Max Muster den Geburtstag/],
  ["lnb", "Was fehlt für die Rechnung von Gleis Beispiel?", /^Für die Rechnung von Gleis Beispiel fehl(?:t|en) noch \d+ angenommene/],
  ["fuhrpark", "Welches Fahrzeug ist morgen frei?", /MU-ST 2 \(Caddy\) ist frei/],
  ["fuhrpark", "Wie viele Kilometer hat MU-ST 1?", /kein Kilometerstand eingetragen.*Sag mir die Zahl/],
  ["kraftstoff", "Wer hat am meisten getankt?", /^Beispiel Ben hat am meisten getankt: 30,00 €/],
  ["kraftstoff", "Was ist beim Kraftstoff auffällig?", /^1 von 4 Tankanfragen ist auffällig\. \| Max Muster.*20,00 €/],
  ["einsatzleiter", "Kann Max Muster am 18.12.2026 arbeiten?", /^Ja, Max Muster ist am Freitag/],
  ["einsatzleiter", "Wo ist Max Muster heute?", /^Max Muster ist heute in Bahnhof Muster, 06:00/],
  ["qm", "Wo gab es die meisten Mängel?", /^Die meisten Abweichungen gab es auf Gleis Beispiel: 3\. \| Gleis Beispiel: 3, davon 2 offen/],
])("%s : %s", (drole, q, soll) => expect(frag(q, drole)).toMatch(soll));
it("wer Beträge nicht sehen darf, bekommt keine", () => { for (const q of ["Wer hat am meisten getankt?", "Was ist beim Kraftstoff auffällig?", "Wer ist im Minus?", "Wie viele Überstunden hat Max Muster?"]) for (const d of ["material", "unterkunft"]) expect(frag(q, d), `${d} : ${q}`).not.toMatch(/\d,\d\d €|Stundenkonto stehen/); });
