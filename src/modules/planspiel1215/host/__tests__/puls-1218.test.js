// ============================================================
//  JUMEAU LIVE 1218 · E1 — le pouls vide (clé planspiel:jumeau_live_1218, étude V2·3 §E1). DONNÉES INVENTÉES.
//   ① la clé : seul « an » allume ; absente, « aus », « ja », « AN », illisible → AUS ;
//   ② AUS : pulsStarten rend une fonction d'arrêt vide — 0 abonnement (storage, Broadcast, rechte), 0 minuterie, rien lu ;
//   ③ AN : (E1) le pouls était vide ; (E2) il écoute les sonnettes — 0 minuterie sans sonnette, arrêt idempotent ;
//   ④ le texte : puls.js n'importe rien de dynamique, ne lit ni n'écrit en base ; le montage dans PlanspielBuehne complète
//      une ligne existante (useEffect au montage, arrêt au démontage), l'import une autre ; aucune ligne ajoutée.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { JUMEAU_LIVE_SCHALTER, jumeauLiveAn } from "../schalter.js";
import { pulsStarten } from "../puls.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "18162ffef6";   // la tête de reprise/v2-ecrans-1217 (P1 compris), d'où part le lot
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });

let spione;
beforeEach(() => {
  const storage = { subscribe: vi.fn(() => () => {}), get: vi.fn() };
  vi.stubGlobal("window", { storage, addEventListener: vi.fn(), document: undefined });
  spione = {
    storage,
    fenster: globalThis.window.addEventListener,
    setTimeout: vi.spyOn(globalThis, "setTimeout"),
    setInterval: vi.spyOn(globalThis, "setInterval"),
  };
});
afterEach(() => { schalterLeserSetzen(null); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const nichtsGetan = () => {
  expect(spione.storage.subscribe).not.toHaveBeenCalled();
  expect(spione.storage.get).not.toHaveBeenCalled();
  expect(spione.fenster).not.toHaveBeenCalled();
  expect(spione.setTimeout).not.toHaveBeenCalled();
  expect(spione.setInterval).not.toHaveBeenCalled();
};

describe("① la clé planspiel:jumeau_live_1218", () => {
  it("le nom validé par la coordination", () => { expect(JUMEAU_LIVE_SCHALTER).toBe("planspiel:jumeau_live_1218"); });
  it.each([[undefined], ["aus"], ["ja"], ["AN"], ["true"], [""]])("valeur %s : AUS", (v) => {
    schalterLeserSetzen(() => (v === undefined ? {} : { [JUMEAU_LIVE_SCHALTER]: v }));
    expect(jumeauLiveAn()).toBe(false);
  });
  it("« an » : AN ; lecteur qui jette : AUS", () => {
    schalterLeserSetzen(() => ({ [JUMEAU_LIVE_SCHALTER]: "an" }));
    expect(jumeauLiveAn()).toBe(true);
    expect(jumeauLiveAn(() => { throw new Error("illisible"); })).toBe(false);
  });
});

describe("② AUS : rien", () => {
  it.each([[undefined], ["aus"], ["ja"]])("clé %s : arrêt vide, 0 abonnement, 0 minuterie", (v) => {
    schalterLeserSetzen(() => (v === undefined ? {} : { [JUMEAU_LIVE_SCHALTER]: v }));
    const stop = pulsStarten();
    expect(typeof stop).toBe("function");
    stop(); stop();
    nichtsGetan();
  });
  it("porte des bancs : an() qui jette = AUS", () => {
    const stop = pulsStarten({ an: () => { throw new Error("x"); } });
    stop();
    nichtsGetan();
  });
  it("la même fonction d'arrêt vide à chaque fois (rien n'est créé)", () => {
    expect(pulsStarten({ an: () => false })).toBe(pulsStarten({ an: () => false }));
  });
});

// E2 (18.12, lot « sonnettes ») : AN, le pouls n'est plus vide — il s'abonne aux sonnettes qui existent déjà ; ce qui reste vrai
// d'E1 : aucune minuterie sans sonnette, arrêt idempotent qui rend tout. Le détail : puls-sonnettes-1218.test.js.
describe("③ AN (E2) : abonné aux sonnettes, aucune minuterie sans sonnette", () => {
  it("démarrer / arrêter : le canal app_state_rt écouté, 0 minuterie, 0 lecture ; l'arrêt rend l'abonnement, idempotent", () => {
    const ab = vi.fn(); spione.storage.subscribe.mockImplementation(() => ab);
    // la porte « zwilling » lit la clé zwilling:ein_zustand_1213 par backendFlag, dont le battement (sitzungsPoll) démarre à
    // sa PREMIÈRE lecture ; dans l'app il tourne depuis le démarrage : ce n'est pas une minuterie du pouls → porte isolée ici.
    const stop = pulsStarten({ an: () => true, porten: { zwilling: () => () => {} } });
    expect(typeof stop).toBe("function");
    expect(spione.storage.subscribe).toHaveBeenCalledTimes(1);
    expect(spione.storage.get).not.toHaveBeenCalled();
    expect(spione.setTimeout).not.toHaveBeenCalled();
    expect(spione.setInterval).not.toHaveBeenCalled();
    stop(); stop();
    expect(ab).toHaveBeenCalledTimes(1);
  });
});

describe("④ le texte et le montage", () => {
  it("puls.js : aucun import dynamique, aucune lecture ni écriture en base", () => {
    const q = lies("src/modules/planspiel1215/host/puls.js");
    expect(q).not.toMatch(/import\s*\(/);
    expect(q).not.toMatch(/\.rpc\(|\.from\(|supabase|fetch\(/);
  });
  // HOTFIX 19.12. (fix:planspiel_keine_fakezahlen_1219, accord COORD 07:34Z) : une 3e ligne complétée, nommée — la marque posée
  // AVANT planspielStarten ; son import complète la ligne de l'import du pouls. Toujours aucune ligne ajoutée.
  it("PlanspielTor.jsx : aucune ligne ajoutée ; l'import et le démarrage du pouls + la marque keine_fakezahlen complètent trois lignes existantes", () => {
    const p = "src/modules/planspiel1215/host/PlanspielTor.jsx";
    // C2-PLAN-QUELLEN 22.12. (fix:planspiel_stand_heute_1222) : trois fragments nommés, chacun trouvé une seule fois et ramené à sa forme d'avant
    const HEUTE = [['import { heuteLaden } from "./plan1222/heute/platz.js"; ', ""], ["altLaden(altAn), heuteLaden(datenLaden)]).then(([gen, alt, heute]) => {", "altLaden(altAn)]).then(([gen, alt]) => {"],
      [" if (heute && !app.heute) app.heute = heute;   // PLAN 1222 (fix:planspiel_stand_heute_1222 ; AUS : null, rien)", ""],
      // C2-PLAN-PROFILE 22.12. (planspiel:plan_konzept_1222) : « Im Planspiel zeigen » d'un écran ouvre l'onglet ; AUS : planZielDa() est faux, « zwilling »
      ['import { planZielDa } from "./plan1222/profile/planZiel.js"; ', ""], ['useState(() => (planZielDa() ? "planspiel" : "zwilling"));   // PLAN 22.12 : « Im Planspiel zeigen » d\'un écran ; AUS : toujours « zwilling »', 'useState("zwilling");']];
    // FASSUNG 1223 (planspiel:fassung_1223, ordre du Chef 23.12.) : LISTE FERMÉE de deux compléments nommés (l'import du bouton à la fin de la
    // ligne des imports de schalter.js, le bouton à la fin de la ligne qui ferme la rangée des onglets), chacun trouvé une seule fois et retiré.
    const FASSUNG = [[" import { FassungKnopf } from \"./fassungKnopf1223.jsx\";   /* FASSUNG 1223 (planspiel:fassung_1223 ; AUS : null, rien) */", ""], ["<FassungKnopf profil={profil} />{/* FASSUNG 1223 */}", ""],
      ['onClick={() => setReiter("planspiel")}>{tt("Leitwerk")}</button>', 'onClick={() => setReiter("planspiel")}>{tt("Planspiel")}</button>']];   // 7920a623274 (Chef, 23.12) : le nom lu devient « Leitwerk »
    // 7920a623274 (Chef, 23.12.) : « Leitwerk » remplace « Planspiel » dans ce qui se lit, un mot sur l'onglet
    const NAME = [["{tt(\"Leitwerk\")}</button>", "{tt(\"Planspiel\")}</button>"]];
    const ohneHeute = [...HEUTE, ...FASSUNG, ...NAME].reduce((t, [n, v]) => { expect(t.split(n).length - 1, n).toBe(1); return t.replace(n, () => v); }, lies(p));
    const jetzt = ohneHeute.split("\n"), vorher = basis(p).split("\n");
    expect(jetzt.length).toBe(vorher.length);
    const anders = jetzt.map((z, i) => [z, vorher[i]]).filter(([z, v]) => z !== v);
    expect(anders).toHaveLength(3);
    for (const [z, v] of anders) expect(z.startsWith(v), z).toBe(true);
    expect(anders[0][0]).toContain('import { pulsStarten } from "./puls.js";');
    expect(anders[0][0]).toContain('import { ohneFakezahlenAn } from "./schalter.js";');
    expect(anders[1][0]).toMatch(/const ref = useRef\(null\); useEffect\(\(\) => pulsStarten\(\), \[\]\);/);
    expect(anders[2][0]).toMatch(/const app = \(typeof window !== "undefined" && window\.PL_APP\) \|\| \{ profil, leitung: PLANSPIEL_LEITUNG\.includes\(profil\) \};   if \(ohneFakezahlenAn\(\)\) app\.ohneFakezahlen = true; else if \(app\.ohneFakezahlen\) delete app\.ohneFakezahlen;/);
  });
  it("la fiche dit son Rückweg, l'index la porte", () => {
    expect(lies("docs/schalter/planspiel-jumeau-live-1218.md")).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[JUMEAU_LIVE_SCHALTER]).toBe(true);
  });
});
