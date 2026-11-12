// ============================================================
//  06.09.2026 (nuit) — S73/S75/S77 · CONFIRMATION KONF2 (voie5). Ordre de
//  le propriétaire (19h50) : « je ne veux pas que tu rejoues les tests — je veux
//  JUSTE que tu confirmes les corrections a l'ecran ». On NE rejoue donc PAS
//  S73/S75/S77, on NE lit PAS leur tableau d'impact entier : cette sonde
//  construit, pour CHAQUE ligne repariert[] dont le "wo" est un fichier SRC
//  (jamais une autre sonde), la situation minimale qui la declenche, et lit
//  la surface qu'elle promet.
//
//  Les lignes dont le "wo" est une AUTRE sonde du depot (S73 ligne 3 ->
//  _s71-73-74-jouer-voie4-gemeinsam.mjs/s73-jouer-voie4.schirm.mjs ; S75
//  lignes 3-4 -> s75-voie5-terrain.schirm.mjs) sont confirmees en JOUANT ces
//  sondes-la, telles qu'elles sont au depot, dans une invocation SEPAREE de
//  schirm.mjs (--filtre s73-jouer-voie4 / --filtre s75-voie5-terrain) — pas
//  ici. S75 n'a pas de section ici : ses 4 lignes repariert sont TOUTES
//  couvertes par le rejeu de sa sonde.
//
//  S73 L1 — FuhrparkBereich.jsx : les deux boutons "Speichern" de l'ecran
//    Fahrzeugliste portent maintenant des mots distincts ("Verbrauch
//    speichern" / "Fahrzeug speichern"), plus aucun libelle nu ni double.
//  S73 L2 — notifications/repository.js (statusVergessenAlle, appelee par
//    zurueckziehen/zurueckziehenAlle, la porte de raeumeAuf/FuhrparkWaechter) :
//    une cloche RETIREE puis REPOSEE avec le MEME id (deterministe) doit
//    renaitre NON LUE, pas deja lue. Temoin vehicule a TUEV expire (abgelaufen
//    -> stufe=7 systematiquement, un seul id, kritisch) : lu non-lu -> lu ->
//    TUEV repare (retrait, raeumeAuf) -> TUEV re-casse a l'IDENTIQUE (meme
//    id) -> la cloche doit revenir NON LUE.
//  S77 L1 — src/legacy/App.jsx PlanEdit (loeschLaeuft/loeschtBi, delB) : le
//    bouton .k2-mini.danger se VERROUILLE (disabled, "wird gelöscht …")
//    DES la confirmation du mot LÖSCHEN et AVANT la fin de la cascade (~50
//    magasins KV) — l'ecran ne ment plus en laissant le Kasten cliquable
//    pendant qu'il travaille encore. Lu par un yield microtache (setTimeout 0)
//    juste apres le clic de confirmation, jamais par une attente fixe qui
//    risquerait de sauter par-dessus la fenetre verrouillee.
//
//  Chaque temoin est prefixe P-KETTE-KONF2-<...>, jamais un des 66/44 reels ;
//  chaque section rend son sol dans un `finally` qui lui est propre.
// ============================================================
import {
  preambule, atteindre, roleOuAdmin, boiteConfirmer, corpsTexte,
  profilWechseln, klickText, supprimerMitarbeiterTemoin,
} from "./_s75-77-89-voie5-terrain-gemeinsam.mjs";

// ---------- utilitaires partages (vehicule Fuhrpark) ----------

async function setTuev(page, iso) {
  return page.evaluate((v) => {
    const item = [...document.querySelectorAll(".kf-item.blau")]
      .find((d) => /Fahrzeug (hinzufügen|bearbeiten)/i.test(d.innerText || ""));
    if (!item) return false;
    const label = [...item.querySelectorAll("label.lbl")].find((l) => /TÜV bis/i.test(l.textContent || ""));
    if (!label) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const native = label.querySelector('input[type="date"]');
    if (native) {
      setter.call(native, v);
      native.dispatchEvent(new Event("input", { bubbles: true }));
      native.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    const txt = label.querySelector('input[type="text"], input.inp');
    if (txt) {
      const [y, m, d2] = v.split("-");
      setter.call(txt, `${d2}.${m}.${y}`);
      txt.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    }
    return false;
  }, iso);
}

async function sauverFormulaireVehicule(page, o, cle) {
  const sauve = await page.evaluate(() => {
    const item = [...document.querySelectorAll(".kf-item.blau")]
      .find((d) => /Fahrzeug (hinzufügen|bearbeiten)/i.test(d.innerText || ""));
    const b = item && [...item.querySelectorAll("button")]
      .find((x) => /^Fahrzeug speichern$/i.test((x.textContent || "").trim()));
    if (!b) return false;
    b.click();
    return true;
  });
  o.mesure(`${cle}_speichern_clic`, sauve);
  await o.attendre(1200);
  return sauve;
}

async function ouvrirEditionVehicule(page, o, kennz, cle) {
  const rF = await roleOuAdmin(page, o, cle, "Fuhrpark");
  const liste = await atteindre(page, o, `${cle}_liste`, "FUHRPARK", "Fahrzeugliste", rF.role);
  if (!liste.ok) return false;
  const clic = await page.evaluate((k) => {
    const items = [...document.querySelectorAll(".kf-item")];
    const it = items.find((d) => !d.classList.contains("blau") && (d.textContent || "").includes(k));
    const btn = it && [...it.querySelectorAll("button")].find((b) => /bearbeiten/i.test(b.textContent || ""));
    if (!btn) return false;
    btn.click();
    return true;
  }, kennz);
  o.mesure(`${cle}_bearbeiten_clic`, clic);
  await o.attendre(700);
  return clic;
}

/** Bascule vers `roleLabel`, robuste au double etat post-reload (deja sur
 *  la porte des tuiles OU deja dashboarde sous un autre role) — meme garde
 *  que `assurerAdministrator` (_a9-navi.mjs), generalisee au role voulu. */
async function assurerRole(page, o, cle, roleLabel) {
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) {
    const bascule = await klickText(page, "Profil wechseln");
    o.mesure(`${cle}_bascule_clic`, bascule);
    await o.attendre(1000);
  }
  const clic = await klickText(page, roleLabel);
  o.mesure(`${cle}_tuile_clic`, clic);
  await o.attendre(1500);
  return page.evaluate(() => !!document.querySelector(".side-nav"));
}

/** Recharge (optionnel), ouvre la cloche SOUS LE BON DESTINATAIRE, et lit
 *  l'etat (present/non-lu) de l'item nommant `kennz`. Referme le panneau
 *  derriere elle.
 *
 *  05.09 (mesure EN DIRECT sur ce lauf) — <FuhrparkWaechter/> ne vit PAS
 *  partout : il est monte dans `mainbar-tools` de PlanEdit (App.jsx l.2833),
 *  donc SEULEMENT tant que PLANUNG > Wochenplan est affiche — jamais depuis
 *  l'ecran propre de Fuhrpark (FahrzeugBereich). Sans ce detour, la
 *  sentinelle ne tourne jamais et n'envoie rien, quel que soit le profil
 *  ensuite consulte pour LIRE la cloche. Et la cloche elle-meme se lit sous
 *  SON destinataire reel (`dispo:fuhrpark`) — jamais sous Administrator/
 *  master, une identite distincte qui ne l'a jamais recue. */
async function lireClocheEtat(page, o, kennz, cle, { recharger = true } = {}) {
  if (recharger) {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1300);
    await assurerRole(page, o, `${cle}_admin`, "Administrator");
    await atteindre(page, o, `${cle}_mount`, "PLANUNG", "Wochenplan", "Administrator");
    await o.attendre(1500);
    await assurerRole(page, o, `${cle}_fuhrpark`, "Fuhrpark");
  }
  const ouvre = await page.evaluate(() => {
    const b = document.querySelector("button.nbell");
    if (b) { b.click(); return true; }
    return false;
  });
  o.mesure(`${cle}_bell_ouverte`, ouvre);
  await o.attendre(800);
  // §11.1 — au-dela de GRUPPE_AB=6, "Zu erledigen" se rend GROUPE
  // (NotificationCenter.jsx) : un ".nc-item" groupe n'existe dans le DOM
  // qu'une fois son entete ".nc-gruppe-h" ouverte (repliee par defaut a
  // CHAQUE reouverture du panneau, l'etat `offen` vit dans <Gruppe>, demonte
  // avec elle). On deplie tout avant de chercher, sinon un temoin qui tombe
  // dans un groupe de 6+ est invisible a ce selecteur — pas absent de la cloche.
  const lu = await page.evaluate(async (k) => {
    document.querySelectorAll(".nc-gruppe-h").forEach((h) => h.click());
    await new Promise((r) => setTimeout(r, 80));
    const items = [...document.querySelectorAll(".nc-item")];
    const it = items.find((e) => (e.textContent || "").includes(k));
    if (!it) {
      return {
        present: false,
        total_items: items.length,
        total_groupes: document.querySelectorAll(".nc-gruppe").length,
      };
    }
    return {
      present: true,
      nonLue: !!it.querySelector(".nc-neu"),
      texte: (it.textContent || "").replace(/\s+/g, " ").trim().slice(0, 200),
    };
  }, kennz);
  o.mesure(cle, lu);
  await page.evaluate(() => { const c = document.querySelector(".nc-close"); if (c) c.click(); });
  return lu;
}

async function supprimerVehicule(page, o, kennz, cle) {
  await profilWechseln(page, o, "Administrator");
  const liste = await atteindre(page, o, `${cle}_liste`, "FUHRPARK", "Fahrzeugliste", "Administrator");
  if (!liste.ok || !(liste.corps || "").includes(kennz)) { o.mesure(`${cle}_deja_absent`, true); return; }
  const clic = await page.evaluate((k) => {
    const items = [...document.querySelectorAll(".kf-item")];
    const it = items.find((d) => !d.classList.contains("blau") && (d.textContent || "").includes(k));
    const btn = it && [...it.querySelectorAll("button")].find((b) => /löschen|🗑/i.test(b.textContent || ""));
    if (!btn) return false;
    btn.click();
    return true;
  }, kennz);
  o.mesure(`${cle}_suppr_clic`, clic);
  if (clic) {
    const boite = await boiteConfirmer(page, o, `${cle}_boite`, "LÖSCHEN");
    o.mesure(`${cle}_boite_texte`, boite.texte);
  }
  await o.attendre(900);
  const corps = await corpsTexte(page);
  o.ok(!corps.includes(kennz), `sol rendu : le vehicule temoin « ${kennz} » a disparu${corps.includes(kennz) ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""}`);
}

// ============================================================
//  S73 L1 — les deux boutons nomment leur tache (n°145).
// ============================================================
async function s73L1(page, o) {
  const rF = await roleOuAdmin(page, o, "s73l1", "Fuhrpark");
  const liste = await atteindre(page, o, "s73l1_fahrzeugliste", "FUHRPARK", "Fahrzeugliste", rF.role);
  if (!liste.ok) { o.ok(false, "s73 L1 : ecran FUHRPARK > Fahrzeugliste inatteignable — verification des boutons impossible"); return; }
  const ouvert = await klickText(page, "＋ Fahrzeug hinzufügen") || await klickText(page, "+ Fahrzeug hinzufügen") || await klickText(page, "Fahrzeug hinzufügen");
  o.mesure("s73l1_form_ouvert", ouvert);
  await o.attendre(700);
  const lu = await page.evaluate(() => [...document.querySelectorAll("button")]
    .filter((b) => /speichern/i.test((b.textContent || "").trim()))
    .map((b) => (b.textContent || "").trim()));
  o.mesure("s73l1_boutons_speichern_lus", lu);
  const bareSpeichern = lu.some((t) => t === "Speichern");
  const hatVerbrauch = lu.includes("Verbrauch speichern");
  const hatFahrzeug = lu.includes("Fahrzeug speichern");
  const dedoublonne = new Set(lu).size === lu.length;
  o.ok(!bareSpeichern, `s73 L1 : aucun bouton « Speichern » nu dans l'ecran Fahrzeugliste (lus : ${JSON.stringify(lu)})${bareSpeichern ? " — BOUTON NU TROUVE" : ""}`);
  o.ok(hatVerbrauch, `s73 L1 : le bouton des reglages Verbrauch dit « Verbrauch speichern » (lus : ${JSON.stringify(lu)})${hatVerbrauch ? "" : " — ABSENT"}`);
  o.ok(hatFahrzeug, `s73 L1 : le bouton du formulaire vehicule dit « Fahrzeug speichern » (lus : ${JSON.stringify(lu)})${hatFahrzeug ? "" : " — ABSENT"}`);
  o.ok(dedoublonne, `s73 L1 : aucun libelle d'enregistrement ne se repete dans l'ecran (lus : ${JSON.stringify(lu)})${dedoublonne ? "" : " — DOUBLON"}`);
  await klickText(page, "Abbrechen");
  await o.attendre(400);
}

// ============================================================
//  S73 L2 — le retrait efface l'accuse de lecture (statusVergessenAlle).
// ============================================================
async function s73L2(page, o) {
  const KENNZ = "P-KETTE-KONF2-S73-TUEV";
  const PASSE = "2021-06-01";   // abgelaufen -> stufe systematiquement 7, un seul id
  const FUTUR = "2031-06-01";   // > 60 jours -> aucun stufe -> raeumeAuf retire tout
  let vehiculeCree = false;
  try {
    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s73l2", "Fuhrpark");
    const liste = await atteindre(page, o, "s73l2_fahrzeugliste", "FUHRPARK", "Fahrzeugliste", rF.role);
    if (!liste.ok) { o.ok(false, "s73 L2 : Fahrzeugliste inatteignable — temoin non seme"); return; }
    const dejaLa = (liste.corps || "").includes(KENNZ);
    if (!dejaLa) {
      const ouvert = await klickText(page, "＋ Fahrzeug hinzufügen") || await klickText(page, "+ Fahrzeug hinzufügen") || await klickText(page, "Fahrzeug hinzufügen");
      o.mesure("s73l2_form_ouvert", ouvert);
      await o.attendre(700);
      const saisi = await page.evaluate((k) => {
        const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Fahrzeug (hinzufügen|bearbeiten)/i.test(d.innerText || ""));
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const kInp = item && [...item.querySelectorAll("input.inp")].find((i) => /GG-JS 123/i.test(i.placeholder || ""));
        if (!kInp) return false;
        setter.call(kInp, k);
        kInp.dispatchEvent(new Event("input", { bubbles: true }));
        return true;
      }, KENNZ);
      o.mesure("s73l2_kennzeichen_saisi", saisi);
      const dateOk = await setTuev(page, PASSE);
      o.mesure("s73l2_tuev_saisi_creation", { ok: dateOk, valeur: PASSE });
      await o.attendre(400);
      await sauverFormulaireVehicule(page, o, "s73l2_creation");
      const corps = await corpsTexte(page);
      vehiculeCree = corps.includes(KENNZ);
    } else vehiculeCree = true;
    o.ok(vehiculeCree, `s73 L2 : le vehicule temoin (TÜV abgelaufen) « ${KENNZ} » est seme et visible${vehiculeCree ? "" : " — ABSENT apres Speichern"}`);
    if (!vehiculeCree) return;

    // (a) recharge -> FuhrparkWaechter poste -> cloche NON LUE.
    const etat1 = await lireClocheEtat(page, o, KENNZ, "s73l2_apres_creation");
    o.ok(etat1.present === true, `s73 L2 : apres creation (TÜV abgelaufen), une cloche nommant « ${KENNZ} » est PRESENTE dans le centre de notifications (lu : ${JSON.stringify(etat1)})${etat1.present ? "" : " — AUCUNE CLOCHE"}`);
    o.ok(etat1.nonLue === true, `s73 L2 : cette cloche NEUVE nait NON LUE — ".nc-neu" present (lu : ${JSON.stringify(etat1)})${etat1.nonLue ? "" : " — NEE DEJA LUE"}`);

    // (b) on la lit (clic sur l'item -> markGelesen). `lireClocheEtat`
    // REFERME le panneau en sortant (".nc-close") : il faut le ROUVRIR (et
    // redeplier les groupes, demontes avec le panneau) avant de pouvoir
    // cliquer un ".nc-item" — sinon ce clic ne trouve rien et ne lit rien
    // (faux rouge d'instrument, pas un defaut de la cloche).
    const rouvre = await page.evaluate(() => {
      const b = document.querySelector("button.nbell");
      if (b) { b.click(); return true; }
      return false;
    });
    o.mesure("s73l2_bell_reouverte_pour_lire", rouvre);
    await o.attendre(700);
    const clicItem = await page.evaluate(async (k) => {
      document.querySelectorAll(".nc-gruppe-h").forEach((h) => h.click());
      await new Promise((r) => setTimeout(r, 80));
      const it = [...document.querySelectorAll(".nc-item")].find((e) => (e.textContent || "").includes(k));
      if (!it) return false;
      it.click();
      return true;
    }, KENNZ);
    o.mesure("s73l2_clic_item_pour_lire", clicItem);
    await o.attendre(1000);

    // (c) reverification, SANS recharger — juste rouvrir la cloche : lue.
    const etat2 = await lireClocheEtat(page, o, KENNZ, "s73l2_apres_lecture", { recharger: false });
    o.ok(etat2.present === true, `s73 L2 : apres lecture, la cloche est TOUJOURS presente (le fait n'est pas regle) (lu : ${JSON.stringify(etat2)})`);
    o.ok(etat2.nonLue === false, `s73 L2 : apres lecture, elle n'est PLUS marquee non-lue (lu : ${JSON.stringify(etat2)})${etat2.nonLue === false ? "" : " — TOUJOURS NON-LUE"}`);

    // (d) TÜV repare (futur) -> raeumeAuf doit RETIRER la cloche.
    await ouvrirEditionVehicule(page, o, KENNZ, "s73l2_cure");
    const dateCure = await setTuev(page, FUTUR);
    o.mesure("s73l2_tuev_saisi_cure", { ok: dateCure, valeur: FUTUR });
    await o.attendre(400);
    await sauverFormulaireVehicule(page, o, "s73l2_cure");
    const etat3 = await lireClocheEtat(page, o, KENNZ, "s73l2_apres_cure");
    o.ok(etat3.present === false, `s73 L2 : TÜV repare (${FUTUR}), la cloche est RETIREE (raeumeAuf) (lu : ${JSON.stringify(etat3)})${etat3.present ? " — TOUJOURS PRESENTE" : ""}`);

    // (e) TÜV re-casse a l'IDENTIQUE (meme date -> meme id deterministe) :
    //     *** LE COEUR DE LA CORRECTION S73 L2 ***
    await ouvrirEditionVehicule(page, o, KENNZ, "s73l2_recasse");
    const dateRecasse = await setTuev(page, PASSE);
    o.mesure("s73l2_tuev_saisi_recasse", { ok: dateRecasse, valeur: PASSE });
    await o.attendre(400);
    await sauverFormulaireVehicule(page, o, "s73l2_recasse");
    const etat4 = await lireClocheEtat(page, o, KENNZ, "s73l2_apres_recasse");
    o.ok(etat4.present === true, `s73 L2 : TÜV re-casse (meme id « fz-tuev:...:7:... »), la cloche REVIENT (lu : ${JSON.stringify(etat4)})${etat4.present ? "" : " — NE REVIENT PAS"}`);
    o.ok(etat4.nonLue === true, `s73 L2 *** CORRECTION *** : la cloche REPOSEE avec le MEME id nait NON LUE (statusVergessenAlle a bien efface l'accuse de lecture au retrait) (lu : ${JSON.stringify(etat4)})${etat4.nonLue ? "" : " — NEE DEJA LUE : LE DEFAUT DECRIT PAR LA LIGNE 2 SERAIT ENCORE PRESENT"}`);
  } finally {
    if (vehiculeCree) await supprimerVehicule(page, o, KENNZ, "s73l2_sol");
  }
}

// ============================================================
//  S77 L1 — le verrou loeschLaeuft/loeschtBi (delB, App.jsx) : le bouton se
//  verrouille DES la confirmation, AVANT la fin de la cascade.
// ============================================================
async function s77L1(page, o) {
  const NOM = "P-KETTE-KONF2-S77-LOCK";
  let kastenRestant = false;
  try {
    await profilWechseln(page, o, "Administrator");
    const rE = await roleOuAdmin(page, o, "s77l1", "Einsatzleitung");
    const wp = await atteindre(page, o, "s77l1_wochenplan", "PLANUNG", "Wochenplan", rE.role);
    if (!wp.ok) { o.ok(false, "s77 L1 : Wochenplan inatteignable — temoin non seme"); return; }
    await o.attendre(800);

    // Nettoyage d'un leftover EVENTUEL d'un lauf precedent de CETTE MEME
    // sonde (meme nom) — sinon deux Kastens identiques coexistent et un
    // texte-recherche ne peut plus distinguer "le vieux reste" de "le
    // nouveau a disparu".
    let corpsInit = await corpsTexte(page);
    if (corpsInit.includes(NOM)) {
      o.mesure("s77l1_leftover_detecte", true);
      const clicLeftover = await page.evaluate((nom) => {
        const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(nom));
        const carte = el && el.closest(".k2-kasten, .kasten, [class*=kasten]");
        if (carte) { carte.scrollIntoView({ block: "center" }); carte.click(); return true; }
        return false;
      }, NOM);
      if (clicLeftover) {
        await o.attendre(600);
        await page.evaluate(() => {
          const d = document.getElementById("k2-detail");
          const b = d && [...d.querySelectorAll(".k2-hbtns button.danger")][0];
          if (b && !b.disabled) b.click();
        });
        const boiteLeftover = await boiteConfirmer(page, o, "s77l1_leftover_boite", "LÖSCHEN");
        o.mesure("s77l1_leftover_boite_texte", boiteLeftover.texte);
        // La cascade d'un vrai leftover peut, elle aussi, prendre plusieurs
        // secondes — on l'attend jusqu'a disparition avant de repartir.
        for (let i = 0; i < 40; i++) {
          await o.attendre(300);
          corpsInit = await corpsTexte(page);
          if (!corpsInit.includes(NOM)) break;
        }
      }
      o.mesure("s77l1_leftover_nettoye", !corpsInit.includes(NOM));
    }

    const clicCreation = await klickText(page, "Baustelle");
    o.mesure("s77l1_bouton_baustelle_clic", clicCreation);
    let kastenCree = false;
    if (clicCreation) {
      await o.attendre(800);
      const nomme = await page.evaluate((nom) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const detail = document.getElementById("k2-detail");
        const inp = detail && detail.querySelector(".k2-name");
        if (!inp) return false;
        setter.call(inp, nom);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.blur();
        return true;
      }, NOM);
      o.mesure("s77l1_nom_saisi", nomme);
      await o.attendre(600);
      const jourActive = await page.evaluate(() => {
        const detail = document.getElementById("k2-detail");
        const btn = detail && detail.querySelector(".k2-days button");
        if (!btn) return false;
        btn.click();
        return true;
      });
      o.mesure("s77l1_jour_active_clic", jourActive);
      await o.attendre(900);
      const corps = await corpsTexte(page);
      kastenCree = corps.includes(NOM);
    }
    o.ok(kastenCree, `s77 L1 : le Kasten temoin « ${NOM} » est seme sur le Wochenplan${kastenCree ? "" : " — ABSENT, sol non pose"}`);
    if (!kastenCree) return;
    kastenRestant = true;

    // ---- clic sur le bouton .k2-mini.danger (delB) : ouvre la boite frage().
    const clicDanger = await page.evaluate(() => {
      const detail = document.getElementById("k2-detail");
      const btn = detail && [...detail.querySelectorAll(".k2-hbtns button.danger")][0];
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.mesure("s77l1_clic_danger", clicDanger);
    await o.attendre(600);
    const texteBoite = await page.evaluate(() => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
      return bg ? (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
    });
    o.mesure("s77l1_boite_texte", texteBoite);
    o.ok(!!(texteBoite && /LÖSCHEN/i.test(texteBoite)), `s77 L1 : la boite de confirmation exige le mot LÖSCHEN avant tout geste (lu : « ${texteBoite || "(absente)"} »)`);

    // Saisit le mot, clique le bouton de confirmation, PUIS SONDE le verrou
    // par un poll rapide (200 ms) plutot qu'une lecture a un seul instant —
    // mesure sur ce meme lauf : la cascade reelle (~50 magasins KV) dure
    // PLUSIEURS SECONDES sur un Kasten temoin (5,4 s observes), donc un seul
    // yield de microtache lu 0 ms apres le clic arrivait avant que React
    // n'ait forcement commis `setLoeschtBi`/le toast — un rouge d'INSTRUMENT,
    // pas la preuve d'un verrou absent. Le poll couvre toute la fenetre.
    await page.evaluate(() => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
      const inp = bg && bg.querySelector("input:not([readonly]):not([type=hidden])");
      if (inp) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, "LÖSCHEN");
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
    await o.attendre(250);
    const clicConfirme = await page.evaluate(() => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
      const btns = bg ? [...bg.querySelectorAll("button")].filter((b) => !/×/.test(b.innerText || "")) : [];
      const nonAnnuler = btns.filter((b) => !/abbrechen|annuler|cancel/i.test(b.innerText || "") && !b.disabled);
      const cible = nonAnnuler[nonAnnuler.length - 1];
      if (!cible) return false;
      cible.click();
      return true;
    });
    o.mesure("s77l1_clic_confirmation_reel", clicConfirme);

    let verrouObserve = null, disparu = false, tours = 0;
    for (let i = 0; i < 75; i++) {
      await o.attendre(200);
      tours = i + 1;
      const etat = await page.evaluate((nom) => {
        const detail = document.getElementById("k2-detail");
        const btnDanger = detail && [...detail.querySelectorAll(".k2-hbtns button.danger")][0];
        const toastM = (document.body.innerText || "").match(/wird gelöscht[^\n]{0,60}/i);
        return {
          boutonPresent: !!btnDanger,
          disabled: btnDanger ? btnDanger.disabled : null,
          titre: btnDanger ? btnDanger.title : null,
          texteBouton: btnDanger ? (btnDanger.textContent || "").trim() : null,
          toast: toastM ? toastM[0] : null,
          kastenPresent: (document.body.innerText || "").includes(nom),
        };
      }, NOM);
      if (!verrouObserve && (etat.disabled === true || /wird gelöscht/i.test(etat.titre || "") || etat.toast)) {
        verrouObserve = { ...etat, observe_apres_ms: tours * 200 };
      }
      if (!etat.kastenPresent) { disparu = true; break; }
    }
    o.mesure("s77l1_verrou_observe", verrouObserve);
    o.mesure("s77l1_disparition", { disparu, apres_ms: tours * 200 });
    const verrouille = !!verrouObserve;
    o.ok(verrouille, `s77 L1 : PENDANT la cascade (avant sa fin), le bouton de suppression passe VERROUILLE — ${verrouObserve ? `observe a +${verrouObserve.observe_apres_ms} ms apres confirmation : disabled=${verrouObserve.disabled}, title="${verrouObserve.titre}", texte="${verrouObserve.texteBouton}", toast="${verrouObserve.toast}"` : `JAMAIS OBSERVE sur ${tours * 200} ms de sondage (pas de 200 ms) — le bouton restait actionnable pendant toute la cascade`}`);
    o.ok(disparu, `s77 L1 : la cascade finit par retirer le Kasten proprement (disparu apres ${tours * 200} ms de sondage, une seule cascade)${disparu ? "" : " — TOUJOURS PRESENT : cascade bloquee ou verrou jamais leve"}`);
    kastenRestant = !disparu;
  } finally {
    if (kastenRestant) {
      const corps = await corpsTexte(page).catch(() => "");
      if (corps.includes(NOM)) {
        o.mesure("s77l1_sol_nettoyage_secours_tente", true);
        try {
          const clic2 = await page.evaluate((nom) => {
            const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(nom));
            const carte = el && el.closest(".k2-kasten, .kasten, [class*=kasten]");
            if (carte) { carte.scrollIntoView({ block: "center" }); carte.click(); return true; }
            return false;
          }, NOM);
          if (clic2) {
            await o.attendre(700);
            await page.evaluate(() => {
              const d = document.getElementById("k2-detail");
              const b = d && [...d.querySelectorAll(".k2-hbtns button.danger")][0];
              if (b && !b.disabled) b.click();
            });
            const boite = await boiteConfirmer(page, o, "s77l1_sol_secours", "LÖSCHEN");
            o.mesure("s77l1_sol_secours_boite", boite.texte);
            await o.attendre(1500);
          }
          const corpsFinal = await corpsTexte(page);
          o.ok(!corpsFinal.includes(NOM), `s77 L1 : sol de secours — le Kasten temoin a fini par disparaitre${corpsFinal.includes(NOM) ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""}`);
        } catch (e) {
          o.mesure("s77l1_sol_secours_erreur", String((e && e.message) || e).slice(0, 200));
        }
      }
    }
  }
}

// ============================================================
//  MENAGE — residus laisses par LES SONDES EXISTANTES (pas la mienne) jouees
//  a part dans cette meme confirmation KONF2 : s73-jouer-voie4.schirm.mjs
//  (vehicule temoin P-KETTE-S73-01, sa propre suppression de sol a echoue au
//  lauf) et s75-voie5-terrain.schirm.mjs (temoin P-KETTE-S75-ZEUGE, sol
//  echoue au meme lauf ; ET le barème Bewertungsregeln trouve DEJA durci
//  — seuil gut a 98 au lieu du standard 80 — AVANT meme le geste de cette
//  sonde-la, preuve d'un residu D'UNE VAGUE ANTERIEURE, jamais remis au
//  standard. Un barème global durci touche les 66 Mitarbeiter reels (toute
//  note stufe100 en lecture) — jamais un simple P-KETTE, donc jamais laisse
//  tel quel). Rejoue ICI, a l'ecran, par ce mesureur — jamais un Werksreset,
//  jamais une restauration globale : trois gestes precis, normaux de la
//  maison (Löschen+LÖSCHEN, Standard+ZURÜCKSETZEN).
// ============================================================
async function menageBaremeStandard(page, o) {
  await profilWechseln(page, o, "Administrator");
  const rT = await roleOuAdmin(page, o, "s75menage", "Teamleiter");
  const notation = await atteindre(page, o, "s75menage_notation", "PLANUNG", "Notation & Stellungnahme", rT.role);
  if (!notation.ok) { o.mesure("s75menage_notation_inatteignable", true); return; }
  const ouvert = await klickText(page, "Bewertungsregeln");
  o.mesure("s75menage_bareme_ouvert", ouvert);
  if (!ouvert) { o.ok(false, "menage : ecran Bewertungsregeln inatteignable — barème NON reverifie"); return; }
  await o.attendre(700);
  const lireSeuil = () => page.evaluate(() => {
    const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Bewertungsregeln/i.test(d.innerText || ""));
    const seuils = item ? item.querySelectorAll(".fp-form")[0] : null;
    const inp = seuils ? seuils.querySelectorAll("input.inp")[1] : null;
    return inp ? inp.value : null;
  });
  const avant = await lireSeuil();
  o.mesure("s75menage_seuil_gut_lu_avant", avant);
  if (avant === "80") { o.ok(true, `menage : Bewertungsregeln (seuil « gut ») deja au standard 80 — rien a remettre`); await klickText(page, "Abbrechen").catch(() => {}); return; }
  const resetClic = await klickText(page, "Standard");
  o.mesure("s75menage_reset_clic", resetClic);
  if (!resetClic) { o.ok(false, `menage : Bewertungsregeln lu a « ${avant} » (pas 80) mais le bouton « Standard » est introuvable — barème TOUJOURS NON STANDARD, a corriger a la main`); return; }
  const boite = await boiteConfirmer(page, o, "s75menage_reset_boite", "ZURÜCKSETZEN");
  o.mesure("s75menage_reset_boite_texte", boite.texte);
  // 06.09.2026 — LE « OK » DE LA BOITE ETAIT MESURE ET JETE. Seul `.texte`
  // etait consigne : le lauf du 06.09 n'a donc jamais pu dire si le bouton de
  // confirmation avait ete atteint ou s'il etait reste `disabled`. Il l'est.
  o.mesure("s75menage_reset_boite_ok", boite.ok);
  await o.attendre(1200);
  // ============================================================
  //  06.09.2026 — ON NE RELISAIT PAS LE MAGASIN, ON RELISAIT LE FORMULAIRE.
  //
  //  `lireSeuil()` lit l'`<input>` du panneau ouvert. Or le panneau porte un
  //  ETAT LOCAL (`const [r, setR] = useState(regeln)`) qui n'est resynchronise
  //  QU'A L'OUVERTURE (`onClick={() => { setR(regeln); setOffen(true); }}`).
  //  Deux consequences, et les deux ont fausse la mesure du 06.09 :
  //   · reset REUSSI  → `setOffen(false)` ferme le panneau → plus aucun
  //     `.kf-item.blau` → `lireSeuil()` rend `null`, illisible comme un echec ;
  //   · reset ECHOUE  → le panneau reste ouvert avec l'ANCIEN chiffre en
  //     memoire locale → on relit « 98 » sans avoir jamais interroge le
  //     magasin. C'est ce qui a ete rendu : « valeur relue toujours 98 ».
  //  La seule lecture qui vaille est donc : fermer, ROUVRIR (l'ouverture
  //  reprend le barème vivant), puis lire.
  // ============================================================
  await klickText(page, "Abbrechen").catch(() => {});
  await o.attendre(400);
  const rouvert = await klickText(page, "Bewertungsregeln");
  o.mesure("s75menage_bareme_rouvert", rouvert);
  await o.attendre(900);
  const apres = await lireSeuil();
  o.mesure("s75menage_seuil_gut_lu_apres", apres);
  o.ok(apres === "80", `menage : Bewertungsregeln (seuil « gut ») trouve a « ${avant} » (residu d'une vague anterieure), remis au standard 80 — relu APRES REOUVERTURE du panneau (donc sur le barème vivant, plus sur l'etat local du formulaire) : « ${apres} »${apres === "80" ? "" : " — TOUJOURS NON STANDARD, a corriger a la main"}`);
  await klickText(page, "Abbrechen").catch(() => {});
}

async function menageTemoinStammdaten(page, o, nom) {
  await profilWechseln(page, o, "Administrator");
  const stamm = await atteindre(page, o, "s75menage_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
  if (!stamm.ok || !(stamm.corps || "").includes(nom)) { o.mesure(`s75menage_${nom}_deja_absent`, true); return; }
  // 06.09.2026 — MEME FAUX ROUGE QUE DANS s75-voie5-terrain, MEME CAUSE.
  // `rows.find(tr => tr.innerText.includes(nom))` ne pouvait pas trouver la
  // ligne : le nom vit dans un `<input>`. Detail qui a masque le defaut : la
  // garde du dessus, elle, VOYAIT le nom — parce que la table STUNDENLÖHNE du
  // meme ecran l'ecrit en TEXTE (`<td className="b">{m.name}`). L'ecran disait
  // donc « il est la » pendant que la recherche de ligne disait « introuvable ».
  // Le geste passe desormais par la porte partagee, qui cherche par la valeur
  // du champ et porte la garde P-KETTE de l'incident S21.
  await supprimerMitarbeiterTemoin(page, o, `s75menage_${nom}`, nom);
}

async function menageVehiculeFuhrpark(page, o, kennz) {
  await profilWechseln(page, o, "Administrator");
  await supprimerVehicule(page, o, kennz, "s73menage");
}

export const probe = {
  nom: "s73-75-77-konf2-voie5-confirmation",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/73.fix.json (lignes 1-2) et 2026-09-05/S77.fix.json (ligne 1) "
    + "— confirmation KONF2, ordre de le propriétaire 19h50 (confirmer les corrections a l'ecran, ne pas rejouer le scenario). "
    + "S75 (4 lignes) et S73 ligne 3 sont confirmees en jouant les sondes existantes s75-voie5-terrain.schirm.mjs et "
    + "s73-jouer-voie4.schirm.mjs telles quelles, dans une invocation separee — pas dans ce fichier. Ce fichier "
    + "porte AUSSI le menage des residus que ces deux sondes-la ont laisses (leur propre sol-rendu a echoue au lauf) : "
    + "P-KETTE-S73-01 (vehicule), P-KETTE-S75-ZEUGE (Mitarbeiter), Bewertungsregeln (barème trouve durci, remis au standard).",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S73-S77-KONF2"))) return;
    await s73L1(page, o);
    await s73L2(page, o);
    await s77L1(page, o);
    await menageVehiculeFuhrpark(page, o, "P-KETTE-S73-01");
    await menageTemoinStammdaten(page, o, "P-KETTE-S75-ZEUGE");
    await menageBaremeStandard(page, o);
    o.mesure("bilan_konf2_voie5_s73_s77", {
      s73_l1: "boutons Fahrzeugliste renommes (n°145)",
      s73_l2: "retrait de cloche efface l'accuse (statusVergessenAlle)",
      s77_l1: "verrou loeschLaeuft/loeschtBi sur delB (Kasten)",
      non_couvert_ici: "S73 ligne 3 (sonde s73-jouer-voie4) et S75 lignes 1-4 (sonde s75-voie5-terrain) — jouees a part",
      menage: "P-KETTE-S73-01, P-KETTE-S75-ZEUGE, Bewertungsregeln — residus des deux sondes jouees a part, balayes ici",
    });
  },
};
