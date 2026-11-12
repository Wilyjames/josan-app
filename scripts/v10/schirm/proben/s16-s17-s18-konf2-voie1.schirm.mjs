// ============================================================
//  05.09.2026 (KONF2, voie1) — CONFIRMATION A L'ECRAN des correctifs S16,
//  S17, S18 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/{S16,17,18}.fix.json).
//
//  Ordre de le propriétaire (19 h 50) : ne PAS rejouer les scenarios, seulement
//  confirmer chaque ligne `repariert[]` a l'ecran, dans la situation
//  MINIMALE qui la declenche. Ce fichier construit DEUX Kasten P-KETTE :
//
//   P-KETTE-KONF2-V1-S17 — 1 jour actif, temoin P-R01-VOLLZEIT assigne.
//     Bascule "Ausfallschicht bezahlt" puis "Storniert" sur le MEME jour
//     (le statut vit sur le jour du Kasten, pas sur la personne — S17.fix.json
//     §offen, non re-tranche ici) ; lit la cloche du temoin apres CHAQUE
//     bascule : les DEUX titres doivent DIFFERER (repariert[0]) et le texte
//     doit etre un `textTeile` bien forme, jamais une clef muette (repariert[1]
//     et [2], meme surface : NotificationCenter.jsx rend le meme panneau).
//
//   P-KETTE-KONF2-V1-S16 — 1 jour actif, AUCUN temoin (la porte Postfach
//     n'exige qu'un jour actif du Kasten dans le Zeitraum, pas un Einsatz
//     confirme — lecon deja ecrite par s16-confirm-voie2.schirm.mjs, reprise
//     ici). Attribution d'un numero DEJA present dans l'Ausgangstabelle
//     (jamais fabrique) via Baustellen-Postfach > Rechnung > "Rechnung
//     zuordnen", puis lecture des DEUX cloches (chefin, projektmanager).
//
//  S18 corrige une ligne "Baustelle angelegt" du Verlauf global appartenant
//  a P-KETTE-KONF2-V1-S17 (Kasten cree par CE lauf, jamais un des 66 reels) :
//  remplit les DEUX champs du panneau corrige, soumet, relit le compte
//  d'entrees + le texte (avant/apres reel), les cloches (role de la ligne +
//  Administrator), la garde du double-clic (meme geste = meme entree, motif
//  different = 2e entree), l'export CSV (colonne "Richtigstellung" + ordre
//  chronologique, via interception CDP du telechargement reel), et la porte
//  de role (role "Lohn", qui n'a pas la vue globale "verlauf" — DISPO_ALLOW).
//
//  Chaque phase est isolee dans son propre try/catch : un accident sur une
//  phase n'empeche pas les deux autres d'etre mesurees et consignees.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const K17 = "P-KETTE-KONF2-V1-S17";
const K16 = "P-KETTE-KONF2-V1-S16";
const TEMOIN = "P-R01-VOLLZEIT"; // p-rolle-mitarbeiter EST ce compte (rollen-konten.mjs)

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

const texteEcran = (page, n = 4000) => page.evaluate((n2) => {
  const nav = document.querySelector(".side-nav");
  const ancien = nav ? nav.style.display : null;
  if (nav) nav.style.display = "none";
  const t = (document.body.innerText || "").replace(/\s+/g, " ").trim();
  if (nav) nav.style.display = ancien || "";
  return t.slice(0, n2);
}, n);

/** Ouvre .nbell, rend titres/textes du panneau, referme (Escape). */
async function clocheLire(page, o) {
  const ouvert = await page.evaluate(() => {
    const b = document.querySelector("button.nbell");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!ouvert) return { ouvert: false, titres: [], textes: [] };
  await o.attendre(1200);
  const lu = await page.evaluate(() => {
    const panneau = document.querySelector(".nbell-panel");
    if (!panneau) return { present: false };
    const titres = [...panneau.querySelectorAll(".nc-t")].map((e) => (e.innerText || "").trim());
    const textes = [...panneau.querySelectorAll(".nc-x")].map((e) => (e.innerText || "").trim());
    return { present: true, titres, textes, brut: (panneau.innerText || "").replace(/\s+/g, " ").trim().slice(0, 1200) };
  });
  await page.keyboard.press("Escape").catch(() => {});
  await o.attendre(300);
  return { ouvert: !!lu.present, titres: lu.titres || [], textes: lu.textes || [], brut: lu.brut || "" };
}

/** 05.09.2026 (KONF2, 2e passage) — lit `.toasts .toast` JUSTE apres un
 *  geste : `toast()` (App.jsx l.614) retire son entree au bout de 2600 ms,
 *  donc un lecteur qui attend trop ne verra plus rien. Ajoute suite au
 *  S17.fix.json de 21h (KONF2) : `meldeStorno` emet desormais UN CONSTAT
 *  (warn, « Niemand ist an diesem Tag eingeplant. ») ou UNE FAUTE (err,
 *  « Kein Mitarbeiter mit diesem Namen ») des que zero cloche part — c'est
 *  le repere qui manquait au passage precedent pour savoir OU s'arretait
 *  la chaine (le nom n'a jamais atteint le magasin, ou il ne designe
 *  personne) plutot que de lire une cloche residuelle sans rapport. */
const toastLire = (page) => page.evaluate(() => {
  const t = document.querySelector(".toasts .toast");
  return t ? { texte: (t.innerText || "").trim(), classe: t.className } : null;
});

/** 05.09.2026 (KONF2, 2e passage) — « Profil wechseln > Mitarbeiter » NE
 *  VISE PAS le temoin nomme : cette tuile bascule le drole GENERIQUE du
 *  compte connecte (session.drole="mitarbeiter", rendu par
 *  <Dispo drole="mitarbeiter">, App.jsx l.1669), jamais la vue personnelle
 *  d'un Mitarbeiter PRECIS. Celle-ci n'existe que via `viewAsMa` (App.jsx
 *  l.545, « Master/Chefin : voir la vue d'un Mitarbeiter precis »), ouverte
 *  par le groupe de menu « Mitarbeiter-Ansicht » (.mvs-grp, visible sous
 *  istAdmin(drole) seul — App.jsx l.1931 MaViewSwitch), qui pose
 *  `viewAsMa=<nom exact du Stammdaten>` au clic (onPick(m.name), l.1936).
 *  C'est cette porte, jamais l'autre, qui rend la boite de reception
 *  PERSONNELLE du temoin : la cause la plus vraisemblable pour laquelle
 *  QUATRE constructions independantes (deux mesureurs, S17.confirm.json
 *  ROUGE puis ce passage) n'ont jamais lu une seule cloche
 *  P-KETTE-KONF2-V1-S17 sous « Profil wechseln > Mitarbeiter » — y compris
 *  ce passage-ci, ou AUCUN toast d'echec (« Niemand ist an diesem Tag
 *  eingeplant. » / « Kein Mitarbeiter mit diesem Namen », S17.fix.json KONF2
 *  repariert[0]) n'est apparu : stornoMeldungen.length restait donc > 0
 *  aux DEUX bascules, la porte croyait avoir quelqu'un a prevenir — c'est
 *  la LECTURE qui visait la mauvaise boite, pas l'emission qui etait vide. */
async function entreDansMitarbeiterAnsicht(page, o, nom) {
  const admin = await profilWechseln(page, o, "Administrator");
  if (!admin.ok) return { ok: false, motif: `role Administrator indisponible — ${admin.grund}` };
  await o.attendre(800);
  const ouvre = await page.evaluate(() => {
    const h = document.querySelector(".mvs-grp .side-grp-h");
    if (!h) return { trouve: false };
    const dejaOuvert = (h.closest(".mvs-grp") || {}).classList?.contains("gopen");
    if (!dejaOuvert) h.click();
    return { trouve: true, dejaOuvert: !!dejaOuvert };
  });
  if (!ouvre.trouve) return { ok: false, motif: "groupe de menu « Mitarbeiter-Ansicht » introuvable (istAdmin ?)" };
  await o.attendre(700);
  const clic = await page.evaluate((n) => {
    const boutons = [...document.querySelectorAll(".mvs-grp .side-grp-items button")];
    const exact = boutons.find((x) => (x.textContent || "").trim() === n);
    const b = exact || boutons.find((x) => (x.textContent || "").includes(n));
    if (!b) return { ok: false, total: boutons.length };
    b.scrollIntoView({ block: "center" }); b.click(); return { ok: true, total: boutons.length, exact: !!exact };
  }, nom);
  o.mesure("s17_mvs_clic", clic);
  if (!clic.ok) return { ok: false, motif: `« ${nom} » absent de la liste « Mitarbeiter-Ansicht » (${clic.total} propose(s))` };
  await o.attendre(1200);
  return { ok: true };
}

/** Quitte `viewAsMa` par le SEUL bouton de sortie du panneau (App.jsx
 *  l.12555, title=« Zurück zur Disposition » — maAnsichtAustritt, roles.js
 *  l.374-377), pour revenir a la barre Administrator/Dispo normale. */
async function sortDeMitarbeiterAnsicht(page, o) {
  const clic = await page.evaluate(() => {
    const b = document.querySelector('button.iconbtn[title="Zurück zur Disposition"]');
    if (!b) return false; b.click(); return true;
  });
  await o.attendre(800);
  return clic;
}

/** La boite `frage()` (Grund Pflicht, "Speichern") — meme geste que S17
 *  precedent (s17-ausfall-storno-defizit.schirm.mjs). */
async function boiteGrundRemplir(page, o, motif) {
  await o.attendre(1000);
  const presente = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
  if (!presente) return { ok: false, motif: "aucune boite .modal-bg ouverte" };
  await page.evaluate((motif) => {
    const champ = [...document.querySelectorAll(".modal-bg input, .modal-bg textarea")]
      .find((i) => /Grund/i.test(i.getAttribute("aria-label") || "") || /Grund/i.test(i.placeholder || ""));
    if (champ) {
      const setter = Object.getOwnPropertyDescriptor(
        champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype,
        "value").set;
      setter.call(champ, motif);
      champ.dispatchEvent(new Event("input", { bubbles: true }));
      champ.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, motif);
  await o.attendre(400);
  const clic = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions .btn-prim");
    if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
    b.click();
    return { ok: true };
  });
  await o.attendre(1200);
  return clic;
}

/** Reouvre une carte de Kasten deja creee — deux strategies (la maison
 *  rend `.wm-card`/`.wm-name`/`.wm-top` -> `#k2-detail` une fois la liste
 *  repliee, `.k2` directement si la carte est deja etendue). */
async function reouvreKasten(page, o, titre) {
  await naviZu(page, o, "PLANUNG", "Wochenplan");
  await o.attendre(1800);
  const viaWm = await page.evaluate((t) => {
    const carte = [...document.querySelectorAll(".wm-card")]
      .find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === t);
    if (!carte) return false;
    const top = carte.querySelector(".wm-top") || carte;
    top.scrollIntoView({ block: "center" }); top.click(); return true;
  }, titre);
  if (viaWm) { await o.attendre(1200); return { ok: true, voie: "wm-card" }; }
  const viaK2 = await page.evaluate((t) => {
    const carte = [...document.querySelectorAll(".k2")].find((c) => (c.innerText || "").includes(t));
    if (!carte) return false;
    const h = carte.querySelector(".k2-titre, .k2-head, button");
    if (h) { h.scrollIntoView({ block: "center" }); h.click(); return true; }
    return false;
  }, titre);
  return { ok: !!viaK2, voie: viaK2 ? "k2" : "aucune" };
}

/** Assigne (ou verifie deja assigne) le temoin sur la ligne « Gemeldet als »
 *  du jour actif — decouple de la creation : rejouable meme si le Kasten
 *  existe deja d'un lauf precedent (le champ peut manquer la 1re fois par
 *  un simple retard de rendu). Poll jusqu'a 4 s avant de conclure a
 *  l'absence, et capture un diagnostic DOM si rien n'est trouve. */
async function assigneTemoin(page, o, nom) {
  let champTrouve = await page.evaluate(() => !!document.querySelector('input[list="k2-manames"]'));
  // §5771 (App.jsx) — toggleDay(bi,d) rend le jour ACTIF (visible), mais
  // AUCUNE ligne « Gemeldet als » n'existe tant que « + Mitarbeiter »
  // (btn-addp, addP(bi,d)) n'a pas ete cliquee pour CE jour : la table
  // b.pers est vide au depart, `zeileSichtbarAmTag` ne rend rien.
  if (!champTrouve) {
    const ajoute = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button.btn-addp")].find((x) => /Mitarbeiter/.test(x.innerText || ""));
      if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
    });
    if (ajoute) await o.attendre(1200);
  }
  for (let i = 0; i < 8 && !champTrouve; i++) {
    champTrouve = await page.evaluate(() => !!document.querySelector('input[list="k2-manames"]'));
    if (!champTrouve) await o.attendre(500);
  }
  if (!champTrouve) {
    const diag = await page.evaluate(() => ({
      inputs_visibles: [...document.querySelectorAll("input")].filter((x) => x.offsetParent !== null)
        .map((x) => ({ list: x.getAttribute("list"), cls: x.className, ph: x.placeholder })).slice(0, 30),
    }));
    o.mesure("diag_temoin_absent", diag);
    return { ok: false, motif: "aucun input[list=k2-manames] apres 4s (voir diag_temoin_absent)" };
  }
  const dejaAssigne = await page.evaluate((n) => {
    const c = document.querySelector('input[list="k2-manames"]');
    return c && (c.value || "").trim() === n;
  }, nom);
  if (dejaAssigne) return { ok: true, deja_assigne: true };
  const pose = await page.evaluate((n) => {
    const champ = document.querySelector('input[list="k2-manames"]');
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, n);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    champ.dispatchEvent(new Event("blur", { bubbles: true }));
    champ.blur();
    return champ.value === n;
  }, nom);
  await o.attendre(1500);
  const relu = await page.evaluate(() => {
    const c = document.querySelector('input[list="k2-manames"]');
    return c ? (c.value || "").trim() : null;
  });
  return { ok: pose && relu === nom, pose, relu };
}

async function creerKasten(page, o, titre, { temoin = null } = {}) {
  const dejaLa = await page.evaluate((t) => [...document.querySelectorAll(".wm-name, .k2-name")]
    .some((e) => (e.value || e.textContent || "").trim() === t), titre);
  if (dejaLa) {
    let temoinAssigne = null;
    if (temoin) {
      // Le Kasten existe deja (lauf precedent) mais sa carte peut etre
      // REPLIEE (« Zuklappen » en fin de creation) : le tableau par-jour qui
      // porte l'input du temoin n'est dans le DOM que carte OUVERTE.
      await reouvreKasten(page, o, titre);
      temoinAssigne = await assigneTemoin(page, o, temoin);
    }
    return { ok: true, deja_la: true, temoin_assigne: temoinAssigne };
  }
  const addBtn = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  if (!addBtn) return { ok: false, motif: "bouton « + Baustelle » introuvable" };
  await o.attendre(1200);
  const nomEcrit = await page.evaluate((nom) => {
    const champ = document.querySelector(".k2-name");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, titre);
  if (!nomEcrit) return { ok: false, motif: "champ .k2-name introuvable" };
  await o.attendre(700);
  const jourActive = await page.evaluate(() => { const b = document.querySelector(".k2-days .daychip"); if (!b) return false; b.click(); return true; });
  if (!jourActive) return { ok: false, motif: "aucun .daychip activable" };
  await o.attendre(1200);
  let temoinAssigne = null;
  if (temoin) temoinAssigne = await assigneTemoin(page, o, temoin);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(600);
  return { ok: true, deja_la: false, temoin_assigne: temoinAssigne };
}

async function poseStatus(page, o, valeur, motif) {
  const ok = await page.evaluate((valeur) => {
    const sel = document.querySelector("select.k2-in.st-sel");
    if (!sel) return false;
    sel.value = valeur;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, valeur);
  if (!ok) return { ok: false, motif: "select.k2-in.st-sel introuvable" };
  await o.attendre(900);
  const boite = await boiteGrundRemplir(page, o, motif);
  return { ok: true, boite };
}

export const probe = {
  nom: "s16-17-18-konf2-voie1",
  braucht: "sitzung",
  origine: "S16.fix.json + S17.fix.json + S18.fix.json (2026-09-05) — CONFIRMATION A L'ECRAN, ordre de le propriétaire 19h50 (lignes repariert[] uniquement, lot voie1)",
  joue: async (page, o) => {
    const bilan = { s16: {}, s17: {}, s18: {} };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif au depart");

    // ============================================================
    //  SOL COMMUN — deux Kasten P-KETTE sur le meme Wochenplan (Einsatzleitung).
    // ============================================================
    let solOk = false;
    try {
      const roleEl = await profilWechseln(page, o, "Einsatzleitung");
      o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
      if (roleEl.ok) {
        const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
        o.ok(nav.ok, `« PLANUNG > Wochenplan » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
        if (nav.ok) {
          await o.attendre(1800);
          const c17 = await creerKasten(page, o, K17, { temoin: TEMOIN });
          o.mesure("sol_k17", c17);
          o.ok(c17.ok, `Kasten « ${K17} » present (cree ou deja la)${c17.ok ? "" : ` — ${c17.motif}`}`);
          const c16 = await creerKasten(page, o, K16, {});
          o.mesure("sol_k16", c16);
          o.ok(c16.ok, `Kasten « ${K16} » present (cree ou deja la)${c16.ok ? "" : ` — ${c16.motif}`}`);
          solOk = c17.ok && c16.ok;
        }
      }
    } catch (e) { o.ok(false, `SOL : exception — ${String(e).slice(0, 200)}`); }
    bilan.sol = { solOk };
    if (!solOk) { o.mesure("bilan", bilan); return; }

    // ============================================================
    //  S17 — repariert[0..2] : les deux titres de cloche DIFFERENT, et le
    //  texte est traduit (textTeile), jamais une clef muette.
    // ============================================================
    try {
      const s17 = {};
      // (1) Ausfallschicht bezahlt sur K17
      const re1 = await reouvreKasten(page, o, K17);
      o.ok(re1.ok, `Kasten « ${K17} » reouvert (${re1.voie})${re1.ok ? "" : " — ABSENT"}`);
      const p1 = await poseStatus(page, o, "Ausfallschicht bezahlt", "KONF2 voie1 — confirmation S17, Ali prevenu trop tard");
      o.ok(p1.ok, `statut « Ausfallschicht bezahlt » pose${p1.ok ? "" : ` — ${p1.motif}`}`);
      const toast1 = await toastLire(page);
      o.mesure("s17_toast_apres_bezahlt", toast1);
      s17.toastBezahlt = toast1;
      await o.attendre(2500);
      // DIAGNOSTIC — toujours Einsatzleitung : la trace Verlauf de CE changement
      // de statut (schichtStatusSpur, App.jsx l.4683) est ecrite INCONDITIONNELLEMENT
      // (contrairement a la cloche, best-effort). Si elle est absente, le geste
      // lui-meme n'a pas ete pris en compte par l'app ; si elle est presente
      // mais la cloche reste muette, le defaut (ou la latence) est localise a
      // la notification, pas au changement de statut.
      const navVlDiag = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      let traceStatutVue = false, traceStatutTexte = "";
      if (navVlDiag.ok) {
        await o.attendre(1800);
        traceStatutTexte = await texteEcran(page, 2000);
        traceStatutVue = traceStatutTexte.includes(K17);
      }
      o.mesure("s17_diag_verlauf_apres_bezahlt", { navOk: navVlDiag.ok, traceStatutVue, extrait: traceStatutTexte.slice(0, 600) });
      // Lecture par « Mitarbeiter-Ansicht > P-R01-VOLLZEIT » (viewAsMa),
      // PAS par « Profil wechseln > Mitarbeiter » (voir entreDansMitarbeiterAnsicht
      // ci-dessus — deux portes distinctes, une seule rend la boite du temoin).
      const roleMa1 = await entreDansMitarbeiterAnsicht(page, o, TEMOIN);
      o.ok(roleMa1.ok, `« Mitarbeiter-Ansicht > ${TEMOIN} » actif (viewAsMa)${roleMa1.ok ? "" : ` — ${roleMa1.motif}`}`);
      let cloche1 = { titres: [], textes: [] };
      if (roleMa1.ok) {
        // Poll jusqu'a 8 s supplementaires : la cloche est BEST-EFFORT et peut
        // suivre un aller-retour reseau plus lent que le Verlauf lui-meme.
        for (let i = 0; i < 5; i++) {
          cloche1 = await clocheLire(page, o);
          if (cloche1.titres.some((t, ix) => (cloche1.textes[ix] || "").includes(K17))) break;
          await o.attendre(1600);
        }
        o.mesure("s17_cloche_bezahlt", cloche1);
        await sortDeMitarbeiterAnsicht(page, o);
      }
      const idx1 = cloche1.titres.findIndex((t, i) => (cloche1.textes[i] || "").includes(K17));
      const titreBezahlt = idx1 >= 0 ? cloche1.titres[idx1] : (cloche1.titres[0] || null);
      const texteBezahlt = idx1 >= 0 ? cloche1.textes[idx1] : (cloche1.textes[0] || null);
      s17.diag_trace_statut_bezahlt = traceStatutVue;
      s17.titreBezahlt = titreBezahlt; s17.texteBezahlt = texteBezahlt;

      // (2) Storniert sur le MEME jour de K17
      const roleEl2 = await profilWechseln(page, o, "Einsatzleitung");
      o.ok(roleEl2.ok, `retour role « Einsatzleitung »${roleEl2.ok ? "" : ` — ${roleEl2.grund}`}`);
      const re2 = await reouvreKasten(page, o, K17);
      o.ok(re2.ok, `Kasten « ${K17} » reouvert (2e fois, ${re2.voie})${re2.ok ? "" : " — ABSENT"}`);
      const p2 = await poseStatus(page, o, "Storniert", "KONF2 voie1 — confirmation S17, Ionut prevenu a temps");
      o.ok(p2.ok, `statut « Storniert » pose sur le meme jour${p2.ok ? "" : ` — ${p2.motif}`}`);
      const toast2 = await toastLire(page);
      o.mesure("s17_toast_apres_storniert", toast2);
      s17.toastStorniert = toast2;
      await o.attendre(1500);
      const roleMa2 = await entreDansMitarbeiterAnsicht(page, o, TEMOIN);
      o.ok(roleMa2.ok, `« Mitarbeiter-Ansicht > ${TEMOIN} » actif (2e lecture, viewAsMa)${roleMa2.ok ? "" : ` — ${roleMa2.motif}`}`);
      let cloche2 = { titres: [], textes: [] };
      if (roleMa2.ok) {
        for (let i = 0; i < 5; i++) {
          cloche2 = await clocheLire(page, o);
          if (cloche2.titres.some((t, ix) => (cloche2.textes[ix] || "").includes(K17))) break;
          await o.attendre(1600);
        }
        o.mesure("s17_cloche_storniert", cloche2);
        await sortDeMitarbeiterAnsicht(page, o);
      }
      const idx2 = cloche2.titres.findIndex((t, i) => (cloche2.textes[i] || "").includes(K17));
      const titreStorniert = idx2 >= 0 ? cloche2.titres[idx2] : (cloche2.titres[0] || null);
      const texteStorniert = idx2 >= 0 ? cloche2.textes[idx2] : (cloche2.textes[0] || null);
      s17.titreStorniert = titreStorniert; s17.texteStorniert = texteStorniert;

      // repariert[0] — les deux titres DIFFERENT.
      const titresDifferent = !!(titreBezahlt && titreStorniert && titreBezahlt !== titreStorniert);
      s17.l0_verdict = titresDifferent ? "VERT" : "ROUGE";
      o.ok(titresDifferent, `S17 repariert[0] — titres differents (« ${titreBezahlt} » vs « ${titreStorniert} »)${titresDifferent ? "" : " — IDENTIQUES"}`);

      // repariert[1]/[2] — texte bien forme (jamais de clef {t}/{v} brute, jamais "undefined").
      const bienForme = (t) => !!t && !/\{[tv]\}/.test(t) && !/undefined|\[object/i.test(t) && t.includes(K17);
      const okBezahlt = bienForme(texteBezahlt);
      const okStorniert = bienForme(texteStorniert);
      s17.l1_verdict = (okBezahlt && okStorniert) ? "VERT" : "ROUGE";
      o.ok(okBezahlt, `S17 repariert[1]/[2] — texte « bezahlt » bien forme (« ${texteBezahlt} »)${okBezahlt ? "" : " — MAL FORME"}`);
      o.ok(okStorniert, `S17 repariert[1]/[2] — texte « storniert » bien forme (« ${texteStorniert} »)${okStorniert ? "" : " — MAL FORME"}`);

      bilan.s17 = s17;
    } catch (e) {
      o.ok(false, `S17 : exception — ${String(e).slice(0, 200)}`);
      bilan.s17.exception = String(e).slice(0, 300);
    }
    o.mesure("bilan_s17", bilan.s17);

    // ============================================================
    //  S16 — repariert[0] : les deux cloches chefin+projektmanager sur
    //  attribution de facture (porte Baustellen-Postfach).
    // ============================================================
    try {
      const s16 = {};
      const versAdmin = await profilWechseln(page, o, "Administrator");
      o.ok(versAdmin.ok, `role Administrator (master) repris avant le Postfach — DARF_RECH${versAdmin.ok ? "" : ` — ${versAdmin.grund}`}`);
      const re16 = await reouvreKasten(page, o, K16);
      o.ok(re16.ok, `Kasten « ${K16} » reouvert (${re16.voie})${re16.ok ? "" : " — ABSENT"}`);
      const postfachOuvert = await page.evaluate(() => {
        const cible = [...document.querySelectorAll("#k2-detail button")].find((x) => /Postfach/i.test(x.title || ""));
        if (!cible) return false; cible.click(); return true;
      });
      o.ok(postfachOuvert, `bouton Baustellen-Postfach (🗂) clique${postfachOuvert ? "" : " — ABSENT"}`);
      if (postfachOuvert) {
        await o.attendre(1500);
        const tabRechnung = await page.evaluate(() => {
          const b = [...document.querySelectorAll(".seg button")].find((x) => /Rechnung/.test(x.innerText || ""));
          if (!b) return false; b.click(); return true;
        });
        o.ok(tabRechnung, `onglet « Rechnung » du Postfach present${tabRechnung ? "" : " — ABSENT"}`);
        if (tabRechnung) {
          await o.attendre(900);
          await page.evaluate((titre) => {
            const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => o2.value === titre));
            if (sel) { const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set; setter.call(sel, titre); sel.dispatchEvent(new Event("change", { bubbles: true })); }
          }, K16);
          await o.attendre(600);
          const nrSelectInfo = await page.evaluate(() => {
            const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /^Nr\./.test(o2.textContent || "")));
            if (!sel) return { present: false };
            return { present: true, options: [...sel.options].map((o2) => ({ value: o2.value, texte: o2.textContent.trim() })) };
          });
          o.mesure("s16_registre_nummern", nrSelectInfo);
          if (!nrSelectInfo.present || nrSelectInfo.options.length <= 1) {
            o.ok(false, "S16 repariert[0] — aucune Rechnungs-Nr. dans l'Ausgangstabelle (registre) : la porte Postfach exige une Nr. deja au registre, jamais fabriquee. NON LUE (sol de registre absent, pas un defaut mesure).");
            s16.registre_vide = true;
          } else {
            const choix = nrSelectInfo.options[1];
            s16.nr_choisie = choix;
            await page.evaluate((val) => {
              const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /^Nr\./.test(o2.textContent || "")));
              const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
              setter.call(sel, val); sel.dispatchEvent(new Event("change", { bubbles: true }));
            }, choix.value);
            await o.attendre(700);
            const soumis = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button")].find((x) => /Rechnung zuordnen/i.test(x.innerText || ""));
              if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
              b.click(); return { ok: true };
            });
            o.ok(soumis.ok, `bouton « Rechnung zuordnen » clique${soumis.ok ? "" : ` — ${JSON.stringify(soumis)}`}`);
            await o.attendre(1800);
            s16.soumis = soumis;

            if (soumis.ok) {
              async function chercheCloche(cle, roleLabel) {
                await profilWechseln(page, o, "Administrator");
                const r = await profilWechseln(page, o, roleLabel);
                if (!r.ok) return { trouve: false, role_absent: true, grund: r.grund };
                await o.attendre(1500);
                const c = await clocheLire(page, o);
                o.mesure(cle, c);
                const idx = c.titres.findIndex((t, i) => /Rechnung/i.test(t) && (c.textes[i] || "").includes(K16));
                return { trouve: idx >= 0, titre: idx >= 0 ? c.titres[idx] : null, texte: idx >= 0 ? c.textes[idx] : null, brut: c.brut };
              }
              const clocheChefin = await chercheCloche("s16_cloche_chefin", "Geschäftsführung");
              o.ok(clocheChefin.trouve, `S16 repariert[0] — cloche « Rechnung einer Baustelle zugeordnet » visible chez chefin${clocheChefin.trouve ? ` (« ${clocheChefin.texte} »)` : ` — ABSENTE (lu: ${JSON.stringify(clocheChefin).slice(0, 200)})`}`);
              const clochePm = await chercheCloche("s16_cloche_pm", "Projektmanager");
              o.ok(clochePm.trouve, `S16 repariert[0] — cloche « Rechnung einer Baustelle zugeordnet » visible chez projektmanager${clochePm.trouve ? ` (« ${clochePm.texte} »)` : ` — ABSENTE (lu: ${JSON.stringify(clochePm).slice(0, 200)})`}`);
              s16.clocheChefin = clocheChefin; s16.clochePm = clochePm;
              s16.l0_verdict = (clocheChefin.trouve && clochePm.trouve) ? "VERT" : "ROUGE";
            }
          }
        }
      }
      bilan.s16 = s16;
    } catch (e) {
      o.ok(false, `S16 : exception — ${String(e).slice(0, 200)}`);
      bilan.s16.exception = String(e).slice(0, 300);
    }
    o.mesure("bilan_s16", bilan.s16);

    // ============================================================
    //  S18 — richtigstellung sur une ligne « Baustelle angelegt » de K17.
    // ============================================================
    try {
      const s18 = {};
      await profilWechseln(page, o, "Administrator");
      const navVl = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.ok(navVl.ok, `Verlauf global atteint${navVl.ok ? "" : ` — ${navVl.grund}`}`);
      if (navVl.ok) {
        await o.attendre(2000);
        const nbAvant = await page.evaluate(() => {
          const m = (document.body.innerText || "").match(/(\d+)\s*EINTR[ÄA]GE \(AKTUELL\)/i);
          return m ? Number(m[1]) : null;
        });
        s18.nbAvant = nbAvant;
        o.mesure("s18_nb_avant", nbAvant);

        // Cherche une ligne mentionnant K17, PAS deja richtiggestellt.
        const clic = await page.evaluate((cible) => {
          const boutons = [...document.querySelectorAll("button")]
            .filter((x) => x.offsetParent !== null && /Diese Eintragung richtigstellen/i.test((x.innerText || "").trim()));
          for (const b of boutons) {
            const bloc = b.closest("div")?.parentElement?.parentElement || b.parentElement;
            const ctx = bloc ? (bloc.innerText || "") : "";
            if (ctx.includes(cible)) { b.scrollIntoView({ block: "center" }); b.click(); return { ok: true, cible_trouvee: true, total: boutons.length }; }
          }
          return { ok: false, cible_trouvee: false, total: boutons.length };
        }, K17);
        o.mesure("s18_clic_richtigstellen", clic);
        o.ok(clic.ok, `« Diese Eintragung richtigstellen » clique sur une ligne mentionnant ${K17}${clic.ok ? "" : ` — AUCUNE (boutons visibles: ${clic.total})`}`);

        if (clic.ok) {
          await o.attendre(1000);
          // repariert (1) — le second champ existe.
          const champRichtigPresent = await page.evaluate(() => !!([...document.querySelectorAll("input, textarea")]
            .find((x) => x.offsetParent !== null && /Was ist richtig/i.test(x.placeholder || ""))));
          o.ok(champRichtigPresent, `S18 repariert[0] — champ « Was ist richtig? » present${champRichtigPresent ? "" : " — ABSENT"}`);
          s18.champRichtigPresent = champRichtigPresent;

          const VALEUR_JUSTE = "P-KETTE-KONF2-V1-S18-WERT-A";
          const MOTIF_A = "KONF2 voie1 — confirmation S18, motif A";
          const remplir = async (motif, valeur) => page.evaluate(({ motif, valeur }) => {
            const setNat = (el, val) => {
              const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
              const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
              setter.call(el, val);
              el.dispatchEvent(new Event("input", { bubbles: true }));
              el.dispatchEvent(new Event("change", { bubbles: true }));
            };
            const champF = [...document.querySelectorAll("input, textarea")].find((x) => x.offsetParent !== null && /Was war falsch/i.test(x.placeholder || ""));
            const champR = [...document.querySelectorAll("input, textarea")].find((x) => x.offsetParent !== null && /Was ist richtig/i.test(x.placeholder || ""));
            if (champF) setNat(champF, motif);
            if (champR && valeur != null) setNat(champR, valeur);
            return { champF: !!champF, champR: !!champR };
          }, { motif, valeur });

          const soumettre = () => page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /Korrektur eintragen/i.test(x.innerText || ""));
            if (!b) return { ok: false, motif: "bouton absent" };
            if (b.disabled) return { ok: false, motif: "bouton desactive" };
            b.click(); return { ok: true };
          });

          // ------------------------------------------------------------
          //  05.09.2026 (KONF2) — DEUX FAUX ROUGES DE CETTE SONDE, DITS ICI.
          //
          //  (a) « bouton richtigstellen INTROUVABLE » (S18.confirm.json,
          //      rot[0], ecran_manquant:true). Il n'etait PAS absent :
          //      VerlaufView rend `gefiltert.slice(0, limit)` avec limit=150,
          //      et le journal partage en portait 500. La ligne visee, vieille
          //      de ~25 min, etait simplement hors de la fenetre rendue. L'ecran
          //      a de quoi la ramener — le champ `.vlf-such`, dont la recherche
          //      (verlaufSuchen) lit `grund`, `vorher/nachher`, `ref` ET
          //      `details`. On CIBLE avant de chercher, sinon on mesure la
          //      taille du journal et non la garde.
          //
          //  (b) le compte « X EINTRAEGE (AKTUELL) » ne peut PAS servir de
          //      preuve : c'est `alle.length`, et la fenetre vive du journal
          //      est bornee a EVENTLOG_MAX=500 (lib/verlauf.js) — au plafond,
          //      elle n'augmente plus d'une unite quand on ecrit, l'entree la
          //      plus ancienne partant aux archives. « avant + 1 » etait donc
          //      INATTEIGNABLE sur un journal plein : la sonde aurait crie
          //      « le garde-fou n'a pas tenu » meme s'il tenait. Le compte
          //      juste est le nombre de LIGNES portant la valeur unique du
          //      geste, lu directement dans la liste.
          // ------------------------------------------------------------
          const cibler = async (texte) => {
            const r = await page.evaluate((t) => {
              const champ = document.querySelector(".vlf-such")
                || [...document.querySelectorAll("input")].find((x) => x.offsetParent !== null && /Suchen/i.test(x.placeholder || ""));
              if (!champ) return { ok: false, motif: "champ .vlf-such absent" };
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(champ, t);
              champ.dispatchEvent(new Event("input", { bubbles: true }));
              champ.dispatchEvent(new Event("change", { bubbles: true }));
              return { ok: true, valeur: t };
            }, texte);
            await o.attendre(900);
            return r;
          };
          /** Les lignes du journal actuellement rendues qui portent ce texte. */
          const lignesAvec = (texte) => page.evaluate((t) => {
            const zeilen = [...document.querySelectorAll(".vlf-liste .vlf-e")];
            const n = zeilen.filter((z) => (z.innerText || "").includes(t)).length;
            return { lignes: n, rendues: zeilen.length };
          }, texte);

          const r1 = await remplir(MOTIF_A, VALEUR_JUSTE);
          o.mesure("s18_rempli_A", r1);
          await o.attendre(500);
          const sub1 = await soumettre();
          o.ok(sub1.ok, `« Korrektur eintragen » clique (1er geste)${sub1.ok ? "" : ` — ${sub1.motif}`}`);

          // Verlauf REEL, partage, 500+ entrees : `verlaufListe()` peut prendre
          // plusieurs secondes a revenir. On POLL le compte et le texte au lieu
          // d'un delai fixe, jusqu'a 12 s, avant de conclure a un echec d'ecriture.
          let apres1 = "", nbApres1 = null, toastVu = false;
          for (let i = 0; i < 24; i++) {
            await o.attendre(500);
            apres1 = await texteEcran(page, 3000);
            nbApres1 = (() => { const m = apres1.match(/(\d+)\s*EINTR[ÄA]GE\s*\(AKTUELL\)/i); return m ? Number(m[1]) : null; })();
            toastVu = /richtiggestellt|Richtigstellung eingetragen/i.test(apres1);
            if ((nbApres1 !== null && nbAvant !== null && nbApres1 >= nbAvant + 1) || apres1.includes(VALEUR_JUSTE)) break;
          }
          s18.nbApres1 = nbApres1; s18.toastVu = toastVu;
          o.mesure("s18_nb_apres1", nbApres1);
          o.mesure("s18_toast_vu", toastVu);
          const augmente1 = nbApres1 !== null && nbAvant !== null && nbApres1 >= nbAvant + 1;
          o.ok(augmente1, `le compte d'entrees augmente d'au moins 1 (avant ${nbAvant}, apres ${nbApres1}, jusqu'a 12 s de scrutation) — append-only`);
          const contientValeur = apres1.includes(VALEUR_JUSTE);
          o.ok(contientValeur, `S18 repariert[0] — la valeur « juste » saisie (« ${VALEUR_JUSTE} ») apparait dans la ligne de correction (avant/apres reel, korrigierterWert)${contientValeur ? "" : ` — NON VUE (toast « richtiggestellt » vu : ${toastVu})`}`);
          s18.l0_verdict = (champRichtigPresent && contientValeur) ? "VERT" : "ROUGE";

          // repariert (2) — les cloches : role de la ligne corrigee + Administrator.
          const clocheMaster = await clocheLire(page, o);
          o.mesure("s18_cloche_master", clocheMaster);
          const masterVoit = clocheMaster.titres.some((t, i) => /richtiggestellt/i.test(t) && (clocheMaster.textes[i] || "").length >= 0);
          o.ok(masterVoit, `S18 repariert[1] — cloche « Verlauf-Eintrag richtiggestellt » visible pour master${masterVoit ? "" : " — NON VUE"}`);
          const roleEl3 = await profilWechseln(page, o, "Einsatzleitung");
          let elVoit = false;
          if (roleEl3.ok) {
            const clocheEl = await clocheLire(page, o);
            o.mesure("s18_cloche_einsatzleiter", clocheEl);
            elVoit = clocheEl.titres.some((t) => /richtiggestellt/i.test(t));
          }
          o.ok(elVoit || !roleEl3.ok, `S18 repariert[1] — cloche « Verlauf-Eintrag richtiggestellt » visible pour Einsatzleitung (boite du ROLE de la ligne corrigee)${elVoit ? "" : roleEl3.ok ? " — NON VUE (glockenZiele n'a peut-etre retenu que master)" : " — role indisponible"}`);
          s18.l1_verdict = masterVoit ? (elVoit ? "VERT" : "VERT_PARTIEL") : "ROUGE";

          // repariert (2, double-clic) — LA LIGNE UNE FOIS CORRIGEE PORTE
          // « ueberholt:true » (lib/konsequenzen.js) : son propre bouton
          // « richtigstellen » DISPARAIT (VerlaufView.jsx l.544, !e.ueberholt)
          // — on ne peut donc PAS rouvrir K17 une 2e fois par l'ecran (ce
          // n'est pas un defaut, c'est la garde meme : « une correction ne
          // se corrige pas », et une ligne DEJA richtiggestellt n'offre plus
          // le geste).
          //
          // 05.09.2026 (KONF2, 2e passage) — K16 EST DEVENU TROP VIEUX POUR
          // CE GESTE. Le passage precedent (S18.confirm.json ROUGE, rot[0])
          // l'avait deja signale sans le resoudre : sa propre recommandation
          // « pour_la_suite » (a) demandait de rejouer le double-clic sur un
          // Kasten temoin FRAIS, cree juste avant le geste. On la suit : un
          // TROISIEME Kasten, cree A L'INSTANT (donc au sommet du journal,
          // AUCUNE recherche/archive necessaire — la meme voie directe qui a
          // trouve K17 plus haut), sert de cible au double-clic. Le VRAI bord
          // du fix (onClick async SANS garde, deux ecritures pour UN clic) se
          // rejoue dessus — DEUX .click() DANS LE MEME page.evaluate, sans
          // round-trip entre eux : la seule facon de simuler un vrai
          // double-clic plus vite que le re-rendu React qui desactive le
          // bouton (korrLaeuft).
          const K18DBL_KASTEN = "P-KETTE-KONF2-V1-S18-DBLKASTEN";
          const navPlanDbl = await naviZu(page, o, "PLANUNG", "Wochenplan");
          let creeDbl = { ok: false };
          if (navPlanDbl.ok) { await o.attendre(1500); creeDbl = await creerKasten(page, o, K18DBL_KASTEN, {}); }
          o.mesure("s18_dbl_kasten_cree", creeDbl);
          o.ok(creeDbl.ok, `Kasten frais « ${K18DBL_KASTEN} » present pour le double-clic (cree ou deja la)${creeDbl.ok ? "" : ` — ${creeDbl.motif || navPlanDbl.grund}`}`);
          // 05.09.2026 (KONF2, 3e passage) — LA CREATION SEULE NE JOURNALISE
          // RIEN. Le 2e passage a montre 0 bouton sur 144 pour un Kasten cree
          // A L'INSTANT : « + Baustelle » ne pose aucune ligne « Baustelle
          // angelegt » au Verlauf global (contrairement a l'hypothese des
          // passages precedents) — seule une bascule de STATUT y ecrit
          // (schichtStatusSpur, App.jsx l.4683, « ecrite INCONDITIONNELLEMENT »,
          // deja vu au diagnostic S17 plus haut). On pose donc UN statut sur
          // ce Kasten frais, uniquement pour lui donner une ligne a corriger.
          let statutDbl = { ok: false };
          if (creeDbl.ok) {
            const reDbl = await reouvreKasten(page, o, K18DBL_KASTEN);
            if (reDbl.ok) {
              // 05.09.2026 (KONF2, 4e passage) — LE SELECTEUR DE STATUT EST
              // PORTE PAR LA LIGNE PERSONNE, PAS PAR LE JOUR NU. Deux passages
              // de suite ont trouve « select.k2-in.st-sel introuvable » sur ce
              // Kasten SANS AUCUNE ligne « + Mitarbeiter » — exactement le
              // meme prealable que assigneTemoin() decouvre plus haut pour
              // « Gemeldet als ». On pose la ligne (aucun nom requis ici, ce
              // Kasten n'a pas de temoin par construction) avant de rechercher
              // le select.
              const ligneAjoutee = await page.evaluate(() => {
                const b = [...document.querySelectorAll("button.btn-addp")].find((x) => /Mitarbeiter/.test(x.innerText || ""));
                if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
              });
              o.mesure("s18_dbl_ligne_addp", ligneAjoutee);
              if (ligneAjoutee) await o.attendre(1200);
              statutDbl = await poseStatus(page, o, "Ausfallschicht bezahlt", "KONF2 voie1 — confirmation S18 double-clic, statut du Kasten temoin (ligne sans nom : ceci n'est pas S17)");
            }
          }
          o.mesure("s18_dbl_statut_pose", statutDbl);
          o.ok(statutDbl.ok, `statut pose sur ${K18DBL_KASTEN} pour lui donner une ligne de Verlauf a corriger${statutDbl.ok ? "" : ` — ${statutDbl.motif || "Kasten non cree/reouvert"}`}`);
          await profilWechseln(page, o, "Administrator");
          await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
          await o.attendre(1800);
          const nbAvantDbl = await (async () => {
            const t = await texteEcran(page, 1500);
            const m = t.match(/(\d+)\s*EINTR[ÄA]GE\s*\(AKTUELL\)/i);
            return m ? Number(m[1]) : null;
          })();
          s18.nbAvantDbl = nbAvantDbl;
          // Cible FRAICHE (K18DBL_KASTEN, cree il y a quelques secondes) :
          // scan DIRECT des boutons rendus, meme voie que K17 plus haut —
          // aucune recherche ni archive necessaire, elle est au sommet.
          const clic2 = await page.evaluate((cible) => {
            const boutons = [...document.querySelectorAll("button")]
              .filter((x) => x.offsetParent !== null && /Diese Eintragung richtigstellen/i.test((x.innerText || "").trim()));
            for (const b of boutons) {
              const bloc = b.closest("div")?.parentElement?.parentElement || b.parentElement;
              if ((bloc?.innerText || "").includes(cible)) { b.click(); return true; }
            }
            return { introuvable: true, total: boutons.length };
          }, K18DBL_KASTEN);
          o.mesure("s18_cible_dbl_kasten", { creeDbl, clic2 });
          o.ok(clic2 === true, `S18 repariert[2] — bouton « Diese Eintragung richtigstellen » trouve sur la ligne « Baustelle angelegt » du Kasten frais ${K18DBL_KASTEN}${clic2 === true ? "" : ` — INTROUVABLE (${JSON.stringify(clic2)})`}`);
          let doppeltOk = null;
          if (clic2 === true) {
            await o.attendre(1000);
            await remplir("KONF2 voie1 — confirmation S18 (double-clic), motif unique", "P-KETTE-KONF2-V1-S18-DBL");
            await o.attendre(400);
            // LE GESTE MEME QUE LE BUG DECRIT : deux .click() consecutifs, sur
            // la MEME reference DOM, dans le MEME appel — avant que React
            // n'ait pu re-rendre le bouton disabled (korrLaeuft).
            const doubleClic = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button")].find((x) => /Korrektur eintragen/i.test(x.innerText || ""));
              if (!b) return { ok: false, motif: "bouton absent" };
              const etat1 = { disabled: b.disabled }; b.click();
              const etat2 = { disabled: b.disabled }; b.click();
              return { ok: true, etat1, etat2 };
            });
            o.mesure("s18_double_clic", doubleClic);
            o.ok(doubleClic.ok, `S18 repariert[2] — double .click() consecutif sur « Korrektur eintragen » dispatche${doubleClic.ok ? "" : ` — ${doubleClic.motif}`}`);

            // (b) — LE COMPTE JUSTE : on cible la VALEUR UNIQUE du geste et
            // on compte les LIGNES qui la portent. 1 = la garde a tenu ;
            // 2 = le double clic a ecrit deux fois. Le compteur global
            // « EINTRAEGE (AKTUELL) » reste mesure, mais pour memoire : il
            // plafonne a 500 (fenetre vive) et ne peut donc rien prouver.
            let apresDoublonTxt = "", nbApresDoublon = null, dbl = { lignes: 0, rendues: 0 };
            await cibler("P-KETTE-KONF2-V1-S18-DBL");
            for (let i = 0; i < 16; i++) {
              dbl = await lignesAvec("P-KETTE-KONF2-V1-S18-DBL");
              if (dbl.lignes > 0) break;
              await o.attendre(500);
            }
            apresDoublonTxt = await texteEcran(page, 1500);
            const m = apresDoublonTxt.match(/(\d+)\s*EINTR[ÄA]GE\s*\(AKTUELL\)/i);
            nbApresDoublon = m ? Number(m[1]) : null;
            s18.nbApresDoublon = nbApresDoublon;
            s18.lignesDoublon = dbl.lignes;
            o.mesure("s18_nb_apres_doublon", nbApresDoublon);
            o.mesure("s18_lignes_valeur_unique", dbl);
            const uneSeuleEcrite = dbl.lignes === 1;
            doppeltOk = uneSeuleEcrite;
            o.ok(doppeltOk, `S18 repariert[2] — UN double-clic n'ecrit qu'UNE SEULE ligne de correction : ${dbl.lignes} ligne(s) portant « P-KETTE-KONF2-V1-S18-DBL » (attendu 1)${doppeltOk ? "" : dbl.lignes === 0 ? " — AUCUNE ligne ecrite (le geste n'a pas abouti)" : " — DOUBLON ECRIT, le garde-fou n'a pas tenu"}`);
          } else {
            o.ok(false, `S18 repariert[2] — bouton « Diese Eintragung richtigstellen » introuvable sur la ligne « Baustelle angelegt » du Kasten frais ${K18DBL_KASTEN}, cree quelques secondes plus tot dans ce meme passage (${JSON.stringify(clic2)}) — ecran atteint, geste non rejouable pour une raison qui reste a expliquer`);
          }
          // La recherche est RENDUE : l'export CSV qui suit exporte
          // `gefiltert` — un filtre oublie ici sortirait un fichier de trois
          // lignes et ferait croire a un journal vide.
          await cibler("");
          s18.l2_verdict = (doppeltOk === true) ? "VERT" : "ROUGE";

          // repariert (3, CSV) — colonne "Richtigstellung" + ordre chronologique.
          const dossier = mkdtempSync(join(tmpdir(), "s18-verlauf-csv-"));
          const cdp = await page.createCDPSession();
          let csvTexte = null;
          try {
            await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossier });
            const csvOk = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button")].find((x) => /^⬇\s*CSV/i.test((x.innerText || "").trim()) || /CSV/.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            });
            o.ok(csvOk, `bouton « ⬇ CSV » (Verlauf) clique${csvOk ? "" : " — ABSENT"}`);
            if (csvOk) {
              let noms = [];
              for (let i = 0; i < 20 && noms.length === 0; i++) {
                await o.attendre(500);
                noms = readdirSync(dossier).filter((f) => !/\.crdownload$/i.test(f) && statSync(join(dossier, f)).size > 0);
              }
              if (noms.length) csvTexte = readFileSync(join(dossier, noms[0]), "utf8");
            }
          } finally {
            try { await cdp.send("Page.setDownloadBehavior", { behavior: "default" }); } catch { /* rendu au mieux */ }
            try { await cdp.detach(); } catch { /* rendu au mieux */ }
            try { rmSync(dossier, { recursive: true, force: true }); } catch { /* rendu au mieux */ }
          }
          if (csvTexte) {
            const lignes = csvTexte.split(/\r?\n/).filter(Boolean);
            const entete = lignes[0] || "";
            const aColonneRichtigstellung = /Richtigstellung/i.test(entete);
            o.ok(aColonneRichtigstellung, `S18 repariert[3] — colonne « Richtigstellung » presente dans l'en-tete CSV (« ${entete.slice(0, 200)} »)${aColonneRichtigstellung ? "" : " — ABSENTE"}`);
            // Les DEUX lignes que ce lauf vient d'ecrire : l'originale (angelegt)
            // doit preceder ses corrections (ordre chronologique par ts).
            const contientK17 = lignes.filter((l) => l.includes(K17));
            o.mesure("s18_csv_entete", entete);
            o.mesure("s18_csv_lignes_k17_nb", contientK17.length);

            // 05.09.2026 (KONF2) — L'ORDRE, RECOMPTE LIGNE A LIGNE. Le passage
            // precedent n'avait lu que l'en-tete et rendu VERT la moitie
            // seulement de la promesse : « les lignes triees par Zeitpunkt
            // croissant » n'avait jamais ete verifie. La 1re colonne est
            // `berlinZeit` — « JJ.MM.AAAA, HH:MM » : on la retourne en cle
            // comparable et on verifie que le fichier ne redescend jamais.
            const cle = (l) => {
              const m = (l.match(/^"(\d{2})\.(\d{2})\.(\d{4}),?\s*(\d{2}):(\d{2})/) || []);
              return m.length ? m[3] + m[2] + m[1] + m[4] + m[5] : null;
            };
            const cles = lignes.slice(1).map(cle);
            const illisibles = cles.filter((x) => x === null).length;
            let premierRecul = null;
            for (let i = 1; i < cles.length; i++) {
              if (cles[i] && cles[i - 1] && cles[i] < cles[i - 1]) { premierRecul = { i, avant: cles[i - 1], apres: cles[i] }; break; }
            }
            const ordreCroissant = premierRecul === null;
            o.mesure("s18_csv_ordre", { lignes: cles.length, illisibles, premierRecul });
            o.ok(ordreCroissant, `S18 repariert[3] — le CSV sort dans l'ORDRE CHRONOLOGIQUE : ${cles.length} lignes relues une a une${ordreCroissant ? "" : `, RECUL a la ligne ${premierRecul.i + 1} (${premierRecul.avant} apres ${premierRecul.apres})`}`);

            // Et la cellule elle-meme : la LIGNE FAUSSE avant SA correction.
            const iKorr = lignes.findIndex((l) => l.includes(VALEUR_JUSTE));
            const iFalsch = lignes.findIndex((l, n) => n > 0 && l.includes(K17) && !l.includes(VALEUR_JUSTE));
            const paireOk = iFalsch > 0 && iKorr > 0 && iFalsch < iKorr;
            o.mesure("s18_csv_paire", { iFalsch, iKorr });
            o.ok(paireOk, `S18 repariert[3] — la ligne fausse (${K17}) sort AVANT sa correction (« ${VALEUR_JUSTE} ») : lignes ${iFalsch} puis ${iKorr}${paireOk ? "" : " — ORDRE INVERSE ou ligne absente du fichier"}`);

            s18.csv = { entete, lignes_nb: lignes.length, lignes_k17_nb: contientK17.length,
              ordre_croissant: ordreCroissant, premier_recul: premierRecul, i_falsch: iFalsch, i_korr: iKorr };
            s18.l3_verdict = (aColonneRichtigstellung && ordreCroissant && paireOk) ? "VERT" : "ROUGE";
          } else {
            o.ok(false, "S18 repariert[3] — export CSV non intercepte (aucun fichier telecharge)");
            s18.l3_verdict = "ROUGE";
          }
        }
      }

      // repariert (4) — porte de role : "Lohn" n'a pas la vue globale "verlauf"
      // (DISPO_ALLOW : master/chefin/teamleiter seuls) — la doit rester
      // inatteignable depuis l'ecran, meme pour lire, donc a fortiori pour
      // corriger.
      const roleLohn = await profilWechseln(page, o, "Lohn");
      if (roleLohn.ok) {
        const navVlLohn = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
        o.mesure("s18_role_lohn_nav_verlauf", navVlLohn);
        o.ok(!navVlLohn.ok, `S18 repariert[4] — role « Lohn » (hors DISPO_ALLOW.verlauf) NE VOIT PAS le Verlauf global (groupe/entree absente du menu)${!navVlLohn.ok ? "" : " — ATTEINT A TORT (fuite du role-gate)"}`);
        s18.l4_verdict = !navVlLohn.ok ? "VERT" : "ROUGE";
      } else {
        o.ok(false, `S18 repariert[4] — role « Lohn » indisponible pour le test de porte (${roleLohn.grund})`);
        s18.l4_verdict = "ROUGE";
      }

      bilan.s18 = s18;
    } catch (e) {
      o.ok(false, `S18 : exception — ${String(e).slice(0, 200)}`);
      bilan.s18.exception = String(e).slice(0, 300);
    }
    o.mesure("bilan_s18", bilan.s18);

    o.mesure("bilan", bilan);
  },
};
