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
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  La porte prend la clef de l'envoi (`src/modules/material/repository.js:611`) et rend
//  l'écriture déjà faite quand la clef a déjà été vue — sans erreur rendue à
//  l'appelant, sans second effet. Le premier envoi fait foi.
//
//  ET CE QUE LA FORME (a) N'ÉTEINT PAS TOUTE SEULE : elle est pilotée par
//  l'ÉMETTEUR, donc un envoi sans clef double encore. La clause ⑥ le MESURE
//  au lieu de le taire ; elle tombera quand l'écran frappera sa clef, et
//  devra alors être relue, pas supprimée.
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { monde, registreDitVert, journalTous, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "materialRepository.inventarSpeichern";
const LIGNE = "src/modules/material/repository.js:611";

/** Dix forets au magasin. Aucun `id` : une CRÉATION. */
const ARTIKEL = { name: "Bohrer 12 mm", bestand: 10, einheit: "Stk" };

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-inventar-2026-11-26-bohrer-12";

const inventar = async () => ((await sGet(MATERIAL_KEY, {})).inventar) || [];

describe(`LAUF 4 · D-IDEM ⑧ · ${PORTE} — dix pièces posées deux fois en font vingt`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await materialRepository.inventarSpeichern({ rolle: "material", ...ARTIKEL });
    await materialRepository.inventarSpeichern({ rolle: "material", ...ARTIKEL, id: un.id });
    const l = await inventar();
    expect(l, `${LIGNE} : avec l'id, le même article ne double pas`).toHaveLength(1);
    expect(somme(l, "bestand")).toBe(10);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UN article de 10", async () => {
    await deuxFois(materialRepository.inventarSpeichern, { rolle: "material", ...ARTIKEL, clientRequestId: RUF });
    const l = await inventar();
    expect(somme(l, "bestand"), `${PORTE} (${LIGNE}) : deux envois de « Bohrer 12 mm · 10 Stk » annoncent ${somme(l, "bestand")} pièces au magasin, sur ${l.length} article(s)`).toBe(10);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} article(s) pour une seule pose`).toBe(1);
  });

  it("④ ET LA TRACE NE DOUBLE PAS : un seul « artikel_angelegt » pour un article", async () => {
    await deuxFois(materialRepository.inventarSpeichern, { rolle: "material", ...ARTIKEL, clientRequestId: RUF });
    const j = await journalTous("artikel_angelegt");
    expect(j.length, `${PORTE} : ${j.length} lignes « artikel_angelegt » pour un seul article posé`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux envois DISTINCTS font bien deux écritures", async () => {
    // Ce que la forme (a) garantit et que la forme (c) n'aurait pas pu
    // garantir : deux articles de même nom au magasin sont parfois deux vraies poses.
    await materialRepository.inventarSpeichern({ rolle: "material", ...ARTIKEL, clientRequestId: `${RUF}-a` });
    await materialRepository.inventarSpeichern({ rolle: "material", ...ARTIKEL, clientRequestId: `${RUF}-b` });
    expect((await inventar()).length, `${PORTE} : deux envois distincts doivent rester deux écritures`).toBe(2);
  });

  it("⑥ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // La porte ne dédoublonne que ce qu'elle peut RECONNAÎTRE. Les écrans
    // émetteurs sont nommés dans `TABLEAU/D-IDEM.md` ; ceux qui sont sur la
    // liste des lots ANC attendent leur jeton.
    await deuxFois(materialRepository.inventarSpeichern, { rolle: "material", ...ARTIKEL });
    expect((await inventar()).length, `${PORTE} : sans clef d'émetteur, deux envois écrivent encore deux fois`).toBe(2);
  });
});
