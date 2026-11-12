// ============================================================
//  n°457 — UNE INTENTION SANS CIBLE NE SE REPREND JAMAIS.
//
//  MESURÉ EN PRODUCTION le 24.09.2026 (lecture SQL de `state:kaskade_journal`
//  par la fenêtre Gate Sweep, pendant que le propriétaire ouvrait avec le compte
//  administrateur). Trois suppressions de chantier restées en suspens se sont
//  refermées, six branches sur six. Une QUATRIÈME est restée ouverte :
//  `baustelle_geloescht:alles`, cibles vides, cinq branches sur six, la
//  branche des tables tombée le 17.09 sur l'ancien
//  « t.rpc(...).catch is not a function » — et plus JAMAIS rejouée depuis.
//
//  PAS PAR MALCHANCE, PAR CONSTRUCTION. La garde d'entrée de
//  `baustelleSidecarsLoeschen` laisse passer, exprès, un plan qui ne porte
//  que des `refs` : des références suffisent à faire une suppression. Mais
//  l'intention n'enregistrait ses cibles que depuis `plan.baustellen` et
//  `plan.baustelle`. Un tel plan ouvrait donc une intention À CIBLES VIDES.
//
//  DEUX CONSÉQUENCES, et la seconde est la pire :
//   · `kaskadeId` retombe sur son suffixe de repli « alles », donc TOUTES les
//     suppressions sans nom partagent un seul identifiant et se confondent —
//     c'est ce qui a fait monter `versuche` à 4 sur une entrée unique ;
//   · `baustelleKaskadenWiederaufnehmen` commence par « si aucun nom, on
//     saute » : l'entrée reste ouverte à CHAQUE démarrage, sans jamais être
//     reprise ni fermée. Une promesse de retour qui ne peut pas être tenue,
//     et que personne ne voit.
//
//  LE REMÈDE EXISTAIT DÉJÀ dans le même fichier, trois cents lignes plus bas :
//  l'audit lit les titres dans `plan.refs[].titel`. L'intention lit désormais
//  la MÊME liste, mais en REPLI seulement — quand des noms existent, ni les
//  cibles ni l'identifiant ne changent, donc aucune intention en vol ne se
//  dédouble.
//
//  CE QUE CE BANC NE PRÉTEND PAS. Il ne répare pas l'entrée déjà coincée en
//  production : elle n'a jamais enregistré ses cibles, et aucun code ne peut
//  les lui rendre. La fermer est un geste humain avec un motif.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo, sGet } from "../storage.js";
import { KASKADE_JOURNAL_KEY } from "../kaskade-journal.js";
import { baustelleSidecarsLoeschen, KASKADE_ZWEIGE } from "../baustelleCascade.js";
import { setVerlaufAkteur } from "../verlauf.js";

/** Le faux serveur est un THENABLE NU, comme `PostgrestFilterBuilder` : il
 *  porte `then` et rien d'autre. Un faux plus généreux que le vrai a déjà
 *  coûté deux contrôles à la maison le 24.09 (n°447). */
const konstrukteur = (wert) => ({
  then: (aufloesen) => { aufloesen(wert); return Promise.resolve(wert); },
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (nom) => {
      if (nom === "baustellen_loeschlauf_oeffnen") {
        return konstrukteur({ data: "11111111-2222-3333-4444-555555555555", error: null });
      }
      if (nom === "baustelle_tabellen_loeschen") return konstrukteur({ data: { zeilen: 3 }, error: null });
      // HOTFIX 06.11.2026 : le verrou des mois clos rend une LISTE, la sonde un TEXTE, comme le
      //  vrai serveur — un `null` y est désormais une lecture tombée, qui arrête la cascade.
      if (nom === "baustelle_lohnmonate_gesperrt") return konstrukteur({ data: [], error: null });
      if (nom === "app_state_probe") return konstrukteur({ data: "ok", error: null });
      return konstrukteur({ data: null, error: null });
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  // HOTFIX 06.11.2026 (H1.1) : un rôle inconnu est un refus ; la session de la Disposition.
  setVerlaufAkteur({ name: "Banc", drole: "master" });
});

/** Un plan qui ne porte QUE des références — le cas qui ouvrait une intention
 *  orpheline. `titel` est le champ que l'audit lisait déjà. */
const planNurRefs = () => ({
  baustelle: "", baustellen: [], alles: false,
  refs: [{ tag: "31.08-06.09.26", bi: 0, titel: "N457 Köln Hbf" }],
  maps: [], weeks: [],
});
/** Le même geste, mais nommé : rien ne doit changer pour lui. */
const planMitNamen = () => ({
  baustelle: "N457 Trier Hbf", baustellen: [], alles: false,
  refs: [{ tag: "31.08-06.09.26", bi: 0, titel: "N457 Trier Hbf" }],
  maps: [], weeks: [],
});

const journal = async () => (await sGet(KASKADE_JOURNAL_KEY, [])) || [];

describe("n°457 ① — un plan sans nom ouvre quand même une intention REPRENABLE", () => {
  it("elle porte ses cibles, lues dans les titres des références", async () => {
    await baustelleSidecarsLoeschen(planNurRefs(), { wer: "Banc", grund: "n457" });
    const eintrag = (await journal()).find((e) => e && e.art);
    expect(eintrag, "aucune intention n'a été ouverte").toBeTruthy();
    expect(eintrag.ziele, "sans cible, la reprise saute l'entrée POUR TOUJOURS")
      .toEqual(["N457 Köln Hbf"]);
  });

  it("et son identifiant ne retombe plus sur le repli « alles »", async () => {
    await baustelleSidecarsLoeschen(planNurRefs(), { wer: "Banc", grund: "n457" });
    const eintrag = (await journal()).find((e) => e && e.art);
    expect(eintrag.id, "toutes les suppressions sans nom se confondaient sur cet identifiant")
      .not.toMatch(/:alles$/);
    expect(eintrag.id).toContain("koln-hbf");
  });

  it("deux suppressions sans nom NE se confondent plus en une seule entrée", async () => {
    await baustelleSidecarsLoeschen(planNurRefs(), { wer: "Banc", grund: "n457" });
    const zweiter = { ...planNurRefs(),
      refs: [{ tag: "31.08-06.09.26", bi: 1, titel: "N457 Mainz Nord" }] };
    await baustelleSidecarsLoeschen(zweiter, { wer: "Banc", grund: "n457" });
    const ids = (await journal()).filter((e) => e && e.art).map((e) => e.id);
    expect([...new Set(ids)].length, "une seule entrée aurait avalé les deux gestes").toBe(2);
  });
});

describe("n°457 ② — un plan NOMMÉ ne change en rien", () => {
  it("ses cibles restent celles du plan, pas celles des références", async () => {
    await baustelleSidecarsLoeschen(planMitNamen(), { wer: "Banc", grund: "n457" });
    const eintrag = (await journal()).find((e) => e && e.art);
    expect(eintrag.ziele).toEqual(["N457 Trier Hbf"]);
    // Le repli ne s'ajoute PAS : sinon une intention en vol changerait
    //  d'identifiant au milieu d'une reprise et se dédoublerait.
    expect(eintrag.ziele).toHaveLength(1);
  });

  it("et les six branches sont déclarées dès l'ouverture, comme avant", async () => {
    await baustelleSidecarsLoeschen(planMitNamen(), { wer: "Banc", grund: "n457" });
    const eintrag = (await journal()).find((e) => e && e.art);
    expect(eintrag.zweige.sort()).toEqual([...KASKADE_ZWEIGE].sort());
  });
});

describe("n°457 ③ — la forme du défaut ne peut pas revenir", () => {
  it("le code lit les titres des références, et en REPLI seulement", () => {
    // Un balayage de forme : la maison a déjà vu un correctif juste défait par
    //  une réécriture qui « simplifiait ». La condition de repli est le cœur
    //  du remède — sans elle, un plan nommé verrait ses cibles enflées par les
    //  titres, et tout identifiant en vol changerait.
    const src = readFileSync(
      resolve(dirname(fileURLToPath(import.meta.url)), "..", "baustelleCascade.js"), "utf8");
    // `refTitel` tout court existe AUSSI plus bas, pour l'audit : le motif
    //  doit viser la variable de l'INTENTION, sinon il passe pour la mauvaise
    //  raison. C'est arrivé ici même à la première écriture.
    expect(src).toMatch(/absichtRefTitel\s*=/);
    expect(src, "le repli doit rester conditionnel")
      .toMatch(/zielNamen\.length \? zielNamen : absichtRefTitel/);
  });
});
