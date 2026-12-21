// ============================================================
//  Q8 · 13.12.2026 — LES MOTS ET LES ADRESSES DES GESTES DU MITARBEITER (sans base).
//  Complément de ma-gesten-pglite.test.js :
//   (b) la règle client des destinataires, geste par geste (fonctions réelles) ;
//   (d) les phrases montrées quand le réseau tombe : constantes et fonctions réelles,
//       et leur câblage dans les écrans inline (legacy/App.jsx submit, ma/MaPlan.jsx
//       antworte, ma-profil/ProfilMaquette.jsx, maTeamB1/DispoFaden.jsx) pesé sur la source —
//       ces écrans ne s'importent pas dans un banc.
//  Une phrase « claire » : allemande, au moins une proposition, aucun mot technique.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

vi.mock("../../lib/frage.js", () => ({ frage: async () => globalThis.__q8Frage }));

const quelle = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const TECHNISCH = /TypeError|fetch|Failed|PGRST|SQLSTATE|42501|23505|undefined|null|\[object|Error:|rpc|app_state|state:/i;
const klar = (t) => {
  expect(typeof t).toBe("string");
  expect(t).not.toMatch(TECHNISCH);
  expect(t.length).toBeGreaterThan(15);
  expect(t).toMatch(/[A-ZÄÖÜ][a-zäöüß]+/);   // de l'allemand, pas un code
};

describe("(b) la règle client des destinataires", () => {
  it("① Bestätigen / Absagen : zuweisungStatusNotif → dispo:einsatzleiter (bestätigt : info ; abgesagt : wichtig)", async () => {
    const { zuweisungStatusNotif } = await import("../../modules/notifications/ereignisse.js");
    const b = zuweisungStatusNotif({ name: "Anna Arndt", maId: "anna-a", status: "bestaetigt", baustelle: "BS", tag: "21.12-27.12.26", schichtKey: "b0:t0:p0" });
    const a = zuweisungStatusNotif({ name: "Anna Arndt", maId: "anna-a", status: "abgelehnt", baustelle: "BS", tag: "21.12-27.12.26", schichtKey: "b0:t1:p0", grund: "Arzttermin" });
    expect([b.an, b.typ, b.prioritaet]).toEqual(["dispo:einsatzleiter", "zuweisung_status", "info"]);
    expect([a.an, a.prioritaet]).toEqual(["dispo:einsatzleiter", "wichtig"]);
    expect(a.text).toMatch(/Anna Arndt hat abgesagt \(Arzttermin\)\.$/);
  });
  it("② Kann nicht : une cloche ma_absage par profil qui écrit le plan (schreibRollen(\"plan\")), einsatzleiter compris par défaut", async () => {
    const { maMeldungEmpfaenger, maMeldungNotifs } = await import("../../modules/notifications/maMeldung.js");
    const rollen = maMeldungEmpfaenger({});
    expect(rollen).toContain("einsatzleiter");
    const l = maMeldungNotifs("absage", { msgId: "m1", text: "✋ ABSAGE · BS · Montag: krank", rollen });
    expect(l.map((n) => n.an)).toEqual(rollen.map((r) => "dispo:" + r));
    expect(l.every((n) => n.typ === "ma_absage" && n.prioritaet === "wichtig" && !n.an.startsWith("ma:"))).toBe(true);
  });
  it("③ Krank / Urlaub : l'union de submit — krank → einsatzleiter (kritisch) ; urlaub → verwaltung, lohn, teamleiter, chefin", async () => {
    const { antragGlockenEmpfaenger } = await import("../../modules/antraege/logic.js");
    const app = quelle("src/legacy/App.jsx");
    // ANTRAG_ZIELE et la priorité vivent inline dans submit : la source fait foi
    expect(app).toContain('ANTRAG_ZIELE={krank:["dispo:einsatzleiter"],');
    expect(app).toContain('urlaub:["dispo:verwaltung","dispo:lohn","dispo:teamleiter","dispo:chefin"]');
    expect(app).toContain('prioritaet:typ==="krank"?"kritisch":"wichtig"');
    expect(app).toContain('for(const an of new Set([...antragGlockenEmpfaenger(typ).map(d=>"dispo:"+d),...(ANTRAG_ZIELE[typ]||["dispo:verwaltung"])');
    const krank = new Set([...antragGlockenEmpfaenger("krank").map((d) => "dispo:" + d), "dispo:einsatzleiter"]);
    const urlaub = new Set([...antragGlockenEmpfaenger("urlaub").map((d) => "dispo:" + d), "dispo:verwaltung", "dispo:lohn", "dispo:teamleiter", "dispo:chefin"]);
    expect(krank.has("dispo:einsatzleiter")).toBe(true);
    for (const d of ["verwaltung", "lohn", "teamleiter", "chefin"]) expect(urlaub.has("dispo:" + d)).toBe(true);
  });
  it("⑦ Panne : fz_panne → dispo:fuhrpark (une seule cloche, id dérivé de la panne)", () => {
    const r = quelle("src/modules/fuhrpark/repository.js");
    expect(r).toContain('await fpMelden({ an: "dispo:fuhrpark", typ: "fz_panne", prioritaet: "hoch",');
    expect(r).toContain("id: `fz-panne:${neu.id}`");
  });
  it("④ Check-in : pas de cloche ; la lecture est réservée à qui écrit le plan (statusLesen se tait pour les autres)", () => {
    const c = quelle("src/modules/antraege/checkinStatus.js");
    expect(c).toContain('if (d && !darfSchreiben("plan", d, schreibRechteAktuell())) return null;');
    expect(c).not.toMatch(/notificationsRepository|sende\(/);
  });
});

describe("(d) réseau coupé : les phrases et leur câblage", () => {
  it("WARTET_TEXT (ehrlicheRueckmeldung) : la phrase de l'attente, allemande et claire ; erfolgsText la choisit quand c'est en file", async () => {
    const E = await import("../../lib/ehrlicheRueckmeldung.js");
    expect(E.WARTET_TEXT).toBe("Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist.");
    klar(E.WARTET_TEXT);
    expect(E.erfolgsText("Antrag gesendet", { ok: true, wartet: true })).toBe(E.WARTET_TEXT);
    expect(E.erfolgsText("Antrag gesendet", { ok: true, wartet: false })).toBe("Antrag gesendet");
  });
  it("① Bestätigen : MaPlan.antworte et wocheOk disent WARTET_TEXT quand state:conf2 attend ; les refus de la porte ont leur phrase", async () => {
    const m = quelle("src/modules/ma/MaPlan.jsx");
    expect(m).toContain('toast(wartetInSchlange(CONF2_KEY)?tt(WARTET_TEXT):status==="bestaetigt"?tt("Schicht bestätigt ✓")');
    expect(m).toContain("toast(...antwortFehlerMeldung(err,week,e2,status))");
    const K = await import("../../modules/bestaetigung/kollisionGehalten.js");
    for (const t of [K.ANTWORT_PLAN_GEAENDERT, K.ANTWORT_EINTRAG_GEAENDERT, K.ANTWORT_FREMDE_SCHICHT, K.ANTWORT_NICHT_GESPEICHERT]) klar(t);
    expect(K.antwortFehlerText(new Error("Nicht gespeichert: state:conf2 — der Server hat die Änderung nicht übernommen."))).toBe(K.ANTWORT_NICHT_GESPEICHERT);
  });
  it("② Kann nicht : la cloche échoue → « Absage im Chat gespeichert — Benachrichtigung nicht gesendet » (warn) ; le chat refusé → la boîte se rouvre", async () => {
    const P = await import("../../modules/maDesign2/plan/planGesten.js");
    const repo = await import("../../modules/notifications/repository.js");
    const sende = vi.spyOn(repo.notificationsRepository, "sendeAlle").mockRejectedValue(new TypeError("Failed to fetch"));
    try {
      globalThis.__q8Frage = { ok: true, text: "Kind krank" };
      const toasts = [];
      await P.kannNicht({ e: { baustelle: "BS", tag: 0 }, dd: null, name: "Anna Arndt", me: { id: "anna-a" }, setMsgs: async () => true, toast: (t, a) => toasts.push([t, a]) });
      expect(toasts).toEqual([["Absage im Chat gespeichert — Benachrichtigung nicht gesendet", "warn"]]);
      klar(toasts[0][0]);
      // refus du chat : la phrase dit de renvoyer, puis la boîte revient (ici annulée)
      const t2 = []; let n = 0;
      globalThis.__q8Frage = { ok: true, text: "x" };
      await P.kannNicht({ e: { baustelle: "BS", tag: 0 }, dd: null, name: "Anna Arndt", me: { id: "anna-a" },
        setMsgs: async () => { n++; if (n === 1) return false; globalThis.__q8Frage = { ok: false }; return true; }, toast: (t, a) => t2.push([t, a]) });
      expect(t2[0]).toEqual(["Absage NICHT gespeichert — bitte erneut senden", "err"]);
      klar(t2[0][0]);
    } finally { sende.mockRestore(); globalThis.__q8Frage = undefined; }
  });
  it("③ Urlaub / Krank : submit dit WARTET_TEXT quand state:antraege attend", () => {
    const app = quelle("src/legacy/App.jsx");
    expect(app).toContain('toast(wartetInSchlange("state:antraege")?WARTET_TEXT:');
  });
  it("④ Check-in : un échec réseau (rpc qui lève ou rend une erreur de fetch) → « Status nicht gespeichert »", async () => {
    vi.resetModules();
    vi.doMock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: { message: "TypeError: Failed to fetch", code: "" } }) } }));
    try {
      const S = await import("../../lib/storage.js"); S.setDemo(false);
      const { statusMelden } = await import("../../modules/antraege/checkinStatus.js");
      const r = await statusMelden({ ref: "W:0:0:anna-a", status: "unterwegs" });
      expect(r).toEqual({ ok: false, fehler: "Status nicht gespeichert" });
      klar(r.fehler);
    } finally { vi.doUnmock("../../supabase.js"); vi.resetModules(); }
  });
  it("⑤ Chat : hors ligne → GESPEICHERT_OFFLINE ; refus → le texte reste (dispoSenden rend false, « nachher » non appelé)", async () => {
    const F = await import("../../modules/maTeamB1/dispoFaden.js");
    const { themenSatz } = await import("../../modules/schale/mitteilung-themen.js");
    klar(themenSatz(F.GESPEICHERT_OFFLINE, "Allgemein"));
    expect(F.offline({ onLine: false })).toBe(true);
    let nachher = 0;
    expect(await F.dispoSenden({ n: { id: "x" }, setMsgs: async () => false, nachher: () => { nachher++; } })).toBe(false);
    expect(await F.dispoSenden({ n: { id: "x" }, setMsgs: async () => { throw new TypeError("Failed to fetch"); }, nachher: () => { nachher++; } })).toBe(false);
    expect(nachher).toBe(0);
    // Q8 (rouge corrigé) : la file d'attente compte aussi — le réseau peut tomber sans que le téléphone le sache.
    expect(quelle("src/modules/maTeamB1/DispoFaden.jsx")).toContain('toast(themenSatz(offline() || wartetInSchlange("state:msgs") ? GESPEICHERT_OFFLINE : GESENDET_AN_STELLE, TOPICS[topic]));');
  });
  it("⑦ Panne : panneQuittung({ wartet }) → « ⚠ Panne nicht gesendet — … » (warn), câblé dans ProfilMaquette", async () => {
    const { panneQuittung, NICHT_GESENDET_PANNE } = await import("../../modules/fuhrpark/fotoAnhang.js");
    klar(NICHT_GESENDET_PANNE);
    expect(panneQuittung({ wartet: true })).toEqual({ text: "⚠ " + NICHT_GESENDET_PANNE, art: "warn" });
    expect(panneQuittung({ wartet: false }).text).toBe("✓ Panne gemeldet — der Fuhrpark wurde benachrichtigt");
    const pm = quelle("src/modules/ma-profil/ProfilMaquette.jsx");
    expect(pm).toContain("const q = panneQuittung({ wartet, fotoOhneNetz: fa.ohneNetz, mitFoto: fa.ids.length > 0, fotoWartet: !!fa.wartend }); toast(tt(q.text), q.art);");
  });
  it("⑧ Profil : refus → NICHT_GESPEICHERT (la saisie reste) ; en file → WARTET_TEXT", () => {
    const pm = quelle("src/modules/ma-profil/ProfilMaquette.jsx");
    const m = pm.match(/const NICHT_GESPEICHERT = "([^"]+)";/);
    expect(m && m[1]).toBe("Nicht gespeichert — deine Eingabe bleibt stehen. Bitte noch einmal speichern.");
    klar(m[1]);
    expect(pm).toContain('if (r.ok) { toast(r.wartet ? tt(WARTET_TEXT) : tt(ok));');
    expect(pm).toContain('else toast(tt(NICHT_GESPEICHERT), "warn");');
  });
});
