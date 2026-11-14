// ============================================================
//  URGENCE 14.10.2026 (soir) — PROPRIETAIRE, MOT POUR MOT :
//   · « les änderung ne sont pas en echtzeit… on ne doit pas prüfen et senden
//     un update… on a pas besoin de bestätigen un changement ça doit se faire
//     tout seul » ;
//   · « quand on fait un update quand quelqu'un travaille sur l'app ça le
//     déconnecte » ;
//   · « le nom du mitarbeiter ne sort pas » (la ligne « Du bist Sakra » était
//     blanche sur blanc sous le thème .maapp) ;
//   · « quand on le replanifie à ce même chantier le nom du chantier est
//     barré » (une Schicht « nicht bestätigt » portait la classe `storno`) ;
//   · « la fonction 310 doit complètement disparaître de tout, et la
//     définition de SAS doit être adaptée » (SAS = Schaltantragsteller).
//
//  Ce banc tient les cinq règles par la SOURCE et par la FILE (storage.js
//  joué avec une session morte, puis revenue). Les bancs d'avant (n°404,
//  S41, n°339…) ont été recalés sur la règle du 14.10 ; celui-ci est le
//  témoin de la décision.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "./_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const APP = quelle();
const STYLES = lies("../styles.js");
const SPEICHER = lies("../lib/storage.js");
const SUPA = lies("../supabase.js");
const SW = lies("../../public/sw.js");
const MAIN = lies("../main.jsx");

const ERR_ABGELAUFEN = { code: "42501", message: "permission denied for table app_state", status: 401 };

function stubWelt() {
  const lager = new Map(); const setKeys = []; let wirft = null;
  const teamSpeicher = {
    async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v) { setKeys.push(k); if (wirft) throw wirft; lager.set(k, v); return { version: 2 }; },
    sitzungBeenden() {}, subscribe() { return () => {}; },
  };
  return { lager, setKeys, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; } };
}

describe("① la file : une session morte ne retient plus rien — la saisie repart seule", () => {
  let welt, S;
  beforeEach(async () => {
    welt = stubWelt();
    const m = new Map();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
    vi.resetModules();
    S = await import("../lib/storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("saisie pendant un 401 → en file avec sa cause, SANS attendre un OK ; session revenue → partie, sans geste", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:material", { ausgabe: { menge: 1 } });
    const [e] = S.ausstehendeSchreibungen();
    expect(e.grund, "la cause reste écrite").toBe("sitzung");
    expect(e.wartetAufBestaetigung, "mais elle ne RETIENT plus").toBe(false);
    expect(S.ausstandBestaetigen("state:material"), "rien à confirmer").toBe(false);
    welt.heile();
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(1);
    expect(r.zurueckgehalten).toBe(0);
    expect(JSON.parse(welt.lager.get("state:material"))).toEqual({ ausgabe: { menge: 1 } });
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
  });

  // 22.10.2026 — LA RÈGLE DU 14.10 VA AU BOUT. Ici, la collision « attendait
  // toujours un OK » ; Proprietaire, le 22.10 : « tout doit se faire
  // automatiquement, sans qu'on ne clique sur ok ». Elle se règle désormais
  // seule (relue, fusionnée, renvoyée) : voir urgence-2210-nichts-wartet-auf-ok.
  it("22.10 : une COLLISION ne retient plus non plus — la cause reste écrite, la saisie repart seule", async () => {
    welt.wirf(Object.assign(new Error("conflict"), { kollision: true }));
    await S.sSet("plan:week:KW42", { a: 1 }).catch(() => {});
    welt.heile();
    S.schreibungVormerken("plan:week:KW42", { a: 2 });
    const [e] = S.ausstehendeSchreibungen();
    expect(e.grund).toBe("kollision");
    expect(e.wartetAufBestaetigung, "plus aucun OK à donner").toBe(false);
    expect((await S.ausstandSenden()).gesendet, "elle part, sans geste").toBe(1);
    expect(JSON.parse(welt.lager.get("plan:week:KW42"))).toEqual({ a: 2 });
  });

  it("SOURCE : HALTEGRUENDE sans « sitzung », la cause gardée par BEKANNTE_GRUENDE", () => {
    // 14.11.2026 (train 41, M4.SOCLE-RESEAU, item G5) — L'ÉPINGLE LIT LES DEUX ENSEMBLES, ELLE NE LES RECOPIE PLUS.
    // G5 ajoute « veraltet » aux deux (interrupteur offline:ausstand_verfall, AUS) : l'épingle au caractère
    // devenait rouge alors que RIEN de ce que dit le titre n'avait bougé. Ce que ce banc garde, et qui vit
    // toujours : « sitzung » est ABSENT de HALTEGRUENDE (une session morte ne retient pas l'écriture) et
    // PRÉSENT dans BEKANNTE_GRUENDE (le motif est alors gardé tel quel au lieu de devenir « netz »). La
    // troisième chaîne reste épinglée au caractère. Un ensemble qui disparaît ou change de nom reste ROUGE.
    const satz = (nom) => {
      const m = new RegExp(`const ${nom}=new Set\\(\\[([^\\]]*)\\]\\)`).exec(SPEICHER);
      expect(m, nom + " introuvable dans storage.js").toBeTruthy();
      return m[1].split(",").map((x) => x.trim().replace(/^"|"$/g, ""));
    };
    const halte = satz("HALTEGRUENDE"), bekannt = satz("BEKANNTE_GRUENDE");
    expect(halte, "HALTEGRUENDE retient kollision et verweigert").toEqual(expect.arrayContaining(["kollision", "verweigert"]));
    expect(halte, "« sitzung » ne retient PAS l'écriture").not.toContain("sitzung");
    expect(bekannt, "« sitzung » est un motif connu, gardé tel quel").toContain("sitzung");
    expect(bekannt, "tout ce qui retient est aussi connu (sinon le motif deviendrait « netz »)").toEqual(expect.arrayContaining(halte));
    expect(SPEICHER).toContain('grund:BEKANNTE_GRUENDE.has(grund)?grund:"netz"');
  });
});


describe("③ un 401 n'est une session morte qu'après un renouvellement raté", () => {
  it("sitzungBeenden renouvelle d'abord, et ne ferme que sur un refus définitif", () => {
    const bloc = (SUPA.match(/async sitzungBeenden\(\) \{[\s\S]*?\n {2}\},/) || [""])[0];
    expect(bloc).toContain("await supabase.auth.refreshSession()");
    const i = bloc.indexOf("refreshSession"); const j = bloc.indexOf('signOut({ scope: "local" })');
    expect(i, "renouveler AVANT de fermer").toBeLessThan(j);
    expect(bloc).toContain("return false; }");
    expect(bloc).toContain("return true;");
  });
});

describe("④ une nouvelle version ne recharge personne sous les doigts", () => {
  it("le worker annonce, la page recharge après la saisie", () => {
    expect(SW).not.toContain("client.navigate(");
    expect(SW).toContain('client.postMessage({ typ: "neue-version", build: BUILD })');
    expect(MAIN).toContain('e.data.typ !== "neue-version"');
    expect(MAIN).toContain("nachDerEingabe(() => saisieLaeuftIrgendwo(), () => window.location.reload())");
  });
});

describe("⑤ l'écran du Mitarbeiter", () => {
  it("une Schicht « nicht bestätigt » n'est pas barrée ; seule une annulée l'est", () => {
    expect(APP).toContain('className={"mcard"+(!e.wirk.zaehlt&&!e.unbestaetigt?" storno":"")');
    expect(APP).not.toContain('className={"mcard"+(!e.wirk.zaehlt?" storno":"")');
  });
  it("« Du bist Sakra dieser Schicht » se lit sous le thème .maapp (plus blanc sur blanc)", () => {
    expect(STYLES).toContain(".maapp .mc-sakra.self{color:var(--tinte)}");
    const i = STYLES.indexOf(".maapp :is(.sm-s-zeit,.sm-kopfpunkte");
    const j = STYLES.indexOf(".maapp .mc-sakra.self{color:var(--tinte)}");
    expect(j, "la couleur vient APRÈS la règle qui retire le fond").toBeGreaterThan(i);
  });
});

describe("⑥ SAS = Schaltantragsteller ; 310 n'existe nulle part dans le code", async () => {
  const F = await import("../lib/funktionen.js");
  const K = await import("../lib/kunden.js");
  it("le catalogue nomme 300 SAS « Schaltantragsteller », et aucune fonction 310", () => {
    const sas = F.FUNKTIONS_KATALOG.find((f) => f.code === "300");
    expect(sas.kuerzel).toBe("SAS");
    expect(sas.name).toBe("Schaltantragsteller");
    expect(F.FUNKTIONS_KATALOG.some((f) => f.code === "310"), "310 n'est pas une fonction de la maison").toBe(false);
    expect(F.funktionsCode("310 SAT"), "un sigle inconnu ne se lit pas").toBeNull();
    expect(F.funktionsCode("SAS")).toBe("300");
  });
  it("« O » est la lettre SÛRE de 300 sur le FWD comme sur InfraGO", () => {
    expect(K.ROLLEN_VERBOTEN).toEqual({});
    const fwd = { name: "FWD-Kunde", lnwTyp: K.LNW_FWD };
    expect(K.rollenCodeFuer(fwd, "300 SAS").code).toBe("O");
    expect(K.rollenCodeFuer({ name: "Infra", lnwTyp: K.LNW_INFRAGO }, "300 SAS").code).toBe("O");
  });
});
