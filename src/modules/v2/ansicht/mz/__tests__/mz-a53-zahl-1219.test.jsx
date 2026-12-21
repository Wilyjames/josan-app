// V2-MZ · A53-4 — le chiffre de la liste commune compté comme la liste s'ouvre (fiche fix-v2-a53-rueckweg-1219, point 3 OUVERT).
//  Trois lecteurs comptaient TOUTE la liste : la libellule de Mein Zwilling (V2MeinZwilling gemeinsamZahl), « Heute zuerst »
//  (audit104/HeuteZuerst.jsx) et la vue Fokus (MeinZwillingFokus.jsx). Sous fix:v2_a53_rueckweg_1219 : « für mein Profil »
//  quand le serveur le dit (fuer_mich) ; clé éteinte ou champ absent : toute la liste, comme hier.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_A53_SCHALTER } from "../../../a53/schalter.js";
import { gemeinsamOffen } from "../../../../zwillingRegler/conceptReste/EinZustand.jsx";
import { gemeinsamZahlMeine, gemeinsamMeine } from "../../../../zwillingRegler/conceptReste/gemeinsamFilter.js";
import { gemeinsamZahl } from "../V2MeinZwilling.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const fakt = (id, fuer_mich) => ({ id, quelle: "assistent", titel: id, schwere: "info", ...(fuer_mich === undefined ? {} : { fuer_mich }) });
const MIT = { fakten: [fakt("a", true), fakt("b", false), fakt("c", true), fakt("d", false), fakt("e", false)] };
const OHNE = { fakten: MIT.fakten.map((f) => { const o = { ...f }; delete o.fuer_mich; return o; }) };
const quelle = (stand) => ({ liste: () => gemeinsamMeine(gemeinsamOffen(stand)) });   // = la source de tagesbericht/index.js
const lies = (p) => readFileSync(new URL(`../../../../../../${p}`, import.meta.url), "utf8");

describe("A53-4 · le chiffre « für mein Profil »", () => {
  it("① clé éteinte : toute la liste, avec ou sans fuer_mich (le chiffre d'hier)", () => {
    karte({});
    expect(gemeinsamZahl(quelle(MIT))).toBe(5);
    expect(gemeinsamZahl(quelle(OHNE))).toBe(5);
  });
  it("② clé allumée, serveur d'hier (champ absent) : toute la liste, rien d'affirmé", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    expect(gemeinsamZahl(quelle(OHNE))).toBe(5);
  });
  it("③ clé allumée : le chiffre = les points de mon profil (2), comme la liste s'ouvre", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    expect(gemeinsamZahl(quelle(MIT))).toBe(2);
    expect(gemeinsamZahlMeine(gemeinsamOffen(MIT))).toBe(2);
  });
  it("④ non lue : null (« nicht gelesen »), jamais 0 ; liste vide : 0 vrai", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    expect(gemeinsamZahl(null)).toBe(null);
    expect(gemeinsamZahl({ liste: () => null })).toBe(null);
    expect(gemeinsamZahl({ liste: () => { throw new Error("x"); } })).toBe(null);
    expect(gemeinsamZahlMeine(undefined)).toBe(null);
    expect(gemeinsamZahl(quelle({ fakten: [] }))).toBe(0);
  });
  it("⑤ la vue Fokus compte par le même compteur ; les deux autres lecteurs reçoivent la liste déjà filtrée par l'hôte", () => {
    const fokus = lies("src/modules/tagesbericht/components/MeinZwillingFokus.jsx");
    const index = lies("src/modules/tagesbericht/index.js");
    expect(fokus).toContain("gemeinsamZahlMeine(gemeinsamOffen(zustandStand()))");
    expect(fokus).not.toContain("(gemeinsamOffen(zustandStand()) || undefined)?.length");
    // la libellule (V2MeinZwilling gemeinsamZahl) et « Heute zuerst » comptent la liste que l'hôte leur passe : filtrée à la source
    expect(index.match(/liste: \(\) => \(conceptResteAn\(\) && zustandAn\(\) \? gemeinsamMeine\(gemeinsamOffen\(zustandStand\(\)\)\) : null\)/g)).toHaveLength(2);
    expect(index).not.toMatch(/\? gemeinsamOffen\(zustandStand\(\)\)/);
  });
});
