// ============================================================
//  03.09.2026 — COULOIR A, RONDE 3 · L'OUTIL PARTAGE DES SONDES « A9 ».
//
//  POURQUOI IL EXISTE. Les 27 rubriques `am_schirm` du balayage des 26
//  Reviere disent toutes la meme chose : « aucun composant ne se rend en
//  memoire (ni jsdom ni @testing-library au depot), CE QUI RESTE EST A
//  L'ECRAN ». Chacune nomme un ECRAN, un PROFIL, un GESTE et un ATTENDU.
//  Huit d'entre elles se jouent sans rien semer ni detruire — c'est la
//  regle du cadre SCHIRM (« une sonde ne SEME rien ») — et elles
//  partagent toutes le meme prealable : ATTEINDRE l'ecran nomme.
//
//  CE QUE LE MENU EST VRAIMENT (lu dans src/legacy/App.jsx l.2041-2051,
//  jamais suppose) : `nav.side-nav` porte des GROUPES `button.side-grp-h`
//  et, sous chacun, `div.side-grp-items > button` ; l'entree courante
//  porte la classe `on` (l.2051). UN SEUL groupe est ouvert a la fois
//  (`setOpenGrp(gopen?null:grp)`) : cliquer l'entree sans avoir ouvert
//  son groupe vise un bouton non rendu. D'ou `naviZu` : le groupe
//  D'ABORD, l'entree ENSUITE, et le verdict lu sur `.on` — pas sur un
//  titre de section, qui varie d'un ecran a l'autre.
//
//  LA LARGEUR SE CHANGE APRES LA NAVIGATION, JAMAIS AVANT : sous 900 px
//  la barre laterale se replie derriere `setMenuOpen` et l'entree n'est
//  plus atteignable. Les sondes naviguent a 1280, puis mesurent au
//  telephone. (Lecon de lohn-ecran-oeil, meme geste.)
// ============================================================
import { klickText, schirmLesen, schirmDeutung } from "../../gemeinsam.mjs";
import { MESURE_ECRAN } from "./_lohn-ecran-mesure.mjs";
import { l2Urteil } from "./_a9-daumen.mjs";
import { ladewacheSchliessen } from "../ladewache.mjs";

/** Le role master/Administrator, actif — copie du geste de
 *  `lohn-ecran-oeil` (le groupe PROTOKOLL n'existe que pour lui). */
export async function assurerAdministrator(page, o) {
  const aProtokoll = () => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  if (await aProtokoll()) return true;
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) {
    const bascule = await klickText(page, "Profil wechseln");
    if (!bascule) { o.mesure("a9_diag_profil_bascule_absente", true); return false; }
    await o.attendre(1200);
  }
  await klickText(page, "Administrator");
  await o.attendre(1500);
  return aProtokoll();
}

// ============================================================
//  24.09.2026 — LA BARRE LATERALE D ABORD, L ENTREE ENSUITE.
//
//  MESURE (tour 5 du bloc BE, paquet index-Bc8aVToH, premier tour apres la
//  bascule depuis index-DNveLhfq) : trois semoirs rendus « entree absente du
//  groupe » sur des menus qui PORTENT l entree — « Ziele » sous KOORDINATION
//  pour le teamleiter (DISPO_ALLOW.teamleiter, roles.js, contient « ziele »),
//  « Lohnabrechnungen » sous VERWALTUNG pour lohn (DISPO_ALLOW.lohn contient
//  « lohn »). Le registre SAAT-BE-teamleiter.jsonl le prouve : le PREMIER
//  `zuZiele` du semoir ziel-el a reussi (sinon il rendait BLOCKED), le
//  SECOND, quelques dizaines de secondes plus tard, ne trouvait plus aucun
//  bouton — ni dans le groupe, ni dans le menu entier (repli 3). Le menu
//  n etait pas faux, il n etait PAS LA : la page se rechargeait (le service
//  worker du build precedent, a son activation, renavigue TOUTES les
//  fenetres : public/sw.js, `activate` → `client.navigate(client.url)`), et
//  le lohn venait de recharger lui-meme (lohn-4, `page.reload` puis
//  `zurLohnView` sans attendre la barre). Au tour 6 (service workers poses),
//  le meme ziel-el rend PASS.
//
//  `naviZu` cherchait l entree dans un DOM ou la barre n existait pas encore
//  et concluait a son absence : c est la douzieme recette qui recopiait sa
//  propre attente devant lui (rz-fg-team, rz-frei-master, teamleiter-2,
//  fahrgemeinschaft-1…). L attente vit desormais ICI, une fois pour toutes :
//  la barre (`.side-nav` et au moins un `.side-grp-h` hors `.mvs-grp`) est
//  attendue par element jusqu a 240 s ; une entree absente d une barre
//  RENDUE reste un fait immediat (le menu se calcule en une passe depuis
//  `sitzung.menu`, App.jsx) ; et si la barre disparait PENDANT le geste
//  (rechargement), le geste se rejoue UNE fois quand elle est revenue.
//
//  Le cout est borne : une page dont la barre n est pas revenue en 240 s est
//  notee (par page), et les appels suivants sur la MEME page n attendent plus
//  que 20 s — une page morte ne coute pas 240 s a chacune des vingt ancres qui
//  la suivent. Aucune garde n est affaiblie : le verdict reste l egalite du
//  libelle actif (`.on`), et le motif dit desormais ce qui manquait (la barre,
//  ou l entree dans une barre rendue).
// ============================================================
const MENU_WARTE_S = 240;
const MENU_NACHWARTE_S = 20;
const menuVerloren = new WeakMap();
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/** Ce que la page montre de sa barre laterale — des CLASSES, aucun mot. */
const menuEtat = (page) => evaluateGeduldig(page, () => {
  const koepfe = document.querySelectorAll(".side-nav .side-grp:not(.mvs-grp) .side-grp-h").length;
  return {
    menu: koepfe > 0,
    koepfe,
    form: !!document.querySelector("input[type=password]"),
    maApp: !!document.querySelector(".maapp") || !!document.querySelector("nav.tabbar"),
    laden: !!document.querySelector("#boot0, .boot"),
    ecran: String((document.body && document.body.innerText) || "").replace(/\s+/g, " ").trim().slice(0, 160),
  };
}).catch(() => null);

/** Attend la barre laterale, par element, au plus `sekunden` (240 par
 *  defaut ; 20 sur une page ou elle a deja manque 240 s). Rend
 *  { ok, s, koepfe } ou { ok:false, s, endgueltig?, grund }. Un formulaire de
 *  connexion ou la coquille du Mitarbeiter sont des ETATS, pas un chargement :
 *  ils rendent tout de suite. EXPORTE : les recettes qui rechargent l appellent
 *  avant leur premiere lecture. */
export async function menuAbwarten(page, o, sekunden = MENU_WARTE_S) {
  const t0 = Date.now();
  const s = () => Math.round((Date.now() - t0) / 100) / 10;
  const frueher = menuVerloren.has(page);
  const cap = frueher ? Math.min(sekunden, MENU_NACHWARTE_S) : sekunden;
  let e = null;
  for (;;) {
    e = await menuEtat(page);
    if (e && e.menu) { menuVerloren.delete(page); return { ok: true, s: s(), koepfe: e.koepfe }; }
    if (e && e.form) return { ok: false, endgueltig: true, s: s(), grund: "formulaire de connexion a l ecran : la session n est pas vivante (aucune barre laterale a attendre)" };
    if (e && e.maApp) return { ok: false, endgueltig: true, s: s(), grund: "coquille du Mitarbeiter (.maapp / nav.tabbar) a l ecran : elle n a pas de barre laterale" };
    if (Date.now() - t0 > cap * 1000) break;
    await schlaf(500);
  }
  menuVerloren.set(page, Date.now());
  return { ok: false, s: s(), laden: !!(e && e.laden),
    grund: `aucune barre laterale (.side-nav .side-grp-h) en ${s()} s${frueher ? ` (elle manquait deja a une attente precedente sur cette page : attente courte de ${MENU_NACHWARTE_S} s)` : ""}${e && e.laden ? " — l ecran de chargement (#boot0 / .boot) est encore la" : ""} ; dernier ecran lu : « ${e ? e.ecran : "illisible"} »` };
}

/** Ouvre le groupe `gruppe` du menu, clique l'entree `eintrag`, et rend
 *  ce que le menu DIT ensuite (l'entree active). Aucun titre d'ecran
 *  n'est ecrit ici : chaque sonde lit le sien.
 *
 *  24.09.2026 : la barre est attendue d abord (`menuAbwarten`, 240 s) ; si
 *  elle disparait pendant le geste (rechargement de la page), le geste est
 *  rejoue UNE fois quand elle est revenue. `opts.menuSek` regle l attente. */
export async function naviZu(page, o, gruppe, eintrag, opts = {}) {
  let r = null;
  for (let versuch = 0; versuch < 2; versuch++) {
    const bereit = await menuAbwarten(page, o, opts.menuSek != null ? opts.menuSek : MENU_WARTE_S);
    if (!bereit.ok) {
      return { ok: false, aktiv: null, gewollt: eintrag, menu: bereit,
        grund: `entree « ${eintrag} » (groupe « ${gruppe} ») hors d atteinte : ${bereit.grund}`,
        ...(r ? { erster_versuch: r.grund } : {}) };
    }
    if (bereit.s >= 1 && o && typeof o.mesure === "function") {
      o.mesure(`navi_menu_abgewartet_${String(eintrag)}`.toLowerCase().replace(/[^a-z0-9]+/g, "_"), { s: bereit.s, versuch });
    }
    // 24.09.2026 — UN DOCUMENT NEUF (rechargement de la recette, ou du
    // service worker pendant le geste) porte une fenetre de chargement de la
    // Sentinelle NEUVE, et les clics qui suivent sont des `element.click()`
    // qui ne la ferment pas. Le geste neutre la ferme avant eux ; sur un
    // document deja ferme, il coute une lecture et ne clique pas.
    await ladewacheSchliessen(page, o, { wo: "navi" });
    r = await naviZuEinmal(page, o, gruppe, eintrag, opts);
    if (r.ok) return versuch ? { ...r, zweiter_versuch: true } : r;
    // La barre est-elle encore la ? Oui : le refus est un fait du menu rendu.
    // Non : la page s est rechargee pendant le geste — on rejoue une fois.
    const e = await menuEtat(page);
    if (e && e.menu) return r;
    if (o && typeof o.mesure === "function") {
      o.mesure(`navi_menu_parti_pendant_${String(eintrag)}`.toLowerCase().replace(/[^a-z0-9]+/g, "_"), { grund: r.grund || null, ecran: e ? e.ecran : null });
    }
  }
  return r;
}

async function naviZuEinmal(page, o, gruppe, eintrag, opts = {}) {
  const ouvrirGroupe = () => evaluateGeduldig(page, (g) => {
    const h = [...document.querySelectorAll(".side-grp-h")]
      .find((b) => (b.innerText || "").replace(/\s+/g, " ").trim().toUpperCase().includes(g.toUpperCase()));
    if (!h) return false;
    const deja = h.nextElementSibling && h.nextElementSibling.querySelector("button")
      && h.nextElementSibling.querySelector("button").getClientRects().length > 0;
    if (!deja) { h.scrollIntoView({ block: "center", behavior: "instant" }); h.click(); }
    return true;
  }, gruppe);

  const groupeLa = await ouvrirGroupe();
  //  10.09.2026 — LE GROUPE PEUT AVOIR CHANGE DE NOM, L'ENTREE EST TOUJOURS LA.
  //  Le menu du master range desormais Lohn-Monat sous « VERWALTUNG » ; une
  //  vingtaine de sondes nomment encore « LOHN ». Un groupe absent n'est plus
  //  un verdict : on ouvre tous les groupes et on laisse le repli 3 (menu
  //  entier) trouver l'entree — le chemin emprunte reste mesure (`wo`).
  if (!groupeLa) {
    await page.evaluate(() => {
      for (const h of document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-h")) {
        const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
        if (!items || items.getClientRects().length === 0) h.click();
      }
    });
    if (o && typeof o.mesure === "function") o.mesure(`navi_gruppe_fehlt_${String(gruppe).toLowerCase()}`, await groupes(page));
  }
  await o.attendre(700);

  //  04.09 — UNE ENTREE QUI COMPTE SES AFFAIRES OUVERTES PORTE SON CHIFFRE
  //  DANS SON PROPRE TEXTE. L'egalite stricte sur `innerText` ratait quatre
  //  entrees d'un coup au lauf de la ronde 5 : le menu rendait « Kraftstoff 1 »,
  //  « Leistungsnachweise 4 », « Mitteilungen 1 », « Anträge 1 » — le badge
  //  `grp-alert` du bouton (App.jsx l.2051) entre dans innerText. Quatre
  //  sondes neuves rendaient « entree absente du groupe » sur un menu qui la
  //  portait : un ROUGE d'INSTRUMENT, jamais un defaut de l'app. On compare
  //  donc sur le LIBELLE, badge de compte retire — et seulement en queue de
  //  chaine, pour ne pas manger un chiffre qui appartient au nom.
  //  06.09.2026 · S02 (KONF2) — DEUX ENTREES DE CE MENU PORTENT LE MEME NOM.
  //  « Bestätigungen » existe DEUX FOIS, a la lettre (App.jsx : `unbest` sous
  //  KOMMUNIKATION — le board « wer hat nicht bestätigt » — et `bestaetigungen`
  //  sous PERSONAL & KOSTEN — la Personalakte). Cette recherche balayait TOUT
  //  le menu, groupe demande compris ou non : le clic retombait sur la
  //  PREMIERE des deux, celle de KOMMUNIKATION, souvent DEJA active. La sonde
  //  de S02 a ainsi rendu « ecran non atteint » sur un ecran parfaitement sain
  //  (VerwaltungBereich cable, BestaetigungenTab sans aucune garde) : un ROUGE
  //  D'INSTRUMENT, non un defaut de l'app.
  //
  //  ON PREFERE, DANS CET ORDRE :
  //   1. `data-view` — l'ID de la vue, seul nom UNIQUE du menu (pose dans
  //      App.jsx le 06.09). Absent du build servi ce soir : liste vide, on
  //      passe au 2 sans bruit — la reparation ne DEPEND pas du redeploiement.
  //   2. le groupe NOMME par l'appelante — le geste qu'un humain fait.
  //   3. le menu entier, comme avant : une vingtaine de sondes nomment
  //      aujourd'hui un groupe qui n'est pas celui de l'entree (« LOHN » pour
  //      Lohn-Monat, « SYSTEM » pour le Verlauf, « DATENCENTER » pour
  //      Stammdaten) et marchent par ce repli. On ne casse personne.
  //  DANS TOUS LES CAS on exclut `.mvs-grp` : le groupe « Mitarbeiter-Ansicht »
  //  emprunte la MEME classe `.side-grp-items`, et ses entrees sont des NOMS DE
  //  SALARIES — jamais une entree de navigation.
  //  08.10.2026 — LA PARENTHÈSE EST DEVENUE UNE INFOBULLE. La règle ⑥ du menu
  //  (src/lib/menue.js#ohneKlammer, clause 219 section 4A) rend « Lohn
  //  (automatisch) » sous le libellé « Lohn » et met « automatisch » dans le
  //  `title`. Les recettes qui nomment encore l'entrée avec sa parenthèse la
  //  lisaient « absente du groupe » (première lecture des sondes du LAUF 3 sur
  //  le paquet CbCej41A). On la reconnaît par les DEUX : le libellé sans la
  //  parenthèse ET l'infobulle qui porte son contenu, jamais par le libellé
  //  seul, pour ne pas confondre deux entrées.
  const mk = String(eintrag || "").match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  const klammer = mk ? { basis: mk[1].trim(), inhalt: mk[2].trim() } : null;
  const clique = await evaluateGeduldig(page, (e, g, vue, kl) => {
    // 17.09.2026 — LE BADGE EST COLLE AU LIBELLE, SANS ESPACE. Premier tour
    // des 469 : l ecran rendait « Ohne LN (Zeitraum)52 », « Rechnungen52 »,
    // et ce helper, par lequel TOUTES les recettes atteignent leurs ecrans,
    // ne retirait le compteur que precede d un espace. Une entree de menu qui
    // porte un badge se lisait alors « absente », et tout le profil rendait
    // « ecran non atteint » — un rouge de cadre pris pour une session tombee.
    // Aucun libelle de menu ne finit par un chiffre : \s* retire le badge
    // dans les deux cas.
    // 01.10.2026 — LE BADGE N'EST PAS TOUJOURS UN CHIFFRE, et le commentaire
    // ci-dessus ne le disait que pour les chiffres. Quand un compte n'est pas
    // MESURÉ, la pastille rend un tiret cadratin (la classe `grp-alert-stumm`,
    // le « — » du compteur inconnu), et l'entrée se lisait « Unterkunft— ».
    // Le helper ne retirait alors rien, l'entrée passait pour absente du
    // groupe, et toute une recette rendait « écran non atteint » sur une app
    // parfaitement saine. Mesuré sur le staging le 01.10, et c'est par là que
    // la sonde d'une fenêtre voisine perdait son tour.
    //
    // Aucun libellé de menu ne finit par un chiffre NI par un tiret cadratin :
    // on retire les deux, et seulement en queue.
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim()
      .replace(/\s*(?:\d+|[—–-])$/, "").trim();
    const enTete = (d) => { const h = d.querySelector(".side-grp-h"); return h ? nu(h.innerText).toUpperCase() : ""; };
    const grpEl = [...document.querySelectorAll(".side-grp:not(.mvs-grp)")]
      .find((d) => enTete(d).includes(String(g || "").toUpperCase()));
    const parVue = vue ? [...document.querySelectorAll(`.side-grp:not(.mvs-grp) .side-grp-items button[data-view="${vue}"]`)] : [];
    const dansGruppe = grpEl ? [...grpEl.querySelectorAll(".side-grp-items button")] : [];
    const ueberall = [...document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-items button")];
    const waehle = (liste) => liste
      .filter((x) => nu(x.innerText) === nu(e)
        || (kl && nu(x.innerText) === nu(kl.basis) && String(x.getAttribute("title") || "").includes(kl.inhalt)))
      .sort((a, b2) => (b2.getClientRects().length - a.getClientRects().length))[0];
    const b = parVue[0] || waehle(dansGruppe) || waehle(ueberall);
    if (!b) return false;
    const wo = parVue[0] ? "data-view" : (grpEl && dansGruppe.includes(b) ? "gruppe" : "menu-global");
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { wo, imGruppe: dansGruppe.length, imMenu: ueberall.length };
  }, eintrag, gruppe, opts.vue || null, klammer);
  if (!clique) {
    return { ok: false, grund: `entree « ${eintrag} » absente du groupe « ${gruppe} »`, eintraege: await eintraege(page) };
  }
  //  Le verdict final reste l'egalite de libelle sur `.on` (banc S37) : le
  //  CHEMIN emprunte, lui, se mesure ici — sans lui, deux entrees homonymes
  //  rendent le meme « ok » et personne ne sait laquelle a ete ouverte.
  if (o && typeof o.mesure === "function")
    o.mesure(`navi_wahl_${String(gruppe)}_${String(eintrag)}`.toLowerCase().replace(/[^a-z0-9]+/g, "_"), clique);
  // ============================================================
  //  13.09.2026 — DEUX SECONDES ET DEMIE N'ETAIT PAS UNE CONDITION, C'ETAIT UN
  //  PARI, ET IL A COUTE UNE CASCADE.
  //
  //  MESURE DU SOIR. Trois profils ont rendu « aucune entree n'est active apres
  //  le clic » : teamleiter, einsatzleiter, projektmanager. Or le MEME ecran du
  //  MEME profil (projektmanager) avait REUSSI trois heures plus tot. Ce n'est
  //  donc pas un ecran casse, c'est une course — et la correlation avec la
  //  duree est franche : 72 s quand le lancement passe, 323 a 336 s quand il
  //  echoue. La barre laterale n'est pas absente, elle n'est PAS ENCORE PRETE.
  //  Le meme soir, la machine est descendue a 369 Mo libres sur 7 384 : sous
  //  cette barre, tout ralentit et le pari de 2 500 ms devient perdant.
  //
  //  ET LE PRIX N'EST PAS QUE LE ROUGE LUI-MEME. Le geste
  //  `2026-10-06|gf|3` a echoue parce qu'aucun Nachtrag n'avait ete depose :
  //  c'est le geste du projektmanager, perdu sur ce clic trop tot, qui aurait
  //  du les deposer. Un clic premature peint en rouge des gestes sains.
  //
  //  ON ATTEND DONC LE FAIT. L'entree visee devient-elle active ? Jusqu'a
  //  vingt secondes, en relisant, au lieu de regarder une fois apres un delai
  //  devine. Quand elle devient active en 300 ms, on repart en 300 ms : cette
  //  attente ne coute rien au cas qui va bien, elle ne paie que pour le cas
  //  qui peine. C'est la regle de la maison — attendre le FAIT, jamais une
  //  duree (REZEPTE §7.7).
  // ============================================================
  // 17.09.2026 — meme correction que `nu` plus haut : le badge est colle.
  const sansBadge = (s) => String(s || "").replace(/\s+/g, " ").trim().replace(/\s*\d+$/, "");
  const lireAktiv = () => page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  const lireAktivTitel = () => page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return b ? String(b.getAttribute("title") || "") : "";
  });
  let aktiv = null, ok = false;
  const finAktiv = Date.now() + 20000;
  for (;;) {
    aktiv = await lireAktiv();
    ok = sansBadge(aktiv) === sansBadge(eintrag)
      || (!!klammer && sansBadge(aktiv) === sansBadge(klammer.basis) && (await lireAktivTitel()).includes(klammer.inhalt));
    if (ok || Date.now() > finAktiv) break;
    await o.attendre(400);
  }
  // ============================================================
  //  13.09.2026 — CE REFUS N'AVAIT PAS DE MOTIF, ET SES APPELANTS ECRIVAIENT
  //  « undefined » DANS LE REGISTRE.
  //
  //  Les deux sorties d'echec plus haut portent un `grund` ; celle-ci, la plus
  //  frequente, n'en avait aucun. Mesure du 13.09, geste
  //  `2026-09-24|einsatzleiter|21` : « le plan se relit (Kasten 06:00-18:00)
  //  mais l'ecran Bestaetigungen n'est pas atteint : undefined ». Le lecteur
  //  apprend qu'un ecran manque et RIEN sur la raison — il va donc chercher
  //  dans l'application une cause qui n'y est peut-etre pas.
  //
  //  « Un refus exige son motif » est la regle de cette maison depuis le 09.08.
  //  Elle vaut aussi pour les outils qui la mesurent. On nomme donc les deux
  //  faits qui tranchent : ce qu'on voulait, et ce qui est actif a la place —
  //  `aktiv: null` disant « aucune entree n'est active », ce qui n'est pas le
  //  meme defaut qu'une entree active qui n'est pas la bonne.
  // ============================================================
  const grund = ok ? undefined
    : aktiv === null
      ? `aucune entree n'est active dans la barre laterale apres le clic (attendu « ${eintrag} »)`
      : `l'entree active est « ${aktiv} », pas « ${eintrag} »`;
  return { ok, aktiv, gewollt: eintrag, ...(grund ? { grund } : {}) };
}

export const groupes = (page) => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));

export const eintraege = (page) => page.evaluate(() => [...document.querySelectorAll(".side-grp-items button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 60));

/** LA SESSION EST VIVANTE — le prealable de toute sonde authentifiee.
 *
 *  03.09 (ronde 3, corrige au premier lauf) : ce geste exigeait la BARRE
 *  LATERALE, et rendait donc ROUGE un ecran parfaitement sain. Apres la
 *  connexion, l'app pose « Profil wählen » (Q06/Q41) : la session EST
 *  vivante, mais aucun `.side-nav` n'existe encore — c'est `assurerAdministrator`
 *  qui choisit le role juste apres. Le prealable est donc : AUCUN formulaire
 *  de mot de passe, et l'un des deux ecrans du connecte (la barre, ou la
 *  porte du choix de profil). Confondre « pas encore de role » avec « pas
 *  de session » aurait coute six sondes rouges pour un defaut inexistant. */
/** 11.09.2026 — LAUF 2, jour 6 (Verwaltung « Schulung », Fuhrpark « Ereignis ») :
 *  le premier `evaluate` d'une recette a couru pendant une navigation de la page
 *  (« Execution context was destroyed ») et la recette entière est morte sans
 *  verdict après 327 s. Une page qui se recharge n'est pas un défaut de l'app :
 *  on relit après un demi-second, six fois au plus, puis l'erreur reprend son
 *  cours. Les autres erreurs passent telles quelles. */
const NAVIGATIONS_FEHLER = /Execution context was destroyed|Cannot find context with specified id|Inspected target navigated or closed|Execution context is not available/i;
export async function evaluateGeduldig(page, fn, ...args) {
  let letzter = null;
  for (let i = 0; i < 6; i++) {
    try { return await page.evaluate(fn, ...args); }
    catch (e) {
      if (!NAVIGATIONS_FEHLER.test(String((e && e.message) || e))) throw e;
      letzter = e;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw letzter;
}

export async function aufDerMaison(page, o, sekunden = 25) {
  for (let i = 0; i < sekunden * 2; i++) {
    const etat = await evaluateGeduldig(page, () => ({
      form: !!document.querySelector("input[type=password]"),
      nav: !!document.querySelector(".side-nav"),
      // 11.09.2026 (campagne VT2609) — LA COQUILLE DU MITARBEITER. Un compte
      // `mitarbeiter` connecte ne rend ni barre laterale ni « Profil wählen » :
      // il rend `.maapp` et sa `nav.tabbar`. Sans cette lecture, chaque recette
      // qui passe par ici declarait la session morte sur les quinze comptes de
      // la campagne. Meme correction que `schirmDeutung` (gemeinsam.mjs), qui
      // ne l'avait pas recue ici.
      maApp: !!document.querySelector(".maapp") || !!document.querySelector("nav.tabbar"),
      wahl: /Profil w[äa]hlen/i.test((document.body || {}).innerText || ""),
    }));
    if (etat.form) return { ok: false, grund: "formulaire de connexion — la session du couloir n'est pas vivante" };
    if (etat.nav) return { ok: true, wo: "barre laterale" };
    if (etat.maApp) return { ok: true, wo: "coquille du Mitarbeiter (.maapp / nav.tabbar)" };
    if (etat.wahl) return { ok: true, wo: "porte « Profil wählen » — le role se choisit juste apres" };
    // 24.09.2026 — L IMPASSE D UN COMPTE SANS FICHE EST UNE MAISON (la seule
    // qu il a). Sans cette lecture, chaque recette montee rendait « session
    // absente » sur un compte orphelin, et mitarbeiter-sans-fiche n etait
    // jamais jouee. La reconnaissance est celle de la page de garde
    // (gemeinsam.mjs, `maOhneAkte`) : six langues ET la maison de l ecran.
    let impasse = false;
    try { impasse = schirmDeutung(await schirmLesen(page)) === "ma_ohne_akte"; } catch { impasse = false; }
    if (impasse) return { ok: true, wo: "impasse « Kein Mitarbeiter-Datensatz » (compte connecte sans fiche)", maOhneAkte: true };
    await o.attendre(500);
  }
  const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "").replace(/\s+/g, " ").slice(0, 160));
  return { ok: false, grund: `aucune barre de travail en ${sekunden}s — dernier ecran lu : « ${dernier} »` };
}

// ============================================================
//  24.09.2026 — LE SERVICE WORKER DU BUILD PRECEDENT RECHARGE LA PAGE DE LA
//  RECETTE, AU MILIEU DE SON GESTE.
//
//  LE MECANISME, LU DANS LE CODE : main.jsx enregistre `/sw.js` au `load` et
//  appelle `reg.update()` ; `sw.js` porte l empreinte du build
//  (`BUILD = "__BUILD__"`, etampee par scripts/sw-version.mjs = le hash de
//  `assets/index-*.js`) ; a une MISE A JOUR, `install` fait `skipWaiting()`
//  et `activate` renavigue TOUTES les fenetres de l origine
//  (`client.navigate(client.url)`, decision du 06.09). La premiere page ouverte
//  dans chaque profil Chrome apres une bascule est donc rechargee une fois,
//  a un instant que personne ne choisit.
//
//  CE QUE LE TOUR 5 A MESURE (premier tour sur index-Bc8aVToH, le tour 4
//  etait sur index-DNveLhfq) : les semoirs, joues les PREMIERS sous chaque
//  profil, ont vu leur ecran disparaitre au milieu du geste — m01 « la grille
//  des Anträge n est pas revenue en 20s, l ecran montre : JOSAN COCKPIT WIRD
//  GELADEN », material « la barre d onglets de Material-QR n est pas rendue »
//  juste apres l avoir vue (six onglets), teamleiter « Ziele absente » au
//  second clic apres un premier reussi, einsatzleiter « la colonne n° 4 est
//  absente de la mosaique » et « la section du jour n° 1 manque au Kasten »
//  sur un Kasten ouvert l instant d avant. Au tour 6, memes semoirs, service
//  workers poses : ziel-el et kraftstoff-saat rendent PASS.
//
//  LA REGLE : le geste ne commence qu une fois le service worker AU BUILD DE
//  LA PAGE — actif, rien en `installing`/`waiting`, son `BUILD` (porte
//  « build? » de sw.js) egal au hash du `script[src*="assets/index-"]` de la
//  page, et ce hash egal a celui que le serveur sert (`fetch("/")`). On
//  attend le FAIT, jusqu a 240 s ; si la page a ete renaviguee entre-temps,
//  l appelant le sait (`navigiert`) et reattend sa maison. Au bout de 240 s
//  sans accord : UN rechargement, relu une fois, et le verdict le dit. Rien
//  n est desinscrit, rien n est vide : on attend que la maison finisse ce
//  qu elle a decide de faire.
// ============================================================
const SW_RUHE_S = 240;
const swLesen = (page, { anstossen = false, serviert = false } = {}) => evaluateGeduldig(page, async ({ anstossen, serviert }) => {
  const hash = (s) => (String(s || "").match(/assets\/index-([A-Za-z0-9_-]+)\.js/) || [])[1] || null;
  const skript = document.querySelector('script[src*="assets/index-"]');
  const seite = skript ? hash(skript.getAttribute("src")) : null;
  // La marque du DOCUMENT : si elle change entre deux lectures, la page a
  // ete renaviguee (un rechargement pose une fenetre neuve, sans elle).
  if (!window.__rzSwMarke) window.__rzSwMarke = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const marke = window.__rzSwMarke;
  let servi = null;
  if (serviert) {
    try { servi = hash(await (await fetch("/", { cache: "no-store", credentials: "same-origin" })).text()); } catch { servi = null; }
  }
  if (!("serviceWorker" in navigator)) return { seite, marke, servi, sw: "ohne" };
  const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
  if (!reg) return { seite, marke, servi, sw: "ohne_registrierung" };
  if (anstossen) { try { reg.update().catch(() => null); } catch { /* la verification suivante tranche */ } }
  const aktiv = reg.active || null;
  const build = aktiv ? await new Promise((res) => {
    let fertig = false;
    const h = (e) => {
      if (fertig || !e || !e.data || !e.data.sw) return;
      fertig = true; navigator.serviceWorker.removeEventListener("message", h); res(String(e.data.sw));
    };
    navigator.serviceWorker.addEventListener("message", h);
    setTimeout(() => { if (!fertig) { fertig = true; navigator.serviceWorker.removeEventListener("message", h); res(null); } }, 3000);
    try { aktiv.postMessage("build?"); } catch { /* le delai rend null */ }
  }) : null;
  return { seite, marke, servi, sw: "da", aktiv: !!aktiv, installing: !!reg.installing, waiting: !!reg.waiting,
    build, kontrolliert: !!navigator.serviceWorker.controller };
}, { anstossen, serviert });

/** Le service worker est-il au build de la page, et la page au build servi ?
 *  Rend { ok, navigiert, s, stand, … } — ne jette jamais. */
export async function swRuhe(page, o, sekunden = SW_RUHE_S) {
  const t0 = Date.now();
  const s = () => Math.round((Date.now() - t0) / 100) / 10;
  const lies = (opts) => swLesen(page, opts).catch((e) => ({ fehler: String((e && e.message) || e).slice(0, 120) }));
  let e = await lies({ anstossen: true, serviert: true });
  const marke0 = e && e.marke ? e.marke : null;
  let servi = e && e.servi ? e.servi : null;
  let navigiert = false, servierGelesenNachNav = false;
  const aufStand = (x) => !!x && x.sw === "da" && x.aktiv && !x.installing && !x.waiting
    && (x.build == null || x.seite == null || x.build === x.seite)
    && (servi == null || x.seite == null || servi === x.seite);
  for (;;) {
    if (e && e.marke && marke0 && e.marke !== marke0) navigiert = true;
    if (navigiert && !servierGelesenNachNav && e && e.marke) {
      // Une page renaviguee se relit contre ce que le serveur sert MAINTENANT.
      const neu = await lies({ serviert: true });
      if (neu && neu.servi) servi = neu.servi;
      servierGelesenNachNav = true;
      e = neu || e;
    }
    if (e && (e.sw === "ohne" || (e.sw === "ohne_registrierung" && Date.now() - t0 > 15000))) {
      return { ok: true, navigiert, s: s(), stand: e, wie: e.sw === "ohne" ? "navigateur sans service worker" : "aucun service worker enregistre en 15 s" };
    }
    if (aufStand(e)) {
      return { ok: true, navigiert, s: s(), stand: e, servi,
        wie: e.build == null ? "service worker actif et calme (il n a pas repondu a « build? » en 3 s)" : `service worker au build de la page (${e.build})` };
    }
    if (Date.now() - t0 > sekunden * 1000) break;
    await schlaf(2000);
    e = await lies({});
  }
  // 240 s sans accord : UN rechargement, puis une lecture.
  const vorher = e;
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la lecture suivante tranche */ }
  await schlaf(1500);
  e = await lies({ anstossen: true, serviert: true });
  if (e && e.servi) servi = e.servi;
  const ok = aufStand(e);
  return { ok, navigiert: true, neu_geladen: true, s: s(), stand: e, vorher, servi,
    grund: ok ? "" : `apres ${sekunden} s et un rechargement, le service worker n est pas au build de la page `
      + `(page ${e && e.seite}, service worker ${e && e.build}, servi ${servi}, installing ${!!(e && e.installing)}, waiting ${!!(e && e.waiting)}${e && e.fehler ? `, lecture : ${e.fehler}` : ""})` };
}

/** LES MOTS COUPES. Un montant tronque est un fait mesurable : la boite
 *  qui le porte defile alors qu'elle ne le devrait pas (scrollWidth au
 *  dela du clientWidth) OU son style dit `text-overflow: ellipsis` et le
 *  texte deborde. On rend les fautifs NOMMES — jamais un compte seul. */
export const MESURE_TRONQUE = `(() => {
  const out = [];
  const argent = /(\\d[\\d .]*,\\d{2}\\s*€)|(€\\s*\\d)/;
  for (const e of document.querySelectorAll("td, th, .kpi, .chip, .wchip, .fakt, .uk-name, div, span")) {
    const t = (e.innerText || "").trim();
    if (!t || t.length > 80 || !argent.test(t)) continue;
    if (e.querySelector("td, th, div, span")) continue;   // seulement la feuille qui PORTE le texte
    const r = e.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const s = getComputedStyle(e);
    const coupe = e.scrollWidth > e.clientWidth + 1;
    if (!coupe) continue;
    out.push({ texte: t.slice(0, 40), classe: String(e.className || "").slice(0, 50),
      w: Math.round(r.width), scrollW: e.scrollWidth, ellipsis: s.textOverflow });
  }
  return out.slice(0, 12);
})()`;

/** LA MATRICE DE L'OEIL SUR UN ECRAN DEJA ATTEINT — les trois lois du
 *  cadre (MESURE_ECRAN, importee de `lohn-ecran-oeil` : deux copies
 *  deriveraient) plus la lecture des montants coupes. Rien n'est
 *  navigue ici : chaque sonde atteint SON ecran, ce geste-la lui
 *  appartient. Rend le detail mesure, pour qu'un rouge nomme le fautif.
 *  Le viewport est rendu au cadre (1280x900) dans un `finally`. */
export async function matriceSurEcran(page, o, cle, tailles, opts = {}) {
  const lus = {};
  // K-1928 : combien de cibles la sonde ATTEND sur cet ecran. Un ecran de
  // travail rendu au telephone en porte toujours au moins une (la bascule
  // du menu) ; une sonde qui en attend davantage le dit ici.
  const zieleErwartet = Number.isFinite(opts.zieleErwartet) && opts.zieleErwartet > 0 ? opts.zieleErwartet : 1;
  try {
    for (const t of tailles) {
      await page.setViewport({ width: t.largeur, height: t.hauteur, deviceScaleFactor: 1 });
      await o.attendre(1400);
      const m = await page.evaluate(MESURE_ECRAN(!!t.mobile));
      const coupes = await page.evaluate(MESURE_TRONQUE);
      lus[t.nom] = { ...m, montants_coupes: coupes };
      o.mesure(`${cle}_${t.nom}`, lus[t.nom]);

      o.ok(m.L1, `${cle} @ ${t.nom} (${t.largeur}px) — L1 : aucun defilement horizontal du corps de page`);
      o.ok(m.L3.verdict, `${cle} @ ${t.nom} — L3 : tout tableau plus large que son cadre defile dans un ancetre`
        + ` a overflow-x (fautifs : ${JSON.stringify(m.L3.fautifs.slice(0, 5))})`);
      if (t.mobile) {
        // K-1928 : trois etats. Un « 0 fautif sur 0 brut » ne rend plus OUI,
        // il rend SANS MESURE et dit combien de cibles il attendait.
        const u2 = l2Urteil(m.L2, { erwartetMindestens: zieleErwartet });
        lus[t.nom].L2_urteil = { zustand: u2.zustand, ziele: u2.ziele, grund: u2.grund };
        o.mesure(`${cle}_${t.nom}_L2_urteil`, lus[t.nom].L2_urteil);
        o.ok(u2.ok, `${cle} @ ${t.nom} — ${u2.phrase}`);
      }
      o.ok(coupes.length === 0, `${cle} @ ${t.nom} — aucun montant tronque dans sa boite`
        + ` (fautifs : ${JSON.stringify(coupes.slice(0, 5))})`);
    }
  } finally {
    await page.setViewport({ width: 1280, height: 900 });
  }
  return lus;
}

export const HANDY = { nom: "handy390", largeur: 390, hauteur: 844, mobile: true };
export const HANDY360 = { nom: "handy360", largeur: 360, hauteur: 800, mobile: true };
export const ARBEITSPLATZ = { nom: "arbeitsplatz1280", largeur: 1280, hauteur: 800, mobile: false };
