// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · « LE SUIVI QUI SURVIVAIT À SA PIÈCE ».
//
//  AUDIT SZENARIEN, table « fonctions sans écran », ligne
//  `dateienRepository.statusEntfernen` (repository.js) : AUCUN appelant
//  applicatif. Son propre commentaire l'annonçait — « cette porte reste utile
//  aux AUTRES chemins par lesquels un fichier s'en va — le Postfach, une
//  suppression à la pièce — qui n'avaient, eux non plus, rien à appeler ».
//  EFFET MESURÉ ET NOMMÉ PAR L'AUDIT : le 🗑 du Baustellen-Postfach laissait
//  « bearbeitet · <nom> » dans `state:dateien_status` pour une photo qui
//  n'existe plus — un suivi de traitement sans pièce, compté par le badge du
//  Datencenter, pour un fichier que plus personne ne peut ouvrir.
//
//  Ce banc ne réécrit rien de ce que `agenten-fix-k1727-status-entfernen`
//  prouve déjà (la porte elle-même) : il mesure l'APPEL qui manquait.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  dateienRepository, DATEIEN_STATUS_KEY, BAUSTELLENFOTOS_KEY,
} from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const KEY = "KW23|0";
const FOTO = { id: "foto-1", fileId: "file:foto-1", name: "Wandaufbau.jpg",
  von: "Ida", ts: "2026-06-01T08:00:00.000Z" };

const status = () => MEM[DATEIEN_STATUS_KEY] || {};

async function postfachMitFoto() {
  MEM[BAUSTELLENFOTOS_KEY] = { [KEY]: [FOTO] };
  // Le suivi tel que le Datencenter le pose — sur les DEUX adresses qui
  // circulent pour la même photo (l'id nu et le `foto:<id>`).
  await dateienRepository.statusSetzen(FOTO.id, "bearbeitet", "Julia Frank", "verwaltung");
  await dateienRepository.statusSetzen("foto:" + FOTO.id, "bearbeitet", "Julia Frank", "verwaltung");
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("le défaut mesuré, puis sa réparation", () => {
  it("retirer la photo emporte AUSSI son suivi — sur les deux adresses", async () => {
    await postfachMitFoto();
    expect(Object.keys(status()).sort(), "l'état de départ est bien celui de l'audit")
      .toEqual(["foto-1", "foto:foto-1"]);

    await dateienRepository.fotoLoeschen(KEY, FOTO.id, "Julia Frank", "einsatzleiter", "Falsches Foto");

    expect(MEM[BAUSTELLENFOTOS_KEY][KEY], "la photo quitte le dossier").toHaveLength(0);
    expect(status()["foto-1"], "« bearbeitet · Julia Frank » ne survit plus à la pièce").toBeUndefined();
    expect(status()["foto:foto-1"]).toBeUndefined();
  });

  it("le suivi d'une AUTRE photo n'est pas emporté au passage", async () => {
    await postfachMitFoto();
    MEM[BAUSTELLENFOTOS_KEY][KEY].push({ id: "foto-2", fileId: "file:foto-2", name: "Zweite.jpg" });
    await dateienRepository.statusSetzen("foto:foto-2", "in_bearbeitung", "Julia Frank", "verwaltung");

    await dateienRepository.fotoLoeschen(KEY, FOTO.id, "Julia Frank", "einsatzleiter", "Falsches Foto");
    expect(status()["foto:foto-2"], "on ne balaie que ce qui part").toBeTruthy();
    expect(status()["foto:foto-2"].status).toBe("in_bearbeitung");
  });

  it("le balayage porte son auteur et son motif au Verlauf (n°158)", async () => {
    await postfachMitFoto();
    await dateienRepository.fotoLoeschen(KEY, FOTO.id, "Julia Frank", "einsatzleiter", "Falsches Foto");
    const spur = (await verlaufListe("dateien")).find((e) => e.aktion === "datei_status_entfernt");
    expect(spur, "un suivi qui disparaît est une décision, pas un détail").toBeTruthy();
    expect(spur.akteur).toBe("Julia Frank");
    // `statusEntfernen` porte son motif dans `details` (forme existante, que
    // le banc `agenten-fix-k1727-status-entfernen` fixe déjà) : on lit là où
    // la porte écrit, on ne la fait pas changer de forme pour un banc.
    expect(String((spur.details || {}).grund || "")).toContain("Postfach");
    expect(spur.nachher).toBe(null);
  });

  it("un rôle sans droit ne supprime rien — ni la photo, ni son suivi", async () => {
    await postfachMitFoto();
    await dateienRepository.fotoLoeschen(KEY, FOTO.id, "X", "material");
    expect(MEM[BAUSTELLENFOTOS_KEY][KEY], "R21 ④ — la matrice, pas un mode d'affichage").toHaveLength(1);
    expect(status()["foto-1"], "un refus n'écrit rien du tout").toBeTruthy();
  });

  it("une photo qui n'existe pas ne déclenche aucun balayage (idempotence conservée)", async () => {
    await postfachMitFoto();
    const avant = JSON.stringify(status());
    await dateienRepository.fotoLoeschen(KEY, "gibt-es-nicht", "Julia Frank", "einsatzleiter");
    expect(JSON.stringify(status()), "rien n'a été retiré ⇒ rien n'est écrit").toBe(avant);
  });

  it("un second retrait de la même photo ne rougit pas et n'écrit pas deux fois", async () => {
    await postfachMitFoto();
    await dateienRepository.fotoLoeschen(KEY, FOTO.id, "Julia Frank", "einsatzleiter", "Falsches Foto");
    await dateienRepository.fotoLoeschen(KEY, FOTO.id, "Julia Frank", "einsatzleiter", "Falsches Foto");
    const spuren = (await verlaufListe("dateien")).filter((e) => e.aktion === "datei_status_entfernt");
    expect(spuren, "Q20 : un no-op n'est pas un acte").toHaveLength(1);
  });
});
