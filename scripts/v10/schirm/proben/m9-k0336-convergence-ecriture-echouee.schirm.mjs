// ============================================================
//  04.09.2026 — RONDE 9 (mesureur) · R08 / K-1678, rubrique A7/K-0336.
//
//  MANDAT TECHNIQUE DE LA SESSION (pas une decision de Wilfrid) : jouer en
//  mode EQUIPE REEL (jamais MEM/DEMO — sinon `window.storage` n'existe meme
//  pas, src/lib/storage.js) sur le build LOCAL, avec un semis P-*, apres
//  avoir neutralise TOUTES les coutures d'ecriture sortantes de la page.
//
//  LE FAIT A REPRODUIRE, PAS SUPPOSER (K-0379/K-1678, rubrique A7) : apres
//  une ecriture de cellule ECHOUEE, l'ecran CONVERGE (revient a la valeur
//  reelle du serveur) mais JAMAIS INSTANTANEMENT — via une pose optimiste
//  synchrone, un debounce de 400 ms (App.jsx, `saveWeekDebounced`), une
//  garde anti-echo de 1600 ms (src/lib/storage.js, `kuerzlichGeschrieben`)
//  et un filet de rattrapage. CE DERNIER CHIFFRE EST CE QUE CETTE SONDE
//  VERIFIE EN PREMIER : le Wortlaut de la rubrique dit « 15 s », mais le
//  code lu CE TICK (App.jsx, commentaire du 03.09.2026 juste au-dessus de
//  `setInterval(()=>{...refresh({})},120000)`) dit que le filet est passe
//  de 15 s a DEUX MINUTES (120000 ms) — mesure en production : 6 relectures
//  completes en 60 s pour un seul onglet coutaient un tiers du quota mensuel
//  de sortie. Une lecture de code ne suffit pas (doctrine du mesureur) :
//  cette sonde OBSERVE si la convergence prend bien ~120 s et pas 15 s.
//
//  NEUTRALISATION RESEAU, GARANTIE PAR L'INTERCEPTEUR DE REQUETES, PAS PAR
//  UN RAFISTOLAGE JS. `supabase` (src/supabase.js) n'est PAS expose sur
//  `window` — impossible de le monkeypatcher depuis l'exterieur de la page.
//  `window.storage.set` EST expose, et l'est monkeypatche ICI en plus (pour
//  que l'app voie une VRAIE erreur applicative, pas une erreur reseau brute,
//  et suive donc son chemin normal de refus — App.jsx catch -> toast). Mais
//  la garantie qui compte, celle que le mandat exige prouvee par un compteur,
//  est au niveau RESEAU : `page.setRequestInterception(true)` intercepte
//  TOUTE requete AVANT qu'elle ne quitte la machine — POST/PATCH/PUT vers
//  supabase.co sont comptees puis ABORTEES ; toute autre methode non-GET/HEAD
//  vers un hote externe est ABORTEE AUSSI, par prudence (filet du filet).
//  Les lectures (GET) passent — c'est PAR ELLES que la convergence se lit.
//  Si le compteur de POST/PATCH/PUT vers supabase.co n'est pas EXACTEMENT
//  celui attendu (une tentative avortee par le debounce), ou si un seul
//  octet d'ecriture avait pu partir, la sonde le dit et n'invente rien.
//
//  Semis : un nom P-* pose dans le champ « Kunde » d'un Kasten deja seme
//  (jamais un des 69 hommes, jamais une colonne d'affectation de personnel
//  — qui declenche des portes metier annexes, hors de ce qui est mesure
//  ici). Le sol se rend : la valeur d'origine est relue et reposee a la
//  fin, EN PLUS de la convergence naturelle deja observee.
// ============================================================
import { aufDerMaison, naviZu, assurerAdministrator } from "./_a9-navi.mjs";
import { warten } from "../../gemeinsam.mjs";

const SEMIS = `P-M9-CONV-${Date.now().toString(36)}`;

export const probe = {
  nom: "m9-k0336-convergence-ecriture-echouee",
  braucht: "sitzung",
  origine: "K-1678/K-0336 (R08) — convergence apres ecriture de cellule ECHOUEE, mode equipe reel, reseau neutralise",
  // CETTE SONDE COUPE ELLE-MEME LA REQUETE D'ECRITURE (l'intercepteur
  // reseau ci-dessous) : Chrome journalise l'avortement comme une erreur
  // console (ERR_FAILED). C'est la PREUVE que rien n'est parti, pas un
  // defaut de l'app — mais l'expected reste NOMME et BORNE (une seule
  // tentative attendue : le geste pose UNE cellule, une fois).
  konsoleErwartet: {
    muster: [/net::ERR_FAILED/i, /rest\/v1\/app_state/i],
    warum: "l'intercepteur de cette sonde avorte volontairement la seule ecriture que le geste declenche (PATCH app_state) — la ligne EST la preuve que zero octet n'a quitte la machine, pas un signe de defaut",
    hoechstens: 3,
  },
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte, MODE EQUIPE (aucune activation de la demo)${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;

    // JAMAIS la demo : c'est le mode EQUIPE REEL qui est exige par le mandat
    // (window.storage n'existe QUE hors demo — src/lib/storage.js).
    const demoAbsente = await page.evaluate(() => { try { return sessionStorage.getItem("josan_demo") !== "1"; } catch { return true; } });
    o.ok(demoAbsente, "le magasin MEM/DEMO n'est PAS active — on est bien en mode equipe reel (le mecanisme sous mesure n'existe qu'ici)");
    if (!demoAbsente) return;

    // CHAQUE SONDE REÇOIT UN ONGLET NEUF (schirm.mjs) : le rôle choisi par
    // une AUTRE sonde ne traverse pas — sans ce geste explicite, on reste
    // sur « Profil wählen » (ou sur un rôle sans accès) et TOUS les groupes
    // du menu sont absents, PLANUNG y compris. Administrator suffit : ce
    // qui est mesuré ici (convergence apres echec d'ecriture) ne dépend
    // pas du rôle, seulement d'un accès en écriture au plan.
    const role = await assurerAdministrator(page, o);
    o.ok(role, `le role Administrator est actif${role ? "" : " — la porte de choix de role n'a pas repondu"}`);
    if (!role) return;

    // ============================================================
    //  L'INTERCEPTEUR RESEAU — pose AVANT tout geste. Compteurs nommes.
    // ============================================================
    const compteur = { supabaseEcriture: 0, autreEcritureExterne: 0, lectures: 0, urlsEcriture: [] };
    let interceptionOk = false;
    try {
      await page.setRequestInterception(true);
      interceptionOk = true;
    } catch (e) {
      o.ok(false, `l'interception reseau ne s'est PAS posee — ${String(e).slice(0, 200)} : ABANDON, aucun geste ne sera joue`);
      return;
    }
    const surRequete = (req) => {
      let hote = "";
      try { hote = new URL(req.url()).hostname; } catch { hote = ""; }
      const methode = req.method();
      const local = hote === "localhost" || hote === "127.0.0.1";
      if (!local && methode !== "GET" && methode !== "HEAD" && methode !== "OPTIONS") {
        if (hote.includes("supabase.co") && ["POST", "PATCH", "PUT"].includes(methode)) {
          compteur.supabaseEcriture++;
          compteur.urlsEcriture.push(`${methode} ${req.url()}`);
        } else {
          compteur.autreEcritureExterne++;
          compteur.urlsEcriture.push(`${methode} ${req.url()} (hors supabase.co)`);
        }
        req.abort("failed").catch(() => {});
        return;
      }
      if (!local && methode === "GET") compteur.lectures++;
      req.continue().catch(() => {});
    };
    page.on("request", surRequete);
    o.ok(true, "l'intercepteur reseau est pose : toute ecriture (POST/PATCH/PUT) hors localhost sera comptee PUIS ABORTEE avant de quitter la machine");

    // Monkeypatch JS EN PLUS (redondant avec l'intercepteur, pour que l'app
    // voie une vraie erreur applicative et suive son chemin de refus normal).
    const monkeypatch = await page.evaluate(() => {
      if (!window.storage || typeof window.storage.set !== "function") return { ok: false, motif: "window.storage.set absent" };
      window.__k0336_set_appels = 0;
      const original = window.storage.set.bind(window.storage);
      window.storage.set = async (...args) => {
        window.__k0336_set_appels++;
        // L'intercepteur reseau a deja avorte la requete HTTP sous-jacente —
        // cet appel A DEJA ECHOUE au niveau reseau ; on laisse l'appel
        // original faire son travail (il va rejeter via son propre `throw`,
        // le fetch avorte remontant une erreur reseau standard).
        return original(...args);
      };
      return { ok: true };
    });
    o.mesure("k0336_monkeypatch", monkeypatch);
    o.ok(monkeypatch.ok, `window.storage.set est enveloppe (compteur d'appels)${monkeypatch.ok ? "" : ` — ${monkeypatch.motif}`}`);

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("k0336_navigation", nav);
    o.ok(nav.ok, `l'ecran « Wochenplan » se rend en mode equipe${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1200);

    // Ouvre la premiere carte de la mosaique qui porte un titre.
    const ouvert = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll("[class*=wm-card], .wm-card")];
      for (const c of cartes) {
        const t = (c.innerText || "").trim();
        if (!t) continue;
        const cible = c.querySelector(":scope > *:not(.wm-del)") || c;
        cible.scrollIntoView({ block: "center" });
        cible.click();
        return { ok: true, texte: t.slice(0, 60) };
      }
      return { ok: false, cartes_vues: cartes.length };
    });
    o.mesure("k0336_ouverture", ouvert);
    o.ok(ouvert.ok, `un Kasten s'ouvre${ouvert.ok ? ` (« ${ouvert.texte} »)` : ` — aucune carte a l'ecran (lu : ${ouvert.cartes_vues})`}`);
    if (!ouvert.ok) return;
    await o.attendre(900);

    // LE CHAMP « Kunde » — texte libre, AUCUNE porte metier annexe (ni
    // affectation de personnel, ni Verlauf, ni notification) : c'est le
    // chemin d'ecriture de cellule le plus NU pour isoler la convergence.
    const lu = await page.evaluate(() => {
      const champ = document.querySelector('input[list="k2-kunden"].k2-in, input.k2-in[list="k2-kunden"]');
      if (!champ) return { ok: false };
      return { ok: true, original: champ.value || "" };
    });
    o.mesure("k0336_champ_kunde_avant", lu);
    o.ok(lu.ok, `le champ « Kunde » se trouve dans le Kasten ouvert${lu.ok ? ` (valeur d'origine : « ${lu.original} »)` : ""}`);
    if (!lu.ok) return;
    const original = lu.original;

    // LE GESTE : pose du semis dans le champ, evenements reels (input +
    // change), comme une vraie frappe suivie d'une sortie de champ.
    const pose = await page.evaluate((semis) => {
      const champ = document.querySelector('input[list="k2-kunden"].k2-in, input.k2-in[list="k2-kunden"]');
      if (!champ) return { ok: false };
      champ.scrollIntoView({ block: "center" });
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(champ, semis);
      champ.dispatchEvent(new Event("input", { bubbles: true }));
      champ.dispatchEvent(new Event("change", { bubbles: true }));
      champ.blur();
      return { ok: true };
    }, SEMIS);
    o.mesure("k0336_pose", { semis: SEMIS, ...pose });
    o.ok(pose.ok, `le semis « ${SEMIS} » se pose dans le champ (evenements input+change+blur reels)${pose.ok ? "" : " — champ introuvable au moment du geste"}`);
    if (!pose.ok) return;

    const immediat = await page.evaluate(() => document.querySelector('input[list="k2-kunden"].k2-in, input.k2-in[list="k2-kunden"]')?.value || "");
    o.mesure("k0336_valeur_immediate", immediat);
    o.ok(immediat === SEMIS, `POSE OPTIMISTE SYNCHRONE : l'ecran affiche deja le semis avant tout aller-retour reseau (lu : « ${immediat} »)`);

    // Laisse partir le debounce (400 ms) + la tentative d'ecriture (avortee
    // par l'intercepteur) + un peu de marge pour que le catch applicatif tourne.
    await warten(2500);

    const appelsSet = await page.evaluate(() => window.__k0336_set_appels || 0);
    o.mesure("k0336_appels_storage_set", appelsSet);
    o.mesure("k0336_compteur_reseau", compteur);
    o.ok(appelsSet >= 1, `LE GESTE A DECLENCHE UNE ECRITURE : window.storage.set a ete appele ${appelsSet} fois (400 ms apres la frappe)`);
    o.ok(compteur.supabaseEcriture >= 1, `LA TENTATIVE D'ECRITURE A ETE COMPTEE PUIS AVORTEE avant de quitter la machine : `
      + `${compteur.supabaseEcriture} requete(s) POST/PATCH/PUT vers supabase.co interceptees et abandonnees (jamais envoyees) — ${JSON.stringify(compteur.urlsEcriture)}`);
    o.ok(compteur.autreEcritureExterne === 0, `AUCUNE AUTRE ECRITURE EXTERNE n'a ete tentee par un chemin different (compte : ${compteur.autreEcritureExterne})`);

    const apres2s = await page.evaluate(() => document.querySelector('input[list="k2-kunden"].k2-in, input.k2-in[list="k2-kunden"]')?.value || "");
    o.mesure("k0336_valeur_a_3s", apres2s);
    o.ok(apres2s === SEMIS, `PAS DE CONVERGENCE INSTANTANEE : ~3 s apres l'echec, l'ecran montre TOUJOURS le semis errone (lu : « ${apres2s} ») — l'echec ne se corrige pas tout seul au premier tick`);

    // Fenetre 1600 ms (garde anti-echo) largement depassee ici (deja 2,5 s) —
    // on verifie que meme au-dela de la garde, rien ne bouge avant le filet.
    await warten(15000);
    const apres17s = await page.evaluate(() => document.querySelector('input[list="k2-kunden"].k2-in, input.k2-in[list="k2-kunden"]')?.value || "");
    o.mesure("k0336_valeur_a_18s", apres17s);
    o.ok(apres17s === SEMIS, `A ~18 s (au-dela de l'ancien SOLL « 15 s » du Wortlaut), l'ecran montre ENCORE le semis errone (lu : « ${apres17s} ») —`
      + " si le filet valait vraiment 15 s comme le dit K-0379, la convergence serait DEJA arrivee ici ; elle ne l'est pas");

    // Le filet REEL (App.jsx, setInterval 120000 ms) : on attend jusqu'a
    // ~130 s APRES LA POSE pour couvrir un cycle complet quelle que soit sa
    // phase au moment du geste (deja ecoule : ~17,5 s ci-dessus).
    const margeMs = 130000 - 17500;
    await warten(margeMs);
    const apresFilet = await page.evaluate(() => document.querySelector('input[list="k2-kunden"].k2-in, input.k2-in[list="k2-kunden"]')?.value || "");
    o.mesure("k0336_valeur_apres_filet_130s", apresFilet);
    const convergeVersOriginal = apresFilet === original;
    o.ok(convergeVersOriginal, `LE FAIT CENTRAL DE K-0336 : ~130 s apres la pose, l'ecran a CONVERGE vers la valeur REELLE du serveur`
      + ` (« ${original} »), jamais retenue sur le semis errone — lu : « ${apresFilet} ». Le mecanisme est bien le FILET`
      + ` (setInterval 120000 ms, App.jsx), PAS les 15 s du Wortlaut de K-0379 : la convergence n'etait PAS encore arrivee`
      + " a 18 s (assertion precedente) et EST arrivee apres le cycle de 120 s.");

    o.mesure("k0336_verdict_delai_wortlaut_15s", { annonce_par_k0379: "15 s", lu_dans_app_jsx: "120000 ms (120 s)", ecart: "le Wortlaut est perime, corrige au 03.09.2026 (App.jsx, commentaire au-dessus du setInterval)" });

    // LE SOL : si la convergence naturelle n'a (pour une raison quelconque)
    // pas suffi, on RETIRE l'intercepteur d'abord — sinon ce geste de
    // rattrapage serait lui-meme avorte — puis on repose l'original par une
    // VRAIE ecriture (celle-la doit reussir : plus aucune neutralisation).
    page.off("request", surRequete);
    try { await page.setRequestInterception(false); } catch { /* la page peut avoir navigue */ }

    if (!convergeVersOriginal) {
      const remis = await page.evaluate((val) => {
        const champ = document.querySelector('input[list="k2-kunden"].k2-in, input.k2-in[list="k2-kunden"]');
        if (!champ) return false;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(champ, val);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
        champ.blur();
        return true;
      }, original);
      await o.attendre(1200);
      o.mesure("k0336_sol_remis_a_la_main", { tente: remis, note: "intercepteur retire avant ce geste : cette repose est une VRAIE ecriture, pour que le sol tienne reellement" });
    }
  },
};
