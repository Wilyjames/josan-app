// Z1, 25.12.2026 · lesen:still_1225 : ce que le canal temps réel atteste inchangé ne repart pas ; au moindre doute, la demande part. Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import { stillLesen, stillNachZeugnis, schluesselDer, istReleve, STILL_MS, ZEUGNIS_MS } from "../../lib/stillLesen1225.js";

const B = "https://x.supabase.co/rest/v1/", get = (p) => ({ methode: "GET", url: B + p, body: undefined }), rpc = (n, b) => ({ methode: "POST", url: B + "rpc/" + n, body: JSON.stringify(b) });
describe("schluesselDer : les clés nommées, sinon null", () => {
  it("app_state par une clé ou plusieurs, entre guillemets ou non", () => {
    expect(schluesselDer(get("app_state?select=value&key=eq.state%3Aln"))).toEqual(["state:ln"]);
    expect(schluesselDer(get('app_state?select=key&key=in.(state:a,"plan:week:21.12-27.12.26",state:b)'))).toEqual(["state:a", "plan:week:21.12-27.12.26", "state:b"]);
  });
  it("les portes versionnées ; la part d'un compte ; pas un argument inconnu", () => {
    expect(schluesselDer(rpc("kv_zeilen_neu_lesen", { p_keys: ["state:ln"], p_staende: [null] }))).toEqual(["state:ln"]);
    expect(schluesselDer(rpc("kv_tabellen_lesen_versioniert", { p_keys: ["a"], p_versionen: [3] }))).toEqual(["a"]);
    expect(schluesselDer(rpc("app_state_eigen_lesen", { p_key: "state:conf" }))).toEqual(["state:conf"]); expect(schluesselDer(rpc("app_state_eigen_lesen", {}))).toBeNull();
    for (const t of [rpc("kv_zeilen_lesen", { p_keys: ["a"], p_x: 1 }), rpc("kv_zeilen_lesen", { p_keys: [] }), rpc("zwilling_fakten_lesen", {}),
      get("app_state?select=key,version&updated_at=gt.2026-01-01"), get("app_state?key=like.state:*"), get("app_config?key=eq.read_from"), get("app_state?key=in.()"), { methode: "PATCH", url: B + "app_state?key=eq.a" }]) expect(schluesselDer(t)).toBeNull();
    expect(istReleve(get("app_state?select=key,version,updated_at&updated_at=gt.2026-01-01T00:00:00Z"))).toBe(true);
  });
});

describe("la réponse gardée ne sert que si tout tient", () => {
  let L, zeit, an, signal, kanalSeit; const A = (text = "[1]", status = 200) => ({ status, text, headers: [] });
  const lege = (n = "q", keys = ["k"], a = A()) => { const m = L.marke(); zeit += 5; L.legen(n, keys, m, a); };
  beforeEach(() => { zeit = 1000; an = true; signal = {}; kanalSeit = 0; L = stillLesen({ an: () => an, uhr: () => zeit, still: (k, ab) => kanalSeit !== null && kanalSeit <= ab && !(signal[k] >= ab) }); });
  it("servie tant que rien n'a sonné, jusqu'à la limite d'âge", () => {
    lege(); zeit += STILL_MS - 10; expect(L.holen("q").text).toBe("[1]"); zeit += 20; expect(L.holen("q")).toBeNull();
  });
  it("un signal de la clé (même pendant la lecture), un canal coupé ou rouvert, l'interrupteur éteint : elle repart", () => {
    lege(); signal.k = zeit; expect(L.holen("q")).toBeNull();
    const m = L.marke(); signal.k = zeit + 1; zeit += 5; L.legen("q", ["k"], m, A()); expect(L.zahl()).toBe(0);
    signal = {}; lege(); kanalSeit = null; expect(L.holen("q")).toBeNull();
    kanalSeit = 0; lege(); kanalSeit = zeit; expect(L.holen("q")).toBeNull();
    kanalSeit = 0; lege(); an = false; expect(L.holen("q")).toBeNull();
  });
  it("une clé sur deux qui sonne suffit ; l'autre demande reste", () => {
    lege("zwei", ["a", "b"]); lege("eins", ["a"]); L.schluesselWeg("b"); expect(L.holen("zwei")).toBeNull(); expect(L.holen("eins")).not.toBeNull();
  });
  it("une écriture vide tout, et une lecture partie avant elle n'est pas gardée ; une publication d'un cas ne vide rien", () => {
    lege(); L.schreibt(B + "rpc/zwilling_fakten_melden"); expect(L.holen("q")).not.toBeNull();
    const m = L.marke(); L.schreibt(B + "rpc/kv_zeilen_setzen"); expect(L.holen("q")).toBeNull(); L.legen("q", ["k"], m, A()); expect(L.zahl()).toBe(0);
    lege(); L.schreibt(B + "app_state?key=eq.z"); expect(L.zahl()).toBe(0);
  });
  it("le relevé des versions rattrape un signal perdu : la clé nommée avec une autre version repart, la même version ne change rien", () => {
    const z = (v) => JSON.stringify([{ key: "k", version: v, updated_at: "t" + v }]); L.releve(z(1)); lege(); L.releve(z(1)); expect(L.holen("q")).not.toBeNull(); L.releve(z(2)); expect(L.holen("q")).toBeNull();
  });
  it("deux demandes identiques en même temps n'en font qu'une ; pas si la clé a sonné ou si une écriture est partie entre-temps", async () => {
    let los; const faire = () => { const m = L.marke(), p = new Promise((ok) => { los = ok; }); L.unterwegs("q", ["k"], m, p); return p; };
    faire(); expect(L.mitfahren("q")).not.toBeNull(); los(null); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); expect(L.mitfahren("q")).toBeNull();
    faire(); L.schluesselWeg("k"); expect(L.mitfahren("q")).toBeNull(); faire(); L.leeren(); expect(L.mitfahren("q")).toBeNull(); faire(); signal.k = zeit; expect(L.mitfahren("q")).toBeNull();
  });
  it("une réponse en erreur n'est jamais gardée", () => { lege("q", ["k"], A("{}", 500)); expect(L.zahl()).toBe(0); });
});

describe("l'attestation de la page pour le Worker", () => {
  it("vaut tant qu'elle est jeune, que le canal vivait déjà, que rien n'a sonné et que la page n'a rien oublié", () => {
    const z = { am: 1000, seit: 10, leer: 50, keys: [["b", 400]] }, frage = (x, jetzt = 1000) => stillNachZeugnis(x, () => jetzt);
    expect(frage(z)("a", 100)).toBe(true); expect(frage(z)("b", 100)).toBe(false); expect(frage(z)("b", 500)).toBe(true); expect(frage(z)("a", 50)).toBe(false); expect(frage(z)("a", 5)).toBe(false);
    expect(frage(z, 1001 + ZEUGNIS_MS)("a", 100)).toBe(false); expect(frage(null)("a", 100)).toBe(false); expect(frage({ ...z, leer: -Infinity })("a", 20)).toBe(true);
  });
});
