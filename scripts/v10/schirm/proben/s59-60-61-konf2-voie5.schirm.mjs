// ============================================================
//  05.09.2026 (soir) — MESUREUR voie5 · CONFIRMATION KONF2 des scenarios
//  S59, S60, S61 (lot voie5). ORDRE DE LE PROPRIÉTAIRE (19 h 50) : « je ne veux
//  absolument pas que tu rejoues les tests — je veux JUSTE que tu
//  confirmes les corrections a l'ecran ». Ce fichier NE rejoue donc PAS
//  les scenarios entiers : il construit, pour CHAQUE ligne repariert[]
//  des trois .fix.json (S59 : 2026-09-05/59.fix.json ; S60 :
//  2026-09-05/S60.fix.json ; S61 : 2026-09-04/61.fix.json), la situation
//  MINIMALE qui la declenche, et relit la surface exacte que la ligne
//  promet.
//
//  S59 (2 lignes) — le droit d'ecriture « statistiker » sur Kosten-
//  Zuordnung est retire (baseline verifiee, jamais supposee — le meme
//  piege que le passage precedent de CETTE voie a nomme : une ressource
//  GLOBALE partagee par 5 voies) : (1) les 9 <select class="ki-wahl"> du
//  Kosten-Inventar doivent se desarmer a l'ecran ; (2) une ecriture
//  FORCEE (select debloque par script + dialogue de confirmation de la
//  maison, `frage()`) doit se voir refusee par la porte reseau
//  (rollenWacheGeregelt) — toast d'erreur et/ou valeur non persistee.
//
//  S60 (3 lignes) — woche.js (unpackWeek/emptyBlock, blockDays) et le
//  WeekPicker (App.jsx) : (1) plus de TypeError « reading 'uhrzeit' » a
//  PLANUNG > Baustellen-Postfach ; (2) le shell (Cockpit, blockDays a
//  chaque rendu) ne se demonte plus ; (3) les chevrons de semaine portent
//  un aria-label/title et la navigation par ce nom avance d'un cran.
//
//  S61 (3 lignes) — le fil de chantier (DispoChatFaeden) : `dispoIch`
//  signe desormais d'une IDENTITE (jamais du slug de role), `chatBilanz`
//  ne compte plus les messages du bureau lui-meme comme non lus, et
//  `dispoKanal` + l'effet de lecture soldent la cloche du bureau a
//  l'ouverture du fil. AUCUN fil n'existe sur une base fraichement
//  videe (confirme par les deux passages precedents, 04.09 et 05.09
//  matin) : ce fichier seme donc le MINIMUM necessaire — 1 Kasten
//  P-KETTE-S61-KONF2 dans la semaine SUIVANTE (Mo, jamais archivee — Mo
//  de la semaine courante serait deja passe, aujourd'hui etant un
//  samedi), 1 Einsatz (un temoin P-R01-*/T4-MA-STORNO/T14-MA-* deja
//  existant, JAMAIS un des 66 reels) — puis tente de le RENDRE en fin de
//  passage (bouton « × » du Kasten, mot « LÖSCHEN » saisi). LA POSITION
//  DE SEMAINE EST RETABLIE (assurerSemaineSuivante) apres CHAQUE
//  changement de profil : « Profil wechseln » repasse par la porte
//  « Profil wählen » (un remount qui recalcule l'index de semaine affiche
//  depuis aujourd'hui, App.jsx l.1435) et ramene sinon l'affichage sur la
//  semaine courante — un premier essai de ce passage a perdu le Kasten de
//  cette facon (3 lignes ROUGE a tort, corrige ci-dessous).
//
//  Chaque ligne ecrit un objet {attendu, gelesen, verdikt} dans
//  `resultats`, mesure une seule fois a la fin (`KONF2_resultats`) : le
//  mesureur transcrit CE JSON, tel quel, dans les trois <nr>.confirm.json
//  — jamais une reformulation a la main.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const BILDER = "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/";
const KASTEN_NOM = "P-KETTE-S61-KONF2";
const ROLE_SLUGS_INTERDITS = /^(einsatzleiter|teamleiter|material|statistiker|lnb|master|administrator|kraftstoff|unterkunft|fahrgemeinschaft|verwaltung|fuhrpark|lohn|projektmanager|chefin)\s*:/i;

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

// ------------------------------------------------------------
//  Aides de navigation — LOCALES A CE FICHIER, jamais importees d'un
//  autre s<nr>-*.schirm.mjs de scenario : ce dossier est une ressource
//  PARTAGEE par cinq voies en meme temps, et un fichier de scenario
//  voisin (ex. s01-kasten-sonntagabend.schirm.mjs) peut etre reecrit par
//  une autre voie EN PLEIN COURS DE ROUTE — mesure faite ce soir meme
//  (son export `probe` seul survit, `profilWechseln`/`rollenPasswortLire`
//  qu'un fichier tiers en importait ont disparu). Seuls `_a9-navi.mjs` et
//  `../../gemeinsam.mjs` sont une infrastructure stable, commune, jamais
//  reappropriee par une seule voie.
// ------------------------------------------------------------
async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)`);
  return { role: `Administrator (substitue ${roleLabel})`, tuiles: r.tuiles };
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let c = null;
  if (nav.ok) { await o.attendre(900); c = await corps(page); }
  return { ...nav, corps: c };
}

// ============================================================
//  S59 — Das Defizit und das entzogene Recht (2 lignes repariert[])
// ============================================================
async function phaseS59(page, o, resultats) {
  const ligne1 = { was: "Le Kosten-Inventar (statzuord, moitie haute) desarme ses 9 <select class=\"ki-wahl\"> et fait disparaitre le chip « ↺ » (.ki-reset) PENDANT le retrait reel du droit statistiker sur Kosten-Zuordnung." };
  const ligne2 = { was: "La porte reseau (rollenWacheGeregelt) refuse AUSSI une ecriture forcee (select debloque par script) pendant le meme retrait — le droit ne se garde pas dans l'onglet." };
  try {
    await profilWechseln(page, o, "Administrator");
    const stamm = await atteindre(page, o, "s59_stamm", "VERWALTUNG", "Stammdaten", "Administrator");
    if (!stamm.ok) { ligne1.verdikt = "ROUGE"; ligne1.gelesen = { motif: "Stammdaten inatteignable" }; ligne2.verdikt = "ROUGE"; ligne2.gelesen = ligne1.gelesen; resultats.s59_ligne1 = ligne1; resultats.s59_ligne2 = ligne2; return; }
    await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
    await o.attendre(1000);

    const lireCase = () => page.evaluate(() => {
      const table = document.querySelector("table");
      if (!table) return { ok: false, motif: "aucune table de droits" };
      const th = [...table.querySelectorAll("th")];
      const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
      const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
      if (!ligne) return { ok: false, motif: "ligne Kosten-Zuordnung introuvable" };
      const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
      const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
      if (!cible) return { ok: false, motif: "case statistiker introuvable" };
      return { ok: true, checked: cible.checked };
    });
    const cliquerCase = () => page.evaluate(() => {
      const table = document.querySelector("table");
      const th = [...table.querySelectorAll("th")];
      const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
      const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
      const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
      const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
      cible.click();
      return cible.checked;
    });

    const baselineLue = await lireCase();
    o.mesure("s59_baseline_avant_tout", baselineLue);
    if (!baselineLue.ok) { ligne1.verdikt = "ROUGE"; ligne1.gelesen = baselineLue; ligne2.verdikt = "ROUGE"; ligne2.gelesen = baselineLue; resultats.s59_ligne1 = ligne1; resultats.s59_ligne2 = ligne2; return; }

    // K-CONFIRM5 (deja rencontre par cette meme voie) : la case peut deja
    // etre dans n'importe quel etat — ressource GLOBALE partagee par 5
    // voies. On ramene D'ABORD a « droit present » (checked=true) et on
    // VERIFIE cet etat avant de mesurer le retrait.
    let avant = baselineLue.checked;
    if (!avant) {
      const apresRemise = await cliquerCase();
      await o.attendre(900);
      avant = apresRemise;
    }
    o.ok(avant === true, `s59 : baseline « droit present » confirmee avant de tester le retrait (lu: ${avant})`);

    const apresRetrait = await cliquerCase();
    o.ok(apresRetrait === false, `s59 : le droit « statistiker » est REELLEMENT decoche depuis une baseline verifiee (avant=${avant}, apres=${apresRetrait})`);
    if (apresRetrait !== false) { ligne1.verdikt = "ROUGE"; ligne1.gelesen = { motif: "le retrait n'a pas produit checked=false" }; ligne2.verdikt = "ROUGE"; ligne2.gelesen = ligne1.gelesen; resultats.s59_ligne1 = ligne1; resultats.s59_ligne2 = ligne2; return; }
    await o.attendre(1200);
    await page.screenshot({ path: BILDER + "s59-01-droit-retire-stammdaten.png" }).catch(() => {});

    const rS = await profilWechseln(page, o, "Statistiker");
    if (rS.ok) {
      const nav = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
      await o.attendre(1500);
      if (nav.ok) {
        const etat = await page.evaluate(() => {
          const selects = [...document.querySelectorAll("select.ki-wahl")];
          const resets = [...document.querySelectorAll(".ki-reset")];
          return { nbSelects: selects.length, tousDisabled: selects.length > 0 && selects.every((s) => s.disabled), nbResetChips: resets.length };
        });
        ligne1.gelesen = etat;
        ligne1.verdikt = (etat.nbSelects > 0 && etat.tousDisabled && etat.nbResetChips === 0) ? "VERT" : "ROUGE";
        o.ok(ligne1.verdikt === "VERT", `s59 repariert#1 (Kosten-Inventar desarme) : ${JSON.stringify(etat)}`);
        await page.screenshot({ path: BILDER + "s59-02-kosteninventar-droit-retire.png" }).catch(() => {});

        // ---- ligne 2 : ecriture FORCEE (select debloque + dialogue frage()).
        if (etat.nbSelects > 0) {
          const original = await page.evaluate(() => { const sel = document.querySelector("select.ki-wahl"); return sel ? sel.value : null; });
          const forced = await page.evaluate(() => {
            const sel = document.querySelector("select.ki-wahl");
            if (!sel || sel.options.length < 2) return { ok: false, motif: "select absent ou sans option" };
            sel.disabled = false;
            const avantValeur = sel.value;
            const autre = [...sel.options].find((o2) => o2.value !== avantValeur) || sel.options[1] || sel.options[0];
            sel.value = autre.value;
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true, avantValeur, tenteValeur: autre.value };
          });
          o.mesure("s59_tentative_forcee", forced);
          await o.attendre(900);
          const dialogue = await page.evaluate(() => {
            const modal = document.querySelector(".modal-bg[role=dialog]");
            return modal ? { present: true, titre: ((modal.querySelector(".modal-h") || {}).innerText || "").trim() } : { present: false };
          });
          o.mesure("s59_dialogue_frage", dialogue);
          if (dialogue.present) {
            const confirmClic = await page.evaluate(() => {
              const modal = document.querySelector(".modal-bg[role=dialog]");
              const btn = modal && modal.querySelector("button.btn-prim");
              if (!btn) return false;
              btn.click();
              return true;
            });
            o.mesure("s59_confirm_clic", confirmClic);
            await o.attendre(1800);
          }
          const toastApres = await page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => t.innerText).slice(0, 5));
          const valeurApres = await page.evaluate(() => { const sel = document.querySelector("select.ki-wahl"); return sel ? sel.value : null; });
          const refusToast = toastApres.some((t) => /kein Recht|nicht berechtigt|keine Berechtigung|verweigert|fehlgeschlagen|Fehler|error/i.test(t));
          const revertConfirme = valeurApres === original;
          ligne2.gelesen = { valeurAvant: original, tenteValeur: forced.tenteValeur, dialogueApparu: dialogue.present, toastApres, valeurApres, revertConfirme };
          ligne2.verdikt = (refusToast || revertConfirme) ? "VERT" : "ROUGE";
          o.ok(ligne2.verdikt === "VERT", `s59 repariert#2 (porte reseau refuse) : ${JSON.stringify(ligne2.gelesen)}`);
          await page.screenshot({ path: BILDER + "s59-03-ecriture-forcee-refusee.png" }).catch(() => {});
        } else {
          ligne2.verdikt = "ROUGE"; ligne2.gelesen = { motif: "aucun select a forcer" };
        }
      } else {
        ligne1.verdikt = "ROUGE"; ligne1.gelesen = { motif: "navigation Kosten-Zuordnung impossible sous Statistiker" };
        ligne2.verdikt = "ROUGE"; ligne2.gelesen = ligne1.gelesen;
      }
    } else {
      ligne1.verdikt = "ROUGE"; ligne1.gelesen = { motif: "bascule Statistiker impossible" };
      ligne2.verdikt = "ROUGE"; ligne2.gelesen = ligne1.gelesen;
    }

    // ---- restauration du droit, geste global, jamais laisse en l'air.
    await profilWechseln(page, o, "Administrator");
    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
    await o.attendre(1200);
    const restaurer = () => page.evaluate((av) => {
      const table = document.querySelector("table");
      if (!table) return { ok: false, motif: "table absente" };
      const th = [...table.querySelectorAll("th")];
      const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
      const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
      if (!ligne) return { ok: false, motif: "ligne introuvable" };
      const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
      const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
      if (!cible) return { ok: false, motif: "case introuvable" };
      if (cible.checked !== av) cible.click();
      return { ok: true, relu: cible.checked };
    }, avant);
    let restRes = await restaurer();
    if (!restRes.ok) {
      await o.attendre(2000);
      await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
      await o.attendre(1200);
      restRes = await restaurer();
    }
    o.ok(!!(restRes.ok && restRes.relu === avant), `s59 : droit « statistiker » RESTAURE a sa valeur de depart (${JSON.stringify(restRes)})`);
    o.mesure("s59_restauration", { avant, restRes });
  } catch (e) {
    ligne1.verdikt = ligne1.verdikt || "ROUGE"; ligne1.gelesen = ligne1.gelesen || { motif: `exception: ${String(e).slice(0, 200)}` };
    ligne2.verdikt = ligne2.verdikt || "ROUGE"; ligne2.gelesen = ligne2.gelesen || ligne1.gelesen;
    o.mesure("s59_phase_exception", String(e).slice(0, 500));
  }
  resultats.s59_ligne1 = ligne1;
  resultats.s59_ligne2 = ligne2;
}

// ============================================================
//  S60 — Die ganze Woche KW38 (3 lignes repariert[])
// ============================================================
async function phaseS60(page, o, resultats) {
  const ligne1 = { was: "unpackWeek/emptyBlock (woche.js) : plus de TypeError « Cannot read properties of undefined (reading 'uhrzeit') » a PLANUNG > Baustellen-Postfach." };
  const ligne2 = { was: "blockDays (woche.js), lu par le Cockpit a chaque rendu : le shell (menu, « Profil wechseln ») ne se demonte plus quand un bloc est nu." };
  const ligne3 = { was: "WeekPicker (App.jsx) : les chevrons/le <select> portent aria-label/title (Vorherige/Nächste Woche, Woche wählen) et la navigation par ce nom avance d'exactement une semaine." };
  try {
    await profilWechseln(page, o, "Administrator");
    const plan0 = await atteindre(page, o, "s60_plan0", "PLANUNG", "Wochenplan", "Administrator");
    if (!plan0.ok) { for (const l of [ligne1, ligne2, ligne3]) { l.verdikt = "ROUGE"; l.gelesen = { motif: "Wochenplan inatteignable" }; } resultats.s60_ligne1 = ligne1; resultats.s60_ligne2 = ligne2; resultats.s60_ligne3 = ligne3; return; }

    // ---- ligne 3 : aria-label des chevrons + avance d'un cran.
    const labels = await page.evaluate(() => {
      const boutons = [...document.querySelectorAll("button")].filter((b) => /‹|›|vorherige|n[aä]chste/i.test((b.getAttribute("aria-label") || "") + (b.title || "") + (b.innerText || "")));
      const sel = document.querySelector("select");
      return { boutons: boutons.slice(0, 6).map((b) => ({ ariaLabel: b.getAttribute("aria-label"), title: b.title })), selectAriaLabel: sel ? sel.getAttribute("aria-label") : null };
    });
    const prevAcc = labels.boutons.some((b) => /vorherige woche/i.test(b.ariaLabel || b.title || ""));
    const nextAcc = labels.boutons.some((b) => /n[aä]chste woche/i.test(b.ariaLabel || b.title || ""));
    const libellePicker = () => page.evaluate(() => {
      const sels = [...document.querySelectorAll("select")];
      for (const sel of sels) { const opt = sel.selectedOptions && sel.selectedOptions[0]; if (opt && /^KW\s*\d+/.test((opt.textContent || "").trim())) return opt.textContent.trim(); }
      return null;
    });
    const avantSemaine = await libellePicker();
    const clicSuivant = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /n[aä]chste woche/i.test(x.getAttribute("aria-label") || x.title || "")); if (!b) return false; b.click(); return true; });
    await o.attendre(1800);
    const apresSemaine = await libellePicker();
    ligne3.gelesen = { prevAccessible: prevAcc, nextAccessible: nextAcc, selectAriaLabel: labels.selectAriaLabel, clicSuivant, avantSemaine, apresSemaine };
    ligne3.verdikt = (prevAcc && nextAcc && clicSuivant && !!avantSemaine && !!apresSemaine && avantSemaine !== apresSemaine) ? "VERT" : "ROUGE";
    o.ok(ligne3.verdikt === "VERT", `s60 repariert#3 (WeekPicker aria-label) : ${JSON.stringify(ligne3.gelesen)}`);
    await page.screenshot({ path: BILDER + "s60-01-weekpicker-avance.png" }).catch(() => {});

    // revient a la semaine de depart (cosmetique — pas un sol).
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /vorherige woche/i.test(x.getAttribute("aria-label") || x.title || "")); if (b) b.click(); });
    await o.attendre(1200);

    // ---- lignes 1 et 2 : le point exact du crash (Baustellen-Postfach) + le shell apres.
    const erreursCapturees = [];
    const onConsole = (m) => { if (m.type() === "error") erreursCapturees.push(m.text()); };
    const onPageErr = (e) => erreursCapturees.push(String(e));
    page.on("console", onConsole);
    page.on("pageerror", onPageErr);

    const rT = await roleOuAdmin(page, o, "s60", "Teamleiter");
    const postfach = await atteindre(page, o, "s60_postfach", "PLANUNG", "Baustellen-Postfach", rT.role);
    await page.screenshot({ path: BILDER + "s60-02-postfach.png" }).catch(() => {});
    await o.attendre(1000);
    page.off("console", onConsole);
    page.off("pageerror", onPageErr);

    const crashUhrzeit = erreursCapturees.filter((t) => /uhrzeit/i.test(t));
    ligne1.gelesen = { ecranAtteint: postfach.ok, erreursConsoleTotal: erreursCapturees.length, erreursUhrzeit: crashUhrzeit.slice(0, 3) };
    ligne1.verdikt = (postfach.ok && crashUhrzeit.length === 0) ? "VERT" : "ROUGE";
    o.ok(ligne1.verdikt === "VERT", `s60 repariert#1 (unpackWeek/setTitle) : ${JSON.stringify(ligne1.gelesen)}`);

    await profilWechseln(page, o, "Administrator");
    const shellApres = await page.evaluate(() => ({
      profilWechselnPresent: [...document.querySelectorAll("button")].some((b) => /profil wechseln/i.test(b.innerText || "")),
      groupesPresents: document.querySelectorAll(".side-grp-h").length,
    }));
    const rentab = await atteindre(page, o, "s60_rentab", "STATISTIK", "Rentabilität je Baustelle", "Administrator");
    ligne2.gelesen = { ...shellApres, navigationSuivanteReussie: rentab.ok };
    ligne2.verdikt = (shellApres.profilWechselnPresent && shellApres.groupesPresents > 0 && rentab.ok) ? "VERT" : "ROUGE";
    o.ok(ligne2.verdikt === "VERT", `s60 repariert#2 (blockDays/Cockpit) : ${JSON.stringify(ligne2.gelesen)}`);
  } catch (e) {
    for (const l of [ligne1, ligne2, ligne3]) { if (!l.verdikt) { l.verdikt = "ROUGE"; l.gelesen = { motif: `exception: ${String(e).slice(0, 200)}` }; } }
    o.mesure("s60_phase_exception", String(e).slice(0, 500));
  }
  resultats.s60_ligne1 = ligne1;
  resultats.s60_ligne2 = ligne2;
  resultats.s60_ligne3 = ligne3;
}

// ------------------------------------------------------------
//  S61 — aides de seeding (Kasten + 1 Einsatz) — meme geste que
//  s01-kasten-sonntagabend.schirm.mjs / s01-kasten-equipe.schirm.mjs
//  (relu, jamais importe — voir l'avertissement de collision en tete).
// ------------------------------------------------------------
async function creerKasten(page, o, nom) {
  const dejaLa = await page.evaluate((n) => (document.body.innerText || "").includes(n), nom);
  if (dejaLa) return { ok: true, dejaLa: true };
  const clic = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!clic) return { ok: false, motif: "bouton toolbar « Baustelle » introuvable" };
  await o.attendre(1200);
  const rempli = await page.evaluate((n) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const nameInp = document.querySelector("input.k2-name");
    if (!nameInp) return { ok: false, motif: "champ k2-name introuvable" };
    setter.call(nameInp, n);
    nameInp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, nom);
  if (!rempli.ok) return rempli;
  await o.attendre(800);
  const jours = await page.evaluate(() => {
    const boutons = [...document.querySelectorAll("button")].filter((b) => /^(Mo|Di|Mi|Do|Fr|Sa|So)$/.test((b.innerText || "").trim()));
    const cible = ["Mo"];
    const clique = [];
    for (const b of boutons) {
      const t = (b.innerText || "").trim();
      if (cible.includes(t) && !b.className.includes("on") && !b.classList.contains("active")) { b.click(); clique.push(t); }
    }
    return clique;
  });
  await o.attendre(800);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(1500);
  return { ok: true, dejaLa: false, joursCliques: jours };
}

async function ouvrirKastenDetail(page, o, nom) {
  const clic = await page.evaluate((n) => {
    const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(n));
    if (!card) return false;
    card.scrollIntoView({ block: "center" });
    card.click();
    return true;
  }, nom);
  await o.attendre(1500);
  return clic;
}

async function assignerTemoin(page, o, jourComplet) {
  const temoin = await page.evaluate(() => {
    const opts = [...document.querySelectorAll("#k2-manames option")].map((o2) => o2.value);
    return opts.find((v) => /^P-R01-|^T4-MA-STORNO|^T14-MA-[BC]/.test(v)) || null;
  });
  if (!temoin) return { ok: false, motif: "aucun temoin P-R01-*/T4-MA-STORNO/T14-MA-[BC] dans le datalist k2-manames" };
  const r = await page.evaluate((jour) => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === jour);
    if (idx === -1) return { ok: false, motif: `jour ${jour} introuvable` };
    let table = null, addBtn = null;
    for (let i = idx; i < Math.min(tous.length, idx + 400); i++) {
      const el = tous[i];
      if (!table && el.tagName === "TABLE") table = el;
      if (!addBtn && el.tagName === "BUTTON" && /\+ ?Mitarbeiter/.test(el.innerText || "")) addBtn = el;
      if (table && addBtn) break;
    }
    if (!table) return { ok: false, motif: "table introuvable" };
    if (!addBtn) return { ok: false, motif: "bouton + Mitarbeiter introuvable" };
    addBtn.scrollIntoView({ block: "center" });
    addBtn.click();
    return { ok: true };
  }, jourComplet);
  if (!r.ok) return r;
  await o.attendre(700);
  const rempli = await page.evaluate(({ jour, nom }) => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === jour);
    let table = null;
    for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
    if (!table) return { ok: false, motif: "table perdue apres ajout" };
    const rows = [...table.querySelectorAll("tbody tr")];
    const row = rows[rows.length - 1];
    if (!row) return { ok: false, motif: "aucune ligne apres ajout" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const nameInp = row.querySelector('input[list="k2-manames"]');
    if (!nameInp) return { ok: false, motif: "champ nom introuvable dans la ligne" };
    setter.call(nameInp, nom);
    nameInp.dispatchEvent(new Event("input", { bubbles: true }));
    nameInp.dispatchEvent(new Event("change", { bubbles: true }));
    nameInp.blur();
    return { ok: true };
  }, { jour: jourComplet, nom: temoin });
  await o.attendre(900);
  return { ok: rempli.ok, temoin, motif: rempli.motif };
}

async function supprimerKasten(page, o, nom) {
  const ouvert = await ouvrirKastenDetail(page, o, nom);
  if (!ouvert) return { ok: false, motif: "carte introuvable pour suppression" };
  const clicSuppr = await page.evaluate(() => {
    const btn = document.querySelector("button.k2-mini.danger");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!clicSuppr) return { ok: false, motif: "bouton de suppression (k2-mini.danger) introuvable" };
  await o.attendre(900);
  const mot = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg[role=dialog]");
    if (!modal) return null;
    const b = modal.querySelector(".frage-blk b");
    return b ? b.textContent.trim() : null;
  });
  if (!mot) return { ok: false, motif: "dialogue de confirmation (mot LÖSCHEN) introuvable" };
  const saisi = await page.evaluate((m) => {
    const modal = document.querySelector(".modal-bg[role=dialog]");
    const inp = modal && modal.querySelector("input.frage-voll");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, m);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, mot);
  if (!saisi) return { ok: false, motif: "champ de saisie du mot introuvable" };
  await o.attendre(400);
  const clicOk = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg[role=dialog]");
    const btn = modal && [...modal.querySelectorAll("button.btn-prim")].find((b) => !b.disabled);
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!clicOk) return { ok: false, motif: "bouton OK (btn-prim) reste desactive — mot mal saisi ?" };
  await o.attendre(3500);
  const encorePresent = await page.evaluate((n) => (document.body.innerText || "").includes(n), nom);
  return { ok: !encorePresent, motDemande: mot, encorePresent };
}

// ------------------------------------------------------------
//  K-KONF2-S61 (05.09, 1er passage de cette sonde) — LE CHEVRON AVANCE LA
//  SEMAINE, MAIS « Profil wechseln » LA RAMENE. `wi` (l'index de semaine
//  affiche) est un etat PARTAGE au sommet d'App — la navigation entre
//  groupes de menu (PLANUNG <-> KOMMUNIKATION) ne le touche pas, mais
//  « Profil wechseln » repasse par la porte « Profil wählen » (un
//  remount complet, App.jsx l.1435 : l'effet qui recalcule `wi` depuis
//  `weekIndexForDate(data, today0())` s'y rejoue) et RAMENE l'affichage
//  sur LA SEMAINE COURANTE. Le 1er passage avait cree le Kasten dans la
//  semaine suivante puis change deux fois de profil sans jamais y
//  revenir : Mitteilungen regardait la semaine courante, la fiche etait
//  introuvable, et les 3 lignes de S61 rendaient ROUGE a tort. Ce geste
//  se rejoue donc APRES CHAQUE changement de profil, juste avant tout ce
//  qui lit `wochenFaeden(week,...)` (envoi du message, clic sur la
//  cloche qui ouvre le fil).
// ------------------------------------------------------------
async function assurerSemaineSuivante(page, o) {
  await naviZu(page, o, "PLANUNG", "Wochenplan");
  await o.attendre(1200);
  const clique = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /n[aä]chste woche/i.test(x.getAttribute("aria-label") || x.title || ""));
    if (!b) return false;
    b.click();
    return true;
  });
  await o.attendre(1500);
  return clique;
}

// ============================================================
//  S61 — Der Schichtfaden, der niemanden vergisst (3 lignes repariert[])
// ============================================================
async function phaseS61(page, o, resultats) {
  const ligne1 = { was: "dispoIch signe la bulle ET la cloche d'une IDENTITE (nom/e-mail du compte connecte), jamais du slug de role (« einsatzleiter »)." };
  const ligne2 = { was: "chatBilanz(store, michId) ne compte plus les messages ecrits par le bureau lui-meme comme non lus — la pastille de non-lu peut redescendre a 0." };
  const ligne3 = { was: "dispoKanal(drole) + l'effet de lecture dans DispoFaden soldent la cloche « Neue Nachricht: <Baustelle> » du bureau a l'ouverture du fil." };
  let seedInfo = {};
  let cleanupInfo = {};
  try {
    await profilWechseln(page, o, "Administrator");
    const plan0 = await atteindre(page, o, "s61_plan0", "PLANUNG", "Wochenplan", "Administrator");
    if (!plan0.ok) { for (const l of [ligne1, ligne2, ligne3]) { l.verdikt = "ROUGE"; l.gelesen = { motif: "Wochenplan inatteignable" }; } resultats.s61_ligne1 = ligne1; resultats.s61_ligne2 = ligne2; resultats.s61_ligne3 = ligne3; return; }

    // ---- SEED : semaine SUIVANTE (jamais archivee — Mo de la semaine
    // courante serait deja passe, aujourd'hui etant un samedi) + 1 Kasten
    // P-KETTE + 1 Einsatz. La position est RETABLIE (assurerSemaineSuivante)
    // apres chaque futur changement de profil de ce passage.
    const avance0 = await assurerSemaineSuivante(page, o);
    seedInfo.avanceSemaine = avance0;
    o.ok(avance0, "s61 seed : chevron « Nächste Woche » atteint et clique avant de creer le Kasten");
    const kastenRes = await creerKasten(page, o, KASTEN_NOM);
    seedInfo.kasten = kastenRes;
    o.ok(!!(kastenRes && kastenRes.ok), `s61 seed : Kasten « ${KASTEN_NOM} » cree ou deja present (${JSON.stringify(kastenRes)})`);
    await page.screenshot({ path: BILDER + "s61-00-kasten-cree.png" }).catch(() => {});

    if (kastenRes && kastenRes.ok) {
      const ouvert = await ouvrirKastenDetail(page, o, KASTEN_NOM);
      seedInfo.detailOuvert = ouvert;
      if (ouvert) {
        const assign = await assignerTemoin(page, o, "Montag");
        seedInfo.assignation = assign;
        o.ok(!!(assign && assign.ok), `s61 seed : temoin assigne au Kasten (${JSON.stringify(assign)})`);
        await page.screenshot({ path: BILDER + "s61-01-temoin-assigne.png" }).catch(() => {});
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
        await o.attendre(1000);
      }
    }
    resultats.s61_seed = seedInfo;

    // ---- Envoi du message, cote Einsatzleitung (borrowed view, meme
    // compte que l'Administrateur — c'est CE que le fix corrige : la
    // signature ne doit JAMAIS retomber sur le slug affiche par la tuile).
    await profilWechseln(page, o, "Administrator");
    const rE = await roleOuAdmin(page, o, "s61", "Einsatzleitung");
    // « Profil wechseln » vient de RAMENER l'affichage sur la semaine
    // courante (voir le commentaire d'assurerSemaineSuivante) : on y
    // revient AVANT Mitteilungen, sinon la fiche du Kasten est introuvable.
    const avance1 = await assurerSemaineSuivante(page, o);
    o.mesure("s61_avance_semaine_avant_envoi", avance1);
    const msgs = await atteindre(page, o, "s61_msgs", "KOMMUNIKATION", "Mitteilungen", rE.role);
    const MESSAGE_TXT = "P-KETTE-S61-KONF2 — Treffpunkt 05:30 Parkplatz (confirmation KONF2, voie5)";
    let messageEnvoye = false, badgeApresEnvoi = null;
    if (msgs.ok) {
      const ficheLa = await page.evaluate((n) => [...document.querySelectorAll(".kf-item.klickbar")].some((c) => (c.innerText || "").includes(n)), KASTEN_NOM);
      o.mesure("s61_fiche_baustellen_chat_presente", ficheLa);
      if (ficheLa) {
        const ouvertFil = await page.evaluate((n) => {
          const carte = [...document.querySelectorAll(".kf-item.klickbar")].find((c) => (c.innerText || "").includes(n));
          if (!carte) return false;
          carte.click();
          return true;
        }, KASTEN_NOM);
        await o.attendre(1000);
        if (ouvertFil) {
          const saisi = await page.evaluate((txt) => {
            const ta = document.querySelector("textarea.chat-ta");
            if (!ta) return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
            setter.call(ta, txt);
            ta.dispatchEvent(new Event("input", { bubbles: true }));
            return true;
          }, MESSAGE_TXT);
          if (saisi) {
            await o.attendre(300);
            messageEnvoye = await page.evaluate(() => {
              const btn = document.querySelector("button.sendbtn");
              if (!btn || btn.disabled) return false;
              btn.click();
              return true;
            });
            await o.attendre(1500);
          }
          await page.screenshot({ path: BILDER + "s61-02-message-envoye.png" }).catch(() => {});
          // Retour a la liste — relit le badge « N neu » de CE fil (ligne 2).
          await klickText(page, "Zurück");
          await o.attendre(1000);
          badgeApresEnvoi = await page.evaluate((n) => {
            const carte = [...document.querySelectorAll(".kf-item.klickbar")].find((c) => (c.innerText || "").includes(n));
            if (!carte) return { ok: false, motif: "carte introuvable au retour" };
            const chip = carte.querySelector(".kf-chip.rot");
            return { ok: true, chipPresent: !!chip, chipTexte: chip ? chip.innerText : null };
          }, KASTEN_NOM);
        }
      }
    }
    ligne2.gelesen = { ecranMitteilungenAtteint: msgs.ok, ficheTrouvee: !!badgeApresEnvoi, messageEnvoye, badgeApresEnvoi };
    ligne2.verdikt = (msgs.ok && messageEnvoye && badgeApresEnvoi && badgeApresEnvoi.ok && badgeApresEnvoi.chipPresent === false) ? "VERT" : "ROUGE";
    o.ok(ligne2.verdikt === "VERT", `s61 repariert#2 (badge propre message) : ${JSON.stringify(ligne2.gelesen)}`);
    await page.screenshot({ path: BILDER + "s61-03-badge-apres-envoi.png" }).catch(() => {});

    // ---- Bascule Teamleiter (destinataire FORCE — dispoChatRollen ajoute
    // toujours « teamleiter »), lit la cloche AVANT ouverture (ligne 1 :
    // l'identite dans le texte, jamais le slug), puis apres ouverture
    // (ligne 3 : la cloche se solde).
    await profilWechseln(page, o, "Administrator");
    const rT = await roleOuAdmin(page, o, "s61", "Teamleiter");
    // Meme rappel : le changement de profil vient de ramener l'affichage sur
    // la semaine courante — retabli AVANT de cliquer l'item de la cloche
    // (le deep-link ouvre le fil via wochenFaeden(SEMAINE AFFICHEE, ...)).
    const avance2 = await assurerSemaineSuivante(page, o);
    o.mesure("s61_avance_semaine_avant_cloche", avance2);
    await o.attendre(800);
    const ouvrirCloche = () => page.evaluate(() => { const b = document.querySelector("button.nbell"); if (!b) return false; b.click(); return true; });
    const lireItemBaustelle = () => page.evaluate((n) => {
      const items = [...document.querySelectorAll(".nbell-panel .nc-item")];
      const item = items.find((it) => { const t = it.querySelector(".nc-t"); return t && t.innerText.includes(n); });
      if (!item) return { present: false, totalItems: items.length };
      const x = item.querySelector(".nc-x");
      return { present: true, titre: (item.querySelector(".nc-t") || {}).innerText || "", texte: x ? x.innerText : "" };
    }, KASTEN_NOM);

    const clocheOuverte1 = await ouvrirCloche();
    await o.attendre(1200);
    const itemAvant = messageEnvoye ? await lireItemBaustelle() : { present: false, motif: "aucun message envoye" };
    o.mesure("s61_cloche_teamleiter_avant", { clocheOuverte1, itemAvant });
    await page.screenshot({ path: BILDER + "s61-04-cloche-teamleiter-avant.png" }).catch(() => {});

    const auteurTexte = (itemAvant && itemAvant.texte) || "";
    const signeParSlug = ROLE_SLUGS_INTERDITS.test(auteurTexte.trim());
    ligne1.gelesen = { clocheOuverte: clocheOuverte1, itemTrouve: !!(itemAvant && itemAvant.present), texteCloche: auteurTexte, signeParUnSlugDeRole: signeParSlug };
    ligne1.verdikt = (clocheOuverte1 && itemAvant && itemAvant.present && auteurTexte && !signeParSlug) ? "VERT" : "ROUGE";
    o.ok(ligne1.verdikt === "VERT", `s61 repariert#1 (identite, jamais un slug) : ${JSON.stringify(ligne1.gelesen)}`);

    // Clique l'item (deep-link : ouvre le fil, marque « gelesen », et
    // declenche l'effet de lecture dispoKanal("teamleiter") dans DispoFaden).
    let clicItem = false;
    if (itemAvant && itemAvant.present) {
      clicItem = await page.evaluate((n) => {
        const items = [...document.querySelectorAll(".nbell-panel .nc-item")];
        const item = items.find((it) => { const t = it.querySelector(".nc-t"); return t && t.innerText.includes(n); });
        if (!item) return false;
        item.click();
        return true;
      }, KASTEN_NOM);
      await o.attendre(1800);
    }
    await page.screenshot({ path: BILDER + "s61-05-fil-ouvert-teamleiter.png" }).catch(() => {});

    const clocheOuverte2 = await ouvrirCloche();
    await o.attendre(1200);
    const itemApres = await lireItemBaustelle();
    o.mesure("s61_cloche_teamleiter_apres", { clicItem, clocheOuverte2, itemApres });
    ligne3.gelesen = { clicItem, clocheOuverte2, itemEncorePresentApres: !!(itemApres && itemApres.present) };
    ligne3.verdikt = (clicItem && clocheOuverte2 && itemApres && itemApres.present === false) ? "VERT" : "ROUGE";
    o.ok(ligne3.verdikt === "VERT", `s61 repariert#3 (dispoKanal solde la cloche) : ${JSON.stringify(ligne3.gelesen)}`);
    await page.screenshot({ path: BILDER + "s61-06-cloche-teamleiter-apres.png" }).catch(() => {});
  } catch (e) {
    for (const l of [ligne1, ligne2, ligne3]) { if (!l.verdikt) { l.verdikt = "ROUGE"; l.gelesen = { motif: `exception: ${String(e).slice(0, 200)}` }; } }
    o.mesure("s61_phase_exception", String(e).slice(0, 500));
  } finally {
    // ---- SOL PROPRE A CET ELEMENT : tente de rendre le Kasten P-KETTE.
    // Best-effort — un echec de nettoyage n'efface aucune des lectures
    // ci-dessus et ne bloque jamais le rendu du verdict.
    try {
      await profilWechseln(page, o, "Administrator");
      await naviZu(page, o, "PLANUNG", "Wochenplan");
      await o.attendre(1200);
      let visible = await page.evaluate((n) => (document.body.innerText || "").includes(n), KASTEN_NOM);
      if (!visible) {
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /n[aä]chste woche/i.test(x.getAttribute("aria-label") || x.title || "")); if (b) b.click(); });
        await o.attendre(1500);
        visible = await page.evaluate((n) => (document.body.innerText || "").includes(n), KASTEN_NOM);
      }
      if (visible) {
        cleanupInfo = await supprimerKasten(page, o, KASTEN_NOM);
      } else {
        cleanupInfo = { ok: false, motif: "Kasten introuvable au moment du nettoyage (semaine courante ni suivante)" };
      }
    } catch (e2) {
      cleanupInfo = { ok: false, motif: `exception nettoyage: ${String(e2).slice(0, 200)}` };
    }
    o.mesure("s61_cleanup", cleanupInfo);
    o.ok(!!(cleanupInfo && cleanupInfo.ok), `s61 : sol propre a cet element rendu — Kasten « ${KASTEN_NOM} » supprime (${JSON.stringify(cleanupInfo)})`);
    resultats.s61_cleanup = cleanupInfo;
  }
  resultats.s61_ligne1 = ligne1;
  resultats.s61_ligne2 = ligne2;
  resultats.s61_ligne3 = ligne3;
}

export const probe = {
  nom: "s59-60-61-konf2-voie5",
  braucht: "sitzung",
  origine: "PASSAGE DE CONFIRMATION KONF2 (voie5) — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/59.fix.json, "
    + "2026-09-05/S60.fix.json, 2026-09-04/61.fix.json : rejoue au geste chaque ligne repariert[] sur le build "
    + "compile a 18:59 (6844bfc5), jamais le tableau d'impact entier.",
  joue: async (page, o) => {
    const resultats = {};
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee au depart${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("KONF2_bilan", { motif: "SANS MESURE — la session n'est pas arrivee vivante (ecluse/compte/serveur)" }); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // K-KONF2-CLEANUP-SEUL : deux passages anterieurs de ce meme soir ont
    // seme P-KETTE-S61-KONF2 (Kasten + 1 Einsatz) puis PERDU sa position
    // apres un changement de profil — le nettoyage normal (fin de phaseS61)
    // n'a donc pas pu le retrouver, ni dans la semaine courante ni dans la
    // suivante. Ce mode BALAIE plusieurs semaines (0..+4 puis -1..-2 depuis
    // la semaine courante) et supprime le Kasten des qu'il apparait — SEUL
    // GESTE joue, rien d'autre. But : rendre le sol de la production
    // partagee (Wochenplan), jamais laisser un P-KETTE-* trainer.
    if (process.env.KONF2_ONLY_CLEANUP === "1") {
      const trouveEtSupprime = { essais: [] };
      await naviZu(page, o, "PLANUNG", "Wochenplan");
      await o.attendre(1200);
      let fait = false;
      for (let offset = 0; offset <= 4 && !fait; offset++) {
        const visible = await page.evaluate((n) => (document.body.innerText || "").includes(n), KASTEN_NOM);
        trouveEtSupprime.essais.push({ direction: "avant/depart", offset, visible });
        if (visible) {
          const r = await supprimerKasten(page, o, KASTEN_NOM);
          trouveEtSupprime.suppression = r;
          fait = !!(r && r.ok);
          break;
        }
        const clique = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /n[aä]chste woche/i.test(x.getAttribute("aria-label") || x.title || "")); if (!b) return false; b.click(); return true; });
        if (!clique) break;
        await o.attendre(1500);
      }
      if (!fait) {
        // Revient au depart puis balaie EN ARRIERE.
        await naviZu(page, o, "PLANUNG", "Wochenplan");
        await o.attendre(1200);
        for (let offset = 1; offset <= 3 && !fait; offset++) {
          const clique = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /vorherige woche/i.test(x.getAttribute("aria-label") || x.title || "")); if (!b) return false; b.click(); return true; });
          if (!clique) break;
          await o.attendre(1500);
          const visible = await page.evaluate((n) => (document.body.innerText || "").includes(n), KASTEN_NOM);
          trouveEtSupprime.essais.push({ direction: "arriere", offset, visible });
          if (visible) {
            const r = await supprimerKasten(page, o, KASTEN_NOM);
            trouveEtSupprime.suppression = r;
            fait = !!(r && r.ok);
          }
        }
      }
      o.mesure("KONF2_cleanup_seul", trouveEtSupprime);
      o.ok(fait, `cleanup seul : Kasten « ${KASTEN_NOM} » retrouve et supprime ? ${JSON.stringify(trouveEtSupprime)}`);
      return;
    }

    // K-KONF2-DIAG : les deux lignes ci-dessous se sautent UNIQUEMENT si
    // l'appelant le demande explicitement (deja confirmees, reproduites deux
    // fois, dans un lauf precedent du meme soir — un 3e passage rejouerait
    // sans besoin le forcage d'ecriture de S59 sur un reglage PARTAGE,
    // « Unterkunft & Miete », pour rien de plus mesure). Par defaut (aucune
    // variable posee), les TROIS phases jouent — cette sonde reste complete
    // et rejouable telle quelle par une future vague.
    if (process.env.KONF2_SKIP_S59 !== "1") {
      try { await phaseS59(page, o, resultats); } catch (e) { o.mesure("s59_phase_exception_top", String(e).slice(0, 300)); }
    } else { o.mesure("s59_saute_diag", "KONF2_SKIP_S59=1 — deja confirme ROUGE (2x) plus tot ce soir"); }
    if (process.env.KONF2_SKIP_S60 !== "1") {
      try { await phaseS60(page, o, resultats); } catch (e) { o.mesure("s60_phase_exception_top", String(e).slice(0, 300)); }
    } else { o.mesure("s60_saute_diag", "KONF2_SKIP_S60=1 — deja confirme VERT plus tot ce soir"); }
    try { await phaseS61(page, o, resultats); } catch (e) { o.mesure("s61_phase_exception_top", String(e).slice(0, 300)); }

    o.mesure("KONF2_resultats", resultats);
  },
};
