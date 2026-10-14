// ============================================================
//  LAUF 4 · D-IDEM ⑤ · PORTE `statistikRepository.eigeneKostenSpeichern`
//  GARDE INERTE : `src/modules/statistik/repository.js:597`
//  CE QUE LE SECOND GESTE DOUBLE : 2 lignes de coût, **500 € au lieu de 250 €**.
//  LE GESTE QUI LES DOUBLE : la même dépense propre saisie deux fois — double
//  clic sur « Kosten speichern » du Statistiker, F5 pendant l'envoi, rejeu de
//  la file hors-ligne. Aucun de ces envois ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 597 :
//      const alt = k.id && S.eigeneKosten.find((x) => x.id === k.id);
//  Le patron des douze portes : inerte sur une création, qui n'a pas d'id.
//
//  CE QUE LE DOUBLON COÛTE ICI : ces lignes sont les coûts PROPRES de la
//  maison, ventilés par le modèle de la catégorie dans TOUT le tableau du
//  Statistiker. 250 € de trop ne se voient pas sur une ligne : ils se voient
//  sur une marge.
//
//  CE BANC EST **ROUGE PAR DESSEIN** ; il passe au vert avec la forme
//  d'idempotence retenue par Wilfrid (§6 point 2 ; recommandation (a)).
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { statistikRepository, STATISTIK_KEY } from "../../modules/statistik/repository.js";
import { monde, registreDitVert, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "statistikRepository.eigeneKostenSpeichern";
const LIGNE = "src/modules/statistik/repository.js:597";

/** 250 € de matériel, le 26.11. Aucun `id` : une CRÉATION. */
const COUT = { kategorie: "material", bezeichnung: "Schalungsplatten",
  betrag: 250, datum: "2026-11-26" };

const lignes = async () => ((await sGet(STATISTIK_KEY, {})).eigeneKosten) || [];

describe(`LAUF 4 · D-IDEM ⑤ · ${PORTE} — 250 € saisis deux fois font 500 €`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await statistikRepository.eigeneKostenSpeichern({ ...COUT });
    await statistikRepository.eigeneKostenSpeichern({ ...COUT, id: un.id });
    const l = await lignes();
    expect(l, `${LIGNE} : avec l'id, la même dépense ne double pas`).toHaveLength(1);
    expect(somme(l, "betrag")).toBe(250);
  });

  it("③ LE COMPORTEMENT VOULU : la même dépense envoyée deux fois n'est QU'UNE ligne de 250 €", async () => {
    await deuxFois(statistikRepository.eigeneKostenSpeichern, COUT);
    const l = await lignes();
    expect(somme(l, "betrag"), `${PORTE} (${LIGNE}) : deux envois d'une dépense de 250 € font ${somme(l, "betrag")} € sur ${l.length} ligne(s) dans les coûts propres`).toBe(250);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} ligne(s) pour une seule dépense`).toBe(1);
  });
});
