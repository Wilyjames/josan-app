// ROUGE VOULU : hors ligne, « speichern » d'une Ist-Zeit ne montre RIEN pendant ~10 s (formulaire fermé, « noch nicht erfasst », aucun toast) : saveIst attend la lecture réseau `abschlussRepository.istGeschlossen` (7,0 s mesurées hors ligne, délai de lecture du magasin) AVANT d'écrire l'état optimiste — à verdir par la correction dans src/legacy/App.jsx (l. 20590 : borner la lecture — `try{zu=!!(mon&&await Promise.race([abschlussRepository.istGeschlossen(mon),new Promise(r=>setTimeout(()=>r(false),800))]));}` — « on ne refuse jamais sur une ignorance », la garde serveur du mois clos reste derrière ; remplacement ligne pour ligne)
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Ist-Zeit hors ligne, 390×844.
//
//  VU À L'ÉCRAN (build local, monde de banc, réseau coupé) : speichern →
//  500 ms, 2 s, 6 s : « Ist-Zeit · noch nicht erfasst », formulaire fermé,
//  aucun message ; vers 12 s la valeur apparaît ; « Ist-Zeit gespeichert »
//  n'arrive qu'au retour du réseau. Rien n'est perdu — mais un salarié sur
//  les voies, sans réseau, croit sa saisie partie et la retape.
//  Mesure isolée (page dev, réseau coupé, session MA) :
//  abschlussRepository.istGeschlossen("2026-11") = 7 019 ms.
//
//  Ici : le VRAI `saveIst` d'App.jsx (extrait de la source et exécuté, motif
//  des bancs k4/*), avec une lecture de clôture qui met 7 s comme hors ligne
//  (horloge simulée) ; on regarde quand l'état optimiste `setIst` arrive.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ICI = dirname(fileURLToPath(import.meta.url));
const APP = readFileSync(join(ICI, "../../legacy/App.jsx"), "utf8");

/** Le corps de `saveIst`, tel qu'App.jsx le porte (de sa déclaration à son `};` final). */
function saveIstQuelle() {
  const a = APP.indexOf("const saveIst=async(e,dd,von,bis)=>{");
  const b = APP.indexOf("\n  const all=useMemo(()=>week?weekEinsaetze(week):[],"   /* transposé (u-app3) : la ligne suivante porte désormais [week,einsatzWeltStand()] (P001-3) */, a);
  expect(a, "saveIst trouvé dans App.jsx").toBeGreaterThan(0);
  expect(b).toBeGreaterThan(a);
  return APP.slice(a, b).replace(/^const saveIst=/, "return ");
}

afterEach(() => { vi.useRealTimers(); });

describe("Parcours 002 · hors ligne, la saisie d'Ist s'affiche tout de suite", () => {
  it("l'état optimiste (setIst) part en moins d'une seconde, même si la lecture de clôture traîne 7 s", async () => {
    vi.useFakeTimers();
    const setIst = vi.fn((f) => (typeof f === "function" ? f({}) : f));
    const umwelt = {
      nurLesen: false, sperrHinweis: () => {}, istRueckfrage: () => null,   /* transposé (u-app3) : P062 a ajouté la question d une Ist improbable ; ici aucune */ istHM: (x) => /^\d{1,2}:\d{2}$/.test(String(x || "")),
      toast: vi.fn(), tt: (x) => x, netMinutes: () => 510, ist: {}, tol: 15, monthKey: () => "2026-10",
      abschlussRepository: { istGeschlossen: () => new Promise((r) => setTimeout(() => r(false), 7000)) },
      frage: async () => null, monthLabel: (m) => m, fmtH: (m) => String(m), lohnKlaerungRepository: { anlegen: async () => {} },
      name: "Parcours Zwei Person", notificationsRepository: { sende: async () => ({ ok: true }) }, schreibFehlerText: (e) => String(e),
      istMeldung: () => ({ neu: true, vorherText: "—", nachherText: "20:00–04:30", abw: null }),
      rueckmeldung: async () => ({ ok: true, wartet: true }), setIst, me: { id: "p002" },
      logEreignis: async () => {}, week: { tag: "26.10-01.11.26" }, isoDay: () => "2026-10-27", WARTET_TEXT: "Noch nicht gesendet",
    };
    const namen = Object.keys(umwelt);
    const saveIst = new Function(...namen, saveIstQuelle())(...namen.map((n) => umwelt[n]));
    const e = { id: "26.10-01.11.26_0_1_2", net: 480, von: "20:00", bis: "04:30", block: 0, tag: 1, baustelle: "P002-BAUSTELLE" };
    const fertig = saveIst(e, new Date(2026, 9, 27), "20:00", "04:30");
    await vi.advanceTimersByTimeAsync(1000);
    expect(setIst, "après 1 s hors ligne, la saisie doit déjà être à l'écran").toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(7000);
    await fertig;
    expect(setIst).toHaveBeenCalledTimes(1);
  });
});
