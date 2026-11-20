// ============================================================
//  T44 · K3 (17.11.2026, M6.DIAG) — L'ANGLE MORT DE IDIOM.anhaengen (T50).
//  TRAIN-42 P2 K3 : « Gate-sweep : angle mort de la regex IDIOM.anhaengen
//  (T50 file commune) ». IDIOM.anhaengen exige une LETTRE après `...` : une
//  porte qui empile par `[...(x || []), neu]` n'est pas vue par ⑪ RÜCKWEG,
//  qui la déclare « ohne R2 » (« elle remplace, rien à reprendre »).
//  Mesure au gel (docs/t50/mesure.mjs) : élargir la regex reclasse 16 portes ;
//  15 passeraient VERT par l'appariement ⑪ au nom, dont 7 faux (T50-38),
//  1 passe ROUGE R1 : kraftstoffRepository.chatSenden, un vrai rouge depuis
//  juillet (aucune porte ne retire un message de chat Kraftstoff).
//  Le correctif K3 voit l'empilement entre parenthèses dans ⑪, SANS fabriquer
//  de vert : avec une sœur, la porte garde « ohne R2 » (le resserrage de
//  l'appariement, T50-38, reste à faire) ; sans sœur, elle est rouge R1.
//  Pas d'interrupteur : outil d'atelier (fiche 42-K3).
//   ① le constat, épinglé : la regex d'avant est aveugle à `[...(` ;
//   ② témoin : empiler entre parenthèses SANS sœur → ⑪ rouge R1 ;
//   ③ témoin : la même porte AVEC sœur → « ohne R2 », jamais un vert ;
//   ④ témoin : l'empilement à lettre d'avant ne bouge pas ;
//   ⑤ balayage réel : chatSenden rouge R1, les 15 autres inchangées.
// ============================================================
import { describe, it, expect } from "vitest";
import { repositoriesVon, nacktAlle } from "../../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";
import { IDIOM, balayen, hilfsObjekte, hilfsFunktionen, korpusVon, signaturVon, kontrollenVon } from "../../../scripts/v10/gardes/gate-sweep.mjs";

const EMPILE = "    await sSet(KEY, { items: [...((s && s.items) || []), neu] });";
const temoin = (methoden) => [
  'import { sGet, sSet } from "../../lib/storage.js";',
  "const KEY = \"state:demo\";",
  "const kv = {",
  ...methoden,
  "};",
  "export const demoRepository = seriellesRepository(KEY, kv);",
  "",
].join("\n");
const ajout = (nom, ligne = EMPILE) => [
  `  async ${nom}({ text, akteur }) {`,
  "    const s = await sGet(KEY, { items: [] });",
  "    const neu = { id: uid(), text, von: akteur || null };",
  ligne,
  "    await logEreignis({ domaene: \"demo\", akteur });",
  "    return neu;",
  "  },",
];
const retrait = (nom) => [
  `  async ${nom}({ id, akteur }) {`,
  "    const s = await sGet(KEY, { items: [] });",
  "    await sSet(KEY, { items: (s.items || []).filter((e) => e.id !== id) });",
  "    await logEreignis({ domaene: \"demo\", akteur });",
  "  },",
];
const rueckweg = (src, nom) => {
  const zeilen = src.split("\n"); const nz = nacktAlle(zeilen); const objekte = hilfsObjekte(zeilen, nz);
  const repo = repositoriesVon(src, "src/modules/demo/repository.js")[0];
  const m = repo.methoden.find((x) => x.name === nom);
  const korpus = korpusVon(m, zeilen, nz, objekte, hilfsFunktionen(zeilen, nz));
  return kontrollenVon({ korpus, signatur: signaturVon(korpus), schreibend: true, name: nom, geschwister: new Set(repo.methoden.map((x) => x.name)) })["RÜCKWEG"];
};

describe("K3 ① le constat, épinglé", () => {
  it("IDIOM.anhaengen reste aveugle à `[...(` ; anhaengenGeklammert le voit", () => {
    expect(IDIOM.anhaengen.test(EMPILE)).toBe(false);
    expect(IDIOM.anhaengenGeklammert.test(EMPILE)).toBe(true);
  });
});

describe("K3 ② ③ ④ témoins", () => {
  it("② empiler entre parenthèses, SANS sœur : ⑪ rouge R1 (au gel : « ohne R2 »)", () => {
    const k = rueckweg(temoin(ajout("anlegen")), "anlegen");
    expect(k.stand).toBe("rot"); expect(k.grund).toBe("R1");
  });
  it("③ la même porte AVEC une sœur de retour : « ohne R2 », jamais un vert", () => {
    const k = rueckweg(temoin([...ajout("anlegen"), ...retrait("anlegenZuruecknehmen")]), "anlegen");
    expect(k.stand).not.toBe("gruen");
    expect(k.stand).toBe("ohne"); expect(k.grund).toBe("R2");
  });
  it("④ l'empilement à lettre d'avant ne bouge pas (sans sœur : R1 ; avec : vert)", () => {
    const L = "    await sSet(KEY, { items: [...s.items, neu] });";
    expect(rueckweg(temoin(ajout("anlegen", L)), "anlegen")).toMatchObject({ stand: "rot", grund: "R1" });
    expect(rueckweg(temoin([...ajout("anlegen", L), ...retrait("anlegenZuruecknehmen")]), "anlegen").stand).toBe("gruen");
  });
});

describe("K3 ⑤ le balayage réel", () => {
  const tore = balayen();
  const r = (p) => (tore.find((t) => t.porte === p) || { kontrollen: {} }).kontrollen["RÜCKWEG"] || {};
  // 20.11.2026 (M6, ob01-lib-2-3) : le rouge R1 est FERMÉ par T50 voie (i), qui pose la porte de retour
  // kraftstoffRepository.chatZuruecknehmen. chatSenden a donc une sœur et prend « ohne R2 », exactement comme
  // le témoin ③ (avec sœur : « ohne R2 », jamais un vert). Mesuré : la sœur renommée, le balayage rend « rot R1 ».
  it("kraftstoffRepository.chatSenden : « ohne R2 » depuis sa sœur chatZuruecknehmen (T50 voie (i)) — jamais un vert", () => {
    expect(r("kraftstoffRepository.chatSenden")).toMatchObject({ stand: "ohne", grund: "R2" });
  });
  it("les 15 portes à sœur gardent « ohne R2 » (aucun des 7 faux verts de T50-38)", () => {
    for (const p of ["anschlaegeRepository.erstellen", "rueckRepository.erfassen", "fuhrparkRepository.fahrzeugAnfrageStellen",
      "fuhrparkRepository.fahrzeugDokumentAnlegen", "fuhrparkRepository.protokollAnlegen", "fuhrparkRepository.versicherungSpeichern",
      "koordinationRepository.todoNachricht", "koordinationRepository.todoOrganisation", "kraftstoffRepository.lohnabzugVorschlagen",
      "kraftstoffRepository.rueckzahlungAnfordern", "kraftstoffRepository.rueckzahlungErledigen", "notationRepository.stellungnahmeAntworten",
      "unterkunftRepository.belegen", "unterkunftRepository.zahlungErfassen", "unterkunftZahlungRepository.erfassen"])
      expect(r(p), p).toMatchObject({ stand: "ohne", grund: "R2" });
  });
}, 600_000);
