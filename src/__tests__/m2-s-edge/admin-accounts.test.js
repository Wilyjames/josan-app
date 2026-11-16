// ============================================================
//  M2.s-edge · 11.11.2026 — admin-accounts, joué en entier (code LIVRÉ, v15).
//   S-EDGE-07 : un compte Mitarbeiter ne reçoit pas de profil Dispo (drole) ;
//               une « Kontoart » inconnue est refusée avant toute naissance.
//   S-EDGE-08 : userId (uuid), aktiv (booléen), mot de passe (texte ≤ 72),
//               corps non-objet : jugés avant tout geste.
//   S-EDGE-09 : le renvoi d'invitation lit UN profil + UN compte Auth, plus
//               toutes les pages d'Auth.
//   S-EDGE-10 : panne de base / exception → 500 neutre, détail au journal.
//   Et ce qui doit rester vrai : sans jeton 401 ; un Mitarbeiter, un compte
//   désactivé n'atteignent AUCUNE action ; la Verwaltung n'a que sa porte
//   étroite ; une invitation rejouée ne crée pas deux comptes ; la clé de
//   service ne sort ni dans une réponse ni au journal.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { ladeFunktion, anfrage, ENV, zaehle } from "./_welt.js";

const id = (n) => "cccccccc-cccc-4ccc-8ccc-" + String(n).padStart(12, "0");
const ADMIN = id(1), VERW = id(2), MA = id(3), EXADMIN = id(4), GAST = id(5), NEU = id(77);
const ALLE_AKTIONEN = ["list", "invite", "reinvite", "setRole", "setDroles", "resetPassword", "setActive", "delete", "kontoUmhaengen"];

function welt() {
  const profiles = [
    { id: ADMIN, email: "admin@x.invalid", role: "disposition", drole: "master", droles: ["master"], aktiv: true },
    { id: VERW, email: "verw@x.invalid", role: "disposition", drole: "verwaltung", droles: ["verwaltung"], aktiv: true },
    { id: MA, email: "ma@x.invalid", role: "mitarbeiter", drole: null, droles: null, aktiv: true, mitarbeiter_id: "m01" },
    { id: EXADMIN, email: "ex@x.invalid", role: "disposition", drole: "master", droles: ["master"], aktiv: false },
    { id: GAST, email: "gast_neu@x.invalid", role: "mitarbeiter", drole: null, droles: null, aktiv: true, mitarbeiter_id: "m05" },
  ];
  const auth = profiles.map((p) => ({ id: p.id, email: p.email, email_confirmed_at: p.id === GAST ? null : "2026-01-01", last_sign_in_at: p.id === GAST ? null : "2026-11-01" }));
  const rechte = { [ADMIN]: ["sonder.vollzugriff", "rechte.write", "ansicht.diagnose", "sonder.mitarbeiter_einladen"],
    [EXADMIN]: ["sonder.vollzugriff", "rechte.write"], [VERW]: ["sonder.mitarbeiter_einladen"] };
  const w = { env: ENV, profiles, auth, dbFehler: null,
    jwts: { "J-ADMIN": ADMIN, "J-VERW": VERW, "J-MA": MA, "J-EX": EXADMIN } };
  const passt = (r, f) => {
    const [m, k, ...rest] = f.split(" "); const v = rest.join(" ");
    if (m === "eq") return String(r[k] ?? "") === v;
    if (m === "neq") return String(r[k] ?? "") !== v;
    if (m === "ilike") return String(r[k] ?? "").toLowerCase() === v.replace(/\\(.)/g, "$1").toLowerCase();
    return true;
  };
  w.tabellen = { profiles: async (a) => {
    if (w.dbFehler) return { error: { message: w.dbFehler } };
    const t = profiles.filter((r) => a.filter.every((f) => passt(r, f)));
    if (a.op === "select") return { data: t.map((r) => ({ ...r })) };
    if (a.op === "update") { t.forEach((r) => Object.assign(r, a.daten)); return { data: a.zurueck ? t.map((r) => ({ ...r })) : null }; }
    if (a.op === "upsert") { const i = profiles.findIndex((r) => r.id === a.daten.id); if (i >= 0) Object.assign(profiles[i], a.daten); else profiles.push({ ...a.daten }); return { data: null }; }
    if (a.op === "delete") { t.forEach((r) => profiles.splice(profiles.indexOf(r), 1)); return { data: null }; }
    return { data: null };
  } };
  w.rpc = {
    hat_recht_fuer: async (a) => ({ data: (rechte[a.p_uid] || []).includes(a.p_recht) }),
    ma_von_source: async () => ({ data: null }),
    verlauf_anhaengen: async () => ({ data: null }),
  };
  w.authAdmin = {
    listUsers: async ({ page }) => ({ data: { users: page === 1 ? auth : [] }, error: null }),
    getUserById: async (uid) => { const u = auth.find((x) => x.id === uid); return u ? { data: { user: u }, error: null } : { data: { user: null }, error: { message: "User not found" } }; },
    inviteUserByEmail: async (email) => {
      if (auth.some((x) => x.email === email)) return { data: null, error: { message: "A user with this email address has already been registered", status: 422 } };
      const u = { id: NEU, email, email_confirmed_at: null, last_sign_in_at: null }; auth.push(u);
      return { data: { user: u }, error: null };
    },
    updateUserById: async () => ({ error: null }),
    deleteUser: async (uid) => { const i = auth.findIndex((x) => x.id === uid); if (i >= 0) auth.splice(i, 1); return { error: null }; },
  };
  return w;
}
const ruf = async (w, body, jwt) => (await ladeFunktion("admin-accounts"))(w)(anfrage(body, { jwt }));
const schreibungen = (w) => zaehle(w, (l) => (l.art === "from" && l.op !== "select") || (l.art === "auth" && !["getUser", "getUserById", "listUsers"].includes(l.name)));

describe("S-EDGE-07 · l'invitation ne pose pas un profil Dispo sur un Mitarbeiter", () => {
  it("la Verwaltung invite un Mitarbeiter avec drole « chefin » : le profil écrit porte drole = null", async () => {
    const w = welt();
    const r = await ruf(w, { action: "invite", email: "neu@x.invalid", role: "mitarbeiter", mitarbeiter_id: "m09", drole: "chefin" }, "J-VERW");
    expect(r.status).toBe(200);
    const p = w.profiles.find((x) => x.id === NEU);
    expect(p.role).toBe("mitarbeiter");
    expect(p.drole).toBeNull();
  });
  it("une Kontoart inconnue : 400 avant toute naissance de compte", async () => {
    const w = welt();
    const r = await ruf(w, { action: "invite", email: "neu@x.invalid", role: "chef", drole: "chefin" }, "J-ADMIN");
    expect(r.status).toBe(400);
    expect((await r.json()).grund).toBe("eingabe_role");
    expect(zaehle(w, (l) => l.art === "auth" && l.name === "inviteUserByEmail")).toBe(0);
    expect(w.profiles.some((x) => x.id === NEU)).toBe(false);
  });
});

describe("S-EDGE-08 · les entrées sont jugées avant tout geste", () => {
  it("setActive : le texte \"false\" n'active pas le compte, un champ oublié ne le désactive pas", async () => {
    const w = welt();
    w.profiles.find((p) => p.id === VERW).aktiv = false;
    expect((await ruf(w, { action: "setActive", userId: VERW, aktiv: "false" }, "J-ADMIN")).status).toBe(400);
    expect(w.profiles.find((p) => p.id === VERW).aktiv).toBe(false);
    expect((await ruf(w, { action: "setActive", userId: MA }, "J-ADMIN")).status).toBe(400);
    expect(w.profiles.find((p) => p.id === MA).aktiv).toBe(true);
    expect(schreibungen(w)).toBe(0);
    expect((await ruf(w, { action: "setActive", userId: VERW, aktiv: true }, "J-ADMIN")).status).toBe(200);
    expect(w.profiles.find((p) => p.id === VERW).aktiv).toBe(true);
  });
  it("userId qui n'est pas un uuid : 400, aucune lecture ciblée, aucun geste", async () => {
    for (const action of ["setRole", "setDroles", "resetPassword", "setActive", "delete", "kontoUmhaengen"]) {
      const w = welt();
      const r = await ruf(w, { action, userId: "1 or 1=1", drole: "lohn", droles: ["lohn"], aktiv: true, newPassword: "Banc-Passwort-1", mitarbeiter_id: "m02" }, "J-ADMIN");
      expect(r.status, action).toBe(400);
      expect((await r.json()).grund, action).toBe("eingabe_userid");
      expect(zaehle(w, (l) => l.art === "from" && l.filter.some((f) => f.includes("1 or 1=1"))), action).toBe(0);
      expect(schreibungen(w), action).toBe(0);
    }
  });
  it("mot de passe temporaire : ni nombre, ni objet, ni plus de 72 signes", async () => {
    for (const newPassword of [12345678, { a: 1 }, "x".repeat(73)]) {
      const w = welt();
      const r = await ruf(w, { action: "resetPassword", userId: MA, newPassword }, "J-ADMIN");
      expect(r.status).toBe(400);
      expect(zaehle(w, (l) => l.art === "auth" && l.name === "updateUserById")).toBe(0);
    }
    const w = welt();
    expect((await ruf(w, { action: "resetPassword", userId: MA, newPassword: "Banc-Passwort-1" }, "J-ADMIN")).status).toBe(200);
  });
  it("corps qui n'est pas un objet (null, tableau) : 400 « Unbekannte Aktion », pas un 500", async () => {
    for (const koerper of ["null", "[1,2]", "\"text\""]) {
      const w = welt();
      const r = await ruf(w, koerper, "J-ADMIN");
      expect(r.status, koerper).toBe(400);
    }
  });
});

describe("S-EDGE-09 · le renvoi d'invitation ne lit plus toute la maison", () => {
  it("compte invité connu : 0 page d'Auth, 1 profil + 1 compte (avant : toutes les pages)", async () => {
    const w = welt();
    const r = await ruf(w, { action: "reinvite", email: "Gast_Neu@x.invalid" }, "J-VERW");
    expect(r.status).toBe(200);
    expect((await r.json()).userId).toBe(GAST);
    // `list` n'est pas appelée ici : toute page d'Auth viendrait du renvoi.
    expect(zaehle(w, (l) => l.art === "auth" && l.name === "listUsers")).toBe(0);
    expect(zaehle(w, (l) => l.art === "auth" && l.name === "getUserById")).toBe(1);
    expect(zaehle(w, (l) => l.art === "from" && l.filter.some((f) => f.startsWith("ilike email")))).toBe(1);
  });
  it("un compte déjà actif reste refusé (409), une adresse inconnue 404", async () => {
    const w = welt();
    expect((await ruf(w, { action: "reinvite", email: "ma@x.invalid" }, "J-VERW")).status).toBe(409);
    expect((await ruf(w, { action: "reinvite", email: "niemand@x.invalid" }, "J-VERW")).status).toBe(404);
    expect(zaehle(w, (l) => l.art === "auth" && l.name === "resetPasswordForEmail")).toBe(0);
  });
  it("compte Auth sans profil (orphelin) : l'ancienne lecture complète le trouve encore", async () => {
    const w = welt();
    w.auth.push({ id: id(60), email: "waise@x.invalid", email_confirmed_at: null });
    const r = await ruf(w, { action: "reinvite", email: "waise@x.invalid" }, "J-ADMIN");
    expect(r.status).toBe(200);
    expect(zaehle(w, (l) => l.art === "auth" && l.name === "listUsers")).toBeGreaterThan(0);
  });
});

describe("S-EDGE-10 · une panne ne rend pas son texte brut", () => {
  it("la base refuse la liste : 500 neutre, détail au journal", async () => {
    const w = welt();
    // la lecture du profil de l'appelant passe, la suivante casse
    const echt = w.tabellen.profiles; let n = 0;
    w.tabellen.profiles = async (a, wer) => (++n > 1 ? { error: { message: 'column "geheim_spalte" does not exist' } } : echt(a, wer));
    const r = await ruf(w, { action: "list" }, "J-ADMIN");
    expect(r.status).toBe(500);
    const t = await r.text();
    expect(t).not.toMatch(/geheim_spalte/);
    expect(JSON.parse(t).grund).toBe("datenbank");
    expect(w.journal.map((j) => j[1]).join("\n")).toMatch(/geheim_spalte/);
  });
  it("une exception inattendue : 500 neutre", async () => {
    const w = welt();
    w.rpc.hat_recht_fuer = async () => { throw new Error("intern geheim_detail"); };
    const r = await ruf(w, { action: "list" }, "J-ADMIN");
    expect(r.status).toBe(500);
    expect(await r.text()).not.toMatch(/geheim_detail/);
  });
});

describe("S-EDGE-17 (PR-gf-c-03) · setDroles ne efface pas un profil posé entre-temps", () => {
  it("l'écran a vu [verwaltung], un collègue a ajouté kraftstoff : 409 « veraltet », rien n'est écrit", async () => {
    const w = welt();
    w.profiles.find((p) => p.id === VERW).droles = ["verwaltung", "kraftstoff"];
    const r = await ruf(w, { action: "setDroles", userId: VERW, droles: ["verwaltung", "lohn"], vorher_droles: ["verwaltung"] }, "J-ADMIN");
    expect(r.status).toBe(409);
    expect((await r.json()).grund).toBe("veraltet");
    expect(w.profiles.find((p) => p.id === VERW).droles).toEqual(["verwaltung", "kraftstoff"]);
    expect(schreibungen(w)).toBe(0);
  });
  it("l'état vu est l'état lu (ordre indifférent) : écrit", async () => {
    const w = welt();
    w.profiles.find((p) => p.id === VERW).droles = ["verwaltung", "kraftstoff"];
    const r = await ruf(w, { action: "setDroles", userId: VERW, droles: ["verwaltung", "kraftstoff", "lohn"], vorher_droles: ["kraftstoff", "verwaltung"] }, "J-ADMIN");
    expect(r.status).toBe(200);
    expect(w.profiles.find((p) => p.id === VERW).droles).toEqual(["verwaltung", "kraftstoff", "lohn"]);
  });
  it("sans vorher_droles (l'écran d'aujourd'hui) : comme hier ; vorher_droles mal formé : 400", async () => {
    const w = welt();
    expect((await ruf(w, { action: "setDroles", userId: VERW, droles: ["lohn"] }, "J-ADMIN")).status).toBe(200);
    expect((await ruf(welt(), { action: "setDroles", userId: VERW, droles: ["lohn"], vorher_droles: "verwaltung" }, "J-ADMIN")).status).toBe(400);
  });
});

describe("ce qui reste vrai · qui atteint quoi", () => {
  it("sans jeton / jeton inconnu : 401 sur chaque action, la base n'est pas lue", async () => {
    for (const action of ALLE_AKTIONEN) {
      const w = welt();
      expect((await ruf(w, { action, userId: MA }, null)).status, action).toBe(401);
      expect((await ruf(w, { action, userId: MA }, "J-FAUX")).status, action).toBe(401);
      expect(zaehle(w, (l) => l.art === "from" || l.art === "rpc"), action).toBe(0);
    }
  });
  it("un Mitarbeiter et un administrateur DÉSACTIVÉ : 403 sur chaque action, zéro écriture", async () => {
    for (const jwt of ["J-MA", "J-EX"]) for (const action of ALLE_AKTIONEN) {
      const w = welt();
      const r = await ruf(w, { action, userId: VERW, email: "neu@x.invalid", role: "mitarbeiter", mitarbeiter_id: "m09",
        drole: "lohn", droles: ["lohn"], aktiv: false, newPassword: "Banc-Passwort-1" }, jwt);
      expect(r.status, jwt + " " + action).toBe(403);
      expect(schreibungen(w), jwt + " " + action).toBe(0);
    }
  });
  it("la Verwaltung : sa porte étroite seulement (list, invite Mitarbeiter, reinvite)", async () => {
    for (const action of ["setRole", "setDroles", "resetPassword", "setActive", "delete", "kontoUmhaengen"]) {
      const w = welt();
      const r = await ruf(w, { action, userId: MA, drole: "master", droles: ["master"], aktiv: false, newPassword: "Banc-Passwort-1", mitarbeiter_id: "m02" }, "J-VERW");
      expect(r.status, action).toBe(403);
      expect(schreibungen(w), action).toBe(0);
    }
    const w = welt();
    expect((await ruf(w, { action: "invite", email: "neu@x.invalid", role: "disposition", drole: "lohn" }, "J-VERW")).status).toBe(403);
    expect(schreibungen(w)).toBe(0);
  });
  it("une invitation rejouée (délai dépassé, double clic) ne crée pas deux comptes : 409 « konto_besteht »", async () => {
    const w = welt();
    const koerper = { action: "invite", email: "neu@x.invalid", role: "mitarbeiter", mitarbeiter_id: "m09" };
    expect((await ruf(w, koerper, "J-ADMIN")).status).toBe(200);
    const r2 = await ruf(w, koerper, "J-ADMIN");
    expect(r2.status).toBe(409);
    expect((await r2.json()).grund).toBe("konto_besteht");
    expect(w.auth.filter((x) => x.email === "neu@x.invalid")).toHaveLength(1);
    expect(w.profiles.filter((x) => x.email === "neu@x.invalid")).toHaveLength(1);
  });
  it("ni la clé de service ni un mot de passe dans une réponse ou au journal", async () => {
    const w = welt();
    const antworten = [];
    for (const [body, jwt] of [[{ action: "list" }, "J-ADMIN"], [{ action: "resetPassword", userId: MA, newPassword: "Banc-Passwort-1" }, "J-ADMIN"],
      [{ action: "delete", userId: VERW }, "J-MA"], [{ action: "setActive", userId: MA, aktiv: false }, "J-ADMIN"]])
      antworten.push(await (await ruf(w, body, jwt)).text());
    const alles = antworten.join("\n") + "\n" + w.journal.map((j) => j[1]).join("\n");
    expect(alles).not.toMatch(/BANC-DIENST|BANC-ANON|Banc-Passwort-1/);
    const spuren = w.log.filter((l) => l.art === "rpc" && l.name === "verlauf_anhaengen");
    expect(JSON.stringify(spuren)).not.toMatch(/Banc-Passwort-1/);
  });
});
