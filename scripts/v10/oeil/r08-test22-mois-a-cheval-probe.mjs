// ============================================================
//  V10 · R08 — TEST 22 (PLANIFICATION LONGUE DUREE), VOLET RESTANT :
//  UNE SEMAINE A CHEVAL SUR DEUX MOIS DE LA MEME ANNEE.
//
//  K-0102 a deja prouve le cas Nouvel An (deux ANNEES) et l'extension
//  sans fin de la Wochen-Uebersicht (entree 62). Ce qui reste, nomme
//  dans le dossier : "semaines a cheval sur deux mois" (un cas PLUS
//  COURANT que le Nouvel An, jamais isole a part) et "tenue quand le
//  plan devient gros" (le rendu de l'Uebersicht une fois etendue).
//
//  RIEN DE REEL N'EST TOUCHE : la semaine ciblee est une semaine FUTURE
//  VIDE (comme K-0102), creee par le clic prevu par l'ecran (Wortlaut
//  62 : "un clic cree la semaine et l'ouvre"). Aucun Mitarbeiter, aucune
//  Baustelle reelle, aucun bouton Matrix fuellen.
// ============================================================
import { ecran, klick, stabil, text, bild, fehler, schliessen } from "../fahrer.mjs";

const constats = { erreurs_console: [] };

try {
  const page = await ecran({ profil: "Administrator" });

  const clicPlanung = await klick("PLANUNG");
  constats.clic_planung = clicPlanung;
  const t0av = Date.now();
  const clicUebersicht = await klick("Wochen-Übersicht");
  constats.clic_uebersicht = clicUebersicht;
  await stabil();
  constats.premier_rendu_ms = Date.now() - t0av;
  await bild("r08-t22-a-ubersicht-avant.jpeg");
  const t0 = await text();
  constats.texte_apercu = t0.slice(0, 300);
  if (!/Wochen-Übersicht|Übersicht ·/.test(t0) && !/KW\d/.test(t0)) {
    throw new Error("l'ecran Wochen-Übersicht ne s'est pas rendu");
  }

  const lireZukunft = () => page.evaluate(() => {
    const ths = [...document.querySelectorAll("th.kwcol")];
    return ths.filter((th) => (th.innerText || "").includes("＋ KW")).map((th) => ({
      texte: th.innerText.replace(/\n/g, " ").trim(),
    }));
  });

  let zuk = await lireZukunft();
  constats.zukunft_initiale = { nombre: zuk.length };

  // Cherche une case "JJ.MM-JJ.MM.AA" a cheval sur DEUX MOIS DE LA MEME
  // ANNEE : les deux MM different, mais AUCUN saut 12->01 (deja teste
  // par K-0102, exclu ici expres pour isoler ce cas-ci).
  const parseSmall = (z) => {
    const m = z.texte.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
    if (!m) return null;
    const [, jd, md, jf, mf, aa] = m;
    return { jd, md, jf, mf, aa };
  };
  const moisACheval = (z) => {
    const p = parseSmall(z);
    if (!p) return false;
    return p.md !== p.mf && !(p.md === "12" && p.mf === "01");
  };

  let essais = 0;
  while (!zuk.some(moisACheval) && essais < 8) {
    const clique = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("th.kwcol")].find((th) => (th.innerText || "").includes("+12"));
      if (!btn) return false;
      btn.click(); return true;
    });
    if (!clique) break;
    await stabil();
    zuk = await lireZukunft();
    essais++;
  }
  constats.extension_weitere_wochen = { clics: essais, nombre_apres: zuk.length, a_trouve_un_a_cheval: zuk.some(moisACheval) };
  await bild("r08-t22-b-ubersicht-etendue.jpeg");

  const cible = zuk.find(moisACheval);
  if (!cible) throw new Error("aucune semaine future a cheval sur deux mois (hors Nouvel An) trouvee dans la plage etendue");
  constats.semaine_ciblee = cible.texte;
  const petitAvant = parseSmall(cible);
  constats.mois_attendus = { debut: petitAvant.md, fin: petitAvant.mf, annee: petitAvant.aa };

  const clicCree = await page.evaluate((texteCible) => {
    const th = [...document.querySelectorAll("th.kwcol")].find((t) => (t.innerText || "").replace(/\n/g, " ").trim() === texteCible);
    if (!th) return false;
    th.click(); return true;
  }, cible.texte);
  if (!clicCree) throw new Error("clic sur la case '+ KW' ciblee a echoue");
  await stabil();
  await bild("r08-t22-c-semaine-creee-ouverte.jpeg");

  // ---- L'EN-TETE DIT LE VRAI (n164, meme etalon que K-0102, cas mois) ----
  const entete = await page.evaluate(() => {
    const sel = document.querySelector(".wp select");
    const opt = sel ? sel.selectedOptions[0] : null;
    return opt ? opt.textContent.trim() : null;
  });
  constats.entete_semaine_creee = entete;
  constats.entete_format_ok = !!(entete && /^KW\s*\d{1,2}\s*·\s*\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/.test(entete));
  if (entete) {
    const m = entete.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
    if (m) {
      const [, jd, md, jf, mf, aa] = m;
      constats.entete_mois_coherent_avec_uebersicht =
        md === petitAvant.md && mf === petitAvant.mf && aa === petitAvant.aa;
    }
  }

  // ---- Semaine reellement VIDE, cree par le clic (A5) ----
  const blocs = await page.evaluate(() => document.querySelectorAll(".wm-card").length);
  constats.blocs_dans_semaine_creee = blocs;

  constats.erreurs_console = fehler.slice();
  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  constats.erreurs_console = fehler.slice();
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await schliessen();
  process.exit(process.exitCode || 0);
}
