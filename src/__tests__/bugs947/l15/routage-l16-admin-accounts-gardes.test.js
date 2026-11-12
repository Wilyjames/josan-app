// ============================================================
//  BUGS-947 · routage L16 — LES SIX GARDES DE `admin-accounts` SONT POSEES.
//
//  POURQUOI CE BANC LIT DU TEXTE, ET POURQUOI C'EST LEGITIME ICI. La fonction
//  edge ne se monte pas hors Deno : aucun banc de ce depot ne peut l'APPELER.
//  La preuve disponible est donc le texte de la source — et c'est exactement
//  ce que fait, en sens inverse, `src/__tests__/bugs947/l16/l16-vivants.test.js`
//  (cas « A#2/#22/#23/#24/#39 »), qui exige que les six gardes MANQUENT.
//
//  CE BANC EST SON MIROIR. Il est donc, lui aussi, un temoin de texte : il
//  prouve que la source a change, pas qu'un compte a ete refuse a l'execution.
//  Je l'ecris en clair plutot que de le laisser croire : la seule preuve de
//  comportement pour ces gardes serait un essai contre Supabase Auth, et
//  aucune commande de ce lot ne touche une base.
//
//  AU MERGE : les huit assertions negatives de l16-vivants.test.js (cas
//  A#2/#22/#23/#24/#39) deviennent fausses, et c'est LA PREUVE que la
//  reparation est entree. Le rapport RAPPORT-L15.md dit, assertion par
//  assertion, ce qu'elles doivent devenir.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisMarke } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const SRC = readFileSync(
  path.join(process.cwd(), "supabase", "functions", "admin-accounts", "index.ts"), "utf8");

/** La tranche de source d'une action, de son `if` au `if` suivant. */
function tranche(von, bis) {
  const a = SRC.indexOf(`if (action === "${von}")`);
  expect(a, `l'action ${von} existe`).toBeGreaterThan(-1);
  const b = bis ? SRC.indexOf(`if (action === "${bis}")`) : SRC.length;
  return SRC.slice(a, b > a ? b : SRC.length);
}

describe("routage L16 — admin-accounts, les six gardes", () => {
  it("n°2 — un compte DESACTIVE n'est plus administrateur", () => {
    // Le select demande `aktiv`, et le mot est EXIGE pour etre admin.
    expect(SRC).toContain('.select("role,drole,droles,aktiv")');
    expect(SRC).toMatch(/prof\?\.aktiv\s*!==\s*false/);
    // `isAdmin` en depend vraiment, et pas seulement en commentaire.
    const i = SRC.indexOf("const isAdmin =");
    expect(i).toBeGreaterThan(-1);
    expect(bisMarke(SRC, i, ";\n")).toContain("ichBinAktiv");
    // …et la porte etroite de la Verwaltung juge la meme chose.
    expect(SRC).toMatch(/if \(!ichBinAktiv\) return json\(/);
  });

  it("n°22 — la liste des comptes tourne les pages", () => {
    expect(SRC, "la premiere page n'est plus prise pour la maison").not.toContain("listUsers({ page: 1, perPage: 200 })");
    expect(SRC).toContain("async function alleAuthKonten(");
    expect(SRC).toMatch(/if \(seite\.length < AUTH_SEITE\) break;/);
    // les DEUX lectures passent par le pager
    expect(tranche("list", "invite")).toContain("alleAuthKonten(admin)");
    expect(tranche("reinvite", "setRole")).toContain("alleAuthKonten(admin)");
  });

  it("n°23 — la suppression ne rend plus ok quand elle echoue", () => {
    const loeschen = tranche("delete", null);
    expect(loeschen).toMatch(/const \{ error: profilFehler \}/);
    // AUD-D01-G1-006 (04.11.2026) : les deux erreurs sont toujours RENDUES ;
    // l'ordre est devenu Auth → profil (preuve de comportement :
    // src/__tests__/audit-g1/g1-admin-accounts.test.js).
    expect(loeschen).toMatch(/if \(profilFehler\)\s*return json\(/);
    expect(loeschen).toMatch(/const \{ error: authFehler \}/);
    expect(loeschen).toMatch(/if \(authFehler\)/);
    // l'ancienne sequence « deux await, puis ok:true » n'existe plus
    expect(SRC).not.toContain('await admin.from("profiles").delete().eq("id", userId);\n      await admin.auth.admin.deleteUser(userId);\n      return json({ ok: true });');
  });

  it("n°24 — setRole ne promeut plus un Mitarbeiter en Disposition", () => {
    const setRole = tranche("setRole", "setDroles");
    // le role ACTUEL est lu avant d'etre ecrit
    // AUD-D01-G1-009 (04.11.2026) : la même lecture porte aussi l'état d'avant (drole, droles) pour la trace.
    expect(setRole).toMatch(/\.select\("role,mitarbeiter_id[",]/);
    expect(setRole).toMatch(/ziel\.role !== "disposition"/);
    expect(setRole).toContain("kein_dispo_konto");
    // la lecture vient AVANT l'ecriture
    expect(setRole.indexOf('.select("role,mitarbeiter_id'))
      .toBeLessThan(setRole.indexOf('.update({ role: "disposition"'));
  });

  it("n°39 — setActive et delete portent la garde de soi, comme setRole", () => {
    expect(tranche("setRole", "setDroles"), "le temoin : setRole l'avait deja").toContain("userId === u.user.id");
    expect(tranche("setActive", "delete")).toContain("userId === u.user.id");
    expect(tranche("delete", null)).toContain("userId === u.user.id");
  });

  it("X6② — une invitation Disposition sans profil est refusee", () => {
    const invite = tranche("invite", "reinvite");
    expect(invite).toMatch(/role === "disposition" && !drole/);
    expect(invite).toContain("kein_drole");
    // …et le profil doit etre un profil connu
    expect(invite).toMatch(/role === "disposition" && !ALLOWED\.includes\(drole\)/);
  });

  it("A.2/invite — un upsert refuse ne laisse plus un compte Auth sans profil", () => {
    expect(SRC, "le retour nu sans nettoyage a disparu").not.toContain("if (pErr) return json({ error: pErr.message }, 400);");
    // le compte cree est DEFAIT, et l'echec du nettoyage se dit avec son id
    expect(SRC).toMatch(/if \(pErr\) \{[\s\S]{0,400}deleteUser\(inv!\.user\.id\)/);
    expect(SRC).toContain("konto_ohne_profil");
    expect(SRC).toContain("zurueckgenommen: true");
  });

  it("ce qui N'A PAS ete tranche a l'aveugle est reste tel quel", () => {
    // L16 range « une Chefin peut creer un Master » dans « A TRANCHER, pas a
    // corriger a l'aveugle » : la passe 2 avait classe « chefin vs master »
    // dans ses REJETEES (roles egaux par conception). Tant que le propriétaire n'a
    // pas tranche, `ALLOWED` garde `master` et `isAdmin` garde `chefin` — y
    // toucher serait decider a sa place.
    expect(SRC).toContain('"master", "chefin", "teamleiter"');
    expect(SRC).toMatch(/r === "master" \|\| r === "chefin"/);
  });
});
