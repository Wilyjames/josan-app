// ============================================================
//  LOT H2 · storage.js:888 (sSet → ausstandMerken « verweigert ») — CE QUE LE
//  SERVEUR A REFUSÉ NE PASSE PAS TOUT SEUL QUAND LES DROITS CHANGENT.
//
//  Audit H2 [mineur] : une écriture refusée par RLS est gardée en file et
//  retentée automatiquement (une fois pour « verweigert », toutes les 5 min
//  pour « teil_verweigert ») : dès qu'un admin donne le droit, elle passe —
//  sous des droits que la saisie d'origine n'avait pas (incident staging :
//  rechte_setzen pendant que la file se vidait).
//
//  Règle tenue : l'entrée porte l'empreinte des droits sous lesquels elle a
//  été refusée. Empreinte différente, ou inconnue : rien ne part tout seul,
//  « verweigert » part au Papierkorb SANS nouvel
//  essai (conservée, visible) ; « teil_verweigert » reste retenue en file. Seul
//  un geste explicite (ausstandWiederherstellen / teilErneutSenden) la relâche.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { stubWelt, stubLocalStorage, montieren, platte, TUNNEL, A } from "./_file-konten-welt.js";

const ZEILEN_ALT = [{ rolle: "lohn", permission: "schreiben.lohn" }];
const ZEILEN_NEU = [{ rolle: "lohn", permission: "schreiben.lohn" }, { rolle: "lohn", permission: "schreiben.buero" }];

describe("H2 · storage.js:888 — refus de droit puis changement de droits", () => {
  let welt, ls, S, R;
  beforeEach(async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    welt = stubWelt(); ls = stubLocalStorage();
    S = await montieren(welt, ls);
    R = await import("../../lib/rechteSpeicher.js");
    R.setRechteZeilen(ZEILEN_ALT);
    welt.anmelden(A);
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① « verweigert » : l'admin donne le droit — RIEN ne part tout seul, l'entrée reste garée et visible", async () => {
    welt.rlsSetzen((k) => k === "state:buero");
    await expect(S.sSet("state:buero", { kosten: 400 })).rejects.toBeTruthy();
    expect(platte(ls)["state:buero"].grund).toBe("verweigert");

    R.setRechteZeilen(ZEILEN_NEU);          // rechte_setzen
    welt.rlsSetzen(null);                   // le serveur laisse désormais passer
    const r = await S.ausstandSenden();
    expect(welt.schreibungen.filter((s) => s.k === "state:buero"), "aucune écriture automatique sous les droits nouveaux").toHaveLength(0);
    expect(r.gesendet).toBe(0);
    // garée : mise de côté au Papierkorb (conservée, visible, récupérable) — pas de nouvel essai
    expect(S.beiseiteGelegteSchreibungen().map((x) => x.key), "visible comme mise de côté").toContain("state:buero");
    expect(ls.getItem("ausstand:papierkorb"), "conservée avec sa saisie").toContain("400");

    // le geste explicite (« Wiederherstellen ») la relâche
    expect((await S.ausstandWiederherstellen("state:buero", "A")).ok).toBe(true);
    await S.ausstandSenden();
    expect(welt.schreibungen.filter((s) => s.k === "state:buero"), "partie sur le geste").toHaveLength(1);
  });

  it("② « verweigert » sans table de droits connue : dans le doute, rien ne part tout seul", async () => {
    R.setRechteZeilen([]);                  // table illisible
    welt.rlsSetzen((k) => k === "state:buero");
    await expect(S.sSet("state:buero", { kosten: 300 })).rejects.toBeTruthy();
    welt.rlsSetzen(null);
    await S.ausstandSenden();
    expect(welt.schreibungen.filter((s) => s.k === "state:buero")).toHaveLength(0);
    expect(ls.getItem("ausstand:papierkorb"), "conservée").toContain("300");
  });

  it("③ « teil_verweigert » : après la pause, un changement de droits ne la relance pas ; « erneut versuchen » oui", async () => {
    welt.teamSpeicher.teilSchluessel = (k) => k === "state:msgs";
    welt.teamSpeicher.teilVorlesen = async () => {};
    welt.teamSpeicher.alsTeilGelesen = (k) => k === "state:msgs";   // comme supabase.js:223 — la clé est toujours lue en part (sans cette réponse, le doute la gare « teil_umfang », H2 · supabase.js:353)
    welt.wirf(TUNNEL());
    await S.sSet("state:msgs", [{ id: "x9", text: "hors ligne" }]).catch(() => {});
    welt.heile();
    welt.rlsSetzen((k) => k === "state:msgs");
    await S.ausstandSenden();
    expect(platte(ls)["state:msgs"].grund).toBe("teil_verweigert");

    R.setRechteZeilen(ZEILEN_NEU);
    welt.rlsSetzen(null);
    const jetzt = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(jetzt + 6 * 60 * 1000);   // la pause de 5 min est passée
    await S.ausstandSenden();
    expect(welt.schreibungen.filter((s) => s.k === "state:msgs"), "pas de relance seule après changement de droits").toHaveLength(0);
    expect(S.teilAbgelehnteSchreibungen().map((x) => x.key), "visible au bandeau").toContain("state:msgs");

    await S.teilErneutSenden();
    expect(welt.schreibungen.filter((s) => s.k === "state:msgs"), "le geste la relâche").toHaveLength(1);
  });

  it("④ mêmes droits : le comportement d'avant tient (un essai, puis la corbeille, rien de perdu)", async () => {
    welt.rlsSetzen((k) => k === "state:buero");
    await expect(S.sSet("state:buero", { kosten: 100 })).rejects.toBeTruthy();
    await S.ausstandSenden();
    expect(welt.schreibungen).toHaveLength(0);
    expect(JSON.stringify([platte(ls), S.beiseiteGelegteSchreibungen ? S.beiseiteGelegteSchreibungen() : null, ls._m.get("ausstand:verworfen")])).toContain("100");
  });
  it("⑤ tour 2 · un autre onglet remplace l'entrée refusée PENDANT le tour : la garde 888 ne jette pas la saisie neuve", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:erste", { a: 1 }).catch(() => {});
    welt.heile();
    welt.rlsSetzen((k) => k === "state:buero");
    await expect(S.sSet("state:buero", { kosten: 400 })).rejects.toBeTruthy();
    expect(platte(ls)["state:buero"].grund).toBe("verweigert");
    R.setRechteZeilen(ZEILEN_NEU); welt.rlsSetzen(null);   // la garde 888 tirera sur state:buero
    const setOrig = welt.teamSpeicher.set;
    welt.teamSpeicher.set = async (k, v, erw) => {
      if (k === "state:erste") {                         // pendant l'envoi de la clé précédente, un AUTRE onglet écrit le disque partagé
        const o = platte(ls); o["state:buero"] = { json: JSON.stringify({ kosten: 999 }), ts: Date.now() + 1, grund: "netz", konto: A };
        ls.setItem("ausstand:schreiben", JSON.stringify(o));
      }
      return setOrig(k, v, erw);
    };
    await S.ausstandSenden();
    const ueberall = (ls.getItem("ausstand:schreiben") || "") + (ls.getItem("ausstand:papierkorb") || "") + JSON.stringify(welt.schreibungen);
    expect(ueberall, "la saisie neuve (999) n'est pas perdue").toContain("999");
  });
});
