// A5 (23.12.2026) — les sortes décrites pour INFO-STANDARD : chacune existe dans l'app, sans mot vide, et une Schicht qui tombe ne s'annonce pas comme à faire.
import { it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { SORTEN, sorteVon } from "../infoSorten1223.js";
import { reich } from "../infoStandard1223.js";
import { baustelleStorniertNotif, chatNachrichtNotifs, aufgabeZugewiesenNotif, materialBestandNiedrigNotif, mitteilungNotif, anschlagNotif, aufgabeRueckmeldungNotif } from "../ereignisse.js";
import { uhrzeitAenderungNotif } from "../uhrzeitGlocke.js";

import { nkQmNeuMeldung } from "../../../lib/audit/nichtkonformitaeten.js";
import { mehrleistungGlocke } from "../../projekte/nachtragTerrain.js";

const NOW = new Date("2026-12-23T09:30:00Z"), W = "21.12-27.12.26", ziel = { weekTag: W, block: 0, tag: 3 };
const karte = (n) => Object.fromEntries(reich({ created_at: "2026-12-23T04:12:00Z", id: "x", ...n }, { now: NOW }).karte);
const alle = readdirSync("src", { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f) && !/__tests__|infoSorten1223|[\\/]demo[\\/]|planspiel1215/.test(f)).map((f) => readFileSync("src/" + f, "utf8")).join("\n");

it("chaque sorte décrite est une vraie sorte de l'app", () => { expect(Object.keys(SORTEN).filter((k) => !alle.includes(`"${k}"`))).toEqual([]); });
it("aucun mot vide, aucun point final, aucune phrase au-delà de la ligne", () => {
  for (const [k, so] of Object.entries(SORTEN)) for (const x of [so, so.ma || {}]) for (const f of ["folge", "tun", "woher"]) if (x[f]) {
    expect(x[f], k).not.toMatch(/^(Problem|Hinweis|prüfen|offen|blockiert|Details|Sonstiges)$/i); expect(x[f], k).not.toMatch(/[.!]$/); expect(x[f].length, k).toBeLessThan(75); }
});
it("une Schicht qui tombe : « Du arbeitest nicht », jamais « Bis wann », et rien à faire", () => {
  for (const n of [baustelleStorniertNotif("p1", "Musterbrücke", "Storniert", ziel), { an: "ma:p1", typ: "schicht_entfernt", prioritaet: "kritisch", titel: "Aus Schicht entfernt", text: "Musterbrücke", ziel }]) {
    expect(reich(n, { now: NOW }).zeile).toBe("Du arbeitest nicht: Schicht morgen"); const k = karte(n); expect(k["Bis wann?"]).toBeUndefined(); expect(k["Was tun?"]).toBe("nichts, du musst dort nicht arbeiten"); }
});
it("au bureau et chez la personne, la même sorte dit le geste de chacun", () => {
  expect(sorteVon({ an: "ma:p1", typ: "tankbeleg_mahnung" }).tun).toBe("Tankbeleg einreichen"); expect(sorteVon({ an: "dispo:kraftstoff", typ: "tankbeleg_mahnung" }).tun).toBe("bei der Person nachfragen");
  expect(sorteVon({ an: "ma:p1", typ: "fz_fuehrerschein" }).folge).toMatch(/darfst du/); expect(sorteVon({ an: "dispo:fuhrpark", typ: "fz_fuehrerschein" }).folge).toMatch(/die Person/); expect(sorteVon({ an: "ma:p1", typ: "gibt_es_nicht" })).toEqual({});
});
it("dix cloches des vraies fabriques : le geste et la source partout ; les réponses comptées, 26 avant, 47 après, sur 70", () => {
  const chat = chatNachrichtNotifs({ konvId: "k", baustelle: "Musterbrücke", vonName: "Mara Muster", empfaengerMaIds: ["p1"], msgId: "m2", text: "Hallo" });
  const zehn = [chat[0], mitteilungNotif("p1", { msgId: "m", text: "Hallo" }), anschlagNotif("ma:p1", { id: "s", titel: "Fest" }), uhrzeitAenderungNotif("p1", "Musterbrücke", ziel, { alt: "06:00-14:00", neu: "07:00-15:00" }), baustelleStorniertNotif("p1", "Musterbrücke", "Storniert", ziel),
    aufgabeZugewiesenNotif("material", { titel: "Lager zählen" }), aufgabeRueckmeldungNotif("chefin", { aufgabeId: "a", titel: "Lager zählen", rolle: "material" }), materialBestandNiedrigNotif({ id: "a", name: "Lampe", bestand: 1, mindest: 5 }), mehrleistungGlocke({ id: "n", menge: 2, einheit: "h", beschreibung: "Zaun", baustelle: "Musterbrücke" }), nkQmNeuMeldung({ id: "q", titel: "Zaun fehlt" })];
  for (const x of zehn) { const k = karte(x); expect(k["Was tun?"], x && x.typ).toBeTruthy(); expect(k["Woher weiß die App das?"], x.typ).toMatch(/heute, 05:12 Uhr$/); }
  // avant : comptées à la main dans le titre, le texte et l'heure relative ; « wen » : déjà nommé dans le texte (le Chat, la Rückmeldung), donc compté des deux côtés
  const vorher = [3, 2, 2, 2, 2, 3, 4, 3, 2, 3], wen = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0];
  const zahl = zehn.map((x, i) => 1 + wen[i] + new Set(Object.keys(karte(x)).map((f) => (/wann/.test(f) ? "wann" : f))).size); expect(zahl).toEqual([5, 4, 4, 4, 4, 5, 6, 5, 5, 5]); expect([vorher, zahl].map((l) => l.reduce((a, b) => a + b, 0))).toEqual([26, 47]);
});
