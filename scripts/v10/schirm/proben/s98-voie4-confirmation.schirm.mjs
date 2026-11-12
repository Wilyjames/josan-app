// ============================================================
//  05.09.2026 — voie4 · PASSAGE DE CONFIRMATION S98 (remesure, apres
//  correction du correcteur — S98.fix.json).
//
//  LE ROUGE INITIAL (voie5, 05.09) : le second « Einquartieren » sur le
//  MEME lit rendait le MEME toast generique que le premier — aucun refus,
//  aucun avertissement, double occupation silencieuse.
//
//  CE QUE LE CORRECTEUR A REPARE (repository.js, befehle.metier.js,
//  UnterkunftHaeuser.jsx, logic.js) — DOCTRINE C1 CONFIRMEE (04.09,
//  le propriétaire) : un lit deja pris n'est PAS un refus, c'est une ALERTE. Donc :
//    · le toast du 2e geste devient un toast DISTINCT (type 'warn'),
//      nommant le lit, les dates et QUI dort deja la ;
//    · une colonne « 🛏 Bett » neuve porte une puce rouge « ⚠ N doppelt »
//      sur les DEUX occupations en conflit ;
//    · le compteur « N/4 BELEGT » se lit A LA DATE DU JOUR (koepfeAm) —
//      un sejour futur n'y compte pas, ce n'est PAS un defaut (faux rouge
//      du lauf initial, doctrine gravee au banc S98 ①). Pour le VERIFIER
//      ici, ce lot pose sciemment un conflit dont les dates COUVRENT
//      AUJOURD'HUI (contrairement au 14→18.09 du lot precedent).
//  Sol : reutilise P-UK-HAUS-ROSSDORF (partage, laisse), pose un lit B2
//  neuf en conflit avec ses PROPRES occupants P-KETTE-S98-CONFIRM-A/B
//  (noms prefixes, propres a ce scenario — notes en gesaet, non rendus :
//  regle (2), le sol de la maison reste partage entre voies).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const remplirParLabel = async (page, libelle, valeur) => page.evaluate((lib, val) => {
  const labels = [...document.querySelectorAll("label")];
  const lab = labels.find((l) => (l.textContent || "").trim().replace(/\s+/g, " ").startsWith(lib));
  if (!lab) return { ok: false, motif: `label « ${lib} » introuvable` };
  const champ = lab.querySelector("input, select, textarea");
  if (!champ) return { ok: false, motif: "aucun champ sous le label" };
  const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
    : champ.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(champ, val);
  champ.dispatchEvent(new Event("input", { bubbles: true }));
  champ.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, relu: champ.value };
}, libelle, valeur);

const AKTE = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen), verdikt });
};

const ouvrirEinquartieren = (page) => page.evaluate(() => {
  const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
  if (!carte) return { ok: false, motif: "carte ROSSDORF introuvable" };
  const b = [...carte.querySelectorAll("button")].find((x) => /Einquartieren/i.test(x.innerText || ""));
  if (!b) return { ok: false, motif: "bouton Einquartieren introuvable" };
  b.scrollIntoView({ block: "center" }); b.click();
  return { ok: true };
});

const choisirBett = (page, lit) => page.evaluate((lit) => {
  const sel = document.querySelector('select[data-testid^="uk-bett-"]');
  if (!sel) return { ok: false, motif: "select bett introuvable" };
  // Le libelle de l'option porte l'emoji AVANT le nom (« 🛏 B2 ») : aucun
  // ancrage en debut de chaine (bug du 1er passage de ce lot — l'ancrage
  // "^" ne matchait jamais, la Bett restait "kein bestimmtes Bett", et
  // aucun conflit ne pouvait donc jamais naitre).
  const opt = [...sel.options].find((o) => new RegExp(`\\b${lit}\\b`).test(o.textContent.trim()));
  if (!opt) return { ok: false, motif: "option introuvable", options: [...sel.options].map((o) => o.textContent) };
  sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, relu: sel.value };
}, lit);

export const probe = {
  nom: "s98-voie4-confirmation",
  braucht: "sitzung",
  origine: "S98.json + S98.fix.json — passage de confirmation voie4 (S98), conflit de lit desormais alerte au lieu de silence",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s98_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "role master actif");

    const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(nav.ok, `Unterkunft atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) { o.mesure("s98_akte", AKTE); return; }
    await o.attendre(1800);
    await klickText(page, "Unterkünfte");
    await o.attendre(1200);

    const corpsAvant = await corps(page);
    const rossdorfLa = corpsAvant.includes("P-UK-HAUS-ROSSDORF");
    noterActe("Verification du sol partage P-UK-HAUS-ROSSDORF", "Unterkunft > Unterkünfte", "n/a (lecture)",
      { present: rossdorfLa }, rossdorfLa ? "deja seme (sol partage, laisse par un passage precedent)" : "ROUGE — sol partage attendu absent");
    if (!rossdorfLa) { o.mesure("s98_akte", AKTE); return; }

    const compteurAvant = await page.evaluate(() => {
      const c = [...document.querySelectorAll(".uk-karte")].find((x) => /ROSSDORF/i.test(x.innerText || ""));
      const m = c && (c.innerText || "").match(/(\d+)\/(\d+)\s*BELEGT/i);
      return m ? `${m[1]}/${m[2]}` : null;
    });
    o.mesure("s98_compteur_avant", compteurAvant);
    noterActe("Lecture du compteur d'occupation AVANT le geste (dates couvrant aujourd'hui)", "Unterkunft > Unterkünfte, carte ROSSDORF", "n/a (lecture)", compteurAvant, "lu");

    // ---- 1er sejour sur B2, dates COUVRANT AUJOURD'HUI (2026-09-05).
    const o1 = await ouvrirEinquartieren(page);
    noterActe("1er geste : « Einquartieren » sur la carte Rossdorf", "Unterkunft > Unterkünfte", "Einquartieren", o1, o1.ok ? "formulaire ouvert" : "ROUGE");
    if (!o1.ok) { o.mesure("s98_akte", AKTE); return; }
    await o.attendre(900);
    const rWer1 = await remplirParLabel(page, "Name (frei", "P-KETTE-S98-CONFIRM-A");
    const rVon1 = await remplirParLabel(page, "von", "2026-09-01");
    const rBis1 = await remplirParLabel(page, "bis", "2026-09-10");
    const rBett1 = await choisirBett(page, "B2");
    noterActe("Champs poses : B2, P-KETTE-S98-CONFIRM-A, 01→10.09.2026 (couvre le 05.09)", "formulaire de sejour", "Name/von/bis/Bett",
      { rWer1, rVon1, rBis1, rBett1 }, (rWer1.ok && rVon1.ok && rBis1.ok && rBett1.ok) ? "champs poses" : "ROUGE — au moins un champ non pose");
    const clicE1 = await klickText(page, "Einquartieren");
    // Le toast vit dans « .toasts » (le CONTENEUR, toujours monte, classe
    // qui contient elle-meme la sous-chaine « toast ») ; seul « .toasts
    // .toast » vise le MESSAGE, jamais son enveloppe (bug du 1er passage
    // de ce lot : la classe lue etait « toasts », le texte toujours vide).
    const toast1 = await page.evaluate(() => (document.querySelector(".toasts .toast")?.innerText || "").trim());
    noterActe("Validation du 1er sejour (B2)", "Unterkunft", "Einquartieren", { clicE1: !!clicE1, toast: toast1 }, clicE1 ? "VERT — 1ere attribution soumise" : "ROUGE");
    await o.attendre(600);

    // ---- 2e sejour, MEME B2, memes dates, personne differente.
    const o2 = await ouvrirEinquartieren(page);
    noterActe("2e geste : « Einquartieren » MEME carte", "Unterkunft > Unterkünfte", "Einquartieren", o2, o2.ok ? "formulaire ouvert" : "ROUGE");
    if (!o2.ok) { o.mesure("s98_akte", AKTE); return; }
    await o.attendre(900);
    const rWer2 = await remplirParLabel(page, "Name (frei", "P-KETTE-S98-CONFIRM-B");
    const rVon2 = await remplirParLabel(page, "von", "2026-09-01");
    const rBis2 = await remplirParLabel(page, "bis", "2026-09-10");
    const rBett2 = await choisirBett(page, "B2");
    noterActe("Champs poses : MEME B2, P-KETTE-S98-CONFIRM-B, memes dates", "formulaire de sejour", "Name/von/bis/Bett",
      { rWer2, rVon2, rBis2, rBett2 }, "champs poses sur le meme lit, pour re-jouer le conflit corrige");
    const clicE2 = await klickText(page, "Einquartieren");
    // Le toast dure ~2,6 s (doctrine S98) mais klickText a deja consomme
    // 800 ms en interne : on SONDE plusieurs fois plutot que de lire une
    // seule fois au hasard d'un instant qui peut deja etre trop tard.
    let toast2 = null;
    for (let essai = 0; essai < 6 && !toast2; essai++) {
      toast2 = await page.evaluate(() => {
        const t = document.querySelector(".toasts .toast");
        return t ? { texte: (t.innerText || "").trim(), classe: t.className } : null;
      });
      if (!toast2) await o.attendre(250);
    }
    if (!toast2) toast2 = { texte: null, classe: null, motif: "aucun .toasts .toast lu en 6 sondages (1,5 s)" };
    o.mesure("s98_toast_2e_geste", toast2);
    const toastDistinctOk = !!toast2 && /warn/i.test(toast2.classe || "")
      && /B2/.test(toast2.texte || "") && /2026-09-01|01\.09\.2026/.test(toast2.texte || "")
      && /CONFIRM-A/.test(toast2.texte || "");
    noterActe("Lecture du toast du 2e geste (le rouge original : identique au 1er)", "Unterkunft > Unterkünfte", "n/a (lecture)",
      toast2, toastDistinctOk ? "VERT — toast DISTINCT (type warn), nomme le lit, les dates et l'occupant deja present" : "ROUGE — toast toujours indistinct/muet");
    o.ok(toastDistinctOk, `le toast du conflit nomme B2, les dates et P-KETTE-S98-CONFIRM-A, en type warn (lu : ${JSON.stringify(toast2)})`);
    await page.screenshot({ path: "s98-confirm-01-toast-conflit.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- La colonne « 🛏 Bett » — la trace qui dure plus que 2,6 s de toast.
    const puceConflit = await page.evaluate(() => {
      const spans = [...document.querySelectorAll('[data-testid^="uk-bett-zeile-"]')];
      const trouve = spans.find((s) => /B2/.test(s.innerText || "") && /doppelt/i.test(s.innerText || ""));
      return trouve ? { texte: (trouve.innerText || "").trim(), titre: trouve.querySelector("span")?.title || trouve.title || null } : null;
    });
    o.mesure("s98_puce_colonne_bett", puceConflit);
    const puceOk = !!puceConflit && /B2/.test(puceConflit.texte) && /doppelt/i.test(puceConflit.texte);
    noterActe("Lecture de la colonne « 🛏 Bett » du tableau des Belegungen", "Unterkunft > Unterkünfte (tableau des sejours)", "n/a (lecture)",
      puceConflit, puceOk ? "VERT — puce ⚠ … doppelt presente sur B2" : "ROUGE — colonne/puce absente");
    o.ok(puceOk, `la colonne Bett porte une puce « 🛏 B2 · ⚠ … doppelt » (lu : ${JSON.stringify(puceConflit)})`);

    // ---- Le compteur, lu MAINTENANT que les dates couvrent le jour de la mesure.
    const compteurApres = await page.evaluate(() => {
      const c = [...document.querySelectorAll(".uk-karte")].find((x) => /ROSSDORF/i.test(x.innerText || ""));
      const m = c && (c.innerText || "").match(/(\d+)\/(\d+)\s*BELEGT/i);
      const carteTexte = c ? (c.innerText || "").replace(/\s+/g, " ").slice(0, 900) : null;
      return { compteur: m ? `${m[1]}/${m[2]}` : null, carteTexte };
    });
    o.mesure("s98_compteur_apres", compteurApres);
    const avantN = compteurAvant ? Number(compteurAvant.split("/")[0]) : 0;
    const apresN = compteurApres.compteur ? Number(compteurApres.compteur.split("/")[0]) : null;
    const compteurAJourOk = apresN !== null && apresN >= avantN + 2;
    noterActe("Lecture du compteur APRES le geste — les dates couvrent AUJOURD'HUI (05.09), contrairement au lot precedent (14→18.09)", "Unterkunft > Unterkünfte, carte ROSSDORF", "n/a (lecture)",
      { compteurAvant, compteurApres: compteurApres.compteur }, compteurAJourOk ? "VERT — le compteur reflete les 2 sejours actifs AUJOURD'HUI" : "ROUGE — le compteur ne bouge pas malgre 2 sejours actifs ce jour");
    o.ok(compteurAJourOk, `le compteur passe de ${compteurAvant} a ${compteurApres.compteur} avec 2 sejours couvrant le jour de la mesure (doctrine koepfeAm/S98① — faux rouge du lot precedent, verifie ici a la bonne date)`);

    o.mesure("s98_akte", AKTE);
  },
};
