// ============================================================
//  BLOC BE · unterkunft · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S134  unterkunft-anlegen  Unterkünfte › + (Unterkunft anlegen)
//   S134  unterkunft-aendern  Unterkünfte › ✏️ Ändern
//   S135  unterkunft-loeschen  Unterkünfte › 🗑 Löschen
//   S135  unterkunft-einquartieren  Unterkünfte › + einquartieren (loger une équipe)
//   S136  unterkunft-belegung-datum  Unterkünfte › champs von/bis d'une Belegung (déplacer un séjour)
//   S136  unterkunft-auszieht-heute  Unterkünfte › ↩ zieht heute aus (freigeben)
//   S136  unterkunft-auszug-zuruecknehmen  Unterkünfte › ↺ Auszug zurücknehmen
//   S137  unterkunft-zahlung-erfassen-legacy  Unterkünfte › 💶 Zahlung erfassen (encaissement rapide)
//   S137  unterkunft-zahlung-loeschen-legacy  Unterkünfte › × (Zahlung löschen, legacy)
//   S137  unterkunft-zuordnung-anlegen  Baustellen › + Zuordnung anlegen
// ============================================================
//
//  CE QUE CE LOT MESURE, ET POURQUOI DE CETTE FACON.
//
//  1) NEUF DES DIX ANCRES SONT DES ETAGES D UN SEUL EDIFICE. Une maison nait
//     (anlegen), se corrige (aendern), loge quelqu un (einquartieren), le
//     sejour se deplace (belegung-datum), se clot (auszieht-heute), se rouvre
//     (auszug-zuruecknehmen), le loyer s encaisse (zahlung-erfassen) et se
//     defait (zahlung-loeschen), la maison se rattache a un chantier
//     (zuordnung-anlegen) et, un jour, s en va (loeschen). Aucune de ces
//     fonctions n existe sans la precedente. Le lot fabrique donc SA PROPRE
//     precondition A L ECRAN, jamais par la base : chaque ancre s assure que
//     la maison dont elle a besoin est la — en la creant par le formulaire
//     « + Neue Unterkunft » si elle manque — puis pose son geste. Une ancre
//     reste ainsi rejouable seule, dans la passe des rouges, sans dependre de
//     l ordre du lauf ni de ce qu une autre ancre a laisse derriere elle.
//
//  2) SEPT MARQUES DE MAISON, ET CE QU ELLES COUTENT. Les noms sont
//     `BE-UK <marque> <jour> #<rang>` — anlegen, aendern, belegung (les
//     QUATRE ancres de sejour partagent celle-la), zahlung, zahlung-weg,
//     loeschen, zuordnung. Le rang se compte A L ECRAN parmi les cartes qui
//     portent deja le meme prefixe, donc deux lancements du meme jour ne se
//     relisent jamais l un l autre (« rejouer ecrase et duplique »).
//     CINQ de ces maisons naissent avec `€/Monat = 0` et SANS Vertragsbeginn :
//     `monatsKostenAm` (logic.js l.472) rend alors 0, `aktivAb` rend null, et
//     elles n ajoutent AUCUN euro aux couts du Statistiker ni aucune ligne au
//     Zahlungsstand. Les DEUX maisons des ancres d argent, elles, doivent
//     couter quelque chose : sans Soll il n y a ni reste a proposer (S54) ni
//     paiement a effacer. Elles portent un loyer volontairement distinctif et
//     borne au seul mois d octobre (Vertrag 01.10 → 31.10) : 111,00 € pour
//     l encaissement, 222,00 € pour la suppression. C est le seul poids
//     financier que ce lot pose dans le monde, et il est dit ici.
//
//  3) LES QUATRE SEJOURS SONT DE VRAIS SALARIES. Un nom libre sans compte
//     fait naitre « Belegung ohne Mitarbeiter-Konto » chez trois profils, et
//     cette cloche ne s eteint JAMAIS (n°359) : elle polluerait l ecran des
//     autres lots pour toujours. Les quatre ancres de sejour logent donc M01,
//     M02, M03 et M04 — quatre hommes que le sol ne loge nulle part (les
//     habitants du monde sont M06 a M15, welt.js l.252) : aucun double loyer
//     ne nait, et la cloche « Unterkunft zugewiesen » part a l homme, ce qui
//     est exactement ce que la fiche annonce.
//     24.09 — SAUF `einquartieren`, qui ne laisse plus rien : voir le point 9.
//
//  9) (24.09) UN PASS DEPEND DE LA RELECTURE DE SON RETRAIT. Quatre tours ont
//     pose QUATRE sejours de M01 sur « BE-UK belegung 2026-10-07 #1 » (B1 a
//     B4, un par tour, jamais retires) et quatre cloches « Unterkunft
//     zugewiesen » chez M01. `einquartieren` pose desormais SA maison (« BE-UK
//     einquartieren <jour> #n », 0 € par mois, aucun contrat), y loge un NOM
//     LIBRE marque (« BE-UK Gast <jour> »), relit la ligne, recharge, la
//     relit, puis DETRUIT la maison par son 🗑 et relit son absence apres un
//     second rechargement. Le nom libre est voulu : la fiche l autorise (« un
//     salarie (ou un nom libre) »), et la cloche qu il fait naitre,
//     « Belegung ohne Mitarbeiter-Konto » (trois profils), est EXACTEMENT
//     celle que `loeschen` retire (n°359 : « seuls les gestes qui retirent
//     l occupation retirent la cloche : loeschen … »), alors que « Unterkunft
//     zugewiesen » d un salarie n a pas d id que la maison retire — elle
//     resterait chez l homme apres le retrait. La porte de retour (le 🗑) est
//     MESUREE avant de poser (`hausTuerMessen`) ; sans elle, rien n est pose.
//
//  4) LE LIT SE CHOISIT LIBRE, IL NE SE DEVINE PAS. `einquartieren` prend le
//     premier lit de `bettenListe(u)` qu AUCUNE ligne de la carte n occupe
//     deja. Un lit deja pris ne serait pas refuse (regle 15) — il ecrirait un
//     avertissement `bett_doppelt` et une cloche, pour rien. La recette lit
//     donc les lits OCCUPES avant de choisir.
//
//  5) UN CHAMP DE DATE NON CONTROLE NE PROUVE RIEN TANT QU ON N A PAS
//     RECHARGE. `DatumFeld` rend un `<input type=date>` en `defaultValue`
//     (UnterkunftHaeuser.jsx l.506 et l.510) : React ne le reecrit PAS au
//     re-rendu. Relire la valeur qu on vient d y taper ne mesurerait donc que
//     sa propre frappe — la forme la plus pure du faux vert. Les trois ancres
//     qui touchent les dates d un sejour DEJA AFFICHE (belegung-datum,
//     auszieht-heute, auszug-zuruecknehmen) attendent la fin des ecritures,
//     RECHARGENT la page, reviennent a l ecran et relisent alors un champ que
//     le magasin vient de repeindre. Les lignes NEUVES (einquartieren), elles,
//     naissent avec leur valeur : leur `defaultValue` EST la valeur ecrite.
//
//  6) UN STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN LIBELLE. La colonne
//     « Stand » du Zahlungsstand porte `tt(z.status)` — un mot traduit — et sa
//     classe `wchip green|amber|red` (l.551), qu aucune langue ne traduit.
//     C est la CLASSE qui tranche ; le mot n est que du materiau rendu dans
//     `lu`. De meme, l etat d un sejour ne se lit pas dans le bouton qui
//     PROPOSE le geste : « ↩ zieht heute aus » et « ↺ Auszug zurücknehmen »
//     sont deux boutons exclusifs (l.514-531) dont la presence EST l etat.
//
//  7) UN GESTE QUI PASSE PAR UNE QUESTION SE PROUVE AVEC SA BOITE. Trois des
//     dix fonctions ouvrent une `frage()` : ↺ Auszug zurücknehmen (Grund
//     Pflicht), × Zahlung löschen (Grund Pflicht, verrou du mois clos) et
//     🗑 Löschen (Grund Pflicht ET le mot a taper). Le mot exige n est PAS
//     ecrit en dur : la boite le peint elle-meme dans le `placeholder` du
//     champ (Bestaetigen.jsx l.124) et dans le `<b>` de son etiquette — on
//     tape ce que la boite demande, et la recette survit a une traduction de
//     « LÖSCHEN ». Un clic qui ouvre une boite ne rend ni erreur ni compte :
//     sans ce second temps, le vert serait fabrique.
//
//  8) AUCUN LIBELLE TRADUIT NE SERT DE CIBLE. Les formulaires se visent par
//     ce qu ils CONTIENNENT (`input[list=uk-manames]` pour einquartieren,
//     `input[type=month]` pour l encaissement, `textarea.ta` pour la
//     correction), les boutons d une carte par leur PICTOGRAMME de tete
//     (✏️ + 💶 🌍 🗑 ↩ ↺, ecrits en points de code plus bas), les champs par
//     leur TYPE et leur rang dans la grille — l ordre de `UkFelder`
//     (l.85-133), qui ne depend d aucune langue. Le compte `unterkunft` joue
//     en allemand, mais l instrument n en depend pas : la langue est locale au
//     poste depuis le 12.09.
//
//  CE QUE LE LOT LAISSE DERRIERE LUI : six maisons de recette (la septieme,
//  celle de `loeschen`, se detruit elle-meme, et depuis le 24.09 celle
//  d `einquartieren` aussi), trois sejours M02 a M04, un encaissement de
//  111,00 €, une maison a 222,00 € restee due, et une Zuordnung de 2 tetes
//  sur VT2609-B07. Rien de tout cela ne touche le plan, la paie, ni un
//  montant que l oracle attend des Baustellen. RESTE D AVANT LE 24.09 : les
//  quatre sejours de M01 (B1 a B4) sur « BE-UK belegung 2026-10-07 #1 », que
//  plus aucun geste ne pose ; aucune porte ne retire UNE occupation (seul le
//  🗑 de la maison entiere les emporte, avec M02 a M04).
// ============================================================
import { warten, schreibungenAbwarten, maName, baustelleName, hatBetrag } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
// 09.10.2026, audit lot 1 : le lit d une occupation et la maison d une
// Zuordnung sont des JosanWahl (clause 459) ; voir leurs deux gestes.
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";
// 24.09 — le guetteur de toasts partage (arme AVANT le clic, survit aux
// rechargements) : un refus de la porte vit 2,6 s, un sondage le rate.
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";

// ------------------------------------------------------------
//  LES PICTOGRAMMES DE TETE, en points de code : ils ne dependent ni de
//  l encodage de ce fichier, ni d une police, ni d une traduction.
// ------------------------------------------------------------
const IC = {
  stift: "✏",        // ✏️ Ändern (le selecteur de variante ️ suit)
  plus: "+",              // +  einquartieren · Neue Unterkunft
  geld: "\u{1F4B6}",      // 💶 Zahlung erfassen
  globus: "\u{1F30D}",    // 🌍 km berechnen
  korb: "\u{1F5D1}",      // 🗑  Löschen
  aus: "↩",          // ↩  zieht heute aus
  kreis: "↺",        // ↺  Auszug zurücknehmen
  ort: "\u{1F4CD}",       // 📍 Adresse
  bau: "\u{1F3D7}",       // 🏗  Baustelle
  vertrag: "\u{1F4C4}",   // 📄 Vertrag
  bett: "\u{1F6CF}",      // 🛏  Plätze frei / Bett
  tel: "☎",          // ☎  Kontakt
  person: "\u{1F464}",    // 👤 Eigentümer
  notiz: "\u{1F4DD}",     // 📝 Bemerkungen
};

/** Les onglets du cockpit, par leur PICTOGRAMME de tete (hors tt(), donc
 *  jamais traduit). 01.10.2026 (clause 310, semoir be-hub) : on les visait
 *  par leur RANG (« leur ordre ne l est pas », disait ce commentaire) ; le
 *  30.09 la F2 a pose « 🧭 Entscheidung » EN TETE (UnterkunftBereich.jsx
 *  l.337) et la decision 51 du 01.10 y fait atterrir le module : le rang 1
 *  ouvrait l Übersicht, qui ne rend ni `.uk-karte` ni `.uk-empty`, et le
 *  moyeu du jeudi tombait « ecran Unterkünfte non atteint ». L ordre bouge,
 *  le pictogramme reste (l.337-341 : 🧭 📊 🏠 🏗 📄). */
const REITER = { entscheidung: "\u{1F9ED}", uebersicht: "\u{1F4CA}", haeuser: "\u{1F3E0}",
  baustellen: "\u{1F3D7}", vertraege: "\u{1F4C4}" };

/** Ce que ce lot ecrit dans les champs libres, pour qu un humain qui tombe
 *  dessus sache d ou ca vient. */
const HERKUNFT = "VT2609 · bloc BE";

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT (locaux expres : un lot ne modifie aucun fichier
//  partage, et n en depend que pour ce qui existe deja).
// ------------------------------------------------------------

/** Relit la page jusqu a ce que `fn` rende quelque chose de vrai, ou jusqu au
 *  cap. Une navigation en cours tue un evaluate (« Execution context was
 *  destroyed ») : ce n est pas un resultat, c est une page qui bouge — on
 *  reessaie au lieu de conclure. */
async function abwarten(page, fn, arg = null, sekunden = 15) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    if (r) return r;
    if (Date.now() > fin) return null;
    await warten(400);
  }
}

/** Ce que les toasts de la maison disent en ce moment (App.jsx l.1892). Un
 *  refus de porte (mois clos, droit retire, collision d ecriture) passe par
 *  la, et par rien d autre. */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts [data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) })));

/** Le jour LOCAL de l horloge de la page, en ISO. L horloge du lauf est posee
 *  au jour du geste : on ne devine pas la date, on la lit. */
const heuteIso = (page) => page.evaluate(() => {
  const d = new Date();
  const p2 = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
});

/** Un toast de collision d ecriture (§6 du contrat) : ce n est pas un defaut
 *  de l application, c est une autre main sur la meme clef. */
const kollision = (toasts) => (toasts || []).some((t) => /zwischenzeitlich|neue Version/i.test(t.text || ""));

/** Comparaison de deux textes d ecran : blancs normalises, casse ignoree.
 *  Certaines pastilles sont mises en CAPITALES par le CSS — on ne compare
 *  jamais une casse peinte par une feuille de style. */
const gleichText = (a, b) => String(a || "").replace(/\s+/g, " ").trim().toLowerCase()
  === String(b || "").replace(/\s+/g, " ").trim().toLowerCase();

// ------------------------------------------------------------
//  ATTEINDRE L ECRAN — le menu, puis l onglet.
// ------------------------------------------------------------

/** Le cockpit Unterkunft. `naviZu` conclut sur l EGALITE du libelle actif,
 *  qui est traduit ; quand il refuse, on relit `data-view`, le seul nom
 *  unique du menu — un rouge d instrument ne doit pas se lire comme un ecran
 *  absent. Le profil `unterkunft` atterrit deja sur cette vue (roles.js
 *  l.201) : on ne navigue alors pas du tout. */
async function zumBereich(page, o) {
  const schon = await page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return !!document.querySelector(".uk-bereich") && (!b || b.getAttribute("data-view") === "unterkunft");
  });
  let nav = { ok: true, wie: "deja sur la vue" };
  if (!schon) {
    const r = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft", { vue: "unterkunft" });
    nav = { ok: r.ok, wie: r.ok ? "menu" : "refuse", grund: r.grund || "", aktiv: r.aktiv };
    if (!nav.ok) {
      const parVue = await abwarten(page, () => {
        const b = document.querySelector(".side-grp-items button.on");
        return b && b.getAttribute("data-view") === "unterkunft" ? { view: "unterkunft" } : null;
      }, null, 8);
      if (parVue) nav = { ok: true, wie: "data-view", hinweis: r.grund || "" };
    }
  }
  if (!nav.ok) return nav;
  const da = await abwarten(page, () => (document.querySelector(".uk-bereich") ? { da: true } : null), null, 20);
  if (!da) return { ok: false, grund: "l ecran Unterkunft ne rend aucun `.uk-bereich` en 20 s", ...nav };
  return nav;
}

/** Ouvre un onglet du cockpit par son PICTOGRAMME et attend que le contenu
 *  soit la (le squelette `.skel-karte` precede les vues tant que les cinq
 *  requetes du module n ont pas abouti). La barre est attendue elle aussi :
 *  le cockpit peut etre monte avant elle. */
async function reiter(page, bild) {
  const leiste = await abwarten(page, () => {
    const bs = [...document.querySelectorAll(".uk-bereich .seg2.wide button")];
    return bs.length >= 4 ? { knoepfe: bs.length } : null;
  }, null, 20);
  if (!leiste) return { ok: false, grund: "la barre d onglets du cockpit (.uk-bereich .seg2.wide button) ne rend pas ses onglets en 20 s" };
  const k = await page.evaluate((p) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const bs = [...document.querySelectorAll(".uk-bereich .seg2.wide button")];
    const b = bs.find((x) => n(x.textContent).startsWith(p));
    if (!b) return { ok: false, grund: `aucun onglet « ${p} » dans la barre du cockpit (rendus : ${bs.map((x) => n(x.textContent).slice(0, 24)).join(" · ")})` };
    if (!/\bon\b/.test(b.className)) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    return { ok: true, beschriftung: n(b.textContent).slice(0, 40) };
  }, bild);
  if (!k.ok) return k;
  const bereit = await abwarten(page, (p) => {
    if (document.querySelector(".uk-bereich .skel-karte")) return null;
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".uk-bereich .seg2.wide button")].find((x) => n(x.textContent).startsWith(p));
    return b && /\bon\b/.test(b.className) ? { aktiv: true } : null;
  }, bild, 30);
  if (!bereit) return { ok: false, grund: `l onglet « ${bild} » n est pas devenu actif, ou le cockpit est reste sur son squelette (.skel-karte) plus de 30 s`, ...k };
  await warten(600);
  return { ok: true, ...k };
}

/** L ecran des maisons : le cockpit, puis l onglet ②, puis la preuve que la
 *  liste est peinte (une carte, ou l etat vide nomme). */
async function zuHaeusern(page, o) {
  const b = await zumBereich(page, o);
  if (!b.ok) return b;
  const r = await reiter(page, REITER.haeuser);
  if (!r.ok) return r;
  const liste = await abwarten(page, () => {
    const karten = [...document.querySelectorAll(".uk-bereich .uk-karte")];
    if (karten.length || document.querySelector(".uk-bereich .uk-empty")) return { karten: karten.length };
    return null;
  }, null, 25);
  if (!liste) return { ok: false, grund: "l onglet Unterkünfte ne rend ni carte (.uk-karte) ni etat vide (.uk-empty) en 25 s" };
  return { ok: true, wie: b.wie, karten: liste.karten };
}

/** L ecran des chantiers (onglet ③). */
async function zuBaustellen(page, o) {
  const b = await zumBereich(page, o);
  if (!b.ok) return b;
  const r = await reiter(page, REITER.baustellen);
  if (!r.ok) return r;
  const liste = await abwarten(page, () => {
    const sek = [...document.querySelectorAll(".uk-bereich section.sec")];
    return sek.length >= 2 ? { sektionen: sek.length } : null;
  }, null, 25);
  if (!liste) return { ok: false, grund: "l onglet Baustellen ne rend pas ses deux sections (BEDARF JE BAUSTELLE et ZUORDNUNGEN) en 25 s" };
  return { ok: true, wie: b.wie, sektionen: liste.sektionen };
}

/** ATTENDRE LA FIN DES ECRITURES, PUIS RECHARGER, PUIS REVENIR. Le seul moyen
 *  de prouver un champ de date NON CONTROLE : le magasin doit repeindre le
 *  champ, pas notre frappe. §7.16 du contrat : on ne recharge jamais par
 *  dessus une ecriture en vol. */
async function neuLadenUndZurueck(page, o, wohin = "haeuser") {
  // 24.09 : 240 s, la regle commune du bloc BE (une commande de ce module met
  // une a trois minutes a rendre la main sous le balayage ; 60 s rechargeait
  // encore par dessus une ecriture en file).
  const ecritures = await schreibungenAbwarten(page, 240);
  try { await page.reload({ waitUntil: "networkidle2" }); }
  catch (e) { return { ecritures, zurueck: { ok: false, grund: `le rechargement a echoue : ${String((e && e.message) || e).slice(0, 120)}` } }; }
  await warten(2500);
  // 24.09 — LA COQUILLE D ABORD. Apres un rechargement, l app passe par son
  // ecran de demarrage (`.boot`) puis par « Lädt … » (`.laedt`) avant de
  // monter la coquille ; sous famine memoire, bien plus que 2,5 s. Le tour 3
  // a lu cette attente comme « aucune barre laterale » et a rendu cinq
  // verdicts en moins d une seconde chacun. On attend l element, 240 s.
  const schale = await abwarten(page, () => ((document.querySelector(".side-nav") || document.querySelector(".uk-bereich"))
    ? { da: true } : null), null, 240);
  if (!schale) {
    const sieht = await page.evaluate(() => ({ boot: !!document.querySelector(".boot"), laedt: !!document.querySelector(".laedt"),
      anmeldung: !!document.querySelector("input[type=password]") })).catch(() => null);
    return { ecritures, zurueck: { ok: false, grund: `apres le rechargement, ni coquille (.side-nav) ni ecran Unterkunft en 240 s — l ecran montre : ${JSON.stringify(sieht)}` } };
  }
  const zurueck = wohin === "baustellen" ? await zuBaustellen(page, o) : await zuHaeusern(page, o);
  return { ecritures, zurueck };
}

// ------------------------------------------------------------
//  LIRE UNE CARTE DE MAISON — tout ce qu elle DIT, sans rien interpreter.
// ------------------------------------------------------------
const karteLesen = (page, name) => page.evaluate((t) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karten = [...document.querySelectorAll(".uk-bereich .uk-karte")];
  const k = karten.find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
  if (!k) {
    return { da: false, karten: karten.length,
      namen_auf_dem_schirm: karten.slice(0, 20).map((x) => n((x.querySelector(".uk-name") || {}).innerText).slice(0, 60)) };
  }
  const fakt = (ic) => {
    const s = [...k.querySelectorAll(".uk-fakten span")].map((x) => n(x.innerText)).find((x) => x.startsWith(ic));
    return s ? n(s.slice(ic.length)) : null;
  };
  // LA LIGNE D UN SEJOUR se reconnait a son `data-testid` (l.481), jamais a
  // sa place : le tableau du Zahlungsstand a la meme grammaire de colonnes.
  const belegungen = [...k.querySelectorAll("tbody tr")]
    .filter((tr) => tr.querySelector("td[data-testid^=uk-haus-zeile-]"))
    .map((tr) => {
      const wer = tr.querySelector("td[data-testid^=uk-haus-zeile-]");
      const bett = tr.querySelector("td[data-testid^=uk-bett-zeile-]");
      const daten = [...tr.querySelectorAll("input[type=date]")];
      const zellen = [...tr.querySelectorAll("td")].map((td) => n(td.innerText));
      return {
        id: String(wer.getAttribute("data-testid")).replace("uk-haus-zeile-", ""),
        wer: n(wer.innerText),
        wer_warnung: !!wer.querySelector(".wchip.red"),
        bett: bett ? n(bett.innerText) : null,
        bett_warnung: !!(bett && bett.querySelector(".wchip.red")),
        von: daten[0] ? daten[0].value : (zellen[2] || ""),
        bis: daten[1] ? daten[1].value : (zellen[3] || ""),
        felder_editierbar: daten.length === 2,
        knoepfe: [...tr.querySelectorAll("td button")].map((b) => ({ text: n(b.innerText).slice(0, 40), zu: !!b.disabled })),
      };
    });
  // LA LIGNE DU ZAHLUNGSSTAND se reconnait a sa premiere cellule : un mois
  // « 2026-10 », que rien d autre sur cette carte n ecrit.
  const stand = [...k.querySelectorAll("tbody tr")]
    .filter((tr) => !tr.querySelector("td[data-testid^=uk-haus-zeile-]")
      && /^\d{4}-\d{2}$/.test(n((tr.querySelector("td") || {}).innerText)))
    .map((tr) => {
      const zellen = [...tr.querySelectorAll("td")].map((td) => n(td.innerText));
      const chip = tr.querySelector(".wchip");
      return { monat: zellen[0] || null, soll: zellen[1] || null, bezahlt: zellen[2] || null,
        stand_text: chip ? n(chip.innerText) : null, stand_klasse: chip ? String(chip.className) : null };
    });
  return {
    da: true,
    name: n((k.querySelector(".uk-name") || {}).innerText),
    chips: [...k.querySelectorAll(".uk-kopf .wchip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className) })),
    adresse: fakt("\u{1F4CD}"), baustelle: fakt("\u{1F3D7}"), km: fakt("\u{1F30D}"),
    vertrag: fakt("\u{1F4C4}"), plaetze: fakt("\u{1F6CF}"), kontakt: fakt("☎"),
    eigentuemer: fakt("\u{1F464}"), notiz: fakt("\u{1F4DD}"),
    fakten: [...k.querySelectorAll(".uk-fakten span")].map((x) => n(x.innerText).slice(0, 90)),
    belegungen,
    zahlungsstand: stand,
    zahlungen: [...k.querySelectorAll(".uk-zahlungen .wchip")].map((z) => ({
      text: n(z.innerText), loeschbar: !!z.querySelector("button.edp-del") })),
    aktionen: [...k.querySelectorAll(".uk-akt button")].map((b) => ({ text: n(b.innerText).slice(0, 40), zu: !!b.disabled })),
    formulare: [...k.querySelectorAll(".fgrid")].map((f) => (f.querySelector("input[list=uk-manames]") ? "beleg"
      : f.querySelector("input[type=month]") ? "zahlung"
        : f.querySelector("textarea.ta") ? "aendern" : "unbekannt")),
  };
}, name);

/** Attend que la carte de cette maison dise CE QUE `pruefen` demande. Une
 *  ecriture peut mettre quelques secondes a se relire (doctrine B) : on relit
 *  en boucle avant de conclure, jamais une fois apres un delai devine. */
async function karteAbwarten(page, name, pruefen, sekunden = 25) {
  const fin = Date.now() + sekunden * 1000;
  let k = null;
  for (;;) {
    k = await karteLesen(page, name);
    let gut = false;
    try { gut = !!pruefen(k); } catch { gut = false; }
    if (gut) return { ok: true, karte: k };
    if (Date.now() > fin) return { ok: false, karte: k };
    await warten(600);
  }
}

/** Clique un bouton des ACTIONS d une carte, par son pictogramme de tete. On
 *  vise la FEUILLE (un `button` de `.uk-akt`), jamais son emballage, et on
 *  rend le rectangle du clic : un element hors ecran reste « clique » sans
 *  effet, et il faut pouvoir le dire. */
async function karteKlick(page, name, ic) {
  const r = await page.evaluate(({ t, g }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
    if (!k) return { ok: false, grund: `aucune carte « ${t} » sur l onglet Unterkünfte` };
    const akt = k.querySelector(".uk-akt");
    if (!akt) return { ok: false, grund: `la carte « ${t} » ne porte aucun bloc d actions (.uk-akt) : le droit d ecrire dans le domaine unterkunft est refuse a ce compte (darfIchSchreiben, UnterkunftHaeuser.jsx l.180)` };
    const alle = [...akt.querySelectorAll("button")];
    const kand = alle.filter((b) => n(b.innerText).startsWith(g) && !b.disabled && b.getClientRects().length > 0);
    if (!kand.length) {
      return { ok: false, grund: `aucun bouton actif commencant par « ${g} » dans les actions de « ${t} »`,
        vorhanden: alle.map((b) => ({ text: n(b.innerText).slice(0, 40), zu: !!b.disabled })) };
    }
    const b = kand[0];
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    b.click();
    return { ok: true, geklickt: n(b.innerText), kandidaten: kand.map((x) => n(x.innerText)),
      rechteck: { x: Math.round(q.x), y: Math.round(q.y), b: Math.round(q.width), h: Math.round(q.height) },
      im_bild: q.width > 0 && q.height > 0 && q.bottom > 0 && q.top < (window.innerHeight || 0) };
  }, { t: name, g: ic });
  await warten(700);
  return r;
}

// ------------------------------------------------------------
//  LES FORMULAIRES — vises par ce qu ils CONTIENNENT, jamais par un titre.
//
//  `neu`      : la carte « + Neue Unterkunft » (une `.fgrid`, aucun `.uk-akt`)
//  `zuordnung`: la carte « + Neue Zuordnung » (meme signature, onglet ③)
//  `aendern`  : la `.fgrid` d une carte qui porte un `textarea.ta`
//  `beleg`    : celle qui porte `input[list=uk-manames]`
//  `zahlung`  : celle qui porte `input[type=month]`
//
//  Les champs se visent par leur TYPE et leur RANG dans la grille : l ordre
//  de `UkFelder` (UnterkunftHaeuser.jsx l.85-133) ne depend d aucune langue,
//  alors que les etiquettes `<label>` sont toutes passees par `tt()`.
//    input.inp (texte)   0 Name · 1 Adresse · 2 Baustelle · 3 Kontakt · 4 Eigentümer
//    input[type=number]  0 km · 1 Plätze · 2 €/Monat
//    input[type=date]    0 Vertrag von · 1 bis
//    select.inp          0 Typ
//    textarea.inp        0 Bemerkungen
// ------------------------------------------------------------

/** Pose une valeur dans un champ du formulaire, et reveille React par les
 *  evenements qu il ecoute. `blur` en plus pour les champs qui n ecrivent
 *  qu au `onBlur`. La racine du formulaire se retrouve DANS l evaluate : une
 *  fonction envoyee au navigateur ne voit pas la portee de ce module, donc la
 *  meme dizaine de lignes se relit dans les trois outils qui suivent. */
const feldSetzen = (page, { haus = "", form, feld, index = 0, wert, blur = false }) => page.evaluate((a) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karten = [...document.querySelectorAll(".uk-bereich .uk-karte")];
  const wurzel = (a.form === "neu" || a.form === "zuordnung")
    ? karten.filter((k) => k.querySelector(".fgrid") && !k.querySelector(".uk-akt")).pop() || null
    : (() => {
      const k = karten.find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(a.haus));
      if (!k) return null;
      const marke = { aendern: "textarea.ta", beleg: "input[list=uk-manames]", zahlung: "input[type=month]" }[a.form];
      return [...k.querySelectorAll(".fgrid")].find((f) => f.querySelector(marke)) || null;
    })();
  if (!wurzel) return { ok: false, grund: `le formulaire « ${a.form} » n est pas ouvert${a.haus ? ` sur la carte « ${a.haus} »` : ""}` };
  const els = [...wurzel.querySelectorAll(a.feld)].filter((e) => e.getClientRects().length > 0);
  const el = els[a.index];
  if (!el) return { ok: false, grund: `aucun champ « ${a.feld} » de rang ${a.index} dans le formulaire « ${a.form} » (${els.length} vu(s))` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
    : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  if (el.tagName === "SELECT") {
    const opts = [...el.options];
    const opt = opts.find((x) => x.value === String(a.wert) || (a.wert && n(x.text).includes(String(a.wert))));
    if (!opt) return { ok: false, grund: `aucune option « ${a.wert} »`, optionen: opts.map((x) => ({ wert: x.value, text: n(x.text).slice(0, 60) })) };
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gesetzt: el.value, sichtbar: n(opt.text) };
  }
  el.focus();
  setter.call(el, String(a.wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  if (a.blur) el.blur();
  // UN CHAMP QUI REFUSE UNE VALEUR LA REND VIDE, SANS RIEN DIRE : une date
  // impossible (« 2026-11-31 ») laisse `value` a "". Sans ce controle, la
  // recette croirait avoir saisi ce que le champ a jete.
  if (el.value === "" && String(a.wert) !== "") {
    return { ok: false, gesetzt: "", gewollt: String(a.wert),
      grund: `le champ « ${a.feld} » de rang ${a.index} a refuse la valeur « ${a.wert} » et l a rendu vide (type ${el.type || el.tagName})` };
  }
  return { ok: true, gesetzt: el.value };
}, { haus, form, feld, index, wert, blur });

/** Le dernier jour du mois d une date ISO — « 2026-10-07 » rend
 *  « 2026-10-31 ». Ecrire « -31 » en dur poserait une date impossible en
 *  novembre, et le champ la jetterait en silence. */
function monatsEnde(tag) {
  const [j, m] = String(tag).split("-").map(Number);
  const d = new Date(Date.UTC(j, m, 0));
  return `${j}-${String(m).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/** Ce que le formulaire PORTE en ce moment — la preuve de ce qu il propose
 *  (le mois pre-rempli, le reste du mois : S54). */
const formLesen = (page, { haus = "", form }) => page.evaluate((a) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karten = [...document.querySelectorAll(".uk-bereich .uk-karte")];
  const wurzel = (a.form === "neu" || a.form === "zuordnung")
    ? karten.filter((k) => k.querySelector(".fgrid") && !k.querySelector(".uk-akt")).pop() || null
    : (() => {
      const k = karten.find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(a.haus));
      if (!k) return null;
      const marke = { aendern: "textarea.ta", beleg: "input[list=uk-manames]", zahlung: "input[type=month]" }[a.form];
      return [...k.querySelectorAll(".fgrid")].find((f) => f.querySelector(marke)) || null;
    })();
  if (!wurzel) return { da: false };
  const lis = (sel) => [...wurzel.querySelectorAll(sel)].map((e) => e.value);
  return { da: true,
    texte: lis("input.inp:not([type=number]):not([type=month])"),
    zahlen: lis("input[type=number]"),
    daten: lis("input[type=date]"),
    monate: lis("input[type=month]"),
    auswahl: [...wurzel.querySelectorAll("select")].map((s) => ({ wert: s.value, optionen: [...s.options].map((x) => n(x.text)) })),
    knoepfe: [...wurzel.querySelectorAll(".fakt button")].map((b) => ({ text: n(b.innerText).slice(0, 40), klasse: String(b.className), zu: !!b.disabled })) };
}, { haus, form });

/** Le bouton PRIMAIRE du formulaire (Anlegen · Speichern · Einquartieren ·
 *  Erfassen). Sa PLACE et sa classe ne sont pas traduites, son libelle si.
 *  Un bouton ferme n est jamais « clique » : il dit pourquoi dans son title,
 *  et on rapporte ce motif tel quel. */
const formKlickPrim = async (page, { haus = "", form }) => {
  const r = await page.evaluate((a) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karten = [...document.querySelectorAll(".uk-bereich .uk-karte")];
    const wurzel = (a.form === "neu" || a.form === "zuordnung")
      ? karten.filter((k) => k.querySelector(".fgrid") && !k.querySelector(".uk-akt")).pop() || null
      : (() => {
        const k = karten.find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(a.haus));
        if (!k) return null;
        const marke = { aendern: "textarea.ta", beleg: "input[list=uk-manames]", zahlung: "input[type=month]" }[a.form];
        return [...k.querySelectorAll(".fgrid")].find((f) => f.querySelector(marke)) || null;
      })();
    if (!wurzel) return { ok: false, grund: `le formulaire « ${a.form} » n est pas ouvert` };
    const b = wurzel.querySelector(".fakt button.btn-prim");
    if (!b) return { ok: false, grund: `aucun bouton .btn-prim dans le formulaire « ${a.form} »` };
    if (b.disabled) return { ok: false, grund: `bouton ferme : ${b.getAttribute("title") || "sans motif"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    b.click();
    return { ok: true, geklickt: n(b.innerText),
      rechteck: { x: Math.round(q.x), y: Math.round(q.y), b: Math.round(q.width), h: Math.round(q.height) },
      im_bild: q.width > 0 && q.height > 0 && q.bottom > 0 && q.top < (window.innerHeight || 0) };
  }, { haus, form });
  await warten(900);
  return r;
};

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (components/Bestaetigen.jsx).
//
//  LE MOTIF DEVIENT OBLIGATOIRE — ET DEUX CHAMPS SE RESSEMBLENT. Une boite
//  peut desormais porter EN MEME TEMPS le champ du MOTIF et celui du MOT a
//  taper, et les deux sont des `.inp.frage-voll`. Ils ne se distinguent NI par
//  leur etiquette (tout passe par `tt()`, la maison parle six langues), NI par
//  leur placeholder (le motif en a un aussi : `eingabe.platzhalter`, l.107 et
//  l.111). Le seul discriminateur qui ne depende d aucune langue vit dans le
//  markup lui-meme (Bestaetigen.jsx l.104-125) :
//    · le champ du MOTIF est un `textarea.frage-voll` quand
//      `eingabe.mehrzeilig`, sinon un `input.frage-voll` SANS
//      `autocapitalize="characters"` ;
//    · le champ du MOT est TOUJOURS un `input.frage-voll` AVEC
//      `autocapitalize="characters"` (plus `autocomplete=off`,
//      `spellcheck=false`), et son `placeholder` EST le mot demande ;
//    · dans le DOM le bloc du motif precede toujours celui du mot (l.98 puis
//      l.115) : on RAPPORTE ce rang, on ne s en sert pas pour trancher.
//
//  Le bouton de validation n ouvre que lorsque les DEUX conditions sont
//  remplies — `frei = wortStimmt(wort, wortEingabe) && textOk` (l.47), et
//  `textOk = !eingabe.pflicht || !!freitext.trim()` (l.46). On remplit donc
//  TOUT ce que la boite demande avant de juger. Un bouton reste ferme APRES la
//  saisie est un FAIT QU ON DIT — avec le champ encore vide et le `title` du
//  bouton, qui nomme ce qui manque (l.146-149) — jamais un bouton qu on force.
// ------------------------------------------------------------

/** Ce qu on ecrit dans le champ du motif : la marque du lot, l ancre jouee et
 *  le jour de l horloge, devant la phrase qui explique le geste. Ce champ
 *  obligatoire devient ainsi une TRACE — chaque geste destructeur de la
 *  recette se reconnait ensuite dans le Verlauf et sur les cartes, et au tour
 *  suivant la recette retrouve SON propre geste au lieu d en poser un second
 *  (c est l idempotence que ces lots viennent de recevoir). La forme reprend
 *  celle des noms de maison de ce lot : `BE-UK <marque> <jour>`. */
const grundMitMarke = (anker, tag, satz) => `BE-UK ${anker} ${tag} · ${HERKUNFT} — ${satz}`;

/** Ce que la boite MONTRE en ce moment : son titre, son texte, ses blocs
 *  (chacun nomme par sa NATURE, lue dans le markup) et l etat de son bouton
 *  primaire. Envoyee telle quelle au navigateur, elle sert aussi bien a
 *  attendre l ouverture qu a relire l etat apres la saisie. */
const frageLesen = () => {
  const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
  if (!b) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bloecke = [...b.querySelectorAll(".frage-blk")].map((blk, rang) => {
    const f = blk.querySelector("textarea.frage-voll, input.frage-voll");
    const istWort = !!f && f.tagName === "INPUT"
      && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    return {
      rang,
      art: f ? (istWort ? "wort" : "grund") : (blk.querySelector(".frage-geheim") ? "geheimnis" : "ohne-feld"),
      mehrzeilig: !!f && f.tagName === "TEXTAREA",
      etikett: n((blk.querySelector(".frage-lbl") || {}).innerText).slice(0, 120),
      // Le mot se lit DANS la boite — placeholder (l.124), sinon le `<b>` de
      // l etiquette (l.118) — jamais ecrit en dur : la recette survit a une
      // traduction de « LÖSCHEN ».
      wort: istWort
        ? (n(f.getAttribute("placeholder")) || n(((blk.querySelector(".frage-lbl b")) || {}).textContent) || null)
        : null,
      feld: !!f,
      wert: f ? n(f.value).slice(0, 140) : null,
    };
  });
  const k = b.querySelector(".m-actions button.btn-prim");
  return {
    titel: n((b.querySelector(".modal-h b") || {}).innerText).slice(0, 160),
    text: n((b.querySelector(".frage-t") || {}).innerText).slice(0, 200),
    details: n((b.querySelector(".frage-det") || {}).innerText).slice(0, 320),
    gefahr: n((b.querySelector(".antrag-ic") || {}).innerText) === "\u{1F5D1}",
    bloecke,
    knopf: k ? { text: n(k.innerText).slice(0, 40), zu: !!k.disabled, titel: k.getAttribute("title") || null } : null,
  };
};

/** Lit la boite, remplit TOUT ce qu elle demande — le motif avec la marque du
 *  lot, le mot avec ce que la boite exige elle-meme — attend que son bouton
 *  s ouvre, valide, et dit si la boite s est refermee. */
async function frageBestaetigen(page, grund, sekunden = 10) {
  const offen = await abwarten(page, frageLesen, null, sekunden);
  if (!offen) return { boite: null, valide: false, grund: "aucune boite frage() ne s est ouverte (.modal-bg .modal.frage-box absent) : le geste n a pose aucune question, ou le clic n a pas porte" };

  const gefuellt = await page.evaluate((g) => {
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    if (!b) return { ok: false, grund: "la boite s est refermee avant la saisie" };
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // CES CHAMPS SONT CONTROLES PAR REACT : poser `.value` ne suffit pas, il
    // faut le setter natif du prototype puis un `input` qui bouillonne.
    const poser = (el, v) => {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.focus(); setter.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const gesetzt = [];
    for (const blk of [...b.querySelectorAll(".frage-blk")]) {
      const f = blk.querySelector("textarea.frage-voll, input.frage-voll");
      if (!f) continue;   // le bloc d un `geheimnis` : champ en lecture seule
      const istWort = f.tagName === "INPUT"
        && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      if (istWort) {
        const w = n(f.getAttribute("placeholder")) || n(((blk.querySelector(".frage-lbl b")) || {}).textContent);
        poser(f, w);
        gesetzt.push({ art: "wort", verlangt: w, gesetzt: n(f.value) });
      } else {
        poser(f, String(g || ""));
        gesetzt.push({ art: "grund", gesetzt: n(f.value).slice(0, 140), leer: !n(f.value) });
      }
    }
    return { ok: true, gesetzt };
  }, grund);

  // Le bouton s ouvre au re-rendu qui suit la saisie : on ATTEND cet etat, on
  // ne devine pas un delai. Cinq secondes, puis on relit ce que la boite
  // montre — c est cet etat-la qui expliquera un refus.
  await abwarten(page, () => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim")
      || document.querySelector(".frage-box .m-actions button.btn-prim");
    return b && !b.disabled ? { offen: true } : null;
  }, null, 5);
  const nach = await page.evaluate(frageLesen);

  const valide = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim") || document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton .btn-prim dans la boite" };
    if (b.disabled) return { ok: false, zu: true, titel: b.getAttribute("title") || null, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
  });
  await warten(1000);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));

  // ON NE CONTOURNE PAS UN CHAMP. Si le bouton reste ferme apres que tout a
  // ete rempli, le motif nomme le ou les champs encore vides ET le titre du
  // bouton ferme, qui dit lui-meme ce qui manque.
  let motif = "";
  if (!valide.ok) {
    if (valide.zu) {
      const leer = ((nach && nach.bloecke) || []).filter((x) => x.feld && !x.wert)
        .map((x) => `${x.art} (« ${x.etikett} »)`);
      motif = `le bouton « ${valide.text || ""} » de la boite reste FERME apres que tous ses champs ont ete remplis`
        + ` — title « ${valide.titel || "sans motif"} » ; `
        + (leer.length ? `champ(s) encore vide(s) : ${leer.join(" ; ")}` : "aucun champ n est reste vide a la relecture")
        + `. Un bouton ferme ne se force pas, et la porte du magasin ne s appelle pas par dessus l ecran.`;
    } else motif = valide.grund;
  }
  return { boite: offen, gefuellt, valide: !!valide.ok, geklickt: valide.text || null,
    grund: motif, boite_reste: reste, boite_nach_der_saisie: nach };
}

/** UNE BOITE LA OU LA RECETTE N EN ATTEND AUCUNE. Le changement du jour ajoute
 *  des confirmations sur des gestes qui agissaient DIRECTEMENT ; la liste
 *  donnee n en nomme aucun de ce lot, mais un clic qui ouvre une question ne
 *  rend ni erreur ni compte (10e forme du faux vert) et la recette resterait
 *  plantee. Si une boite est deja la, on la remplit et on la valide comme les
 *  autres — et on le DIT dans `lu` : un ecran qui a change de forme ne doit
 *  jamais passer pour un ecran inchange. */
async function frageFallsOffen(page, grund) {
  const da = await page.evaluate(() => !!(document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box")));
  if (!da) return null;
  return frageBestaetigen(page, grund, 3);
}

// ------------------------------------------------------------
//  FABRIQUER LA PRECONDITION — UNE MAISON, PAR LE FORMULAIRE DE LA MAISON.
// ------------------------------------------------------------

/** Le nom de la maison de recette : l ancre, le jour de l horloge, et un rang
 *  compte A L ECRAN. Deux lancements du meme jour ne se relisent donc jamais
 *  l un l autre. */
async function hausNameBauen(page, marke, tag) {
  const praefix = `BE-UK ${marke} ${tag}`;
  const schon = await page.evaluate((p) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".uk-bereich .uk-karte .uk-name")]
      .map((x) => n(x.innerText)).filter((x) => x.includes(p)).length;
  }, praefix);
  return { praefix, name: `${praefix} #${schon + 1}`, schon };
}

/** LE GESTE DE L ANCRE « anlegen », reutilise comme precondition par les
 *  autres ancres. Ouvre rien (le formulaire est toujours la), le remplit,
 *  enregistre, et RELIT la carte nee. Rend tout ce qui a ete lu en chemin. */
async function hausAnlegen(page, o, felder) {
  const nav = await zuHaeusern(page, o);
  if (!nav.ok) return { ok: false, etappe: "ecran", nav, grund: nav.grund };

  const form = await formLesen(page, { form: "neu" });
  if (!form.da) {
    return { ok: false, etappe: "formular", nav, grund: "la carte « + Neue Unterkunft » n est pas rendue : le droit d ecrire dans le domaine unterkunft est refuse a ce compte (darfIchSchreiben, UnterkunftHaeuser.jsx l.727)" };
  }

  const gesetzt = {
    name: await feldSetzen(page, { form: "neu", feld: "input.inp:not([type=number]):not([type=date])", index: 0, wert: felder.name }),
    adresse: await feldSetzen(page, { form: "neu", feld: "input.inp:not([type=number]):not([type=date])", index: 1, wert: felder.adresse || "" }),
    baustelle: felder.baustelle ? await feldSetzen(page, { form: "neu", feld: "input.inp:not([type=number]):not([type=date])", index: 2, wert: felder.baustelle }) : { ok: true, gesetzt: "" },
    kontakt: await feldSetzen(page, { form: "neu", feld: "input.inp:not([type=number]):not([type=date])", index: 3, wert: felder.kontakt || "" }),
    eigentuemer: await feldSetzen(page, { form: "neu", feld: "input.inp:not([type=number]):not([type=date])", index: 4, wert: felder.eigentuemer || "" }),
    km: await feldSetzen(page, { form: "neu", feld: "input[type=number]", index: 0, wert: felder.km == null ? 0 : felder.km }),
    plaetze: await feldSetzen(page, { form: "neu", feld: "input[type=number]", index: 1, wert: felder.plaetze == null ? 0 : felder.plaetze }),
    kostenMonat: await feldSetzen(page, { form: "neu", feld: "input[type=number]", index: 2, wert: felder.kostenMonat == null ? 0 : felder.kostenMonat }),
    notiz: await feldSetzen(page, { form: "neu", feld: "textarea.inp", index: 0, wert: felder.notiz || HERKUNFT }),
  };
  if (felder.typ) gesetzt.typ = await feldSetzen(page, { form: "neu", feld: "select.inp", index: 0, wert: felder.typ });
  if (felder.vertragsBeginn) gesetzt.vertragsBeginn = await feldSetzen(page, { form: "neu", feld: "input[type=date]", index: 0, wert: felder.vertragsBeginn });
  if (felder.vertragsEnde) gesetzt.vertragsEnde = await feldSetzen(page, { form: "neu", feld: "input[type=date]", index: 1, wert: felder.vertragsEnde });

  const fehlt = Object.entries(gesetzt).filter(([, v]) => !v.ok);
  if (fehlt.length) {
    return { ok: false, etappe: "felder", nav, gesetzt,
      grund: `le formulaire de creation n offre pas tous ses champs : ${fehlt.map(([k, v]) => `${k} — ${v.grund}`).join(" ; ")}` };
  }
  await warten(400);
  const vorher = await formLesen(page, { form: "neu" });

  const klick = await formKlickPrim(page, { form: "neu" });
  if (!klick.ok) return { ok: false, etappe: "speichern", nav, gesetzt, klick, grund: klick.grund };

  // 24.09 : attente PAR ELEMENT jusqu a 240 s (regle du bloc BE).
  let karte = await karteAbwarten(page, felder.name, (k) => k.da, 240);
  let toasts = await toastsLesen(page);
  if (!karte.ok && kollision(toasts)) {
    // §6 du contrat : une collision d ecriture n est pas un defaut de l app.
    // On relit l etat reel apres rechargement, et on rejoue UNE fois.
    await neuLadenUndZurueck(page, o, "haeuser");
    karte = await karteAbwarten(page, felder.name, (k) => k.da, 20);
    toasts = await toastsLesen(page);
  }
  if (!karte.ok) {
    return { ok: false, etappe: "relecture", nav, gesetzt, vorher, klick, toasts, karte: karte.karte,
      grund: `« ${klick.geklickt} » a ete clique et aucune carte « ${felder.name} » n a ete relue en 240 s sur l onglet Unterkünfte`
        + (toasts.length ? ` — toasts : ${JSON.stringify(toasts).slice(0, 220)}` : " — aucun toast") };
  }
  const ecritures = await schreibungenAbwarten(page, 45);
  return { ok: true, nav, gesetzt, formular_vor_dem_klick: vorher, klick, toasts, karte: karte.karte, ecritures };
}

/** La maison de CETTE ancre : celle d un lancement precedent si elle est
 *  encore la, sinon une neuve. Une ancre rejouee seule fabrique donc ce dont
 *  elle a besoin, sans dependre d une autre. */
async function hausSicherstellen(page, o, marke, tag, felder = {}) {
  const nav = await zuHaeusern(page, o);
  if (!nav.ok) return { ok: false, nav, grund: nav.grund };
  const praefix = `BE-UK ${marke} ${tag}`;
  // Le titre de la carte est « 🏠 <nom> · <Typ> » : on ne garde que le nom,
  // depuis le prefixe jusqu au separateur de type. Un nom trop large ferait
  // rater les selecteurs qui cherchent la carte par son nom.
  const vorhanden = await page.evaluate((p) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const namen = [...document.querySelectorAll(".uk-bereich .uk-karte .uk-name")]
      .map((x) => n(x.innerText))
      .filter((x) => x.includes(p))
      .map((x) => x.slice(x.indexOf(p)).split(" · ")[0].trim());
    return namen.length ? namen[namen.length - 1] : null;
  }, praefix);
  if (vorhanden) {
    const k = await karteLesen(page, vorhanden);
    return { ok: true, name: vorhanden, neu: false, karte: k };
  }
  const nom = await hausNameBauen(page, marke, tag);
  const angelegt = await hausAnlegen(page, o, { name: nom.name, ...felder });
  if (!angelegt.ok) return { ok: false, neu: true, name: nom.name, anlegen: angelegt, grund: angelegt.grund };
  return { ok: true, name: nom.name, neu: true, anlegen: angelegt, karte: angelegt.karte };
}

// ------------------------------------------------------------
//  24.09 — LA MAISON D ESSAI QUI S EN VA.
//
//  Le quatrieme tour a montre ce que coute un geste pose sans retrait : quatre
//  sejours de M01 sur « BE-UK belegung 2026-10-07 #1 », un par tour, et trois
//  Zuordnungen « BE-Probe Zuordnung » posees sur une maison DU MONDE
//  (VT2609-U01 Mannheim), dont deux rouvertes par le tour 4. Regle du bloc
//  BE : un PASS depend de la RELECTURE de son retrait.
//
//  LA SEULE PORTE QUI RETIRE SANS RIEN LAISSER est le 🗑 de la maison :
//  `unterkunftRepository.loeschen` (repository.js, ancre
//  `async loeschen(id, akteur, grund)`) emporte en cascade les Belegungen
//  et les Zuordnungen de la maison, retire les cloches `uk-belegt-namenlos`,
//  `uk-haus-doppelt` et `uk-kap` qu elles avaient posees, et ne connait AUCUN
//  verrou de mois (le mois d octobre peut etre clos, elle passe). Aucune
//  porte ne retire UNE occupation ni UNE Zuordnung. Les gestes qui en posent
//  une posent donc LEUR maison, marquee dans son nom, et la detruisent dans
//  le meme geste.
//
//  Ces outils sont EXPORTES : le lot 2 s en sert pour ses deux ancres de
//  Zuordnung. L espace de noms importe par la recette montee ne lit que
//  `GESTE` et `SAAT` (be-montieren.mjs) ; ces exports n y changent rien.
// ------------------------------------------------------------

/** LA PORTE DE RETOUR, MESUREE AVANT DE POSER (lecon du 17.09 : un geste qui
 *  ne sait pas se defaire ne se pose pas). Le 🗑 d une carte ne depend que de
 *  `darfIchSchreiben` (UnterkunftHaeuser.jsx, bloc `.uk-akt`), le meme pour
 *  toutes les cartes : on le LIT sur une carte deja la, sans cliquer. */
export async function hausTuerMessen(page, o) {
  const nav = await zuHaeusern(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran Unterkünfte non atteint : ${nav.grund}` };
  const r = await page.evaluate((korb) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karten = [...document.querySelectorAll(".uk-bereich .uk-karte")];
    for (const k of karten) {
      const b = [...k.querySelectorAll(".uk-akt button")].find((x) => n(x.innerText).startsWith(korb));
      if (b) return { da: true, aktiv: !b.disabled, karte: n((k.querySelector(".uk-name") || {}).innerText).slice(0, 80) };
    }
    return { da: false, karten: karten.length, mit_aktionen: karten.filter((k) => k.querySelector(".uk-akt")).length };
  }, IC.korb);
  if (!r.da) {
    return { ok: false, lu: r, grund: `aucune carte de l onglet Unterkünfte n offre « 🗑 Löschen » (${r.karten} carte(s), ${r.mit_aktionen} avec un bloc d actions) : une maison d essai ne pourrait pas etre retiree, donc rien n est pose` };
  }
  if (!r.aktiv) return { ok: false, lu: r, grund: `« 🗑 Löschen » est rendu DESACTIVE sur « ${r.karte} » : une maison d essai ne pourrait pas etre retiree, donc rien n est pose` };
  return { ok: true, lu: r };
}

/** Les maisons dont le nom porte ce prefixe, telles que l onglet les montre
 *  (le nom seul, sans le « · <Typ> » du titre de carte). */
export async function hausReste(page, o, praefix) {
  const nav = await zuHaeusern(page, o);
  if (!nav.ok) return { ok: false, namen: [], grund: `ecran Unterkünfte non atteint : ${nav.grund}` };
  const namen = await page.evaluate((p) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".uk-bereich .uk-karte .uk-name")]
      .map((x) => n(x.innerText)).filter((x) => x.includes(p))
      .map((x) => x.slice(x.indexOf(p)).split(" · ")[0].trim());
  }, praefix);
  return { ok: true, namen };
}

/** La maison d essai d un geste : `BE-UK <marke> <jour> #<rang>`, 0 € par
 *  mois, aucun contrat — elle n ajoute aucun euro a aucune statistique. */
export async function hausProbeAnlegen(page, o, marke, tag, felder = {}) {
  const nav = await zuHaeusern(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran Unterkünfte non atteint : ${nav.grund}` };
  const nom = await hausNameBauen(page, marke, tag);
  const angelegt = await hausAnlegen(page, o, { kostenMonat: 0, ...felder, name: nom.name });
  return angelegt.ok ? { ok: true, name: nom.name, karte: angelegt.karte, klick: angelegt.klick, ecritures: angelegt.ecritures }
    : { ok: false, name: nom.name, etappe: angelegt.etappe, grund: angelegt.grund, anlegen: angelegt };
}

/** Le 🗑 d UNE maison, boite comprise (le mot a taper ET le motif), relu
 *  SANS recharger (la carte quitte la liste, attendue par element 240 s),
 *  puis les ecritures a zero (240 s), UN rechargement, et la relecture de
 *  l absence. Un refus de la porte (toast `err`/`warn`, lu par le guetteur
 *  arme AVANT le clic) est cite mot pour mot. */
export async function hausProbeLoeschen(page, o, name, grund) {
  const nav = await zuHaeusern(page, o);
  if (!nav.ok) return { ok: false, etappe: "ecran", grund: `ecran Unterkünfte non atteint : ${nav.grund}` };
  const vorher = await karteLesen(page, name);
  if (!vorher.da) return { ok: true, schon_weg: true };
  await toastsHorchen(page);
  await toastsHolen(page);
  const klick = await karteKlick(page, name, IC.korb);
  if (!klick.ok) return { ok: false, etappe: "klick", klick, grund: `« 🗑 Löschen » n est pas offert sur « ${name} » : ${klick.grund}` };
  const boite = await frageBestaetigen(page, grund, 20);
  if (!boite.valide) {
    return { ok: false, etappe: "boite", boite: boite.boite ? { titel: boite.boite.titel, bloecke: boite.boite.bloecke } : null,
      gefuellt: boite.gefuellt || null,
      grund: boite.boite ? `la boite « ${boite.boite.titel} » ne se valide pas : ${boite.grund}` : boite.grund };
  }
  const weg = await abwarten(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karten = [...document.querySelectorAll(".uk-bereich .uk-karte")];
    return karten.some((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t)) ? null : { karten: karten.length };
  }, name, 240);
  const toasts = await toastsHolen(page).catch(() => []);
  const refus = (toasts || []).find((t) => t.typ === "err" || t.typ === "warn") || null;
  if (!weg) {
    return { ok: false, etappe: "relecture", toasts,
      grund: `la boite « ${boite.boite && boite.boite.titel} » a ete validee (mot et motif) et la carte « ${name} » est toujours la 240 s plus tard`
        + (refus ? ` — la porte a dit « ${refus.text} »` : " — aucun refus de la porte") };
  }
  const zurueck = await neuLadenUndZurueck(page, o, "haeuser");
  if (!zurueck.zurueck.ok) {
    return { ok: false, etappe: "neuladen", toasts, schreibungen: zurueck.ecritures,
      grund: `la carte « ${name} » a quitte la liste, mais apres rechargement l onglet Unterkünfte n est pas revenu : ${zurueck.zurueck.grund}` };
  }
  const nach = await karteLesen(page, name);
  if (nach.da) {
    return { ok: false, etappe: "nach-neuladen", toasts, schreibungen: zurueck.ecritures,
      grund: `apres rechargement la carte « ${name} » est REVENUE : la suppression n a pas ete ecrite (ecritures en vol avant le rechargement : ${JSON.stringify(zurueck.ecritures)})` };
  }
  return { ok: true, toasts, wort: ((boite.gefuellt && boite.gefuellt.gesetzt) || []).filter((x) => x.art === "wort").map((x) => x.verlangt)[0] || null,
    boite_titel: boite.boite && boite.boite.titel, schreibungen: zurueck.ecritures };
}

/** LE RETRAIT D UN GESTE : toutes les maisons du prefixe (celle du geste, et
 *  celle d un tour coupe avant son retrait), detruites une par une, puis la
 *  relecture qu il n en reste AUCUNE. `nichts` dit qu il n y avait rien a
 *  retirer — un geste PASS qui n a rien laisse a retirer est un non-sens, et
 *  `mitRueckbau` le refuse. */
export async function hausProbeRueckbau(page, o, praefix, grund) {
  const reste = await hausReste(page, o, praefix);
  if (!reste.ok) return { ok: false, geloescht: [], grund: reste.grund };
  const geloescht = [];
  for (const name of reste.namen) {
    const r = await hausProbeLoeschen(page, o, name, grund);
    geloescht.push({ haus: name, ok: r.ok, schon_weg: !!r.schon_weg, etappe: r.etappe || null, grund: r.grund || null,
      wort: r.wort || null, toasts: r.toasts || null, schreibungen: r.schreibungen || null });
    if (!r.ok) {
      return { ok: false, geloescht,
        grund: `la maison d essai « ${name} » n a pas pu etre retiree : ${r.grund} — reste au monde ; a la main : Unterkunft › Unterkünfte › carte « ${name} » › 🗑 Löschen, taper le mot que la boite demande et un motif` };
    }
  }
  const danach = await hausReste(page, o, praefix);
  if (!danach.ok) return { ok: false, geloescht, grund: `relecture finale impossible : ${danach.grund}` };
  if (danach.namen.length) return { ok: false, geloescht, grund: `apres le retrait, l onglet Unterkünfte montre encore : ${JSON.stringify(danach.namen)}` };
  return { ok: true, geloescht, nichts: !geloescht.some((x) => !x.schon_weg) };
}

/** Le verdict d un geste ET de son retrait. Le retrait se joue TOUJOURS,
 *  meme apres un FAIL : un rouge ne laisse pas sa maison au monde. */
export function mitRueckbau(urteil, rueck, extra = {}) {
  const basis = urteil.lu && typeof urteil.lu === "object" && !Array.isArray(urteil.lu) ? urteil.lu : { geste: urteil.lu === undefined ? null : urteil.lu };
  const lu = { ...basis, ...extra, rueckbau: rueck };
  if (urteil.statut === "PASS") {
    if (!rueck || !rueck.ok) return { statut: "FAIL", lu, grund: `le geste est prouve, mais son RETRAIT ne se relit pas : ${(rueck && rueck.grund) || "retrait non joue"}` };
    if (rueck.nichts) return { statut: "FAIL", lu, grund: "le geste est prouve, mais le retrait n a trouve AUCUNE maison d essai a detruire : le geste n aurait rien pose ?" };
    return { statut: "PASS", lu };
  }
  const fin = !rueck ? " · rien n avait ete pose" : rueck.ok ? " · retrait fait et relu apres rechargement : aucune maison d essai ne reste"
    : ` · ET LE RETRAIT A ECHOUE : ${rueck.grund}`;
  return { statut: urteil.statut, lu, grund: `${urteil.grund}${fin}` };
}

// ------------------------------------------------------------
//  LES SEJOURS — poser, lire, cliquer, dater.
// ------------------------------------------------------------

/** Loge quelqu un dans cette maison par « + einquartieren ». Le lit se choisit
 *  LIBRE : on lit d abord ceux que les lignes de la carte occupent deja. */
async function einquartieren(page, haus, { wer, von, bis = "", bettWaehlen = true }) {
  const auf = await karteKlick(page, haus, IC.plus);
  if (!auf.ok) return { ok: false, etappe: "oeffnen", auf, grund: `« + einquartieren » n est pas offert sur « ${haus} » : ${auf.grund}` };

  // On attend le formulaire DE CETTE CARTE : une `.fgrid` ouverte sur une
  // autre maison porterait la meme signature et ferait croire au succes.
  // 17.09 : 40 s, pas 10 — le second tour a joue cette carte pendant une
  // famine memoire (242 Mo libres) et le re-rendu de la carte a depasse les
  // dix secondes ; le motif dit desormais si un formulaire s est ouvert
  // ailleurs (autre carte) ou nulle part. 24.09 : 240 s, la regle commune.
  const form = await abwarten(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
    return k && k.querySelector(".fgrid input[list=uk-manames]") ? { da: true } : null;
  }, haus, 240);
  if (!form) {
    const wo = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const inp = document.querySelector(".fgrid input[list=uk-manames]");
      const karte = inp && inp.closest(".uk-karte");
      return { irgendwo: !!inp, karte: karte ? n((karte.querySelector(".uk-name") || {}).innerText).slice(0, 80) : null, karten: document.querySelectorAll(".uk-bereich .uk-karte").length };
    });
    return { ok: false, etappe: "formular", auf, wo, grund: `le formulaire d occupation ne s est pas ouvert sur la carte « ${haus} » 240 s apres le clic sur « + einquartieren » (${wo.irgendwo ? `un formulaire est ouvert sur une AUTRE carte : « ${wo.karte} »` : `aucun input[list=uk-manames] sur la page, ${wo.karten} carte(s)`})` };
  }

  const gesetzt = {
    wer: await feldSetzen(page, { haus, form: "beleg", feld: "input[list=uk-manames]", index: 0, wert: wer }),
    von: await feldSetzen(page, { haus, form: "beleg", feld: "input[type=date]", index: 0, wert: von }),
  };
  if (bis) gesetzt.bis = await feldSetzen(page, { haus, form: "beleg", feld: "input[type=date]", index: 1, wert: bis });

  let bett = null;
  if (bettWaehlen) {
    bett = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
      const sel = k && k.querySelector("select[data-testid^=uk-bett-]");
      // Les lits DEJA occupes, lus dans les lignes de la carte : « 🛏 B2 » ou
      // « 🛏 B2 · ⚠ 1 doppelt ». On prend le premier lit qu aucune ligne ne
      // nomme — regle 15 : un lit pris ne serait pas refuse, seulement signale.
      const belegtListe = k ? [...k.querySelectorAll("td[data-testid^=uk-bett-zeile-]")]
        .map((td) => n(td.innerText).replace(/^\u{1F6CF}️?\s*/u, "").split("·")[0].trim())
        .filter((x) => x && x !== "—") : [];
      // 09.10.2026, audit lot 1 : le lit est une JosanWahl
      // (UnterkunftHaeuser.jsx l.696) dont le BOUTON porte le data-testid ;
      // le choix se fait hors de cet appel, par le rang (voir plus bas).
      const jw = !sel && k ? k.querySelector(".jw-knopf[data-testid^=uk-bett-]") : null;
      if (jw) return { ok: true, hauswahl: true, testid: jw.getAttribute("data-testid"), belegt: belegtListe };
      if (!sel) return { ok: false, grund: "aucun selecteur de lit (select[data-testid^=uk-bett-]) dans le formulaire" };
      const belegt = new Set(belegtListe);
      const opts = [...sel.options].slice(1);
      const frei = opts.find((o) => !belegt.has(String(o.value)));
      const ziel = frei || opts[0];
      if (!ziel) return { ok: false, grund: "la maison n offre aucun lit : son nombre de places vaut 0 (bettenListe rend une liste vide)" };
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
      setter.call(sel, ziel.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, gewaehlt: ziel.value, frei_gefunden: !!frei,
        belegt: [...belegt], angeboten: opts.map((o) => o.value) };
    }, haus);
    if (bett && bett.hauswahl) {
      // Les options : rang 0 « — kein bestimmtes Bett — », puis « 🛏 <lit> »
      // (bettenListe, l.699) ; la valeur est ce qui suit le pictogramme.
      const anker = `[data-testid="${bett.testid}"]`;
      const o2 = await wahlOptionenLesen(page, anker);
      const opts = o2.ok ? (o2.optionen || []).slice(1).map((x, i) => ({ value: String(x.text || "").replace(/\s+/g, " ").trim().replace(/^\u{1F6CF}️?\s*/u, ""), rang: i + 1 })) : [];
      const belegt = new Set(bett.belegt);
      const frei = opts.find((x) => !belegt.has(x.value));
      const ziel = frei || opts[0];
      if (!ziel) {
        bett = { ok: false, grund: o2.ok ? "la maison n offre aucun lit : son nombre de places vaut 0 (bettenListe rend une liste vide)" : `la liste des lits ne se lit pas : ${o2.grund}` };
      } else {
        const w = await waehlen(page, null, anker, ziel.rang, { marke: "uk-bett" });
        bett = w.ok ? { ok: true, gewaehlt: ziel.value, frei_gefunden: !!frei, belegt: [...belegt], angeboten: opts.map((x) => x.value), art: "hauswahl" }
          : { ok: false, grund: `le lit « ${ziel.value} » ne se choisit pas : ${w.grund}` };
      }
    }
    gesetzt.bett = bett;
  }

  const fehlt = Object.entries(gesetzt).filter(([, v]) => v && !v.ok);
  if (fehlt.length) {
    return { ok: false, etappe: "felder", auf, gesetzt,
      grund: `le formulaire d occupation n offre pas tous ses champs : ${fehlt.map(([k, v]) => `${k} — ${v.grund}`).join(" ; ")}` };
  }
  await warten(400);

  const vorZeilen = (await karteLesen(page, haus)).belegungen || [];
  const klick = await formKlickPrim(page, { haus, form: "beleg" });
  if (!klick.ok) return { ok: false, etappe: "speichern", auf, gesetzt, klick, grund: klick.grund };

  // 24.09 : attente PAR ELEMENT jusqu a 240 s (regle du bloc BE).
  const relu = await karteAbwarten(page, haus,
    (k) => k.da && (k.belegungen || []).length > vorZeilen.length
      && (k.belegungen || []).some((b) => String(b.wer || "").includes(wer)), 240);
  const toasts = await toastsLesen(page);
  if (!relu.ok) {
    return { ok: false, etappe: "relecture", auf, gesetzt, klick, toasts, karte: relu.karte,
      zeilen_vorher: vorZeilen.length,
      grund: `« ${klick.geklickt} » a ete clique et la carte « ${haus} » ne relit aucune nouvelle ligne pour « ${wer} » en 240 s`
        + (toasts.length ? ` — toasts : ${JSON.stringify(toasts).slice(0, 220)}` : " — aucun toast") };
  }
  const zeilen = (relu.karte.belegungen || []).filter((b) => String(b.wer || "").includes(wer));
  await schreibungenAbwarten(page, 45);
  return { ok: true, auf, gesetzt, klick, toasts, karte: relu.karte,
    zeile: zeilen[zeilen.length - 1] || null, zeilen_vorher: vorZeilen.length };
}

/** La DERNIERE ligne de sejour de cette personne dans cette maison. On prend
 *  la derniere : un rejeu peut en avoir pose une seconde, et c est toujours la
 *  plus recente qui porte le geste du tour en cours. */
const zeileVon = (karte, wer) => {
  const l = (karte && karte.belegungen || []).filter((b) => String(b.wer || "").includes(wer));
  return l.length ? l[l.length - 1] : null;
};

/** Clique un bouton de LA ligne de sejour, par son pictogramme de tete. */
async function zeileKlick(page, haus, belegungId, ic) {
  const r = await page.evaluate(({ t, id, g }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
    if (!k) return { ok: false, grund: `aucune carte « ${t} »` };
    const zelle = k.querySelector(`td[data-testid="uk-haus-zeile-${id}"]`);
    const tr = zelle && zelle.closest("tr");
    if (!tr) return { ok: false, grund: `aucune ligne de sejour d id ${id} sur la carte « ${t} »` };
    const alle = [...tr.querySelectorAll("button")];
    const kand = alle.filter((b) => n(b.innerText).startsWith(g) && !b.disabled && b.getClientRects().length > 0);
    if (!kand.length) {
      return { ok: false, grund: `aucun bouton actif commencant par « ${g} » sur la ligne ${id}`,
        vorhanden: alle.map((b) => ({ text: n(b.innerText).slice(0, 40), zu: !!b.disabled })) };
    }
    const b = kand[0];
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    b.click();
    return { ok: true, geklickt: n(b.innerText),
      rechteck: { x: Math.round(q.x), y: Math.round(q.y), b: Math.round(q.width), h: Math.round(q.height) },
      im_bild: q.width > 0 && q.height > 0 && q.bottom > 0 && q.top < (window.innerHeight || 0) };
  }, { t: haus, id: belegungId, g: ic });
  await warten(800);
  return r;
}

/** Pose une date dans le champ von/bis d une ligne de sejour. Ces champs
 *  n ecrivent qu au `onBlur` (l.507, l.512) : on pose la valeur, on previent
 *  React, et on QUITTE le champ — c est la sortie du champ qui appelle la
 *  porte, pas la frappe. */
async function zeileDatumSetzen(page, haus, belegungId, feld, wert) {
  const r = await page.evaluate(({ t, id, rang, v }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
    if (!k) return { ok: false, grund: `aucune carte « ${t} »` };
    const zelle = k.querySelector(`td[data-testid="uk-haus-zeile-${id}"]`);
    const tr = zelle && zelle.closest("tr");
    if (!tr) return { ok: false, grund: `aucune ligne de sejour d id ${id}` };
    const daten = [...tr.querySelectorAll("input[type=date]")];
    if (daten.length !== 2) {
      return { ok: false, grund: `la ligne ne porte pas deux champs de date editables (${daten.length} vu(s)) : sans le droit d ecrire, les dates restent du TEXTE (UnterkunftHaeuser.jsx l.505-513)` };
    }
    const el = daten[rang];
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const vorher = el.value;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.blur();
    return { ok: true, vorher, getippt: el.value };
  }, { t: haus, id: belegungId, rang: feld === "von" ? 0 : 1, v: wert });
  await warten(1200);
  return r;
}

/** 24.09 — LE GESTE « + einquartieren » MESURE SUR LA MAISON D ESSAI.
 *  (1) le geste, guetteur de toasts arme AVANT le clic ; (2) la ligne nee,
 *  relue SANS recharger (attente par element, 240 s, dans `einquartieren`) ;
 *  (3) les ecritures a zero (240 s), UN rechargement, et la MEME ligne relue
 *  par son id — ses champs de date sont alors repeints par le magasin, pas
 *  par notre frappe. Ne retire rien : le retrait est l affaire de l ancre. */
async function einquartierenMessen(page, o, hausName, tag) {
  const wer = `BE-UK Gast ${tag}`;
  const bis = monatsEnde(tag);
  await toastsHorchen(page);
  await toastsHolen(page);
  const pose = await einquartieren(page, hausName, { wer, von: tag, bis, bettWaehlen: true });
  const toasts = await toastsHolen(page).catch(() => []);
  if (!pose.ok) {
    const bloque = /n est pas offert|ne s est pas ouvert|n offre pas|aucun lit|ferme/.test(String(pose.grund || ""));
    const refus = (toasts || []).find((t) => t.typ === "err" || t.typ === "warn");
    return { statut: bloque ? "BLOCKED" : "FAIL", lu: { haus: hausName, wer, von: tag, bis, toasts, ...pose },
      grund: pose.grund + (refus ? ` — la porte a dit « ${refus.text} »` : "") };
  }
  const bettWert = pose.gesetzt.bett && pose.gesetzt.bett.gewaehlt;
  // LA GRAMMAIRE DE LA LIGNE, telle que l app la declare (cellule d actions
  // de la ligne, UnterkunftHaeuser.jsx, ancre `{darfIchSchreiben && (!b.bis`) :
  // terme vide ⇒ « ↩ zieht heute aus » ; terme pose ⇒ « ↺ Auszug zurücknehmen ».
  const pruefen = (z, wann) => {
    if (!z) return `${wann}, la carte « ${hausName} » ne porte aucune ligne pour « ${wer} »`;
    if (z.von !== tag) return `${wann}, la ligne relit « von = ${z.von} » au lieu du ${tag} saisi`;
    if (z.bis !== bis) return `${wann}, la ligne relit « bis = ${z.bis || "offen"} » au lieu du ${bis} saisi`;
    if (bettWert && !String(z.bett || "").includes(bettWert)) {
      return `${wann}, le lit « ${bettWert} » a ete choisi et la colonne 🛏 relit « ${z.bett} » (S98 : le lit etait ecrit et nulle part lu)`;
    }
    const kn = (z.knoepfe || []).map((b) => String(b.text || ""));
    const aus = kn.some((t) => t.startsWith(IC.aus));
    const kreis = kn.some((t) => t.startsWith(IC.kreis));
    if (!kreis || aus) {
      return `${wann}, le sejour porte un terme (${z.bis}) et sa ligne offre ${JSON.stringify(kn)} : la grammaire de l ecran veut « ↺ Auszug zurücknehmen » seul des qu un terme est pose (et « ↩ zieht heute aus » seul quand il est vide)`;
    }
    if (!z.felder_editierbar) return `${wann}, les dates de la ligne sont rendues en TEXTE : le terme ne se corrige pas a l ecran pour ce compte`;
    return null;
  };
  const z = pose.zeile;
  const lu = { haus: hausName, wer, von: tag, bis, bett_gewaehlt: pose.gesetzt.bett, zeile: z, toasts,
    geklickt: pose.klick.geklickt, im_bild: pose.klick.im_bild,
    zeilen_vorher: pose.zeilen_vorher, zeilen_nachher: (pose.karte.belegungen || []).length };
  const f1 = pruefen(z, "sans recharger");
  if (f1) return { statut: "FAIL", lu, grund: f1 };

  const zurueck = await neuLadenUndZurueck(page, o, "haeuser");
  lu.schreibungen = zurueck.ecritures;
  if (!zurueck.zurueck.ok) return { statut: "FAIL", lu, grund: `apres rechargement, l onglet Unterkünfte n est pas revenu : ${zurueck.zurueck.grund}` };
  const nach = await karteAbwarten(page, hausName, (k) => (k.belegungen || []).some((b) => b.id === z.id), 240);
  const zNach = (nach.karte && (nach.karte.belegungen || []).find((b) => b.id === z.id)) || null;
  lu.zeile_nach_neuladen = zNach;
  if (!zNach) {
    return { statut: "FAIL", lu,
      grund: `apres rechargement, la ligne de sejour ${z.id} n existe plus sur « ${hausName} » : l occupation n a pas quitte le navigateur (ecritures en vol avant le rechargement : ${JSON.stringify(zurueck.ecritures)})` };
  }
  const f2 = pruefen(zNach, "apres rechargement");
  if (f2) return { statut: "FAIL", lu, grund: f2 };
  return { statut: "PASS", lu };
}

// ------------------------------------------------------------
//  LA TABLE DES GESTES — une ancre, un geste, une relecture.
// ------------------------------------------------------------
// 24.09.2026 — le moyeu BE-EL2 (einsatzleiter-2, semoir `be-hub`) loge m01
// et m02 le jeudi du Probekasten dans SA maison d essai (le depart commun que
// la Fahrgemeinschaft attend) : il lit la carte et pose les sejours par les
// memes portes que ce lot, et la retire par `hausProbeRueckbau`.
export { einquartieren, karteLesen };

export const GESTE = {

  // ============================================================
  //  S134 · + (Unterkunft anlegen) — la naissance d une maison.
  //
  //  Le formulaire est rempli champ par champ (nom, type, adresse, chantier,
  //  km, places, loyer, contact, proprietaire, remarques), enregistre SANS
  //  boite de confirmation (la fiche le dit : « aucune boite frage() pour la
  //  creation »), puis la CARTE est relue : ses puces `.uk-fakten` doivent
  //  redire l adresse, le chantier, les km, les places, le contact, le
  //  proprietaire et la remarque. Un bouton clique sans carte relue n est pas
  //  un PASS. Le loyer reste a 0 : cette maison ne doit RIEN couter au
  //  Statistiker (voir le point 2 de l en-tete).
  // ============================================================
  "unterkunft-anlegen": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    const nav = await zuHaeusern(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: `ecran Unterkünfte non atteint : ${nav.grund}` };

    const nom = await hausNameBauen(page, "anlegen", tag);
    const felder = {
      name: nom.name, typ: null,
      adresse: "Kaiserstr. 7, 67655 Kaiserslautern",
      baustelle: baustelleName("B07"),
      kontakt: "0631 000000", eigentuemer: "BE Hausverwaltung",
      km: 9, plaetze: 6, kostenMonat: 0,
      notiz: `${HERKUNFT} · Unterkunft angelegt am ${tag}`,
    };
    const neu = await hausAnlegen(page, o, felder);
    if (!neu.ok) {
      const bloque = /non atteint|n est pas rendue|n offre pas|ferme/.test(String(neu.grund || ""));
      return { statut: bloque ? "BLOCKED" : "FAIL", lu: { ziel: felder, ...neu }, grund: neu.grund };
    }

    const k = neu.karte;
    const lu = { ziel: felder, name: nom.name, rang: nom.schon + 1, karte: k,
      toasts: neu.toasts, geklickt: neu.klick.geklickt, im_bild: neu.klick.im_bild,
      formular_vor_dem_klick: neu.formular_vor_dem_klick, schreibungen: neu.ecritures };
    const soll = [
      ["adresse", felder.adresse, k.adresse],
      ["baustelle", felder.baustelle, k.baustelle],
      ["kontakt", felder.kontakt, k.kontakt],
      ["eigentuemer", felder.eigentuemer, k.eigentuemer],
      ["notiz", felder.notiz, k.notiz],
    ];
    const falsch = soll.filter(([, s, i]) => !gleichText(s, i));
    if (falsch.length) {
      return { statut: "FAIL", lu,
        grund: `la carte est nee mais ses puces ne redisent pas ce qui a ete saisi : ${falsch.map(([f, s, i]) => `${f} attendu « ${s} », lu « ${i == null ? "rien" : i}»`).join(" ; ")}` };
    }
    if (!String(k.km || "").includes(String(felder.km))) {
      return { statut: "FAIL", lu, grund: `la puce des kilometres relit « ${k.km} » au lieu des ${felder.km} km saisis` };
    }
    if (!String(k.plaetze || "").includes(String(felder.plaetze))) {
      return { statut: "FAIL", lu, grund: `la puce des places relit « ${k.plaetze} » : une maison neuve de ${felder.plaetze} places sans occupant doit annoncer ses ${felder.plaetze} places libres (kapazitaetsBilanz)` };
    }
    if (!k.chips.length) {
      return { statut: "FAIL", lu, grund: "la carte ne porte aucune pastille d etat : `unterkunftStatus` doit rendre « Aktiv » pour une maison neuve (UnterkunftHaeuser.jsx l.385)" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S134 · ✏️ Ändern — la correction (n°176 : « un logement ne se corrigeait
  //  jamais »).
  //
  //  On ouvre les MEMES champs qu a la creation, on en change trois (adresse,
  //  km, remarque) et on enregistre. La preuve est double : les puces relisent
  //  les NOUVELLES valeurs, et le toast compte les champs REELLEMENT touches
  //  (`Object.keys(patch).length`, l.310) — la fiche insiste sur ce point, le
  //  patch ne porte que ce qui a change. Aucune boite ici : « un clic ecrit
  //  directement ».
  // ============================================================
  "unterkunft-aendern": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    const haus = await hausSicherstellen(page, o, "aendern", tag, {
      adresse: "Alte Str. 1, 67655 Kaiserslautern", kontakt: "0631 111111",
      km: 5, plaetze: 4, kostenMonat: 0, notiz: `${HERKUNFT} · vor der Korrektur`,
    });
    if (!haus.ok) return { statut: "BLOCKED", lu: haus, grund: `precondition absente — aucune maison a corriger : ${haus.grund}` };

    // LES TROIS VALEURS VISEES DERIVENT DE CE QUI EST LA, sinon un rejeu
    // n aurait plus rien a corriger : `aenderungSpeichern` (l.306) n envoie
    // AUCUN patch quand rien ne change et dit « Nichts geändert ». Le
    // kilometrage tourne sur 1..90, et l adresse comme la remarque le suivent :
    // les trois champs different donc a chaque tour, toujours.
    const vorher = await karteLesen(page, haus.name);
    const kmAlt = Number(String(vorher.km || "").replace(/[^0-9]/g, "")) || 0;
    const kmNeu = (kmAlt % 90) + 1;
    const ziel = {
      adresse: `Neue Str. ${kmNeu}, 67655 Kaiserslautern`,
      km: kmNeu,
      notiz: `${HERKUNFT} · korrigiert am ${tag} · ${kmNeu} km`,
    };

    // « ✏️ Ändern » est une BASCULE (l.581) : rouvert alors qu il est deja
    // ouvert, il referme le jeu de champs. On ne clique que s il est ferme.
    const schonOffen = (vorher.formulare || []).includes("aendern");
    const auf = schonOffen ? { ok: true, geklickt: null, schon_offen: true } : await karteKlick(page, haus.name, IC.stift);
    if (!auf.ok) return { statut: "BLOCKED", lu: { haus, vorher, auf }, grund: `« ✏️ Ändern » n est pas offert sur « ${haus.name} » : ${auf.grund}` };
    const form = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
      return k && k.querySelector(".fgrid textarea.ta") ? { da: true } : null;
    }, haus.name, 10);
    if (!form) return { statut: "BLOCKED", lu: { haus, vorher, auf }, grund: `le jeu de champs de correction ne s est pas ouvert sur la carte « ${haus.name} » apres le clic sur « ✏️ Ändern » (aucun textarea.ta dans une .fgrid)` };

    const gesetzt = {
      adresse: await feldSetzen(page, { haus: haus.name, form: "aendern", feld: "input.inp:not([type=number]):not([type=date])", index: 1, wert: ziel.adresse }),
      km: await feldSetzen(page, { haus: haus.name, form: "aendern", feld: "input[type=number]", index: 0, wert: ziel.km }),
      notiz: await feldSetzen(page, { haus: haus.name, form: "aendern", feld: "textarea.inp", index: 0, wert: ziel.notiz }),
    };
    const fehlt = Object.entries(gesetzt).filter(([, v]) => !v.ok);
    if (fehlt.length) {
      return { statut: "BLOCKED", lu: { haus, vorher, auf, gesetzt },
        grund: `le jeu de champs de correction n offre pas tous ses champs : ${fehlt.map(([k, v]) => `${k} — ${v.grund}`).join(" ; ")}` };
    }
    await warten(400);
    const klick = await formKlickPrim(page, { haus: haus.name, form: "aendern" });
    if (!klick.ok) return { statut: "BLOCKED", lu: { haus, vorher, auf, gesetzt, klick }, grund: `« Speichern » n est pas cliquable : ${klick.grund}` };

    let relu = await karteAbwarten(page, haus.name, (k) => k.da && gleichText(k.adresse, ziel.adresse), 25);
    let toasts = await toastsLesen(page);
    if (!relu.ok && kollision(toasts)) {
      await neuLadenUndZurueck(page, o, "haeuser");
      relu = await karteAbwarten(page, haus.name, (k) => k.da && gleichText(k.adresse, ziel.adresse), 20);
      toasts = await toastsLesen(page);
    }
    const ecritures = await schreibungenAbwarten(page, 45);
    const nachher = relu.karte;
    // Le toast dit combien de champs le patch a porte : « … ✓ · 3 Feld(er) ».
    // Son libelle est traduit, la FORME ne l est pas — et un toast vit 2,6 s,
    // donc il peut avoir disparu avant la relecture : absent, il ne juge rien.
    const felderImToast = (() => {
      const t = toasts.length ? toasts[toasts.length - 1].text || "" : "";
      const m = t.match(/·\s*(\d+)\s/);
      return m ? Number(m[1]) : null;
    })();
    const lu = { haus: haus.name, vorher, ziel, gesetzt, geklickt: klick.geklickt, im_bild: klick.im_bild,
      toasts, felder_im_toast: felderImToast, nachher, schreibungen: ecritures };

    if (!relu.ok) {
      return { statut: "FAIL", lu,
        grund: `« ${klick.geklickt} » a ete clique et la carte « ${haus.name} » relit toujours l adresse « ${nachher && nachher.adresse} » au lieu de « ${ziel.adresse} » apres 25 s` };
    }
    if (!String(nachher.km || "").includes(String(ziel.km))) {
      return { statut: "FAIL", lu, grund: `l adresse a bien change mais la puce des kilometres relit « ${nachher.km} » au lieu des ${ziel.km} km saisis : le patch n a pas porte tous les champs touches` };
    }
    if (!gleichText(nachher.notiz, ziel.notiz)) {
      return { statut: "FAIL", lu, grund: `la remarque relue est « ${nachher.notiz} » au lieu de « ${ziel.notiz} »` };
    }
    if (felderImToast != null && felderImToast !== 3) {
      return { statut: "FAIL", lu, grund: `trois champs ont ete changes (adresse, km, remarque) et le toast en annonce ${felderImToast} : le patch ne porte pas exactement les champs touches (aenderungSpeichern, UnterkunftHaeuser.jsx l.300-310)` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S135 · + einquartieren — loger quelqu un.
  //
  //  Le seul geste de cette carte qui passe par la MATRICE (commande
  //  `unterkunftZuordnen`). On loge un NOM LIBRE marque, sur un lit LIBRE,
  //  du jour au 31.10, dans une maison posee pour ce geste, et on relit la
  //  LIGNE nee : son occupant, son lit, ses deux dates, et la porte que sa
  //  grammaire lui donne ; puis la meme ligne APRES RECHARGEMENT ; puis le
  //  RETRAIT (le 🗑 de la maison) et son absence apres rechargement.
  //
  //  24.09 — LE ROUGE DES TOURS 1 A 4 ETAIT UNE ASSERTION DE RECETTE, PAS UN
  //  DEFAUT DE L APP. L ancienne ligne exigeait « ↩ zieht heute aus » sur un
  //  sejour pose AVEC un terme (31.10). La cellule d actions de la ligne
  //  (UnterkunftHaeuser.jsx, ancre `{darfIchSchreiben && (!b.bis`) rend
  //  « ↩ zieht heute aus » quand `b.bis` est VIDE, et « ↺ Auszug
  //  zurücknehmen » des qu il y a un terme — deux boutons exclusifs, dont la
  //  presence EST l etat (point 6). La fiche d `unterkunft-auszieht-heute`
  //  le dit aussi : « la Belegung doit avoir un `bis` vide ». Les quatre
  //  tours ont relu exactement cela (« ↺ Auszug zurücknehmen » sur B1, B2,
  //  B3, B4). On mesure donc la grammaire que l app declare : terme pose
  //  ⇒ « ↺ » present et « ↩ » absent. Qu un sejour dont le terme est a
  //  VENIR offre aussi « ↩ » est une question de conception, posee a part
  //  (rapport du 24.09, « DÉCISION ») : elle ne se tranche pas ici.
  // ============================================================
  "unterkunft-einquartieren": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    const praefix = `BE-UK einquartieren ${tag}`;
    const motif = (satz) => grundMitMarke("einquartieren", tag, satz);

    // ① LA PORTE DE RETOUR, MESUREE AVANT DE POSER — sans elle, rien.
    const tuer = await hausTuerMessen(page, o);
    if (!tuer.ok) return { statut: "BLOCKED", lu: { tuer }, grund: `porte de retour absente, rien n a ete pose : ${tuer.grund}` };

    // ② LES RESTES D UN TOUR COUPE avant son retrait : nos propres maisons de
    // ce jour, detruites AVANT de poser (jamais rejouees par dessus).
    const vorab = await hausProbeRueckbau(page, o, praefix, motif("Rest eines unterbrochenen Laufs, vor dem neuen Aufenthalt entfernt"));
    if (!vorab.ok) return { statut: "BLOCKED", lu: { tuer: tuer.lu, vorab }, grund: `une maison d essai d un tour precedent ne se laisse pas retirer, rien de neuf n est pose : ${vorab.grund}` };

    // ③ LA MAISON DE CE GESTE, puis ④ le geste mesure.
    const haus = await hausProbeAnlegen(page, o, "einquartieren", tag, {
      adresse: "Probeweg 1, 67655 Kaiserslautern", kontakt: "0631 222222",
      km: 7, plaetze: 2, kostenMonat: 0, notiz: `${HERKUNFT} · Probe-Aufenthalt, wird im selben Geste wieder entfernt`,
    });
    const urteil = haus.ok
      ? await einquartierenMessen(page, o, haus.name, tag)
      : { statut: "BLOCKED", lu: { haus }, grund: `precondition absente — la maison d essai n a pas pu etre creee : ${haus.grund}` };

    // ⑤ LE RETRAIT, joue meme apres un rouge : toute maison du prefixe, puis
    // la relecture qu il n en reste aucune.
    const rueck = await hausProbeRueckbau(page, o, praefix, motif("Probe-Aufenthalt beendet, Haus und Belegung entfernt"));
    return mitRueckbau(urteil, rueck, { tuer: tuer.lu, vorab_geloescht: vorab.geloescht });
  },

  // ============================================================
  //  S136 · les champs von/bis d une Belegung — deplacer un sejour.
  //
  //  Le geste s ecrit au `onBlur` du champ, jamais a la frappe. La preuve
  //  EXIGE un rechargement : `DatumFeld` est rendu en `defaultValue`, donc
  //  relire le champ sans recharger ne mesurerait que notre propre saisie
  //  (point 5 de l en-tete). On vise donc une date differente de celle qui est
  //  la, on quitte le champ, on attend la fin des ecritures, on recharge, on
  //  revient, et on relit un champ que le magasin vient de repeindre.
  // ============================================================
  "unterkunft-belegung-datum": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    const haus = await hausSicherstellen(page, o, "belegung", tag, {
      adresse: "Bettenhaus 1, 67655 Kaiserslautern", kontakt: "0631 222222",
      km: 7, plaetze: 6, kostenMonat: 0, notiz: `${HERKUNFT} · Haus der vier Aufenthalte`,
    });
    if (!haus.ok) return { statut: "BLOCKED", lu: haus, grund: `precondition absente — aucune maison ou loger : ${haus.grund}` };

    const wer = maName("m02");
    let karte = await karteLesen(page, haus.name);
    let zeile = zeileVon(karte, wer);
    let gelegt = null;
    if (!zeile) {
      gelegt = await einquartieren(page, haus.name, { wer, von: "2026-10-01", bis: "2026-10-20", bettWaehlen: false });
      if (!gelegt.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wer, anlegen: gelegt }, grund: `precondition absente — aucun sejour de « ${wer} » a deplacer, et « + einquartieren » n a pas abouti : ${gelegt.grund}` };
      karte = gelegt.karte; zeile = gelegt.zeile;
    }
    if (!zeile || !zeile.id) return { statut: "BLOCKED", lu: { haus: haus.name, wer, karte }, grund: `la ligne de « ${wer} » n a pas d identifiant lisible (data-testid uk-haus-zeile-*) : impossible de viser SES champs de date` };
    if (!zeile.felder_editierbar) {
      return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile },
        grund: "les dates du sejour sont rendues en TEXTE et non en champs : le droit d ecrire dans le domaine unterkunft est refuse a ce compte (UnterkunftHaeuser.jsx l.505-513)" };
    }

    const ziel = zeile.bis === "2026-10-25" ? "2026-10-24" : "2026-10-25";
    const setzen = await zeileDatumSetzen(page, haus.name, zeile.id, "bis", ziel);
    if (!setzen.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile, setzen }, grund: setzen.grund };
    const toasts = await toastsLesen(page);

    // LE RECHARGEMENT EST LA PREUVE, pas une precaution.
    const zurueck = await neuLadenUndZurueck(page, o, "haeuser");
    if (!zurueck.zurueck.ok) {
      return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile, setzen, toasts, zurueck },
        grund: `apres le rechargement, l ecran Unterkünfte n a pas ete retrouve : ${zurueck.zurueck.grund}` };
    }
    const nachher = await karteAbwarten(page, haus.name, (k) => {
      const l = (k.belegungen || []).find((b) => b.id === zeile.id);
      return l && l.bis === ziel;
    }, 25);
    const neueZeile = (nachher.karte && (nachher.karte.belegungen || []).find((b) => b.id === zeile.id)) || null;
    const lu = { haus: haus.name, wer, zeile_vorher: zeile, ziel, getippt: setzen, toasts,
      vorbereitet: gelegt ? { neu: true, geklickt: gelegt.klick.geklickt } : { neu: false },
      schreibungen: zurueck.ecritures, zeile_nach_neuladen: neueZeile };
    if (!neueZeile) {
      return { statut: "FAIL", lu, grund: `apres rechargement, la ligne de sejour ${zeile.id} n existe plus sur la carte « ${haus.name} » : le deplacement de dates a fait disparaitre l occupation` };
    }
    if (neueZeile.bis !== ziel) {
      return { statut: "FAIL", lu, grund: `le champ « bis » a recu ${ziel} et, apres rechargement, le magasin le relit a « ${neueZeile.bis || "offen"} » : le onBlur n a rien ecrit` };
    }
    if (neueZeile.von !== zeile.von) {
      return { statut: "FAIL", lu, grund: `seul le terme devait bouger : « von » est passe de ${zeile.von} a ${neueZeile.von}` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S136 · ↩ zieht heute aus — le depart, sans boite de confirmation.
  //
  //  La porte pose `bis = aujourd hui`. DEUX preuves, parce qu une seule
  //  mentirait : ① le bouton de la ligne bascule de « ↩ » a « ↺ » — ces deux
  //  boutons sont exclusifs et rendus depuis `b.bis` (l.514), donc leur
  //  echange EST le changement d etat ; ② apres rechargement, le champ « bis »
  //  porte la date du jour. Le champ seul ne suffirait pas : il est rendu en
  //  `defaultValue` et React ne le reecrit pas au re-rendu.
  // ============================================================
  "unterkunft-auszieht-heute": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    const haus = await hausSicherstellen(page, o, "belegung", tag, {
      adresse: "Bettenhaus 1, 67655 Kaiserslautern", kontakt: "0631 222222",
      km: 7, plaetze: 6, kostenMonat: 0, notiz: `${HERKUNFT} · Haus der vier Aufenthalte`,
    });
    if (!haus.ok) return { statut: "BLOCKED", lu: haus, grund: `precondition absente — aucune maison ou loger : ${haus.grund}` };

    const wer = maName("m03");
    let karte = await karteLesen(page, haus.name);
    let zeile = zeileVon(karte, wer);
    let gelegt = null;
    // La fiche l exige : « la Belegung doit avoir un `bis` vide ». Si la
    // derniere est close, on en pose une neuve, ouverte.
    if (!zeile || zeile.bis) {
      gelegt = await einquartieren(page, haus.name, { wer, von: "2026-10-01", bis: "", bettWaehlen: false });
      if (!gelegt.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wer, anlegen: gelegt }, grund: `precondition absente — aucun sejour OUVERT de « ${wer} », et « + einquartieren » n a pas abouti : ${gelegt.grund}` };
      karte = gelegt.karte; zeile = gelegt.zeile;
    }
    if (!zeile || !zeile.id) return { statut: "BLOCKED", lu: { haus: haus.name, wer, karte }, grund: `la ligne de « ${wer} » n a pas d identifiant lisible : impossible de viser SON bouton de sortie` };

    const klick = await zeileKlick(page, haus.name, zeile.id, IC.aus);
    if (!klick.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile, klick }, grund: `« ↩ zieht heute aus » n est pas offert sur la ligne de « ${wer} » : ${klick.grund}` };

    // Ce geste ecrit DIRECTEMENT aujourd hui (freigeben, l.514-520). S il
    // gagnait une confirmation, la recette resterait plantee sur une boite :
    // on la remplit si elle est la, et on la dit.
    const unerwartet = await frageFallsOffen(page, grundMitMarke("auszieht-heute", tag, "Auszug am Tag der Aufnahme, Ende der Belegung"));
    if (unerwartet && !unerwartet.valide) {
      return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile, klick, boite: unerwartet.boite, gefuellt: unerwartet.gefuellt },
        grund: `« ↩ zieht heute aus » ouvre desormais la boite « ${unerwartet.boite && unerwartet.boite.titel} » et sa validation reste fermee : ${unerwartet.grund}` };
    }

    // ① l echange des boutons, relu sur la ligne.
    let umschlag = await karteAbwarten(page, haus.name, (k) => {
      const l = (k.belegungen || []).find((b) => b.id === zeile.id);
      return l && (l.knoepfe || []).some((b) => String(b.text || "").startsWith(IC.kreis));
    }, 25);
    let toasts = await toastsLesen(page);
    if (!umschlag.ok && kollision(toasts)) {
      await neuLadenUndZurueck(page, o, "haeuser");
      umschlag = await karteAbwarten(page, haus.name, (k) => {
        const l = (k.belegungen || []).find((b) => b.id === zeile.id);
        return l && (l.knoepfe || []).some((b) => String(b.text || "").startsWith(IC.kreis));
      }, 20);
      toasts = await toastsLesen(page);
    }

    // ② la date, relue APRES rechargement — le magasin repeint le champ.
    const zurueck = await neuLadenUndZurueck(page, o, "haeuser");
    const nachher = zurueck.zurueck.ok
      ? await karteAbwarten(page, haus.name, (k) => {
        const l = (k.belegungen || []).find((b) => b.id === zeile.id);
        return l && l.bis === tag;
      }, 25)
      : { ok: false, karte: null };
    const neueZeile = (nachher.karte && (nachher.karte.belegungen || []).find((b) => b.id === zeile.id)) || null;
    const lu = { haus: haus.name, wer, zeile_vorher: zeile, geklickt: klick.geklickt, im_bild: klick.im_bild,
      toasts, knopf_umgeschlagen: umschlag.ok,
      knoepfe_nachher: umschlag.karte ? ((umschlag.karte.belegungen || []).find((b) => b.id === zeile.id) || {}).knoepfe : null,
      unerwartete_boite: unerwartet ? { titel: unerwartet.boite && unerwartet.boite.titel, gefuellt: unerwartet.gefuellt } : null,
      vorbereitet: gelegt ? { neu: true } : { neu: false },
      schreibungen: zurueck.ecritures, zeile_nach_neuladen: neueZeile };

    if (!zurueck.zurueck.ok) {
      return { statut: "BLOCKED", lu, grund: `apres le rechargement, l ecran Unterkünfte n a pas ete retrouve : ${zurueck.zurueck.grund}` };
    }
    if (!neueZeile) {
      return { statut: "FAIL", lu, grund: `apres rechargement, la ligne de sejour ${zeile.id} n existe plus : « ↩ zieht heute aus » a fait disparaitre l occupation au lieu de la borner` };
    }
    if (neueZeile.bis !== tag) {
      return { statut: "FAIL", lu,
        grund: `« ↩ zieht heute aus » a ete clique et, apres rechargement, le terme du sejour vaut « ${neueZeile.bis || "offen"} » au lieu du ${tag} : freigeben pose le terme du jour par defaut (repository.js l.485-512)` };
    }
    if (!umschlag.ok) {
      return { statut: "FAIL", lu, grund: "le terme est bien ecrit, mais la ligne n a jamais offert « ↺ Auszug zurücknehmen » a la place de « ↩ zieht heute aus » : l ecran ne dit pas l etat qu il vient d ecrire" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S136 · ↺ Auszug zurücknehmen — le retour, nomme et motive.
  //
  //  La fiche : titre exact « Auszug zurücknehmen — warum? (Pflicht) »,
  //  Grund obligatoire, et le VERROU DU MOIS du `bis` qu on efface. La
  //  precondition est un sejour CLOS : si le dernier de cet homme est ouvert,
  //  on le clot d abord par « ↩ » (la porte voisine), pour que le terme
  //  efface tombe dans le mois de l horloge et non dans un mois clos.
  //  Preuves : ① la boite s ouvre et se laisse remplir ; ② le bouton
  //  rebascule de « ↺ » a « ↩ » ; ③ apres rechargement, le champ « bis » est
  //  VIDE.
  // ============================================================
  "unterkunft-auszug-zuruecknehmen": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    const haus = await hausSicherstellen(page, o, "belegung", tag, {
      adresse: "Bettenhaus 1, 67655 Kaiserslautern", kontakt: "0631 222222",
      km: 7, plaetze: 6, kostenMonat: 0, notiz: `${HERKUNFT} · Haus der vier Aufenthalte`,
    });
    if (!haus.ok) return { statut: "BLOCKED", lu: haus, grund: `precondition absente — aucune maison ou loger : ${haus.grund}` };

    const wer = maName("m04");
    let karte = await karteLesen(page, haus.name);
    let zeile = zeileVon(karte, wer);
    const vorbereitet = { neu: false, geschlossen: false };
    if (!zeile) {
      const gelegt = await einquartieren(page, haus.name, { wer, von: "2026-10-01", bis: "", bettWaehlen: false });
      if (!gelegt.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wer, anlegen: gelegt }, grund: `precondition absente — aucun sejour de « ${wer} », et « + einquartieren » n a pas abouti : ${gelegt.grund}` };
      vorbereitet.neu = true; karte = gelegt.karte; zeile = gelegt.zeile;
    }
    if (!zeile || !zeile.id) return { statut: "BLOCKED", lu: { haus: haus.name, wer, karte }, grund: `la ligne de « ${wer} » n a pas d identifiant lisible : impossible de viser SON bouton de retour` };
    if (!zeile.bis) {
      // On ferme d abord, par la porte voisine : la fiche exige une Belegung
      // CLOSE, sinon le geste est idempotent et ne trace rien (l.528).
      const zu = await zeileKlick(page, haus.name, zeile.id, IC.aus);
      if (!zu.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile, schliessen: zu }, grund: `precondition absente — le sejour de « ${wer} » est ouvert et « ↩ zieht heute aus » n est pas offert pour le clore : ${zu.grund}` };
      // Meme precaution que dans l ancre voisine : si la cloture gagne une
      // boite, la precondition resterait plantee dessus.
      vorbereitet.boite_beim_schliessen = await frageFallsOffen(page, grundMitMarke("auszug-zuruecknehmen", tag, "Belegung wird geschlossen, um den Auszug danach zurückzunehmen"));
      const geschlossen = await karteAbwarten(page, haus.name, (k) => {
        const l = (k.belegungen || []).find((b) => b.id === zeile.id);
        return l && (l.knoepfe || []).some((x) => String(x.text || "").startsWith(IC.kreis));
      }, 25);
      if (!geschlossen.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile, schliessen: zu, karte: geschlossen.karte }, grund: `precondition absente — « ↩ zieht heute aus » a ete clique et la ligne de « ${wer} » n offre toujours pas « ↺ Auszug zurücknehmen » : le sejour n a pas ete clos` };
      vorbereitet.geschlossen = true;
      await schreibungenAbwarten(page, 45);
      karte = geschlossen.karte;
      zeile = (karte.belegungen || []).find((b) => b.id === zeile.id) || zeile;
    }

    const klick = await zeileKlick(page, haus.name, zeile.id, IC.kreis);
    if (!klick.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile, klick, vorbereitet }, grund: `« ↺ Auszug zurücknehmen » n est pas offert sur la ligne de « ${wer} » : ${klick.grund}` };

    const boite = await frageBestaetigen(page, grundMitMarke("auszug-zuruecknehmen", tag, "der Auszug war ein Irrtum, die Belegung läuft weiter"));
    if (!boite.boite) return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile, klick, boite, vorbereitet }, grund: boite.grund };
    if (!boite.valide) return { statut: "BLOCKED", lu: { haus: haus.name, wer, zeile, klick, boite, vorbereitet }, grund: `la boite « ${boite.boite.titel} » s ouvre et sa validation reste fermee : ${boite.grund}` };

    let umschlag = await karteAbwarten(page, haus.name, (k) => {
      const l = (k.belegungen || []).find((b) => b.id === zeile.id);
      return l && (l.knoepfe || []).some((x) => String(x.text || "").startsWith(IC.aus));
    }, 25);
    let toasts = await toastsLesen(page);

    const zurueck = await neuLadenUndZurueck(page, o, "haeuser");
    const nachher = zurueck.zurueck.ok
      ? await karteAbwarten(page, haus.name, (k) => {
        const l = (k.belegungen || []).find((b) => b.id === zeile.id);
        return l && !l.bis;
      }, 25)
      : { ok: false, karte: null };
    const neueZeile = (nachher.karte && (nachher.karte.belegungen || []).find((b) => b.id === zeile.id)) || null;
    const lu = { haus: haus.name, wer, vorbereitet, zeile_vorher: zeile, geklickt: klick.geklickt, im_bild: klick.im_bild,
      boite: boite.boite, gefuellt: boite.gefuellt, boite_reste: boite.boite_reste,
      toasts, knopf_umgeschlagen: umschlag.ok, schreibungen: zurueck.ecritures, zeile_nach_neuladen: neueZeile };

    // Le verrou du mois est un REFUS legitime, pas un defaut : on le nomme.
    const gesperrt = toasts.find((t) => /geschlossen|Monatsabschluss/i.test(t.text || ""));
    if (gesperrt) {
      return { statut: "BLOCKED", lu,
        grund: `la porte a refuse le retour au motif du mois clos : « ${gesperrt.text} » — belegungWiederOeffnen verrouille le mois du terme efface (repository.js l.523-540)` };
    }
    if (!zurueck.zurueck.ok) {
      return { statut: "BLOCKED", lu, grund: `apres le rechargement, l ecran Unterkünfte n a pas ete retrouve : ${zurueck.zurueck.grund}` };
    }
    if (!neueZeile) {
      return { statut: "FAIL", lu, grund: `apres rechargement, la ligne de sejour ${zeile.id} n existe plus : le retour a fait disparaitre l occupation` };
    }
    if (neueZeile.bis) {
      return { statut: "FAIL", lu, grund: `la boite « ${boite.boite.titel} » a ete validee avec son motif et, apres rechargement, le sejour porte toujours un terme au ${neueZeile.bis} : la reouverture n a rien ecrit` };
    }
    if (!umschlag.ok) {
      return { statut: "FAIL", lu, grund: "le terme est bien efface, mais la ligne n a jamais retrouve « ↩ zieht heute aus » a la place de « ↺ Auszug zurücknehmen » : l ecran ne dit pas l etat qu il vient d ecrire" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S137 · 💶 Zahlung erfassen — l encaissement rapide.
  //
  //  DEUX FAITS SE MESURENT ICI, et le premier est celui que S54 a corrige :
  //  ① la boite propose le RESTE du mois, jamais le loyer entier
  //     (`restMieteFuerMonat`) — on compare le montant propose au Soll moins
  //     le Bezahlt que la table du Zahlungsstand affiche juste au-dessus ;
  //  ② apres l encaissement, la pastille du mois change de COULEUR (la classe
  //     `wchip green`, l.551) et une puce de paiement apparait avec le montant
  //     et la date. La couleur tranche, le mot « bezahlt » est traduit.
  //  Un mois deja solde propose 0 : c est le seul message vrai (R13). La
  //  recette le DIT, puis pose tout de meme un versement positif — sinon la
  //  porte n aurait pas ete franchie et le vert serait celui d un ecran, pas
  //  d un geste.
  // ============================================================
  "unterkunft-zahlung-erfassen-legacy": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    const monat = tag.slice(0, 7);
    const haus = await hausSicherstellen(page, o, "zahlung", tag, {
      adresse: "Mietweg 111, 67655 Kaiserslautern", kontakt: "0631 333333",
      km: 3, plaetze: 2, kostenMonat: 111,
      vertragsBeginn: `${monat}-01`, vertragsEnde: monatsEnde(tag),
      notiz: `${HERKUNFT} · Haus der Kassierung`,
    });
    if (!haus.ok) return { statut: "BLOCKED", lu: haus, grund: `precondition absente — aucune maison a encaisser : ${haus.grund}` };

    const vorher = await karteLesen(page, haus.name);
    const zeileVorher = (vorher.zahlungsstand || []).find((z) => z.monat === monat) || null;
    if (!zeileVorher) {
      return { statut: "BLOCKED", lu: { haus: haus.name, monat, karte: vorher },
        grund: `la carte « ${haus.name} » ne porte aucune ligne de Zahlungsstand pour ${monat} : sans Soll, la boite n a rien a proposer (zahlungsStand exige un mois de vie ET un loyer > 0, logic.js l.724-800)` };
    }

    const auf = await karteKlick(page, haus.name, IC.geld);
    if (!auf.ok) return { statut: "BLOCKED", lu: { haus: haus.name, monat, karte: vorher, auf }, grund: `« 💶 Zahlung erfassen » n est pas offert sur « ${haus.name} » : ${auf.grund}` };
    const form = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
      return k && k.querySelector(".fgrid input[type=month]") ? { da: true } : null;
    }, haus.name, 10);
    if (!form) return { statut: "BLOCKED", lu: { haus: haus.name, monat, karte: vorher, auf }, grund: `la boite d encaissement ne s est pas ouverte sur la carte « ${haus.name} » apres le clic sur « 💶 Zahlung erfassen » (aucun input[type=month] dans une .fgrid)` };

    const vorschlag = await formLesen(page, { haus: haus.name, form: "zahlung" });
    const monatVorgeschlagen = (vorschlag.monate || [])[0] || null;
    const betragVorgeschlagen = Number((vorschlag.zahlen || [])[0]);
    // Le reste que la table annonce : Soll moins Bezahlt, lus a l ecran.
    const zahl = (t) => {
      const s = String(t || "").replace(/[^0-9,.-]/g, "").replace(/\./g, "").replace(",", ".");
      const n = Number(s);
      return Number.isFinite(n) ? n : null;
    };
    const soll = zahl(zeileVorher.soll);
    const bezahlt = zeileVorher.bezahlt === "—" ? 0 : zahl(zeileVorher.bezahlt);
    const restLautTabelle = soll == null || bezahlt == null ? null : Math.round((soll - bezahlt) * 100) / 100;

    // Un mois solde propose 0 : on le dit, et on pose tout de meme un
    // versement positif pour franchir la porte.
    const betrag = betragVorgeschlagen > 0 ? betragVorgeschlagen : 111;
    const nachgebessert = betrag !== betragVorgeschlagen;
    const gesetzt = await feldSetzen(page, { haus: haus.name, form: "zahlung", feld: "input[type=number]", index: 0, wert: betrag });
    if (!gesetzt.ok) return { statut: "BLOCKED", lu: { haus: haus.name, monat, vorschlag, gesetzt }, grund: `le champ du montant n est pas saisissable : ${gesetzt.grund}` };
    await warten(300);

    const zahlungenVorher = (vorher.zahlungen || []).length;
    const klick = await formKlickPrim(page, { haus: haus.name, form: "zahlung" });
    if (!klick.ok) return { statut: "BLOCKED", lu: { haus: haus.name, monat, vorschlag, klick }, grund: `« Erfassen » n est pas cliquable : ${klick.grund}` };

    // DEUX PORTES, UNE SEULE FICHE. Quand une echeance (§5D) tient le mois,
    // le versement entre par ELLE et il n y a PAS de puce legacy : c est ce
    // que S54 a corrige, et la fiche le dit en toutes lettres. La maison de
    // cette recette n a aucun contrat, donc la porte legacy est la sienne —
    // mais on relit les DEUX effets, et le verdict nomme celui qui a eu lieu.
    const erkannt = (k) => ((k.zahlungen || []).length > zahlungenVorher ? "legacy"
      : (/\bgreen\b/.test(String(((k.zahlungsstand || []).find((z) => z.monat === monat) || {}).stand_klasse || ""))
        && !/\bgreen\b/.test(String(zeileVorher.stand_klasse || "")) ? "faelligkeit" : null));
    let relu = await karteAbwarten(page, haus.name, (k) => erkannt(k), 25);
    let toasts = await toastsLesen(page);
    if (!relu.ok && kollision(toasts)) {
      await neuLadenUndZurueck(page, o, "haeuser");
      relu = await karteAbwarten(page, haus.name, (k) => erkannt(k), 20);
      toasts = await toastsLesen(page);
    }
    const ecritures = await schreibungenAbwarten(page, 45);
    const nachher = relu.karte;
    const zeileNachher = (nachher && (nachher.zahlungsstand || []).find((z) => z.monat === monat)) || null;
    const neuePuce = nachher && (nachher.zahlungen || [])[(nachher.zahlungen || []).length - 1];
    const tuer = nachher ? erkannt(nachher) : null;
    const lu = { haus: haus.name, monat, zeile_vorher: zeileVorher, rest_laut_tabelle: restLautTabelle,
      monat_vorgeschlagen: monatVorgeschlagen, betrag_vorgeschlagen: betragVorgeschlagen,
      betrag_erfasst: betrag, nachgebessert, tuer, geklickt: klick.geklickt, im_bild: klick.im_bild,
      toasts, zahlungen_vorher: zahlungenVorher, zahlungen_nachher: nachher ? (nachher.zahlungen || []).length : null,
      puce: neuePuce || null, zeile_nachher: zeileNachher, schreibungen: ecritures };

    if (monatVorgeschlagen !== monat) {
      return { statut: "FAIL", lu, grund: `la boite s ouvre sur le mois « ${monatVorgeschlagen} » alors que l horloge de la page est au ${tag} : le mois pre-rempli doit etre ${monat} (monthKey(new Date()), UnterkunftHaeuser.jsx l.594)` };
    }
    if (restLautTabelle != null && Math.abs(betragVorgeschlagen - restLautTabelle) > 0.005) {
      return { statut: "FAIL", lu, grund: `la boite propose ${betragVorgeschlagen} € alors que la table du Zahlungsstand annonce un reste de ${restLautTabelle} € (Soll ${zeileVorher.soll} moins Bezahlt ${zeileVorher.bezahlt}) : S54 exige le RESTE du mois, jamais le loyer entier` };
    }
    if (!relu.ok) {
      return { statut: "FAIL", lu, grund: `« ${klick.geklickt} » a ete clique et la carte « ${haus.name} » ne relit NI une puce de paiement de plus, NI un mois ${monat} passe au vert, en 25 s`
        + (toasts.length ? ` — toasts : ${JSON.stringify(toasts).slice(0, 220)}` : " — aucun toast") };
    }
    if (tuer === "legacy") {
      if (!neuePuce || !hatBetrag(neuePuce.text, betrag)) {
        return { statut: "FAIL", lu, grund: `une puce de paiement est apparue mais elle ne porte pas le montant encaisse : lue « ${neuePuce && neuePuce.text} », attendu ${betrag} € (le montant s ecrit « 111,00 € », blanc insecable possible)` };
      }
      if (!String(neuePuce.text || "").includes(monat)) {
        return { statut: "FAIL", lu, grund: `la puce de paiement lue « ${neuePuce.text} » ne porte pas le mois ${monat}` };
      }
    }
    if (!zeileNachher) {
      return { statut: "FAIL", lu, grund: `le paiement est encaisse et la ligne ${monat} a disparu de la table du Zahlungsstand` };
    }
    if (!/\bgreen\b/.test(String(zeileNachher.stand_klasse || ""))) {
      return { statut: "FAIL", lu, grund: `le reste du mois a ete encaisse et la pastille du mois ${monat} porte toujours la classe « ${zeileNachher.stand_klasse} » : un mois solde se peint en vert (UnterkunftHaeuser.jsx l.551)` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S137 · × (Zahlung löschen, legacy) — de l argent encaisse qui s en va.
  //
  //  Motif Pflicht (« eine kassierte Miete verschwindet nie stumm ») et
  //  verrou du mois clos. La precondition est une puce de paiement : s il n y
  //  en a aucune, la recette en pose une par la boite d encaissement, puis
  //  efface CELLE-LA. Preuves : ① la boite s ouvre, ② la puce disparait (on
  //  COMPTE les puces qui portent le meme texte, deux versements identiques
  //  etant possibles), ③ la pastille du mois quitte le vert.
  // ============================================================
  "unterkunft-zahlung-loeschen-legacy": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    const monat = tag.slice(0, 7);
    const haus = await hausSicherstellen(page, o, "zahlung-weg", tag, {
      adresse: "Mietweg 222, 67655 Kaiserslautern", kontakt: "0631 444444",
      km: 4, plaetze: 2, kostenMonat: 222,
      vertragsBeginn: `${monat}-01`, vertragsEnde: monatsEnde(tag),
      notiz: `${HERKUNFT} · Haus der stornierten Zahlung`,
    });
    if (!haus.ok) return { statut: "BLOCKED", lu: haus, grund: `precondition absente — aucune maison dont effacer un paiement : ${haus.grund}` };

    let karte = await karteLesen(page, haus.name);
    const vorbereitet = { erfasst: false };
    if (!(karte.zahlungen || []).length) {
      // On pose d abord un paiement legacy par la porte voisine.
      const auf = await karteKlick(page, haus.name, IC.geld);
      if (!auf.ok) return { statut: "BLOCKED", lu: { haus: haus.name, karte, auf }, grund: `precondition absente — aucune puce de paiement, et « 💶 Zahlung erfassen » n est pas offert : ${auf.grund}` };
      const form = await abwarten(page, (t) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
          .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
        return k && k.querySelector(".fgrid input[type=month]") ? { da: true } : null;
      }, haus.name, 10);
      if (!form) return { statut: "BLOCKED", lu: { haus: haus.name, karte, auf }, grund: `precondition absente — la boite d encaissement ne s est pas ouverte sur « ${haus.name} » (aucun input[type=month])` };
      const vorschlag = await formLesen(page, { haus: haus.name, form: "zahlung" });
      const betrag = Number((vorschlag.zahlen || [])[0]) > 0 ? Number((vorschlag.zahlen || [])[0]) : 222;
      await feldSetzen(page, { haus: haus.name, form: "zahlung", feld: "input[type=number]", index: 0, wert: betrag });
      await warten(300);
      const k0 = await formKlickPrim(page, { haus: haus.name, form: "zahlung" });
      if (!k0.ok) return { statut: "BLOCKED", lu: { haus: haus.name, karte, vorschlag, klick: k0 }, grund: `precondition absente — « Erfassen » n est pas cliquable : ${k0.grund}` };
      const posee = await karteAbwarten(page, haus.name, (k) => (k.zahlungen || []).length > 0, 25);
      if (!posee.ok) return { statut: "BLOCKED", lu: { haus: haus.name, karte: posee.karte, toasts: await toastsLesen(page) }, grund: "precondition absente — un versement a ete enregistre et aucune puce de paiement n est relue en 25 s" };
      await schreibungenAbwarten(page, 45);
      vorbereitet.erfasst = betrag;
      karte = posee.karte;
    }

    const puces = karte.zahlungen || [];
    const ziel = puces[puces.length - 1];
    if (!ziel.loeschbar) {
      return { statut: "BLOCKED", lu: { haus: haus.name, puce: ziel, karte },
        grund: "la puce de paiement ne porte aucun bouton « × » : le droit d ecrire dans le domaine unterkunft est refuse a ce compte (UnterkunftHaeuser.jsx l.563)" };
    }
    const gleicheVorher = puces.filter((p) => gleichText(p.text, ziel.text)).length;
    const standVorher = (karte.zahlungsstand || []).find((z) => z.monat === monat) || null;

    const klick = await page.evaluate(({ t, i }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
      if (!k) return { ok: false, grund: `aucune carte « ${t} »` };
      const chips = [...k.querySelectorAll(".uk-zahlungen .wchip")];
      const chip = chips[i];
      if (!chip) return { ok: false, grund: `aucune puce de paiement de rang ${i} (${chips.length} vue(s))` };
      const b = chip.querySelector("button.edp-del");
      if (!b) return { ok: false, grund: "la puce ne porte aucun bouton .edp-del" };
      if (b.disabled) return { ok: false, grund: `bouton ferme : ${b.getAttribute("title") || "sans motif"}` };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const q = b.getBoundingClientRect();
      b.click();
      return { ok: true, puce: n(chip.innerText).slice(0, 80), geklickt: n(b.innerText),
        rechteck: { x: Math.round(q.x), y: Math.round(q.y), b: Math.round(q.width), h: Math.round(q.height) },
        im_bild: q.width > 0 && q.height > 0 && q.bottom > 0 && q.top < (window.innerHeight || 0) };
    }, { t: haus.name, i: puces.length - 1 });
    await warten(700);
    if (!klick.ok) return { statut: "BLOCKED", lu: { haus: haus.name, puce: ziel, klick, vorbereitet }, grund: `le « × » de la puce de paiement n est pas cliquable : ${klick.grund}` };

    const boite = await frageBestaetigen(page, grundMitMarke("zahlung-loeschen", tag, "Zahlung irrtümlich erfasst, wird zurückgenommen"));
    if (!boite.boite) return { statut: "BLOCKED", lu: { haus: haus.name, puce: ziel, klick, boite, vorbereitet }, grund: boite.grund };
    if (!boite.valide) return { statut: "BLOCKED", lu: { haus: haus.name, puce: ziel, klick, boite, vorbereitet }, grund: `la boite « ${boite.boite.titel} » s ouvre et sa validation reste fermee : ${boite.grund}` };

    let relu = await karteAbwarten(page, haus.name,
      (k) => (k.zahlungen || []).filter((p) => gleichText(p.text, ziel.text)).length < gleicheVorher, 25);
    let toasts = await toastsLesen(page);
    if (!relu.ok && kollision(toasts)) {
      await neuLadenUndZurueck(page, o, "haeuser");
      relu = await karteAbwarten(page, haus.name,
        (k) => (k.zahlungen || []).filter((p) => gleichText(p.text, ziel.text)).length < gleicheVorher, 20);
      toasts = await toastsLesen(page);
    }
    const ecritures = await schreibungenAbwarten(page, 45);
    const nachher = relu.karte;
    const standNachher = (nachher && (nachher.zahlungsstand || []).find((z) => z.monat === monat)) || null;
    const lu = { haus: haus.name, monat, vorbereitet, puce: ziel, gleiche_vorher: gleicheVorher,
      geklickt: klick.geklickt, im_bild: klick.im_bild, boite: boite.boite, gefuellt: boite.gefuellt,
      toasts, puces_nachher: nachher ? nachher.zahlungen : null,
      stand_vorher: standVorher, stand_nachher: standNachher, schreibungen: ecritures };

    const gesperrt = toasts.find((t) => /geschlossen|Monatsabschluss/i.test(t.text || ""));
    if (gesperrt) {
      return { statut: "BLOCKED", lu, grund: `la porte a refuse la suppression au motif du mois clos : « ${gesperrt.text} » (zahlungLoeschen verrouille le mois de la Zahlung, repository.js l.463-478)` };
    }
    if (!relu.ok) {
      return { statut: "FAIL", lu, grund: `la boite « ${boite.boite.titel} » a ete validee avec son motif et la carte « ${haus.name} » porte toujours autant de puces « ${ziel.text} » apres 25 s : l argent encaisse n a pas ete retire` };
    }
    if (standVorher && standNachher && /\bgreen\b/.test(String(standVorher.stand_klasse || "")) && /\bgreen\b/.test(String(standNachher.stand_klasse || ""))) {
      return { statut: "FAIL", lu, grund: `la puce a disparu et la pastille du mois ${monat} reste verte : le loyer du mois doit redevenir (partiellement) du quand son versement est efface` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S135 · 🗑 Löschen — irreversible, et la boite le dit.
  //
  //  Cette ancre fabrique SA PROPRE maison et la detruit : elle ne touche
  //  jamais une maison du monde ni une maison d une autre ancre, parce qu il
  //  n existe AUCUN Papierkorb ici (« Dieser Schritt ist unwiderruflich »).
  //  Preuves : ① la boite porte le mot a taper et le champ de motif — on tape
  //  le mot QU ELLE DEMANDE, lu dans son propre `<b>`/placeholder ; ② la carte
  //  disparait de la liste. Le compteur d en-tete n est qu une mesure : il
  //  avance aussi pour une ecriture voisine arrivee en retard (§7.17).
  // ============================================================
  "unterkunft-loeschen": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    const nav = await zuHaeusern(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: `ecran Unterkünfte non atteint : ${nav.grund}` };

    const nom = await hausNameBauen(page, "loeschen", tag);
    const neu = await hausAnlegen(page, o, {
      name: nom.name, adresse: "Abrissweg 9, 67655 Kaiserslautern", kontakt: "0631 555555",
      km: 2, plaetze: 2, kostenMonat: 0, notiz: `${HERKUNFT} · wird sofort wieder gelöscht`,
    });
    if (!neu.ok) return { statut: "BLOCKED", lu: { ziel: nom.name, anlegen: neu }, grund: `precondition absente — la maison a detruire n a pas pu etre creee : ${neu.grund}` };

    const vorherAnzahl = await page.evaluate(() => document.querySelectorAll(".uk-bereich .uk-karte").length);
    const klick = await karteKlick(page, nom.name, IC.korb);
    if (!klick.ok) return { statut: "BLOCKED", lu: { haus: nom.name, anlegen: neu, klick }, grund: `« 🗑 Löschen » n est pas offert sur « ${nom.name} » : ${klick.grund}` };

    const boite = await frageBestaetigen(page, grundMitMarke("loeschen", tag, "Testdaten, sofort nach dem Anlegen wieder entfernt"));
    if (!boite.boite) return { statut: "BLOCKED", lu: { haus: nom.name, klick, boite }, grund: boite.grund };
    // DEUX CHAMPS DANS LA MEME BOITE : le mot ET le motif. Le bloc du mot se
    // reconnait a son `autocapitalize="characters"` (art « wort »), jamais a
    // son etiquette, qui est traduite.
    const wortBlock = (boite.boite.bloecke || []).find((b) => b.art === "wort");
    // Le motif se relit APRES la saisie : la premiere lecture est faite avant
    // qu on ait tape quoi que ce soit, son `wert` y serait vide par nature.
    const grundBlock = (((boite.boite_nach_der_saisie || boite.boite).bloecke) || []).find((b) => b.art === "grund");
    if (!wortBlock) {
      return { statut: "FAIL", lu: { haus: nom.name, klick, boite },
        grund: `la boite de suppression ne demande AUCUN mot a taper : la fiche exige « LÖSCHEN » comme acte volontaire (UnterkunftHaeuser.jsx l.647). Blocs lus : ${JSON.stringify(boite.boite.bloecke)}` };
    }
    if (!boite.valide) {
      return { statut: "BLOCKED", lu: { haus: nom.name, klick, boite },
        grund: `la boite « ${boite.boite.titel} » s ouvre, le mot « ${wortBlock.wort} » et le motif ont ete saisis, et sa validation reste fermee : ${boite.grund}` };
    }

    let weg = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const karten = [...document.querySelectorAll(".uk-bereich .uk-karte")];
      const da = karten.some((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
      return da ? null : { karten: karten.length };
    }, nom.name, 25);
    let toasts = await toastsLesen(page);
    if (!weg && kollision(toasts)) {
      await neuLadenUndZurueck(page, o, "haeuser");
      weg = await abwarten(page, (t) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const karten = [...document.querySelectorAll(".uk-bereich .uk-karte")];
        const da = karten.some((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
        return da ? null : { karten: karten.length };
      }, nom.name, 20);
      toasts = await toastsLesen(page);
    }
    const ecritures = await schreibungenAbwarten(page, 45);
    const lu = { haus: nom.name, angelegt: { geklickt: neu.klick.geklickt, karte: neu.karte && neu.karte.name },
      boite: boite.boite, wort_verlangt: wortBlock.wort, gefuellt: boite.gefuellt,
      grund_feld: grundBlock ? { etikett: grundBlock.etikett, mehrzeilig: grundBlock.mehrzeilig, wert: grundBlock.wert } : null,
      geklickt: klick.geklickt, im_bild: klick.im_bild, toasts,
      karten_vorher: vorherAnzahl, karten_nachher: weg ? weg.karten : null,
      karte_nachher: await karteLesen(page, nom.name), schreibungen: ecritures };
    if (!weg) {
      return { statut: "FAIL", lu, grund: `la boite « ${boite.boite.titel} » a ete validee avec son mot et son motif, et la carte « ${nom.name} » est toujours sur l ecran apres 25 s` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S137 · + Zuordnung anlegen — la decision de repartition.
  //
  //  Onglet ③ « Baustellen », formulaire « + Neue Zuordnung ». La maison se
  //  choisit par la VALEUR de son option (son id), jamais par un libelle ; le
  //  chantier est un vrai chantier du monde, pour que la couverture du besoin
  //  change chez l Einsatzleitung comme la fiche l annonce. Preuves : la LIGNE
  //  apparait sous la carte de la maison avec son chantier, ses deux dates et
  //  ses deux nombres, et la pastille de capacite de la carte compte les
  //  places prevues. On reste SOUS la capacite : depasser ne serait pas refuse
  //  (regle 15) mais poserait une cloche « Kapazität überschritten » chez deux
  //  profils, pour rien.
  // ============================================================
  "unterkunft-zuordnung-anlegen": async (page, o, g) => {
    const tag = (g && g.tag) || await heuteIso(page);
    // La maison se cree sur l onglet ②, la Zuordnung se pose sur l onglet ③.
    const haus = await hausSicherstellen(page, o, "zuordnung", tag, {
      adresse: "Zuordnungsweg 5, 67655 Kaiserslautern", kontakt: "0631 666666",
      km: 6, plaetze: 4, kostenMonat: 0, notiz: `${HERKUNFT} · Haus der Zuordnung`,
    });
    if (!haus.ok) return { statut: "BLOCKED", lu: haus, grund: `precondition absente — aucune maison a rattacher : ${haus.grund}` };

    const nav = await zuBaustellen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { haus: haus.name, nav }, grund: `onglet Baustellen non atteint : ${nav.grund}` };

    const form = await formLesen(page, { form: "zuordnung" });
    if (!form.da) {
      return { statut: "BLOCKED", lu: { haus: haus.name, nav },
        grund: "la carte « + Neue Zuordnung » n est pas rendue sur l onglet Baustellen (aucune .uk-karte porteuse d une .fgrid sans bloc d actions)" };
    }

    // La maison se choisit par la VALEUR de son option : c est son id, et lui
    // seul est unique. Le libelle « 🏠 … » porte le nom, on s en sert pour
    // TROUVER l option, pas pour la designer.
    let wahl = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const karte = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .filter((k) => k.querySelector(".fgrid") && !k.querySelector(".uk-akt")).pop();
      const sel = karte && karte.querySelector("select.inp");
      // 09.10.2026, audit lot 1 : la maison est une JosanWahl
      // (UnterkunftZuordnungen.jsx l.277) ; la carte recoit son repere et le
      // choix se fait hors de cet appel. L id de la maison n est plus dans le
      // DOM : le rapport garde son libelle.
      if (!sel && karte && karte.querySelector(".jw-knopf")) {
        document.querySelectorAll("[data-be-ziel=\"ukz-neu\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
        karte.setAttribute("data-be-ziel", "ukz-neu");
        return { ok: true, hauswahl: true };
      }
      if (!sel) return { ok: false, grund: "aucun selecteur de maison dans le formulaire « + Neue Zuordnung »" };
      const opt = [...sel.options].find((x) => n(x.text).includes(t));
      if (!opt) return { ok: false, grund: `la maison « ${t} » n est pas proposee par le selecteur`, optionen: [...sel.options].map((x) => n(x.text).slice(0, 60)) };
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, id: opt.value, sichtbar: n(opt.text) };
    }, haus.name);
    if (wahl.ok && wahl.hauswahl) {
      // Meme loi : l option dont le libelle « 🏠 <nom> » CONTIENT le nom.
      const Z = { innerhalb: "[data-be-ziel=\"ukz-neu\"]", index: 0 };
      const o2 = await wahlOptionenLesen(page, Z);
      const texte = o2.ok ? (o2.optionen || []).map((x) => String(x.text || "").replace(/\s+/g, " ").trim()) : [];
      const i = texte.findIndex((x) => x.includes(haus.name));
      if (i < 0) wahl = { ok: false, grund: o2.ok ? `la maison « ${haus.name} » n est pas proposee par le selecteur` : `le selecteur de maison ne se lit pas : ${o2.grund}`, optionen: texte.map((x) => x.slice(0, 60)) };
      else {
        const w = await waehlen(page, null, Z, i, { marke: "ukz-haus" });
        wahl = w.ok ? { ok: true, id: null, sichtbar: texte[i], art: "hauswahl" } : { ok: false, grund: `la maison « ${haus.name} » ne se choisit pas : ${w.grund}` };
      }
    }
    if (!wahl.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wahl }, grund: wahl.grund };

    const ziel = { baustelle: baustelleName("B07"), von: tag, bis: monatsEnde(tag), geplant: 2, tatsaechlich: 1 };
    const gesetzt = {
      baustelle: await feldSetzen(page, { form: "zuordnung", feld: "input.inp[list=ukz-baustellen]", index: 0, wert: ziel.baustelle }),
      von: await feldSetzen(page, { form: "zuordnung", feld: "input[type=date]", index: 0, wert: ziel.von }),
      bis: await feldSetzen(page, { form: "zuordnung", feld: "input[type=date]", index: 1, wert: ziel.bis }),
      geplant: await feldSetzen(page, { form: "zuordnung", feld: "input[type=number]", index: 0, wert: ziel.geplant }),
      tatsaechlich: await feldSetzen(page, { form: "zuordnung", feld: "input[type=number]", index: 1, wert: ziel.tatsaechlich }),
    };
    const fehlt = Object.entries(gesetzt).filter(([, v]) => !v.ok);
    if (fehlt.length) {
      return { statut: "BLOCKED", lu: { haus: haus.name, wahl, ziel, gesetzt },
        grund: `le formulaire « + Neue Zuordnung » n offre pas tous ses champs : ${fehlt.map(([k, v]) => `${k} — ${v.grund}`).join(" ; ")}` };
    }
    await warten(400);

    const vorher = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
      return { da: !!k, zeilen: k ? k.querySelectorAll("tbody tr").length : 0 };
    }, haus.name);

    const klick = await formKlickPrim(page, { form: "zuordnung" });
    if (!klick.ok) return { statut: "BLOCKED", lu: { haus: haus.name, wahl, ziel, gesetzt, klick }, grund: `« Anlegen » n est pas cliquable : ${klick.grund}` };

    const leser = (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
      if (!k) return null;
      const zeilen = [...k.querySelectorAll("tbody tr")].map((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const zahlen = [...tr.querySelectorAll("input[type=number]")].map((i) => i.value);
        return { baustelle: n((tds[0] || {}).innerText), von: n((tds[1] || {}).innerText),
          bis: n((tds[2] || {}).innerText), geplant: zahlen[0] || null, tatsaechlich: zahlen[1] || null,
          knoepfe: [...tr.querySelectorAll("button")].map((b) => n(b.innerText).slice(0, 30)) };
      });
      return { kopf: [...k.querySelectorAll(".uk-kopf .wchip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className) })), zeilen };
    };
    let relu = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
      if (!k) return null;
      const zeilen = [...k.querySelectorAll("tbody tr")];
      return zeilen.length ? { anzahl: zeilen.length } : null;
    }, haus.name, 25);
    let toasts = await toastsLesen(page);
    if (!relu && kollision(toasts)) {
      await neuLadenUndZurueck(page, o, "baustellen");
      relu = await abwarten(page, (t) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
          .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(t));
        if (!k) return null;
        const zeilen = [...k.querySelectorAll("tbody tr")];
        return zeilen.length ? { anzahl: zeilen.length } : null;
      }, haus.name, 20);
      toasts = await toastsLesen(page);
    }
    const ecritures = await schreibungenAbwarten(page, 45);
    const karte = await page.evaluate(leser, haus.name);
    const zeile = karte && (karte.zeilen || []).find((z) => z.baustelle.includes(ziel.baustelle)
      && z.von === ziel.von && String(z.geplant) === String(ziel.geplant));
    const lu = { haus: haus.name, unterkunft_id: wahl.id, ziel, gesetzt,
      geklickt: klick.geklickt, im_bild: klick.im_bild, toasts,
      zeilen_vorher: vorher.zeilen, karte_nachher: karte, zeile, schreibungen: ecritures };

    if (!karte) {
      return { statut: "FAIL", lu, grund: `« ${klick.geklickt} » a ete clique et la maison « ${haus.name} » n apparait toujours pas sur l onglet Baustellen : une maison sans Zuordnung n y est pas rendue (UnterkunftZuordnungen.jsx l.189), donc rien n a ete ecrit` };
    }
    if (!zeile) {
      return { statut: "FAIL", lu, grund: `la carte de « ${haus.name} » est la, et aucune de ses ${(karte.zeilen || []).length} ligne(s) ne porte le chantier « ${ziel.baustelle} » au ${ziel.von} avec ${ziel.geplant} tetes prevues : ${JSON.stringify(karte.zeilen).slice(0, 260)}` };
    }
    if (zeile.bis !== ziel.bis) {
      return { statut: "FAIL", lu, grund: `la ligne relit un terme « ${zeile.bis} » au lieu du ${ziel.bis} saisi` };
    }
    if (String(zeile.tatsaechlich) !== String(ziel.tatsaechlich)) {
      return { statut: "FAIL", lu, grund: `la ligne relit ${zeile.tatsaechlich} tete(s) reellement logee(s) au lieu de ${ziel.tatsaechlich}` };
    }
    // La pastille de capacite compte TOUTES les Zuordnungen du jour, pas
    // seulement la notre : un rejeu en pose une seconde et le chiffre monte.
    // Elle doit donc couvrir AU MOINS ce qu on vient de prevoir — un chiffre
    // qui compte se mesure, il ne tranche pas a l unite pres (§7.17).
    const kopf = (karte.kopf || [])[0];
    const geplantImKopf = kopf ? Number((String(kopf.text || "").match(/\d+/) || [])[0]) : null;
    if (geplantImKopf == null || !(geplantImKopf >= ziel.geplant)) {
      return { statut: "FAIL", lu, grund: `la pastille de capacite de la carte relit « ${kopf && kopf.text} » : elle doit compter au moins les ${ziel.geplant} places prevues par la Zuordnung du jour (kapazitaetsBilanz)` };
    }
    return { statut: "PASS", lu };
  },
};
