// ============================================================
//  LE BANC DE LA POSE DEPUIS LE CLOUD — 26.10.2026.
//
//  POURQUOI. L'outillage de `scripts/pose/` ne se joue que les jours de pose,
//  et une pose rate n'est pas un ecran qu'on regarde : c'est une commande qui
//  tombe dans une fenetre, parfois dans un conteneur que personne ne regarde.
//  Un droit de production sans banc disparait en silence. Ce banc garde les
//  quatre choses dont la ruine serait muette.
//
//  CE QU'IL NE FAIT PAS : il ne publie rien, il ne joint aucun service, il ne
//  lit aucun secret. Les valeurs qu'il manipule sont FAUSSES et il ecrit hors
//  du depot (os.tmpdir).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const RACINE = process.cwd();
const POSEUR = path.join(RACINE, "scripts", "pose", "cloud-secrets.mjs");
const CHAINE = path.join(RACINE, "scripts", "pose", "pose-cloud.sh");

const lire = (p) => fs.readFileSync(p, "utf8");

//  Des valeurs qui ont la FORME attendue et aucune verite : ce banc ne doit
//  jamais dependre d'un secret, ni en fabriquer un qui ressemble a un vrai.
const FAUX = {
  VITE_SUPABASE_URL_PRODUKTION: "https://aaaaaaaaaaaaaaaaaaaa.supabase.co",
  VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_FAUX_PROD_1234",
  VITE_SUPABASE_URL_STAGING: "https://bbbbbbbbbbbbbbbbbbbb.supabase.co",
  VITE_SUPABASE_KEY_STAGING: "sb_publishable_FAUX_STAG_1234",
  VITE_VAPID_PUBLIC_KEY: "BFAUXvapidFAUXvapidFAUX",
};

const sansVite = () => {
  const e = { ...process.env };
  for (const k of Object.keys(e)) if (k.startsWith("VITE_")) delete e[k];
  return e;
};

const cibleNeuve = (nom) => {
  const p = path.join(os.tmpdir(), `josan-pose-banc-${nom}-${process.pid}.env`);
  fs.rmSync(p, { force: true });
  return p;
};

//  Rend { code, sortie } sans jeter : un refus est le resultat qu'on mesure,
//  pas un accident.
const jouer = (env, ...args) => {
  try {
    const sortie = execFileSync(process.execPath, [POSEUR, ...args], {
      env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
    });
    return { code: 0, sortie };
  } catch (e) {
    return { code: e.status ?? 1, sortie: String(e.stdout || "") + String(e.stderr || "") };
  }
};

describe("poser depuis le cloud · le .env fabrique depuis l'environnement", () => {
  it("① toute variable VITE_ du modele suivi par git est connue du poseur", () => {
    //  LE DEFAUT QU'IL GARDE : le jour ou quelqu'un ajoute une ligne VITE_ a
    //  `.env.example` sans l'ajouter ici, un build de conteneur partira SANS
    //  elle. Rien ne rougira, rien ne se plaindra : l'app servira une fonction
    //  en moins, et personne ne reliera la perte a la pose. C'est exactement ce
    //  qui arriverait a VITE_VAPID_PUBLIC_KEY, dont l'absence se lit a l'ecran
    //  « noch nicht eingerichtet » et nulle part ailleurs.
    const modele = lire(path.join(RACINE, ".env.example"));
    const nomsDuModele = [...modele.matchAll(/^(VITE_[A-Z0-9_]+)\s*=/gm)].map((m) => m[1]);
    expect(nomsDuModele.length).toBeGreaterThan(4);

    const poseur = lire(POSEUR);
    //  Deux familles ont le droit de ne pas etre demandees a l'environnement,
    //  et le poseur doit les porter quand meme : les DERIVEES (une seule source
    //  pour une valeur) et celle qui ne sert que le serveur de dev local.
    const DERIVEES = ["VITE_SUPABASE_URL", "VITE_SUPABASE_KEY"];
    const LOCALES = ["VITE_UMGEBUNG"];
    const inconnues = nomsDuModele.filter((n) => {
      if (DERIVEES.includes(n) || LOCALES.includes(n)) return !poseur.includes(n);
      return !poseur.includes(n);
    });
    expect(inconnues, `noms de .env.example que scripts/pose/cloud-secrets.mjs ignore : `
      + `un build de conteneur partirait sans eux, en silence`).toEqual([]);
  });

  it("② le poseur lit le .env avec le MEME motif que le garde-fou", () => {
    //  TEMOIN DE MUTATION. Le poseur relit ce qu'il ecrit avec une COPIE du
    //  motif de `deploy-guard.mjs` (`envWert`), pour prouver que le garde
    //  jugera les clefs du dist sur leur VALEUR et non sur leur forme. Le jour
    //  ou le garde change sa lecture, cette copie devient perimee et le garde
    //  retombe EN SILENCE sur son controle de repli, plus faible. Ce cas-la
    //  rougit ce jour-la.
    const motifDe = (fichier) => {
      const m = lire(fichier).match(/String\.raw`([^`]+)`/);
      return m ? m[1] : null;
    };
    const duGarde = motifDe(path.join(RACINE, "scripts", "deploy-guard.mjs"));
    const duPoseur = motifDe(POSEUR);
    expect(duGarde, "motif introuvable dans deploy-guard.mjs").toBeTruthy();
    expect(duPoseur, "motif introuvable dans cloud-secrets.mjs").toBeTruthy();
    expect(duPoseur, "le garde a change sa lecture du .env : la copie du poseur "
      + "est perimee, et le garde retomberait en silence sur son repli").toBe(duGarde);
  });

  it("③ une variable manquante est NOMMEE, et rien n'est ecrit", () => {
    const cible = cibleNeuve("manque");
    const env = sansVite();
    for (const [k, v] of Object.entries(FAUX)) env[k] = v;
    delete env.VITE_SUPABASE_KEY_STAGING;
    const { code, sortie } = jouer(env, "--ziel", cible);
    expect(code).toBe(1);
    expect(sortie).toContain("VITE_SUPABASE_KEY_STAGING");
    expect(fs.existsSync(cible), "un .env a moitie juste est pire qu'un .env absent").toBe(false);
  });

  it("④ deux mondes a la meme clef, ou a la meme adresse, sont refuses", () => {
    const env = sansVite();
    for (const [k, v] of Object.entries(FAUX)) env[k] = v;

    const c1 = cibleNeuve("memeclef");
    const r1 = jouer({ ...env, VITE_SUPABASE_KEY_STAGING: env.VITE_SUPABASE_KEY_PRODUKTION }, "--ziel", c1);
    expect(r1.code).toBe(1);
    expect(r1.sortie).toMatch(/MEME clef/);
    expect(fs.existsSync(c1)).toBe(false);

    const c2 = cibleNeuve("memeadresse");
    const r2 = jouer({ ...env, VITE_SUPABASE_URL_STAGING: env.VITE_SUPABASE_URL_PRODUKTION }, "--ziel", c2);
    expect(r2.code).toBe(1);
    expect(r2.sortie).toMatch(/MEME adresse/);
    expect(fs.existsSync(c2)).toBe(false);
  });

  it("⑤ le fichier ecrit porte les quatre valeurs, derive les deux anciennes, "
    + "et n'imprime aucune clef", () => {
    const cible = cibleNeuve("normal");
    const env = sansVite();
    for (const [k, v] of Object.entries(FAUX)) env[k] = v;
    const { code, sortie } = jouer(env, "--ziel", cible);
    expect(code).toBe(0);

    const ecrit = lire(cible);
    for (const [k, v] of Object.entries(FAUX)) expect(ecrit).toContain(`${k}="${v}"`);
    //  Les deux anciennes sont DERIVEES de la production, jamais redemandees.
    expect(ecrit).toContain(`VITE_SUPABASE_URL="${FAUX.VITE_SUPABASE_URL_PRODUKTION}"`);
    expect(ecrit).toContain(`VITE_SUPABASE_KEY="${FAUX.VITE_SUPABASE_KEY_PRODUKTION}"`);

    //  Et la sortie ne livre aucune clef : les adresses, oui (le paquet publie
    //  les porte, et le garde-fou les affiche deja) ; les clefs, jamais.
    expect(sortie).not.toContain(FAUX.VITE_SUPABASE_KEY_PRODUKTION);
    expect(sortie).not.toContain(FAUX.VITE_SUPABASE_KEY_STAGING);
    expect(sortie).not.toContain(FAUX.VITE_VAPID_PUBLIC_KEY);

    //  Un second passage ne touche a rien : le fichier fait foi.
    const avant = fs.statSync(cible).mtimeMs;
    const r2 = jouer(sansVite(), "--ziel", cible);
    expect(r2.code).toBe(0);
    expect(fs.statSync(cible).mtimeMs).toBe(avant);

    fs.rmSync(cible, { force: true });
  });
});

describe("poser depuis le cloud · la chaine", () => {
  it("⑥ wrangler est appele EPINGLE et avec --yes", () => {
    //  LE DEFAUT QU'IL GARDE : wrangler n'est ni dans package.json ni dans le
    //  lock ; sur le poste il vit dans le cache npx, qui ne voyage pas. Un
    //  `npx wrangler` nu s'arrete sur sa question d'installation dans un
    //  conteneur sans terminal, et une version non epinglee fait poser demain
    //  avec un outil que personne n'a essaye.
    const chaine = lire(CHAINE);
    expect(chaine).toMatch(/npx --yes "wrangler@\$\{WRANGLER_VERSION\}"/);
    expect(chaine).toMatch(/WRANGLER_VERSION:-\d+\.\d+\.\d+/);
  });

  it("⑦ le mode pruefen ne publie RIEN", () => {
    //  Son nom dit qu'il juge ; le jour ou une edition y glisse une
    //  publication, le mode qu'on joue « pour voir » poserait en vrai.
    const chaine = lire(CHAINE);
    const i = chaine.indexOf('if [ "$MODE" = "pruefen" ]');
    expect(i, "la branche pruefen a disparu de la chaine").toBeGreaterThan(0);
    const fin = chaine.indexOf("exit 0", i);
    expect(fin).toBeGreaterThan(i);
    const branche = chaine.slice(i, fin);
    //  ON NOMME LA FORME QUI PUBLIE, PAS LE MOT « deploy » — corrige au premier
    //  jeu du banc. Ma premiere assertion interdisait le mot, et elle rougissait
    //  sur `node scripts/deploy-guard.mjs staging`, qui ne publie rien : un
    //  temoin qui accuse le garde-fou lui-meme aurait fini desarme pour avoir
    //  crie faux. Ce qui publie ici, c'est wrangler, ou un script npm.
    expect(branche, "le mode pruefen publierait").not.toMatch(
      /wrangler[^\n]*\bdeploy\b|WRANGLER\[@\]\}"\s*deploy|npm run deploy/i);
    expect(branche).toMatch(/whoami/);
  });

  it("⑧ la production est une invocation separee, et le script ne pretend pas "
    + "verifier l'ordre", () => {
    //  On ne passe pas une autorisation en argument : la seule garde qui vaille
    //  est l'ordre de le propriétaire dans la fenetre qui execute, et un script qui
    //  ferait semblant de le verifier fabriquerait une fausse securite.
    const chaine = lire(CHAINE);
    expect(chaine).toMatch(/pruefen\|staging\|produktion/);
    expect(chaine).toMatch(/il ne verifie pas cet ordre|ne verifie pas cet ordre/);
  });
});
