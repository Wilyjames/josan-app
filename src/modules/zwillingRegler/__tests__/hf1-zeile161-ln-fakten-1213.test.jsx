// ============================================================
//  HF1 · LIGNE 161 DU TABLEAU (13.12.2026) — LN-PRÜFSCORE ET POSTFACH-RADAR « ALIMENTENT LE MAILLON PROUVÉE EN HEURES ».
//  Écart Q3 (A7) : « les deux publient dans la file ; le maillon 5 se calcule depuis le plan et l'état LN, pas depuis
//  leurs faits ». Sous `fix:stundenkette_wahrheit_1213`, la file du serveur lue : les faits des deux assistants (formés par
//  leurs propres constructeurs, lnPruefscoreKonstate / postfachRadarKonstate, puis à la forme du serveur) sont rattachés
//  aux Schichten encore à prouver du maillon 5, en heures, chacune une fois. Ist et Verlust ne bougent pas.
//  Témoins : clé AUS, ou file non lue → le maillon 5 d'hier, à l'identique.
//  Données inventées (hotfix-kette-1213.welt.js), aucun nom réel, aucun montant.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as W from "./hotfix-kette-1213.welt.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { ketteBerechnen } from "../kettePremium/wahrheit.js";
import { LnFaktenListe } from "../kettePremium/VertragListe.jsx";
import { postfachRadarKonstate, lnPruefscoreKonstate } from "../../zwillingZustand/assistenten.js";

const R1 = (x) => Math.round(x * 10) / 10;
const schalter = (an) => { const k = an ? { "fix:stundenkette_wahrheit_1213": "an" } : {}; schalterLeserSetzen(() => k); _readFromFuerBank(k); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });

// à la forme de la file du serveur (zwillingZustand/laden.js#assistentMelden : id préfixé, origine = l'assistant)
const alsServer = (name, konstate) => (konstate || []).map((k) => ({ ...k, id: `${name}:${k.id}`, herkunft: name }));
// Postfach-Radar : les prestations confirmées de B en KW 50 (Kasten « KW50-erfunden|1 ») sans LN
const RADAR = () => alsServer("ln_postfach_radar", postfachRadarKonstate({ gemessen: true, erwartungen: [0, 1, 2, 3, 4].map((d) => ({
  bestaetigt: true, stand: "ln_fehlt", baustelleKey: `${W.W50}|1`, baustelle: W.BAUSTELLEN.B, datum: `2026-12-0${7 + d}` })) }));
// LN-Prüfscore : le LN du chantier C, lundi de la KW 50, relu avec deux Abweichungen
const PRUEF = () => alsServer("ln_pruefscore", lnPruefscoreKonstate([{ e: { key: `${W.W50}|2|0`, title: W.BAUSTELLEN.C }, s: { unterschiede: [{}, {}], stufe: "kritisch" } }]));
const daten = (fakten) => ({ weeks: W.wochen(), lnState: W.lnState(), ...W.erfasst(), stand: W.JETZT, ...(fakten !== undefined ? { fakten } : {}) });

describe("ligne 161 · les faits LN au maillon 5, en heures", () => {
  it("clé AN : Postfach-Radar et Prüfscore nomment leurs Schichten ; Σ = heures encore à prouver du maillon 5", () => {
    schalter(true);
    const g5 = ketteBerechnen(daten([...RADAR(), ...PRUEF(), { id: "x", regel: "anderes", objekt_art: "schicht", objekt_ref: "zz" }]), [], W.HEUTE).kette.glieder[4];
    const f = g5.lnFakten;
    expect(f).toBeTruthy();
    const fehlt = f.arten.find((a) => a.key === "fehlt"), pruefen = f.arten.find((a) => a.key === "pruefen");
    expect(fehlt.stunden).toBeGreaterThan(0);
    expect(fehlt.faelle).toBe(1);
    expect(pruefen.schichten).toBe(3);                                   // les 3 personnes de C, lundi KW 50
    expect(pruefen.stunden).toBe(24);
    expect(pruefen.faelle).toBe(1);
    expect(R1(fehlt.stunden + pruefen.stunden + f.ohneFakt)).toBe(f.gesamt);
    expect(f.gesamt).toBe(g5.offen);                                     // ce que la vue dit « noch nicht erfasst » au maillon 5
  });
  it("une Schicht nommée par les deux ne compte qu'une fois (le Prüfscore d'abord)", () => {
    schalter(true);
    const doppelt = alsServer("ln_postfach_radar", postfachRadarKonstate({ gemessen: true, erwartungen: [{ bestaetigt: true, stand: "ln_fehlt", baustelleKey: `${W.W50}|2`, baustelle: W.BAUSTELLEN.C, datum: "2026-12-07" }] }));
    const f = ketteBerechnen(daten([...PRUEF(), ...doppelt]), [], W.HEUTE).kette.glieder[4].lnFakten;
    const pruefen = f.arten.find((a) => a.key === "pruefen"), fehlt = f.arten.find((a) => a.key === "fehlt");
    expect(pruefen.stunden).toBe(24);
    expect(R1(pruefen.stunden + fehlt.stunden + f.ohneFakt)).toBe(f.gesamt);
  });
  it("Ist et Verlust du maillon 5 inchangés par les faits", () => {
    schalter(true);
    const ohne = ketteBerechnen(daten(), [], W.HEUTE).kette;
    const mit = ketteBerechnen(daten([...RADAR(), ...PRUEF()]), [], W.HEUTE).kette;
    const { lnFakten, ...rest } = mit.glieder[4];
    expect(lnFakten).toBeTruthy();
    expect(rest).toEqual(ohne.glieder[4]);
    expect(mit.luecke).toBe(ohne.luecke);
  });
  it("témoin : file non lue (pas de `fakten`) → le maillon 5 d'hier", () => {
    schalter(true);
    expect(ketteBerechnen(daten(), [], W.HEUTE).kette.glieder[4].lnFakten).toBeUndefined();
  });
  it("témoin, clé AUS : les faits ne changent rien", () => {
    schalter(false);
    expect(ketteBerechnen(daten([...RADAR(), ...PRUEF()]), [], W.HEUTE)).toEqual(ketteBerechnen(daten(), [], W.HEUTE));
  });
});

describe("ligne 161 · l'écran du maillon 5", () => {
  it("les heures par fait, le reste sans fait, le titulaire ; rien ailleurs qu'au maillon 5", () => {
    schalter(true);
    const k = ketteBerechnen(daten([...RADAR(), ...PRUEF()]), [], W.HEUTE).kette;
    const html = renderToStaticMarkup(<LnFaktenListe g={k.glieder[4]} />);
    expect(html).toContain("aus der LN-Prüfung");
    expect(html).toContain('data-lnfakt="pruefen"');
    expect(html).toContain('data-lnfakt="fehlt"');
    expect(html).toContain("24 Std. · 1 Fall");
    expect(html).toContain("LN-Management");
    expect(html).not.toMatch(/<select|type="date"/);
    expect(renderToStaticMarkup(<LnFaktenListe g={k.glieder[3]} />)).toBe("");
    // file lue sans fait LN : pas de lignes à 0 Std., seulement les heures sans message
    const leer = renderToStaticMarkup(<LnFaktenListe g={ketteBerechnen(daten([]), [], W.HEUTE).kette.glieder[4]} />);
    expect(leer).toContain('data-lnfakt="ohne"');
    expect(leer).not.toContain('data-lnfakt="pruefen"');
    expect(leer).not.toContain('data-lnfakt="fehlt"');
  });
});
