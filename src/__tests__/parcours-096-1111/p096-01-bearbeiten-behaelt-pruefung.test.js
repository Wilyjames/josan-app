// ROUGE VOULU : modifier l'échéance d'un document « geprüft » par le crayon ✎ garde l'ancien contrôle (nom + date) — à verdir par la correction dans src/modules/verwaltung/repository.js:841 (ou src/modules/verwaltung/components/VerwaltungBereich.jsx:1375)
// ============================================================
//  PARCOURS 096 · Administrator (master) · Dokumente & Befähigungen · faute P096-01.
//
//  Geste réel : Personal › Dokumente & Befähigungen › Unterlagenkasten d'un
//  Mitarbeiter › document contrôlé « ✓ geprüft » › ✎ › nouvel Ablaufdatum ›
//  Speichern. Vu à l'écran (build local, monde de banc) : la carte garde
//  « ✓ geprüft · <contrôleur> · <date> » — la pièce NEUVE reste sous le cachet
//  de l'ANCIENNE et l'homme reste planifiable sans contrôle.
//
//  La garde S205-2 (repository.js:841) existe, mais elle ne se déclenche que si
//  l'envoi ne porte PAS de `pruefung`. Or le ✎ de l'écran ouvre le formulaire
//  avec `formSetzen({ ...d })` (VerwaltungBereich.jsx:1375) : la pièce telle
//  que listée, `pruefung` comprise. Le contrôle ancien revient donc comme s'il
//  était neuf, `unveraendert` (l.806) garde même sa date, et la garde se tait.
//  Le banc S205-2 (src/__tests__/bugs947/l12/S205-2.test.js) n'envoie jamais
//  `pruefung` à la modification : il ne voit pas le chemin de l'écran.
//
//  Ce banc rejoue EXACTEMENT ce que l'écran envoie : la pièce relue du magasin,
//  étalée, son échéance changée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const leer = { maDokumente: [], dokumentTypen: [{ id: "t1", name: "Aufenthaltstitel", kategorie: "aufenthalt_arbeit", pflicht: true }],
  schulungen: [], kostenPositionen: [], psaArtikel: [], psaBestellungen: [],
  urlaubKonto: {}, urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [] };
const lies = async (id) => (await sGet(VERWALTUNG_KEY, {})).maDokumente.find((x) => x.id === id);

describe("P096-01 · ✎ sur une pièce contrôlée, échéance changée", () => {
  it("la pièce modifiée par l'écran repart à « noch nicht kontrolliert »", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: "t1",
      ausgestelltAm: "2024-01-01", ablaufAm: "2026-11-20" });
    await verwaltungRepository.dokumentSpeichern({ ...(await lies(d.id)),
      pruefung: { status: "geprueft", wer: "Erika Erfunden" } });
    expect((await lies(d.id)).pruefung).toMatchObject({ status: "geprueft" });

    // ce que fait le ✎ : formSetzen({ ...d }) puis Speichern avec la date neuve
    const wieGelistet = await lies(d.id);
    await verwaltungRepository.dokumentSpeichern({ ...wieGelistet, mitarbeiterId: "m1", ablaufAm: "2031-12-31" });

    expect((await lies(d.id)).pruefung,
      "une échéance qui bouge sous l'ancien cachet n'est pas contrôlée (Bloc 9, S205-2)").toBeUndefined();
  });

  it("témoin : corriger la note sans toucher l'échéance garde le contrôle", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-11-20" });
    await verwaltungRepository.dokumentSpeichern({ ...(await lies(d.id)), pruefung: { status: "geprueft", wer: "Erika Erfunden" } });
    await verwaltungRepository.dokumentSpeichern({ ...(await lies(d.id)), mitarbeiterId: "m1", notiz: "Kopie im Ordner" });
    expect((await lies(d.id)).pruefung).toMatchObject({ status: "geprueft", wer: "Erika Erfunden" });
  });
});
