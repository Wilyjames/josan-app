// JUMEAU-3 (24.12.2026) — zwilling:pilot_ja_1224 : un Ablauf hängt, qui demander, pourquoi ; « Ja, fragen », « Rückgängig », la réponse. Monde inventé.
import { it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { ablaeufeSicht } from "../sicht.js";
import { pilotFrage } from "../pilotFrage.js";
import { PilotFrageBild } from "../PilotFrage.jsx";

const AN = { "concept:v2_audit11_1219": "an" }, HEUTE = "2026-12-24", ich = { name: "Banc", drole: "chefin", rollen: ["chefin"] };
afterEach(() => schalterLeserSetzen(null));
const e = (x = {}) => ({ id: "k1", name: "Neue Baustelle", anlass: "Baustelle Banc", zustand: "orange", stand: "offen", jetzt: "Auto zuteilen", fristTag: "2026-12-21", profile: ["fuhrpark"], schritte: ["fertig", "jetzt", "offen", "offen"].map((stand, i) => ({ nr: i + 1, stand })), ...x });
const f = (x) => pilotFrage(e(x), { heute: HEUTE, ich });

it("en retard ou bloqué : une question à un profil ; ce qui a déjà son geste, Lohn, mon profil, la clé éteinte : rien", () => {
  schalterLeserSetzen(() => AN);
  expect(f()).toMatchObject({ an: "fuhrpark", wer: "Fuhrpark", grund: "der Schritt war am 21.12.2026 fällig", rest: 2, frage: "Neue Baustelle, Baustelle Banc: „Auto zuteilen“ war fällig am 21.12.2026. Wann geht es weiter, und was fehlt?" });
  expect(f({ stand: "blockiert", fristTag: "2026-12-30" })).toMatchObject({ grund: "der Schritt ist blockiert", frage: expect.stringContaining("ist blockiert") }); expect(f().id).toMatch(/^assistent-relais:chefin:fuhrpark:/);
  for (const x of [{ zustand: "gruen" }, { beiMir: true }, { lohn: true }, { wartet: true }, { wartetJa: true }, { stand: "wartet" }, { profile: ["lohn"] }, { profile: ["fuhrpark", "lohn"] }, { profile: ["chefin"] }, { profile: [] }]) expect([x, f(x)]).toEqual([x, null]);
  schalterLeserSetzen(() => ({})); expect(f()).toBe(null);
});
it("santé : la question suit la règle du destinataire", () => {
  schalterLeserSetzen(() => AN); const q = f({ name: "Krankmeldung: Ersatz und Folgen", anlass: "Bahnarzt-Untersuchung" }).frage; expect(q).not.toMatch(/Krank|arzt|Untersuchung/i); expect(q).toContain("Abwesenheit");
});
it("la feuille : proposer, attendre, lire la réponse", () => {
  schalterLeserSetzen(() => AN); const z = (stand) => r(h(PilotFrageBild, { f: f(), stand })).replace(/<[^>]+>/g, "");
  expect(z(null)).toBe("Ich schlage vor: Fuhrpark fragen, wann es weitergeht und was fehlt, denn der Schritt war am 21.12.2026 fällig und 2 Schritte warten dahinter. Die Antwort kommt zu dir zurück; am Ablauf ändert sich nichts.Ja, fragen");
  expect(z({ beantwortet_am: null })).toBe("Gefragt: Fuhrpark. Die Antwort steht hier, sobald sie da ist.Rückgängig"); expect(z({ beantwortet_am: "x", antwort: "Morgen früh" })).toBe("Antwort von Fuhrpark: Morgen frühNoch einmal fragen"); expect(z({ beantwortet_am: "x", ausgang: "zurueckgezogen", antwort: null })).toMatch(/^Ich schlage vor.*Ja, fragen$/);
});
it("les lignes de la vraie lecture portent ce que la question lit", () => {
  const s = ablaeufeSicht({ dossiers: { ketten: [{ kette: { id: "k1", kette: "funktion_folge", schritte: [], kontext: { anlass: "Baustelle Banc", folge: { modell: { name: "Neue Baustelle" }, schritte: [{ nr: 1, titel: "Auto zuteilen", profil: "fuhrpark" }, { nr: 2, titel: "Haus buchen", profil: "unterkunft" }] } } },
    lage: [{ nr: 1, titel: "Auto zuteilen", stand: "offen", aufgabe: { id: "t1", status: "offen", deadline: "2026-12-21", besitzerRolle: "fuhrpark" } }, { nr: 2, titel: "Haus buchen", stand: "spaeter", aufgabe: null }] }] }, kettenDossiers: [] }, { heute: HEUTE, profil: "chefin", darf: true });
  schalterLeserSetzen(() => AN); expect(pilotFrage(s.eintraege[0], { heute: HEUTE, ich })).toMatchObject({ an: "fuhrpark", rest: 1, grund: "der Schritt war am 21.12.2026 fällig" });
});
