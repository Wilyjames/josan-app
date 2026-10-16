// ============================================================
//  BUGS-947 / L12 · S205-2 (MEDIUM) — « LE VIEUX GEPRUEFT SURVIVAIT AU
//  DOCUMENT QU'IL AVAIT CONTROLE ».
//
//  `dokumentSpeichern` construit la piece modifiee par
//  `{ ...ohneSensibles(alt), ...felder }`. `pruefung` n'est PAS sensible :
//  elle etait donc reportee telle quelle. Remplacer le fichier (nouveau
//  `dateiId`) ou repousser l'echeance SANS recocher « geprueft » laissait
//  la piece NEUVE sous le controle de l'ANCIENNE — avec le nom du
//  controleur et sa date.
//
//  C'est le Bloc 9 a l'envers. La porte dit elle-meme, trois lignes plus
//  haut (JOSAN-P1-025) : « une date qui bouge sans verification ne
//  documente rien, elle maquille ». Ici c'est le DOCUMENT qui bouge sous
//  la verification. Un BUeP perime remplace par un scan quelconque restait
//  « geprueft » et l'homme restait planifiable.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../../modules/verwaltung/repository.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const leer = { maDokumente: [], dokumentTypen: [{ id: "t1", name: "BÜP", kategorie: "sonstiges" }],
  schulungen: [], kostenPositionen: [], psaArtikel: [], psaBestellungen: [],
  urlaubKonto: {}, urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [] };

/** Une piece deposee PUIS controlee — l'etat de depart de la panne. */
const gelegtUndGeprueft = async () => {
  await sSet(VERWALTUNG_KEY, { ...leer });
  const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: "t1",
    ablaufAm: "2026-12-31", dateiId: "datei-alt", fname: "buep-2024.pdf",
    pruefung: { status: "geprueft", wer: "Sabine Reuter", notiz: "Original gesehen" } });
  expect(d.pruefung).toMatchObject({ status: "geprueft", wer: "Sabine Reuter" });
  return d;
};
const lies = async (id) => {
  const S = await sGet(VERWALTUNG_KEY, {});
  return S.maDokumente.find((x) => x.id === id);
};

describe("S205-2 · un document qui change repart a « nicht kontrolliert »", () => {
  it("un NOUVEAU fichier perime le controle de l'ancien", async () => {
    const d = await gelegtUndGeprueft();
    await verwaltungRepository.dokumentSpeichern({ id: d.id, mitarbeiterId: "m1", typId: "t1",
      ablaufAm: "2026-12-31", dateiId: "datei-neu", fname: "buep-2026.pdf" });
    expect((await lies(d.id)).pruefung,
      "la piece neuve ne herite pas du cachet de l'ancienne").toBeUndefined();
  });

  it("une NOUVELLE echeance aussi", async () => {
    const d = await gelegtUndGeprueft();
    await verwaltungRepository.dokumentSpeichern({ id: d.id, mitarbeiterId: "m1", typId: "t1",
      ablaufAm: "2027-12-31", dateiId: "datei-alt", fname: "buep-2024.pdf" });
    expect((await lies(d.id)).pruefung).toBeUndefined();
  });

  it("…et le retour de la porte le dit au meme titre que le magasin", async () => {
    const d = await gelegtUndGeprueft();
    const neu = await verwaltungRepository.dokumentSpeichern({ id: d.id, mitarbeiterId: "m1",
      typId: "t1", ablaufAm: "2027-12-31", dateiId: "datei-alt" });
    expect(neu.pruefung).toBeUndefined();
  });

  it("un controle NEUF passe normalement — la garde ne mange pas la verification", async () => {
    const d = await gelegtUndGeprueft();
    await verwaltungRepository.dokumentSpeichern({ id: d.id, mitarbeiterId: "m1", typId: "t1",
      ablaufAm: "2027-12-31", dateiId: "datei-neu",
      pruefung: { status: "geprueft", wer: "Vera Klein" } });
    expect((await lies(d.id)).pruefung).toMatchObject({ status: "geprueft", wer: "Vera Klein" });
  });

  it("une modification QUI NE TOUCHE NI LE FICHIER NI L'ECHEANCE garde son controle", async () => {
    const d = await gelegtUndGeprueft();
    await verwaltungRepository.dokumentSpeichern({ id: d.id, mitarbeiterId: "m1", typId: "t1",
      ablaufAm: "2026-12-31", ausgestelltAm: "2024-01-02",
      dateiId: "datei-alt", fname: "buep-2024.pdf" });
    expect((await lies(d.id)).pruefung,
      "corriger la date d'emission n'invalide pas un controle").toMatchObject({ status: "geprueft" });
  });
});
