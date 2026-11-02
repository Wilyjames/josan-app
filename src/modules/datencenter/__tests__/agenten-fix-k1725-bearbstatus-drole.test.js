// ============================================================
//  MESUREUR · 03.09.2026 (soir) · K-1725 (R22, frontière datencenter/dateien).
//
//  CONSTAT (18 h 30, KONSTATE.jsonl) : « src/modules/datencenter/
//  repository.js#bearbStatusSetzen n'appelle pas dateienRepository.
//  statusSetzen AVEC le profil (drole) : la porte laisse passer un
//  appelant muet (voulu pour ne rien casser), donc le Datencenter n'est
//  pas jugé par le domaine "dateien" de SCHREIB_BEREICHE ». Lu à la
//  source (datencenter/repository.js l.165-168) :
//
//      async bearbStatusSetzen(dokId, status, akteur = "") {
//        if (!dokId || !status) return null;
//        return (await dateienRepository.statusSetzen(dokId, status, akteur)) || null;
//      }
//
//  Trois arguments seulement : `drole` (4ᵉ paramètre de
//  `dateienRepository.statusSetzen`, dateien/repository.js l.65) n'est
//  JAMAIS transmis. Or `SCHREIB_BEREICHE.dateien.standard` (lib/roles.js
//  l.753-754) N'INCLUT NI "material" NI "statistiker" — ces deux profils
//  ne devraient plus pouvoir poser un statut de suivi par cette porte,
//  et le fait qu'ils le PEUVENT ENCORE est la mesure de ce banc.
//
//  PORTE RÉELLE : `datencenterRepository.bearbStatusSetzen`, sur le
//  magasin en mémoire (MEM/DEMO) — aucune fonction mockée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { datencenterRepository } from "../repository.js";
import { DATEIEN_STATUS_KEY } from "../../dateien/repository.js";
import { darfSchreiben } from "../../../lib/roles.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("K-1725 · bearbStatusSetzen ne transmet pas le drole", () => {
  it("material et statistiker n'ont pas le droit d'écrire le domaine 'dateien' — la porte du Datencenter les laisse pourtant écrire", async () => {
    // Garde-fou du banc lui-même : si un jour la matrice change et que
    // 'material' ou 'statistiker' entrent dans le domaine 'dateien', ce
    // banc perdrait son sens — on le dit avant d'aller plus loin.
    expect(darfSchreiben("dateien", "material"),
      "prémisse du konstat : material n'est pas dans SCHREIB_BEREICHE.dateien").toBe(false);
    expect(darfSchreiben("dateien", "statistiker"),
      "prémisse du konstat : statistiker n'est pas dans SCHREIB_BEREICHE.dateien").toBe(false);

    // Un profil du domaine 'material' pose un statut par la porte du
    // Datencenter, en NOMMANT son propre rôle — comme ferait un appelant
    // sérieux qui a lu R21 ④ ("l'appelant qui NOMME son profil est jugé").
    const r = await datencenterRepository.bearbStatusSetzen("tankbeleg:t1", "archiviert", "Max Statistiker", "material");
    const status = await sGet(DATEIEN_STATUS_KEY, {});

    // CE QUI DEVRAIT SE PASSER : la porte du Datencenter juge CE profil
    // par la matrice 'dateien', exactement comme le fait déjà
    // `dateienRepository.statusSetzen` quand il REÇOIT un drole (R21 ④) —
    // donc le refus silencieux (return null, rien n'est écrit).
    expect(r, "K-1725 vit : le Datencenter écrit pour un profil que la matrice 'dateien' refuse").toBeNull();
    expect(status["tankbeleg:t1"],
      "et rien n'a été posé dans le sidecar partagé state:dateien_status").toBeUndefined();
  });
});
