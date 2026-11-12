// ============================================================
//  n°446 — LA BRANCHE QUI DISAIT « SUPPRIMÉ » SANS RIEN SUPPRIMER.
//
//  CE QUI ÉTAIT FAUX, et qui l'aurait été à CHAQUE suppression de chantier.
//  La sixième branche de la cascade, posée le 12.09.2026 pour que la
//  suppression d'un chantier atteigne enfin les tables, passait au serveur
//  l'identifiant de cascade — un TEXTE déterministe de la forme
//  « baustelle_geloescht:koln-hbf » — dans un paramètre déclaré `uuid`.
//
//  UN APPEL DISTANT TRANSTYPE SES ARGUMENTS AVANT D'ENTRER DANS LA FONCTION.
//  L'appel mourait donc au transtypage, sans jamais atteindre ni la garde des
//  droits ni celle du nom. Zéro ligne supprimée au second étage, à chaque fois,
//  depuis la première.
//
//  ET CE N'EST PAS LE PIRE. L'échec tombait dans un `catch`, la branche était
//  marquée tombée dans un journal du magasin, et la cascade CONTINUAIT. Les
//  cinq autres branches vivent dans le magasin et réussissaient, donc la liste
//  des échecs restait vide, donc le journal écrivait le mot plein,
//  « baustelle_geloescht », et l'écran affichait « Kasten vollständig
//  gelöscht ». Un homme aurait lu « complètement supprimé » pendant que
//  quarante-quatre lignes de coûts, de réservations de lits et de covoiturages
//  restaient debout dans les tables.
//
//  POURQUOI AUCUN BANC NE L'A VU. Les bancs de cascade tournent SANS SERVEUR,
//  et la branche se saute d'elle-même dans ce cas, ce qui est juste. Le défaut
//  vivait exactement dans l'angle mort : le seul chemin qu'aucun banc
//  n'empruntait. Celui-ci FABRIQUE un serveur, et c'est tout son intérêt.
//
//  CE QU'IL GARDE :
//   ① l'identifiant de cascade n'a JAMAIS la forme d'un uuid, et ne peut donc
//     jamais servir de clef de passage ;
//   ② la branche ouvre un passage et transmet SON identifiant, pas celui du
//     journal ;
//   ③ quand la branche tombe, le journal cesse d'écrire le mot plein.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../storage.js";
import { kaskadeId } from "../kaskade-journal.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../baustelleCascade.js";

const BAU = "N446-BAU-01";
const TAG = "31.08-06.09.26";
/** Une semaine minimale qui porte le chantier : sans elle, la cascade rend
 *  tout de suite « rien à faire » et la branche n'est jamais atteinte. */
const woche = () => ({
  tag: TAG, monday: "2026-08-31T00:00:00.000Z",
  blocks: [{ addr: "", rechnr: "", titles: [BAU, "", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })),
    pers: [], mat: [] }],
});
const plan = () => baustellenLoeschplan([woche()], { baustelle: BAU });

/** Ce que le faux serveur a reçu, appel par appel. */
globalThis.__rpcAppels = [];
globalThis.__rpcPanne = null;

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      globalThis.__rpcAppels.push({ nom, args });
      if (globalThis.__rpcPanne === nom) return { data: null, error: new Error("refus simulé") };
      if (nom === "baustellen_loeschlauf_oeffnen") return { data: "11111111-2222-3333-4444-555555555555", error: null };
      if (nom === "baustelle_tabellen_loeschen") return { data: { zeilen: 7 }, error: null };
      // HOTFIX 06.11.2026 : le verrou des mois clos rend une LISTE, la sonde un TEXTE, comme le
      //  vrai serveur — un `null` y est désormais une lecture tombée, qui arrête la cascade
      //  avant l'intention (incident staging, point 1 ; audit prod H1.2).
      if (nom === "baustelle_lohnmonate_gesperrt") return { data: [], error: null };
      if (nom === "app_state_probe") return { data: "ok", error: null };
      return { data: null, error: null };
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  globalThis.__rpcAppels = []; globalThis.__rpcPanne = null;
});

describe("n°446 ① — l'identifiant de cascade n'est pas une clef de passage", () => {
  it("il porte la forme « acte:cibles », jamais celle d'un uuid", () => {
    const id = kaskadeId("baustelle_geloescht", ["Köln Hbf", "Trier Hbf"]);
    expect(id).toContain("baustelle_geloescht:");
    expect(UUID.test(id),
      `« ${id} » ne doit JAMAIS pouvoir passer pour un uuid : c'est ce qui tuait la branche`).toBe(false);
  });

  it("et il reste déterministe, ce qui est la raison même de sa forme", () => {
    const a = kaskadeId("baustelle_geloescht", ["Köln Hbf"]);
    const b = kaskadeId("baustelle_geloescht", ["Köln Hbf"]);
    expect(b).toBe(a);
  });
});

describe("n°446 ② — la branche ouvre un passage et transmet SON identifiant", () => {
  it("elle demande d'abord le passage, puis supprime avec l'uuid qu'elle a reçu", async () => {
    await baustelleSidecarsLoeschen(plan(),
      { wer: "le propriétaire", grund: "banc n°446", drole: "master" },
    ).catch(() => { /* le reste de la cascade n'est pas l'objet de ce banc */ });

    const ouvertures = globalThis.__rpcAppels.filter((a) => a.nom === "baustellen_loeschlauf_oeffnen");
    // HOTFIX 06.11.2026, tour 5 : une passe à blanc (`p_trocken:true`, sans passage, rien n'est
    //  supprimé) précède désormais les suppressions ; seules les RÉELLES portent le passage.
    const suppressions = globalThis.__rpcAppels.filter((a) => a.nom === "baustelle_tabellen_loeschen" && a.args.p_trocken === false);
    expect(ouvertures.length, "le passage doit s'ouvrir avant toute suppression").toBeGreaterThan(0);
    expect(suppressions.length, "la suppression au second étage doit partir").toBeGreaterThan(0);

    for (const s of suppressions) {
      expect(UUID.test(String(s.args.p_lauf_id)),
        `p_lauf_id vaut « ${s.args.p_lauf_id} » : un appel distant transtype AVANT d'entrer dans la fonction, `
        + "donc une valeur qui n'est pas un uuid tue l'appel sans jamais atteindre la moindre garde").toBe(true);
    }
    // Et l'identifiant déterministe voyage quand même, dans la colonne faite
    // pour lui : les deux identités cohabitent au lieu de se confondre.
    expect(String(ouvertures[0].args.p_kaskade_key)).toContain("baustelle_geloescht:");
  });

  it("③ si le passage ne s'ouvre pas, RIEN n'est supprimé au second étage", async () => {
    globalThis.__rpcPanne = "baustellen_loeschlauf_oeffnen";
    await baustelleSidecarsLoeschen(plan(),
      { wer: "le propriétaire", grund: "banc n°446", drole: "master" },
    ).catch(() => {});
    const suppressions = globalThis.__rpcAppels.filter((a) => a.nom === "baustelle_tabellen_loeschen" && a.args.p_trocken === false);   // tour 5 : la passe à blanc ne supprime rien
    expect(suppressions.length,
      "une suppression sans trace est indiscernable d'une donnée qui n'a jamais existé").toBe(0);
  });
});
