// ============================================================
//  RECETTE · LE CONTRÔLE DES CLÉS NE DÉNONCE PAS L'APP ELLE-MÊME
//  (§13.2 du Konzept Optimierung, audit du 08.08, récidive du 13.09).
//
//  CE QUI A ÉTÉ VU. 13.09.2026, écran System-Health en production :
//  « 🟠 1 Schlüssel außerhalb des Schemas — josan:anzeige », avec pour
//  action proposée « prüfen und umbenennen ». La clé est pourtant celle de
//  l'app : elle porte le réglage d'affichage de CET appareil depuis le
//  12.09 (thème, taille, police, langue — `UI_LOKAL_KEY`, ui-schrift.js).
//  La renommer coûterait à chacun ce qu'elle garde.
//
//  POURQUOI UNE RECETTE D'ÉCRAN, ALORS QU'UN BANC LE PROUVE DÉJÀ. Le banc
//  (praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js) prouve la
//  logique et la liste ; il ne peut pas prouver que le NAVIGATEUR écrit
//  bien cette clé-là, ni que l'écran la lit dans le même mot. Les deux
//  bouts ne se touchent qu'ici.
//
//  ELLE SE JOUE EN QUATRE TEMPS, et le troisième est celui qui compte :
//    ① on change la taille par la barre, comme un utilisateur : c'est l'APP
//      qui écrit `josan:anzeige` sur le poste, pas la sonde ;
//    ② System-Health : la carte des clés doit être VERTE, la clé présente ;
//    ③ TÉMOIN POSITIF — on pose une vraie intruse dans le stockage du poste
//      et l'on re-mesure : la carte DOIT passer à l'orange et la NOMMER.
//      Sans ce temps-là, un vert ne prouverait rien (le contrôle pourrait
//      être muet, ou la clé absente du relevé) ;
//    ④ on retire l'intruse, on rend la taille, et le vert revient.
//
//  CE QU'ELLE NE TOUCHE PAS : rien de l'entreprise. Les deux seules
//  écritures vivent dans le `localStorage` du profil Chrome de la V10 —
//  le réglage d'affichage de ce poste, et l'intruse qu'elle efface
//  elle-même. Aucun appel d'écriture ne part vers le serveur.
// ============================================================
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

const SCHLUESSEL = "josan:anzeige";
/** L'intruse du témoin positif : un nom qu'aucun préfixe admis ne couvre. */
const INTRUSE = "zzz-fremder-schluessel-probe";

/** Ce que le poste garde du réglage d'affichage. */
const lokalerSchluessel = (page) => page.evaluate((k) => {
  try { return localStorage.getItem(k) || ""; } catch { return ""; }
}, SCHLUESSEL);

/** Un cran de taille, par la barre du haut. Les boutons portent un titre
 *  TRADUIT : on vise la position dans le groupe, qu'aucune langue ne bouge. */
async function stufe(page, o, richtung) {
  const sel = richtung > 0 ? ".fs-grp button:last-of-type" : ".fs-grp button:first-of-type";
  const ok = await page.evaluate((s) => {
    const b = document.querySelector(s);
    if (!b || b.disabled) return false;
    b.click();
    return true;
  }, sel);
  await o.attendre(700);
  return ok;
}

/** « ↻ neu prüfen » — le pictogramme ne se traduit pas, le libellé si. */
async function neuPruefen(page, o) {
  const ok = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".linkbtn")]
      .find((x) => /↻/.test(x.innerText || ""));
    if (!b) return false;
    b.scrollIntoView({ block: "center" });
    b.click();
    return true;
  });
  await o.attendre(900);
  return ok;
}

/** La carte du contrôle ⑨, telle que l'écran la rend.
 *  La sévérité se lit dans la CLASSE de la carte (`gruen`/`orange`/`rot`),
 *  jamais dans un bouton voisin ni dans le seul pictogramme du titre. */
const schluesselKarte = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karten = [...document.querySelectorAll(".dg-liste .kf-item")];
  const treffer = karten.find((k) => /Schl(ü|ue)ssel/i.test(n((k.querySelector(".kf-item-t") || {}).innerText || "")));
  if (!treffer) {
    return { da: false, karten: karten.map((k) => n((k.querySelector(".kf-item-t") || {}).innerText || "")) };
  }
  const klassen = [...treffer.classList];
  const knopf = [...treffer.querySelectorAll("button.linkbtn")][0] || null;
  return {
    da: true,
    titel: n((treffer.querySelector(".kf-item-t") || {}).innerText || ""),
    klasse: klassen.includes("rot") ? "rot" : klassen.includes("orange") ? "orange"
      : klassen.includes("gruen") ? "gruen" : klassen.join(" "),
    aktion: n((treffer.querySelector(".kf-item-z") || {}).innerText || ""),
    // Ce que « Details » ouvre, quand il y a quelque chose à ouvrir.
    detailKnopf: knopf ? n(knopf.innerText) : null,
    betroffen: [...treffer.querySelectorAll(".dg-log .fns")].map((d) => n(d.innerText)),
  };
});

/** TOUTE la section « Automatische Prüfungen », telle qu'elle se lit.
 *  Consignée en MESURE, jamais en assertion : cette recette répond de la
 *  carte des clés, pas de la santé des dix autres contrôles. Un rouge pris
 *  ici pour un défaut d'ailleurs enverrait chercher la cause au mauvais
 *  endroit — mais un lecteur du rapport veut voir l'état complet du bandeau. */
const abschnittLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => /Automatische Pr(ü|ue)fungen/i.test(n((s.querySelector(".sec-t") || {}).innerText || "")));
  if (!sek) return { da: false };
  return {
    da: true,
    chip: n((sek.querySelector(".sec-act .kf-chip") || {}).innerText || ""),
    karten: [...sek.querySelectorAll(".dg-liste .kf-item")].map((k) => ({
      titel: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
      klasse: [...k.classList].filter((c) => c === "rot" || c === "orange" || c === "gruen").join("") || "—",
    })),
    nichtGeprueft: n((sek.querySelector(".dg-teil") || {}).innerText || ""),
  };
});

/** Ouvre le détail de la carte des clés, si elle en a un. */
async function detailOeffnen(page, o) {
  const ok = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karte = [...document.querySelectorAll(".dg-liste .kf-item")]
      .find((k) => /Schl(ü|ue)ssel/i.test(n((k.querySelector(".kf-item-t") || {}).innerText || "")));
    const b = karte && karte.querySelector("button.linkbtn");
    if (!b) return false;
    b.click();
    return true;
  });
  await o.attendre(400);
  return ok;
}

/** Attend que les auto-contrôles soient rendus — l'écran charge d'abord. */
async function karteAbwarten(page, o, sekunden = 20) {
  for (let i = 0; i < sekunden * 2; i++) {
    const k = await schluesselKarte(page);
    if (k.da) return k;
    await o.attendre(500);
  }
  return await schluesselKarte(page);
}

export const probe = {
  nom: "diagnose-schluessel-folgt-dem-code",
  braucht: "sitzung",
  origine: "Konzept Optimierung §13.2 · audit 08.08 et sa récidive du 13.09 — une clé de l'app n'est pas une intruse",
  joue: async (page, o) => {
    await page.setViewport({ width: 1400, height: 1000 });
    if (!(await anfang(page, o))) return;

    // ① Le réglage d'affichage : c'est l'APP qui l'écrit, pas la sonde.
    const vorher = await lokalerSchluessel(page);
    o.mesure("anzeige_vorher", vorher.slice(0, 120) || "(rien)");
    let geschoben = false;
    if (!vorher) {
      geschoben = await stufe(page, o, 1);
      o.mesure("taille_poussee", geschoben);
    }
    const nachher = await lokalerSchluessel(page);
    o.mesure("anzeige_nachher", nachher.slice(0, 120) || "(rien)");
    o.ok(!!nachher, `l'app garde « ${SCHLUESSEL} » sur le poste${nachher ? " : " + nachher.slice(0, 80) : ""}`);

    // ② L'écran System-Health, et sa carte des clés.
    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.ok(nav.ok, `écran System-Health ouvert${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) return;
    const gruen = await karteAbwarten(page, o);
    o.mesure("karte_mit_anzeige", gruen);
    o.ok(gruen.da, "la carte du contrôle des clés est rendue");
    o.ok(gruen.klasse === "gruen",
      `la clé de l'app ne se fait plus dénoncer — la carte dit « ${gruen.titel} »`
      + (gruen.betroffen.length ? ` (${gruen.betroffen.join(", ")})` : ""));
    // Un vert lu sans la clé ne prouverait rien : elle doit être là PENDANT.
    const waehrend = await lokalerSchluessel(page);
    o.ok(!!waehrend, "et la clé était bien sur le poste pendant la mesure");
    // L'état COMPLET du bandeau, pour qui lit le rapport (mesure, pas verdict).
    o.mesure("abschnitt_vor_der_intruse", await abschnittLesen(page));

    // ③ TÉMOIN POSITIF — une vraie intruse doit encore faire crier l'écran.
    await page.evaluate((k) => { try { localStorage.setItem(k, "1"); } catch { /* refusé */ } }, INTRUSE);
    await neuPruefen(page, o);
    let orange = await schluesselKarte(page);
    if (orange.da && !orange.betroffen.length) { await detailOeffnen(page, o); orange = await schluesselKarte(page); }
    o.mesure("karte_mit_intruse", orange);
    o.ok(orange.klasse === "orange" && orange.betroffen.includes(INTRUSE),
      `le contrôle crie encore pour une vraie intruse — « ${orange.titel} »`
      + (orange.betroffen.length ? ` (${orange.betroffen.join(", ")})` : " sans la nommer"));

    // ④ On rend le poste comme on l'a trouvé, et le vert revient.
    await page.evaluate((k) => { try { localStorage.removeItem(k); } catch { /* refusé */ } }, INTRUSE);
    await neuPruefen(page, o);
    const wieder = await schluesselKarte(page);
    o.mesure("karte_nach_aufraeumen", wieder);
    o.ok(wieder.klasse === "gruen", `l'intruse retirée, la carte redevient verte — « ${wieder.titel} »`);
    if (geschoben) {
      await stufe(page, o, -1);
      o.mesure("taille_gerendue", await lokalerSchluessel(page));
    }
    const rest = await page.evaluate((k) => {
      try { return localStorage.getItem(k); } catch { return null; }
    }, INTRUSE);
    o.ok(rest == null, "aucune trace laissée sur le poste par la sonde");
  },
};
