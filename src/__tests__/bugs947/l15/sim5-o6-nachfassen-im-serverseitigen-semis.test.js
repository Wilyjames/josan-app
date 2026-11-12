// ============================================================
//  SIM5 · O6 — LE DOMAINE `nachfassen` DANS LE SEMIS SERVEUR.
//
//  Le trou que ce banc garde : le code portait le domaine (roles.js,
//  SCHREIB_BEREICHE.nachfassen) et la matrice COTE SERVEUR ne le connaissait
//  pas — 101 paires semees contre 102 dans le code. ET C'ETAIT DU MAUVAIS
//  COTE : la porte REST aurait REFUSE au QM, en silence, le seul geste
//  d'ecriture que le propriétaire lui donne (21 h 05 : « pointer cela pour que ca
//  soit rapidemnt fait »), apres que l'ecran le lui a propose.
//
//  CE BANC PORTE SON PROPRE AVANT/APRES. La clause ② rejoue toutes les
//  migrations SAUF la mienne et montre le manque ; la ③ les rejoue toutes et
//  montre la paire. Le « rouge d'abord » n'est donc pas une affirmation sur
//  un passe que personne ne peut relire : il se REJOUE a chaque course.
//
//  AUCUNE BASE DISTANTE. PGlite est un Postgres EN MEMOIRE, dans le
//  processus. Je l'ai verifie AVANT de jouer ce banc, et c'est la lecon du
//  22.10 : une suite lancee sans regarder ou elle parle peut sortir du
//  conteneur.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SCHREIB_BEREICHE } from "../../../lib/roles.js";
import { DECOR, SEED, MIG, migrationsListe, spielen } from "./_pglite-dekor.js";

const MIENNE = "20261023001500_sim5_o6_nachfassen_in_der_rechtematrix.sql";
const PAAR = ["state:nachfassen", "nachfassen"];

// Deux mondes : l'un SANS ma migration, l'autre AVEC. Le meme decor, le meme
// semis, le meme ordre — la seule difference est mon fichier.
const monde = async ({ avecLaMienne }) => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) {
    if (!avecLaMienne && f === MIENNE) continue;
    await spielen(db, f);
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  return db;
};
const q = async (db, sql) => (await db.query(sql)).rows;
const matrice = (db) => q(db,
  "select grundschluessel, bereich from public.app_state_schreibmatrix");
const standards = (db) => q(db,
  "select bereich, drole from public.app_state_bereich_standard");

let sans, avec;
beforeAll(async () => { sans = await monde({ avecLaMienne: false }); avec = await monde({ avecLaMienne: true }); }, 120000);

describe("O6 · nachfassen dans le semis serveur", () => {
  it("① la migration est dans le dossier, et elle est la DERNIERE a toucher la matrice", () => {
    const liste = migrationsListe();
    expect(liste.includes(MIENNE), "ma migration est dans supabase/migrations").toBe(true);
    // Elle ne doit pas se glisser AVANT les migrations qui creent les tables
    // qu'elle garnit : un insert avant le create echoue, et le decor casse.
    const creation = liste.find((f) => f.includes("bugs947_001_app_state_rechte_serverseitig"));
    expect(creation, "la migration qui CREE la matrice existe").toBeTruthy();
    expect(MIENNE > creation, "la mienne joue APRES la creation des tables").toBe(true);
  });

  it("② SANS ma migration, la paire MANQUE — le rouge, rejoue a chaque course", async () => {
    const m = (await matrice(sans)).map((r) => `${r.grundschluessel}|${r.bereich}`);
    expect(m).not.toContain(PAAR.join("|"));
    const s = (await standards(sans)).filter((r) => r.bereich === "nachfassen");
    expect(s).toEqual([]);
  });

  it("③ AVEC elle, la paire est semee — une seule fois", async () => {
    const m = (await matrice(avec)).map((r) => `${r.grundschluessel}|${r.bereich}`);
    expect(m.filter((x) => x === PAAR.join("|")).length).toBe(1);
  });

  it("④ le standard du domaine est celui de roles.js, pas une copie qui derivera", async () => {
    const semes = (await standards(avec))
      .filter((r) => r.bereich === "nachfassen").map((r) => r.drole).sort();
    expect(semes).toEqual([...SCHREIB_BEREICHE.nachfassen.standard].sort());
    // Et il est dit en clair, pour qu'un lecteur du banc voie CE que la
    // migration accorde sans avoir a ouvrir roles.js : la liste de
    // l'Audit-Mappe, l'autre outil que le propriétaire donne au QM.
    expect(semes).toEqual(["chefin", "master", "qm"]);
  });

  it("⑤ AUCUN AUTRE PROFIL N'A BOUGE — ni dans la matrice, ni dans les standards", async () => {
    const autreM = (r) => r.bereich !== "nachfassen";
    const a = (await matrice(sans)).filter(autreM).map((r) => `${r.grundschluessel}|${r.bereich}`).sort();
    const b = (await matrice(avec)).filter(autreM).map((r) => `${r.grundschluessel}|${r.bereich}`).sort();
    expect(b).toEqual(a);
    const sa = (await standards(sans)).filter(autreM).map((r) => `${r.bereich}|${r.drole}`).sort();
    const sb = (await standards(avec)).filter(autreM).map((r) => `${r.bereich}|${r.drole}`).sort();
    expect(sb).toEqual(sa);
    // Et le compte dit la taille exacte du don : une paire, trois standards.
    expect((await matrice(avec)).length - (await matrice(sans)).length).toBe(1);
    expect((await standards(avec)).length - (await standards(sans)).length).toBe(3);
  });

  it("⑥ rejouee, elle ne double rien : une migration se rejoue sans se plaindre", async () => {
    await spielen(avec, MIENNE);
    const m = (await matrice(avec)).map((r) => `${r.grundschluessel}|${r.bereich}`);
    expect(m.filter((x) => x === PAAR.join("|")).length).toBe(1);
    const s = (await standards(avec)).filter((r) => r.bereich === "nachfassen");
    expect(s.length).toBe(3);
  });

  it("⑦ et sa SOURCE ne nomme aucun autre domaine : la garantie se lit au fichier", () => {
    const sql = fs.readFileSync(`${MIG}/${MIENNE}`, "utf8");
    const corps = sql.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    // On mesure l'ENSEMBLE des valeurs inserees, pas leur nombre : epingler un
    // compte se perimerait au premier porteur ajoute par un mot de le propriétaire,
    // alors que la garantie a tenir est « aucun AUTRE domaine, aucune AUTRE
    // clef ». (Ma premiere version comptait deux `nachfassen` ; il y en a
    // quatre — un dans la matrice, trois dans les standards. Le compte etait
    // la mauvaise mesure, et il est tombe tout seul.)
    const valeurs = [...corps.matchAll(/'([a-z_:]+)'/g)].map((m) => m[1]);
    const clefs = new Set(valeurs.filter((v) => v.startsWith("state:")));
    const droles = new Set(SCHREIB_BEREICHE.nachfassen.standard);
    const domaines = new Set(valeurs.filter((v) => !v.startsWith("state:") && !droles.has(v)));
    expect([...domaines], "la migration ne nomme aucun AUTRE domaine").toEqual(["nachfassen"]);
    expect([...clefs], "elle ne touche aucune AUTRE clef").toEqual(["state:nachfassen"]);
    // Et chaque profil nomme dans le fichier est l'un de ceux de roles.js :
    // un nom de plus ici serait un droit accorde en SQL et nulle part ailleurs.
    const profilsDuFichier = valeurs.filter((v) => droles.has(v));
    expect(new Set(profilsDuFichier)).toEqual(droles);
    expect(corps).toContain("on conflict");
  });
});
