// ============================================================
//  M3-DF (08.12) — « Mein digitaler Zwilling » : les étapes reçues par un PROFIL / une PARTIE (clé client
//  zwilling:mein_profil_schritte_1208). Rendu statique, standard ET premium.
//   ① clé AUS (absente, « aus », « AN ») : le rendu d'hier À L'OCTET, mêmes données (avec ou sans champ `via`) ;
//   ② clé AN : « · über Profil » / « · Teil k/n » ; un membre SANS fonction mais avec une étape de profil : pas l'état vide ;
//      sans étape : l'état vide d'hier ; le bloc « Vom Netz gestartete Schritte » seulement sous zwilling:schritt_ende_1204.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeinZwilling, { MZ_LEER } from "../components/MeinZwilling.jsx";
import { ZUSTAENDE } from "./mein-zwilling-premium-daten.js";

const BASIS = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an" };
const PROFIL_SCHRITT = { kette_id: "funktion_folge:fahrzeug_nehmen:s01", aufgabe_id: "kette:funktion_folge:fahrzeug_nehmen:s01:folge_1", ablauf_id: "fahrzeug_nehmen",
  name: "Fahrzeug nehmen", nr: 1, anzahl: 4, titel: "Fahrzeuganfrage bearbeiten", funktion_id: "fp", funktion: "Fuhrpark", frist: "2026-12-20",
  naechster: { nr: 2, funktion_id: "fp", name: "Fuhrpark" }, via: "profil", profil: "fuhrpark" };
const TEIL_SCHRITT = { ...PROFIL_SCHRITT, aufgabe_id: "kette:funktion_folge:df:s03:folge_1:teil_2", via: "teil", teil: 2, teile_anzahl: 2, naechster: null, titel: "Teil QM" };
const OHNE_FUNKTION = { heute: "2026-12-09", funktionen: [], schritte: [PROFIL_SCHRITT, TEIL_SCHRITT], schritte_gelesen: true, auftraege: [], signale: [],
  vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const LEER = { ...OHNE_FUNKTION, schritte: [] };
const rendu = (d) => renderToStaticMarkup(<MeinZwilling start={d} heute="2026-12-09" netzLesen={async () => ({ schritte: [] })} />);
const mit = (o) => schalterLeserSetzen(() => ({ ...BASIS, ...o }));
afterEach(() => { schalterLeserSetzen(null); });

describe("① clé AUS : le rendu d'hier", () => {
  for (const premium of [false, true]) {
    it(`${premium ? "premium" : "standard"} : AUS, « aus », « AN » = sans clé ; un champ via est ignoré`, () => {
      const ui = premium ? { "ui:mein_zwilling_premium_1205": "an" } : {};
      mit(ui);
      const hier = { voll: rendu(ZUSTAENDE.fuhrpark), ohne: rendu(OHNE_FUNKTION), leer: rendu(LEER) };
      expect(hier.ohne).toContain(MZ_LEER);   // le défaut d'hier : sans fonction, l'état vide même avec une étape du profil
      expect(hier.ohne).not.toContain("über Profil");
      for (const v of ["aus", "AN", "true"]) {
        mit({ ...ui, "zwilling:mein_profil_schritte_1208": v, "zwilling:schritt_ende_1204": "an", "tagesbericht:netz": "an", "tagesbericht:ablauf": "an" });
        expect(rendu(ZUSTAENDE.fuhrpark), v).toBe(hier.voll);
        expect(rendu(OHNE_FUNKTION), v).toBe(hier.ohne);
        expect(rendu(LEER), v).toBe(hier.leer);
      }
    });
  }
});

describe("② clé AN", () => {
  for (const premium of [false, true]) {
    it(`${premium ? "premium" : "standard"} : via profil / partie ; pas l'état vide ; vide sans étape ; bloc du moteur sous la clé schritt_ende`, () => {
      const ui = premium ? { "ui:mein_zwilling_premium_1205": "an" } : {};
      mit({ ...ui, "zwilling:mein_profil_schritte_1208": "an" });
      const h = rendu(OHNE_FUNKTION);
      expect(h).not.toContain(MZ_LEER);
      expect(h).toContain("Fuhrpark · über Profil · Frist 20.12.");
      expect(h).toContain("Fuhrpark · Teil 2/2 · Frist 20.12.");
      expect((h.match(/data-geste="erledigt"/g) || []).length).toBe(2);
      expect((h.match(/data-geste="weitergeben"/g) || []).length).toBe(1);   // une partie ne relaie pas
      expect(h).not.toContain("Vom Netz gestartete Schritte");
      expect(rendu(LEER)).toContain(MZ_LEER);
      mit({ ...ui, "zwilling:mein_profil_schritte_1208": "an", "zwilling:schritt_ende_1204": "an", "tagesbericht:netz": "an", "tagesbericht:ablauf": "an" });
      expect(rendu(OHNE_FUNKTION)).toContain('data-schritt-ende="liest"');   // le bloc monté (lecture en cours au premier rendu)
      expect(rendu(LEER)).toContain('data-schritt-ende="liest"');
    });
  }
});
