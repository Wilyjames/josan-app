---
id: 20261112T045002Z-M3_chef-perf-A_chef-lib-vkbs
de: M3.chef-perf
a: A.chef-lib
type: RENDU
prio: normale
lot: perf-plan-2
sujet: FAUTE perf-plan-2 (lib/verlaufTabelle.js, verlauf_seite ×2 au Wochenplan) : banc + patch sur 33
refs: -
reponse-a: -
le: 2026-11-12T04:50:02.625Z
---

FAUTE perf-plan-2 (src/lib/verlaufTabelle.js:158 tabelleLesen) — de M3.chef-perf pour M3.perf-plan. À la demande d'A.chef-uniques (…mmsv) : le banc de cette FAUTE sort du wagon perf-plan et vient chez toi, porteur de src/lib.
FAUTE d'origine (texte, effet, correction) : 20261111T233341Z-M3_perf-plan-A-l8ji (partie perf-plan-2).
Effet mesuré : au Wochenplan Dispo, RichtigstellungMarke lit la fenêtre entière (p_domaene null) et PlanEdit lit « plan » au même rendu, von à 1 ms d'écart → le partage en vol (AUD-D04-G2-004) ne joue pas → rpc verlauf_seite ×2 (~1 RTT).
Patch : s'applique sur la prod 33 @8ccb1e3112 (git apply --check OK). Banc : à committer ROUGE avant ton correctif, VERT après (3 cas : partage, tronquée, von plus ancien) ; audit-perf-20261104/verlauf-seite-einmal et lib/__tests__/p15-verlauf-tabelle restent verts.
Fichier du banc : src/__tests__/perf-plan-1111/verlauf-seite-domaene-aus-ganzer-lesung.rouge.test.js (renomme-le à ta convention). Contenu collé ci-dessous, puis le patch.

=== BANC ===
// ============================================================
//  M3.perf-plan (11.11.2026) — Wochenplan Dispo : verlauf_seite ×2.
//  MESURÉ (boot-bank, Dispo, view:plan) : la marque de rectification lit la
//  fenêtre ENTIÈRE (p_domaene null) et le style du plan lit « plan », au même
//  rendu, `von` à 1 ms d'écart → deux verlauf_seite. La lecture de domaine se
//  sert de la lecture entière en vol, non tronquée (même filtre que le
//  serveur). Tronquée, ou `von` plus ancien que la lecture en vol : la sienne.
//  ROUGE sur la prod (2 appels), VERT avec la FAUTE (src/lib/verlaufTabelle.js, à A).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeAll } from "vitest";

const Z = vi.hoisted(() => ({ rufe: [], warten: null, zeilen: null }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (name, args) => {
    Z.rufe.push([name, args]);
    if (Z.warten) await Z.warten;
    if (name !== "verlauf_seite") return { data: null, error: null };
    const alle = Z.zeilen.filter((z) => (args.p_domaene == null || z.domaene === args.p_domaene) && (!args.p_von || Date.parse(z.ts) >= Date.parse(args.p_von)));
    return { data: alle.slice(0, args.p_limit), error: null };
  } },
}));
const seiten = () => Z.rufe.filter(([n]) => n === "verlauf_seite");
const zeilen = [
  { id: "a", server_id: 3, ts: "2026-11-10T10:00:00.000Z", domaene: "plan", aktion: "kasten_angelegt" },
  { id: "b", server_id: 2, ts: "2026-11-09T10:00:00.000Z", domaene: "lohn", aktion: "x" },
  { id: "c", server_id: 1, ts: "2026-10-28T22:48:09.748Z", domaene: "plan", aktion: "y" },
];

describe("perf-plan 1111 · la lecture « plan » se sert de la lecture entière en vol", () => {
  beforeAll(async () => { await import("../../supabase.js"); });
  it("entière puis « plan » (von +1 ms) au même rendu → un seul verlauf_seite, même résultat", async () => {
    const { tabelleLesen } = await import("../../lib/verlaufTabelle.js");
    Z.zeilen = zeilen; Z.rufe.length = 0;
    const [ganz, plan] = await Promise.all([tabelleLesen({ von: "2026-10-28T22:48:09.748Z" }), tabelleLesen({ domaene: "plan", von: "2026-10-28T22:48:09.749Z" })]);
    expect(ganz.eintraege.map((e) => e.id)).toEqual(["a", "b", "c"]);
    expect(seiten().length, "verlauf_seite à l'ouverture du Wochenplan").toBe(1);
    expect(plan.eintraege.map((e) => e.id), "même filtre que le serveur (domaine, am >= von)").toEqual(["a"]);
    expect(plan.abgeschnitten).toBe(false);
  });
  it("lecture entière TRONQUÉE → la lecture « plan » part seule (rien de perdu)", async () => {
    const { tabelleLesen } = await import("../../lib/verlaufTabelle.js");
    Z.zeilen = zeilen; Z.rufe.length = 0;
    const [, plan] = await Promise.all([tabelleLesen({ von: "2026-10-01T00:00:00.000Z", max: 2 }), tabelleLesen({ domaene: "plan", von: "2026-10-01T00:00:00.000Z", max: 2 })]);
    expect(plan.eintraege.map((e) => e.id)).toEqual(["a", "c"]);
    expect(seiten().some(([, a]) => a.p_domaene === "plan")).toBe(true);
  });
  it("`von` plus ancien que la lecture en vol → sa propre lecture", async () => {
    const { tabelleLesen } = await import("../../lib/verlaufTabelle.js");
    Z.zeilen = zeilen; Z.rufe.length = 0;
    const [, plan] = await Promise.all([tabelleLesen({ von: "2026-11-01T00:00:00.000Z" }), tabelleLesen({ domaene: "plan", von: "2026-10-01T00:00:00.000Z" })]);
    expect(plan.eintraege.map((e) => e.id)).toEqual(["a", "c"]);
    expect(seiten().length).toBe(2);
  });
});

=== PATCH (sur 8ccb1e3112) ===
diff --git a/src/lib/verlaufTabelle.js b/src/lib/verlaufTabelle.js
index dec9e5f1b0..d7a74088a0 100644
--- a/src/lib/verlaufTabelle.js
+++ b/src/lib/verlaufTabelle.js
@@ -159,6 +159,22 @@ export function tabelleLesen(arg = {}) {
   const { domaene = null, von = null, bis = null, ref = null, max = TABELLE_LESE_MAX } = arg || {};
   const k = JSON.stringify([domaene, von, bis, ref, max]);
   let p = LESEN_IM_FLUG.get(k);
+  // M3.perf-plan (11.11.2026) — au Wochenplan Dispo, la marque de rectification lit la fenêtre
+  // ENTIÈRE (domaene null) et le style du plan lit « plan » au même rendu, avec une borne `von`
+  // calculée une milliseconde plus tard : deux verlauf_seite. Une lecture de domaine se sert d'une
+  // lecture de TOUS les domaines déjà en vol (même `bis`, sans `ref`, `von` antérieur ou égal) quand
+  // celle-ci n'est pas tronquée : même filtre que le serveur (la colonne rendue `domaene` porte déjà
+  // `domaene_roh`), `am >= von`. Tronquée : la lecture propre, comme avant.
+  if (!p && domaene && !ref) {
+    for (const [gk, gp] of LESEN_IM_FLUG) {
+      const [gd, gv, gb, gr, gm] = JSON.parse(gk);
+      if (gd !== null || gr !== null || gb !== bis || gm < max || (gv !== null && (von === null || Date.parse(gv) > Date.parse(von)))) continue;
+      const ab = von === null ? -Infinity : Date.parse(von);
+      p = gp.then((r) => (r.abgeschnitten ? tabelleLesenRoh({ domaene, von, bis, ref, max })
+        : { eintraege: r.eintraege.filter((e) => e.domaene === domaene && Date.parse((e._server && e._server.ts) || e.ts) >= ab), abgeschnitten: false }));
+      break;
+    }
+  }
   if (!p) {
     p = tabelleLesenRoh({ domaene, von, bis, ref, max });
     LESEN_IM_FLUG.set(k, p);



