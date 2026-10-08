// ============================================================
//  VT2609 · CE QUE LES SONDES vt2609-* PARTAGENT — l'oracle, le monde, les
//  lecteurs de montants. 10.09.2026. Copie de _vt10f-gemeinsam.mjs pointant
//  sur le second monde du cahier complet (15 Mitarbeiter m01…m15, 7
//  Baustellen B01…B07, même fenêtre 24.09→07.10.2026).
//
//  L'oracle (src/__tests__/vt2609/welt/orakel.json) est DÉRIVÉ des moteurs par
//  les bancs à blanc ; le monde (datensatz.json) est ce que le semis versera
//  dans staging. Aucune sonde vt2609-* ne sème ni n'écrit : elles relisent
//  l'écran et le comparent à l'oracle.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assurerAdministrator, aufDerMaison, swRuhe } from "./_a9-navi.mjs";
// 23.09.2026 — la seconde chance d anfang (voir plus bas).
import { kampagneKarteLesen, kampagneCoffreVorhanden, anmeldenVt2609ImFenster } from "../../oeil/vt2609-anmeldung.mjs";
// 24.09.2026 — l etat de l ecran se NOMME par la lecture de la page de garde
// (une seule grille pour l instrument et pour les recettes).
import { schirmLesen, schirmDeutung } from "../../gemeinsam.mjs";
// 24.09.2026 — le geste neutre qui ferme la fenetre de chargement de la
// Sentinelle apres chaque chargement de l instrument.
import { ladewacheSchliessen } from "../ladewache.mjs";

const lis = (rel) => JSON.parse(readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8"));
export const ORAKEL = lis("../../../../src/__tests__/vt2609/welt/orakel.json");
export const DATENSATZ = lis("../../../../src/__tests__/vt2609/welt/datensatz.json");
export const NAME = Object.fromEntries((DATENSATZ.mitarbeiter || []).map((m) => [m.id, m.name]));
export const BAUSTELLE = Object.fromEntries((DATENSATZ.baustellen || []).map((b) => [b.key, b.name]));
/** Les quinze ids (m01…m15) et les sept keys (B01…B07) du monde — jamais recopiés en dur ailleurs. */
export const MA_IDS = (DATENSATZ.mitarbeiter || []).map((m) => m.id);
export const KEYS = (DATENSATZ.baustellen || []).map((b) => b.key);

/** « 2915,20 € » — l'écran n'écrit pas de séparateur de milliers. */
export const eur = (n) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", useGrouping: false }).format(Number(n)).replace(/[  ]/g, " ");
export const norm = (t) => String(t || "").replace(/[\s  ]+/g, " ").trim();
/** Un montant lu à l'écran, en nombre : « 20.000,00 € » → 20000 ; « −25,00 € » → -25. */
export function zahl(t) {
  const s = norm(t).replace(/[−–]/g, "-").replace(/[^0-9,.\-]/g, "");
  if (!s) return null;
  const sansPunkt = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  const n = Number(sansPunkt);
  return Number.isFinite(n) ? n : null;
}
/** « 2025,00 € » se lit-il dans le texte, quel que soit le blanc devant € ? */
export const hatBetrag = (txt, n) => new RegExp(Number(n).toFixed(2).replace(".", ",") + "[" + String.fromCharCode(32, 160, 8239) + "]*€").test(String(txt || ""));
export const gleich = (a, b, eps = 0.005) => a != null && b != null && Math.abs(Number(a) - Number(b)) < eps;

/** Le texte visible de la page, blancs normalisés. */
export const seitenText = (page) => page.evaluate(() => {
  const c = document.querySelector(".content") || document.querySelector(".main") || document.body;
  return (c.innerText || "").replace(/\s+/g, " ");
});

/** La seconde chance d `anfang` : connecter le compte de campagne DANS la page
 *  de la recette. Rend { versucht, lebt, grund } et jamais le secret. */
async function zweiteChance(page) {
  const i = process.argv.indexOf("--profil");
  const profil = i >= 0 ? process.argv[i + 1] : null;
  const karte = kampagneKarteLesen(profil);
  const coffre = kampagneCoffreVorhanden();
  if (!karte.karte || !coffre.da) {
    return { versucht: false, lebt: false, grund: !karte.karte ? karte.befund : coffre.grund };
  }
  const uhrVorher = await page.evaluate(() => (window.__josanUhr ? window.__josanUhr.ziel() : null)).catch(() => null);
  const t0 = Date.now();
  try {
    if (uhrVorher) {
      const echt = await page.evaluate(() => window.__josanUhr.echt());
      await page.evaluate((iso) => window.__josanUhr.setzen(iso), new Date(echt).toISOString());
    }
    const geste = await anmeldenVt2609ImFenster(page, { karte: karte.karte, sekunden: 20 });
    return { versucht: true, lebt: !!geste.lebt, grund: geste.grund, zustand: geste.zustand, sekunden: geste.sekunden };
  } catch (e) {
    return { versucht: true, lebt: false, grund: `connexion dans la fenetre : ${String((e && e.message) || e).slice(0, 120)}` };
  } finally {
    if (uhrVorher) {
      const ziel = new Date(Date.parse(uhrVorher) + (Date.now() - t0)).toISOString();
      await page.evaluate((iso) => window.__josanUhr && window.__josanUhr.setzen(iso), ziel).catch(() => null);
    }
  }
}

/** Le début commun : la maison, puis le profil. Rend false si la session manque.
 *  11.09.2026 — UN COMPTE DE RÔLE N'A PAS DE BASCULE. Les profils de la campagne
 *  (material, kraftstoff, lohn, m01…m15) sont des comptes à profil unique : ni
 *  « Profil wechseln », ni groupe PROTOKOLL. « Administrator actif » y était faux à
 *  CHAQUE lauf (VT2609-RZ-mat-*.json : sonde ROUGE avec tous les gestes PASS), un
 *  rouge de cadre qui masque les vrais. Bascule présente → Administrator doit être
 *  actif ; bascule absente sous une barre latérale rendue → le compte EST son profil,
 *  et c'est un fait mesuré (`profil_einzig`), pas un défaut. */
export async function anfang(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  // 17.09.2026 — LE MOTIF NE SE JETTE PLUS, ET L ATTENTE VAUT 60 s. Le master
  // du second tour a rendu trente-deux « session absente » en 35 s : la
  // machine etait a 242 Mo libres, l app ne s etait pas posee en 25 s, et
  // aufDerMaison le DISAIT (« aucune barre de travail en 25s — dernier ecran
  // lu : … ») ; la recette montee (be-montieren) ne recevait qu un booleen.
  // Le motif est garde sur la fonction (anfang.letzterGrund) pour que le
  // BLOCKED nomme ce que l ecran montrait : un formulaire de connexion est
  // une session perdue, un ecran vide est une machine sans memoire.
  anfang.zweiteChance = null;
  let maison = await aufDerMaison(page, o, 60);
  // 23.09.2026 — LA SECONDE CHANCE, DANS LA FENETRE QUI MESURE. Le 17.09, les
  // trente-deux « session absente » du master ne venaient pas d un profil
  // vide : le lanceur avait VU la session vivante dans sa fenetre de
  // controle (rapport VT2609-RZ-master-rz-be-master.json, sitzung VIVANTE,
  // barre laterale rendue), puis la page de la recette, ouverte ensuite, est
  // tombee sur le formulaire. Le lanceur ne connecte un compte de campagne que
  // si SA fenetre voit le formulaire (schirm.mjs, `kampagneAnmeldungErlaubt`) ;
  // ici, personne ne le rattrapait. La reparation est celle de K-1715 §2,
  // deja au lanceur : la session nait DANS la fenetre qui mesure, par le
  // coffre des comptes de campagne, horloge remise a l heure vraie le temps de
  // la connexion. Seulement pour un profil qui porte une carte de campagne
  // (JOSAN-VT2609.json) ; jamais pour le profil maitre de Wilfrid, qui n en
  // porte pas. Le secret ne sort jamais de `anmeldenVt2609ImFenster`.
  if (!maison.ok && /formulaire de connexion/.test(String(maison.grund || ""))) {
    anfang.zweiteChance = await zweiteChance(page);
    if (anfang.zweiteChance.lebt) maison = await aufDerMaison(page, o, 60);
  }
  // 24.09.2026 — LE SERVICE WORKER AU BUILD DE LA PAGE AVANT LE PREMIER GESTE
  // (voir `swRuhe`, _a9-navi.mjs). Au tour 5, la premiere page de chaque
  // profil apres la bascule a ete renaviguee par l activation du service
  // worker AU MILIEU du semoir. On attend ici que cela soit fait (240 s au
  // plus, par le fait, jamais par un delai) ; si la page a ete renaviguee, la
  // maison est reattendue (240 s) avant de continuer. Un desaccord qui
  // persiste ne bloque pas la recette : il est mesure et dit.
  anfang.swRuhe = null;
  if (maison.ok) {
    anfang.swRuhe = await swRuhe(page, o);
    if (typeof o.mesure === "function") o.mesure("sw_ruhe", anfang.swRuhe);
    if (anfang.swRuhe.navigiert) maison = await aufDerMaison(page, o, 240);
  }
  o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
  anfang.letzterGrund = maison.ok ? "" : maison.grund
    + (anfang.zweiteChance ? ` ; seconde chance dans la fenetre : ${anfang.zweiteChance.grund}` : "")
    + (anfang.swRuhe && anfang.swRuhe.navigiert ? " ; apres le rechargement impose par le service worker" : "");
  if (!maison.ok) return false;
  // 24.09.2026 — LA FENETRE DE CHARGEMENT DE LA SENTINELLE SE FERME ICI, PAR
  // UN VRAI GESTE, juste avant le premier acte de l instrument (le choix du
  // profil d `assurerAdministrator`, l envoi de la file, la premiere
  // recette) : un `element.click()` ne la fermait jamais, et ce que la
  // recette faisait ecrire passait pour une ecriture de l app au chargement
  // (S1). Le point est un fond prouve inerte ; aucun point sur, aucun clic
  // (voir ../ladewache.mjs).
  await ladewacheSchliessen(page, o, { wo: "anfang" });
  // 24.09.2026 — le compte connecte SANS fiche (impasse « Kein Mitarbeiter-
  // Datensatz ») n a ni barre laterale ni tabbar : il n y a rien a assurer, et
  // `assurerAdministrator` y rendrait un rouge de cadre. La recette de
  // l ancre mitarbeiter-sans-fiche relit l ecran elle-meme.
  if (maison.maOhneAkte) {
    o.mesure("profil_einzig", "mitarbeiter_ohne_akte");
    o.ok(true, "compte Mitarbeiter sans fiche : l'impasse est la seule maison de ce compte, rien à assurer");
    return true;
  }
  const profil = await page.evaluate(() => ({
    nav: !!document.querySelector(".side-nav"),
    // 17.09.2026 — LA COQUILLE DU MITARBEITER N A PAS DE BARRE LATERALE, ET LA
    // GARDE CI-DESSOUS L EXIGEAIT. Un compte mNN rend `.maapp` et sa
    // `nav.tabbar` (App.jsx l.13060 et l.13154), jamais `.side-nav` : la
    // branche « compte a profil unique » ne prenait donc JAMAIS pour les
    // quinze hommes. `assurerAdministrator` etait appele, ne trouvait ni barre
    // laterale ni bouton Administrator, rendait false, et la recette ecrivait
    // « Administrator actif » en ROUGE a chaque lauf — un rouge de CADRE qui
    // masque les vrais, exactement celui que le commentaire du 11.09 decrit
    // pour les recettes Material. Le lanceur, lui, savait deja lire cette
    // coquille (gemeinsam.mjs l.259 a l.264) ; cette fonction ne l avait pas
    // recu. Constat rendu par la flotte qui ecrivait les recettes du bloc BE,
    // qui a eu raison de ne pas corriger un fichier partage.
    maApp: !!document.querySelector(".maapp") || !!document.querySelector("nav.tabbar"),
    protokoll: [...document.querySelectorAll(".side-grp-h")].some((b) => /PROTOKOLL/.test((b.innerText || "").trim())),
    // 12.09.2026 — CETTE DETECTION VISAIT UN MOT ALLEMAND, et la langue est
    // devenue propre a chaque POSTE le meme jour (Wortlaut n°208 : « la langue
    // se change aussi localement », `josan:anzeige`). Un profil Chrome laisse
    // en francais par une mesure precedente aurait lu « Changer de profil », la
    // bascule serait passee pour absente, et la recette aurait cru tenir un
    // compte a profil unique. On vise la CLASSE, qu'aucune langue ne traduit.
    bascule: !!document.querySelector(".side-wechsel"),
  }));
  if (profil.maApp) {
    o.mesure("profil_einzig", "mitarbeiter");
    o.ok(true, "compte Mitarbeiter : la coquille .maapp / nav.tabbar n'a ni barre latérale ni bascule de profil, rien à assurer");
    return true;
  }
  if (profil.nav && !profil.protokoll && !profil.bascule) {
    o.mesure("profil_einzig", true);
    o.ok(true, "compte à profil unique : aucune bascule « Profil wechseln », rien à assurer");
    return true;
  }
  o.ok(await assurerAdministrator(page, o), "Administrator actif");
  await warteschlangeLeeren(page, o);
  return true;
}

// ============================================================
//  24.09.2026 — LA SESSION PERDUE AU MILIEU D UN LOT.
//
//  MESURE (tour 5 du bloc BE, paquet index-Bc8aVToH, BEWEIS-BE-master.jsonl,
//  lignes du 2026-09-24T02:28:20Z ; rapport VT2609-RZ-master-rz-be-master.json
//  du commit 94123557). La session du master est ouverte : `anfang` voit la
//  barre laterale, « Administrator actif », le menu porte 62 entrees et
//  System-Health est trouvee par `data-view`. Trois ancres jouent, puis le
//  rechargement de master-journal-leeren rend « ni barre laterale ni porte
//  Profil wählen 90 s apres le rechargement ». `anfang` ne passe qu une fois
//  par lot : les 26 ancres suivantes ont joue sur le FORMULAIRE DE CONNEXION
//  et ecrit « entree absente du groupe ». Le rapport le prouve deux fois :
//  `navi_gruppe_fehlt_system/_team/_verwaltung/_protokoll` valent `[]` (AUCUN
//  en-tete de groupe dans la page), et master-4 relit les boutons du
//  formulaire (« Mitarbeiter », « Disposition », « 👁 », « Anmelden »,
//  « Passwort vergessen? » : AuthGate.jsx l.765-781). Le menu n etait ni
//  replie, ni renomme, ni filtre par un droit : il n y avait plus de session.
//
//  LA REPARATION EST CELLE D ANFANG, AU MOMENT OU LE FAIT ARRIVE. Quand
//  l ecran montre le formulaire de connexion, la session renait DANS la page
//  de la recette par la seconde chance d `anfang` (le coffre des comptes de
//  campagne, `anmeldenVt2609ImFenster` : le secret ne sort jamais de
//  l instrument, aucune recette ne le tape ni ne le lit — REZEPTE §1.3), la
//  maison est reattendue (240 s), et le profil est repris comme `anfang` le
//  reprend. UNE tentative ratee par page suffit : les appels suivants rendent
//  aussitot le meme motif, et aucune ancre ne paie 240 s pour une page morte.
//
//  ON NE CACHE PAS LA PERTE, ON LA MESURE. Chaque releve rend ce que la page
//  montrait (le titre de l ecran : « Deine Sitzung ist abgelaufen » y dit que
//  l app a ferme la session elle-meme, AuthGate.jsx l.346), si la cle
//  `sb-*-auth-token` etait encore au magasin, son echeance en clair et s il
//  restait de quoi la relever — jamais le jeton, les trois memes faits que
//  `sitzungBefund` du lanceur — et l heure de la page contre l heure vraie.
//  POURQUOI la session tombe n est pas etabli par les fichiers du tour 5 ;
//  cette mesure est celle qui le tranchera, ce module ne l invente pas.
// ============================================================
const nachholenVersuche = new WeakMap();
const LEBENDE_ZUSTAENDE = ["angemeldet", "profilwahl", "angemeldet_ma", "ma_ohne_akte"];

/** L etat NOMME de l ecran (la grille `schirmDeutung` de la page de garde) et
 *  les faits non secrets de la session du magasin. Ne jette jamais. */
export async function sitzungsLage(page) {
  let zustand = "unlesbar", titel = null;
  try {
    const v = await schirmLesen(page);
    zustand = schirmDeutung(v);
    titel = v.titel || null;
  } catch (e) { titel = `lecture impossible : ${String((e && e.message) || e).slice(0, 100)}`; }
  const magazin = await page.evaluate(() => {
    const echt = window.__josanUhr ? window.__josanUhr.echt() : Date.now();
    const uhr = window.__josanUhr ? { seite: window.__josanUhr.ziel(), echt: new Date(echt).toISOString() } : null;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!/^sb-.+-auth-token$/.test(String(k || ""))) continue;
        let s = null;
        try { const o = JSON.parse(localStorage.getItem(k)); s = (o && o.currentSession) || o; } catch { s = null; }
        const e = Number(s && s.expires_at);
        const lisible = Number.isFinite(e) && e > 0;
        return {
          cle: k,
          jeton_da: !!(s && typeof s.access_token === "string" && s.access_token.length),
          echeance: lisible ? new Date(e * 1000).toISOString() : null,
          perime_a_l_heure_vraie: lisible ? e * 1000 <= echt : null,
          relevable: !!(s && typeof s.refresh_token === "string" && s.refresh_token.length),
          uhr,
        };
      }
      return { cle: null, jeton_da: false, uhr };
    } catch (e) { return { cle: null, lesefehler: String((e && e.message) || e).slice(0, 80), uhr }; }
  }).catch(() => null);
  return { zustand, titel, magazin };
}

/** Le formulaire de connexion est-il a l ecran ? Alors la session renait par
 *  la seconde chance d `anfang`. Rend `{ noetig:false, zustand }` quand
 *  l ecran n est PAS le formulaire ; sinon `{ noetig:true, lebt, wo, vorher,
 *  zweite_chance, maison, rolle, s, anzahl, grund }`. Ne jette jamais. */
export async function sitzungNachholen(page, o, { wo = null } = {}) {
  const lage = await sitzungsLage(page);
  if (lage.zustand !== "anmeldeformular") return { noetig: false, zustand: lage.zustand };
  const t0 = Date.now();
  const bisher = nachholenVersuche.get(page) || { anzahl: 0, gescheitert: null };
  if (bisher.gescheitert) {
    return { noetig: true, lebt: false, wo, vorher: lage, s: 0, wiederholt: true, anzahl: bisher.anzahl,
      grund: `formulaire de connexion a l ecran ; la session de cette page est deja tombee`
        + (bisher.gescheitert.wo ? ` (constat : « ${bisher.gescheitert.wo} »)` : "")
        + ` et la seconde chance a echoue (${bisher.gescheitert.grund}) : aucune nouvelle tentative sur cette page` };
  }
  let zc;
  try { zc = await zweiteChance(page); } catch (e) { zc = { versucht: true, lebt: false, grund: String((e && e.message) || e).slice(0, 120) }; }
  let maison = { ok: false, grund: zc.grund || "seconde chance non tentee" };
  if (zc.lebt) maison = await aufDerMaison(page, o, 240).catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 120) }));
  let rolle = null;
  if (maison.ok && !maison.maOhneAkte) {
    // La meme regle que la fin d `anfang` : la coquille du Mitarbeiter et le
    // compte a profil unique n ont rien a assurer ; tout autre compte reprend
    // l Administrator.
    const p = await page.evaluate(() => ({
      nav: !!document.querySelector(".side-nav"),
      maApp: !!document.querySelector(".maapp") || !!document.querySelector("nav.tabbar"),
      protokoll: [...document.querySelectorAll(".side-grp-h")].some((b) => /PROTOKOLL/.test((b.innerText || "").trim())),
      bascule: !!document.querySelector(".side-wechsel"),
    })).catch(() => null);
    if (p && !p.maApp && !(p.nav && !p.protokoll && !p.bascule)) rolle = await assurerAdministrator(page, o).catch(() => false);
    if (rolle !== false) await warteschlangeLeeren(page, o).catch(() => null);
  }
  const lebt = !!maison.ok && rolle !== false;
  const r = {
    noetig: true, lebt, wo, s: Math.round((Date.now() - t0) / 100) / 10, anzahl: bisher.anzahl + 1,
    vorher: lage,
    zweite_chance: { versucht: !!zc.versucht, lebt: !!zc.lebt, grund: zc.grund || null, sekunden: zc.sekunden == null ? null : zc.sekunden },
    maison: maison.ok ? (maison.wo || "maison") : (maison.grund || null),
    rolle,
    grund: lebt ? ""
      : !zc.lebt ? `formulaire de connexion a l ecran, et la seconde chance n a pas rouvert la session : ${zc.grund || "motif non rendu"}`
        : !maison.ok ? `la seconde chance a connecte le compte, mais la maison n est pas revenue : ${maison.grund}`
          : "la session est revenue, mais le role Administrator n a pas pu etre repris",
  };
  nachholenVersuche.set(page, { anzahl: r.anzahl, gescheitert: lebt ? null : { wo, grund: r.grund } });
  if (o && typeof o.mesure === "function") {
    o.mesure(`sitzung_nachgeholt_${r.anzahl}${wo ? "_" + String(wo).toLowerCase().replace(/[^a-z0-9]+/g, "_") : ""}`, r);
  }
  return r;
}

/** APRES UN `page.reload` : l un des etats vivants de la maison (barre
 *  laterale, choix du profil, coquille du Mitarbeiter, impasse sans fiche),
 *  attendu PAR ELEMENT, 240 s au plus — ou le formulaire de connexion, releve
 *  alors par `sitzungNachholen`. Le choix du profil ramene l Administrator.
 *  Rend `{ ok, s, wo, nachgeholt?, blockiert?, sitzung_verloren?, grund }` et
 *  ne jette jamais. `blockiert` dit a l appelant que l ecran n a RIEN
 *  contredit : la session est tombee, c est un BLOCKED, jamais un FAIL. */
export async function nachDemNeuladen(page, o, { sekunden = 240 } = {}) {
  const t0 = Date.now();
  const s = () => Math.round((Date.now() - t0) / 100) / 10;
  let lage = null;
  for (;;) {
    lage = await sitzungsLage(page);
    if (LEBENDE_ZUSTAENDE.includes(lage.zustand) || lage.zustand === "anmeldeformular") break;
    if (Date.now() - t0 > sekunden * 1000) break;
    await new Promise((r) => setTimeout(r, 700));
  }
  if (lage.zustand === "anmeldeformular") {
    const nachgeholt = await sitzungNachholen(page, o, { wo: "nach_dem_neuladen" });
    if (!nachgeholt.lebt) {
      return { ok: false, blockiert: true, sitzung_verloren: true, s: s(), nachgeholt,
        grund: `le rechargement est tombe sur le FORMULAIRE DE CONNEXION : la session du compte n est plus vivante, l ecran n a rien contredit — ${nachgeholt.grund}` };
    }
    return { ok: true, s: s(), wo: "session relevee apres le rechargement", nachgeholt };
  }
  if (!LEBENDE_ZUSTAENDE.includes(lage.zustand)) {
    return { ok: false, s: s(), lage,
      grund: `ni barre laterale, ni choix du profil, ni formulaire de connexion ${s()} s apres le rechargement (etat « ${lage.zustand} », ecran : « ${lage.titel || "illisible"} »)` };
  }
  // 24.09.2026 — le rechargement a pose une fenetre de chargement NEUVE : le
  // geste neutre la ferme avant le premier acte de l instrument (le choix du
  // profil, la relecture de la recette). Le chemin du formulaire plus haut
  // n en a pas besoin : la connexion tape et clique pour de vrai
  // (`page.click`, `page.type`), ce qui la ferme deja. Voir ../ladewache.mjs.
  await ladewacheSchliessen(page, o, { wo: "nach_dem_neuladen" });
  if (lage.zustand === "profilwahl") {
    const rolle = await assurerAdministrator(page, o).catch(() => false);
    if (!rolle) return { ok: false, s: s(), grund: "le role Administrator n a pas pu etre repris apres le rechargement (porte « Profil wählen »)" };
    return { ok: true, s: s(), wo: "Profil wählen → Administrator" };
  }
  return { ok: true, s: s(), wo: lage.zustand };
}

/** ============================================================
 *  12.09.2026 — LA FILE HORS LIGNE COUVRE L'ECRAN, ET ON LUI PARLAIT PAS.
 *
 *  MESURE : trois rouges en chaine sur l'Anfrage nr 19 de M01 (01, 02 et
 *  03.10). Le premier disait « aucune tuile « ⛽ » (Kraftstoff) sur l'ecran
 *  Antrage en 10 s », et citait ce que l'ecran montrait a la place :
 *  « Wieder online · 1 Anderung wartet — 1 wartet auf dein OK (die Sitzung war
 *  abgelaufen, als du sie eingegeben hast) ». Le bandeau de la file
 *  (OfflineLeiste.jsx) attendait une reponse, et rien ne la lui donnait : la
 *  recette suivante retrouvait le meme bandeau, et la suivante encore.
 *
 *  REPONDRE EST LE GESTE JUSTE, pas un contournement. Ces ecritures sont celles
 *  que la recette avait posees quand la session avait expire ; les envoyer est
 *  exactement ce que la doctrine B de la maison prescrit — la saisie reste et
 *  attend visiblement, la file reessaie, le serveur converge vers l'utilisateur.
 *  On vise `.off-btn`, une CLASSE : le libelle, lui, est traduit.
 *  ============================================================ */
export async function warteschlangeLeeren(page, o) {
  const lire = () => page.evaluate(() => {
    const l = document.querySelector(".off-leiste");
    if (!l) return null;
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = l.querySelector("button.off-btn");
    return { wartend: !!l.querySelector(".off-wartend"), bouton: !!b && !b.disabled, texte: n(l.innerText).slice(0, 160) };
  });
  const avant = await lire();
  if (!avant || !avant.wartend) return { geleert: false, grund: avant ? "rien n'attend" : "aucun bandeau" };
  if (!avant.bouton) { if (o) o.mesure("warteschlange", { ...avant, geleert: false, grund: "le bouton d'envoi est absent ou fermé" }); return { geleert: false, avant }; }
  await page.evaluate(() => { const b = document.querySelector(".off-leiste button.off-btn"); if (b && !b.disabled) b.click(); });
  // On mesure l'EFFET, jamais le clic : la file s'est-elle videe ?
  let apres = avant;
  for (let i = 0; i < 30 && apres && apres.wartend; i++) {
    await new Promise((r) => setTimeout(r, 500));
    apres = await lire();
  }
  const res = { geleert: !apres || !apres.wartend, avant: avant.texte, apres: apres ? apres.texte : null };
  if (o) o.mesure("warteschlange", res);
  return res;
}

/** Les lignes d'une table dont l'en-tête contient `kopfMuster` : chaque ligne = cellules texte.
 *
 *  AUDIT DU 09.10.2026 (lot 9, reporté du lot 5). La PREMIÈRE table de toute
 *  la page dont l'en-tête correspond était prise : un écran qui porte deux
 *  tables au même en-tête (une table de détail sous la table principale, le
 *  Journal d'un autre dépôt) faisait lire l'autre. `innerhalb` (facultatif,
 *  un sélecteur CSS de conteneur) borne la recherche ; un conteneur absent
 *  rend null, comme une table absente. */
export const tabelleLesen = (page, kopfMuster, { innerhalb = null } = {}) => page.evaluate((muster, innerhalb) => {
  const re = new RegExp(muster, "i");
  let wurzel = document;
  if (innerhalb) {
    try { wurzel = document.querySelector(innerhalb); } catch { wurzel = null; }
    if (!wurzel) return null;
  }
  const t = [...wurzel.querySelectorAll("table")].find((x) => re.test((x.querySelector("thead") || {}).innerText || ""));
  if (!t) return null;
  const kopf = [...t.querySelectorAll("thead th")].map((th) => th.innerText.replace(/\s+/g, " ").trim());
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td,th")].map((td) => td.innerText.replace(/\s+/g, " ").trim()));
  return { kopf, zeilen };
}, kopfMuster, innerhalb);

/** Un filtre PAR COLONNE pour `tabelleAbwarten` : `{ "<motif d'en-tête>":
 *  attendu }`, où `attendu` est un texte (ÉGALITÉ de la cellule, espaces
 *  normalisés), une RegExp, ou une fonction de la cellule. Toutes les
 *  colonnes nommées doivent tenir. Une colonne dont l'en-tête est introuvable
 *  ne tient jamais : un filtre qui ne trouve pas sa colonne ne laisse rien
 *  passer, il ne devient pas « tout ».
 *  POURQUOI. Un filtre « une cellule contient » trompe sur les nombres : la
 *  date « 03.12.2026 » contient le « 3 » d'une Menge, et le « 12 » aussi. */
export function spaltenFilter(spec) {
  const eintraege = Object.entries(spec || {});
  const nn = (s) => String(s === undefined || s === null ? "" : s).replace(/\s+/g, " ").trim();
  return (zeile, kopf) => eintraege.length > 0 && eintraege.every(([muster, soll]) => {
    const re = new RegExp(muster, "i");
    const i = (kopf || []).findIndex((k) => re.test(k));
    if (i < 0) return false;
    const zelle = nn(zeile[i]);
    if (soll instanceof RegExp) return soll.test(zelle);
    if (typeof soll === "function") return !!soll(zelle);
    return zelle === nn(soll);
  });
}

/** Relit une table EN BOUCLE jusqu'à ce que `filtre` y trouve au moins une ligne, ou
 *  jusqu'au plafond. Doctrine B (10.09) : la saisie reste et attend, la file réessaie,
 *  le serveur converge — une ligne du Journal peut n'apparaître que quelques secondes
 *  après le clic. Mesuré le 11.09 (26.09|material|1) : une lecture unique 2,4 s après
 *  « Ausgabe verbindlich buchen » rendait FAIL pour une Ausgabe qui existait, relue à
 *  l'écran dix-sept minutes plus tard. Rend { t, zeilen, gewartet_s } : `zeilen` = les
 *  lignes filtrées (vide si rien n'est venu), `t` = la dernière table lue (null si
 *  aucune table ne porte cet en-tête), `gewartet_s` = le temps réellement attendu.
 *
 *  AUDIT DU 09.10.2026 (lot 9) : `filtre` peut être, en plus d'une fonction
 *  de la ligne (qui reçoit maintenant aussi l'en-tête en second argument),
 *  un objet `{ "<motif d'en-tête>": attendu }` lu par `spaltenFilter` : la
 *  cellule de CETTE colonne, et non une cellule quelconque. `innerhalb`
 *  borne la table à un conteneur (voir `tabelleLesen`). */
export async function tabelleAbwarten(page, kopfMuster, filtre, { sekunden = 15, pas = 1000, innerhalb = null } = {}) {
  const depart = Date.now();
  const fin = depart + sekunden * 1000;
  const praed = typeof filtre === "function" ? filtre : spaltenFilter(filtre);
  let t = null, zeilen = [];
  for (;;) {
    t = await tabelleLesen(page, kopfMuster, { innerhalb });
    zeilen = t ? t.zeilen.filter((z) => praed(z, t.kopf)) : [];
    if (zeilen.length || Date.now() >= fin) break;
    await new Promise((r) => setTimeout(r, pas));
  }
  return { t, zeilen, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
}
