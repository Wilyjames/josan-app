// ============================================================
//  BANC n°485 — UN FIL PAR (SEMAINE, BAUSTELLE), ET NON PAR KASTEN.
//  Constat VT2609 n°27, lot K8 du LAUF 4, ordre de le propriétaire du 12.10.2026
//  (« corrige les 3 défauts restants aussi »).
//
//  CE QUI SE LISAIT À L'ÉCRAN, et que ce banc tient par les deux bouts :
//  un chantier de la même semaine apparaissait plusieurs fois côte à côte
//  dans Mitteilungen dès que ses Kästen portaient des heures différentes
//  (le constat a mesuré VT2609-B01 trois fois le 25.09 : 18:12 / 17:52 /
//  13:00), et deux coéquipiers du MÊME jour et du MÊME chantier, planifiés
//  dans deux Kästen, ne se voyaient pas dans la liste d'équipe du fil. Une
//  minute d'écart d'heure de fin suffisait.
//
//  LA FORME MESURÉE ICI, pas supposée : le fil offert est celui du plus
//  petit index, son équipe est l'union, et les messages écrits sous les
//  autres index ne sont NI déplacés NI perdus — ils se lisent avec les
//  autres, dans les deux sens. C'est ce qui rend le correctif sûr sans
//  toucher à une base (aucune écriture de migration dans tout ce fichier).
//
//  FIXTURES INVENTÉES : « Musterstraße 1 », « Nebenweg 9 », « Dorian
//  Hellmann », « Erika Bauer », « Pawel Lis ». Rien ne vient du classeur.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";
import { maBaustellen, wochenFaeden, baustelleKonvId, baustelleFadenGruppen,
  baustelleFragmentIds, baustelleFadenName } from "../logic.js";
// Le magasin du plan porte la forme PACKÉE (c'est `planungRepository` qui la
// dépaque) : le banc sème donc ce que l'app sème, pas une forme à lui.
import { packWeek } from "../../../lib/woche.js";

const p2 = (n) => String(n).padStart(2, "0");
function wochenTag(montag) {
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  return `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}`
    + `-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}
const inTagen = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };

/** Un Kasten : son titre, ses jours (avec leur heure), ses hommes. */
function kasten({ titel, tage, uhrzeit, namen }) {
  const days = [];
  for (let d = 0; d < 7; d++) days.push(tage.includes(d) ? { uhrzeit, kunde: "P-Kunde" } : {});
  return {
    titles: [titel], addr: titel, days,
    pers: namen.map((name) => ({
      perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { gemeldet: name, funktion: "Monteur" } : {})),
    })),
  };
}

const MONTAG = inTagen(2);
/** LE CAS DU CONSTAT : un chantier, DEUX Kästen, vingt minutes d'écart, et
 *  deux hommes qui ne se voyaient pas. Plus un troisième Kasten, d'un AUTRE
 *  chantier, qui doit rester un fil à part. */
const WOCHE = {
  tag: wochenTag(MONTAG), monday: MONTAG,
  blocks: [
    kasten({ titel: "Musterstraße 1", tage: [0, 1], uhrzeit: "07:00-17:52", namen: ["Dorian Hellmann"] }),
    kasten({ titel: "Nebenweg 9", tage: [0], uhrzeit: "06:00-14:00", namen: ["Pawel Lis"] }),
    kasten({ titel: "Musterstraße 1", tage: [1, 2], uhrzeit: "07:00-18:12", namen: ["Erika Bauer"] }),
  ],
};
const DATA = { weeks: [WOCHE], stammdaten: { mitarbeiter: [
  { id: "dorian-hellmann", name: "Dorian Hellmann" },
  { id: "erika-bauer", name: "Erika Bauer" },
  { id: "pawel-lis", name: "Pawel Lis" },
] } };

const KANON = () => baustelleKonvId(WOCHE.tag, 0);
const FRAGMENT = () => baustelleKonvId(WOCHE.tag, 2);
const ANDERER = () => baustelleKonvId(WOCHE.tag, 1);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Sabine Einsatz", rolle: "einsatzleiter" });
  // Le plan dans le magasin : c'est par là que le repository retrouve les
  // Kästen d'un même chantier (il ne reçoit qu'un id de fil).
  await sSet("plan:index", [WOCHE.tag]);
  await sSet("plan:week:" + WOCHE.tag, packWeek(WOCHE));
});

// ------------------------------------------------------------
describe("n°485 ① le regroupement : un fil par (semaine, chantier)", () => {
  it("deux Kästen du même nom partagent le fil du plus petit index ; un autre nom garde le sien", () => {
    const { kanon, gruppe } = baustelleFadenGruppen(WOCHE);
    expect([kanon.get(0), kanon.get(2)], "les deux Musterstraße pointent le même fil").toEqual([0, 0]);
    expect(kanon.get(1), "Nebenweg reste chez lui").toBe(1);
    expect(gruppe.get(2), "et le groupe se lit depuis n'importe lequel de ses membres").toEqual([0, 2]);
  });

  it("un Kasten SANS NOM ne fusionne avec personne — deux anonymes ne sont pas le même chantier", () => {
    expect(baustelleFadenName("")).toBe("");
    expect(baustelleFadenName("—")).toBe("");
    const ohne = { tag: WOCHE.tag, monday: MONTAG, blocks: [
      kasten({ titel: "", tage: [0], uhrzeit: "07:00-16:00", namen: ["Dorian Hellmann"] }),
      kasten({ titel: "", tage: [0], uhrzeit: "08:00-16:00", namen: ["Erika Bauer"] }),
    ] };
    const { kanon } = baustelleFadenGruppen(ohne);
    expect([...kanon.keys()], "aucun des deux n'entre dans un groupe").toEqual([]);
    expect(wochenFaeden(ohne).length, "donc deux fils, comme avant").toBe(2);
  });

  it("les fragments se nomment dans les DEUX sens : depuis le canonique et depuis l'autre", () => {
    expect(baustelleFragmentIds(WOCHE, KANON())).toEqual([FRAGMENT()]);
    expect(baustelleFragmentIds(WOCHE, FRAGMENT()),
      "une cloche qui vise l'ancien fil doit ouvrir la même conversation").toEqual([KANON()]);
    expect(baustelleFragmentIds(WOCHE, ANDERER()), "un fil seul ne réunit rien").toEqual([]);
    expect(baustelleFragmentIds(WOCHE, "d_s_x_b0_t0_a__b"), "un fil privé n'est pas un fil de chantier").toEqual([]);
    expect(baustelleFragmentIds(null, KANON())).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("n°485 ② les deux écrans : UNE ligne, et l'équipe entière", () => {
  it("la Disposition voit le chantier UNE fois, et le fil porte les trois jours et les deux heures", () => {
    const faeden = wochenFaeden(WOCHE);
    expect(faeden.map((f) => f.baustelle).sort(),
      "deux fils : un par chantier, pas un par Kasten").toEqual(["Musterstraße 1", "Nebenweg 9"]);
    const m = faeden.find((f) => f.baustelle === "Musterstraße 1");
    expect(m.id).toBe(KANON());
    expect(m.blocks, "et il dit quels Kästen il réunit").toEqual([0, 2]);
    expect(m.fragmente).toEqual([FRAGMENT()]);
    expect(m.team.map((x) => x.name), "l'équipe est l'UNION des deux Kästen")
      .toEqual(["Dorian Hellmann", "Erika Bauer"]);
    expect(m.anzahlTage, "lundi, mardi, mercredi — le mardi ne compte pas deux fois").toBe(3);
    expect(m.uhrzeit, "deux heures de fin : le fil les DIT, il n'en choisit pas une")
      .toBe("07:00-17:52 / 07:00-18:12");
  });

  it("LE CŒUR DU CONSTAT : les deux coéquipiers se voient, et sur le MÊME fil", () => {
    const [dorian] = maBaustellen(DATA, "Dorian Hellmann");
    const [erika] = maBaustellen(DATA, "Erika Bauer");
    expect(dorian.id, "un seul fil pour les deux").toBe(erika.id);
    expect(dorian.id).toBe(KANON());
    expect(dorian.teamOhneMich.map((x) => x.name), "Dorian voit Erika").toEqual(["Erika Bauer"]);
    expect(erika.teamOhneMich.map((x) => x.name), "et Erika voit Dorian").toEqual(["Dorian Hellmann"]);
    // …et l'homme de l'autre chantier n'est entré dans aucun des deux.
    expect(dorian.team.some((x) => x.name === "Pawel Lis"), "Nebenweg n'est pas Musterstraße").toBe(false);
    expect(maBaustellen(DATA, "Dorian Hellmann").length, "une ligne, pas deux").toBe(1);
  });

  it("la clé que la Dispo ouvre est EXACTEMENT celle du Mitarbeiter (la règle du 04.09 tient)", () => {
    const f = wochenFaeden(WOCHE).find((x) => x.baustelle === "Musterstraße 1");
    const [b] = maBaustellen(DATA, "Erika Bauer");
    expect(f.id).toBe(b.id);
  });
});

// ------------------------------------------------------------
describe("n°485 ③ les messages déjà écrits : lus, jamais déplacés", () => {
  /** Un message posé à la main dans un magasin de fil, comme il y dort. */
  const posieren = (konvId, msgs) => sSet(CHAT_KONV_KEY(konvId), { messages: msgs });

  it("le fil canonique rend AUSSI ce qui dort sous l'ancien index, dans l'ordre du temps", async () => {
    await posieren(KANON(), [{ id: "m-neu", ts: "2026-10-12T10:00:00.000Z", text: "vom neuen Faden", vonId: "dorian-hellmann", vonName: "Dorian Hellmann" }]);
    await posieren(FRAGMENT(), [{ id: "m-alt", ts: "2026-10-11T09:00:00.000Z", text: "vom alten Faden", vonId: "erika-bauer", vonName: "Erika Bauer" }]);
    const liste = await chatRepository.nachrichten(KANON());
    expect(liste.map((m) => m.id), "les deux, du plus ancien au plus récent").toEqual(["m-alt", "m-neu"]);
    // Et RIEN n'a été réécrit : les deux magasins sont mot pour mot ceux d'avant.
    expect(((await sGet(CHAT_KONV_KEY(FRAGMENT()), null)) || {}).messages.map((m) => m.id)).toEqual(["m-alt"]);
    expect(((await sGet(CHAT_KONV_KEY(KANON()), null)) || {}).messages.map((m) => m.id)).toEqual(["m-neu"]);
  });

  it("et dans l'autre sens : une cloche qui vise l'ancien fil ouvre la conversation entière", async () => {
    await posieren(KANON(), [{ id: "m-neu", ts: "2026-10-12T10:00:00.000Z", text: "a", vonId: "x" }]);
    await posieren(FRAGMENT(), [{ id: "m-alt", ts: "2026-10-11T09:00:00.000Z", text: "b", vonId: "y" }]);
    expect((await chatRepository.nachrichten(FRAGMENT())).map((m) => m.id)).toEqual(["m-alt", "m-neu"]);
  });

  it("un id de message vu deux fois ne se montre qu'une (le mode tables rend la MÊME ligne)", async () => {
    const m = { id: "m-doppelt", ts: "2026-10-12T10:00:00.000Z", text: "une seule bulle", vonId: "x" };
    await posieren(KANON(), [m]);
    await posieren(FRAGMENT(), [{ ...m }]);
    expect((await chatRepository.nachrichten(KANON())).length).toBe(1);
  });

  it("le badge compte la conversation entière, et la quittance la fait TOUTE redescendre", async () => {
    await posieren(KANON(), [{ id: "m-neu", ts: "2026-10-12T10:00:00.000Z", text: "a", vonId: "dorian-hellmann" }]);
    await posieren(FRAGMENT(), [{ id: "m-alt", ts: "2026-10-11T09:00:00.000Z", text: "b", vonId: "dorian-hellmann" }]);
    expect((await chatRepository.bilanz(KANON(), "erika-bauer")).ungelesen,
      "deux messages non lus, dont un sous l'ancien index").toBe(2);
    await chatRepository.alsGelesen(KANON(), "erika-bauer");
    expect((await chatRepository.bilanz(KANON(), "erika-bauer")).ungelesen,
      "le badge redescend à zéro — sinon il ne redescendrait JAMAIS").toBe(0);
    // Le retrait de la quittance vaut aussi pour la conversation entière.
    const r = await chatRepository.lesungZuruecknehmen(KANON(), "erika-bauer");
    expect(r.entfernt).toBe(2);
    expect((await chatRepository.bilanz(KANON(), "erika-bauer")).ungelesen).toBe(2);
  });

  it("un fil SEUL se lit comme avant — le correctif ne coûte rien au cas fréquent", async () => {
    await posieren(ANDERER(), [{ id: "m-1", ts: "2026-10-12T10:00:00.000Z", text: "seul", vonId: "x" }]);
    expect((await chatRepository.nachrichten(ANDERER())).map((m) => m.id)).toEqual(["m-1"]);
    expect((await chatRepository.bilanz(ANDERER(), "pawel-lis")).ungelesen).toBe(1);
  });

  it("sans plan dans le magasin, la lecture rend le fil demandé plutôt que rien", async () => {
    await sSet("plan:index", []);
    await posieren(KANON(), [{ id: "m-neu", ts: "2026-10-12T10:00:00.000Z", text: "a", vonId: "x" }]);
    await posieren(FRAGMENT(), [{ id: "m-alt", ts: "2026-10-11T09:00:00.000Z", text: "b", vonId: "y" }]);
    expect((await chatRepository.nachrichten(KANON())).map((m) => m.id),
      "amputé vaut mieux que vide, et jamais en silence").toEqual(["m-neu"]);
  });
});
