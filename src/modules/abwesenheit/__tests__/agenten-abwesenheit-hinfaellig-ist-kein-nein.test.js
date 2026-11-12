// ============================================================
//  RENVOI n°14 — « HINFÄLLIG » N'EST PAS « ABGELEHNT ».
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE : chaque état de la file des libérations
//  s'affiche sous SON mot.
//
//  CE QUI ÉTAIT MESURÉ. La file de l'Einsatzleitung (`urlaubFreigaben`) porte
//  TROIS issues depuis le 02.09 : `freigegeben`, `abgelehnt`, et `hinfaellig`
//  — cette dernière posée par `urlaubStornieren` (verwaltung/repository.js
//  l.827-833) quand le congé lui-même est annulé : la question a cessé de se
//  poser, personne n'a refusé quoi que ce soit. L'écran, lui, tenait un
//  ternaire à DEUX issues (AbwesenheitenView.jsx l.154) : tout ce qui n'était
//  pas `freigegeben` sortait sous la croix et le mot `abgelehnt`.
//
//  Le congé d'Anna Meier approuvé le 12.08, la libération demandée, puis le
//  congé storné : l'écran affichait « ✕ Anna Meier · 12.08. — abgelehnt ·
//  <qui a stornié> · „Urlaub storniert — keine Freigabe mehr nötig“ ». Un
//  refus de l'Einsatzleitung qui n'a jamais eu lieu, attribué à quelqu'un qui
//  n'a rien refusé, et lisible par le Mitarbeiter concerné. Le journal, lui,
//  disait la vérité — c'est l'écran seul qui mentait.
//
//  Ce banc mesure les DEUX bouts : le dépôt qui pose l'état, et le mot que
//  l'écran lui donne.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { FREIGABE_WORT, FREIGABE_ZEICHEN } from "../logic.js";

const ANTRAG = "a-urlaub-1";
const MA = "ma-anna";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("Renvoi n°14 · l'état « hinfaellig » porte son propre mot", () => {
  it("① les trois issues de la file ont chacune un mot et un signe", () => {
    expect(FREIGABE_WORT.freigegeben).toBe("freigegeben");
    expect(FREIGABE_WORT.abgelehnt).toBe("abgelehnt");
    expect(FREIGABE_WORT.hinfaellig, "l'état annulé sortait sous le mot du refus")
      .toBe("hinfällig");
    // Le signe compte autant que le mot : la croix EST la marque du refus.
    expect(FREIGABE_ZEICHEN.freigegeben).toBe("✓");
    expect(FREIGABE_ZEICHEN.abgelehnt).toBe("✕");
    expect(FREIGABE_ZEICHEN.hinfaellig, "une question caduque n'est pas un refus")
      .not.toBe(FREIGABE_ZEICHEN.abgelehnt);
  });

  it("② un état inconnu ne se déguise PAS en refus", () => {
    // Lecture prudente d'un choix secondaire : le jour où le dépôt posera un
    // quatrième état, l'écran doit dire qu'il ne sait pas — pas dire « non ».
    expect(FREIGABE_WORT.irgendwas, "un état neuf hérite du mot du refus")
      .toBeUndefined();
    expect(FREIGABE_ZEICHEN.irgendwas).toBeUndefined();
  });

  it("③ le dépôt : un congé storné rend sa libération CADUQUE, pas refusée", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: ANTRAG, von: "2026-08-12", bis: "2026-08-14",
      akteur: "Verwaltung",
    });
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: ANTRAG, maId: MA, maName: "Anna Meier",
      von: "2026-08-12", bis: "2026-08-14", schichten: [{ datum: "2026-08-12" }],
    });
    expect((await verwaltungRepository.einsatzFreigaben())[0].status).toBe("offen");

    await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: ANTRAG, akteur: "Büro", grund: "Banc: geprüfte Löschung" });
    const f = (await verwaltungRepository.einsatzFreigaben())[0];
    expect(f.status, "la demande orpheline survivait « offen »").toBe("hinfaellig");

    // ET LE MOT QUE L'ÉCRAN LUI DONNE — c'est là que vivait le défaut.
    expect(FREIGABE_WORT[f.status], "l'écran annonçait un refus qui n'a pas eu lieu")
      .toBe("hinfällig");
    expect(FREIGABE_ZEICHEN[f.status]).not.toBe("✕");
  });

  it("④ un VRAI refus garde son mot et sa croix — la règle n'efface rien", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: ANTRAG, von: "2026-08-12", bis: "2026-08-14",
      akteur: "Verwaltung",
    });
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: ANTRAG, maId: MA, maName: "Anna Meier",
      von: "2026-08-12", bis: "2026-08-14", schichten: [],
    });
    const neu = await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: ANTRAG, status: "abgelehnt", grund: "Baustelle hält nicht ohne ihn",
      akteur: "Einsatzleitung",
    });
    expect(neu.status).toBe("abgelehnt");
    expect(FREIGABE_WORT[neu.status]).toBe("abgelehnt");
    expect(FREIGABE_ZEICHEN[neu.status]).toBe("✕");
  });
});
