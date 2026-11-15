// ============================================================
//  HOTFIX 15.11 · LENTEUR — LES FILS DE CHAT QUI N'EXISTENT PAS NE SONT PLUS
//  RELUS (remède de fond de la chaîne mesurée en prod à 12:24Z).
//  Règle : src/lib/chatBilanzUnsicher.js. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bilanzUnsicher } from "../../lib/chatBilanzUnsicher.js";

const K = (i) => `chat:konv:a_muster_${String(i).padStart(3, "0")}`;
const GRUPPEN = Array.from({ length: 960 }, (_, i) => [K(i)]);
const VORHANDEN = [3, 77, 500];                       // trois fils existent
const ZEILEN = VORHANDEN.map((gruppe) => ({ gruppe, anzahl: 2 }));
const tabelle = (k) => k.startsWith("chat:konv:");   // kvs:chat = tables
const nie = () => false;

describe("hotfix 15.11 · lenteur : le bilan serveur est cru pour un fil absent lu par la porte des lignes", () => {
  it("① 960 candidats, 3 existent, lies_zeile allumé : seuls les 3 fils qui existent sont relus", () => {
    expect(bilanzUnsicher(GRUPPEN, ZEILEN, { eigen: nie, tabelle, zeile: () => true })).toEqual(VORHANDEN);
  });

  it("② lies_zeile éteint (porte des tables seule) : tout reste « unsicher », comme avant", () => {
    expect(bilanzUnsicher(GRUPPEN, ZEILEN, { eigen: nie, tabelle, zeile: nie })).toHaveLength(960);
  });

  it("③ une part propre au salarié reste « unsicher », même absente et même par lignes", () => {
    const eigen = (k) => k === K(10);
    expect(bilanzUnsicher(GRUPPEN, ZEILEN, { eigen, tabelle, zeile: () => true })).toEqual([3, 10, 77, 500]);
  });

  it("④ un groupe de plusieurs clés : une seule clé hors lignes suffit à le garder « unsicher »", () => {
    const gruppen = [[K(1), K(2)], [K(4)]];
    const zeile = (k) => k !== K(2);
    expect(bilanzUnsicher(gruppen, [], { eigen: nie, tabelle, zeile })).toEqual([0]);
  });

  it("⑤ ni table ni part propre : jamais « unsicher » (inchangé) ; entrées vides ou règle qui lève : pas d'erreur, on relit", () => {
    expect(bilanzUnsicher(GRUPPEN.slice(0, 5), [], { eigen: nie, tabelle: nie, zeile: nie })).toEqual([]);
    expect(bilanzUnsicher(null, null, null)).toEqual([]);
    expect(bilanzUnsicher([[K(1)]], [], { eigen: nie, tabelle, zeile: () => { throw new Error("x"); } })).toEqual([0]);
  });

  it("⑥ supabase.js est câblé sur la règle, après l'appel au serveur", () => {
    const S = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
    expect(S).toContain('import { bilanzUnsicher } from "./lib/chatBilanzUnsicher.js";');
    expect(S).toContain("bilanzUnsicher(gruppen, data, { eigen: eigenSchluessel, tabelle: parTuer, zeile: (k) => !!(liesZeileModul && liesZeileModul.liesZeileFuer(k)) })");
    expect(S).not.toContain("g.some((k) => eigenSchluessel(k) || parTuer(k)) ? i : null");
    expect(S.indexOf('supabase.rpc("chat_faden_bilanz"')).toBeLessThan(S.indexOf("bilanzUnsicher(gruppen, data"));
  });
});
