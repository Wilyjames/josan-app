// ============================================================
//  BLOC BE · fuhrpark · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste
//  OU quand le jouer exigerait de defaire une piece du monde.
//
//   S113  fuhrpark-protokoll-unterschreiben  Zuordnung / Übergabe-Protokolle › 📝 Übergabe / Rückgabe-Protokoll unterschreiben
//   S114  fuhrpark-protokoll-papier-hochladen  Zuordnung / Übergabe-Protokolle › 📥 Papier-Protokoll hochladen
//   S114  fuhrpark-qr-drucken  Zuordnung / Übergabe-Protokolle › 🖨 Fahrzeug-QR drucken
//   S114  fuhrpark-anfrage-beantworten  Übergabe-Protokolle › FAHRZEUG-ANFRAGEN DER MITARBEITER › ✓ Beantworten
//   S114  fuhrpark-protokoll-widerrufen  Übergabe-Protokolle › ↩ Protokoll widerrufen
//   S115  fuhrpark-postfach-hochladen  Fahrzeugpostfach › 📎 Dokument hochladen
//   S115  fuhrpark-postfach-oeffnen  Fahrzeugpostfach › 👁 Öffnen
//   S115  fuhrpark-postfach-loeschen  Fahrzeugpostfach › 🗑 Dokument entfernen
//   S115  fuhrpark-adac-bearbeiten  ADAC › ✎ Bearbeiten
//   S116  fuhrpark-adac-postfach  ADAC › 📮 ADAC-Ausweis hochladen
// ============================================================
//
//  CINQ ECRANS, UN SEUL MODULE, ET UNE FICHE QUI REVIENT PARTOUT.
//
//  Les dix fonctions vivent dans `src/modules/fuhrpark/components/
//  FuhrparkBereich.jsx`, reparties sur quatre entrees du menu « FUHRPARK »
//  (src/legacy/App.jsx l.2046) :
//
//   · `fzzuord`     « Auto ↔ Mitarbeiter »   → ZuordnungTab      (l.1298)
//   · `fzprotokoll` « Übergabe-Protokolle »  → ProtokollTab      (l.1118)
//   · `fzpostfach`  « Fahrzeugpostfach »     → PostfachTab       (l.1213)
//   · `fzadac`      « ADAC »                 → AdacTab           (l.1247)
//
//  Quatre de ces ecrans ouvrent LA MEME fiche, `FahrzeugPostfach` (l.962) :
//  la difference tient au seul `artStart` qu ils lui passent. C est ce que
//  ce lot prouve, categorie par categorie, en lisant la VALEUR du `<select>`
//  (« uebergabeprotokoll », « adac », « sonstiges ») et jamais son libelle,
//  qui est traduit.
//
//  CE QUI A ETE LU DANS LE CODE, JAMAIS DEVINE :
//   · ZuordnungTab l.1320-1329 : la rangee d actions sous chaque carte de
//     vehicule, quatre boutons dans cet ordre — « 📝 Übergabe / Rückgabe-
//     Protokoll (unterschreiben) », « 📥 Übergabeprotokoll hochladen »,
//     « 📮 Fahrzeugpostfach (N) », « 🖨 Fahrzeug-QR drucken ».
//   · ProtokollTab l.1184-1191 : la meme rangee, trois boutons — « 📝
//     Protokoll unterschreiben », « 📥 Papier-Protokoll hochladen »,
//     « 🖨 Fahrzeug-QR ». C est CET ecran que le document nomme pour le
//     papier (« 📥 Papier-Protokoll hochladen », mot pour mot).
//   · ProtokollTab l.1140-1159 : la section « FAHRZEUG-ANFRAGEN DER
//     MITARBEITER », rendue SEULEMENT si `offeneAnfragen.length > 0`, une
//     `.kf-item.orange` par demande, bouton « ✓ Beantworten ».
//   · ProtokollListe l.1086-1113 : le tableau « ÜBERGABE / RÜCKGABE —
//     PROTOKOLLE », neuf colonnes, le bouton « ↩ Widerrufen » seulement si
//     `darfWiderrufen && !p.widerrufen`, et la marque du retrait dans une
//     PASTILLE `span.kf-chip.rot` dont le `title` porte « <motif> · <auteur> ».
//   · FahrzeugPostfach l.962-1056 : `.modal-bg > .modal.ma-mat-sheet`,
//     `<select>` des sept categories, bouton « 📎 Dokument hochladen » qui ne
//     fait que declencher un `<input type="file">` cache (l.1019), une fiche
//     par document (`.kf-item`) avec son titre `.kf-item-t`, sa pastille
//     `.kf-chip.blau` de categorie, « 👁 Öffnen » (un `LeseKnopf`, donc un
//     `span[role=button]`, n°406) et « 🗑 » (un vrai bouton, garde).
//   · AdacTab l.1247-1296 : une carte par vehicule, `.kf-item.gruen` quand
//     l ADAC est pose et `.kf-item.orange` sinon, le formulaire `.fp-form`
//     avec sa case, son numero et sa validite, puis « Speichern ».
//   · FahrzeugProtokollSheet.jsx : le `.seg2` Übernahme/Rückgabe, les champs
//     (dont le `input[list="fz-prot-ma"]` du conducteur), le plancher du
//     compteur `.fz-prot-kmvor` et le bouton contraignant, avec son `title`.
//     Le motif d un refus s ecrit dans `.fp-form-fehler` et Y RESTE (S11).
//   · repository.js l.1021 `protokollAnlegen`, l.1123 `protokollWiderrufen`,
//     l.905 `fahrzeugDokumentAnlegen`, l.928 `fahrzeugDokumentLoeschen`,
//     l.980 `fahrzeugAnfrageErledigen`, l.145 `speichern` (porte de l ADAC).
//
//  ------------------------------------------------------------
//  DEUX ANCRES NE SIGNENT PLUS RIEN, ET C EST LA CORRECTION DU 17.09.
//
//  `fuhrpark-protokoll-unterschreiben` et `fuhrpark-protokoll-widerrufen`
//  rendent BLOCKED PAR CONSTRUCTION. Le motif se lit dans le code des deux
//  portes, ce n est pas une prudence de principe :
//
//   · Le monde VT2609 (`src/__tests__/vt2609/welt/datensatz.json`) attribue
//     AB-VT 2608 a m07 (`fahrzeugZuordnung`). `protokollAnlegen` en art
//     `rueckgabe` (repository.js l.1021) ecrit `mitarbeiterId: null` sur le
//     vehicule et appelle `zuordnungenAktualisiert`, qui FERME la periode
//     ouverte du monde avec un cachet `beendetVon` / `beendetAm`. Signer une
//     Rückgabe ici, c est defaire une Zuordnung TROUVEE.
//   · Le retrait ne la repose pas. `protokollWiderrufen` (l.1123) remet bien
//     `mitarbeiterIdVorher` sur le vehicule, mais il pousse une periode
//     NEUVE : la periode d origine reste fermee pour toujours. Le solde n est
//     donc PAS nul. Cet en-tete affirmait le contraire jusqu au 17.09
//     (« LE PARC EST RENDU TEL QU ON L A PRIS ») : c etait faux, la phrase
//     est retiree plutot que reformulee.
//   · Aucune colonne du tableau « ÜBERGABE / RÜCKGABE — PROTOKOLLE »
//     (ProtokollListe l.1096 : Datum, Fahrzeug, Art, Mitarbeiter, km, Tank,
//     Ort, Hinweis, Aktionen) ne porte le Zustand ni la moindre marque
//     d auteur. Une recette ne peut donc PAS reconnaitre a l ecran un
//     proces-verbal pour sien : revoquer « le premier qui offre le bouton »
//     revoquait une piece de la campagne, sans retour possible
//     (`if (p.widerrufen) return p;` — aucune porte ne deverrouille).
//   · Le compteur, enfin, ne se lit nulle part dans le monde : les fiches
//     vehicule ne portent aucun km, `kfzKosten` non plus, et
//     `.fz-prot-kmvor` n existe que s il y a DEJA un proces-verbal non
//     revoque. Le nombre pose serait un pari, grave au dossier d un vehicule
//     reel, et il deviendrait son plancher permanent.
//
//  CE QUI MANQUE, ET QUE LES DEUX ANCRES NOMMENT DANS LEUR `grund` : un
//  vehicule qui appartienne a ce lot (`fuhrpark-fahrzeug-anlegen`, lot 1),
//  un conducteur qui lui soit attribue, et un releve de compteur de depart.
//  Avec ces trois choses, les deux ancres redeviennent jouables ET
//  reversibles. Sans elles, un BLOCKED nomme vaut mieux qu un vert paye par
//  une Zuordnung de la campagne.
//
//  CE QUE CES DEUX ANCRES MESURENT QUAND MEME, SANS RIEN ECRIRE. Ouvrir
//  `FahrzeugProtokollSheet` et basculer son `.seg2` ne touche que l etat
//  React LOCAL : rien ne part au serveur tant que le bouton contraignant
//  n est pas clique, et il ne l est jamais. L ancre S113 ouvre donc la fiche,
//  LIT la serrure de l Übernahme (la ligne 🪪 et le `title` du bouton ferme),
//  constate l absence de plancher, puis referme.
//  Cette mesure se fait en TROIS appels separes (clic, attente, lecture) :
//  jusqu au 17.09 elle tenait dans un seul bloc synchrone et relevait le
//  bouton de la RÜCKGABE en croyant lire celui de l Übernahme (memoire
//  « Sonde React : un geste par appel »).
//  Et elle ne vaut qu avec un nom de conducteur saisi : sans lui,
//  `(ma || maName)` est faux et le bouton de l Übernahme reste OUVERT sans
//  motif (FahrzeugProtokollSheet l.182). Le nom se pose donc dans le champ,
//  vise par sa NATURE (`input[list="fz-prot-ma"]`) et jamais par son libelle,
//  qui passe par `tt()` — et il n est jamais soumis.
//  ------------------------------------------------------------
//
//  UN NOM DE TEMOIN PAR TOUR. Les trois fichiers deposes portent le prefixe
//  `vt2609-be-` ET l empreinte `STEMPEL` du tour. Un nom fixe rendait la
//  relecture sans valeur : « une piece de ce nom existe » etait vrai des le
//  deuxieme tour grace a celle du premier, et les deux ancres de depot
//  auraient rendu PASS sur une porte morte. Le depot exige desormais que la
//  fiche NE porte PAS deja ce nom avant le geste, et il compte les pieces
//  avant et apres.
//
//  CE QUE CE LOT LAISSE DERRIERE LUI, ET QUI EST DIT AU PUPITRE :
//   · un « Papier-Protokoll » temoin au Fahrzeugpostfach de KA-VT 2603 et un
//     « ADAC-Ausweis » temoin sur MA-VT 2602, UN PAR TOUR (les deux ancres
//     qui les deposent n ont pas de porte de retrait dans leur fiche) ;
//   · l ADAC pose sur MA-VT 2602 quand la carte n en portait AUCUN (le monde
//     le porte a `false` partout ; l Abbildung dit qu aucune autre logique
//     n en depend). Des qu une valeur etrangere est la, l ancre BLOQUE au
//     lieu d ecrire par-dessus ;
//   · RIEN au Fahrzeugpostfach de DA-VT 2605 quand les trois ancres du
//     Postfach sont jouees dans le meme tour : le temoin qu on y depose est
//     celui que `fuhrpark-postfach-loeschen` retire ensuite. Jouee seule,
//     `fuhrpark-postfach-oeffnen` laisse le sien ;
//   · RIEN sur AB-VT 2608 : les deux ancres du proces-verbal n ecrivent plus.
//  Aucun document qui ne porte pas le prefixe `vt2609-be-` n est jamais
//  touche par la corbeille de ce lot.
//
//  LE MOTIF OBLIGATOIRE DES GESTES DESTRUCTEURS (23.09). Les boites du
//  Fuhrpark demandent desormais un `Grund` (Pflicht) : le bouton reste ferme
//  tant qu il est vide. Une seule ancre de ce lot passe par une telle boite,
//  « 🗑 Dokument entfernen » du Fahrzeugpostfach, et `frageAntworten` y ecrit
//  la SIGNATURE du lot — marque, ancre, jour joue, empreinte du tour. Ce
//  champ devient ainsi une trace : le retrait se reconnait pour sien dans le
//  Verlauf, au lieu de se confondre avec celui d un autre. Le champ n est
//  JAMAIS contourne : s il reste vide et que le bouton demeure ferme, l ancre
//  le dit, en nommant le champ et le `title` du bouton.
//
//  UN CLIC N EST JAMAIS UNE PREUVE. Chaque ancre relit : la ligne dans le
//  tableau, la pastille et son `title`, la valeur du `<select>`, le nom du
//  fichier dans la liste des pieces, la carte du vehicule apres rechargement.
//  Le seul geste qui exige un clic de SOURIS est l impression du QR
//  (`window.open` refuse une fenetre sans activation de l utilisateur, et un
//  `el.click()` de script n en est pas une) : celui-la se fait au pointeur,
//  apres avoir mesure que le rectangle vise est bien DANS la fenetre.
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { warten, schreibungenAbwarten, maName, DATENSATZ } from "../_vt2609-kampagne.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";

// ------------------------------------------------------------
//  LE MONDE, LU DANS LE SOL — jamais recopie en dur.
// ------------------------------------------------------------
const fzVon = (id) => (DATENSATZ.fahrzeuge || []).find((f) => f.id === id) || {};
const fahrerVon = (id) => (((DATENSATZ.fahrzeugZuordnung || []).find((z) => z.fahrzeugId === id) || {}).maId) || null;

/** Les cinq vehicules du lot, choisis pour que deux ancres ne se marchent
 *  jamais dessus. Les deux ancres du proces-verbal partagent le meme, et
 *  n y ECRIVENT RIEN : elles l ouvrent, le lisent et rendent BLOCKED (voir
 *  l en-tete). */
const FZ = {
  protokoll: "vt2609-fz-08",   // Pritsche Aschaffenburg — attribue a m07 DANS LE MONDE : lecture seule
  papier: "vt2609-fz-03",      // Pritsche Karlsruhe
  postfach: "vt2609-fz-05",    // Transporter Darmstadt — le temoin y est depose PUIS retire
  adac: "vt2609-fz-02",        // Kombi Mannheim
  qr: "vt2609-fz-01",          // Transporter Frankfurt — lecture seule, rien n y est ecrit
};
const kz = (schluessel) => fzVon(FZ[schluessel]).kennzeichen || "";

const PRAEFIX = "vt2609-be-";
/** L empreinte du TOUR. Un nom de temoin fixe faisait retrouver, au deuxieme
 *  tour, la piece du premier : la relecture disait « elle est la » alors que
 *  la porte pouvait avoir leve. Le nom porte donc l heure du tour, et la
 *  preuve redevient incontestable. Meme convention que le lot fuhrpark-4. */
const STEMPEL = Date.now().toString(36).slice(-5).toUpperCase();
const TEMOIN = {
  papier: `${PRAEFIX}papier-protokoll-${STEMPEL}.png`,
  postfach: `${PRAEFIX}postfach-temoin-${STEMPEL}.png`,
  adac: `${PRAEFIX}adac-ausweis-${STEMPEL}.png`,
};
/** La marque que ce lot reconnait pour SIENNE dans un texte libre du monde
 *  (motif d une Anfrage, numero d ADAC …). Les lots BE l ecrivent tous en
 *  tete de ce qu ils posent : « VT2609-BE », « VT2609-BE-FP4 » … */
const MARKE = "VT2609-BE";

//  Le temoin : un PNG d un pixel, ecrit dans `scripts/v10/tmp/` (gitignore).
//  Le meme que celui de `rz-dok-fuhrpark-postfach` : l app le reconnait et
//  affiche « … enthält nur ein 1 × 1 Pixel großes Platzhalterbild », ce qui
//  fait justement de l apercu une chose LISIBLE a l ecran.
const ICI = dirname(fileURLToPath(import.meta.url));
const TMP = resolve(ICI, "..", "..", "..", "tmp");
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64");
function temoinSchreiben(name) {
  mkdirSync(TMP, { recursive: true });
  const p = join(TMP, name);
  writeFileSync(p, PNG_1PX);
  return p;
}

// ------------------------------------------------------------
//  LES OUTILS DE BASE
// ------------------------------------------------------------
const n = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Recharge, mais seulement APRES que la page a fini d ecrire (REZEPTE §7.16).
 *  C est ce rechargement qui fait la difference entre « React affiche » et
 *  « le serveur a garde » (doctrine B). */
async function neuLaden(page) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  for (let i = 0; i < 80; i++) {
    const da = await page.evaluate(() => !!document.querySelector(".side-nav"));
    if (da) { await toastsHorchen(page); return { ok: true, schreibungen }; }
    await warten(500);
  }
  return { ok: false, grund: "aucune barre laterale apres le rechargement", schreibungen };
}

/** Va a une vue du groupe FUHRPARK et MESURE qu elle est active.
 *
 *  `naviZu` tranche sur le LIBELLE de l entree active, et ce libelle est
 *  traduit (un poste laisse en turc rendrait ok=false sur un ecran
 *  parfaitement atteint, memoire « la sonde change le monde qu elle
 *  mesure »). On se fie donc a `data-view`, le seul nom UNIQUE du menu
 *  (App.jsx l.3072), qu aucune langue ne touche. */
async function zurAnsicht(page, o, eintrag, vue) {
  const nav = await naviZu(page, o, "FUHRPARK", eintrag, { vue });
  for (let i = 0; i < 45; i++) {
    const aktiv = await page.evaluate((v) =>
      !!document.querySelector(`.side-grp-items button[data-view="${v}"].on`), vue);
    if (aktiv) { await warten(900); await toastsHorchen(page); return { ok: true, vue, navi: nav.ok, aktiv: nav.aktiv }; }
    await warten(400);
  }
  return { ok: false, vue,
    grund: `la vue « ${vue} » (menu FUHRPARK › ${eintrag}) n est pas active apres 18 s : `
      + `${(nav && nav.grund) || "entree active « " + (nav && nav.aktiv) + " »"}` };
}

/** ------------------------------------------------------------
 *  LA CARTE D UN VEHICULE N EST PAS TOUJOURS UN `.kf-item` — LU DANS LE CODE.
 *
 *  Sur `ZuordnungTab` (l.1314-1330), chaque vehicule est un `<div>` SANS
 *  classe, enfant direct de `.kf-liste`, qui contient DEUX choses : la
 *  `ZuordnungKarte` (elle, un `.kf-item`, l.760) et, A COTE d elle, la rangee
 *  `.kf-lt-akt` qui porte les quatre boutons (« 📝 », « 📥 », « 📮 », « 🖨 »).
 *  Viser `.kf-item` y attraperait donc la carte SANS ses boutons : le clic ne
 *  trouverait rien et la recette accuserait l application d une porte absente.
 *  Sur les trois autres ecrans (Protokolle, Postfach, ADAC) le `.kf-item` EST
 *  l enfant direct. On vise donc, dans les deux cas, L ENFANT DIRECT de
 *  `.kf-liste`.
 *
 *  ET ON ECARTE LES LIGNES DE RECOMMANDATION. `FahrzeugVorschlagZeile`
 *  (l.526) est un `.kf-item` d un `.kf-liste.ganz`, sur le MEME ecran, et son
 *  titre est le Kennzeichen NU. Les vraies cartes, elles, prefixent toutes
 *  leur titre d un 🚗 ou d un 🚐 — un pictogramme qu aucune traduction ne
 *  touche. C est le seul depart qui tienne.
 *  ------------------------------------------------------------ */
const KARTE_SUCHE = `
  const nn = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const karteVon = (k) => {
    for (const liste of document.querySelectorAll(".kf-liste")) {
      for (const kind of liste.children) {
        if (!(kind.innerText || "").includes(k)) continue;
        const t = nn((kind.querySelector(".kf-item-t") || {}).innerText);
        if (!/^(\\u{1F697}|\\u{1F690})/u.test(t)) continue;
        return kind;
      }
    }
    return null;
  };
`;

/** La carte d un vehicule : son texte, ses pastilles, sa classe et les boutons
 *  qu elle offre — plus le `<select>` du conducteur quand l ecran en porte un. */
const FN_KARTE_LESEN = new Function("k", `${KARTE_SUCHE}
    const it = karteVon(k);
    if (!it) return null;
    const r = it.getBoundingClientRect();
    const innen = it.classList && it.classList.contains("kf-item") ? it : it.querySelector(".kf-item");
    const sel = it.querySelector(".kf-lt-form select");
    return {
      klassen: (innen || it).className,
      text: nn(it.innerText).slice(0, 320),
      titel: nn((it.querySelector(".kf-item-t") || {}).innerText),
      chips: [...it.querySelectorAll(".kf-chip")].map((c) => nn(c.innerText)),
      fahrer_select: sel ? { wert: sel.value, label: sel.selectedOptions[0] ? nn(sel.selectedOptions[0].textContent) : null } : null,
      knoepfe: [...it.querySelectorAll("button, [role=button]")]
        .map((b) => ({ text: nn(b.innerText), aus: !!b.disabled, tag: b.tagName.toLowerCase() })),
      im_bild: r.width > 0 && r.height > 0,
    };
  `);
const karteLesen = (page, kennzeichen) => page.evaluate(FN_KARTE_LESEN, kennzeichen);

/** Le conducteur COURANT du vehicule, lu sur sa carte.
 *
 *  DEUX ECRANS, DEUX ECRITURES, ET UN PIEGE DE LANGUE.
 *   · `ZuordnungTab` ecrit TOUJOURS la pastille « 👤 … » : quand personne ne
 *     conduit, elle dit « 👤 niemand zugeordnet » (l.762) — un LIBELLE
 *     TRADUIT, qu on ne peut pas reconnaitre par son texte. Mais la carte y
 *     porte aussi le `<select>` « Aktueller Fahrer », dont la VALEUR est
 *     l identifiant du conducteur et vaut « » quand le vehicule est libre.
 *     C est lui qui tranche.
 *   · `ProtokollTab` (l.1181) n ecrit la pastille « 👤 <nom> » QUE s il y a un
 *     conducteur, et met « frei » sinon : l absence de pastille suffit.
 *  Rend `null` quand le vehicule est libre, le nom affiche sinon. */
const fahrerAufKarte = (karte) => {
  if (!karte) return null;
  const chip = (karte.chips || []).find((c) => c.startsWith("👤"));
  if (karte.fahrer_select) return karte.fahrer_select.wert ? n(String(chip || "").replace(/^👤\s*/, "")) : null;
  return chip ? n(chip.replace(/^👤\s*/, "")) : null;
};

/** Clique un bouton DE LA CARTE d un vehicule. On vise la carte d abord, le
 *  bouton ensuite : huit vehicules portent les memes libelles, et un clic
 *  qui tombe sur la mauvaise carte est un faux vert parfait. */
const FN_KARTE_KNOPF = new Function("a", `${KARTE_SUCHE}
    const k = a.k, m = a.m;
    const it = karteVon(k);
    if (!it) return { ok: false, grund: "aucune carte de vehicule ne porte « " + k + " »" };
    const alle = [...it.querySelectorAll("button, [role=button]")];
    const cands = alle.filter((b) => nn(b.innerText).includes(m) && b.getClientRects().length > 0 && !b.disabled);
    // La FEUILLE, jamais l emballage (§7.12) : on ecarte tout candidat qui en contient un autre.
    const feuilles = cands.filter((b) => !cands.some((x) => x !== b && b.contains(x)));
    const b = (feuilles.length ? feuilles : cands)[0];
    if (!b) return { ok: false, grund: "la carte « " + k + " » n offre aucun bouton « " + m + " » actif",
      angeboten: alle.map((x) => ({ text: nn(x.innerText), aus: !!x.disabled })) };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    b.click();
    return { ok: true, text: nn(b.innerText), tag: b.tagName.toLowerCase(),
      rechteck: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
  `);
const karteKnopf = (page, kennzeichen, muster) => page.evaluate(FN_KARTE_KNOPF, { k: kennzeichen, m: muster });

/** Le MEME reperage que `karteKnopf`, mais en LECTURE : il rend le rectangle
 *  du bouton au lieu de le cliquer. C est ce que `karteMausKlick` mesure avant
 *  de poser le pointeur. */
const FN_KARTE_MASSE = new Function("a", `${KARTE_SUCHE}
  const k = a.k, m = a.m;
  const it = karteVon(k);
  if (!it) return null;
  const cands = [...it.querySelectorAll("button, [role=button]")]
    .filter((b) => nn(b.innerText).includes(m) && b.getClientRects().length > 0 && !b.disabled);
  const feuilles = cands.filter((b) => !cands.some((x) => x !== b && b.contains(x)));
  const b = (feuilles.length ? feuilles : cands)[0];
  if (!b) return null;
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  return { text: nn(b.innerText), x: r.x, y: r.y, b: r.width, h: r.height,
    fw: window.innerWidth, fh: window.innerHeight };
`);

/** Le MEME clic, mais au POINTEUR — donc avec une activation d utilisateur.
 *  `window.open` (l impression du QR) est refuse sans elle, et un
 *  `el.click()` de script n en est pas une. On mesure aussi que le rectangle
 *  vise est DANS la fenetre : « un clic hors ecran reste vert ». */
async function karteMausKlick(page, kennzeichen, muster) {
  const masseLesen = () => page.evaluate(FN_KARTE_MASSE, { k: kennzeichen, m: muster });
  const ziel = await masseLesen();
  if (!ziel) return { ok: false,
    grund: `aucune carte « ${kennzeichen} » offrant un bouton « ${muster} » actif sur cet ecran` };
  await warten(500);
  const masse = await masseLesen();
  if (!masse) return { ok: false, grund: "le bouton a disparu entre la mise en vue et la mesure" };
  const cx = masse.x + masse.b / 2;
  const cy = masse.y + masse.h / 2;
  const imBild = cx > 0 && cy > 0 && cx < masse.fw && cy < masse.fh;
  const rechteck = { x: Math.round(masse.x), y: Math.round(masse.y), b: Math.round(masse.b),
    h: Math.round(masse.h), fenster: [masse.fw, masse.fh], im_bild: imBild };
  if (!imBild) return { ok: false, grund: `le bouton « ${ziel.text} » est HORS de la fenetre `
    + `(centre ${Math.round(cx)}/${Math.round(cy)} dans ${masse.fw}×${masse.fh}) : le cliquer ne prouverait rien`,
  rechteck };
  await page.mouse.click(cx, cy);
  return { ok: true, text: ziel.text, rechteck, wie: "maus" };
}

/** Le motif que ce lot ecrit dans une boite de confirmation : sa MARQUE, l
 *  ancre qui parle, le jour joue et l empreinte du tour. Ce champ, devenu
 *  obligatoire sur les gestes destructeurs, n est donc pas un remplissage :
 *  c est la SIGNATURE du geste, relisible ensuite dans le Verlauf et sur les
 *  cartes. Au tour suivant, une recette retrouve SON propre geste au lieu d en
 *  poser un second — l idempotence que ces lots viennent de recevoir s appuie
 *  deja sur cette marque (`fuhrpark-anfrage-beantworten`). */
const lotGrund = (anker, tag) =>
  `${MARKE} · ${anker || "fuhrpark-2"} · ${tag || "VT2609"} · ${STEMPEL}`;

/** La boite de la maison (`Bestaetigen.jsx`) : son texte, SES CHAMPS, ses deux
 *  boutons — LUE, SERVIE puis CONFIRMEE EN APPELS SEPARES.
 *
 *  DEUX CHAMPS PEUVENT COEXISTER, ET ILS PORTENT LA MEME CLASSE.
 *  `Bestaetigen.jsx` rend un `.inp.frage-voll` dans deux `.frage-blk`
 *  differents :
 *   · LE MOTIF (`eingabe`, l.104-112) — un `<textarea>` quand
 *     `eingabe.mehrzeilig`, un `<input>` sinon, sans autre attribut ;
 *   · LE MOT de surete (`wort`, l.120-124) — TOUJOURS un `<input>` portant
 *     `autocapitalize="characters"`, `autocomplete="off"`, `spellcheck="false"`
 *     et un `placeholder` qui EST le mot a taper.
 *  Prendre « le premier `.inp.frage-voll` » ecrirait le motif dans le champ du
 *  MOT des que les deux coexistent (Notation, Fuhrpark « Fahrzeug wirklich
 *  löschen? ») : le mot serait faux, le bouton resterait ferme, et la recette
 *  aurait accuse l application d un refus qu elle n a pas oppose. On trie donc
 *  par NATURE — un attribut, jamais un libelle : les six langues de la maison
 *  traduisent tout ce qui se lit, `aria-label` compris. L ordre du DOM (le
 *  bloc du motif vient toujours avant celui du mot) sert de controle croise et
 *  se consigne (`ordre_dom_ok`), il ne sert jamais de critere a lui seul.
 *
 *  ON NE CONTOURNE PAS UN CHAMP. La boite est remplie de tout ce qu elle
 *  demande, puis RELUE ; si le bouton reste ferme, la recette le DIT en
 *  nommant le champ reste vide et le `title` du bouton ferme. Aucun clic n est
 *  force sur un bouton `disabled`, et aucune porte du magasin n est appelee
 *  par-dessus l ecran.
 *
 *  POURQUOI TROIS. `Bestaetigen` garde le texte libre dans un etat React
 *  (`freitext`) et n envoie que lui : `onClick={() => frei && onOk(freitext)}`.
 *  Poser la valeur, lire `disabled` et cliquer DANS LE MEME `page.evaluate`,
 *  c est faire dependre le geste du moment ou React vide sa file de rendu.
 *  Deux defauts en sortaient, mesures le 17.09 :
 *   · sur une boite a champ OBLIGATOIRE (le retrait d un proces-verbal), le
 *     bouton etait encore `disabled` a la lecture et la recette rendait
 *     « le bouton est ferme » — un rouge d INSTRUMENT, l application n ayant
 *     rien refuse ;
 *   · sur une boite a champ FACULTATIF (la reponse a une Anfrage), le bouton
 *     etait ouvert de toute facon et `onOk` partait avec le `freitext`
 *     PERIME, c est-a-dire vide : la demande se fermait sans qu un mot soit
 *     dit au demandeur, exactement le defaut que la maison avait repare.
 *  On pose donc, on ATTEND, on relit, et seulement alors on clique.
 *
 *  CE QUE LA RELECTURE PROUVE, ET CE QU ELLE NE PROUVE PAS. La valeur relue
 *  dans le DOM est celle que la recette vient d y ecrire : elle ne prouve
 *  rien a elle seule (memoire « la sonde change le monde qu elle mesure »).
 *  Ce qui prouve que React a pris la valeur, c est le bouton qui S OUVRE sur
 *  une boite a champ obligatoire — la seule chose que `freitext` commande
 *  dans le DOM. Sur une boite facultative, rien ne le reflete : on se
 *  contente de l attente, et on le DIT (`wert_unbeweisbar`).
 *
 *  MESURER L EFFET, JAMAIS LE CLIC : un geste arrete sur une boite ne rend ni
 *  erreur ni compte (10e faux vert). On rend donc ce que la boite DISAIT. */
async function frageAntworten(page, { text = "", anker = "", sekunden = 12 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  let da = false;
  for (;;) {
    da = await page.evaluate(() => !!document.querySelector(".modal.frage-box"));
    if (da || Date.now() > fin) break;
    await warten(300);
  }
  if (!da) return { da: false, grund: "aucune boite `.modal.frage-box` n est apparue" };
  await warten(400);

  //  ① LIRE ce que la boite dit ET CE QU ELLE DEMANDE, avant de la toucher.
  //     Les deux champs se distinguent par leur NATURE (`<textarea>` ou
  //     `autocapitalize="characters"`), jamais par leur libelle traduit.
  const box = await page.evaluate(() => {
    const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".modal.frage-box");
    if (!b) return null;
    const felder = [...b.querySelectorAll(".frage-blk .inp.frage-voll")];
    const istWort = (e) => e.tagName === "INPUT"
      && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    const iGrund = felder.findIndex((e) => !istWort(e));
    const iWort = felder.findIndex(istWort);
    const ok = b.querySelector(".m-actions .btn-prim");
    return {
      titel: nn((b.querySelector(".modal-h b") || {}).innerText),
      corps: nn(b.innerText).slice(0, 400),
      felder: felder.length,
      champ_da: iGrund >= 0,
      grund_mehrzeilig: iGrund >= 0 && felder[iGrund].tagName === "TEXTAREA",
      grund_label: iGrund >= 0 ? nn(felder[iGrund].getAttribute("aria-label")) : null,
      wort_da: iWort >= 0,
      wort: iWort >= 0 ? String(felder[iWort].getAttribute("placeholder") || "") : null,
      //  Le bloc du motif vient TOUJOURS avant celui du mot (Bestaetigen.jsx
      //  l.98 puis l.115) : controle croise, jamais critere a lui seul.
      ordre_dom_ok: iGrund < 0 || iWort < 0 || iGrund < iWort,
      ok_da: !!ok, ok_text: ok ? nn(ok.innerText) : null,
      ok_gesperrt_leer: ok ? !!ok.disabled : null,
      ok_titel: ok ? nn(ok.title) : null,
    };
  });
  if (!box) return { da: false, grund: "la boite s est refermee avant la reponse" };
  //  Le jour JOUE, lu a l horloge de la page (la campagne la pose au
  //  07.10.2026) : l ISO ne depend d aucune langue, un libelle l aurait fait.
  const tag = await page.evaluate(() => new Date().toISOString().slice(0, 10)).catch(() => null);
  //  Le motif : celui que l ancre dicte, sinon la signature du lot. Il n est
  //  pose QUE si la boite offre un champ de motif.
  const motiv = box.champ_da ? (text || lotGrund(anker, tag)) : text;
  const out = { da: true, titel: box.titel, corps: box.corps, champ_da: box.champ_da,
    wort_da: box.wort_da, wort_verlangt: box.wort, felder: box.felder,
    ordre_dom_ok: box.ordre_dom_ok, grund_mehrzeilig: box.grund_mehrzeilig,
    grund_label: box.grund_label, motiv: motiv || null, tag,
    ok_gesperrt_leer: box.ok_gesperrt_leer };
  if (!box.ok_da) return { ...out, grund: "la boite ne porte aucun bouton de confirmation" };
  //  Un texte EXIGE par l ancre sans champ pour l accueillir est un fait a
  //  dire, pas une chose a contourner.
  if (text && !box.champ_da) return { ...out,
    grund: `la boite « ${box.titel} » ne porte aucun champ de motif (`
      + `${box.felder} champ(s) \`.inp.frage-voll\`, mot ${box.wort_da ? "oui" : "non"}) : `
      + "le texte que l ancre veut envoyer n a nulle part ou aller" };
  if (box.wort_da && !box.wort) return { ...out,
    grund: "la boite demande un mot de surete mais son champ ne porte aucun `placeholder` : "
      + "le mot exact est illisible depuis la recette, et le deviner serait un pari" };

  //  ② POSER tout ce que la boite demande — et RIEN d autre dans cet appel.
  if (motiv || box.wort_da) {
    const gesetzt = await page.evaluate((a) => {
      const b = document.querySelector(".modal.frage-box");
      if (!b) return { ok: false, grund: "la boite s est refermee avant la saisie" };
      const felder = [...b.querySelectorAll(".frage-blk .inp.frage-voll")];
      const istWort = (e) => e.tagName === "INPUT"
        && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      //  Champs CONTROLES : le setter natif du prototype puis un `input` qui
      //  bouillonne, sinon React ne voit jamais la valeur (feldSetzen).
      const setz = (el, w) => {
        const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        el.scrollIntoView({ block: "center", behavior: "instant" });
        el.focus();
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const erg = { ok: true, grund_gesetzt: false, wort_gesetzt: false };
      if (a.motiv) {
        const g = felder.find((e) => !istWort(e));
        if (!g) return { ok: false, grund: "le champ du motif a disparu avant la saisie" };
        setz(g, a.motiv); erg.grund_gesetzt = true;
      }
      if (a.wort) {
        const w = felder.find(istWort);
        if (!w) return { ok: false, grund: "le champ du mot de surete a disparu avant la saisie" };
        setz(w, a.wort); erg.wort_gesetzt = true;
      }
      return erg;
    }, { motiv, wort: box.wort_da ? box.wort : null });
    out.gesetzt = gesetzt;
    if (!gesetzt.ok) return { ...out, grund: gesetzt.grund };
  }

  //  ③ LAISSER RENDRE, puis relire. Sur une boite a champ obligatoire, le
  //     bouton doit s ouvrir : c est la SEULE preuve que React a la valeur.
  const bis = Date.now() + 6000;
  let nach = null;
  for (;;) {
    nach = await page.evaluate(() => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".modal.frage-box");
      if (!b) return null;
      const felder = [...b.querySelectorAll(".frage-blk .inp.frage-voll")];
      const istWort = (e) => e.tagName === "INPUT"
        && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const g = felder.find((e) => !istWort(e));
      const w = felder.find(istWort);
      const ok = b.querySelector(".m-actions .btn-prim");
      return { wert: g ? String(g.value || "") : null,
        wort_wert: w ? String(w.value || "") : null,
        ok_gesperrt: ok ? !!ok.disabled : null, ok_titel: ok ? nn(ok.title) : null,
        ok_text: ok ? nn(ok.innerText) : null };
    });
    if (!nach) return { ...out, grund: "la boite s est refermee avant la confirmation" };
    if (!nach.ok_gesperrt) break;
    if (Date.now() > bis) break;
    await warten(400);
  }
  out.feld_gelesen = nach.wert;
  out.wort_gelesen = nach.wort_wert;
  out.feld_traegt_den_text = !motiv || String(nach.wert || "").includes(String(motiv).slice(0, 40));
  out.wert_unbeweisbar = !!motiv && box.ok_gesperrt_leer === false;
  //  LE BOUTON FERME EST UN FAIT, PAS UN OBSTACLE A FORCER : on nomme le champ
  //  reste vide et le `title` que le bouton affiche.
  if (nach.ok_gesperrt) {
    const etat = (v) => (v === null ? "absent" : (String(v).trim() ? "rempli" : "VIDE"));
    return { ...out, ok_gesperrt: true,
      grund: `le bouton « ${nach.ok_text} » est reste ferme 6 s apres que la recette a rempli tout ce `
        + `que la boite demande (motif ${etat(nach.wert)}, mot de surete ${etat(nach.wort_wert)}`
        + `${box.wort ? ` — attendu « ${box.wort} »` : ""}) : `
        + `${nach.ok_titel || "sans motif affiche"}` };
  }
  if (motiv && !out.feld_traegt_den_text) return { ...out,
    grund: `le champ de la boite ne porte pas le texte pose (lu : « ${nach.wert} ») : `
      + "confirmer enverrait autre chose que ce que la recette croit envoyer" };

  //  ④ CONFIRMER.
  const geklickt = await page.evaluate(() => {
    const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".modal.frage-box");
    const ok = b && b.querySelector(".m-actions .btn-prim");
    if (!ok || ok.disabled) return null;
    ok.scrollIntoView({ block: "center", behavior: "instant" });
    ok.click();
    return nn(ok.innerText);
  });
  if (!geklickt) return { ...out, grund: "le bouton de confirmation a disparu ou s est referme avant le clic" };
  return { ...out, bestaetigt: geklickt };
}

// ------------------------------------------------------------
//  LE FAHRZEUGPOSTFACH — la fiche que quatre ecrans ouvrent
// ------------------------------------------------------------
/** La fiche ouverte : son titre, la CATEGORIE choisie (sa valeur, pas son
 *  libelle) et les pieces qu elle porte. */
const postfachLesen = (page) => page.evaluate(() => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg .modal.ma-mat-sheet") || document.querySelector(".modal-bg .modal");
  if (!m) return null;
  const sel = m.querySelector("select");
  const r = m.getBoundingClientRect();
  return {
    titel: nn((m.querySelector(".modal-h") || {}).innerText),
    art_wert: sel ? sel.value : null,
    art_label: sel && sel.selectedOptions[0] ? nn(sel.selectedOptions[0].textContent) : null,
    arten: sel ? [...sel.options].map((o) => o.value) : [],
    hochladen_knopf: (() => {
      const b = [...m.querySelectorAll("button")].find((x) => nn(x.innerText).includes("📎"));
      return b ? { text: nn(b.innerText), aus: !!b.disabled } : null;
    })(),
    datei_eingabe: !!m.querySelector('input[type="file"]'),
    dokumente: [...m.querySelectorAll(".kf-item")].map((it) => ({
      titel: nn((it.querySelector(".kf-item-t") || {}).innerText),
      art_chip: nn((it.querySelector(".kf-chip.blau") || {}).innerText),
      chips: [...it.querySelectorAll(".kf-chip")].map((c) => nn(c.innerText)),
      oeffnen: [...it.querySelectorAll("button, [role=button]")].some((b) => nn(b.innerText).includes("👁")),
      loeschen: [...it.querySelectorAll("button, [role=button]")].some((b) => nn(b.innerText).includes("🗑")),
    })),
    im_bild: r.width > 0 && r.height > 0 && r.top < window.innerHeight && r.bottom > 0,
  };
});

/** Attend que la fiche soit montee (elle vient apres le clic, pas avec lui). */
async function postfachAbwarten(page, sekunden = 12) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const f = await postfachLesen(page);
    if (f && f.arten && f.arten.length) return f;
    if (Date.now() > fin) return f || null;
    await warten(400);
  }
}

/** Pose la categorie par sa VALEUR (« adac », « sonstiges » …) : le libelle
 *  du `<option>` est traduit, sa valeur ne l est jamais. */
const artSetzen = (page, wert) => page.evaluate((w) => {
  const m = document.querySelector(".modal-bg .modal.ma-mat-sheet") || document.querySelector(".modal-bg .modal");
  const sel = m && m.querySelector("select");
  if (!sel) return { ok: false, grund: "la fiche ne porte aucun `<select>` de categorie" };
  const opt = [...sel.options].find((o) => o.value === String(w));
  if (!opt) return { ok: false, grund: `la categorie « ${w} » n est pas offerte`,
    angeboten: [...sel.options].map((o) => o.value) };
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, wert: sel.value };
}, wert);

/** Depose une piece par la porte de l ecran, et ATTEND LE FAIT : une ligne DE
 *  PLUS dans la liste de la fiche, portant le nom du fichier.
 *
 *  UNE PIECE QUI EXISTAIT DEJA NE PROUVE RIEN. Le critere etait « une piece
 *  dont le titre contient ce nom existe », jamais « une piece de plus qu
 *  avant » : des le deuxieme tour, la boucle etait satisfaite a la premiere
 *  iteration par le temoin du tour precedent, et l ancre aurait rendu PASS
 *  sur une porte morte (droit retire, « Datei ist Pflicht », magasin des
 *  fichiers muet). On releve donc l etat d avant, on REFUSE de deposer si le
 *  nom est deja la (il porte l empreinte du tour : il ne devrait jamais l
 *  etre), et on compte.
 *
 *  `uploadFile` sert directement le `<input type="file">` cache que
 *  « 📎 Dokument hochladen » ne fait que declencher (l.1017-1019) : le clic
 *  n ouvrirait qu une boite de dialogue du systeme, qu aucune recette ne sait
 *  traverser. L existence et l etat du bouton sont mesures a cote, pour que
 *  le jour ou il se ferme, on le sache. */
async function dateiHochladen(page, dateiName, { sekunden = 45 } = {}) {
  const vorher = await postfachLesen(page);
  const titelVorher = ((vorher || {}).dokumente || []).map((d) => d.titel);
  if (titelVorher.some((t) => String(t).includes(dateiName))) return { ok: false,
    titel_vorher: titelVorher,
    grund: `la fiche porte DEJA une piece « ${dateiName} » avant le depot : le nom du temoin n est `
      + "pas unique a ce tour, et la retrouver apres le geste ne prouverait rien" };
  const pfad = temoinSchreiben(dateiName);
  const eingabe = await page.$('.modal-bg .modal input[type="file"]');
  if (!eingabe) return { ok: false, pfad, titel_vorher: titelVorher,
    grund: "la fiche ne porte aucun `<input type=\"file\"> `" };
  await eingabe.uploadFile(pfad);
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const f = await postfachLesen(page);
    const zeile = f && (f.dokumente || []).find((d) => d.titel.includes(dateiName));
    if (zeile) return { ok: true, pfad, zeile, titel_vorher: titelVorher,
      anzahl_vorher: titelVorher.length, anzahl_nachher: (f.dokumente || []).length,
      eine_mehr: (f.dokumente || []).length === titelVorher.length + 1,
      dauer_s: Math.round((sekunden * 1000 - (fin - Date.now())) / 100) / 10, fiche: f };
    if (Date.now() > fin) return { ok: false, pfad, fiche: f, titel_vorher: titelVorher,
      grund: `la piece « ${dateiName} » n est pas apparue dans la fiche en ${sekunden} s` };
    await warten(700);
  }
}

/** Referme la fiche par sa croix (`LeseKnopf`, donc un span[role=button]). */
async function postfachSchliessen(page) {
  await page.evaluate(() => {
    const m = document.querySelector(".modal-bg .modal.ma-mat-sheet") || document.querySelector(".modal-bg .modal");
    const x = m && m.querySelector(".m-x");
    if (x) x.click();
  });
  await warten(700);
  return page.evaluate(() => !document.querySelector(".modal-bg .modal.ma-mat-sheet"));
}

// ------------------------------------------------------------
//  LES PROCES-VERBAUX
// ------------------------------------------------------------
/** Les lignes du tableau « ÜBERGABE / RÜCKGABE — PROTOKOLLE ».
 *
 *  UN STATUT SE LIT DANS SA PASTILLE. La marque du retrait est un
 *  `span.kf-chip.rot` dont le `title` porte « <motif> · <auteur> » ; le
 *  bouton « ↩ Widerrufen » a cote ne dit rien de l etat, il PROPOSE le geste
 *  (le faux vert du 11.09). On rend les deux, separement. */
const protokollZeilen = (page, kennzeichen) => page.evaluate((k) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /PROTOKOLLE/i.test(nn((s.querySelector(".sec-t") || {}).innerText)));
  if (!sec) return null;
  const kopf = nn((sec.querySelector(".sec-t") || {}).innerText);
  const zeilen = [...sec.querySelectorAll("table tbody tr")].map((tr, i) => {
    const rot = tr.querySelector(".kf-chip.rot");
    const knoepfe = [...tr.querySelectorAll("button, [role=button]")].map((b) => nn(b.innerText));
    return {
      i,
      text: nn(tr.innerText).slice(0, 260),
      zellen: [...tr.querySelectorAll("td")].map((td) => nn(td.innerText)),
      widerrufen_chip: rot ? nn(rot.innerText) : null,
      widerrufen_titel: rot ? nn(rot.getAttribute("title")) : null,
      knoepfe,
      bietet_widerruf: knoepfe.some((b) => b.includes("↩")),
    };
  });
  return { kopf, alle: zeilen.length, zeilen: k ? zeilen.filter((z) => z.text.includes(k)) : zeilen };
}, kennzeichen || null);

//  LE PAD DE SIGNATURE N EST PLUS TOUCHE. La fonction qui tracait un trait au
//  pointeur sur `.signatur-pad` a ete retiree le 17.09 avec tout ce qui
//  signait : ce lot n ecrit plus de proces-verbal (voir l en-tete). Elle
//  reviendra le jour ou le lot disposera d un vehicule a lui.

/** Lit la fiche du proces-verbal : son plancher de compteur, ses serrures,
 *  l etat du bouton contraignant. LECTURE PURE. */
const sheetLesen = (page) => page.evaluate(() => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal.ma-mat-sheet");
  if (!m) return null;
  const seg = [...m.querySelectorAll(".seg2 button")].map((b) => ({ text: nn(b.innerText), gewaehlt: b.classList.contains("on") }));
  const knopf = [...m.querySelectorAll(".kf-lt-akt button.btn-prim")][0];
  const kmvor = m.querySelector(".fz-prot-kmvor");
  return {
    titel: nn((m.querySelector(".modal-h") || {}).innerText),
    seg,
    okrows: [...m.querySelectorAll(".okrow")].map((e) => nn(e.innerText)).slice(0, 4),
    km_plancher: kmvor ? nn(kmvor.innerText) : null,
    knopf: knopf ? { text: nn(knopf.innerText), aus: !!knopf.disabled, titel: nn(knopf.title) } : null,
    fehler: nn((m.querySelector(".fp-form-fehler") || {}).innerText) || null,
  };
});

/** LE SEUL CHAMP QUE CE LOT POSE ENCORE DANS LA FICHE — ET IL N EST JAMAIS
 *  SOUMIS. Le nom du conducteur sert uniquement a FAIRE APPARAITRE la serrure
 *  de l Übernahme : sans lui, `(ma || maName)` est faux et le bouton reste
 *  ouvert sans motif (FahrzeugProtokollSheet l.182), ce qui ferait ecrire au
 *  rapport l exact contraire du fait.
 *
 *  IL EST VISE PAR SA NATURE, JAMAIS PAR SON LIBELLE. Les cinq etiquettes du
 *  formulaire passent par `tt()` ; les chercher par leur texte allemand
 *  rendait « champ absent » sur un poste laisse dans une autre langue, et le
 *  rouge retombait sur l application. `input[list="fz-prot-ma"]` est le seul
 *  champ de la maison lie a la `<datalist id="fz-prot-ma">` : aucune
 *  traduction ne le touche. */
const sheetFahrerSetzen = (page, wert) => page.evaluate((w) => {
  const m = document.querySelector(".modal.ma-mat-sheet");
  if (!m) return { ok: false, grund: "la fiche n est pas ouverte" };
  const el = m.querySelector('input[list="fz-prot-ma"]');
  if (!el) return { ok: false, grund: "la fiche ne porte aucun `input[list=\"fz-prot-ma\"]`",
    eingaben: [...m.querySelectorAll("input")].map((e) => e.type) };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gesetzt: String(w) };
}, wert);

/** Bascule le `.seg2` de la fiche sur l un de ses deux boutons — UN GESTE PAR
 *  APPEL. L ordre du code (0 = Übernahme, 1 = Rückgabe) n est pas traduit,
 *  le libelle l est. La LECTURE se fait dans un appel separe, apres l attente :
 *  cliquer, lire et recliquer dans un seul bloc synchrone relevait l etat
 *  D AVANT la bascule. */
const sheetSegSetzen = (page, i) => page.evaluate((k) => {
  const m = document.querySelector(".modal.ma-mat-sheet");
  const seg = m && m.querySelector(".seg2");
  const btns = seg ? [...seg.querySelectorAll("button")] : [];
  if (btns.length < 2) return { ok: false,
    grund: "le bandeau `.seg2` de la fiche ne porte pas ses deux boutons (" + btns.length + ")" };
  btns[k].click();
  return { ok: true };
}, i);

/** Le plancher du compteur, lu SUR LA FICHE (« 📍 Zuletzt eingetragen: N km »).
 *  Le refuser d avance serait deviner ; l app l ecrit, on le lit. Quand il
 *  est absent, il n y a RIEN a lire dans le monde : ni km sur la fiche
 *  vehicule, ni km dans `kfzKosten`. On ne le remplace par aucun nombre. */
const kmPlancher = (sheet) => {
  const t = (sheet && sheet.km_plancher) || "";
  const m = /([\d][\d . ]*)\s*km/.exec(t);
  if (!m) return null;
  const z = Number(String(m[1]).replace(/[ .]/g, ""));
  return Number.isFinite(z) ? z : null;
};

/** Referme la fiche du proces-verbal par sa croix, SANS jamais rien signer. */
async function sheetSchliessen(page) {
  await page.evaluate(() => {
    const m = document.querySelector(".modal.ma-mat-sheet");
    const x = m && m.querySelector(".m-x");
    if (x) x.click();
  });
  await warten(700);
  return page.evaluate(() => !document.querySelector(".modal.ma-mat-sheet"));
}

/** OUVRE la fiche du proces-verbal d un vehicule et MESURE ses serrures, sans
 *  jamais cliquer le bouton contraignant. Tout ce qui se passe ici vit dans
 *  l etat React local de `FahrzeugProtokollSheet` : refermer la fiche le jette.
 *  Rend ce que la fiche a DIT, puis la referme dans tous les cas. */
async function sheetVermessen(page, { kennzeichen, muster, fahrer }) {
  const out = {};
  const klick = await karteKnopf(page, kennzeichen, muster);
  out.klick = klick;
  if (!klick.ok) return { ...out, ok: false, grund: klick.grund };
  await warten(1800);
  const sheet = await sheetLesen(page);
  out.sheet_offen = sheet;
  if (!sheet) {
    out.geschlossen = await sheetSchliessen(page);
    return { ...out, ok: false, grund: "la fiche du proces-verbal ne s est pas montee" };
  }
  out.km_plancher_text = sheet.km_plancher;
  out.km_plancher = kmPlancher(sheet);

  //  ① Le nom du conducteur, POSE puis laisse rendre. Sans lui, la ligne 🪪
  //     ne se monte pas et le bouton de l Übernahme ne se ferme pas.
  if (fahrer) { out.fahrer_gesetzt = await sheetFahrerSetzen(page, fahrer); await warten(900); }

  //  ② L ÜBERNAHME : on bascule, on ATTEND, on lit — trois appels.
  out.seg_uebernahme = await sheetSegSetzen(page, 0);
  await warten(900);
  const ue = await sheetLesen(page);
  out.uebernahme = ue && { seg: ue.seg, knopf: ue.knopf, okrows: ue.okrows };
  out.uebernahme_gewaehlt = !!(ue && ue.seg && ue.seg[0] && ue.seg[0].gewaehlt);

  //  ③ LA RÜCKGABE : meme protocole, pour dire ce que l ecran offrirait si le
  //     lot avait un vehicule a lui.
  out.seg_rueckgabe = await sheetSegSetzen(page, 1);
  await warten(900);
  const rg = await sheetLesen(page);
  out.rueckgabe = rg && { seg: rg.seg, knopf: rg.knopf, okrows: rg.okrows };
  out.rueckgabe_gewaehlt = !!(rg && rg.seg && rg.seg[1] && rg.seg[1].gewaehlt);

  out.geschlossen = await sheetSchliessen(page);
  return { ...out, ok: true };
}

//  CE QUI SIGNAIT EST PARTI (17.09). Deux fonctions vivaient ici :
//  `rueckgabeSchreiben`, qui remplissait cinq champs par leur LIBELLE TRADUIT
//  sans jamais tester le resultat, inventait un compteur de 150 012 km quand
//  la fiche n en portait aucun, et cliquait le bouton contraignant ; et
//  `protokollAnlegenAmSchirm`, qui en faisait la PRECONDITION du retrait.
//  Les deux ecrivaient sur un vehicule du monde. Elles sont retirees, pas
//  corrigees : ce lot ne possede aucun vehicule sur lequel elles seraient
//  legitimes (en-tete, « DEUX ANCRES NE SIGNENT PLUS RIEN »).

// ============================================================
//  LA TABLE DES GESTES
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S113 · Zuordnung / Übergabe-Protokolle › 📝 Übergabe / Rückgabe-Protokoll
  //  unterschreiben.
  //
  //  Le document nomme l ecran « Zuordnung » et le bouton « 📝 Übergabe/
  //  Rückgabe-Protokoll (unterschreiben) » : c est ZuordnungTab l.1321, mot
  //  pour mot. On y va, on OUVRE la fiche, on MESURE ses deux serrures — et
  //  on ne signe pas.
  //
  //  POURQUOI L ANCRE NE SIGNE PAS, ET RESTE DANS LA TABLE. Signer ici ne
  //  serait pas jouer une fonction sur une piece du lot : ce serait defaire
  //  une piece du monde.
  //   · AB-VT 2608 est attribue a m07 par `fahrzeugZuordnung` dans le monde
  //     seme de la campagne. `protokollAnlegen` en art `rueckgabe` pose
  //     `mitarbeiterId: null` et FERME la periode ouverte de m07, avec son
  //     cachet `beendetVon` / `beendetAm` (repository.js l.1021, via
  //     `zuordnungenAktualisiert`).
  //   · Le retrait ne la rouvre pas : `protokollWiderrufen` (l.1123) pousse
  //     une periode NEUVE. Il n existe AUCUN chemin, ni a l ecran ni au
  //     depot, qui remette la periode d origine dans l etat ou on l a
  //     trouvee. La restitution « atomique » qu on aurait pu enchainer ici
  //     ne rendrait donc pas le parc tel qu on l a pris, et elle ne tiendrait
  //     de toute facon dans AUCUN chemin de sortie (un FAIL de navigation
  //     apres la signature laisserait m07 sans voiture).
  //   · Le compteur, enfin, se poserait au hasard : le monde n ecrit de km
  //     nulle part (ni sur la fiche vehicule, ni dans `kfzKosten`) et
  //     `.fz-prot-kmvor` n existe qu apres un premier proces-verbal. Le
  //     nombre deviendrait le plancher permanent d un vehicule reel.
  //
  //  CE QUI EST MESURE, PARCE QUE RIEN DE TOUT CELA N EXIGE D ECRIRE : la
  //  carte et son conducteur, le tableau des proces-verbaux, l ouverture de
  //  la fiche, l ABSENCE de plancher de compteur, et la SERRURE de
  //  l Übernahme (la ligne 🪪 et le `title` du bouton ferme) — lue en trois
  //  appels separes, apres avoir pose le nom du conducteur, faute de quoi
  //  `(ma || maName)` est faux et le bouton resterait ouvert sans motif.
  //  Puis la fiche est refermee : son etat React local part avec elle.
  // ----------------------------------------------------------
  "fuhrpark-protokoll-unterschreiben": async (page, o, g) => {
    const kennzeichen = kz("protokoll");
    const lu = { anker: "fuhrpark-protokoll-unterschreiben", fahrzeug: kennzeichen,
      fahrer_soll: maName(fahrerVon(FZ.protokoll)), schreibt_nichts: true };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "Auto ↔ Mitarbeiter", "fzzuord");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    lu.karte = await karteLesen(page, kennzeichen);
    if (!lu.karte) return { statut: "BLOCKED", lu,
      grund: `l ecran « Auto ↔ Mitarbeiter » ne porte aucune carte pour ${kennzeichen}` };
    lu.fahrer_am_schirm = fahrerAufKarte(lu.karte);
    lu.protokolle = await protokollZeilen(page, kennzeichen);

    //  LA FICHE EST OUVERTE ET MESUREE — jamais signee.
    lu.fiche = await sheetVermessen(page, {
      kennzeichen, muster: "📝",
      fahrer: lu.fahrer_am_schirm || lu.fahrer_soll || null,
    });
    if (!lu.fiche.ok) return { statut: "BLOCKED", lu,
      grund: `la fiche du proces-verbal n a pas pu etre ouverte ni mesuree : ${lu.fiche.grund}` };
    lu.km_plancher = lu.fiche.km_plancher;
    lu.uebernahme_serrure = lu.fiche.uebernahme;
    lu.rueckgabe_angeboten = lu.fiche.rueckgabe && lu.fiche.rueckgabe.knopf;

    //  Le refus de l Übernahme est un FAIT DE L ECRAN, consigne, jamais
    //  transforme en verdict : un permis pose par le lot 3 l ouvrirait
    //  legitimement, et ce ne serait pas un defaut.
    const ue = (lu.fiche.uebernahme || {}).knopf || null;
    lu.uebernahme_gesperrt = ue ? ue.aus : null;
    lu.uebernahme_motiv = ue ? (ue.titel || null) : null;
    lu.fuehrerschein_zeile = ((lu.fiche.uebernahme || {}).okrows || [])
      .find((z) => String(z).includes("🪪")) || null;

    return { statut: "BLOCKED", lu,
      grund: `l ecran offre bien le geste (la fiche s ouvre, son bandeau porte ses deux arts, `
        + `${lu.uebernahme_gesperrt === true ? "l Übernahme est fermee : « " + (lu.uebernahme_motiv || "sans motif affiche") + " »"
          : "l Übernahme est ouverte"}), mais CE LOT NE SIGNE PAS SUR ${kennzeichen} : `
        + `le vehicule appartient au monde de la campagne et il est attribue a `
        + `« ${lu.fahrer_am_schirm || lu.fahrer_soll || "un conducteur"} ». Une Rückgabe fermerait sa `
        + `periode de Zuordnung avec un cachet definitif (repository.js l.1021), et le retrait ne la `
        + `rouvre pas : il en pousse une NEUVE (l.1123). Aucun chemin ne rend le parc tel qu on l a `
        + `pris. S y ajoute l absence de tout releve de compteur : la fiche ne porte pas `
        + `« 📍 Zuletzt eingetragen » (${lu.km_plancher == null ? "plancher absent" : lu.km_plancher + " km"}), `
        + `et le monde n ecrit de km ni sur la fiche vehicule ni dans les Kfz-Kosten — le nombre pose `
        + `serait un pari grave au dossier. PRECONDITION A FABRIQUER PAR LE PUPITRE : un vehicule `
        + `cree par ce lot (ancre \`fuhrpark-fahrzeug-anlegen\`, lot 1), un conducteur attribue a `
        + `lui seul, et un premier releve de compteur. Rien n a ete ecrit par cette ancre.` };
  },

  // ----------------------------------------------------------
  //  S114 · Zuordnung / Übergabe-Protokolle › 📥 Papier-Protokoll hochladen.
  //
  //  Le libelle exact « Papier-Protokoll hochladen » est celui de
  //  ProtokollTab l.1186 (ZuordnungTab, lui, dit « Übergabeprotokoll
  //  hochladen ») : on joue donc l ecran que le document nomme.
  //  DEUX FAITS A PROUVER, pas un : ① la fiche s ouvre PRE-REGLEE sur l art
  //  « uebergabeprotokoll » (c est toute la difference avec le Postfach
  //  general), ② la piece est deposee et la fiche la redit.
  // ----------------------------------------------------------
  "fuhrpark-protokoll-papier-hochladen": async (page, o, g) => {
    const kennzeichen = kz("papier");
    const lu = { anker: "fuhrpark-protokoll-papier-hochladen", fahrzeug: kennzeichen, datei: TEMOIN.papier };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "Übergabe-Protokolle", "fzprotokoll");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    const klick = await karteKnopf(page, kennzeichen, "📥");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    const fiche = await postfachAbwarten(page);
    lu.fiche_offen = fiche;
    if (!fiche) return { statut: "BLOCKED", lu,
      grund: "« 📥 Papier-Protokoll hochladen » n a monte aucune fiche `.modal-bg .modal.ma-mat-sheet`" };
    lu.art_vorgewaehlt = fiche.art_wert;
    lu.fiche_im_bild = fiche.im_bild;

    const depot = await dateiHochladen(page, TEMOIN.papier);
    lu.depot = depot;
    if (!depot.ok) { await postfachSchliessen(page); return { statut: "FAIL", lu, grund: depot.grund }; }
    lu.toasts = await toastsHolen(page).catch(() => []);
    await postfachSchliessen(page);

    //  LA RELECTURE APRES RECHARGEMENT : la piece vient-elle du serveur ?
    lu.neu_geladen = await neuLaden(page);
    const nav2 = await zurAnsicht(page, o, "Fahrzeugpostfach", "fzpostfach");
    lu.navigation_relecture = nav2;
    if (!nav2.ok) return { statut: "FAIL", lu, grund: `piece deposee mais l ecran du Postfach n est pas atteint : ${nav2.grund}` };
    const oeffnen = await karteKnopf(page, kennzeichen, "📮");
    lu.postfach_geoeffnet = oeffnen;
    if (!oeffnen.ok) return { statut: "FAIL", lu, grund: oeffnen.grund };
    const nach = await postfachAbwarten(page);
    lu.fiche_nachher = nach;
    const zeile = nach && (nach.dokumente || []).find((d) => d.titel.includes(TEMOIN.papier));
    lu.zeile_nachher = zeile || null;
    await postfachSchliessen(page);

    if (!zeile) return { statut: "FAIL", lu,
      grund: `apres rechargement, le Fahrzeugpostfach de ${kennzeichen} ne porte plus la piece « ${TEMOIN.papier} » `
        + `(pieces lues : ${JSON.stringify(((nach || {}).dokumente || []).map((d) => d.titel))})` };
    if (lu.art_vorgewaehlt !== "uebergabeprotokoll") return { statut: "FAIL", lu,
      grund: "la piece est bien deposee, mais la fiche ne s est PAS ouverte pre-reglee sur "
        + `« uebergabeprotokoll » : le selecteur de categorie portait « ${lu.art_vorgewaehlt} » `
        + "(FuhrparkBereich.jsx l.1186 : artStart doit valoir « uebergabeprotokoll »)" };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S114 · Zuordnung / Übergabe-Protokolle › 🖨 Fahrzeug-QR drucken.
  //
  //  Une LECTURE qui produit une impression locale : rien n est ecrit dans
  //  l etat du parc. La preuve est la PLANCHE, dans la fenetre que
  //  `druckeQrEtiketten` ouvre (QrCode.jsx l.51) : son titre, son etiquette,
  //  le Kennzeichen, le mot du scan et le QR lui-meme.
  //
  //  ET C EST LE SEUL GESTE DU LOT QUI EXIGE UN CLIC DE SOURIS : `window.open`
  //  est refuse sans activation de l utilisateur, et un `el.click()` de
  //  script n en est pas une. Un clic de script rendrait ici « Druckfenster
  //  blockiert » et ferait accuser l application d un defaut qui serait le
  //  notre.
  // ----------------------------------------------------------
  "fuhrpark-qr-drucken": async (page, o, g) => {
    const kennzeichen = kz("qr");
    const fahrzeug = fzVon(FZ.qr);
    const lu = { anker: "fuhrpark-qr-drucken", fahrzeug: kennzeichen, fahrzeug_id: fahrzeug.id };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "Auto ↔ Mitarbeiter", "fzzuord");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    const browser = page.browser();
    const vorher = new Set((await browser.pages()).map((p) => p));
    const klick = await karteMausKlick(page, kennzeichen, "🖨");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };

    //  La planche arrive dans un ONGLET NEUF : on l attend, on le lit, on le
    //  referme. Un echec d ouverture se dit en toast (« Druckfenster
    //  blockiert … ») et l ecran ne plante pas : on relit donc les deux.
    let planche = null;
    const fin = Date.now() + 15000;
    for (;;) {
      const pages = await browser.pages();
      planche = pages.find((p) => !vorher.has(p)) || null;
      if (planche || Date.now() > fin) break;
      await warten(500);
    }
    lu.toasts = await toastsHolen(page).catch(() => []);
    if (!planche) {
      const bloque = (lu.toasts || []).some((t) => /blockiert|Pop-?up/i.test(t.text || ""));
      return { statut: "BLOCKED", lu,
        grund: bloque
          ? `la planche n a pas pu s ouvrir et l application l a dit : ${JSON.stringify((lu.toasts || []).map((t) => t.text))}`
          : "aucun onglet neuf en 15 s apres le clic au pointeur sur « 🖨 Fahrzeug-QR drucken », et aucun toast" };
    }
    await warten(1200);
    lu.planche = await planche.evaluate(() => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const et = [...document.querySelectorAll(".etikett")];
      return {
        titel: document.title,
        etiketten: et.length,
        namen: et.map((e) => nn((e.querySelector(".et-name") || {}).innerText)),
        untertitel: et.map((e) => nn((e.querySelector(".et-sub") || {}).innerText)),
        codes: et.map((e) => nn((e.querySelector(".et-code") || {}).innerText)),
        qr: et.map((e) => {
          const s = e.querySelector("svg");
          return s ? { ecl: s.getAttribute("data-ecl"), pfad: !!s.querySelector("path") } : null;
        }),
        druckknopf: !!document.querySelector("button"),
      };
    }).catch((e) => ({ fehler: String((e && e.message) || e).slice(0, 180) }));
    await planche.close().catch(() => {});
    await warten(600);

    const p = lu.planche || {};
    const eine = (p.etiketten || 0) === 1;
    const traegt = (p.namen || []).some((x) => x.includes(kennzeichen));
    const imTitel = String(p.titel || "").includes(kennzeichen);
    const qr = ((p.qr || [])[0] || {}).pfad === true;
    //  La VALEUR du QR (`?fz=<id>`) n est ecrite nulle part dans le DOM de la
    //  planche : `qrSvg` ne rend qu un chemin. On le DIT, au lieu de le
    //  chercher et de conclure a une absence.
    lu.qr_wert_im_dom = false;
    lu.qr_wert_erwartet = `/?fz=${encodeURIComponent(fahrzeug.id)}`;
    if (!eine || !traegt || !imTitel || !qr) return { statut: "FAIL", lu,
      grund: `la planche s est ouverte mais ne redit pas le vehicule : `
        + `${p.etiketten} etiquette(s), titre « ${p.titel} », noms ${JSON.stringify(p.namen)}, `
        + `QR ${qr ? "dessine" : "absent"} — attendu une etiquette « 🚗 ${kennzeichen} » et un titre « Fahrzeug-QR · ${kennzeichen} »` };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S114 · Übergabe-Protokolle › FAHRZEUG-ANFRAGEN DER MITARBEITER ›
  //  ✓ Beantworten.
  //
  //  La section n est RENDUE que s il existe une demande ouverte
  //  (ProtokollTab l.1140 : `offeneAnfragen.length > 0`). Le Fuhrpark ne peut
  //  que REPONDRE : la demande se pose du cote du Mitarbeiter
  //  (`fahrzeugAnfrageStellen`, sans aucune garde, App.jsx « 🙋 Fahrzeug
  //  anfragen »), et ce profil n en a AUCUNE porte. Quand rien n attend, le
  //  verdict est BLOCKED en nommant exactement la precondition qui manque et
  //  qui la fabrique.
  //
  //  UNE BOITE ANNULEE N ENVOIE RIEN (le Bord du document). On confirme donc
  //  DANS la boite, et on relit ensuite la liste : la demande doit en SORTIR.
  //
  //  ON NE REPOND QU A UNE DEMANDE DE CE LOT. `fahrzeugAnfrageErledigen`
  //  (repository.js l.980) pose `status: "erledigt"` et il n existe AUCUNE
  //  porte pour rouvrir une demande. Repondre a « la premiere demande ouverte
  //  trouvee a l ecran » consommait donc, sans retour, la demande d un
  //  Mitarbeiter de la campagne. La cible doit porter la marque des lots BE
  //  dans son motif (`VT2609-BE…`, ce que `fuhrpark-anfrage-ma` du lot 4
  //  ecrit) ; sans elle, l ancre rend BLOCKED en nommant la precondition.
  //
  //  LA REPONSE PART-ELLE VRAIMENT ? `Bestaetigen` n envoie que son etat
  //  React `freitext` : poser la valeur et cliquer dans le meme bloc
  //  synchrone envoyait une chaine VIDE, et la demande se fermait sans qu un
  //  mot soit dit au demandeur — le defaut meme que la maison avait repare.
  //  `frageAntworten` pose, attend, relit, puis confirme.
  //  CE QUI RESTE HORS D ATTEINTE, ET QUI EST DIT : le CONTENU de la reponse
  //  ne se relit sur AUCUN ecran de ce profil. Seules les demandes `offen`
  //  sont rendues (ProtokollTab l.1140) ; la reponse vit dans
  //  `details.antwort` de la ligne `fahrzeug_anfrage_erledigt` du Verlauf et
  //  dans la cloche du Mitarbeiter, deux endroits qu aucune vue du groupe
  //  FUHRPARK n ouvre. L ancre le consigne au lieu de faire croire qu elle
  //  l a verifie.
  // ----------------------------------------------------------
  "fuhrpark-anfrage-beantworten": async (page, o, g) => {
    const lu = { anker: "fuhrpark-anfrage-beantworten" };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "Übergabe-Protokolle", "fzprotokoll");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    const anfragen = (p) => p.evaluate(() => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /FAHRZEUG-ANFRAGEN|🙋/.test(nn((s.querySelector(".sec-h") || {}).innerText)));
      if (!sec) return { sektion: false, karten: [] };
      const kopf = nn((sec.querySelector(".sec-t") || {}).innerText);
      const m = /\((\d+)\)/.exec(kopf);
      return {
        sektion: true, kopf, anzahl: m ? Number(m[1]) : null,
        karten: [...sec.querySelectorAll(".kf-item")].map((it) => ({
          titel: nn((it.querySelector(".kf-item-t") || {}).innerText),
          grund: nn((it.querySelector(".kf-item-g") || {}).innerText),
          chips: [...it.querySelectorAll(".kf-chip")].map((c) => nn(c.innerText)),
          knopf: [...it.querySelectorAll("button")].some((b) => nn(b.innerText).includes("✓")),
        })),
      };
    });

    lu.vorher = await anfragen(page);
    if (!lu.vorher.sektion || !lu.vorher.karten.length) return { statut: "BLOCKED", lu,
      grund: "la section « 🙋 FAHRZEUG-ANFRAGEN DER MITARBEITER » n est pas rendue sur l ecran "
        + "« Übergabe-Protokolle » : ProtokollTab l.1140 ne la monte que si `fp.fahrzeugAnfragen` "
        + "porte au moins une demande `status: \"offen\"`, et le monde VT2609 n en seme aucune. "
        + "La demande se pose UNIQUEMENT du cote du Mitarbeiter (App.jsx « 🙋 Fahrzeug anfragen », "
        + "repository.js l.960 `fahrzeugAnfrageStellen`), ecran dont le profil fuhrpark n a aucune "
        + "porte. PRECONDITION A FABRIQUER PAR LE PUPITRE : jouer d abord l ancre "
        + "`fuhrpark-anfrage-ma` (lot fuhrpark-4) ou `mitarbeiter-fahrzeug` (lot mitarbeiter-4) "
        + "sous un profil Chrome mNN, puis rejouer cette ancre-ci" };

    //  LA CIBLE EST CHOISIE PAR SA MARQUE, JAMAIS PAR SA POSITION. Une
    //  demande du monde repondue ne se rouvre pas : le lot ne touche que ce
    //  qu il reconnait pour sien.
    lu.marke = MARKE;
    const eigene = lu.vorher.karten.filter((k) => String(k.grund || "").toUpperCase().includes(MARKE));
    lu.eigene_anfragen = eigene.length;
    lu.fremde_anfragen = lu.vorher.karten.length - eigene.length;
    if (!eigene.length) return { statut: "BLOCKED", lu,
      grund: `la section « 🙋 FAHRZEUG-ANFRAGEN DER MITARBEITER » porte ${lu.vorher.karten.length} demande(s) `
        + `ouverte(s), mais AUCUNE ne porte la marque « ${MARKE} » dans son motif : ce sont des demandes de `
        + "la campagne. `fahrzeugAnfrageErledigen` (repository.js l.980) pose `status: \"erledigt\"` et il "
        + "n existe aucune porte pour rouvrir une demande — y repondre la consommerait sans retour, et "
        + "sonnerait chez son auteur. Le profil fuhrpark n a par ailleurs AUCUNE porte pour en poser une "
        + "(App.jsx « 🙋 Fahrzeug anfragen », repository.js l.960 `fahrzeugAnfrageStellen`, ecran du "
        + "Mitarbeiter). PRECONDITION A FABRIQUER PAR LE PUPITRE : jouer d abord `fuhrpark-anfrage-ma` "
        + "(lot fuhrpark-4) ou `mitarbeiter-fahrzeug` (lot mitarbeiter-4) sous un profil Chrome mNN — "
        + "leur motif porte la marque — puis rejouer cette ancre-ci. "
        + `Motifs lus : ${JSON.stringify(lu.vorher.karten.map((k) => String(k.grund || "").slice(0, 60)))}` };

    const ziel = eigene[0];
    lu.ziel = ziel;
    if (!ziel.knopf) return { statut: "BLOCKED", lu,
      grund: `la demande « ${ziel.titel} » est rendue mais ne porte aucun bouton « ✓ Beantworten » actif` };

    const geklickt = await page.evaluate((marke) => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /FAHRZEUG-ANFRAGEN|🙋/.test(nn((s.querySelector(".sec-h") || {}).innerText)));
      if (!sec) return { ok: false, grund: "la section des Anfragen a disparu" };
      //  LE VERROU DE SURETE, REPETE DANS LA PAGE : on ne clique que sur une
      //  carte dont le motif porte la marque du lot.
      const it = [...sec.querySelectorAll(".kf-item")]
        .find((x) => nn((x.querySelector(".kf-item-g") || {}).innerText).toUpperCase().includes(marke));
      if (!it) return { ok: false, grund: `aucune carte dont le motif porte « ${marke} »` };
      const b = [...it.querySelectorAll("button")].find((x) => nn(x.innerText).includes("✓") && !x.disabled);
      if (!b) return { ok: false, grund: "la carte du lot n offre aucun « ✓ Beantworten » actif" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, titel: nn((it.querySelector(".kf-item-t") || {}).innerText),
        grund_der_karte: nn((it.querySelector(".kf-item-g") || {}).innerText).slice(0, 120) };
    }, MARKE);
    lu.geklickt = geklickt;
    if (!geklickt.ok) return { statut: "BLOCKED", lu, grund: geklickt.grund };

    const antwort = `VT2609-BE · Anfrage geprüft (${STEMPEL}). Ein Fahrzeug wird über die Zuordnung bereitgestellt.`;
    lu.antwort = antwort;
    lu.dialog = await frageAntworten(page, { text: antwort, anker: "fuhrpark-anfrage-beantworten" });
    if (!lu.dialog.da || lu.dialog.grund) return { statut: "BLOCKED", lu,
      grund: `la boite de reponse n a pas pu etre servie : ${lu.dialog.grund || "absente"}` };
    //  La boite doit NOMMER le demandeur, et le champ doit porter le texte au
    //  moment du clic : sans cela, `onOk(freitext)` partirait a vide.
    lu.boite_nennt_den_ma = String(lu.dialog.corps || "").includes(ziel.titel.replace(/^🙋\s*/, ""));
    lu.antwort_im_feld = lu.dialog.feld_traegt_den_text === true;
    lu.antwort_nicht_nachlesbar = "le CONTENU de la reponse ne se relit sur aucun ecran du profil fuhrpark "
      + "(seules les demandes `offen` sont rendues) : il vit dans `details.antwort` de la ligne "
      + "`fahrzeug_anfrage_erledigt` du Verlauf et dans la cloche du Mitarbeiter";
    if (!lu.antwort_im_feld) return { statut: "FAIL", lu,
      grund: `le champ de la boite ne portait pas la reponse au moment de la confirmation `
        + `(lu : « ${lu.dialog.feld_gelesen} ») : la demande se fermerait sans qu un mot soit dit au `
        + "demandeur, exactement le bord que la fiche d Abbildung nomme" };

    //  L EFFET : la demande passe a « erledigt » et SORT de la liste des
    //  ouvertes. On attend le fait, puis on recharge pour le faire redire au
    //  serveur.
    const fin = Date.now() + 45000;
    let nachher = lu.vorher;
    for (;;) {
      nachher = await anfragen(page);
      if (!nachher.sektion || nachher.karten.length < lu.vorher.karten.length) break;
      if (Date.now() > fin) break;
      await warten(900);
    }
    lu.nachher_sofort = nachher;
    lu.toasts = await toastsHolen(page).catch(() => []);
    lu.neu_geladen = await neuLaden(page);
    const nav2 = await zurAnsicht(page, o, "Übergabe-Protokolle", "fzprotokoll");
    lu.navigation_relecture = nav2;
    if (!nav2.ok) return { statut: "FAIL", lu, grund: `reponse envoyee mais l ecran n est pas atteint : ${nav2.grund}` };
    lu.nachher = await anfragen(page);
    const weg = !lu.nachher.sektion
      || !lu.nachher.karten.some((k) => k.titel === ziel.titel && k.grund === ziel.grund);
    if (!weg) return { statut: "FAIL", lu,
      grund: `la reponse est partie mais la demande « ${ziel.titel} » est TOUJOURS dans les ouvertes apres `
        + `rechargement (repository.js l.988 doit poser status:\"erledigt\")` };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S114 · Übergabe-Protokolle › ↩ Protokoll widerrufen.
  //
  //  Le retrait NE SUPPRIME PAS : il marque, avec motif obligatoire, et remet
  //  le vehicule dans la main d avant.
  //
  //  POURQUOI CETTE ANCRE NE REVOQUE RIEN, ET RESTE DANS LA TABLE.
  //   · UNE RECETTE NE RECONNAIT PAS SES PROPRES PIECES DANS CE TABLEAU.
  //     `ProtokollListe` (l.1096) rend neuf colonnes : Datum, Fahrzeug, Art,
  //     Mitarbeiter, km, Tank, Ort, Hinweis, Aktionen. Ni le Zustand, ni les
  //     Mängel, ni aucun champ libre n y paraissent : rien, dans une ligne,
  //     ne dit QUI l a posee. Le code d avant prenait « la premiere ligne de
  //     ce vehicule qui offre le bouton et n est pas deja revoquee » — donc,
  //     des qu un proces-verbal de la campagne existait, LUI. Et le retrait
  //     est sans retour : `if (p.widerrufen) return p;` est idempotent, et
  //     aucune porte ne deverrouille. Il reecrit en outre
  //     `fahrzeuge[].mitarbeiterId`, pousse une periode de Zuordnung, ecrit
  //     au Verlauf et sonne chez le Mitarbeiter dont le dossier change.
  //   · LE PROCES-VERBAL NE PEUT PAS NON PLUS ETRE FABRIQUE : le signer
  //     defait la Zuordnung du monde (voir l ancre S113 ci-dessus).
  //   · Le code d avant transportait par surcroit l index `i`, calcule sur le
  //     tableau COMPLET (les 60 derniers proces-verbaux de TOUS les
  //     vehicules), pour indexer ensuite la liste FILTREE sur un seul
  //     Kennzeichen : le clic tombait sur une autre ligne que celle mesuree.
  //
  //  CE QUI EST MESURE SANS RIEN ECRIRE : le tableau, ses lignes pour ce
  //  vehicule, les pastilles `.kf-chip.rot` deja posees avec leur `title`, et
  //  le fait que ce profil SE VOIE offrir « ↩ Widerrufen » — c est le bord de
  //  la fiche (« un role Kraftstoff NE VOIT PAS le bouton »), et il se lit
  //  sans cliquer.
  // ----------------------------------------------------------
  "fuhrpark-protokoll-widerrufen": async (page, o, g) => {
    const kennzeichen = kz("protokoll");
    const lu = { anker: "fuhrpark-protokoll-widerrufen", fahrzeug: kennzeichen, schreibt_nichts: true };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "Übergabe-Protokolle", "fzprotokoll");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    lu.tabelle = await protokollZeilen(page, kennzeichen);
    const zeilen = (lu.tabelle && lu.tabelle.zeilen) || [];
    lu.zeilen_dieses_fahrzeugs = zeilen.length;
    lu.zeilen_gesamt = (lu.tabelle && lu.tabelle.alle) || 0;
    lu.bietet_widerruf = zeilen.some((z) => z.bietet_widerruf);
    lu.schon_widerrufen = zeilen.filter((z) => z.widerrufen_chip)
      .map((z) => ({ chip: z.widerrufen_chip, titel: z.widerrufen_titel }));
    //  Aucune ligne ne porte de marque d auteur : on le MESURE au lieu de
    //  l affirmer, en cherchant la marque du lot dans le texte des lignes.
    lu.eine_zeile_traegt_die_marke = zeilen.some((z) => String(z.text).includes(MARKE));

    if (!lu.tabelle) return { statut: "BLOCKED", lu,
      grund: "le tableau « ÜBERGABE / RÜCKGABE — PROTOKOLLE » n est pas rendu : `ProtokollListe` l.1084 "
        + "ne le monte que s il existe au moins un proces-verbal" };

    return { statut: "BLOCKED", lu,
      grund: `le tableau est bien la (${lu.zeilen_gesamt} ligne(s), dont ${lu.zeilen_dieses_fahrzeugs} pour `
        + `${kennzeichen}) et ce profil ${lu.bietet_widerruf ? "SE VOIT offrir" : "ne se voit PAS offrir"} `
        + `« ↩ Widerrufen », mais CE LOT NE REVOQUE RIEN. Aucune des neuf colonnes de ProtokollListe `
        + `(Datum, Fahrzeug, Art, Mitarbeiter, km, Tank, Ort, Hinweis, Aktionen) ne porte de marque `
        + `d auteur : une recette ne peut pas distinguer a l ecran un proces-verbal qu elle aurait pose `
        + `d un proces-verbal de la campagne. Revoquer « le premier qui offre le bouton » detruirait une `
        + `piece du monde sans retour possible (repository.js l.1126 : « if (p.widerrufen) return p; », `
        + `aucune porte ne deverrouille), reecrirait « qui conduisait quoi » et sonnerait chez le `
        + `Mitarbeiter concerne. Et la precondition ne peut pas etre fabriquee : signer un proces-verbal `
        + `sur ${kennzeichen} fermerait la periode de Zuordnung du monde (voir `
        + `\`fuhrpark-protokoll-unterschreiben\`). PRECONDITION A FABRIQUER PAR LE PUPITRE : un vehicule `
        + `du lot, un conducteur a lui, un releve de compteur — puis S113 signe et cette ancre revoque `
        + `CE proces-verbal-la, reconnu par son compteur et par sa date. Rien n a ete ecrit par cette ancre.` };
  },

  // ----------------------------------------------------------
  //  S115 · Fahrzeugpostfach › 📎 Dokument hochladen.
  //
  //  L ecran dedie (`fzpostfach`), une categorie choisie a la main, la piece
  //  deposee, relue APRES rechargement. Le temoin porte le prefixe
  //  `vt2609-be-` : c est lui que les deux ancres suivantes ouvrent puis
  //  retirent, et jamais un document du monde.
  // ----------------------------------------------------------
  "fuhrpark-postfach-hochladen": async (page, o, g) => {
    const kennzeichen = kz("postfach");
    const lu = { anker: "fuhrpark-postfach-hochladen", fahrzeug: kennzeichen, datei: TEMOIN.postfach, art: "sonstiges" };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "Fahrzeugpostfach", "fzpostfach");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    lu.karte_vorher = await karteLesen(page, kennzeichen);
    const klick = await karteKnopf(page, kennzeichen, "📮");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    const fiche = await postfachAbwarten(page);
    lu.fiche_offen = fiche;
    if (!fiche) return { statut: "BLOCKED", lu, grund: "« 📮 Postfach öffnen » n a monte aucune fiche" };
    if (!fiche.hochladen_knopf) return { statut: "BLOCKED", lu,
      grund: "la fiche ne porte aucun bouton « 📎 Dokument hochladen »" };
    if (fiche.hochladen_knopf.aus) return { statut: "BLOCKED", lu,
      grund: `le bouton « ${fiche.hochladen_knopf.text} » est ferme : ce profil n a pas le droit d ecriture `
        + "sur le Fuhrpark (le module entier est alors enveloppe d un `<fieldset disabled>`)" };

    lu.art_gesetzt = await artSetzen(page, "sonstiges");
    if (!lu.art_gesetzt.ok) return { statut: "BLOCKED", lu, grund: lu.art_gesetzt.grund };
    const depot = await dateiHochladen(page, TEMOIN.postfach);
    lu.depot = depot;
    if (!depot.ok) { await postfachSchliessen(page); return { statut: "FAIL", lu, grund: depot.grund }; }
    lu.toasts = await toastsHolen(page).catch(() => []);
    await postfachSchliessen(page);

    lu.neu_geladen = await neuLaden(page);
    const nav2 = await zurAnsicht(page, o, "Fahrzeugpostfach", "fzpostfach");
    lu.navigation_relecture = nav2;
    if (!nav2.ok) return { statut: "FAIL", lu, grund: `piece deposee mais l ecran n est pas atteint : ${nav2.grund}` };
    lu.karte_nachher = await karteLesen(page, kennzeichen);
    const oeffnen = await karteKnopf(page, kennzeichen, "📮");
    if (!oeffnen.ok) return { statut: "FAIL", lu, grund: oeffnen.grund };
    const nach = await postfachAbwarten(page);
    lu.fiche_nachher = nach;
    const zeile = nach && (nach.dokumente || []).find((d) => d.titel.includes(TEMOIN.postfach));
    lu.zeile_nachher = zeile || null;
    await postfachSchliessen(page);

    if (!zeile) return { statut: "FAIL", lu,
      grund: `apres rechargement, le Fahrzeugpostfach de ${kennzeichen} ne porte pas « ${TEMOIN.postfach} » `
        + `(pieces lues : ${JSON.stringify(((nach || {}).dokumente || []).map((d) => d.titel))})` };
    //  La pastille de la carte compte les pieces : c est une MESURE, pas le
    //  verdict (§7.17, « le fait est la ligne, le compteur n est qu une mesure »).
    lu.chip_vorher = ((lu.karte_vorher || {}).chips || [])[0] || null;
    lu.chip_nachher = ((lu.karte_nachher || {}).chips || [])[0] || null;
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S115 · Fahrzeugpostfach › 👁 Öffnen.
  //
  //  Une pure LECTURE — et le n°406 a corrige que le role en lecture seule ne
  //  pouvait meme pas l ouvrir : la porte est un `LeseKnopf`, donc un
  //  `span[role=button]`, jamais un vrai bouton de formulaire. On vise donc
  //  `button, [role=button]`, et on MESURE la nature du noeud.
  //
  //  LA PREUVE EST L APERCU : `DateiVorschau` se pose sur `document.body`
  //  (portail, n°438) et porte le NOM du fichier dans son en-tete. On mesure
  //  aussi son rectangle : le voile d un modal a deja fini centre a -376
  //  (« un voile fixed se cadre sur un ancetre »).
  // ----------------------------------------------------------
  "fuhrpark-postfach-oeffnen": async (page, o, g) => {
    const kennzeichen = kz("postfach");
    const lu = { anker: "fuhrpark-postfach-oeffnen", fahrzeug: kennzeichen, datei: TEMOIN.postfach };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "Fahrzeugpostfach", "fzpostfach");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    const klick = await karteKnopf(page, kennzeichen, "📮");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    let fiche = await postfachAbwarten(page);
    lu.fiche = fiche;
    if (!fiche) return { statut: "BLOCKED", lu, grund: "aucune fiche de Fahrzeugpostfach ne s est montee" };

    //  Sa propre precondition : si le temoin n est pas la, on le depose. Une
    //  lecture a besoin de quelque chose a lire.
    if (!(fiche.dokumente || []).some((d) => d.titel.includes(TEMOIN.postfach))) {
      lu.vorbereitung = await dateiHochladen(page, TEMOIN.postfach);
      if (!lu.vorbereitung.ok) { await postfachSchliessen(page); return { statut: "BLOCKED", lu,
        grund: `aucune piece a ouvrir et le temoin n a pas pu etre depose : ${lu.vorbereitung.grund}` }; }
      fiche = await postfachLesen(page);
      lu.fiche = fiche;
    }

    lu.porte = await page.evaluate((name) => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const m = document.querySelector(".modal-bg .modal.ma-mat-sheet") || document.querySelector(".modal-bg .modal");
      if (!m) return { ok: false, grund: "la fiche s est refermee" };
      const it = [...m.querySelectorAll(".kf-item")].find((x) => (x.innerText || "").includes(name));
      if (!it) return { ok: false, grund: `aucune piece « ${name} » dans la fiche` };
      const b = [...it.querySelectorAll("button, [role=button]")].find((x) => nn(x.innerText).includes("👁"));
      if (!b) return { ok: false, grund: "la piece n offre aucun « 👁 Öffnen »",
        angeboten: [...it.querySelectorAll("button, [role=button]")].map((x) => nn(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { ok: true, text: nn(b.innerText), tag: b.tagName.toLowerCase(),
        rolle: b.getAttribute("role"), aus: !!b.disabled,
        rechteck: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
    }, TEMOIN.postfach);
    if (!lu.porte.ok) { await postfachSchliessen(page); return { statut: "BLOCKED", lu, grund: lu.porte.grund }; }

    //  L EFFET : l apercu monte. `getFile` est un aller-retour au magasin des
    //  fichiers : on attend le FAIT, pas une duree.
    const fin = Date.now() + 30000;
    let vorschau = null;
    for (;;) {
      vorschau = await page.evaluate(() => {
        const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const v = document.querySelector(".datei-vorschau");
        if (!v) return null;
        const r = v.getBoundingClientRect();
        return {
          titel: nn((v.querySelector(".datei-vorschau-h b") || {}).innerText),
          inhalt: nn((v.querySelector(".datei-vorschau-inhalt") || {}).innerText).slice(0, 220),
          bild: !!v.querySelector("img"),
          rahmen: !!v.querySelector("iframe"),
          rechteck: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) },
          im_bild: r.top < window.innerHeight && r.bottom > 0 && r.left < window.innerWidth && r.right > 0,
          fenster: [window.innerWidth, window.innerHeight],
        };
      });
      if (vorschau) break;
      if (Date.now() > fin) break;
      await warten(600);
    }
    lu.vorschau = vorschau;
    lu.toasts = await toastsHolen(page).catch(() => []);
    //  On referme l apercu, puis la fiche : l ecran est rendu comme on l a pris.
    await page.evaluate(() => {
      const v = document.querySelector(".datei-vorschau .m-x");
      if (v) v.click();
    });
    await warten(600);
    await postfachSchliessen(page);

    if (!vorschau) {
      const fehlt = (lu.toasts || []).find((t) => /nicht gefunden/i.test(t.text || ""));
      return { statut: fehlt ? "FAIL" : "FAIL", lu,
        grund: fehlt
          ? `« 👁 Öffnen » a rendu « ${fehlt.text} » : le binaire de la piece est introuvable au magasin des fichiers`
          : "« 👁 Öffnen » n a monte aucun apercu `.datei-vorschau` en 30 s, et aucun toast ne dit pourquoi" };
    }
    if (!String(vorschau.titel || "").includes(TEMOIN.postfach)) return { statut: "FAIL", lu,
      grund: `l apercu s est ouvert sur une AUTRE piece : son en-tete dit « ${vorschau.titel} », `
        + `attendu « ${TEMOIN.postfach} »` };
    if (!vorschau.im_bild) return { statut: "FAIL", lu,
      grund: `l apercu est monte HORS de la fenetre (${JSON.stringify(vorschau.rechteck)} dans `
        + `${JSON.stringify(vorschau.fenster)}) : personne ne peut le lire ni le refermer (famille du n°438)` };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S115 · Fahrzeugpostfach › 🗑 Dokument entfernen.
  //
  //  « unwiderruflich » : cette porte detruit le binaire pour de bon. Elle ne
  //  vise donc JAMAIS qu une piece que ce lot a lui-meme deposee (prefixe
  //  `vt2609-be-`). Si le temoin n est pas la, on le depose d abord : la
  //  precondition se fabrique a l ecran, et rien du monde n est efface.
  //
  //  MESURER L EFFET, JAMAIS LE CLIC : le geste passe par une boite ; on y
  //  confirme, puis on relit la liste APRES rechargement.
  // ----------------------------------------------------------
  "fuhrpark-postfach-loeschen": async (page, o, g) => {
    const kennzeichen = kz("postfach");
    const lu = { anker: "fuhrpark-postfach-loeschen", fahrzeug: kennzeichen, datei: TEMOIN.postfach };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "Fahrzeugpostfach", "fzpostfach");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    const klick = await karteKnopf(page, kennzeichen, "📮");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    let fiche = await postfachAbwarten(page);
    lu.fiche_vorher = fiche;
    if (!fiche) return { statut: "BLOCKED", lu, grund: "aucune fiche de Fahrzeugpostfach ne s est montee" };

    if (!(fiche.dokumente || []).some((d) => d.titel.includes(TEMOIN.postfach))) {
      lu.vorbereitung = await dateiHochladen(page, TEMOIN.postfach);
      if (!lu.vorbereitung.ok) { await postfachSchliessen(page); return { statut: "BLOCKED", lu,
        grund: `rien de ce lot a retirer, et le temoin n a pas pu etre depose : ${lu.vorbereitung.grund}` }; }
      fiche = await postfachLesen(page);
      lu.fiche_vorher = fiche;
    }
    lu.anzahl_vorher = (fiche.dokumente || []).length;

    //  LE VERROU DE SURETE : on ne clique la corbeille que sur une piece dont
    //  le titre porte le prefixe de ce lot.
    const geklickt = await page.evaluate(({ name, praefix }) => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const m = document.querySelector(".modal-bg .modal.ma-mat-sheet") || document.querySelector(".modal-bg .modal");
      if (!m) return { ok: false, grund: "la fiche s est refermee" };
      const it = [...m.querySelectorAll(".kf-item")].find((x) => (x.innerText || "").includes(name));
      if (!it) return { ok: false, grund: `aucune piece « ${name} »` };
      const titel = nn((it.querySelector(".kf-item-t") || {}).innerText);
      if (!titel.includes(praefix)) return { ok: false,
        grund: `refus de surete : « ${titel} » ne porte pas le prefixe « ${praefix} » de ce lot` };
      const b = [...it.querySelectorAll("button")].find((x) => nn(x.innerText).includes("🗑") && !x.disabled);
      if (!b) return { ok: false, grund: "la piece n offre aucune corbeille active" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, titel };
    }, { name: TEMOIN.postfach, praefix: PRAEFIX });
    lu.geklickt = geklickt;
    if (!geklickt.ok) { await postfachSchliessen(page); return { statut: "BLOCKED", lu, grund: geklickt.grund }; }

    //  LA BOITE EXIGE DESORMAIS UN MOTIF. `frageAntworten` y ecrit la
    //  signature du lot (marque, ancre, jour joue, empreinte du tour) : le
    //  retrait se reconnait ensuite pour SIEN dans le Verlauf.
    lu.dialog = await frageAntworten(page, { anker: "fuhrpark-postfach-loeschen" });
    lu.motiv = lu.dialog.motiv || null;
    lu.grund_feld_da = lu.dialog.champ_da === true;
    if (!lu.dialog.da || lu.dialog.grund) { await postfachSchliessen(page); return { statut: "BLOCKED", lu,
      grund: `la boite « Dokument wirklich aus dem Fahrzeugpostfach entfernen? » n a pas pu etre servie : `
        + `${lu.dialog.grund || "absente"}` }; }
    //  La boite doit NOMMER ce qu on perd (audit A2-30) : on le relit.
    lu.boite_nennt_die_datei = String(lu.dialog.corps || "").includes(TEMOIN.postfach);
    lu.boite_nennt_das_fahrzeug = String(lu.dialog.corps || "").includes(kennzeichen);

    const fin = Date.now() + 45000;
    let sofort = null;
    for (;;) {
      sofort = await postfachLesen(page);
      if (!sofort || !(sofort.dokumente || []).some((d) => d.titel.includes(TEMOIN.postfach))) break;
      if (Date.now() > fin) break;
      await warten(800);
    }
    lu.sofort = sofort;
    lu.toasts = await toastsHolen(page).catch(() => []);
    await postfachSchliessen(page);

    lu.neu_geladen = await neuLaden(page);
    const nav2 = await zurAnsicht(page, o, "Fahrzeugpostfach", "fzpostfach");
    lu.navigation_relecture = nav2;
    if (!nav2.ok) return { statut: "FAIL", lu, grund: `retrait pose mais l ecran n est pas atteint : ${nav2.grund}` };
    const oeffnen = await karteKnopf(page, kennzeichen, "📮");
    if (!oeffnen.ok) return { statut: "FAIL", lu, grund: oeffnen.grund };
    const nach = await postfachAbwarten(page);
    lu.fiche_nachher = nach;
    lu.anzahl_nachher = ((nach || {}).dokumente || []).length;
    const bleibt = ((nach || {}).dokumente || []).some((d) => d.titel.includes(TEMOIN.postfach));
    await postfachSchliessen(page);

    if (bleibt) return { statut: "FAIL", lu,
      grund: `la boite a ete confirmee mais « ${TEMOIN.postfach} » est TOUJOURS au Fahrzeugpostfach de `
        + `${kennzeichen} apres rechargement (pieces lues : `
        + `${JSON.stringify(((nach || {}).dokumente || []).map((d) => d.titel))})` };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S115 · ADAC › ✎ Bearbeiten.
  //
  //  Ce geste reutilise la porte de la fiche vehicule (`fp.speichern`), pas
  //  une porte dediee : la trace est donc « fahrzeug_geaendert ». Ce qui se
  //  relit a l ecran, c est la PASTILLE de la carte — « 🛟 ADAC · <nr> ·
  //  bis <date> » — et la classe de la carte, qui passe d orange a verte.
  //
  //  IDEMPOTENCE ET PREUVE. Un rejeu qui reecrirait exactement la meme valeur
  //  ne prouverait rien : l ecran dirait la meme chose avant et apres. On lit
  //  donc la pastille d abord et on pose l AUTRE des deux numeros temoins —
  //  le changement est ainsi toujours visible, et le lot ne derive jamais.
  //
  //  ET ON N ECRIT JAMAIS PAR-DESSUS UNE VALEUR TROUVEE. `fp.speichern`
  //  (repository.js l.145) recopie la fiche entiere : un numero ADAC pose par
  //  la campagne serait REMPLACE par le temoin du lot, et perdu — la forme
  //  exacte du portrait ecrase parce qu une lecture trop pressee avait conclu
  //  « il n y a rien ». L etat d avant est donc lu sur la carte (sa classe,
  //  `kf-item gruen` des que `f.adac` est vrai, et sa pastille « 🛟 ADAC · nr
  //  · bis date ») : si la carte porte deja un ADAC qui n est pas celui de ce
  //  lot, l ancre rend BLOCKED au lieu d ecrire. Le lot ne pose son temoin
  //  que sur une carte SANS ADAC, et ne fait ensuite qu alterner entre ses
  //  deux propres numeros.
  // ----------------------------------------------------------
  "fuhrpark-adac-bearbeiten": async (page, o, g) => {
    const kennzeichen = kz("adac");
    const lu = { anker: "fuhrpark-adac-bearbeiten", fahrzeug: kennzeichen };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "ADAC", "fzadac");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    lu.karte_vorher = await karteLesen(page, kennzeichen);
    if (!lu.karte_vorher) return { statut: "BLOCKED", lu,
      grund: `l ecran ADAC ne porte aucune carte pour ${kennzeichen}` };
    const vorher = (lu.karte_vorher.chips || []).join(" ");
    const NR_A = "ADAC-VT2609-BE-A";
    const NR_B = "ADAC-VT2609-BE-B";
    const PRAEFIX_NR = "ADAC-VT2609-BE-";
    //  L ETAT TROUVE, LU AVANT TOUTE ECRITURE. `AdacTab` l.1264 met la carte
    //  en `kf-item gruen` des que `f.adac` est vrai, et n ecrit la pastille
    //  verte « 🛟 ADAC … » que dans ce cas : la classe tranche, le libelle
    //  « kein ADAC » est traduit et contient lui aussi le mot « ADAC ».
    lu.adac_vorher_gesetzt = /(^|\s)gruen(\s|$)/.test(String(lu.karte_vorher.klassen || ""));
    lu.adac_chip_vorher = (lu.karte_vorher.chips || []).find((c) => c.includes("🛟")) || null;
    lu.adac_nummer_vorher = (/(ADAC-[A-Za-z0-9-]+)/.exec(lu.adac_chip_vorher || "") || [])[1] || null;
    lu.adac_gehoert_dem_lot = !!(lu.adac_nummer_vorher && lu.adac_nummer_vorher.startsWith(PRAEFIX_NR));
    if (lu.adac_vorher_gesetzt && !lu.adac_gehoert_dem_lot) return { statut: "BLOCKED", lu,
      grund: `l ADAC de ${kennzeichen} est DEJA renseigne par le monde `
        + `(pastille lue : « ${lu.adac_chip_vorher || "🛟 ADAC, sans numero"} »`
        + `${lu.adac_nummer_vorher ? ", numero « " + lu.adac_nummer_vorher + " »" : ""}) et ce numero ne `
        + `porte pas le prefixe « ${PRAEFIX_NR} » de ce lot. « Speichern » passe par `
        + "`fp.speichern({ ...f, ...edit })` (repository.js l.145), qui recopie la fiche entiere : poser "
        + "le temoin remplacerait cette valeur, sans qu aucune porte sache la rendre. PRECONDITION A "
        + "FABRIQUER PAR LE PUPITRE : un vehicule dont l ADAC n est pas renseigne, ou l accord explicite "
        + "de remplacer cette valeur-la. Rien n a ete ecrit par cette ancre." };
    //  Sur une carte SANS ADAC, le lot pose son premier temoin ; sur sa propre
    //  fiche, il alterne, pour que le changement se voie toujours.
    const nummer = vorher.includes(NR_A) ? NR_B : NR_A;
    const bis = vorher.includes(NR_A) ? "2028-12-31" : "2027-12-31";
    lu.soll = { nummer, bis, adac: true };

    const klick = await karteKnopf(page, kennzeichen, "✎");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    await warten(900);

    lu.formular = await page.evaluate(({ k, nummer, bis }) => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const it = [...document.querySelectorAll(".kf-liste .kf-item")].find((x) => (x.innerText || "").includes(k));
      if (!it) return { ok: false, grund: `la carte « ${k} » a disparu` };
      const form = it.querySelector(".fp-form");
      if (!form) return { ok: false, grund: "« ✎ Bearbeiten » n a ouvert aucun formulaire `.fp-form` sur la carte" };
      const setz = (el, w) => {
        const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        el.focus();
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const box = form.querySelector('input[type="checkbox"]');
      const datum = form.querySelector('input[type="date"]');
      //  Le champ du numero : le seul `input` du formulaire qui ne soit ni la
      //  case ni la date. On ne vise pas un libelle : il est traduit.
      const nr = [...form.querySelectorAll("input")].find((e) => e !== box && e !== datum);
      if (!box || !nr || !datum) return { ok: false,
        grund: `le formulaire n offre pas ses trois champs (case ${!!box}, numero ${!!nr}, validite ${!!datum})`,
        felder: [...form.querySelectorAll("input")].map((e) => e.type) };
      if (!box.checked) box.click();
      setz(nr, nummer);
      setz(datum, bis);
      const knopf = [...form.querySelectorAll("button.btn-prim")][0];
      if (!knopf) return { ok: false, grund: "le formulaire ne porte aucun bouton « Speichern »" };
      if (knopf.disabled) return { ok: false, grund: `le bouton « ${nn(knopf.innerText)} » est ferme` };
      return { ok: true, knopf: nn(knopf.innerText), kasten_an: true };
    }, { k: kennzeichen, nummer, bis });
    if (!lu.formular.ok) return { statut: "BLOCKED", lu, grund: lu.formular.grund };

    await warten(400);
    lu.gespeichert = await page.evaluate((k) => {
      const it = [...document.querySelectorAll(".kf-liste .kf-item")].find((x) => (x.innerText || "").includes(k));
      const b = it && [...it.querySelectorAll(".fp-form button.btn-prim")][0];
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, kennzeichen);
    if (!lu.gespeichert) return { statut: "BLOCKED", lu, grund: "le bouton « Speichern » du formulaire ADAC n a pas pu etre clique" };

    //  L EFFET : le formulaire se referme (`setEdit(null)`) et la pastille
    //  change. On attend le fait, puis on le fait redire par le serveur.
    const fin = Date.now() + 45000;
    for (;;) {
      const zu = await page.evaluate((k) => {
        const it = [...document.querySelectorAll(".kf-liste .kf-item")].find((x) => (x.innerText || "").includes(k));
        return it ? !it.querySelector(".fp-form") : false;
      }, kennzeichen);
      if (zu) break;
      if (Date.now() > fin) break;
      await warten(700);
    }
    lu.toasts = await toastsHolen(page).catch(() => []);
    lu.neu_geladen = await neuLaden(page);
    const nav2 = await zurAnsicht(page, o, "ADAC", "fzadac");
    lu.navigation_relecture = nav2;
    if (!nav2.ok) return { statut: "FAIL", lu, grund: `ADAC enregistre mais l ecran n est pas atteint : ${nav2.grund}` };
    lu.karte_nachher = await karteLesen(page, kennzeichen);
    const chips = ((lu.karte_nachher || {}).chips || []).join(" ");
    lu.chips_nachher = ((lu.karte_nachher || {}).chips || []);
    lu.karte_gruen = /(^|\s)gruen(\s|$)/.test(String((lu.karte_nachher || {}).klassen || ""));

    if (!chips.includes(nummer)) return { statut: "FAIL", lu,
      grund: `apres rechargement, la carte de ${kennzeichen} ne porte pas le numero pose « ${nummer} » `
        + `(pastilles lues : ${JSON.stringify(lu.chips_nachher)})` };
    //  La date est rendue BRUTE par AdacTab l.1269 (`f.adacBis`, sans
    //  formateur) : on cherche donc l ISO, ce que l ecran ecrit reellement.
    //  C est un defaut de forme, consigne au rapport, jamais « corrige » ici.
    lu.datum_roh_erwartet = bis;
    lu.datum_gelesen = chips.includes(bis);
    if (!lu.karte_gruen) return { statut: "FAIL", lu,
      grund: `le numero ADAC est relu mais la carte de ${kennzeichen} n est pas passee en vert `
        + `(classes : « ${(lu.karte_nachher || {}).klassen} ») : `
        + "AdacTab l.1264 attend la classe `kf-item gruen` des que `f.adac` est vrai" };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S116 · ADAC › 📮 ADAC-Ausweis hochladen.
  //
  //  La MEME fiche que le Fahrzeugpostfach, pre-reglee sur la categorie
  //  « adac » (AdacTab l.1294 : `artStart="adac"`). Les deux faits a prouver :
  //  ① le `<select>` de la fiche vaut « adac » a l ouverture, ② la carte
  //  deposee ressort avec sa pastille de categorie.
  // ----------------------------------------------------------
  "fuhrpark-adac-postfach": async (page, o, g) => {
    const kennzeichen = kz("adac");
    const lu = { anker: "fuhrpark-adac-postfach", fahrzeug: kennzeichen, datei: TEMOIN.adac };
    await toastsHorchen(page);
    const nav = await zurAnsicht(page, o, "ADAC", "fzadac");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };

    const klick = await karteKnopf(page, kennzeichen, "📮");
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
    const fiche = await postfachAbwarten(page);
    lu.fiche_offen = fiche;
    if (!fiche) return { statut: "BLOCKED", lu,
      grund: "« 📮 ADAC-Ausweis hochladen » n a monte aucune fiche `.modal-bg .modal.ma-mat-sheet`" };
    lu.art_vorgewaehlt = fiche.art_wert;
    lu.art_label = fiche.art_label;

    const depot = await dateiHochladen(page, TEMOIN.adac);
    lu.depot = depot;
    if (!depot.ok) { await postfachSchliessen(page); return { statut: "FAIL", lu, grund: depot.grund }; }
    lu.toasts = await toastsHolen(page).catch(() => []);
    await postfachSchliessen(page);

    lu.neu_geladen = await neuLaden(page);
    const nav2 = await zurAnsicht(page, o, "Fahrzeugpostfach", "fzpostfach");
    lu.navigation_relecture = nav2;
    if (!nav2.ok) return { statut: "FAIL", lu, grund: `piece deposee mais l ecran du Postfach n est pas atteint : ${nav2.grund}` };
    const oeffnen = await karteKnopf(page, kennzeichen, "📮");
    if (!oeffnen.ok) return { statut: "FAIL", lu, grund: oeffnen.grund };
    const nach = await postfachAbwarten(page);
    lu.fiche_nachher = nach;
    const zeile = nach && (nach.dokumente || []).find((d) => d.titel.includes(TEMOIN.adac));
    lu.zeile_nachher = zeile || null;
    await postfachSchliessen(page);

    if (!zeile) return { statut: "FAIL", lu,
      grund: `apres rechargement, le Fahrzeugpostfach de ${kennzeichen} ne porte pas « ${TEMOIN.adac} » `
        + `(pieces lues : ${JSON.stringify(((nach || {}).dokumente || []).map((d) => d.titel))})` };
    if (lu.art_vorgewaehlt !== "adac") return { statut: "FAIL", lu,
      grund: "la piece est deposee, mais la fiche ne s est PAS ouverte pre-reglee sur « adac » : "
        + `le selecteur de categorie portait « ${lu.art_vorgewaehlt} » (AdacTab l.1294 : artStart="adac")` };
    //  La pastille de categorie de la piece : « ADAC » traverse toutes les
    //  langues (c est un nom propre), le reste du libelle non.
    if (!/ADAC/i.test(String(zeile.art_chip || ""))) return { statut: "FAIL", lu,
      grund: `la piece est la, mais sa pastille de categorie dit « ${zeile.art_chip} » : `
        + "elle devrait porter « ADAC-Ausweis » (la categorie choisie a l ouverture)" };
    return { statut: "PASS", lu };
  },
};
