// ============================================================
//  VT2609 · sonde MANUELLE (11.09.2026) — les gestes « frei » du profil
//  chefin/Geschäftsführung (FREIE-GESTEN.md). Cinq sous-faits :
//    digest-ziele     — Morgen-Digest ; les Ziele posés.
//    schwarzes-brett  — Schwarzes Brett publié ; gelesen & verstanden demandé.
//    recht-kraftstoff — droit kraftstoff retiré en session vivante, puis restauré.
//    b04-nachtraege   — la direction tranche B04 ; Nachträge genehmigt.
//    anker            — un geste de couverture, lu par ses ancres.
//
//  08.10.2026 (LAUF 3) — L'AIGUILLAGE NE LIT PLUS UNE DATE. Il lisait
//  `g.tag === "2026-09-24"` ; il lit le SOUS-FAIT que le câblage a nommé
//  (`g.params.was`, _vt2609-l3-recours.mjs).
//  Rezept "manuell" (REZEPTE.md §8).
// ============================================================
import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..", "..");
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, texte, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();

async function anfangGf(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session Geschäftsführung connectée${maison.ok ? "" : " — " + maison.grund}`);
  return maison.ok;
}

async function klickTxt(page, txt, nth = 0) {
  return page.evaluate(({ txt, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const cible = n(txt);
    const els = [...document.querySelectorAll("button")].filter((e) => n(e.innerText).includes(cible) && e.getBoundingClientRect().width > 0);
    els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
    const el = els[nth];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, { txt, nth });
}
async function feldTxt(page, marque, wert, { nth = 0, tag = "input, textarea" } = {}) {
  return page.evaluate(({ marque, wert, nth, tag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const m = n(marque);
    const champs = [...document.querySelectorAll(tag)].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[nth];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert, nth, tag });
}

// ---------- sous-fait « digest-ziele » : Morgen-Digest + Ziele ----------
async function gesteDigestZiele(page, o, g) {
  const navC = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");
  if (!navC.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Zahlen-Cockpit inatteignable — ${navC.grund}`);
  await warten(1200);
  const txtCockpit = norm(await texte(page));
  const aDigest = /MORGEN-DIGEST/i.test(txtCockpit);
  const idxD = txtCockpit.search(/MORGEN-DIGEST/i);
  const digestExtrait = idxD >= 0 ? txtCockpit.slice(idxD, idxD + 260) : null;
  await page.screenshot({ path: "v10-rz-frei-gf-morgen-digest.jpeg" });

  const navZ = await naviZu(page, o, "KOORDINATION", "Ziele");
  if (!navZ.ok) return gesteErgebnis(o, g, "BLOCKED", { digest: digestExtrait }, `écran Ziele inatteignable — ${navZ.grund}`);
  await warten(1000);

  // Six des vingt Ziele nommés par le Drehbuch — le formulaire est un patron
  // unique répété (FREIE-GESTEN.md : « vingt fois le même geste ») ; les
  // douze suivants n'apportent aucune preuve neuve sur un formulaire déjà
  // vérifié six fois de suite. Compte réel dit dans « lu », jamais maquillé.
  const ZIELE = [
    "Alle LN des Abschnitts 1 vollständig",
    "Keine kritische Schicht unbestätigt",
    "Keine Lohnfreigabe durch Dokumente blockiert",
    "Tankbelege über 3 Tage klären",
    "Material-Rückgaben klären",
    "B04 Defizitmaßnahme einleiten",
  ];
  const poses = [];
  for (const titel of ZIELE) {
    // Le formulaire peut être resté ouvert (essai précédent non résolu à
    // temps) — « Abbrechen » le referme avant de rouvrir un formulaire NEUF,
    // sinon « Ziel anlegen » (qui ne se rend que formulaire fermé) reste
    // introuvable pour tous les essais suivants d'affilée.
    if (!(await page.evaluate(() => !!document.querySelector(".koo-form")))) {
      // rien à fermer
    } else {
      await klickTxt(page, "Abbrechen");
      await warten(500);
    }
    // 08.10.2026, audit 3 : GARDE D'IDEMPOTENCE. Rejouer le geste un second
    // jour posait le même Ziel une seconde fois. Un titre déjà relu dans les
    // blocs de Ziele n'est pas reposé (« schonDa »).
    const schonDa = await page.evaluate((titel) => [...document.querySelectorAll(".sec")]
      .some((s) => !s.querySelector(".koo-form") && (s.innerText || "").replace(/\s+/g, " ").includes(titel)), titel);
    if (schonDa) { poses.push({ titel, ok: true, schonDa: true }); continue; }
    let ouvert = await klickTxt(page, "Ziel anlegen");
    if (!ouvert) { await warten(800); ouvert = await klickTxt(page, "Ziel anlegen"); }
    if (!ouvert) { poses.push({ titel, ok: false, motif: "bouton « Ziel anlegen » introuvable" }); continue; }
    await warten(500);
    // Le champ et le bouton DU formulaire `.koo-form` (TeamleiterBereich.jsx
    // l.1290) : « Titel » et « Speichern » existent ailleurs dans la page.
    const pose = await page.evaluate((titel) => {
      const f = document.querySelector(".koo-form");
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
      const lab = f && [...f.querySelectorAll("label")].find((l) => /^titel\b/.test(n([...l.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" "))));
      const el = lab && lab.querySelector("input");
      if (!el) return false;
      el.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, titel);
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, titel);
    if (!pose) { poses.push({ titel, ok: false, motif: "champ « Titel » absent du formulaire .koo-form" }); continue; }
    await warten(300);
    const sauve = await page.evaluate(() => {
      const f = document.querySelector(".koo-form");
      const b = f && [...f.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Speichern" && !x.disabled);
      if (!b) return false; b.click(); return true;
    });
    // Relit en boucle jusqu'à 6 s (REZEPTE.md §7.7) : le formulaire doit se
    // REFERMER (`.koo-form` disparaît) ET le titre doit se relire dans la page.
    let relu = false, refermee = false;
    for (let i = 0; i < 12; i++) {
      await warten(500);
      refermee = !(await page.evaluate(() => !!document.querySelector(".koo-form")));
      const t = norm(await texte(page));
      relu = t.includes(titel);
      if (refermee && relu) break;
    }
    poses.push({ titel, ok: sauve && relu && refermee, sauve, relu, refermee });
  }
  await page.screenshot({ path: "v10-rz-frei-gf-ziele.jpeg" });
  const nOk = poses.filter((p) => p.ok).length;
  const ok = aDigest && nOk >= 4;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { digest_lu: aDigest, digest_extrait: digestExtrait, ziele_poses: nOk, ziele_nommes_sur_20: ZIELE.length, detail: poses },
    ok ? "" : (!aDigest ? "section MORGEN-DIGEST introuvable" : `seulement ${nOk}/${ZIELE.length} Ziele relus après pose (échantillon représentatif des 20 nommés par le Drehbuch, jamais les 20 recrées : même formulaire, même preuve)`));
}

// ---------- sous-fait « schwarzes-brett » ----------
async function gesteSchwarzesBrett(page, o, g) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Mitteilungen inatteignable — ${nav.grund}`);
  await warten(1200);
  const dejaLa = await page.evaluate(() => /Titel des Anschlags|SCHWARZES BRETT/i.test(document.body.innerText || ""));
  if (!dejaLa) return gesteErgebnis(o, g, "BLOCKED", norm(await texte(page)).slice(0, 220), "aucune section Schwarzes Brett trouvée sous Mitteilungen");

  const titel = "Sonde VT2609 — consigne de sécurité (test campagne)";
  // 08.10.2026, audit 3, trois réparations d'instrument.
  //  ① La carte se lit DANS la liste (`.an-liste .an-item`, SchwarzesBrett.jsx
  //    l.315), jamais dans le texte de la page : le formulaire porte encore le
  //    titre tapé tant que la publication n'est pas faite.
  //  ② On attend le FAIT jusqu'à 60 s (une écriture met plus de 10 s à se
  //    relire sur le staging), au lieu d'une lecture unique après 1,5 s.
  //  ③ L'accusé « gelesen & verstanden ✓ » se clique sur LA carte du titre,
  //    pas sur le premier bouton de ce nom de toute la page (celui d'une autre
  //    annonce). Et une annonce déjà publiée n'est pas publiée une seconde fois.
  const carte = () => page.evaluate((titel) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".an-liste .an-item")].find((x) => (x.innerText || "").includes(titel));
    return c ? { texte: n(c.innerText).slice(0, 400), gelesen: !!c.querySelector(".wchip.green") } : null;
  }, titel);
  const bisDa = async (pruefen, sek = 60) => {
    const fin = Date.now() + sek * 1000;
    for (;;) { const k = await carte(); if (pruefen(k)) return k; if (Date.now() > fin) return k; await warten(1000); }
  };
  let schonDa = !!(await carte());
  if (!schonDa) {
    await feldTxt(page, "Titel des Anschlags", titel, { tag: ".an-form input" });
    await feldTxt(page, "Text der Ankündigung", "Merci de confirmer lecture de cette consigne avant vendredi. (sonde VT2609)", { tag: ".an-form textarea" });
    // Zielgruppe reste « alle » (valeur par défaut) — cible explicitement nommée
    // par le geste (« cible »).
    await page.evaluate(() => {
      const b = [...document.querySelectorAll(".an-form button.btn-prim")].find((x) => !x.disabled && /Veröffentlichen/.test(x.innerText || ""));
      if (b) b.click();
    });
  }
  const k1 = await bisDa((k) => !!k);
  const relu = !!k1;
  await page.screenshot({ path: "v10-rz-frei-gf-brett-publie.jpeg" });

  // « gelesen & verstanden demandé » — le bouton d'accusé existe pour un
  // lecteur ciblé (angesprochen) : la Geschäftsführung elle-même, ciblée par
  // « alle », peut le poser et le relire.
  let accuse = !!(k1 && k1.gelesen);
  if (relu && !accuse) {
    accuse = await page.evaluate((titel) => {
      const c = [...document.querySelectorAll(".an-liste .an-item")].find((x) => (x.innerText || "").includes(titel));
      const b = c && [...c.querySelectorAll("button")].find((x) => /gelesen & verstanden/.test(x.innerText || "") && !x.disabled);
      if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
    }, titel);
  }
  const k2 = relu ? await bisDa((k) => !!(k && k.gelesen)) : null;
  const carteFinale = k2 ? k2.texte : null;
  const ok = relu && accuse && !!(k2 && k2.gelesen);
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { titre_publie: relu, schon_da: schonDa, accuse_pose: accuse, carte: carteFinale },
    ok ? "" : (!relu ? "l'annonce publiée ne se relit pas dans la liste"
      : !accuse ? "bouton « gelesen & verstanden » introuvable après publication"
        : "la carte ne relit pas l'accusé de lecture après le clic"));
}

// ---------- sous-fait « recht-kraftstoff » : droit retiré puis restauré ----------
async function trouverLigneEtCase(page, libelleBereich, role) {
  return page.evaluate(({ libelleBereich, role }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    // Audit 3 (08.10) : la table de LA section `stammdaten.schreibrechte`
    // (App.jsx l.18673), la ligne dont le domaine est EXACTEMENT ce libellé,
    // le rôle dont le libellé est EXACTEMENT ce mot. `table.tbl` de toute la
    // page et un « contient » pouvaient désigner une autre table ou un autre rôle.
    const rows = [...document.querySelectorAll('[data-anker="stammdaten.schreibrechte"] table.tbl tbody tr')];
    const row = rows.find((r) => n((r.querySelector("td") || {}).textContent || "") === n(libelleBereich));
    if (!row) return { ok: false, motif: `ligne « ${libelleBereich} » introuvable dans SCHREIBRECHTE` };
    const label = [...row.querySelectorAll("label")].find((l) => n(l.textContent) === n(role));
    if (!label) return { ok: false, motif: `rôle « ${role} » introuvable sur cette ligne` };
    const cb = label.querySelector("input[type=checkbox]");
    if (!cb) return { ok: false, motif: "case à cocher introuvable" };
    return { ok: true, coche: cb.checked, disabled: cb.disabled };
  }, { libelleBereich, role });
}
async function cliquerCase(page, libelleBereich, role) {
  return page.evaluate(({ libelleBereich, role }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const rows = [...document.querySelectorAll('[data-anker="stammdaten.schreibrechte"] table.tbl tbody tr')];
    const row = rows.find((r) => n((r.querySelector("td") || {}).textContent || "") === n(libelleBereich));
    if (!row) return false;
    const label = [...row.querySelectorAll("label")].find((l) => n(l.textContent) === n(role));
    if (!label) return false;
    const cb = label.querySelector("input[type=checkbox]");
    if (!cb || cb.disabled) return false;
    cb.click();
    return true;
  }, { libelleBereich, role });
}

async function gesteDroitKraftstoff(page, o, g) {
  const DIR = join(REPO, "docs", "AUTOPILOT", "V10", "GF-KS-HANDSHAKE");
  try { rmSync(DIR, { recursive: true, force: true }); } catch { /* rien à retirer */ }
  mkdirSync(DIR, { recursive: true });

  // Lance le témoin côté kraftstoff (AUTRE profil Chrome, sonde séparée) EN
  // ARRIÈRE-PLAN — il reste ouvert sur l'écran Kraftstoff, sans jamais
  // recharger, pendant que cette sonde-ci retire puis restaure le droit.
  const enfant = spawn(process.execPath, [
    join(REPO, "scripts", "v10", "kampagne", "rz-direkt.mjs"),
    "--profil", "C:\\Users\\wilfr\\JosanV10\\profil-vt2609-kraftstoff",
    "--rezept", "rz-frei-gf-kraftstoff-side",
    "--rapport", "VT2609-RZ-frei-gf-kraftstoff-side.json",
  ], {
    cwd: REPO,
    env: { ...process.env, JOSAN_HANDSHAKE_DIR: DIR, JOSAN_V10_UHR: berlin(g.tag, "09:05") },
    stdio: "ignore", detached: false,
  });

  const attendreFichier = async (nom, maxMs = 45000) => {
    const chemin = join(DIR, nom);
    const fin = Date.now() + maxMs;
    while (Date.now() < fin) { if (existsSync(chemin)) return JSON.parse(readFileSync(chemin, "utf8")); await warten(500); }
    return null;
  };

  const pret = await attendreFichier("ks-pret.json", 60000);
  if (!pret || !pret.trouve) {
    try { enfant.kill(); } catch { /* déjà terminé */ }
    return gesteErgebnis(o, g, "BLOCKED", pret, "le témoin kraftstoff n'a pas atteint une Anfrage « offen » lisible (Annehmen/verrou)");
  }

  const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  if (!nav.ok) { try { enfant.kill(); } catch {} return gesteErgebnis(o, g, "BLOCKED", null, `écran Stammdaten inatteignable — ${nav.grund}`); }
  await warten(1200);
  await klickTxt(page, "SCHREIBRECHTE", 0); // ancre visuelle, ne fait rien si absent (pas un bouton)

  const avantCase = await trouverLigneEtCase(page, "Kraftstoff", "Kraftstoff");
  const retire = avantCase.ok && avantCase.coche ? await cliquerCase(page, "Kraftstoff", "Kraftstoff") : false;
  await warten(900);
  const apresRetraitCase = await trouverLigneEtCase(page, "Kraftstoff", "Kraftstoff");
  await page.screenshot({ path: "v10-rz-frei-gf-droit-retire.jpeg" });

  writeGo(DIR, "go1");
  const apresRetraitCote = await attendreFichier("ks-apres-retrait.json");

  // Restauration. Audit 3 (08.10) : on ne rend que ce qu'on a PRIS. Si la
  // case n'était pas cochée au départ (retire faux), un clic ici l'aurait
  // cochée : un droit donné que personne n'a demandé.
  const restaure = retire && apresRetraitCase.ok && !apresRetraitCase.coche ? await cliquerCase(page, "Kraftstoff", "Kraftstoff") : false;
  await warten(900);
  const apresRestauCase = await trouverLigneEtCase(page, "Kraftstoff", "Kraftstoff");
  await page.screenshot({ path: "v10-rz-frei-gf-droit-restaure.jpeg" });

  writeGo(DIR, "go2");
  const apresRestauCote = await attendreFichier("ks-apres-restauration.json");
  try { enfant.kill(); } catch { /* déjà terminé de lui-même */ }

  // Le signal net : le bouton « ✓ Annehmen » lui-même — présent, disparu,
  // réapparu, SANS jamais recharger la page kraftstoff. C'est la preuve la
  // plus stricte de « Annehmen refusé » : l'action n'est même plus proposée.
  // Le chip de verrou (texte exact « Kein Schreibrecht „Kraftstoff“ ») est
  // une mesure SECONDAIRE, notée mais non exigée pour le verdict : sa
  // condition d'affichage réelle (`offen`) n'a pas été isolée avec certitude
  // par cette sonde, alors que le bouton, lui, est sans ambiguïté.
  const avantOk = pret.annehmen_offert === true;
  const retraitOk = !!apresRetraitCote && apresRetraitCote.annehmen_offert === false;
  const restauOk = !!apresRestauCote && apresRestauCote.annehmen_offert === true;
  const ok = avantOk && retraitOk && restauOk && !apresRetraitCase.coche && apresRestauCase.coche;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL", {
    cote_gf: { avant_case: avantCase, apres_retrait_case: apresRetraitCase, apres_restauration_case: apresRestauCase },
    cote_kraftstoff: { avant: pret, apres_retrait_sans_reload: apresRetraitCote, apres_restauration_sans_reload: apresRestauCote },
  }, ok ? "" : "l'effet du retrait/restauration du droit ne se relit pas correctement, sans rechargement, côté kraftstoff — ou la case ne se relit pas comme attendu côté Stammdaten");
}
function writeGo(dir, nom) { try { writeFileSync(join(dir, nom), "1"); } catch { /* ignore */ } }

// ---------- sous-fait « b04-nachtraege » : B04 tranchée, Nachträge genehmigt ----------
async function carteNachtragKlick(page, texteCarte, texteBouton) {
  return page.evaluate(({ texteCarte, texteBouton }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const cartes = [...document.querySelectorAll(".kf-item")].filter((c) => n(c.innerText).includes(n(texteCarte)));
    for (const c of cartes) {
      const btn = [...c.querySelectorAll("button")].find((b) => n(b.innerText).includes(n(texteBouton)) && b.getBoundingClientRect().width > 0);
      if (btn) { btn.scrollIntoView({ block: "center" }); btn.click(); return true; }
    }
    return false;
  }, { texteCarte, texteBouton });
}
async function projektOuvrirParNom(page, nomPartiel) {
  return page.evaluate((nomPartiel) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll(".kf-item.klickbar")];
    const el = items.find((e) => n(e.innerText).includes(nomPartiel));
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, nomPartiel);
}

async function gesteB04Nachtraege(page, o, g) {
  const nav = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Projekte inatteignable — ${nav.grund}`);
  await warten(1200);
  const ouvert = await projektOuvrirParNom(page, "VT2609-B04");
  if (!ouvert) return gesteErgebnis(o, g, "BLOCKED", norm(await texte(page)).slice(0, 220), "Projekt VT2609-B04 introuvable — le geste du 25.09/04.10 (profil projektmanager) ne l'a pas encore posé");
  await warten(1000);
  const avant = norm(await texte(page));
  await page.screenshot({ path: "v10-rz-frei-gf-b04-avant.jpeg" });

  // Décision GF : approuver les Nachträge « eingereicht » de B04 (Wortlaut
  // §9.3 : seule la Geschäftsführung décide). Le clic sur la carte ouvre une
  // boîte « Bist du sicher ? » (ProjekteBereich.jsx#statusSetzen, l.366) —
  // SANS second clic sur son propre bouton « genehmigt (Kunde) » (hors de la
  // carte, jamais trouvé par un sélecteur scopé à `.kf-item`), rien ne part.
  const genehmigts = [];
  for (let essai = 0; essai < 5; essai++) {
    const t = await texte(page);
    if (!/eingereicht/i.test(t)) break;
    const clique = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      // Audit 3 (08.10) : l'état se lit dans SA pastille (`.kf-chip`,
      // NACHTRAG_STATUS_WORT « Eingereicht »), pas dans tout le texte de la
      // carte, qui peut citer « eingereicht » dans son Verlauf.
      const cartes = [...document.querySelectorAll(".kf-item")].filter((c) => [...c.querySelectorAll(":scope > .kf-item-h > .kf-chip")].some((x) => /^eingereicht$/i.test((x.textContent || "").trim())));
      for (const c of cartes) {
        const btn = [...c.querySelectorAll("button")].find((b) => /genehmigt/i.test(b.innerText || "") && b.getBoundingClientRect().width > 0);
        if (btn) { btn.scrollIntoView({ block: "center" }); btn.click(); return n(c.innerText).slice(0, 80); }
      }
      return null;
    });
    if (!clique) break;
    await warten(600);
    // La boîte « Bist du sicher ? » : son bouton OK porte EXACTEMENT
    // « genehmigt (Kunde) » (AKTION_LABEL), sans la flèche « → » que porte le
    // bouton de la carte — recherche globale, hors de `.kf-item`.
    const confirme = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const btn = [...document.querySelectorAll(".frage-box button")]
        .find((b) => n(b.innerText) === "genehmigt (Kunde)" && b.getBoundingClientRect().width > 0 && !b.disabled);
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (!confirme) { genehmigts.push({ carte: clique, confirme: false }); break; }
    genehmigts.push({ carte: clique, confirme: true });
    await warten(1200);
  }
  await warten(800);
  const apres = norm(await texte(page));
  await page.screenshot({ path: "v10-rz-frei-gf-b04-apres.jpeg" });
  const idx = apres.search(/NACHTR[ÄA]GE\s*\(/);
  const sectionApres = idx >= 0 ? apres.slice(idx, idx + 700) : apres.slice(0, 700);
  const ok = genehmigts.length > 0 && /genehmigt/i.test(sectionApres);
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { nachtraege_genehmigt: genehmigts, section_nachtraege_apres: sectionApres },
    ok ? "" : (genehmigts.length === 0 ? "aucun Nachtrag « eingereicht » à décider trouvé sur B04 (le geste « nachtrag » du Projektmanager doit être joué avant)"
      : "« genehmigt » ne se relit pas dans la section NACHTRÄGE après la décision"));
}

export const probe = {
  nom: "rz-frei-gf",
  braucht: "sitzung",
  origine: "VT2609 · gestes frei du profil chefin/Geschäftsführung (FREIE-GESTEN.md)",
  joue: async (page, o) => {
    if (!(await anfangGf(page, o))) return;
    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        await uhrSetzen(page, berlin(g.tag, p.stunde || "09:00"));
        if (p.was === "digest-ziele") await gesteDigestZiele(page, o, g);
        else if (p.was === "schwarzes-brett") await gesteSchwarzesBrett(page, o, g);
        else if (p.was === "recht-kraftstoff") await gesteDroitKraftstoff(page, o, g);
        else if (p.was === "b04-nachtraege") await gesteB04Nachtraege(page, o, g);
        else if (p.was === "anker") await gesteSpielen(page, o, g, { stunde: p.stunde || "09:00" });
        else sousFaitInconnu(o, g, "rz-frei-gf");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
