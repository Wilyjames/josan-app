// ============================================================
//  LAUF 4 · D-IDEM ㉓ · PORTE `verwaltungRepository.psaArtikelSpeichern`
//  GARDE INERTE SUR LA CRÉATION : `src/modules/verwaltung/repository.js`
//  CE QUE LE SECOND GESTE DOUBLE : 2 articles PSA identiques au catalogue, et
//  **DEUX FOIS LE BESTAND** — le magasin annonce 40 casques pour 20 reçus.
//
//  POURQUOI CE N'EST PAS « JUSTE UNE LIGNE EN TROP » : le `bestand` de cet
//  article est ce que `psaBestellungLiefern` INCRÉMENTE à chaque livraison, et
//  ce que le seuil `mindest` compare pour crier le réapprovisionnement. Deux
//  fiches pour un article, c'est un stock qui se compte deux fois et une
//  alerte de rupture qui ne part jamais — ou qui part sur la mauvaise fiche.
//
//  TROUVÉE PAR BALAYAGE, pas par accusation : elle n'est pas dans
//  `BEFUNDE-M4-PART-D-APP.jsonl`.
//
//  LA CAUSE, la même que les douze premières portes de ce lot :
//    const alt = a.id && S.psaArtikel.find((x) => x.id === a.id);
//  inerte sur une CRÉATION. Clause ② est le témoin contraire.
//
//  POURQUOI PAS UNE GARDE DE CONTENU : deux fiches peuvent légitimement
//  porter le même nom dans des TAILLES différentes (`groesse`) — « Helm » en
//  M et en L sont deux articles. Clause ④ est ce témoin.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { monde, deuxFois, somme } from "./_didem-banc.js";

const PORTE = "verwaltungRepository.psaArtikelSpeichern";

/** 20 casques de taille M au catalogue. Aucun `id` : c'est une CRÉATION. */
const ARTIKEL = { name: "Schutzhelm", groesse: "M", einheit: "Stück",
  bestand: 20, mindest: 5 };
const RUF = "ruf-psa-2026-11-26-helm-m-01";

const artikel = async () => ((await sGet(VERWALTUNG_KEY, {})).psaArtikel) || [];

describe(`LAUF 4 · D-IDEM ㉓ · ${PORTE} — 20 casques enregistrés deux fois en annoncent 40`, () => {
  beforeEach(async () => { await monde(); });

  it("① LA GARDE EST INERTE SUR LA CRÉATION — sans clef, le second envoi écrit, et le Bestand double", async () => {
    await deuxFois(verwaltungRepository.psaArtikelSpeichern, { ...ARTIKEL });
    const a = await artikel();
    expect(a.length, `${PORTE} : sans clef, ${a.length} fiche(s) pour un geste`).toBe(2);
    expect(somme(a, "bestand"),
      `${PORTE} : le magasin annonce ${somme(a, "bestand")} casques pour 20 reçus`).toBe(40);
  });

  it("② LE TÉMOIN CONTRAIRE — le chemin GARDÉ tient : avec un id, rien ne double", async () => {
    await deuxFois(verwaltungRepository.psaArtikelSpeichern, { ...ARTIKEL, id: "psa-1" });
    const a = await artikel();
    expect(a.length, `${PORTE} : le chemin gardé ne doit jamais doubler`).toBe(1);
    expect(somme(a, "bestand")).toBe(20);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE fiche", async () => {
    const { un, deux } = await deuxFois(verwaltungRepository.psaArtikelSpeichern,
      { ...ARTIKEL, clientRequestId: RUF });
    const a = await artikel();
    expect(a.length, `${PORTE} : ${a.length} fiche(s) pour un seul envoi`).toBe(1);
    expect(somme(a, "bestand"), "le stock est compté une seule fois").toBe(20);
    expect(deux.id).toBe(un.id);
  });

  it("④ ET RIEN DE LÉGITIME N'EST REFUSÉ — le même nom dans une AUTRE taille est un autre article", async () => {
    await verwaltungRepository.psaArtikelSpeichern({ ...ARTIKEL, clientRequestId: `${RUF}-m` });
    await verwaltungRepository.psaArtikelSpeichern({ ...ARTIKEL, groesse: "L", bestand: 12,
      clientRequestId: `${RUF}-l` });
    const a = await artikel();
    expect(a.length, `${PORTE} : « Helm » en M et en L sont deux articles`).toBe(2);
    expect(somme(a, "bestand")).toBe(32);
  });

  it("⑤ ET LA GARDE DE LA MAISON PARLE TOUJOURS AVANT LA CLEF", async () => {
    await expect(verwaltungRepository.psaArtikelSpeichern({ ...ARTIKEL, name: "   ",
      clientRequestId: RUF })).rejects.toThrow();
    expect(await artikel()).toHaveLength(0);
  });
});
