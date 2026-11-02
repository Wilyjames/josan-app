// ============================================================
//  BLOC BE · material · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S94  material-woche-position-editer  Material › Woche (bearbeiten) — éditer une position matérielle
//   S94  material-bedarf-historie  Material › Woche — « Bedarf aus der Historie » (prévision proposée)
//   S94  material-message-equipe-jour  Material › Woche — message au jour à l'équipe (MatTeamMsg)
//   S95  material-verlauf-filtrable  Material › Verlauf — consulter le journal du matériel (filtrable)
//   S95  material-artikel-anlegen  Material › Bestand & Radar — « + Artikel » (créer une fiche d'inventaire)
//   S95  material-artikel-modifier  Material › Bestand & Radar — modifier un article (formulaire ✎ / édition rapide)
//   S96  material-artikel-supprimer  Material › Bestand & Radar — supprimer un article (🗑)
//   S96  material-nachbestell-radar  Material › Bestand & Radar — NACHBESTELL-RADAR (lecture)
//   S96  material-rueckgabe-radar  Material › Bestand & Radar — RÜCKGABE-RADAR (lecture + lien)
//   S97  material-kaskade-storno  Material › Bestand & Radar — kaskade « MATERIAL-AUSGANG ANNULLIERT »
// ============================================================
//
//  UN SEUL ECRAN, CINQ ONGLETS, DEUX MAGASINS DIFFERENTS.
//
//  Les dix fonctions vivent dans `MaterialView` (src/legacy/App.jsx l.10049),
//  un ecran a cinq onglets (`.plan-toolbar .seg2`, dans cet ordre) : Woche
//  (bearbeiten), Verlauf, Bestand & Radar, QR-Verfolgung, Lage & Analyse.
//  Mais elles n ecrivent PAS au meme endroit, et c est la cle de tout le lot :
//
//   · l onglet WOCHE edite `week.blocks[bi].mat[mi]`, c est-a-dire le PLAN
//     (la semaine, cle `plan:<lundi>`). Aucune porte du sidecar materiel n est
//     appelee, aucune trace au Verlauf universel, et la sauvegarde est
//     immediate (« Änderungen werden sofort gespeichert »). La preuve d une
//     ecriture est donc le RECHARGEMENT : la ligne revient-elle du serveur ?
//   · l onglet BESTAND & RADAR ecrit dans le sidecar `state:material` par
//     trois portes nommees (`inventarSpeichern`, `inventarFeld`,
//     `inventarLoeschen`), qui tracent chacune dans `logEreignis`.
//
//  Le profil `material` n a PAS le droit d ecriture du plan dans le Kasten
//  (DISPO_PLAN_SCHREIBT ne le porte pas), mais il a `MATERIAL_SCHREIBT`
//  (roles.js l.561) : la colonne Material lui est ouverte des deux cotes. Dans
//  `MaterialView` les champs ne portent d ailleurs AUCUNE garde (la garde
//  `kannMaterial` ne vit que dans le Kasten, App.jsx l.6659-6671) : si une
//  ecriture est refusee ici, elle le sera par le serveur, pas par l ecran, et
//  le motif arrivera par un toast. On ecoute donc les toasts partout.
//
//  LES PRECONDITIONS SE FABRIQUENT A L ECRAN, ET SE DEFONT A L ECRAN.
//  Le monde VT2609 joue son materiel par QR (`bewegungen`), pas par le plan :
//  les blocs de semaine arrivent donc probablement SANS aucune position
//  materielle. Cinq ancres de ce lot ont besoin d une position ou d un
//  article pour avoir quelque chose a relire. Chacune la FABRIQUE elle-meme,
//  la relit, puis la RETIRE par le geste que le document decrit (le « × » de
//  la ligne, la corbeille de l article, le « Position entfernen » de la
//  cascade).
//
//  CE QUE CE LOT GARANTIT, ET CE QU IL NE GARANTIT PAS. Il ne promet PAS que
//  la maison finit exactement dans l etat ou il l a trouvee : il promet qu il
//  n ECRIT et n EFFACE que ses propres objets. Trois regles le tiennent :
//   · tout ce qu il fabrique porte le prefixe `BE-MAT1` ;
//   · avant chaque ecriture dans une cellule du plan, il RECONNAIT la ligne
//     (vide de nom, ou portant deja le sien) et refuse sinon ;
//   · avant chaque suppression, il exige que la ligne porte le nom attendu ET
//     que la boite de confirmation le redise — sinon il ANNULE la boite.
//  Quand une precondition ne peut pas etre fabriquee sans toucher au monde,
//  l ancre rend BLOCKED en nommant ce qui manque. Un menage qui echoue est
//  dit dans `lu` sous la cle `OFFEN`, jamais tu.
//
//  UNE SEULE LIGNE DE CE LOT PEUT RESTER DANS LE MONDE : celle que
//  « + übernehmen » ajoute (S94), parce qu elle porte le nom d un article du
//  monde et non notre prefixe. C est pourquoi cette ancre ne joue le geste
//  que sur une proposition dont l article n est planifie NULLE PART ailleurs
//  dans la semaine : sans cette certitude, elle rend BLOCKED plutot que de
//  supprimer une ligne qu elle n a pas su distinguer.
//
//  CHAQUE ANCRE SE REJOUE SEULE. `--anker material-artikel-supprimer` doit
//  marcher sans les precedentes : la fonction recree son article si la table
//  ne le porte pas. C est plus long a ecrire, et c est ce qui permet au
//  pupitre de ne rejouer que les rouges.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE (src/legacy/App.jsx du jour) :
//   · les cinq onglets : `.plan-toolbar .seg2 button`, le choisi porte `on`
//     (l.10166-10175). Les libelles sont traduits, l ORDRE ne l est pas.
//   · un bloc de la semaine : `section.sec`, pictogramme dans `.sec-n`
//     (« 01 », « 02 »…), titre EN CAPITALES dans `.sec-t` (l.10202).
//   · une position : `table.tbl tbody tr`, cellules dans l ordre Tag(select) ·
//     Material(input) · Menge(input) · Status(select) · Standort(input) ·
//     `button.edp-del` (l.10206-10240).
//   · « + Material » = `button.btn-addp`, « 📋 Bedarf aus der Historie » =
//     le second bouton de `.kf-lt-akt` (l.10243-10246).
//   · le panneau de prevision : `.kf-item.blau`, une ligne = `.kf-item-z`,
//     sa provenance dans `.fns`, son bouton « + übernehmen » = `.linkbtn`
//     (l.10248-10269).
//   · MatTeamMsg : `.mat-msg` avec `select.tsel`, `input.inp` et
//     `button.sendbtn` (l.10017-10022).
//   · Verlauf : la seconde `.plan-toolbar` porte les cinq periodes, le champ
//     `input.search`, le `select` de statut et le compte `.conf-pill`
//     (l.10254-10260) ; la table porte `.sec-n` = « ⟲ ».
//   · Bestand : les quatre tuiles `.kf-lt-b`, la section « 📦 » (INVENTAR),
//     « 🛒 » (NACHBESTELL-RADAR) et « ⚠ » (RÜCKGABE-RADAR) ; le formulaire
//     d article `.fp-form` (dix `label.lbl` dans l ordre du document) ; la
//     derniere cellule d une ligne porte ✎ puis 🗑, deux `button.linkbtn`.
//   · la cascade : `.warn-gross` (onglet Woche, avec son lien `.linkbtn`) et
//     `.warn-gross.mat-storno-warn` (onglet Bestand), une position =
//     `.mat-storno-row` avec `.mat-storno-name`, `.mat-storno-menge`, la
//     pastille `.wchip` de la suite, et le bouton d action `.linkbtn`.
//   · la boite de la maison : `.modal-bg > .modal.frage-box`, titre
//     `.modal-h b`, texte `.frage-t`, details `.frage-det`, et les deux
//     boutons de `.m-actions` (Bestaetigen.jsx l.69-150).
//
//  UN STATUT SE LIT DANS SA PASTILLE, PAS DANS UN BOUTON. La suite d une
//  position annulee est dans `.wchip` (rouge quand elle demande une main) ;
//  le bouton a cote PROPOSE le geste, il ne dit pas l etat. On ne cherche
//  jamais « nachbestellen » dans le texte d une ligne : ce mot est aussi
//  celui de la pastille de la premiere colonne de l INVENTAR.
//
//  ET UNE COULEUR N EST PAS UN STATUT. `st-r` sur une carte de la mosaique
//  veut dire « kritisch » OU « Ausfallschicht non payee » ; `st-a` veut dire
//  « Problem » OU « Ausfallschicht bezahlt ». Seul `st-x` dit Storniert sans
//  ambiguite, et c est le seul que ce lot accepte comme jour annule. Le mot
//  de la pastille, lui, est traduit : il ne tranche rien.
//
//  UNE VALEUR N EST PAS UN LIBELLE. Les tables rendent `tt(valeur)` ; les
//  selecteurs portent la valeur brute. Comparer l un a l autre ne reussit
//  qu en allemand : le rapprochement se fait toujours par le TEXTE de
//  l option correspondante.
// ============================================================
import {
  warten, schreibungenAbwarten, norm, hatBetrag,
} from "../_vt2609-kampagne.mjs";
import {
  montagVon, tagIndex, isoTag, alsDatum,
  feldSetzen, klickSelektor, toastsHorchen, toastsHolen,
} from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix et joue le geste de cette forme, en le NOMMANT dans son verdict.
import { wocheLesen, wocheSetzen, waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Tout ce que ce lot fabrique porte le prefixe
//  `BE-MAT1` et le jour du lauf : deux laufs de jours differents ne se
//  marchent pas dessus, et un rejeu du meme jour retrouve exactement ses
//  objets au lieu d en creer un second (REZEPTE §7.17).
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const PRAEFIX = "BE-MAT1";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
const artikelName = (g) => `${PRAEFIX} Prüfartikel ${tagVon(g)}`;
const nachbestellName = (g) => `${PRAEFIX} Nachbestell-Probe ${tagVon(g)}`;
const positionName = (g) => `${PRAEFIX} Position ${tagVon(g)}`;
const saatName = (g) => `${PRAEFIX} Historie ${tagVon(g)}`;
const kaskadeName = (g) => `${PRAEFIX} Storno ${tagVon(g)}`;
/** 24.09.2026 — le Kasten VIDE au jour Storniert que le semoir SAAT
 *  einsatzleiter:material-stornokasten (einsatzleiter-2) pose pour
 *  material-kaskade-storno, et que son retrait (`material-stornokasten-abbau`)
 *  supprime en fin de tour. MEME chaine que `STORNO_KASTEN` d einsatzleiter-2 :
 *  le contrat de noms est ecrit deux fois, et le banc v10.be-semoire les compare. */
export const STORNO_KASTEN_PRAEFIX = `${PRAEFIX} Stornokasten`;

/** Les cinq onglets, dans l ordre du code. Le libelle est traduit, pas l index. */
const REITER = { woche: 0, verlauf: 1, bestand: 2, verfolgung: 3, lage: 4 };

// ------------------------------------------------------------
//  LES OUTILS DE BASE
// ------------------------------------------------------------
/** Le dimanche de la semaine d un jour, en « 2026-10-11 ». */
function sonntagVon(tag) {
  const m = alsDatum(montagVon(tag));
  if (!m) return null;
  m.setDate(m.getDate() + 6);
  return isoTag(m);
}

/** Les quatre nombres qui identifient une semaine dans le libelle du
 *  selecteur (« KW 41 · 05.10-11.10.26 ») : jour et mois du lundi, jour et
 *  mois du dimanche. On ne lit JAMAIS le mot « KW » : il est traduit. Les
 *  chiffres, eux, sont les memes dans les six langues. */
function wochenZiffern(tag) {
  const mo = alsDatum(montagVon(tag));
  const so = alsDatum(sonntagVon(tag));
  if (!mo || !so) return null;
  return [mo.getDate(), mo.getMonth() + 1, so.getDate(), so.getMonth() + 1];
}

/** Recharge la page et attend que la barre laterale revienne. C est LUI qui
 *  fait la difference entre « React affiche » et « le serveur a garde »
 *  (REZEPTE §7.16 : on attend d abord que les ecritures soient parties). */
async function neuLaden(page, o) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  for (let i = 0; i < 80; i++) {
    const nav = await page.evaluate(() => !!document.querySelector(".side-nav"));
    if (nav) { await toastsHorchen(page); return { ok: true, schreibungen }; }
    await warten(500);
  }
  return { ok: false, grund: "aucune barre laterale apres le rechargement", schreibungen };
}

// ------------------------------------------------------------
//  L APPROCHE DE L ECRAN
// ------------------------------------------------------------
/** L ecran Material est-il rendu ? On vise la CLASSE, jamais le libelle :
 *  `.plan-toolbar .seg2` avec ses cinq boutons est la signature de
 *  `MaterialView`, et elle ne se traduit pas. */
const materialDa = (page) => page.evaluate(() => {
  const tb = document.querySelector(".plan-toolbar");
  const seg = tb && tb.querySelector(".seg2");
  const btns = seg ? [...seg.querySelectorAll("button")] : [];
  return {
    da: btns.length >= 5,
    anzahl: btns.length,
    gewaehlt: btns.findIndex((b) => b.classList.contains("on")),
    beschriftungen: btns.map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()),
    // CLAUSE 459 — la liste de semaine est une JosanWahl : les DEUX formes
    // comptent, sinon un ecran parfaitement monte se lirait « sans selecteur ».
    wochenwahl: !!document.querySelector(".wp select, .wp .jw-knopf"),
  };
});

/** Va a l ecran Material. `naviZu` juge sur le LIBELLE de l entree active ;
 *  ce libelle est traduit, donc un compte laisse en turc rendrait ok=false
 *  sur un ecran parfaitement atteint. On se fie d abord a `vue` (data-view,
 *  l identifiant unique du menu) puis a la signature de l ecran. */
async function zumMaterial(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Material", { vue: "material" });
  for (let i = 0; i < 30; i++) {
    const m = await materialDa(page);
    if (m.da) { await toastsHorchen(page); return { ok: true, nav: nav.ok, aktiv: nav.aktiv, ecran: m }; }
    await warten(500);
  }
  return { ok: false,
    grund: `ecran Material non atteint : ${(nav && nav.grund) || "aucune barre d onglets `.plan-toolbar .seg2` de cinq boutons apres 15 s"}` };
}

/** Choisit un onglet par son INDEX (l ordre du code), et MESURE l effet :
 *  le bouton porte-t-il `on` ? Un clic sans changement d etat n est pas un
 *  changement d onglet. */
async function reiterSetzen(page, idx) {
  const vorher = await materialDa(page);
  if (!vorher.da) return { ok: false, grund: "la barre d onglets de l ecran Material n est pas rendue" };
  if (vorher.gewaehlt === idx) return { ok: true, wie: "deja choisi", beschriftung: vorher.beschriftungen[idx] };
  const geklickt = await page.evaluate((i) => {
    const tb = document.querySelector(".plan-toolbar");
    const b = tb ? [...tb.querySelectorAll(".seg2 button")][i] : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  }, idx);
  if (!geklickt) return { ok: false, grund: `le bouton d onglet n° ${idx} n est pas cliquable` };
  for (let i = 0; i < 24; i++) {
    const m = await materialDa(page);
    if (m.gewaehlt === idx) return { ok: true, wie: "clic", beschriftung: m.beschriftungen[idx] };
    await warten(400);
  }
  return { ok: false, grund: `l onglet n° ${idx} ne devient pas actif (la classe « on » reste ailleurs)` };
}

// ------------------------------------------------------------
//  LA SEMAINE. Le selecteur `.wp` (WeekPicker, App.jsx l.1993) est le MEME
//  objet que celui du Wochenplan : il pose `wi`, l index de semaine de toute
//  l application. L ecran Material le montre (l.3220).
// ------------------------------------------------------------
async function wochenLesen(page) {
  // CLAUSE 459 — `.wp select` est une JosanWahl : sa feuille s ouvre pour que
  // les libelles des semaines existent, puis se referme.
  const w = await wocheLesen(page);
  if (!w.da) return null;
  const pille = await page.evaluate(() => {
    const p = document.querySelector(".plan-toolbar .conf-pill");
    return p ? (p.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  return { gewaehlt: w.gewaehlt, optionen: w.optionen.map((o) => o.text), pille, art: w.art };
}

/** L index de l option qui porte la semaine du jour `tag`, ou -1. */
function wochenIndexVon(optionen, tag) {
  const soll = wochenZiffern(tag);
  if (!soll) return -1;
  for (let i = 0; i < (optionen || []).length; i++) {
    const zahlen = (String(optionen[i]).match(/\d+/g) || []).map(Number);
    for (let k = 0; k + 3 < zahlen.length; k++) {
      if (zahlen[k] === soll[0] && zahlen[k + 1] === soll[1] && zahlen[k + 2] === soll[2] && zahlen[k + 3] === soll[3]) return i;
    }
  }
  return -1;
}

/** Pose le selecteur sur l option `i` et VERIFIE que c est elle qui est
 *  choisie. Le libelle de l option vient de la semaine elle-meme
 *  (`weekLabel(w)`, lib/dates.js l.42) : il fait donc foi sur ce qui est a
 *  l ecran, et c est le seul endroit ou une date de semaine se lit ici. */
async function wocheWaehlen(page, o, i) {
  // CLAUSE 459 — on pose le RANG (ici le meme nombre que l ancienne valeur).
  const gesetzt = await wocheSetzen(page, i);
  if (!gesetzt.ok) return { ok: false, grund: `le selecteur de semaine refuse l option n° ${i} : ${gesetzt.grund}` };
  for (let k = 0; k < 24; k++) {
    await warten(400);
    const w = await wochenLesen(page);
    if (w && w.gewaehlt === i) return { ok: true, label: w.optionen[i], pille: w.pille };
  }
  return { ok: false, grund: `l option n° ${i} ne devient pas la semaine choisie` };
}

/** Amene l ecran sur la semaine du jour du geste. Ne CREE jamais de semaine :
 *  le monde des quatorze jours les porte toutes, et un profil `material` n a
 *  rien a faire dans la creation d une semaine. */
async function wocheSichern(page, o, g) {
  const w = await wochenLesen(page);
  if (!w) return { ok: false, grund: "aucun selecteur de semaine `.wp` (ni <select>, ni JosanWahl) sur l ecran Material" };
  const ziel = wochenIndexVon(w.optionen, tagVon(g));
  if (ziel < 0) {
    return { ok: false, grund: `la semaine du ${tagVon(g)} (lundi ${montagVon(tagVon(g))}) n est pas dans le selecteur`,
      optionen: w.optionen };
  }
  if (w.gewaehlt === ziel) return { ok: true, wie: "deja affichee", index: ziel, label: w.optionen[ziel] };
  const gewaehlt = await wocheWaehlen(page, o, ziel);
  return gewaehlt.ok
    ? { ok: true, wie: "selecteur", index: ziel, label: gewaehlt.label }
    : { ok: false, grund: gewaehlt.grund };
}

// ------------------------------------------------------------
//  LES SECTIONS DE L ECRAN. `Sec` (App.jsx l.455) porte son pictogramme dans
//  `.sec-n` : « 📦 », « 🛒 », « ⚠ », « ⟲ », ou le numero du bloc de semaine.
//  Le pictogramme ne se traduit pas ; le titre, si.
// ------------------------------------------------------------
const sektionenLesen = (page) => page.evaluate(() => [...document.querySelectorAll("section.sec")].map((s, i) => ({
  index: i,
  n: ((s.querySelector(".sec-n") || {}).innerText || "").replace(/\s+/g, " ").trim(),
  titel: ((s.querySelector(".sec-t") || {}).innerText || "").replace(/\s+/g, " ").trim(),
  sub: ((s.querySelector(".sec-sub") || {}).innerText || "").replace(/\s+/g, " ").trim(),
})));

// ------------------------------------------------------------
//  LES BLOCS DE L ONGLET « WOCHE » ET LEURS POSITIONS
// ------------------------------------------------------------
// AUDIT DU 08.10.2026 (lot 1) · LA TABLE A GAGNE UNE COLONNE, ET SES LISTES
// SONT DES JOSANWAHL. App.jsx l.15105 : « Tag · Datum | Material | Menge |
// Box | Status | Standort | × » ; la colonne « Box » (UPDATE 15) est venue
// s intercaler apres la Menge. Les rangs fixes d avant (status 3, standort 4,
// croix 5) lisaient la Box comme un Status, la cellule Status comme le
// Standort : la Standort relue etait vide (FAIL faux « attendu Lager
// BE-Regal 3 »), et « standort » s ecrivait dans la liste du Status. Les
// cellules se reconnaissent desormais par ce qu elles PORTENT : le Status par
// son ancre `mat.position-status` (ou, forme native, la seconde liste de la
// ligne), le Standort a la cellule qui suit, la croix par sa classe. Le Tag
// et le Status sont des JosanWahl (l.15107, l.15133) : leur choix se lit sur
// le bouton ; le Tag rend son RANG dans DAYS_S (src/lib/dates.js l.4, libelles
// non traduits ici), qui EST sa valeur.
const MAT_TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const bloeckeLesen = (page) => page.evaluate((tage) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const wahlText = (td) => { const w = td ? td.querySelector(".jw-knopf .jw-wert") : null; return w ? n(w.innerText) : null; };
  return [...document.querySelectorAll("section.sec")].map((s, i) => {
    const zeilen = [...s.querySelectorAll("table.tbl tbody tr")].map((tr) => {
      const tds = [...tr.querySelectorAll("td")];
      const sel = tds[0] ? tds[0].querySelector("select") : null;
      const tagText = sel ? null : wahlText(tds[0]);
      const name = tds[1] ? tds[1].querySelector("input") : null;
      const menge = tds[2] ? tds[2].querySelector("input") : null;
      let si = tds.findIndex((td) => td.querySelector('[data-anker="mat.position-status"]'));
      if (si < 0) si = tds.findIndex((td, k) => k > 0 && td.querySelector("select"));
      if (si < 0) si = 3;
      const statusTd = tds[si];
      const stat = statusTd ? statusTd.querySelector("select") : null;
      const statText = stat ? null : wahlText(statusTd);
      const ort = tds[si + 1] ? tds[si + 1].querySelector("input") : null;
      return {
        tag: sel ? sel.value : (tagText != null && tage.indexOf(tagText) >= 0 ? String(tage.indexOf(tagText)) : null),
        tagLabel: sel && sel.selectedOptions[0] ? n(sel.selectedOptions[0].text) : (tagText || ""),
        datum: tds[0] ? n((tds[0].querySelector(".fns") || {}).innerText) : "",
        name: name ? name.value : "",
        menge: menge ? menge.value : "",
        // Sur la JosanWahl, « Automatisch: … » est l option VIDE (l.15134) : le
        // statut choisi par un homme est alors « ».
        status: stat ? stat.value : (statText && !/:/.test(statText) ? statText : ""),
        statusLabel: stat && stat.selectedOptions[0] ? n(stat.selectedOptions[0].text) : (statText || ""),
        herkunft: statusTd ? n((statusTd.querySelector(".fns") || {}).innerText) : "",
        standort: ort ? ort.value : "",
        standortPlatzhalter: ort ? ort.placeholder : "",
        boxen: si === 4 && tds[3] && tds[3].querySelector("input") ? tds[3].querySelector("input").value : null,
        statusSpalte: si,
        loeschen: !!tr.querySelector("button.edp-del"),
      };
    });
    return {
      index: i,
      titel: n((s.querySelector(".sec-t") || {}).innerText),
      sub: n((s.querySelector(".sec-sub") || {}).innerText),
      zeilen,
      hinzufuegen: !!s.querySelector("button.btn-addp"),
      historie: [...s.querySelectorAll(".kf-lt-akt button")].length >= 2,
      teamMsg: !!s.querySelector(".mat-msg"),
      leer: !!s.querySelector(".empty"),
    };
  });
}, MAT_TAGE);

/** Ajoute une position vide au bloc `bi` et attend que la ligne PARAISSE.
 *  On mesure le nombre de lignes, jamais le clic. */
async function positionAnlegen(page, bi) {
  const vorher = (await bloeckeLesen(page))[bi];
  if (!vorher) return { ok: false, grund: `le bloc n° ${bi} n est pas rendu dans l onglet Woche` };
  const geklickt = await page.evaluate((i) => {
    const s = [...document.querySelectorAll("section.sec")][i];
    const b = s ? s.querySelector("button.btn-addp") : null;
    if (!b || b.disabled || !b.getClientRects().length) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  }, bi);
  if (!geklickt) return { ok: false, grund: "le bouton « + Material » n est pas offert par ce bloc" };
  for (let i = 0; i < 20; i++) {
    await warten(400);
    const nach = (await bloeckeLesen(page))[bi];
    if (nach && nach.zeilen.length > vorher.zeilen.length) return { ok: true, zeile: nach.zeilen.length - 1 };
  }
  return { ok: false, grund: "aucune ligne neuve dans la table apres « + Material »" };
}

/** Ecrit un champ d une position. `feld` : tag | name | menge | status | standort.
 *  Les champs de texte sont des `StabilesFeld` : ils n ecrivent au magasin
 *  qu apres l evenement `input`, et rendent la verite du magasin au blur. */
async function positionSetzen(page, bi, zi, feld, wert) {
  if (!["tag", "name", "menge", "status", "standort"].includes(feld)) return { ok: false, grund: `champ inconnu « ${feld} »` };
  // Audit lot 1 : la cellule se trouve par ce qu elle porte (voir bloeckeLesen),
  // et une liste de la maison se pose par waehlen() — le Tag par son RANG
  // (sa valeur), le Status n est pas pose par ce lot (aucune ecriture ne le
  // demande) et sur la forme de la maison il est refuse avec son motif.
  const lage = await page.evaluate(({ bi, zi, feld }) => {
    const s = [...document.querySelectorAll("section.sec")][bi];
    const tr = s ? [...s.querySelectorAll("table.tbl tbody tr")][zi] : null;
    if (!tr) return { ok: false, grund: "la ligne n est plus rendue" };
    const tds = [...tr.querySelectorAll("td")];
    let si = tds.findIndex((td) => td.querySelector('[data-anker="mat.position-status"]'));
    if (si < 0) si = tds.findIndex((td, k) => k > 0 && td.querySelector("select"));
    if (si < 0) si = 3;
    const spalte = { tag: 0, name: 1, menge: 2, status: si, standort: si + 1 }[feld];
    const td = tds[spalte];
    document.querySelectorAll("[data-be-ziel=\"mat-zelle\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    if (td && td.querySelector(".jw-knopf") && !td.querySelector("select")) {
      td.setAttribute("data-be-ziel", "mat-zelle");
      return { ok: true, hauswahl: true, spalte };
    }
    return { ok: true, spalte };
  }, { bi, zi, feld });
  if (!lage.ok) return lage;
  if (lage.hauswahl) {
    if (feld !== "tag") return { ok: false, grund: `le champ « ${feld} » est une liste de la maison dont la valeur n est pas lisible : ce lot ne le pose pas` };
    const rang = Number(wert);
    if (!(rang >= 0 && rang < MAT_TAGE.length)) return { ok: false, grund: `le Tag « ${wert} » n est pas un rang de DAYS_S` };
    const r = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"mat-zelle\"]", index: 0 }, rang, { marke: "mat-tag" });
    await warten(500);
    return r.ok ? { ok: true, text: r.text } : { ok: false, grund: r.grund };
  }
  const spalte = lage.spalte;
  const r = await page.evaluate(({ bi, zi, spalte, wert }) => {
    const s = [...document.querySelectorAll("section.sec")][bi];
    const tr = s ? [...s.querySelectorAll("table.tbl tbody tr")][zi] : null;
    const td = tr ? [...tr.querySelectorAll("td")][spalte] : null;
    const el = td ? td.querySelector("input, select") : null;
    if (!el) return { ok: false, grund: "le champ n est pas dans la cellule" };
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
      const opt = [...el.options].find((o) => o.value === String(wert));
      if (!opt) return { ok: false, grund: `la valeur « ${wert} » n est pas offerte par le selecteur` };
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    if (el.blur) el.blur();
    el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
    return { ok: true };
  }, { bi, zi, spalte, wert });
  await warten(500);
  return r;
}

// ------------------------------------------------------------
//  L INDEX D UN BLOC N EST PAS UNE IDENTITE.
//
//  `planBloecke` (App.jsx l.10178-10184) trie les blocs sur `ersterTag`, et
//  `ersterTag` compte le `m.tag` d une position SEULEMENT si elle porte un nom
//  (`if(clean(m&&m.name))tage.push(m.tag??0)`). Une ligne neuve nait avec
//  `tag:0` : lui donner son NOM peut donc faire passer son bloc en tete de la
//  liste, et l index d affichage retenu une ligne plus haut designe alors une
//  AUTRE Baustelle. Ecrire ensuite sur cet index, c est ecrire dans le plan
//  d un chantier de la campagne VT2609.
//
//  DEUX REGLES, TENUES PARTOUT DANS CE FICHIER :
//   1. on pose `tag`, `menge` et `standort` AVANT le `name` (tant que le nom
//      est vide, aucune de ces ecritures ne reclasse quoi que ce soit) ;
//   2. avant chaque ecriture et avant chaque suppression, on RECONNAIT la
//      cellule : elle doit etre vide de nom, ou porter deja le notre. Sinon on
//      refuse le geste au lieu de l ecrire.
// ------------------------------------------------------------
/** Retrouve une position par son NOM dans TOUS les blocs de la semaine
 *  affichee. C est la seule facon de repointer une ligne apres une ecriture
 *  qui a pu reclasser les blocs. */
async function zeileOrten(page, name) {
  const bloecke = await bloeckeLesen(page);
  for (const b of bloecke) {
    const zi = b.zeilen.findIndex((z) => String(z.name || "") === String(name));
    if (zi >= 0) return { bi: b.index, zi, titel: b.titel, zeile: b.zeilen[zi] };
  }
  return null;
}

/** Ecrit un champ d une position APRES avoir reconnu la cellule. Rend
 *  `{ ok:false, fremd:true }` quand la ligne visee porte un AUTRE nom : la
 *  position appartient alors au monde, et rien n est ecrit. */
async function positionSetzenErkannt(page, bi, zi, feld, wert, sollName) {
  const bloecke = await bloeckeLesen(page);
  const b = bloecke[bi];
  const z = b ? b.zeilen[zi] : null;
  if (!z) return { ok: false, grund: `la ligne n° ${zi} du bloc n° ${bi} n est plus rendue a l ecran` };
  const da = String(z.name || "").trim();
  if (da && da !== String(sollName || "")) {
    return { ok: false, fremd: true,
      grund: `la cellule visee (bloc « ${b.titel} », ligne ${zi}) porte deja « ${da} » et non « ${sollName} » : `
        + "ecriture refusee, cette position materielle appartient au monde VT2609" };
  }
  return positionSetzen(page, bi, zi, feld, wert);
}

/** Le « × » d une position : il OUVRE une question (frage) qui nomme l article
 *  et la quantite (App.jsx l.10236-10239). `sollName` n est pas decoratif :
 *  c est le dernier garde-fou avant une suppression irreversible dans le plan
 *  de la campagne. La ligne visee doit porter ce nom, ET la boite doit le
 *  redire — sinon on ANNULE, ce qui ne coute rien. */
async function positionLoeschen(page, bi, zi, sollName = null) {
  if (sollName != null) {
    const bloecke = await bloeckeLesen(page);
    const z = bloecke[bi] ? bloecke[bi].zeilen[zi] : null;
    if (!z) return { ok: false, grund: `la ligne n° ${zi} du bloc n° ${bi} n est plus rendue a l ecran` };
    if (String(z.name || "") !== String(sollName)) {
      return { ok: false, fremd: true,
        grund: `la ligne visee (bloc « ${bloecke[bi].titel} », ligne ${zi}) porte « ${z.name} » et non `
          + `« ${sollName} » : suppression refusee` };
    }
  }
  const geklickt = await page.evaluate(({ bi, zi }) => {
    const s = [...document.querySelectorAll("section.sec")][bi];
    const tr = s ? [...s.querySelectorAll("table.tbl tbody tr")][zi] : null;
    const b = tr ? tr.querySelector("button.edp-del") : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  }, { bi, zi });
  if (!geklickt) return { ok: false, grund: "le « × » de la position n est pas cliquable" };
  const gelesen = await modalAbwarten(page, 12);
  if (!gelesen) return { ok: false, grund: "le « × » n ouvre aucune boite « Position löschen? »" };
  if (sollName != null && !String(gelesen.text || "").includes(String(sollName))) {
    await modalAbbrechen(page);
    await warten(800);
    return { ok: false, fremd: true, frage: gelesen,
      grund: `la boite de suppression nomme « ${gelesen.text} » et non « ${sollName} » : geste ANNULE `
        + "(on ne confirme pas une suppression dont on n a pas reconnu la cible)" };
  }
  const frage = await modalBestaetigen(page, { sekunden: 12 });
  if (!frage.ok) return { ok: false, grund: frage.grund, frage: frage.gelesen || gelesen };
  await warten(800);
  return { ok: true, frage: frage.gelesen || gelesen };
}

/** Retire TOUTES les positions de la semaine affichee dont le nom porte notre
 *  prefixe. Sert au menage d un rejeu : on n efface jamais que ce que ce lot
 *  a fabrique (consigne du 13.09). */
async function eigenePositionenRaeumen(page, praefix = PRAEFIX) {
  let entfernt = 0;
  for (let runde = 0; runde < 12; runde++) {
    const bloecke = await bloeckeLesen(page);
    let ziel = null;
    for (const b of bloecke) {
      const zi = b.zeilen.findIndex((z) => String(z.name || "").startsWith(praefix));
      if (zi >= 0) { ziel = { bi: b.index, zi, name: b.zeilen[zi].name }; break; }
    }
    if (!ziel) break;
    const weg = await positionLoeschen(page, ziel.bi, ziel.zi, ziel.name);
    if (!weg.ok) return { entfernt, grund: weg.grund };
    entfernt += 1;
  }
  return { entfernt };
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (Bestaetigen.jsx). Un geste arrete sur une question
//  ne rend ni erreur ni compte : c est la premiere forme du faux vert de ce
//  lot. On lit la boite, on repond, et on attend qu elle DISPARAISSE.
// ------------------------------------------------------------
const modalLesen = (page) => page.evaluate(() => {
  const bg = document.querySelector(".modal-bg");
  const box = bg && bg.querySelector(".modal.frage-box");
  if (!box) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const wort = box.querySelector("input.frage-voll[autocapitalize=characters]");
  const prim = box.querySelector(".m-actions button.btn-prim");
  return {
    titel: n(box.querySelector(".modal-h b")),
    text: n(box.querySelector(".frage-t")),
    details: n(box.querySelector(".frage-det")),
    wortVerlangt: wort ? (wort.placeholder || "") : null,
    freitext: !!box.querySelector(".frage-blk input.frage-voll:not([autocapitalize=characters]), .frage-blk textarea.frage-voll"),
    okLabel: n(prim),
    okGesperrt: !!(prim && prim.disabled),
  };
});

async function modalAbwarten(page, sekunden = 10) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const m = await modalLesen(page);
    if (m) return m;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Repond OUI : remplit le mot exige (relu dans le placeholder, jamais ecrit
 *  en dur : `tt` le traduit), puis clique le bouton primaire et attend la
 *  fermeture. Rend ce que la boite DISAIT : c est une piece du verdict. */
async function modalBestaetigen(page, { freitext = null, sekunden = 10 } = {}) {
  const gelesen = await modalAbwarten(page, sekunden);
  if (!gelesen) return { ok: false, grund: "aucune boite de confirmation ne s est ouverte" };
  if (gelesen.wortVerlangt) {
    await page.evaluate((wort) => {
      const el = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      if (!el) return;
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wort));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, gelesen.wortVerlangt);
    await warten(400);
  }
  if (gelesen.freitext && freitext != null) {
    await page.evaluate((txt) => {
      const wort = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      const el = [...document.querySelectorAll(".modal-bg input.frage-voll, .modal-bg textarea.frage-voll")].filter((e) => e !== wort)[0];
      if (!el) return;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(txt));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, freitext);
    await warten(300);
  }
  const nachSaisie = await modalLesen(page);
  if (nachSaisie && nachSaisie.okGesperrt) {
    return { ok: false, grund: `le bouton « ${nachSaisie.okLabel} » reste ferme apres la saisie exigee`, gelesen };
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton primaire de la boite n est pas cliquable", gelesen };
  for (let i = 0; i < 60; i++) {
    const nochDa = await page.evaluate(() => !!document.querySelector(".modal-bg"));
    if (!nochDa) return { ok: true, gelesen };
    await warten(500);
  }
  return { ok: false, grund: "la boite ne se referme pas apres le clic (30 s)", gelesen };
}

const modalAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .m-actions button.btn-ghost") || document.querySelector(".modal-bg .m-x");
  if (!b) return false;
  b.click();
  return true;
});

// ------------------------------------------------------------
//  L ONGLET « BESTAND & RADAR »
// ------------------------------------------------------------
const bestandLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const secs = [...document.querySelectorAll("section.sec")];
  const mit = (p) => secs.find((s) => n(s.querySelector(".sec-n")) === p) || null;
  const inv = mit("📦"), nach = mit("🛒"), rueck = mit("⚠");
  const zeilenVon = (s) => (!s ? [] : [...s.querySelectorAll("table.tbl tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    // Le nom se lit SANS ses pastilles : « nachbestellen » est un `.wchip`
    // traduit, souvent mis en capitales par le CSS. On retranche le texte de
    // chaque pastille au lieu de chercher un mot qui change de langue.
    const marken = [...(tds[0] ? tds[0].querySelectorAll(".wchip") : [])].map((c) => n(c));
    let nur = n(tds[0]);
    for (const m of marken) if (m) nur = nur.split(m).join(" ");
    return {
      name: nur.replace(/^🏢\s*/, "").replace(/\s+/g, " ").trim(),
      zelleName: n(tds[0]),
      marken,
      kategorie: n(tds[1]), gruppe: n(tds[2]), gesamt: n(tds[3]), draussen: n(tds[4]),
      defekt: n(tds[5]), verfuegbar: n(tds[6]), mindest: n(tds[7]), wert: n(tds[8]), standort: n(tds[9]),
      aktionen: tds[10] ? [...tds[10].querySelectorAll("button.linkbtn")].length : 0,
    };
  }));
  return {
    kacheln: [...document.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((k) => ({
      was: n(k.querySelector(".lbl")), wert: n(k.querySelector("b")),
    })),
    inventar: { da: !!inv, titel: n(inv && inv.querySelector(".sec-t")), zeilen: zeilenVon(inv),
      formular: !!(inv && inv.querySelector(".fp-form")),
      neuerArtikel: !!(inv && inv.querySelector("button.btn-addp")) },
    nachbestell: { da: !!nach, titel: n(nach && nach.querySelector(".sec-t")),
      zeilen: nach ? [...nach.querySelectorAll(".sec-b > .warnrow")].map((w) => n(w)) : [],
      alleUeberMindest: !!(nach && nach.querySelector(".okrow")) },
    rueckgabe: { da: !!rueck, titel: n(rueck && rueck.querySelector(".sec-t")),
      zeilen: rueck ? [...rueck.querySelectorAll(".sec-b > .warnrow")].map((w) => ({
        text: n(w), grund: n(w.querySelector("b")) })) : [],
      nichtsUeberfaellig: !!(rueck && rueck.querySelector(".okrow")),
      kaskade: (() => {
        const k = rueck && rueck.querySelector(".warn-gross.mat-storno-warn");
        if (!k) return null;
        return {
          kopf: n(k.querySelector(".mat-storno-warn-kopf")),
          kostenHinweis: n(k.querySelector(".warn-gross-sub")),
          positionen: [...k.querySelectorAll(".mat-storno-row")].map((r) => ({
            name: n(r.querySelector(".mat-storno-name")),
            menge: n(r.querySelector(".mat-storno-menge")),
            meta: n(r.querySelector(".mat-storno-meta")),
            folge: n(r.querySelector(".wchip")),
            handeln: !!(r.querySelector(".wchip") && r.querySelector(".wchip").classList.contains("red")),
            aktion: n(r.querySelector("button.linkbtn")),
          })),
        };
      })(),
    },
  };
});

/** Ouvre le formulaire « + Artikel » (ou le rouvre par le ✎ d une ligne). */
async function artikelFormOeffnen(page, { name = null } = {}) {
  const geklickt = await page.evaluate((name) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
    if (!sec) return { ok: false, grund: "la section « 📦 » (INVENTAR) n est pas rendue" };
    if (!name) {
      const b = sec.querySelector("button.btn-addp");
      if (!b || b.disabled) return { ok: false, grund: "le bouton « + Artikel » n est pas offert (droit material ?)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, wie: "+ Artikel" };
    }
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")]
      .find((x) => n(x.querySelector("td")).includes(name));
    if (!tr) return { ok: false, grund: `aucune ligne d inventaire ne porte « ${name} »` };
    const tds = [...tr.querySelectorAll("td")];
    const b = tds[tds.length - 1].querySelectorAll("button.linkbtn")[0];
    if (!b) return { ok: false, grund: "la ligne ne porte pas le bouton ✎" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, wie: "✎" };
  }, name);
  if (!geklickt.ok) return geklickt;
  for (let i = 0; i < 20; i++) {
    await warten(300);
    const da = await page.evaluate(() => !!document.querySelector(".fp-form"));
    if (da) return geklickt;
  }
  return { ok: false, grund: "le formulaire d article ne s ouvre pas (`.fp-form` absent)" };
}

/** Les dix champs du formulaire, dans l ordre du code (App.jsx l.10308-10331) :
 *  0 Bezeichnung · 1 Kategorie · 2 Gruppe · 3 Einheit · 4 Gesamtbestand ·
 *  5 Mindestbestand · 6 Wert €/Einheit · 7 Standort · 8 Lager · 9 Einzel-QR.
 *  On vise la POSITION, jamais l etiquette : elle est traduite. */
const artikelFormLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".fp-form > label.lbl")].map((l) => {
  const el = l.querySelector("input, select");
  const jw = el ? null : l.querySelector(".jw-knopf .jw-wert");   // audit lot 1 : liste de la maison
  return {
    etikett: (l.childNodes[0] ? String(l.childNodes[0].textContent || "") : "").replace(/\s+/g, " ").trim(),
    art: el ? el.tagName.toLowerCase() : (jw ? "hauswahl" : null),
    typ: el ? (el.getAttribute("type") || "") : "",
    wert: el ? el.value : (jw ? String(jw.textContent || "").replace(/\s+/g, " ").trim() : null),
  };
}));

// AUDIT DU 08.10.2026 (lot 1) : Kategorie (champ 1) et Lager (champ 8) sont
// des JosanWahl (App.jsx l.15290 et l.15305) ; `l.querySelector("input,
// select")` ne trouvait rien et TOUT article sortait FAIL « le champ n° 1
// manque ». Leur valeur se pose par son RANG, recopie des catalogues de
// material/logic.js (MAT_KATEGORIEN l.193, MAT_LAGER l.212), et se relit sur
// le bouton.
const MAT_KATEGORIEN = ["erdungsgarnitur", "atws_komponenten", "sh2_scheiben", "el6_signale", "lf_signale",
  "feste_absperrung", "buep", "atws", "absperrung", "signalmittel", "werkzeug", "verbrauch", "buero_it", "buero_moebel", "sonstiges"];
const MAT_LAGER_KEYS = ["baustelle", "buero"];
async function artikelFormSetzen(page, feldIndex, wert) {
  const hauswahl = await page.evaluate((feldIndex) => {
    const l = [...document.querySelectorAll(".fp-form > label.lbl")][feldIndex];
    document.querySelectorAll("[data-be-ziel=\"mat-artikel-feld\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    if (!l || l.querySelector("input, select") || !l.querySelector(".jw-knopf")) return false;
    l.setAttribute("data-be-ziel", "mat-artikel-feld");
    return true;
  }, feldIndex);
  if (hauswahl) {
    const katalog = feldIndex === 1 ? MAT_KATEGORIEN : feldIndex === 8 ? MAT_LAGER_KEYS : null;
    const rang = katalog ? katalog.indexOf(String(wert)) : -1;
    if (rang < 0) return { ok: false, grund: `la valeur « ${wert} » n est pas offerte par la liste n° ${feldIndex} (liste de la maison)` };
    const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"mat-artikel-feld\"]", index: 0 }, rang, { marke: `mat-artikel-${feldIndex}` });
    await warten(200);
    return w.ok ? { ok: true, text: w.text } : { ok: false, grund: w.grund };
  }
  const r = await page.evaluate(({ feldIndex, wert }) => {
    const l = [...document.querySelectorAll(".fp-form > label.lbl")][feldIndex];
    const el = l ? l.querySelector("input, select") : null;
    if (!el) return { ok: false, grund: `le champ n° ${feldIndex} du formulaire d article manque` };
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
      const opt = [...el.options].find((o) => o.value === String(wert));
      if (!opt) return { ok: false, grund: `la valeur « ${wert} » n est pas offerte par le selecteur n° ${feldIndex}` };
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { feldIndex, wert });
  await warten(200);
  return r;
}

/** « Speichern » du formulaire d article. Le clic ne prouve rien : on rend les
 *  toasts vus (c est la seule voix de la porte quand elle refuse) et l etat du
 *  formulaire (il se referme seulement quand la porte a ecrit). */
async function artikelSpeichern(page) {
  await toastsHolen(page);
  const geklickt = await klickSelektor(page, ".fp-form ~ .kf-lt-akt button.btn-prim")
    || await klickSelektor(page, "button.btn-prim.fp-einst-btn");
  if (!geklickt) return { ok: false, grund: "le bouton « Speichern » du formulaire d article n est pas cliquable" };
  let toasts = [];
  let offen = true;
  for (let i = 0; i < 40; i++) {
    await warten(500);
    toasts = toasts.concat(await toastsHolen(page));
    offen = await page.evaluate(() => !!document.querySelector(".fp-form"));
    if (!offen || toasts.some((t) => t.typ === "err")) break;
  }
  return { ok: !offen, formularOffen: offen, toasts };
}

const artikelFormSchliessen = (page) => page.evaluate(() => {
  const akt = document.querySelector(".fp-form") && document.querySelector(".fp-form").parentElement;
  const b = akt ? akt.querySelector(".kf-lt-akt button.btn-ghost") : null;
  if (!b) return false;
  b.click();
  return true;
});

/** La corbeille d une ligne d inventaire : elle OUVRE une boite qui nomme
 *  l article, son stock et ce que la suppression emporte (n°391). */
async function artikelLoeschen(page, name) {
  const geklickt = await page.evaluate((name) => {
    const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
    const tr = sec ? [...sec.querySelectorAll("table.tbl tbody tr")].find((x) => n(x.querySelector("td")).includes(name)) : null;
    if (!tr) return { ok: false, grund: `aucune ligne d inventaire ne porte « ${name} »` };
    const tds = [...tr.querySelectorAll("td")];
    const b = tds[tds.length - 1].querySelectorAll("button.linkbtn")[1];
    if (!b) return { ok: false, grund: "la ligne ne porte pas le bouton 🗑" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, name);
  if (!geklickt.ok) return geklickt;
  // La boite dit EXACTEMENT ce qu elle va emporter (App.jsx l.10165-10167 :
  // `${r.name} · Bestand …`). On la lit avant de repondre : une suppression
  // d article est irreversible et emporte bewegungen et rueckgaben.
  const gelesen = await modalAbwarten(page, 15);
  if (!gelesen) return { ok: false, grund: "le 🗑 n ouvre aucune boite de confirmation" };
  if (!String(gelesen.text || "").includes(name) && !String(gelesen.titel || "").includes(name)) {
    await modalAbbrechen(page);
    await warten(800);
    return { ok: false, fremd: true, frage: gelesen,
      grund: `la boite de suppression nomme « ${gelesen.text} » et non « ${name} » : geste ANNULE` };
  }
  const frage = await modalBestaetigen(page, { sekunden: 15 });
  if (!frage.ok) return { ok: false, grund: frage.grund, frage: frage.gelesen || gelesen };
  for (let i = 0; i < 30; i++) {
    await warten(500);
    const b = await bestandLesen(page);
    if (!b.inventar.zeilen.some((z) => z.name.includes(name))) return { ok: true, frage: frage.gelesen || gelesen };
  }
  return { ok: false, grund: `la ligne « ${name} » reste dans l inventaire apres la confirmation`, frage: frage.gelesen || gelesen };
}

/** Cree un article a nous, avec les valeurs demandees. Rend ce que la table
 *  rend ensuite pour lui. Sert de precondition a plusieurs ancres. */
async function artikelSicherstellen(page, name, { bestand = "6", mindest = "2", preis = "25", standort = "Lager BE", kategorie = "werkzeug", einheit = "Stück", gruppe = "BE-Prüfung", qrAnzahl = "" } = {}) {
  let b = await bestandLesen(page);
  const schon = b.inventar.zeilen.find((z) => z.name === name);
  if (schon) return { ok: true, wie: "deja present", zeile: schon };
  const auf = await artikelFormOeffnen(page);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  for (const [i, w] of [[0, name], [1, kategorie], [2, gruppe], [3, einheit], [4, bestand], [5, mindest], [6, preis], [7, standort], [9, qrAnzahl]]) {
    if (w === "") continue;
    const r = await artikelFormSetzen(page, i, w);
    if (!r.ok) { await artikelFormSchliessen(page); return { ok: false, grund: r.grund }; }
  }
  const gespeichert = await artikelSpeichern(page);
  if (!gespeichert.ok) {
    await artikelFormSchliessen(page);
    return { ok: false, grund: `la porte « inventarSpeichern » n a pas ferme le formulaire : ${JSON.stringify(gespeichert.toasts)}` };
  }
  for (let i = 0; i < 30; i++) {
    await warten(500);
    b = await bestandLesen(page);
    const z = b.inventar.zeilen.find((x) => x.name === name);
    if (z) return { ok: true, wie: "cree", zeile: z, toasts: gespeichert.toasts };
  }
  return { ok: false, grund: `l article « ${name} » n apparait pas dans la table apres « Speichern »` };
}

/** Le menage : tout ce qui porte notre prefixe quitte l inventaire. */
async function eigeneArtikelRaeumen(page) {
  const weg = [];
  for (let runde = 0; runde < 8; runde++) {
    const b = await bestandLesen(page);
    const z = b.inventar.zeilen.find((x) => x.name.startsWith(PRAEFIX));
    if (!z) break;
    const r = await artikelLoeschen(page, z.name);
    if (!r.ok) return { weg, grund: r.grund };
    weg.push(z.name);
  }
  return { weg };
}

// ------------------------------------------------------------
//  L ONGLET « VERLAUF »
// ------------------------------------------------------------
const verlaufLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const barren = [...document.querySelectorAll(".plan-toolbar")];
  const filter = barren[1] || null;
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "⟲");
  return {
    filterbar: !!filter,
    perioden: filter ? [...filter.querySelectorAll(".seg2 button")].map((b) => ({ text: n(b), an: b.classList.contains("on") })) : [],
    datumFeld: !!(filter && filter.querySelector(".datum-feld input[type=date]")),
    datumWert: filter ? ((filter.querySelector(".datum-feld input[type=date]") || {}).value ?? null) : null,
    suche: filter ? (filter.querySelector("input.search") || {}).value ?? null : null,
    statusWahl: filter ? (filter.querySelector("select") || {}).value ?? null : null,
    // Audit lot 1 : le filtre de statut est une JosanWahl (App.jsx l.15190) ;
    // son choix se lit sur le bouton, ses options feuille ouverte.
    statusHauswahl: !!(filter && !filter.querySelector("select") && filter.querySelector(".jw-knopf")),
    statusText: filter ? n(filter.querySelector(".jw-knopf .jw-wert")) : "",
    statusOptionen: filter ? [...(filter.querySelector("select") || { options: [] }).options].map((o) => o.value) : [],
    // La colonne Status de la table rend `tt(v.status)` — un LIBELLE traduit
    // (App.jsx l.10296) ; les options du selecteur portent la VALEUR brute.
    // Les deux ne se comparent qu a travers le texte de l option.
    statusOptionenVoll: filter ? [...(filter.querySelector("select") || { options: [] }).options]
      .map((o) => ({ wert: o.value, text: (o.text || "").replace(/\s+/g, " ").trim() })) : [],
    pille: filter ? n(filter.querySelector(".conf-pill")) : "",
    titel: n(sec && sec.querySelector(".sec-t")),
    nichtsGefunden: !!(sec && sec.querySelector(".empty")),
    hinweis: n(sec && sec.querySelector(".hint")),
    zeilen: sec ? [...sec.querySelectorAll("table.tbl tbody tr")].slice(0, 400).map((tr) => {
      const t = [...tr.querySelectorAll("td")].map((td) => n(td));
      return { quelle: t[0], zeitpunkt: t[1], aktion: t[2], baustelle: t[3], material: t[4],
        menge: t[5], status: t[6], standort: t[7], doku: t[8],
        foto: !!tr.querySelector("td:last-child button.linkbtn") };
    }) : [],
  };
});

const verlaufSuche = (page, wert) => feldSetzen(page, ".plan-toolbar input.search", wert, { nth: 0 });

// ------------------------------------------------------------
//  LE COMPTE DU CHIFFRE D UNE PILLE. « 128 Einträge » : le mot est traduit,
//  le nombre non. On ne juge jamais SUR le compteur (REZEPTE §7.17), on le
//  MESURE a cote du fait.
// ------------------------------------------------------------
const zahlAus = (txt) => { const m = String(txt || "").match(/\d+/); return m ? Number(m[0]) : null; };

// ============================================================
//  LA TABLE DES GESTES. L ordre suit celui des pages du document (S94 a S97),
//  qui est aussi l ordre utile : creer un article (S95) precede le modifier
//  (S95) puis le supprimer (S96). Le lanceur joue d ailleurs dans cet ordre
//  (be-lauf.mjs, tri par `pdf`). Chaque fonction refabrique neanmoins sa
//  precondition : un rejeu par `--anker` doit marcher seul.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S94 · Material › Woche (bearbeiten) — editer une position materielle.
  //  Fiche : tableau par Baustelle, une ligne = un article (Tag·Datum,
  //  Material, Menge, Status avec le repli « Automatisch », Standort) ;
  //  edition directe sans question, `mut()` ecrit dans
  //  `week.blocks[bi].mat[mi]` et sauvegarde immediatement ; la suppression
  //  d une ligne passe par `frage({titel:"Position löschen?", gefahr:true})`
  //  qui NOMME l article et la quantite.
  //
  //  LA PREUVE EST LE RECHARGEMENT. Cet ecran n appelle aucune porte du
  //  sidecar materiel et ne laisse donc AUCUNE trace au Verlauf universel :
  //  la seule facon de distinguer « React affiche » de « le serveur a garde »
  //  est de recharger la page et de relire la ligne.
  // ----------------------------------------------------------
  "material-woche-position-editer": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const reiter = await reiterSetzen(page, REITER.woche);
    if (!reiter.ok) return { statut: "BLOCKED", grund: reiter.grund };
    const woche = await wocheSichern(page, o, g);
    if (!woche.ok) return { statut: "BLOCKED", grund: woche.grund, lu: { woche } };

    let bloecke = await bloeckeLesen(page);
    if (!bloecke.length) {
      return { statut: "BLOCKED", lu: { woche },
        grund: `la semaine ${woche.label} ne rend aucun bloc de Baustelle dans l onglet Woche : `
          + "`planBloecke` est vide (aucun bloc n a de jour actif ni d adresse)" };
    }
    // Menage d un rejeu : nos propres positions d abord (§7.17).
    await eigenePositionenRaeumen(page);
    bloecke = await bloeckeLesen(page);
    const bi = bloecke.findIndex((b) => b.hinzufuegen);
    if (bi < 0) {
      return { statut: "BLOCKED", lu: { bloecke: bloecke.map((b) => b.titel) },
        grund: "aucun bloc n offre le bouton « + Material » : l ecran ne propose pas la creation d une position" };
    }
    const titel = bloecke[bi].titel;

    // 1. POSER. Une ligne neuve, puis ses champs — LE NOM EN DERNIER : c est
    //    lui, et lui seul, qui peut faire changer le bloc de rang.
    const angelegt = await positionAnlegen(page, bi);
    if (!angelegt.ok) return { statut: "BLOCKED", lu: { titel }, grund: angelegt.grund };
    const zi = angelegt.zeile;
    const name = positionName(g);
    const dTag = tagIndex(tagVon(g));
    const felder = [];
    if (dTag != null) felder.push(["tag", String(dTag)]);
    felder.push(["menge", "7"], ["standort", "Lager BE-Regal 3"], ["name", name]);
    for (const [f, w] of felder) {
      const r = await positionSetzenErkannt(page, bi, zi, f, w, name);
      if (!r.ok) {
        return { statut: r.fremd ? "BLOCKED" : "FAIL", lu: { titel, feld: f }, grund: r.grund };
      }
    }

    // La ligne se relit par son NOM, jamais par (bi,zi) : le bloc vient
    // peut-etre de changer de rang, et un index perime decrirait une ligne
    // etrangere — ou leverait un TypeError sur un bloc plus court.
    const geortet = await zeileOrten(page, name);
    if (!geortet) {
      return { statut: "FAIL", lu: { titel, woche: woche.label },
        grund: `la position « ${name} » n est plus lisible a l ecran juste apres avoir ete posee` };
    }
    const sofort = geortet.zeile;
    const toastsNachEingabe = await toastsHolen(page);

    // 2. RELIRE APRES RECHARGEMENT. C est la seule preuve qui vaille ici.
    const neu = await neuLaden(page, o);
    if (!neu.ok) return { statut: "FAIL", lu: { sofort }, grund: neu.grund };
    const auf2 = await zumMaterial(page, o);
    if (!auf2.ok) return { statut: "FAIL", lu: { sofort }, grund: auf2.grund };
    await reiterSetzen(page, REITER.woche);
    const woche2 = await wocheSichern(page, o, g);
    if (!woche2.ok) return { statut: "FAIL", lu: { sofort, woche2 }, grund: woche2.grund };
    const nachLaden = await bloeckeLesen(page);
    // Le titre d un bloc sans `titles` est « Baustelle N », N etant son RANG
    // d affichage (App.jsx l.10191) : il change quand la liste se reclasse.
    // On retrouve donc la ligne par son nom dans toute la semaine.
    const geortet2 = await zeileOrten(page, name);
    const zeile2 = geortet2 ? geortet2.zeile : null;
    if (!zeile2) {
      return { statut: "FAIL", lu: { sofort, toastsNachEingabe, schreibungen: neu.schreibungen,
        zeilenNachLaden: nachLaden.map((b) => ({ titel: b.titel, zeilen: b.zeilen.map((z) => z.name) })) },
        grund: `la position « ${name} » a ete posee et relue a l ecran, mais elle n est plus la apres rechargement : `
          + "l ecriture du plan n a pas ete gardee par le serveur" };
    }
    if (String(zeile2.menge) !== "7" || !String(zeile2.standort).includes("BE-Regal 3")) {
      return { statut: "FAIL", lu: { sofort, nachLaden: zeile2 },
        grund: `la ligne revient du serveur avec d autres valeurs : Menge « ${zeile2.menge} » (attendu 7), `
          + `Standort « ${zeile2.standort} » (attendu « Lager BE-Regal 3 »)` };
    }

    // 3. SUPPRIMER par le « × », en passant par la question qui nomme la cible.
    const weg = await positionLoeschen(page, geortet2.bi, geortet2.zi, name);
    if (!weg.ok) return { statut: "FAIL", lu: { sofort, nachLaden: zeile2 }, grund: weg.grund };
    let nochDa = null;
    for (let i = 0; i < 16; i++) {
      await warten(400);
      nochDa = await zeileOrten(page, name);
      if (!nochDa) break;
    }
    const nachher = (await bloeckeLesen(page)).map((b) => ({ titel: b.titel, zeilen: b.zeilen.map((z) => z.name) }));
    if (nochDa) {
      return { statut: "FAIL", lu: { sofort, nachLaden: zeile2, frage: weg.frage },
        grund: "la position reste dans la table apres la confirmation de « Position löschen? »" };
    }

    // LA BOITE EST UNE PORTE, PAS UNE PIECE DE DECOR. La fiche exige qu elle
    // nomme l article ET la quantite (App.jsx l.10237 :
    // `[nom, "menge einheit"].join(" · ")`). Si elle ne les nomme plus, la
    // seule protection d un geste destructeur a disparu : c est un FAIL.
    const fragenText = String(weg.frage && weg.frage.text || "");
    const fragenTextOk = fragenText.includes(name);
    // Le nom porte lui-meme une date : on le retranche avant de chercher la
    // quantite, sinon le « 7 » du jour ferait passer une boite muette.
    const ohneNamen = fragenText.split(name).join(" ");
    const nenntMenge = /(^|\D)7(\D|$)/.test(ohneNamen);
    if (!fragenTextOk || !nenntMenge) {
      return { statut: "FAIL", lu: { sofort, nachRechargement: zeile2, loeschfrage: weg.frage },
        grund: `la boite « Position löschen? » ne nomme pas l article et sa quantite : « ${fragenText} » `
          + `(attendu « ${name} » et la Menge 7)` };
    }

    return { statut: "PASS", lu: {
      baustelle: geortet.titel, woche: woche.label,
      posee: { name: sofort.name, menge: sofort.menge, standort: sofort.standort,
        tag: sofort.tagLabel, datum: sofort.datum, statusHerkunft: sofort.herkunft,
        statusRepli: sofort.statusLabel },
      nachRechargement: { name: zeile2.name, menge: zeile2.menge, standort: zeile2.standort,
        tag: zeile2.tagLabel, datum: zeile2.datum },
      schreibungen: neu.schreibungen,
      loeschfrage: weg.frage,
      loeschfrageNenntDieZeile: fragenTextOk,
      loeschfrageNenntDieMenge: nenntMenge,
      zeilenNachLoeschen: nachher,
      glockeNichtGelesen: "la fiche annonce `meldeMaterial(bi,d)` → cloche « Material geplant » a `dispo:material` "
        + "quand un article est nomme pour la premiere fois sur ce jour. Cette recette NE L A PAS RELUE : la "
        + "cloche vit hors de l ecran Material et son fil se lit sur un autre ecran. Le verdict ci-dessus ne "
        + "porte donc QUE sur le plan (pose, rechargement, suppression), jamais sur la notification",
      hinweis: "aucune porte du sidecar `state:material` n est appelee par cet ecran (fiche S94) : "
        + "la preuve de l ecriture est le rechargement, pas le Verlauf",
    } };
  },

  // ----------------------------------------------------------
  //  S94 · « 📋 Bedarf aus der Historie ».
  //  Fiche : fonction PURE, aucune ecriture ; le bouton ouvre une liste
  //  derivee des AUTRES semaines portant le meme titre de chantier ; chaque
  //  ligne dit sa provenance (`quelle`) ; « + übernehmen » ajoute UNE ligne,
  //  « alle übernehmen » tout ce qui manque ; deux bords nommes (« jamais
  //  planifiee avec du materiel » et « tout est deja dans la liste »).
  //
  //  LA PRECONDITION EST UNE AUTRE SEMAINE. Le monde VT2609 joue son materiel
  //  par QR, pas par le plan : sans historique, l ecran ne peut rendre que son
  //  bord. On le FABRIQUE donc a l ecran, dans une autre semaine qui porte le
  //  MEME titre de Baustelle, et on le defait a la fin.
  // ----------------------------------------------------------
  "material-bedarf-historie": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    if (!(await reiterSetzen(page, REITER.woche)).ok) return { statut: "BLOCKED", grund: "l onglet Woche ne s ouvre pas" };
    const woche = await wocheSichern(page, o, g);
    if (!woche.ok) return { statut: "BLOCKED", grund: woche.grund };
    const wochen = await wochenLesen(page);

    let bloecke = await bloeckeLesen(page);
    const bi = bloecke.findIndex((b) => b.historie);
    if (bi < 0) {
      return { statut: "BLOCKED", lu: { bloecke: bloecke.map((b) => b.titel) },
        grund: "aucun bloc ne porte le second bouton de `.kf-lt-akt` (« 📋 Bedarf aus der Historie »)" };
    }
    const titel = bloecke[bi].titel;

    // Le bouton « 📋 Bedarf aus der Historie » est une BASCULE (`setBedarfBi(
    // bedarfBi===bi?null:bi)`) : cliquer sur un panneau deja ouvert le FERME.
    // On lit donc l etat avant d agir, sinon un panneau reste ouvert d une
    // etape a l autre et le clic suivant le referme au lieu de l ouvrir.
    const panelLesen = (index) => page.evaluate((i) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const s = [...document.querySelectorAll("section.sec")][i];
      const p = s ? s.querySelector(".kf-item.blau") : null;
      if (!p) return null;
      return {
        kopf: n(p.querySelector(".kf-item-t")),
        hinweis: n(p.querySelector(".hint")),
        alleUebernehmen: !!(p.querySelector(".kf-item-h button.btn-ghost")),
        zeilen: [...p.querySelectorAll(".kf-item-z")].map((z) => ({
          text: n(z.querySelector("span")),
          quelle: n(z.querySelector(".fns")),
          knopf: n(z.querySelector("button.linkbtn")),
        })),
      };
    }, index);
    const panelKlick = (index) => page.evaluate((i) => {
      const s = [...document.querySelectorAll("section.sec")][i];
      const b = s ? [...s.querySelectorAll(".kf-lt-akt button")][1] : null;
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, index);
    const panneauOeffnen = async (index) => {
      const schon = await panelLesen(index);
      if (schon) return schon;
      if (!(await panelKlick(index))) return null;
      for (let i = 0; i < 12; i++) {
        await warten(400);
        const p = await panelLesen(index);
        if (p) return p;
      }
      return null;
    };
    const panneauSchliessen = async (index) => {
      if (!(await panelLesen(index))) return;
      await panelKlick(index);
      await warten(600);
    };

    // 1. Ce que l ecran dit AVANT toute fabrication.
    const erstesPanel = await panneauOeffnen(bi);
    if (!erstesPanel) {
      return { statut: "FAIL", lu: { titel },
        grund: "le bouton « Bedarf aus der Historie » ne fait paraitre aucun panneau `.kf-item.blau`" };
    }
    await panneauSchliessen(bi);

    // 2. Si rien n est propose, on seme l historique dans une AUTRE semaine.
    let saat = null;
    if (!erstesPanel.zeilen.length) {
      let quelle = -1;
      let quelleBlock = -1;
      for (let i = 0; i < wochen.optionen.length && quelle < 0; i++) {
        if (i === wochen.gewaehlt) continue;
        const gew = await wocheWaehlen(page, o, i);
        if (!gew.ok) continue;
        const bl = await bloeckeLesen(page);
        const k = bl.findIndex((b) => b.titel === titel && b.hinzufuegen);
        if (k >= 0) { quelle = i; quelleBlock = k; }
      }
      if (quelle < 0) {
        await wocheWaehlen(page, o, wochen.gewaehlt);
        return { statut: "BLOCKED", lu: { titel, panel: erstesPanel, wochen: wochen.optionen },
          grund: `la prevision ne peut rien proposer : aucune AUTRE semaine du selecteur ne porte un bloc « ${titel} » `
            + "avec une position materielle, et le monde VT2609 joue son materiel par QR, jamais par le plan. "
            + "Precondition a fabriquer par le pupitre si ce bord ne suffit pas : une position materielle sur ce "
            + "meme chantier dans une autre semaine" };
      }
      const angelegt = await positionAnlegen(page, quelleBlock);
      if (!angelegt.ok) {
        await wocheWaehlen(page, o, wochen.gewaehlt);
        return { statut: "BLOCKED", lu: { titel, panel: erstesPanel }, grund: `semis impossible : ${angelegt.grund}` };
      }
      // LA MENGE AVANT LE NOM. `bedarfVorschlag` calcule sur `mengeZahl(m.menge)||0`
      // (App.jsx l.10128-10145) : un semis sans quantite proposerait « 0× ».
      // Et c est le NOM qui reclasse les blocs : il passe donc en dernier, et
      // chaque ecriture rend son verdict — un `await` dont on jette le retour
      // est une ecriture dont on ne sait pas ou elle est tombee.
      for (const [f, w] of [["menge", "4"], ["name", saatName(g)]]) {
        const r = await positionSetzenErkannt(page, quelleBlock, angelegt.zeile, f, w, saatName(g));
        if (!r.ok) {
          await eigenePositionenRaeumen(page);
          await wocheWaehlen(page, o, wochen.gewaehlt);
          return { statut: r.fremd ? "BLOCKED" : "FAIL", lu: { titel, panel: erstesPanel, feld: f },
            grund: `semis impossible : ${r.grund}` };
        }
      }
      const saatGeortet = await zeileOrten(page, saatName(g));
      if (!saatGeortet) {
        await wocheWaehlen(page, o, wochen.gewaehlt);
        return { statut: "FAIL", lu: { titel, panel: erstesPanel },
          grund: `le semis « ${saatName(g)} » n est pas relisible dans la semaine ${wochen.optionen[quelle]} `
            + "juste apres avoir ete pose" };
      }
      saat = { woche: wochen.optionen[quelle], index: quelle, block: saatGeortet.bi,
        baustelle: saatGeortet.titel, name: saatName(g), menge: saatGeortet.zeile.menge };
      const zurueck = await wocheWaehlen(page, o, wochen.gewaehlt);
      if (!zurueck.ok) return { statut: "FAIL", lu: { saat }, grund: zurueck.grund };
      bloecke = await bloeckeLesen(page);
    }

    // 3. Le panneau, une seconde fois : il doit desormais proposer.
    const biJetzt = (await bloeckeLesen(page)).findIndex((b) => b.titel === titel);
    if (biJetzt < 0) {
      return { statut: "BLOCKED", lu: { titel, saat, bloecke: (await bloeckeLesen(page)).map((b) => b.titel) },
        grund: `le bloc « ${titel} » n est plus rendu dans la semaine ${woche.label} : identification par libelle, `
          + "l ecran ne porte aucun identifiant de bloc" };
    }
    const panel = await panneauOeffnen(biJetzt);
    if (!panel) return { statut: "FAIL", lu: { titel, saat }, grund: "le panneau de prevision ne se rouvre pas" };
    if (!panel.zeilen.length) {
      if (saat) {
        return { statut: "FAIL", lu: { titel, saat, panel },
          grund: `une position « ${saat.name} » a ete semee sur « ${titel} » dans la semaine ${saat.woche}, `
            + `et la prevision de la semaine ${woche.label} ne la propose pas : ${panel.hinweis || "aucun motif affiche"}` };
      }
      // Sans semis possible, le bord NOMME est ce que l ecran a a dire, et il
      // est lu : c est une issue prevue par la fiche, pas une absence.
      return { statut: "PASS", lu: { baustelle: titel, woche: woche.label, panel,
        hinweis: "la prevision rend son bord nomme : rien a deriver pour ce chantier" } };
    }

    // 4. « + übernehmen », ET LA LIGNE REPRISE DOIT RESTER RECONNAISSABLE.
    //    Le panneau rend « N× Nom » (App.jsx l.10264) : on en tire le NOM, et
    //    on ne joue que sur une proposition dont le nom n est encore NULLE
    //    PART dans la semaine. Sans cette precaution, la ligne ajoutee ne se
    //    distingue plus d une position du monde, et le menage devient un
    //    coup de des sur le plan de la campagne.
    const vorherAlle = (await bloeckeLesen(page))
      .map((b) => ({ titel: b.titel, zeilen: b.zeilen.map((z) => String(z.name || "")) }));
    const schonImPlan = new Set(vorherAlle.flatMap((b) => b.zeilen).filter(Boolean));
    const nurName = (t) => String(t || "").replace(/^\s*\d+(?:[.,]\d+)?\s*×\s*/, "").trim();
    const wahlIndex = panel.zeilen.findIndex((z) => {
      const nm = nurName(z.text);
      return nm && !schonImPlan.has(nm);
    });
    if (wahlIndex < 0) {
      await panneauSchliessen(biJetzt);
      const geraeumtOhne = await eigenePositionenRaeumen(page);
      let saatWeg = null;
      if (saat) {
        const gew = await wocheWaehlen(page, o, saat.index);
        if (gew.ok) saatWeg = await eigenePositionenRaeumen(page);
        await wocheWaehlen(page, o, wochen.gewaehlt);
      }
      return { statut: "BLOCKED", lu: { titel, saat, panel, vorherAlle, geraeumt: geraeumtOhne, saatGeraeumt: saatWeg },
        grund: "aucune proposition du panneau ne porte un article absent du reste de la semaine : la ligne que "
          + "« + übernehmen » ajouterait ne serait plus distinguable d une position du monde VT2609, et son "
          + "retrait ne pourrait pas etre prouve. Precondition manquante : une proposition dont l article n est "
          + "planifie nulle part ailleurs dans cette semaine" };
    }
    const uebernommen = panel.zeilen[wahlIndex];
    const erwarteterName = nurName(uebernommen.text);
    const geklicktU = await page.evaluate(({ i, j }) => {
      const s = [...document.querySelectorAll("section.sec")][i];
      const z = s ? [...s.querySelectorAll(".kf-item.blau .kf-item-z")][j] : null;
      const b = z ? z.querySelector("button.linkbtn") : null;
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, { i: biJetzt, j: wahlIndex });
    if (!geklicktU) {
      await panneauSchliessen(biJetzt);
      return { statut: "FAIL", lu: { titel, saat, panel, uebernommen },
        grund: `le bouton « + übernehmen » de la proposition « ${uebernommen.text} » n est pas cliquable` };
    }
    let neuGeortet = null;
    for (let i = 0; i < 20; i++) {
      await warten(400);
      neuGeortet = await zeileOrten(page, erwarteterName);
      if (neuGeortet) break;
    }
    const nachher = (await bloeckeLesen(page))
      .map((b) => ({ titel: b.titel, zeilen: b.zeilen.map((z) => String(z.name || "")) }));
    if (!neuGeortet) {
      return { statut: "FAIL", lu: { titel, saat, panel, uebernommen, erwarteterName, vorherAlle, nachher },
        grund: `« + übernehmen » n ajoute aucune ligne « ${erwarteterName} » a la table des positions` };
    }
    const neueZeile = neuGeortet.zeile;

    // 5. MENAGE : la ligne reprise d abord, RETROUVEE PAR SON NOM et
    //    reconnue dans la boite avant d etre confirmee. Un article propose
    //    par le monde ne porte pas notre prefixe : le balayage par prefixe
    //    seul laisserait une position etrangere dans le plan de la campagne.
    await panneauSchliessen(neuGeortet.bi);
    const wieder = await zeileOrten(page, erwarteterName);
    const zeileWeg = wieder
      ? await positionLoeschen(page, wieder.bi, wieder.zi, erwarteterName)
      : { ok: false, grund: `la ligne reprise « ${erwarteterName} » n est plus retrouvable pour le menage` };
    const geraeumt = { uebernommeneZeile: zeileWeg.ok ? "retiree" : zeileWeg.grund,
      ...(zeileWeg.ok ? {} : { OFFEN: `la ligne « ${erwarteterName} » reste dans le plan de « ${titel} » et doit `
        + "etre retiree a la main par le pupitre" }),
      ...(await eigenePositionenRaeumen(page)) };
    let saatGeraeumt = null;
    if (saat) {
      const gew = await wocheWaehlen(page, o, saat.index);
      if (gew.ok) saatGeraeumt = await eigenePositionenRaeumen(page);
      await wocheWaehlen(page, o, wochen.gewaehlt);
    }

    return { statut: "PASS", lu: {
      baustelle: titel, woche: woche.label,
      vorbedingung: saat ? `position « ${saat.name} » semee sur le meme chantier dans la semaine ${saat.woche}` : "historique deja present dans le monde",
      panelKopf: panel.kopf,
      vorschlaege: panel.zeilen,
      alleUebernehmenAngeboten: panel.alleUebernehmen,
      uebernommen: { vorschlag: uebernommen.text, quelle: uebernommen.quelle,
        zeileImPlan: { name: neueZeile.name, menge: neueZeile.menge } },
      zeilenVorher: vorherAlle, zeilenNachher: nachher,
      geraeumt, saatGeraeumt,
      hinweis: "la fiche note que l ecran utilise sa variante inline de la prevision, pas `bedarfPrognose` "
        + "par personne et par fonction : la provenance lue ici le montre (« Ø aus n ähnlichen Baustelle(n) »)",
    } };
  },

  // ----------------------------------------------------------
  //  S94 · MatTeamMsg, le message au jour a l equipe.
  //  Fiche : selecteur de jour + champ texte sous chaque bloc ; `send()`
  //  resout l equipe planifiee CE jour la, refuse si personne n y travaille,
  //  et ajoute a chaque membre un message `topic:"material"`, prefixe
  //  « 📦 MATERIAL · … », `from:"dispo"`.
  //
  //  OU SE RELIT LE FAIT. Le toast n est pas une preuve : c est l application
  //  qui se felicite. Le profil `material` a l ecran « Mitteilungen »
  //  (KOMMUNIKATION) et le sujet « material » (ROLE_TOPICS.material) : le fil
  //  du Mitarbeiter porte donc la bulle, et c est LA qu on la relit.
  // ----------------------------------------------------------
  "material-message-equipe-jour": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    if (!(await reiterSetzen(page, REITER.woche)).ok) return { statut: "BLOCKED", grund: "l onglet Woche ne s ouvre pas" };
    const woche = await wocheSichern(page, o, g);
    if (!woche.ok) return { statut: "BLOCKED", grund: woche.grund };

    const bloecke = await bloeckeLesen(page);
    const bi = bloecke.findIndex((b) => b.teamMsg);
    if (bi < 0) {
      return { statut: "BLOCKED", lu: { bloecke: bloecke.map((b) => ({ titel: b.titel, sub: b.sub })) },
        grund: "aucun bloc ne rend `.mat-msg` : `MatTeamMsg` se retire quand le bloc n a aucun Einsatz qui compte "
          + `(weekEinsaetze(...).wirk.zaehlt) dans la semaine ${woche.label}` };
    }
    const titel = bloecke[bi].titel;

    const msgLesen = (index) => page.evaluate((i) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const s = [...document.querySelectorAll("section.sec")][i];
      const m = s ? s.querySelector(".mat-msg") : null;
      if (!m) return null;
      const sel = m.querySelector("select.tsel");
      const inp = m.querySelector("input.inp");
      return {
        tage: sel ? [...sel.options].map((op) => ({ wert: op.value, text: n(op) })) : [],
        gewaehlt: sel ? sel.value : null,
        platzhalter: inp ? inp.placeholder : "",
        wert: inp ? inp.value : "",
        senden: !!m.querySelector("button.sendbtn"),
      };
    }, index);

    const vor = await msgLesen(bi);
    if (!vor || !vor.senden) return { statut: "BLOCKED", lu: { titel, vor }, grund: "le champ de message du jour n offre pas son bouton d envoi" };
    // Le placeholder NOMME l equipe du jour choisi : c est la lecture de
    // `team` que la fiche decrit, avant tout envoi.
    const teamZahl = zahlAus(vor.platzhalter);

    const text = `${PRAEFIX} Handschuhe mitbringen ${tagVon(g)} ${Date.now() % 100000}`;
    await toastsHolen(page);
    await page.evaluate(({ i, text }) => {
      const s = [...document.querySelectorAll("section.sec")][i];
      const el = s ? s.querySelector(".mat-msg input.inp") : null;
      if (!el) return;
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, text);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, { i: bi, text });
    await warten(400);
    const geklickt = await page.evaluate((i) => {
      const s = [...document.querySelectorAll("section.sec")][i];
      const b = s ? s.querySelector(".mat-msg button.sendbtn") : null;
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, bi);
    if (!geklickt) return { statut: "BLOCKED", lu: { titel, vor }, grund: "le bouton d envoi du message du jour n est pas cliquable" };

    let toasts = [];
    for (let i = 0; i < 12; i++) { await warten(500); toasts = toasts.concat(await toastsHolen(page)); if (toasts.length) break; }
    const nach = await msgLesen(bi);
    const warnung = toasts.find((t) => t.typ === "warn");
    if (warnung) {
      return { statut: "BLOCKED", lu: { titel, vor, toasts },
        grund: `l ecran refuse l envoi : « ${warnung.text} » (aucune equipe planifiee ce jour la sur ce chantier)` };
    }

    // RELECTURE dans le fil du Mitarbeiter (ecran Mitteilungen).
    //
    //  DEUX CHOSES QUI NE SONT PAS DES DEFAUTS DE L APPLICATION, ET QUI
    //  RENDAIENT POURTANT ROUGE.
    //   · Un ecran Mitteilungen non atteint (entree absente, barre laterale
    //     pas prete, droit manquant) : le geste n a alors PAS D ECRAN DE
    //     RELECTURE. C est un BLOCKED, jamais un FAIL — on ne peut pas
    //     accuser l app de n avoir pas ecrit ce qu on n a pas su aller lire.
    //   · Un seul fil ouvert, choisi sur l apercu. `send()` ecrit a CHAQUE
    //     membre de l equipe du jour ; le placeholder du champ les NOMME
    //     (App.jsx l.10044 : « An das Team des Tages (3 MA: Max, Anna, …) »).
    //     On parcourt donc les fils de CES gens la, et on ne conclut a
    //     l absence qu apres les avoir tous ouverts.
    const vornamen = (() => {
      const p = String(vor.platzhalter || "");
      const i = p.indexOf(":");
      if (i < 0) return [];
      return p.slice(i + 1).replace(/[()…]/g, " ").split(/[,·]/)
        .map((s) => s.trim())
        .filter((s) => s && s.length >= 2 && !/^\d/.test(s));
    })();

    const fadenSuchen = async () => {
      const nav = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen", { vue: "msgs" });
      let da = false;
      for (let i = 0; i < 24; i++) {
        da = await page.evaluate(() => !!document.querySelector(".msgs-item"));
        if (da) break;
        await warten(500);
      }
      if (!da) {
        return { ok: false, erreichbar: false, nav: { ok: nav && nav.ok, grund: nav && nav.grund, aktiv: nav && nav.aktiv },
          grund: `l ecran Mitteilungen n est pas atteint pour ce profil : ${(nav && nav.grund) || "aucune ligne `.msgs-item` apres 12 s"}` };
      }
      const liste = await page.evaluate(() => [...document.querySelectorAll(".msgs-item")].map((b, i) => ({
        i, name: ((b.querySelector(".mi-body b") || {}).innerText || "").replace(/\s+/g, " ").trim(),
        vorschau: ((b.querySelector(".mi-body em") || {}).innerText || "").replace(/\s+/g, " ").trim(),
      })));
      if (!liste.length) return { ok: false, erreichbar: true, grund: "l ecran Mitteilungen ne rend aucune ligne `.msgs-item`", liste };
      // L equipe d abord, l apercu ensuite, la liste entiere en dernier —
      // et on OUVRE chaque candidat au lieu de parier sur le premier.
      const ausTeam = liste.filter((x) => vornamen.some((v) => new RegExp(`(^|\\s)${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s|$)`, "i").test(x.name)));
      const ausVorschau = liste.filter((x) => /MATERIAL/i.test(x.vorschau));
      const reihe = [];
      for (const x of [...ausTeam, ...ausVorschau, ...liste]) if (!reihe.some((y) => y.i === x.i)) reihe.push(x);
      const besucht = [];
      for (const kand of reihe.slice(0, 12)) {
        await page.evaluate((i) => { const b = [...document.querySelectorAll(".msgs-item")][i]; if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); } }, kand.i);
        await warten(1200);
        const blasen = await page.evaluate(() => [...document.querySelectorAll(".bubbles .bub")].slice(-16).map((b) => ({
          wer: ((b.querySelector(".bub-who") || {}).innerText || "").replace(/\s+/g, " ").trim(),
          text: ((b.querySelector(".bub-t") || {}).innerText || "").replace(/\s+/g, " ").trim(),
          thema: ((b.querySelector(".topic-chip") || {}).innerText || "").replace(/\s+/g, " ").trim(),
        })));
        besucht.push({ name: kand.name, blasen: blasen.length });
        const bulle = blasen.find((b) => b.text.includes(text));
        if (bulle) return { ok: true, erreichbar: true, liste, ziel: kand, blasen, bulle, besucht, teamVornamen: vornamen };
      }
      return { ok: true, erreichbar: true, liste, ziel: null, bulle: null, besucht, teamVornamen: vornamen };
    };

    let faden = await fadenSuchen();
    let treffer = faden.bulle || null;
    if (!treffer && faden.erreichbar !== false) {
      // Doctrine B : l ecriture peut n etre partie qu apres. On recharge et on relit.
      const neu = await neuLaden(page, o);
      if (neu.ok) { faden = await fadenSuchen(); treffer = faden.bulle || null; }
    }
    if (faden.erreichbar === false) {
      return { statut: "BLOCKED", lu: { titel, vor, nach, toasts, faden },
        grund: `le message « ${text} » a ete envoye, mais l ecran de relecture manque : ${faden.grund}` };
    }
    if (!treffer) {
      return { statut: "FAIL", lu: { titel, vor, nach, toasts, faden },
        grund: `le message « ${text} » a ete envoye (toast : ${toasts.map((t) => t.text).join(" | ") || "aucun"}) `
          + `et aucun des ${(faden.besucht || []).length} fil(s) ouverts — dont ceux de l equipe du jour `
          + `(${vornamen.join(", ") || "equipe non nommee par le placeholder"}) — ne porte la bulle` };
    }

    return { statut: "PASS", lu: {
      baustelle: titel, woche: woche.label,
      tageAngeboten: vor.tage, tagGewaehlt: vor.gewaehlt,
      teamPlatzhalter: vor.platzhalter, teamGroesse: teamZahl, teamVornamen: vornamen,
      gesendet: text,
      feldNachSenden: nach ? nach.wert : null,
      toasts,
      geoeffneteFaeden: faden.besucht,
      imFaden: { mitarbeiter: faden.ziel && faden.ziel.name, bulle: treffer },
      hinweis: "le prefixe « 📦 MATERIAL · » et le sujet de la pastille prouvent que le message est bien "
        + "`topic:\"material\"`, from:\"dispo\" (fiche S94)",
    } };
  },

  // ----------------------------------------------------------
  //  S95 · Material › Verlauf, le journal filtrable.
  //  Fiche : filtre Tag/Woche/Monat/Jahr/alle, champ de recherche, filtre de
  //  statut ; `materialDokumentVerlauf` FUSIONNE trois sources (plan, QR,
  //  audit du module) ; `verlaufFiltern` applique periode/recherche/statut ;
  //  bords « Nur die ersten 400 Treffer » et « Nichts gefunden. ».
  //
  //  ON MESURE L EFFET DU FILTRE, PAS LE CLIC. Le filtre de STATUT est le
  //  seul dont l effet se prouve entierement a l ecran : la colonne Status est
  //  affichee, donc toutes les lignes retenues doivent porter ce statut la.
  //  Mais cette colonne rend un LIBELLE TRADUIT et le selecteur porte des
  //  VALEURS brutes : la cible se choisit du cote du selecteur, et le libelle
  //  attendu se lit dans le TEXTE de l option. Quand aucune option ne
  //  correspond a un statut affiche, l epreuve ne peut pas etre jouee : cette
  //  ancre rend alors BLOCKED, jamais PASS — une epreuve sautee n est pas une
  //  epreuve reussie.
  //  Le filtre de PERIODE se mesure de meme : le champ de date doit porter le
  //  jour vise, chaque ligne retenue doit montrer ce jour dans sa colonne
  //  Zeitpunkt, et le compte doit avoir DIMINUE des que le monde porte des
  //  entrees d autres jours.
  //  La recherche, elle, porte aussi sur des champs non affiches (wer,
  //  notiz) : on la prouve par son bord (« Nichts gefunden. ») et par le
  //  compte, jamais en exigeant le mot dans chaque ligne.
  // ----------------------------------------------------------
  "material-verlauf-filtrable": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const reiter = await reiterSetzen(page, REITER.verlauf);
    if (!reiter.ok) return { statut: "BLOCKED", grund: reiter.grund };
    await warten(800);

    let alle = await verlaufLesen(page);
    if (!alle.filterbar) {
      return { statut: "BLOCKED", lu: alle, grund: "la barre de filtres du Verlauf (seconde `.plan-toolbar`) n est pas rendue" };
    }
    // On part de « Alle » : la derniere periode est celle du bouton actif.
    const alleIndex = alle.perioden.length - 1;
    if (!alle.perioden[alleIndex] || !alle.perioden[alleIndex].an) {
      // La SECONDE `.plan-toolbar` seulement : la premiere porte les cinq
      // onglets de l ecran, et un clic dedans changerait d ecran.
      await page.evaluate((i) => {
        const b = [...document.querySelectorAll(".plan-toolbar")][1];
        const el = b ? [...b.querySelectorAll(".seg2 button")][i] : null;
        if (el) el.click();
      }, alleIndex);
      await warten(900);
      alle = await verlaufLesen(page);
    }
    const gesamt = zahlAus(alle.pille);
    if (!alle.zeilen.length) {
      return { statut: "BLOCKED", lu: alle,
        grund: "le Verlauf du module est vide (« Nichts gefunden. » sur la periode « Alle ») : il n y a rien a filtrer. "
          + "Precondition : au moins une Ausgabe QR, une Rückgabe ou une position de plan dans le monde" };
    }

    // 1. FILTRE DE STATUT. Chaque ligne retenue doit porter ce statut.
    //
    //  ON CHOISIT DU COTE DU SELECTEUR, PAS DE LA TABLE. La colonne Status
    //  rend `tt(v.status)` (App.jsx l.10296), un libelle TRADUIT ; les options
    //  du selecteur portent la valeur brute de MAT_STATUS. Comparer l un a
    //  l autre ne reussit qu en allemand : partout ailleurs aucune valeur
    //  n etait trouvee, l epreuve entiere etait SAUTEE, et l ancre rendait
    //  quand meme PASS. On apparie donc par le TEXTE de l option, et une
    //  epreuve qui ne peut pas etre jouee rend BLOCKED, jamais PASS.
    const sichtbareStatus = [...new Set(alle.zeilen.map((z) => norm(z.status)).filter((s) => s && s !== "–"))];
    // AUDIT DU 08.10.2026 (lot 1) : sur la JosanWahl (App.jsx l.15190), les
    // options se lisent feuille ouverte ; rang 0 = « alle Status » (la valeur
    // vide), et la « valeur » d une option devient « #<rang> ».
    const STATUS_WAHL = { innerhalb: { sel: ".plan-toolbar", index: 1 }, index: 0 };
    if (alle.statusHauswahl) {
      const o2 = await wahlOptionenLesen(page, STATUS_WAHL);
      alle.statusOptionenVoll = o2.ok ? o2.optionen.map((x, j) => ({ wert: j === 0 ? "" : `#${j}`, text: x.text })) : [];
    }
    const paar = alle.statusOptionenVoll
      .filter((op) => op.wert)
      .find((op) => sichtbareStatus.some((s) => s.toLowerCase() === norm(op.text).toLowerCase()));
    if (!paar) {
      return { statut: "BLOCKED", lu: { gesamt, sichtbareStatus, statusOptionen: alle.statusOptionenVoll },
        grund: "aucune valeur du selecteur de statut ne correspond a un statut affiche par la table : l epreuve "
          + "du filtre de statut — la seule dont l effet se prouve entierement a l ecran — ne peut pas etre "
          + "jouee. Precondition manquante : au moins une entree du Verlauf portant l un des statuts de "
          + `MAT_STATUS (vus a l ecran : ${sichtbareStatus.join(" | ") || "aucun"})` };
    }
    const wert = paar.wert;
    const etikett = paar.text;
    if (alle.statusHauswahl) {
      const w = await waehlen(page, null, STATUS_WAHL, Number(String(wert).slice(1)), { marke: "mat-verlauf-status" });
      if (!w.ok) return { statut: "FAIL", lu: { gesamt, gewuenscht: etikett, wahl: w.grund }, grund: `le filtre de statut ne prend pas « ${etikett} » : ${w.grund}` };
    } else {
      await page.evaluate((v) => {
        const b = [...document.querySelectorAll(".plan-toolbar")][1];
        const s = b ? b.querySelector("select") : null;
        if (!s) return;
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, v);
        s.dispatchEvent(new Event("change", { bubbles: true }));
      }, wert);
    }
    await warten(1000);
    const nachStatus = await verlaufLesen(page);
    const gehalten = alle.statusHauswahl ? norm(nachStatus.statusText) === norm(etikett) : norm(nachStatus.statusWahl) === norm(wert);
    if (!gehalten) {
      const gelesen = alle.statusHauswahl ? nachStatus.statusText : nachStatus.statusWahl;
      return { statut: "FAIL", lu: { gesamt, gewuenscht: alle.statusHauswahl ? etikett : wert, gelesen },
        grund: `le selecteur de statut ne garde pas la valeur « ${alle.statusHauswahl ? etikett : wert} » (il rend « ${gelesen} »)` };
    }
    const fremde = nachStatus.zeilen.filter((z) => norm(z.status).toLowerCase() !== norm(etikett).toLowerCase());
    const statusProbe = { gewaehlt: wert, etikett, treffer: zahlAus(nachStatus.pille),
      zeilen: nachStatus.zeilen.length, fremdeZeilen: fremde.slice(0, 3) };
    if (fremde.length) {
      return { statut: "FAIL", lu: { gesamt, statusProbe },
        grund: `le filtre de statut « ${wert} » (affiche « ${etikett} ») laisse ${fremde.length} ligne(s) d un `
          + `autre statut a l ecran (par exemple « ${fremde[0].status} »)` };
    }
    if (!nachStatus.zeilen.length) {
      return { statut: "FAIL", lu: { gesamt, statusProbe, sichtbareStatus },
        grund: `le filtre de statut « ${wert} » ne rend AUCUNE ligne alors que le libelle « ${etikett} » etait `
          + "affiche dans la colonne Status avant le filtrage" };
    }
    // on relache le filtre (rang 0 « alle Status » sur la liste de la maison)
    if (alle.statusHauswahl) await waehlen(page, null, STATUS_WAHL, 0, { marke: "mat-verlauf-status-alle" });
    else {
      await page.evaluate(() => {
        const b = [...document.querySelectorAll(".plan-toolbar")][1];
        const s = b ? b.querySelector("select") : null;
        if (!s) return;
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, "");
        s.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }
    await warten(800);

    // 2. RECHERCHE : un terme reel, puis un terme impossible (le bord nomme).
    const begriff = alle.zeilen.map((z) => z.material).find((m) => m && m.length > 3) || "";
    let sucheProbe = null;
    if (begriff) {
      await verlaufSuche(page, begriff);
      await warten(1000);
      const nach = await verlaufLesen(page);
      sucheProbe = { begriff, treffer: zahlAus(nach.pille), zeilen: nach.zeilen.length,
        mitBegriff: nach.zeilen.filter((z) => (z.material || "").toLowerCase().includes(begriff.toLowerCase())).length };
      if (!nach.zeilen.length) {
        return { statut: "FAIL", lu: { gesamt, sucheProbe },
          grund: `la recherche de « ${begriff} », terme lu dans la colonne Material d une ligne affichee, ne rend aucune ligne` };
      }
    }
    const unmoeglich = `${PRAEFIX}-KEIN-TREFFER-${Date.now()}`;
    await verlaufSuche(page, unmoeglich);
    await warten(1000);
    const leer = await verlaufLesen(page);
    if (leer.zeilen.length || !leer.nichtsGefunden) {
      await verlaufSuche(page, "");
      return { statut: "FAIL", lu: { gesamt, sucheProbe, leer },
        grund: `une recherche impossible (« ${unmoeglich} ») laisse ${leer.zeilen.length} ligne(s) a l ecran `
          + "au lieu du bord « Nichts gefunden. »" };
    }
    await verlaufSuche(page, "");
    await warten(800);

    // 3. PERIODE : le jour du geste. Le champ de date existe des qu on quitte « Alle ».
    //
    //  UN FILTRE INERTE PASSAIT. Le seul critere etait « treffer > gesamt » :
    //  une inegalite qu un filtre qui ne filtre RIEN ne declenche jamais (il
    //  rend alors exactement `gesamt`). Et la date etait posee sans verifier
    //  que le champ l avait prise. On mesure donc trois faits : le champ
    //  porte bien le jour vise, chaque ligne retenue porte ce jour la dans sa
    //  colonne Zeitpunkt, et le compte a VRAIMENT diminue quand le monde
    //  porte des entrees d autres jours.
    const zifferSatz = (s) => (String(s || "").match(/\d+/g) || []);
    const solljahr = alsDatum(tagVon(g));
    const sollTag = solljahr ? String(solljahr.getDate()).padStart(2, "0") : null;
    const sollMonat = solljahr ? String(solljahr.getMonth() + 1).padStart(2, "0") : null;
    // `dateLabel` rend « JJ.MM.AA » dans l ordre de la locale active : on
    // cherche donc les deux nombres, jamais une chaine ISO ni un ordre.
    const zeigtDenTag = (zeitpunkt) => {
      const z = zifferSatz(zeitpunkt).map((x) => x.padStart(2, "0"));
      return z.includes(sollTag) && z.includes(sollMonat);
    };
    let periodeProbe = null;
    if (alle.perioden.length >= 5 && sollTag && sollMonat) {
      await page.evaluate(() => {
        const b = [...document.querySelectorAll(".plan-toolbar")][1];
        const el = b ? [...b.querySelectorAll(".seg2 button")][0] : null;
        if (el) el.click();
      });
      await warten(900);
      const gesetzt = await feldSetzen(page, ".plan-toolbar .datum-feld input[type=date]", tagVon(g));
      await warten(1200);
      const nach = await verlaufLesen(page);
      if (gesetzt !== true || String(nach.datumWert || "") !== tagVon(g)) {
        return { statut: "FAIL", lu: { gesamt, gesetzt, datumWert: nach.datumWert, ziel: tagVon(g) },
          grund: `le champ de date du filtre ne prend pas le jour du geste : pose « ${tagVon(g)} », `
            + `il rend « ${nach.datumWert} » (feldSetzen : ${gesetzt})` };
      }
      const ohneDatum = nach.zeilen.filter((z) => zifferSatz(z.zeitpunkt).length < 2);
      const falscherTag = nach.zeilen.filter((z) => zifferSatz(z.zeitpunkt).length >= 2 && !zeigtDenTag(z.zeitpunkt));
      periodeProbe = { periode: nach.perioden.map((p) => p.text + (p.an ? " [on]" : "")).join(" · "),
        anker: tagVon(g), ankerImFeld: nach.datumWert, treffer: zahlAus(nach.pille), zeilen: nach.zeilen.length,
        titel: nach.titel, beispiel: nach.zeilen[0] || null,
        zeilenOhneLesbaresDatum: ohneDatum.length, falscherTag: falscherTag.slice(0, 3) };
      if (falscherTag.length) {
        return { statut: "FAIL", lu: { gesamt, periodeProbe },
          grund: `le filtre « Tag » sur ${tagVon(g)} laisse ${falscherTag.length} ligne(s) d un autre jour a `
            + `l ecran (par exemple Zeitpunkt « ${falscherTag[0].zeitpunkt} »)` };
      }
      if (periodeProbe.treffer != null && gesamt != null && periodeProbe.treffer > gesamt) {
        return { statut: "FAIL", lu: { gesamt, periodeProbe },
          grund: `le filtre « Tag » rend ${periodeProbe.treffer} entrees alors que « Alle » n en rend que ${gesamt}` };
      }
      // Le monde portait-il des entrees d AUTRES jours ? Si oui, le filtre
      // doit avoir retranche quelque chose — sinon il est inerte.
      const andereTage = alle.zeilen.filter((z) => zifferSatz(z.zeitpunkt).length >= 2 && !zeigtDenTag(z.zeitpunkt)).length;
      periodeProbe.andereTageUnterAlle = andereTage;
      if (andereTage > 0 && periodeProbe.treffer != null && gesamt != null && periodeProbe.treffer >= gesamt) {
        return { statut: "FAIL", lu: { gesamt, periodeProbe },
          grund: `« Alle » montre ${andereTage} entree(s) d un autre jour que ${tagVon(g)}, et le filtre « Tag » `
            + `rend pourtant ${periodeProbe.treffer} entrees sur ${gesamt} : le filtre de periode ne retranche rien` };
      }
      // retour a « Alle »
      await page.evaluate((i) => {
        const b = [...document.querySelectorAll(".plan-toolbar")][1];
        const el = b ? [...b.querySelectorAll(".seg2 button")][i] : null;
        if (el) el.click();
      }, alle.perioden.length - 1);
      await warten(700);
    }

    // 4. « 📎 Foto öffnen » si une ligne en porte un : l apercu integre.
    let foto = null;
    const zurueck = await verlaufLesen(page);
    if (zurueck.zeilen.some((z) => z.foto)) {
      const geklickt = await page.evaluate(() => {
        const b = [...document.querySelectorAll("section.sec table.tbl tbody tr td:last-child button.linkbtn")][0];
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" });
        b.click();
        return true;
      });
      await warten(2500);
      foto = await page.evaluate(() => {
        const v = document.querySelector(".modal-bg");
        return { geoeffnet: !!v, titel: v ? (v.innerText || "").replace(/\s+/g, " ").trim().slice(0, 120) : null };
      });
      foto.geklickt = geklickt;
      if (foto.geoeffnet) await modalAbbrechen(page);
    }

    return { statut: "PASS", lu: {
      titel: zurueck.titel,
      perioden: alle.perioden.map((p) => p.text),
      gesamtEintraege: gesamt,
      ersteZeilen: alle.zeilen.slice(0, 3),
      quellen: [...new Set(alle.zeilen.map((z) => z.quelle))].slice(0, 6),
      statusProbe, sucheProbe,
      bordNichtsGefunden: leer.nichtsGefunden,
      periodeProbe, foto,
      hinweis: "le filtre de statut se prouve ligne a ligne (la colonne Status est affichee) ; la recherche "
        + "porte aussi sur des champs non affiches (wer, notiz), elle se prouve par son bord et par le compte",
    } };
  },

  // ----------------------------------------------------------
  //  S95 · « + Artikel », creer une fiche d inventaire.
  //  Fiche : formulaire inline de dix champs, « Speichern » appelle
  //  `materialRepository.inventarSpeichern`, qui revalide avec
  //  `inventarArtikelFehler` (nom obligatoire, aucun nombre negatif ou NaN),
  //  ecrit `id:uid()` dans `inventar`, appelle `meldeNiedrigenBestand` et
  //  trace « artikel_angelegt ». Bord nomme : « Name ist Pflicht ».
  // ----------------------------------------------------------
  "material-artikel-anlegen": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const reiter = await reiterSetzen(page, REITER.bestand);
    if (!reiter.ok) return { statut: "BLOCKED", grund: reiter.grund };
    await warten(900);

    let vor = await bestandLesen(page);
    if (!vor.inventar.da) return { statut: "BLOCKED", lu: vor, grund: "la section « 📦 » (INVENTAR — LAGERBESTAND) n est pas rendue" };
    if (!vor.inventar.neuerArtikel) {
      return { statut: "BLOCKED", lu: { kacheln: vor.kacheln },
        grund: "le bouton « + Artikel » n est pas offert : l ecran refuse la creation a ce profil (droit `material`)" };
    }
    // Menage d un rejeu.
    const geraeumtVorher = await eigeneArtikelRaeumen(page);
    vor = await bestandLesen(page);
    const anzahlVorher = vor.inventar.zeilen.length;

    // 1. LE BORD D ABORD : un nom vide doit etre refuse par la porte.
    const auf1 = await artikelFormOeffnen(page);
    if (!auf1.ok) return { statut: "BLOCKED", grund: auf1.grund };
    const formularFelder = await artikelFormLesen(page);
    await artikelFormSetzen(page, 4, "3");
    const ohneName = await artikelSpeichern(page);
    const refus = ohneName.toasts.find((t) => t.typ === "err");
    const bordOk = !!refus && ohneName.formularOffen;
    // LE BORD EST UNE PORTE, PAS UNE OBSERVATION. Il etait mesure puis range
    // dans `lu` sous le nom `erkannt`, et l ancre rendait PASS meme quand le
    // refus ne paraissait plus. Or `invSpeichern` (App.jsx l.10142) est un
    // `try/catch` qui toaste `e.message` en « err » : sans ce toast, le bord
    // « Name ist Pflicht » d `inventarArtikelFehler` n arrive pas a l ecran.
    if (!bordOk) {
      await artikelFormSchliessen(page);
      await eigeneArtikelRaeumen(page);
      return { statut: "FAIL", lu: { formularFelder, ohneName, anzahlVorher },
        grund: ohneName.formularOffen
          ? "« Speichern » sans Bezeichnung laisse le formulaire ouvert mais n emet AUCUN toast d erreur : "
            + "le bord « Name ist Pflicht » de `inventarArtikelFehler` n arrive pas jusqu a l ecran"
          : "« Speichern » sans Bezeichnung referme le formulaire : un article sans nom aurait ete ecrit" };
    }

    // 2. LE GESTE. Le formulaire est deja ouvert : on le remplit.
    const name = artikelName(g);
    const werte = [[0, name], [1, "werkzeug"], [2, "BE-Prüfung"], [3, "Stück"], [4, "6"], [5, "2"], [6, "12.5"], [7, "Lager BE-Regal 3"], [8, "baustelle"], [9, "3"]];
    for (const [i, w] of werte) {
      const r = await artikelFormSetzen(page, i, w);
      if (!r.ok) { await artikelFormSchliessen(page); return { statut: "FAIL", lu: { formularFelder }, grund: r.grund }; }
    }
    const gefuellt = await artikelFormLesen(page);
    const gespeichert = await artikelSpeichern(page);
    if (!gespeichert.ok) {
      await artikelFormSchliessen(page);
      return { statut: "FAIL", lu: { gefuellt, gespeichert },
        grund: `le formulaire reste ouvert apres « Speichern » : ${gespeichert.toasts.map((t) => `${t.typ}: ${t.text}`).join(" | ") || "aucun toast"}` };
    }

    // 3. RELECTURE dans la table, puis APRES RECHARGEMENT.
    let zeile = null;
    for (let i = 0; i < 30; i++) {
      await warten(500);
      const b = await bestandLesen(page);
      zeile = b.inventar.zeilen.find((z) => z.name === name);
      if (zeile) break;
    }
    if (!zeile) {
      return { statut: "FAIL", lu: { gefuellt, gespeichert, anzahlVorher },
        grund: `l article « ${name} » n apparait dans aucune ligne de l INVENTAR apres « Speichern »` };
    }
    const neu = await neuLaden(page, o);
    if (!neu.ok) return { statut: "FAIL", lu: { zeile }, grund: neu.grund };
    if (!(await zumMaterial(page, o)).ok || !(await reiterSetzen(page, REITER.bestand)).ok) {
      return { statut: "FAIL", lu: { zeile }, grund: "l onglet Bestand & Radar n est pas retrouve apres le rechargement" };
    }
    await warten(900);
    const nach = await bestandLesen(page);
    const zeile2 = nach.inventar.zeilen.find((z) => z.name === name);
    if (!zeile2) {
      return { statut: "FAIL", lu: { zeile, schreibungen: neu.schreibungen },
        grund: `l article « ${name} » a ete relu dans la table puis a disparu apres rechargement : `
          + "la porte `inventarSpeichern` n a pas ete gardee par le serveur" };
    }
    const wertOk = hatBetrag(zeile2.wert, 12.5);
    if (!wertOk || !String(zeile2.gesamt).startsWith("6") || String(zeile2.mindest) !== "2") {
      return { statut: "FAIL", lu: { zeile, zeile2 },
        grund: `la ligne revient du serveur avec d autres valeurs : Gesamt « ${zeile2.gesamt} » (attendu 6), `
          + `Mindest « ${zeile2.mindest} » (attendu 2), Wert « ${zeile2.wert} » (attendu 12,50 €)` };
    }

    return { statut: "PASS", lu: {
      artikel: name,
      formularFelder: formularFelder.map((f) => f.etikett || f.art),
      bordOhneName: { toast: refus ? refus.text : null, formularBleibtOffen: ohneName.formularOffen, erkannt: bordOk },
      toasts: gespeichert.toasts,
      zeileSofort: zeile,
      zeileNachRechargement: zeile2,
      kacheln: nach.kacheln,
      anzahlVorher, anzahlNachher: nach.inventar.zeilen.length,
      geraeumtVorher,
      hinweis: "l article reste en place pour les ancres S95 (modifier) et S96 (supprimer) : c est cette derniere "
        + "qui le retire, par le geste que le document decrit",
    } };
  },

  // ----------------------------------------------------------
  //  S95 · Modifier un article (formulaire ✎ / edition rapide).
  //  Fiche : « ✎ » rouvre le MEME formulaire, preremplit, et repasse par
  //  `inventarSpeichern` (fusion par id) ; trace « artikel_geaendert » avec
  //  vorher/nachher = « nom · bestand ». L edition RAPIDE d une seule cellule
  //  (Bestand/Mindest/Preis) passe par une porte separee,
  //  `materialRepository.inventarFeld`.
  //
  //  DEFAUT DE L APPLICATION RELEVE ICI, NON CORRIGE : la porte
  //  `inventarFeld` est cablee dans le hook (src/modules/material/hooks.js
  //  l.45) mais AUCUN ecran ne l appelle. La table de l INVENTAR rend Gesamt,
  //  Mindest et Wert en texte (`<td className="r mono">`), sans champ. La
  //  moitie « edition rapide » de cette fiche n a donc pas d ecran ; la
  //  moitie « formulaire ✎ » se joue, et c est elle qui decide du verdict.
  // ----------------------------------------------------------
  "material-artikel-modifier": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    if (!(await reiterSetzen(page, REITER.bestand)).ok) return { statut: "BLOCKED", grund: "l onglet Bestand & Radar ne s ouvre pas" };
    await warten(900);

    const name = artikelName(g);
    const bereit = await artikelSicherstellen(page, name, { bestand: "6", mindest: "2", preis: "12.5", standort: "Lager BE-Regal 3" });
    if (!bereit.ok) return { statut: "BLOCKED", grund: `precondition impossible : ${bereit.grund}` };
    const vorher = (await bestandLesen(page)).inventar.zeilen.find((z) => z.name === name);

    // 1. Le ✎ rouvre le formulaire PREREMPLI : c est la premiere chose a lire.
    const auf1 = await artikelFormOeffnen(page, { name });
    if (!auf1.ok) return { statut: "BLOCKED", lu: { vorher }, grund: auf1.grund };
    const vorbefuellt = await artikelFormLesen(page);
    if (String(vorbefuellt[0] && vorbefuellt[0].wert) !== name) {
      await artikelFormSchliessen(page);
      return { statut: "FAIL", lu: { vorher, vorbefuellt },
        grund: `le ✎ ouvre un formulaire dont la Bezeichnung est « ${vorbefuellt[0] && vorbefuellt[0].wert} » `
          + `et non « ${name} » : il ne prend pas la ligne visee` };
    }

    // 2. Trois champs changent : le seuil, le prix et le lieu.
    for (const [i, w] of [[5, "9"], [6, "33.4"], [7, "Lager BE-Regal 9"]]) {
      const r = await artikelFormSetzen(page, i, w);
      if (!r.ok) { await artikelFormSchliessen(page); return { statut: "FAIL", lu: { vorher }, grund: r.grund }; }
    }
    const gespeichert = await artikelSpeichern(page);
    if (!gespeichert.ok) {
      await artikelFormSchliessen(page);
      return { statut: "FAIL", lu: { vorher, gespeichert },
        grund: `le formulaire reste ouvert apres « Speichern » : ${gespeichert.toasts.map((t) => `${t.typ}: ${t.text}`).join(" | ") || "aucun toast"}` };
    }

    // 3. RELECTURE, puis rechargement. Un seuil releve au dessus du
    //    disponible doit AUSSI allumer la pastille « nachbestellen » : c est
    //    le « ce que voit l autre cote » de la fiche.
    let zeile = null;
    for (let i = 0; i < 30; i++) {
      await warten(500);
      zeile = (await bestandLesen(page)).inventar.zeilen.find((z) => z.name === name);
      if (zeile && String(zeile.mindest) === "9") break;
    }
    if (!zeile || String(zeile.mindest) !== "9") {
      return { statut: "FAIL", lu: { vorher, zeile },
        grund: `le Mindestbestand ne devient pas 9 a l ecran (lu « ${zeile && zeile.mindest} »)` };
    }
    const neu = await neuLaden(page, o);
    if (!neu.ok) return { statut: "FAIL", lu: { vorher, zeile }, grund: neu.grund };
    if (!(await zumMaterial(page, o)).ok || !(await reiterSetzen(page, REITER.bestand)).ok) {
      return { statut: "FAIL", lu: { zeile }, grund: "l onglet Bestand & Radar n est pas retrouve apres le rechargement" };
    }
    await warten(900);
    const nach = await bestandLesen(page);
    const zeile2 = nach.inventar.zeilen.find((z) => z.name === name);
    if (!zeile2) return { statut: "FAIL", lu: { vorher, zeile }, grund: "l article a disparu de la table apres rechargement" };
    if (String(zeile2.mindest) !== "9" || !hatBetrag(zeile2.wert, 33.4) || !String(zeile2.standort).includes("BE-Regal 9")) {
      return { statut: "FAIL", lu: { vorher, zeile, zeile2 },
        grund: `la modification n est pas gardee : Mindest « ${zeile2.mindest} » (attendu 9), Wert « ${zeile2.wert} » `
          + `(attendu 33,40 €), Standort « ${zeile2.standort} » (attendu « Lager BE-Regal 9 »)` };
    }
    // LE « CE QUE VOIT L AUTRE COTE » DE LA FICHE EST UNE PORTE.
    // Ces deux mesures etaient calculees puis rangees dans `lu` : si la
    // pastille ne s allumait plus ou si le radar ne reprenait plus l article,
    // l ancre rendait quand meme PASS. Le seuil vient de passer a 9 sur un
    // disponible de 6 : les deux effets DOIVENT paraitre.
    // La pastille, jamais le bouton : `unterMindest` se lit dans `.wchip`
    // (App.jsx l.10366, `<span className="wchip red">nachbestellen</span>`).
    const unterMindest = (zeile2.marken || []).length > 0;
    const imRadar = nach.nachbestell.zeilen.some((t) => t.includes(name));
    if (!unterMindest) {
      return { statut: "FAIL", lu: { vorher, zeile, nachRechargement: zeile2 },
        grund: `le Mindestbestand releve a 9 sur un Verfügbar de ${zeile2.verfuegbar} n allume pas la pastille `
          + `.wchip de la ligne (marques lues : ${JSON.stringify(zeile2.marken || [])})` };
    }
    if (!imRadar) {
      return { statut: "FAIL", lu: { vorher, zeile, nachRechargement: zeile2, radar: nach.nachbestell },
        grund: `l article « ${name} », sous son seuil apres la modification, n apparait pas au NACHBESTELL-RADAR `
          + `(« ${nach.nachbestell.titel} »)` };
    }

    return { statut: "PASS", lu: {
      artikel: name,
      vorher, vorbefuellt: vorbefuellt.map((f) => ({ etikett: f.etikett, wert: f.wert })),
      toasts: gespeichert.toasts,
      nachRechargement: zeile2,
      pastilleUnterMindest: unterMindest, markenDerZeile: zeile2.marken,
      erscheintImNachbestellRadar: imRadar,
      schnellbearbeitung: {
        moeglich: false,
        befund: "la porte `materialRepository.inventarFeld` (repository.js l.211) est exposee par le hook "
          + "(src/modules/material/hooks.js l.45) mais AUCUN ecran ne l appelle : dans la table de l INVENTAR, "
          + "Gesamt, Mindest et Wert sont rendus en texte (`<td class=\"r mono\">`, App.jsx l.10344-10352), sans "
          + "champ de saisie. L edition rapide decrite par la fiche n a donc pas d ecran ; seule la porte du "
          + "formulaire est atteignable",
      },
      glockeNichtGelesen: "la fiche annonce « Si bestand passe sous mindest : cloche immediate ». Cette recette "
        + "EXIGE les deux effets visibles sur l ecran Material (la pastille `.wchip` de la ligne et la reprise "
        + "au NACHBESTELL-RADAR) mais N A PAS relu la cloche elle-meme : elle vit hors de cet ecran. Le verdict "
        + "ne porte donc pas sur la notification",
      hinweis: "la fiche decrit DEUX portes ; une seule a un ecran, et c est elle qui est jouee",
    } };
  },

  // ----------------------------------------------------------
  //  S96 · Supprimer un article (🗑).
  //  Fiche : confirmation qui NOMME precisement l article (n°391), puis
  //  `materialRepository.inventarLoeschen(id)` qui retire l article, TOUTES
  //  ses bewegungen et TOUTES ses rueckgaben ; un article Stammdaten rejoint
  //  le tombstone `geloeschteStammdaten` ; trace « artikel_geloescht » avec
  //  le nombre d ecritures emportees ; suppression irreversible.
  //
  //  ON NE SUPPRIME QUE CE QUE CE LOT A FABRIQUE. Aucun article du monde
  //  VT2609 ni aucun Stammdatum n est touche : la cible est l article
  //  `BE-MAT1 Prüfartikel <jour>`, recree ici s il manque.
  // ----------------------------------------------------------
  "material-artikel-supprimer": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    if (!(await reiterSetzen(page, REITER.bestand)).ok) return { statut: "BLOCKED", grund: "l onglet Bestand & Radar ne s ouvre pas" };
    await warten(900);

    const name = artikelName(g);
    const bereit = await artikelSicherstellen(page, name, { bestand: "6", mindest: "2", preis: "12.5" });
    if (!bereit.ok) return { statut: "BLOCKED", grund: `precondition impossible : ${bereit.grund}` };
    const vor = await bestandLesen(page);
    const zeile = vor.inventar.zeilen.find((z) => z.name === name);
    const anzahlVorher = vor.inventar.zeilen.length;

    // Le clic ouvre une QUESTION : elle doit nommer la cible, son stock et ce
    // qu elle emporte. On la lit AVANT de repondre.
    const geklickt = await page.evaluate((name) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n(s.querySelector(".sec-n")) === "📦");
      const tr = sec ? [...sec.querySelectorAll("table.tbl tbody tr")].find((x) => n(x.querySelector("td")).includes(name)) : null;
      if (!tr) return false;
      const tds = [...tr.querySelectorAll("td")];
      const b = tds[tds.length - 1].querySelectorAll("button.linkbtn")[1];
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, name);
    if (!geklickt) return { statut: "BLOCKED", lu: { zeile }, grund: "la ligne d inventaire ne porte pas le bouton 🗑" };
    const frage = await modalAbwarten(page, 15);
    if (!frage) return { statut: "FAIL", lu: { zeile }, grund: "le 🗑 n ouvre aucune boite de confirmation : l article partirait sans question" };
    const nenntZiel = String(frage.text || "").includes(name) || String(frage.titel || "").includes(name);
    // 24.09.2026 (contre-verification, tour 4) — LA BOITE EXIGE UN MOTIF
    // (App.jsx#invLoeschen : `eingabe:{label:"Grund der Löschung", pflicht:true}`)
    // ET CE GESTE NE LE TAPAIT PAS : `modalBestaetigen` sans `freitext` laisse
    // le champ Pflicht vide, le bouton « OK, löschen » reste ferme (comme
    // REZEPTE l exige), et le lauf le lisait comme un defaut de l app. La
    // saisie manquait cote recette — l app faisait exactement ce qu elle doit.
    const bestaetigt = await modalBestaetigen(page, { freitext: `${PRAEFIX} Löschung ${tagVon(g)}`, sekunden: 5 });
    if (!bestaetigt.ok) return { statut: "FAIL", lu: { zeile, frage }, grund: bestaetigt.grund };

    let nach = null;
    for (let i = 0; i < 30; i++) {
      await warten(500);
      nach = await bestandLesen(page);
      if (!nach.inventar.zeilen.some((z) => z.name === name)) break;
    }
    if (nach.inventar.zeilen.some((z) => z.name === name)) {
      return { statut: "FAIL", lu: { zeile, frage, anzahlVorher },
        grund: "l article reste dans la table apres la confirmation de la suppression" };
    }
    const neu = await neuLaden(page, o);
    if (!neu.ok) return { statut: "FAIL", lu: { zeile, frage }, grund: neu.grund };
    if (!(await zumMaterial(page, o)).ok || !(await reiterSetzen(page, REITER.bestand)).ok) {
      return { statut: "FAIL", lu: { zeile, frage }, grund: "l onglet Bestand & Radar n est pas retrouve apres le rechargement" };
    }
    await warten(900);
    const endgueltig = await bestandLesen(page);
    if (endgueltig.inventar.zeilen.some((z) => z.name === name)) {
      return { statut: "FAIL", lu: { zeile, frage, schreibungen: neu.schreibungen },
        grund: `l article « ${name} » revient apres rechargement : la porte `
          + "`inventarLoeschen` n a pas ete gardee par le serveur" };
    }
    if (!nenntZiel) {
      return { statut: "FAIL", lu: { zeile, frage, anzahlVorher, anzahlNachher: endgueltig.inventar.zeilen.length },
        grund: `la boite de confirmation ne nomme pas l article vise (n°391) : titre « ${frage.titel} », `
          + `texte « ${frage.text} », attendu le nom « ${name} »` };
    }

    return { statut: "PASS", lu: {
      artikel: name,
      zeileVorher: zeile,
      frage: { titel: frage.titel, text: frage.text, details: frage.details, okLabel: frage.okLabel },
      frageNenntDieZiel: nenntZiel,
      anzahlVorher, anzahlNachher: endgueltig.inventar.zeilen.length,
      kacheln: endgueltig.kacheln,
      schreibungen: neu.schreibungen,
      hinweis: "seul l article fabrique par ce lot est supprime ; aucun article du monde VT2609 ni aucun "
        + "Stammdatum n est touche, donc aucun tombstone `geloeschteStammdaten` n est pose",
    } };
  },

  // ----------------------------------------------------------
  //  S96 · NACHBESTELL-RADAR (lecture).
  //  Fiche : liste derivee d `inventarRadar(inventar)`, les articles dont
  //  `verfuegbar < mindest`, ou `verfuegbar` vient d `artikelStand().imLager`
  //  (bestand moins dehors moins defekt), jamais d un compteur fige ; chaque
  //  ligne dit combien il manque et combien est dehors ; bord : « Alle Artikel
  //  über dem Mindestbestand. ».
  //
  //  UNE LECTURE SE PROUVE PAR LE RECOUPEMENT. Le radar ne se contente pas
  //  d etre la : chaque ligne qu il porte doit correspondre a une ligne de
  //  l INVENTAR dont le Verfügbar est bien sous le Mindest. Si le radar est
  //  vide, on FABRIQUE le cas (un article a nous, sous son seuil), on relit,
  //  et on le retire.
  // ----------------------------------------------------------
  "material-nachbestell-radar": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    if (!(await reiterSetzen(page, REITER.bestand)).ok) return { statut: "BLOCKED", grund: "l onglet Bestand & Radar ne s ouvre pas" };
    await warten(900);

    let b = await bestandLesen(page);
    if (!b.nachbestell.da) {
      return { statut: "BLOCKED", lu: { sektionen: await sektionenLesen(page) },
        grund: "la section « 🛒 » (NACHBESTELL-RADAR) n est pas rendue sur l onglet Bestand & Radar" };
    }
    const ausWelt = { titel: b.nachbestell.titel, zahl: zahlAus(b.nachbestell.titel),
      zeilen: b.nachbestell.zeilen, bord: b.nachbestell.alleUeberMindest };

    // Fabrication du cas si le monde ne le porte pas.
    let gesaet = null;
    if (!b.nachbestell.zeilen.length) {
      const name = nachbestellName(g);
      const bereit = await artikelSicherstellen(page, name, { bestand: "1", mindest: "5", preis: "9", standort: "Lager BE" });
      if (!bereit.ok) {
        return { statut: "BLOCKED", lu: { ausWelt },
          grund: `le radar est vide (« ${b.nachbestell.titel} ») et la fabrication du cas a echoue : ${bereit.grund}` };
      }
      gesaet = { artikel: name, bestand: 1, mindest: 5 };
      for (let i = 0; i < 24; i++) {
        await warten(500);
        b = await bestandLesen(page);
        if (b.nachbestell.zeilen.some((t) => t.includes(name))) break;
      }
      if (!b.nachbestell.zeilen.some((t) => t.includes(name))) {
        await eigeneArtikelRaeumen(page);
        return { statut: "FAIL", lu: { ausWelt, gesaet, radar: b.nachbestell },
          grund: `un article de Bestand 1 et de Mindest 5 vient d etre cree et le NACHBESTELL-RADAR ne le nomme pas` };
      }
    }

    // RECOUPEMENT : chaque ligne du radar doit etre sous son seuil dans l INVENTAR.
    const inv = new Map(b.inventar.zeilen.map((z) => [z.name, z]));
    const gepruefte = [];
    const falsche = [];
    for (const text of b.nachbestell.zeilen) {
      const treffer = [...inv.keys()].filter((nm) => nm && text.includes(nm)).sort((a, c) => c.length - a.length)[0];
      const z = treffer ? inv.get(treffer) : null;
      const v = z ? Number(String(z.verfuegbar).replace(",", ".")) : null;
      const m = z ? Number(String(z.mindest).replace(",", ".")) : null;
      const stimmt = z && Number.isFinite(v) && Number.isFinite(m) && v < m;
      gepruefte.push({ zeile: text, artikel: treffer || null, verfuegbar: z && z.verfuegbar, mindest: z && z.mindest, stimmt: !!stimmt });
      if (!stimmt) falsche.push(text);
    }
    const zahlImTitel = zahlAus(b.nachbestell.titel);

    // Menage de ce que nous avons seme.
    let geraeumt = null;
    if (gesaet) geraeumt = await eigeneArtikelRaeumen(page);

    if (falsche.length) {
      return { statut: "FAIL", lu: { ausWelt, gesaet, gepruefte, geraeumt },
        grund: `le NACHBESTELL-RADAR porte ${falsche.length} ligne(s) qu on ne retrouve pas sous leur seuil `
          + `dans l INVENTAR (Verfügbar < Mindest) : « ${falsche[0]} »` };
    }

    return { statut: "PASS", lu: {
      titel: b.nachbestell.titel,
      anzahlImTitel: zahlImTitel,
      ausWelt,
      vorbedingung: gesaet ? `le monde n avait aucun article sous son seuil : l article « ${gesaet.artikel} » (Bestand 1, Mindest 5) a ete cree a l ecran, lu dans le radar, puis retire` : "le monde porte deja des articles sous leur seuil",
      zeilen: b.nachbestell.zeilen,
      recoupementMitInventar: gepruefte,
      bordAlleUeberMindest: ausWelt.bord,
      kacheln: b.kacheln,
      geraeumt,
      hinweis: "le Verfügbar de la table est `artikelStand().imLager` (Gesamt moins Draußen moins Defekt), "
        + "recalcule a chaque rendu : c est lui que le radar compare au Mindest, jamais un compteur fige",
    } };
  },

  // ----------------------------------------------------------
  //  S96 · RÜCKGABE-RADAR (lecture + lien).
  //  Fiche : `offeneRueckgaben(...)` filtre sur `.ueberfaellig`, l UNION des
  //  deux causes (Wortlaut 160) : l Einsatz est fini selon le plan, OU le
  //  dernier mouvement date de plus de 7 jours ; chaque ligne nomme son motif
  //  exact via `ueberfaelligGrundLabel` ; « Was mit jeder Position passiert »
  //  bascule sur l onglet Bestand ; bord : « Nichts überfällig: … ».
  //
  //  LE MOTIF SE LIT DANS LE GRAS DE LA LIGNE, pas dans le sous titre de la
  //  section : ce sous titre promet, la ligne prouve. Les trois motifs
  //  possibles sont ceux de `ueberfaelligGrundLabel` (logic.js l.1761).
  // ----------------------------------------------------------
  "material-rueckgabe-radar": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    if (!(await reiterSetzen(page, REITER.bestand)).ok) return { statut: "BLOCKED", grund: "l onglet Bestand & Radar ne s ouvre pas" };
    await warten(1000);

    const b = await bestandLesen(page);
    if (!b.rueckgabe.da) {
      return { statut: "BLOCKED", lu: { sektionen: await sektionenLesen(page) },
        grund: "la section « ⚠ » (RÜCKGABE-RADAR) n est pas rendue sur l onglet Bestand & Radar" };
    }
    const zeilen = b.rueckgabe.zeilen;
    const ohneGrund = zeilen.filter((z) => !z.grund);
    if (zeilen.length && ohneGrund.length) {
      return { statut: "FAIL", lu: { titel: b.rueckgabe.titel, zeilen },
        grund: `${ohneGrund.length} ligne(s) du RÜCKGABE-RADAR ne nomment pas leur motif (le gras de `
          + `ueberfaelligGrundLabel manque) : « ${ohneGrund[0].text} »` };
    }
    if (!zeilen.length && !b.rueckgabe.nichtsUeberfaellig) {
      return { statut: "FAIL", lu: { titel: b.rueckgabe.titel },
        grund: "le RÜCKGABE-RADAR ne rend ni ligne ni son bord « Nichts überfällig: … »" };
    }

    // Le lien « Was mit jeder Position passiert » vit dans le bandeau de
    // l onglet Woche, et seulement quand une Schicht annulee porte du
    // materiel. On mesure l EFFET du clic : l onglet Bestand devient actif.
    let lien = { vorhanden: false };
    const zumReiter = await reiterSetzen(page, REITER.woche);
    if (zumReiter.ok) {
      await wocheSichern(page, o, g);
      await warten(700);
      const banner = await page.evaluate(() => {
        const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
        const w = document.querySelector(".warn-gross");
        if (!w) return null;
        const b2 = w.querySelector("button.linkbtn");
        return { text: n(w), knopf: n(b2), knopfDa: !!b2 };
      });
      if (banner && banner.knopfDa) {
        await klickSelektor(page, ".warn-gross button.linkbtn");
        await warten(1200);
        const jetzt = await materialDa(page);
        lien = { vorhanden: true, banner: banner.text, knopf: banner.knopf,
          reiterNachKlick: jetzt.gewaehlt, wirkt: jetzt.gewaehlt === REITER.bestand };
        if (!lien.wirkt) {
          return { statut: "FAIL", lu: { titel: b.rueckgabe.titel, zeilen, lien },
            grund: `le lien « ${banner.knopf} » du bandeau ne bascule pas sur l onglet Bestand & Radar `
              + `(onglet actif n° ${jetzt.gewaehlt}, attendu ${REITER.bestand})` };
        }
      } else {
        lien = { vorhanden: false,
          grund: "aucun bandeau `.warn-gross` dans l onglet Woche : aucune position materielle du plan ne tombe "
            + "sur un jour Storniert ou Ausfallschicht, donc le lien n a pas lieu d etre" };
      }
    }

    return { statut: "PASS", lu: {
      titel: b.rueckgabe.titel,
      anzahl: zahlAus(b.rueckgabe.titel),
      wertDraussenImTitel: /€/.test(b.rueckgabe.titel) ? b.rueckgabe.titel.split("—").slice(-1)[0].trim() : null,
      zeilen: zeilen.slice(0, 12),
      motifs: [...new Set(zeilen.map((z) => z.grund))],
      bordNichtsUeberfaellig: b.rueckgabe.nichtsUeberfaellig,
      lien,
      hinweis: "chaque ligne porte son motif en gras (« letzter Stand älter als 7 Tage », « Einsatz laut Plan "
        + "vorbei », ou les deux) : c est l UNION des deux causes du Wortlaut 160, jamais la seule fin d Einsatz",
    } };
  },

  // ----------------------------------------------------------
  //  S97 · La cascade « MATERIAL-AUSGANG ANNULLIERT ».
  //  Fiche : bandeau rouge visible dans l onglet Woche ET dans Bestand &
  //  Radar ; `stornoMaterial(planVerlauf)` retient les positions dont le jour
  //  est Storniert ou Ausfallschicht (`niemandVorOrt`) ; `stornoKaskade` donne
  //  a chacune sa SUITE selon son etat reel, rien n est efface
  //  (`verlaufBleibt`) ; une position jamais sortie se retire par « Position
  //  entfernen » (frage puis updateWeek), une position dehors bascule vers
  //  QR-Verfolgung ; au dela de douze positions, « … N weitere ».
  //
  //  LA PRECONDITION SE FABRIQUE EN DEUX TEMPS. Il faut un jour ANNULE (que
  //  le profil `material` ne peut pas poser : le statut du jour appartient au
  //  Kasten, DISPO_PLAN_SCHREIBT) et une position materielle sur ce jour la
  //  (que ce profil peut poser). On cherche donc le jour annule dans la
  //  mosaique du Wochenplan, qui est en LECTURE pour ce profil, puis on pose
  //  la position depuis l onglet Woche de Material.
  //
  //  DEUX PRUDENCES QUI DECIDENT DU VERDICT :
  //   · on ne retient qu une carte `st-x` (Storniert). `st-r` est aussi la
  //     classe d une Schicht seulement KRITISCH, et poser une position sur
  //     elle produisait un FAIL qui accusait l application d un bandeau
  //     absent alors que la cible avait ete mal choisie ;
  //   · le bloc Material ne se reconnait qu a son libelle, qui n est pas
  //     celui de la carte : on essaie chaque candidat, et le BLOCKED final
  //     dit que l identification s est faite sur un libelle.
  // ----------------------------------------------------------
  "material-kaskade-storno": async (page, o, g) => {
    const auf = await zumMaterial(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    if (!(await reiterSetzen(page, REITER.woche)).ok) return { statut: "BLOCKED", grund: "l onglet Woche ne s ouvre pas" };
    const woche = await wocheSichern(page, o, g);
    if (!woche.ok) return { statut: "BLOCKED", grund: woche.grund };
    const wochen = await wochenLesen(page);
    const startIndex = wochen.gewaehlt;

    // 1. Le bandeau est-il deja la ?
    const bannerLesen = () => page.evaluate(() => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const w = document.querySelector(".warn-gross");
      if (!w) return null;
      return { text: n(w), knopf: n(w.querySelector("button.linkbtn")) };
    });
    let banner = await bannerLesen();

    // 2. Sinon : chercher un jour ANNULE dans la mosaique du Wochenplan.
    let gesaet = null;
    if (!banner) {
      const navPlan = await naviZu(page, o, "PLANUNG", "Wochenplan", { vue: "plan" });
      let mosaik = false;
      for (let i = 0; i < 24; i++) { mosaik = await page.evaluate(() => !!document.querySelector(".wm .wm-grid")); if (mosaik) break; await warten(500); }
      if (!mosaik) {
        return { statut: "BLOCKED", lu: { woche: woche.label },
          grund: `aucune position materielle du plan ne tombe sur un jour annule, et la mosaique du Wochenplan `
            + `n est pas atteignable pour en trouver un : ${(navPlan && navPlan.grund) || "`.wm .wm-grid` absent"}` };
      }
      // ------------------------------------------------------------
      //  `st-r` NE VEUT PAS DIRE « ANNULEE ».
      //
      //  `wbStatus` (App.jsx l.3765-3774) teste `kritisch === "JA"` AVANT tout
      //  statut et rend « r » : une journee de travail parfaitement normale,
      //  seulement marquee critique, porte donc `st-r`. Et la regle metier
      //  n est pas la couleur : `niemandVorOrt` (lib/woche.js l.639-642) ne
      //  retient que `Storniert` et `/^Ausfallschicht/i`. Les deux ensembles
      //  ne coincident sur AUCUN bord :
      //   · `st-r` = kritisch (ne compte PAS) ou Ausfallschicht non payee ;
      //   · `st-a` = « Problem » (ne compte pas) ou « Ausfallschicht bezahlt »
      //     (compte) ;
      //   · `st-x` = Storniert, et RIEN d autre — c est le seul signal sur
      //     lequel la couleur et la regle metier disent la meme chose.
      //  Le statut brut n est nulle part dans le DOM (la pastille rend
      //  `tt(statusLabel(...))`, traduit) : on s en tient donc a `st-x`, et
      //  quand il manque on rend BLOCKED en nommant ce qui manque plutot que
      //  de poser une position sur une Schicht qui n a jamais ete annulee.
      // ------------------------------------------------------------
      const annulierteSuchen = () => page.evaluate(() => {
        const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
        const cols = [...document.querySelectorAll(".wm .wm-grid > .wm-col")];
        const out = [];
        cols.forEach((c, d) => {
          [...c.querySelectorAll(".wm-card")].forEach((k) => {
            const st = k.querySelector(".wm-state");
            if (!st) return;
            const kl = [...k.classList].join(" ");
            out.push({ tag: d, titel: n(k.querySelector(".wm-name")), zustand: n(st), klassen: kl });
          });
        });
        return out;
      });
      const kandidaten = [];
      const verworfen = [];
      for (let i = 0; i < wochen.optionen.length; i++) {
        const gew = await wocheWaehlen(page, o, i);
        if (!gew.ok) continue;
        await warten(600);
        for (const k of await annulierteSuchen()) {
          if (/(^|\s)st-x(\s|$)/.test(k.klassen)) kandidaten.push({ ...k, wochenIndex: i, woche: wochen.optionen[i] });
          else if (/(^|\s)st-(r|a)(\s|$)/.test(k.klassen)) verworfen.push({ ...k, woche: wochen.optionen[i] });
        }
      }
      if (!kandidaten.length) {
        await wocheWaehlen(page, o, startIndex);
        return { statut: "BLOCKED", lu: { wochen: wochen.optionen, verworfen: verworfen.slice(0, 8) },
          grund: "aucune semaine du selecteur ne porte une Schicht STORNIERT (`st-x`) : la cascade n a aucun fait "
            + "a montrer. Les cartes rouges ou ambre rencontrees n ont pas ete retenues — `st-r` est aussi la "
            + "classe d une Schicht seulement KRITISCH, et `st-a` celle d un « Problem » : ni l une ni l autre "
            + "n est annulee au sens de `niemandVorOrt`, et le statut brut n est pas lisible a l ecran. Le profil "
            + "`material` ne peut pas poser ce statut (il appartient au Kasten, DISPO_PLAN_SCHREIBT). "
            + `Precondition : le Kasten vide « ${STORNO_KASTEN_PRAEFIX} ${tagVon(g)} » au jour Storniert, pose par le `
            + "semoir SAAT einsatzleiter:material-stornokasten (lot einsatzleiter-2, BE-SEMOIRE.json) en tete de tour" };
      }
      // 24.09.2026 — LE KASTEN DU SEMOIR D ABORD. Le semoir SAAT
      // einsatzleiter:material-stornokasten (einsatzleiter-2) pose un Kasten VIDE
      // « BE-MAT1 Stornokasten <jour> » dont le jour est « Storniert » : aucun
      // homme, aucune cloche, aucune paie ; c est la cible que ce geste doit
      // preferer a toute Schicht stornee de la campagne (qu il ne toucherait
      // pas, mais sur laquelle il poserait quand meme sa position).
      const eigenStorno = (k) => (norm(k.titel).toUpperCase().startsWith(STORNO_KASTEN_PRAEFIX.toUpperCase()) ? 1 : 0);
      kandidaten.sort((a, b) => eigenStorno(b) - eigenStorno(a));

      // ------------------------------------------------------------
      //  LE TITRE DE LA CARTE N EST PAS CELUI DU BLOC MATERIAL.
      //  Mosaique : `clean(b.titles[d]) || b.titles.find(Boolean)` — le titre
      //  DU JOUR d abord (App.jsx l.3814). Material : `b.titles.find(Boolean)`
      //  puis `.toUpperCase()` (App.jsx l.10191-10192). Les deux divergent des
      //  qu un jour porte son propre titre, et l ancre rendait alors BLOCKED
      //  « la Baustelle n a pas de bloc » sur un bloc parfaitement present.
      //  Aucun identifiant de bloc n existe dans le DOM : on ESSAIE donc
      //  chaque candidat au lieu de condamner sur le premier, et le motif dit
      //  que l identification s est faite sur un libelle.
      // ------------------------------------------------------------
      const zumMaterialUndWoche = async (wochenIndex) => {
        const zurueckMaterial = await zumMaterial(page, o);
        if (!zurueckMaterial.ok) return { ok: false, grund: zurueckMaterial.grund };
        await reiterSetzen(page, REITER.woche);
        const gewMat = await wocheWaehlen(page, o, wochenIndex);
        if (!gewMat.ok) return { ok: false, grund: gewMat.grund };
        await warten(700);
        return { ok: true };
      };
      const gleich = (a, c) => norm(a).toUpperCase() === norm(c).toUpperCase();
      let fund = null;
      let bi = -1;
      const ohneBlock = [];
      for (const kand of kandidaten) {
        const hin = await zumMaterialUndWoche(kand.wochenIndex);
        if (!hin.ok) { await wocheWaehlen(page, o, startIndex); return { statut: "BLOCKED", lu: { kand }, grund: hin.grund }; }
        const bloecke = await bloeckeLesen(page);
        const idx = bloecke.findIndex((x) => gleich(x.titel, kand.titel));
        if (idx >= 0) { fund = kand; bi = idx; break; }
        ohneBlock.push({ titel: kand.titel, woche: kand.woche, bloecke: bloecke.map((x) => x.titel) });
      }
      if (!fund) {
        await wocheWaehlen(page, o, startIndex);
        return { statut: "BLOCKED", lu: { kandidaten, ohneBlock },
          grund: `aucune des ${kandidaten.length} Schicht(en) STORNIERT trouvees ne se retrouve sous son titre `
            + "dans l onglet Woche de sa propre semaine. L identification se fait sur un LIBELLE : la mosaique "
            + "montre le titre DU JOUR (`b.titles[d]`), l ecran Material le PREMIER titre du bloc "
            + "(`b.titles.find(Boolean)`), et rien dans le DOM ne porte l index du bloc. Precondition a "
            + "fabriquer par le pupitre : une Baustelle Storniert dont le titre du jour est aussi son premier "
            + "titre" };
      }

      // Poser la position materielle sur CE jour de CE chantier. LE NOM EN
      // DERNIER : lui seul reclasse les blocs, et un index perime ferait
      // tomber la Menge et le Tag sur une position du monde VT2609.
      const angelegt = await positionAnlegen(page, bi);
      if (!angelegt.ok) { await wocheWaehlen(page, o, startIndex); return { statut: "BLOCKED", lu: { fund }, grund: angelegt.grund }; }
      for (const [f, w] of [["tag", String(fund.tag)], ["menge", "5"], ["name", kaskadeName(g)]]) {
        const r = await positionSetzenErkannt(page, bi, angelegt.zeile, f, w, kaskadeName(g));
        if (!r.ok) {
          await eigenePositionenRaeumen(page);
          await wocheWaehlen(page, o, startIndex);
          return { statut: r.fremd ? "BLOCKED" : "FAIL", lu: { fund, feld: f }, grund: r.grund };
        }
      }
      const kaskadeGeortet = await zeileOrten(page, kaskadeName(g));
      if (!kaskadeGeortet) {
        await eigenePositionenRaeumen(page);
        await wocheWaehlen(page, o, startIndex);
        return { statut: "FAIL", lu: { fund },
          grund: `la position « ${kaskadeName(g)} » n est pas relisible dans l onglet Woche juste apres avoir ete posee` };
      }
      gesaet = { baustelle: fund.titel, blockTitel: kaskadeGeortet.titel, zustand: fund.zustand, tag: fund.tag,
        gesetzterTag: kaskadeGeortet.zeile.tag, menge: kaskadeGeortet.zeile.menge,
        woche: wochen.optionen[fund.wochenIndex], wochenIndex: fund.wochenIndex, name: kaskadeName(g),
        identifiziertUeber: "le libelle de la carte de la mosaique, faute d identifiant de bloc dans le DOM" };
      for (let i = 0; i < 20; i++) { await warten(500); banner = await bannerLesen(); if (banner) break; }
      if (!banner) {
        await eigenePositionenRaeumen(page);
        await wocheWaehlen(page, o, startIndex);
        return { statut: "FAIL", lu: { gesaet },
          grund: `une position materielle (Tag ${kaskadeGeortet.zeile.tag}, Menge ${kaskadeGeortet.zeile.menge}) a `
            + `ete posee sur le jour ${fund.tag} STORNIERT de « ${gesaet.baustelle} » et le bandeau `
            + "« MATERIAL-AUSGANG ANNULLIERT » ne parait pas dans l onglet Woche" };
      }
    }

    // 3. LE MEME FAIT, DES DEUX COTES. La fiche exige le bandeau dans Woche
    //    ET le detail position par position dans Bestand & Radar.
    if (!(await reiterSetzen(page, REITER.bestand)).ok) return { statut: "FAIL", lu: { banner, gesaet }, grund: "l onglet Bestand & Radar ne s ouvre pas" };
    await warten(1200);
    const b = await bestandLesen(page);
    const k = b.rueckgabe.kaskade;
    if (!k) {
      return { statut: "FAIL", lu: { banner, gesaet },
        grund: "le bandeau de la cascade est dans l onglet Woche mais `.warn-gross.mat-storno-warn` manque dans "
          + "Bestand & Radar : la cascade ne se voit pas des deux cotes (§6.5)" };
    }
    const ohneFolge = k.positionen.filter((p) => !p.folge);
    if (ohneFolge.length) {
      return { statut: "FAIL", lu: { banner, gesaet, kaskade: k },
        grund: `${ohneFolge.length} position(s) de la cascade ne portent aucune SUITE dans leur pastille `
          + `.wchip : « ${ohneFolge[0].name} »` };
    }
    const meine = gesaet ? k.positionen.find((p) => p.name === gesaet.name) : null;
    if (gesaet && !meine) {
      await reiterSetzen(page, REITER.woche);
      await eigenePositionenRaeumen(page);
      await wocheWaehlen(page, o, startIndex);
      return { statut: "FAIL", lu: { banner, gesaet, kaskade: k },
        grund: `la position « ${gesaet.name} », posee sur un jour ${gesaet.zustand}, n est pas dans le detail de la cascade` };
    }

    // 4. LE GESTE DE LA CASCADE, sur NOTRE position quand elle existe.
    let aktion = null;
    const ziel = meine || k.positionen[0];
    if (meine) {
      const vorher = k.positionen.length;
      const geklickt = await page.evaluate((name) => {
        const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
        const r = [...document.querySelectorAll(".mat-storno-row")]
          .find((x) => n(x.querySelector(".mat-storno-name")) === name);
        const b2 = r ? r.querySelector("button.linkbtn") : null;
        if (!b2 || b2.disabled) return false;
        b2.scrollIntoView({ block: "center", behavior: "instant" });
        b2.click();
        return true;
      }, meine.name);
      // QUEL DES DEUX BOUTONS ? On ne le decide pas sur son libelle (il est
      // traduit) mais sur ce qui ARRIVE : « Position entfernen » ouvre une
      // question, « Rückgabe erfassen » bascule d onglet. On mesure l effet.
      const frageOffen = geklickt ? await modalAbwarten(page, 6) : null;
      if (!geklickt) {
        aktion = { versucht: true, geklickt: false, grund: "le bouton de la ligne n est pas cliquable" };
      } else if (frageOffen) {
        // La position n est jamais sortie : la question, puis la ligne quitte
        // le plan. Ce geste EST notre menage — donc la boite doit NOMMER
        // notre position (App.jsx l.10441 : `${v.name} · ${v.baustelle}`)
        // avant qu on la confirme. Sinon on annule : « Position entfernen »
        // retire une ligne du plan de la campagne.
        if (!String(frageOffen.text || "").includes(meine.name)) {
          await modalAbbrechen(page);
          await warten(800);
          await reiterSetzen(page, REITER.woche);
          const weg = await eigenePositionenRaeumen(page);
          await wocheWaehlen(page, o, startIndex);
          return { statut: "FAIL", lu: { banner, gesaet, kaskade: k, frage: frageOffen, geraeumt: weg },
            grund: `la boite « Position entfernen? » nomme « ${frageOffen.text} » et non « ${meine.name} » : `
              + "geste ANNULE, le bouton de la ligne n agit pas sur la position qu il affiche" };
        }
        const frage = await modalBestaetigen(page, { sekunden: 6 });
        aktion = { versucht: true, geklickt: true, art: "Position entfernen", frage: frage.gelesen || frageOffen,
          frageNenntDiePosition: true, ok: frage.ok, grund: frage.grund };
        if (frage.ok) {
          let nachher = vorher;
          for (let i = 0; i < 20; i++) {
            await warten(500);
            const b2 = await bestandLesen(page);
            nachher = b2.rueckgabe.kaskade ? b2.rueckgabe.kaskade.positionen.length : 0;
            if (!b2.rueckgabe.kaskade || !b2.rueckgabe.kaskade.positionen.some((p) => p.name === meine.name)) break;
          }
          const endgueltig = await bestandLesen(page);
          const nochDa = endgueltig.rueckgabe.kaskade
            && endgueltig.rueckgabe.kaskade.positionen.some((p) => p.name === meine.name);
          aktion.positionenVorher = vorher;
          aktion.positionenNachher = nachher;
          aktion.zeileWeg = !nochDa;
          if (nochDa) {
            return { statut: "FAIL", lu: { banner, gesaet, kaskade: k, aktion },
              grund: "« Position entfernen » a ete confirme et la position reste dans la cascade" };
          }
        }
      } else {
        // La position est dehors : le bouton AIGUILLE vers QR-Verfolgung.
        await warten(1200);
        const jetzt = await materialDa(page);
        aktion = { versucht: true, geklickt: true, art: "Rückgabe erfassen",
          reiterNachKlick: jetzt.gewaehlt, wirkt: jetzt.gewaehlt === REITER.verfolgung };
        await reiterSetzen(page, REITER.woche);
        await eigenePositionenRaeumen(page);
      }
    }

    // 5. MENAGE de securite, puis retour a la semaine du geste.
    await reiterSetzen(page, REITER.woche);
    const geraeumt = await eigenePositionenRaeumen(page);
    if (gesaet && gesaet.wochenIndex !== startIndex) {
      await wocheWaehlen(page, o, gesaet.wochenIndex);
      await eigenePositionenRaeumen(page);
    }
    await wocheWaehlen(page, o, startIndex);

    return { statut: "PASS", lu: {
      vorbedingung: gesaet
        ? `position « ${gesaet.name} » posee sur le jour ${gesaet.tag} (${gesaet.zustand}) de « ${gesaet.baustelle} », semaine ${gesaet.woche}`
        : "le monde portait deja du materiel sur une Schicht annulee",
      bannerImReiterWoche: banner,
      kaskadeImReiterBestand: { kopf: k.kopf, kostenHinweis: k.kostenHinweis,
        anzahl: k.positionen.length, positionen: k.positionen.slice(0, 12) },
      folgen: [...new Set(k.positionen.map((p) => p.folge))],
      zuErledigen: k.positionen.filter((p) => p.handeln).length,
      gemesseneZeile: ziel,
      aktion, geraeumt,
      hinweis: "la suite de chaque position se lit dans sa pastille `.wchip` (rouge quand elle demande une main), "
        + "jamais dans le bouton qui propose le geste ; le Verlauf n est pas efface (verlaufBleibt)",
    } };
  },
};
