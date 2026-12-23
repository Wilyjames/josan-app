// ============================================================
//  Q21 · LA PORTE DE LA TABLE APPRENAIT UNE ADRESSE DE MOINS QUE LA CLOCHE.
//
//  Décision de Proprietaire (03.09.2026, ENTSCHEIDUNGEN-31 · Q21) : « on crée une
//  adresse par compte (konto:<id>) pour que la cloche puisse viser la
//  personne ». Le matin même, le client l'a apprise — logic.js (KONTO_PRAEFIX,
//  istKontoZiel, kontoAdresse, passtZuWho), ereignisse.js
//  (rechtEntzogenNotif), repository.js (pruefeEmpfaenger, notifKey).
//
//  LE TROU MESURÉ, nommé par l'agent « notifications » lui-même dans son
//  `offen` et dans repository.js l.912 : la fonction Edge `notify` — la porte
//  par laquelle chaque émission est MIROITÉE dans la table `notifications`
//  (Doppelschreiben 24.07) — ne routait que 'ma:<id>', 'ma:*', 'dispo' et
//  'dispo:<drole>'. Un avis `konto:<id>` y repartait en
//  `400 an: unbekanntes Format` : jamais écrit dans la table.
//  CE QUE ÇA COÛTAIT, chiffré : 0 aujourd'hui — tant que `v2:read_from` reste
//  au KV (le mode actuel), le sidecar KV, lui, est toujours écrit et la cloche
//  sonne. Mais le jour de la bascule vers `tables`, l'avis « Recht geändert »
//  — le seul de la maison qui dise à quelqu'un que ses droits ont bougé, et
//  rangé `kritisch` justement pour ne pas se perdre — disparaissait en
//  silence, sans qu'aucune ligne rougisse.
//
//  CE BANC NE LIT PAS SEULEMENT LE TEXTE : il EXÉCUTE le routage de la
//  fonction Edge (le bloc `an:` extrait de index.ts, joué contre un client
//  Supabase factice qui enregistre les filtres). Une preuve qui lirait une
//  regex resterait verte le jour où quelqu'un déplace la branche avant le
//  filtre `aktiv` ; celle-ci non.
//
//  ⚠ La fonction n'est PAS déployée par ce banc (« une migration, une
//  fonction, ne s'APPLIQUE jamais depuis un banc ») : la session la déploiera.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// --- le vrai module client, celui dont la porte doit être le miroir ---
import {
  KONTO_PRAEFIX, istKontoZiel, kontoAdresse, passtZuWho,
} from "../modules/notifications/logic.js";
import { rechtEntzogenNotif } from "../modules/notifications/ereignisse.js";

/** Chemin RELATIF À CE FICHIER (n°313 : `process.cwd()` dépendrait du
 *  répertoire de lancement — le banc lit la source qu'il juge). */
const TS = readFileSync(
  new URL("../../supabase/functions/notify/index.ts", import.meta.url), "utf8");

const KONTO = "3f7a1c92-5b4e-4a1d-9c88-0e2b6d4f7a13";  // un profiles.id (uuid)
const ANDERES = "9d2b4e61-7c3a-4f52-8b19-6a0c5e8d2f47";

// ------------------------------------------------------------
//  LE ROUTEUR RÉEL, extrait de index.ts et rendu exécutable.
//  On prépend les deux constantes du fichier (ses propres littéraux, pas des
//  copies écrites ici) puis le bloc `an:` mot pour mot ; `admin` et `json`
//  sont injectés. Toute branche `return json(...)` sort de la fonction — donc
//  un 400 se distingue d'un routage par la seule présence de `q`.
// ------------------------------------------------------------
const bloc = TS.match(/let q = admin\.from\("profiles"\)[\s\S]*?(?=\n {4}const \{ data: empfaenger)/);
const praefixSrc = TS.match(/const KONTO_PRAEFIX = .*;/);
const uuidSrc = TS.match(/const UUID_RE = .*;/);

const routeur = () => {
  const fn = new Function("admin", "an", "json",
    praefixSrc[0] + "\n" + uuidSrc[0] + "\n" + bloc[0] + "\nreturn { q };");
  return (an) => {
    const filter = [];
    const q = {};
    for (const nom of ["select", "eq", "or", "in", "neq"])
      q[nom] = (...a) => { filter.push([nom, ...a]); return q; };
    const admin = { from: (t) => { filter.push(["from", t]); return q; } };
    let status = 200, body = null;
    const json = (o, s = 200) => { body = o; status = s; return { __json: true }; };
    const r = fn(admin, an, json);
    return { filter, status, body, geroutet: !!(r && r.q) };
  };
};
const route = routeur();
/** Les filtres d'égalité posés sur `profiles`, sous forme lisible. */
const eqs = (r) => r.filter.filter((c) => c[0] === "eq").map((c) => c[1] + "=" + String(c[2]));

describe("Q21 · le bloc de routage a bien été extrait (sans quoi tout le reste mentirait)", () => {
  it("les trois morceaux lus dans index.ts existent", () => {
    expect(bloc, "bloc de routage `an:` introuvable dans notify/index.ts").toBeTruthy();
    expect(praefixSrc, "KONTO_PRAEFIX introuvable").toBeTruthy();
    expect(uuidSrc, "UUID_RE introuvable").toBeTruthy();
    // la porte porte bien le même mot que le client — une seule autorité.
    expect(praefixSrc[0]).toContain('"' + KONTO_PRAEFIX + '"');
  });
});

// ------------------------------------------------------------
//  ① LA CINQUIÈME FORME — livrée au SEUL compte nommé.
// ------------------------------------------------------------
describe("Q21 · `konto:<id>` est routée par la fonction Edge", () => {
  it("elle n'est plus un format inconnu — elle construit une requête", () => {
    const r = route(kontoAdresse(KONTO));
    expect(r.geroutet, "`konto:<id>` repart encore en 400").toBe(true);
    expect(r.status).toBe(200);
    expect(r.body).toBe(null);
  });

  it("MIROIR DE `ma:<id>` — une seule égalité, sur la clé du compte", () => {
    const r = route(kontoAdresse(KONTO));
    // `ma:<id>` filtre sur `mitarbeiter_id` ; `konto:<id>` sur `id`, la clé
    // primaire de `profiles` (= auth.users.id), celle que `saveRollen` manipule.
    expect(eqs(r)).toContain("id=" + KONTO);
    expect(eqs(r)).toContain("aktiv=true");          // le filtre commun tient
    expect(eqs(r).some((f) => f.startsWith("role="))).toBe(false);
    expect(eqs(r).some((f) => f.startsWith("mitarbeiter_id="))).toBe(false);
    expect(r.filter.some((c) => c[0] === "or"), "aucune diffusion élargie").toBe(false);
    expect(eqs(r)).toHaveLength(2);                  // aktiv + id, rien d'autre
  });

  it("l'id du VOISIN n'est pas celui qu'on vise (le compte, pas le profil)", () => {
    expect(eqs(route(kontoAdresse(KONTO)))).not.toContain("id=" + ANDERES);
    expect(eqs(route(kontoAdresse(ANDERES)))).toContain("id=" + ANDERES);
  });

  it("le destinataire écrit dans la table est bien la ligne trouvée", () => {
    // le miroir ne réinvente pas de destinataire : `p_empfaenger: p.id`.
    expect(TS).toMatch(/p_empfaenger: p\.id/);
    expect(TS).toMatch(/for \(const p of empfaenger \|\| \[\]\)/);
  });

  it("elle passe AVANT les deux régimes de service, comme dans `passtZuWho`", () => {
    const i = TS.indexOf("an.startsWith(KONTO_PRAEFIX)");
    const j = TS.indexOf('an.startsWith("ma:")');
    const k = TS.indexOf('an === "dispo"');
    expect(i).toBeGreaterThan(-1);
    expect(i).toBeLessThan(j);
    expect(i).toBeLessThan(k);
  });
});

// ------------------------------------------------------------
//  ② LES DEUX REFUS — une adresse qui ne vise personne n'est pas une diffusion.
// ------------------------------------------------------------
describe("Q21 · ce que la porte refuse, et avec quel mot", () => {
  it("`konto:` NU = 400 `an: unbekanntes Format` (même refus que `istKontoZiel`)", () => {
    const r = route("konto:");
    expect(istKontoZiel("konto:"), "le client la refuse déjà").toBe(false);
    expect(r.geroutet, "un préfixe vide n'est pas une adresse").toBe(false);
    expect(r.status).toBe(400);
    expect(r.body.error).toBe("an: unbekanntes Format");
    // le point qui compte : SANS le garde-fou, ce serait `.eq("id","")`.
    expect(eqs(r)).not.toContain("id=");
  });

  it("un id qui n'a pas la forme d'un uuid = 400 nommé, PAS un 500", () => {
    // `profiles.id` est de type `uuid` : une valeur d'une autre forme fait
    // échouer la requête (22P02) et l'appelant lirait « profiles: … », 500 —
    // « le serveur est cassé » là où la faute est dans l'adresse.
    const r = route("konto:8f2c-lohn-anna");
    expect(r.geroutet).toBe(false);
    expect(r.status).toBe(400);
    expect(r.body.error).toBe("an: unbekannte Konto-Id");
    expect(r.body.error).not.toBe("an: unbekanntes Format"); // triage des logs
    expect(eqs(r).some((f) => f.startsWith("id="))).toBe(false);
  });

  it("les vraies inconnues repartent comme avant", () => {
    for (const an of ["konto", "hallo", "kontoX:" + KONTO, "ma", "dispoX"]) {
      const r = route(an);
      expect(r.status, "an: " + an).toBe(400);
      expect(r.body.error, "an: " + an).toBe("an: unbekanntes Format");
    }
  });
});

// ------------------------------------------------------------
//  ③ NON-RÉGRESSION — les quatre formes d'hier, filtre par filtre.
// ------------------------------------------------------------
describe("Q21 · les quatre formes existantes ne bougent pas d'un caractère", () => {
  it("`ma:<idKV>` → mitarbeiter_id", () => {
    const r = route("ma:enno-sandmark");
    expect(r.geroutet).toBe(true);
    expect(eqs(r)).toEqual(["aktiv=true", "mitarbeiter_id=enno-sandmark"]);
  });

  it("`ma:*` → role=mitarbeiter", () => {
    expect(eqs(route("ma:*"))).toEqual(["aktiv=true", "role=mitarbeiter"]);
  });

  it("`dispo` → role=disposition, sans `or`", () => {
    const r = route("dispo");
    expect(eqs(r)).toEqual(["aktiv=true", "role=disposition"]);
    expect(r.filter.some((c) => c[0] === "or")).toBe(false);
  });

  it("`dispo:<drole>` → role=disposition + le `or` drole/droles", () => {
    const r = route("dispo:lohn");
    expect(eqs(r)).toEqual(["aktiv=true", "role=disposition"]);
    expect(r.filter.find((c) => c[0] === "or")[1])
      .toBe("drole.eq.lohn,droles.cs.{lohn}");
  });
});

// ------------------------------------------------------------
//  ④ LA CHAÎNE — de l'émetteur réel jusqu'à la porte.
// ------------------------------------------------------------
describe("Q21 KETTE — « Recht geändert » traverse maintenant les deux côtés", () => {
  it("l'adresse fabriquée par `rechtEntzogenNotif` est celle que la porte route", () => {
    const n = rechtEntzogenNotif({ kontoId: KONTO, name: "Anna", drole: "lohn", wer: "Proprietaire" });
    expect(n.an).toBe(kontoAdresse(KONTO));
    expect(n.prioritaet).toBe("kritisch");
    const r = route(n.an);
    expect(r.geroutet, "l'avis « Recht geändert » se perdait à la porte").toBe(true);
    expect(eqs(r)).toContain("id=" + KONTO);
  });

  it("client et serveur livrent au MÊME compte, et à lui seul", () => {
    const n = rechtEntzogenNotif({ kontoId: KONTO, name: "Anna" });
    // côté client : l'intéressée oui, son collègue du même profil non.
    expect(passtZuWho(n, { art: "dispo", drole: "lohn", kontoId: KONTO })).toBe(true);
    expect(passtZuWho(n, { art: "dispo", drole: "lohn", kontoId: ANDERES })).toBe(false);
    // côté serveur : la requête ne peut rendre que la ligne de cet id-là.
    expect(eqs(route(n.an))).toContain("id=" + KONTO);
    expect(eqs(route(n.an))).not.toContain("id=" + ANDERES);
  });

  it("le corps envoyé par le miroir porte bien `an` — le champ que la porte lit", () => {
    const repo = readFileSync(
      new URL("../modules/notifications/repository.js", import.meta.url), "utf8");
    expect(repo).toMatch(/\(await sb\(\)\)\.functions\.invoke\("notify", \{ body \}\)/);   // A5 (23.12) : les cloches partent en lot, chaque corps reste celui de notifyForm.js
    // Lot 522 (08.10.2026) : le corps se bâtit dans notifyForm.js, une fois,
    // avec la forme que la porte exige ; le miroir l envoie tel quel.
    expect(repo).toMatch(/const koerper = notifyKoerper\(n\)/);
    expect(repo).toMatch(/return notifyRufen\(koerper, /);
    const form = readFileSync(
      new URL("../modules/notifications/notifyForm.js", import.meta.url), "utf8");
    expect(form).toMatch(/an: clean\(x\.an\)/);
  });

  it("les cinq formes que le client sait fabriquer sont les cinq que la porte sait lire", () => {
    const formes = ["dispo", "dispo:lohn", "ma:*", "ma:enno-sandmark", kontoAdresse(KONTO)];
    for (const an of formes) expect(route(an).geroutet, "an: " + an).toBe(true);
    // et `istKontoZiel` s'accorde avec la branche prise par le serveur.
    for (const an of formes)
      expect(istKontoZiel(an), "an: " + an)
        .toBe(eqs(route(an)).includes("id=" + KONTO));
  });
});
