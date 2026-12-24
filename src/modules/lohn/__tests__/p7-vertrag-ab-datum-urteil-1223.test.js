// 23.12.2026 — l'outil scripts/lohn/vertrag-ab-datum-urteil.js : la clé lohn:vertrag_ab_datum_1223 est-elle juste pour les contrats changés en plein mois ? Monde inventé.
// VRAIES DONNÉES (chez COORD2, en lecture seule, fichiers HORS du dépôt) :
//   VAD_SICHERUNG=<sauvegarde.json> VAD_KARTE=<read_from.json> VAD_MONAT=2026-12 VAD_AUS=<resultat.txt> npx vitest run src/modules/lohn/__tests__/p7-vertrag-ab-datum-urteil-1223.test.js
//   La sauvegarde : « Sicherung herunterladen » de l'app, ou un objet { clé: valeur } lu dans app_state. Le résultat : des nombres et JUST ou FAUX, jamais un nom ni un montant.
import fs from "node:fs";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { urteil, vertragDesTages, KEY } from "../../../../scripts/lohn/vertrag-ab-datum-urteil.js";

const KARTE = { "lohn:nachweis_feiertag_vertrag_am": "an", "lohn:minijob_baustelle_mindest": "an" };
const MA = (id, vertrag, wechsel) => ({ id, name: "VAD-" + id, eintritt: "2024-01-01", vertrag, ...(wechsel ? { vertragVerlauf: [wechsel] } : {}) });
const welt = (leute) => { const keys = { "plan:index": [], "state:lohnkonfig": { nurBestaetigt: false }, "app:stammdaten": { mitarbeiter: leute, loehne: Object.fromEntries(leute.map((m) => [m.id, { std: 16 }])) } };
  for (const mo of ["2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28"]) { const tag = "VAD-" + mo; keys["plan:index"].push(tag);
    const frei = (d) => d > 4 || new Date(Date.parse(mo + "T12:00:00Z") + d * 864e5).toISOString().slice(5, 10) === "12-25";
    keys["plan:week:" + tag] = { tag, monday: mo + "T00:00:00.000Z", blocks: leute.map((m) => { const b = { ...emptyBlock(), titles: Array(7).fill("Musterstadt Gbf") }; for (let d = 0; d < 7; d++) if (!frei(d)) { b.days[d].uhrzeit = "08:00-16:00"; b.days[d].status = "Erfolgreich"; }
      b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (frei(d) ? { funktion: "", gemeldet: "", abgerechnet: "", auto: "" } : { funktion: "100 SI", gemeldet: m.name, abgerechnet: "", auto: "", maId: m.id })) }]; return b; }) }; }
  return keys; };
const V = "vollzeit_168", M = "geringfuegig_40", rechne = (leute, x = {}) => urteil({ keys: welt(leute), karte: KARTE, monat: "2026-12", heute: "2026-12-31", ...x });

describe("juste ou faux, sans nom ni montant", () => {
  it("Vollzeit → Minijob, l'inverse, et une personne sans changement : JUST, deux bougent", () => {
    expect(rechne([MA("a", M, { bis: "2026-12-27", vertrag: V }), MA("b", V, { bis: "2026-12-27", vertrag: M }), MA("c", V)])).toEqual({ urteil: "JUST", monat: "2026-12", wechsel: 2, bewegt: 2, unveraendert: 0, ohneZeile: 0, gleicherName: 0, falsch: 0 });
  }, 60000);
  it("aucun contrat changé au milieu du mois : KEIN FALL ; le 1er du mois suivant n'en est pas un", () => {
    expect(rechne([MA("c", V), MA("d", M, { bis: "2026-12-31", vertrag: V })])).toMatchObject({ urteil: "KEIN FALL", wechsel: 0, falsch: 0 });
  }, 60000);
  it("contre-épreuve : si le Feiertag n'était pas là, la même différence serait FAUX", () => {
    expect(rechne([MA("b", V, { bis: "2026-12-27", vertrag: M })], { feiertageVon: () => [] })).toMatchObject({ urteil: "FAUX", falsch: 1 });
  }, 60000);
  it("le contrat d'un jour ; le résultat ne porte ni nom ni montant", () => {
    const b = MA("b", V, { bis: "2026-12-27", vertrag: M }); expect([vertragDesTages(b, "2026-12-27"), vertragDesTages(b, "2026-12-28")]).toEqual([M, V]);
    const t = JSON.stringify(rechne([b])); expect(t).not.toMatch(/VAD-|\d+\.\d+|€/); expect(KEY).toBe("lohn:vertrag_ab_datum_1223");
  }, 60000);
});

const { VAD_SICHERUNG, VAD_KARTE, VAD_MONAT, VAD_AUS } = process.env;
describe.skipIf(!VAD_SICHERUNG || !VAD_KARTE || !VAD_AUS)("vraies données, fichiers hors du dépôt", () => {
  it("écrit seulement des nombres et le mot", () => {
    const lies = (f) => JSON.parse(fs.readFileSync(f, "utf8")), roh = lies(VAD_SICHERUNG);
    fs.writeFileSync(VAD_AUS, JSON.stringify(urteil({ keys: roh.keys || roh, karte: lies(VAD_KARTE), monat: VAD_MONAT || "2026-12", heute: null })) + "\n");
  }, 600000);
});
