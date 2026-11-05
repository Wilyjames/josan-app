// ============================================================
//  LOT 11b (Drehbuch 11.12) — UN DOUBLE CLIC SUR « Wirkung erfassen » /
//  « Messung korrigieren » N'EST PAS DEUX MESURES.
//
//  Objection au tour 1 : l'écran frappait une clé NEUVE à chaque appel de
//  `wirkung(e)` (`"r-" + Math.random()` en ligne). Les boutons n'ont pas
//  d'état busy et `frage()` met les questions en file sans dédoublonner :
//  deux clics = deux chaînes de questions = deux clés = deux lignes
//  « Korrektur » (ou un refus pour une première mesure).
//
//  Le banc JOUE le geste réel (`wirkungGeste`, celui que les deux boutons
//  appellent) avec le vrai `frage()` (un hôte qui répond) et la vraie porte.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, setGlobalDemo } from "../../../lib/storage.js";
import { entscheidungRepository, ENTSCHEIDUNG_KEY } from "../entscheidungen.js";
import { _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { frageHostSetzen, _frageZuruecksetzen } from "../../../lib/frage.js";
import { wirkungGeste } from "../components/WirtschaftCockpit.jsx";

const VORSCHLAG = { baustelle: "Lot11b Rbf", problem: "4 Fahrzeuge für 7 Mitarbeiter",
  massnahme: "2 Fahrgemeinschaften", verantwortlich: "Einsatzleitung",
  bereich: "kraftstoff", potenzialKosten: 1000, frist: "2026-12-01" };

let antworten;   // titel (début) → texte saisi
let fragen;
beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  _frageZuruecksetzen();
  fragen = 0;
  antworten = { "Grund": "Tippfehler", "Erreichte ERSPARNIS": "400", "Erreichter MEHRERLÖS": "0" };
  // L'hôte répond À SON TOUR (micro-tâche), comme une boîte que la personne valide.
  frageHostSetzen((q) => {
    fragen++;
    const cle = Object.keys(antworten).find((t) => String(q.titel).startsWith(t));
    Promise.resolve().then(() => q.aufloesen(true, antworten[cle]));
  });
});
afterEach(() => _frageZuruecksetzen());

async function umgesetzt() {
  const e = await entscheidungRepository.vorschlagen(VORSCHLAG, "St");
  await entscheidungRepository.statusSetzen(e.id, "Entschieden", "GF");
  await entscheidungRepository.statusSetzen(e.id, "In Umsetzung", "EL");
  await entscheidungRepository.statusSetzen(e.id, "Umgesetzt", "EL");
  return e;
}
const lesen = async (id) => ((await sGet(ENTSCHEIDUNG_KEY, null)).entscheidungen || []).find((x) => x.id === id);
const spuren = async (id) => ((await verlaufListe("statistik")) || [])
  .filter((x) => x.aktion === "entscheidung_wirkung" && x.ref === id);

describe("Lot 11b — le geste de l'écran : double clic → une seule écriture", () => {
  it("① double clic sur « Messung korrigieren » : UNE ligne « Korrektur », une trace", async () => {
    const e = await umgesetzt();
    await entscheidungRepository.wirkungErfassen(e.id, 820, "St", null,
      { erreichtKosten: 820, erreichtErloes: 0, clientRequestId: "r-l11b-m1" });
    const vorher = (await lesen(e.id)).verlauf.length;
    const rufe = {};   // = wirkungRufe.current de BaustellenDetail
    const toasts = [];
    const toast = (t, art) => toasts.push([t, art]);
    await Promise.all([1, 2].map(() => wirkungGeste({ e, korrektur: true, rufe, akteur: "GF", toast })));
    expect(fragen, "les deux chaînes de questions ont bien été jouées").toBe(6);
    const nachher = await lesen(e.id);
    expect(nachher.verlauf.length - vorher, "UNE ligne de correction, pas deux").toBe(1);
    expect(nachher.erreicht).toBe(400);
    expect((await spuren(e.id)).length, "la première mesure et UNE correction").toBe(2);
    expect(toasts.filter(([, a]) => a === "err"), "aucun refus").toEqual([]);
    expect(rufe, "la clé est remise à zéro après le succès").toEqual({});
  });

  it("② double clic sur « Wirkung erfassen » (première mesure) : une ligne, aucun refus", async () => {
    const e = await umgesetzt();
    const vorher = (await lesen(e.id)).verlauf.length;
    const rufe = {};
    const toasts = [];
    await Promise.all([1, 2].map(() => wirkungGeste({ e, rufe, akteur: "GF",
      toast: (t, art) => toasts.push([t, art]) })));
    expect((await lesen(e.id)).verlauf.length - vorher).toBe(1);
    expect((await spuren(e.id)).length).toBe(1);
    expect(toasts.filter(([, a]) => a === "err"), "le second clic n'est pas refusé comme correction sans motif").toEqual([]);
  });

  it("③ deux corrections DÉLIBÉRÉES (l'une après le succès de l'autre) restent deux lignes", async () => {
    const e = await umgesetzt();
    await entscheidungRepository.wirkungErfassen(e.id, 820, "St", null, { clientRequestId: "r-l11b-x0" });
    const vorher = (await lesen(e.id)).verlauf.length;
    const rufe = {};
    await wirkungGeste({ e, korrektur: true, rufe, akteur: "GF", toast: () => {} });
    antworten["Erreichte ERSPARNIS"] = "500";
    await wirkungGeste({ e, korrektur: true, rufe, akteur: "GF", toast: () => {} });
    const n = await lesen(e.id);
    expect(n.verlauf.length - vorher).toBe(2);
    expect(n.erreicht).toBe(500);
  });

  it("④ un envoi refusé garde sa clé : le nouvel essai du même geste la réutilise", async () => {
    const e = await umgesetzt();
    await entscheidungRepository.wirkungErfassen(e.id, 820, "St", null, { clientRequestId: "r-l11b-y0" });
    const rufe = {};
    antworten["Grund"] = "";   // le motif manque : la porte refuse
    const toasts = [];
    await wirkungGeste({ e, korrektur: true, rufe, akteur: "GF", toast: (t, a) => toasts.push(a) });
    const gemerkt = Object.values(rufe);
    expect(toasts).toContain("err");
    expect(gemerkt.length, "la clé reste tant que rien n'a réussi").toBe(1);
  });
});
