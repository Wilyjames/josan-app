// ============================================================
//  BLOC BE · verwaltung · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S80  verwaltung-stamm-nouveau-mitarbeiter  Stammdaten › « + Mitarbeiter » — entrée d'un nouvel homme
//   S80  verwaltung-stamm-mitarbeiter-entfernen  Stammdaten › « × » — un départ (Austritt)
//   S81  verwaltung-sperrregel  Stammdaten › « Sperrregel für die Planung ändern? » — le régime documentaire
//   S81  verwaltung-eigener-verlauf  Stammdaten › journal filtré — relire ses propres écritures
//   S81  verwaltung-dokumenttyp-anlegen  Dokumente & Scheine › « + Typ » — créer un Dokumenttyp
//   S82  verwaltung-dokumenttyp-pflicht  Dokumenttypen-Register › « ⚠ Pflicht » — armer/désarmer le blocage
//   S82  verwaltung-dokumenttyp-warnung  Dokumenttypen-Register › « Warnung (Tage vor Ablauf) » — l'escalier d'alerte
//   S82  verwaltung-dokumenttyp-loeschen-retour  Dokumenttypen-Register › 🗑 supprimer et ↩ rendre un Dokumenttyp
//   S83  verwaltung-funktionen  Unterlagenkasten › « Funktionen bearbeiten »
//   S83  verwaltung-dokument-hinzufuegen  Unterlagenkasten › « ＋ Dokument hinzufügen » — déposer une pièce
// ============================================================
//  CE QUE CE LOT TOUCHE DU MONDE, ET POURQUOI IL NE TOUCHE RIEN D AUTRE.
//
//  HUIT de ces dix fonctions ECRIVENT (la neuvieme, le journal filtre, LIT ;
//  la dixieme, la Sperrregel, ne se joue plus — voir juste dessous). Elles
//  ecrivent sur des objets qu elles fabriquent elles-memes, a l ecran : un
//  Mitarbeiter d essai (« BE-Probe Verwaltung … »), deux Dokumenttypen
//  d essai, une piece deposee au dossier de cet homme d essai. Aucun des
//  quinze Mitarbeiter du monde VT2609, aucun type du catalogue seme (Bahnarzt,
//  les onze Prufungsscheine) n est bascule, renomme ni supprime : une bascule
//  « Pflicht » sur un type reel fermerait la planification de toute la maison,
//  et le « × » d un homme est explicitement irreversible a l ecran
//  (« Dieser Schritt ist unwiderruflich »).
//
//  ET CE N EST PLUS UNE PROMESSE, C EST UN VERROU. Les trois gestes qui
//  ecrivent sur une fiche Mitarbeiter (le « × », les Funktionen, le depot
//  d une piece) REFUSENT de partir — BLOCKED, motif en clair — des que le nom
//  retenu ne commence pas par `PROBE_MA`. La fabrique, elle, n a plus de
//  repli : si elle ne peut pas prouver que la ligne neuve est la sienne, elle
//  ne nomme rien du tout. Le pool tourne plusieurs profils en parallele sur le
//  meme staging ; « la table a gagne une ligne » ne prouve jamais que c est la
//  notre.
//
//  « ＋ TYP » N EST PAS UN BOUTON QUI MANQUE, C EST UN BOUTON QUI SE RETIRE.
//  Le second tour a rendu BLOCKED sur le retrait/retour d un Dokumenttyp au
//  motif que « le bouton « ＋ Typ » … est absent ». Il ne l etait pas :
//  VerwaltungBereich.jsx:458 le rend sous `{!form && …}`, et le geste des
//  paliers, deux gestes plus tot, partait en laissant SON formulaire ouvert —
//  parce qu il rendait PASS des que la LIGNE du registre bougeait, c est-a-dire
//  des que le magasin appliquait en local, alors que le formulaire ne se ferme
//  qu au RETOUR de la porte (`setForm(null)`, VerwaltungBereich.jsx:399), une
//  a trois minutes plus tard sous le balayage. Deux regles en sont nees, et
//  elles valent pour tout ce fichier : la FERMETURE DU FORMULAIRE EST L ACCUSE
//  DE LA MAISON (on l attend, et elle prouve que la porte a repondu), et on ne
//  prononce jamais « bouton absent » sans avoir d abord laisse le formulaire
//  se fermer, puis clique « Abbrechen » qui n ecrit rien (`typFormRuhen`).
//
//  ET LA CORBEILLE SE LIT ENFIN. Le registre lisait ses lignes par innerText ;
//  sous le <details class="vw-korb"> FERME, Chrome rend « » — toutes les
//  lignes du Papierkorb tombaient au filtre, la corbeille se lisait vide quoi
//  qu elle portat, et notre propre type d essai laisse la par un tour
//  precedent etait invisible. `registerLesen` se replie desormais sur
//  textContent quand innerText est vide, et le lot RAMENE son depot d hier
//  (par le « ↩ Wiederherstellen » meme que la fiche decrit) au lieu d empiler
//  « BE-Probe Papierkorb 2 », « … 3 » a chaque rejeu.
//
//  LA SPERRREGEL : PREMIER TEMPS JOUE, SECOND TEMPS REFUSE — ET VOICI POURQUOI.
//  Ce fichier a longtemps promis ici que la Sperrregel etait « basculee, relue,
//  puis RAMENEE a son regime de depart » et que « le monde finit exactement
//  comme il a commence ». C etait faux sur trois points, tous mesurables dans
//  le code de la maison :
//    ① l aller et le retour n etaient PAS proteges : tout `return` d echec de
//      l aller (boite qui ne se referme pas, 25 s ecoulees) sortait du geste
//      APRES avoir ecrit `dokumentRegel`, en laissant la maison entiere en
//      regime strict — sans meme le dire ;
//    ② le retour ne defait PAS ce que l aller a envoye. `dokumentRegelSetzen`
//      (verwaltung/repository.js) sonne une cloche « nicht_planbar » a CHAQUE
//      Mitarbeiter qui devient bloque ; le retour ne calcule la difference que
//      dans l autre sens, ne retire aucune cloche, et rien dans la porte ne
//      les reprend. Quinze boites de reception du monde VT2609 gardaient donc
//      un avis que la recette y avait depose ;
//    ③ les deux sens laissent chacun leur ligne `dokumentregel_geaendert` au
//      Verlauf de la maison. Une trace ne se retire pas.
//    ④ et, depuis que huit profils mesurent EN MEME TEMPS sur ce staging, une
//      raison de plus : le regime strict en vigueur une a trois minutes — le
//      temps que l ecriture retombe — fausse la planification et la liberation
//      de paie que les autres lots sont en train de mesurer.
//  Le regime, les cloches et ces deux lignes sont des objets TROUVES : une
//  recette n a pas le droit de les ecraser, meme « quelques secondes ». Comme
//  la precondition ne peut pas se fabriquer sur un objet d essai — le reglage
//  est unique pour toute la maison — le SECOND temps ne se joue pas.
//
//  MAIS LE PREMIER, LUI, SE JOUE MAINTENANT, ET IL NE COUTE RIEN. La fiche
//  decrit une chaine : radio, puis question « Sperrregel für die Planung
//  ändern? », puis seulement la porte. Or `dokRegelWechseln` (grep ce nom dans
//  src/legacy/App.jsx) s ecrit
//  « if(!await frage(…))return; » : un NON sort AVANT `dokumentRegelSetzen`.
//  Et sans `eingabe`, `frage()` rend un BOOLEEN (frage.js:66) — il n y a pas
//  ici le piege du « {ok:false} truthy » qui aurait fait passer le refus pour
//  un oui. Le geste ouvre donc la question, RELIT son titre, son texte, son
//  detail, son bouton et son pictogramme de danger, repond NON par trois
//  chemins garantis (Abbrechen, croix, Echap), puis MESURE que rien n a
//  bouge : le radio coche est relu inchange, et aucun toast n est venu.
//  Il rend BLOCKED sur le second temps, en nommant la precondition. Un BLOCKED
//  honnete vaut mieux qu un vert paye par quinze cloches qu aucune main ne
//  reprendra — mais un BLOCKED qui a prouve tout ce qu il pouvait prouver vaut
//  mieux qu un BLOCKED qui s arrete a la porte.
//
//  ET « PFLICHT » NE S ARME PLUS SANS AVOIR LU LE REGIME DE LA MAISON.
//  Le geste des paliers Pflicht bascule un type D ESSAI, et son retour est
//  le second clic — jugé, et FAIL quand il ne revient pas. Mais la bascule a
//  un SECOND effet, sur des objets que ce clic ne remet pas en place :
//  `istVoraussetzung` rend true pour TOUT type `pflicht`, quelle que soit la
//  fonction (grep « if (typ.pflicht) return true » dans
//  src/modules/verwaltung/logic.js), et sous le regime STRICT `maPlanbar`
//  pousse un motif `fehlt` pour chaque homme qui n a aucun exemplaire du type
//  (grep « if (dokumentRegel(einstellungen) === "auch_fehlend") »). Personne
//  ne possede notre type d essai : sous ce regime, les quinze hommes du monde
//  VT2609 deviennent « nicht planbar » pendant toute la fenetre — 800 ms au
//  mieux, jusqu a 25 s par sens, et la file du magasin court une a trois
//  minutes sous le balayage — pendant que sept autres profils mesurent
//  justement la planification et la liberation de paie. Le geste LIT donc le
//  regime AVANT de toucher au premier bouton (`sperrregelLesen`, par les
//  RADIOS de Stammdaten, jamais par la phrase traduite du registre), et rend
//  BLOCKED quand il est strict — ou quand il n a pas pu le lire. « Je n ai
//  pas pu voir » n autorise pas a armer.
//
//  ET UNE MEME CHAINE PEUT NE PAS ETRE LE MEME TEXTE. La question de la
//  Sperrregel porte `text:tt(dokumentRegelLabel(r))`, exactement la chaine du
//  <b> du radio — mais ce <b> vit dans un `<label className="lbl">` et
//  `.lbl` porte `text-transform:uppercase` (grep « .lbl{font-size » dans
//  src/styles.js), quand le `<p className="frage-t">` de la boite n a aucune
//  transformation. `innerText` rend ce qui est PEINT : capitales d un cote,
//  casse normale de l autre. Une egalite stricte entre les deux aurait
//  rougi a chaque tour en accusant l app d ouvrir la mauvaise boite. Les deux
//  cotes sont donc normalises comme la maison normalise le mot a retaper
//  (grep « const normWort » dans src/lib/frage.js).
//
//  LES SELECTEURS SONT DES CLASSES, PAS DES MOTS. La langue de l ecran est
//  propre a chaque poste depuis le 12.09 (Wortlaut n°208) : « Speichern »,
//  « Pflicht » ou « Stammdaten » peuvent sortir en turc. Tout ce qui tranche
//  ici se lit donc sur une classe (`.btn-addp`, `.edp-del`, `.frage-box`), un
//  attribut (`data-ma`, `data-view`, `data-testid`, `aria-pressed`) ou une
//  VALEUR d option (« schein », qui est la cle du magasin) — jamais sur un
//  libelle traduit. Les seuls textes compares sont ceux que NOUS venons
//  d ecrire (« BE-Probe … », « 100 SI », « J-90 »).
//
//  ET CE QUE NOUS ECRIVONS PORTE LA MARQUE DU LAUF. Trois gestes sont rejoues
//  sur une fiche d essai que le tour precedent a laissee derriere lui : les
//  Funktionen y portaient deja « 100 SI · 325 BÜP », le registre deja
//  « J-90 · J-45 · J-10 », le dossier deja une piece du bon type. Un critere
//  qui etait VRAI AVANT LE GESTE ne prouve rien — une ecriture refusee, une
//  file retenue, un toast « ⛔ Nicht gesendet » passaient en PASS. Chacun de
//  ces trois gestes pose donc une valeur qui n existait dans aucun monde une
//  seconde plus tot, refuse d avancer si elle est deja la, et exige que ce
//  qu il relit AIT CHANGE.
//
//  ET LES DATES NE SE COMPARENT PAS COMME DES CHAINES. Ce fichier affirmait
//  ici que « l app rend en JJ.MM.AAAA » : `dateLabel` (src/lib/dates.js:9)
//  appelle `toLocaleDateString(activeLocale(), {year:"2-digit"})`. L annee
//  sort donc sur DEUX chiffres — « 01.10.26 », pas « 01.10.2026 » — et
//  l ORDRE comme le SEPARATEUR suivent la langue du poste. Toute date relue
//  a l ecran est donc EXTRAITE par un motif tolerant puis NORMALISEE avant
//  d etre comparee a l ISO que nous avons posee.
//
//  AUCUN `eval` DANS LA PAGE. Un helper partage passe par une chaine, et la
//  chaine demande `eval` cote page : une CSP qui l interdit ferait rougir dix
//  gestes pour une raison qui n a rien a voir avec l app. Le poseur de valeur
//  est donc RECOPIE dans chaque `page.evaluate` — six lignes, sans dette.
// ============================================================
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
// 09.10.2026, audit lot 1 : les listes de l ecran Dokumente sont des
// JosanWahl (clause 459) ; le choix du Mitarbeiter, la Kategorie du
// registre et le Dokumenttyp du depot passent par la liste de la maison.
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";
// 24.09.2026 — la SEQUENCE FINALE (levee du 23.09 : sauvegarde relue,
// destructeurs, restauration relue — staging seulement). Voir le geste de la
// Sperrregel : c est la seule fenetre ou la bascule de toute la maison se joue.
import { SCHLUSS_PHASE } from "./_verwaltung-gemeinsam.mjs";

// ---------- les noms de nos objets d essai ----------
const PROBE_MA = "BE-Probe Verwaltung";
const PROBE_TYP = "BE-Probe Nachweis";
const PROBE_TYP_KORB = "BE-Probe Papierkorb";
/** Les noms reellement retenus au lauf : un rejeu ne peut pas reprendre les
 *  memes (`dokumentTypFehler` refuse un doublon de nom, et deux lignes du meme
 *  nom dans Stammdaten ne se designeraient plus l une de l autre). */
const retenu = { ma: null, typ: null };

const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Un nom libre : `basis`, puis « basis 2 », « basis 3 » … */
function freierName(vorhandene, basis) {
  const pris = new Set((vorhandene || []).map((x) => nn(x).toLowerCase()));
  if (!pris.has(basis.toLowerCase())) return basis;
  for (let i = 2; i < 60; i++) if (!pris.has(`${basis} ${i}`.toLowerCase())) return `${basis} ${i}`;
  return `${basis} ${Date.now()}`;
}

/** Relit la page jusqu a ce que `pruefen` accepte ce que `script` rend.
 *  Une navigation en cours ne vaut pas « faux » : elle vaut « pas encore »
 *  (12.09 — « Execution context was destroyed » a tue dix-neuf mesures). */
async function bis(page, script, arg, pruefen, sekunden = 15, pas = 400) {
  const fin = Date.now() + sekunden * 1000;
  let lu = null;
  for (;;) {
    try { lu = await page.evaluate(script, arg); }
    catch (e) { lu = { __fehler: String((e && e.message) || e).slice(0, 140) }; }
    if (lu && !lu.__fehler) { try { if (pruefen(lu)) return { ok: true, lu }; } catch { /* lecture partielle */ } }
    if (Date.now() > fin) return { ok: false, lu };
    await warten(pas);
  }
}

/** Les toasts de la maison : ils portent le refus d une porte, le message de
 *  collision (§6 du contrat) et le compte des nouveaux bloques.
 *
 *  ATTENTION — CE QUI EST LU ICI EST CE QUI EST ENCORE A L ECRAN. Un toast
 *  « ok » vit 2,6 s (App.jsx:1920 et son minuteur) : appele apres une attente
 *  de 25 s, ce releve rend TOUJOURS `[]`, et un `grund` qui s en sert conclut
 *  « la porte n a rien dit » alors qu elle avait parle a la seconde 1. Il ne
 *  sert donc qu a completer un motif, jamais a trancher : la reponse de la
 *  porte se ramasse PAR ELEMENT, avec la guette ci-dessous. */
const letzteToasts = (page) => page.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim() })));

// ============================================================
//  LA GUETTE DES TOASTS — armee AVANT le clic, jamais apres.
//
//  Sous le balayage, huit profils ecrivent en meme temps : le magasin
//  serialise par cle (storage.js, `sSeriell`) et chaque commande enchaine ses
//  suites (la ligne de Verlauf que tout le monde se dispute, les cloches).
//  Une ecriture met une a trois minutes a retomber. Juger a 25 s, c est juger
//  une ecriture ENCORE EN FILE — et accuser l ecran d un fait pas encore
//  ecrit. La REPONSE DE LA PORTE, elle, arrive tout de suite : c est le toast.
//  On le ramasse par ELEMENT (un WeakSet + un MutationObserver), parce qu un
//  releve du DOM 2,6 s plus tard ne trouve plus rien.
// ============================================================
async function toastWache(page) {
  try {
    return await page.evaluate(() => {
      if (window.__vw1ToastWache) return (window.__vw1Toasts || []).length;
      window.__vw1Toasts = [];
      window.__vw1Gesehen = new WeakSet();
      const sammeln = () => {
        for (const t of document.querySelectorAll("[data-testid=toast]")) {
          if (window.__vw1Gesehen.has(t)) continue;
          const o = { typ: t.getAttribute("data-typ") || "",
            text: String(t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240), zeit: Date.now() };
          if (!o.text) continue;
          window.__vw1Gesehen.add(t);
          window.__vw1Toasts.push(o);
        }
      };
      window.__vw1ToastWache = new MutationObserver(sammeln);
      window.__vw1ToastWache.observe(document.body, { childList: true, subtree: true, characterData: true });
      sammeln();
      return window.__vw1Toasts.length;
    });
  } catch { return 0; }
}

/** Un refus de porte : le composant passe `e.message` avec le type « err ».
 *  Le TYPE est le seul fait que tt() ne traduit pas, et c est pour cela qu on
 *  juge sur lui.
 *
 *  « WARN » N EST PAS UN REFUS, ET LE COMPTER COMME TEL FABRIQUE DES ROUGES.
 *  La maison s en sert pour des SUCCES qui previennent — grep
 *  « Mitarbeiter neu gesperrt » dans src/legacy/App.jsx : la bascule qui a
 *  REUSSI sonne « warn » avec le nombre de nouveaux bloques. Et huit profils
 *  ecrivent sur ce staging en meme temps : une cloche, une collision (§6), un
 *  avis venu d un AUTRE lot passe par le meme conteneur `[data-testid=toast]`
 *  et serait lu ici comme « la porte a refuse notre geste ». Un « warn » est
 *  donc ramasse et rapporte dans `toasts`, il ne tranche jamais. */
const istRefus = (t) => !!t && t.typ === "err";

/** La reponse de la porte : le premier toast ne APRES la marque. On attend
 *  `sekunden` ; si rien ne vient, on regarde si la page ECRIT encore et on
 *  laisse la file retomber, puis `nachlauf` s de plus pour le toast qui suit
 *  la derniere ecriture. `wache_fehlt` dit qu aucune guette n etait armee :
 *  un silence lu ainsi est un defaut d INSTRUMENT, pas de l app. */
async function antwortAbwarten(page, marke, { sekunden = 90, nachlauf = 20 } = {}) {
  const t0 = Date.now();
  let wacheFehlt = false;
  const lesen = async () => {
    try {
      const r = await page.evaluate((m) => (window.__vw1Toasts ? window.__vw1Toasts.slice(m) : null), marke);
      if (r === null) { wacheFehlt = true; return []; }
      return r;
    } catch { return []; }
  };
  const bisToast = async (s) => {
    const fin = Date.now() + s * 1000;
    for (;;) {
      const l = await lesen();
      if (l && l.length) return l;
      if (Date.now() > fin) return l || [];
      await warten(400);
    }
  };
  let toasts = await bisToast(sekunden);
  let schreibungen = null;
  // `nachlauf: 0` = on ne veut qu un COUP D OEIL (le geste a deja sa preuve
  // ailleurs) : on ne paye alors pas l attente de la file, qui vaut jusqu a
  // deux minutes et n apprendrait rien de plus.
  if (!toasts.length && nachlauf > 0) {
    schreibungen = await schreibungenAbwarten(page, 120);
    toasts = await bisToast(nachlauf);
  }
  const antwort = toasts[0] || null;
  // LE REFUS SE CHERCHE DANS TOUT CE QUI EST VENU, PAS SEULEMENT EN TETE. Sous
  // le balayage, une cloche ou un avis d un AUTRE lot peut arriver le premier :
  // ne regarder que `toasts[0]` perdrait le « err » de NOTRE porte, arrive une
  // demi-seconde plus tard.
  const refusToast = toasts.find(istRefus) || null;
  return { antwort, toasts, refus: refusToast ? refusToast.text : null, refus_toast: refusToast,
    stumm: !antwort,
    nach_s: Math.round((Date.now() - t0) / 1000), schreibungen, wache_fehlt: wacheFehlt };
}

/** Le mot d une reponse, pour un `grund` : l accuse cite, ou le silence dit. */
const antwortWort = (a) => (!a || a.stumm)
  ? `la porte n a rien dit en ${a ? a.nach_s : "?"} s (ni accuse ok, ni refus « err »)`
    + (a && a.wache_fehlt ? " · la guette des toasts n etait pas armee dans la page : defaut d INSTRUMENT, pas de l app" : "")
    + (a && a.schreibungen ? ` · ecritures en vol a la fin de l attente : ${a.schreibungen.ok ? "aucune" : `${a.schreibungen.inFlight} apres ${a.schreibungen.sekunden} s`}` : "")
  : `la porte a dit « ${a.antwort.text} » (${a.antwort.typ}, apres ${a.nach_s} s)`;

// ============================================================
//  ATTEINDRE UN ECRAN — par l id de la vue, jamais par son libelle.
//
//  `naviZu` conclut en comparant le texte de l entree active au libelle
//  allemand : sous un poste laisse en francais ou en turc, ce verdict est
//  faux vingt secondes durant alors que l ecran EST atteint. L id de la vue
//  (`data-view`, pose le 06.09) est unique et qu aucune langue ne traduit ;
//  la classe `on` dit l entree courante. On clique donc l id et on lit la
//  classe. `naviZu` reste le repli si le build servi n a pas l attribut.
// ============================================================
async function zurAnsicht(page, o, vue, gruppe, eintrag) {
  const etat = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { da: !!b, on: !!(b && b.classList.contains("on")) };
  }, vue);
  if (etat.da && etat.on) return { ok: true, wie: "deja active" };
  if (!etat.da) {
    const r = await naviZu(page, o, gruppe, eintrag);
    return { ok: !!r.ok, wie: "naviZu (repli : aucun data-view dans ce build)", grund: r.grund };
  }
  // LE GROUPE D ABORD, ET UN SEUL. `setOpenGrp(gopen?null:grp)` (App.jsx:3078)
  // n ouvre qu un groupe a la fois : deplier « tous les groupes replies » dans
  // le meme tour de pile ne laissait ouvert que le DERNIER clique, jamais
  // forcement celui de la vue visee. On ouvre donc le SEUL groupe qui porte
  // l entree, et seulement s il n a pas deja la classe `gopen`.
  await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    const grp = b && b.closest(".side-grp");
    if (!grp || grp.classList.contains("gopen")) return;
    const h = grp.querySelector(".side-grp-h");
    if (h) h.click();
  }, vue);
  // Et on attend que l entree ait une SURFACE : un groupe replie garde son
  // bouton dans le DOM, et un `click()` programmatique traverserait un
  // `display:none` — on jouerait un geste qu aucune main ne peut jouer.
  const sichtbar = await bis(page, (v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    if (!b) return { da: false, flaeche: false };
    const r = b.getBoundingClientRect();
    return { da: true, flaeche: r.width > 0 && r.height > 0 };
  }, vue, (x) => x.da && x.flaeche, 10);
  if (!sichtbar.ok) {
    return { ok: false,
      grund: `l entree data-view="${vue}" n a aucune surface a l ecran en 10 s (son groupe reste replie : lu ${JSON.stringify(sichtbar.lu)})` };
  }
  const clic = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    // Un element hors ecran reste « clique » sans rien produire : on mesure sa
    // surface APRES le defilement, comme partout ailleurs dans ce fichier.
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return false;
    b.click(); return true;
  }, vue);
  if (!clic) return { ok: false, grund: `l entree data-view="${vue}" est introuvable ou sans surface au moment du clic` };
  const r = await bis(page, (v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { on: !!(b && b.classList.contains("on")) };
  }, vue, (x) => x.on, 25);
  return { ok: r.ok, wie: "data-view",
    grund: r.ok ? undefined : `l entree « ${eintrag} » (data-view="${vue}") ne devient pas active en 25 s` };
}

/** L ecran Stammdaten, prêt : sa table des Mitarbeiter est rendue. */
async function zumStamm(page, o) {
  const nav = await zurAnsicht(page, o, "stamm", "VERWALTUNG", "Stammdaten");
  if (!nav.ok) return nav;
  const pret = await bis(page, () => ({ tabelle: !!document.querySelector("table.stamm-mitarbeiter") }), null, (x) => x.tabelle, 25);
  return pret.ok ? { ok: true, wie: nav.wie }
    : { ok: false, grund: "l ecran Stammdaten est actif mais aucune « table.stamm-mitarbeiter » n est rendue en 25 s" };
}

// ============================================================
//  LE REGIME DOCUMENTAIRE EN VIGUEUR — LU AVANT D ARMER QUOI QUE CE SOIT.
//
//  Pourquoi un geste du REGISTRE a besoin de ce reglage de STAMMDATEN : parce
//  qu une case « Pflicht » ne coute rien sous un regime, et ferme la maison
//  entiere sous l autre.
//   · `istVoraussetzung(typ)` rend true pour TOUT type `pflicht`, quelle que
//     soit la fonction exercee (grep « if (typ.pflicht) return true » dans
//     src/modules/verwaltung/logic.js) ;
//   · sous le regime STRICT seulement, `maPlanbar` pousse un motif `fehlt`
//     pour chaque homme qui n a AUCUN exemplaire de ce type (grep
//     « if (dokumentRegel(einstellungen) === "auch_fehlend") » dans le meme
//     fichier) — et personne ne possede notre type d essai.
//  Armer Pflicht sur un type d essai sous le regime strict rend donc les
//  quinze hommes du monde VT2609 « nicht planbar » pendant toute la fenetre
//  de la bascule (800 ms au mieux, jusqu a 25 s par sens, et la file du
//  magasin court une a trois minutes sous le balayage), pendant que sept
//  autres profils mesurent justement la planification et la liberation de
//  paie. C est un objet TROUVE qu on abime, meme brievement.
//
//  LE REGIME SE LIT PAR LA STRUCTURE, JAMAIS PAR UN MOT. Le meme ecran porte
//  bien une phrase qui dit le regime (grep « regel === "auch_fehlend" » dans
//  VerwaltungBereich.jsx), mais elle passe par tt() dans les six langues. On
//  lit donc les RADIOS de Stammdaten : leur ordre vient du magasin, pas de la
//  langue (grep « export const DOKUMENT_REGELN » dans
//  src/modules/verwaltung/logic.js rend ["nur_abgelaufen","auch_fehlend"]),
//  donc l index 1 coche EST le regime strict.
//
//  Et quand la section n est pas rendue — le droit dedie darfDokumentRegel
//  (grep « DOKUMENTREGEL_ROLLEN » dans src/lib/roles.js) — on ne DEVINE pas :
//  « je n ai pas pu lire » n autorise pas a armer.
// ============================================================
async function sperrregelLesen(page, o) {
  const nav = await zumStamm(page, o);
  if (!nav.ok) return { bekannt: false, grund: `l ecran Stammdaten n est pas atteint : ${nav.grund}` };
  const r = await bis(page, () => {
    const radios = [...document.querySelectorAll('input[type=radio][name="dokregel"]')];
    return { anzahl: radios.length, gewaehlt: radios.findIndex((x) => x.checked) };
  }, null, (x) => x.anzahl >= 2 && x.gewaehlt >= 0, 20);
  if (!r.ok) {
    return { bekannt: false, lu: r.lu,
      grund: 'la section « NACHWEISE — SPERRREGEL FÜR DIE PLANUNG » ne rend pas ses deux radios coches en 20 s (input[type=radio][name="dokregel"]) : le droit dedie darfDokumentRegel refuse ce profil, ou l ecran ne dit pas le regime en vigueur' };
  }
  return { bekannt: true, index: r.lu.gewaehlt,
    // DOKUMENT_REGELN = ["nur_abgelaufen", "auch_fehlend"] : l index 1 est le strict.
    streng: r.lu.gewaehlt === 1, anzahl: r.lu.anzahl };
}

/** L ecran « Dokumente & Scheine », prêt : le registre des Dokumenttypen OU
 *  l Unterlagenkasten est rendu (le registre peut etre vide). */
async function zuDokumente(page, o) {
  const nav = await zurAnsicht(page, o, "dokumente", "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
  if (!nav.ok) return nav;
  const pret = await bis(page, () => ({
    register: !!document.querySelector('[data-testid^="dokumenttyp-stufen-"]'),
    kasten: !!document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text"),
    skelett: !!document.querySelector(".vw-skel"),
  }), null, (x) => !x.skelett && (x.register || x.kasten), 30);
  return pret.ok ? { ok: true, wie: nav.wie }
    : { ok: false, grund: `l ecran « Dokumente & Scheine » est actif mais ni le registre ni l Unterlagenkasten ne sont rendus en 30 s (lu : ${JSON.stringify(pret.lu)})` };
}

// ============================================================
//  LA BOITE DE LA MAISON (Bestaetigen.jsx) — un geste arrete sur une
//  question ne rend ni erreur ni compte (10e forme du faux vert). On la
//  REMPLIT, on la CONFIRME, et on verifie qu elle s est REFERMEE.
//
//  Le mot a retaper (« LÖSCHEN ») passe par tt() : on ne l ecrit donc pas en
//  dur, on le LIT dans le champ, dont le placeholder EST le mot demande
//  (Bestaetigen.jsx:124). Le motif obligatoire, lui, va dans son propre bloc.
//
//  DEUX CHAMPS PORTENT LA MEME CLASSE, ET LES CONFONDRE ECRIT DE TRAVERS.
//  Bestaetigen.jsx rend, dans CET ordre, deux `.frage-blk` :
//    ① le MOTIF (`eingabe`) — `textarea.inp.frage-voll` quand
//      `eingabe.mehrzeilig`, sinon `input.inp.frage-voll` (l.104-112) ;
//    ② le MOT a retaper (`wort`) — toujours un `input.inp.frage-voll`, et le
//      SEUL a porter `autocapitalize="characters"` (l.120-124).
//  Le tri d hier prenait « le seul champ a placeholder non vide » pour le mot.
//  Or le motif porte AUSSI un placeholder des que l appelant passe
//  `eingabe.platzhalter` (l.107 et l.111) : sur une telle boite la recette
//  aurait recopie le placeholder du motif DANS le motif, et pousse le motif
//  dans le champ du mot — le bouton serait reste ferme, et le geste aurait
//  accuse l app. Le tri se fait donc sur la STRUCTURE, qui ne depend d aucune
//  des six langues de la maison : `autocapitalize` pour le mot, l ordre du
//  DOM (le motif vient toujours avant) pour le motif.
//
//  ET LE MOTIF N EST PAS UN REMPLISSAGE, C EST UNE TRACE. Depuis que tout
//  geste destructeur exige un Grund, ce que nous ecrivons la se relit dans le
//  Verlauf et sur les cartes : on y met la marque du lot, l ANCRE du geste et
//  le jour joue, pour qu au tour suivant une recette RECONNAISSE son propre
//  geste au lieu d en poser un second (c est l idempotence que ces lots
//  viennent de recevoir, payee ici par un champ qu il fallait remplir de
//  toute facon).
//
//  ON NE CONTOURNE JAMAIS LE CHAMP. Si le bouton reste ferme APRES que tout
//  ce que la boite demande a ete rempli, c est un FAIT : on le dit, en nommant
//  le champ reste vide et le titre du bouton ferme. Aucun clic n est force sur
//  un bouton `disabled`, et la porte du magasin n est jamais appelee
//  par-dessus l ecran.
// ============================================================
const BE_MARKE = "BE2609 · verwaltung-1";
const BE_TAG = "07.10.2026";
/** Le texte que la recette laisse dans tout champ « Grund (Pflicht) » :
 *  marque du lot · ancre du geste · jour joue · ce qui est fait. */
const beGrund = (anker, was) =>
  `${BE_MARKE} · ${anker || "ohne Anker"} · ${BE_TAG} · ${was || "Pflichtfeld der Bestaetigung"}`;

async function frageBeantworten(page, { grund = "", anker = null, was = null } = {}) {
  const text = nn(grund) || beGrund(anker, was);
  const da = await bis(page, () => ({ offen: !!document.querySelector(".modal.frage-box") }), null, (x) => x.offen, 8);
  if (!da.ok) return { ok: false, grund: "aucune boite « .modal.frage-box » ne s est ouverte en 8 s" };
  const gelesen = await page.evaluate((g) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    //  Le poseur de valeur, RECOPIE (aucun `eval` dans la page) : ces champs
    //  sont CONTROLES par React — poser `.value` ne reveille pas leur
    //  `onChange`, donc ni `freitext` ni `wortEingabe` ne bougeraient et le
    //  bouton resterait ferme sur une boite pourtant remplie a l ecran.
    const setze = (el, wert) => {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const m = document.querySelector(".modal.frage-box");
    if (!m) return { da: false };
    // Les deux champs possibles, dans l ordre du DOM. `.frage-voll` exclut
    // deja l input du SECRET (`.frage-geheim .inp`, en lecture seule).
    const alle = [...m.querySelectorAll("textarea.frage-voll, input.frage-voll")];
    const istWort = (e) => e.tagName === "INPUT"
      && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    let wortFeld = alle.find(istWort) || null;
    // Repli, si l attribut venait a quitter le composant : le bloc du mot est
    // TOUJOURS le dernier des deux, et son placeholder EST le mot demande.
    if (!wortFeld && alle.length > 1) {
      const letzte = alle[alle.length - 1];
      if (letzte.tagName === "INPUT" && n(letzte.placeholder)) wortFeld = letzte;
    }
    const grundFeld = alle.find((e) => e !== wortFeld) || null;
    // Le motif d abord : c est lui qui vient en premier a l ecran.
    if (grundFeld) setze(grundFeld, g);
    if (wortFeld) setze(wortFeld, n(wortFeld.placeholder));
    return {
      da: true,
      titel: n((m.querySelector(".modal-h b") || {}).innerText),
      text: n((m.querySelector(".frage-t") || {}).innerText),
      details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 400),
      wort: wortFeld ? n(wortFeld.placeholder) : null,
      grundFeld: !!grundFeld,
      grund_art: grundFeld ? grundFeld.tagName.toLowerCase() : null,
      grund_gesetzt: grundFeld ? g : null,
      knopf: n((m.querySelector(".m-actions .btn-prim") || {}).innerText),
    };
  }, text);
  if (!gelesen.da) return { ok: false, grund: "la boite s est refermee avant d etre remplie" };
  await warten(350);   // React rouvre le bouton apres la saisie du mot / du motif
  const clic = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal.frage-box");
    if (!m) return { ok: false, grund: "la boite s est refermee avant que son bouton principal ait ete clique" };
    const b = m.querySelector(".m-actions .btn-prim");
    if (!b) return { ok: false, grund: "la boite n a pas de bouton principal (.m-actions .btn-prim)" };
    if (b.disabled || b.getAttribute("aria-disabled") === "true") {
      // ON NE FORCE RIEN. On dit CE QUI MANQUE, champ par champ : le titre du
      // bouton ferme nomme une cause (Bestaetigen.jsx:146-149), mais c est la
      // valeur relue dans le champ qui prouve laquelle.
      const alle = [...m.querySelectorAll("textarea.frage-voll, input.frage-voll")];
      const istWort = (e) => e.tagName === "INPUT"
        && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      let wortFeld = alle.find(istWort) || null;
      if (!wortFeld && alle.length > 1) {
        const letzte = alle[alle.length - 1];
        if (letzte.tagName === "INPUT" && n(letzte.placeholder)) wortFeld = letzte;
      }
      const grundFeld = alle.find((e) => e !== wortFeld) || null;
      const fehlt = [];
      if (grundFeld && !n(grundFeld.value)) {
        fehlt.push(`le champ du MOTIF (${grundFeld.tagName.toLowerCase()}.frage-voll, aria-label « ${n(grundFeld.getAttribute("aria-label"))} ») est reste VIDE apres la saisie`);
      }
      if (wortFeld && n(wortFeld.value).toUpperCase() !== n(wortFeld.placeholder).toUpperCase()) {
        fehlt.push(`le champ du MOT (input.frage-voll[autocapitalize=characters]) porte « ${n(wortFeld.value)} » au lieu du mot demande « ${n(wortFeld.placeholder)} »`);
      }
      if (!alle.length) fehlt.push("la boite n offre AUCUN champ a remplir : le bouton est ferme pour une autre raison que la saisie");
      return { ok: false, grund: `le bouton de la boite reste ferme — titre « ${n(b.title)} » · ${fehlt.length ? fehlt.join(" · ") : "tout ce que la boite demande est pourtant rempli et relu a l ecran"}` };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton de la boite n a aucune surface a l ecran" };
    b.click();
    return { ok: true, label: n(b.innerText) };
  });
  if (!clic.ok) return { ok: false, gelesen, grund: clic.grund };
  const weg = await bis(page, () => ({ offen: !!document.querySelector(".modal.frage-box") }), null, (x) => !x.offen, 12);
  return { ok: weg.ok, gelesen, bouton: clic.label,
    grund: weg.ok ? undefined : "la boite ne s est pas refermee apres le clic sur son bouton principal" };
}

/** LIRE la boite SANS y toucher — la passe qui vient avant toute reponse.
 *
 *  Pourquoi elle existe : `frageBeantworten` clique le bouton principal quoi
 *  qu il arrive. Sur une boite d INFORMATION (« Dokumenttyp noch in Gebrauch »
 *  — VerwaltungBereich.jsx:432-439 : aucun `eingabe`, okLabel « Verstanden »),
 *  il ne trouve ni textarea ni input, clique « Verstanden » qui est toujours
 *  actif, voit la boite se refermer et rend **ok:true**. La branche qui devait
 *  reconnaitre l information etait donc INATTEIGNABLE, et le geste accusait
 *  l app de ne demander aucun motif alors qu elle refusait, en clair et avant
 *  la question, exactement comme la fiche le decrit. On regarde d abord. */
async function frageLesen(page, sekunden = 8) {
  const da = await bis(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal.frage-box");
    if (!m) return { offen: false };
    // Le MEME tri structurel que `frageBeantworten` (voir le pave ci-dessus) :
    // le champ du mot est le seul `input` a `autocapitalize="characters"`, le
    // motif est l autre champ — textarea ou input, toujours rendu avant lui.
    const alle = [...m.querySelectorAll("textarea.frage-voll, input.frage-voll")];
    const istWort = (e) => e.tagName === "INPUT"
      && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    let wortFeld = alle.find(istWort) || null;
    if (!wortFeld && alle.length > 1) {
      const letzte = alle[alle.length - 1];
      if (letzte.tagName === "INPUT" && n(letzte.placeholder)) wortFeld = letzte;
    }
    const grundFeld = alle.find((e) => e !== wortFeld) || null;
    return {
      offen: true,
      titel: n((m.querySelector(".modal-h b") || {}).innerText),
      text: n((m.querySelector(".frage-t") || {}).innerText),
      details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 400),
      // `gefahr:true` se voit a l ICONE de la boite : Bestaetigen.jsx:74-75
      // rend « 🗑 » quand la question est dangereuse, « ? » sinon. C est un
      // caractere, pas un libelle : aucune des six langues ne le traduit.
      gefahr: n((m.querySelector(".antrag-ic") || {}).textContent) === "🗑",
      wort: wortFeld ? n(wortFeld.placeholder) : null,
      grundFeld: !!grundFeld,
      grund_art: grundFeld ? grundFeld.tagName.toLowerCase() : null,
      knopf: n((m.querySelector(".m-actions .btn-prim") || {}).innerText),
    };
  }, null, (x) => x.offen, sekunden);
  return da.ok ? { ok: true, gelesen: da.lu }
    : { ok: false, grund: `aucune boite « .modal.frage-box » ne s est ouverte en ${sekunden} s` };
}

/** Refermer une boite d INFORMATION (un seul sens : « Verstanden »). */
const frageSchliessen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
  if (b && !b.disabled) { b.click(); return true; }
  const x = document.querySelector(".modal.frage-box .m-x");
  if (x) { x.click(); return true; }
  return false;
});

/** DIRE NON A UNE QUESTION — et ne JAMAIS toucher son bouton principal.
 *
 *  `frageSchliessen` clique `.btn-prim` : sur une boite d information c est
 *  « Verstanden », mais sur une VRAIE question ce serait « oui ». Ici on veut
 *  l inverse : ouvrir la question pour la LIRE, puis la refuser. Le chemin du
 *  non est triple, et le troisieme ne depend d aucun bouton :
 *   ① « Abbrechen » (.m-actions .btn-ghost, Bestaetigen.jsx:130) ;
 *   ② la croix (.m-x, Bestaetigen.jsx:77) ;
 *   ③ la touche Echap, que la boite ecoute (Bestaetigen.jsx:57).
 *  Les trois passent par `onAbbrechen` → `aufloesen(false)` (FrageHost.jsx:47)
 *  → `frage()` rend `false` (frage.js:66, sans `eingabe`) → l appelant sort
 *  sur son « if (!await frage(…)) return; » AVANT toute ecriture. */
async function frageAbbrechen(page) {
  const wie = await page.evaluate(() => {
    const m = document.querySelector(".modal.frage-box");
    if (!m) return "deja fermee";
    const nein = m.querySelector(".m-actions .btn-ghost");
    if (nein && !nein.disabled) { nein.click(); return "Abbrechen"; }
    const x = m.querySelector(".m-x");
    if (x) { x.click(); return "croix"; }
    return null;
  });
  let zu = await bis(page, () => ({ offen: !!document.querySelector(".modal.frage-box") }), null, (x) => !x.offen, 8);
  if (!zu.ok) {
    // ③ Echap : la boite l ecoute sur window, aucun bouton n est requis.
    await page.keyboard.press("Escape").catch(() => {});
    zu = await bis(page, () => ({ offen: !!document.querySelector(".modal.frage-box") }), null, (x) => !x.offen, 8);
    return { ok: zu.ok, wie: zu.ok ? "Echap" : (wie || "aucun chemin") };
  }
  return { ok: true, wie: wie || "deja fermee" };
}

/** DESARMER — refermer TOUTE question ouverte, et par le seul chemin du NON.
 *
 *  Pourquoi une BOUCLE : `FrageHost` ne rend que `liste[0]` (grep
 *  « const aktuelle = liste[0] » dans src/components/FrageHost.jsx). Une
 *  seconde question mise en file derriere la premiere n apparait donc qu une
 *  fois celle-ci fermee — et elle est, elle aussi, une detente armee.
 *
 *  Pourquoi c est VITAL ici : `frageBeantworten` clique `.m-actions .btn-prim`
 *  quoi qu il arrive. Une question laissee ouverte par un geste est donc
 *  CONFIRMEE par le geste suivant du lot. Sur la Sperrregel, ce bouton ecrit
 *  le regime de toute la maison. */
async function fragenRaeumen(page, max = 5) {
  const wege = [];
  // « JE N AI PAS PU REGARDER » N EST PAS « IL N Y A PAS DE BOITE ».
  //  Le repli d hier etait `.catch(() => false)` : un contexte detruit (une
  //  navigation, une page gelee) rendait « aucune boite ouverte », donc
  //  `{ok:true}` — un desarmement declare REUSSI sans que personne ait
  //  regarde, sur une maison peut-etre encore armee. C est un faux vert sur
  //  la remise en etat elle-meme. On distingue donc trois etats, et
  //  l illisible ne vaut jamais le calme.
  const schauen = async () => {
    try { return await page.evaluate(() => !!document.querySelector(".modal.frage-box")) ? "offen" : "zu"; }
    catch (e) { return { blind: String((e && e.message) || e).slice(0, 140) }; }
  };
  for (let i = 0; i < max; i += 1) {
    const etat = await schauen();
    if (etat && etat.blind) {
      return { ok: false, geschlossen: wege.length, wege, blind: etat.blind,
        warum: "l ecran n a pas pu etre relu (contexte detruit ou page gelee) : on ne declare pas une maison desarmee sans l avoir vue" };
    }
    if (etat === "zu") return { ok: true, geschlossen: wege.length, wege };
    const zu = await frageAbbrechen(page);
    wege.push(zu.wie);
    if (!zu.ok) return { ok: false, geschlossen: wege.length - 1, wege, letzter: zu.wie };
  }
  const letzterBlick = await schauen();
  if (letzterBlick && letzterBlick.blind) {
    return { ok: false, geschlossen: wege.length, wege, erschoepft: true, blind: letzterBlick.blind,
      warum: "l ecran n a pas pu etre relu au dernier tour du desarmement" };
  }
  return { ok: letzterBlick === "zu", geschlossen: wege.length, wege, erschoepft: true };
}

// ============================================================
//  24.09.2026 — LA SPERRREGEL DANS LA SEQUENCE FINALE : aller, relire,
//  retour, relire. Ne se joue QUE sous JOSAN_V10_SCHLUSSSEQUENZ=spielen,
//  c est-a-dire apres une sauvegarde relue et avant sa restauration, quand
//  aucun autre lot ne mesure (voir le geste « verwaltung-sperrregel »).
// ============================================================

/** Le radar « WER IST NICHT PLANBAR » (Dokumente & Scheine, section 🚫) :
 *  les NOMS qu il porte, tries. C est l effet que la fiche donne au regime. */
async function nichtPlanbarLesen(page, o) {
  const nav = await zuDokumente(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const r = await bis(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚫");
    if (!sec) return null;
    return { leer: !!sec.querySelector(".empty.vw-leer"),
      namen: [...sec.querySelectorAll(".kf-liste .kf-item")]
        .map((it) => n((it.querySelector(".kf-item-t") || {}).textContent).replace(/^👤\s*/, "")).sort() };
  }, null, (x) => !!x, 45);
  return r.ok ? { ok: true, ...r.lu } : { ok: false, grund: "la section 🚫 « WER IST NICHT PLANBAR » ne se rend pas en 45 s" };
}

/** LE JOURNAL FILTRE DE LA VERWALTUNG, sur Stammdaten (meme ecran, meme
 *  composant que le geste « verwaltung-eigener-verlauf » : la condition est
 *  view==="stamm" && !allow.includes("verlauf") && EIGENE_VERLAUF_DOMAENEN[drole],
 *  src/legacy/App.jsx:3513-3514). De chaque entree on ne garde que DEUX
 *  choses : son empreinte (pour reconnaitre celles que NOTRE geste vient
 *  d ecrire) et son couple « avant → apres » (.vlf-wandel,
 *  VerlaufView.jsx:561).
 *
 *  AUCUN LIBELLE N EST LU ICI, ET C EST VOULU : `aktionLabel` passe par
 *  tt() (k1676 : tout code d action porte ses cinq langues), donc
 *  « Dokumentregel geandert » n est pas le meme mot sur un poste laisse en
 *  francais. Le MIROIR de deux couples, lui, ne depend d aucune langue. */
async function eigenerVerlaufLesen(page, o) {
  const nav = await zumStamm(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  // VerlaufView est chargee paresseusement : elle passe par son squelette.
  const da = await bis(page, () => ({
    liste: !!document.querySelector(".vlf-liste"),
    zaehler: !!document.querySelector(".vlf-zahl"),
    skelett: !!document.querySelector(".vlf-skel"),
  }), null, (x) => !x.skelett && x.liste, 45);
  if (!da.ok) {
    return { ok: false, lu: da.lu,
      grund: "le journal filtre de Stammdaten ne rend pas sa liste (.vlf-liste) en 45 s"
        + ` · lu : ${JSON.stringify(da.lu)}` };
  }
  const eintraege = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".vlf-liste .vlf-e")].map((e) => ({
      abdruck: n(e.innerText).slice(0, 240),
      wandel: n((e.querySelector(".vlf-wandel") || {}).textContent),
    }));
  });
  return { ok: true, anzahl: eintraege.length, eintraege };
}

/** « X → Y » d une ligne de Verlauf, coupe en deux. `null` quand la ligne
 *  ne porte pas de changement, ou quand les deux cotes sont egaux. */
const wandelPaar = (w) => {
  const t = String(w || "").split(/\s*(?:→|->)\s*/).map((x) => nn(x));
  return t.length === 2 && t[0] && t[1] && t[0] !== t[1] ? { von: t[0], nach: t[1] } : null;
};

/** UN SENS DE LA BASCULE : le radio `i`, la question LUE (son texte doit etre
 *  celui du regime vise, compare sans la casse — voir l en-tete), OUI, puis le
 *  radio coche relu. Rend { ok, frage, antwort, grund }. */
async function sperrregelSetzen(page, o, avant, i) {
  const nav = await zumStamm(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const marke = await toastWache(page);
  const klick = await page.evaluate((k) => {
    const r = [...document.querySelectorAll('input[type=radio][name="dokregel"]')][k];
    if (!r || r.disabled) return false;
    r.scrollIntoView({ block: "center", behavior: "instant" });
    const b = r.getBoundingClientRect();
    if (!(b.width > 0 && b.height > 0)) return false;
    r.click(); return true;
  }, i);
  if (!klick) return { ok: false, grund: `le radio « ${avant.labels[i]} » n a pas de surface ou est desactive` };
  const box = await frageLesen(page, 12);
  if (!box.ok) return { ok: false, grund: `aucune question « Sperrregel für die Planung ändern? » apres le clic sur « ${avant.labels[i]} » : ${box.grund}` };
  const gleich = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim().toUpperCase().replace(/[İı]/g, "I");
  if (box.gelesen.text && gleich(box.gelesen.text) !== gleich(avant.labels[i])) {
    await frageAbbrechen(page);
    return { ok: false, frage: box.gelesen,
      grund: `la boite ouverte ne porte pas le regime « ${avant.labels[i]} » mais « ${box.gelesen.text} » : on n y repond pas OUI (NON donne)` };
  }
  // ============================================================
  //  LA FICHE DEMANDE `gefahr:true` AU PASSAGE AU STRICT, ET RIEN D AUTRE.
  //  App.jsx:12725 ecrit `gefahr:r==="auch_fehlend"` ; Bestaetigen.jsx:74-75
  //  le rend par l icone « 🗑 » (sinon « ? »). On juge donc sur un
  //  CARACTERE, qu aucune des six langues ne traduit, jamais sur le texte.
  //  DOKUMENT_REGELN = ["nur_abgelaufen","auch_fehlend"] : l index 1 est le
  //  strict. Une boite qui se trompe de couleur ne se confirme PAS : on
  //  annule, et rien n est ecrit.
  // ============================================================
  const sollGefahr = i === 1;
  if (box.gelesen.gefahr !== sollGefahr) {
    await frageAbbrechen(page);
    return { ok: false, frage: box.gelesen,
      grund: `la question du regime « ${avant.labels[i]} » ${sollGefahr ? "NE porte PAS" : "porte"} la marque du danger`
        + ` (icone « ${sollGefahr ? "🗑" : "?"} » attendue, « ${box.gelesen.gefahr ? "🗑" : "?"} » lue) : `
        + (sollGefahr
          ? "le passage au regime strict ferme la planification de tout dossier incomplet et doit le dire"
          : "le retour au regime standard n ouvre aucun risque et ne doit pas se peindre en rouge")
        + ". NON donne, rien n est ecrit" };
  }
  if (!box.gelesen.details) {
    await frageAbbrechen(page);
    return { ok: false, frage: box.gelesen,
      grund: `la question du regime « ${avant.labels[i]} » n a AUCUN detail (.frage-det vide) : la fiche exige que chaque regime dise ce qu il bloque. NON donne, rien n est ecrit` };
  }
  const ja = await frageBeantworten(page, { anker: "verwaltung-sperrregel", was: `SEQUENCE FINALE · Regel ${avant.labels[i]}` });
  if (!ja.ok) return { ok: false, frage: box.gelesen, grund: `la question n a pas pu etre confirmee : ${ja.grund}` };
  const gesetzt = await bis(page, () => {
    const radios = [...document.querySelectorAll('input[type=radio][name="dokregel"]')];
    return { gewaehlt: radios.findIndex((r) => r.checked) };
  }, null, (x) => x.gewaehlt === i, 90);
  // LE TOAST EST LA SEULE PAROLE DE L ECRAN SUR LES CLOCHES (fiche, temps 4) :
  // App.jsx:12733 ne le sonne QUE quand des hommes deviennent bloques, et la
  // porte envoie UNE cloche par homme avant de rendre la main. Du cote strict
  // on lui laisse donc le temps de la file ; de l autre, un coup d oeil suffit
  // (il n y a rien a annoncer). `bisToast` rend des le premier toast venu :
  // l attente longue ne coute rien quand la porte parle tout de suite.
  const antwort = await antwortAbwarten(page, marke,
    sollGefahr ? { sekunden: 90, nachlauf: 20 } : { sekunden: 6, nachlauf: 0 });
  if (!gesetzt.ok) return { ok: false, frage: box.gelesen, antwort: antwort.toasts,
    grund: antwort.refus ? `la porte refuse : « ${antwort.refus} »` : `le radio « ${avant.labels[i]} » n est pas relu coche 90 s apres le OUI` };
  return { ok: true, frage: box.gelesen, antwort: antwort.toasts, antwort_lage: antwort };
}

/** L ALLER-RETOUR ENTIER, ET LES CINQ TEMPS DE LA FICHE, CHACUN RELU.
 *
 *   ① LE REGIME : le radio relu coche apres chaque OUI (sperrregelSetzen).
 *   ② LA QUESTION : son texte, son DETAIL, et sa DANGEROSITE — strict rouge,
 *     standard non (juge sur l icone, dans sperrregelSetzen).
 *   ③ L EFFET : le radar « WER IST NICHT PLANBAR ». Le regime strict doit en
 *     porter STRICTEMENT PLUS, et les memes noms plus d autres. SANS CELA ON
 *     NE REND PAS DE VERT : « le radar est le meme avant et apres » serait
 *     vrai d un radio clique deux fois sur un monde ou personne ne distingue
 *     les deux regimes — le faux vert du « critere vrai AVANT le geste »
 *     nomme en tete de ce fichier.
 *   ④ LES CLOCHES : la Verwaltung ne peut pas ouvrir la boite d un
 *     Mitarbeiter. Le seul temoin que SON ecran en donne est le toast
 *     « N Mitarbeiter neu gesperrt » (src/legacy/App.jsx:12733), que la porte
 *     sonne avec `res.neuGesperrt.length` — c est-a-dire le nombre exact de
 *     cloches parties. On exige donc que ce NOMBRE soit celui des noms que le
 *     radar vient de gagner. Que la boite se VIDE au retour est prouve au
 *     banc (src/modules/verwaltung/__tests__/agenten-be-sperrregel-die-glocke-
 *     nicht-planbar-kannte-keinen-rueckweg.test.js), pas ici.
 *   ⑤ LA TRACE : le journal filtre de Stammdaten gagne DEUX entrees, et
 *     leurs « avant → apres » sont miroir l un de l autre. Aucun libelle
 *     n est compare (voir `eigenerVerlaufLesen`).
 *
 *  ET LE MONDE EST RENDU : le regime d origine, et le radar mot pour mot. */
async function sperrregelHinUndZurueck(page, o, avant) {
  const start = avant.gewaehlt;
  const ziel = start === 0 ? 1 : 0;
  const STRENG = 1;                    // DOKUMENT_REGELN[1] = "auch_fehlend"
  // ============================================================
  //  LA RECETTE POSE SON PROPRE SUJET AVANT DE BASCULER.
  //
  //  Le regime strict ne se distingue du standard que par un homme a qui il
  //  MANQUE un Nachweis exige et jamais depose. Sans un tel homme, les deux
  //  regimes rendent le MEME radar : la bascule n aurait aucun effet
  //  relisible, et un vert ne prouverait rien. On ne va pas le chercher parmi
  //  les quinze hommes du monde VT2609 — c est la fiche d essai du lot
  //  (« BE-Probe Verwaltung », creee sans aucune piece au dossier) qui sert
  //  de sujet, et `probeMitarbeiterSicherstellen` est IDEMPOTENT : si elle est
  //  deja la, rien n est ecrit.
  // ============================================================
  const probe = await probeMitarbeiterSicherstellen(page, o);
  if (!probe.ok) {
    return { statut: "BLOCKED", lu: { ...avant, probe },
      grund: `RIEN N A ETE BASCULE : la fiche d essai qui distingue les deux regimes (un homme sans aucun Nachweis) n a pu etre ni retrouvee ni posee : ${probe.grund}. Sans elle, l aller-retour rendrait le meme radar sous les deux regimes et ne prouverait pas la fiche` };
  }
  // Une fiche qui vient de naitre doit avoir fini d etre ecrite avant qu on
  // lise le journal : sa propre ligne appartient a l ETAT DE DEPART, pas aux
  // deux lignes que la bascule va y ajouter.
  if (probe.neu) await schreibungenAbwarten(page, 240);
  const journalVorher = await eigenerVerlaufLesen(page, o);
  const radarVorher = await nichtPlanbarLesen(page, o);
  const hin = await sperrregelSetzen(page, o, avant, ziel);
  if (!hin.ok) return { statut: "FAIL", lu: { ...avant, verlauf_vorher: journalVorher.anzahl, radar_vorher: radarVorher, hin },
    grund: `SEQUENCE FINALE, ALLER vers « ${avant.labels[ziel]} » : ${hin.grund}` };
  await schreibungenAbwarten(page, 240);
  const radarHin = await nichtPlanbarLesen(page, o);
  const zurueck = await sperrregelSetzen(page, o, avant, start);
  if (!zurueck.ok) return { statut: "FAIL", lu: { ...avant, radar_vorher: radarVorher, hin, radar_hin: radarHin, zurueck },
    grund: `SEQUENCE FINALE, RETOUR vers « ${avant.labels[start]} » : ${zurueck.grund}` };
  await schreibungenAbwarten(page, 240);
  const radarZurueck = await nichtPlanbarLesen(page, o);
  const journalNachher = await eigenerVerlaufLesen(page, o);

  // Le sens STRICT est celui qui bloque : c est lui qui sonne et qui allonge
  // le radar, quel que soit le regime dans lequel la maison a ete trouvee.
  const strengSeite = ziel === STRENG ? hin : zurueck;
  const lockerSeite = ziel === STRENG ? zurueck : hin;
  const strengRadar = ziel === STRENG ? radarHin : radarVorher;
  const lockerRadar = ziel === STRENG ? radarVorher : radarHin;
  const radarOk = radarVorher.ok && radarHin.ok && radarZurueck.ok;
  const neueGesperrte = radarOk
    ? (strengRadar.namen || []).filter((x) => !(lockerRadar.namen || []).includes(x)) : [];
  const befreite = radarOk
    ? (lockerRadar.namen || []).filter((x) => !(strengRadar.namen || []).includes(x)) : [];
  const toastTreffer = (strengSeite.antwort || [])
    .map((t) => /^\s*(\d+)\b/.exec(String((t && t.text) || ""))).find(Boolean) || null;
  const toastZahl = toastTreffer ? Number(toastTreffer[1]) : null;

  const journalOk = journalVorher.ok && journalNachher.ok;
  const alteAbdruecke = new Set((journalVorher.eintraege || []).map((e) => e.abdruck));
  const journalNeu = journalOk
    ? (journalNachher.eintraege || []).filter((e) => !alteAbdruecke.has(e.abdruck)) : [];
  const paare = journalNeu.map((e) => wandelPaar(e.wandel)).filter(Boolean);
  const spiegel = paare.find((a) => paare.some((b) => b !== a && b.von === a.nach && b.nach === a.von)) || null;

  const lu = {
    regimes: avant.labels, regime_vorher: avant.labels[start], regime_hin: avant.labels[ziel],
    regime_streng: avant.labels[STRENG], probe,
    hin: { frage: hin.frage, antwort: hin.antwort }, zurueck: { frage: zurueck.frage, antwort: zurueck.antwort },
    gefahr: { streng: !!(strengSeite.frage && strengSeite.frage.gefahr),
      locker: !!(lockerSeite.frage && lockerSeite.frage.gefahr) },
    details: { streng: strengSeite.frage && strengSeite.frage.details,
      locker: lockerSeite.frage && lockerSeite.frage.details },
    radar: { vorher: radarVorher, hin: radarHin, zurueck: radarZurueck },
    neu_gesperrt: { namen: neueGesperrte, toast: toastZahl },
    verlauf: { vorher: journalVorher.anzahl != null ? journalVorher.anzahl : null,
      nachher: journalNachher.anzahl != null ? journalNachher.anzahl : null,
      neue: journalNeu.map((e) => e.wandel).slice(0, 8), spiegel },
    rest: "ce que ce geste laisse derriere lui : les DEUX lignes « dokumentregel_geaendert » du Verlauf (une trace ne se retire jamais) et, du sens strict, une cloche « nicht_planbar » par homme nouvellement bloque. Depuis la sortie §11.1 de dokumentRegelSetzen, le sens qui LIBERE reprend lui-meme les cloches devenues fausses ; la boite du Mitarbeiter n etant pas lisible sous le compte verwaltung (EIGENE_VERLAUF_DOMAENEN.verwaltung = verwaltung, antraege, dateien — le domaine notifications n y est pas), c est le banc agenten-be-sperrregel-die-glocke-nicht-planbar-kannte-keinen-rueckweg qui le prouve. Le reste part avec la restauration de la sauvegarde de la sequence finale (state:notifv2 et state:eventlog sont dans STATE_KEYS, app:stammdaten dans la photo).",
  };

  if (!radarOk) {
    return { statut: "BLOCKED", lu,
      grund: "le radar « WER IST NICHT PLANBAR » ne s est pas laisse lire aux trois temps "
        + `(avant : ${radarVorher.ok ? "lu" : radarVorher.grund} · apres l aller : ${radarHin.ok ? "lu" : radarHin.grund} · apres le retour : ${radarZurueck.ok ? "lu" : radarZurueck.grund}). `
        + "L EFFET du regime est la moitie de la fiche (« le radar de la Verwaltung s allonge immediatement ») : il ne se commente pas a cote d un vert. Le regime, lui, est relu par l appelant" };
  }
  if (!neueGesperrte.length && !befreite.length) {
    return { statut: "BLOCKED", lu,
      grund: `LA BASCULE N A RIEN CHANGE DE MESURABLE : sous les deux regimes le radar porte exactement les memes noms (${JSON.stringify(strengRadar.namen)}). `
        + "Le regime strict n ajoute un homme que s il lui manque un Nachweis EXIGE et jamais depose (src/modules/verwaltung/logic.js, la branche « if (dokumentRegel(einstellungen) === \"auch_fehlend\") ») ; dans ce monde, personne n est dans ce cas. "
        + "Un vert rendu ici ne prouverait qu un radio clique deux fois, pas la fonction de la fiche (« chaque Mitarbeiter nouvellement bloque recoit sa cloche »). "
        + "PRECONDITION NOMMEE : une fiche d essai sans aucune piece — celle que pose le geste « verwaltung-stamm-nouveau-mitarbeiter » du meme lot (« BE-Probe Verwaltung ») — doit exister AVANT ce geste" };
  }
  if (befreite.length) {
    return { statut: "FAIL", lu,
      grund: `le regime STRICT libere des hommes que le regime standard bloquait (${JSON.stringify(befreite)}) : « auch_fehlend » ne fait qu AJOUTER des motifs a ceux de « nur_abgelaufen » (logic.js, maPlanbar : la branche du regime strict ne fait que pousser dans « gruende »). Le radar se contredit d un regime a l autre` };
  }
  if (toastZahl === null) {
    return { statut: "FAIL", lu,
      grund: `le regime strict a ferme ${neueGesperrte.length} homme(s) de plus (${JSON.stringify(neueGesperrte)}) et l ecran n en a rien dit : aucun toast portant un nombre apres le OUI (releve : ${JSON.stringify((strengSeite.antwort || []).map((t) => t && t.text).slice(0, 5))}`
        + `${strengSeite.antwort_lage && strengSeite.antwort_lage.wache_fehlt ? " · la guette des toasts n etait pas armee dans la page : defaut d INSTRUMENT, pas de l app" : ""}). `
        + "La fiche promet « N Mitarbeiter neu gesperrt » (src/legacy/App.jsx:12733) et c est le SEUL temoin que l ecran de la Verwaltung donne des cloches parties aux hommes" };
  }
  if (toastZahl !== neueGesperrte.length) {
    return { statut: "FAIL", lu,
      grund: `l ecran annonce ${toastZahl} nouveau(x) bloque(s) — donc ${toastZahl} cloche(s) partie(s) — et le radar en gagne ${neueGesperrte.length} (${JSON.stringify(neueGesperrte)}) : le compte des cloches et l effet relu ne disent pas la meme chose` };
  }
  if (!journalOk) {
    return { statut: "BLOCKED", lu,
      grund: `le journal filtre de Stammdaten ne s est pas laisse lire aux deux temps (avant : ${journalVorher.ok ? "lu" : journalVorher.grund} · apres : ${journalNachher.ok ? "lu" : journalNachher.grund}). La TRACE est le cinquieme temps de la fiche : elle ne se suppose pas` };
  }
  if (!spiegel) {
    return { statut: "FAIL", lu,
      grund: `le journal filtre de Stammdaten ne porte pas les DEUX lignes du geste : ${journalNeu.length} entree(s) neuve(s) depuis le debut, et parmi elles aucune paire miroir « X → Y » / « Y → X » (couples lus : ${JSON.stringify(journalNeu.map((e) => e.wandel).slice(0, 6))}). La fiche exige une trace « dokumentregel_geaendert » a CHAQUE sens, avant et apres en toutes lettres` };
  }
  if (JSON.stringify(radarVorher.namen) !== JSON.stringify(radarZurueck.namen)) {
    return { statut: "FAIL", lu,
      grund: `SEQUENCE FINALE : le regime est revenu, mais le radar « WER IST NICHT PLANBAR » ne relit pas la liste d avant la bascule (${JSON.stringify(radarVorher.namen)} avant, ${JSON.stringify(radarZurueck.namen)} apres)` };
  }
  return { statut: "PASS", lu };
}

// ---------- lectures d ecran ----------

/** La table des Mitarbeiter de Stammdaten : une ligne = { name, urlaub, × }. */
const stammLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.stamm-mitarbeiter");
  if (!t) return null;
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
    const erstes = tr.querySelector("input.inp");
    return {
      name: n(tr.getAttribute("data-ma")),
      feldName: erstes ? n(erstes.value) : null,
      urlaub: n((tr.querySelector('input[type="number"]') || {}).value),
      hatX: !!tr.querySelector("button.edp-del"),
    };
  });
  const sec = t.closest("section.sec");
  const titel = sec && sec.querySelector(".sec-t");
  return { anzahl: zeilen.length, zeilen, titel: titel ? n(titel.innerText) : null,
    hatAdd: !!(sec && sec.querySelector("button.btn-addp")) };
});

/** Le registre des Dokumenttypen : ses lignes, sa corbeille, son « ＋ Typ ».
 *
 *  LE NOM D UNE LIGNE se lit sur la PREMIERE LIGNE de sa premiere cellule,
 *  pictogramme retire : la cellule porte aussi, en dessous, un
 *  « ⚙ Voraussetzung für 375 HIB » qu un `innerText` entier ramasserait. */
const registerLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // LA CORBEILLE VIT SOUS UN <details> FERME, ET innerText Y REND « ».
  //  C est la lecon du 17.09 : en Chrome, `innerText` d un noeud qui n est pas
  //  rendu vaut la chaine vide, tandis que `textContent` rend son vrai texte.
  //  Toutes les lignes du Papierkorb tombaient donc au `.filter(z => z.name)`
  //  qui suit, et le registre se lisait « corbeille vide » quelle qu en soit
  //  la garniture : notre propre type d essai, laisse la par un tour
  //  precedent, etait INVISIBLE — on en recreait un jumeau.
  //  Le repli ne s arme que quand innerText est vide : sur une ligne RENDUE il
  //  faut garder innerText, lui seul coupe la seconde ligne de la cellule
  //  (« ⚙ Voraussetzung für 375 HIB ») que textContent recollerait au nom.
  const nom = (tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const roh = tds[0] ? (String(tds[0].innerText || "") || String(tds[0].textContent || "")) : "";
    return n(roh.split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "");
  };
  // LA SECTION SE TROUVE PAR TROIS ANCRES DE STRUCTURE, JAMAIS PAR SON TITRE.
  //  Le repli d hier cherchait /DOKUMENTTYP/i dans le `.sec-t` — or ce titre
  //  passe par tt() (« DOKUMENTTYPEN — REGISTER » dans VerwaltungBereich.jsx)
  //  et sort en turc, en polonais ou en roumain selon le poste : le repli
  //  etait aveugle des que la langue changeait, et le BLOCKED « section
  //  introuvable » reposait alors sur un mot allemand. Les trois ancres
  //  ci-dessous n existent QUE dans cette section-la et ne se traduisent pas :
  //   ① une ligne au registre (`dokumenttyp-stufen-<id>`) ;
  //   ② le formulaire du registre ouvert (`dokumenttyp-warnstufen`) ;
  //   ③ une ligne de corbeille avec son retour (`dokumenttyp-zurueck-<id>`).
  //  Quand aucune ne repond, on rend `null` : l appelant dit alors « section
  //  introuvable » sans avoir a nommer une langue.
  const anker = document.querySelector('[data-testid^="dokumenttyp-stufen-"]')
    || document.querySelector("[data-testid=dokumenttyp-warnstufen]")
    || document.querySelector('[data-testid^="dokumenttyp-zurueck-"]');
  const sec = anker ? anker.closest("section.sec") : null;
  if (!sec) return null;
  // Meme repli que `nom` : sous le <details> ferme de la corbeille, innerText
  // est vide et textContent dit la verite.
  const txt = (el) => (el ? n(String(el.innerText || "") || String(el.textContent || "")) : null);
  const ligne = (tr) => {
    const stufenTd = tr.querySelector('[data-testid^="dokumenttyp-stufen-"]');
    const zurueck = tr.querySelector('[data-testid^="dokumenttyp-zurueck-"]');
    const pf = tr.querySelector("button[aria-pressed]");
    const tds = [...tr.querySelectorAll("td")];
    return {
      id: stufenTd ? String(stufenTd.getAttribute("data-testid")).replace("dokumenttyp-stufen-", "") : null,
      name: nom(tr),
      kategorie: txt(tr.querySelector(".kf-chip.grau")),
      stufen: stufenTd ? [...stufenTd.querySelectorAll(".kf-chip")].map((c) => txt(c)) : [],
      pflicht: pf ? pf.getAttribute("aria-pressed") === "true" : null,
      entfernt: tds[2] ? txt(tds[2]) : null,
      grund: tds[3] ? txt(tds[3]) : null,
      zurueckId: zurueck ? String(zurueck.getAttribute("data-testid")).replace("dokumenttyp-zurueck-", "") : null,
    };
  };
  const korbEl = sec.querySelector("details.vw-korb");
  const register = [...sec.querySelectorAll("table.tbl.vw-tbl")]
    .find((t) => !t.closest("details.vw-korb"));
  return {
    titel: n((sec.querySelector(".sec-t") || {}).innerText),
    hatPlusTyp: !!sec.querySelector(".sec-h button.btn-ghost"),
    formOffen: !!sec.querySelector(".kf-item.blau"),
    zeilen: register ? [...register.querySelectorAll("tbody tr")].map(ligne).filter((z) => z.name) : [],
    korbDa: !!korbEl,
    korb: korbEl ? [...korbEl.querySelectorAll("tbody tr")].map(ligne).filter((z) => z.name) : [],
  };
});

/** L Unterlagenkasten : le choix du Mitarbeiter, ses Funktionen, ses pieces.
 *
 *  LE PIEGE DES TROIS `.kf-liste`. Le dossier en porte trois : l ETAT PAR
 *  FONCTION (`[data-testid=funktions-lage]`, dont les cartes portent le meme
 *  `.kf-item-t`), les PIECES vivantes, et les pieces ARCHIVEES (dans un
 *  `<details class="vw-archiv">`). Compter « les .kf-item d une .kf-liste »
 *  melangerait les trois, et deux fonctions de terrain se liraient comme deux
 *  documents deposes. On ne garde que la liste du milieu. */
const kastenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
  if (!sel) return null;
  const sec = sel.closest("section.sec");
  const zeile = sec.querySelector(".sec-b .kf-item-z");
  const plusAkt = [...sec.querySelectorAll(".sec-b .kf-lt-akt")]
    .find((a) => !a.closest(".kf-lt-form") && !a.closest(".kf-item"));
  const dokKarten = [...sec.querySelectorAll(".kf-liste")]
    .filter((l) => l.getAttribute("data-testid") !== "funktions-lage" && !l.closest("details"))
    .flatMap((l) => [...l.querySelectorAll(":scope > .kf-item")]);
  // 09.10.2026, audit lot 1 : sous la JosanWahl (`verwaltung.ma-wahl`,
  // VerwaltungBereich.jsx l.395), l id n est plus dans le DOM : `gewaehlt`
  // porte le NOM lu au bouton, vide quand le bouton dit l option vide
  // (« — Mitarbeiter wählen — », la seule qui commence par un tiret long),
  // et les options ne se lisent que feuille ouverte (`optionen: null`).
  const jwText = sel.tagName === "SELECT" ? null : n((sel.querySelector(".jw-wert") || {}).textContent);
  const jwLeer = jwText != null && (/^—/.test(jwText) || !!sel.querySelector(".jw-wert.jw-leer"));
  return {
    gewaehlt: sel.tagName === "SELECT" ? (sel.value || "") : (jwLeer ? "" : jwText),
    gewaehltName: sel.tagName === "SELECT" ? n(((sel.selectedOptions && sel.selectedOptions[0]) || {}).text) : (jwLeer ? "" : jwText),
    optionen: sel.tagName === "SELECT" ? [...sel.options].map((oo) => ({ wert: oo.value, text: n(oo.text) })).slice(0, 40) : null,
    funktionenZeile: zeile ? n(zeile.innerText) : null,
    lage: [...sec.querySelectorAll('[data-testid="funktions-lage"] .kf-item')].map((k) => n(k.innerText).slice(0, 160)),
    formOffen: !!sec.querySelector(".kf-item.blau"),
    hatPlusDokument: !!(plusAkt && plusAkt.querySelector("button.btn-ghost.sm")),
    dokumente: dokKarten.map((k) => ({
      titel: n(((k.querySelector(".kf-item-t")) || {}).innerText),
      // 900 et non 320 : la Notiz (`📝 …`, ou vit la marque du lauf) est le
      // DERNIER bloc de la carte, apres les dates, la pastille de controle et
      // ses trois boutons. A 320 caracteres elle tombait hors de la lecture, et
      // la seule preuve que le tour precedent ne peut pas avoir laissee etait
      // invisible.
      texte: n(k.innerText).slice(0, 900),
      notiz: n(([...k.querySelectorAll(".kf-item-g")].find((g) => /^📝/.test(n(g.innerText))) || {}).innerText),
    })),
  };
});

// ---------- fabriques de preconditions, A L ECRAN ----------

/** Cree une fiche Mitarbeiter d essai par le geste meme de la fonction S80 :
 *  « + Mitarbeiter », puis la cellule Name. Rend { ok, name }. */
async function probeMitarbeiterAnlegen(page) {
  const avant = await stammLesen(page);
  if (!avant) return { ok: false, grund: "aucune « table.stamm-mitarbeiter » sur l ecran Stammdaten" };
  if (!avant.hatAdd) return { ok: false, grund: "le bouton « + Mitarbeiter » (button.btn-addp) est absent de la section du tableau" };
  // ============================================================
  //  LA LIGNE QU ON VA NOMMER DOIT ETRE LA NOTRE, ET PROUVEE TELLE.
  //
  //  Le pool tourne plusieurs profils EN PARALLELE sur le meme staging. « la
  //  table a gagne une ligne » ne prouve donc pas que NOTRE clic l a faite :
  //  si « + Mitarbeiter » n aboutit pas pendant qu une autre voie ajoute et
  //  nomme une fiche, le compte monte quand meme. On compte donc les lignes
  //  ENCORE ANONYMES (`data-ma === "Neuer Mitarbeiter"` — grep « name:"Neuer Mitarbeiter" »
  //  dans src/legacy/App.jsx ; une chaine posee en dur, hors
  //  tt()) avant et apres, et on exige EXACTEMENT une de plus.
  //
  //  IL N Y A PLUS DE REPLI. L ancien `|| trs[trs.length - 1]` designait la
  //  DERNIERE LIGNE DE LA TABLE quand aucune ligne anonyme n etait trouvee :
  //  `upd(m.id,"name","BE-Probe Verwaltung")` renommait alors un homme du
  //  monde — et `namensSchluessel` raccroche a ce nom son plan, ses heures et
  //  ses Nachweise. Le geste suivant du lot reprend « BE-Probe… » et le
  //  supprime par un geste que l ecran declare irreversible. On ne nomme pas
  //  une ligne qu on n a pas reconnue : on refuse.
  // ============================================================
  const anonymVorher = avant.zeilen.filter((z) => z.name === "Neuer Mitarbeiter").length;
  const clic = await page.evaluate(() => {
    const t = document.querySelector("table.stamm-mitarbeiter");
    const sec = t && t.closest("section.sec");
    const b = sec && sec.querySelector("button.btn-addp");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return false;
    b.click(); return true;
  });
  if (!clic) return { ok: false, grund: "le bouton « + Mitarbeiter » n a pas pu etre clique (absent, desactive ou hors ecran)" };

  const geboren = await bis(page, () => {
    const alle = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].map((tr) => tr.getAttribute("data-ma") || "");
    return { zeilen: alle, anonym: alle.filter((x) => x === "Neuer Mitarbeiter").length };
  }, null, (x) => x.anonym === anonymVorher + 1, 20);
  if (!geboren.ok) {
    const lu = geboren.lu || {};
    return { ok: false, avant,
      grund: `la table ne porte pas EXACTEMENT une ligne « Neuer Mitarbeiter » de plus en 20 s apres « + Mitarbeiter » (${anonymVorher} anonymes avant, ${lu.anonym} apres ; ${avant.anzahl} lignes avant, ${(lu.zeilen || []).length} apres) — on ne nomme pas une ligne dont on ne peut pas prouver qu elle est la notre · toasts : ${JSON.stringify(await letzteToasts(page))}` };
  }
  const name = freierName(avant.zeilen.map((z) => z.name), PROBE_MA);
  const nommer = await page.evaluate(({ nom, vorher }) => {
    const setze = (el, wert) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const trs = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")];
    const anonym = trs.filter((x) => (x.getAttribute("data-ma") || "") === "Neuer Mitarbeiter");
    // Le compte est relu ICI, dans le meme tour de pile que la saisie : entre
    // la garde et le clavier, une autre voie du pool a pu ajouter la sienne.
    if (anonym.length !== vorher + 1) return { ok: false, anonym: anonym.length, attendu: vorher + 1 };
    const tr = anonym[anonym.length - 1];
    const feld = tr && tr.querySelector("input.inp");
    if (!feld) return { ok: false, grund: "kein_namensfeld" };
    feld.scrollIntoView({ block: "center", behavior: "instant" });
    // Pas de focus : un StammTextFeld focalise n enregistre qu au blur, une
    // valeur posee sans focus part d elle-meme apres 120 ms (App.jsx:469-472).
    setze(feld, nom);
    return { ok: true };
  }, { nom: name, vorher: anonymVorher });
  if (!nommer.ok) {
    return { ok: false,
      grund: nommer.grund === "kein_namensfeld"
        ? "la ligne neuve n offre aucun champ « Name » (input.inp)"
        : `au moment de la saisie la table porte ${nommer.anonym} lignes « Neuer Mitarbeiter » au lieu de ${nommer.attendu} : la ligne neuve n est plus identifiable comme la notre, rien n a ete nomme` };
  }

  const benannt = await bis(page, (nom) => ({
    da: [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].some((tr) => (tr.getAttribute("data-ma") || "") === nom),
    n: document.querySelectorAll("table.stamm-mitarbeiter tbody tr").length,
  }), name, (x) => x.da, 20);
  if (!benannt.ok) {
    return { ok: false, grund: `la fiche neuve ne reprend pas le nom « ${name} » en 20 s · toasts : ${JSON.stringify(await letzteToasts(page))}` };
  }
  retenu.ma = name;
  return { ok: true, name, neu: true, anzahl_vorher: avant.anzahl, anzahl_nachher: benannt.lu.n };
}

/** Une fiche Mitarbeiter d essai EXISTE (celle du lauf, sinon une neuve). */
async function probeMitarbeiterSicherstellen(page, o) {
  const nav = await zumStamm(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const avant = await stammLesen(page);
  if (!avant) return { ok: false, grund: "aucune « table.stamm-mitarbeiter » sur l ecran Stammdaten" };
  // Le prefixe complet, pas « BE-Probe » : seules les fiches que CE fichier
  // fabrique portent PROBE_MA, et c est ce prefixe-la que le geste du retrait
  // exige avant de cliquer un « × » sans retour.
  const da = avant.zeilen.find((z) => z.name === retenu.ma)
    || avant.zeilen.find((z) => z.name.startsWith(PROBE_MA));
  if (da) { retenu.ma = da.name; return { ok: true, name: da.name, neu: false, anzahl_nachher: avant.anzahl }; }
  return probeMitarbeiterAnlegen(page);
}

// ============================================================
//  « ＋ Typ » N EST PAS UN BOUTON QUI MANQUE : C EST UN BOUTON QUI SE RETIRE.
//
//  LA CAUSE DU ROUGE DU SECOND TOUR, mot pour mot : « aucun Dokumenttyp
//  d essai a supprimer … le bouton « ＋ Typ » (.sec-h button.btn-ghost du
//  registre) est absent ». Il n etait pas absent, il etait RETIRE :
//  VerwaltungBereich.jsx:458 le rend sous `{!form && …}`. Tant qu un
//  formulaire du registre est ouvert — celui de la creation, ou celui que le
//  ✎ des paliers ouvre — le « ＋ Typ » n existe PAS dans le DOM. Le lot lui
//  meme ouvre ce formulaire deux gestes plus tot.
//
//  ET IL RESTE OUVERT PLUS LONGTEMPS QU ON NE CROIT. `speichern`
//  (VerwaltungBereich.jsx:396-401) fait `await vw.dokumentTypSpeichern(form)`
//  PUIS `setForm(null)` : le formulaire ne se referme qu au RETOUR de la
//  porte. Or le magasin applique d abord en local et met le depart en file
//  (doctrine B) : la LIGNE du registre montre la nouvelle valeur tout de
//  suite, la porte, elle, peut mettre une a trois minutes sous le balayage.
//  Un geste qui rend PASS des qu il voit la ligne bouger s en va donc en
//  laissant le formulaire ouvert derriere lui — et le geste suivant lit
//  « ＋ Typ absent ».
//
//  D OU CES DEUX REGLES, tenues par la fonction ci-dessous :
//   ① la FERMETURE DU FORMULAIRE EST L ACCUSE DE LA MAISON. `setForm(null)`
//      n est atteint qu apres le retour de la porte, et un echec laisse le
//      formulaire ouvert avec son toast « err » : attendre la fermeture, c est
//      attendre la REPONSE, pas la peinture locale ;
//   ② avant de conclure « ＋ Typ absent », on laisse le formulaire se fermer,
//      et s il s obstine on clique « Abbrechen » (VerwaltungBereich.jsx:533 :
//      `onClick={() => setForm(null)}`) — un geste qui n ECRIT RIEN, ne touche
//      aucun objet du monde, et rend au registre le bouton qu on cherche.
// ============================================================

/** Le formulaire du registre est FERME, et « ＋ Typ » est revenu.
 *  Rend { ok, wie, lu } : `wie` dit si la boite s est fermee seule (la porte a
 *  repondu) ou s il a fallu « Abbrechen » (la porte n avait pas repondu).
 *
 *  LA SECTION SE TROUVE PAR UNE CELLULE A `data-testid`, jamais par son titre
 *  (« DOKUMENTTYPEN — REGISTER » passe par tt() et sort en turc au poste qui
 *  l a choisi) ; a defaut, par le champ des paliers, qui n existe QUE dans le
 *  formulaire de ce registre-la. Le poseur est RECOPIE dans chaque evaluate :
 *  ce fichier ne passe aucun helper par une chaine (pas d `eval` dans la page). */
async function typFormRuhen(page, sekunden = 90) {
  const erste = await page.evaluate(() => {
    const anker = document.querySelector('[data-testid^="dokumenttyp-stufen-"]')
      || document.querySelector("[data-testid=dokumenttyp-warnstufen]");
    const sec = anker ? anker.closest("section.sec") : null;
    if (!sec) return { sektion: false };
    return { sektion: true,
      formOffen: !!sec.querySelector(".kf-item.blau"),
      plusTyp: !!sec.querySelector(".sec-h button.btn-ghost") };
  });
  if (!erste.sektion) return { ok: false, wie: "sektion fehlt", lu: erste };
  if (!erste.formOffen && erste.plusTyp) return { ok: true, wie: "rien a fermer", lu: erste };

  // ① On laisse la porte repondre : sa reponse EST la fermeture.
  const allein = await bis(page, () => {
    const z = document.querySelector('[data-testid^="dokumenttyp-stufen-"]');
    const sec = z ? z.closest("section.sec") : null;
    if (!sec) return { sektion: false };
    return { sektion: true, formOffen: !!sec.querySelector(".kf-item.blau"),
      plusTyp: !!sec.querySelector(".sec-h button.btn-ghost") };
  }, null, (x) => x.sektion && !x.formOffen && x.plusTyp, sekunden);
  if (allein.ok) return { ok: true, wie: `ferme par l app en moins de ${sekunden} s (la porte a repondu)`, lu: allein.lu };

  // ② La porte n a pas repondu : on annule. « Abbrechen » ne fait que
  //    `setForm(null)` — aucune ecriture, aucun objet du monde touche.
  const abbruch = await page.evaluate(() => {
    const z = document.querySelector('[data-testid^="dokumenttyp-stufen-"]');
    const sec = z ? z.closest("section.sec") : null;
    const f = sec && sec.querySelector(".kf-item.blau");
    const b = f && f.querySelector(".kf-lt-akt .btn-ghost");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return false;
    b.click(); return true;
  });
  const zurueck = await bis(page, () => {
    const z = document.querySelector('[data-testid^="dokumenttyp-stufen-"]');
    const sec = z ? z.closest("section.sec") : null;
    if (!sec) return { sektion: false };
    return { sektion: true, formOffen: !!sec.querySelector(".kf-item.blau"),
      plusTyp: !!sec.querySelector(".sec-h button.btn-ghost") };
  }, null, (x) => x.sektion && !x.formOffen && x.plusTyp, 15);
  return { ok: zurueck.ok, lu: zurueck.lu,
    wie: zurueck.ok ? `« Abbrechen » apres ${sekunden} s sans reponse de la porte` : "ni fermeture ni annulation",
    abbruch_geklickt: abbruch };
}

/** Cree un Dokumenttyp d essai par le geste de la fonction S81 : « ＋ Typ »,
 *  Name, Kategorie, paliers d alerte, jamais Pflicht. Rend { ok, name, id }. */
async function probeTypAnlegen(page, basis, warnung) {
  // Le formulaire d un geste precedent cache « ＋ Typ » : on ne conclut pas
  // « absent » avant d avoir laisse la porte repondre (VerwaltungBereich.jsx:458).
  const ruhe = await typFormRuhen(page);
  const avant = await registerLesen(page);
  if (!avant) return { ok: false, grund: "la section « DOKUMENTTYPEN — REGISTER » est introuvable" };
  if (!avant.hatPlusTyp) {
    return { ok: false, form_offen: avant.formOffen, ruhe,
      grund: avant.formOffen
        ? `le bouton « ＋ Typ » n est pas rendu parce qu un FORMULAIRE du registre reste ouvert (grep « {!form && <button className="btn-ghost sm no-print" » dans src/modules/verwaltung/components/VerwaltungBereich.jsx), et il ne s est ferme ni de lui-meme ni par « Abbrechen » (${ruhe.wie}) : la porte du type precedent n a pas repondu`
        : `le bouton « ＋ Typ » (.sec-h button.btn-ghost du registre) est absent alors qu AUCUN formulaire n est ouvert (lu : ${JSON.stringify(ruhe.lu)})` };
  }
  const name = freierName([...avant.zeilen, ...avant.korb].map((z) => z.name), basis);

  const ouvert = await page.evaluate(() => {
    const z = document.querySelector('[data-testid^="dokumenttyp-stufen-"]');
    const sec = z ? z.closest("section.sec") : null;
    const b = sec && sec.querySelector(".sec-h button.btn-ghost");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!ouvert) return { ok: false, grund: "le bouton « ＋ Typ » n a pas pu etre clique" };
  const form = await bis(page, () => ({ offen: !!document.querySelector(".kf-item.blau [data-testid=dokumenttyp-warnstufen]") }), null, (x) => x.offen, 12);
  if (!form.ok) return { ok: false, grund: "le formulaire du Dokumenttyp ne s ouvre pas ([data-testid=dokumenttyp-warnstufen] absent en 12 s)" };

  const rempli = await page.evaluate(({ nom, warn }) => {
    const setze = (el, wert) => {
      // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
      // HTMLInputElement y poserait une propriete "value" que personne ne lit,
      // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
      // avec le motif et le bon outil (_hauswahl.mjs).
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
          + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    // LE FORMULAIRE DU REGISTRE, PAS UN AUTRE. L Unterlagenkasten ouvre lui
    // aussi un `.kf-item.blau` (« ＋ Dokument hinzufügen ») : un selecteur
    // global saisirait celui-la si les deux etaient ouverts, et « Speichern »
    // deposerait une piece au dossier d un homme au lieu de creer un type.
    // Le champ des paliers n existe QUE dans le formulaire du registre.
    const warnAnker = document.querySelector("[data-testid=dokumenttyp-warnstufen]");
    const f = warnAnker ? warnAnker.closest(".kf-item.blau") : null;
    if (!f) return { ok: false, grund: "le formulaire du registre a disparu ([data-testid=dokumenttyp-warnstufen] sans .kf-item.blau au-dessus)" };
    const nameFeld = f.querySelector("label.lbl input.inp");
    const kat = f.querySelector("label.lbl select.inp");
    const warnFeld = f.querySelector("[data-testid=dokumenttyp-warnstufen]");
    if (!nameFeld || !warnFeld) return { ok: false, grund: "le formulaire n a ni champ Name ni champ Warnung" };
    setze(nameFeld, nom);
    // La VALEUR de l option est la cle du magasin (« schein ») : aucune langue
    // ne la traduit, contrairement a son libelle.
    if (kat) setze(kat, "schein");
    setze(warnFeld, warn);
    const pflicht = f.querySelector("label.chk input[type=checkbox]");
    if (pflicht && pflicht.checked) pflicht.click();   // un type d essai ne ferme personne
    // 09.10.2026, audit lot 1 : sous la JosanWahl (VerwaltungBereich.jsx
    // l.619), la Kategorie se pose hors de cet appel ; le formulaire recoit
    // son repere.
    const jw = !kat && f.querySelector("label.lbl .jw-knopf");
    if (jw) {
      document.querySelectorAll("[data-be-ziel=\"vw1-typ-form\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
      f.setAttribute("data-be-ziel", "vw1-typ-form");
    }
    return { ok: true, kategorie: kat ? kat.value : (jw ? "hauswahl" : null), pflicht: pflicht ? pflicht.checked : null };
  }, { nom: name, warn: warnung });
  if (!rempli.ok) return { ok: false, grund: rempli.grund };
  if (rempli.kategorie === "hauswahl") {
    // « schein » : rang 0 de DOKUMENT_KATEGORIEN (verwaltung/logic.js l.41).
    await warten(300);
    const k = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"vw1-typ-form\"]", index: 0 }, 0, { marke: "vw1-typ-kategorie" });
    if (!k.ok) return { ok: false, grund: `la Kategorie « schein » ne se pose pas : ${k.grund}` };
    rempli.kategorie = "schein";
  }
  await warten(300);

  // LA GUETTE S ARME AVANT LE CLIC. Le toast « ✓ Dokumenttyp gespeichert »
  // (VerwaltungBereich.jsx:398) vit 2,6 s : releve apres l attente du
  // registre, il n est deja plus la — et un refus (« err ») se perdait avec.
  const marke = await toastWache(page);
  const speichern = await page.evaluate(() => {
    // Le « Speichern » DU REGISTRE : on part du champ des paliers, qui
    // n existe que la (l Unterlagenkasten a son propre .kf-item.blau).
    const anker = document.querySelector("[data-testid=dokumenttyp-warnstufen]");
    const f = anker ? anker.closest(".kf-item.blau") : null;
    const b = f && f.querySelector(".kf-lt-akt .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!speichern) return { ok: false, grund: "le bouton « Speichern » du formulaire du registre (.kf-item.blau .kf-lt-akt .btn-prim, sous [data-testid=dokumenttyp-warnstufen]) est absent ou desactive" };

  // ============================================================
  //  DEUX PREUVES, DANS CET ORDRE, ET CHACUNE A SON PRIX.
  //   ① L ECHO LOCAL — la ligne au registre. Il arrive tout de suite (le
  //      magasin applique en local avant de mettre le depart en file) : on le
  //      cherche en premier parce qu il est GRATUIT.
  //   ② LA REPONSE DE LA PORTE. Le refus de `dokumentTypSpeichern` (nom vide,
  //      categorie inconnue, doublon de nom) est SYNCHRONE — il precede toute
  //      ecriture et son toast « err » est deja la. Un coup d oeil de 8 s
  //      suffit donc quand l echo est venu ; quand il n est PAS venu, on paye
  //      la vraie attente (la file peut courir deux minutes) parce que c est
  //      alors la seule chose qui explique le rouge.
  //   ③ ET LA FERMETURE DU FORMULAIRE, plus bas, qui est l accuse definitif :
  //      `setForm(null)` n est atteint qu au retour de la porte.
  // ============================================================
  const gespeichert = await bis(page, (nom) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
      const tds = [...z.closest("tr").querySelectorAll("td")];
      const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
      if (erste === nom) return { da: true, id: String(z.getAttribute("data-testid")).replace("dokumenttyp-stufen-", "") };
    }
    return { da: false };
  }, name, (x) => x.da, 45);
  const antwort = await antwortAbwarten(page, marke,
    gespeichert.ok ? { sekunden: 8, nachlauf: 0 } : { sekunden: 90, nachlauf: 20 });
  if (antwort.refus) {
    return { ok: false, toasts: antwort.toasts,
      grund: `« Speichern » du type d essai « ${name} » refuse par la porte : « ${antwort.refus} » (dokumentTypSpeichern — nom obligatoire, categorie connue, pas de doublon)` };
  }
  if (!gespeichert.ok) {
    return { ok: false, toasts: antwort.toasts,
      grund: `le registre ne relit pas la ligne « ${name} » en 45 s · ${antwortWort(antwort)}` };
  }
  // ET ON NE S EN VA PAS EN LAISSANT LE FORMULAIRE OUVERT. Tant qu il l est,
  // « ＋ Typ » n existe pas (grep « {!form && » dans VerwaltungBereich.jsx) et
  // le geste SUIVANT du lot lirait « bouton absent » — le rouge du second tour.
  //
  // POURQUOI CETTE FABRIQUE RAPPORTE SON ECHEC AU LIEU DE LE TRANCHER, alors
  // que le geste des paliers, lui, le tranche : ce n est pas la meme preuve
  // qui est en jeu. Chez les paliers, la fermeture du formulaire EST la seule
  // chose qui atteste le retour de la porte, d ou le FAIL. Ici, l appelant
  // qui joue la fonction (« verwaltung-dokumenttyp-anlegen ») enchaine sur
  // `neuLaden`, c est-a-dire un `page.reload()` : le formulaire n est plus un
  // etat React qui survit, il est DETRUIT, et le registre relu apres le
  // rechargement prouve l ecriture bien mieux qu une fermeture. Rendre FAIL
  // ici fabriquerait un faux rouge sur une ecriture demontree. Le drapeau
  // voyage donc jusqu au verdict, ou il est CONSIGNE et lisible, et les
  // appelants qui ne rechargent PAS (via `probeTypSicherstellen`) trouvent
  // chacun `typFormRuhen` en tete de leur propre chemin.
  const ruheNach = await typFormRuhen(page);
  if (basis === PROBE_TYP) retenu.typ = name;
  return { ok: true, name, id: gespeichert.lu.id, neu: true, kategorie: rempli.kategorie,
    zeilen_vorher: avant.zeilen.length, antwort: antwort.antwort,
    form_zu: ruheNach.ok, form_zu_wie: ruheNach.wie };
}

/** LE RETOUR D UN TYPE D ESSAI RESTE EN CORBEILLE DEPUIS UN TOUR PRECEDENT.
 *
 *  Le geste du retrait/retour se joue sur LE MEME monde a chaque tour : quand
 *  son second temps a echoue hier, notre type marque dort dans la corbeille.
 *  Il n y a alors rien a recreer — « BE-Probe Papierkorb 2 », « … 3 »
 *  empileraient des jumeaux que personne ne relirait. On RAMENE le notre, par
 *  le geste meme que la fiche decrit (↩ Wiederherstellen, motif obligatoire),
 *  et on le dit. Le type revient AVEC SON ID : c est la promesse de la porte
 *  (`dokumentTypWiederherstellen`, verwaltung/repository.js). */
async function ausKorbHolen(page, name, id) {
  const marke = await toastWache(page);
  const klick = await page.evaluate((k) => {
    const korb = document.querySelector("details.vw-korb");
    // Un <details> ferme ne rend rien de cliquable : on l ouvre, comme une main.
    if (korb && !korb.open) korb.open = true;
    const b = document.querySelector(`[data-testid="dokumenttyp-zurueck-${k}"]`);
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return false;
    b.click(); return true;
  }, id);
  if (!klick) return { ok: false, grund: `le « ↩ Wiederherstellen » de « ${name} » n a pas pu etre clique (desactive ou sans surface a l ecran)` };
  const boite = await frageBeantworten(page, {
    anker: "verwaltung-dokumenttyp-loeschen-retour (Vorbereitung)",
    was: "recuperation du type d essai laisse en corbeille par le tour precedent",
  });
  if (!boite.ok) return { ok: false, grund: `la question « Dokumenttyp wiederherstellen — Grund ist Pflicht » n a pas abouti : ${boite.grund}` };
  const zurueck = await bis(page, (n0) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
      const tds = [...z.closest("tr").querySelectorAll("td")];
      const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
      if (erste === n0) return { da: true, id: String(z.getAttribute("data-testid")).replace("dokumenttyp-stufen-", "") };
    }
    return { da: false };
  }, name, (x) => x.da, 45);
  // L echo local est gratuit, la porte explique ce qu il ne dit pas.
  const antwort = await antwortAbwarten(page, marke,
    zurueck.ok ? { sekunden: 8, nachlauf: 0 } : { sekunden: 90, nachlauf: 20 });
  if (antwort.refus) return { ok: false, toasts: antwort.toasts, grund: `la porte refuse le retour : « ${antwort.refus} »` };
  return zurueck.ok
    ? { ok: true, id: zurueck.lu.id, antwort: antwort.antwort }
    : { ok: false, toasts: antwort.toasts, grund: `« ${name} » ne revient pas au registre 45 s apres « Wiederherstellen » · ${antwortWort(antwort)}` };
}

/** Un Dokumenttyp d essai EXISTE AU REGISTRE (celui du lauf, celui que le tour
 *  precedent a laisse en corbeille, sinon un neuf). Rend { ok, name, id, wie }. */
async function probeTypSicherstellen(page, o, basis, warnung = "60, 30, 7") {
  const nav = await zuDokumente(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  // Un formulaire laisse ouvert par le geste precedent cache « ＋ Typ » et
  // fausserait la lecture du registre : on le laisse se fermer d abord.
  await typFormRuhen(page);
  const avant = await registerLesen(page);
  if (!avant) return { ok: false, grund: "la section « DOKUMENTTYPEN — REGISTER » est introuvable sur l ecran" };
  const gesucht = basis === PROBE_TYP ? retenu.typ : null;
  const da = (gesucht && avant.zeilen.find((z) => z.name === gesucht))
    || avant.zeilen.find((z) => z.name === basis)
    || avant.zeilen.find((z) => z.name.startsWith(basis));
  if (da) {
    if (basis === PROBE_TYP) retenu.typ = da.name;
    return { ok: true, name: da.name, id: da.id, neu: false, wie: "deja au registre (depot d un tour precedent)", ausTourVorher: true };
  }
  // Notre marque dort-elle en corbeille ? Alors c est NOTRE depot d hier, et
  // la porte du retour est la : on le ramene au lieu d empiler un jumeau.
  const imKorb = avant.korb.find((z) => z.name === basis) || avant.korb.find((z) => z.name.startsWith(basis));
  if (imKorb) {
    if (!imKorb.zurueckId) {
      return { ok: false, korb: imKorb,
        grund: `« ${imKorb.name} » (notre depot d un tour precedent) est EN CORBEILLE et aucun « ↩ Wiederherstellen » n y est rendu : grep « if (!darf) return null » dans src/modules/verwaltung/components/RueckwegKnopf.jsx — le retour est reserve a VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung) et la session ne porte pas ce role` };
    }
    const holen = await ausKorbHolen(page, imKorb.name, imKorb.zurueckId);
    if (!holen.ok) return { ok: false, korb: imKorb, grund: `le type d essai du tour precedent ne se laisse pas ramener de la corbeille : ${holen.grund}` };
    if (basis === PROBE_TYP) retenu.typ = imKorb.name;
    return { ok: true, name: imKorb.name, id: holen.id, neu: false, ausTourVorher: true,
      wie: "ramene de la corbeille ou le tour precedent l avait laisse", rueckweg_da: true };
  }
  return probeTypAnlegen(page, basis, warnung);
}

// ============================================================
//  LE MITARBEITER D ESSAI CHOISI DANS L UNTERLAGENKASTEN.
//
//  ON NE JUGE PAS SUR `sel.value` : c est EXACTEMENT ce que la sonde vient
//  d y poser, et un <select> controle par React garde la valeur posee tant
//  que rien ne le contredit. Le seul garde-fou d hier (« il y a une
//  `.kf-item-z` dans la section ») ne tenait que parce que `maId` part de ""
//  a chaque montage (VerwaltungBereich.jsx:138) et que le chemin passait
//  toujours par un ecran intermediaire qui demontait DokumenteTab. Si
//  l ordre des gestes change, ou si `zurAnsicht` rend « deja active » sans
//  demontage, un Mitarbeiter deja choisi laisse sa `.kf-item-z` a l ecran :
//  la sonde conclurait au bon dossier alors que React tient encore le
//  precedent — et `funktionenSetzen(maId, …)` REMPLACE la liste des
//  Funktionen de CET homme-la (ce qui le sort de ses Schichten), tandis que
//  `dokumentSpeichern({...form, mitarbeiterId: maId})` depose la piece
//  d essai dans SA Personalakte. C est l incident S21 du 05.09.
//
//  ON FAIT DONC DIRE A REACT QU IL A CHANGE D AVIS, en deux temps :
//   ① on choisit d abord l option VIDE (« — Mitarbeiter wählen — ») et on
//      attend que le dossier DISPARAISSE (`.kf-item-z` absente, hint rendu) :
//      c est React qui rend, pas la sonde qui ecrit ;
//   ② puis on choisit l homme vise et on attend que le dossier REVIENNE.
//  Un dossier qui traverse ces deux etats vient du `maId` que React tient,
//  pas d une valeur restee dans le DOM.
// ============================================================
async function kastenOeffnen(page, o, name) {
  const nav = await zuDokumente(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  // 09.10.2026, audit lot 1 : le choix du Mitarbeiter est une JosanWahl
  // (`verwaltung.ma-wahl`, VerwaltungBereich.jsx l.395). Les deux temps
  // restent les memes (vider, puis choisir l homme) ; ils passent par la
  // feuille, l option vide au rang 0, l homme par son NOM exact, et la
  // preuve relit le nom au bouton (l id n est plus dans le DOM).
  if (await page.evaluate(() => !!document.querySelector('.jw-knopf[data-anker="verwaltung.ma-wahl"]'))) {
    const MA = "verwaltung.ma-wahl";
    const leer = await waehlen(page, null, MA, 0, { marke: "vw1-ma-leer" });
    if (!leer.ok) return { ok: false, grund: `le choix du Mitarbeiter ne se remet pas a vide : ${leer.grund}` };
    const zu = await bis(page, () => {
      const k = document.querySelector('.jw-knopf[data-anker="verwaltung.ma-wahl"]');
      const sec = k && k.closest("section.sec");
      return { kasten: !!(sec && sec.querySelector(".sec-b .kf-item-z")) };
    }, null, (x) => !x.kasten, 15);
    if (!zu.ok) {
      return { ok: false,
        grund: "l Unterlagenkasten garde un dossier ouvert alors que le choix a ete remis a vide : React ne suit pas le selecteur, et rien ne prouverait ensuite QUEL dossier est rendu" };
    }
    const alle = await wahlOptionenLesen(page, MA);
    const texte = alle.ok ? (alle.optionen || []).map((x) => String(x.text || "").replace(/\s+/g, " ").trim()) : [];
    const i = texte.indexOf(String(name).replace(/\s+/g, " ").trim());
    if (i < 1) return { ok: false, grund: alle.ok ? `« ${name} » n est pas dans la liste du selecteur` : `la liste des Mitarbeiter ne se lit pas : ${alle.grund}`, optionen: texte.slice(0, 25) };
    const w = await waehlen(page, null, MA, i, { marke: "vw1-ma" });
    if (!w.ok) return { ok: false, grund: `« ${name} » ne se choisit pas : ${w.grund}` };
    const offen = await bis(page, (nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = document.querySelector('.jw-knopf[data-anker="verwaltung.ma-wahl"]');
      const sec = k && k.closest("section.sec");
      const text = n(((k && k.querySelector(".jw-wert")) || {}).textContent);
      return { gewaehlt: text, text, kasten: !!(sec && sec.querySelector(".sec-b .kf-item-z")), w: nom };
    }, texte[i], (x) => x.gewaehlt === x.w && x.kasten, 20);
    return offen.ok ? { ok: true, maId: null, name, gewaehltName: offen.lu.text, erneut_gerendert: true, art: "hauswahl" }
      : { ok: false, grund: `l Unterlagenkasten de « ${name} » ne se rouvre pas en 20 s apres avoir ete remis a vide (lu : ${JSON.stringify(offen.lu)})` };
  }
  // ① Le tiroir se referme, sous le regard de React.
  const leeren = await page.evaluate(() => {
    const setze = (el, wert) => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
    if (!sel) return false;
    const leer = [...sel.options].find((oo) => oo.value === "");
    if (!leer) return false;
    sel.scrollIntoView({ block: "center", behavior: "instant" });
    setze(sel, "");
    return true;
  });
  if (!leeren) return { ok: false, grund: "l Unterlagenkasten n a pas de selecteur de Mitarbeiter, ou pas d option vide (« — Mitarbeiter wählen — »)" };
  const zu = await bis(page, () => {
    const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
    const sec = sel && sel.closest("section.sec");
    return { kasten: !!(sec && sec.querySelector(".sec-b .kf-item-z")) };
  }, null, (x) => !x.kasten, 15);
  if (!zu.ok) {
    return { ok: false,
      grund: "l Unterlagenkasten garde un dossier ouvert alors que le choix a ete remis a vide : React ne suit pas le selecteur, et rien ne prouverait ensuite QUEL dossier est rendu" };
  }
  // ② Puis l homme vise, et le dossier revient.
  const gewaehlt = await page.evaluate((nom) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const setze = (el, wert) => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
    if (!sel) return { ok: false, grund: "l Unterlagenkasten n a pas de selecteur de Mitarbeiter" };
    const opt = [...sel.options].find((oo) => n(oo.text) === nom);
    if (!opt) return { ok: false, grund: `« ${nom} » n est pas dans la liste du selecteur`, optionen: [...sel.options].map((oo) => n(oo.text)).slice(0, 25) };
    sel.scrollIntoView({ block: "center", behavior: "instant" });
    setze(sel, opt.value);
    return { ok: true, wert: opt.value };
  }, name);
  if (!gewaehlt.ok) return gewaehlt;
  const offen = await bis(page, (w) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
    const sec = sel && sel.closest("section.sec");
    return {
      gewaehlt: sel ? sel.value : "",
      text: n(((sel && sel.selectedOptions && sel.selectedOptions[0]) || {}).text),
      // Ce fait-la est rendu par React a partir de SON `maId` : la sonde ne
      // l ecrit pas. Le dossier etait absent a l etape ①, il revient ici.
      kasten: !!(sec && sec.querySelector(".sec-b .kf-item-z")), w };
  }, gewaehlt.wert, (x) => x.gewaehlt === x.w && x.kasten, 20);
  return offen.ok ? { ok: true, maId: gewaehlt.wert, name, gewaehltName: offen.lu.text, erneut_gerendert: true }
    : { ok: false, grund: `l Unterlagenkasten de « ${name} » ne se rouvre pas en 20 s apres avoir ete remis a vide (lu : ${JSON.stringify(offen.lu)})` };
}

/** Rechargement, puis retour a l ecran : la preuve qu une ecriture est PARTIE
 *  et pas seulement peinte par l etat local (doctrine B). On attend d abord
 *  que la page ait fini d ecrire — un rechargement pendant une ecriture la
 *  coupe (§7.16 du contrat). */
async function neuLaden(page, o, wohin) {
  const vol = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  await warten(1500);
  const nav = wohin === "stamm" ? await zumStamm(page, o) : await zuDokumente(page, o);
  return { ...nav, schreibungen: vol };
}

// ---------- le registre, ligne par ligne, depuis la page ----------
//  Trois gestes visent LA MEME ligne du registre (la bascule Pflicht, l ✎ des
//  paliers, le 🗑). Chacun la retrouve par son NOM — celui que nous venons
//  d ecrire, donc jamais traduit — et par la cellule qui porte son
//  `data-testid`, jamais par un rang dans le tableau.
const zeileLesen = (page, nom) => page.evaluate((n0) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
    const tr = z.closest("tr");
    const tds = [...tr.querySelectorAll("td")];
    const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
    if (erste !== n0) continue;
    const pf = tr.querySelector("button[aria-pressed]");
    const letzte = tds[tds.length - 1];
    return { da: true,
      id: String(z.getAttribute("data-testid")).replace("dokumenttyp-stufen-", ""),
      stufen: [...z.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)),
      pressed: pf ? pf.getAttribute("aria-pressed") === "true" : null,
      pflichtLabel: pf ? n(pf.innerText) : null,
      hatPflichtKnopf: !!pf,
      hatStift: !!(letzte && letzte.querySelector("button.linkbtn:not(.del)")),
      hatPapierkorb: !!(letzte && letzte.querySelector("button.linkbtn.del")) };
  }
  return { da: false };
}, nom);

const zeileKnopfKlicken = (page, nom, was) => page.evaluate(({ n0, w }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
    const tr = z.closest("tr");
    const tds = [...tr.querySelectorAll("td")];
    const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
    if (erste !== n0) continue;
    const letzte = tds[tds.length - 1];
    const b = w === "pflicht" ? tr.querySelector("button[aria-pressed]")
      : w === "stift" ? (letzte && letzte.querySelector("button.linkbtn:not(.del)"))
        : (letzte && letzte.querySelector("button.linkbtn.del"));
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    // Un element hors ecran reste « clique » sans rien produire : on mesure
    // sa surface AVANT de cliquer, jamais apres avoir cherche l effet ailleurs.
    if (!(r.width > 0 && r.height > 0)) return false;
    b.click();
    return true;
  }
  return false;
}, { n0: nom, w: was });

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui du document (le lanceur trie par
//  page) : creer avant de modifier, modifier avant de supprimer. Chaque geste
//  reste neanmoins AUTONOME — un lauf `--anker` n en joue parfois qu un seul,
//  et sa precondition se fabrique alors a l ecran, comme le contrat l exige.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S80 · Stammdaten › « + Mitarbeiter » — l entree d un nouvel homme.
  //  Fiche : la fabrique du bouton (grep « name:"Neuer Mitarbeiter" » dans
  //  src/legacy/App.jsx) fait naitre « Neuer Mitarbeiter » sans
  //  question ni confirmation, avec sa ligne mitarbeiter_angelegt ; puis
  //  chaque cellule remplie ecrit sa propre ligne mitarbeiter_geaendert.
  //  On joue les deux temps — la naissance, puis deux cellules (Name et
  //  Urlaub/J.) — et on relit la ligne APRES RECHARGEMENT.
  // ------------------------------------------------------------
  "verwaltung-stamm-nouveau-mitarbeiter": async (page, o) => {
    const nav = await zumStamm(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const avant = await stammLesen(page);
    if (!avant) return { statut: "BLOCKED", lu: null, grund: "aucune « table.stamm-mitarbeiter » sur l ecran Stammdaten" };
    if (!avant.hatAdd) return { statut: "BLOCKED", lu: avant, grund: "le bouton « + Mitarbeiter » (button.btn-addp) n est pas rendu dans la section du tableau" };

    // On CREE toujours : trouver une fiche d essai d un lauf precedent ne
    // prouverait rien de ce geste-ci.
    const fait = await probeMitarbeiterAnlegen(page);
    if (!fait.ok) return { statut: "FAIL", lu: { zeilen_vorher: avant.anzahl }, grund: fait.grund };

    // La deuxieme cellule : Urlaub/J. — un nombre, sans normalisation ni effet
    // de bord (Startpunkt, lui, invaliderait des distances deja calculees).
    // LE POSEUR REND UN VERDICT : sans lui, une ligne introuvable ou un champ
    // absent passaient en silence, et le geste rendait PASS sur le seul
    // premier temps alors que la fiche en compte deux.
    const URLAUB = "28";
    const poseUrlaub = await page.evaluate(({ nom, wert }) => {
      const setze = (el, w) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const tr = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].find((x) => (x.getAttribute("data-ma") || "") === nom);
      if (!tr) return { ok: false, grund: "zeile_weg" };
      const feld = tr.querySelector('input[type="number"]');
      if (!feld) return { ok: false, grund: "kein_urlaubsfeld" };
      feld.scrollIntoView({ block: "center", behavior: "instant" });
      const r = feld.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "ohne_flaeche" };
      setze(feld, wert);
      return { ok: true };
    }, { nom: fait.name, wert: URLAUB });
    if (!poseUrlaub.ok) {
      return { statut: "FAIL", lu: { name: fait.name, pose_urlaub: poseUrlaub },
        grund: poseUrlaub.grund === "zeile_weg"
          ? `la ligne « ${fait.name} » a disparu de la table avant la seconde cellule : le second temps du geste (mitarbeiter_geaendert) n a pas pu etre joue`
          : poseUrlaub.grund === "kein_urlaubsfeld"
            ? "la ligne ne porte aucune cellule « Urlaub/J. » (input[type=number]) : le second temps du geste n a pas pu etre joue"
            : "la cellule « Urlaub/J. » n a aucune surface a l ecran : on ne joue pas un geste qu une main ne pourrait pas jouer" };
    }
    await warten(900);

    const retour = await neuLaden(page, o, "stamm");
    if (!retour.ok) return { statut: "FAIL", lu: { name: fait.name }, grund: `apres rechargement, l ecran Stammdaten n est pas revenu : ${retour.grund}` };
    const nach = await stammLesen(page);
    const zeile = nach && nach.zeilen.find((z) => z.name === fait.name);
    if (!zeile) {
      return { statut: "FAIL", lu: { zeilen_vorher: avant.anzahl, zeilen_nachher: nach && nach.anzahl, gesucht: fait.name },
        grund: `la fiche « ${fait.name} » n est plus a l ecran apres rechargement : l ecriture Stammdaten n est pas partie` };
    }
    // LES DEUX TEMPS SE TRANCHENT, ils ne se rapportent pas. `feld_name` et
    // `urlaub_tage` etaient ranges dans `lu` et jamais compares : le geste ne
    // prouvait qu une chose, qu une ligne au bon data-ma survit au
    // rechargement. On exige maintenant les deux valeurs POSEES, relues du
    // magasin apres F5.
    if (zeile.feldName !== fait.name) {
      return { statut: "FAIL", lu: { name: fait.name, feld_name: zeile.feldName },
        grund: `apres rechargement la cellule « Name » porte « ${zeile.feldName} » au lieu de « ${fait.name} » : le premier temps du geste n a pas ete ecrit` };
    }
    if (String(zeile.urlaub) !== URLAUB) {
      return { statut: "FAIL", lu: { name: fait.name, urlaub_tage: zeile.urlaub, gesetzt: URLAUB },
        grund: `apres rechargement la cellule « Urlaub/J. » porte « ${zeile.urlaub} » au lieu de « ${URLAUB} » : le second temps du geste (mitarbeiter_geaendert sur la cellule) n est pas parti` };
    }
    return { statut: "PASS", lu: {
      name: fait.name, zeilen_vorher: avant.anzahl, zeilen_nachher: nach.anzahl,
      feld_name: zeile.feldName, urlaub_gesetzt: URLAUB, urlaub_tage: zeile.urlaub,
      beide_zellen_nach_neuladen: true, hat_x: zeile.hatX,
      abschnitt: nach.titel, nach_neuladen: true, schreibungen: retour.schreibungen,
      // HONNETETE SUR CE QUI N EST PAS MESURE : la fiche met les traces
      // `mitarbeiter_angelegt` / `mitarbeiter_geaendert` au centre du geste.
      // Elles sont du domaine « stammdaten », et le journal filtre de la
      // Verwaltung ne rend QUE verwaltung, antraege, dateien : depuis ce
      // poste, elles ne sont pas lisibles. Ce geste ne les a donc pas vues.
      verlauf_spur_geprueft: false,
      verlauf_spur_bemerkung: "mitarbeiter_angelegt / mitarbeiter_geaendert sont du domaine stammdaten, invisible au journal filtre de la Verwaltung (EIGENE_VERLAUF_DOMAENEN.verwaltung) : non verifiable depuis ce poste",
      // HONNETETE SUR CE QUE CE GESTE LAISSE AU MONDE, ET QU IL NE PEUT PAS
      // NE PAS LAISSER. La fonction sous test EST la naissance d une fiche :
      // il n existe pas de version du geste qui n ajoute pas un homme. Cette
      // fiche neuve n a ni piece ni Funktion, donc sous le regime strict
      // (« auch_fehlend ») elle compte pour un dans le radar « WER IST NICHT
      // PLANBAR » que d autres lots relisent. Ce n est pas une remise en etat
      // manquee — c est le geste lui-meme — mais le pupitre doit le savoir.
      // Le retrait est joue par « verwaltung-stamm-mitarbeiter-entfernen ».
      welt_behaelt: `une fiche d essai « ${fait.name} », sans piece ni Funktion, jusqu au geste du retrait`,
    } };
  },

  // ------------------------------------------------------------
  //  S80 · Stammdaten › « × » — un depart (Austritt).
  //  Fiche : del(i) ouvre frage() « Mitarbeiter entfernen? » avec le mot
  //  « LÖSCHEN » a retaper, dit ce que le depart emporte (les Schichten
  //  futures) et ce qu il laisse, puis la cascade des six modules voisins.
  //
  //  ON NE RETIRE QUE LA FICHE D ESSAI. Le geste se declare irreversible a
  //  l ecran : le jouer sur un des quinze hommes du monde detruirait la
  //  campagne, et rien ne le deferait.
  // ------------------------------------------------------------
  "verwaltung-stamm-mitarbeiter-entfernen": async (page, o) => {
    const bereit = await probeMitarbeiterSicherstellen(page, o);
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: null,
        grund: `impossible de fabriquer la fiche d essai a retirer (le « × » ne se joue jamais sur un homme du monde) : ${bereit.grund}` };
    }
    const name = bereit.name;
    // LE DERNIER VERROU, JUSTE AVANT UN GESTE SANS RETOUR. Le nom retenu vient
    // d une fabrique qui a pu se tromper de ligne ; le « × » n a, lui, aucune
    // porte de retour (« Dieser Schritt ist unwiderruflich », cascade sur six
    // modules). On refuse donc de cliquer sur tout nom qui ne porte pas notre
    // marque — et ce refus se dit, il ne se devine pas.
    if (!String(name || "").startsWith(PROBE_MA)) {
      return { statut: "BLOCKED", lu: { name },
        grund: `la fiche retenue s appelle « ${name} » et ne commence pas par « ${PROBE_MA} » : le « × » est irreversible et ne se joue JAMAIS sur une fiche dont la recette ne peut pas prouver qu elle l a fabriquee` };
    }
    const avant = await stammLesen(page);
    const zeile = avant && avant.zeilen.find((z) => z.name === name);
    if (!zeile) return { statut: "FAIL", lu: avant, grund: `la fiche d essai « ${name} » n est pas dans la table` };
    if (!zeile.hatX) return { statut: "BLOCKED", lu: zeile, grund: "la ligne ne porte aucun bouton « × » (button.edp-del)" };

    const clic = await page.evaluate((nom) => {
      const tr = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].find((x) => (x.getAttribute("data-ma") || "") === nom);
      const b = tr && tr.querySelector("button.edp-del");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    }, name);
    if (!clic) return { statut: "FAIL", lu: zeile, grund: "le « × » de la ligne n a pas pu etre clique (desactive ou hors ecran)" };

    // La boite du retrait ne demande AUJOURD HUI que le mot (App.jsx, `del` de
    // Stammdaten : `wort:tt("LÖSCHEN")`, sans `eingabe`). Le motif est passe
    // quand meme : le jour ou cette boite gagnera son champ — la maison les
    // generalise — le geste continuera de partir, et il y laissera sa trace.
    const boite = await frageBeantworten(page, {
      anker: "verwaltung-stamm-mitarbeiter-entfernen",
      was: `Austritt de la fiche d essai « ${name} »`,
    });
    if (!boite.ok) {
      return { statut: boite.gelesen ? "FAIL" : "BLOCKED", lu: boite.gelesen || null,
        grund: `la confirmation « Mitarbeiter entfernen? » n a pas abouti : ${boite.grund}` };
    }
    if (!boite.gelesen.wort) {
      return { statut: "FAIL", lu: boite.gelesen,
        grund: "la boite du retrait ne demande AUCUN mot a retaper : le seul geste irreversible de la Verwaltung se commettrait d un simple clic" };
    }

    const weg = await bis(page, (nom) => ({
      da: [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].some((tr) => (tr.getAttribute("data-ma") || "") === nom),
      n: document.querySelectorAll("table.stamm-mitarbeiter tbody tr").length,
    }), name, (x) => !x.da, 25);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { boite: boite.gelesen, apres: weg.lu },
        grund: `la fiche « ${name} » est toujours dans la table 25 s apres la confirmation · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }

    const retour = await neuLaden(page, o, "stamm");
    if (!retour.ok) return { statut: "FAIL", lu: { name }, grund: `apres rechargement, l ecran Stammdaten n est pas revenu : ${retour.grund}` };
    const nach = await stammLesen(page);
    if (nach && nach.zeilen.some((z) => z.name === name)) {
      return { statut: "FAIL", lu: { zeilen_nachher: nach.anzahl },
        grund: `la fiche « ${name} » revient apres rechargement : le retrait n a pas ete ecrit` };
    }
    if (retenu.ma === name) retenu.ma = null;
    return { statut: "PASS", lu: {
      name, zeilen_vorher: avant.anzahl, zeilen_nachher: nach && nach.anzahl,
      wort_verlangt: boite.gelesen.wort, titel: boite.gelesen.titel,
      text: boite.gelesen.text, details: boite.gelesen.details,
      nach_neuladen_abwesend: true, schreibungen: retour.schreibungen,
    } };
  },

  // ------------------------------------------------------------
  //  S81 · Stammdaten › « Sperrregel für die Planung ändern? ».
  //  Fiche : deux radios (nur_abgelaufen / auch_fehlend), une frage() qui
  //  previent (gefahr quand le regime devient strict), la porte
  //  dokumentRegelSetzen — qui refuse de reecrire le meme regime, sonne les
  //  nouveaux bloques et trace dokumentregel_geaendert.
  //
  //  CE GESTE NE BASCULE RIEN : IL OUVRE LA QUESTION, LA LIT, DIT NON,
  //  DESARME, ET IL REND BLOCKED SUR LE SECOND TEMPS.
  //
  //  Ce n est pas une prudence de style, c est ce que le code de la maison
  //  impose. La Sperrregel est le reglage de la maison ENTIERE : elle ne peut
  //  pas se jouer sur un objet d essai, et la basculer touche trois familles
  //  d objets TROUVES que rien ne remet en place :
  //
  //   ① LE REGIME LUI-MEME. L aller-retour d hier n etait protege par aucun
  //      try/finally : `frageBeantworten` a deja clique le bouton principal de
  //      la boite quand il echoue sur « la boite ne s est pas refermee », et
  //      l attente de 25 s rend faux meme quand l ecriture aboutit plus tard.
  //      Ces deux sorties quittaient le geste APRES que
  //      `sd.dokumentRegel = "auch_fehlend"` fut ecrit : tout Mitarbeiter a
  //      dossier incomplet devenait nicht planbar, le Wochenplan refusait ses
  //      Zuweisungen et la liberation de paie se fermait — pour toute
  //      l entreprise, jusqu a ce qu une main le remette.
  //
  //   ② LES CLOCHES — ET C ETAIT UN DEFAUT D APP, PAS UNE FATALITE DE
  //      RECETTE. `dokumentRegelSetzen` (verwaltung/repository.js) envoie une
  //      notification « nicht_planbar », prioritaite « wichtig », a CHAQUE
  //      Mitarbeiter qui devient bloque. Jusqu au 24.09 le retour vers le
  //      regime standard ne calculait `neuGesperrt` que dans l autre sens :
  //      la liste revenait vide, aucune cloche n etait retiree, et AUCUN
  //      chemin du depot ne venait derriere. Un aller-retour laissait donc un
  //      avis PERMANENT — affirmant « Nicht planbar » a un homme redevenu
  //      planifiable — dans les boites des hommes du monde VT2609, des objets
  //      que la recette n a pas fabriques. La porte a desormais sa SORTIE
  //      (§11.1 : elle reprend les cloches que le nouveau regime rend
  //      fausses ; banc src/modules/verwaltung/__tests__/agenten-be-sperrregel-
  //      die-glocke-nicht-planbar-kannte-keinen-rueckweg.test.js). Le sens qui
  //      LIBERE rend les boites telles qu il les a trouvees.
  //
  //   ③ LE JOURNAL. Chaque sens ecrit sa ligne `dokumentregel_geaendert` au
  //      Verlauf de la maison. Une trace ne se retire pas.
  //
  //  RESTENT ① — un lauf coupe entre l aller et le retour laisse la maison en
  //  regime strict — et ③, qu aucune main ne defait. Le geste ne bascule donc
  //  de lui-meme QUE dans la SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen :
  //  entre la photo A et sa restauration, et be-schluss.mjs refuse de tourner
  //  si un autre jeu d ecran vit sur la machine — aucun autre lot ne mesure
  //  pendant la fenetre). Hors d elle, il LIT ce que l ecran offre (les deux
  //  regimes, celui en vigueur, le droit qui rend la section), ouvre la
  //  question, la lit, dit NON, desarme, et rend BLOCKED en nommant ce qui
  //  manque.
  // ------------------------------------------------------------
  "verwaltung-sperrregel": async (page, o) => {
    const nav = await zumStamm(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const avant = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const radios = [...document.querySelectorAll('input[type=radio][name="dokregel"]')];
      if (!radios.length) return null;
      return {
        anzahl: radios.length,
        gewaehlt: radios.findIndex((r) => r.checked),
        gesperrt: radios.map((r) => !!r.disabled),
        labels: radios.map((r) => {
          const lab = r.closest("label");
          const b = lab && lab.querySelector("b");
          return n(b ? b.innerText : (lab ? lab.innerText : ""));
        }),
      };
    });
    if (!avant) {
      return { statut: "BLOCKED", lu: null,
        grund: 'la section « NACHWEISE — SPERRREGEL FÜR DIE PLANUNG » n est pas rendue : aucun input[type=radio][name="dokregel"] a l ecran (darfDokumentRegel refuse le role de la session ; DOKUMENTREGEL_ROLLEN = master, chefin, teamleiter, verwaltung)' };
    }
    if (avant.anzahl < 2) return { statut: "FAIL", lu: avant, grund: "la section ne porte qu un seul regime : il n y a rien a basculer" };
    if (avant.gewaehlt < 0) return { statut: "FAIL", lu: avant, grund: "aucun des deux regimes n est coche : l ecran ne dit pas le regime en vigueur" };

    // ============================================================
    //  ON VA AUSSI LOIN QUE LE MONDE LE PERMET : JUSQU A LA QUESTION.
    //
    //  Le tour precedent s arretait a la lecture des deux radios et rendait
    //  BLOCKED. C etait honnete, mais court : la fiche decrit une chaine —
    //  radio, PUIS question « Sperrregel für die Planung ändern? » (gefahr
    //  quand le regime vise est le strict, avec le detail « Sperrt sofort alle
    //  Mitarbeiter mit unvollständiger Akte »), PUIS seulement la porte. Or
    //  `dokRegelWechseln` (grep ce nom dans src/legacy/App.jsx) s ecrit
    //  « if(!await frage(…))return; » : tant qu on REPOND NON, la fonction
    //  sort AVANT `dokumentRegelSetzen`. Rien n est ecrit, aucune cloche ne
    //  part, aucune ligne de Verlauf ne nait.
    //  On ouvre donc la question, on la LIT, et on dit non. Le second temps
    //  (la bascule elle-meme) reste injoue, et le motif dit pourquoi.
    //
    //  LE NON EST GARANTI PAR TROIS CHEMINS (frageAbbrechen : « Abbrechen »,
    //  la croix, Echap) et, sans `eingabe`, `frage()` rend un BOOLEEN (grep
    //  « const aufloesen = (ja, texte) » dans src/lib/frage.js) : il n y a pas
    //  ici le piege du « {ok:false} truthy ».
    //
    //  ============================================================
    //  MAIS OUVRIR CETTE QUESTION, C EST ARMER UNE DETENTE.
    //  Sa reponse OUI ecrit `dokumentRegel` pour l entreprise entiere. Et
    //  `frageBeantworten`, qu APPELLENT les gestes suivants de ce lot, clique
    //  `.m-actions .btn-prim` quoi qu il arrive — c est-a-dire, sur cette
    //  boite-la, « Regel ändern ». Une question laissee ouverte ici serait
    //  donc CONFIRMEE par le geste d apres : la bascule partirait sans que
    //  personne ne l ait voulue, avec ses cloches « nicht_planbar » a chaque
    //  Mitarbeiter reel, sa ligne au Verlauf, et aucun chemin de retour.
    //
    //  ET LA RAISON QUE LE TOUR PRECEDENT DONNAIT EST FAUSSE. Il ecrivait,
    //  quand la boite ne se montrait pas : « frage() a mis la question en file
    //  faute d hote monte, donc rien n est ecrit ». L hote EST monte —
    //  `FrageHost` s abonne au montage (grep `frageHostSetzen` dans
    //  src/components/FrageHost.jsx) et `frage()` ne remplit sa
    //  `warteschlange` que s il n y a PAS d abonne (grep
    //  « if (abonnent) abonnent(eintrag); » dans src/lib/frage.js). Une boite
    //  qu on ne VOIT pas en 12 s existe donc : derriere une autre (FrageHost
    //  ne rend que `liste[0]`), ou peinte plus tard. Elle reste ARMEE.
    //
    //  TROIS REGLES EN DECOULENT, ET ELLES SONT TENUES CI-DESSOUS :
    //   ① on n arme jamais derriere la boite d un autre geste ;
    //   ② tout chemin de sortie passe par le desarmement (`fragenRaeumen`
    //      dans un `finally`) ;
    //   ③ si le desarmement echoue, le verdict est FAIL et le motif NOMME le
    //      bouton qu aucune main ne doit toucher. Une remise en etat ratee ne
    //      se commente pas dans un champ a cote d un vert : elle se declare.
    // ============================================================
    const schonOffen = await page.evaluate(() => {
      const m = document.querySelector(".modal.frage-box");
      if (!m) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return { titel: n((m.querySelector(".modal-h b") || {}).innerText),
        knopf: n((m.querySelector(".m-actions .btn-prim") || {}).innerText) };
    });
    if (schonOffen) {
      return { statut: "BLOCKED", lu: { ...avant, fremde_frage: schonOffen },
        grund: `RIEN N A ETE ARME. Une question d un geste precedent est encore devant l ecran (« ${schonOffen.titel} », bouton principal « ${schonOffen.knopf} ») : la question de la Sperrregel s ouvrirait DERRIERE elle (FrageHost ne rend que liste[0]) et le geste suivant du lot, qui clique toujours « .m-actions .btn-prim », confirmerait « Regel ändern » pour toute la maison. La boite se ferme a la main par « Abbrechen », puis ce geste se rejoue` };
    }

    // 24.09.2026 — LA SEQUENCE FINALE LEVE LES QUATRE RAISONS DU REFUS.
    // (a) le reglage est unique : on le RAMENE et on le relit ; (b) les
    // cloches « nicht_planbar » du retour et (d) les deux lignes
    // `dokumentregel_geaendert` sont effacees par la restauration de la
    // sauvegarde prise juste avant (state:notifv2 et state:eventlog sont dans
    // STATE_KEYS, app:stammdaten dans la photo) ; (c) aucun autre lot ne
    // mesure pendant la fenetre. Le geste s y joue en entier.
    if (SCHLUSS_PHASE === "spielen") {
      let verdikt = null, jet = null, raeumung = null;
      try { verdikt = await sperrregelHinUndZurueck(page, o, avant); }
      catch (e) { jet = String((e && e.message) || e).slice(0, 300); }
      finally { raeumung = await fragenRaeumen(page, 5); }
      // Le regime, relu une DERNIERE fois, quoi qu il soit arrive.
      const schluss = await sperrregelLesen(page, o);
      const zurueck = schluss.bekannt && schluss.index === avant.gewaehlt;
      if (!zurueck || jet || !(raeumung && raeumung.ok)) {
        return { statut: "FAIL", lu: { ...avant, verdikt_ohne_pruefung: verdikt, jet, raeumung, schluss },
          grund: `SEQUENCE FINALE : ${jet ? `le geste s est interrompu (« ${jet} ») ; ` : ""}${!(raeumung && raeumung.ok) ? "une question de la maison reste peut-etre ouverte ; " : ""}`
            + (zurueck ? `le regime est relu revenu a « ${avant.labels[avant.gewaehlt]} »`
              : `LE REGIME N EST PAS REVENU : la maison est en « ${schluss.bekannt ? avant.labels[schluss.index] : "(illisible)"} » au lieu de « ${avant.labels[avant.gewaehlt]} ». La restauration de la sauvegarde de la sequence le ramene ; a defaut, Stammdaten › Sperrregel › « ${avant.labels[avant.gewaehlt]} » › Regel ändern, par un profil de DOKUMENTREGEL_ROLLEN`) };
      }
      verdikt.lu = { ...(verdikt.lu || {}), frage_geraeumt: raeumung, regime_schluss: avant.labels[schluss.index] };
      return verdikt;
    }

    const ziel = avant.gewaehlt === 0 ? 1 : 0;   // l AUTRE regime, celui qu on ne veut pas poser
    const marke = await toastWache(page);
    const klick = await page.evaluate((i) => {
      const radios = [...document.querySelectorAll('input[type=radio][name="dokregel"]')];
      const r = radios[i];
      if (!r || r.disabled) return false;
      r.scrollIntoView({ block: "center", behavior: "instant" });
      // La surface se mesure APRES le defilement : un radio hors ecran reste
      // « clique » sans que personne n ait pu le cliquer.
      const b = r.getBoundingClientRect();
      if (!(b.width > 0 && b.height > 0)) return false;
      r.click(); return true;
    }, ziel);
    if (!klick) {
      return { statut: "BLOCKED", lu: { ...avant, ziel },
        grund: `le radio du regime « ${avant.labels[ziel]} » n a pas de surface a l ecran ou est desactive : la question ne peut meme pas etre ouverte` };
    }

    // A PARTIR D ICI UNE QUESTION DE LA MAISON EST ARMEE. Le corps du geste
    // vit dans `spiel` pour qu AUCUN de ses retours ne puisse sortir sans
    // passer par le desarmement du `finally` ci-dessous.
    const spiel = async () => {
    const box = await frageLesen(page, 12);
    if (!box.ok) {
      // PAS DE BOITE EN 12 s NE VEUT PAS DIRE PAS DE QUESTION. L hote est
      // monte (voir l en-tete) : la question existe, derriere une autre ou
      // peinte plus tard, et le `finally` la refermera — le compte des boites
      // fermees (`frage_geraeumt`) le dira. On mesure donc ici ce qui compte
      // vraiment : le regime a-t-il bouge ?
      const unveraendert = await bis(page, () => {
        const radios = [...document.querySelectorAll('input[type=radio][name="dokregel"]')];
        return { gewaehlt: radios.findIndex((r) => r.checked) };
      }, null, (x) => x.gewaehlt === avant.gewaehlt, 10);
      return { statut: "FAIL",
        lu: { ...avant, nach_dem_klick: unveraendert.lu },
        grund: unveraendert.ok
          ? `le clic sur « ${avant.labels[ziel]} » ne montre AUCUNE question en 12 s (.modal.frage-box) alors que la fiche en fait le premier temps (grep « const dokRegelWechseln » dans src/legacy/App.jsx). Le regime coche est relu inchange : rien n a ete ecrit. Voir « frage_geraeumt » — si une boite a ete fermee au desarmement, elle etait bien la, simplement invisible en 12 s`
          : `le clic sur « ${avant.labels[ziel]} » ne montre AUCUNE question ET le regime a change (${avant.gewaehlt} → ${unveraendert.lu && unveraendert.lu.gewaehlt}) : la bascule se serait ecrite SANS la question que la fiche exige — DEFAUT GRAVE, la maison est passee en « ${avant.labels[ziel]} » et attend une main` };
    }

    // ============================================================
    //  LA BOITE LUE EST-ELLE LA NOTRE ? Le texte de la question est
    //  `text:tt(dokumentRegelLabel(r))` (grep « const dokRegelWechseln » dans
    //  src/legacy/App.jsx), exactement la chaine que le <b> du radio porte
    //  deja (grep « name=\"dokregel\" » : le <b> est dans le <span> qui suit) :
    //  la comparaison tient dans les six langues du poste, sans qu aucun mot
    //  allemand n y soit ecrit en dur.
    //
    //  MAIS ELLE NE TIENT PAS TELLE QUELLE — C EST LA MEME CHAINE, PAS LE MEME
    //  RENDU. Le <b> vit dans `<label className="lbl">`, et `.lbl` porte
    //  `text-transform:uppercase` (grep « .lbl{font-size:var(--fs-xxs) » dans
    //  src/styles.js) qu AUCUNE regle ne remet a `none` pour ce <b>. La boite,
    //  elle, rend son texte dans un `<p className="frage-t">` (grep
    //  « frage-t » dans src/components/Bestaetigen.jsx) dont la regle de style
    //  ne porte aucun `text-transform`. `innerText` rend le texte TEL QUE
    //  PEINT : capitales d un cote, casse normale de l autre. L egalite
    //  stricte d hier echouait donc a CHAQUE tour, et ce geste n aurait plus
    //  jamais rendu son BLOCKED honnete — il aurait accuse l app d avoir
    //  ouvert la mauvaise boite. C est la lecon du 17.09 (« un format qui ne
    //  colle pas se lit comme une absence »), en capitales cette fois.
    //
    //  On normalise donc LES DEUX COTES, avec la meme normalisation que la
    //  maison emploie pour le mot a retaper (grep « const normWort » dans
    //  src/lib/frage.js : trim, toUpperCase, puis İ et ı ramenes a I, parce
    //  qu un poste en turc casse autrement le meme mot).
    // ============================================================
    const gleichesWort = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim()
      .toUpperCase().replace(/[İı]/g, "I");
    if (box.gelesen.text && avant.labels[ziel]
      && gleichesWort(box.gelesen.text) !== gleichesWort(avant.labels[ziel])) {
      return { statut: "FAIL", lu: { ...avant, ziel, frage: box.gelesen, erwarteter_text: avant.labels[ziel],
        verglichen: { boite: gleichesWort(box.gelesen.text), radio: gleichesWort(avant.labels[ziel]) } },
        grund: `la boite ouverte apres le clic sur « ${avant.labels[ziel]} » ne porte pas le texte de ce regime mais « ${box.gelesen.text} » (titre « ${box.gelesen.titel} », bouton « ${box.gelesen.knopf} ») : ce n est pas la question de la fiche, et rien ne doit lui etre repondu OUI. Les deux textes sont compares SANS la casse (le <b> du radio est peint en capitales par « .lbl{…text-transform:uppercase} » dans src/styles.js), donc l ecart est reel` };
    }

    // ============================================================
    //  LE BORD QUE LA FICHE NOMME, ET QU ON PEUT VERIFIER SANS RIEN ECRIRE :
    //  « si regime strict, gefahr:true ». `gefahr` ne se lit pas a la couleur
    //  (elle depend du theme) mais au PICTOGRAMME, qui est ecrit en dur :
    //  « 🗑 » quand gefahr, « ? » sinon (grep « gefahr ? "🗑" : "?" » dans
    //  src/components/Bestaetigen.jsx). Et l ordre des regimes est fixe par le
    //  magasin, non par la langue : grep « export const DOKUMENT_REGELN » dans
    //  src/modules/verwaltung/logic.js rend ["nur_abgelaufen","auch_fehlend"],
    //  donc le radio d INDEX 1 est le strict. `dokRegelWechseln` passe
    //  « gefahr:r==="auch_fehlend" » : la question du strict DOIT porter 🗑,
    //  celle du standard un « ? ».
    //
    //  ET LE DEFAUT PAR DEFAUT DE L HOTE NE FAUSSE PAS CETTE LECTURE : grep
    //  « gefahr={aktuelle.gefahr !== false} » dans src/components/FrageHost.jsx
    //  — toute question SANS `gefahr` explicite est peinte en danger. Ici
    //  l appelant le passe toujours, `false` compris, donc les deux sens se
    //  distinguent vraiment.
    // ============================================================
    const ic = await page.evaluate(() => {
      const el = document.querySelector(".modal.frage-box .modal-h .antrag-ic");
      return el ? String(el.innerText || "").trim() : null;
    });
    const gefahrErwartet = ziel === 1;      // index 1 = « auch_fehlend », le strict
    const zu = await frageAbbrechen(page);
    if (!zu.ok) {
      return { statut: "FAIL", lu: { ...avant, frage: box.gelesen },
        grund: "la question « Sperrregel für die Planung ändern? » ne se referme par AUCUN des trois chemins (Abbrechen, croix, Echap) : la boite reste devant l ecran et bloque les gestes suivants du lot" };
    }
    // RIEN NE DOIT AVOIR BOUGE : ni le regime coche, ni une ecriture en vol,
    // ni un toast. Les trois sont mesures, aucun n est affirme.
    const nach = await bis(page, () => {
      const radios = [...document.querySelectorAll('input[type=radio][name="dokregel"]')];
      return { gewaehlt: radios.findIndex((r) => r.checked) };
    }, null, (x) => x.gewaehlt === avant.gewaehlt, 10);
    const stille = await antwortAbwarten(page, marke, { sekunden: 4, nachlauf: 0 });
    if ((ic === "🗑") !== gefahrErwartet) {
      return { statut: "FAIL", lu: { ...avant, ziel, frage: box.gelesen, piktogramm: ic, gefahr_erwartet: gefahrErwartet },
        grund: `la question du regime « ${avant.labels[ziel]} » (index ${ziel}, DOKUMENT_REGELN[${ziel}] = ${ziel === 1 ? "auch_fehlend" : "nur_abgelaufen"}) porte le pictogramme « ${ic} » : ${gefahrErwartet ? "le regime strict doit etre pose comme un DANGER (🗑) — grep « gefahr:r===\"auch_fehlend\" » dans src/legacy/App.jsx et « gefahr ? \"🗑\" : \"?\" » dans src/components/Bestaetigen.jsx" : "le regime standard ne doit PAS etre pose comme un danger (« ? » attendu)"}` };
    }
    if (!nach.ok) {
      return { statut: "FAIL", lu: { ...avant, frage: box.gelesen, nach_dem_nein: nach.lu },
        grund: `apres un NON a la question, l ecran coche « ${avant.labels[nach.lu && nach.lu.gewaehlt >= 0 ? nach.lu.gewaehlt : avant.gewaehlt]} » au lieu de « ${avant.labels[avant.gewaehlt]} » : ou bien la bascule s est ecrite malgre le refus (grep « const dokRegelWechseln » dans src/legacy/App.jsx : « if(!await frage(…))return; » doit sortir AVANT dokumentRegelSetzen), ou bien l ecran ment sur le regime en vigueur — dans les deux cas la maison est a relire a la main, et si elle est passee en « ${avant.labels[ziel]} » il faut l y ramener par un profil de DOKUMENTREGEL_ROLLEN` };
    }

    // L ecran offre le geste, la session en a le droit, la question a ete lue
    // — et le SECOND temps reste injoue, volontairement. On dit tout.
    return { statut: "BLOCKED", lu: {
      regimes: avant.labels,
      regime_in_kraft: avant.labels[avant.gewaehlt],
      regime_index: avant.gewaehlt,
      radios_gesperrt: avant.gesperrt,
      recht_da: true,
      frage_geoeffnet: true,
      frage_titel: box.gelesen.titel,
      frage_text: box.gelesen.text,
      frage_details: box.gelesen.details,
      frage_knopf: box.gelesen.knopf,
      frage_gefahr: ic === "🗑",
      frage_piktogramm: ic,
      nein_wie: zu.wie,
      gefahr_erwartet: gefahrErwartet,
      nichts_geschrieben: { regime_unveraendert: nach.ok, kein_toast: stille.stumm, toasts: stille.toasts },
      gespielt: false,
      was_fehlt: "une maison d essai (ou une decision du pupitre) : la bascule ecrit sur le monde trouve, pour toute la maison a la fois",
    },
    grund: "PREMIER TEMPS JOUE, SECOND TEMPS REFUSE. Le radio du regime oppose a bien ouvert la question de la fiche "
      + `(« ${box.gelesen.titel} » · « ${box.gelesen.text} » · bouton « ${box.gelesen.knopf} » · pictogramme « ${ic} »), et la recette y a repondu NON (${zu.wie}) : `
      + "grep « const dokRegelWechseln » dans src/legacy/App.jsx — « if(!await frage(…))return; » sort alors AVANT dokumentRegelSetzen ; le regime coche est relu inchange et aucun toast n est venu. "
      + "LA BASCULE ELLE-MEME NE SE JOUE PAS, et ce n est pas un manque de droit : (a) le reglage est UNIQUE pour toute la maison, il n existe aucun objet d essai a basculer ; "
      + "(b) dokumentRegelSetzen (grep « export async function dokumentRegelSetzen » dans src/modules/verwaltung/repository.js) envoie une cloche « nicht_planbar » a CHAQUE Mitarbeiter que le regime strict bloque en plus — le sens qui LIBERE les reprend depuis le 24.09 (sortie §11.1), mais le sens STRICT, lui, pose bel et bien un avis « wichtig » dans la boite d hommes que la recette n a pas fabriques ; "
      + "(c) huit profils mesurent EN MEME TEMPS sur ce staging — un regime strict en vigueur une a trois minutes (le temps que l ecriture retombe) fausserait la planification et la liberation de paie de tous les autres lots ; "
      + "(d) chaque sens laisse sa ligne « dokumentregel_geaendert » au Verlauf de la maison. "
      + `L ecran EST la et le droit EST accorde (regimes lus : ${JSON.stringify(avant.labels)}, en vigueur : « ${avant.labels[avant.gewaehlt]} »). `
      + "PRECONDITION NOMMEE : la SEQUENCE FINALE (24.09 : JOSAN_V10_SCHLUSSSEQUENZ=spielen, apres la sauvegarde relue et avant sa restauration — ce geste y joue alors l aller-retour entier, relu, et la restauration efface cloches et lignes), ou une maison d essai (un locataire dedie) ou un creneau ou aucun autre lot ne mesure ; hors sequence, le geste se joue a la main, "
      + "par un profil de DOKUMENTREGEL_ROLLEN (master, chefin, teamleiter, verwaltung), qui bascule, relit le radar « WER IST NICHT PLANBAR », rebascule, "
      + "et laisse la porte reprendre elle-meme, au retour, les cloches « nicht_planbar » posees entre-temps. Aucun autre lot du balayage ne peut semer cette precondition : elle n est pas un objet, c est l etat de la maison." };
    };

    // ============================================================
    //  LE DESARMEMENT — il passe AVANT le verdict, et il peut le renverser.
    //
    //  `finally` : meme un jet (page gelee, contexte detruit par une
    //  navigation) laisse la boite se refermer. Et si elle ne se referme pas,
    //  le geste ne rend pas son BLOCKED honnete par-dessus une maison armee :
    //  il rend FAIL, il NOMME la boite restee a l ecran et le bouton qu aucune
    //  main ne doit toucher, et il dit le geste qui repare. C est la lecon du
    //  mois : une remise en etat qui echoue n est pas une note en marge d un
    //  vert, c est le verdict lui-meme.
    // ============================================================
    let verdikt = null;
    let jet = null;
    let raeumung = null;
    try { verdikt = await spiel(); }
    catch (e) { jet = String((e && e.message) || e).slice(0, 300); }
    finally { raeumung = await fragenRaeumen(page, 5); }
    if (!raeumung || !raeumung.ok) {
      return { statut: "FAIL",
        lu: { ...avant, ziel, raeumung, verdikt_ohne_raeumung: verdikt && verdikt.statut, jet },
        grund: "LA MAISON RESTE ARMEE, ET C EST LE VERDICT. La question « Sperrregel für die Planung ändern? » "
          + `a ete ouverte sur le regime « ${avant.labels[ziel]} » et `
          // « Je n ai pas pu regarder » et « elle ne se ferme pas » menent au
          // meme geste de reparation, mais pas au meme recit : le pupitre doit
          // savoir si la boite a ETE VUE ouverte ou si l ecran etait illisible.
          + (raeumung && raeumung.blind
            ? `l ecran n a PAS pu etre relu pour le prouver refermee (« ${raeumung.blind} » — ${raeumung.warum}) : `
              + `chemins du NON essayes avant de perdre la vue : ${JSON.stringify(raeumung.wege)}. `
            : `ne s est refermee par AUCUN des trois chemins du NON (Abbrechen, croix, Echap — essais : ${JSON.stringify(raeumung && raeumung.wege)}). `)
          + (raeumung && raeumung.blind
            ? "OBJET PEUT-ETRE RESTE CASSE, ET C EST LE MEME TRAITEMENT : une boite « .modal.frage-box » peut vivre encore a l ecran de ce profil"
            : "OBJET RESTE CASSE : une boite « .modal.frage-box » vit encore a l ecran de ce profil")
          + " ; son bouton principal est « Regel ändern » et il ECRIT dokumentRegel pour TOUTE l entreprise "
          + "(cloches « nicht_planbar » a chaque Mitarbeiter bloque, ligne au Verlauf, aucun chemin de retour). "
          + "GESTE QUI REPARE, A LA MAIN ET TOUT DE SUITE : sur ce poste, fermer la boite par « Abbrechen » ou par Echap — ne JAMAIS toucher son bouton principal — "
          + `puis relire le radio coche : il doit rester « ${avant.labels[avant.gewaehlt]} ». Tant que la boite est la, aucun autre geste de ce lot ne doit etre joue : `
          + "le premier qui appelle frageBeantworten cliquerait « Regel ändern »." };
    }
    if (jet) {
      return { statut: "FAIL", lu: { ...avant, ziel, frage_geraeumt: raeumung },
        grund: `le geste s est interrompu sur un jet pendant que la question etait ouverte : « ${jet} ». La boite a bien ete refermee ensuite (${JSON.stringify(raeumung.wege)}), donc rien n a ete ecrit ; le geste est a rejouer` };
    }
    verdikt.lu = { ...(verdikt.lu || {}), frage_geraeumt: raeumung };
    return verdikt;
  },

  // ------------------------------------------------------------
  //  S81 · Stammdaten › le journal filtre — relire ses propres ecritures.
  //  Fiche : une LECTURE. `VerlaufView nurDomaenen={["verwaltung",
  //  "antraege","dateien"]}` — trois domaines, ceux ou la Verwaltung ecrit
  //  reellement, et aucun geste de correction.
  //
  //  LE BORD QUE LA FICHE NOMME EST LA PREUVE : le domaine « stammdaten »
  //  (le retrait d un Mitarbeiter, la Sperrregel) N APPARAIT PAS ici. Les
  //  gestes S80/S81 de ce lot viennent justement d ecrire dans « stammdaten »
  //  quelques minutes plus tot : leur ABSENCE dit que le filtre tient.
  //  On lit le domaine par son ICONE — 🗂️ verwaltung, 📨 antraege, 📎
  //  dateien (VerlaufView.jsx:67-71) — parce que le libelle, lui, est traduit.
  //
  //  UN JOURNAL VIDE N EST PAS UNE PREUVE. La condition d entree se contentait
  //  de `.vlf-zahl`, qui est rendu MEME A ZERO ENTREE (VerlaufView.jsx:488) —
  //  `.vlf-liste`, lui, ne nait qu avec un groupe de jour. Un filtre casse, un
  //  magasin verlauf illisible ou une liste de domaines vide donnaient donc
  //  anzahl:0, ikonen:[], fremde:[] — c est-a-dire PASS. Le geste exige
  //  desormais du CONTENU, et rend BLOCKED quand il n y en a pas : on ne
  //  conclut pas « le filtre tient » d un ecran qui ne montre rien.
  //  Et `stammdaten_sichtbar` n est plus AFFIRME, il est MESURE : le domaine
  //  « stammdaten » n a pas d icone au catalogue, `dIc` retombe donc sur « • »
  //  (VerlaufView.jsx:74) — une icone que le controle des etrangeres attrape
  //  deja — et son libelle sort en clair, ce que la seconde mesure relit.
  // ------------------------------------------------------------
  "verwaltung-eigener-verlauf": async (page, o) => {
    const nav = await zumStamm(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    // VerlaufView est chargee paresseusement (faul) : elle passe par son
    // squelette avant de rendre sa liste.
    const da = await bis(page, () => ({
      liste: !!document.querySelector(".vlf-liste"),
      zaehler: !!document.querySelector(".vlf-zahl"),
      skelett: !!document.querySelector(".vlf-skel"),
    }), null, (x) => !x.skelett && x.liste, 30);
    if (!da.ok) {
      const nur = da.lu && da.lu.zaehler && !da.lu.liste;
      return { statut: "BLOCKED", lu: da.lu,
        grund: nur
          ? "le journal filtre est bien rendu (.vlf-zahl) mais ne porte AUCUNE liste d entrees (.vlf-liste absent) : rien a mesurer, et un ecran vide ne prouve pas que le filtre a trois domaines tient"
          : 'aucun journal filtre sous l ecran Stammdaten en 30 s (ni .vlf-liste, ni .vlf-zahl) : la condition d affichage est view==="stamm" && !allow.includes("verlauf") && EIGENE_VERLAUF_DOMAENEN[drole]' };
    }
    const lu = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const eintraege = [...document.querySelectorAll(".vlf-liste .vlf-e")];
      const doms = eintraege.map((e) => n((e.querySelector(".vlf-dom") || {}).innerText));
      return {
        anzahl: eintraege.length,
        zaehler: n((document.querySelector(".vlf-zahl") || {}).innerText),
        domaenen: [...new Set(doms)],
        ikonen: [...new Set(doms.map((d) => (d.match(/^\S+/) || [""])[0]))],
        beispiele: eintraege.slice(0, 5).map((e) => n(e.innerText).slice(0, 140)),
        korrekturknopf: !!document.querySelector(".vlf-korr-akt"),
        filter: !!document.querySelector(".vlf-filter"),
      };
    });
    if (!lu.anzahl) {
      return { statut: "BLOCKED", lu,
        grund: "le journal filtre ne rend AUCUNE entree (.vlf-liste present, zero .vlf-e) : il n y a rien a juger. Un ecran vide satisferait n importe quel controle d absence — on ne conclut pas de la que le filtre a trois domaines tient" };
    }
    const ERLAUBT = ["🗂️", "🗂", "📨", "📎"];
    const fremde = lu.ikonen.filter((i) => i && !ERLAUBT.includes(i));
    if (fremde.length) {
      return { statut: "FAIL", lu: { ...lu, fremde },
        grund: `le journal filtre rend un domaine hors des trois permis (icones etrangeres : ${JSON.stringify(fremde)}) — EIGENE_VERLAUF_DOMAENEN.verwaltung = verwaltung, antraege, dateien` };
    }
    // ============================================================
    //  MESURE, pas affirmation — et le seul mot allemand du fichier, PROUVE.
    //
    //  La jambe de STRUCTURE porte le verdict : « stammdaten » n a d entree ni
    //  dans DOMAENE_IC ni dans DOMAENE_LABEL (grep « const DOMAENE_IC » dans
    //  src/modules/verlauf/components/VerlaufView.jsx), donc `dIc` retombe sur
    //  « • » — une icone que le controle des etrangeres ci-dessus attrape
    //  DEJA et qui rend FAIL avant d arriver ici.
    //
    //  La jambe du MOT n est qu un renfort, et elle est legitime : faute
    //  d entree dans DOMAENE_LABEL, `dLabel` rend `tt("stammdaten")` (grep
    //  « const dLabel = » dans le meme fichier), et « stammdaten » N EST PAS
    //  dans src/i18n.auto.js (verifie : zero occurrence) — tt() le rend donc
    //  identique dans les six langues. Ce mot est un temoin, pas une
    //  traduction. Et il ne peut de toute facon accorder aucun PASS : les
    //  deux jambes ne savent que FAIRE ECHOUER.
    // ============================================================
    const stammdatenSichtbar = lu.domaenen.some((d) => /stammdaten/i.test(d)) || lu.ikonen.includes("•");
    if (stammdatenSichtbar) {
      return { statut: "FAIL", lu: { ...lu, stammdaten_sichtbar: true },
        grund: `le journal filtre laisse passer une entree du domaine « stammdaten » (domaines lus : ${JSON.stringify(lu.domaenen)}) — EIGENE_VERLAUF_DOMAENEN.verwaltung ne porte que verwaltung, antraege, dateien` };
    }
    return { statut: "PASS", lu: { ...lu, stammdaten_sichtbar: false,
      bemerkung: `${lu.anzahl} entree(s) relue(s), toutes dans les trois domaines permis (icones : ${JSON.stringify(lu.ikonen)}) et aucune du domaine stammdaten : le filtre a trois domaines tient sur un journal qui n est PAS vide` } };
  },

  // ------------------------------------------------------------
  //  S81 · Dokumente & Scheine › « ＋ Typ » — creer un Dokumenttyp.
  //  Fiche : Name*, Kategorie, « Warnung (Tage vor Ablauf) » en texte libre
  //  avec son apercu « J-60 · J-30 · J-7 », case Pflicht ; puis
  //  dokumentTypSpeichern (nom obligatoire, categorie connue, pas de
  //  doublon), et une colonne de plus dans la matrice ÜBERSICHT.
  // ------------------------------------------------------------
  "verwaltung-dokumenttyp-anlegen": async (page, o) => {
    const nav = await zuDokumente(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    // Un formulaire laisse ouvert par un geste precedent RETIRE « ＋ Typ »
    // (VerwaltungBereich.jsx:458) : un BLOCKED prononce avant cette remise au
    // calme accuserait l ecran de ne pas offrir ce qu il offre.
    const ruhe = await typFormRuhen(page);
    const avant = await registerLesen(page);
    if (!avant) return { statut: "BLOCKED", lu: null, grund: "la section du registre des Dokumenttypen est introuvable : aucune de ses trois ancres de structure n est a l ecran ([data-testid^=dokumenttyp-stufen-] une ligne du registre, [data-testid=dokumenttyp-warnstufen] son formulaire, [data-testid^=dokumenttyp-zurueck-] une ligne de corbeille) — le titre n est PAS interroge, il passe par tt()" };
    if (!avant.hatPlusTyp) {
      return { statut: "BLOCKED", lu: { ...avant, ruhe },
        grund: avant.formOffen
          ? `le bouton « ＋ Typ » n est pas rendu : un FORMULAIRE du registre reste ouvert et le retire (grep « {!form && <button className="btn-ghost sm no-print" » dans src/modules/verwaltung/components/VerwaltungBereich.jsx), et il ne s est ferme ni seul ni par « Abbrechen » (${ruhe.wie})`
          : "le bouton « ＋ Typ » (.sec-h button.btn-ghost du registre) n est pas rendu, aucun formulaire n etant ouvert" };
    }

    const fait = await probeTypAnlegen(page, PROBE_TYP, "60, 30, 7");
    if (!fait.ok) return { statut: "FAIL", lu: { zeilen_vorher: avant.zeilen.length }, grund: fait.grund };

    const retour = await neuLaden(page, o, "dokumente");
    if (!retour.ok) return { statut: "FAIL", lu: { name: fait.name }, grund: `apres rechargement, l ecran « Dokumente & Scheine » n est pas revenu : ${retour.grund}` };
    const nach = await registerLesen(page);
    const zeile = nach && nach.zeilen.find((z) => z.name === fait.name);
    if (!zeile) {
      return { statut: "FAIL", lu: { zeilen_vorher: avant.zeilen.length, zeilen_nachher: nach && nach.zeilen.length },
        grund: `le registre ne relit pas « ${fait.name} » apres rechargement : l ecriture n est pas partie` };
    }
    const ATTENDU = ["J-60", "J-30", "J-7"];
    if (JSON.stringify(zeile.stufen) !== JSON.stringify(ATTENDU)) {
      return { statut: "FAIL", lu: zeile,
        grund: `les paliers relus sont ${JSON.stringify(zeile.stufen)} au lieu de ${JSON.stringify(ATTENDU)} (warnungTageParsen : entiers, sans doublon, du plus large au plus serre)` };
    }
    // La colonne neuve dans la matrice ÜBERSICHT, que la fiche annonce.
    const spalte = await page.evaluate((nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zeilen = [...document.querySelectorAll("tr.vw-ma-zeile")];
      const t = zeilen.length ? zeilen[0].closest("table") : null;
      const kopf = t ? [...t.querySelectorAll("thead th")].map((th) => n(th.innerText).replace(/^[^\p{L}\p{N}]+/u, "")) : [];
      return { kopf_anzahl: kopf.length, spalte_da: kopf.includes(nom), ma_zeilen: zeilen.length };
    }, fait.name);
    return { statut: "PASS", lu: {
      name: fait.name, id: zeile.id, kategorie: zeile.kategorie, stufen: zeile.stufen, pflicht: zeile.pflicht,
      zeilen_vorher: avant.zeilen.length, zeilen_nachher: nach.zeilen.length,
      uebersicht: spalte, nach_neuladen: true, schreibungen: retour.schreibungen,
      // La fermeture du formulaire est CONSIGNEE, pas exigee : ce PASS ne
      // repose pas sur elle. Ce qui le porte est plus fort — le registre relu
      // APRES un `page.reload()` (voir `neuLaden`), qui detruit de toute facon
      // le formulaire et son etat React. Le drapeau reste lisible au pupitre
      // pour dire si la porte avait repondu AVANT le rechargement.
      formular_zu_vor_neuladen: fait.form_zu, formular_wie_vor_neuladen: fait.form_zu_wie,
      formular_durch_neuladen_zerstoert: true,
    } };
  },

  // ------------------------------------------------------------
  //  S82 · Dokumenttypen-Register › « ⚠ Pflicht » — armer/desarmer.
  //  Fiche : un clic par bascule ; la porte relit l etat ECRIT au moment de
  //  l appel (n°402 : deux clics rapides font deux bascules nettes), et
  //  l ecran porte l etat enfonce par aria-pressed.
  //
  //  LE STATUT SE LIT DANS aria-pressed, JAMAIS DANS LE LIBELLE : le bouton
  //  qui PROPOSE la bascule porte le mot « Pflicht » dans son title dans les
  //  DEUX etats (« Pflicht — Klick hebt auf » / « Klick macht dieses Dokument
  //  zur Pflicht »). Chercher ce mot dans la ligne attraperait le bouton, pas
  //  l etat.
  //
  //  On joue les deux sens, puis on LAISSE LE TYPE DESARME : un Pflicht arme
  //  ferme toutes les fonctions de tous les hommes qui n ont pas la piece.
  // ------------------------------------------------------------
  "verwaltung-dokumenttyp-pflicht": async (page, o) => {
    // ============================================================
    //  LA PORTE DE RETOUR SE CONSTATE AVANT, ET ELLE N EST PAS LE BOUTON.
    //
    //  Le second clic ramene bien `aria-pressed` — cette porte-la est jugee
    //  plus bas, et son echec rend FAIL. Mais la bascule a un SECOND effet,
    //  sur des objets qu aucun clic ne remet en place : sous le regime strict
    //  (« auch_fehlend »), un type Pflicht que personne ne possede rend les
    //  quinze hommes du monde VT2609 « nicht planbar » pendant toute la
    //  fenetre — voir l en-tete de `sperrregelLesen` pour la chaine de code.
    //  Sept autres profils mesurent en meme temps la planification et la
    //  liberation de paie : ils liraient des rouges que NOUS aurions poses.
    //  C est la lecon du 17.09 (« verifier la porte de retour avant de
    //  poser ») : on lit le regime AVANT de toucher au premier bouton, et
    //  s il est strict on ne pose rien.
    // ============================================================
    const regel = await sperrregelLesen(page, o);
    if (!regel.bekannt) {
      return { statut: "BLOCKED", lu: { sperrregel: regel },
        grund: "RIEN N A ETE POSE : le regime documentaire en vigueur n a pas pu etre lu, et on n arme pas « Pflicht » sans le connaitre. "
          + `Lecture tentee sur les radios de Stammdaten (input[type=radio][name="dokregel"]) : ${regel.grund}. `
          + "POURQUOI CELA COMPTE : sous le regime strict, un type Pflicht que personne ne possede sort TOUS les Mitarbeiter de la planification "
          + "(grep « if (typ.pflicht) return true » puis « if (dokumentRegel(einstellungen) === \"auch_fehlend\") » dans src/modules/verwaltung/logic.js), "
          + "et aucun clic ne rend aux autres lots les mesures faussees pendant la fenetre. "
          + "PRECONDITION NOMMEE : un profil qui voit la section « NACHWEISE — SPERRREGEL FÜR DIE PLANUNG » (droit darfDokumentRegel, "
          + "grep « DOKUMENTREGEL_ROLLEN » dans src/lib/roles.js : master, chefin, teamleiter, verwaltung), afin que le regime se lise sur les radios avant la bascule" };
    }
    if (regel.streng) {
      return { statut: "BLOCKED", lu: { sperrregel: regel },
        grund: "RIEN N A ETE POSE : la maison est en regime STRICT (le radio coche est DOKUMENT_REGELN[1] = « auch_fehlend », "
          + "grep « export const DOKUMENT_REGELN » dans src/modules/verwaltung/logic.js). Sous ce regime, armer « Pflicht » sur un type "
          + "que PERSONNE ne possede — et personne ne possede notre type d essai — pousse un motif « fehlt » pour CHAQUE Mitarbeiter "
          + "(grep « if (dokumentRegel(einstellungen) === \"auch_fehlend\") » dans le meme fichier, via « if (typ.pflicht) return true ») : "
          + "les quinze hommes du monde VT2609 deviennent « nicht planbar » le temps de la fenetre — 800 ms au mieux, jusqu a 25 s par sens, "
          + "et la file du magasin court une a trois minutes sous le balayage. Sept autres profils mesurent en ce moment la planification "
          + "et la liberation de paie : ils liraient des rouges poses par cette recette, et le second clic ne les leur rendrait pas. "
          + "PRECONDITION NOMMEE : soit la maison en regime standard (« nur_abgelaufen », DOKUMENT_REGELN[0]) le temps du geste — "
          + "un reglage unique pour toute l entreprise, qui ne se fabrique pas sur un objet d essai et que ce lot refuse de basculer "
          + "(voir « verwaltung-sperrregel ») — soit un creneau ou AUCUN autre lot ne mesure, soit une maison d essai. "
          + "Le geste se joue alors a la main : armer, relire le radar « WER IST NICHT PLANBAR », desarmer" };
    }
    const typ = await probeTypSicherstellen(page, o, PROBE_TYP, "60, 30, 7");
    if (!typ.ok) {
      return { statut: "BLOCKED", lu: null,
        grund: `aucun Dokumenttyp d essai a basculer (on ne bascule jamais un type du catalogue : un Pflicht arme ferme la planification de toute la maison) : ${typ.grund}` };
    }
    // LE MEME VERROU QUE DU COTE DES FICHES MITARBEITER, ET POUR LA MEME
    // RAISON : la fabrique a pu se tromper de ligne, et armer Pflicht sur un type du catalogue seme (Bahnarzt, les onze Prufungsscheine) fermerait des fonctions a des hommes du monde.
    // Un prefixe n est pas une promesse tant qu il n est pas oppose.
    if (!String(typ.name || "").startsWith(PROBE_TYP)) {
      return { statut: "BLOCKED", lu: { typ: typ.name, erwartetes_praefix: PROBE_TYP },
        grund: `le type retenu s appelle « ${typ.name} » et ne commence pas par « ${PROBE_TYP} » : « Pflicht » ne se bascule JAMAIS sur un type dont la recette ne peut pas prouver qu elle l a fabrique` };
    }
    const anfang = await zeileLesen(page, typ.name);
    if (!anfang.da) return { statut: "FAIL", lu: anfang, grund: `la ligne « ${typ.name} » n est pas au registre` };
    if (!anfang.hatPflichtKnopf) return { statut: "BLOCKED", lu: anfang, grund: "la colonne « Pflicht (sperrt alles) » ne porte aucun bouton [aria-pressed] sur cette ligne" };

    if (!(await zeileKnopfKlicken(page, typ.name, "pflicht"))) {
      return { statut: "FAIL", lu: anfang, grund: "la bascule Pflicht n a pas pu etre cliquee (desactivee ou sans surface a l ecran)" };
    }
    const arme = await bis(page, (n0) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
        const tr = z.closest("tr");
        const tds = [...tr.querySelectorAll("td")];
        const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
        if (erste !== n0) continue;
        const b = tr.querySelector("button[aria-pressed]");
        return { pressed: b ? b.getAttribute("aria-pressed") === "true" : null, label: b ? n(b.innerText) : null };
      }
      return { pressed: null, label: null };
    }, typ.name, (x) => x.pressed === !anfang.pressed, 25);
    if (!arme.ok) {
      return { statut: "FAIL", lu: { anfang, nach_erstem_klick: arme.lu },
        grund: `aria-pressed reste « ${arme.lu && arme.lu.pressed} » 25 s apres le premier clic · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }

    await warten(800);
    if (!(await zeileKnopfKlicken(page, typ.name, "pflicht"))) {
      return { statut: "FAIL", lu: { anfang, arme: arme.lu },
        grund: "la bascule Pflicht n a pas pu etre cliquee une seconde fois : LE TYPE D ESSAI RESTE ARME, le pupitre doit le desarmer" };
    }
    const zurueck = await bis(page, (n0) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
        const tr = z.closest("tr");
        const tds = [...tr.querySelectorAll("td")];
        const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
        if (erste !== n0) continue;
        const b = tr.querySelector("button[aria-pressed]");
        return { pressed: b ? b.getAttribute("aria-pressed") === "true" : null, label: b ? n(b.innerText) : null };
      }
      return { pressed: null, label: null };
    }, typ.name, (x) => x.pressed === anfang.pressed, 25);
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { anfang, arme: arme.lu, nach_zweitem_klick: zurueck.lu },
        grund: `le second clic ne ramene pas aria-pressed a « ${anfang.pressed} » en 25 s : LE TYPE D ESSAI RESTE ARME (n°402 : chaque clic relit pourtant l etat ecrit)` };
    }
    return { statut: "PASS", lu: {
      typ: typ.name, pressed_am_anfang: anfang.pressed,
      nach_erstem_klick: arme.lu, nach_zweitem_klick: zurueck.lu,
      zwei_klicks_zwei_wechsel: true,
      // Le regime sous lequel le geste a ete joue, lu AVANT le premier clic.
      // Le chemin qui mene ici est celui du regime STANDARD : un exemplaire
      // MANQUANT n y bloque personne, donc la fenetre d armement n a pu
      // toucher que des hommes qui possedent DEJA une piece de ce type —
      // c est-a-dire, dans ce monde, notre seule fiche « BE-Probe ».
      sperrregel: regel,
      bemerkung: "le type d essai est laisse DESARME, et il n a ete arme que sous le regime standard : un Pflicht arme sous le regime strict fermerait toutes les fonctions de tous les hommes",
    } };
  },

  // ------------------------------------------------------------
  //  S82 · Dokumenttypen-Register › « Warnung (Tage vor Ablauf) ».
  //  Fiche : saisie libre « 60, 30, 7 », apercu live « J-60 · J-30 · J-7 »,
  //  normalisation par warnungTageParsen (entiers 1..3650, sans doublon, du
  //  plus large au plus serre), trace dediee quand seuls les paliers changent.
  //
  //  On pose un escalier DESORDONNE ET AVEC UN DOUBLON (« 10, 90, 45, 90 »)
  //  pour que la normalisation se VOIE au registre : trois marches, triees,
  //  et le doublon tombe.
  // ------------------------------------------------------------
  "verwaltung-dokumenttyp-warnung": async (page, o) => {
    const typ = await probeTypSicherstellen(page, o, PROBE_TYP, "60, 30, 7");
    if (!typ.ok) return { statut: "BLOCKED", lu: null, grund: `aucun Dokumenttyp d essai a regler (on ne change pas l escalier d alerte d un type du catalogue) : ${typ.grund}` };
    // LE MEME VERROU QUE DU COTE DES FICHES MITARBEITER, ET POUR LA MEME
    // RAISON : la fabrique a pu se tromper de ligne, et reecrire l escalier d alerte d un type du catalogue changerait les avis J-30 / J-7 de toute la maison, sans retour.
    // Un prefixe n est pas une promesse tant qu il n est pas oppose.
    if (!String(typ.name || "").startsWith(PROBE_TYP)) {
      return { statut: "BLOCKED", lu: { typ: typ.name, erwartetes_praefix: PROBE_TYP },
        grund: `le type retenu s appelle « ${typ.name} » et ne commence pas par « ${PROBE_TYP} » : l escalier d alerte ne se reecrit JAMAIS sur un type dont la recette ne peut pas prouver qu elle l a fabrique` };
    }
    const avant = await zeileLesen(page, typ.name);
    if (!avant.da) return { statut: "FAIL", lu: avant, grund: `la ligne « ${typ.name} » n est pas au registre` };
    if (!avant.hatStift) return { statut: "BLOCKED", lu: avant, grund: "la ligne ne porte pas le bouton d edition « ✎ » (derniere cellule, button.linkbtn sans .del)" };

    if (!(await zeileKnopfKlicken(page, typ.name, "stift"))) {
      return { statut: "FAIL", lu: avant, grund: "le bouton « ✎ » n a pas pu etre clique (desactive ou sans surface a l ecran)" };
    }
    const form = await bis(page, () => ({ offen: !!document.querySelector(".kf-item.blau [data-testid=dokumenttyp-warnstufen]") }), null, (x) => x.offen, 12);
    if (!form.ok) return { statut: "FAIL", lu: avant, grund: "le formulaire d edition ne s ouvre pas ([data-testid=dokumenttyp-warnstufen] absent en 12 s)" };

    // ============================================================
    //  L ESCALIER VISE NE DOIT PAS ETRE CELUI QU ON TROUVE.
    //  Au rejeu, le type d essai porte deja « J-90 · J-45 · J-10 » — pose au
    //  tour precedent : l attente etait satisfaite des sa premiere lecture,
    //  avant que React ait traite « Speichern », et un enregistrement refuse
    //  rendait PASS. On choisit donc l escalier EN FONCTION de ce qui est la,
    //  et on exige que la ligne CHANGE.
    // ============================================================
    const A = { saisie: "10, 90, 45, 90", attendu: ["J-90", "J-45", "J-10"] };
    const B = { saisie: "8, 80, 40, 80", attendu: ["J-80", "J-40", "J-8"] };
    const schon = JSON.stringify(avant.stufen) === JSON.stringify(A.attendu);
    const SAISIE = schon ? B.saisie : A.saisie;
    const ATTENDU = schon ? B.attendu : A.attendu;
    if (JSON.stringify(avant.stufen) === JSON.stringify(ATTENDU)) {
      return { statut: "BLOCKED", lu: avant,
        grund: `la ligne porte deja ${JSON.stringify(ATTENDU)} avant toute saisie, et l autre escalier aussi : aucun des deux ne pourrait prouver que « Speichern » a ecrit` };
    }
    const pose = await page.evaluate((wert) => {
      const setze = (el, w) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const f = document.querySelector(".kf-item.blau [data-testid=dokumenttyp-warnstufen]");
      if (!f) return false;
      f.scrollIntoView({ block: "center", behavior: "instant" });
      setze(f, wert);
      return true;
    }, SAISIE);
    if (!pose) return { statut: "FAIL", lu: avant, grund: "le champ « Warnung (Tage vor Ablauf) » n a pas accepte la saisie" };

    // L apercu LIVE, avant tout enregistrement : la fiche le nomme.
    const vorschau = await bis(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const hints = [...document.querySelectorAll(".kf-item.blau .hint")].map((h) => n(h.innerText));
      return { hints };
    }, null, (x) => x.hints.some((h) => ATTENDU.every((m) => h.includes(m))), 8);
    // ET CET APERCU SE JUGE, IL NE SE CONSIGNE PAS. `vorschau_live: vorschau.ok`
    // partait dans `lu` a cote d un PASS qui ne le regardait pas : un apercu
    // mort passait pour vivant. Or la fiche en fait un temps de la fonction,
    // et il ne depend d AUCUNE porte — c est du `warnungTageParsen(form.
    // warnungTage)` peint par React a partir de l etat local (grep
    // « warnungTageParsen(form.warnungTage).map » dans VerwaltungBereich.jsx).
    // Huit secondes suffisent donc largement, et un silence est un vrai rouge,
    // pas une file qui n a pas retombe. Rien n a encore ete ecrit a ce stade :
    // le monde n est pas touche, il n y a pas de remise en etat a faire.
    if (!vorschau.ok) {
      // ON NE S EN VA PAS EN LAISSANT LE FORMULAIRE OUVERT, MEME SUR UN ROUGE :
      // ouvert, il retire « ＋ Typ » du registre et ferait rougir le geste
      // suivant pour une raison qui n est pas la sienne. « Abbrechen » n ecrit
      // rien — c est le seul chemin admis ici, jamais « Speichern ».
      const ruheRot = await typFormRuhen(page, 20);
      return { statut: "FAIL", lu: { typ: typ.name, saisie: SAISIE, attendu: ATTENDU, hints: (vorschau.lu && vorschau.lu.hints) || [],
        formular_zu: ruheRot.ok, formular_wie: ruheRot.wie },
        grund: `RIEN N A ETE ECRIT (le « Speichern » n a pas ete touche). La saisie « ${SAISIE} » a bien ete posee dans le champ `
          + `« Warnung (Tage vor Ablauf) » ([data-testid=dokumenttyp-warnstufen]), mais l APERCU LIVE que la fiche nomme ne montre pas `
          + `${JSON.stringify(ATTENDU)} en 8 s : les « .hint » du formulaire bleu rendent ${JSON.stringify((vorschau.lu && vorschau.lu.hints) || [])}. `
          + "Cet apercu ne passe par aucune porte — il est peint par React depuis l etat local du formulaire "
          + "(grep « warnungTageParsen(form.warnungTage).map » dans src/modules/verwaltung/components/VerwaltungBereich.jsx) : "
          + "son silence ne peut pas s expliquer par une file d ecriture qui n a pas retombe. "
          + (ruheRot.ok
            ? `REMISE EN ETAT FAITE : le formulaire a ete referme sans rien ecrire (${ruheRot.wie}), et « ＋ Typ » est revenu au registre.`
            : `OBJET RESTE CASSE : le formulaire d edition de « ${typ.name} » est reste OUVERT (${ruheRot.wie}) et il RETIRE le bouton `
              + "« ＋ Typ » du registre (grep « {!form && » dans VerwaltungBereich.jsx), donc les gestes suivants du lot liront « bouton absent ». "
              + "GESTE QUI REPARE, A LA MAIN : ecran « Dokumente & Scheine », section « DOKUMENTTYPEN — REGISTER », cliquer « Abbrechen » au bas "
              + "du formulaire bleu — jamais « Speichern »") };
    }

    // La guette AVANT le clic : le toast « ✓ Dokumenttyp gespeichert » vit
    // 2,6 s et serait deja mort au bout de l attente ci-dessous.
    const marke = await toastWache(page);
    const speichern = await page.evaluate(() => {
      // Le « Speichern » DU REGISTRE, retrouve par le champ des paliers :
      // l Unterlagenkasten ouvre lui aussi un `.kf-item.blau`.
      const anker = document.querySelector("[data-testid=dokumenttyp-warnstufen]");
      const f = anker ? anker.closest(".kf-item.blau") : null;
      const b = f && f.querySelector(".kf-lt-akt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!speichern) return { statut: "FAIL", lu: { vorschau: vorschau.lu }, grund: "le bouton « Speichern » du formulaire du registre est absent ou desactive" };

    // L ECHO LOCAL D ABORD (gratuit, immediat), LA PORTE ENSUITE : un refus de
    // `dokumentTypSpeichern` est synchrone et son toast « err » est deja la,
    // donc 8 s suffisent quand la ligne a bouge ; quand elle n a PAS bouge, on
    // paye la vraie attente — c est alors la seule chose qui explique le rouge.
    const nach = await bis(page, (n0) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
        const tds = [...z.closest("tr").querySelectorAll("td")];
        const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
        if (erste !== n0) continue;
        return { stufen: [...z.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)), formOffen: !!document.querySelector(".kf-item.blau") };
      }
      return { stufen: null, formOffen: !!document.querySelector(".kf-item.blau") };
    }, typ.name,
    // Le CHANGEMENT, pas seulement l arrivee : l escalier vise a ete choisi
    // pour differer de celui qui etait la, et la lecture doit le voir bouger.
    (x) => JSON.stringify(x.stufen) === JSON.stringify(ATTENDU)
      && JSON.stringify(x.stufen) !== JSON.stringify(avant.stufen), 45);
    const antwort = await antwortAbwarten(page, marke,
      nach.ok ? { sekunden: 8, nachlauf: 0 } : { sekunden: 90, nachlauf: 20 });
    if (antwort.refus) {
      return { statut: "FAIL", lu: { stufen_vorher: avant.stufen, gelesen: nach.lu, saisie: SAISIE, attendu: ATTENDU, toasts: antwort.toasts },
        grund: `« Speichern » refuse par la porte : « ${antwort.refus} » — l escalier d alerte n a pas ete ecrit` };
    }
    if (!nach.ok) {
      return { statut: "FAIL", lu: { stufen_vorher: avant.stufen, gelesen: nach.lu, saisie: SAISIE, attendu: ATTENDU, toasts: antwort.toasts },
        grund: `le registre relit ${JSON.stringify(nach.lu && nach.lu.stufen)} au lieu de ${JSON.stringify(ATTENDU)} 45 s apres « Speichern » · ${antwortWort(antwort)}` };
    }
    // ============================================================
    //  ON NE S EN VA PAS EN LAISSANT LE FORMULAIRE OUVERT.
    //  La ligne du registre bouge des que le magasin applique en LOCAL ; la
    //  porte, elle, peut repondre une a trois minutes plus tard, et c est son
    //  retour seul qui ferme le formulaire (`setForm(null)`,
    //  VerwaltungBereich.jsx:399). Partir sur la seule ligne, c est laisser
    //  derriere soi un formulaire ouvert — et le formulaire ouvert RETIRE le
    //  « ＋ Typ » du registre (ligne 458). C est LA cause du rouge du second
    //  tour sur « verwaltung-dokumenttyp-loeschen-retour », qui ne trouvait
    //  plus de quoi fabriquer son type d essai. La fermeture est donc attendue
    //  ici, et elle vaut accuse : elle prouve que la porte a repondu.
    //
    //  ET ELLE SE JUGE, ELLE NE SE CONSIGNE PAS. `formular_zu: ruhe.ok` etait
    //  range dans `lu` a cote d un PASS inconditionnel : la signature exacte
    //  de la faute de la semaine — un drapeau calcule qui RACONTE l echec
    //  pendant que le statut reste vert. Quand `typFormRuhen` rend
    //  « ni fermeture ni annulation », la porte n a PAS repondu : le PASS ne
    //  reposerait plus que sur l echo local du magasin (doctrine B), et le
    //  formulaire reste ouvert derriere nous — ce qui RETIRE « ＋ Typ »
    //  (grep « {!form && » dans VerwaltungBereich.jsx) et refabrique le rouge
    //  du second tour sur le geste suivant. Une remise en etat ratee est le
    //  verdict, pas une note en marge.
    // ============================================================
    const ruhe = await typFormRuhen(page);
    if (!ruhe.ok) {
      return { statut: "FAIL", lu: { typ: typ.name, stufen_vorher: avant.stufen, saisie: SAISIE,
        stufen_nachher: nach.lu.stufen, attendu: ATTENDU, formular_zu: false, formular_wie: ruhe.wie, formular_lu: ruhe.lu,
        tuer_antwort: antwort.antwort, tuer_nach_s: antwort.nach_s },
        grund: "LA REMISE EN ETAT A ECHOUE, ET C EST LE VERDICT. L escalier d alerte a bien ete relu "
          + `(${JSON.stringify(nach.lu.stufen)}), mais le FORMULAIRE D EDITION du Dokumenttyp « ${typ.name} » `
          + `est reste OUVERT a l ecran de ce profil : ni la porte ne l a referme, ni « Abbrechen » n y est parvenu (${ruhe.wie}). `
          + "DEUX CONSEQUENCES, et la seconde est la plus grave : (1) le retour de la porte n a jamais ete constate — "
          + "`setForm(null)` n est atteint qu APRES `await vw.dokumentTypSpeichern(form)` (grep « const speichern = async () » dans "
          + "src/modules/verwaltung/components/VerwaltungBereich.jsx), donc rien ne prouve que l ecriture est partie plutot que peinte en local ; "
          + "(2) tant que ce formulaire est ouvert, le bouton « ＋ Typ » n existe PAS dans le DOM (il est rendu sous « {!form && … } » "
          + "dans la meme section), et tout geste suivant du lot qui a besoin de fabriquer un Dokumenttyp d essai lira « bouton absent ». "
          + `OBJET RESTE CASSE : le formulaire d edition de « ${typ.name} », section « DOKUMENTTYPEN — REGISTER » de l ecran `
          + "« Dokumente & Scheine ». GESTE QUI REPARE, A LA MAIN : sur cet ecran, cliquer « Abbrechen » au bas du formulaire bleu "
          + "(il ne fait que refermer, il n ecrit rien), puis verifier que « ＋ Typ » est revenu en tete de la section." };
    }
    return { statut: "PASS", lu: {
      typ: typ.name, stufen_vorher: avant.stufen, saisie: SAISIE,
      vorschau_live: vorschau.ok, vorschau_text: ((vorschau.lu && vorschau.lu.hints) || []).slice(0, 2),
      stufen_nachher: nach.lu.stufen, attendu: ATTENDU,
      normalisierung: `« ${SAISIE} » → ${ATTENDU.join(" · ")} : le doublon tombe, l escalier se trie du plus large au plus serre`,
      escalier_gewechselt: JSON.stringify(nach.lu.stufen) !== JSON.stringify(avant.stufen),
      tuer_antwort: antwort.antwort, tuer_nach_s: antwort.nach_s,
      // Ce drapeau est desormais une CONDITION du PASS, plus un commentaire :
      // le chemin qui mene ici est celui ou `ruhe.ok` est vrai.
      formular_zu: ruhe.ok, formular_wie: ruhe.wie, formular_zu_geprueft: true,
      aus_tour_vorher: !!typ.ausTourVorher, typ_wie: typ.wie || null,
    } };
  },

  // ------------------------------------------------------------
  //  S82 · Dokumenttypen-Register › 🗑 supprimer et ↩ rendre un Dokumenttyp.
  //  Fiche : si des documents portent encore le type, une boite
  //  d INFORMATION et aucune saisie ; sinon frage() « Dokumenttyp löschen —
  //  warum? (Pflicht) » avec motif obligatoire, le type demenage dans
  //  dokumentTypenPapierkorb EN GARDANT SON ID, et « ↩ Wiederherstellen » le
  //  ramene avec un motif — pour VERWALTUNG_RUECKWEG_ROLLEN seulement.
  //
  //  On joue sur un type d essai DEDIE, jamais celui des autres gestes :
  //  ainsi ni l ordre du lauf ni un rejeu partiel ne se genent.
  //  LA PREUVE FINALE EST L ID : un type qui revient avec une autre Kennung
  //  ne serait plus retrouve par les documents deja saisis.
  //
  //  LE ROUGE DU SECOND TOUR NE VENAIT PAS D ICI (« aucun Dokumenttyp d essai
  //  a supprimer … le bouton « ＋ Typ » est absent ») : le bouton n etait pas
  //  absent, il etait RETIRE par le formulaire que le geste precedent avait
  //  laisse ouvert (VerwaltungBereich.jsx:458 : « {!form && …} »). La cause
  //  est traitee chez `typFormRuhen` et chez le geste des paliers ; il reste
  //  ici les deux dettes que ce rouge cachait :
  //   ① SI NOTRE TYPE DORT EN CORBEILLE depuis un tour precedent, on le RAMENE
  //      au lieu d en empiler un jumeau (lecon du rejeu) — et la corbeille se
  //      lit enfin, `registerLesen` ne la perdant plus sous son <details>
  //      ferme ;
  //   ② LA PORTE DU RETOUR SE VERIFIE AVANT LE RETRAIT. « ↩ Wiederherstellen »
  //      n est rendu qu a VERWALTUNG_RUECKWEG_ROLLEN (grep « if (!darf) return
  //      null » dans RueckwegKnopf.jsx), tandis que le 🗑 est offert a tout le
  //      monde : jouer l aller sans le droit du retour laisserait le type en
  //      corbeille pour de bon. Quand la corbeille porte deja une ligne, la
  //      reponse se lit AVANT de cliquer ; quand elle est vide, l ecran ne dit
  //      rien — on ne retire alors que NOTRE type marque, jamais Pflicht (il
  //      ne ferme donc personne en corbeille), et le tour suivant le ramene.
  // ------------------------------------------------------------
  "verwaltung-dokumenttyp-loeschen-retour": async (page, o) => {
    const typ = await probeTypSicherstellen(page, o, PROBE_TYP_KORB, "30, 7");
    if (!typ.ok) return { statut: "BLOCKED", lu: null, grund: `aucun Dokumenttyp d essai a supprimer (on ne supprime jamais un type du catalogue seme) : ${typ.grund}` };
    // LE MEME VERROU QUE DU COTE DES FICHES MITARBEITER, ET POUR LA MEME
    // RAISON : la fabrique a pu se tromper de ligne, et le 🗑 envoie a la corbeille, et le chemin du retour est reserve a VERWALTUNG_RUECKWEG_ROLLEN.
    // Un prefixe n est pas une promesse tant qu il n est pas oppose.
    if (!String(typ.name || "").startsWith(PROBE_TYP_KORB)) {
      return { statut: "BLOCKED", lu: { typ: typ.name, erwartetes_praefix: PROBE_TYP_KORB },
        grund: `le type retenu s appelle « ${typ.name} » et ne commence pas par « ${PROBE_TYP_KORB} » : le 🗑 ne se joue JAMAIS sur un type dont la recette ne peut pas prouver qu elle l a fabrique : le retour n est pas offert a tous les profils` };
    }
    const avant = await zeileLesen(page, typ.name);
    if (!avant.da) return { statut: "FAIL", lu: avant, grund: `la ligne « ${typ.name} » n est pas au registre` };
    if (!avant.hatPapierkorb) return { statut: "BLOCKED", lu: avant, grund: "la ligne ne porte pas le bouton 🗑 (derniere cellule, button.linkbtn.del)" };

    // ON NE POSE PAS UN FAIT DONT LE RETOUR N EST PAS OUVERT. `typ.rueckweg_da`
    // dit qu on vient JUSTEMENT de s en servir pour ramener notre type ; sinon
    // on interroge la corbeille telle qu elle est.
    const rueckweg = typ.rueckweg_da ? { bekannt: true, da: true, wie: "le retour vient d etre joue pour ramener notre type" }
      : await page.evaluate(() => {
        const korb = document.querySelector("details.vw-korb");
        if (!korb) return { bekannt: false, da: null, wie: "aucune corbeille rendue (elle ne nait qu avec une ligne) : le droit au retour ne se lit pas d avance" };
        const zeilen = [...korb.querySelectorAll("tbody tr")].length;
        if (!zeilen) return { bekannt: false, da: null, wie: "corbeille rendue mais vide" };
        return { bekannt: true, zeilen,
          da: !!korb.querySelector('[data-testid^="dokumenttyp-zurueck-"]'),
          wie: "lu sur les lignes deja en corbeille" };
      });
    if (rueckweg.bekannt && rueckweg.da === false) {
      return { statut: "BLOCKED", lu: { zeile: avant, rueckweg },
        grund: `RIEN N A ETE POSE : la corbeille porte ${rueckweg.zeilen} ligne(s) et AUCUNE ne rend « ↩ Wiederherstellen » ([data-testid^=dokumenttyp-zurueck-]) — grep « if (!darf) return null » dans src/modules/verwaltung/components/RueckwegKnopf.jsx avec darfRueckweg = VERWALTUNG_RUECKWEG_ROLLEN.includes(rolle) — grep « const darfRueckweg = » dans src/modules/verwaltung/components/VerwaltungBereich.jsx ; master, chefin, verwaltung. Le 🗑 du registre, lui, est offert sans garde (grep « title={tt("Dokumenttyp löschen")} » dans le meme fichier : aucun « darf » ne l entoure) : le jouer sous ce profil laisserait le type en corbeille sans chemin de retour` };
    }

    // La guette s arme AVANT le 🗑 : le refus « Dokumenttyp noch in Gebrauch »
    // passe par une boite, mais le retrait lui-meme repond par un toast de
    // 2,6 s (« 🗑 Dokumenttyp entfernt — im Papierkorb », VerwaltungBereich.jsx:451).
    const markeWeg = await toastWache(page);
    if (!(await zeileKnopfKlicken(page, typ.name, "papierkorb"))) {
      return { statut: "FAIL", lu: avant, grund: "le bouton 🗑 n a pas pu etre clique (desactive ou sans surface a l ecran)" };
    }
    // ON REGARDE LA BOITE AVANT D Y REPONDRE. Si c est la boite d INFORMATION
    // (aucun champ de motif, aucun mot a retaper), l app a refuse le retrait
    // EN AMONT parce que des documents portent encore ce type — c est ce que
    // la fiche decrit, pas un defaut. On la referme et on rend BLOCKED.
    const vorLesung = await frageLesen(page);
    if (!vorLesung.ok) {
      return { statut: "FAIL", lu: null,
        grund: `la question « Dokumenttyp löschen — warum? (Pflicht) » ne s ouvre pas apres le clic sur 🗑 : ${vorLesung.grund}` };
    }
    if (!vorLesung.gelesen.grundFeld && !vorLesung.gelesen.wort) {
      await frageSchliessen(page);
      return { statut: "BLOCKED", lu: vorLesung.gelesen,
        grund: `la boite ouverte n est pas la question du retrait mais la boite d INFORMATION « ${vorLesung.gelesen.titel} » (aucune saisie, un seul bouton « ${vorLesung.gelesen.knopf} ») : des documents portent encore ce type et l app refuse le retrait AVANT de demander un motif — « ${vorLesung.gelesen.text} ». Le type d essai n a pas pu etre retire, donc ni rendu : le geste reste injouable tant que sa piece n est pas retiree du dossier` };
    }
    const boite = await frageBeantworten(page, {
      anker: "verwaltung-dokumenttyp-loeschen-retour",
      was: "retrait du Dokumenttyp d essai vers le Papierkorb",
    });
    if (!boite.ok) {
      return { statut: boite.gelesen ? "FAIL" : "BLOCKED", lu: boite.gelesen || vorLesung.gelesen,
        grund: `la question « Dokumenttyp löschen — warum? (Pflicht) » n a pas abouti : ${boite.grund}` };
    }
    if (!boite.gelesen.grundFeld) {
      return { statut: "FAIL", lu: { vor_der_antwort: vorLesung.gelesen, beim_ausfuellen: boite.gelesen },
        grund: "la boite du retrait ne demande aucun motif alors que la fiche le declare obligatoire" };
    }

    // L ECHO LOCAL D ABORD, LA PORTE ENSUITE — et la porte est ce qui EXPLIQUE
    // un echo qui ne vient pas. Un refus (droit, collision) se cite alors mot
    // pour mot, au lieu de rendre « rien n a bouge » sur une porte qui avait
    // dit « non » a la seconde 1.
    const weg = await bis(page, (n0) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nom = (tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const roh = tds[0] ? (String(tds[0].innerText || "") || String(tds[0].textContent || "")) : "";
        return n(roh.split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "");
      };
      const imRegister = [...document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')]
        .some((z) => nom(z.closest("tr")) === n0);
      const korb = document.querySelector("details.vw-korb");
      // Un <details> ferme ne rend rien de cliquable : on l ouvre, comme une
      // main le ferait, avant de chercher le bouton du retour. Et tant qu il
      // est ferme, innerText y rend « » — d ou le repli sur textContent
      // ci-dessus, qui tient meme au tour de boucle ou l ouverture n a pas
      // encore ete repeinte.
      if (korb && !korb.open) korb.open = true;
      const txt = (el) => (el ? n(String(el.innerText || "") || String(el.textContent || "")) : null);
      const imKorb = korb ? [...korb.querySelectorAll("tbody tr")].map((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const zurueck = tr.querySelector('[data-testid^="dokumenttyp-zurueck-"]');
        return { name: nom(tr), grund: tds[3] ? txt(tds[3]) : null, entfernt: tds[2] ? txt(tds[2]) : null,
          id: zurueck ? String(zurueck.getAttribute("data-testid")).replace("dokumenttyp-zurueck-", "") : null };
      }) : [];
      return { imRegister, korbDa: !!korb, imKorb, n0 };
    }, typ.name, (x) => !x.imRegister && x.imKorb.some((k) => k.name === x.n0), 45);
    const antwortWeg = await antwortAbwarten(page, markeWeg,
      weg.ok ? { sekunden: 8, nachlauf: 0 } : { sekunden: 90, nachlauf: 20 });
    if (antwortWeg.refus) {
      return { statut: "FAIL", lu: { zeile: avant, gelesen: weg.lu, toasts: antwortWeg.toasts },
        grund: `le retrait de « ${typ.name} » est refuse par la porte : « ${antwortWeg.refus} » (dokumentTypLoeschen) — le type reste au registre, le monde n a pas bouge` };
    }
    if (!weg.ok) {
      return { statut: "FAIL", lu: weg.lu,
        grund: `45 s apres la confirmation, « ${typ.name} » n est pas passe du registre a la corbeille (lu : ${JSON.stringify(weg.lu)}) · ${antwortWort(antwortWeg)}` };
    }
    const imKorb = weg.lu.imKorb.find((k) => k.name === typ.name);
    if (!imKorb.id) {
      return { statut: "BLOCKED", lu: { korb: weg.lu.imKorb },
        grund: `le type EST a la corbeille, mais aucun bouton « ↩ Wiederherstellen » ([data-testid=dokumenttyp-zurueck-…]) n y est rendu : le retour est reserve a VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung) et la session ne porte pas ce role — le type d essai RESTE en corbeille` };
    }

    const markeRet = await toastWache(page);
    const clicRetour = await page.evaluate((id) => {
      const korb = document.querySelector("details.vw-korb");
      if (korb && !korb.open) korb.open = true;
      const b = document.querySelector(`[data-testid="dokumenttyp-zurueck-${id}"]`);
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    }, imKorb.id);
    if (!clicRetour) {
      return { statut: "FAIL", lu: { korb: weg.lu.imKorb },
        grund: "le bouton « ↩ Wiederherstellen » n a pas pu etre clique (desactive ou sans surface a l ecran) — le type d essai reste en corbeille" };
    }
    const boite2 = await frageBeantworten(page, {
      anker: "verwaltung-dokumenttyp-loeschen-retour",
      was: "retour du Dokumenttyp d essai, le registre doit le retrouver avec la meme Kennung",
    });
    if (!boite2.ok) return { statut: "FAIL", lu: { korb: imKorb, boite: boite2.gelesen }, grund: `la question du retour n a pas abouti : ${boite2.grund}` };
    const retour = await bis(page, (arg) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nom = (tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const roh = tds[0] ? (String(tds[0].innerText || "") || String(tds[0].textContent || "")) : "";
        return n(roh.split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "");
      };
      const treffer = [...document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')]
        .find((z) => nom(z.closest("tr")) === arg.nom);
      const korb = document.querySelector("details.vw-korb");
      const nochImKorb = korb ? [...korb.querySelectorAll('[data-testid^="dokumenttyp-zurueck-"]')]
        .some((b) => String(b.getAttribute("data-testid")).endsWith(arg.id)) : false;
      return { imRegister: !!treffer,
        id: treffer ? String(treffer.getAttribute("data-testid")).replace("dokumenttyp-stufen-", "") : null,
        nochImKorb };
    }, { nom: typ.name, id: imKorb.id }, (x) => x.imRegister && !x.nochImKorb, 45);
    const antwortRet = await antwortAbwarten(page, markeRet,
      retour.ok ? { sekunden: 8, nachlauf: 0 } : { sekunden: 90, nachlauf: 20 });
    if (antwortRet.refus) {
      return { statut: "FAIL", lu: { korb: imKorb, gelesen: retour.lu, toasts: antwortRet.toasts },
        grund: `le retour est refuse par la porte : « ${antwortRet.refus} » (dokumentTypWiederherstellen) — LE TYPE D ESSAI RESTE EN CORBEILLE ; c est notre objet marque, jamais Pflicht, et le tour suivant le ramenera par probeTypSicherstellen` };
    }
    if (!retour.ok) {
      return { statut: "FAIL", lu: { korb: imKorb, gelesen: retour.lu },
        grund: `45 s apres le retour, « ${typ.name} » n est pas revenu au registre, ou il reste aussi en corbeille (lu : ${JSON.stringify(retour.lu)}) · ${antwortWort(antwortRet)} — LE TYPE D ESSAI PEUT RESTER EN CORBEILLE : c est notre objet marque, jamais Pflicht, et le tour suivant le ramene` };
    }
    const selbeKennung = retour.lu.id === imKorb.id;
    return { statut: selbeKennung ? "PASS" : "FAIL", lu: {
      typ: typ.name, typ_wie: typ.wie || null, aus_tour_vorher: !!typ.ausTourVorher,
      rueckweg_vor_dem_akt: rueckweg,
      id_vor_dem_loeschen: avant.id, id_im_korb: imKorb.id, id_nach_dem_retour: retour.lu.id,
      korb_grund: imKorb.grund, korb_entfernt: imKorb.entfernt,
      frage_loeschen: boite.gelesen, frage_retour: boite2.gelesen, selbe_kennung: selbeKennung,
      tuer_loeschen: antwortWeg.antwort, tuer_retour: antwortRet.antwort,
      welt_wie_vorher: "le type d essai est revenu au registre : le monde finit ou il a commence",
    }, grund: selbeKennung ? undefined
      : `le type revient avec une AUTRE Kennung (${imKorb.id} → ${retour.lu.id}) : les documents deja saisis ne le retrouveraient pas` };
  },

  // ------------------------------------------------------------
  //  S83 · Unterlagenkasten › « Funktionen bearbeiten ».
  //  Fiche : « 🧩 Funktionen: … · ✎ bearbeiten », un champ
  //  « Komma-getrennt », puis funktionenSetzen qui REMPLACE la liste et
  //  trace funktionen_gesetzt avec l avant et l apres. Champ libre : aucune
  //  validation de format.
  //
  //  ON JOUE SUR LE MITARBEITER D ESSAI : retirer « 150 SA » a un homme du
  //  monde le sortirait de ses Schichten (funktionenVon → maPlanbar).
  // ------------------------------------------------------------
  "verwaltung-funktionen": async (page, o) => {
    const ma = await probeMitarbeiterSicherstellen(page, o);
    if (!ma.ok) {
      return { statut: "BLOCKED", lu: null,
        grund: `aucun Mitarbeiter d essai a qui poser des Funktionen (on ne touche pas au registre de terrain d un homme du monde) : ${ma.grund}` };
    }
    // VERROU DUR AVANT UNE ECRITURE QUI SORT UN HOMME DE SES SCHICHTEN.
    // `funktionenSetzen` REMPLACE la liste : retirer « 150 SA » a un homme du
    // monde le rend non planbar (funktionenVon → maPlanbar). On n ecrit que
    // sur une fiche qui porte notre marque.
    if (!String(ma.name || "").startsWith(PROBE_MA)) {
      return { statut: "BLOCKED", lu: { name: ma.name },
        grund: `la fiche retenue s appelle « ${ma.name} » et ne commence pas par « ${PROBE_MA} » : funktionenSetzen REMPLACE le registre de terrain, et ne se joue jamais sur un homme du monde` };
    }
    const offen = await kastenOeffnen(page, o, ma.name);
    if (!offen.ok) return { statut: "BLOCKED", lu: offen, grund: offen.grund };
    const avant = await kastenLesen(page);
    if (!avant) return { statut: "BLOCKED", lu: null, grund: "l Unterlagenkasten n est pas rendu (aucun select.inp.w-text dans un .sec-h .sec-act)" };

    const ouvrir = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
      const sec = sel && sel.closest("section.sec");
      const zeile = sec && sec.querySelector(".sec-b .kf-item-z");
      const b = zeile && zeile.querySelector("button.linkbtn");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    });
    if (!ouvrir) return { statut: "BLOCKED", lu: avant, grund: "la ligne « 🧩 Funktionen » ne porte pas le bouton « ✎ bearbeiten » (.kf-item-z button.linkbtn)" };
    const form = await bis(page, () => ({ offen: !!document.querySelector(".kf-lt-form input.inp") }), null, (x) => x.offen, 12);
    if (!form.ok) return { statut: "FAIL", lu: avant, grund: "le champ « Funktionen (Komma-getrennt) » ne s ouvre pas (.kf-lt-form input.inp absent en 12 s)" };

    // ============================================================
    //  UNE VALEUR QUI NE PEUT PAS PREEXISTER.
    //
    //  `probeMitarbeiterSicherstellen` REUTILISE la fiche d essai d un lauf
    //  precedent. Cette fiche porte deja « 100 SI · 325 BÜP », ecrit au tour
    //  d avant : au deuxieme lauf, l attente etait satisfaite des sa premiere
    //  lecture — avant meme que React ait traite le clic sur « Speichern » —
    //  et la relecture apres rechargement l etait aussi. Un funktionenSetzen
    //  refuse (porte, file retenue, toast « ⛔ Nicht gesendet ») rendait PASS.
    //  On ajoute donc une marque du LAUF, on refuse d avancer si elle est
    //  deja la, et on exige que la ligne CHANGE.
    // ============================================================
    const MARKE = "BE-" + Date.now().toString(36);
    const LISTE = `100 SI, 325 BÜP, ${MARKE}`;
    const vorherZeile = avant.funktionenZeile || "";
    if (vorherZeile.includes(MARKE)) {
      return { statut: "BLOCKED", lu: { vorher: vorherZeile, marke: MARKE },
        grund: `la ligne des Funktionen porte DEJA la marque « ${MARKE} » avant toute ecriture : impossible de distinguer ce que ce lauf ecrit de ce qu il a trouve` };
    }
    const pose = await page.evaluate((wert) => {
      const setze = (el, w) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const f = document.querySelector(".kf-lt-form input.inp");
      if (!f) return false;
      f.scrollIntoView({ block: "center", behavior: "instant" });
      setze(f, wert);
      return true;
    }, LISTE);
    if (!pose) return { statut: "FAIL", lu: avant, grund: "le champ des Funktionen n a pas accepte la saisie" };
    await warten(300);

    const speichern = await page.evaluate(() => {
      const b = document.querySelector(".kf-lt-form .kf-lt-akt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!speichern) return { statut: "FAIL", lu: avant, grund: "le bouton « Speichern » des Funktionen est absent ou desactive" };

    const nach = await bis(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
      const sec = sel && sel.closest("section.sec");
      const zeile = sec && sec.querySelector(".sec-b .kf-item-z");
      return { text: zeile ? n(zeile.innerText) : null,
        lage: sec ? [...sec.querySelectorAll('[data-testid="funktions-lage"] .kf-item')].map((k) => n(k.innerText).slice(0, 160)) : [],
        formOffen: !!document.querySelector(".kf-lt-form input.inp") };
    }, null,
    // La marque n existait dans AUCUN monde avant cette seconde : elle ne peut
    // pas venir du tour precedent, et `x.text !== vorherZeile` interdit qu une
    // lecture d avant le clic satisfasse l attente.
    (x) => !!x.text && x.text !== vorherZeile && x.text.includes(MARKE)
      && x.text.includes("100 SI") && x.text.includes("325 B"), 25);
    if (!nach.ok) {
      return { statut: "FAIL", lu: { vorher: vorherZeile, gelesen: nach.lu, saisie: LISTE, marke: MARKE },
        grund: `la ligne des Funktionen ne CHANGE pas pour porter « 100 SI », « 325 BÜP » et la marque « ${MARKE} » 25 s apres « Speichern » (lue avant : « ${vorherZeile} ») · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }

    const retour = await neuLaden(page, o, "dokumente");
    if (!retour.ok) return { statut: "FAIL", lu: nach.lu, grund: `apres rechargement, l ecran « Dokumente & Scheine » n est pas revenu : ${retour.grund}` };
    const wieder = await kastenOeffnen(page, o, ma.name);
    if (!wieder.ok) return { statut: "FAIL", lu: nach.lu, grund: `apres rechargement, l Unterlagenkasten de « ${ma.name} » ne se rouvre pas : ${wieder.grund}` };
    const endgueltig = await kastenLesen(page);
    const zeileOk = endgueltig && endgueltig.funktionenZeile
      && endgueltig.funktionenZeile.includes(MARKE)
      && endgueltig.funktionenZeile.includes("100 SI") && endgueltig.funktionenZeile.includes("325 B");
    if (!zeileOk) {
      return { statut: "FAIL", lu: { vor_neuladen: nach.lu.text, nach_neuladen: endgueltig && endgueltig.funktionenZeile, marke: MARKE },
        grund: `apres rechargement, la ligne des Funktionen ne porte pas la liste posee avec sa marque « ${MARKE} » : l ecriture n est pas partie` };
    }
    return { statut: "PASS", lu: {
      mitarbeiter: ma.name, vorher: vorherZeile, saisie: LISTE, marke_des_laufs: MARKE,
      nachher: endgueltig.funktionenZeile, zeile_hat_sich_geaendert: endgueltig.funktionenZeile !== vorherZeile,
      lage: endgueltig.lage,
      nach_neuladen: true, schreibungen: retour.schreibungen,
    } };
  },

  // ------------------------------------------------------------
  // ------------------------------------------------------------
  //  S83 · Unterlagenkasten › « ＋ Dokument hinzufügen » — deposer une piece.
  //  Fiche : le Mitarbeiter doit avoir ete CHOISI (S21 : plus aucune
  //  preselection), le type aussi — sinon « Bitte das Pflichtfeld ausfüllen :
  //  Dokumenttyp » et RIEN n est ecrit. Puis Dokumenttyp*, Ausgestellt am,
  //  Ablaufdatum (vide = unbefristet), Notiz ; la piece nait « ungeprueft ».
  //
  //  ON JOUE LES DEUX BORDS : d abord le refus sans type (la piece ne doit
  //  PAS naitre), ensuite le depot complet, relu apres rechargement.
  //
  //  TROIS CHOSES ONT CHANGE ICI, ET AUCUNE N EST COSMETIQUE.
  //
  //  ① CHAQUE VISEE EST CADREE SUR SA SECTION. `document.querySelector` rend
  //     le PREMIER du document, et `<DokumentTypen>` (le registre, avec son
  //     propre `.kf-item.blau .fp-form`) est rendu AVANT l Unterlagenkasten
  //     dans DokumenteTab (VerwaltungBereich.jsx:235-262). Tant que le
  //     formulaire du registre reste ouvert — et une sauvegarde qui jette n
  //     atteint jamais son `setForm(null)` (l.396-400) — toutes les visees du
  //     geste tombaient sur LUI : le clic « sans type » du bord ① pressait le
  //     « Speichern » du DOKUMENTTYP, et le bord ② cherchait le nom du type
  //     dans la liste des CATEGORIES. On part donc du select du Mitarbeiter,
  //     on remonte a sa `section.sec`, et on ne cherche que dedans — avec un
  //     refus prealable si un `.kf-item.blau` traine HORS de cette section.
  //
  //  ② LE COMPTE SE TRANCHE. « une carte dont le titre contient le nom du
  //     type existe » etait vrai AVANT le clic au rejeu : le geste n est pas
  //     idempotent, rien ne retire la piece du tour precedent. Les deux
  //     comptes etaient calcules, rapportes, et jamais compares. On exige une
  //     piece DE PLUS, et surtout une NOTIZ qui porte la marque de ce lauf —
  //     le seul texte que la recette controle et que le tour d avant ne peut
  //     pas avoir laisse.
  //
  //  ③ LES DATES NE SE COMPARENT PLUS COMME DES CHAINES. La carte rend
  //     `tag(iso)` → `dateLabel` → `toLocaleDateString(activeLocale(),
  //     {year:"2-digit"})` : « 01.10.26 », jamais « 01.10.2026 ». Le controle
  //     litteral d hier etait donc faux A TOUS LES COUPS, et le geste rendait
  //     systematiquement FAIL apres avoir pourtant depose la piece et l avoir
  //     retrouvee. On extrait les deux dates par un motif tolerant — l ordre
  //     et le separateur suivent la langue du poste — on normalise l annee a
  //     quatre chiffres, et on compare aux ISO posees.
  // ------------------------------------------------------------
  "verwaltung-dokument-hinzufuegen": async (page, o) => {
    const typ = await probeTypSicherstellen(page, o, PROBE_TYP, "60, 30, 7");
    if (!typ.ok) return { statut: "BLOCKED", lu: null, grund: `aucun Dokumenttyp d essai a deposer : ${typ.grund}` };
    const ma = await probeMitarbeiterSicherstellen(page, o);
    if (!ma.ok) {
      return { statut: "BLOCKED", lu: null,
        grund: `aucun Mitarbeiter d essai sur le dossier duquel deposer (on ne depose pas une piece d essai dans la Personalakte d un homme du monde) : ${ma.grund}` };
    }
    // Verrou dur : `dokumentSpeichern({...form, mitarbeiterId: maId})` ecrit
    // dans une Personalakte. Jamais celle d un homme du monde.
    if (!String(ma.name || "").startsWith(PROBE_MA)) {
      return { statut: "BLOCKED", lu: { name: ma.name },
        grund: `la fiche retenue s appelle « ${ma.name} » et ne commence pas par « ${PROBE_MA} » : une piece d essai ne se depose pas dans la Personalakte d un homme du monde` };
    }
    const offen = await kastenOeffnen(page, o, ma.name);
    if (!offen.ok) return { statut: "BLOCKED", lu: offen, grund: offen.grund };
    const avant = await kastenLesen(page);
    if (!avant) return { statut: "BLOCKED", lu: null, grund: "l Unterlagenkasten n est pas rendu" };
    if (!avant.hatPlusDokument) return { statut: "BLOCKED", lu: avant, grund: "le bouton « ＋ Dokument hinzufügen » (.sec-b .kf-lt-akt button.btn-ghost.sm) n est pas rendu" };

    // ① LE CADRE. Un formulaire bleu ouvert ailleurs sur l ecran — celui du
    // registre des Dokumenttypen, le plus souvent — capterait toutes les
    // visees globales. On refuse d avancer plutot que d ecrire chez lui.
    const fremdesFormular = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
      const sec = sel && sel.closest("section.sec");
      if (!sec) return { ok: false, grund: "kein_kasten" };
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const fremde = [...document.querySelectorAll(".kf-item.blau")].filter((f) => !sec.contains(f));
      return { ok: true, anzahl: fremde.length,
        abschnitte: fremde.map((f) => {
          const s2 = f.closest("section.sec");
          return n(((s2 && s2.querySelector(".sec-t")) || {}).innerText);
        }) };
    });
    if (!fremdesFormular.ok) return { statut: "BLOCKED", lu: fremdesFormular, grund: "l Unterlagenkasten n est pas rendu (aucun select.inp.w-text dans un .sec-h .sec-act)" };
    if (fremdesFormular.anzahl) {
      return { statut: "BLOCKED", lu: fremdesFormular,
        grund: `${fremdesFormular.anzahl} formulaire(s) « .kf-item.blau » sont ouverts HORS de l Unterlagenkasten (section(s) : ${JSON.stringify(fremdesFormular.abschnitte)}) — le registre des Dokumenttypen precede l Unterlagenkasten dans le document, et un « Speichern » vise globalement ecrirait chez lui. Le pupitre doit refermer ce formulaire` };
    }

    const ouvrir = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
      const sec = sel && sel.closest("section.sec");
      const akt = [...sec.querySelectorAll(".sec-b .kf-lt-akt")].find((a) => !a.closest(".kf-lt-form") && !a.closest(".kf-item"));
      const b = akt && akt.querySelector("button.btn-ghost.sm");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    });
    if (!ouvrir) return { statut: "BLOCKED", lu: avant, grund: "le bouton « ＋ Dokument hinzufügen » n a pas pu etre clique" };
    // Le formulaire est cherche DANS la section, jamais dans le document.
    const form = await bis(page, () => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
      const sec = sel && sel.closest("section.sec");
      return { offen: !!(sec && sec.querySelector(".sec-b .kf-item.blau .fp-form select.inp, .sec-b .kf-item.blau .fp-form .jw-knopf")) };
    }, null, (x) => x.offen, 12);
    if (!form.ok) return { statut: "FAIL", lu: avant, grund: "le formulaire du depot ne s ouvre pas (.kf-item.blau .fp-form select.inp absent de l Unterlagenkasten en 12 s)" };

    // ① LE BORD : « Speichern » sans type choisi ne doit RIEN ecrire.
    const sansTyp = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
      const sec = sel && sel.closest("section.sec");
      const b = sec && sec.querySelector(".sec-b .kf-item.blau .kf-lt-akt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    });
    let refus = null;
    if (sansTyp) {
      await warten(1200);
      const zwischen = await kastenLesen(page);
      refus = { toasts: await letzteToasts(page),
        form_noch_offen: !!(zwischen && zwischen.formOffen),
        dokumente: zwischen ? zwischen.dokumente.length : null };
      if (zwischen && zwischen.dokumente.length !== avant.dokumente.length) {
        return { statut: "FAIL", lu: { vorher: avant.dokumente.length, nachher: zwischen.dokumente.length, refus },
          grund: "un « Speichern » SANS Dokumenttyp a quand meme cree une piece : la garde de S21 (« Bitte das Pflichtfeld ausfüllen : Dokumenttyp ») ne tient pas" };
      }
    }

    // ② LE DEPOT COMPLET. La Notiz porte la marque de CE lauf : c est le seul
    // texte de la carte qu un tour precedent ne peut pas avoir laisse.
    const AUSGESTELLT = "2026-10-01", ABLAUF = "2027-06-30";
    const MARKE = "BE-Lauf " + Date.now().toString(36);
    const traegtMarke = (d, marke) => `${d && d.texte} ${d && d.notiz}`.includes(marke);
    if (avant.dokumente.some((d) => traegtMarke(d, MARKE))) {
      return { statut: "BLOCKED", lu: { marke: MARKE },
        grund: `une piece du dossier porte DEJA la marque « ${MARKE} » avant tout depot : impossible de distinguer ce que ce lauf ecrit de ce qu il a trouve` };
    }
    const rempli = await page.evaluate(({ nom, von, bisIso, marke }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const setze = (el, w) => {
        // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
        // HTMLInputElement y poserait une propriete "value" que personne ne lit,
        // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
        // avec le motif et le bon outil (_hauswahl.mjs).
        if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
          throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
            + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
            + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
        }
        const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype
          : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const s0 = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
      const sec = s0 && s0.closest("section.sec");
      const f = sec && sec.querySelector(".sec-b .kf-item.blau .fp-form");
      if (!f) return { ok: false, grund: "le formulaire du depot a disparu de l Unterlagenkasten" };
      const sel = f.querySelector("select.inp");
      // 09.10.2026, audit lot 1 : le Dokumenttyp est une JosanWahl
      // (VerwaltungBereich.jsx l.1131) ; le formulaire recoit son repere et
      // le type se choisit hors de cet appel, par son nom.
      const jw = !sel && f.querySelector(".jw-knopf");
      if (jw) {
        document.querySelectorAll("[data-be-ziel=\"vw1-dok-form\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
        f.setAttribute("data-be-ziel", "vw1-dok-form");
      }
      if (!sel && !jw) return { ok: false, grund: "le formulaire n a pas de selecteur de Dokumenttyp" };
      const opt = sel ? [...sel.options].find((oo) => n(oo.text).replace(/\s*🔒$/, "") === nom) : null;
      if (sel && !opt) return { ok: false, grund: `le type « ${nom} » n est pas dans la liste du formulaire`, optionen: [...sel.options].map((oo) => n(oo.text)).slice(0, 30) };
      if (sel) setze(sel, opt.value);
      const daten = [...f.querySelectorAll('input[type="date"]')];
      if (daten[0]) setze(daten[0], von);
      if (daten[1]) setze(daten[1], bisIso);
      const ta = f.querySelector("textarea.inp");
      if (!ta) return { ok: false, grund: "le formulaire n a pas de champ Notiz (textarea.inp) : la marque du lauf ne peut pas etre posee" };
      setze(ta, `${marke} · piece d essai du bloc BE (verwaltung lot 1)`);
      return { ok: true, typId: opt ? opt.value : null, hauswahl: !!jw, datumsfelder: daten.length };
    }, { nom: typ.name, von: AUSGESTELLT, bisIso: ABLAUF, marke: MARKE });
    if (rempli.ok && rempli.hauswahl) {
      // Rang 0 « — wählen — », puis les types dans l ordre du registre, le
      // nom suivi de « 🔒 » pour un type medical (l.1133).
      const Z = { innerhalb: "[data-be-ziel=\"vw1-dok-form\"]", index: 0 };
      const alle = await wahlOptionenLesen(page, Z);
      const texte = alle.ok ? (alle.optionen || []).map((x) => String(x.text || "").replace(/\s+/g, " ").trim().replace(/\s*🔒$/, "")) : [];
      const i = texte.findIndex((x, k) => k > 0 && x === typ.name);
      if (i < 0) return { statut: "FAIL", lu: { refus, rempli, optionen: texte.slice(0, 30) }, grund: alle.ok ? `le type « ${typ.name} » n est pas dans la liste du formulaire` : `la liste des Dokumenttypen ne se lit pas : ${alle.grund}` };
      await warten(300);
      const w = await waehlen(page, null, Z, i, { marke: "vw1-dok-typ" });
      if (!w.ok) return { statut: "FAIL", lu: { refus, rempli }, grund: `le type « ${typ.name} » ne se choisit pas : ${w.grund}` };
    }
    if (!rempli.ok) return { statut: "FAIL", lu: { refus, rempli }, grund: rempli.grund };
    await warten(500);

    const speichern = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
      const sec = sel && sel.closest("section.sec");
      const b = sec && sec.querySelector(".sec-b .kf-item.blau .kf-lt-akt .btn-prim");
      if (!b) return { ok: false, grund: "le bouton « Speichern » du formulaire de depot est absent" };
      if (b.disabled) return { ok: false, grund: "le bouton « Speichern » est desactive (la garde dokBusy est encore levee)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton « Speichern » n a aucune surface a l ecran" };
      b.click(); return { ok: true };
    });
    if (!speichern.ok) return { statut: "FAIL", lu: { refus }, grund: speichern.grund };

    // L attente porte sur la MARQUE, pas sur le nom du type : une carte du
    // tour precedent porte deja ce nom-la.
    const nach = await bis(page, (arg) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text, section.sec .sec-h .sec-act .jw.w-text");
      const sec = sel && sel.closest("section.sec");
      const karten = sec ? [...sec.querySelectorAll(".kf-liste")]
        .filter((l) => l.getAttribute("data-testid") !== "funktions-lage" && !l.closest("details"))
        .flatMap((l) => [...l.querySelectorAll(":scope > .kf-item")]) : [];
      const meine = karten.find((k) => n(k.innerText).includes(arg.marke));
      return { anzahl: karten.length, da: !!meine,
        titel: meine ? n(((meine.querySelector(".kf-item-t")) || {}).innerText) : null,
        zeilen: meine ? [...meine.querySelectorAll(".kf-item-z")].map((z) => n(z.innerText)).join(" | ") : null,
        chips: meine ? [...meine.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)) : [] };
    }, { marke: MARKE }, (x) => x.da, 25);
    if (!nach.ok) {
      return { statut: "FAIL", lu: { refus, gelesen: nach.lu, marke: MARKE },
        grund: `le dossier ne relit aucune piece portant la marque « ${MARKE} » 25 s apres « Speichern » · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }

    const retour = await neuLaden(page, o, "dokumente");
    if (!retour.ok) return { statut: "FAIL", lu: nach.lu, grund: `apres rechargement, l ecran n est pas revenu : ${retour.grund}` };
    const wieder = await kastenOeffnen(page, o, ma.name);
    if (!wieder.ok) return { statut: "FAIL", lu: nach.lu, grund: `apres rechargement, l Unterlagenkasten de « ${ma.name} » ne se rouvre pas : ${wieder.grund}` };
    const endgueltig = await kastenLesen(page);
    const karte = endgueltig && endgueltig.dokumente.find((d) => traegtMarke(d, MARKE));
    if (!karte) {
      return { statut: "FAIL", lu: { vor_neuladen: nach.lu, nach_neuladen: endgueltig && endgueltig.dokumente, marke: MARKE },
        grund: `aucune piece du dossier ne porte la marque « ${MARKE} » apres rechargement : l ecriture n est pas partie` };
    }
    if (!karte.titel.includes(typ.name)) {
      return { statut: "FAIL", lu: { karte, erwarteter_typ: typ.name },
        grund: `la piece deposee porte le titre « ${karte.titel} » : ce n est pas le Dokumenttyp « ${typ.name} » choisi au formulaire` };
    }
    // LE COMPTE SE TRANCHE : une piece de plus, pas « au moins une ».
    if (endgueltig.dokumente.length !== avant.dokumente.length + 1) {
      return { statut: "FAIL", lu: { dokumente_vorher: avant.dokumente.length, dokumente_nachher: endgueltig.dokumente.length, karte },
        grund: `le dossier passe de ${avant.dokumente.length} a ${endgueltig.dokumente.length} pieces : le depot en a ecrit ${endgueltig.dokumente.length - avant.dokumente.length} au lieu d une` };
    }

    // LES DATES, EXTRAITES PUIS NORMALISEES — jamais comparees comme chaines.
    const datenGelesen = [...String(karte.texte || "").matchAll(/(\d{1,4})[.\/-](\d{1,2})[.\/-](\d{1,4})/g)]
      .map((m) => {
        const a = Number(m[1]), b = Number(m[2]), c = Number(m[3]);
        // Une locale peut rendre AAAA-MM-JJ aussi bien que JJ.MM.AA.
        const [tag, monat, jahrRoh] = a > 31 ? [c, b, a] : [a, b, c];
        const jahr = jahrRoh < 100 ? 2000 + jahrRoh : jahrRoh;
        return `${jahr}-${String(monat).padStart(2, "0")}-${String(tag).padStart(2, "0")}`;
      });
    const datenOk = datenGelesen.includes(AUSGESTELLT) && datenGelesen.includes(ABLAUF);
    if (!datenOk) {
      return { statut: "FAIL", lu: { karte: karte.texte, normalisiert: datenGelesen, attendu: [AUSGESTELLT, ABLAUF] },
        grund: `la carte de la piece ne porte pas les deux dates posees : dates lues puis normalisees ${JSON.stringify(datenGelesen)}, attendues ${JSON.stringify([AUSGESTELLT, ABLAUF])} (l ecran les rend par dateLabel, annee sur DEUX chiffres et ordre selon la langue du poste)` };
    }
    return { statut: "PASS", lu: {
      mitarbeiter: ma.name, typ: typ.name, marke_des_laufs: MARKE,
      ausgestellt: AUSGESTELLT, ablauf: ABLAUF, daten_normalisiert: datenGelesen,
      refus_ohne_typ: refus, karte_titel: karte.titel, karte: karte.texte,
      karte_notiz: karte.notiz, chips: nach.lu.chips,
      dokumente_vorher: avant.dokumente.length, dokumente_nachher: endgueltig.dokumente.length,
      genau_eine_mehr: true,
      nach_neuladen: true, schreibungen: retour.schreibungen,
    } };
  },
};
