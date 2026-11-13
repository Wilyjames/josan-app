// ============================================================
//  HOTFIX 13.11 · « L'Einsatzleiter planifie ; quand il y a un update et que
//  l'écran se réactualise, ses modifications ne sont pas prises en compte ;
//  il doit ressaisir chaque fois. »
//
//  LA CAUSE MESURÉE. La garde anti-écho du rafraîchissement (App.jsx,
//  `inTipparbeit`) ne voyait que la frappe EN ATTENTE (`hatOffene`) et une
//  écriture locale de `plan:week:<tag>` dans les 1600 ms. En mode `tables`
//  (UMZUG D9), la semaine part par RPC : AUCUNE marque n'est posée avant la
//  réponse du serveur (kvVomServerMerken, après le réseau). Pendant tout le
//  vol (relecture + fusion + RPC), la semaine passait pour « libre » :
//    1. le temps réel (écho de la saisie d'avant, un collègue, le filet de
//       20 s / 2 min, le retour au premier plan) relit la semaine AVANT le
//       commit et la remet à l'écran, sans la saisie ;
//    2. la réponse du serveur arrive, mais `serverWocheUebernehmen` ne la pose
//       que si l'écran montre encore la semaine envoyée : il montre la
//       relecture, donc la réponse est jetée ;
//    3. la saisie a disparu de l'écran ; la base W2 est celle de la relecture.
//       L'Einsatzleiter ressaisit.
//
//  Le banc rejoue ce chemin avec la VRAIE file (schreibfile.js), la VRAIE
//  garde (le texte d'App.jsx, évalué tel quel) et la VRAIE pose de réponse
//  (planAntwortUebernehmen.js). Aucun réseau.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { schreibFile } from "../lib/schreibfile.js";
import { antwortUmbasieren, serverWocheUebernehmen } from "../lib/planAntwortUebernehmen.js";
import { eingabeBeginnt, eingabeLaeuft, eingabenVergessen, saisieLaeuftIrgendwo, aktivitaetVergessen } from "../modules/pwa/neue-version.js";

const APP = readFileSync(resolve(__dirname, "../legacy/App.jsx"), "utf8");

/** La garde d'App.jsx, extraite et évaluée telle qu'elle est écrite. */
function gardeAusApp(saveT, kuerzlichGeschrieben) {
  const m = APP.match(/const inTipparbeit=\(tag\)=>([\s\S]*?);\n/);
  expect(m, "la garde `inTipparbeit` est lue dans App.jsx").toBeTruthy();
  // eslint-disable-next-line no-new-func
  return new Function("saveT", "kuerzlichGeschrieben", "return (tag)=>" + m[1])(saveT, kuerzlichGeschrieben);
}

afterEach(() => { vi.useRealTimers(); eingabenVergessen(); aktivitaetVergessen(); });

const TAG = "2026-W47";
const W0 = { tag: TAG, monday: "2026-11-16", blocks: [{ id: "b1", name: "Karlsruhe West", zellen: { mo: "" } }] };
const W1 = { tag: TAG, monday: "2026-11-16", blocks: [{ id: "b1", name: "Karlsruhe West", zellen: { mo: "Fahrer A" } }] };

describe("HOTFIX 13.11 · une écriture du plan EN VOL n'est jamais écrasée par une relecture", () => {
  it("① la file dit qu'une semaine est en cours d'écriture, du minuteur jusqu'à la réponse", async () => {
    vi.useFakeTimers();
    let loesen;
    const f = schreibFile({ verzoegerung: 400, schreiben: () => new Promise((r) => { loesen = r; }) });
    f.plane(TAG, W1);
    await vi.advanceTimersByTimeAsync(400);                 // l'écriture est partie, pas revenue
    expect(f.hatOffene(TAG), "plus en attente (contrat inchangé)").toBe(false);
    expect(typeof f.schreibtGerade, "la file sait dire « en vol »").toBe("function");
    expect(f.schreibtGerade(TAG), "en vol").toBe(true);
    loesen();
    await vi.advanceTimersByTimeAsync(0);
    expect(f.schreibtGerade(TAG), "revenue : libre").toBe(false);
  });

  it("② LE DÉFAUT : relecture pendant le vol → la saisie disparaît de l'écran", async () => {
    vi.useFakeTimers();
    let d = { weeks: [W0] };
    const setData = (fn) => { d = fn(d); };
    let commit;
    const saveT = { current: null };
    saveT.current = schreibFile({ verzoegerung: 400, schreiben: async (tag, w) => {
      const server = await new Promise((r) => { commit = r; });   // le serveur répond plus tard
      const u = antwortUmbasieren(tag, w, server, saveT.current);
      setData((x) => serverWocheUebernehmen(x, tag, u.ersetzt, u.woche));
    } });
    const garde = gardeAusApp(saveT, () => false);         // RPC : aucune marque avant la réponse

    // L'Einsatzleiter pose « Fahrer A » ; l'écran le montre tout de suite.
    setData((x) => ({ ...x, weeks: [W1] }));
    saveT.current.plane(TAG, W1);
    await vi.advanceTimersByTimeAsync(400);                 // l'écriture vole

    // Le temps réel relit la semaine : la lecture part AVANT le commit.
    const relecture = W0;
    if (!garde(TAG)) setData((x) => ({ ...x, weeks: [relecture] }));   // App.jsx : `if(!inTipparbeit(tag)&&antwortAnwenden(…))`

    commit(W1);                                             // le serveur a pris la saisie
    await vi.advanceTimersByTimeAsync(0);

    expect(d.weeks[0].blocks[0].zellen.mo, "la saisie reste à l'écran").toBe("Fahrer A");
  });

  it("③ App.jsx : la garde du rafraîchissement compte l'écriture en vol", () => {
    const m = APP.match(/const inTipparbeit=\(tag\)=>([\s\S]*?);\n/);
    expect(m && m[1]).toContain("schreibtGerade");
  });
});

describe("HOTFIX 13.11 · le rechargement d'une mise à jour attend la fin des écritures du plan", () => {
  it("④ une écriture du plan en attente OU en vol retient le rechargement ; finie, elle le libère", async () => {
    vi.useFakeTimers();
    let loesen;
    const f = schreibFile({ verzoegerung: 400, belegen: (k) => eingabeBeginnt("plan:schreiben:" + k),
      schreiben: () => new Promise((r) => { loesen = r; }) });
    expect(eingabeLaeuft()).toBe(false);
    f.plane(TAG, W1);
    expect(saisieLaeuftIrgendwo(null, { ohneHand: true }), "en attente : la page ne se recharge pas").toBe(true);
    await vi.advanceTimersByTimeAsync(400);
    expect(saisieLaeuftIrgendwo(null, { ohneHand: true }), "en vol : la page ne se recharge pas").toBe(true);
    f.plane(TAG, { ...W1, x: 2 });                         // une frappe de plus pendant le vol
    loesen();
    await vi.advanceTimersByTimeAsync(0);
    expect(eingabeLaeuft(), "la frappe suivante attend encore").toBe(true);
    await vi.advanceTimersByTimeAsync(400);
    loesen();
    await vi.advanceTimersByTimeAsync(0);
    expect(eingabeLaeuft(), "tout est parti : le rechargement peut passer").toBe(false);
  });

  it("⑤ une écriture qui échoue libère aussi (la voix a parlé, rien ne reste coincé)", async () => {
    vi.useFakeTimers();
    const f = schreibFile({ verzoegerung: 400, belegen: (k) => eingabeBeginnt("plan:schreiben:" + k),
      schreiben: async () => { throw new Error("kasten_geaendert"); }, aufFehler: () => {} });
    f.plane(TAG, W1);
    expect(eingabeLaeuft()).toBe(true);
    await vi.advanceTimersByTimeAsync(400);
    expect(eingabeLaeuft()).toBe(false);
  });

  it("⑥ App.jsx : la file du plan s'inscrit au registre des saisies", () => {
    expect(APP).toMatch(/saveT\.current=schreibFile\(\{belegen:\(k\)=>eingabeBeginnt\("plan:schreiben:"\+k\),/);
  });
});
