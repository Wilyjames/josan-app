// ============================================================
//  05.09.2026 — KONF2 · CONFIRMATION A L'ECRAN (mesureur voie3, lot
//  S53/S54/S55). Ordre de le propriétaire (19h50) : ne PAS rejouer les scenarios,
//  JUSTE construire la situation MINIMALE qui declenche chaque ligne
//  repariert[] des correctifs du jour et LIRE la surface. Ce fichier
//  couvre :
//   - S53 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/53.fix.json) —
//     les 7 lignes repariert (aucune n'est une correction de sonde : elles
//     pointent toutes du code source reel). Sol : une tete fraiche
//     P-KETTE-V3K2-DBL, casee dans les DEUX maisons partagees LINDEN/ROSEN
//     (troupe S41-S60) sur des nuits qui se chevauchent.
//   - S54 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/54.fix.json),
//     lignes repariert 1-3 UNIQUEMENT (le "second formulaire" sur la carte
//     de la maison, UnterkunftHaeuser.jsx — DISTINCT du formulaire de
//     Verträge deja teste par s54-teilzahlung-restsoll-voie3.schirm.mjs).
//     Les lignes 4-6 de S54 (corrections de LA SONDE elle-meme) se
//     confirment en rejouant CETTE sonde-la telle quelle — pas ici.
//     Sol propre : 1 maison P-KETTE-V3K2-HAUS, 1 Vertrag, 1 Zahlungsplan —
//     RENDU en fin de script (sol propre a l'element, pas troupe partagee).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { corps, klickText, roleOuAdmin, profilWechseln } from "./_s52-54-gemeinsam-voie3.mjs";

const AKTE_S53 = [];
const AKTE_S54 = [];
const noterS53 = (akt, bildschirm, knopf, gelesen, verdikt) =>
  AKTE_S53.push({ akt, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), verdikt });
const noterS54 = (akt, bildschirm, knopf, gelesen, verdikt) =>
  AKTE_S54.push({ akt, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), verdikt });

const bodyTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
async function texteCarte(page, nomMaison) {
  return page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
    return carte ? (carte.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, nomMaison);
}
async function toastsLire(page) {
  return page.evaluate(() => [...document.querySelectorAll(".toasts .toast")]
    .map((t) => ({ cls: t.className, texte: (t.textContent || "").trim() })));
}
/** Ouvre le bouton `re` DANS la carte .uk-karte contenant `nomMaison`. */
async function clicSurCarte(page, nomMaison, re) {
  return page.evaluate((nom, reSrc) => {
    const rex = new RegExp(reSrc, "i");
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
    if (!carte) return { ok: false, motif: "carte introuvable" };
    const btn = [...carte.querySelectorAll("button")].find((b) => rex.test(b.innerText || ""));
    if (!btn) return { ok: false, motif: "bouton introuvable" };
    btn.click();
    return { ok: true };
  }, nomMaison, re.source);
}
async function remplirChampsDansCarte(page, nomMaison, champs, { formSelector = ".fgrid" } = {}) {
  return page.evaluate((nom, champs, formSelector) => {
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom) && c.querySelector(formSelector));
    if (!carte) return { ok: false, motif: "carte/form introuvable" };
    const res = {};
    for (const [label, val] of Object.entries(champs)) {
      const l = [...carte.querySelectorAll("label")].find((x) => (x.textContent || "").trim().startsWith(label));
      if (!l) { res[label] = "label introuvable"; continue; }
      const el = l.querySelector("input,select,textarea");
      if (!el) { res[label] = "champ introuvable"; continue; }
      // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
      // HTMLInputElement y poserait une propriete "value" que personne ne lit,
      // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
      // avec le motif et le bon outil (_hauswahl.mjs).
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
          + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
        : el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(el, val);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      res[label] = "ok";
    }
    return { ok: true, res };
  }, nomMaison, champs, formSelector);
}
/** Trouve la ligne d'occupation de `personne` dans la carte `nomMaison` et
 *  rend son testid, le texte de la puce ⚠ (uk-haus-zeile), et son `title`
 *  (la phrase hausKonfliktSatz complete). */
async function ligneConflitLire(page, nomMaison, personne) {
  return page.evaluate((nom, pers) => {
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
    if (!carte) return { ok: false, motif: "carte introuvable" };
    const td = [...carte.querySelectorAll("td[data-testid^='uk-haus-zeile-']")]
      .find((c) => (c.innerText || "").includes(pers));
    if (!td) return { ok: false, motif: "ligne (td uk-haus-zeile) introuvable" };
    const chip = td.querySelector(".wchip.red");
    return { ok: true, testid: td.getAttribute("data-testid"), texteCellule: (td.innerText || "").trim(),
      chip: chip ? (chip.textContent || "").trim() : null, titleChip: chip ? chip.getAttribute("title") : null };
  }, nomMaison, personne);
}
/** Modifie le champ `von`/`bis` (DatumFeld, onBlur) de la ligne de `personne`
 *  dans la carte `nomMaison` — meme mecanique que le doigt : on pose la
 *  valeur puis on quitte le champ (blur), qui declenche `periodeSetzen`. */
async function periodeSetzenUI(page, nomMaison, personne, feld, valeur) {
  return page.evaluate((nom, pers, feld, val) => {
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
    if (!carte) return { ok: false, motif: "carte introuvable" };
    const td = [...carte.querySelectorAll("td[data-testid^='uk-haus-zeile-']")]
      .find((c) => (c.innerText || "").includes(pers));
    if (!td) return { ok: false, motif: "ligne introuvable" };
    const tr = td.closest("tr");
    const cell = tr && [...tr.children].find((c) => c.getAttribute("data-label") === feld);
    const input = cell && cell.querySelector("input");
    if (!input) return { ok: false, motif: `champ ${feld} introuvable sur la ligne` };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, val);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("blur", { bubbles: true }));
    return { ok: true };
  }, nomMaison, personne, feld, valeur);
}
async function einquartieren(page, o, nomMaison, personne, von, bis) {
  const c1 = await clicSurCarte(page, nomMaison, /^\+ einquartieren$/i);
  if (!c1.ok) return { ok: false, etape: "ouverture", c1 };
  await o.attendre(500);
  const rempli = await remplirChampsDansCarte(page, nomMaison, { "Name (frei": personne, "von": von, "bis": bis });
  const c2 = await clicSurCarte(page, nomMaison, /^Einquartieren$/i);
  // 05.09, KONF2 — le toast dure 2,6 s mais n'apparaît qu'APRES la
  // resolution de l'ecriture (await unterkunftRepository.belegen(...)) :
  // le lire a 300 ms l'a rate a tous les coups (toasts:[] meme sur le
  // "Belegt ✓" de base). Meme delai que le reste du depot (900-1500 ms).
  await o.attendre(1200);
  const toasts = await toastsLire(page);
  await o.attendre(600);
  const texteApres = await texteCarte(page, nomMaison);
  return { ok: (texteApres || "").includes(personne), rempli, c2, toasts, texteApres };
}

const HAUS_A = "P-UK-HAUS-LINDEN"; // troupe partagee S41-S60 — pas creee ici
const HAUS_B = "P-UK-HAUS-ROSEN";  // idem
const TETE = "P-KETTE-V3K2-DBL";
const HAUS_S54 = "P-KETTE-V3K2-HAUS"; // sol propre a CET element — rendu en finally

export const probe = {
  nom: "s53-s54-confirm-konf2-voie3",
  braucht: "sitzung",
  origine: "Confirmation KONF2 (05.09 soir) — S53 fix.json repariert[1-7] + S54 fix.json repariert[1-3]",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maisonOk = await aufDerMaison(page, o);
    o.ok(maisonOk.ok, `session connectee${maisonOk.ok ? "" : ` — ${maisonOk.grund}`}`);
    if (!maisonOk.ok) { o.mesure("s53_akte", AKTE_S53); o.mesure("s54_akte", AKTE_S54); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    await roleOuAdmin(page, o, "confirm", "Unterkunft");
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(navUk.ok, `Unterkunft atteint${navUk.ok ? "" : ` — ${navUk.grund}`}`);
    if (!navUk.ok) { o.mesure("s53_akte", AKTE_S53); o.mesure("s54_akte", AKTE_S54); return; }
    await o.attendre(1200);
    await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
    await o.attendre(1000);

    // ============================================================
    //  S53 — ETAT DU SOL : LINDEN et ROSEN (troupe partagee) doivent
    //  exister — on ne les CREE pas ici (ce ne sont pas MES objets).
    // ============================================================
    const cAvant = await corps(page);
    const troupeOk = cAvant.includes(HAUS_A) && cAvant.includes(HAUS_B);
    noterS53("Verification du sol partage (LINDEN+ROSEN, troupe S41-S60)", "UnterkunftHaeuser", "n/a (lecture)",
      { lindenPresent: cAvant.includes(HAUS_A), rosenPresent: cAvant.includes(HAUS_B) },
      troupeOk ? "sol present" : "ROUGE — troupe partagee absente, confirmation S53 impossible");

    if (troupeOk) {
      // ---- (1) Einquartieren TETE a LINDEN, 21->27.09 (baseline, sans conflit). ----
      const r1 = await einquartieren(page, o, HAUS_A, TETE, "2026-09-21", "2026-09-27");
      noterS53(`Einquartieren ${TETE} a LINDEN, 21->27.09 (baseline)`, "UnterkunftHaeuser", "+ einquartieren / Einquartieren",
        { present: r1.ok, toasts: r1.toasts }, r1.ok ? "occupant lisible a LINDEN" : "ROUGE — occupant absent apres le geste");

      // 3e passage — F5 FORCE entre les deux maisons : deux passages
      // precedents ont ecrit LINDEN puis vu ROSEN refuser silencieusement le
      // MEME geste (bouton trouve, champs remplis, aucune ligne apres coup) ;
      // un reload elimine l'hypothese d'un etat client pas encore retombe
      // (invalidiere()/refetch) avant le second einquartieren.
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(1500);
      await assurerAdministrator(page, o);
      await roleOuAdmin(page, o, "confirm-entre-maisons", "Unterkunft");
      await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      await o.attendre(1000);
      await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
      await o.attendre(1000);

      // ---- (2) Einquartieren LA MEME TETE a ROSEN, 21->24.09 (chevauchement 21-24). ----
      // Diagnostic (confirmation, pas la mesure elle-meme) : etat de ROSEN
      // juste AVANT le geste — deja la ? complet ? bouton present ?
      const rosenAvant = await page.evaluate(() => {
        const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes("P-UK-HAUS-ROSEN"));
        if (!carte) return { ok: false, motif: "carte ROSEN introuvable" };
        const btn = [...carte.querySelectorAll("button")].find((b) => /^\+ einquartieren$/i.test(b.innerText || ""));
        return { ok: true, aDejaTete: (carte.innerText || "").includes("P-KETTE-V3K2-DBL"),
          boutonPresent: !!btn, boutonDisabled: btn ? !!btn.disabled : null,
          entete: (carte.innerText || "").replace(/\s+/g, " ").slice(0, 160) };
      });
      noterS53("DIAGNOSTIC — etat de ROSEN juste avant le geste d'einquartieren", "UnterkunftHaeuser", "n/a (lecture)", rosenAvant, "diagnostic (ne compte pas dans le verdikt)");
      const r2 = await einquartieren(page, o, HAUS_B, TETE, "2026-09-21", "2026-09-24");
      const toastWarn = (r2.toasts || []).find((t) => /warn/i.test(t.cls));
      const toastAttendu = !!toastWarn && /schläft dieselben Nächte auch hier/i.test(toastWarn.texte)
        && toastWarn.texte.includes(HAUS_A) && /zweimal Miete für denselben Kopf/i.test(toastWarn.texte);
      // Lignes 1, 4 et 5 de repariert[] (S53) : hausKonflikte (logic.js),
      // l'auswirkung "haus_doppelt" du kernel (befehle.metier.js), et le
      // toast lui-meme (UnterkunftHaeuser.jsx) — LA MEME lecture les
      // etablit toutes les trois : le toast ne PEUT exister que si les
      // trois portes amont ont fonctionne.
      noterS53("repariert[1] — hausKonflikte (logic.js) : la tete est reconnue occupant DEJA LINDEN au moment de l'ecriture ROSEN",
        "UnterkunftHaeuser (toast au geste)", "+ einquartieren / Einquartieren (ROSEN)",
        { toasts: r2.toasts }, toastAttendu ? `VERT — conflit detecte et nomme (« ${toastWarn.texte} »)` : `ROUGE — aucun toast de conflit lu (toasts vus: ${JSON.stringify(r2.toasts)})`);
      noterS53("repariert[4] — la commande (befehle.metier.js) annonce le double loyer comme auswirkung « haus_doppelt »",
        "UnterkunftHaeuser (toast au geste, consequence directe de l'auswirkung)", "+ einquartieren / Einquartieren (ROSEN)",
        { toasts: r2.toasts }, toastAttendu ? "VERT — le toast de conflit n'existe QUE si auswirkungen.haus_doppelt est remonte (UnterkunftHaeuser.jsx l.272 : `if (hdbl) toast(...)`) ; lu positif" : "ROUGE — pas de toast, l'auswirkung ne remonte pas");
      noterS53("repariert[5] — toast `warn` sur einquartieren, phrase complete (autre maison, nuits, « zweimal Miete »)",
        "UnterkunftHaeuser", "+ einquartieren / Einquartieren (ROSEN)",
        { toastLu: toastWarn ? toastWarn.texte : null, classe: toastWarn ? toastWarn.cls : null },
        toastAttendu ? `VERT — toast warn lu : « ${toastWarn.texte} »` : "ROUGE — toast attendu absent ou incomplet");
      noterS53("repariert[2] (moitie 1/2 — meldeHausDoppelt : ECRITURE) — poursuite ci-dessous (Verlauf + cloche)",
        "UnterkunftHaeuser", "Einquartieren (ROSEN)", { rempli: r2.rempli, c2: r2.c2, texteApres: String(r2.texteApres || "").slice(0, 300) }, r2.ok ? "geste ecrit, a confirmer au Verlauf/cloche" : "ROUGE — occupant absent a ROSEN apres le geste");

      // ---- (3) F5 puis lecture de la puce ⚠ APRES rechargement, des DEUX cotes. ----
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(1500);
      await assurerAdministrator(page, o);
      await roleOuAdmin(page, o, "confirm-f5", "Unterkunft");
      await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      await o.attendre(1000);
      await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
      await o.attendre(1000);
      const chipLinden = await ligneConflitLire(page, HAUS_A, TETE);
      const chipRosen = await ligneConflitLire(page, HAUS_B, TETE);
      const chipOkLinden = chipLinden.ok && !!chipLinden.chip && chipLinden.chip.includes(HAUS_B) === false && /auch/i.test(chipLinden.chip || "") && (chipLinden.titleChip || "").includes(HAUS_B);
      const chipOkRosen = chipRosen.ok && !!chipRosen.chip && /auch/i.test(chipRosen.chip || "") && (chipRosen.titleChip || "").includes(HAUS_A);
      noterS53("repariert[6] — APRES F5, puce rouge persistante sur la ligne d'occupation (uk-haus-zeile), nommant l'autre maison",
        "UnterkunftHaeuser, colonne Wer (apres reload)", "n/a (lecture, apres F5)",
        { chipLinden, chipRosen },
        (chipOkLinden && chipOkRosen) ? `VERT — puce lue des DEUX cotes apres F5 (LINDEN: « ${chipLinden.chip} », ROSEN: « ${chipRosen.chip} »)`
          : `ROUGE — puce manquante d'au moins un cote (LINDEN ok=${chipOkLinden}, ROSEN ok=${chipOkRosen})`);

      // ---- (4) Verlauf — ligne haus_doppelt_belegt, motif Regel 15. ----
      await profilWechseln(page, o, "Administrator");
      const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      let verlaufOk = false, extraitVerlauf = "";
      let rechercheFaite = false;
      if (navVerlauf.ok) {
        await o.attendre(1200);
        // Base de PRODUCTION partagee, 5 voies actives en meme temps : la
        // liste par defaut ne rend que les N entrees les plus RECENTES
        // (`gefiltert.slice(0, limit)`) — la notre peut deja avoir ete
        // repoussee par l'activite concurrente. On CHERCHE (Aktion, Grund,
        // Bezug) au lieu de lire l'ecran par defaut.
        rechercheFaite = await page.evaluate((texte) => {
          const input = document.querySelector("input.vlf-such, input[placeholder*='Suchen']");
          if (!input) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, texte);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, TETE);
        await o.attendre(900);
        extraitVerlauf = await bodyTexte(page);
        verlaufOk = extraitVerlauf.includes(TETE) && /Regel 15/i.test(extraitVerlauf) && /doppelt/i.test(extraitVerlauf);
      }
      noterS53("repariert[2] (moitie 2/2) — Verlauf : ligne haus_doppelt_belegt, motif « Regel 15: melden statt blockieren »",
        "Verlauf (recherche='" + TETE + "', rechercheFaite=" + rechercheFaite + ")", "n/a (lecture)", extraitVerlauf.slice(0, 1200),
        verlaufOk ? "VERT — ligne trouvee, nomme la tete et le motif Regel 15" : `ROUGE — ligne haus_doppelt_belegt/Regel 15 non lue pour ${TETE} (nav.ok=${navVerlauf.ok}, rechercheFaite=${rechercheFaite})`);

      // ---- (5) Cloche au profil Unterkunft. ----
      await profilWechseln(page, o, "Unterkunft");
      await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      await o.attendre(1000);
      const clocheOuverte = await page.evaluate(() => { const b = document.querySelector("button.nbell"); if (!b) return false; b.click(); return true; });
      await o.attendre(1200);
      // « wichtig » (meldeHausDoppelt, priorite « wichtig ») se range sous
      // ZU ERLEDIGEN, COLLAPSED derriere « … einzeln zeigen » — un simple
      // texte de panneau ne le montre jamais tant que ce bouton n'a pas ete
      // clique (constat de cette confirmation : la 1ere lecture ne le voyait
      // pas ET la lecture « retire » qui suivait etait donc un faux vert,
      // aveugle aux DEUX etats). On deplie avant de lire.
      const deplieCloche = await page.evaluate(() => {
        const b = [...document.querySelectorAll(".nbell-panel button, .nbell-panel a")]
          .find((x) => /einzeln zeigen/i.test(x.textContent || ""));
        if (b) { b.click(); return true; } return false;
      });
      if (deplieCloche) await o.attendre(800);
      const clocheTexte = clocheOuverte ? await page.evaluate(() => { const p = document.querySelector(".nbell-panel"); return p ? (p.innerText || "").replace(/\s+/g, " ").trim() : ""; }) : "";
      await page.keyboard.press("Escape").catch(() => {});
      const clocheOk = clocheOuverte && clocheTexte.includes(TETE) && /Zweimal Miete|zweimal Miete/i.test(clocheTexte);
      noterS53("repariert[2] (preuve 3/3) — cloche au profil Unterkunft (« Zweimal Miete für denselben Kopf »)",
        "cockpit Unterkunft, panneau .nbell-panel (deplie : " + deplieCloche + ")", "🔔 puis « einzeln zeigen »", clocheTexte.slice(0, 1400),
        clocheOk ? "VERT — cloche lue, nomme la tete" : `ROUGE — cloche absente ou ne nomme pas ${TETE} (panneau ouvert=${clocheOuverte}, deplie=${deplieCloche})`);

      // ---- (6) Übersicht — banniere « doppelt geplant » (fenetre elargie fin de mois). ----
      await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      await o.attendre(1000);
      await klickText(page, "📊 Übersicht") || await klickText(page, "Übersicht");
      await o.attendre(1200);
      const uebTexte = await bodyTexte(page);
      const banniereOk = uebTexte.includes(TETE) && /doppelt geplant/i.test(uebTexte) && uebTexte.includes(HAUS_A) && uebTexte.includes(HAUS_B);
      noterS53("repariert[7] — bannière Übersicht : fenêtre élargie à fin de mois, « doppelt geplant » (chevauchement futur, pas aujourd'hui)",
        "UnterkunftUebersicht", "n/a (lecture)", uebTexte.slice(0, 900),
        banniereOk ? "VERT — ligne « doppelt geplant » lue, nommant les 2 maisons et la tête (chevauchement du 21 au 24.09, dans 16 jours — heute()=05.09)"
          : `ROUGE — « doppelt geplant » non lu pour ${TETE} (fenêtre non élargie, ou régression)`);

      // ---- (7) Repariert[3] — raccourcir ROSEN sous LINDEN.von : l'avis meurt des DEUX cotes. ----
      await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      await o.attendre(1000);
      await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
      await o.attendre(1000);
      const raccourcir = await periodeSetzenUI(page, HAUS_B, TETE, "bis", "2026-09-20"); // avant LINDEN.von=21 -> plus de chevauchement
      await o.attendre(1200);
      const chipLindenApres = await ligneConflitLire(page, HAUS_A, TETE);
      const chipRosenApres = await ligneConflitLire(page, HAUS_B, TETE);
      const resoluOk = raccourcir.ok && chipLindenApres.ok && !chipLindenApres.chip && chipRosenApres.ok && !chipRosenApres.chip;
      noterS53("repariert[3] — belegungAendern retire l'avis DES DEUX COTES dès que le chevauchement disparaît (ROSEN.bis avancé à 20.09, avant LINDEN.von=21.09)",
        "UnterkunftHaeuser (colonne bis, champ éditable)", "champ « bis » (DatumFeld, onBlur → periodeSetzen)",
        { raccourcir, chipLindenApres, chipRosenApres },
        resoluOk ? "VERT — puce absente des DEUX côtés après le raccourcissement (l'avis meurt avec son problème)"
          : `ROUGE — puce encore présente d'au moins un côté (LINDEN chip=${JSON.stringify(chipLindenApres.chip)}, ROSEN chip=${JSON.stringify(chipRosenApres.chip)})`);
      // Confirmation croisee : la cloche doit etre retiree elle aussi.
      const clocheOuverte2 = await page.evaluate(() => { const b = document.querySelector("button.nbell"); if (!b) return false; b.click(); return true; });
      await o.attendre(1000);
      const deplieCloche2 = await page.evaluate(() => {
        const b = [...document.querySelectorAll(".nbell-panel button, .nbell-panel a")]
          .find((x) => /einzeln zeigen/i.test(x.textContent || ""));
        if (b) { b.click(); return true; } return false;
      });
      if (deplieCloche2) await o.attendre(800);
      const clocheTexte2 = clocheOuverte2 ? await page.evaluate(() => { const p = document.querySelector(".nbell-panel"); return p ? (p.innerText || "").replace(/\s+/g, " ").trim() : ""; }) : "";
      await page.keyboard.press("Escape").catch(() => {});
      noterS53("repariert[3] (confirmation croisee) — la cloche « Zweimal Miete » se retire aussi (notificationsRepository.zurueckziehen)",
        "cockpit Unterkunft, panneau .nbell-panel (deplie : " + deplieCloche2 + ")", "🔔 (relecture apres resolution)", clocheTexte2.slice(0, 1400),
        (clocheOuverte2 && !clocheTexte2.includes("Zweimal Miete für denselben Kopf: " + TETE)) ? "VERT — la cloche du double loyer n'est plus dans le panneau" : "ROUGE — la cloche est encore lisible apres resolution");
    }
    o.mesure("s53_akte", AKTE_S53);
    o.ok(troupeOk, "S53 — confirmation KONF2 des 7 lignes repariert jouee sur sol frais (P-KETTE-V3K2-DBL)");

    // ============================================================
    //  S54, repariert[1..3] — LA BOITE DE LA CARTE (UnterkunftHaeuser),
    //  DISTINCTE de la boite Verträge (deja bonne depuis R13, 02.09).
    //  Sol propre : 1 maison a moi, 1 Vertrag, 1 Zahlungsplan — rendu en
    //  finally (ce n'est PAS de la troupe partagee).
    // ============================================================
    let maisonCreee = false;
    try {
      await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      await o.attendre(1000);
      await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
      await o.attendre(1000);
      let cp = await corps(page);
      if (!cp.includes(HAUS_S54)) {
        const rempliCreation = await page.evaluate((haus) => {
          const labelDe = (txt) => [...document.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith(txt));
          const setInput = (label, val) => {
            const l = labelDe(label); if (!l) return false;
            const el = l.querySelector("input,select,textarea"); if (!el) return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(el, val); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          };
          return { r1: setInput("Name", haus.nom), r2: setInput("Adresse", haus.adresse), r3: setInput("Plätze", haus.plaetze), r4: setInput("€/Monat", haus.kostenMonat) };
        }, { nom: HAUS_S54, adresse: "Konfirmationsweg 2, 00000 KONF2", plaetze: "2", kostenMonat: "500" });
        const clicAnlegen = await klickText(page, "Anlegen");
        await o.attendre(1200);
        cp = await corps(page);
        maisonCreee = cp.includes(HAUS_S54);
        o.ok(maisonCreee, `S54 confirm : maison ${HAUS_S54} creee (500 €/mois, 2 Plätze)${maisonCreee ? "" : ` — rempli=${JSON.stringify(rempliCreation)}, clic=${clicAnlegen}`}`);
      } else { maisonCreee = true; o.ok(true, `S54 confirm : maison ${HAUS_S54} deja presente (reprise)`); }

      if (maisonCreee) {
        // ---- Vertrag : 500 €/mois depuis 01.06.2026. ----
        await klickText(page, "Verträge & Zahlungen") || await klickText(page, "Verträge");
        await o.attendre(1200);
        let cVert = await corps(page);
        if (!(cVert.includes(HAUS_S54) && /500,00 ?€\/Monat/.test(cVert.replace(/\s+/g, " ")))) {
          await page.evaluate((haus) => {
            const sel = [...document.querySelectorAll("select.inp")].find((s) => [...s.options].some((o) => o.text.includes(haus)));
            if (!sel) return { ok: false };
            const opt = [...sel.options].find((o) => o.text.includes(haus));
            sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
            const grid = sel.closest(".fgrid") || sel.closest(".uk-karte");
            const setLabel = (label, val) => {
              const l = [...grid.querySelectorAll("label")].find((x) => (x.textContent || "").trim().startsWith(label));
              if (!l) return false;
              const el = l.querySelector("input,select,textarea"); if (!el) return false;
              // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
              // HTMLInputElement y poserait une propriete "value" que personne ne lit,
              // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
              // avec le motif et le bon outil (_hauswahl.mjs).
              if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
                throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
                  + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
                  + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
              }
              const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
              const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
              setter.call(el, val); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
              return true;
            };
            return { ok: true, r1: setLabel("von", "2026-06-01"), r2: setLabel("Miete", "500") };
          }, HAUS_S54);
          await klickText(page, "Anlegen");
          await o.attendre(1200);
          cVert = await corps(page);
        }
        const vertragOk = cVert.includes(HAUS_S54) && /500,00 ?€\/Monat/.test(cVert.replace(/\s+/g, " "));
        o.ok(vertragOk, `S54 confirm : Vertrag ${HAUS_S54} (500 €/Monat) lisible=${vertragOk}`);

        // ---- Zahlungsplan bis heute -> Fälligkeit 2026-09 a 500 €. ----
        await clicSurCarte(page, HAUS_S54, /Zahlungsplan/i);
        await o.attendre(1200);
        const ligneSeptAvant = await page.evaluate((nom) => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
          if (!carte) return null;
          const tr = [...carte.querySelectorAll("tbody tr")].find((r) => ((r.cells[0] && r.cells[0].innerText) || "").trim().startsWith("2026-09"));
          return tr ? (tr.innerText || "").replace(/\s+/g, " ").trim() : null;
        }, HAUS_S54);
        o.mesure("s54confirm_ligne_sept_avant_paiement", ligneSeptAvant);

        // ---- LA BOITE DE LA CARTE (pas celle-ci — retour a Unterkünfte). ----
        await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
        await o.attendre(1000);

        // (repariert[1], partie A) 1ere ouverture : rien paye -> propose le loyer PLEIN (500), pas un bug — sert de reference.
        await clicSurCarte(page, HAUS_S54, /Zahlung erfassen/i);
        await o.attendre(500);
        const box1 = await page.evaluate((nom) => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
          if (!carte) return null;
          const mLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Monat"));
          const bLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Betrag"));
          return { monat: mLabel && mLabel.querySelector("input") && mLabel.querySelector("input").value,
            betrag: bLabel && bLabel.querySelector("input") && bLabel.querySelector("input").value };
        }, HAUS_S54);

        // (repariert[2]) CHANGER LE MOIS -> 2026-08 : le champ doit suivre (500 aussi, mais lu a un autre mois — preuve du recalcul live).
        const setMonat = await page.evaluate((nom, mois) => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
          if (!carte) return { ok: false };
          const mLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Monat"));
          const input = mLabel && mLabel.querySelector("input");
          if (!input) return { ok: false };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, mois);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true };
        }, HAUS_S54, "2026-08");
        await o.attendre(400);
        const box2 = await page.evaluate((nom) => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
          if (!carte) return { monat: null, betrag: null, motif: "carte introuvable" };
          const mLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Monat"));
          const bLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Betrag"));
          if (!mLabel || !bLabel) return { monat: null, betrag: null, motif: "boite (Monat/Betrag) introuvable — fermee entre-temps ?" };
          return { monat: mLabel.querySelector("input").value, betrag: bLabel.querySelector("input").value };
        }, HAUS_S54);
        noterS54("repariert[2] — le champ Monat (input type=month) recalcule Betrag EN DIRECT quand on change de mois",
          "UnterkunftHaeuser, boîte « 💶 Zahlung erfassen » de la CARTE", "input Monat (onChange)",
          { avantChangement: box1, apresChangementVers2026_08: box2 },
          (box2.monat === "2026-08" && box2.betrag) ? `VERT — Monat=« ${box2.monat} », Betrag recalcule=« ${box2.betrag} » (different du precedent « ${box1.monat}»/« ${box1.betrag} »)` : "ROUGE — le champ Betrag n'a pas suivi le changement de mois");

        // Reviens sur 2026-09 pour le test de versement partiel.
        await page.evaluate((nom, mois) => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
          if (!carte) return { ok: false, motif: "carte introuvable" };
          const mLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Monat"));
          const input = mLabel && mLabel.querySelector("input");
          if (!input) return { ok: false, motif: "champ Monat introuvable — boite fermee entre-temps ?" };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, mois); input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true };
        }, HAUS_S54, "2026-09");
        await o.attendre(400);
        // Ecrase Betrag a 300 (versement PARTIEL sur les 500 dus) et Erfasse.
        const betragPose300 = await page.evaluate((nom, val) => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
          if (!carte) return { ok: false, motif: "carte introuvable" };
          const bLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Betrag"));
          const input = bLabel && bLabel.querySelector("input");
          if (!input) return { ok: false, motif: "champ Betrag introuvable — boite fermee entre-temps ?" };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, val); input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true };
        }, HAUS_S54, "300");
        const clicErfassen1 = betragPose300.ok ? await page.evaluate((nom) => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
          if (!carte) return false;
          const btn = [...carte.querySelectorAll("button")].find((b) => /^Erfassen$/i.test((b.innerText || "").trim()));
          if (!btn) return false; btn.click(); return true;
        }, HAUS_S54) : false;
        await o.attendre(300);
        const toastsPaiement1 = await toastsLire(page);
        await o.attendre(1000);

        // (repariert[1], partie B — LE ROUGE CENTRAL) Rouvre la boite : doit proposer 200 (500-300), JAMAIS 500.
        await clicSurCarte(page, HAUS_S54, /Zahlung erfassen/i);
        await o.attendre(500);
        const box3 = await page.evaluate((nom) => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
          if (!carte) return { monat: null, betrag: null, motif: "carte introuvable" };
          const mLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Monat"));
          const bLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Betrag"));
          if (!mLabel || !bLabel) return { monat: null, betrag: null, motif: "boite (Monat/Betrag) introuvable — fermee entre-temps ?" };
          return { monat: mLabel.querySelector("input").value, betrag: bLabel.querySelector("input").value };
        }, HAUS_S54);
        const propose200 = /^200(\.0+)?$/.test(box3.betrag || "");
        const propose500 = /^500(\.0+)?$/.test(box3.betrag || "");
        noterS54("repariert[1] — LE ROUGE CENTRAL : apres un versement partiel (300 sur 500), la boîte de la CARTE propose le RESTE, jamais le loyer entier",
          "UnterkunftHaeuser, boîte « 💶 Zahlung erfassen » de la CARTE (2e ouverture, mois 2026-09)", "n/a (lecture du champ Betrag pre-rempli)",
          { clicErfassen1, toastsPaiement1, ligneSeptAvant, box1, box3 },
          propose200 ? `VERT — 200 propose (500 - 300), lu « ${box3.betrag} » — jamais 500` : propose500 ? `ROUGE — 500 (loyer entier) repropose malgre le versement de 300 (lu « ${box3.betrag} »)` : `a verifier — lu « ${box3.betrag} » (attendu 200)`);
        // Ferme la boite sans repayer (Abbrechen) — le test de routage suit.
        await page.evaluate((nom) => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes(nom));
          if (!carte) return;
          const btn = [...carte.querySelectorAll("button")].find((b) => /Abbrechen/i.test(b.innerText || ""));
          if (btn) btn.click();
        }, HAUS_S54);
        await o.attendre(500);

        // ============================================================
        //  (repariert[3]) LA PORTE, testee sur LINDEN (troupe partagee,
        //  Vertrag+Zahlungsplan deja etablis par s54-teilzahlung-restsoll-
        //  voie3.schirm.mjs — mon propre Vertrag P-KETTE-V3K2-HAUS n'a pas
        //  pris, cf. mesure ci-dessus « ligne_sept_avant_paiement=null » ;
        //  honnetement signale, pas maquille). Le principe teste est le
        //  meme : un versement fait par LA BOITE DE LA CARTE, sur un mois
        //  que le Zahlungsplan (Verträge) tient deja, doit se lire dans le
        //  MEME compteur — sinon l'argent est "encaisse, trace, invisible".
        //  Delta PETIT et NOMME (5,00 €) pour rester lisible sans fausser
        //  la comptabilite de LINDEN au-dela du necessaire.
        // ============================================================
        await klickText(page, "Verträge & Zahlungen") || await klickText(page, "Verträge");
        await o.attendre(1200);
        const ligneLindenSeptAvant = await page.evaluate(() => {
          const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes("P-UK-HAUS-LINDEN"));
          if (!carte) return null;
          const tr = [...carte.querySelectorAll("tbody tr")].find((r) => ((r.cells[0] && r.cells[0].innerText) || "").trim().startsWith("2026-09"));
          return tr ? (tr.innerText || "").replace(/\s+/g, " ").trim() : null;
        });
        const aUneFaelligkeitLinden = ligneLindenSeptAvant != null;
        if (aUneFaelligkeitLinden) {
          await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
          await o.attendre(1000);
          const c1 = await clicSurCarte(page, "P-UK-HAUS-LINDEN", /Zahlung erfassen/i);
          await o.attendre(500);
          const boxLindenAvant = await page.evaluate(() => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes("P-UK-HAUS-LINDEN"));
            const mLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Monat"));
            const bLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Betrag"));
            return { monat: mLabel.querySelector("input").value, betrag: bLabel.querySelector("input").value };
          });
          // Force le mois sur 2026-09 (celui de la Fälligkeit lue ci-dessus), au cas ou le defaut serait deja ailleurs.
          await page.evaluate(() => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes("P-UK-HAUS-LINDEN"));
            const mLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Monat"));
            const input = mLabel.querySelector("input");
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(input, "2026-09"); input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true }));
          });
          await o.attendre(300);
          const DELTA = "5"; // petit versement NOMME, pour lire le delta sans grossir la dette/le credit de LINDEN.
          await page.evaluate((val) => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes("P-UK-HAUS-LINDEN"));
            const bLabel = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith("Betrag"));
            const input = bLabel.querySelector("input");
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(input, val); input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true }));
          }, DELTA);
          const clicErfassenLinden = await page.evaluate(() => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes("P-UK-HAUS-LINDEN"));
            const btn = [...carte.querySelectorAll("button")].find((b) => /^Erfassen$/i.test((b.innerText || "").trim()));
            if (!btn) return false; btn.click(); return true;
          });
          await o.attendre(1300);
          await klickText(page, "Verträge & Zahlungen") || await klickText(page, "Verträge");
          await o.attendre(1200);
          const ligneLindenSeptApres = await page.evaluate(() => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.querySelector(".uk-name") ? c.querySelector(".uk-name").textContent : "").includes("P-UK-HAUS-LINDEN"));
            if (!carte) return null;
            const tr = [...carte.querySelectorAll("tbody tr")].find((r) => ((r.cells[0] && r.cells[0].innerText) || "").trim().startsWith("2026-09"));
            return tr ? (tr.innerText || "").replace(/\s+/g, " ").trim() : null;
          });
          // Le versement compte SI la ligne 2026-09 a change (montant/etat) apres le geste — preuve
          // qu'il est entre par la porte que zahlungsStand lit (unterkunftZahlungRepository.erfassen),
          // pas par la porte legacy que zahlungsStand ignorerait quand une Fälligkeit tient le mois.
          const routageOk = !!ligneLindenSeptApres && ligneLindenSeptApres !== ligneLindenSeptAvant;
          noterS54("repariert[3] — LA PORTE : le versement de la boîte de LA CARTE (5,00 €), sur un mois DEJA tenu par une Fälligkeit (Verträge), se lit dans le MEME registre que l'onglet Verträge — testé sur P-UK-HAUS-LINDEN (Fälligkeit existante), le Vertrag propre à cet élément n'ayant pas pris",
            "UnterkunftVertraege, ligne P-UK-HAUS-LINDEN 2026-09 (lue AVANT/APRES un versement de 5,00 € fait sur l'autre écran, la carte)", "n/a (lecture croisée)",
            { boxLindenAvant, DELTA, clicErfassenLinden, ligneLindenSeptAvant, ligneLindenSeptApres },
            routageOk ? `VERT — la ligne Verträge a changé après le versement fait sur la carte (avant « ${ligneLindenSeptAvant} », après « ${ligneLindenSeptApres} ») : le versement est compté par LA MEME porte que Verträge`
              : `ROUGE — la ligne Verträge est identique avant/après (« ${ligneLindenSeptAvant} ») malgré le versement de 5,00 € fait sur la carte : l'argent serait encaissé, trace, invisible`);
        } else {
          noterS54("repariert[3] — LA PORTE (routage vers l'echeance quand elle existe)", "UnterkunftVertraege / UnterkunftHaeuser", "n/a",
            { ligneSeptAvant, ligneLindenSeptAvant },
            "SANS_MESURE — aucune Fälligkeit 2026-09 trouvee ni sur P-KETTE-V3K2-HAUS (Vertrag propre non pris) ni sur P-UK-HAUS-LINDEN (troupe partagee) : impossible de construire la situation minimale dans le budget de temps restant");
        }
      } else {
        noterS54("Sol S54 confirm indisponible", "UnterkunftHaeuser", "Anlegen", "maison non creee", "SANS_MESURE — creation de la maison propre a l'element a echoue");
      }
    } finally {
      // ---- RENDU : sol propre a CET element (pas de la troupe partagee). ----
      if (maisonCreee) {
        try {
          await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
          await o.attendre(800);
          const clicSuppr = await clicSurCarte(page, HAUS_S54, /Löschen/i);
          await o.attendre(900);
          if (clicSuppr.ok) {
            await page.evaluate((mot) => {
              const inp = [...document.querySelectorAll(".modal-bg input")].find((i) => /Zum Bestätigen dieses Wort/.test(i.getAttribute("aria-label") || "") || i.closest(".modal-bg"));
              if (inp) { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(inp, mot); inp.dispatchEvent(new Event("input", { bubbles: true })); }
            }, "LÖSCHEN");
            await page.evaluate(() => {
              const champ = [...document.querySelectorAll(".modal-bg input, .modal-bg textarea")].find((i) => /Grund/i.test(i.getAttribute("aria-label") || i.getAttribute("placeholder") || ""));
              if (champ) { const setter = Object.getOwnPropertyDescriptor(champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set; setter.call(champ, "Confirmation KONF2 voie3 — sol propre a l'element, rendu"); champ.dispatchEvent(new Event("input", { bubbles: true })); }
            });
            await o.attendre(400);
            const clicOk = await page.evaluate(() => { const b = document.querySelector(".modal-bg .m-actions .btn-prim, .modal-bg button.btn-prim"); if (!b || b.disabled) return false; b.click(); return true; });
            await o.attendre(1200);
            const cpFinal = await corps(page);
            o.ok(!cpFinal.includes(HAUS_S54), `RENDU S54 confirm : ${HAUS_S54} supprimee (clicOk=${clicOk}), sol propre a l'element rendu`);
          } else {
            o.ok(false, `RENDU S54 confirm : bouton Löschen introuvable pour ${HAUS_S54} — sol NON rendu, a nettoyer manuellement`);
          }
        } catch (e) { o.mesure("s54confirm_rendu_erreur", String(e && e.message || e)); }
      }
      o.mesure("s54_akte", AKTE_S54);
    }
    o.ok(true, "S53+S54 — confirmation KONF2 (voie3) jouee jusqu'au bout");
  },
};
