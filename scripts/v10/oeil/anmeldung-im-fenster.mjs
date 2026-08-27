// ============================================================
//  V10 · LA CONNEXION DANS LA FENÊTRE OÙ L'ON MESURE (n°379, Wortlaut
//  181 / Q19 branche b). Le coffre DPAPI de la v6, avec ses gardes mot
//  pour mot, mais rendu RÉUTILISABLE : une page, un geste, aucun
//  navigateur ouvert ni fermé ici.
//
//  POURQUOI CE MODULE EXISTE. Le coffre en ligne de commande
//  (sitzung-coffre.mjs) ouvre SA fenêtre, se connecte, puis la ferme :
//  la mesure qui suit se joue donc dans une AUTRE instance. Mesure du
//  28.08 : quatre lancements successifs du même profil ont donné
//  connecté / déconnecté / connecté / déconnecté sans qu'aucun geste ne
//  s'intercale — le `refresh_token` tourne entre instances, et une
//  mesure qui relance un navigateur par geste n'est pas reproductible.
//  Le tick n°378 s'en est sorti en RECOPIANT le coffre dans son script
//  de mesure. Deux copies d'un même secret finissent par diverger : il
//  n'y en a plus qu'une, et elle est ici.
//
//  LES GARDES, identiques à scripts/marathon/josan-secret-clipboard.ps1
//  (L209, campagne v6, jamais mis en défaut) :
//    · le secret ne quitte JAMAIS ce module vers un contexte, une
//      sortie, un fichier, un registre ou git ;
//    · le presse-papiers est vidé IMMÉDIATEMENT après chaque collage,
//      en plus de l'auto-clear du coffre lui-même ;
//    · rien de ce qui est rendu ou journalisé ne porte le secret.
// ============================================================
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { sitzungAmSchirm, schirmLesen, schirmDeutung, warten } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const COFFRE_SCRIPT = join(ici, "..", "..", "marathon", "josan-secret-clipboard.ps1");

/** Pose le champ demandé au presse-papiers. N'imprime et ne rend JAMAIS
 *  le secret — seul JOSAN_CLIPBOARD_READY sort du process, le même
 *  contrat que le script v6. */
export function poseAuPressePapiers(champ) {
  const out = execFileSync("powershell.exe", [
    "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", COFFRE_SCRIPT,
    "-Field", champ, "-AutoClearSeconds", "20",
  ], { encoding: "utf8" });
  if (!/JOSAN_CLIPBOARD_READY/.test(out)) throw new Error("le coffre n'a pas repondu READY");
}

/** Second filet, en plus de l'auto-clear différé du coffre : on vide
 *  nous-mêmes dès que le collage est fait. */
export async function videPressePapiersMaintenant(page) {
  try { await page.evaluate(async () => { try { await navigator.clipboard.writeText(""); } catch { /* pas de droit */ } }); }
  catch { /* page en cours de navigation */ }
}

export async function colleEtVide(page, selecteur, champ) {
  await page.focus(selecteur);
  poseAuPressePapiers(champ);
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyV");
  await page.keyboard.up("Control");
  await videPressePapiersMaintenant(page);
}

// ============================================================
//  LE GESTE. Il ne demande JAMAIS son avis au stockage — c'est tout le
//  n°379 : le jeton du disque a dit « vivante » devant un formulaire de
//  connexion, et le coffre s'est tu. Ici, l'ordre est inverse :
//    1. attendre que l'écran soit POSÉ (l'app a fini de décider) ;
//    2. s'il travaille, il n'y a rien à faire ;
//    3. s'il montre le formulaire, COLLER et soumettre, quoi que porte
//       le disque ;
//    4. puis redemander à l'écran — jamais au stockage — si la session
//       est née.
//
//  Rend { lebt, zustand, geste, grund, sekunden }. `geste` vaut
//  "schon_offen" (rien fait), "angemeldet" (session née par le coffre)
//  ou "nichts" (l'écran ne demandait pas de connexion et n'en offrait
//  pas : un refus, avec son motif).
//  N'imprime rien. Ne ferme rien. Ne sème rien.
// ============================================================
export async function anmeldenImFenster(page, opts = {}) {
  const sekunden = opts.sekunden || 40;
  const nachSekunden = opts.nachSekunden || 45;
  const depart = Date.now();
  const seit = () => Math.round((Date.now() - depart) / 100) / 10;

  const avant = await sitzungAmSchirm(page, { sekunden, aufProfilwahl: opts.aufProfilwahl });
  if (avant.lebt) return { lebt: true, zustand: avant.zustand, geste: "schon_offen", grund: avant.grund, sekunden: seit() };
  if (avant.zustand !== "anmeldeformular") {
    return { lebt: false, zustand: avant.zustand, geste: "nichts", grund: avant.grund, sekunden: seit() };
  }

  // Le formulaire tient : il attend deux champs, on les lui donne. La
  // forme est vérifiée AVANT de déranger le coffre — un écran qui n'est
  // pas celui attendu ne mérite pas qu'on sorte un secret.
  const forme = await page.evaluate(() => ({
    mails: document.querySelectorAll("form input[type=email]").length,
    pws: document.querySelectorAll("form input[type=password]").length,
  }));
  if (forme.mails !== 1 || forme.pws !== 1) {
    return {
      lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(),
      grund: `le formulaire de connexion n'est pas celui attendu (mails=${forme.mails} pws=${forme.pws})`,
    };
  }

  try {
    await colleEtVide(page, "form input[type=email]", "Username");
    await colleEtVide(page, "form input[type=password]", "Password");
  } catch (e) {
    await videPressePapiersMaintenant(page);
    return {
      lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(),
      grund: `le coffre n'a pas pu etre lu : ${(e && e.message) || e}`,
    };
  }

  const bouton = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (b) b.click();
    return !!b;
  });
  if (!bouton) {
    return { lebt: false, zustand: "anmeldeformular", geste: "nichts", grund: "aucun bouton de soumission trouve", sekunden: seit() };
  }

  // APRÈS le clic, on redemande à l'écran. `haltenMs` est nul : ici, un
  // formulaire encore là n'est plus un état transitoire à laisser mûrir,
  // c'est un refus — et il se lit tout de suite, pour ne pas confondre
  // « identifiants refusés » avec « l'app n'a pas fini de décider ».
  const apres = await attendreNachAnmeldung(page, nachSekunden, opts.aufProfilwahl);
  if (apres.lebt) return { lebt: true, zustand: apres.zustand, geste: "angemeldet", grund: apres.grund, sekunden: seit() };
  return {
    lebt: false, zustand: apres.zustand, geste: "nichts", sekunden: seit(),
    grund: `les identifiants ont ete colles et soumis, aucune session n'est nee (${apres.grund})`,
  };
}

/** Après la soumission : on attend l'écran de travail, et on distingue
 *  le refus (« Ungültige Anmeldedaten » sous le formulaire) de l'attente. */
async function attendreNachAnmeldung(page, sekunden, aufProfilwahl) {
  const depart = Date.now();
  let zustand = "unentschieden";
  let vue = null;
  while (Date.now() - depart < sekunden * 1000) {
    await warten(1000);
    try { vue = await schirmLesen(page); } catch { continue; }
    zustand = schirmDeutung(vue);
    if (zustand === "angemeldet") return { lebt: true, zustand, grund: "la barre laterale est rendue apres le collage" };
    if (zustand === "profilwahl") {
      if (typeof aufProfilwahl === "function") { await aufProfilwahl(page); await warten(2500); continue; }
      return { lebt: true, zustand, grund: "l'ecran « Profil wählen » est rendu apres le collage : la session est nee" };
    }
    if (zustand === "kein_zugang") return { lebt: false, zustand, grund: "le compte est connecte mais SANS role" };
  }
  return { lebt: false, zustand, grund: `l'ecran est reste sur « ${zustand} » ${sekunden} s apres la soumission` };
}
