// ============================================================
//  BUGS-947 · train 4, colonne PRÜFSTAND — UN APPEL D'AUDIT SOUS CONDITION SE
//  LIT COMME UN AUDIT, ET N'EN EST UN QUE CE JOUR-LÀ.
//
//  D'OÙ VIENT CE BANC. BEWEIS-BANC-2026-12-15.jsonl:57, geste
//  `2026-12-15|projektmanager|aushang|B08#woche3`, cinq passages :
//  « aucune entrée au journal » sur `anschlaegeRepository.erstellen`.
//
//  ET LE CONTRÔLE AUDIT DU GATE SWEEP ÉTAIT VERT — à juste titre pour ce
//  qu'il regarde : le corps de la porte contient bien un `logEreignis`. Mais
//  le seul qu'il contenait était celui de la RÉTENTION, sous
//  `if (verdraengt.length)` : il ne partait que le jour où la liste déborde
//  (MAX = 200). Publier un Aushang — un acte qui réclame une
//  Lesebestätigung à TOUTE la maison — ne laissait aucune trace au Verlauf.
//
//  CE BANC TIENT LES DEUX BOUTS : la ligne part à chaque publication VRAIE,
//  et elle ne part PAS pour un rejeu reconnu, ni pour une saisie vide
//  refusée. Un journal qui compte deux fois un geste unique ment autant qu'un
//  journal muet.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";

const journal = [];
vi.mock("../../../lib/verlauf.js", async (echt) => {
  const vrai = await echt();
  return { ...vrai, logEreignis: async (e) => { journal.push(e); } };
});

const { anschlaegeRepository } = await import("../../../modules/anschlaege/repository.js");

const VON = { von: "W. Nya", vonRolle: "chefin" };
const publier = (opt = {}) => anschlaegeRepository.erstellen({
  titel: "Sicherheitsschuhe Pflicht", text: "Ab Montag auf allen Baustellen.",
  zielgruppe: "alle", ...VON, ...opt });

const erstellt = () => journal.filter((e) => e && e.aktion === "anschlag_erstellt");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  journal.length = 0;
});

describe("train 4 · Prüfstand — publier un Aushang écrit au journal", () => {
  it("LE DÉFAUT MESURÉ : une publication laisse UNE ligne au Verlauf", async () => {
    const r = await publier({ clientRequestId: "r-1" });
    expect(r.anschlag, "l'annonce est bien née").toBeTruthy();
    expect(erstellt(), "le geste le plus bruyant de la maison était muet").toHaveLength(1);
  });

  it("la ligne nomme l'acte : l'annonce, son auteur, sa cible", async () => {
    const r = await publier({ clientRequestId: "r-2" });
    const e = erstellt()[0];
    expect(e.domaene).toBe("anschlaege");
    expect(e.ref, "la ligne désigne CETTE annonce").toBe(r.anschlag.id);
    expect(e.akteur).toBe("W. Nya");
    expect(e.rolle).toBe("chefin");
    expect(e.details.zielgruppe).toBe("alle");
    expect(e.details.titel).toBe("Sicherheitsschuhe Pflicht");
  });

  it("un rejeu RECONNU À LA CLEF ne journalise pas une seconde fois", async () => {
    await publier({ clientRequestId: "r-3" });
    const b = await publier({ clientRequestId: "r-3" });
    expect(b.wiederholung).toBe(true);
    expect(erstellt(), "un geste unique, une ligne").toHaveLength(1);
  });

  it("un rejeu reconnu AU CONTENU non plus", async () => {
    await publier();
    const b = await publier();
    expect(b.wiederholung).toBe(true);
    expect(erstellt()).toHaveLength(1);
  });

  it("deux publications DÉLIBÉRÉES font bien deux lignes", async () => {
    await publier({ clientRequestId: "r-a" });
    await publier({ clientRequestId: "r-b", titel: "Zweiter Aushang" });
    expect(erstellt()).toHaveLength(2);
  });

  it("une saisie VIDE est refusée, et ne s'écrit pas au journal", async () => {
    const r = await anschlaegeRepository.erstellen({
      titel: "", text: "", zielgruppe: "alle", ...VON });
    expect(r.leer).toBe(true);
    expect(erstellt(), "un refus n'est pas un acte").toHaveLength(0);
  });

  it("un rôle sans droit est refusé AVANT toute ligne de journal", async () => {
    // Le rôle est pris à la matrice, pas supposé : `mitarbeiter` écrit des
    // Aushänge dans cette maison, et l'avoir cru refusé aurait fait dire à ce
    // banc une règle de droit qui n'existe pas. `statistiker` est celui que le
    // Gate Sweep joue en « falscher Akteur » sur ce domaine.
    await expect(publier({ vonRolle: "statistiker", clientRequestId: "r-x" }))
      .rejects.toThrow(/keine Aushänge verwalten/);
    expect(erstellt(), "un refus n'est pas un acte").toHaveLength(0);
  });
});
