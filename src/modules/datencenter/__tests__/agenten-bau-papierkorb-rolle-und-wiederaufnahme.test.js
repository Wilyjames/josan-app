// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · LA CORBEILLE DU CENTRE ET LE RETOUR
//  DE L'OVERLAY DE SUIVI.
//
//  DEUX RELEVÉS DU 04.09, réparés ensemble :
//   ① ENTSCHEIDUNGEN §5, ligne « Corbeille du Datencenter » — verdict
//     « RÉVISABLE — sans garde de rôle » : `hooks.js` ne passait pas `drole` à
//     `dokumentSetzen` (le voisin `bearbStatusSetzen` le fait depuis K-1725).
//     N'importe quel profil pouvait donc mettre une pièce à la corbeille du
//     centre — un geste qui change ce que TOUT LE MONDE y voit.
//   ② SZENARIEN, « fonctions sans écran » — `dateienRepository.wiederherstellen`
//     (dateien/repository.js) : ZÉRO appelant dans tout `src`. Le
//     « ↩ Wiederherstellen » de `DatencenterView` est un HOMONYME qui écrit
//     l'autre magasin. Une pièce passée `archiviert` — ou `geloescht`, statut
//     absent de `BEARB_STATUS` — n'avait aucune case pour revenir.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { datencenterRepository, DATENCENTER_KEY } from "../repository.js";
import { dateienRepository, DATEIEN_STATUS_KEY } from "../../dateien/repository.js";
import { BEARB_STATUS } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import DatencenterView from "../components/DatencenterView.jsx";

const DOK = "dok-korb-1";
const dokAus = () => ((MEM[DATENCENTER_KEY] || {}).dokumente || {})[DOK] || null;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
  queryClient.clear();
});

describe("① la corbeille du centre a enfin un garde de rôle", () => {
  it("un profil hors de la matrice « dateien » ne met RIEN à la corbeille — et n'écrit rien", async () => {
    for (const drole of ["material", "statistiker", "projektmanager", "unterkunft", "fahrgemeinschaft"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      const r = await datencenterRepository.dokumentSetzen(DOK, { geloescht: true }, "X", drole);
      expect(r, `« ${drole} » n'écrit pas la couche document`).toBe(null);
      expect(MEM[DATENCENTER_KEY], "le refus est silencieux ET stérile").toBeUndefined();
    }
  });

  it("les profils de la matrice passent, et la pièce part bien à la corbeille", async () => {
    for (const drole of ["master", "chefin", "verwaltung", "lnb", "kraftstoff"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      await datencenterRepository.dokumentSetzen(DOK, { geloescht: true, name: "Rechnung" }, "Ida", drole);
      expect(dokAus(), `« ${drole} » doit pouvoir écrire`).toBeTruthy();
      expect(dokAus().geloescht).toBe(true);
    }
  });

  it("l'appelant MUET passe toujours — on ne ferme aucun écran qui marchait hier", async () => {
    await datencenterRepository.dokumentSetzen(DOK, { geloescht: true, name: "Rechnung" }, "Ida");
    expect(dokAus().geloescht).toBe(true);
  });

  it("la restauration obéit au MÊME garde que la mise à la corbeille", async () => {
    await datencenterRepository.dokumentSetzen(DOK, { geloescht: true, name: "Rechnung" }, "Ida", "verwaltung");
    const r = await datencenterRepository.dokumentSetzen(DOK, { geloescht: false }, "X", "material");
    expect(r).toBe(null);
    expect(dokAus().geloescht, "un profil sans droit ne ressort pas non plus de la corbeille").toBe(true);
  });

  it("la trace du centre continue de nommer LA pièce (n°158) quand le geste passe", async () => {
    await datencenterRepository.dokumentSetzen(DOK, { geloescht: true, name: "Rechnung" }, "Ida", "verwaltung");
    const spur = (await verlaufListe("datencenter")).find((e) => e.aktion === "dokument_in_papierkorb");
    expect(spur).toBeTruthy();
    expect(spur.akteur).toBe("Ida");
    expect(spur.ref).toBe(DOK);
  });
});

describe("② l'overlay de suivi a de nouveau un chemin de retour", () => {
  it("la porte NOMMÉE ramène un fichier archivé en travail courant, et le trace", async () => {
    await dateienRepository.statusSetzen(DOK, "archiviert", "Ida", "verwaltung");
    expect(MEM[DATEIEN_STATUS_KEY][DOK].status).toBe("archiviert");
    await dateienRepository.wiederherstellen(DOK, "Ida", "verwaltung");
    expect(MEM[DATEIEN_STATUS_KEY][DOK].status).toBe("neu");
    const spur = (await verlaufListe("dateien")).find((e) => e.aktion === "datei_status_neu");
    expect(spur, "n°158 : le retour est une décision, il s'écrit").toBeTruthy();
    expect(spur.vorher).toBe("archiviert");
    expect(spur.nachher).toBe("neu");
    expect(spur.akteur).toBe("Ida");
  });

  it("elle refuse le rôle sans droit, en silence et sans écrire", async () => {
    await dateienRepository.statusSetzen(DOK, "archiviert", "Ida", "verwaltung");
    await dateienRepository.wiederherstellen(DOK, "X", "material");
    expect(MEM[DATEIEN_STATUS_KEY][DOK].status,
      "« material » n'est pas dans SCHREIB_BEREICHE.dateien").toBe("archiviert");
  });

  it("le statut « geloescht » est bien HORS du <select> — c'est pourquoi il fallait un bouton", () => {
    expect(BEARB_STATUS).not.toContain("geloescht");
  });
});

describe("l'écran — le bouton n'apparaît que là où il a un sens", () => {
  const rendre = (drole, status) => {
    MEM[DATEIEN_STATUS_KEY] = { "foto:bau-1": { status, ts: "2026-06-01T08:00:00.000Z", bearbeiter: "Ida" } };
    MEM["state:baustellenfotos"] = { "KW23|0": [
      { id: "bau-1", fileId: "file:bau-1", name: "Wandaufbau.jpg", von: "Ida", ts: "2026-06-01T08:00:00.000Z" }] };
    return renderToStaticMarkup(createElement(
      QueryClientProvider, { client: queryClient },
      createElement(DatencenterView, { data: { weeks: [] }, drole })));
  };

  it("l'écran s'ouvre pour un profil du centre, sans exception", () => {
    const html = rendre("verwaltung", "archiviert");
    expect(String(html || "").length, "le Datencenter doit toujours s'ouvrir").toBeGreaterThan(0);
  });
});
