// ROUGE VOULU : la cloche « Dokument angefordert » reçue par le Mitarbeiter ne nomme pas le document demandé — à verdir par la correction dans src/modules/verwaltung/repository.js:1364-1365
// ============================================================
//  PARCOURS 096 · Administrator (master) · Dokumente · faute P096-03.
//
//  Geste réel : Unterlagenkasten d'un Mitarbeiter › « 📨 Dokument anfordern »
//  sur sa pièce « Aufenthaltstitel und Arbeitserlaubnis » (expire dans un jour)
//  › motif « nochmal » › Anforderung senden. La boîte promet : « Der Mitarbeiter
//  erhält eine wichtige Meldung … das neue Dokument in seiner Personalakte
//  hochzuladen ». Lu en base (state:notifv2) : titel « Dokument angefordert »,
//  text « nochmal » — et sans motif, « Die Verwaltung erwartet ein Dokument ».
//  AUCUN des deux ne dit QUEL document, et la cloche ne porte pas le typId :
//  aucun écran du Mitarbeiter ne peut le retrouver. Un homme qui a quatre
//  Scheine ne sait pas lequel téléverser.
//
//  Cause : repository.js, `dokumentAnfordern`, l.1365-1366 — `typ.name` est lu
//  (l.1357) et ne part que dans la trace (`details.typName`), jamais dans la
//  cloche. Et l'écran du Mitarbeiter (ma-profil/ProfilMaquette.jsx l.437-438)
//  n'affiche QUE `n.text` : la promesse du banc n°483 (« la cloche ne nomme
//  PAS le type … l'écran de l'homme montre laquelle ») n'est tenue nulle part.
//
//  DÉCISION RESPECTÉE (n°483, Art. 9 DSGVO) : un type MÉDICAL n'est jamais
//  nommé dans une cloche. Ce banc ne réclame le nom que pour un type NON
//  médical (titre de séjour, Schein) et garde, en témoin, le silence sur le
//  médical.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const leer = { maDokumente: [], schulungen: [], kostenPositionen: [], psaArtikel: [], psaBestellungen: [],
  urlaubKonto: {}, urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [],
  dokumentTypen: [{ id: "t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true },
    { id: "t-bahnarzt", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true }] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const glocke = async () => ((await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])) || [])
  .find((m) => m && m.an === "ma:m-erfunden");

describe("P096-03 · la demande d'un document NON médical dit lequel", () => {
  it("avec un motif libre, le Mitarbeiter lit le nom du document demandé", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    await verwaltungRepository.dokumentAnfordern({ mitarbeiterId: "m-erfunden", typId: "t-auf", notiz: "nochmal" });
    const g = await glocke();
    expect(g, "la cloche est partie").toBeTruthy();
    expect(`${g.titel} ${g.text}`).toContain("Aufenthaltstitel und Arbeitserlaubnis");
  });

  it("sans motif non plus, la cloche ne se contente pas de « ein Dokument »", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    await verwaltungRepository.dokumentAnfordern({ mitarbeiterId: "m-erfunden", typId: "t-auf" });
    const g = await glocke();
    expect(`${g.titel} ${g.text}`).toContain("Aufenthaltstitel und Arbeitserlaubnis");
  });

  it("témoin Art. 9 (n°483) : un type médical reste tu dans la cloche", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    await verwaltungRepository.dokumentAnfordern({ mitarbeiterId: "m-erfunden", typId: "t-bahnarzt" });
    const g = await glocke();
    expect(`${g.titel} ${g.text}`).not.toMatch(/Bahnarzt/);
  });
});
