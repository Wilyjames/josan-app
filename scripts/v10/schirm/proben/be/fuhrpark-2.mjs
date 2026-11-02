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
//  24.09.2026 — ELLES SIGNENT DE NOUVEAU, SUR « BE-FP1 A » SEULEMENT, le
//  vehicule que le lot fuhrpark-1 fabrique, avec son conducteur et son
//  permis (voir « LE VEHICULE D ESSAI DU BLOC », plus bas) : les trois
//  preconditions que cette section nommait existent. Tout ce qui suit reste
//  vrai pour AB-VT 2608 et pour chaque vehicule du monde, et dit pourquoi
//  elles n y touchent toujours pas. Le lot pose aussi les deux semoirs du
//  rejeu sous m02 (table SAAT, en fin de fichier).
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
//   · RIEN sur AB-VT 2608 : les deux ancres du proces-verbal n y ecrivent plus.
//     Sur « BE-FP1 A » (24.09) : un proces-verbal signe par S113 puis revoque
//     par S114 (deux lignes au tableau, la voiture dans la main d avant), et,
//     quand le rejeu sous m02 se joue, une Übernahme et une Rückgabe des deux
//     semoirs ; le compteur de ce vehicule monte de 7 km par proces-verbal.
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

import { warten, schreibungenAbwarten, DATENSATZ } from "../_vt2609-kampagne.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";
// 24.09.2026 — le vehicule d essai, son conducteur et son permis (lot 1), et
// la fiche du proces-verbal (lot 4) : voir « LE VEHICULE D ESSAI DU BLOC ».
import { fahrerWaehlen, KZ_PRUEF, BASIS_FAHRZEUG, fahrzeugSichern, fuehrerscheinSichern } from "./fuhrpark-1.mjs";
import * as FP4 from "./fuhrpark-4.mjs";

// ------------------------------------------------------------
//  LE MONDE, LU DANS LE SOL — jamais recopie en dur.
// ------------------------------------------------------------
const fzVon = (id) => (DATENSATZ.fahrzeuge || []).find((f) => f.id === id) || {};

/** Les vehicules DU MONDE que ce lot ouvre, choisis pour que deux ancres ne
 *  se marchent jamais dessus. 24.09.2026 : les deux ancres du proces-verbal
 *  n y figurent plus — elles jouent sur « BE-FP1 A », le vehicule que le lot
 *  fuhrpark-1 fabrique (voir « LE VEHICULE D ESSAI DU BLOC », plus bas). */
const FZ = {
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
/** 24.09.2026 — LE MOTIF DE mitarbeiter-4 EST AUSSI UNE MARQUE DU BLOC. Sa
 *  demande (« 🙋 Fahrzeug anfragen », ancre mitarbeiter-fahrzeug, sous m01)
 *  porte `MOTIF(…)` = « VT2609 · bloc BE (recette d'écran, <jour>) : … »
 *  (mitarbeiter-4.mjs, const MOTIF) et jamais « VT2609-BE » : le tour 5
 *  voyait DEUX demandes du bloc (« 🙋 M01 Jonas Weber ») et les rendait pour
 *  des demandes de la campagne. Les deux formes sont reconnues ici, en
 *  capitales (la comparaison l etait deja). */
const BLOC_MOTIF = "VT2609 · BLOC BE (RECETTE D'ÉCRAN";
const traegtLotMarke = (text) => {
  const t = String(text || "").toUpperCase();
  return t.includes(MARKE) || t.includes(BLOC_MOTIF);
};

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
    // Audit lot 1 : le Fahrer est une JosanWahl (FuhrparkBereich.jsx l.819) ;
    // sa valeur (l id) n est pas dans le DOM, seul son libelle l est.
    const jw = sel ? null : it.querySelector(".kf-lt-form .jw-knopf");
    return {
      klassen: (innen || it).className,
      text: nn(it.innerText).slice(0, 320),
      titel: nn((it.querySelector(".kf-item-t") || {}).innerText),
      chips: [...it.querySelectorAll(".kf-chip")].map((c) => nn(c.innerText)),
      fahrer_select: sel ? { wert: sel.value, label: sel.selectedOptions[0] ? nn(sel.selectedOptions[0].textContent) : null }
        : jw ? { wert: null, label: nn((jw.querySelector(".jw-wert") || {}).innerText), art: "hauswahl" } : null,
      knoepfe: [...it.querySelectorAll("button, [role=button]")]
        .map((b) => ({ text: nn(b.innerText), aus: !!b.disabled, tag: b.tagName.toLowerCase() })),
      im_bild: r.width > 0 && r.height > 0,
    };
  `);
const karteLesen = (page, kennzeichen) => page.evaluate(FN_KARTE_LESEN, kennzeichen);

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
  // AUDIT DU 08.10.2026 (lot 1) : l Art est une JosanWahl (FuhrparkBereich.jsx
  // l.1058) ; sa valeur n est pas dans le DOM. Ses options suivent DOK_ARTEN
  // (l.962), que voici, et la valeur se retrouve par le libelle ALLEMAND.
  const DOK = [["uebergabeprotokoll", "Übergabeprotokoll (unterschrieben)"], ["fahrzeugschein", "Fahrzeugschein"],
    ["versicherung", "Versicherung"], ["tuev", "TÜV / HU-Bericht"], ["adac", "ADAC-Ausweis"],
    ["rechnung", "Rechnung / Werkstatt"], ["sonstiges", "Sonstiges"]];
  const jw = sel ? null : m.querySelector(".kf-lt-akt .jw-knopf");
  const jwText = jw ? nn((jw.querySelector(".jw-wert") || {}).innerText) : null;
  const r = m.getBoundingClientRect();
  return {
    titel: nn((m.querySelector(".modal-h") || {}).innerText),
    art_wert: sel ? sel.value : (jwText ? ((DOK.find(([, l]) => l === jwText) || [null])[0]) : null),
    art_label: sel && sel.selectedOptions[0] ? nn(sel.selectedOptions[0].textContent) : jwText,
    arten: sel ? [...sel.options].map((o) => o.value) : (jw ? DOK.map(([k]) => k) : []),
    art_form: sel ? "nativ" : (jw ? "hauswahl" : null),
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
//  Audit lot 1 : sur la JosanWahl, la categorie se pose par son RANG dans
//  DOK_ARTEN (FuhrparkBereich.jsx l.962), dans la fiche ouverte.
const DOK_ARTEN_REIHE = ["uebergabeprotokoll", "fahrzeugschein", "versicherung", "tuev", "adac", "rechnung", "sonstiges"];
async function artSetzen(page, wert) {
  const f = await postfachLesen(page);
  if (f && f.art_form === "hauswahl") {
    const rang = DOK_ARTEN_REIHE.indexOf(String(wert));
    if (rang < 0) return { ok: false, grund: `la categorie « ${wert} » n est pas offerte`, angeboten: DOK_ARTEN_REIHE };
    const r = await waehlen(page, null, { innerhalb: ".modal-bg .modal .kf-lt-akt", index: 0 }, rang, { marke: "fp-postfach-art" });
    return r.ok ? { ok: true, wert: String(wert), text: r.text, art: r.art } : { ok: false, grund: r.grund };
  }
  return artSetzenRoh(page, wert);
}

const artSetzenRoh = (page, wert) => page.evaluate((w) => {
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
  // 24.09.2026 — la section du tableau se trouve par son pictogramme 📝 ET son
  // tableau (ProtokollListe) : « ÜBERGABE / RÜCKGABE JE FAHRZEUG » porte le
  // meme pictogramme sans tableau, et le titre passe par tt(). Le titre reste
  // le repli.
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => nn((s.querySelector(".sec-n") || {}).innerText) === "📝" && s.querySelector("table"))
    || [...document.querySelectorAll("section.sec")]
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

//  24.09.2026 — LE PAD SE SIGNE DE NOUVEAU, et seulement sur « BE-FP1 A » :
//  par `unterschreiben` du lot fuhrpark-4 (appele par `protokollSchreiben`),
//  qui trace au pointeur apres avoir mesure le canvas face a la fenetre.

/** LE CONDUCTEUR DE LA FICHE. Sans lui, `(ma || maName)` est faux, la
 *  serrure du permis ne se monte pas et le bouton de l Übernahme reste ouvert
 *  sans motif (FahrzeugProtokollSheet l.124-133, l.182). 24.09.2026 : il est
 *  SOUMIS, et seulement sur « BE-FP1 A » avec le conducteur du lot 1
 *  (`pvSignieren`).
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

/** Referme la fiche du proces-verbal par sa croix : l etat React local part avec elle, rien n est signe. */
async function sheetSchliessen(page) {
  await page.evaluate(() => {
    const m = document.querySelector(".modal.ma-mat-sheet");
    const x = m && m.querySelector(".m-x");
    if (x) x.click();
  });
  await warten(700);
  return page.evaluate(() => !document.querySelector(".modal.ma-mat-sheet"));
}

//  CE QUI SIGNAIT EST PARTI LE 17.09, ET CE QUI SIGNE DEPUIS LE 24.09. Les deux
//  fonctions d alors (`rueckgabeSchreiben`, `protokollAnlegenAmSchirm`)
//  ecrivaient sur un vehicule du monde, par des libelles traduits, avec un
//  compteur invente : retirees, pas corrigees. Ce qui signe aujourd hui est
//  plus bas (`pvSignieren`) : un seul vehicule, celui du bloc, et les gestes
//  du lot 4.

// ============================================================
//  24.09.2026 — LE VEHICULE D ESSAI DU BLOC : « BE-FP1 A ».
//
//  LES DEUX ANCRES DU PROCES-VERBAL SIGNENT DE NOUVEAU, ET SEULEMENT LA.
//  L en-tete le disait (« PRECONDITION A FABRIQUER : un vehicule cree par ce
//  lot, un conducteur attribue a lui seul, et un premier releve de
//  compteur ») : le lot fuhrpark-1 fabrique ce vehicule (`fahrzeugSichern`,
//  plaque `KZ_PRUEF`), choisit son conducteur au jour du lauf
//  (`fahrerWaehlen` : aucun vehicule du monde, present ce jour-la — m02 au
//  07.10) et lui pose un permis (`fuehrerscheinSichern`). Ce lot EMPRUNTE ces
//  trois regles au lot 1 (une seule regle de choix, jamais recopiee) et
//  signe avec les gestes du lot 4 (`protokollSchreiben` : segment, champs
//  vises par leur type, signature au pointeur mesuree face a la fenetre,
//  bouton ferme jamais force, motif du refus relu sous le formulaire).
//
//  CE QUI NE CHANGE PAS : aucune voiture du monde n est touchee. `pvSignieren`
//  n ouvre que la carte « BE-FP1 A », refuse quand elle est dans la main d un
//  autre que le conducteur du lot, et la relecture exige la ligne de CE
//  vehicule, de CE conducteur, a CE compteur.
//
//  LE COMPTEUR DE DEPART, SEULE VALEUR DECLAREE. « BE-FP1 A » est une voiture
//  d essai que le bloc a creee : elle n a pas d odometre dans le monde, et
//  sa fiche n offre aucun champ de kilometrage. Tant qu elle ne porte aucun
//  proces-verbal VALIDE (le retrait de S114 en rend un invalide :
//  `letztesProtokoll`, logic.js l.999-1006), le premier se signe a
//  `PRUEFWAGEN_START_KM` ; ensuite, toujours le plancher LU sur la fiche plus
//  7. C est une decision du pupitre, dite comme telle : elle ne vaut QUE pour
//  ce vehicule, et aucune autre ancre ne la passe.
// ============================================================
const PRUEFWAGEN = KZ_PRUEF;
const PRUEFWAGEN_START_KM = 10000;
const PV_MARKE = `${MARKE}-FP2`;
const pvTag = (g) => (g && g.tag) || "2026-10-07";
const pvNotiz = (was, g) => `${PV_MARKE} ${STEMPEL} — ${was} (${pvTag(g)}) : Fahrzeug sauber, Warnweste vorhanden`;
const pvMaengel = () => `${PV_MARKE} ${STEMPEL} — keine neuen Schäden festgestellt`;
/** Le proces-verbal que S113 a signe dans CE processus (be-montieren joue
 *  toutes les ancres du profil sur une seule page) : S114 le revoque. Null
 *  quand S113 n a pas joue : S114 signe alors le sien d abord. */
let S113_PV = null;

/** La carte « BE-FP1 A » de l ecran « Auto ↔ Mitarbeiter » et son conducteur
 *  (la VALEUR du select, l identifiant, jamais le libelle traduit). */
async function pruefwagenLage(page, o) {
  const nav = await zurAnsicht(page, o, "Auto ↔ Mitarbeiter", "fzzuord");
  if (!nav.ok) return { ok: false, grund: nav.grund };
  let karte = null;
  for (let i = 0; i < 30 && !karte; i++) { karte = await karteLesen(page, PRUEFWAGEN); if (!karte) await warten(500); }
  if (!karte) return { ok: false, grund: `l ecran « Auto ↔ Mitarbeiter » ne porte aucune carte « ${PRUEFWAGEN} » 15 s apres l arrivee` };
  if (!karte.fahrer_select) return { ok: false, karte, grund: `la carte « ${PRUEFWAGEN} » ne porte pas le select « Aktueller Fahrer » : le conducteur n est pas lisible` };
  // Audit lot 1 : sur la JosanWahl, l id se retrouve par le NOM du libelle
  // (`fahrerOptionLabel`, fuhrpark/logic.js l.924 : « [⏳|⛔] <nom> — <motif> »,
  // ou le nom seul ; le rang 0 « — niemand … » dit personne), puis par le
  // monde (DATENSATZ.mitarbeiter). Un nom que le monde ne connait pas garde
  // son libelle et `fahrer_id` vaut « ? » : inconnu, jamais « personne ».
  let fahrerId = karte.fahrer_select.wert || null;
  if (karte.fahrer_select.art === "hauswahl") {
    const lab = String(karte.fahrer_select.label || "");
    const nom = lab.startsWith("—") ? "" : lab.replace(/^[⏳⛔]\s*/u, "").split(" — ")[0].trim();
    const ma = nom ? (DATENSATZ.mitarbeiter || []).find((m) => m.name === nom) : null;
    fahrerId = !nom ? null : (ma ? ma.id : "?");
  }
  return { ok: true, karte, fahrer_id: fahrerId, fahrer_label: karte.fahrer_select.label || null };
}

/** Ouvre la fiche du proces-verbal de « BE-FP1 A » (« 📝 » de SA carte), pose
 *  le conducteur du lot et signe `art` (a defaut, l art sur lequel la fiche
 *  s ouvre : `startArt`, FahrzeugProtokollSheet l.25). Rend ce que la fiche a
 *  dit ; referme la fiche sur tout chemin d echec. */
async function pvSignieren(page, o, g, { art = null, was }) {
  const FAHRER = fahrerWaehlen(g);
  if (!FAHRER.id) return { ok: false, gesperrt: true, grund: FAHRER.grund };
  const nav = await zurAnsicht(page, o, "Auto ↔ Mitarbeiter", "fzzuord");
  if (!nav.ok) return { ok: false, gesperrt: true, grund: nav.grund };
  const klick = await karteKnopf(page, PRUEFWAGEN, "📝");
  if (!klick.ok) return { ok: false, gesperrt: true, klick, grund: klick.grund };
  let sheet = null;
  for (let i = 0; i < 30 && !sheet; i++) { sheet = await FP4.sheetLesen(page); if (!sheet) await warten(400); }
  if (!sheet) return { ok: false, klick, grund: `« 📝 » de la carte « ${PRUEFWAGEN} » n a monte aucune fiche de proces-verbal en 12 s` };
  if (!String(sheet.titel || "").includes(PRUEFWAGEN)) {
    await sheetSchliessen(page);
    return { ok: false, sheet, grund: `la fiche ouverte porte « ${sheet.titel} », pas « ${PRUEFWAGEN} » : rien n est signe` };
  }
  const startArt = sheet.seg && sheet.seg[0] && sheet.seg[0].gewaehlt ? "uebernahme" : "rueckgabe";
  const ziel = art || startArt;
  const gesetzt = await sheetFahrerSetzen(page, FAHRER.name);
  if (!gesetzt.ok) { await sheetSchliessen(page); return { ok: false, gesperrt: true, startArt, grund: gesetzt.grund }; }
  await warten(900);
  const pv = await FP4.protokollSchreiben(page, { art: ziel, notiz: pvNotiz(was, g), kmPlus: 7,
    kmOhnePlancher: PRUEFWAGEN_START_KM, maengel: pvMaengel() });
  if (!pv.ok && (await FP4.sheetLesen(page))) await sheetSchliessen(page);
  return { ...pv, startArt, art: ziel, fahrer: { id: FAHRER.id, name: FAHRER.name } };
}

/** LA RELECTURE D UN PROCES-VERBAL, APRES RECHARGEMENT : la derniere ligne
 *  VALIDE de « BE-FP1 A » au tableau (le plus recent d abord, ProtokollListe
 *  l.1113) est de cet art, de ce conducteur, a ce compteur ; et la carte du
 *  vehicule nomme le conducteur apres une Übernahme, personne apres une
 *  Rückgabe. */
async function pvRelesen(page, o, { art, km, fahrer }) {
  const neu = await neuLaden(page);
  if (!neu.ok) return { ok: false, grund: neu.grund, schreibungen: neu.schreibungen };
  const nav = await zurAnsicht(page, o, "Übergabe-Protokolle", "fzprotokoll");
  if (!nav.ok) return { ok: false, grund: nav.grund };
  let zeile = null, tabelle = null;
  for (let i = 0; i < 40; i++) {
    tabelle = await protokollZeilen(page, PRUEFWAGEN);
    const eigene = ((tabelle && tabelle.zeilen) || []).filter((z) => z.zellen[1] === PRUEFWAGEN && !z.widerrufen_chip);
    zeile = eigene[0] || null;
    if (zeile && String(zeile.zellen[4]) === String(km)) break;
    await warten(1000);
  }
  const pfeil = art === "uebernahme" ? "➡" : "↩";
  const passt = !!zeile && String(zeile.zellen[2]).includes(pfeil) && zeile.zellen[3] === fahrer.name && String(zeile.zellen[4]) === String(km);
  const lage = await pruefwagenLage(page, o);
  const halterSoll = art === "uebernahme" ? fahrer.id : null;
  const halterPasst = lage.ok && (lage.fahrer_id || null) === halterSoll;
  return { ok: passt && halterPasst, schreibungen: neu.schreibungen, zeile, halter: lage.ok ? lage.fahrer_id : null,
    grund: !passt
      ? `apres rechargement, la derniere ligne valide de « ${PRUEFWAGEN} » n est pas celle signee (attendu ${pfeil} · ${fahrer.name} · ${km} km ; lu ${zeile ? zeile.zellen.slice(0, 5).join(" | ") : "aucune ligne"})`
      : !halterPasst ? `la ligne est au tableau, mais la carte « ${PRUEFWAGEN} » nomme « ${lage.fahrer_label || lage.grund || "personne"} » : attendu ${halterSoll ? fahrer.name : "personne"}` : undefined };
}

/** Clique « ↩ Widerrufen » dans la ligne VALIDE la plus recente de
 *  « BE-FP1 A » — et seulement si elle porte ce conducteur et ce compteur :
 *  la ligne est designee par la cellule Fahrzeug (egalite) et verifiee dans
 *  le MEME evaluate que le clic. */
const widerrufKlick = (page, { kennzeichen, maName, km }) => page.evaluate(({ kennzeichen, maName, km }) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => nn((s.querySelector(".sec-n") || {}).innerText) === "📝" && s.querySelector("table"));
  if (!sec) return { ok: false, grund: "le tableau des proces-verbaux n est pas rendu" };
  const tr = [...sec.querySelectorAll("table tbody tr")].find((x) => {
    const td = [...x.querySelectorAll("td")];
    return nn((td[1] || {}).innerText) === kennzeichen && !x.querySelector(".kf-chip.rot");
  });
  if (!tr) return { ok: false, grund: `aucune ligne valide de « ${kennzeichen} »` };
  const td = [...tr.querySelectorAll("td")].map((x) => nn(x.innerText));
  if (td[3] !== maName || td[4] !== String(km)) return { ok: false, zellen: td.slice(0, 5), grund: `la ligne valide la plus recente de « ${kennzeichen} » porte « ${td[3]} · ${td[4]} km », pas « ${maName} · ${km} km »` };
  const b = [...tr.querySelectorAll("button")].find((x) => nn(x.innerText).includes("↩") && !x.disabled);
  if (!b) return { ok: false, zellen: td.slice(0, 5), grund: "la ligne n offre aucun « ↩ Widerrufen » actif" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, zellen: td.slice(0, 5) };
}, { kennzeichen, maName, km });

/** La boite du retrait (`ProtokollListe#widerrufen`, FuhrparkBereich.jsx
 *  l.1097-1103) : LUE avant d etre servie. Son texte est
 *  « <Kennzeichen> · <maName> · <km> km » ; s il nomme autre chose, on
 *  ANNULE (rien ne part) et on le dit. */
async function widerrufBoxPruefen(page, { kennzeichen, maName, km }) {
  let box = null;
  for (let i = 0; i < 40 && !box; i++) {
    box = await page.evaluate(() => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".modal.frage-box");
      return b ? { text: nn((b.querySelector(".frage-t") || {}).innerText), ganz: nn(b.innerText).slice(0, 300) } : null;
    });
    if (!box) await warten(300);
  }
  if (!box) return { ok: false, grund: "« ↩ Widerrufen » a ete clique et aucune boite ne s est ouverte" };
  const soll = `${kennzeichen} · ${maName} · ${km} km`;
  if (!box.text.includes(soll) && !box.ganz.includes(soll)) {
    await page.evaluate(() => { const b = document.querySelector(".modal.frage-box .m-actions .btn-ghost"); if (b) b.click(); });
    return { ok: false, box, grund: `la boite du retrait nomme « ${box.text || box.ganz} », pas « ${soll} » : annulee, rien n est revoque` };
  }
  return { ok: true, box };
}

// ============================================================
//  LA TABLE DES GESTES
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S113 · Zuordnung / Übergabe-Protokolle › 📝 Übergabe / Rückgabe-Protokoll
  //  unterschreiben.
  //
  //  24.09.2026 — L ANCRE SIGNE, SUR LE VEHICULE D ESSAI DU BLOC. Jusqu ici
  //  elle ouvrait la fiche d AB-VT 2608 (attribue a m07 dans le monde), la
  //  mesurait et rendait BLOCKED « precondition a fabriquer : un vehicule
  //  cree par ce lot, un conducteur a lui seul, un premier releve ». Les
  //  trois existent : « BE-FP1 A » (lot 1, `fahrzeugSichern`), son conducteur
  //  (`fahrerWaehlen`, m02 au 07.10) et son permis (`fuehrerscheinSichern`),
  //  repris ici avant tout geste ; le premier releve est `PRUEFWAGEN_START_KM`
  //  (voir plus haut) tant que la voiture n a aucun proces-verbal valide.
  //
  //  LE GESTE : ouvrir la fiche par « 📝 » de SA carte (ZuordnungTab,
  //  FuhrparkBereich.jsx l.1350), y nommer le conducteur, signer l art sur
  //  lequel la fiche s ouvre (`startArt` : Übernahme si la voiture est
  //  libre, Rückgabe si elle est dans la main du conducteur). Une voiture
  //  dans la main d un AUTRE rend BLOCKED sans rien ouvrir.
  //  LA PREUVE : apres rechargement, la derniere ligne valide de
  //  « BE-FP1 A » au tableau est de cet art, de ce conducteur, a ce compteur,
  //  et la carte nomme le conducteur (Übernahme) ou personne (Rückgabe).
  //  CE QUI RESTE : un proces-verbal de plus sur « BE-FP1 A » ; S114, joue
  //  plus loin dans le meme lauf, le revoque et rend la voiture a la main
  //  d avant (`mitarbeiterIdVorher`, repository.js#protokollWiderrufen).
  // ----------------------------------------------------------
  "fuhrpark-protokoll-unterschreiben": async (page, o, g) => {
    const FAHRER = fahrerWaehlen(g);
    const lu = { anker: "fuhrpark-protokoll-unterschreiben", fahrzeug: PRUEFWAGEN, fahrer: FAHRER.name, stempel: STEMPEL };
    if (!FAHRER.id) return { statut: "BLOCKED", lu, grund: FAHRER.grund };
    await toastsHorchen(page);
    const fz = await fahrzeugSichern(page, o, g, PRUEFWAGEN, BASIS_FAHRZEUG(g));
    lu.fahrzeug_gesichert = { ok: fz.ok, schon: fz.schon };
    if (!fz.ok) return { statut: "BLOCKED", lu, grund: `vehicule d essai « ${PRUEFWAGEN} » absent (lot fuhrpark-1) : ${fz.grund}` };
    const fs = await fuehrerscheinSichern(page, o, g);
    lu.fuehrerschein = { ok: fs.ok, schon: fs.schon };
    if (!fs.ok) return { statut: "BLOCKED", lu, grund: `permis du conducteur ${FAHRER.name} (lot fuhrpark-1) : ${fs.grund}` };

    const lage = await pruefwagenLage(page, o);
    lu.vorher = lage.ok ? { fahrer_id: lage.fahrer_id, fahrer: lage.fahrer_label } : lage;
    if (!lage.ok) return { statut: "BLOCKED", lu, grund: lage.grund };
    if (lage.fahrer_id && lage.fahrer_id !== FAHRER.id) {
      return { statut: "BLOCKED", lu,
        grund: `« ${PRUEFWAGEN} » est dans la main de « ${lage.fahrer_label} », pas du conducteur du lot (${FAHRER.name}) : `
          + "signer une Übernahme la lui retirerait (protokollAnlegen n a pas de garde de detenteur de ce cote-la), "
          + "une Rückgabe fermerait sa periode. Ce lot ne defait pas une attribution qu il n a pas posee" };
    }

    const pv = await pvSignieren(page, o, g, { art: null, was: "S113 protokoll-unterschreiben" });
    lu.pv = { ok: pv.ok, startArt: pv.startArt, art: pv.art, km: pv.km, km_plancher: pv.km_plancher,
      km_depart_declare: pv.km_depart_declare, signatur: pv.signatur, klick: pv.klick, toasts: pv.toasts, fehler: pv.fehler };
    if (!pv.ok) {
      return { statut: pv.gesperrt ? "BLOCKED" : "FAIL", lu,
        grund: `${pv.art === "rueckgabe" ? "Rückgabe" : "Übernahme"} de « ${PRUEFWAGEN} » pour ${FAHRER.name} : ${pv.grund}` };
    }
    const relu = await pvRelesen(page, o, { art: pv.art, km: pv.km, fahrer: pv.fahrer });
    lu.relecture = relu;
    if (!relu.ok) return { statut: "FAIL", lu, grund: relu.grund };
    S113_PV = { art: pv.art, km: pv.km, fahrer: pv.fahrer };
    lu.laesst_im_monde = `un proces-verbal ${pv.art === "uebernahme" ? "➡ Übernahme" : "↩ Rückgabe"} de ${FAHRER.name} sur « ${PRUEFWAGEN} » `
      + `a ${pv.km} km ; fuhrpark-protokoll-widerrufen (S114) le revoque dans le meme lauf`;
    return { statut: "PASS", lu };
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
  //
  //  24.09.2026 — QUATRE DEMANDES QUI SE RESSEMBLENT MOT POUR MOT.
  //  L ancre rendait FAIL en disant « la demande est TOUJOURS dans les
  //  ouvertes », alors que l app avait bel et bien ferme la sienne : l entete
  //  passait de « (5) » a « (4) » et y restait apres rechargement, et le
  //  SELECT sur le monde montre la ligne fermee, reponse comprise. Ce n etait
  //  pas l app, c etait la relecture. Elle cherchait la cible par
  //  `titel === ziel.titel && grund === ziel.grund`, et `mitarbeiter-fahrzeug`
  //  (lot mitarbeiter-4) pose a CHAQUE tour une demande de plus sous « 🙋 M01
  //  Jonas Weber » avec le MEME motif. En repondre une en laissait deux — et
  //  la question « en reste-t-il une qui te ressemble ? » repondait oui pour
  //  toujours.
  //
  //  COMPARER LES LISTES NE SUFFIT PAS NON PLUS, ET C EST LE PIEGE DU PIEGE.
  //  Exiger que la suite lue au clic, PRIVEE DU RANG CLIQUE, soit le debut de
  //  la suite relue semble plus strict — mais si les cartes du rang clique
  //  jusqu au bout sont identiques, la liste INCHANGEE satisfait ce debut,
  //  puisque `avant[k+1] === avant[k]` partout apres le rang. Un ecran qui n a
  //  pas bouge passerait pour un succes. Pire : « quatre jumelles, rien ne se
  //  ferme » et « quatre jumelles, une se ferme et une jumelle arrive »
  //  donnent le MEME ecran avant et le MEME ecran apres. Aucune mesure fondee
  //  sur le seul CONTENU ne peut les separer.
  //
  //  L ECRAN NOMME DONC CE QU IL MONTRE. `FuhrparkBereich.jsx` pose
  //  `data-anfrage-id={a.id}` sur la carte (il ecrivait deja des `data-l` sur
  //  le tableau des permis) : une cle React ne s ecrit nulle part dans le
  //  document, un attribut si. L ancre releve l identifiant de la carte
  //  cliquee et la liste des identifiants ouverts a l instant du clic, puis
  //  exige apres rechargement que CELUI-LA ait disparu et que tous les autres
  //  soient encore la. Ce qu un autre poste ajoute pendant le tour est NOMME
  //  (`neue_anfragen_waehrend_des_laufs`), jamais avale.
  //
  //  ET SI LE PAQUET SERVI EST PLUS VIEUX QUE CET ATTRIBUT, on retombe sur la
  //  mesure par la liste, mais SOUS CONDITION : il faut qu au moins une carte,
  //  a partir du rang vise, DIFFERE de celle qu on va cliquer. Cette condition
  //  est tranchee AVANT le clic — repondre est sans retour — et son absence
  //  rend BLOCKED en nommant la precondition, jamais PASS.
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
          //  L IDENTITE DE LA DEMANDE, ECRITE PAR L APP SUR LA CARTE
          //  (`data-anfrage-id={a.id}`). C est la SEULE chose qui distingue
          //  deux demandes du meme homme portant le meme motif : tout le reste
          //  de la carte est identique au mot pres.
          id: it.getAttribute("data-anfrage-id") || null,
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
    lu.marke = [MARKE, BLOC_MOTIF];
    const eigene = lu.vorher.karten.filter((k) => traegtLotMarke(k.grund));
    lu.eigene_anfragen = eigene.length;
    lu.fremde_anfragen = lu.vorher.karten.length - eigene.length;
    if (!eigene.length) return { statut: "BLOCKED", lu,
      grund: `la section « 🙋 FAHRZEUG-ANFRAGEN DER MITARBEITER » porte ${lu.vorher.karten.length} demande(s) `
        + `ouverte(s), mais AUCUNE ne porte la marque « ${MARKE} » ni le motif « ${BLOC_MOTIF}… » : ce sont des demandes de `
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

    //  L EMPREINTE D UNE CARTE : tout ce que l ecran en dit, mot pour mot.
    const abdruck = (k) => [k.titel, k.grund, (k.chips || []).join(" ")].join(" ⁞ ");
    //  LA MESURE SERA-T-ELLE SEULEMENT DECIDABLE ? On le tranche AVANT de
    //  consommer quoi que ce soit : repondre est sans retour
    //  (`fahrzeugAnfrageErledigen` n a aucune porte pour rouvrir une demande).
    const zielRang = lu.vorher.karten.findIndex((k) => traegtLotMarke(k.grund));
    lu.ziel_rang = zielRang;
    lu.id_am_bildschirm = lu.vorher.karten.every((k) => !!k.id);
    //  A DEFAUT D IDENTIFIANT : il faut qu au moins une carte, a partir du
    //  rang vise, DIFFERE de celle qu on va cliquer. Sans cela, la liste
    //  INCHANGEE est elle aussi « la liste d avant privee de ce rang », et un
    //  ecran qui n a pas bouge se lirait comme un succes.
    const schwanz = lu.vorher.karten.slice(zielRang).map(abdruck);
    lu.karten_ab_dem_ziel_unterscheidbar = schwanz.some((s) => s !== schwanz[0]);
    if (!lu.id_am_bildschirm && !lu.karten_ab_dem_ziel_unterscheidbar) return { statut: "BLOCKED", lu,
      grund: `les ${schwanz.length} demande(s) ouverte(s) a partir du rang ${zielRang} sont IDENTIQUES a `
        + `l ecran (« ${schwanz[0]} ») et la carte ne porte pas son identifiant : le paquet servi est plus `
        + "vieux que `data-anfrage-id={a.id}` (FuhrparkBereich.jsx, section « 🙋 FAHRZEUG-ANFRAGEN DER "
        + "MITARBEITER »), et `key={a.id}` est une cle React qui ne s ecrit nulle part dans le document. "
        + "Repondre fermerait bien une demande, mais AUCUNE relecture ne pourrait dire LAQUELLE est "
        + "partie : rien ne serait prouve, et la liste inchangee passerait pour un succes. PRECONDITION A "
        + "FABRIQUER PAR LE PUPITRE : deployer le paquet qui porte `data-anfrage-id` sur la carte, puis "
        + "rejouer cette ancre-ci" };

    const geklickt = await page.evaluate(({ marke, motif }) => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /FAHRZEUG-ANFRAGEN|🙋/.test(nn((s.querySelector(".sec-h") || {}).innerText)));
      if (!sec) return { ok: false, grund: "la section des Anfragen a disparu" };
      //  L ETAT DE LA LISTE A L INSTANT DU CLIC — identifiants et empreintes.
      //  C est cette photo-la, et non celle d il y a quelques secondes, qui
      //  sert de reference a la relecture.
      const karten = [...sec.querySelectorAll(".kf-item")];
      const empreinte = (x) => [
        nn((x.querySelector(".kf-item-t") || {}).innerText),
        nn((x.querySelector(".kf-item-g") || {}).innerText),
        [...x.querySelectorAll(".kf-chip")].map((c) => nn(c.innerText)).join(" "),
      ].join(" ⁞ ");
      const ids = karten.map((x) => x.getAttribute("data-anfrage-id") || null);
      const liste = karten.map(empreinte);
      //  LE VERROU DE SURETE, REPETE DANS LA PAGE : on ne clique que sur une
      //  carte dont le motif porte la marque du lot.
      const rang = karten
        .findIndex((x) => { const g = nn((x.querySelector(".kf-item-g") || {}).innerText).toUpperCase(); return g.includes(marke) || g.includes(motif); });
      if (rang < 0) return { ok: false, ids, liste, grund: `aucune carte dont le motif porte « ${marke} » ou « ${motif}… »` };
      const it = karten[rang];
      const b = [...it.querySelectorAll("button")].find((x) => nn(x.innerText).includes("✓") && !x.disabled);
      if (!b) return { ok: false, ids, liste, rang, grund: "la carte du lot n offre aucun « ✓ Beantworten » actif" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, rang, ids, liste, id: ids[rang], abdruck: liste[rang],
        titel: nn((it.querySelector(".kf-item-t") || {}).innerText),
        grund_der_karte: nn((it.querySelector(".kf-item-g") || {}).innerText).slice(0, 120) };
    }, { marke: MARKE, motif: BLOC_MOTIF });
    lu.geklickt = geklickt;
    if (!geklickt.ok) return { statut: "BLOCKED", lu, grund: geklickt.grund };

    const antwort = `VT2609-BE · Anfrage geprüft (${STEMPEL}). Ein Fahrzeug wird über die Zuordnung bereitgestellt.`;
    lu.antwort = antwort;
    lu.dialog = await frageAntworten(page, { text: antwort, anker: "fuhrpark-anfrage-beantworten" });
    if (!lu.dialog.da || lu.dialog.grund) return { statut: "BLOCKED", lu,
      grund: `la boite de reponse n a pas pu etre servie : ${lu.dialog.grund || "absente"}` };
    //  La boite doit NOMMER le demandeur, et le champ doit porter le texte au
    //  moment du clic : sans cela, `onOk(freitext)` partirait a vide.
    //  Sur la carte REELLEMENT cliquee, jamais sur celle qu on avait reperee
    //  quelques secondes plus tot : une arrivee entre les deux lectures
    //  ferait mentir la comparaison.
    lu.boite_nennt_den_ma = String(lu.dialog.corps || "")
      .includes(String(geklickt.titel || "").replace(/^🙋\s*/, ""));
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
    //
    //  ON MESURE L IDENTITE, PAS LE CONTENU NI LE NOMBRE. Comparer titre et
    //  motif mentait (quatre « 🙋 M01 Jonas Weber » identiques au mot pres),
    //  compter ne disait pas LAQUELLE etait partie, et comparer les listes
    //  laissait passer une liste inchangee des que les cartes du rang clique
    //  jusqu au bout se ressemblaient.
    const idsBeimKlick = geklickt.ids || [];
    const listeBeimKlick = geklickt.liste || [];
    lu.liste_beim_klick = listeBeimKlick;
    lu.id_der_geklickten = geklickt.id || null;
    //  L identifiant est-il lisible sur TOUTE la liste ET sur la carte
    //  cliquee ? Sinon on retombe sur la liste, et seulement si elle est
    //  decidable a cet instant-la.
    const nachId = !!geklickt.id && idsBeimKlick.length > 0 && idsBeimKlick.every((x) => !!x);
    const erwartet = listeBeimKlick.filter((_, k) => k !== geklickt.rang);
    const schwanzBeimKlick = listeBeimKlick.slice(geklickt.rang);
    lu.unterscheidbar_beim_klick = schwanzBeimKlick.some((s) => s !== schwanzBeimKlick[0]);
    lu.mess_art = nachId ? "id" : (lu.unterscheidbar_beim_klick ? "liste" : "unentscheidbar");
    if (!nachId) lu.erwartet_nach_der_antwort = erwartet;

    /** La demande CLIQUEE a-t-elle quitte les ouvertes, elle et elle seule ?
     *  Par identifiant quand l ecran le porte : celui-la doit avoir disparu et
     *  tous les autres etre encore la. A defaut, par la liste : la suite lue
     *  au clic, privee du rang clique, doit etre le DEBUT de la suite relue —
     *  mesure qui n a de sens que si cette suite est decidable. Ce qu un autre
     *  poste a pose pendant le tour arrive en queue (`fahrzeugAnfrageStellen`
     *  pousse en fin de tableau, repository.js l.1047, et la section ne fait
     *  que filtrer sans retrier) : c est rendu dans `neue`, jamais avale. */
    const entfernt = (liste) => {
      const karten = liste.karten || [];
      if (nachId) {
        const jetzt = karten.map((k) => k.id);
        const ohneId = jetzt.filter((x) => !x).length;
        if (ohneId) return { ok: false, art: "id", ohne_id: ohneId };
        const da = new Set(jetzt);
        if (da.has(geklickt.id)) return { ok: false, art: "id", noch_offen: geklickt.id };
        const mit = idsBeimKlick.filter((x) => x !== geklickt.id && !da.has(x));
        if (mit.length) return { ok: false, art: "id", mit_verschwunden: mit };
        const vor = new Set(idsBeimKlick);
        return { ok: true, art: "id", neue: jetzt.filter((x) => !vor.has(x)) };
      }
      if (!lu.unterscheidbar_beim_klick) return { ok: false, art: "liste", unentscheidbar: true };
      const jetzt = karten.map(abdruck);
      if (jetzt.length < erwartet.length) return { ok: false, art: "liste", jetzt, zu_viele_weg: erwartet.length - jetzt.length };
      const bruch = erwartet.findIndex((s, k) => s !== jetzt[k]);
      if (bruch >= 0) return { ok: false, art: "liste", jetzt, bruch, erwartet_dort: erwartet[bruch], gelesen_dort: jetzt[bruch] };
      return { ok: true, art: "liste", jetzt, neue: jetzt.slice(erwartet.length) };
    };

    const fin = Date.now() + 60000;
    let nachher = lu.vorher;
    for (;;) {
      nachher = await anfragen(page);
      if (entfernt(nachher).ok) break;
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
    const weg = entfernt(lu.nachher);
    lu.weg = weg;
    if (weg.ok && weg.neue.length) lu.neue_anfragen_waehrend_des_laufs = weg.neue;
    if (!weg.ok) {
      const warum = weg.unentscheidbar
        ? "la carte ne porte pas `data-anfrage-id` et les demandes ouvertes a partir du rang clique sont "
          + `identiques au mot pres (« ${schwanzBeimKlick[0]} ») : l ecran ne PEUT pas dire laquelle est `
          + "partie, et une liste inchangee se lirait comme un succes"
        : weg.art === "id"
          ? (weg.noch_offen
            ? `la demande ${weg.noch_offen} est TOUJOURS parmi les ouvertes`
            : weg.mit_verschwunden
              ? `elle est partie, mais ${weg.mit_verschwunden.length} demande(s) qui n etaient pas visees `
                + `ont disparu avec elle : ${JSON.stringify(weg.mit_verschwunden)}`
              : `${weg.ohne_id} carte(s) relue(s) ne portent plus d identifiant`)
          : (weg.zu_viele_weg
            ? `${weg.zu_viele_weg} carte(s) de plus que la seule visee ont quitte la liste`
            : `au rang ${weg.bruch} l ecran redit « ${weg.gelesen_dort} » la ou la liste d avant, privee de `
              + `la carte visee, attendait « ${weg.erwartet_dort} »`);
      return { statut: "FAIL", lu,
        grund: `la reponse est partie mais l ecran ne redit pas que la demande du rang ${geklickt.rang} `
          + `(« ${geklickt.abdruck} ») a quitte les ouvertes apres rechargement : ${warum} `
          + "(repository.js l.1074 doit poser status:\"erledigt\")" };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S114 · Übergabe-Protokolle › ↩ Protokoll widerrufen.
  //
  //  Le retrait NE SUPPRIME PAS : il marque, avec motif obligatoire, et remet
  //  le vehicule dans la main d avant (`mitarbeiterIdVorher`).
  //
  //  24.09.2026 — L ANCRE REVOQUE, ET SEULEMENT UN PROCES-VERBAL DE CE LAUF.
  //  Elle ne revoquait rien : aucune colonne du tableau ne dit qui a pose une
  //  ligne, et un proces-verbal de la campagne ne se rend pas. Elle revoque
  //  desormais le proces-verbal que CE lauf vient de signer sur « BE-FP1 A » :
  //  celui de S113 quand S113 a joue dans le meme processus (`S113_PV`), sinon
  //  celui qu elle signe elle-meme d abord (meme geste que S113, meme
  //  relecture). La ligne est designee par sa plaque, son conducteur et son
  //  compteur, verifies dans le meme evaluate que le clic ; la boite est LUE
  //  avant d etre servie (« <plaque> · <conducteur> · <km> km ») et annulee si
  //  elle nomme autre chose ; le motif est la signature du lot.
  //  LA PREUVE, apres rechargement : la ligne porte la pastille
  //  `.kf-chip.rot` « widerrufen » dont le `title` porte ce motif, et la carte
  //  du vehicule est revenue a la main d avant (le conducteur du lot apres le
  //  retrait d une Rückgabe ; personne ou lui apres celui d une Übernahme —
  //  jamais un tiers).
  //  CE QUI RESTE : la ligne revoquee au tableau (« un statut ne disparait
  //  pas »), et la voiture dans l etat ou S113 l avait trouvee.
  // ----------------------------------------------------------
  "fuhrpark-protokoll-widerrufen": async (page, o, g) => {
    const FAHRER = fahrerWaehlen(g);
    const lu = { anker: "fuhrpark-protokoll-widerrufen", fahrzeug: PRUEFWAGEN, fahrer: FAHRER.name, stempel: STEMPEL };
    if (!FAHRER.id) return { statut: "BLOCKED", lu, grund: FAHRER.grund };
    await toastsHorchen(page);

    // 1. LE PROCES-VERBAL A REVOQUER : celui de S113 dans ce processus, sinon le sien.
    let ziel = S113_PV;
    lu.quelle = ziel ? "S113 de ce lauf" : "pose par cette ancre";
    if (!ziel) {
      const fz = await fahrzeugSichern(page, o, g, PRUEFWAGEN, BASIS_FAHRZEUG(g));
      if (!fz.ok) return { statut: "BLOCKED", lu, grund: `vehicule d essai « ${PRUEFWAGEN} » absent (lot fuhrpark-1) : ${fz.grund}` };
      const fs = await fuehrerscheinSichern(page, o, g);
      if (!fs.ok) return { statut: "BLOCKED", lu, grund: `permis du conducteur ${FAHRER.name} (lot fuhrpark-1) : ${fs.grund}` };
      const lage = await pruefwagenLage(page, o);
      lu.vorher = lage.ok ? { fahrer_id: lage.fahrer_id, fahrer: lage.fahrer_label } : lage;
      if (!lage.ok) return { statut: "BLOCKED", lu, grund: lage.grund };
      if (lage.fahrer_id && lage.fahrer_id !== FAHRER.id) {
        return { statut: "BLOCKED", lu,
          grund: `« ${PRUEFWAGEN} » est dans la main de « ${lage.fahrer_label} », pas du conducteur du lot : ce lot n y signe ni n y revoque rien` };
      }
      const pv = await pvSignieren(page, o, g, { art: null, was: "S114 widerrufen (precondition)" });
      lu.precondition = { ok: pv.ok, art: pv.art, km: pv.km, km_depart_declare: pv.km_depart_declare, toasts: pv.toasts, fehler: pv.fehler };
      if (!pv.ok) return { statut: pv.gesperrt ? "BLOCKED" : "FAIL", lu, grund: `precondition (proces-verbal a revoquer) : ${pv.grund}` };
      const relu = await pvRelesen(page, o, { art: pv.art, km: pv.km, fahrer: pv.fahrer });
      lu.precondition.relecture = relu;
      if (!relu.ok) return { statut: "FAIL", lu, grund: `precondition (proces-verbal a revoquer) : ${relu.grund}` };
      ziel = { art: pv.art, km: pv.km, fahrer: pv.fahrer };
    }
    lu.ziel = ziel;

    // 2. LE CLIC, DANS LA LIGNE DE CE PROCES-VERBAL.
    const nav = await zurAnsicht(page, o, "Übergabe-Protokolle", "fzprotokoll");
    lu.navigation = nav;
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };
    const vorher = await protokollZeilen(page, PRUEFWAGEN);
    lu.tabelle_vorher = vorher ? { kopf: vorher.kopf, alle: vorher.alle, zeilen: vorher.zeilen.length } : null;
    if (!vorher) return { statut: "FAIL", lu, grund: "le tableau des proces-verbaux n est pas rendu alors que ce lauf vient d en signer un" };
    const klick = await widerrufKlick(page, { kennzeichen: PRUEFWAGEN, maName: ziel.fahrer.name, km: ziel.km });
    lu.klick = klick;
    if (!klick.ok) return { statut: "FAIL", lu, grund: klick.grund };
    const box = await widerrufBoxPruefen(page, { kennzeichen: PRUEFWAGEN, maName: ziel.fahrer.name, km: ziel.km });
    lu.box = box;
    if (!box.ok) return { statut: "FAIL", lu, grund: box.grund };
    const motiv = lotGrund("fuhrpark-protokoll-widerrufen", pvTag(g));
    lu.dialog = await frageAntworten(page, { text: motiv, anker: "fuhrpark-protokoll-widerrufen" });
    if (!lu.dialog.da || lu.dialog.grund) return { statut: "FAIL", lu, grund: `la boite du retrait n a pas pu etre servie : ${lu.dialog.grund || "absente"}` };

    // 3. L EFFET, APRES RECHARGEMENT.
    await warten(1200);
    lu.toasts = await toastsHolen(page).catch(() => []);
    const neu = await neuLaden(page);
    lu.neu_geladen = neu;
    if (!neu.ok) return { statut: "FAIL", lu, grund: neu.grund };
    const nav2 = await zurAnsicht(page, o, "Übergabe-Protokolle", "fzprotokoll");
    if (!nav2.ok) return { statut: "FAIL", lu, grund: `retrait confirme mais l ecran n est pas atteint : ${nav2.grund}` };
    let zeile = null;
    for (let i = 0; i < 40 && !zeile; i++) {
      const t = await protokollZeilen(page, PRUEFWAGEN);
      zeile = ((t && t.zeilen) || []).find((z) => z.zellen[1] === PRUEFWAGEN && z.zellen[3] === ziel.fahrer.name
        && String(z.zellen[4]) === String(ziel.km) && z.widerrufen_chip && String(z.widerrufen_titel || "").includes(motiv)) || null;
      if (!zeile) await warten(1000);
    }
    lu.zeile_nachher = zeile;
    if (!zeile) {
      return { statut: "FAIL", lu,
        grund: `apres rechargement, aucune ligne « ${PRUEFWAGEN} · ${ziel.fahrer.name} · ${ziel.km} km » ne porte la pastille « widerrufen » `
          + `dont le motif est « ${motiv} »${(lu.toasts || []).length ? ` (toasts : ${JSON.stringify(lu.toasts.map((t) => t.text))})` : ""}` };
    }
    const lage = await pruefwagenLage(page, o);
    lu.nachher = lage.ok ? { fahrer_id: lage.fahrer_id, fahrer: lage.fahrer_label } : lage;
    const erlaubt = ziel.art === "rueckgabe" ? [FAHRER.id] : [null, FAHRER.id];
    if (!lage.ok || !erlaubt.includes(lage.fahrer_id || null)) {
      return { statut: "FAIL", lu,
        grund: `la ligne est revoquee, mais la carte « ${PRUEFWAGEN} » nomme « ${lage.fahrer_label || lage.grund || "personne"} » : `
          + `apres le retrait d une ${ziel.art === "rueckgabe" ? "Rückgabe, la voiture revient a " + FAHRER.name : "Übernahme, elle revient a personne ou au conducteur d avant"}` };
    }
    S113_PV = null;
    lu.laesst_im_monde = `la ligne revoquee au tableau (motif « ${motiv} ») ; « ${PRUEFWAGEN} » dans la main d avant le proces-verbal`;
    return { statut: "PASS", lu };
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

// ============================================================
//  24.09.2026 — LES DEUX SEMOIRS DU REJEU SOUS m02 (hors des 469).
//
//  fuhrpark-panne-melden-ma exige un vehicule attribue au salarie
//  (MaFahrzeugPanel : `fp.fahrzeuge.find(f => f.mitarbeiterId === me.id)`),
//  fuhrpark-qr-selfservice-ma un vehicule « BE- » qui porte un proces-verbal
//  (le plancher du compteur) et un permis `fahrbereit` pour le scanneur. Le
//  conducteur be-treiben joue, apres le profil fuhrpark (be-lauf.mjs,
//  UMSPIELER.fuhrpark) : `fp-pruefwagen-uebergabe` (le Fuhrpark remet
//  « BE-FP1 A » au conducteur du lot par une Übernahme signee), les deux
//  ancres sous m02, puis `fp-pruefwagen-rueckgabe` (le Fuhrpark reprend la
//  voiture par une Rückgabe signee). Entre les deux, aucun autre profil ne
//  joue : aucun ne voit m02 avec un vehicule.
//  Les deux relisent sans reposer : une voiture deja dans la main du
//  conducteur par une Übernahme n est pas resignee ; une voiture libre n est
//  pas « rendue ».
// ============================================================
export const SAAT = {
  "fp-pruefwagen-uebergabe": async (page, o, g) => {
    const FAHRER = fahrerWaehlen(g);
    const lu = { saat: "fp-pruefwagen-uebergabe", fahrzeug: PRUEFWAGEN, fahrer: FAHRER.name, stempel: STEMPEL };
    if (!FAHRER.id) return { statut: "BLOCKED", lu, grund: FAHRER.grund };
    await toastsHorchen(page);
    const fz = await fahrzeugSichern(page, o, g, PRUEFWAGEN, BASIS_FAHRZEUG(g));
    if (!fz.ok) return { statut: "BLOCKED", lu, grund: `vehicule d essai « ${PRUEFWAGEN} » absent (lot fuhrpark-1) : ${fz.grund}` };
    const fs = await fuehrerscheinSichern(page, o, g);
    if (!fs.ok) return { statut: "BLOCKED", lu, grund: `permis du conducteur ${FAHRER.name} (lot fuhrpark-1) : ${fs.grund}` };
    const lage = await pruefwagenLage(page, o);
    lu.vorher = lage.ok ? { fahrer_id: lage.fahrer_id, fahrer: lage.fahrer_label } : lage;
    if (!lage.ok) return { statut: "BLOCKED", lu, grund: lage.grund };
    if (lage.fahrer_id && lage.fahrer_id !== FAHRER.id) {
      return { statut: "BLOCKED", lu, grund: `« ${PRUEFWAGEN} » est dans la main de « ${lage.fahrer_label} » : le semoir ne la retire a personne` };
    }
    // Deja remise par une Übernahme (la fiche s ouvre sur la Rückgabe) : on relit, on ne resigne pas.
    if (lage.fahrer_id === FAHRER.id) {
      const nav = await zurAnsicht(page, o, "Auto ↔ Mitarbeiter", "fzzuord");
      const klick = nav.ok ? await karteKnopf(page, PRUEFWAGEN, "📝") : { ok: false, grund: nav.grund };
      let sheet = null;
      for (let i = 0; klick.ok && i < 30 && !sheet; i++) { sheet = await FP4.sheetLesen(page); if (!sheet) await warten(400); }
      const startRueckgabe = !!(sheet && sheet.seg && sheet.seg[1] && sheet.seg[1].gewaehlt);
      lu.fiche = sheet ? { titel: sheet.titel, km_plancher: sheet.km_plancher, start_rueckgabe: startRueckgabe } : { grund: klick.grund };
      if (sheet) await sheetSchliessen(page);
      if (startRueckgabe && String(sheet.km_plancher || "").includes("➡")) {
        return { statut: "PASS", lu: { ...lu, wiedergelesen: true,
          laesst_im_monde: `« ${PRUEFWAGEN} » dans la main de ${FAHRER.name} (proces-verbal deja signe) jusqu a fp-pruefwagen-rueckgabe` } };
      }
    }
    const pv = await pvSignieren(page, o, g, { art: "uebernahme", was: "Semoir fp-pruefwagen-uebergabe" });
    lu.pv = { ok: pv.ok, art: pv.art, km: pv.km, km_plancher: pv.km_plancher, km_depart_declare: pv.km_depart_declare, toasts: pv.toasts, fehler: pv.fehler };
    if (!pv.ok) return { statut: pv.gesperrt ? "BLOCKED" : "FAIL", lu, grund: `Übernahme de « ${PRUEFWAGEN} » pour ${FAHRER.name} : ${pv.grund}` };
    const relu = await pvRelesen(page, o, { art: "uebernahme", km: pv.km, fahrer: pv.fahrer });
    lu.relecture = relu;
    if (!relu.ok) return { statut: "FAIL", lu, grund: relu.grund };
    lu.laesst_im_monde = `« ${PRUEFWAGEN} » dans la main de ${FAHRER.name} (➡ Übernahme a ${pv.km} km) jusqu a fp-pruefwagen-rueckgabe`;
    return { statut: "PASS", lu };
  },

  "fp-pruefwagen-rueckgabe": async (page, o, g) => {
    const FAHRER = fahrerWaehlen(g);
    const lu = { saat: "fp-pruefwagen-rueckgabe", fahrzeug: PRUEFWAGEN, fahrer: FAHRER.name, stempel: STEMPEL };
    if (!FAHRER.id) return { statut: "BLOCKED", lu, grund: FAHRER.grund };
    await toastsHorchen(page);
    const lage = await pruefwagenLage(page, o);
    lu.vorher = lage.ok ? { fahrer_id: lage.fahrer_id, fahrer: lage.fahrer_label } : lage;
    if (!lage.ok) return { statut: "BLOCKED", lu, grund: lage.grund };
    if (!lage.fahrer_id) return { statut: "PASS", lu: { ...lu, rien_a_rendre: true, laesst_im_monde: `« ${PRUEFWAGEN} » libre` } };
    if (lage.fahrer_id !== FAHRER.id) {
      return { statut: "BLOCKED", lu, grund: `« ${PRUEFWAGEN} » est dans la main de « ${lage.fahrer_label} », pas du conducteur du lot : le semoir ne reprend que ce qu il a remis` };
    }
    const pv = await pvSignieren(page, o, g, { art: "rueckgabe", was: "Semoir fp-pruefwagen-rueckgabe" });
    lu.pv = { ok: pv.ok, art: pv.art, km: pv.km, km_plancher: pv.km_plancher, km_depart_declare: pv.km_depart_declare, toasts: pv.toasts, fehler: pv.fehler };
    if (!pv.ok) return { statut: pv.gesperrt ? "BLOCKED" : "FAIL", lu, grund: `Rückgabe de « ${PRUEFWAGEN} » par ${FAHRER.name} : ${pv.grund}` };
    const relu = await pvRelesen(page, o, { art: "rueckgabe", km: pv.km, fahrer: pv.fahrer });
    lu.relecture = relu;
    if (!relu.ok) return { statut: "FAIL", lu, grund: relu.grund };
    lu.laesst_im_monde = `« ${PRUEFWAGEN} » libre (↩ Rückgabe a ${pv.km} km) ; les proces-verbaux du tour restent au tableau`;
    return { statut: "PASS", lu };
  },
};
