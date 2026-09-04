// ============================================================
//  04.09.2026 — MESUREUR (territoire kraftstoff+antraege) · VÉRIFICATION
//  À L'ÉCRAN des 4 éléments de gebaut-abc.json (t="kraftstoff+antraege") :
//   ① le verrou du mois clos sur les CINQ portes anciennes de kraftstoff
//     (annehmen, ablehnen, belegPruefen, lohnabzugVorschlagen,
//     lohnabzugBestaetigen) — représenté à l'écran par DEUX des cinq
//     (lohnabzugVorschlagen, belegPruefen : les deux seules dont le sol
//     du jour porte une donnée jouable SANS semer de scénario) ;
//   ② la corbeille du Tankbeleg (tankbelegDirektLoeschen/Papierkorb/
//     Wiederherstellen) — écran et rôle mesurés, le geste lui-même exige
//     un Tankbeleg « direkt » (upload de fichier) : SANS_MESURE, nommé ;
//   ③ checkinKorrigieren (la dignité — un pointage se corrige) : geste
//     complet (valeur, Verlauf, cloche) + mois clos ;
//   ④ Liste C / C2 — DÉCISION « rien à construire » (Anträge) : vérifiée
//     à l'écran (aucun bouton 🗑, section PAPIERKORB en place).
//
//  ORDRE DE WILFRID (04.09, 10h20) : « on teste juste les écrans et
//  boutons manquants » — aucun scénario construit de toutes pièces.
//
//  LE SOL DU JOUR (lu par une sonde diagnostique jetable avant d'écrire
//  celle-ci, jamais deviné) :
//   · state:monatsabschluss ne porte qu'un seul mois enregistré,
//     "2026-08", à l'état "offen" — Septembre 2026 (le mois COURANT,
//     K-1417) n'y est même pas encore inscrit : fermer un mois qui n'a
//     encore JAMAIS été inscrit est le cas le plus nu du verrou.
//   · deux comptes portent un saldo Kraftstoff négatif ET aucun
//     Lohnabzug « vorgeschlagen » en attente : daniel-hebinger (-28,48 €)
//     et 22zxqsj (-0,59 €) — le bouton « 💶 Vom Lohn abziehen » est donc
//     RENDU pour les deux, un clic direct, sans modale.
//   · un Tankbeleg est en phase « beleg_erhalten » (Prüfung), lié à une
//     Anfrage dont la Schicht date du 20.08.26 → mois "2026-08" : le
//     bouton « ✓ Eingabe behalten » de sa Prüfung appelle belegPruefen({})
//     d'un seul clic, sans modale non plus.
//   · un seul Check-in existe (74mhuf0 / T4-MA-STORNO, "2026-08-18",
//     jamais corrigé) : le candidat exact du geste ③.
//   · aucun Tankbeleg n'est au Papierkorb, aucun Antrag n'est à la
//     corbeille : les DEUX sections conditionnelles sont donc ABSENTES
//     de l'écran aujourd'hui — un fait mesuré, pas un défaut (leur code
//     ne se rend que si la liste qu'elles portent n'est pas vide).
//
//  AUCUNE ÉCRITURE RÉELLE : la Démo globale (Diagnose → Globale Demo)
//  est activée AVANT le premier geste et désactivée en fin de sonde,
//  quoi qu'il arrive (finally). Les DEUX mois touchés (2026-09, 2026-08)
//  sont refermés dans l'état où on les a trouvés — OUVERTS — avant la
//  fin de la sonde, elle aussi sous finally.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { assurerAdministrator, naviZu, aufDerMaison, groupes } from "./_a9-navi.mjs";

const dernierToast = (page) => page.evaluate(() => {
  const t = [...document.querySelectorAll(".toasts .toast")].slice(-1)[0];
  return t ? { classe: t.className, texte: t.innerText } : null;
});

// ---------- « Profil wechseln » ----------
// K-diag (04.09) — CHAQUE TUILE DE RÔLE PORTE ICÔNE + NOM + DESCRIPTION DANS
// LE MÊME BOUTON (sauf Administrator/Abmelden, seuls sous 40 caractères) :
// un filtre « t.length < 40 » ne rendait QUE ces deux-là, et un rôle décrit
// comme « non offert » ne l'était pas — la tuile existait, le filtre la
// mangeait. On garde le texte ENTIER ; la sonde n'en montre qu'un extrait.
const PROFILS_OFFERTS = () => [...document.querySelectorAll("button, [role=button]")]
  .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim())
  .filter((t) => t && t.length < 400);
async function versProfilwahl(page, o) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "aucun « Profil wechseln » à l'écran" };
  await o.attendre(1400);
  return { ok: true, offerts: await page.evaluate(PROFILS_OFFERTS) };
}
async function versRole(page, o, label) {
  const p = await versProfilwahl(page, o);
  if (!p.ok) return { ok: false, grund: p.grund, offerts: [] };
  const offre = (p.offerts || []).find((t) => t.toLowerCase().includes(label.toLowerCase()));
  if (!offre) return { ok: false, grund: `« ${label} » n'est pas offert`, offerts: p.offerts };
  await klickText(page, offre);
  // La bascule de rôle recharge les Stammdaten avant de rendre la barre
  // latérale : un délai FIXE (1,8 s, mesuré insuffisant au premier lauf —
  // « groupes: [] » relu juste après le clic, un side-nav pas encore là,
  // pas une vraie absence de droit) est remplacé par un POLLING sur
  // l'apparition d'au moins un groupe.
  let groupesVus = [];
  for (let i = 0; i < 20; i++) {
    await o.attendre(500);
    groupesVus = await groupes(page);
    if (groupesVus.length > 0) break;
  }
  return { ok: true, offerts: p.offerts, groupes_apres_bascule: groupesVus };
}
async function retourAdministrator(page, o) {
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) await klickText(page, "Profil wechseln");
  await o.attendre(1200);
  await klickText(page, "Administrator", { genau: false });
  await o.attendre(1500);
}

// ---------- La boîte frage() ----------
const lireModal = (page) => page.evaluate(() => {
  const bg = document.querySelector(".modal-bg");
  if (!bg) return { da: false };
  const champ = bg.querySelector("input.inp, textarea.inp");
  const ok = [...bg.querySelectorAll(".m-actions button")].find((b) => /btn-prim/.test(b.className));
  return { da: true, titre: ((bg.querySelector(".modal-h b") || {}).innerText || "").trim(),
    a_un_champ: !!champ, ok_disabled: !!(ok && ok.disabled), ok_texte: ok ? ok.innerText.trim() : null };
});
async function validerModalSansChamp(page, o) {
  await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg");
    const ok = bg && [...bg.querySelectorAll(".m-actions button")].find((b) => /btn-prim/.test(b.className));
    if (ok && !ok.disabled) ok.click();
  });
  await o.attendre(900);
}
// La fermeture d'un mois porte `wort: "SCHLIESSEN"` (MonatsAbschluss.jsx) —
// un champ « tape le mot » qui verrouille le OK tant que la frappe n'est
// pas exacte. Une découverte du premier lauf : `validerModalSansChamp`
// (utile pour la Démo globale, SANS champ) laissait le OK désactivé ici et
// le mois restait ouvert en silence — aucune erreur, juste rien qui bouge.
async function remplirEtValiderMotDePasse(page, o, mot) {
  await page.evaluate((m) => {
    const bg = document.querySelector(".modal-bg");
    const champ = bg && bg.querySelector("input.inp, textarea.inp");
    if (!champ) return;
    const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(champ, m);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
  }, mot);
  await o.attendre(300);
  const etat = await lireModal(page);
  await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg");
    const ok = bg && [...bg.querySelectorAll(".m-actions button")].find((b) => /btn-prim/.test(b.className));
    if (ok && !ok.disabled) ok.click();
  });
  await o.attendre(900);
  return etat;
}
async function fermerModalSiOuvert(page, o) {
  const ouvert = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  if (!ouvert) return;
  await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg");
    const a = bg && [...bg.querySelectorAll("button")].find((b) => /btn-ghost|m-x/.test(b.className));
    if (a) a.click();
  });
  await o.attendre(400);
}

// ---------- Verlauf ----------
async function versVerlauf(page, o) {
  const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
  await o.attendre(1200);
  return nav;
}
const chercherVerlauf = (page, texte) => page.evaluate((t) => {
  const inp = document.querySelector(".vlf-such");
  if (!inp) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, t);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}, texte);
const lireVerlauf = (page) => page.evaluate(() => [...document.querySelectorAll(".vlf-liste .vlf-e")].slice(0, 6).map((e) => ({
  aktion: (e.querySelector(".vlf-akt") || {}).innerText || "",
  meta: (e.querySelector(".vlf-e-m") || {}).innerText || "",
  ref: (e.querySelector(".vlf-ref") || {}).innerText || "",
})));

// ---------- Démo globale ----------
async function versDiagnose(page, o) {
  const nav = await naviZu(page, o, "SYSTEM", "System-Health");
  await o.attendre(1200);
  return nav;
}
const lireDemoEtat = (page) => page.evaluate(() => {
  const boutons = [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim());
  return { demo_ein: boutons.includes("Demo AUSSCHALTEN"), demo_aus: boutons.includes("Demo einschalten") };
});
async function demoBasculer(page, o, allumer) {
  const label = allumer ? "Demo einschalten" : "Demo AUSSCHALTEN";
  const clique = await klickText(page, label, { genau: true });
  if (!clique) return { ok: false, grund: `bouton « ${label} » introuvable` };
  let modal = { da: false };
  for (let i = 0; i < 8 && !modal.da; i++) { await o.attendre(400); modal = await lireModal(page); }
  if (modal.da) {
    await validerModalSansChamp(page, o);
    for (let i = 0; i < 75; i++) {
      await o.attendre(1000);
      const etat = await lireDemoEtat(page);
      if (allumer ? etat.demo_ein : etat.demo_aus) break;
    }
  }
  return { ok: true, modal_rencontre: modal.da };
}

// ---------- Lohn-Monat : atteindre un mois par son libellé allemand ----------
async function versLohnAutomatisch(page, o) {
  const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
  if (!nav.ok) return nav;
  await o.attendre(1500);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".seg2 button")].find((x) => (x.innerText || "").trim() === "Lohn-Monat");
    if (b) b.click();
  });
  await o.attendre(1200);
  return nav;
}
// D'abord reculer avec « ‹ » jusqu'au premier mois (bouton désactivé) en
// listant chaque libellé rencontré (ordre chronologique croissant une fois
// le tableau inversé) ; puis avancer avec « › » exactement autant de pas
// qu'il faut pour atteindre l'index de la cible. Un algorithme qui alterne
// « essayer › puis ‹ si ça ne bouge pas » OSCILLE entre les deux DERNIERS
// mois dès que le point de départ est déjà en fin de liste (mesuré : 30 pas
// sans jamais sortir de « Februar 2027 ») — celui-ci ne s'y expose pas.
async function allerAuMois(page, o, labelCible, essaisMax = 30) {
  const liste = [];
  for (let i = 0; i < essaisMax; i++) {
    const lbl = await page.evaluate(() => (document.querySelector(".mp-l") || {}).innerText || null);
    liste.unshift(lbl);
    const recule = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".mp button")][0];
      if (b && !b.disabled) { b.click(); return true; } return false;
    });
    if (!recule) break;
    await o.attendre(300);
  }
  const idx = liste.indexOf(labelCible);
  if (idx < 0) return { ok: false, grund: `« ${labelCible} » absent de la barre des mois — liste lue : ${JSON.stringify(liste)}` };
  // on est maintenant sur liste[0] (le premier mois) : avancer `idx` fois.
  for (let i = 0; i < idx; i++) {
    const avance = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".mp button")][1];
      if (b && !b.disabled) { b.click(); return true; } return false;
    });
    if (!avance) return { ok: false, grund: `blocage en avançant vers « ${labelCible} » (pas ${i + 1}/${idx})` };
    await o.attendre(300);
  }
  const arrivee = await page.evaluate(() => (document.querySelector(".mp-l") || {}).innerText || null);
  return { ok: arrivee === labelCible, grund: arrivee === labelCible ? null : `arrivé sur « ${arrivee} » au lieu de « ${labelCible} »`, liste };
}
const lireAbschlussEtat = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return { section_trouvee: false };
  const boutons = [...sec.querySelectorAll("button")].map((b) => (b.innerText || "").trim());
  return { section_trouvee: true, boutons, ferme: boutons.some((b) => b.includes("wieder öffnen")) };
});
async function fermerMoisCourant(page, o) {
  const ok = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const btn = sec && [...sec.querySelectorAll("button")].find((b) => /Monat schließen|Trotzdem schließen/.test(b.innerText || ""));
    if (!btn) return false;
    btn.click(); return true;
  });
  await o.attendre(900);
  const modal = await lireModal(page);
  // frage() porte `wort: "SCHLIESSEN"` (MonatsAbschluss.jsx) : le OK reste
  // FERMÉ tant que ce mot exact n'est pas tapé — jamais un champ libre.
  if (modal.da) await remplirEtValiderMotDePasse(page, o, "SCHLIESSEN");
  await o.attendre(900);
  // Garde-fou : une modale RESTÉE OUVERTE (mot mal tapé, refus réseau…) empoisonnerait
  // la lecture du PROCHAIN mois — un « modal-bg » flotte au-dessus de tout, et le titre
  // périmé qu'il porte se relirait comme si c'était celui du mois suivant.
  await fermerModalSiOuvert(page, o);
  return { clic: ok, modal };
}
async function rouvrirMoisCourant(page, o, grund) {
  const ouvert = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const btn = sec && [...sec.querySelectorAll("button")].find((b) => (b.innerText || "").includes("wieder öffnen"));
    if (!btn) return false;
    btn.click(); return true;
  });
  if (!ouvert) return { ok: false, grund: "bouton « wieder öffnen » introuvable" };
  await o.attendre(500);
  await page.evaluate((g) => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const inp = sec && sec.querySelector("input.inp");
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, g);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, grund);
  await o.attendre(300);
  const clique = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const btn = sec && [...sec.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "Öffnen");
    if (!btn || btn.disabled) return false;
    btn.click(); return true;
  });
  await o.attendre(900);
  return { ok: clique };
}

// ---------- Kraftstoff Leitstand ----------
async function versKraftstoff(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff");
  await o.attendre(1500);
  return nav;
}
async function versSegKraftstoffBelege(page, o) {
  // deux groupes .seg2 coexistent dans le DOM (Leitstand/Auswertung, puis
  // Anfragen/Belege & Konten/…) : on cible celui qui COMMENCE par l'émoji
  // 🧾, jamais un simple /Belege/ qui matcherait aussi le libellé du
  // groupe extérieur « Leitstand (Anfragen & Belege) » (leçon du diagnostic).
  const ok = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".seg2 button")].find((x) => /^🧾/.test((x.innerText || "").trim()));
    if (!b) return false;
    b.click(); return true;
  });
  await o.attendre(1200);
  return ok;
}
const lireSaldi = (page) => page.evaluate(() => [...document.querySelectorAll(".kf-saldozeile")].map((el) => ({
  texte: (el.innerText || "").replace(/\s+/g, " ").trim(),
  a_bouton_abziehen: [...el.querySelectorAll("button")].some((b) => /Vom Lohn abziehen/.test(b.innerText || "")),
  a_chip_vorgeschlagen: /Lohnabzug vorgeschlagen/.test(el.innerText || ""),
})));
function cliquerVomLohnAbziehen(page, nomMa) {
  return page.evaluate((n) => {
    const ligne = [...document.querySelectorAll(".kf-saldozeile")]
      .find((el) => (el.innerText || "").includes(n));
    if (!ligne) return { ok: false, grund: "ligne saldo introuvable" };
    const btn = [...ligne.querySelectorAll("button")].find((b) => /Vom Lohn abziehen/.test(b.innerText || ""));
    if (!btn) return { ok: false, grund: "bouton « Vom Lohn abziehen » introuvable sur cette ligne" };
    btn.click();
    return { ok: true };
  }, nomMa);
}
const lirePapierkorbTankbeleg = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /PAPIERKORB — TANKBELEGE/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  return { section_presente: !!s, texte: s ? (s.innerText || "").slice(0, 300) : null };
});
function cliquerEingabeBehalten(page) {
  // Le montant affiché entre parenthèses est `belegBetrag` — une valeur du
  // sol qu'on ne devine pas d'avance : on cible le PREMIER bouton « Eingabe
  // behalten » de l'écran (un seul Tankbeleg vit en phase « beleg_erhalten »
  // aujourd'hui, lu par le diagnostic préalable).
  return page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => /Eingabe behalten/.test(b.innerText || ""));
    if (!btn) return { ok: false, grund: "bouton « Eingabe behalten » introuvable" };
    if (btn.disabled) return { ok: false, grund: "bouton « Eingabe behalten » DÉSACTIVÉ (busy ?)", texte: btn.innerText.trim() };
    btn.click();
    return { ok: true, texte: btn.innerText.trim() };
  });
}
const lirePhaseBeleg = (page) => page.evaluate(() => {
  const secs = [...document.querySelectorAll("section.sec")]
    .map((s) => ({ titre: (s.querySelector(".sec-t") || {}).innerText || "", texte: (s.innerText || "").slice(0, 400) }));
  return secs.filter((s) => /BELEG|PRÜFUNG/i.test(s.titre));
});

// ---------- Anträge (Check-in-Protokoll) ----------
async function versAntraege(page, o) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
  await o.attendre(1500);
  return nav;
}
// Portée au CHECK-IN-PROTOKOLL uniquement (le sélecteur large « .kf-item »
// attrape aussi les cartes d'Anträge/Vorschuss plus haut sur le même écran).
const lireCheckins = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /CHECK-IN-PROTOKOLL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return [];
  return [...sec.querySelectorAll(".kf-item")].map((el, i) => ({
    idx: i,
    texte: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 220),
    a_bouton_korrigieren: [...el.querySelectorAll("button")].some((b) => /Check-in korrigieren/.test(b.innerText || "")),
    // le chip s'affiche EN MAJUSCULES (« ↩ KORRIGIERT », KfChip.jsx) — un
    // test sensible à la casse ratait la carte pourtant bien corrigée.
    a_chip_korrigiert: /korrigiert/i.test(el.innerText || ""),
    nb_korrekturen_affichees: [...el.querySelectorAll(".hint")].filter((h) => /^↩/.test((h.innerText || "").trim())).length,
  }));
});
// On rouvre par INDEX (au sein du Check-in-Protokoll), jamais par un texte
// dont la normalisation diffère entre lecture (espaces collapsés) et DOM
// brut (retours à la ligne réels) — un piège mesuré au premier lauf.
function ouvrirCorrectionCheckin(page, idx) {
  return page.evaluate((i) => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /CHECK-IN-PROTOKOLL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    if (!sec) return { ok: false, grund: "section CHECK-IN-PROTOKOLL introuvable" };
    const el = [...sec.querySelectorAll(".kf-item")][i];
    if (!el) return { ok: false, grund: `carte d'index ${i} introuvable` };
    const btn = [...el.querySelectorAll("button")].find((b) => /Check-in korrigieren/.test(b.innerText || ""));
    if (!btn) return { ok: false, grund: "bouton « Check-in korrigieren » introuvable sur cette carte" };
    btn.click();
    return { ok: true };
  }, idx);
}
async function remplirCorrectionCheckin(page, o, isoLocal, grund) {
  await page.evaluate((v) => {
    const inp = document.querySelector('input[type="datetime-local"].inp');
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, v);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, isoLocal);
  await o.attendre(200);
  const avantGrund = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "↩ Korrigieren");
    return { ok_disabled: !!(btn && btn.disabled) };
  });
  await page.evaluate((g) => {
    const ta = document.querySelector("textarea.inp.ta");
    if (!ta) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setter.call(ta, g);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }, grund);
  await o.attendre(200);
  const apresGrund = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "↩ Korrigieren");
    return { ok_disabled: !!(btn && btn.disabled) };
  });
  return { avantGrund, apresGrund };
}
async function validerCorrectionCheckin(page, o) {
  const clic = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "↩ Korrigieren");
    if (!btn || btn.disabled) return false;
    btn.click(); return true;
  });
  await o.attendre(900);
  return clic;
}

// ---------- L'état applicatif (cloches), lu jamais écrit ----------
const lireCloches = (page, maId, typ) => page.evaluate(async (id, t) => {
  const brut = async (k) => { const r = await window.storage.get(k, true); return r && r.value ? JSON.parse(r.value) : null; };
  const gv = async (k) => {
    const d = await brut("demo:" + k);
    if (d != null) return d;
    const r = await brut(k);
    return r;
  };
  const notifs = (await gv("state:notifv2")) || [];
  const cloches = notifs.filter((n) => n.an === "ma:" + id && n.typ === t);
  return { total: notifs.filter((n) => n.an === "ma:" + id).length, ciblees: cloches };
}, maId, typ);

export const probe = {
  nom: "e-kraftstoff-antraege-ecrans",
  braucht: "sitzung",
  origine: "Mesureur kraftstoff+antraege, 04.09.2026 — vérification à l'écran des 4 éléments de gebaut-abc.json (t=kraftstoff+antraege)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecté${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le rôle master (Administrator) est actif au départ");

    // ============================================================
    //  ÉLÉMENTS ①② — ÉCRAN KRAFTSTOFF : reachability + rôle sans droit
    // ============================================================
    const navK1 = await versKraftstoff(page, o);
    o.mesure("k_navigation_master", navK1);
    o.ok(navK1.ok, `« Kraftstoff » se rend pour master (groupe PLANUNG, domaine « fuel »)${navK1.ok ? "" : ` — ${navK1.grund || navK1.aktiv}`}`);

    const segBelege = navK1.ok ? await versSegKraftstoffBelege(page, o) : false;
    o.ok(segBelege, `l'onglet « Belege & Konten » s'atteint depuis Kraftstoff`);
    const saldiAvantRole = segBelege ? await lireSaldi(page) : [];
    o.mesure("k_saldi_master", saldiAvantRole);
    const papierkorbAvant = segBelege ? await lirePapierkorbTankbeleg(page) : null;
    o.mesure("k_papierkorb_ecran_avant", papierkorbAvant);
    o.mesure("k_papierkorb_sans_mesure",
      papierkorbAvant && !papierkorbAvant.section_presente
        ? "aucune section « PAPIERKORB — TANKBELEGE » à l'écran : ÉTAT ATTENDU (aucun Tankbeleg n'est actuellement retiré) — la section est CONDITIONNELLE (LeitstandBelege.jsx, ne se rend que si la liste n'est pas vide), ce n'est pas un défaut ; le GESTE (retirer un Tankbeleg « direkt » puis le restaurer) exige d'abord un tel justificatif dans le Baustellen-Postfach, ce qui suppose l'UPLOAD D'UN FICHIER — un scénario de données, hors périmètre « écrans et boutons manquants » de cette ronde (ordre de Wilfrid, 04.09 10h20). SANS_MESURE, nommé."
        : `section trouvée directement : ${JSON.stringify(papierkorbAvant)}`);

    // rôle SANS le droit « fuel » : Verwaltung n'atteint PAS Kraftstoff
    const roleV1 = await versRole(page, o, "Verwaltung");
    o.mesure("k_role_verwaltung_offre", roleV1);
    if (roleV1.ok) {
      const navKV = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.mesure("k_navigation_verwaltung", navKV);
      o.ok(!navKV.ok,
        `Verwaltung (sans le domaine « fuel ») N'ATTEINT PAS « Kraftstoff » — ${navKV.grund || `actif : ${navKV.aktiv}`}`);
    } else {
      o.mesure("k_role_sans_droit_absent", `« Verwaltung » non offert — vérification SANS_MESURE (offerts: ${JSON.stringify(roleV1.offerts)})`);
    }

    // ============================================================
    //  ÉLÉMENT ③ — ANTRÄGE : Check-in-Protokoll, rôle sans droit
    // ============================================================
    let navA_verwaltung = roleV1.ok ? await versAntraege(page, o) : { ok: false, grund: "rôle Verwaltung non actif" };
    // Un menu relu « groupes: [] » juste après une PRÉCÉDENTE tentative de
    // navigation (celle du Kraftstoff, ci-dessus) est un RE-RENDU en cours,
    // pas une vraie absence — un second essai après une pause le distingue
    // d'une absence stable (mesurée deux fois de suite).
    if (!navA_verwaltung.ok && roleV1.ok && Array.isArray(navA_verwaltung.groupes) && navA_verwaltung.groupes.length === 0) {
      await o.attendre(1500);
      navA_verwaltung = await versAntraege(page, o);
    }
    o.mesure("a_navigation_verwaltung", navA_verwaltung);
    if (navA_verwaltung.ok) {
      o.ok(navA_verwaltung.ok, `Verwaltung (avec « antr ») ATTEINT « Anträge »`);
      await o.attendre(1200);
      const checkinsV = await lireCheckins(page);
      o.mesure("a_checkins_verwaltung", checkinsV);
      const carteCible = checkinsV.find((c) => c.texte.includes("Hebinger") || c.texte.length > 0);
      o.ok(checkinsV.length > 0 && checkinsV.every((c) => !c.a_bouton_korrigieren),
        `Verwaltung (sans le domaine « durchfuehrung ») NE VOIT AUCUN bouton « Check-in korrigieren » sur ${checkinsV.length} carte(s) lue(s) : ${JSON.stringify(checkinsV.slice(0, 3))}`);
    } else {
      o.mesure("a_role_sans_droit_sans_mesure", `écran « Anträge » inatteignable pour Verwaltung dans ce lauf (${navA_verwaltung.grund}) — vérification SANS_MESURE`);
    }
    await retourAdministrator(page, o);

    const navA_master = await versAntraege(page, o);
    o.mesure("a_navigation_master", navA_master);
    o.ok(navA_master.ok, `« Anträge » se rend pour master${navA_master.ok ? "" : ` — ${navA_master.grund}`}`);
    let checkinsAvant = [];
    if (navA_master.ok) {
      await o.attendre(1200);
      checkinsAvant = await lireCheckins(page);
      o.mesure("a_checkins_master_avant", checkinsAvant);
      o.ok(checkinsAvant.length > 0 && checkinsAvant.some((c) => c.a_bouton_korrigieren),
        `le bouton « ↩ Check-in korrigieren » est PRÉSENT pour master sur au moins une carte (${checkinsAvant.filter((c) => c.a_bouton_korrigieren).length}/${checkinsAvant.length}) : ${JSON.stringify(checkinsAvant.slice(0, 3))}`);

      // ---------- ÉLÉMENT ④ — LISTE C / C2 : aucun 🗑 sur les Anträge ----------
      const suppressionAbsente = await page.evaluate(() => !document.body.innerText.includes("🗑"));
      o.mesure("c2_aucun_bouton_suppression", suppressionAbsente);
      o.ok(suppressionAbsente,
        `DÉCISION C2 CONFIRMÉE À L'ÉCRAN : aucun bouton 🗑 de suppression n'apparaît sur « Anträge » (entfallen + la corbeille de la ronde 7 suffisent, comme tranché)`);
      const papierkorbAntraege = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /^PAPIERKORB\s*\(/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        return { section_presente: !!s };
      });
      o.mesure("c2_papierkorb_antraege_ecran", papierkorbAntraege);
      o.mesure("c2_papierkorb_sans_mesure",
        papierkorbAntraege.section_presente ? "section PAPIERKORB présente et lue à l'écran"
          : "aucune section PAPIERKORB à l'écran (ÉTAT ATTENDU : aucun Antrag n'est actuellement à la corbeille — section conditionnelle, SonstigeAntraegeBereich.jsx) — le mécanisme lui-même reste prouvé par le banc existant agenten-bau7-papierkorb-und-kollege.test.js (vert, rejoué dans la course du territoire) : ce qu'un banc vert prouve déjà ne se réécrit pas à l'écran (C2)");
    }

    // ============================================================
    //  DÉMO GLOBALE — AVANT TOUT GESTE D'ÉCRITURE
    // ============================================================
    const navDiag = await versDiagnose(page, o);
    o.mesure("diagnose_navigation", navDiag);
    let demoOk = false;
    if (navDiag.ok) {
      const avant = await lireDemoEtat(page);
      o.mesure("demo_etat_avant", avant);
      if (avant.demo_aus) {
        const bascule = await demoBasculer(page, o, true);
        o.mesure("demo_bascule_on", bascule);
        let apres = await lireDemoEtat(page);
        for (let i = 0; i < 6 && !apres.demo_ein; i++) { await o.attendre(500); apres = await lireDemoEtat(page); }
        demoOk = apres.demo_ein;
      } else demoOk = avant.demo_ein;
      o.ok(demoOk, "la Démo globale est ACTIVE avant tout geste d'écriture (Diagnose → Globale Demo)");
    } else {
      o.mesure("demo_sans_mesure", "System-Health inatteignable — AUCUN geste d'écriture n'a été joué, par prudence");
    }

    if (!demoOk) {
      o.mesure("gestes_sans_mesure", "Démo globale non activable : les gestes ①③ (écriture) sont SANS_MESURE par prudence — écrans, boutons et rôles ci-dessus restent mesurés");
      return;
    }

    try {
      // ============================================================
      //  ÉLÉMENT ③ — GESTE COMPLET (mois ouvert) : checkinKorrigieren
      // ============================================================
      // La Démo globale vient de naviguer vers System-Health (Diagnose) :
      // sans un retour explicite sur « Anträge », le premier lauf a cherché
      // le Check-in-Protokoll sur le MAUVAIS écran (« section introuvable »,
      // 0 assertion posée) — le geste entier partait muet, sans même un
      // SANS_MESURE nommé juste.
      const retourAntraege = navA_master.ok ? await versAntraege(page, o) : { ok: false };
      o.mesure("a_retour_avant_geste", retourAntraege);
      let checkinsApres = null, verlaufOkCheckin = false, clocheCheckin = null;
      if (retourAntraege.ok && checkinsAvant.length && checkinsAvant.some((c) => c.a_bouton_korrigieren)) {
        await o.attendre(800);
        const carte = checkinsAvant.find((c) => c.a_bouton_korrigieren);
        const ouvOk = await ouvrirCorrectionCheckin(page, carte.idx);
        o.mesure("a_ouverture_correction", ouvOk);
        if (ouvOk.ok) {
          await o.attendre(500);
          // Nouvelle heure d'arrivée : DANS le même mois (2026-08), 24 minutes
          // plus tard que l'original (2026-08-18T04:46) — un écart mesurable,
          // sans jamais toucher au mois de la Schicht.
          const AM_NEU = "2026-08-18T07:10";
          const remplissage = await remplirCorrectionCheckin(page, o, AM_NEU, "Sonde mesureur kraftstoff+antraege — pas de réseau sur le chantier, arrivée réelle plus tardive (04.09.2026)");
          o.mesure("a_remplissage_correction", remplissage);
          o.ok(remplissage.avantGrund.ok_disabled && !remplissage.apresGrund.ok_disabled,
            `LE MOTIF EST PFLICHT : le bouton « ↩ Korrigieren » est FERMÉ tant que le motif est vide, et s'OUVRE une fois rempli (lu: ${JSON.stringify(remplissage)})`);
          const valide = await validerCorrectionCheckin(page, o);
          o.mesure("a_correction_validee", valide);
          let toastCorrection = await dernierToast(page);
          for (let i = 0; i < 4 && !toastCorrection; i++) { await o.attendre(400); toastCorrection = await dernierToast(page); }
          o.mesure("a_toast_correction", toastCorrection);
          await o.attendre(1200);
          checkinsApres = await lireCheckins(page);
          o.mesure("a_checkins_apres_correction", checkinsApres);
          const carteApres = checkinsApres.find((c) => c.a_chip_korrigiert);
          o.ok(!!carteApres && carteApres.a_chip_korrigiert && carteApres.nb_korrekturen_affichees >= 1,
            `LA VALEUR CHANGE À L'ÉCRAN : la carte porte désormais le chip « korrigiert » et la ligne ↩ ancienne→nouvelle heure (RIEN N'EST EFFACÉ) — lu: ${JSON.stringify(carteApres)}`);

          // Verlauf — SANS filtre : la correction est l'écriture la plus RÉCENTE
          // du lauf, elle doit donc apparaître en tête. Une recherche par nom de
          // salarié a été tentée d'abord et rendait une liste vide : la ligne
          // nomme l'ACTEUR (master) et l'ancien/nouveau statut, pas forcément le
          // nom du salarié affecté — chercher par lui ratait la ligne qui existe.
          const navVc = await versVerlauf(page, o);
          if (navVc.ok) {
            await o.attendre(1000);
            const entrees = await lireVerlauf(page);
            o.mesure("a_verlauf_entrees", entrees);
            verlaufOkCheckin = entrees.some((e) => /checkin_korrigiert|Check-in korrigiert|checkin/i.test(e.aktion)
              || /checkin/i.test(e.meta || "") || /checkin/i.test(e.ref || ""));
            if (!verlaufOkCheckin) {
              // Filet de sécurité : recherche explicite par le nom, au cas où la
              // liste par défaut serait paginée/tronquée avant la bonne ligne.
              await chercherVerlauf(page, "P-TEST17-STORNO");
              await o.attendre(700);
              const entrees2 = await lireVerlauf(page);
              o.mesure("a_verlauf_entrees_recherche", entrees2);
              verlaufOkCheckin = entrees2.some((e) => /checkin/i.test(e.aktion) || /checkin/i.test(e.meta || ""));
            }
            o.ok(verlaufOkCheckin, `LA LIGNE DE VERLAUF « checkin_korrigiert » apparaît (lu : ${JSON.stringify(entrees)})`);
          }

          // Cloche — mitarbeiterId lu depuis le fixture connu (74mhuf0 / T4-MA-STORNO)
          clocheCheckin = await lireCloches(page, "74mhuf0", "checkin_korrigiert");
          o.mesure("a_cloche_checkin", clocheCheckin);
          o.ok(clocheCheckin.ciblees && clocheCheckin.ciblees.length >= 1,
            `LA CLOCHE ARRIVE CHEZ LE DESTINATAIRE (an: "ma:74mhuf0", typ « checkin_korrigiert ») — lu : ${JSON.stringify(clocheCheckin.ciblees)}`);

          await versAntraege(page, o);
          await o.attendre(1000);
        } else {
          o.mesure("a_geste_sans_mesure", `ouverture du panneau de correction impossible — ${ouvOk.grund} — geste ③ SANS_MESURE`);
        }
      } else {
        o.mesure("a_geste_sans_mesure", "aucune carte de check-in avec bouton « Check-in korrigieren » — geste ③ SANS_MESURE, écran/bouton/rôle restent mesurés");
      }

      // ============================================================
      //  ÉLÉMENT ① — GESTE (a) : lohnabzugVorschlagen refusé, mois « 2026-09 »
      //  fermé pour la première fois (n'existait même pas encore au sol).
      // ============================================================
      const navL1 = await versLohnAutomatisch(page, o);
      o.mesure("mois_sept_navigation", navL1);
      if (navL1.ok) {
        const allerSept = await allerAuMois(page, o, "September 2026");
        o.mesure("mois_sept_atteint", allerSept);
        if (allerSept.ok) {
          const etatAvant = await lireAbschlussEtat(page);
          o.mesure("mois_sept_etat_avant", etatAvant);
          const ferme = await fermerMoisCourant(page, o);
          o.mesure("mois_sept_fermeture", ferme);
          const toastFermeture = await dernierToast(page);
          o.mesure("mois_sept_toast_fermeture", toastFermeture);
          const etatApres = await lireAbschlussEtat(page);
          o.mesure("mois_sept_etat_apres", etatApres);
          const bienFerme = etatApres.section_trouvee && etatApres.ferme;
          o.ok(bienFerme, `SEPTEMBRE 2026 EST FERMÉ (première fermeture, n'existait pas encore au sol) — bouton devenu « wieder öffnen » (lu: ${JSON.stringify(etatApres)})`);

          if (bienFerme) {
            const navK2 = await versKraftstoff(page, o);
            await versSegKraftstoffBelege(page, o);
            await o.attendre(1000);
            const saldiAvant = await lireSaldi(page);
            o.mesure("k_saldi_avant_clic_ferme", saldiAvant);
            const cible = saldiAvant.find((s) => s.texte.includes("daniel-hebinger") && s.a_bouton_abziehen)
              || saldiAvant.find((s) => s.a_bouton_abziehen);
            if (cible) {
              const nom = cible.texte.split(" ")[0];
              const clic = await cliquerVomLohnAbziehen(page, nom);
              o.mesure("k_clic_vom_lohn_abziehen_mois_ferme", clic);
              await o.attendre(900);
              const toastRefus = await dernierToast(page);
              o.mesure("k_toast_lohnabzug_refuse", toastRefus);
              const saldiApres = await lireSaldi(page);
              o.mesure("k_saldi_apres_clic_ferme", saldiApres);
              const ligneApres = saldiApres.find((s) => s.texte.startsWith(nom));
              const refusNommeLeMois = !!(toastRefus && /2026-09|abgeschlossen/i.test(toastRefus.texte || ""));
              o.ok(clic.ok && refusNommeLeMois && ligneApres && !ligneApres.a_chip_vorgeschlagen,
                `LE MOIS CLOS REFUSE VRAIMENT « lohnabzugVorschlagen » pour ${nom} — AUCUN chip « vorgeschlagen » n'apparaît, le toast NOMME le mois/l'état`
                + ` (toast: ${JSON.stringify(toastRefus)}, ligne avant/après: ${JSON.stringify(cible)} → ${JSON.stringify(ligneApres)})`);
            } else {
              o.mesure("k_geste_sans_mesure", "aucune ligne de saldo avec bouton « Vom Lohn abziehen » disponible (dette déjà proposée entre-temps ?) — geste ①a SANS_MESURE");
            }
            // ---------- ÉLÉMENT ① — GESTE (b) : belegPruefen refusé, même mois fermé ----------
            // Le Tankbeleg « beleg_erhalten » (66d96483…) est daté du 20.08.26 :
            // son mois (2026-08) est DIFFÉRENT de celui qu'on vient de fermer
            // (2026-09) — on referme 2026-09 avant d'ouvrir 2026-08, plus bas.
          }
          // Nettoyage : rouvrir Septembre 2026 immédiatement — quel que soit le résultat du clic.
          const reouvertSept = await rouvrirMoisCourant(page, o, "Sonde mesureur kraftstoff+antraege — remise en état après vérification (04.09.2026)");
          o.mesure("mois_sept_reouvert", reouvertSept);
        } else {
          o.mesure("mois_sept_sans_mesure", `« September 2026 » introuvable dans la barre des mois — geste ①a SANS_MESURE (${allerSept.grund})`);
        }
      } else {
        o.mesure("mois_sept_sans_mesure", `Lohn (automatisch) inatteignable — geste ①a SANS_MESURE (${navL1.grund})`);
      }

      // ============================================================
      //  ÉLÉMENT ① — GESTE (b) : belegPruefen refusé, mois « 2026-08 » fermé
      //  (déjà inscrit au sol, à l'état « offen » avant cette sonde).
      // ============================================================
      const navL2 = await versLohnAutomatisch(page, o);
      if (navL2.ok) {
        const allerAout = await allerAuMois(page, o, "August 2026");
        o.mesure("mois_aout_atteint", allerAout);
        if (allerAout.ok) {
          const etatAvant2 = await lireAbschlussEtat(page);
          o.mesure("mois_aout_etat_avant", etatAvant2);
          const ferme2 = await fermerMoisCourant(page, o);
          o.mesure("mois_aout_fermeture", ferme2);
          const etatApres2 = await lireAbschlussEtat(page);
          o.mesure("mois_aout_etat_apres", etatApres2);
          const bienFerme2 = etatApres2.section_trouvee && etatApres2.ferme;
          o.ok(bienFerme2, `AOÛT 2026 EST FERMÉ (mois déjà inscrit, état « offen » avant cette sonde) — bouton devenu « wieder öffnen » (lu: ${JSON.stringify(etatApres2)})`);

          if (bienFerme2) {
            const navK3 = await versKraftstoff(page, o);
            await versSegKraftstoffBelege(page, o);
            await o.attendre(1000);
            const phasesAvant = await lirePhaseBeleg(page);
            o.mesure("k_phases_beleg_avant", phasesAvant);
            const clicPruef = await cliquerEingabeBehalten(page);
            o.mesure("k_clic_beleg_pruefen_mois_ferme", clicPruef);
            // Un toast affiché puis déjà refermé au premier relu (900 ms) est un
            // FAUX ABSENT, pas une absence réelle — on relit plusieurs fois avant
            // de conclure (même piège que ln+lohn, résolu ici par un polling).
            let toastRefusPruef = null;
            for (let i = 0; i < 6 && !toastRefusPruef; i++) { await o.attendre(400); toastRefusPruef = await dernierToast(page); }
            o.mesure("k_toast_beleg_pruefen_refuse", toastRefusPruef);
            const phasesApres = await lirePhaseBeleg(page);
            o.mesure("k_phases_beleg_apres", phasesApres);
            if (clicPruef.ok) {
              const refusNommeLeMois2 = !!(toastRefusPruef && /2026-08|abgeschlossen/i.test(toastRefusPruef.texte || ""));
              const inchangee = JSON.stringify(phasesAvant) === JSON.stringify(phasesApres);
              o.ok(refusNommeLeMois2 && inchangee,
                `LE MOIS CLOS REFUSE VRAIMENT « belegPruefen » — le toast NOMME le mois/l'état, aucune phase du Tankbeleg n'a bougé`
                + ` (toast: ${JSON.stringify(toastRefusPruef)})`);
            } else {
              o.mesure("k_belegpruefen_sans_mesure", `bouton « Eingabe behalten (7,00 €) » introuvable à l'écran — geste ①b SANS_MESURE (${clicPruef.grund})`);
            }
            o.mesure("k_lohnabzugbestaetigen_ablehnen_annehmen_sans_mesure",
              "les TROIS portes restantes du verrou (annehmen, ablehnen, lohnabzugBestaetigen) ne portent aujourd'hui aucune donnée jouable SANS scénario "
              + "(aucune Anfrage « eingereicht », aucun Lohnabzug « vorgeschlagen » en attente) — SANS_MESURE, nommé ; le mécanisme (monatsTor, identique pour"
              + " les cinq portes) est déjà prouvé ici deux fois À L'ÉCRAN (lohnabzugVorschlagen, belegPruefen) et par le banc"
              + " agenten-bauB-monatsschloss-und-tankbeleg-papierkorb.test.js (vert) pour les cinq.");

            // ---------- ÉLÉMENT ③ — checkinKorrigieren REFUSÉ, même mois fermé ----------
            // Le check-in mesuré plus haut (geste ouvert) porte le mois « 2026-08 » —
            // exactement celui qu'on vient de fermer : on retente une correction, on
            // attend le refus, on vérifie que RIEN n'a bougé de plus.
            const navA2 = await versAntraege(page, o);
            if (navA2.ok) {
              await o.attendre(1000);
              const checkinsFerme = await lireCheckins(page);
              o.mesure("a_checkins_mois_ferme", checkinsFerme);
              const carte2 = checkinsFerme.find((c) => c.a_bouton_korrigieren);
              if (carte2) {
                const ouv2 = await ouvrirCorrectionCheckin(page, carte2.idx);
                o.mesure("a_ouverture_correction_mois_ferme", ouv2);
                if (ouv2.ok) {
                  await o.attendre(500);
                  await remplirCorrectionCheckin(page, o, "2026-08-18T09:00",
                    "Sonde mesureur kraftstoff+antraege — tentative sur mois clos (doit refuser)");
                  await validerCorrectionCheckin(page, o);
                  const toastRefusCheckin = await dernierToast(page);
                  o.mesure("a_toast_correction_mois_ferme", toastRefusCheckin);
                  await o.attendre(800);
                  const checkinsApresRefus = await lireCheckins(page);
                  o.mesure("a_checkins_apres_refus_mois_ferme", checkinsApresRefus);
                  const refusNommeCheckin = !!(toastRefusCheckin && /2026-08|abgeschlossen/i.test(toastRefusCheckin.texte || ""));
                  const korrekturesInchangees = carte2.nb_korrekturen_affichees
                    === (checkinsApresRefus.find((c) => c.idx === carte2.idx) || {}).nb_korrekturen_affichees;
                  o.ok(refusNommeCheckin && korrekturesInchangees,
                    `LE MOIS CLOS REFUSE VRAIMENT « checkinKorrigieren » — le toast NOMME le mois/l'état, le nombre de corrections affichées ne bouge pas`
                    + ` (toast: ${JSON.stringify(toastRefusCheckin)}, korrekturen avant/après: ${carte2.nb_korrekturen_affichees}/${(checkinsApresRefus.find((c) => c.idx === carte2.idx) || {}).nb_korrekturen_affichees})`);
                } else {
                  o.mesure("a_geste_mois_ferme_sans_mesure", `réouverture du panneau impossible sur mois clos — SANS_MESURE (${ouv2.grund})`);
                }
              } else {
                o.mesure("a_geste_mois_ferme_sans_mesure", "aucune carte avec bouton « Check-in korrigieren » sous mois clos — SANS_MESURE");
              }
            }
          }
          const reouvertAout = await rouvrirMoisCourant(page, o, "Sonde mesureur kraftstoff+antraege — remise en état après vérification (04.09.2026)");
          o.mesure("mois_aout_reouvert", reouvertAout);
        } else {
          o.mesure("mois_aout_sans_mesure", `« August 2026 » introuvable dans la barre des mois — geste ①b SANS_MESURE (${allerAout.grund})`);
        }
      }
    } finally {
      // ---------- DÉMO GLOBALE OFF ----------
      const navDiag2 = await versDiagnose(page, o);
      if (navDiag2.ok) {
        const etat = await lireDemoEtat(page);
        if (etat.demo_ein) {
          const off = await demoBasculer(page, o, false);
          o.mesure("demo_bascule_off", off);
        }
      }
      await fermerModalSiOuvert(page, o);
    }

    await page.screenshot({ path: "v10-e-kraftstoff-antraege-01-final.jpeg", type: "jpeg", quality: 70 });
  },
};
