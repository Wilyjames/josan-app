// ============================================================
//  LAUF 4 · D-IDEM ⑦ · PORTE `verwaltungRepository.kostenSpeichern`
//  GARDE INERTE : `src/modules/verwaltung/repository.js:2615`
//  CE QUE LE SECOND GESTE DOUBLE : 2 positions de coût, **240 € au lieu de 120 €**.
//  LE GESTE QUI LES DOUBLE : la même position de coût saisie deux fois —
//  double clic sur « Kosten speichern » de la Verwaltung, F5 pendant l'envoi,
//  rejeu de la file hors-ligne. Aucun de ces envois ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 2615 :
//      const alt = k.id && S.kostenPositionen.find((x) => x.id === k.id);
//  Le patron des douze portes : inerte sur une création, qui n'a pas d'id.
//
//  CE QUE LE DOUBLON COÛTE ICI : une position de coût porte une règle de
//  ventilation (`verteilungsregel` : directe, par tête et par jour, par part
//  de chiffre d'affaires). Doublée, elle ne se trompe pas de 120 € sur une
//  ligne : elle répartit 120 € de trop sur tous les hommes ou tous les
//  chantiers que sa règle touche.
//
//  CE BANC EST **ROUGE PAR DESSEIN** ; il passe au vert avec la forme
//  d'idempotence retenue par Wilfrid (§6 point 2 ; recommandation (a)).
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { monde, registreDitVert, journalTous, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "verwaltungRepository.kostenSpeichern";
const LIGNE = "src/modules/verwaltung/repository.js:2615";

/** 120 € d'Unterkunft, le 26.11, ventilés par tête et par jour. Aucun `id`. */
const COUT = { kategorie: "unterkunft", bezeichnung: "Monteurzimmer Darmstadt",
  betrag: 120, datum: "2026-11-26", verteilungsregel: "pro_kopf_tag" };

const lignes = async () => ((await sGet(VERWALTUNG_KEY, {})).kostenPositionen) || [];

describe(`LAUF 4 · D-IDEM ⑦ · ${PORTE} — 120 € saisis deux fois font 240 €`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await verwaltungRepository.kostenSpeichern({ ...COUT });
    await verwaltungRepository.kostenSpeichern({ ...COUT, id: un.id });
    const l = await lignes();
    expect(l, `${LIGNE} : avec l'id, la même position ne double pas`).toHaveLength(1);
    expect(somme(l, "betrag")).toBe(120);
  });

  it("③ LE COMPORTEMENT VOULU : la même position envoyée deux fois n'est QU'UNE ligne de 120 €", async () => {
    await deuxFois(verwaltungRepository.kostenSpeichern, COUT);
    const l = await lignes();
    expect(somme(l, "betrag"), `${PORTE} (${LIGNE}) : deux envois d'une position de 120 € font ${somme(l, "betrag")} € sur ${l.length} ligne(s), ventilés par tête et par jour`).toBe(120);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} position(s) pour une seule saisie`).toBe(1);
  });

  it("④ ET LE JOURNAL PORTE LE DOUBLON : deux « kosten_erfasst » pour une position", async () => {
    await deuxFois(verwaltungRepository.kostenSpeichern, COUT);
    const j = await journalTous("kosten_erfasst");
    expect(j.length, `${PORTE} : ${j.length} lignes « kosten_erfasst » pour une seule position saisie`).toBe(1);
  });
});
