// rev-erfahrung D2 (TRANCHÉ) — « Archiv laden » hors ligne.
// ① une lecture complète revenue sans Verlauf (hors ligne) ne remplace pas la
//   lecture étroite réussie : les leçons et sources restent à l'écran ;
// ② la carte dit l'échec et rend le bouton (« Erneut versuchen ») au lieu de
//   « Archiv wird geladen … » figé. Monde inventé.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { archivLadeStand } from "../../modules/erfahrung/archivStand.js";
import { ErfahrungKarte } from "../../modules/erfahrung/components/ErfahrungAbschnitt.jsx";

const schmal = { lehren: [{ id: "l1" }], verlauf: [{ id: "v1" }], dokumente: null, lnState: null, archiv: "nicht_geladen" };
const vollKaputt = { lehren: null, verlauf: null, dokumente: null, lnState: null };
const vollGut = { lehren: [{ id: "l1" }], verlauf: [{ id: "v1" }, { id: "alt" }], dokumente: null, lnState: null };

describe("rev-erfahrung D2 — l'état de la lecture de l'archive", () => {
  it("avant le clic : lecture étroite, rien ne charge", () => {
    expect(archivLadeStand({ archivAn: false, voll: {}, schmalDaten: schmal })).toEqual({ daten: schmal, laedt: false, fehlgeschlagen: false });
  });
  it("clic, lecture en cours : on garde l'étroite et on dit « lädt »", () => {
    expect(archivLadeStand({ archivAn: true, voll: { isFetching: true }, schmalDaten: schmal })).toEqual({ daten: schmal, laedt: true, fehlgeschlagen: false });
  });
  it("hors ligne : la lecture complète échouée NE remplace PAS l'étroite, et l'échec se dit", () => {
    const r = archivLadeStand({ archivAn: true, voll: { data: vollKaputt, isFetching: false }, schmalDaten: schmal });
    expect(r.daten).toBe(schmal);
    expect(r).toMatchObject({ laedt: false, fehlgeschlagen: true });
    expect(archivLadeStand({ archivAn: true, voll: { data: vollKaputt, isFetching: true }, schmalDaten: schmal }))
      .toMatchObject({ daten: schmal, laedt: true, fehlgeschlagen: false });
    expect(archivLadeStand({ archivAn: true, voll: { isError: true }, schmalDaten: schmal }))
      .toMatchObject({ daten: schmal, laedt: false, fehlgeschlagen: true });
  });
  it("lecture complète réussie : elle gagne ; hôte « sofort » sans étroite : inchangé", () => {
    expect(archivLadeStand({ archivAn: true, voll: { data: vollGut }, schmalDaten: schmal })).toEqual({ daten: vollGut, laedt: false, fehlgeschlagen: false });
    expect(archivLadeStand({ archivAn: true, voll: { data: vollKaputt }, schmalDaten: null }).daten).toBe(vollKaputt);
  });
  it("la carte dit l'échec et rend le bouton actif", () => {
    const welt = { bereich: "unterkunft", kontext: { baustelle: "Musterstadt Nord" }, gelesen: true, statistik: null,
      verlauf: [], quellenKandidaten: [], lehren: { treffen: [], unklar: [], geschlossen: [] }, archiv: "nicht_geladen" };
    for (const kompakt of [false, true]) {
      const html = renderToStaticMarkup(createElement(ErfahrungKarte, { erfahrung: welt, onArchivLaden: () => {}, archivFehler: true, kompakt }));
      const knopf = (html.match(/<button[^>]*data-archiv-laden="1"[^>]*>[^<]*/) || [""])[0];
      expect(html).toContain("keine Verbindung?");
      expect(html).not.toContain("Archiv wird geladen");
      expect(knopf).not.toMatch(/disabled/);
      expect(knopf).toContain("Erneut versuchen");
    }
  });
});
