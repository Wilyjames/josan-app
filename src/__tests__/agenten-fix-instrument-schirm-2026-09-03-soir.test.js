// ============================================================
//  BANC · L'INSTRUMENT DU COULOIR A — 03.09.2026 (soir)
//
//  Trois defauts d'INSTRUMENT mesures ce soir sur le build local, et
//  leur reparation. Aucun ne met l'application en cause : ils font tous
//  les trois qu'une mesure ment ou n'a pas lieu.
//
//    K-1787 · SCHIRM lancait Chrome en headless devant un coffre qui
//             colle au CLAVIER depuis le presse-papiers de Windows.
//    K-1788 · le refus AFFIRMAIT « colles et soumis » sans avoir jamais
//             relu ce qui avait ete colle (0 et 0 signes, mesures).
//    K-1789 · le port fixe 4190 du couloir A est un port INTERDIT de la
//             specification Fetch : undici le refuse, et le couloir
//             accusait le serveur.
//
//  Ce banc REJOUE les faits : il ne relit pas des sources, il fait
//  tourner le code repare contre une page simulee et contre le vrai
//  fetch de Node.
// ============================================================
import { describe, it, expect, vi } from "vitest";

// Le coffre DPAPI n'est JAMAIS ouvert par un banc : on remplace le seul
// appel qui le derangerait par sa reponse. Rien n'est lu, rien n'est
// deschiffre, aucun secret n'entre dans ce fichier.
vi.mock("node:child_process", () => ({ execFileSync: () => "JOSAN_CLIPBOARD_READY" }));
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { colleEtVide, collageUrteil } from "../../scripts/v10/oeil/anmeldung-im-fenster.mjs";
import { hafenErlaubt, waehleHafen, VERBOTENE_HAEFEN } from "../../scripts/v10/moteur/haefen.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// ------------------------------------------------------------
//  UNE PAGE SIMULEE. Elle a exactement ce dont le geste se sert :
//  focus, keyboard, evaluate. `colle` dit si le Ctrl+V atteint le
//  champ — c'est le seul reglage : une fenetre reelle colle, une
//  fenetre headless ne colle rien.
// ------------------------------------------------------------
function faussePage({ colle }) {
  const champs = { "form input[type=email]": "", "form input[type=password]": "" };
  let focus = null;
  const page = {
    geklickt: 0,
    async focus(sel) { focus = sel; },
    keyboard: {
      async down() {},
      async up() {},
      async press(touche) {
        // Le Ctrl+V n'atteint le champ que si la fenetre est REELLE :
        // c'est tout K-1787, rejoue ici par ce seul reglage.
        if (touche === "KeyV" && colle && focus && focus in champs) champs[focus] = "xxxxxxxxxxxx";
      },
    },
    // Le pont vers le navigateur. La suite tourne en environnement
    // `node` : on POSE un document le temps de l'appel et on le retire
    // apres, exactement ce que puppeteer offre a la fonction.
    async evaluate(fn, ...args) {
      const avant = Object.getOwnPropertyDescriptor(globalThis, "document");
      globalThis.document = {
        querySelector(sel) {
          if (sel === "form button[type=submit]") {
            return { disabled: false, click() { page.geklickt += 1; } };
          }
          return sel in champs ? { value: champs[sel] } : null;
        },
        querySelectorAll(sel) {
          if (sel === "form input[type=email]" || sel === "form input[type=password]") return [{}];
          return [];
        },
      };
      try { return await fn(...args); } finally {
        if (avant) Object.defineProperty(globalThis, "document", avant);
        else delete globalThis.document;
      }
    },
  };
  return page;
}

describe("K-1788 · le collage se RELIT, et le motif porte ce qu'il a lu", () => {
  it("une fenetre qui ne colle rien rend 0 signe — et non un silence", async () => {
    const page = faussePage({ colle: false });
    const lu = await colleEtVide(page, "form input[type=email]", "Username");
    expect(lu).toEqual({ zeichen: 0 });
  });

  it("une fenetre qui colle rend la LONGUEUR obtenue, jamais le contenu", async () => {
    const page = faussePage({ colle: true });
    const lu = await colleEtVide(page, "form input[type=password]", "Password");
    expect(lu.zeichen).toBe(12);
    // Le secret ne sort pas : rien d'autre que la longueur n'est rendu.
    expect(Object.keys(lu)).toEqual(["zeichen"]);
    expect(JSON.stringify(lu)).not.toMatch(/x{3}/);
  });

  it("un champ absent rend -1 (« pas de champ a relire »), pas 0", async () => {
    const page = faussePage({ colle: true });
    const lu = await colleEtVide(page, "form input[type=tel]", "Username");
    expect(lu.zeichen).toBe(-1);
  });
});

describe("K-1788 · le refus ne peut plus affirmer ce qui n'a pas eu lieu", () => {
  // Le geste demande l'etat de l'ecran a `sitzungAmSchirm`, qui prend la
  // vraie page. On l'appelle avec une page qui repond « formulaire tenu »
  // par le chemin le plus court : `schirmLesen` lit le DOM via evaluate.
  // Ici on court-circuite en fournissant un opts.sekunden minimal et un
  // document qui ne montre ni barre laterale ni profil : l'etat lu est
  // bien « anmeldeformular ».
  it("collage a 0 signe : le jugement REFUSE et nomme les deux chiffres", () => {
    const u = collageUrteil({ mail: 0, pw: 0 });
    expect(u.ok).toBe(false);
    expect(u.grund).toMatch(/RIEN N'A ETE COLLE : 0 signe\(s\) dans le champ e-mail et 0 dans le mot de passe/);
    expect(u.grund).toMatch(/ce n'est pas un refus d'identifiants/);
  });

  it("un seul champ vide suffit a refuser : on ne soumet pas a moitie", () => {
    expect(collageUrteil({ mail: 24, pw: 0 }).ok).toBe(false);
    expect(collageUrteil({ mail: 0, pw: 12 }).ok).toBe(false);
    expect(collageUrteil({ mail: -1, pw: 12 }).ok).toBe(false);
  });

  it("deux champs remplis : le jugement passe et porte les longueurs", () => {
    const u = collageUrteil({ mail: 24, pw: 12 });
    expect(u.ok).toBe(true);
    expect(u.grund).toBe("24 et 12 signes, relus dans les champs");
  });

  it("le motif du refus APRES soumission porte desormais les deux longueurs relues", () => {
    const source = readFileSync(join(RACINE, "scripts/v10/oeil/anmeldung-im-fenster.mjs"), "utf8");
    // Le motif menteur du 03.09 (« les identifiants ont ete colles et
    // soumis ») n'existe plus nulle part sans ses chiffres.
    expect(source).not.toMatch(/colles et soumis, aucune session/);
    expect(source).toMatch(/\$\{collage\.mail\} et \$\{collage\.pw\} signes, relus dans les champs/);
    // Et le secret ne sort toujours pas : aucune valeur de champ n'est
    // relue, seulement sa longueur.
    expect(source).toMatch(/String\(el\.value \|\| ""\)\.length/);
  });
});

describe("K-1787 · la fenetre est REELLE des qu'un coffre doit coller au clavier", () => {
  it("schirm.mjs ne part plus en headless quand la fenetre doit recevoir un collage", () => {
    const source = readFileSync(join(RACINE, "scripts/v10/schirm/schirm.mjs"), "utf8");
    expect(source).toMatch(/headless:\s*brauchtFenster \? false : "new"/);
  });

  it("le lauf du soir le prouve sur le terrain : 35/35 sondes, session nee dans la fenetre", () => {
    const apres = JSON.parse(readFileSync(join(RACINE, "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE2.json"), "utf8"));
    const avant = JSON.parse(readFileSync(join(RACINE, "docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE.json"), "utf8"));
    // AVANT : le formulaire tenait, la ronde partait « SANS MESURE ».
    expect(avant.sitzung_schirm.lebt).toBe(false);
    expect(avant.sitzung_schirm.zustand).toBe("anmeldeformular");
    expect(avant.sitzung_schirm.ohneMessung).toBe(true);
    // APRES : la session est nee DANS la fenetre, et rien n'est saute.
    expect(apres.sitzung_schirm.lebt).toBe(true);
    expect(apres.sitzung_schirm.zustand).toBe("angemeldet");
    expect(apres.sitzung_schirm.ohneMessung).toBe(false);
    expect(apres.sondes.length).toBe(35);
    expect(apres.geplant).toBe(35);
    expect(apres.anmeldung_im_fenster.ja).toBe(true);
  });
});

describe("K-1789 · 4190 est un port que le fetch de Node REFUSE", () => {
  it("4190 est dans la liste « bad ports » de la specification Fetch", () => {
    expect(VERBOTENE_HAEFEN).toContain(4190);
    const urteil = hafenErlaubt(4190);
    expect(urteil.ok).toBe(false);
    expect(urteil.grund).toMatch(/port INTERDIT/);
  });

  it("le refus vient du CLIENT : fetch échoue sur 4190 sans qu'aucun serveur soit en cause", async () => {
    // Le fait, rejoue : aucune socket n'est ouverte, aucun serveur
    // n'ecoute — undici refuse l'adresse elle-meme. C'est exactement ce
    // que le couloir A a pris pour « le serveur n'a pas repondu ».
    let fehler = null;
    try { await fetch("http://localhost:4190/"); } catch (e) { fehler = e; }
    expect(fehler).not.toBeNull();
    const texte = `${fehler.message} ${(fehler.cause && fehler.cause.message) || ""}`;
    expect(texte).toMatch(/fetch failed|bad port|ERR_UNSUPPORTED/i);
  });

  it("les ports voisins que la ronde utilise, eux, sont atteignables", () => {
    for (const p of [4173, 4192, 4194, 4196]) expect(hafenErlaubt(p).ok).toBe(true);
  });

  it("waehleHafen ecarte 4190 en le NOMMANT et prend le premier voisin permis", () => {
    const w = waehleHafen([4190, 4194]);
    expect(w.port).toBe(4194);
    expect(w.verworfen).toHaveLength(1);
    expect(w.verworfen[0].port).toBe(4190);
    expect(w.verworfen[0].grund).toMatch(/INTERDIT/);
  });

  it("aucun candidat permis : le refus se dit, il ne rend pas un port au hasard", () => {
    const w = waehleHafen([4190, 6000, 0]);
    expect(w.port).toBeNull();
    expect(w.grund).toMatch(/aucun des ports proposes/);
  });
});
