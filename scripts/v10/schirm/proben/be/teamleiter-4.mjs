// ============================================================
//  BLOC BE · teamleiter · lot 4 — 2 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S63  teamleiter-plan-kasten  Wochenplan (plan) — poser un Kasten (droit rarement exercé)
//   S63  teamleiter-schwarzes-brett  Schwarzes Brett (msgs) — publier un Aushang
// ============================================================
//
//  CE QUE CES DEUX FICHES ONT EN COMMUN. Aucune des deux ne nomme un écran
//  PROPRE au Teamleiter : elles nomment un DROIT que la matrice lui donne sur
//  un écran partagé. La fiche S63 le dit en toutes lettres pour le plan
//  (« ce droit est écrit dans le code depuis longtemps mais n'a pas de
//  fonction dédiée dans son propre menu »). Le geste consiste donc à aller
//  sur l'écran commun, SOUS LE COMPTE DU TEAMLEITER, et à y poser le fait
//  que seul un profil écrivant peut poser. Un droit ne se prouve pas en
//  relisant `roles.js` : il se prouve en écrivant, puis en relisant après un
//  rechargement ce que le serveur a gardé.
//
//  ET LE COMPTE SE MESURE, IL NE SE SUPPOSE PAS. Le lanceur ouvre la session
//  dans un profil Chrome de couloir ; si la session ouverte est celle d'un
//  autre profil (le master, par exemple), les deux gestes réussiraient en
//  prouvant le droit de QUELQU'UN D'AUTRE, et rien dans le verdict ne le
//  dirait. Chaque geste commence donc par lire la LISTE DES VUES de la barre
//  latérale (`data-view`, non traduite, filtrée par `allow` — App.jsx
//  l.2603) : elle est l'empreinte du rôle. Le groupe PROTOKOLL, lui, ne
//  tranche RIEN ici — `verlauf` appartient aussi au Teamleiter (roles.js
//  l.182) : on cherche donc les vues que le Teamleiter n'a PAS
//  (`lohn`, `loehne`, `speicher`, `diagnose` …), et leur présence rend
//  BLOCKED en nommant celle qui a trahi la session.
//
//  ------------------------------------------------------------
//  CE QUE CES DEUX GESTES ÉCRIVENT DANS LE MONDE, ET CE QU'ILS NE TOUCHENT PAS.
//
//  Le monde du staging porte la campagne des quatorze jours, du 24.09 au
//  07.10.2026, jouée jusqu'au bout. L'ordre du 13.09 tient : une recette a le
//  droit de poser ce qui n'appartient qu'à elle, jamais de défaire, d'écraser
//  ni de renommer un objet TROUVÉ dans ce monde.
//
//  LE KASTEN SE POSE SOUS SON PROPRE NOM, et c'est le point le plus important
//  de ce lot. Il portait, jusqu'au 17.09, le nom d'une Baustelle de la
//  campagne (`VT2609-B01 Frankfurt`, tiré de `datensatz.json`). Or le plan de
//  suppression d'un Kasten se construit PAR LE NOM, sur toutes les semaines à
//  la fois : `baustellenLoeschplan(data.weeks, { …, baustelle: originalTitel })`
//  compare `norm(blockTitel(b))` sur chaque bloc de chaque semaine
//  (src/lib/baustelleCascade.js l.120-140), et `delB` lui fait emporter
//  Material/QR, Rückgaben, LN, Dateien, Zuordnungen et Benachrichtigungen
//  (App.jsx l.4979-5040). La croix du Kasten de test aurait donc détruit TOUTE
//  la Baustelle B01 de la campagne — quatorze jours de monde — au premier
//  ménage d'un humain. Le Kasten s'appelle maintenant `BE-S63-TL Probe-Kasten`,
//  un nom qu'aucun objet du monde ne porte, et il ne reçoit NI client NI
//  A-Nr. : rien qui le rattache à un chantier trouvé, rien qui le fasse
//  entrer dans une agrégation par nom (Baustellen-Postfach, statistiques).
//
//  CE KASTEN RESTE DEBOUT APRÈS LE LAUF, et la recette ne fait aucun ménage :
//  le seul geste qui l'effacerait est `delB`, une cascade derrière une boîte
//  de confirmation à mot-clé, et une recette ne joue pas une cascade. Son
//  identité exacte est donc écrite dans le verdict (`lu.bleibt_stehen`), pour
//  que le pupitre sache ce qu'il trouvera au 08.10.2026 et sous quel nom.
//
//  Le jour est le JEUDI 08.10.2026, le lendemain du dernier jour de la
//  campagne, dans une semaine qui existe déjà (KW 41, lundi 05.10) : hors de
//  la période de l'oracle (`src/__tests__/vt2609/welt/orakel.json`), et sans
//  semaine à créer. Le Kasten reste SANS ZUWEISUNG : ajouter un homme
//  fabriquerait des heures d'octobre que l'oracle n'attend pas — de l'argent
//  inventé dans un monde clos. On MESURE donc la porte d'ajout
//  (« + Mitarbeiter », rendue par le seul `!nurLesen`, App.jsx l.6625) au lieu
//  de la franchir, et `lu.zuweisung` le dit. Si le pupitre accepte l'effet sur
//  la paie d'octobre, la ligne s'ajoute en deux appels (`zeileAnlegen` +
//  `zeileSetzen`, écrits plus bas et laissés en place).
//
//  L'AUSHANG N'EST PAS SANS EFFET, et l'en-tête l'a affirmé à tort jusqu'au
//  17.09. Il vise la DISPOSITION (`zielgruppe: "dispo"`) : aucun des quinze
//  téléphones d'ouvriers ne sonne, c'est vrai — `anschlagEmpfaenger` n'ajoute
//  « ma:… » que pour `alle` ou `mitarbeiter` —, mais la même fonction ajoute
//  « dispo:<drole> » POUR CHAQUE PROFIL DE BUREAU (logic.js l.86-91). La
//  publication dépose donc une cloche et une Lesebestätigung ouverte chez les
//  quatorze profils de la maison, et le compteur « N ohne Lesebestätigung »
//  ne retombera pas de lui-même. Deux conséquences, assumées ici : le verdict
//  PORTE cet effet (`lu.wirkung`), et la recette pose une VALIDITÉ COURTE
//  (« Gültig bis » = le jour même, lu à l'horloge de la page) pour que l'avis
//  sorte tout seul des cibles et des compteurs sans qu'on ait à l'effacer. La
//  liste du publiant, elle, montre TOUTES les annonces même périmées
//  (`alleAnschlaege` quand `verwalten`, hooks.js l.72) : le rejeu retrouve
//  donc l'avis et n'en publie pas un second.
//
//  ------------------------------------------------------------
//  LES DEUX GESTES SONT IDEMPOTENTS, ET AUCUN NE REND PASS SANS AVOIR ÉCRIT.
//  Chacun est cherché par SON SEUL NOM avant d'être posé (le nom du Kasten,
//  le titre de l'Aushang), et retrouvé, il n'est pas reposé (REZEPTE §7.17).
//  Mais un Kasten retrouvé ne prouve rien du droit d'AUJOURD'HUI : le geste du
//  plan réécrit donc à chaque lauf l'heure du jour, en ALTERNANT entre deux
//  valeurs (`ZEIT_A` / `ZEIT_B`), et c'est cette heure-là — jamais le critère
//  qui a servi à choisir la carte — que la relecture d'après rechargement
//  exige. Une régression du droit `plan` du Teamleiter rougit donc au premier
//  lauf suivant, y compris quand le Kasten est déjà là.
//
//  ------------------------------------------------------------
//  CE QUE CES DEUX GESTES NE MESURENT PAS. La fiche du plan annonce aussi la
//  cloche « Wochenplan bestätigen » à l'homme concerné et l'entrée dans la
//  chaîne Plan → Bestätigung → Durchführung : les deux dépendent d'une
//  Zuweisung, que ce lot ne pose pas (voir plus haut). Le verdict porte donc
//  `lu.fiche_teilweise` en toutes lettres, pour que le registre des pages ne
//  colore pas en entier une ligne dont la moitié n'a pas été exercée.
//
//  ------------------------------------------------------------
//  ON NE S'ACCROCHE À AUCUN LIBELLÉ TRADUIT. Les deux écrans passent par
//  `tt()` et la langue vit désormais par POSTE (`josan:anzeige`, Wortlaut
//  n°208) : « Veröffentlichen », « + Mitarbeiter » et « Baustelle » peuvent
//  arriver en français ou en turc. Tout se vise donc par CLASSE CSS, lue dans
//  les composants : `.sec.anschlaege .sec-b > .an-form` et son `button.btn-prim`
//  (SchwarzesBrett.jsx), `button.wm-slot` / `#k2-detail` / `input.k2-name` /
//  `input.k2-in.t` / `button.btn-addp` (App.jsx). Seule la navigation nomme
//  une entrée de menu, et `naviZu` sait déjà retomber sur `data-view`.
// ============================================================
import {
  norm, warten, schreibungenAbwarten,
} from "../_vt2609-kampagne.mjs";
import {
  wocheSichern, tagIndex,
  kartenLesen, karteOeffnen, kastenAnlegen, kastenSchliessen, kastenLesen,
  tagAbschnitt, feldSetzen, toastsHorchen, toastsHolen,
} from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";

// 09.10.2026, audit lot 1 : LA ZIELGRUPPE EST UNE JOSANWAHL
// (SchwarzesBrett.jsx l.254). `f.querySelector("select.inp")` ne trouvait
// plus rien : « le champ zielgruppe manque » et le geste sortait BLOCKED.
// Sa valeur n est plus dans le DOM ; le RANG la porte, dans l ordre de
// ZIELGRUPPEN (anschlaege/logic.js l.26 a l.31), et la relecture compare le
// libelle du bouton a celui de ce rang dans la feuille.
const TL4_ZIELGRUPPEN = ["alle", "mitarbeiter", "sakra", "dispo"];
const TL4_ZIEL_WAHL = { innerhalb: "section.anschlaege .sec-b > .an-form:not(.an-bearb)", index: 0 };
const tl4ZielJw = (page) => page.evaluate(() => {
  const sec = document.querySelector("section.sec.anschlaege, section.anschlaege");
  const f = sec && sec.querySelector(".sec-b > .an-form:not(.an-bearb)");
  return !!(f && !f.querySelector("select.inp") && f.querySelector(".jw-knopf"));
});
/** La valeur de la Zielgruppe, lue au bouton puis ramenee a son rang. */
async function tl4ZielWert(page) {
  const w = await lireWahl(page, TL4_ZIEL_WAHL);
  if (!w.ok) return null;
  const o2 = await wahlOptionenLesen(page, TL4_ZIEL_WAHL);
  const i = o2.ok ? (o2.optionen || []).findIndex((x) => String(x.text || "").trim() === String(w.text || "").trim()) : -1;
  return i >= 0 ? TL4_ZIELGRUPPEN[i] || null : null;
}

// ------------------------------------------------------------
//  LE SOL DU GESTE. Le Kasten de ce lot ne porte AUCUNE identité empruntée au
//  monde joué : ni nom de chantier, ni client, ni A-Nr. Son nom n'appartient
//  qu'à cette recette — c'est la seule façon de poser un objet dans un monde
//  clos sans armer, sur un voisin, une cascade qui le détruirait.
// ------------------------------------------------------------
/** Le jeudi qui suit le dernier jour de la campagne (07.10). Hors période de
 *  l'oracle, et dans la MÊME semaine que lui : aucune semaine à créer. */
const TAG = "2026-10-08";
/** Le nom du Kasten. Il n'existe nulle part ailleurs dans le monde : ni dans
 *  `datensatz.json`, ni dans une semaine de la campagne. */
const KASTEN_NAME = "BE-S63-TL Probe-Kasten";
/** Deux heures, et l'on ALTERNE d'un lauf à l'autre. Aucune des deux n'est
 *  celle qu'`addForDay` pose d'office (« 07:00-15:00 », App.jsx l.4782) :
 *  relire l'une des deux prouve une écriture, jamais un défaut. */
const ZEIT_A = "08:00-16:00";
const ZEIT_B = "09:00-17:00";

/** Le titre de l'Aushang : stable d'un lauf à l'autre, pour que le rejeu le
 *  RETROUVE au lieu d'en publier un second. */
const AUSHANG_TITEL = "BE S63 · Aushang der Teamleitung";
const AUSHANG_TEXT = "Nachweis der Funktion Schwarzes Brett (Abbildung, Seite 63): ein Aushang der Teamleitung. "
  + "Zielgruppe: Disposition. Dieser Aushang gehört zum Prüflauf BE und ändert keine Zahl der Kampagne.";
const AUSHANG_ZIEL = "dispo";   // ZIELGRUPPEN[3].id (modules/anschlaege/logic.js l.30)

/** LES VUES QUE LE TEAMLEITER N'A PAS (src/lib/roles.js l.182, comparé à
 *  `master` l.151 et `chefin` l.152). Une seule d'entre elles dans la barre
 *  latérale et la session n'est pas celle d'un Teamleiter : le lot s'arrête.
 *  On ne juge NI par le groupe PROTOKOLL (le Teamleiter porte `verlauf` et
 *  `dokumentation`), NI par un libellé, que `tt()` traduit. */
const FREMDE_ANSICHTEN = ["lohn", "loehne", "lohnauto", "lohnmonat", "speicher", "diagnose",
  "gfcockpit", "berichte", "urlaubverw", "schulungen", "dokumente", "bestaetigungen", "kosten"];

/** Le temps qu'on laisse à UNE écriture de la semaine pour aller au serveur :
 *  les 400 ms de repos de `schreibFile` plus le voyage (rz-el-schicht). */
const SCHREIBEN_MS = 2100;

/** La phrase du refus de version (`KOLLISION_MELDUNG`, src/lib/storage.js). */
const KOLLISION = /zwischenzeitlich ge[äa]ndert|modifi[ée]es entre-temps|changed in the meantime/i;

/** Le refus du MOIS CLOS (`monatSperrt`, App.jsx l.4367-4370). Il arrive AVANT
 *  le refus de droit, sans désactiver aucun bouton, et ne vit que dans un
 *  toast. Les six langues de la maison, parce que `tt()` le traduit
 *  (src/i18n.auto.js : « Monat abgeschlossen: keine Änderung mehr möglich. »). */
const MONAT_ZU = /Monat abgeschlossen|Mois clos|Month closed|Ay kapat|Miesi[ąa]c zamkni|Lun[ăa] [îi]nchis/i;

// ------------------------------------------------------------
//  LES PETITS OUTILS DE CE LOT. Ils vivent ici parce qu'ils ne servent qu'ici ;
//  tout ce qui est déjà partagé est importé, jamais recopié.
// ------------------------------------------------------------

/** LES TOASTS SE RAMASSENT AU VOL, JAMAIS EN PHOTO. Un toast vit trois
 *  secondes (neuf pour une erreur) : une lecture du DOM prise après une
 *  boucle d'attente de vingt-cinq secondes trouve TOUJOURS la boîte vide, et
 *  le rouge part alors sans son motif (forme 8). `toastsHorchen` pose un
 *  MutationObserver ; `toastsHolen` rend ce qui est passé depuis le dernier
 *  appel ET vide la boîte — on accumule donc nous-mêmes dans `lu`. L'écoute
 *  meurt à chaque rechargement : elle se réarme dans `neuLaden`. */
async function ernte(page, lu) {
  let neu = [];
  try { neu = await toastsHolen(page); } catch { neu = []; }
  if (!Array.isArray(neu) || !neu.length) return [];
  lu.toasts = [...(lu.toasts || []), ...neu.map((t) => ({ typ: t.typ, text: t.text }))].slice(-20);
  return neu;
}
const toastText = (liste) => (liste || []).map((t) => `${t.typ || "?"}: ${t.text || ""}`).join(" | ");

/** Attend qu'un sélecteur soit rendu ET visible. Rend true, ou false au cap.
 *  (Un composant chargé par `faul()` — SchwarzesBrett en est un, App.jsx
 *  l.309 — arrive après le reste de l'écran : mesurer une fois après un délai
 *  deviné rendrait « section absente » sur une section qui vient.) */
async function warteAufSelektor(page, sel, sekunden = 25) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let da = false;
    try {
      da = await page.evaluate((s) => {
        const e = document.querySelector(s);
        return !!e && e.getClientRects().length > 0;
      }, sel);
    } catch { da = false; }
    if (da) return true;
    if (Date.now() > fin) return false;
    await warten(400);
  }
}

/** ============================================================
 *  SOUS QUEL COMPTE SOMMES-NOUS ?
 *
 *  La barre latérale ne rend que les vues que le rôle porte : `NAV` est
 *  filtrée par `allow` (App.jsx l.2603), et chaque entrée descend son id dans
 *  le DOM (`data-view`, l.3097) — un nom unique qu'aucune langue ne traduit.
 *  La liste des vues est donc l'empreinte du rôle, lisible sans toucher à
 *  rien. On ne cherche pas à reconnaître le Teamleiter par ce qu'il a (un
 *  autre profil pourrait l'avoir aussi) mais par ce qu'il n'a PAS.
 *  ============================================================ */
const rolleLesen = (page, fremde) => page.evaluate((fremde) => {
  const knoepfe = [...document.querySelectorAll("nav.side-nav .side-grp-items button[data-view]")];
  const ansichten = knoepfe.map((b) => b.getAttribute("data-view")).filter(Boolean);
  return {
    ansichten: ansichten.slice(0, 80),
    anzahl: ansichten.length,
    fremde: fremde.filter((v) => ansichten.includes(v)),
    plan: ansichten.includes("plan"),
    msgs: ansichten.includes("msgs"),
    wechsel: !!document.querySelector(".side-wechsel"),
  };
}, fremde);

/** Rend { ok, rolle, grund }. Un lot joué sous un autre compte est un faux
 *  vert entier : il prouve le droit de quelqu'un d'autre. */
async function rollePruefen(page) {
  let rolle = await rolleLesen(page, FREMDE_ANSICHTEN);
  if (!rolle.anzahl) {
    await warteAufSelektor(page, "nav.side-nav .side-grp-items button[data-view]", 15);
    rolle = await rolleLesen(page, FREMDE_ANSICHTEN);
  }
  if (!rolle.anzahl) {
    return { ok: false, rolle,
      grund: "la barre latérale ne rend aucune entrée (`nav.side-nav … button[data-view]`) : "
        + "le rôle de la session n'est pas mesurable, et un droit ne se prouve pas sous un compte inconnu" };
  }
  if (rolle.fremde.length) {
    return { ok: false, rolle,
      grund: `la session n'est pas celle d'un Teamleiter : la barre latérale porte « ${rolle.fremde.join(", ")} », `
        + `vue(s) qu'un Teamleiter n'a pas (roles.js l.182). Le geste prouverait le droit d'un autre profil` };
  }
  return { ok: true, rolle };
}

/** `naviZu` tranche sur le LIBELLÉ de l'entrée active, et ce libellé passe par
 *  `tt()` : un poste laissé en français ou en turc rendrait « Plan de la
 *  semaine » et la navigation serait déclarée manquée sur un écran
 *  parfaitement ouvert — un ROUGE D'INSTRUMENT, jamais un défaut de l'app.
 *  L'id de la vue, lui, est descendu dans le DOM (`data-view`) et aucune
 *  langue ne le traduit : on le lui demande avant de conclure. */
const aktiveAnsicht = (page) => page.evaluate(() => {
  const b = document.querySelector(".side-grp:not(.mvs-grp) .side-grp-items button.on");
  return b ? (b.getAttribute("data-view") || null) : null;
});

/** `naviZu`, puis son second avis. Rend { ok, vue, naviZu }. */
async function zurAnsicht(page, o, gruppe, eintrag, vue) {
  const nav = await naviZu(page, o, gruppe, eintrag, { vue });
  if (nav.ok) return { ok: true, vue, naviZu: { ok: true, aktiv: nav.aktiv } };
  const ist = await aktiveAnsicht(page);
  return {
    ok: ist === vue,
    vue: ist,
    naviZu: { ok: false, aktiv: nav.aktiv, grund: nav.grund },
    ...(ist === vue ? { hinweis: `le libellé de l'entrée active (« ${nav.aktiv} ») n'est pas « ${eintrag} », mais data-view dit « ${vue} » : l'écran EST le bon, la barre est simplement dans une autre langue` } : {}),
  };
}

/** Recharge la page SANS couper une écriture en vol (REZEPTE §7.16), attend
 *  que la barre latérale soit revenue, et RÉARME l'écoute des toasts (le
 *  MutationObserver meurt avec la page). */
async function neuLaden(page, o) {
  const vor = await schreibungenAbwarten(page, 240);
  // 17.09 : ON NE RECHARGE PAS PAR-DESSUS UNE ECRITURE. Le second tour
  // rechargeait a 90 s pendant que la publication du Brett attendait encore
  // dans la file (commande serialisee, Verlauf et cloches enchaines) : la
  // file mourait avec la page et l avis « n etait pas ecrit au serveur ».
  // Une page qui ecrit encore apres 240 s se dit, elle ne se recharge pas.
  if (vor && vor.ok === false) {
    if (o && typeof o.mesure === "function") o.mesure("be_tl_neu_laden", { schreibungen: vor, nav: null });
    return { ok: false, schreibungen: vor, grund: `la page ecrit encore apres 240 s (${vor.inFlight} ecriture(s) en vol) : on ne recharge pas par-dessus, le fait ne peut pas etre relu depuis le serveur` };
  }
  try {
    await page.reload({ waitUntil: "networkidle2", timeout: 90000 });
  } catch (e) {
    return { ok: false, schreibungen: vor, grund: `le rechargement n'a pas abouti : ${String((e && e.message) || e).slice(0, 120)}` };
  }
  const nav = await warteAufSelektor(page, "nav.side-nav, .side-nav", 40);
  try { await toastsHorchen(page); } catch { /* l'écoute reviendra au prochain écran */ }
  if (o && typeof o.mesure === "function") o.mesure("be_tl_neu_laden", { schreibungen: vor, nav });
  return { ok: nav, schreibungen: vor, ...(nav ? {} : { grund: "la barre latérale n'est pas revenue 40 s après le rechargement" }) };
}

// ------------------------------------------------------------
//  LE WOCHENPLAN, VU DU TEAMLEITER.
// ------------------------------------------------------------

/** LE FILTRE DU PLAN CACHE LES CARTES *ET* LA TUILE DE CRÉATION. `hasFilter`
 *  (App.jsx l.3794) retire les `button.wm-slot` et le `button.wm-add`
 *  (l.3900-3905) et met un `.wm-free` dans les colonnes vides (l.3906) ; il
 *  laisse un `.wm-found` dans l'en-tête (l.3848). Une recherche laissée par un
 *  lot précédent de la MÊME session (le lanceur joue teamleiter-1 à -4 à la
 *  suite) ferait donc : disparaître le Kasten déjà posé, échouer la création,
 *  et accuser le DROIT du Teamleiter d'un fait qui est celui d'une barre de
 *  recherche. On le mesure, et on le remet à zéro avant toute lecture.
 *  `search` et `filters` sont deux `useState` de l'écran (l.3974, l.4030) :
 *  les vider ne touche aucune donnée du monde. */
const filterLage = (page) => page.evaluate(() => {
  const bar = document.querySelector(".fsearch");
  const feld = bar ? bar.querySelector(".fsearch-bar input") : null;
  return {
    leiste: !!bar,
    suche: feld ? String(feld.value || "") : null,
    x_knopf: !!(bar && bar.querySelector("button.fsearch-x")),
    treffer_marke: !!document.querySelector(".wm .wm-found"),
    frei_marken: document.querySelectorAll(".wm .wm-free").length,
  };
});
const filterLoeschen = (page) => page.evaluate(() => {
  const b = document.querySelector(".fsearch button.fsearch-x");
  if (!b || !b.getClientRects().length) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return true;
});

/** L'état des portes de création de la colonne, mesuré AVANT d'accuser qui que
 *  ce soit. Une tuile PRÉSENTE mais `disabled` dit le droit (`disabled={!onAddDay}`
 *  et `onAddDay={nurLesen?null:addForDay}`, App.jsx l.3901 et l.7499) ; AUCUNE
 *  tuile dans le DOM dit le filtre (l.3900). Deux causes, deux phrases. */
const slotLage = (page, d) => page.evaluate((d) => {
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
  if (!col) return { spalte: false };
  const slots = [...col.querySelectorAll("button.wm-slot")];
  const adds = [...col.querySelectorAll("button.wm-add")];
  return {
    spalte: true,
    slots: slots.length,
    slots_gesperrt: slots.filter((b) => b.disabled).length,
    add: adds.length,
    karten: col.querySelectorAll(".wm-card").length,
    treffer_marke: !!document.querySelector(".wm .wm-found"),
  };
}, d);

/** Les marques d'écriture du Kasten OUVERT.
 *
 *  LA MARQUE QUI TRANCHE EST LE NOM. `input.k2-name` porte `readOnly={nurLesen}`
 *  (App.jsx l.5834-5835) et rien d'autre : c'est la seule lecture de ce Kasten
 *  qui dépende du SEUL droit d'écriture du plan.
 *
 *  Les boutons `btn-addp`, eux, servent DEUX FOIS dans la même section de
 *  jour, sous deux droits différents : « + Mitarbeiter » sous `!nurLesen`
 *  (l.6625, DANS le `.k2-teamwrap` de la table d'équipe) et « + Material »
 *  sous `kannMaterial` (l.6696, HORS de tout `.k2-teamwrap`). Les compter
 *  ensemble ferait dire « la porte du plan est ouverte » à la porte du
 *  matériel. On les sépare donc par leur conteneur, comme le fait déjà
 *  `zeileAnlegen`.
 *
 *  De même pour `.k2-mini` : le Baustellen-Postfach (l.5893) est rendu SANS
 *  condition, la duplication et la suppression sous `!nurLesen` (l.5894,
 *  l.5897). Seule la seconde porte une classe (`danger`) ; on compte donc le
 *  total et les `danger` à part, jamais par le `title`, que `tt()` traduit. */
const schreibMarken = (page) => page.evaluate(() => {
  const k = document.querySelector("#k2-detail");
  if (!k) return { offen: false };
  const sichtbar = (e) => !!e && !e.disabled && e.getClientRects().length > 0;
  const team = []; const material = [];
  for (const tg of k.querySelectorAll(".k2-day")) {
    for (const b of tg.querySelectorAll("button.btn-addp")) {
      if (!sichtbar(b)) continue;
      const wrap = b.closest(".k2-teamwrap");
      const eigen = !!(wrap && wrap.querySelector("table.k2-team:not(.k2-mat)"));
      (eigen ? team : material).push(b);
    }
  }
  const mini = [...k.querySelectorAll(".k2-head button.k2-mini")].filter(sichtbar);
  const name = k.querySelector("input.k2-name");
  return {
    offen: true,
    mitarbeiter_knopf: team.length,
    material_knopf: material.length,
    mini_gesamt: mini.length,
    mini_danger: mini.filter((b) => b.classList.contains("danger")).length,
    name_feld: !!name,
    name_feld_schreibbar: !!name && !name.readOnly && !name.disabled,
  };
});

/** Un champ de l'EN-TÊTE DU JOUR (heure, client, A-Nr.) : ils vivent dans la
 *  section `.k2-day` du jour, un jeu par jour allumé. L'A-Nr. est le champ
 *  `input.k2-in.s` qui vit HORS de `.k2-rech` (App.jsx l.5835).
 *  Seule l'heure est écrite par ce lot : le client et l'A-Nr. rattacheraient
 *  ce Kasten à un chantier du monde (voir l'en-tête). */
const tagFeldSetzen = (page, abschnitt, was, wert) => page.evaluate(({ abschnitt, was, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const el = was === "uhrzeit" ? tg.querySelector("input.k2-in.t")
    // 01.10.2026 (clause 310) : le Kunde est une NamensWahl depuis le 30.09
    // (ancre k2-kunde-feld) ; la datalist k2-kunden n existe plus.
    : was === "kunde" ? (tg.querySelector('input[data-anker="k2-kunde-feld"]')
      || [...tg.querySelectorAll("input.k2-in")].find((e) => e.getAttribute("list") === "k2-kunden"))
      : [...tg.querySelectorAll("input.k2-in.s")].filter((e) => !e.closest(".k2-rech"))[0];
  if (!el) return { ok: false, grund: `le champ « ${was} » manque à l'en-tête du jour` };
  if (el.readOnly || el.disabled) {
    return { ok: false, grund: `le champ « ${was} » est en lecture seule (le plan refuse l'écriture à ce profil)` };
  }
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { abschnitt, was, wert });

/** Le blur de l'heure du jour : `zeitSitzt` (App.jsx l.5811) écrit au blur. */
const tagFeldVerlassen = (page, abschnitt, was) => page.evaluate(({ abschnitt, was }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const el = tg ? (was === "uhrzeit" ? tg.querySelector("input.k2-in.t") : null) : null;
  if (!el) return false;
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, { abschnitt, was });

/** Ajoute une ligne d'équipe au jour : le « + Mitarbeiter » qui vit DANS
 *  `.k2-teamwrap` (App.jsx l.6625). Le « + Material » de la même section porte
 *  la même classe `btn-addp` mais vit dehors (l.6696).
 *  NON APPELÉE dans ce lot : voir l'en-tête (la paie d'octobre). Elle reste
 *  écrite pour que le pupitre puisse franchir la porte d'un seul appel. */
const zeileAnlegen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const tbl = tg.querySelector("table.k2-team:not(.k2-mat)");
  const wrap = tbl ? tbl.closest(".k2-teamwrap") : null;
  const b = (wrap || tg).querySelector("button.btn-addp");
  if (!b || b.disabled || !b.getClientRects().length) {
    return { ok: false, grund: "le bouton « + Mitarbeiter » n'est pas offert (droit d'écriture du plan ?)" };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, abschnitt);

/** Écrit dans la DERNIÈRE ligne d'équipe du jour (celle qu'`addP` vient de
 *  pousser). `feld` vaut "funktion" (le `<select>`) ou "gemeldet" (le premier
 *  `input.k2-in.cell` : le second est « Abgerechnet als »). Non appelée, même
 *  raison que `zeileAnlegen`. */
const zeileSetzen = (page, abschnitt, feld, wert) => page.evaluate(({ abschnitt, feld, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const zeilen = [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")];
  const tr = zeilen[zeilen.length - 1];
  if (!tr) return { ok: false, grund: "aucune ligne de Mitarbeiter dans le Kasten" };
  const el = feld === "funktion" ? tr.querySelector("select.k2-in.cell") : [...tr.querySelectorAll("input.k2-in.cell")][0];
  if (!el) return { ok: false, grund: `le champ « ${feld} » manque à la ligne` };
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
  if (el.tagName === "SELECT") {
    const opt = [...el.options].find((x) => x.value === String(wert) || (x.text || "").trim() === String(wert));
    if (!opt) return { ok: false, grund: `la fonction « ${wert} » n'est pas offerte par le sélecteur` };
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { abschnitt, feld, wert });

/** Le plan, sur la semaine du geste, FILTRE REMIS À ZÉRO. Rejoué après chaque
 *  rechargement. */
async function zumPlan(page, o) {
  const nav = await zurAnsicht(page, o, "PLANUNG", "Wochenplan", "plan");
  if (!nav.ok) {
    return { ok: false,
      grund: `l'écran « plan » (Wochenplan) n'est pas atteignable sous le compte Teamleiter : `
        + `${(nav.naviZu && nav.naviZu.grund) || "entrée absente du menu"}, et la vue active est « ${nav.vue || "aucune"} »` };
  }
  const w = await wocheSichern(page, o, TAG);
  if (!w.ok) return { ok: false, grund: `la semaine du ${TAG} n'est ni affichée ni créable : ${w.wie}` };
  const vor = await filterLage(page);
  let geleert = false;
  if (vor.x_knopf || vor.treffer_marke) {
    geleert = await filterLoeschen(page);
    await warten(600);
  }
  const nach = geleert ? await filterLage(page) : vor;
  return { ok: true, nav, woche: w, filter: { vorher: vor, geleert, nachher: nach } };
}

/** Le Kasten cherché est-il CETTE carte ? SON NOM, et rien d'autre : l'heure
 *  est ce que la relecture doit PROUVER, elle ne peut donc pas servir à
 *  choisir la carte (forme 9 — le critère de choix relu comme une preuve). */
const istUnserKasten = (c) => norm(c.titel) === norm(KASTEN_NAME);

// ------------------------------------------------------------
//  LE SCHWARZES BRETT, VU DU TEAMLEITER.
// ------------------------------------------------------------

/** Le formulaire de PUBLICATION, et lui seul. `SchwarzesBrett.jsx` rend un
 *  second `.an-form` — celui de la correction d'un avis (`.an-bearb`) — à
 *  l'intérieur de `.an-liste` : viser `.an-form` tout court écrirait dans le
 *  panneau de correction d'un avis déjà publié. Le formulaire de publication
 *  est l'enfant DIRECT de `.sec-b`, et il n'est rendu que si `darfVerwalten`. */
const brettForm = (page) => page.evaluate(() => {
  const sec = document.querySelector("section.sec.anschlaege, section.anschlaege");
  if (!sec) return { sektion: false };
  const f = sec.querySelector(".sec-b > .an-form:not(.an-bearb)");
  if (!f) {
    return {
      sektion: true, form: false,
      titel_der_sektion: String(((sec.querySelector(".sec-t") || {}).innerText) || "").replace(/\s+/g, " ").trim(),
      anschlaege: sec.querySelectorAll(".an-item").length,
    };
  }
  const prim = f.querySelector("button.btn-prim");
  return {
    sektion: true, form: true,
    titel_feld: !!f.querySelector("input.inp"),
    text_feld: !!f.querySelector("textarea.inp"),
    datum_feld: !!f.querySelector(".datum-feld input[type=date]"),
    zielgruppe: (() => { const s = f.querySelector("select.inp"); return s ? { da: true, wert: s.value, werte: [...s.options].map((o) => o.value) } : (f.querySelector(".jw-knopf") ? { da: true, art: "hauswahl", text: String((f.querySelector(".jw-knopf .jw-wert") || {}).textContent || "").trim() } : { da: false }); })(),
    knopf: !!prim,
    knopf_gesperrt: !!prim && !!prim.disabled,
    anschlaege: sec.querySelectorAll(".an-item").length,
  };
});

/** CE QUE LE FORMULAIRE PORTE VRAIMENT, relu dans un evaluate SÉPARÉ.
 *  Rendre `el.value` dans le même bloc synchrone que le `setter.call` ne
 *  prouve rien : un `<select>` contrôlé par React garde la valeur posée à la
 *  main même quand React ne l'a pas prise, et l'Aushang partirait alors à
 *  « alle » — donc aux quinze ouvriers d'un monde fermé. On relit donc APRÈS
 *  un tour de boucle d'événements, avant de cliquer. */
const brettWerte = async (page) => {
  const r = await brettWerteRoh(page);
  if (r.form && r.zielgruppe == null && (await tl4ZielJw(page))) r.zielgruppe = await tl4ZielWert(page);
  return r;
};
const brettWerteRoh = (page) => page.evaluate(() => {
  const sec = document.querySelector("section.sec.anschlaege, section.anschlaege");
  const f = sec && sec.querySelector(".sec-b > .an-form:not(.an-bearb)");
  if (!f) return { form: false };
  const titel = f.querySelector("input.inp");
  const text = f.querySelector("textarea.inp");
  const ziel = f.querySelector("select.inp");
  const datum = f.querySelector(".datum-feld input[type=date]");
  return {
    form: true,
    titel: titel ? titel.value : null,
    text: text ? text.value : null,
    zielgruppe: ziel ? ziel.value : null,
    gueltig_bis: datum ? datum.value : null,
  };
});

/** Écrit un champ DU FORMULAIRE DE PUBLICATION (jamais du panneau `.an-bearb`).
 *  `was` vaut "titel", "text", "zielgruppe" ou "gueltig". */
const brettFeld = async (page, was, wert) => {
  if (was !== "zielgruppe" || !(await tl4ZielJw(page))) return brettFeldRoh(page, was, wert);
  const i = TL4_ZIELGRUPPEN.indexOf(String(wert));
  if (i < 0) return { ok: false, grund: `la Zielgruppe « ${wert} » n'est pas dans ZIELGRUPPEN`, angeboten: TL4_ZIELGRUPPEN };
  const r = await waehlen(page, null, TL4_ZIEL_WAHL, i, { marke: "tl4-zielgruppe" });
  return r.ok ? { ok: true, art: "hauswahl", text: r.text } : { ok: false, grund: r.grund };
};
const brettFeldRoh = (page, was, wert) => page.evaluate(({ was, wert }) => {
  const sec = document.querySelector("section.sec.anschlaege, section.anschlaege");
  const f = sec && sec.querySelector(".sec-b > .an-form:not(.an-bearb)");
  if (!f) return { ok: false, grund: "le formulaire de publication n'est pas rendu" };
  const el = was === "titel" ? f.querySelector("input.inp")
    : was === "text" ? f.querySelector("textarea.inp")
      : was === "gueltig" ? f.querySelector(".datum-feld input[type=date]")
        : f.querySelector("select.inp");
  if (!el) return { ok: false, grund: `le champ « ${was} » manque au formulaire` };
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
    const opt = [...el.options].find((o) => o.value === String(wert));
    if (!opt) return { ok: false, grund: `la Zielgruppe « ${wert} » n'est pas offerte`, angeboten: [...el.options].map((o) => o.value) };
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { was, wert });

/** Le jour d'AUJOURD'HUI tel que la PAGE le compte. `istGueltig` compare la
 *  validité au `new Date()` du navigateur (logic.js l.150-158) : la date de
 *  péremption doit venir de la même horloge, jamais de celle du script. */
const heuteIso = (page) => page.evaluate(() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
});

/** Le clic de publication. On vise la FEUILLE — le `button.btn-prim` du
 *  formulaire de publication —, jamais un conteneur au même texte (décision
 *  §7.12), et on rapporte où le clic est tombé. */
const brettVeroeffentlichen = (page) => page.evaluate(() => {
  const sec = document.querySelector("section.sec.anschlaege, section.anschlaege");
  const f = sec && sec.querySelector(".sec-b > .an-form:not(.an-bearb)");
  const b = f && f.querySelector("button.btn-prim");
  if (!b) return { ok: false, grund: "le bouton de publication manque au formulaire" };
  if (b.disabled) return { ok: false, grund: "le bouton de publication est désactivé (busy)" };
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton de publication n'a aucune surface à l'écran" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, auf: b.tagName + ":" + String(b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40) };
});

/** Ce que le Brett rend : chaque avis, son titre, son texte, ses puces, son
 *  pied (auteur, date, bilan de lecture) et le repli « N ohne
 *  Lesebestätigung » — celui que la fiche nomme « Wer hat nicht gelesen ». */
const brettLesen = (page) => page.evaluate(() => {
  const sec = document.querySelector("section.sec.anschlaege, section.anschlaege");
  if (!sec) return null;
  const t = (e) => (e ? String(e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return {
    anzahl: sec.querySelectorAll(".an-item").length,
    items: [...sec.querySelectorAll(".an-item")].map((it) => ({
      titel: t(it.querySelector(".an-item-titel")),
      text: t(it.querySelector(".an-item-text")),
      marken: [...it.querySelectorAll(".an-item-h .wchip")].map(t).slice(0, 4),
      fuss: t(it.querySelector(".an-item-f")),
      offene: t(it.querySelector(".an-offene")),
    })).slice(0, 40),
  };
});

/** Le titre tel que l'écran l'écrit : `📌 ` + le titre saisi (l.219 du
 *  composant). On compare donc sur « contient », jamais sur l'égalité. */
const istUnserAushang = (it) => norm(it.titel).includes(norm(AUSHANG_TITEL));

// ============================================================
//  LA TABLE DES GESTES.
//
//  L'ordre suit l'utilité : le Wochenplan d'abord (il ne dépend de rien), le
//  Brett ensuite. Aucun des deux ne fabrique de précondition pour l'autre.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S63 · Wochenplan (plan) — poser un Kasten.
  //
  //  FICHE. « Quand : exceptionnellement, quand il faut corriger le plan sans
  //  attendre l'Einsatzleitung. » « Avant : domaine `plan`, standard
  //  DISPO_PLAN_SCHREIBT = [master, chefin, teamleiter, einsatzleiter]. »
  //  « Étapes : écran `plan` — mêmes gestes que l'Einsatzleitung. »
  //  « Bords : ce droit n'a pas de fonction dédiée dans son propre menu. »
  //
  //  LE VERDICT SE PREND APRÈS UN RECHARGEMENT, ET SUR UNE ÉCRITURE DE CE
  //  LAUF-CI. Relire un champ qu'on vient de remplir ne prouve que React ; et
  //  retrouver un Kasten posé un autre soir ne prouve rien du droit
  //  d'aujourd'hui. L'heure du jour est donc réécrite à chaque passage, en
  //  alternant ZEIT_A / ZEIT_B, et c'est elle que la relecture exige.
  // ------------------------------------------------------------
  "teamleiter-plan-kasten": async (page, o, g) => {
    const lu = { anker: "teamleiter-plan-kasten", tag: TAG, kasten: KASTEN_NAME, geste: (g && g.id) || null };
    const d = tagIndex(TAG);           // jeudi = 3
    lu.spalte = d;
    lu.fiche_teilweise = "la cloche « Wochenplan bestätigen » et la chaîne Plan → Bestätigung → Durchführung "
      + "ne sont PAS exercées : elles supposent une Zuweisung, que ce lot ne pose pas (heures d'octobre hors oracle)";

    // ---------- 0. sous quel compte ? ----------
    const rolle = await rollePruefen(page);
    lu.rolle = rolle.rolle;
    if (!rolle.ok) return { statut: "BLOCKED", lu, grund: rolle.grund };
    try { await toastsHorchen(page); } catch { /* le collecteur se réarme au rechargement */ }

    // ---------- 1. l'écran ----------
    let ankunft;
    try { ankunft = await zumPlan(page, o); }
    catch (e) {
      await neuLaden(page, o);
      try { ankunft = await zumPlan(page, o); }
      catch (e2) { return { statut: "BLOCKED", lu, grund: `la page s'est figée deux fois en atteignant le Wochenplan (${String((e2 && e2.message) || e2).slice(0, 120)})` }; }
    }
    lu.ankunft = ankunft.ok ? ankunft.woche.wie : ankunft.grund;
    lu.filter = ankunft.filter;
    if (!ankunft.ok) return { statut: "BLOCKED", lu, grund: ankunft.grund };

    // ---------- 2. le Kasten est-il déjà là ? (rejeu) ----------
    let lage = await kartenLesen(page, d);
    lu.karten_vorher = (lage.karten || []).map((c) => ({ i: c.i, titel: c.titel, uhrzeit: c.uhrzeit, team: (c.team || []).length }));
    let vorhanden = (lage.karten || []).find(istUnserKasten) || null;
    lu.schon_da = !!vorhanden;

    // L'HEURE DE CE LAUF-CI : l'autre que celle qui est là. Sur un Kasten neuf,
    // ZEIT_A — et ni l'une ni l'autre n'est le défaut « 07:00-15:00 ».
    const ZIEL_ZEIT = (vorhanden && norm(vorhanden.uhrzeit) === norm(ZEIT_A)) ? ZEIT_B : ZEIT_A;
    lu.zeit_vorher = vorhanden ? vorhanden.uhrzeit : null;
    lu.zeit_soll = ZIEL_ZEIT;

    // ---------- 3. le Kasten ouvert (posé, ou rouvert) ----------
    if (!vorhanden) {
      await kastenSchliessen(page);
      await o.attendre(500);
      const vorSlot = await slotLage(page, d);
      lu.slot_lage = vorSlot;
      const angelegt = await kastenAnlegen(page, d);
      lu.angelegt = angelegt;
      if (!angelegt.ok) {
        // ON NE NOMME QUE CE QU'ON A MESURÉ. Tuile présente mais `disabled` :
        // c'est le droit (`onAddDay` nul ⇒ `nurLesen`). Aucune tuile dans le
        // DOM avec moins de trois cartes : c'est le filtre, pas le droit.
        const cause = (vorSlot.slots > 0 && vorSlot.slots === vorSlot.slots_gesperrt)
          ? "la tuile « ＋ Baustelle » est PRÉSENTE et DÉSACTIVÉE (disabled={!onAddDay}) ⇒ le plan est rendu en lecture seule pour ce profil"
          : (vorSlot.treffer_marke || (vorSlot.slots === 0 && vorSlot.add === 0 && vorSlot.karten < 3))
            ? "aucune tuile n'est dans le DOM alors que la colonne porte moins de trois cartes ⇒ un FILTRE est actif sur le plan (marque .wm-found), ce n'est pas le droit qui refuse"
            : "ni tuile ni bouton offerts, et la mesure ne tranche pas entre le droit et le filtre";
        return { statut: "BLOCKED", lu,
          grund: `le Wochenplan n'offre pas la pose d'un Kasten : ${angelegt.grund} — ${cause}` };
      }
      await o.attendre(SCHREIBEN_MS);

      const offen = await kastenLesen(page);
      lu.kasten_neu = { offen: offen.offen, id: offen.id, uhrzeit: offen.uhrzeit };
      if (!offen.offen) {
        // LE MOIS CLOS REFUSE AVANT LE DROIT, ET SANS DÉSACTIVER LE BOUTON :
        // `addForDay` commence par `if(monatSperrt(d))return;` (App.jsx
        // l.4782) et `monatSperrt` ne dit son refus que dans un toast
        // (l.4367-4370). Un refus légitime de l'app n'est pas un défaut.
        const gerade = await ernte(page, lu);
        const zu = gerade.find((t) => MONAT_ZU.test(t.text || ""));
        if (zu) {
          return { statut: "BLOCKED", lu,
            grund: `le mois du ${TAG} est CLÔTURÉ : l'app refuse la pose, et elle a raison — « ${zu.text} »` };
        }
        return { statut: "FAIL", lu,
          grund: "le Kasten ne s'ouvre pas après sa création (#k2-detail absent)"
            + (gerade.length ? ` ; toasts : ${toastText(gerade)}` : " ; aucun toast pendant l'attente") };
      }
    } else {
      const auf = await karteOeffnen(page, d, vorhanden.i);
      lu.wieder_geoeffnet = auf;
      if (!auf) return { statut: "BLOCKED", lu, grund: `le Kasten « ${KASTEN_NAME} » est là mais sa carte ne s'ouvre pas` };
      await o.attendre(1200);
      const offen = await kastenLesen(page);
      lu.kasten_alt = { offen: offen.offen, id: offen.id, uhrzeit: offen.uhrzeit };
      if (!offen.offen) return { statut: "FAIL", lu, grund: "la carte est cliquée mais le Kasten ne s'ouvre pas (#k2-detail absent)" };
    }

    // Les marques d'écriture, lues sur le Kasten OUVERT : c'est `name_feld`
    // (readOnly={nurLesen}) qui dit le droit du plan, et lui seul.
    lu.schreibmarken = await schreibMarken(page);

    const ab0 = await tagAbschnitt(page, d);
    lu.abschnitt = ab0;
    if (!ab0.ok) return { statut: "FAIL", lu, grund: `la section du jour manque au Kasten : ${ab0.grund}` };

    // ---------- 3 bis. L'ÉCRITURE DE CE LAUF ----------
    // Le nom (sur un Kasten neuf) et l'heure (à chaque passage) tombent dans la
    // même fenêtre de repos de 400 ms de `schreibFile`, donc dans UNE écriture.
    // NI client NI A-Nr. : ce Kasten ne se rattache à aucun chantier trouvé.
    if (!vorhanden) lu.name = await feldSetzen(page, "input.k2-name", KASTEN_NAME, { wurzel: "#k2-detail" });
    lu.uhrzeit = await tagFeldSetzen(page, ab0.index, "uhrzeit", ZIEL_ZEIT);
    if (!lu.uhrzeit.ok) {
      return { statut: "BLOCKED", lu, grund: `l'heure du jour ne s'écrit pas : ${lu.uhrzeit.grund}` };
    }
    await tagFeldVerlassen(page, ab0.index, "uhrzeit");
    await o.attendre(SCHREIBEN_MS);

    const nachSchreiben = await ernte(page, lu);
    const zu2 = nachSchreiben.find((t) => MONAT_ZU.test(t.text || ""));
    if (zu2) {
      return { statut: "BLOCKED", lu,
        grund: `le mois du ${TAG} est CLÔTURÉ : l'app refuse l'écriture, et elle a raison — « ${zu2.text} »` };
    }
    if (nachSchreiben.some((t) => KOLLISION.test(t.text || ""))) {
      // §6.4 : sur une collision de version, on recharge (la lecture fraîche
      // rouvre la clé) et on rejoue UNE fois. La pose est idempotente.
      const wieder = await neuLaden(page, o);
      lu.kollision_neuladen = wieder;
      const zurueck = wieder.ok ? await zumPlan(page, o) : { ok: false, grund: wieder.grund };
      if (!zurueck.ok) return { statut: "BLOCKED", lu, grund: `collision de version, puis ${zurueck.grund}` };
      lage = await kartenLesen(page, d);
      vorhanden = (lage.karten || []).find(istUnserKasten) || null;
      if (!vorhanden) {
        return { statut: "BLOCKED", lu,
          grund: "collision de version (« Daten wurden zwischenzeitlich geändert ») : le Kasten n'a pas survécu au rechargement" };
      }
    }

    // ---------- 4. LA RELECTURE : après rechargement, depuis le serveur ----------
    const neu = await neuLaden(page, o);
    lu.neu_laden = neu;
    if (!neu.ok) return { statut: "BLOCKED", lu, grund: neu.grund };
    const zurueck = await zumPlan(page, o);
    lu.rueckkehr = zurueck.ok ? zurueck.woche.wie : zurueck.grund;
    lu.filter_nachher = zurueck.filter;
    if (!zurueck.ok) return { statut: "BLOCKED", lu, grund: `le Kasten est posé mais l'écran ne se relit pas : ${zurueck.grund}` };

    const nachher = await kartenLesen(page, d);
    lu.karten_nachher = (nachher.karten || []).map((c) => ({ i: c.i, titel: c.titel, uhrzeit: c.uhrzeit, kunde: c.kunde, anr: c.anr, team: (c.team || []).length }));
    const karte = (nachher.karten || []).find(istUnserKasten) || null;
    lu.karte = karte;
    if (!karte) {
      return { statut: "FAIL", lu,
        grund: `après rechargement, la colonne du ${TAG} ne porte aucun Kasten « ${KASTEN_NAME} » `
          + `(elle en porte ${(nachher.karten || []).length})` };
    }

    // LA PREUVE : l'heure écrite CE LAUF-CI, relue du serveur. Elle n'a servi à
    // choisir aucune carte — le nom, lui, l'a fait.
    lu.gelesen = { titel: karte.titel, uhrzeit: karte.uhrzeit, kunde: karte.kunde, anr: karte.anr, team: karte.team };
    if (norm(karte.uhrzeit) !== norm(ZIEL_ZEIT)) {
      return { statut: "FAIL", lu,
        grund: `le Kasten revient avec les heures « ${karte.uhrzeit} » au lieu de « ${ZIEL_ZEIT} » `
          + `(écrites à ce lauf ; il portait « ${lu.zeit_vorher || "rien"} » avant)` };
    }

    // La porte d'ajout d'un homme : mesurée, non franchie (voir l'en-tête).
    lu.zuweisung = {
      gesetzt: false,
      warum: "un homme ajouté le 08.10 fabriquerait des heures d'octobre que l'oracle de la campagne n'attend pas ; "
        + "la porte « + Mitarbeiter » est donc MESURÉE (schreibmarken.mitarbeiter_knopf, comptée dans le seul "
        + ".k2-teamwrap de la table d'équipe) au lieu d'être franchie",
    };
    lu.bleibt_stehen = {
      was: `un Kasten « ${KASTEN_NAME} » au ${TAG}, ${ZIEL_ZEIT}, sans équipe, sans client, sans A-Nr.`,
      warum: "la recette ne défait pas ce qu'elle pose : le seul geste d'effacement est `delB`, une cascade "
        + "derrière une boîte à mot-clé. Le nom n'appartient qu'à ce lauf : aucun objet du monde ne le porte, "
        + "et l'effacer un jour n'emportera que lui",
    };
    if (lu.schreibmarken && lu.schreibmarken.offen) {
      if (!lu.schreibmarken.name_feld_schreibbar) {
        lu.warnung = "le nom du Kasten est rendu en LECTURE SEULE (input.k2-name readOnly ⇒ nurLesen) alors que "
          + "l'écriture de l'heure a abouti : les deux portes du plan ne disent pas la même chose";
      } else if (!lu.schreibmarken.mitarbeiter_knopf) {
        lu.warnung = "le Kasten se pose, mais aucun « + Mitarbeiter » (button.btn-addp dans .k2-teamwrap) n'est "
          + `rendu dans le Kasten ouvert (le jour porte ${lu.schreibmarken.material_knopf} porte(s) de matériel)`;
      }
    }

    return { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S63 · Schwarzes Brett (msgs) — publier un Aushang.
  //
  //  FICHE. « Avant : domaine `anschlaege`, standard incluant explicitement le
  //  Teamleiter (roles.js l.845-846). Écran d'écriture : `msgs`. »
  //  « Étapes : écran `msgs` › section Schwarzes Brett : champ Titel,
  //  publication (« Veröffentlichen »). » « Ce que voit l'autre côté : tous les
  //  profils qui lisent le Brett… avec accusé de lecture et colonne « Wer hat
  //  nicht gelesen ». »
  //
  //  LE BORD QUE LA FICHE NOMME EST EXACTEMENT CE QU'ON MESURE. Avant le
  //  05.09, `darfVerwalten` valait `allTopics` — « ce profil lit-il les six
  //  fils de messagerie ? » — et la section se montait SANS champ Titel ni
  //  bouton. Une section rendue sans son formulaire est donc le défaut
  //  historique de cette fonction : la recette le distingue d'un écran absent,
  //  et rend BLOCKED en nommant le sélecteur manquant.
  //
  //  ET LA CIBLE SE RELIT AVANT DE PUBLIER. Un `<select>` contrôlé par React
  //  garde la valeur qu'on lui pose même quand React ne la prend pas : publier
  //  sans la relire risquerait un Aushang « alle », c'est-à-dire quinze cloches
  //  d'ouvriers dans un monde clos. La relecture est donc faite dans un appel
  //  séparé, et un désaccord rend BLOCKED SANS publier.
  // ------------------------------------------------------------
  "teamleiter-schwarzes-brett": async (page, o, g) => {
    const lu = { anker: "teamleiter-schwarzes-brett", titel: AUSHANG_TITEL, zielgruppe: AUSHANG_ZIEL, geste: (g && g.id) || null };
    lu.wirkung = "la cible « dispo » ne fait sonner AUCUN des quinze téléphones d'ouvriers (anschlagEmpfaenger "
      + "n'ajoute « ma:… » que pour alle/mitarbeiter), mais elle envoie une cloche « dispo:<drole> » à CHAQUE "
      + "profil de bureau et ouvre chez chacun une Lesebestätigung, comptée dans « N ohne Lesebestätigung ». "
      + "La recette pose donc une validité courte (Gültig bis = aujourd'hui) pour que l'avis sorte de lui-même "
      + "des cibles et des compteurs, sans qu'on ait à l'effacer.";

    // ---------- 0. sous quel compte ? ----------
    const rolle = await rollePruefen(page);
    lu.rolle = rolle.rolle;
    if (!rolle.ok) return { statut: "BLOCKED", lu, grund: rolle.grund };

    // ---------- 1. l'écran ----------
    let nav;
    try { nav = await zurAnsicht(page, o, "KOMMUNIKATION", "Mitteilungen", "msgs"); }
    catch (e) {
      const wieder = await neuLaden(page, o);
      if (!wieder.ok) return { statut: "BLOCKED", lu, grund: `la page s'est figée en atteignant Mitteilungen, puis ${wieder.grund}` };
      nav = await zurAnsicht(page, o, "KOMMUNIKATION", "Mitteilungen", "msgs");
    }
    lu.navigation = nav;
    if (!nav.ok) {
      return { statut: "BLOCKED", lu,
        grund: `l'écran « Mitteilungen » (view msgs) n'est pas atteignable sous le compte Teamleiter : `
          + `${(nav.naviZu && nav.naviZu.grund) || "entrée absente du menu"}, et la vue active est « ${nav.vue || "aucune"} »` };
    }
    try { await toastsHorchen(page); } catch { /* le collecteur se réarme au rechargement */ }

    // `SchwarzesBrett` est chargé par `faul()` : la section arrive après
    // l'écran. On attend le FAIT, jamais une durée.
    const da = await warteAufSelektor(page, "section.sec.anschlaege, section.anschlaege", 30);
    if (!da) {
      return { statut: "BLOCKED", lu,
        grund: "l'écran Mitteilungen est ouvert mais aucune section « SCHWARZES BRETT » (section.anschlaege) n'y est rendue en 30 s" };
    }

    // ---------- 2. le droit de publier est-il OFFERT ? ----------
    const form = await brettForm(page);
    lu.formular = form;
    if (!form.form) {
      return { statut: "BLOCKED", lu,
        grund: "la section SCHWARZES BRETT est rendue, mais SANS son formulaire de publication "
          + "(`.sec-b > .an-form` absent ⇒ darfVerwalten faux ⇒ le domaine « anschlaege » ne compte pas le Teamleiter) : "
          + "ni champ « Titel », ni bouton « Veröffentlichen »" };
    }
    if (!form.titel_feld || !form.knopf) {
      return { statut: "BLOCKED", lu,
        grund: `le formulaire de publication est incomplet : champ Titel ${form.titel_feld ? "présent" : "ABSENT (input.inp)"}, `
          + `bouton ${form.knopf ? "présent" : "ABSENT (button.btn-prim)"}` };
    }

    // ---------- 3. l'Aushang est-il déjà publié ? (rejeu) ----------
    // Le publiant voit TOUTES les annonces, même périmées (`alleAnschlaege`
    // quand `verwalten`, hooks.js l.72) : la validité courte ne fait donc pas
    // disparaître l'avis de CETTE liste, et le rejeu ne le republie pas.
    const vorher = await brettLesen(page);
    lu.brett_vorher = { anzahl: vorher && vorher.anzahl, titel: (vorher && vorher.items || []).map((i) => i.titel).slice(0, 12) };
    let unser = ((vorher && vorher.items) || []).find(istUnserAushang) || null;
    lu.schon_veroeffentlicht = !!unser;

    // ---------- 4. la publication ----------
    if (!unser) {
      lu.titel_gesetzt = await brettFeld(page, "titel", AUSHANG_TITEL);
      lu.text_gesetzt = await brettFeld(page, "text", AUSHANG_TEXT);
      lu.ziel_gesetzt = await brettFeld(page, "zielgruppe", AUSHANG_ZIEL);
      const heute = await heuteIso(page);
      lu.gueltig_soll = heute;
      lu.gueltig_gesetzt = await brettFeld(page, "gueltig", heute);
      if (!lu.titel_gesetzt.ok) return { statut: "BLOCKED", lu, grund: `le titre ne s'écrit pas : ${lu.titel_gesetzt.grund}` };
      // Le TEXTE aussi, au même endroit que les deux autres : sans cette garde,
      // un textarea refusé laissait partir un avis vide, et le FAIL suivant
      // accusait l'app d'avoir rendu « un texte qui n'est pas celui posé ».
      if (!lu.text_gesetzt.ok) return { statut: "BLOCKED", lu, grund: `le texte ne s'écrit pas : ${lu.text_gesetzt.grund}` };
      if (!lu.ziel_gesetzt.ok) return { statut: "BLOCKED", lu, grund: `la Zielgruppe ne se choisit pas : ${lu.ziel_gesetzt.grund}` };
      await o.attendre(400);

      // CE QUE LE FORMULAIRE PORTE VRAIMENT, relu dans un appel séparé.
      const werte = await brettWerte(page);
      lu.formular_werte = werte;
      if (!werte.form) return { statut: "BLOCKED", lu, grund: "le formulaire de publication a disparu entre la saisie et la relecture" };
      if (werte.zielgruppe !== AUSHANG_ZIEL) {
        return { statut: "BLOCKED", lu,
          grund: `la Zielgruppe relue vaut « ${werte.zielgruppe} » et non « ${AUSHANG_ZIEL} » : React n'a pas pris le choix. `
            + "On NE PUBLIE PAS — un avis « alle » ferait sonner les quinze téléphones d'un monde clos" };
      }
      if (!norm(werte.titel).includes(norm(AUSHANG_TITEL))) {
        return { statut: "BLOCKED", lu, grund: `le titre relu vaut « ${werte.titel} » : la saisie n'a pas pris` };
      }
      if (!norm(werte.text).includes(norm(AUSHANG_TEXT).slice(0, 40))) {
        return { statut: "BLOCKED", lu, grund: "le texte relu n'est pas celui posé : la saisie n'a pas pris, et un avis vide resterait au Brett" };
      }
      if (werte.gueltig_bis !== heute) {
        // Non bloquant : l'avis part quand même, mais le verdict cesse de
        // promettre une péremption que le champ n'a pas prise.
        lu.wirkung += ` ATTENTION : « Gültig bis » n'a pas pris (relu « ${werte.gueltig_bis || "vide"} ») — l'avis restera au Brett sans limite.`;
      }

      await ernte(page, lu);                  // on vide la boîte AVANT le clic
      const klick = await brettVeroeffentlichen(page);
      lu.klick = klick;
      if (!klick.ok) return { statut: "BLOCKED", lu, grund: `la publication n'est pas cliquable : ${klick.grund}` };

      // ON MESURE L'EFFET, JAMAIS LE CLIC : l'avis paraît-il dans la liste ?
      // Les toasts se ramassent À CHAQUE TOUR : un toast vit trois secondes, et
      // la boucle en dure vingt-cinq.
      const fin = Date.now() + 25000;
      for (;;) {
        await ernte(page, lu);
        const l = await brettLesen(page);
        unser = ((l && l.items) || []).find(istUnserAushang) || null;
        if (unser || Date.now() > fin) break;
        await warten(700);
      }
      await ernte(page, lu);
      if (!unser) {
        // `erstellen` n'est pas gardé par un try/catch dans le composant : un
        // refus de la porte laisse `busy` à vrai et le bouton désactivé, sans
        // un mot à l'écran. On lit donc l'état du bouton : c'est lui qui dit
        // si l'app a refusé en silence ou si rien n'est parti.
        const nach = await brettForm(page);
        lu.formular_nachher = nach;
        return { statut: "FAIL", lu,
          grund: `25 s après la publication, aucun avis « ${AUSHANG_TITEL} » n'est dans la liste`
            + (nach && nach.knopf_gesperrt ? " ; le bouton « Veröffentlichen » est resté DÉSACTIVÉ (busy), signe d'un refus de porte avalé par le composant" : "")
            + ((lu.toasts || []).length ? ` ; toasts ramassés au vol : ${toastText(lu.toasts)}` : " ; aucun toast pendant tout le geste") };
      }
    }

    // ---------- 5. LA RELECTURE : après rechargement, depuis le serveur ----------
    const neu = await neuLaden(page, o);
    lu.neu_laden = neu;
    if (!neu.ok) return { statut: "BLOCKED", lu, grund: neu.grund };
    const nav2 = await zurAnsicht(page, o, "KOMMUNIKATION", "Mitteilungen", "msgs");
    lu.navigation_nachher = nav2;
    if (!nav2.ok) {
      return { statut: "BLOCKED", lu,
        grund: `l'avis est publié mais l'écran ne se relit pas : ${(nav2.naviZu && nav2.naviZu.grund) || "entrée absente"}` };
    }
    if (!await warteAufSelektor(page, "section.sec.anschlaege, section.anschlaege", 30)) {
      return { statut: "BLOCKED", lu, grund: "la section SCHWARZES BRETT ne revient pas après le rechargement" };
    }

    // 23.09.2026, tour 5 — LA RELECTURE APRÈS RECHARGEMENT SE REESSAIE, COMME
    // CELLE D'AVANT (étape 4, boucle de 25 s ci-dessus). `neuLaden` attend le
    // réseau (`networkidle2`) puis la barre latérale ; il ne dit rien de la
    // requête TanStack Query du Brett (`useAnschlaege`), rechargée à vide
    // après un `page.reload()`. `warteAufSelektor` n'attend que la SECTION
    // (`SchwarzesBrett` arrive par un morceau à la demande) : le composant
    // n'a AUCUN état de chargement visible (pas de `.skel-*`, pas de
    // `an.laedt` rendu) — tant que la requête n'a pas résolu, la section
    // existe et rend zéro `.an-item`, indiscernable d'un Brett réellement
    // vide. Le tour 4 lisait donc parfois « le Brett en porte 0 » alors que
    // les 9 avis (dont le nôtre, déjà publié à un tour précédent) étaient
    // encore en vol. On réessaie ici EXACTEMENT comme à l'étape 4.
    const finNach = Date.now() + 25000;
    let nachher = await brettLesen(page);
    let relu = ((nachher && nachher.items) || []).find(istUnserAushang) || null;
    while (!relu && Date.now() < finNach) {
      await warten(700);
      nachher = await brettLesen(page);
      relu = ((nachher && nachher.items) || []).find(istUnserAushang) || null;
    }
    lu.brett_nachher = { anzahl: nachher && nachher.anzahl };
    lu.gelesen = relu;
    if (!relu) {
      return { statut: "FAIL", lu,
        grund: `après rechargement et 25 s d'attente, l'avis « ${AUSHANG_TITEL} » n'est plus au Brett : il n'a pas été écrit au serveur `
          + `(le Brett en porte ${(nachher && nachher.anzahl) || 0})` };
    }
    if (!norm(relu.text).includes(norm(AUSHANG_TEXT).slice(0, 40))) {
      return { statut: "FAIL", lu, grund: `l'avis revient avec un texte qui n'est pas celui posé : « ${String(relu.text).slice(0, 120)} »` };
    }

    // Ce que la fiche annonce de « l'autre côté » se lit sur l'avis lui-même :
    // le pied porte l'auteur, la date et le bilan de lecture, et le repli
    // « N ohne Lesebestätigung » est la colonne « Wer hat nicht gelesen ».
    lu.lesebestaetigung = { fuss: relu.fuss, offene_leser: relu.offene, marken: relu.marken };
    // Le formulaire s'est-il vidé ? (le composant le réinitialise après une
    // publication réussie — une preuve de plus que la porte a rendu la main.)
    lu.formular_nachher = await brettForm(page);
    lu.bleibt_stehen = {
      was: `un Aushang « ${AUSHANG_TITEL} », cible « ${AUSHANG_ZIEL} », au Schwarzes Brett de la campagne`,
      warum: "la recette ne supprime aucun avis : la suppression est un geste de gestion sur un magasin partagé. "
        + "La validité courte le retire des cibles et des compteurs du jour au lendemain",
    };

    return { statut: "PASS", lu };
  },
};
