// ============================================================
//  LAUF 4 · D-IDEM ⑧ · PORTE `materialRepository.inventarSpeichern`
//  GARDE INERTE : `src/modules/material/repository.js:602`
//  CE QUE LE SECOND GESTE DOUBLE : 2 articles d'inventaire, **Bestand 20 au
//  lieu de 10**, et 2 lignes `artikel_angelegt` au Verlauf.
//  LE GESTE QUI LES DOUBLE : le même article d'inventaire posé deux fois —
//  double clic sur « Artikel speichern », F5 pendant l'envoi, rejeu de la
//  file hors-ligne. Aucun de ces envois ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 602 :
//      const alt = artikel.id && S.inventar.find((a) => a.id === artikel.id);
//  Le patron des douze portes : inerte sur une création, qui n'a pas d'id.
//
//  CE QUE LE DOUBLON COÛTE ICI : l'inventaire est ce sur quoi on décide
//  d'acheter ou de ne pas acheter. Vingt plaques annoncées pour dix posées,
//  ce sont dix plaques qu'on ne commandera pas — et un chantier qui s'arrête.
//
//  CE BANC EST **ROUGE PAR DESSEIN** ; il passe au vert avec la forme
//  d'idempotence retenue par Wilfrid (§6 point 2 ; recommandation (a)).
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { monde, registreDitVert, journalTous, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "materialRepository.inventarSpeichern";
const LIGNE = "src/modules/material/repository.js:602";

/** Dix forets au magasin. Aucun `id` : une CRÉATION. */
const ARTIKEL = { name: "Bohrer 12 mm", bestand: 10, einheit: "Stk" };

const inventar = async () => ((await sGet(MATERIAL_KEY, {})).inventar) || [];

describe(`LAUF 4 · D-IDEM ⑧ · ${PORTE} — dix pièces posées deux fois en font vingt`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await materialRepository.inventarSpeichern({ ...ARTIKEL });
    await materialRepository.inventarSpeichern({ ...ARTIKEL, id: un.id });
    const l = await inventar();
    expect(l, `${LIGNE} : avec l'id, le même article ne double pas`).toHaveLength(1);
    expect(somme(l, "bestand")).toBe(10);
  });

  it("③ LE COMPORTEMENT VOULU : le même article envoyé deux fois n'est QU'UN article de 10", async () => {
    await deuxFois(materialRepository.inventarSpeichern, ARTIKEL);
    const l = await inventar();
    expect(somme(l, "bestand"), `${PORTE} (${LIGNE}) : deux envois de « Bohrer 12 mm · 10 Stk » annoncent ${somme(l, "bestand")} pièces au magasin, sur ${l.length} article(s)`).toBe(10);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} article(s) pour une seule pose`).toBe(1);
  });

  it("④ ET LE JOURNAL PORTE LE DOUBLON : deux « artikel_angelegt » pour un article", async () => {
    await deuxFois(materialRepository.inventarSpeichern, ARTIKEL);
    const j = await journalTous("artikel_angelegt");
    expect(j.length, `${PORTE} : ${j.length} lignes « artikel_angelegt » pour un seul article posé`).toBe(1);
  });
});
