// ============================================================
//  LAUF 4 · GS-0 · D3 ⑧ — TROIS BOÎTES SILENCIEUSES, TROIS RAISONS, AUCUN
//  DÉFAUT DE PRODUIT.
//
//  Trois cellules NOTIFICATION du rejeu portent le même motif — « aucun avis
//  n'est parti » — et chacune pour une raison DIFFÉRENTE. Les voici jouées.
//
//  ① `unterkunftRepository.freigeben` (BEWEIS-BANC-2026-12-02.jsonl:77) — LA
//  BELEGUNG LIBÉRÉE N'A PAS D'HOMME. L'avis de sortie est adressé
//  `ma:<maId>` et la porte le garde derrière `if (b.maId)` (repository.js:702) :
//  sans homme nommé, il n'y a personne à prévenir, et c'est juste.
//  **La preuve nomme la Belegung jouée** : `aufruf.objekt.belegungId =
//  "0cff3e52-e2b7-47b7-bf99-31278d9d715d"` — la Belegung du 27.11 **sans `maId`
//  ni lit**, exactement celle que le banc `gs0-d3-le-rueckweg-choisit-sa-donnee-
//  chez-le-voisin` a trouvée au cœur du RÜCKWEG de `belegen`. **Les deux
//  cellules ont une seule racine** : l'adaptateur résout la phrase sur la
//  collection mise à plat de toutes les maisons et tombe sur l'enregistrement
//  qui ne sait répondre à aucun indice. Propriétaire : K2 (`banc/aufrufer.mjs`)
//  pour la résolution, K3 pour le monde ; aucune ligne de produit.
//
//  ② `fahrgemeinschaftenRepository.empfangBestaetigen` (12-09:44) — LE
//  CONDUCTEUR NE SE SONNE PAS LUI-MÊME. La porte garde son avis derrière
//  `fg.fahrer.maId !== maId` (repository.js:1229) : « CELUI QUI CONDUIT DOIT
//  L'APPRENDRE » — quand c'est un AUTRE qui monte. Le geste joué est
//  `2026-12-09|mitarbeiter|fg-antworten|M14#v3` ; si M14 conduit, sa propre
//  confirmation ne sonne personne, et une cloche de plus serait le défaut.
//  Le contrôle sait déjà rendre « rien d'éprouvé » quand les avis déclarés
//  d'une porte sont tous CONDITIONNELS (`banc/pruefer.mjs` : « les avis
//  déclarés de cette porte sont tous conditionnels … la condition n'est pas
//  jouée par l'essai ») — il lui faut que la fiche DÉCLARE la condition.
//  Propriétaire : M4 (la fiche, `glocke.bedingung`) ; aucune ligne de produit.
//
//  ③ `projekteRepository.anlegen` (11-27:295) — LA COLONNE CODE CITE LA CLOCHE
//  D'UNE AUTRE PORTE. `anlegen` occupe les lignes 321 à 373 de
//  `projekte/repository.js` ; la cellule NOTIFICATION du registre porte
//  `zeile: 532`, et 532 est DANS `varianteAnnehmen` (qui commence l.507), dont
//  l'avis `machbarkeit_angenommen` part bien, lui, vers `dispo:teamleiter`.
//  Le corps d'`anlegen` ne contient aucun appel d'avis : sa cellule aurait dû
//  être N0, donc PASS (« N0 : aucun avis ne part »). Le vert de la colonne CODE
//  est une MISATTRIBUTION, et c'est elle qui transforme un N0 légitime en rouge.
//  Propriétaire : le balayage lui-même (`scripts/v10/gardes/gate-sweep.mjs`,
//  colonne CODE de NOTIFICATION) — hors §3, à signer par la coordination. Je ne
//  lui invente pas de lot.
//
//  AUCUNE LIGNE DE PRODUIT NE CHANGE DANS CE BANC. Les trois portes font ce
//  qu'elles doivent : on ne sonne pas un homme qu'aucune donnée ne nomme, on ne
//  se sonne pas soi-même, et on ne doit pas une cloche qu'on n'a jamais promise.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const N = await import("../../modules/notifications/repository.js");
const { notificationsRepository, _resetDemo } = N;
const U = await import("../../modules/unterkunft/repository.js");
const { unterkunftRepository, UNTERKUNFT_KEY } = U;
const F = await import("../../modules/fahrgemeinschaft/repository.js");
const { fahrgemeinschaftenRepository, FAHRGN_KEY } = F;

const PROJEKTE = "src/modules/projekte/repository.js";
const UK = "src/modules/unterkunft/repository.js";
const FG = "src/modules/fahrgemeinschaft/repository.js";

const HAUS = "gs0-haus-8";
/** La Belegung muette du monde du rejeu : ni `maId`, ni lit — et c'est elle que
 *  l'adaptateur a donnée à `freigeben` le 02.12 (preuve, `aufruf.objekt`). */
const MUETTE = { id: "gs0-bel-muette", von: "2026-11-27", bis: "2026-11-27" };
const AVEC_HOMME = { id: "gs0-bel-m05", maId: "m05", name: "Lukas Brandt", von: "2026-11-26", bis: "2026-12-09", bett: "B7" };

async function parc() {
  await S.sSet(UNTERKUNFT_KEY, { unterkuenfte: [{ id: HAUS, name: "VT2609-U03 Saarbrücken",
    adresse: "Saarstr. 1", aktiv: true, betten: ["B7"], belegungen: [{ ...MUETTE }, { ...AVEC_HOMME }] }] });
}
const boite = async () => ((await notificationsRepository.meldungenVomTyp(null)) || []);

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  _resetDemo();
  const g = await boite();
  await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
});

describe("LAUF 4 · GS-0 · D3 ⑧ trois boîtes silencieuses, trois raisons", () => {
  it("① freigeben d'une Belegung SANS homme : aucune cloche, et c'est juste", async () => {
    await parc();
    const avant = (await boite()).length;
    const r = await unterkunftRepository.freigeben(HAUS, MUETTE.id, "2026-12-02", "Rita Falk");
    expect(r).toBeTruthy();                         // le geste réussit
    expect((await boite()).length).toBe(avant);     // et la boîte ne bouge pas
  });

  it("② TÉMOIN : la MÊME porte, une Belegung AVEC son homme — l'avis part chez lui", async () => {
    await parc();
    const r = await unterkunftRepository.freigeben(HAUS, AVEC_HOMME.id, "2026-12-02", "Rita Falk");
    expect(r).toBeTruthy();
    const miennes = (await boite()).filter((n) => n.an === "ma:m05");
    expect(miennes.length).toBe(1);
    expect(miennes[0].typ).toBe("unterkunft_beendet");
    // et la maison dit pourquoi l'id est le MÊME que celui de l'entrée
    expect(readFileSync(UK, "utf8")).toMatch(/l'avis\s*\n?\s*\/\/ n'est pas double, il est REMPLACE par son issue/);
  });

  it("③ empfangBestaetigen : le conducteur qui se confirme lui-même ne sonne personne ; un passager sonne le conducteur", async () => {
    const FGN = { id: "gs0-fg-1", datum: "2026-12-09", baustelle: "VT2609-B02",
      fahrer: { maId: "m14", name: "Nina Weber" }, mitfahrer: [{ maId: "m12", name: "Tom Keller" }],
      empfangen: {}, status: "offen" };
    await S.sSet(FAHRGN_KEY, { fahrgemeinschaften: [FGN] });
    // le conducteur pour lui-même : rien, par la garde `fahrer.maId !== maId`
    await fahrgemeinschaftenRepository.empfangBestaetigen("gs0-fg-1", { maId: "m14", name: "Nina Weber" }, "Nina Weber"); await F._fgGlockenRuhe();
    expect((await boite()).filter((n) => n.typ === "fahrgemeinschaft_empfang")).toEqual([]);
    // un passager : la cloche part chez le conducteur
    await fahrgemeinschaftenRepository.empfangBestaetigen("gs0-fg-1", { maId: "m12", name: "Tom Keller" }, "Tom Keller"); await F._fgGlockenRuhe();
    const avis = (await boite()).filter((n) => n.typ === "fahrgemeinschaft_empfang");
    expect(avis.length).toBe(1);
    expect(avis[0].an).toBe("ma:m14");
    // la garde, à sa ligne
    expect(readFileSync(FG, "utf8")).toContain("fg.fahrer.maId !== maId");
  });

  it("④ projekteRepository.anlegen : son corps ne porte aucune cloche — la ligne 532 est dans une AUTRE porte", () => {
    const src = readFileSync(PROJEKTE, "utf8").split("\n");
    const ligneDe = (re) => src.findIndex((l) => re.test(l)) + 1;
    const anlegen = ligneDe(/^  async anlegen\(felder, akteur\)/);
    const suivante = ligneDe(/^  async aendern\(id, patch, akteur\)/);
    expect(anlegen).toBeGreaterThan(0);
    expect(suivante).toBeGreaterThan(anlegen);
    // le corps d'`anlegen` : aucun appel d'avis
    const corps = src.slice(anlegen - 1, suivante - 1).join("\n");
    expect(corps).not.toMatch(/\bmelde\s*\(|notificationsRepository\.sende/);
    // et la ligne que le registre cite pour sa cellule NOTIFICATION
    const variante = ligneDe(/^  async varianteAnnehmen\(/);
    expect(variante).toBeGreaterThan(suivante);
    const citee = src.findIndex((l) => l.includes('typ: "machbarkeit_angenommen"')) + 1;
    expect(citee).toBeGreaterThan(variante);        // la cloche citée appartient à varianteAnnehmen
    expect(citee).toBeGreaterThan(suivante);        // et tombe hors du corps d'anlegen
  });
});
