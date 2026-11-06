// ============================================================
//  E3 · BANC KETTE — LES DEUX PORTES DU DOSSIER, PAR LE VRAI CODE.
//  Update 11 du concept ; Wortlaut 219 ; clause 232 (les onze contrôles) ;
//  clause 237 (un Nachweis par Baustelle).
//
//  CE BANC N'IMITE RIEN. Il pousse `lnDossierRepository` — la porte de
//  production — sur le magasin de la démo (`MEM`), relit le journal avec
//  le lecteur RÉEL de l'écran Verlauf (`verlaufListe`), et relit les
//  cloches par le repository des notifications. Un banc n'est pas un
//  navigateur : il ne dit jamais « PASS » pour ce qu'il n'a pas mesuré.
//
//  LA RECETTE DU CONCEPT, LIGNE PAR LIGNE :
//   ① « états ajoutés … reconnus par REPOSITORIES … avant d'être écrits » —
//      le repository les connaît, et il REFUSE ceux qu'il ne connaît pas.
//   ② « anciens LN et clés `week.tag|bi|d` consultables » — la porte écrit
//      dans `state:ln` sans toucher un seul champ v1.
//   ③ « contrôle, refus, acceptation par les GARDES et le JOURNAL
//      existants » — `logEreignis`, `notificationsRepository`.
//   ④ Clause 232 · MISSING REASON — archiver sans motif refuse, et la
//      reprise sans motif refuse.
//   ⑤ Clause 232 · CLOSED MONTH — un mois clos refuse.
//   ⑥ Clause 232 · DOUBLE CLICK / IDEMPOTENCE — le second clic ne réécrit
//      rien et ne sonne pas deux fois.
//   ⑦ Clause 232 · RÜCKWEG — ce que la porte pose, sa sœur le reprend, avec
//      motif, et la cloche part avec.
//   ⑧ « rejet de KW 39 ne rejette pas KW 40 » — deux clés, deux destins.
//
//  MONDE INVENTÉ, aucune donnée personnelle : deux clés de Kasten au format
//  v1 exact, un acteur nommé « Probe Pruefer ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { aktionLabel } from "../../verlauf/aktionen.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import {
  lnDossierRepository, LN_DOSSIER_KEY, SCHREIBBARE_PHASEN,
  PHASE_OHNE_GRUND, PHASE_NICHT_GESETZT, PHASE_OHNE_SCHLUESSEL,
} from "../dossierRepository.js";
import { dossierStatusVonRec, statusBekannt, LN_STATUS_NEU } from "../dossier.js";

// Deux semaines, deux chantiers : KW 39 et KW 40 du concept.
const KW39 = "21.09-27.09.26|0|1";
const KW40 = "28.09-04.10.26|0|1";
const AKTEUR = { akteur: "Probe Pruefer", rolle: "lnb" };
// Le destinataire, tel que la livraison le lit (`wirdGeliefert`) : une cloche
// se relit CHEZ QUELQU'UN, jamais dans le vide. Sans ce « qui », la liste
// rend zéro et le banc conclurait qu'aucune cloche n'est partie — un faux
// rouge, jumeau du faux vert.
const WER_LNB = { art: "dispo", drole: "lnb" };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  vi.restoreAllMocks();
});

const spuren = () => verlaufListe("ln");
const rec = async (k) => (await sGet(LN_DOSSIER_KEY, {}))[k] || null;

describe("E3 KETTE ① · le repository CONNAÎT les quatre états neufs", () => {
  it("le socle tient : rien n'est écrit, le magasin est vide", async () => {
    expect(await sGet(LN_DOSSIER_KEY, {})).toEqual({});
    expect(await spuren()).toHaveLength(0);
  });

  it("les quatre phases écrivables sont exactement les quatre états neufs", () => {
    expect(SCHREIBBARE_PHASEN).toEqual(LN_STATUS_NEU);
    for (const p of SCHREIBBARE_PHASEN) expect(statusBekannt(p)).toBe(true);
  });

  it("une phase INCONNUE est refusée, et le refus la NOMME", async () => {
    await expect(lnDossierRepository.phaseSetzen({
      key: KW39, phase: "aus_der_zukunft", ...AKTEUR,
    })).rejects.toThrow(/aus_der_zukunft/);
    expect(await rec(KW39)).toBe(null);
  });

  it("une phase qui a DÉJÀ sa propre porte (akzeptiert) est refusée ici : pas deux vérités", async () => {
    await expect(lnDossierRepository.phaseSetzen({
      key: KW39, phase: "akzeptiert", ...AKTEUR,
    })).rejects.toThrow(/Unbekannte Phase/);
  });

  it("sans clé, la porte refuse en le disant", async () => {
    await expect(lnDossierRepository.phaseSetzen({ phase: "entwurf", ...AKTEUR }))
      .rejects.toThrow(PHASE_OHNE_SCHLUESSEL);
  });
});

describe("E3 KETTE ② · poser une phase — sans rien casser du rec v1", () => {
  it("un brouillon s'écrit, et le dossier le lit comme « entwurf »", async () => {
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR });
    const r = await rec(KW39);
    expect(r.phase).toBe("entwurf");
    expect(r.phaseVon).toBe("Probe Pruefer");
    expect(dossierStatusVonRec(r)).toBe("entwurf");
  });

  it("LES CHAMPS v1 SURVIVENT : st, fileId, motiv, le compteur des refus", async () => {
    await sSet(LN_DOSSIER_KEY, { [KW39]: { st: "abgelehnt", fileId: "f-1",
      fname: "probe.pdf", motiv: "unleserlich", anzahlAblehnungen: 2, wer: "Probe Sakra" } });
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "in_korrektur",
      grund: "Rückgabe an den Sakra", frist: "2026-10-07", ...AKTEUR });
    const r = await rec(KW39);
    expect(r.st).toBe("abgelehnt");
    expect(r.fileId).toBe("f-1");
    expect(r.fname).toBe("probe.pdf");
    expect(r.motiv).toBe("unleserlich");
    expect(r.anzahlAblehnungen).toBe(2);
    expect(r.wer).toBe("Probe Sakra");
    expect(r.phase).toBe("in_korrektur");
    expect(r.korrekturFrist).toBe("2026-10-07");
  });

  it("un chemin non prévu refuse EN DISANT lequel — l'entwurf ne suit pas un refus", async () => {
    await sSet(LN_DOSSIER_KEY, { [KW39]: { st: "abgelehnt" } });
    await expect(lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR }))
      .rejects.toThrow(/Kein Schritt/);
  });
});

describe("E3 KETTE ③ · le journal et la cloche — les gardes EXISTANTS", () => {
  it("poser une phase laisse UNE ligne au journal, avec avant, après et l'acteur", async () => {
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR });
    const v = await spuren();
    expect(v).toHaveLength(1);
    expect(v[0].domaene).toBe("ln");
    expect(v[0].aktion).toBe("ln_phase_gesetzt");
    expect(v[0].akteur).toBe("Probe Pruefer");
    expect(v[0].vorher).toBe("—");
    expect(v[0].nachher).toBe("entwurf");
  });

  it("k1676 : le code d'action a son libellé — le journal ne parle pas en identifiants", () => {
    expect(aktionLabel("ln_phase_gesetzt")).toBe("Phase des Leistungsnachweises gesetzt");
    expect(aktionLabel("ln_phase_zurueck")).toBe("Phase des Leistungsnachweises zurückgenommen");
    // Le repli brut aurait rendu « ln phase gesetzt » : hors de tt(), donc
    // allemand bricolé pour cinq langues sur six.
    expect(aktionLabel("ln_phase_gesetzt")).not.toContain("ln phase");
  });

  it("la porte DÉCIDE, donc elle sonne — et son identifiant est stable", async () => {
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR });
    const alle = await notificationsRepository.list(WER_LNB);
    const meine = alle.filter((n) => n && n.id === `ln-phase:${KW39}`);
    expect(meine).toHaveLength(1);
    expect(meine[0].an).toBe("dispo:lnb");
    expect(meine[0].ziel.unteransicht).toBe("dossier");
    expect(meine[0].ziel.lnKey).toBe(KW39);
  });

  it("une cloche muette n'annule pas la pose (Wortlaut 2018)", async () => {
    vi.spyOn(notificationsRepository, "sende").mockRejectedValue(new Error("Funkloch"));
    await lnDossierRepository.phaseSetzen({ key: KW40, phase: "entwurf", ...AKTEUR });
    expect((await rec(KW40)).phase).toBe("entwurf");
  });
});

describe("E3 KETTE ④ · MISSING REASON — ce qui ferme exige son motif", () => {
  it("archiver SANS motif refuse, et rien n'est écrit", async () => {
    await sSet(LN_DOSSIER_KEY, { [KW39]: { st: "geprueft", fileId: "f-1" } });
    await expect(lnDossierRepository.phaseSetzen({ key: KW39, phase: "archiviert", ...AKTEUR }))
      .rejects.toThrow(PHASE_OHNE_GRUND);
    expect((await rec(KW39)).phase).toBeUndefined();
    expect(await spuren()).toHaveLength(0);
  });

  it("archiver AVEC motif passe, et le motif entre au journal", async () => {
    await sSet(LN_DOSSIER_KEY, { [KW39]: { st: "geprueft", fileId: "f-1" } });
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "archiviert",
      grund: "Rechnung bezahlt, Vorgang geschlossen", ...AKTEUR });
    const v = await spuren();
    expect(v[0].grund).toBe("Rechnung bezahlt, Vorgang geschlossen");
    expect(v[0].vorher).toBe("akzeptiert");
    expect(v[0].nachher).toBe("archiviert");
  });

  it("un brouillon, lui, ne doit aucun motif — tout refuser serait un mur", async () => {
    await lnDossierRepository.phaseSetzen({ key: KW40, phase: "entwurf", ...AKTEUR });
    expect((await rec(KW40)).phase).toBe("entwurf");
  });
});

describe("E3 KETTE ⑤ · CLOSED MONTH — un mois clos refuse", () => {
  it("le mois clos ferme la porte, et le refus nomme le mois", async () => {
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR }))
      .rejects.toThrow(/2026-09.*geschlossen/);
    expect(await rec(KW39)).toBe(null);
  });

  it("une clé illisible ne refuse JAMAIS : l'absence de donnée n'est pas une faute", async () => {
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await lnDossierRepository.phaseSetzen({ key: "sonderfall-ohne-datum", phase: "entwurf", ...AKTEUR });
    expect((await rec("sonderfall-ohne-datum")).phase).toBe("entwurf");
  });

  // H3 · 06.11.2026 (contrôle de la prod, décision (b) du coordinateur) : la
  // règle s'inverse — une clôture illisible est traitée comme close, et le
  // refus dit « nicht lesbar », pas « geschlossen ». Rien n'est écrit.
  it("une clôture illisible est traitée comme close — et le refus dit qu'elle était illisible", async () => {
    vi.spyOn(abschlussRepository, "istGeschlossen").mockRejectedValue(new Error("Panne"));
    await expect(lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR })).rejects.toThrow(/nicht lesbar.*wie geschlossen behandelt/);
    expect(await rec(KW39), "rien n'est écrit").toBeFalsy();
  });
});

describe("E3 KETTE ⑥ · DOUBLE CLICK et IDEMPOTENCE", () => {
  it("le second clic ne réécrit rien, ne trace rien, ne sonne pas deux fois", async () => {
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR });
    const ts1 = (await rec(KW39)).phaseTs;
    const zweite = await lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR });
    expect(zweite.unveraendert).toBe(true);
    expect((await rec(KW39)).phaseTs).toBe(ts1);
    expect(await spuren()).toHaveLength(1);
    const alle = await notificationsRepository.list(WER_LNB);
    expect(alle.filter((n) => n && n.id === `ln-phase:${KW39}`)).toHaveLength(1);
  });
});

describe("E3 KETTE ⑦ · RÜCKWEG — ce qui est posé se reprend, avec son motif", () => {
  it("la reprise SANS motif refuse, et la phase reste", async () => {
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR });
    await expect(lnDossierRepository.phaseZuruecknehmen({ key: KW39, ...AKTEUR }))
      .rejects.toThrow(PHASE_OHNE_GRUND);
    expect((await rec(KW39)).phase).toBe("entwurf");
  });

  it("la reprise AVEC motif retire la phase, trace l'avant, et RETIRE la cloche", async () => {
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "entwurf", ...AKTEUR });
    await lnDossierRepository.phaseZuruecknehmen({ key: KW39,
      grund: "Falsche Baustelle gewählt", ...AKTEUR });
    const r = await rec(KW39);
    expect(r.phase).toBeUndefined();
    expect(r.phaseGrund).toBeUndefined();
    // Le journal rend le plus RÉCENT en tête (lecteur réel de l'écran
    // Verlauf) : on nomme les deux lignes sans présumer de leur ordre.
    const v = await spuren();
    expect(v.map((x) => x.aktion).sort())
      .toEqual(["ln_phase_gesetzt", "ln_phase_zurueck"]);
    const zurueck = v.find((x) => x.aktion === "ln_phase_zurueck");
    expect(zurueck.vorher).toBe("entwurf");
    expect(zurueck.grund).toBe("Falsche Baustelle gewählt");
    const alle = await notificationsRepository.list(WER_LNB);
    expect(alle.filter((n) => n && n.id === `ln-phase:${KW39}`)).toHaveLength(0);
  });

  it("reprendre ce qui n'a pas été posé refuse EN LE DISANT, sans rien inventer", async () => {
    await expect(lnDossierRepository.phaseZuruecknehmen({ key: KW39, grund: "egal", ...AKTEUR }))
      .rejects.toThrow(PHASE_NICHT_GESETZT);
  });

  it("la reprise efface aussi le délai de correction qu'elle avait posé", async () => {
    await sSet(LN_DOSSIER_KEY, { [KW39]: { st: "abgelehnt" } });
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "in_korrektur",
      grund: "Rückgabe", frist: "2026-10-07", ...AKTEUR });
    await lnDossierRepository.phaseZuruecknehmen({ key: KW39, grund: "Irrtum", ...AKTEUR });
    const r = await rec(KW39);
    expect(r.korrekturFrist).toBeUndefined();
    expect(r.st).toBe("abgelehnt"); // le rec v1 n'a pas bougé
  });
});

describe("E3 KETTE ⑧ · KW 39 et KW 40 ne se touchent pas", () => {
  it("archiver la KW 39 laisse la KW 40 exactement où elle était", async () => {
    await sSet(LN_DOSSIER_KEY, {
      [KW39]: { st: "geprueft", fileId: "f-39" },
      [KW40]: { st: "hochgeladen", fileId: "f-40" },
    });
    await lnDossierRepository.phaseSetzen({ key: KW39, phase: "archiviert",
      grund: "Vorgang geschlossen", ...AKTEUR });
    expect((await rec(KW39)).phase).toBe("archiviert");
    const vierzig = await rec(KW40);
    expect(vierzig.phase).toBeUndefined();
    expect(vierzig.st).toBe("hochgeladen");
    expect(dossierStatusVonRec(vierzig)).toBe("eingereicht");
  });
});
