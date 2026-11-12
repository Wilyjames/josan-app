// ============================================================
//  RENVOI n°7 — LA MARQUE DE RECTIFICATION PASSE PAR LA PORTE DU MODULE.
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE : « RichtigstellungMarke.jsx appelle
//  richtigstellungenMitArchiv(bezug) au lieu de la version sans archives :
//  une rectification ne meurt plus avec l'âge du journal. »
//
//  ÉTAT MESURÉ AVANT. Le composant n'ouvrait que la fenêtre vive : une
//  rectification dont l'entrée d'origine était partie aux ARCHIVES rendait 0,
//  et le Wochenplan réaffichait « AUSFALL · UNBEZAHLT » sans un mot — le
//  défaut n°160 revenait avec l'ÂGE du journal, jamais avec une régression de
//  code.
//
//  CE QUI EST POSÉ. Le fond — les deux sources — était acquis ce matin ; le
//  chemin restait local et pouvait re-diverger en silence. La jointure a
//  désormais UN point d'entrée nommé, `markenHolen`, et deux choses sont
//  épinglées ici :
//    ① il rend EXACTEMENT ce que rend `richtigstellungenMitArchiv` — la
//       lecture partagée est une dépense évitée, pas une règle parallèle ;
//    ② quand la lecture partagée ÉCHOUE, il ne rend plus `[]` en silence : il
//       jette ses caches et redemande la paire à la porte du module. Un
//       tableau vide était indistinguable d'un journal sans rectification —
//       c'est-à-dire le n°160 sous un troisième visage.
//
//  Choix secondaire, tranché ici au plus prudent et dit : `markenHolen` reste
//  le chemin NORMAL parce que `richtigstellungenMitArchiv` rouvre SES DEUX
//  lectures à chaque appel (lib/verlauf.js l.241-245) — quinze panneaux de
//  jour feraient trente requêtes KV pour deux listes identiques, la dépense
//  que l'en-tête du composant interdit. L'égalité ① est ce qui rend ce choix
//  sans conséquence, et elle est mesurée.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const ZUSTAND = vi.hoisted(() => ({ listeFaellt: false, notausgang: 0 }));

vi.mock("../../lib/verlauf.js", async (echtLaden) => {
  const echt = await echtLaden();
  return {
    ...echt,
    verlaufListe: (...a) => (ZUSTAND.listeFaellt
      ? Promise.reject(new Error("KV nicht erreichbar"))
      : echt.verlaufListe(...a)),
    // La porte du module garde sa vraie implémentation ; on compte seulement
    // combien de fois la marque est obligée d'y recourir.
    richtigstellungenMitArchiv: (...a) => {
      ZUSTAND.notausgang += 1;
      return echt.richtigstellungenMitArchiv(...a);
    },
  };
});

const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY, richtigstellungenMitArchiv } =
  await import("../../lib/verlauf.js");
const { markenHolen } = await import("../RichtigstellungMarke.jsx");

const BEZUG = { weekTag: "KW33", bi: 0, tag: 1 };
const QUELLE = {
  id: "q1", ts: "2026-08-10T08:00:00.000Z", aktion: "status_gesetzt",
  akteur: "Dispo", domaene: "plan",
  ref: { ...BEZUG, baustelle: "P-Bank" },
  vorher: "Erfolgreich", nachher: "Ausfallschicht unbezahlt",
};
const RICHTIG = {
  id: "r1", ts: "2026-08-11T08:00:00.000Z", aktion: "eintrag_richtiggestellt",
  akteur: "Einsatzleitung", domaene: "plan",
  ref: { korrigiert: "q1" }, grund: "die Schicht war NICHT ausgefallen",
};

// L'état exact du défaut : l'origine a quitté la fenêtre vive et dort aux
// archives ; la rectification, plus récente, y est encore.
const alterung = async () => {
  await sSet(EVENTLOG_ARCHIV_KEY, [QUELLE]);
  await sSet(EVENTLOG_KEY, [RICHTIG]);
};

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  ZUSTAND.listeFaellt = false;
  ZUSTAND.notausgang = 0;
});

describe("Renvoi n°7 · la marque et l'âge du journal", () => {
  it("① l'origine aux archives : la marque trouve encore sa rectification", async () => {
    await alterung();
    const treffer = await markenHolen(BEZUG);
    expect(treffer.length, "la marque rendait 0 et l'écran réaffichait la valeur démentie")
      .toBe(1);
    expect(treffer[0].grund).toBe("die Schicht war NICHT ausgefallen");
    expect(treffer[0].nachher, "l'écart démenti est nommé").toBe("Ausfallschicht unbezahlt");
  });

  it("② le chemin partagé rend EXACTEMENT ce que rend la porte du module", async () => {
    await alterung();
    const parLaMarque = await markenHolen(BEZUG);
    // …et il n'a PAS payé les deux lectures de la porte pour y arriver :
    // c'est toute la raison du chemin partagé. (Mesuré AVANT l'appel de
    // référence ci-dessous, qui passe évidemment par la porte, lui.)
    expect(ZUSTAND.notausgang, "la marque rouvre les deux lectures par panneau").toBe(0);
    const parLaPorte = await richtigstellungenMitArchiv(BEZUG);
    expect(parLaMarque).toEqual(parLaPorte);
  });

  it("③ un bezug sans correspondance ne montre rien — pas de faux signal", async () => {
    await alterung();
    expect(await markenHolen({ weekTag: "KW34", bi: 0, tag: 1 })).toEqual([]);
    expect(await markenHolen({})).toEqual([]);
  });

  it("④ la lecture partagée qui ÉCHOUE ne rend plus [] en silence", async () => {
    await alterung();
    ZUSTAND.listeFaellt = true;
    const treffer = await markenHolen(BEZUG);
    expect(ZUSTAND.notausgang, "la marque a avalé l'échec sans redemander").toBe(1);
    expect(treffer.length, "une lecture ratée effaçait la rectification de l'écran").toBe(1);
    expect(treffer[0].grund).toBe("die Schicht war NICHT ausgefallen");
  });

  it("⑤ après un échec, le cache empoisonné ne reste pas — l'appel suivant guérit", async () => {
    await alterung();
    ZUSTAND.listeFaellt = true;
    await markenHolen(BEZUG);
    ZUSTAND.listeFaellt = false;
    const treffer = await markenHolen(BEZUG);
    expect(treffer.length).toBe(1);
    // La sortie de secours n'a pas servi deux fois : les caches ont bien été
    // jetés, et le chemin normal a repris.
    expect(ZUSTAND.notausgang, "la promesse rejetée restait collée au cache").toBe(1);
  });
});
