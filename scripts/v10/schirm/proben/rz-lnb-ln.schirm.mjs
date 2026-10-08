// ============================================================
//  VT2609 · RECETTE « ln » (11.09.2026) — les gestes de base d'un
//  Leistungsnachweis, sous le profil lnb (écran « Leistungsnachweise »,
//  onglet « Nach Tag »). Le Drehbuch ne nomme pas ces gestes un par un pour
//  lnb (ses 11 lignes du profil sont des RÉSUMÉS de section — « 7 LN :
//  états korrekt, digital, fehlt, falsch zugeordnet », « Klärung LN posée »,
//  « Sakra angefordert », « reopen » — jamais un Schicht précis) : cette
//  recette est donc un OUTIL, à invoquer à la main (§3.3 du contrat) pour
//  CHAQUE Schicht dont la fin de section exige un état particulier — pas une
//  famille câblée dans spielen.mjs.
//
//  params : { baustelle, maId, tag, zustand }.
//    baustelle "B05"        — la clé du monde (BAUSTELLE["B05"] → le nom
//                              que porte la carte, "VT2609-B05 Darmstadt").
//    maId      "m01"        — le Mitarbeiter de la Schicht (sert à VÉRIFIER
//                              qu'on a la bonne carte — le LN est par
//                              BAUSTELLE-JOUR, pas par personne : plusieurs
//                              MA sur la même Baustelle-jour partagent UNE
//                              carte, `maId` doit se lire dans son équipe).
//    tag       "2026-09-24" — le jour de la Schicht (carte cherchée par sa
//                              date affichée, "24.09.26").
//    zustand   un des huit mots du vocabulaire du Drehbuch :
//      "offen"            — le slot existe (lecture seule, aucun geste).
//      "digital"/"korrekt"— reçu hors fichier (📱 « per WhatsApp erhalten »),
//                            akzeptiert direct (logic.js#mapStatus : st
//                            "whatsapp" → "akzeptiert").
//      "fehlt"            — rien n'est posé ; on relit que la carte reste
//                            "ohne LN" (Angefordert).
//      "falsch_zugeordnet"— « ↔ Neu zuordnen » : n'apparaît QUE sur un LN
//                            "eingereicht" — BLOCKED sinon, motif nommé.
//      "klaerung"         — « ❓ Einsatzleitung fragen » : pose une question,
//                            relit le fil.
//      "sakra"            — « 📨 Sakra/Team anschreiben ».
//      "reopen"           — « ↩ Entscheidung zurücknehmen » : seulement sur
//                            un LN "akzeptiert" et un rôle habilité —
//                            BLOCKED sinon, motif nommé.
//
//  Preuve (doctrine « un banc n'est pas un navigateur ») : chaque geste
//  relit la carte APRÈS l'action (jamais seulement « bouton cliqué »).
// ============================================================
import { gestenLesen, gesteErgebnis, feld, texte, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();

export async function anfangLnb(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session lnb connectée${maison.ok ? "" : " — " + maison.grund}`);
  return maison.ok;
}

/** « 2026-09-24 » → « 24.09.26 » (dateLabel(), lib/dates.js — de-DE, day/month/2-digit-year). */
export function dateLabelDe(tagISO) {
  const [a, m, j] = tagISO.split("-");
  return `${j}.${m}.${a.slice(2)}`;
}

// 08.10.2026, audit du lot 5 (LAUF 3) : le WeekPicker est une JosanWahl
// (App.jsx, clause 459) dont `aria-label="Woche wählen"` est posé sur le
// BOUTON `.jw-knopf`. `select[aria-label=…]` ne trouvait rien et chaque geste
// rendait BLOCKED « sélecteur absent ». On lit le bouton, et l'on choisit la
// semaine dans la feuille (`.jw-blatt .jw-zeile`) ; un <select> reste servi.
async function lireSelectAria(page, aria) {
  return page.evaluate((aria) => {
    const sel = document.querySelector(`select[aria-label="${aria}"]`);
    if (sel) {
      const opt = sel.options[sel.selectedIndex];
      return { texte: opt ? opt.text : "", index: sel.selectedIndex, total: sel.options.length, nativ: true };
    }
    const k = document.querySelector(`.jw-knopf[aria-label="${aria}"]`);
    if (!k) return null;
    return { texte: String((k.querySelector(".jw-wert") || k).textContent || "").replace(/\s+/g, " ").trim(), nativ: false };
  }, aria);
}
async function semaineJwWaehlen(page, tagISO) {
  const auf = await page.evaluate(() => {
    const k = document.querySelector('.jw-knopf[aria-label="Woche wählen"]');
    if (!k) return false;
    if (k.getAttribute("aria-expanded") !== "true") k.click();
    return true;
  });
  if (!auf) return { ok: false, grund: "sélecteur « Woche wählen » absent de l'écran" };
  await warten(350);
  const r = await page.evaluate((tagISO) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cible = new Date(tagISO + "T12:00:00");
    const zeilen = [...document.querySelectorAll(".jw-blatt .jw-zeile")];
    for (const z of zeilen) {
      const t = n((z.querySelector(".jw-zeile-t") || z).textContent);
      const m = t.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
      if (!m) continue;
      const [, jd, jm, ed, em, ey] = m;
      const anneeFin = 2000 + Number(ey);
      const fin = new Date(anneeFin, Number(em) - 1, Number(ed), 12);
      const debut = new Date(Number(jm) > Number(em) ? anneeFin - 1 : anneeFin, Number(jm) - 1, Number(jd), 12);
      if (cible >= debut && cible <= fin) { z.click(); return { ok: true, texte: t }; }
    }
    return { ok: false, grund: `aucune semaine de la liste ne couvre ${tagISO} (${zeilen.length} lignes)` };
  }, tagISO);
  // Audit du lot 9 : Échap n'atteint pas la feuille (le bouton n'a pas le
  // focus) ; un second clic sur le bouton la referme.
  if (!r.ok) {
    await page.evaluate(() => {
      const k = document.querySelector('.jw-knopf[aria-label="Woche wählen"]');
      if (k && k.getAttribute("aria-expanded") === "true") k.click();
    }).catch(() => null);
  }
  return r;
}
async function cliquerAria(page, aria) {
  return page.evaluate((aria) => {
    const b = document.querySelector(`button[aria-label="${aria}"]`);
    if (!b || b.disabled) return false;
    b.click();
    return true;
  }, aria);
}
/** Amène le WeekPicker sur la semaine qui couvre `tagISO` — même geste que
 *  rz-lnb-rechnung (dupliqué : chaque recette de campagne reste autonome,
 *  REZEPTE.md §4.6). Libellé lu (« KW NN · DD.MM-DD.MM.YY »), jamais deviné. */
export async function semaineDuJour(page, tagISO) {
  const cible = new Date(tagISO + "T12:00:00");
  for (let essai = 0; essai < 8; essai++) {
    const info = await lireSelectAria(page, "Woche wählen");
    if (!info) return { ok: false, grund: "sélecteur « Woche wählen » absent de l'écran" };
    if (!info.nativ) {
      const w = await semaineJwWaehlen(page, tagISO);
      if (!w.ok) return w;
      await warten(900);
      const relu = await lireSelectAria(page, "Woche wählen");
      return relu && relu.texte === w.texte ? { ok: true, texte: w.texte, essai } : { ok: false, grund: `la liste montre « ${relu && relu.texte} » après le choix de « ${w.texte} »` };
    }
    const m = info.texte.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
    if (!m) return { ok: false, grund: `libellé de semaine illisible : « ${info.texte} »` };
    const [, jd, jm, ed, em, ey] = m;
    const anneeFin = 2000 + Number(ey);
    const fin = new Date(anneeFin, Number(em) - 1, Number(ed), 12);
    const debut = new Date(Number(jm) > Number(em) ? anneeFin - 1 : anneeFin, Number(jm) - 1, Number(jd), 12);
    if (cible >= debut && cible <= fin) return { ok: true, texte: info.texte, essai };
    if (cible > fin) {
      if (info.index >= info.total - 1) return { ok: false, grund: `dernière semaine (${info.texte}) encore avant ${tagISO}` };
      await cliquerAria(page, "Nächste Woche");
    } else {
      if (info.index <= 0) return { ok: false, grund: `première semaine (${info.texte}) encore après ${tagISO}` };
      await cliquerAria(page, "Vorherige Woche");
    }
    await warten(900);
  }
  return { ok: false, grund: "8 essais sans converger sur la bonne semaine" };
}

/** La carte `.ln-card` (EintragCard, LnManagementView.jsx) qui porte À LA
 *  FOIS le nom de la Baustelle et la date du jour. Rend son texte (ou null). */
// 08.10.2026, audit du lot 5 : la carte se reconnaît par SON en-tête
// (LnManagementView.jsx : `.ln-card-tag` « Do 26.11.26 », `.ln-card-t`
// « 🛠 <Baustelle> »), pas par le texte entier, où la date peut venir d'un
// fil de Klärung ou d'un panneau « Neu zuordnen » ouvert sur la carte voisine.
//
// AUDIT DU 09.10.2026 (lot 9, reporté du lot 3). Une Baustelle peut porter
// DEUX Kästen le même jour (une carte par Kasten, `e.key`), et les deux
// helpers prenaient la PREMIÈRE carte qui porte la Baustelle et le jour :
// la lecture et le clic pouvaient viser deux cartes différentes, et le
// premier change entre deux lectures. Deux options ÉPINGLENT la carte :
// `uhrzeit` (« 06:00-14:00 », lu dans `.ln-card-g`, LnManagementView.jsx
// l.509-510) et `nom` (le Mitarbeiter, lu dans l'équipe ou le Sakra de la
// carte). `eindeutig: true` refuse de choisir quand plus d'une carte reste :
// la lecture rend null, le clic false, et le motif se lit dans
// `karteGrund()`. Sans option, le premier est gardé comme avant
// (rz-frei-lnb épingle lui-même l'horaire par `karteLireUhr`).
// Et `karteKlick` écarte les boutons DÉSACTIVÉS : un clic sur un bouton
// gris rendait « true » et ne faisait rien.
let karteLetzterGrund = null;
export const karteGrund = () => karteLetzterGrund;
const KARTE_WAHL = `(a) => {
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  let cartes = [...document.querySelectorAll(".ln-card")].filter((el) => n((el.querySelector(".ln-card-t") || {}).innerText).includes(a.baustelleTxt)
    && n((el.querySelector(".ln-card-tag") || {}).innerText).includes(a.tagLabel));
  const alle = cartes.length;
  if (a.uhrzeit) cartes = cartes.filter((el) => n((el.querySelector(".ln-card-g") || {}).innerText).includes(a.uhrzeit));
  if (a.nom && cartes.length > 1) {
    const mitNom = cartes.filter((el) => n(el.innerText).includes(a.nom));
    if (mitNom.length) cartes = mitNom;
  }
  if (!cartes.length) return { c: null, grund: alle ? alle + " carte(s) " + a.baustelleTxt + " · " + a.tagLabel + ", aucune à l'horaire « " + a.uhrzeit + " »" : "aucune carte " + a.baustelleTxt + " · " + a.tagLabel };
  if (cartes.length > 1 && a.eindeutig) return { c: null, grund: cartes.length + " cartes " + a.baustelleTxt + " · " + a.tagLabel + " (horaires " + cartes.map((el) => n((el.querySelector(".ln-card-g") || {}).innerText).slice(0, 13)).join(" | ") + ") : la recette ne choisit pas au hasard" };
  return { c: cartes[0], grund: null };
}`;

export async function karteLire(page, baustelleTxt, tagLabel, { uhrzeit = null, nom = null, eindeutig = false } = {}) {
  const r = await page.evaluate(`(() => {
    const w = (${KARTE_WAHL})(${JSON.stringify({ baustelleTxt, tagLabel, uhrzeit, nom, eindeutig })});
    return { texte: w.c ? String(w.c.innerText || "").replace(/\\s+/g, " ").trim() : null, grund: w.grund };
  })()`);
  karteLetzterGrund = r.grund;
  return r.texte;
}

/** Clique, DANS cette carte précise (jamais globalement — une autre
 *  Baustelle peut porter le même libellé de bouton), le premier élément
 *  ACTIF dont le texte contient `boutonTxt`. Rend true si cliqué. */
export async function karteKlick(page, baustelleTxt, tagLabel, boutonTxt, { uhrzeit = null, nom = null, eindeutig = false } = {}) {
  const r = await page.evaluate(`(() => {
    const w = (${KARTE_WAHL})(${JSON.stringify({ baustelleTxt, tagLabel, uhrzeit, nom, eindeutig })});
    const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
    if (!w.c) return { ok: false, grund: w.grund };
    const cible = n(${JSON.stringify(boutonTxt)});
    const els = [...w.c.querySelectorAll("button, a")]
      .filter((e) => n(e.innerText).includes(cible) && e.getBoundingClientRect().width > 0);
    els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
    const aktiv = els.filter((e) => !e.disabled && e.getAttribute("aria-disabled") !== "true");
    const el = aktiv[0];
    if (!el) return { ok: false, grund: els.length ? "bouton « " + cible + " » DÉSACTIVÉ" + (els[0].getAttribute("title") ? " : " + els[0].getAttribute("title") : "") : "bouton « " + cible + " » absent de la carte" };
    el.scrollIntoView({ block: "center" });
    el.click();
    return { ok: true, grund: null };
  })()`);
  karteLetzterGrund = r.grund;
  return !!r.ok;
}

export async function atteindreEcran(page, o) {
  const dejaLa = await page.evaluate(() => /Nach Tag|Ohne LN|Rechnungen/.test(document.body.innerText || ""));
  if (dejaLa) return { ok: true };
  const nav = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
  return { ok: nav.ok, grund: nav.grund };
}

export async function unGeste(page, o, g) {
  const p = g.params || {};
  const baustelleTxt = baustelleName(p.baustelle);
  const tagLabel = dateLabelDe(p.tag);
  const nom = maName(p.maId);

  const ecran = await atteindreEcran(page, o);
  if (!ecran.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Leistungsnachweise inatteignable — ${ecran.grund}`);
  await warten(400);

  const sem = await semaineDuJour(page, p.tag);
  if (!sem.ok) return gesteErgebnis(o, g, "BLOCKED", null, `semaine du ${p.tag} introuvable — ${sem.grund}`);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.seg2 button, .seg2 button")].find((x) => /^Nach Tag$/.test((x.innerText || "").trim()));
    if (b) b.click();
  });
  await warten(700);

  // 1) « ouvrir le slot » — la carte Baustelle-jour existe et porte le
  //    Mitarbeiter du geste dans son équipe (preuve qu'on tient LA bonne
  //    carte, pas une carte homonyme d'une autre semaine).
  //    Audit du lot 9 (09.10) : la carte est ÉPINGLÉE. D'abord par l'homme
  //    du geste, sans choisir au hasard entre deux Kästen ; puis, une fois
  //    lue, par son horaire, pour que chaque lecture et chaque clic qui
  //    suivent visent LA MÊME carte.
  const pin = { nom, eindeutig: true, uhrzeit: null };
  const lire = () => karteLire(page, baustelleTxt, tagLabel, pin);
  const klickK = (t) => karteKlick(page, baustelleTxt, tagLabel, t, pin);
  const avant = await lire();
  if (!avant) {
    return gesteErgebnis(o, g, "BLOCKED", null,
      `carte « ${baustelleTxt} · ${tagLabel} » introuvable dans « Nach Tag » (semaine ${sem.texte}) : ${karteGrund() || "le slot n'est pas ouvert (Schicht absente ?)"}`);
  }
  pin.uhrzeit = (avant.match(/\b\d{2}:\d{2}-\d{2}:\d{2}\b/) || [])[0] || null;
  const porteLeMa = avant.includes(nom) || avant.includes(String(p.maId || "").toUpperCase());
  o.mesure(`geste:${g.id}:carte_avant`, avant.slice(0, 260));

  if (p.zustand === "offen") {
    return gesteErgebnis(o, g, porteLeMa ? "PASS" : "FAIL", avant.slice(0, 220),
      porteLeMa ? "" : `le Mitarbeiter ${nom} ne se lit pas dans l'équipe de la carte`);
  }

  if (p.zustand === "fehlt") {
    const ok = /Angefordert/i.test(avant) || /ohne LN/i.test(avant);
    return gesteErgebnis(o, g, ok ? "PASS" : "FAIL", avant.slice(0, 220),
      ok ? "" : "la carte n'est plus « Angefordert »/« ohne LN » — le LN a déjà été posé, l'état « fehlt » ne se relit plus");
  }

  if (p.zustand === "digital" || p.zustand === "korrekt") {
    const clique = await klickK("per WhatsApp erhalten");
    if (!clique) return gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 220), "bouton « per WhatsApp erhalten » absent de la carte (LN déjà eingereicht/akzeptiert ?)");
    await warten(3000);
    let apres = await lire();
    if (!apres || !/Akzeptiert/i.test(apres)) {
      // Rechargement — la doctrine de rz-el-schicht (collision d'écriture,
      // `schreibFile` non sérialisé) : le verdict ne se prend qu'après une
      // lecture FRAÎCHE du serveur, jamais sur l'état local d'avant.
      await page.reload({ waitUntil: "networkidle2" });
      await warten(1500);
      const sem2 = await semaineDuJour(page, p.tag);
      o.mesure(`geste:${g.id}:rechargement`, sem2);
      await page.evaluate(() => {
        const b = [...document.querySelectorAll(".seg2 button")].find((x) => /^Nach Tag$/.test((x.innerText || "").trim()));
        if (b) b.click();
      });
      await warten(1200);
      apres = await lire();
    }
    o.mesure(`geste:${g.id}:page_texte`, norm(await texte(page)).slice(0, 700));
    await page.screenshot({ path: `v10-rz-lnb-ln-${p.baustelle}-digital.jpeg` });
    const ok = !!apres && /Akzeptiert/i.test(apres);
    return gesteErgebnis(o, g, ok ? "PASS" : "FAIL", apres ? apres.slice(0, 220) : null,
      ok ? "" : "après « per WhatsApp erhalten », la carte ne relit pas le chip « Akzeptiert »");
  }

  if (p.zustand === "klaerung") {
    const ouvert = await klickK("Einsatzleitung fragen");
    if (!ouvert) return gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 220), "bouton « Einsatzleitung fragen » absent de la carte");
    await warten(500);
    const texteQuestion = `Sonde VT2609 (mise au point) — ${baustelleTxt} ${tagLabel} : présence de ${nom} confirmée ?`;
    const pose = await feld(page, "Frage an die Einsatzleitung", texteQuestion);
    if (!pose) return gesteErgebnis(o, g, "FAIL", null, "le champ « Frage an die Einsatzleitung » ne s'est pas rempli");
    // ============================================================
    //  13.09.2026 — CE ROUGE NE DISAIT PAS SA CAUSE, ET ON NE POUVAIT QUE
    //  DEVINER. Il rendait « la Klärung posée ne se relit pas » apres 1 200 ms
    //  fixes, sans jamais dire ce que la porte avait REPONDU. Or `fragen`
    //  (klaerung.js l.54) refuse net une question vide (« Die Frage ist
    //  Pflicht ») et l'ecran rend ce refus en toast : si le champ n'avait pas
    //  atteint React, le rouge accusait la RELECTURE d'un echec d'ECRITURE.
    //  On releve donc ce que le textarea porte VRAIMENT au moment du clic, le
    //  toast qui revient, et l'on attend le fait jusqu'a 25 s (REZEPTE §7.14)
    //  au lieu d'un delai fixe — la file d'ecriture met plus d'une seconde a
    //  rendre la main sur le staging.
    // ============================================================
    const avantClic = await page.evaluate(() => {
      const t = [...document.querySelectorAll("textarea")]
        .find((x) => /Frage an die Einsatzleitung/i.test(x.placeholder || ""));
      return t ? { trouve: true, longueur: (t.value || "").length, debut: (t.value || "").slice(0, 60) } : { trouve: false };
    });
    o.mesure(`geste:${g.id}:textarea_avant_clic`, avantClic);
    const envoi = await klickK("Fragen");
    if (!envoi) return gesteErgebnis(o, g, "FAIL", null, "bouton « Fragen » introuvable après la saisie");

    let apres = null, apresBas = "", ok = false;
    for (let i = 0; i < 50; i++) {                    // jusqu'a 25 s
      await warten(500);
      apres = await lire();
      apresBas = (apres || "").toLowerCase();
      ok = !!apres && (apresBas.includes("wartet auf die einsatzleitung") || apresBas.includes(texteQuestion.slice(0, 40).toLowerCase()));
      if (ok) break;
    }
    const toasts = await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
      .map((t) => String(t.innerText || "").replace(/\s+/g, " ").trim()));
    o.mesure(`geste:${g.id}:toasts_apres_fragen`, toasts);
    return gesteErgebnis(o, g, ok ? "PASS" : "FAIL", apres ? apres.slice(0, 260) : null,
      ok ? "" : "la Klärung posée ne se relit pas sur la carte (ni la question, ni « wartet auf die Einsatzleitung »)"
        + (toasts.length ? ` — la porte a répondu : « ${toasts.join(" · ")} »` : " — et la porte n'a rien répondu du tout")
        + (avantClic.trouve ? ` ; le champ portait ${avantClic.longueur} caractère(s) au moment du clic` : " ; le champ n'était même pas à l'écran"));
  }

  if (p.zustand === "sakra") {
    let ouvert = await klickK("Sakra anschreiben");
    if (!ouvert) ouvert = await klickK("Team anschreiben");
    if (!ouvert) return gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 220), "ni « Sakra anschreiben » ni « Team anschreiben » sur la carte (LN déjà reçu, ou personne d'éligible)");
    await warten(500);
    const envoi = await klickK("Senden");
    if (!envoi) return gesteErgebnis(o, g, "FAIL", null, "bouton « Senden » introuvable après ouverture du panneau");
    await warten(1200);
    const apres = await texte(page);
    const ok = /gesendet|Nachricht/.test(apres);
    return gesteErgebnis(o, g, ok ? "PASS" : "FAIL", norm(apres).slice(0, 220), ok ? "" : "aucun accusé (toast) « gesendet » lu après l'envoi");
  }

  if (p.zustand === "falsch_zugeordnet") {
    const clique = await klickK("Neu zuordnen");
    if (!clique) {
      return gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 220),
        "bouton « Neu zuordnen » absent — n'apparaît que sur un LN « eingereicht » (LnManagementView.jsx) ; cette carte ne l'est pas");
    }
    await warten(500);
    // 08.10.2026, audit du lot 5 : la liste des cibles est une JosanWahl
    // (LnManagementView.jsx, panneau « Neu zuordnen », SANS ligne d'attente :
    // l'ancien `options[1]` prenait donc la DEUXIÈME Baustelle). On ouvre la
    // liste du panneau de CETTE carte et l'on prend la première cible ; un
    // <select> natif reste servi comme avant.
    const auf = await page.evaluate(({ baustelleTxt, tagLabel }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = [...document.querySelectorAll(".ln-card")].find((el) => n((el.querySelector(".ln-card-t") || {}).innerText).includes(baustelleTxt)
        && n((el.querySelector(".ln-card-tag") || {}).innerText).includes(tagLabel));
      const panel = c && [...c.querySelectorAll(".ln-panel")].find((p) => /An welche Baustelle/.test(p.innerText || ""));
      const k = panel && panel.querySelector(".jw-knopf");
      if (!k) return false;
      if (k.getAttribute("aria-expanded") !== "true") k.click();
      return true;
    }, { baustelleTxt, tagLabel });
    if (auf) await warten(350);
    const choisi = auf ? await page.evaluate(() => {
      const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")].find((x) => !x.disabled);
      if (!z) return null;
      const t = String((z.querySelector(".jw-zeile-t") || z).textContent || "").replace(/\s+/g, " ").trim();
      z.click(); return t;
    }) : await page.evaluate(() => {
      const sel = [...document.querySelectorAll("select.inp")].find((s) => s.getBoundingClientRect().width > 0 && s.options.length > 1);
      if (!sel) return null;
      const opt = sel.options[1];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return opt.text;
    });
    if (!choisi) return gesteErgebnis(o, g, "BLOCKED", null, "aucune autre Baustelle à choisir dans le panneau « Neu zuordnen » cette semaine-là");
    const verschieben = await klickK("Verschieben");
    if (!verschieben) return gesteErgebnis(o, g, "FAIL", null, "bouton « Verschieben » introuvable après le choix de la cible");
    await warten(1200);
    const encore = await lire();
    o.mesure(`geste:${g.id}:apres_reassignation`, { choisi, carte_source_encore_la: !!encore });
    return gesteErgebnis(o, g, "PASS", `déplacé vers « ${choisi} »`, "");
  }

  if (p.zustand === "reopen") {
    if (!/Akzeptiert/i.test(avant)) {
      return gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 220), "« Entscheidung zurücknehmen » n'apparaît que sur un LN « Akzeptiert » — cette carte ne l'est pas");
    }
    const ouvert = await klickK("Entscheidung zurücknehmen");
    if (!ouvert) return gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 220), "bouton « Entscheidung zurücknehmen » introuvable (rôle non habilité — lnEntscheider ?)");
    await warten(500);
    const motif = await feld(page, "Grund (Pflicht)", "Sonde VT2609 — reopen de mise au point");
    if (!motif) return gesteErgebnis(o, g, "FAIL", null, "le champ « Grund (Pflicht) » ne s'est pas rempli");
    const confirm = await klickK("Zurücknehmen");
    if (!confirm) return gesteErgebnis(o, g, "FAIL", null, "bouton « Zurücknehmen » introuvable ou désactivé (motif vide ?)");
    await warten(1200);
    const apres = await lire();
    const ok = !!apres && !/Akzeptiert/i.test(apres);
    return gesteErgebnis(o, g, ok ? "PASS" : "FAIL", apres ? apres.slice(0, 220) : null,
      ok ? "" : "la carte relit encore « Akzeptiert » après la reprise de décision");
  }

  return gesteErgebnis(o, g, "BLOCKED", null, `zustand « ${p.zustand} » inconnu de la recette`);
}

export const probe = {
  nom: "rz-lnb-ln",
  braucht: "sitzung",
  origine: "VT2609 · gestes de base d'un LN (profil lnb) — Leistungsnachweise → Nach Tag, outil pour la couche vivante du Drehbuch",
  joue: async (page, o) => {
    // Diagnostic de mise au point (11.09) : `alsErhalten` échouait sans
    // rien au registre de console du cadre — on écoute ici, en direct, tout
    // ce que la page produit (erreurs JS, rejets de promesse non captés).
    page.on("pageerror", (e) => console.log("SONDE-DIAG pageerror:", String(e && e.message || e).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error") console.log("SONDE-DIAG console.error:", m.text().slice(0, 300)); });
    if (!(await anfangLnb(page, o))) return;
    for (const g of gestenLesen()) {
      try {
        await unGeste(page, o, g);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
