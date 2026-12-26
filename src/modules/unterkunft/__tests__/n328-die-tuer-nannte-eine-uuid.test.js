// ============================================================
//  22.08 · DÉFAUT n°328 — LA BOÎTE PROMETTAIT DE NOMMER SA CIBLE ET
//  RÉCITAIT UN UUID.
//
//  MESURÉ À L'ÉCRAN (production, josan-cockpit.de, chunk `index-Bc7UpOiu.js`,
//  profil 🏠 Unterkunft, 22.08.2026) en jouant le TEST 69. Geste :
//  📄 Verträge & Zahlungen ▸ « ⏹ Vertrag beenden ». La boîte, relue au DOM,
//  mot pour mot :
//
//      🗑 · Vertrag beenden? · 3a50c3f4-b32e-4989-8c41-c8c22f11fd6d ·
//      Der Vertrag bleibt dokumentiert — nur die Laufzeit endet. ·
//      Grund (Pflicht) · Abbrechen · Beenden
//
//  Cinq contrats étaient à l'écran au même instant, dont TROIS portant la
//  même mention « BEENDET · 1,00 €/MONAT » : rien, dans cette boîte, ne
//  permettait de savoir lequel allait être arrêté. Quinze centimètres plus
//  haut, la carte du même contrat s'annonçait pourtant
//  « 📄 P-TEST69-VERTRAG · P-TEST69-VERMIETER ».
//
//  POURQUOI. `text: v.name || v.id` (UnterkunftVertraege l. 44) visait un
//  champ `name` qu'un Vertrag N'A PAS : le dépôt écrit
//  { id, unterkunftId, partner, von, bis, betrag, … } et rien d'autre. La
//  branche UUID était donc la SEULE atteignable — pas un cas dégradé, le cas
//  normal, à chaque fois, depuis toujours.
//
//  FAMILLE (ii) — une valeur que personne ne lit : l'identité existait dans
//  l'en-tête de la carte et dans les champs persistés ; la porte ne les
//  lisait pas.
//
//  BALAYAGE DE LA FAMILLE, même commit — les trois `text: X.name || X.id` du
//  dépôt :
//    · `UnterkunftVertraege.jsx` l. 44   — Vertrag, PAS de `name`   → corrigé
//    · `UnterkunftZuordnungen.jsx` l. 49 — Zuordnung, PAS de `name` → corrigé
//    · `UnterkunftHaeuser.jsx` l. 367    — Unterkunft, A un `name`  → CORRECT,
//      non touché : le défaut n'est pas le repli, c'est le repli sur un type
//      qui ne porte pas le champ.
//  Quatrième occurrence, même racine : l'avis « Unterkunft-Vertrag beendet »
//  (repository l. 598) nommait le seul `partner` et retombait sur l'UUID
//  quand il est vide.
//
//  ATTENDUS : dérivés du `n°261` (« la porte nomme sa cible ») et du `n°323`
//  (« elle la nomme comme l'écran la nomme »), et des libellés relevés à
//  l'écran — jamais recopiés de l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { vertragBezeichnung, zuordnungBezeichnung } from "../logic.js";
// KETTE amont — le VRAI dépôt : ce qu'il PERSISTE décide si `X.name` existe.
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository, unterkunftVertragRepository,
  unterkunftZuordnungRepository } from "../repository.js";
// KETTE aval — le VRAI journal et la VRAIE boîte aux lettres, pour vérifier
// que le geste que la porte annonce est bien celui qui s'exécute.
import { notificationsRepository } from "../../notifications/repository.js";

const VERTRAEGE_VUE = readFileSync(
  new URL("../components/UnterkunftVertraege.jsx", import.meta.url), "utf8");
const ZUORDNUNGEN_VUE = readFileSync(
  new URL("../components/UnterkunftZuordnungen.jsx", import.meta.url), "utf8");

const HAUS = { id: "u69", name: "P-TEST69-VERTRAG" };

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle par la surface exportée du module.
// ════════════════════════════════════════════════════════════
describe("n°328 · UNIT — un engagement se nomme, il ne se numérote pas", () => {
  it("① LE DÉFAUT, au banc : le repli visait un champ qui n'existe pas", () => {
    const v = { id: "3a50c3f4-b32e-4989-8c41-c8c22f11fd6d", unterkunftId: "u69",
      partner: "P-TEST69-VERMIETER", von: "2026-06-01", bis: "2026-10-31" };
    // l'ancienne règle : `v.name || v.id`
    expect(v.name, "un Vertrag n'a pas de champ `name`").toBeUndefined();
    expect(v.name || v.id, "la branche UUID était la seule atteignable")
      .toBe("3a50c3f4-b32e-4989-8c41-c8c22f11fd6d");
    // la nouvelle : le nom que la carte affiche déjà
    expect(vertragBezeichnung(v, HAUS)).toBe("P-TEST69-VERTRAG · P-TEST69-VERMIETER");
  });

  it("② sans maison connue, on dit ce qu'on sait — jamais rien", () => {
    const v = { id: "abc", unterkunftId: "u69", partner: "P-TEST69-VERMIETER" };
    expect(vertragBezeichnung(v, null), "la clé de la maison vaut mieux que l'UUID")
      .toBe("u69 · P-TEST69-VERMIETER");
    expect(vertragBezeichnung({ id: "abc" }, null), "et s'il ne reste rien, l'id")
      .toBe("abc");
  });

  it("③ le contrat sans partner reste identifiable par sa maison", () => {
    expect(vertragBezeichnung({ id: "abc", unterkunftId: "u69", partner: "" }, HAUS))
      .toBe("P-TEST69-VERTRAG");
  });

  it("④ une Zuordnung se nomme par la maison, le chantier et la période", () => {
    const z = { id: "3dcd8b95-a990-403c-b52c-f72ecc08fbe0", unterkunftId: "u69",
      baustelle: "P-N318-BAU", von: "2026-08-21", bis: "2026-08-21" };
    expect(z.name, "une Zuordnung n'a pas de champ `name` non plus").toBeUndefined();
    expect(zuordnungBezeichnung(z, HAUS))
      .toBe("P-TEST69-VERTRAG · P-N318-BAU · 2026-08-21 → 2026-08-21");
    // période ouverte : on ne fabrique pas de fin
    expect(zuordnungBezeichnung({ ...z, bis: "" }, HAUS))
      .toBe("P-TEST69-VERTRAG · P-N318-BAU · 2026-08-21");
  });

  it("⑤ TÉMOIN : le repli reste CORRECT là où le type porte un `name`", () => {
    const u = { id: "u69", name: "P-TEST69-VERTRAG" };
    expect(u.name || u.id, "la corbeille des maisons nommait déjà juste")
      .toBe("P-TEST69-VERTRAG");
    // c'est bien pour cela que UnterkunftHaeuser.jsx n'est pas touché
    const HAEUSER_VUE = readFileSync(
      new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
    expect(HAEUSER_VUE).toMatch(/text:\s*u\.name\s*\|\|\s*u\.id/);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : les VRAIS modules voisins, dans les deux sens.
// ════════════════════════════════════════════════════════════
describe("n°328 · KETTE — ce que le dépôt écrit, ce que la porte annonce, ce qui s'exécute", () => {
  it("⑥ AMONT · le VRAI dépôt ne persiste aucun `name` — la mesure, pas l'hypothèse", async () => {
    const u = await unterkunftRepository.anlegen({ name: "P-N328-HAUS", plaetze: 2 }, "banc");
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-N328-VERMIETER", von: "2026-06-01", bis: "2026-10-31",
      betrag: 600, nebenkosten: 100, kuendigungsfristTage: 30 }, "banc");
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "P-N328-BAU", von: "2026-08-01", bis: "2026-08-31", geplant: 1 }, "banc");
    expect(Object.keys(v), "le Vertrag persisté, champ par champ").not.toContain("name");
    expect(Object.keys(z), "la Zuordnung persistée, champ par champ").not.toContain("name");
    // et l'autorité les nomme à partir de ce qui EST écrit
    expect(vertragBezeichnung(v, u)).toBe("P-N328-HAUS · P-N328-VERMIETER");
    expect(zuordnungBezeichnung(z, u))
      .toBe("P-N328-HAUS · P-N328-BAU · 2026-08-01 → 2026-08-31");
  });

  it("⑦ AVAL · le libellé tient sa promesse : c'est CE contrat-là qui s'arrête", async () => {
    const u = await unterkunftRepository.anlegen({ name: "P-N328-HAUS", plaetze: 2 }, "banc");
    const cible = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-N328-VERMIETER-A", von: "2026-06-01", bis: "2026-10-31", betrag: 600 }, "banc");
    const voisin = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "P-N328-VERMIETER-B", von: "2026-06-01", bis: "2026-10-31", betrag: 600 }, "banc");
    // ce que la boîte annoncerait, et ce qu'elle NE confondrait plus
    const annonce = vertragBezeichnung(cible, u);
    expect(annonce).toBe("P-N328-HAUS · P-N328-VERMIETER-A");
    expect(annonce).not.toBe(vertragBezeichnung(voisin, u));
    // le geste réel, celui que la porte garde
    await unterkunftVertragRepository.beenden(cible.id, "2026-08-22", "banc", "banc n328");
    const apres = await unterkunftVertragRepository.liste();
    const fin = apres.find((x) => x.id === cible.id);
    const intact = apres.find((x) => x.id === voisin.id);
    expect(fin.status, "celui que le libellé nommait").toBe("Beendet");
    expect(fin.bis).toBe("2026-08-22");
    expect(intact.status, "et son voisin n'a pas bougé").toBe("Aktiv");
  });

  it("⑧ AVAL · l'avis envoyé nomme la maison, plus jamais un UUID nu", async () => {
    const u = await unterkunftRepository.anlegen({ name: "P-N328-HAUS", plaetze: 2 }, "banc");
    // partner VIDE : c'est le cas où l'ancien texte retombait sur l'UUID
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "", von: "2026-06-01", bis: "2026-10-31", betrag: 600 }, "banc");
    // la boîte aux lettres de démo est partagée : on ne lit que ce que CE
    // geste y ajoute, jamais le courrier d'un test voisin.
    const avant = (await notificationsRepository
      .meldungenVomTyp(["unterkunft_vertrag_beendet"])).length;
    await unterkunftVertragRepository.beenden(v.id, "2026-08-22", "banc", "banc n328");
    const neufs = (await notificationsRepository
      .meldungenVomTyp(["unterkunft_vertrag_beendet"])).slice(avant);
    expect(neufs.length, "l'avis part bien").toBeGreaterThan(0);
    for (const n of neufs) {
      expect(n.text).toBe("P-N328-HAUS: beendet zum 22.08.2026.");
      expect(n.text, "l'UUID ne s'écrit plus dans le texte").not.toContain(v.id);
    }
  });

  it("⑨ AVAL · les deux portes appellent l'AUTORITÉ, pas leur propre recette", () => {
    expect(VERTRAEGE_VUE, "la boîte du contrat").toMatch(/frage\(\{[^}]*Vertrag beenden\?/s);
    expect(VERTRAEGE_VUE).toMatch(/text:\s*vertragBezeichnung\(v, hausVon\(v\.unterkunftId\)\)/);
    expect(VERTRAEGE_VUE, "et la carte dit les mêmes mots que la boîte")
      .toMatch(/uk-name">\{zeichen\("📄"\)\} \{vertragBezeichnung\(v, haus\)\}/);
    expect(ZUORDNUNGEN_VUE).toMatch(/text:\s*zuordnungBezeichnung\(z,/);
    // plus aucun `X.name || X.id` sur un type sans `name`
    expect(VERTRAEGE_VUE).not.toMatch(/v\.name\s*\|\|\s*v\.id/);
    expect(ZUORDNUNGEN_VUE).not.toMatch(/z\.name\s*\|\|\s*z\.id/);
  });
});
