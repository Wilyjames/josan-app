// ============================================================
//  V10 · R11 — RETEST-QUEUE l.35 (TEST 24, P3) : « Kein Material
//  erfasst » separe-t-il les deux causes (exclu parce qu annule / vide
//  pour une autre raison) ?
//
//  Deja mesure (SZENARIEN.md TEST24, KW34) : P-TEST17-MATERIAL pose sur
//  un mercredi STORNIERT -> section 06 « MATERIAL IM EINSATZ » affiche
//  « Kein Material erfasst » (le seul materiel de la semaine est exclu).
//  RESERVE ecrite : la mesure ne prouve pas que le MEME texte apparait
//  aussi pour une semaine VRAIMENT vide, ni ce qu affiche une semaine ou
//  du materiel existe sur un jour NON annule.
//
//  LECTURE PURE, ZERO ECRITURE. Le filtre lu au code (src/legacy/App.jsx
//  l.4941-4942, `keinMaterialAusgang(D && D.status)` importe de
//  `src/modules/material/index.js`) garantit qu une ligne rendue dans la
//  section 06 est TOUJOURS sur un jour NON exclu -- donc la premiere
//  semaine dont la section 06 n est PAS vide est, par construction du code
//  deja lu, la preuve du cas NON annule. Aucune ecriture n est necessaire
//  pour la produire : elle existe deja quelque part dans les semaines
//  reelles, ou elle n existe pas et le constat le dit sans en fabriquer une.
// ============================================================
//  RELECTURE DE L'INSTRUMENT — 03.09.2026, tick d'adaptation « oeil-72 ».
//  L'en-tete ci-dessus nommait « App.jsx l.4694-4695 » : le fichier a bouge
//  sous `src/legacy/` et le filtre vit desormais l.4941-4942. Un reperage
//  perime n'est pas efface, il est remis a jour (regle de la maison).
//  Trois cecites de la SONDE — aucune de l'application — sont corrigees :
//
//  ① LA SECTION ETAIT CHERCHEE PAR SON TITRE ALLEMAND. `Sec` (App.jsx
//     l.315) rend `{tt(t)}` : « MATERIAL IM EINSATZ » devient « MATERIEL
//     EN SERVICE » en francais, et cinq autres formes ailleurs. Une session
//     non allemande rendait `texte:null` sur toutes les semaines, et la
//     sonde aurait conclu a un defaut de l'application. Le NUMERO, lui, ne
//     passe pas par tt : `<span class="sec-n">06</span>` est le meme dans
//     les six langues. On vise par le numero ; le titre n'est plus qu'un
//     releve.
//  ② « SECTION ABSENTE » ET « SECTION VIDE » SE CONFONDAIENT. La section 06
//     n'est rendue que si `showSec("06")` — c'est-a-dire si le drole du
//     profil ouvert la porte dans `BILANZ_SECS` (src/lib/roles.js, App.jsx
//     l.4901). Sur un profil qui ne l'a pas, l'ancienne lecture rendait
//     exactement la meme chose qu'une semaine vide : `texte:null`. Le
//     rapport porte maintenant `sektion_da`, et le constat final dit
//     LEQUEL des deux il a vu.
//  ③ LE VIDE ETAIT LU SUR LA CHAINE ALLEMANDE. « Kein Material erfasst. »
//     passe aussi par tt (src/i18n.auto.js). Le vide se lit desormais sur
//     la FORME — `Empty` rend `<div class="empty">` — et la chaine
//     allemande reste relevee a part, pour la trace.
//
//  Ajoute aussi : la capture part en chemin ABSOLU (un chemin relatif
//  depose la preuve a cote des le lancement hors de la racine — c'est le
//  geste qui avait fabrique `R08/` a la racine, K-0997), une BORNE
//  d'horloge sur la boucle des semaines, et le tri des lignes de console
//  par `konsoleSortieren` (le refus `app_state_rt` du cadre est souscrit
//  globalement par src/supabase.js et tombait dans la sonde qui passait
//  par la, K-0071).
// ============================================================
import process from "node:process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, schliessen, bild, fehler } from "../fahrer.mjs";
import { konsoleSortieren, RAHMEN_KONSOLE_ERWARTET } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const KAPPEN = join(repo, "docs", "AUTOPILOT", "V10");
// La boucle visite chaque semaine avec une attente d'ecran : bornee par le
// nombre de semaines ET par l'horloge, pour qu'un ecran qui ne se tait
// jamais ne mange pas le budget du tick entier.
const FRIST_MS = 6 * 60 * 1000;

const constats = { am: new Date().toISOString(), par_semaine: [] };

try {
  const page = await ecran();

  const okPlan = await klick("PLANUNG");
  if (!okPlan) throw new Error("menu PLANUNG introuvable");
  const okBilanz = await klick("Wochenbilanz");
  if (!okBilanz) throw new Error("entree Wochenbilanz introuvable");
  await stabil(page);

  const nSemaines = await page.evaluate(() => {
    const sel = document.querySelector(".wp select");
    return sel ? sel.options.length : 0;
  });
  constats.nombre_de_semaines = nSemaines;
  if (!nSemaines) throw new Error("selecteur de semaine introuvable ou vide");

  let controleTrouve = null;
  const t0 = Date.now();

  for (let i = 0; i < nSemaines; i++) {
    if (Date.now() - t0 > FRIST_MS) {
      // Une sonde qui s'arrete DIT ou elle s'est arretee : sans cette ligne,
      // un balayage partiel se lirait comme un balayage complet.
      constats.abgebrochen_nach = { index: i, von: nSemaines, grund: "borne d'horloge" };
      break;
    }
    // `WeekPicker` (App.jsx l.1238) rend `<option value={i}>` : la valeur EST
    // l'index. Le setter natif est necessaire pour que React voie le change.
    await page.evaluate((idx) => {
      const sel = document.querySelector(".wp select");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, String(idx));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }, i);
    await stabil(page, { maxS: 15, minMs: 400 });

    const releve = await page.evaluate(() => {
      const label = document.querySelector(".wp select")?.selectedOptions?.[0]?.textContent || null;
      // ① Le NUMERO de section ne passe pas par tt ; le titre, si.
      const num = [...document.querySelectorAll("section.sec .sec-n")]
        .find((e) => (e.textContent || "").trim() === "06");
      const bloc = num ? num.closest("section.sec") : null;
      const corps = bloc ? bloc.querySelector(".sec-b") : null;
      const texte = bloc ? bloc.innerText.slice(0, 600) : null;
      return {
        label,
        // ② absente (le drole n'ouvre pas 06) n'est PAS vide.
        sektion_da: !!bloc,
        titre: bloc ? (bloc.querySelector(".sec-t")?.textContent || "").trim() : null,
        texte,
        // ③ le vide se lit sur la forme (`Empty` -> div.empty), pas sur la
        // chaine allemande ; celle-ci reste relevee pour la trace.
        vide: bloc ? !!(corps && corps.querySelector(".empty")) : null,
        vide_text_deutsch: texte ? /Kein Material erfasst/.test(texte) : null,
        zeilen: corps ? corps.querySelectorAll(".drow").length : null,
      };
    });
    constats.par_semaine.push({ index: i, ...releve });

    if (releve.sektion_da && releve.vide === false && !controleTrouve) {
      controleTrouve = { index: i, label: releve.label, texte: releve.texte, zeilen: releve.zeilen };
      await bild(join(KAPPEN, `r11-test24-controle-${i}-non-annule.jpeg`), page);
    }
  }

  constats.controle_non_annule = controleTrouve;
  // ② Le constat nomme ce qu'il a vu, et ne laisse pas un silence parler.
  const vues = constats.par_semaine;
  constats.sektion_06_nie_gerendert = vues.length > 0 && vues.every((v) => v.sektion_da === false);
  constats.befund = constats.sektion_06_nie_gerendert
    ? "SECTION 06 JAMAIS RENDUE — le profil ouvert ne l'a pas dans BILANZ_SECS "
      + "(src/lib/roles.js) ; rien n'est prouve sur « Kein Material erfasst »."
    : controleTrouve
      ? `temoin NON annule trouve en semaine ${controleTrouve.index} (${controleTrouve.label})`
      : "aucune semaine avec du materiel sur un jour NON annule parmi les semaines visitees";
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  process.exitCode = 1;
} finally {
  // Le tri du cadre (K-0071) : rien n'est jete, les lignes absorbees gardent
  // leur motif, et une ligne NON declaree rougit comme avant.
  const tri = konsoleSortieren(fehler.slice(), RAHMEN_KONSOLE_ERWARTET);
  constats.erreurs_console = tri.erreurs;
  constats.konsole_absorbiert = tri.absorbiert;
  constats.konsole_ueberzaehlig = tri.ueberzaehlig;
  await schliessen();
  console.log(JSON.stringify(constats, null, 2));
}
