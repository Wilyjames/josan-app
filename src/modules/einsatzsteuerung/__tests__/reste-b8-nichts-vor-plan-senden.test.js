// ============================================================
//  RESTE-NON-FAIT-1112 · B8 (clause 558 ① ②, Wortlaut l.9643) — PREUVE
//  (M2.reste-partiel, 12.11.2026).
//  Wortlaut, mot pour mot :
//    « (558) RIEN N'EXISTE POUR LE MITARBEITER AVANT « PLAN SENDEN » […]
//      ① À partir de la semaine en cours, une Schicht n'existe dans le portail
//      du Mitarbeiter (plan, cases, Bestätigung, .ics, chat, cloche) que si
//      son plan lui a été envoyé (`state:wa`, par semaine et nom) ; une
//      Schicht d'aujourd'hui ou plus tard datée après cet envoi (ajoutée ou
//      modifiée) n'existe pas pour lui jusqu'au prochain « Plan senden ».
//      ② Une semaine ENTIÈREMENT passée jamais envoyée reste visible, en
//      lecture seule, et n'est jamais bestätigbar »
//  Le doute (RESTE-NON-FAIT-1112 B) disait « aucun filtre trouvé » : le
//  filtre est einsatzsteuerung/planSenden.js `weltFuerMa` (le portail du MA
//  lit TOUT par lui, App.jsx MA : `weltFuerMa(weltRoh, name, waState)`), et
//  « Plan senden » pose la copie par personne (lib/planKopie.js
//  `kopieStempeln`). Ce banc joue la clause dans le régime de la copie, celui
//  de tout envoi fait depuis le 07.11. Le régime de transition (semaines
//  envoyées avant la copie) est tenu par hotfix-0611-schicht-sichtbarkeit et
//  hotfix-0711-gesendet-bleibt-sichtbar (« une Schicht envoyée ne disparaît
//  plus », 07.11).
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { weltFuerMa } from "../planSenden.js";
import { kopieStempeln } from "../../../lib/planKopie.js";
import { wKey } from "../../bestaetigung/logic.js";

const ANNA = "Anna Muster";
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: ANNA }] };
const HEUTE = "2026-11-04";   // mercredi de la semaine en cours
// Semaine en cours : lun 02.11 → dim 08.11.2026. Anna est planifiée lun–ven.
const woche = (tag, monday, annaTage = [0, 1, 2, 3, 4]) => ({
  tag, monday,
  blocks: [{
    titles: Array(7).fill("Baustelle Muster"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s${tag}-${d}`, uhrzeit: "07:00-15:00" })),
    pers: [{ perDay: Array(7).fill(null).map((_, d) => (annaTage.includes(d) ? { gemeldet: ANNA, funktion: "SAS" } : {})) }],
  }],
});
const LAUFEND = () => woche("02.11-08.11.26", "2026-11-01T23:00:00.000Z", [0, 1, 2]);
const VERGANGEN = () => woche("19.10-25.10.26", "2026-10-18T22:00:00.000Z", [0, 1, 2]);
const ENVOI = "2026-11-01T18:00:00.000Z";
const wa = (w, am = ENVOI) => ({ [wKey(w.tag, ANNA)]: am });
const sicht = (w, waState) => weltFuerMa({ stammdaten: STAMM, weeks: [w] }, ANNA, waState, HEUTE).weeks[0];
const annaTage = (w) => w.blocks.flatMap((b) => b.pers.flatMap((p) => p.perDay.map((z, d) => (z && z.gemeldet === ANNA ? d : null)))).filter((d) => d != null);
const zelle = (w, d) => w.blocks.flatMap((b) => b.pers.map((p) => p.perDay[d])).find((z) => z && z.gemeldet === ANNA);
const senden = (w, am = ENVOI) => kopieStempeln(w, [ANNA], am);

describe("B8 · 558 ① — rien n'existe pour le Mitarbeiter avant « Plan senden »", () => {
  it("semaine en cours, jamais envoyée : aucune Schicht pour lui", () => {
    expect(annaTage(sicht(LAUFEND(), {}))).toEqual([]);
  });

  it("envoyée : ses Schichten existent, confirmables", () => {
    const w = senden(LAUFEND());
    const s = sicht(w, wa(w));
    expect(annaTage(s)).toEqual([0, 1, 2]);
    expect(s.nurLesenIds || []).toEqual([]);
  });

  it("Schicht AJOUTÉE après l'envoi, jour à venir : n'existe pas jusqu'au prochain envoi", () => {
    const w = senden(LAUFEND());
    w.blocks[0].pers[0].perDay[4] = { gemeldet: ANNA, funktion: "SAS" };   // vendredi, ajouté après
    expect(annaTage(sicht(w, wa(w)))).toEqual([0, 1, 2]);
    const w2 = senden(w, "2026-11-04T09:00:00.000Z");                        // prochain « Plan senden »
    expect(annaTage(sicht(w2, wa(w2, "2026-11-04T09:00:00.000Z")))).toEqual([0, 1, 2, 4]);
  });

  it("Schicht MODIFIÉE après l'envoi, aujourd'hui : la modification n'existe pas pour lui — il voit ce qu'il a reçu", () => {
    const w = senden(LAUFEND());
    w.blocks[0].pers[0].perDay[2] = { gemeldet: ANNA, funktion: "HIB" };     // mercredi (aujourd'hui), fonction changée
    const s = sicht(w, wa(w));
    expect(zelle(s, 2).funktion).toBe("SAS");
    const w2 = senden(w, "2026-11-04T09:00:00.000Z");
    expect(zelle(sicht(w2, wa(w2, "2026-11-04T09:00:00.000Z")), 2).funktion).toBe("HIB");
  });

  it("le grain est la semaine ET le nom : l'envoi d'un autre homme n'ouvre rien", () => {
    const w = kopieStempeln(LAUFEND(), ["Bernd Beispiel"], ENVOI);
    expect(annaTage(sicht(w, { [wKey(w.tag, "Bernd Beispiel")]: ENVOI }))).toEqual([]);
  });
});

describe("B8 · 558 ② — semaine ENTIÈREMENT passée jamais envoyée", () => {
  it("visible, en lecture seule, jamais bestätigbar", () => {
    const s = sicht(VERGANGEN(), {});
    expect(annaTage(s)).toEqual([0, 1, 2]);
    expect([...(s.nurLesenIds || [])].sort()).toEqual(["19.10-25.10.26_0_0_0", "19.10-25.10.26_0_1_0", "19.10-25.10.26_0_2_0"]);
  });
});
