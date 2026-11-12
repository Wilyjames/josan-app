// ============================================================
//  24.09.2026 — LES DEUX PORTES QUE LA CHAINE PUSH OUVRE DANS `notify`,
//  ET LA NOTICE QUI DISAIT ENCORE L ANCIENNE CHAINE.
//
//  La chaine push (« Construire la chaine », le propriétaire, 24.09) fait sortir sur
//  des TELEPHONES ce qui n entrait jusqu ici que dans une table. Trois choses
//  ont alors change dans `supabase/functions/notify/index.ts`, et ce banc les
//  mesure — parce que trois relectures ont montre que chacune pouvait etre
//  fausse sans qu une seule ligne rougisse :
//
//  ① LA GARDE `ma:*` ETAIT POSEE DANS LE BLOC DE ROUTAGE `an:`. Or ce bloc
//     n est pas seulement lu : il est EXTRAIT de index.ts et JOUE tel quel par
//     `agenten-q21-edge-notify-konto-adresse.test.js`
//     (`new Function("admin", "an", "json", …)`), qui n injecte pas
//     `absender`. La garde y levait un `ReferenceError: absender is not
//     defined` et faisait tomber DEUX mesures d une garde qui n avait rien a
//     voir. Le bloc doit rester une fonction PURE de son adresse.
//
//  ② LE RETRAIT N ETAIT BORNE PAR RIEN. `aktion: "zurueckziehen"` joue un
//     UPDATE avec le client service_role, filtre sur les seuls `quelle_id`.
//     Or un `quelle_id` est DETERMINISTE (`ziel:<zid>:<r>`,
//     `fz-tuev:<fzid>:<stufe>`, `ln-abgelehnt:<key>`…) et PARTAGE entre
//     destinataires : l index unique porte sur (empfaenger_id, quelle_id),
//     pas sur `quelle_id` seul. Un seul POST, par n importe quel compte actif,
//     eteignait donc le push de toute la maison pour ces avis — et la cloche
//     elle-meme le jour de la bascule `tables`. C est la symetrie exacte du
//     trou que la migration vient de fermer dans l autre sens.
//
//  ③ LA NOTICE D EXPLOITATION PRESCRIVAIT CE QUE LA MAISON INTERDIT : poser un
//     `PUSH_DISPATCH_SECRET`, ecrire une valeur de secret EN LITTERAL dans du
//     SQL (`vault.create_secret('<…>')`), et planifier une SECONDE tache a la
//     minute dont chaque appel serait mort en 401. Une notice qui decrit une
//     chaine morte est un piege pose pour le prochain qui la suivra.
//
//  ⚠ Ce banc ne DEPLOIE rien et n appelle aucun monde : il lit les sources du
//    depot et rejoue le code qu elles contiennent.
// ============================================================
import { describe, it, expect } from "vitest";
// (F22b, 11.11.2026 : `koerperAb` de ./_fenster.js n etait jamais lu ici — import retire.) TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";

/** Chemins RELATIFS A CE FICHIER (n°313 : `process.cwd()` dependrait du
 *  repertoire de lancement — le banc lit les sources qu il juge). */
const lire = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8")
  // Un banc qui lit une source posee par `git archive` + `git apply` sous
  // Windows la recoit en CRLF : les retours chariot partent a la lecture.
  .replace(/\r\n/g, "\n");

const TS = lire("supabase/functions/notify/index.ts");
const BACKFILL = lire("supabase/functions/backfill/index.ts");
const MIGRATION = lire("supabase/migrations/20260925090000_push_kette_zustellung.sql");
const README = lire("supabase/functions/push-dispatch/README.md");
const SETUP = lire("docs/SUPABASE-SETUP.md");

const MOI = "3f7a1c92-5b4e-4a1d-9c88-0e2b6d4f7a13";
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

// ------------------------------------------------------------
//  LA BRANCHE DU RETRAIT, EXTRAITE DE index.ts ET RENDUE EXECUTABLE.
//  Le seul ajustement est le retrait des annotations de type TypeScript ;
//  `admin`, `b`, `absender`, `clean` et `json` sont injectes.
// ------------------------------------------------------------
const zweigSrc = TS.match(/if \(b\?\.aktion === "zurueckziehen"\) \{[\s\S]*?\n {4}\}/);

const spieleRueckzug = async ({ rolle, ids }) => {
  const spur = [];
  const kette = {};
  for (const nom of ["update", "in", "is", "or", "eq", "select"]) {
    kette[nom] = (...a) => { spur.push([nom, ...a]); return nom === "select" ? { data: [], error: null } : kette; };
  }
  const admin = { from: (t) => { spur.push(["from", t]); return kette; } };
  let status = 200, body = null;
  const json = (o, s = 200) => { body = o; status = s; return { __json: true }; };
  const clean = (s) => String(s ?? "").trim();
  const fn = new AsyncFunction("admin", "b", "absender", "clean", "json",
    zweigSrc[0].replace(/:\s*unknown/g, "") + "\nreturn null;");
  await fn(admin, { aktion: "zurueckziehen", ids },
    { id: MOI, role: rolle, aktiv: true }, clean, json);
  return { spur, status, body };
};
/** Les arguments du `or(...)` pose sur la requete, ou `null` s il n y en a pas. */
const oder = (r) => { const c = r.spur.find((x) => x[0] === "or"); return c ? c[1] : null; };

describe("le morceau juge a bien ete extrait (sans quoi tout le reste mentirait)", () => {
  it("la branche `zurueckziehen` est retrouvee dans index.ts", () => {
    expect(zweigSrc, "branche `zurueckziehen` introuvable dans notify/index.ts").toBeTruthy();
    expect(zweigSrc[0]).toContain("zurueckgezogen_am");
  });
});

// ------------------------------------------------------------
//  ① LE BLOC DE ROUTAGE RESTE UNE FONCTION PURE DE SON ADRESSE
// ------------------------------------------------------------
describe("① la garde de diffusion ne casse pas le banc qui JOUE le routage", () => {
  // Le bloc est delimite EXACTEMENT comme le fait `agenten-q21-…` : si un jour
  // ce banc-la change sa coupe, celui-ci suivra la meme et restera honnete.
  const bloc = TS.match(/let q = admin\.from\("profiles"\)[\s\S]*?(?=\n {4}const \{ data: empfaenger)/);

  it("le bloc extrait ne nomme AUCUNE variable que q21 n injecte pas", () => {
    expect(bloc, "bloc de routage introuvable").toBeTruthy();
    // q21 injecte `admin`, `an` et `json`, rien d autre. `absender` dedans =
    // ReferenceError a l execution — c est l etat mesure avant ce correctif.
    expect(bloc[0], "le bloc de routage nomme `absender` : q21 tombera")
      .not.toMatch(/\babsender\b/);
    expect(bloc[0]).not.toMatch(/\breq\b|\bb\?\./);
  });

  it("la garde existe pourtant, et AVANT le routage", () => {
    const garde = TS.indexOf('if (an === "ma:*" && absender.role !== "disposition")');
    const routage = TS.indexOf('let q = admin.from("profiles")');
    expect(garde, "la garde de diffusion a disparu").toBeGreaterThan(-1);
    expect(garde).toBeLessThan(routage);
    // La garde est SANS accolades (un seul return) : sa fenêtre est
    // l'instruction entière, jusqu'à son point-virgule.
    expect(TS.slice(garde, TS.indexOf(";", garde) + 1)).toMatch(/403/);
  });

  it("elle dit la meme chose que ce qu elle remplace : diffusion = Disposition", () => {
    // l egalite couvre exactement le cas `prefixe salarie` + etoile
    const an = "ma:*";
    const refuse = (role) => an === "ma:*" && role !== "disposition";
    expect(refuse("mitarbeiter")).toBe(true);
    expect(refuse("disposition")).toBe(false);
    // et une adresse nominative n est jamais prise pour une diffusion
    expect("ma:" + MOI === "ma:*").toBe(false);
  });
});

// ------------------------------------------------------------
//  ② LE RETRAIT EST BORNE A SON DEMANDEUR
// ------------------------------------------------------------
describe("② un salarie ne retire que ce qui le regarde", () => {
  it("un Mitarbeiter : le filtre porte SON compte, des deux cotes", async () => {
    const r = await spieleRueckzug({ rolle: "mitarbeiter", ids: ["ziel:42:ma"] });
    const o = oder(r);
    expect(o, "aucune borne posee : le retrait vaut pour toute la maison").toBeTruthy();
    expect(o).toContain("empfaenger_id.eq." + MOI);
    expect(o).toContain("absender_id.eq." + MOI);
    // et la borne ne remplace pas les filtres du geste lui-meme
    expect(r.spur.find((x) => x[0] === "in")[1]).toBe("quelle_id");
    expect(r.spur.some((x) => x[0] === "is" && x[1] === "zurueckgezogen_am")).toBe(true);
  });

  it("un compte d un AUTRE profil ne se retrouve pas dans le filtre", async () => {
    const r = await spieleRueckzug({ rolle: "mitarbeiter", ids: ["ziel:42:ma"] });
    expect(oder(r)).not.toContain("9d2b4e61-7c3a-4f52-8b19-6a0c5e8d2f47");
  });

  it("la Disposition garde la portee large — elle adresse deja toute la maison", async () => {
    const r = await spieleRueckzug({ rolle: "disposition", ids: ["ziel:42:ma"] });
    expect(oder(r), "la Disposition ne doit pas etre bornee").toBe(null);
    expect(r.spur.find((x) => x[0] === "in")[1]).toBe("quelle_id");
  });

  it("une liste vide ne touche rien et ne compte rien", async () => {
    const r = await spieleRueckzug({ rolle: "mitarbeiter", ids: [] });
    expect(r.body).toEqual({ ok: true, zurueckgezogen: 0 });
    expect(r.spur.some((x) => x[0] === "update")).toBe(false);
  });

  it("les longueurs restent bornees : 50 clefs au plus, 120 caracteres chacune", async () => {
    const r = await spieleRueckzug({
      rolle: "mitarbeiter",
      ids: Array.from({ length: 80 }, (_, i) => "x".repeat(200) + i),
    });
    const pris = r.spur.find((x) => x[0] === "in")[2];
    expect(pris).toHaveLength(50);
    expect(Math.max(...pris.map((s) => s.length))).toBe(120);
  });
});

describe("② bis · le plafond d un auteur couvre LES DEUX portes qui ecrivent", () => {
  it("le comptage des 300 precede le retrait comme l emission", () => {
    const plafond = TS.indexOf('return json({ error: "Zu viele Mitteilungen" }, 429)');
    const rueckzug = TS.indexOf('if (b?.aktion === "zurueckziehen")');
    const routage = TS.indexOf('let q = admin.from("profiles")');
    expect(plafond).toBeGreaterThan(-1);
    expect(plafond, "le retrait passe avant le plafond : il n est freine par rien")
      .toBeLessThan(rueckzug);
    expect(plafond).toBeLessThan(routage);
  });

  it("et l index qui le rend payable existe dans la migration", () => {
    expect(MIGRATION).toMatch(/create index if not exists notifications_absender_zeit_idx/);
  });
});

// ------------------------------------------------------------
//  ③ LA REPRISE NE FAIT PAS VIBRER LES TELEPHONES
// ------------------------------------------------------------
describe("③ backfill verse le KV sans le pousser", () => {
  it("la phase 3 arme p_vor_start", () => {
    // la phase 3 est la seule qui appelle notification_upsert
    expect(BACKFILL).toMatch(/p_quelle_id: "kv:" \+ n\.id,[\s\S]{0,1200}?p_vor_start: true,/);
  });

  it("la fonction connait le drapeau, et il est FACULTATIF (la fenetre de panne reste nulle)", () => {
    expect(MIGRATION).toMatch(/p_vor_start\s+boolean default false/);
    // les deux anciennes surcharges partent : aucune ne survit avec EXECUTE ouvert
    expect(MIGRATION).toMatch(/drop function if exists public\.notification_upsert\(uuid, text, public\.notification_prioritaet, text, text, jsonb, text\);/);
    expect(MIGRATION).toMatch(/drop function if exists public\.notification_upsert\(uuid, text, public\.notification_prioritaet, text, text, jsonb, text, uuid\);/);
    expect(MIGRATION).toMatch(/grant execute on function public\.notification_upsert\(uuid, text, public\.notification_prioritaet, text, text, jsonb, text, uuid, boolean\) to service_role;/);
  });

  it("le drapeau agit a l INSERT, pas par un UPDATE qui suivrait", () => {
    // un marquage pose apres coup laisserait au tic de la minute une fenetre
    // pour reclamer la ligne entre l insertion et le marquage.
    const corps = MIGRATION.slice(MIGRATION.indexOf("create or replace function public.notification_upsert"));
    expect(corps).toMatch(/v_gesendet timestamptz := case when p_vor_start then now\(\) else null end/);
    expect(corps).toMatch(/values \(p_empfaenger[^)]*v_gesendet, v_ergebnis\)/);
    expect(corps).toMatch(/push_gesendet_am = v_gesendet/);   // et la branche `do update`
  });
});

// ------------------------------------------------------------
//  ④ LA NOTICE DIT LA CHAINE QUI EXISTE
// ------------------------------------------------------------
describe("④ la notice d exploitation ne prescrit plus une chaine morte", () => {
  it("plus un seul PUSH_DISPATCH_SECRET ni x-push-secret a POSER", () => {
    for (const [nom, texte] of [["README push-dispatch", README], ["SUPABASE-SETUP", SETUP]]) {
      // ce qui compte n est pas le MOT — le nommer pour dire qu il est mort
      // rend service — mais le GESTE : le poser, ou le presenter en en-tete.
      expect(texte, nom + " pose encore PUSH_DISPATCH_SECRET").not.toMatch(/PUSH_DISPATCH_SECRET\s*=/);
      expect(texte, nom + " reclame encore la valeur de PUSH_DISPATCH_SECRET").not.toMatch(/<PUSH_DISPATCH_SECRET>/);
      expect(texte, nom + " parle encore de l en-tete x-push-secret").not.toMatch(/x-push-secret/);
    }
    // et les deux notices disent franchement que le secret d appel est mort,
    // plutot que de le passer sous silence : celui qui suivait l ancienne
    // marche doit savoir POURQUOI son geste a disparu.
    expect(README).toMatch(/PUSH_DISPATCH_SECRET`? n'existe plus/);
    expect(SETUP).toMatch(/PUSH_DISPATCH_SECRET`? n'existe plus/);
  });

  it("plus de valeur de secret en litteral dans du SQL, ni de seconde tache a la minute", () => {
    expect(README).not.toMatch(/vault\.create_secret\s*\(/);
    expect(README).not.toMatch(/cron\.schedule\s*\(\s*'push-dispatch'/);
    expect(README).not.toMatch(/npx web-push generate-vapid-keys/);
    expect(SETUP).not.toMatch(/npx web-push generate-vapid-keys/);
  });

  it("elle nomme les outils et les migrations qui existent vraiment", () => {
    for (const mot of [
      "push-schluessel-setzen.mjs",
      "push-uhr-stellen.mjs",
      "rz-fonction-deployer.mjs",
      "20260925090000_push_kette_zustellung.sql",
      "20260925090100_push_kette_die_uhr.sql",
      "push_kette_bereit()",
    ]) expect(README, "la notice ne nomme pas " + mot).toContain(mot);
    // et l application d une migration se dit AVEC son mot : sans --anwenden,
    // migration-anwenden.mjs ne fait que lire (defaut voulu du 16.09).
    expect(README).toMatch(/migration-anwenden\.mjs[\s\S]{0,200}--anwenden/);
  });

  it("les deux phrases fausses du §0 sont parties", () => {
    // « la cle privee et PUSH_DISPATCH_SECRET partent dans les secrets » :
    // l outil ne pose plus ce secret. « en kv, savePushSubscription est un
    // no-op » : les no-op sont partis, l enregistrement est decouple du
    // backend de LECTURE.
    expect(README).not.toMatch(/savePushSubscription est un no-op/);
    expect(README).toMatch(/quel que soit le backend de LECTURE/);
  });

  it("elle dit aussi que backfill doit etre redeploye, et dans quel ordre", () => {
    expect(README).toMatch(/backfill/);
    expect(README).toMatch(/p_vor_start/);
  });
});
