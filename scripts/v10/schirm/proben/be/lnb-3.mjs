// ============================================================
//  BLOC BE · lnb · lot 3 — 5 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S170  lnb-rechnung-abgleich  Rechnung › Bestätigen & RE setzen / Ablehnen / Wiederherstellen
//   S170  lnb-rechnung-manuel-zeitraum-anr  Rechnung › Zuordnen manuell / par Leistungszeitraum / par A-Nummer / aufheben
//   S170  lnb-tankbeleg  Tankbelege › Zuordnen (manuell / Zeitraum / A-Nr), freigeben / verwerfen, löschen
//   S171  lnb-postfach-dokument  Baustellen-Postfach › Dokument hinzufügen (LN / Rechnung / Tankbeleg unifié)
//   S171  lnb-sakra-qualitaet  Leistungsnachweise › Sakra-Qualität (taux de rejet, lecture)
// ============================================================
//
//  DEUX ECRANS, ET LE SECOND EST LA CLEF DU PREMIER.
//
//  Quatre ancres sur cinq vivent dans « PLANUNG › Leistungsnachweise »
//  (LnManagementView.jsx), dont la barre `.plan-toolbar .seg2.wrap` porte dix
//  onglets DANS UN ORDRE FIXE, ecrit dans le JSX (l.956-971) :
//     0 Ohne LN (Zeitraum) · 1 Nach Tag · 2 Präsenz · 3 Rechnungen ·
//     4 Tankbelege · 5 Sakra-Kanal · 6 Sakra-Qualität · 7 Dateien ·
//     8 Verlauf · (9 Klassisch).
//  Leurs LIBELLES passent tous par `tt()` — donc traduits des que le poste
//  change de langue (`josan:anzeige`, Wortlaut n°208). Ce lot ne clique donc
//  JAMAIS un onglet par son mot : il clique le RANG, puis il verifie que
//  l ecran attendu est bien la par le SIGNE de sa section (`.sec-n`), qu aucune
//  langue ne traduit : 🎯/€/✕/✋/✓/○ pour les Rechnungen, ⛽/🛠 pour les
//  Tankbelege, ★ pour la Sakra-Qualität, 💾 pour les Dateien, ⟲ pour le Verlauf.
//  La cinquieme ancre vit dans « PLANUNG › Baustellen-Postfach »
//  (BaustellenPostfach.jsx), ou le panneau d ajout porte le signe ➕ et ses
//  quatre onglets commencent par ✅ / 🧾 / ⛽ / 📷.
//
//  LA CASSE SE PERD EN CHEMIN. Le lauf du 11.09 a relu, dans la section
//  ZUGEORDNET, « VT2609-B05 Darmstadt NR. RE-VT2609-9005 21000,00 € » : la
//  pastille `.wchip` est mise en CAPITALES par le CSS et `innerText` rend la
//  transformation. Tout ce lot compare donc en minuscules, et lit les montants
//  par `hatBetrag()` (espace insecable d `eur()`).
//
//  CE QUE LE MONDE PORTE AU MOMENT DU LAUF, ET CE QU IL NE FAUT PAS CASSER.
//  La campagne des quatorze jours est JOUEE JUSQU AU BOUT : les sept
//  Baustellen portent deja leur Rechnung, et l oracle relit ces montants. Une
//  recette qui rattache une facture ailleurs deplace de l argent que personne
//  ne lui a demande de deplacer. D ou les quatre regles de ce lot :
//   ① On ne pose JAMAIS un numero sur un chantier qui ne le portait pas deja,
//     sauf a le remettre ensuite dans l etat exact ou on l a trouve. Chaque
//     ancre photographie la section ZUGEORDNET AVANT, et rend dans `lu` ce qui
//     a ete defait puis refait (`wiederhergestellt`). La remise vit dans la
//     SORTIE de l ancre (`schluss`), pas au bout du chemin heureux : un FAIL
//     ou un BLOCKED remet la facture comme un PASS le fait.
//   ② Les trois modes de Zuordnung ne touchent qu UN chantier, le chantier de
//     travail, celui qui porte DEJA la facture jouee. Pour « A-Nummer », la
//     clef ne designe qu un chantier et l ecran l annonce avant le clic. Pour
//     « Leistungszeitraum », le lot BORNE Von/Bis a UN JOUR ou l ecran
//     n annonce qu UNE Baustelle, et il REFUSE de cliquer sinon : la
//     couverture d un mode ne vaut pas le deplacement de six factures.
//   ③ Un Tankbeleg du monde n est jamais deplace ni efface. Le lot FABRIQUE
//     le sien au Baustellen-Postfach (`tankbelegDirektAnlegen`), joue sur lui
//     les gestes de l ancre, et le retire ensuite par le 🗑 du dossier — le
//     seul geste d ecran qui defait les TROIS choses a la fois (Papierkorb du
//     Beleg, piece jointe detachee, Zuordnung coupee).
//   ④ Un Leistungsnachweis n est PAS depose. La porte existe et le droit est
//     la, mais `lnHochladen` fait un `setRec` COMPLET et `boxManuellZuordnen`
//     REECRIT la box du chantier ; et la seule porte de retour de l ecran
//     (« 🗑 LN entfernen », BaustellenPostfach.jsx l.864-886) efface les LN de
//     TOUS les jours du chantier. Un depot ne se defait donc pas : l ancre
//     `lnb-postfach-dokument` rend BLOCKED en nommant ce qui manque.
//
//  LE CLIC VISE LA FEUILLE, ET LE SIGNE DIT LEQUEL. Dans une carte
//  `.rg-card`, les trois boutons commencent par « ✓ », « ↔ » et « ✕ » ; dans
//  une carte refusee par « € » et « ↩ » ; sur une ligne ZUGEORDNET le retrait
//  est un `button.linkbtn.del`. Ce lot vise le bouton PAR SON SIGNE a
//  l interieur de SA carte, jamais par un texte cherche dans toute la page :
//  « ✕ Zuordnung aufheben » et « ✕ Vorschlag ablehnen » se ressemblent trop.
//
//  UNE QUESTION N EST PAS UN CLIC. `rechnungAufheben` et `tankbelegAufheben`
//  (hooks.js l.749 et l.863) posent la question de la maison AVANT d ecrire :
//  `frage()` rend une boite `.modal.frage-box` dont le bouton de confirmation
//  est `.m-actions button.btn-prim` (Bestaetigen.jsx l.140-150). Un geste qui
//  s arrete sur cette boite ne rend ni erreur ni compte. Chaque retrait de ce
//  lot confirme donc la boite PUIS relit la liste.
//
//  LA NOTE NE SURVIT PAS AU RETRAIT, LE MONTANT SI. `tankbelegAufheben`
//  (managementRepository.js l.880-888) EFFACE le rec de Zuordnung en entier, et
//  la note VIT sur ce rec (`tankbelegDateien`, management.js l.848 : `note: z ?
//  z.note : ""`). La carte « ohne Kasten » ne rend d ailleurs sa note que
//  `b.zugeordnet && b.note` (LnManagementView.jsx l.1315). Chercher la piece
//  d essai par sa note apres un « ✕ aufheben » ne pouvait donc QUE rendre FAIL.
//  Le lot identifie sa piece par son MONTANT — `0,07 €`, affiche assigne ou non
//  (l.1302 et l.1353) — et se sert de la note seulement comme PREUVE qu un mode
//  a ecrit (chaque mode pose la sienne). Le montant est verifie UNIQUE a
//  l arrivee : deux pieces a 0,07 € = un lauf precedent a laisse un debris, et
//  le lot le dit au lieu de deviner laquelle est la sienne.
//
//  TROIS PORTES DE LA FICHE NE SE JOUENT PAS, ET LE VERDICT LES NOMME :
//   ① `tankbelegZuordnungFreigeben` et ② `tankbelegZuordnungVerwerfen`
//     (managementRepository.js l.812-841) n ont AUCUN bouton : `grep` ne les
//     trouve que dans le magasin et dans un banc. Elles ne s appliquent qu a
//     une Zuordnung portant `automatisch: true` — et aucune porte de l app
//     n ecrit jamais ce drapeau (`tankbelegZuordnen` et
//     `tankbelegMehrfachZuordnen` posent un geste HUMAIN, qui vaut tout de
//     suite). La « proposition machine a liberer » decrite par la fiche n a
//     donc, aujourd hui, ni producteur ni ecran.
//   ③ « 🗑 Datei löschen » (`tankbelegDateiLoeschen`) est offert, LUI, mais il
//     rend la piece INJOIGNABLE : sans fichier elle quitte la liste du
//     LN-Management (`tankbelegDateien` filtre `b.dateiId`, management.js
//     l.828), et sans Zuordnung elle a deja quitte le dossier (logic.js
//     l.244-248). Le lot ne pourrait alors plus la retirer, et chaque rejeu
//     ajouterait un Beleg orphelin dans `state:fuelreq`. Il ne le joue donc pas
//     sur sa propre piece et l ancre rend BLOCKED en le disant. Le retrait
//     complet par le dossier appelle la MEME porte en deuxieme maillon
//     (BaustellenPostfach.jsx l.966-972) — mais lui laisse la maison propre.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE :
//   · RechnungAbgleich.jsx l.174-311 (le panneau 🎯 et ses trois modes),
//     l.324-347 (la carte Vorschlag et ses trois boutons), l.378-400 (la carte
//     refusee et « ↩ Wieder als Vorschlag »), l.403-422 (la file manuelle),
//     l.425-451 (la ligne ZUGEORDNET, sa pastille Nr., son montant, « RE ✓ »
//     ou « RE fehlt », et son « ✕ aufheben »), l.469-484 (le panneau de choix).
//   · ln/hooks.js l.816-944 (les sept portes Rechnung) et l.721-800 (les cinq
//     portes Tankbeleg) : qui pose une question, qui ecrit directement.
//   · ln/rechnung.js l.131-236 (les cinq classes d une Baustelle) : apres un
//     « aufheben », une Baustelle avec UN seul candidat valide redevient
//     « vorschlag » — avec DEUX candidats (le Nachtrag de B03) elle tombe en
//     « manuell ». Le lot le verifie au lieu de l esperer.
//   · LnManagementView.jsx l.1179-1364 (l onglet Tankbelege, ses deux
//     sections, la fiche de Zuordnung et ses trois modes).
//   · BaustellenPostfach.jsx l.62-64 (DARF_LN / DARF_RECH / DARF_TANK portent
//     « lnb » ; DARF_FOTO ne le porte pas), l.289-340 (les trois portes
//     d ajout), l.379-500 (le panneau ➕ et ses champs), l.943-990 (le 🗑 du
//     Tankbeleg et sa boite), l.1072-1166 (les deux sections qui RELISENT).
//   · Bestaetigen.jsx l.69-150 : `.modal.frage-box`, `.m-actions .btn-prim`.
//   · App.jsx l.2028-2032 : le selecteur de semaine est `.wp select`, ses
//     options portent `weekLabel()` = « KW NN · JJ.MM-JJ.MM.AA ».
// ============================================================
import { warten, hatBetrag, eur, baustelleName, DATENSATZ, schreibungenAbwarten, tagLabelsVon } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Tout ce que ce lot ecrit porte le prefixe
//  `BE-LNB3` et le jour du lauf : deux laufs de jours differents ne se
//  marchent pas dessus, et un rejeu du meme jour reconnait sa propre trace
//  au lieu d en fabriquer une seconde (REZEPTE §7.17).
// ------------------------------------------------------------
const PRAEFIX = "BE-LNB3";
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
const notiz = (g, was) => `${PRAEFIX} ${was} ${tagVon(g)}`;

/** LE MONTANT DE LA PIECE D ESSAI, ET POURQUOI IL N EST PAS NUL.
 *  Le montant est la SEULE marque d un Tankbeleg que l ecran rende toujours,
 *  rattache ou non (`Beleg {eur(b.belegBetrag)}`, LnManagementView.jsx l.1302 ;
 *  la ligne « pro Kasten » l.1353 ; la ligne du dossier, BaustellenPostfach.jsx
 *  l.1147). La note, elle, meurt avec la Zuordnung. 0,07 € est assez petit pour
 *  ne rien dire de faux sur la rentabilite d un chantier, et assez singulier
 *  pour ne se confondre avec aucun ticket du monde — et la piece repart de
 *  toute facon a la fin. Le motif de recherche exige une frontiere a gauche :
 *  sans elle, « 10,07 € » repondrait pour « 0,07 € ». */
const TB_BETRAG_FELD = "0,07";
const TB_BETRAG_MUSTER = "(^|[^0-9.,])0[.,]07\\s?€";
const istTestBeleg = (txt) => new RegExp(TB_BETRAG_MUSTER).test(norm(txt));

/** Les onglets du LN-Management, par leur RANG (le libelle est traduit) et
 *  par le SIGNE de la section qui prouve qu on y est arrive. */
const REITER = {
  zeitraum:  { i: 0, zeichen: "06", name: "Ohne LN (Zeitraum)" },
  nachTag:   { i: 1, zeichen: "07", name: "Nach Tag" },
  rechnung:  { i: 3, zeichen: "🎯", name: "Rechnungen" },
  tankbeleg: { i: 4, zeichen: "⛽", name: "Tankbelege" },
  qualitaet: { i: 6, zeichen: "★", name: "Sakra-Qualität" },
  dateien:   { i: 7, zeichen: "💾", name: "Dateien" },
  verlauf:   { i: 8, zeichen: "⟲", name: "Verlauf" },
};

/** Le monde joue : quelle Rechnung appartient a quelle Baustelle, et quelle
 *  Baustelle en porte PLUSIEURS (B03 et son Nachtrag) — celle-la ne redevient
 *  jamais un « Vorschlag » apres un retrait, elle tombe en file manuelle. */
const WELT_RECHNUNGEN = (DATENSATZ.rechnungen || []).map((r) => ({
  nr: String(r.nr), key: r.baustelle, titel: baustelleName(r.baustelle), betrag: r.betrag,
}));
const ANZAHL_RECHNUNGEN = WELT_RECHNUNGEN.reduce((m, r) => ({ ...m, [r.key]: (m[r.key] || 0) + 1 }), {});
const ANR_VON_BAUSTELLE = Object.fromEntries((DATENSATZ.baustellen || []).map((b) => [b.key, b.anr]));
/** Le titre d une Baustelle du monde n a qu UNE facture : candidat sur pour un
 *  aller-retour « aufheben → Vorschlag → bestätigen ». */
const EINDEUTIGE_TITEL = new Set(WELT_RECHNUNGEN.filter((r) => ANZAHL_RECHNUNGEN[r.key] === 1).map((r) => r.titel.toLowerCase()));

/** Une image minuscule, ECRITE ICI, jamais un fichier du depot. */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function pieceSchreiben(was) {
  const p = join(tmpdir(), `vt2609-belnb3-${was}-${Date.now()}.png`);
  writeFileSync(p, PNG_1PX);
  return p;
}

const norm = (t) => String(t || "").replace(/[\s  ]+/g, " ").trim();
const nl = (t) => norm(t).toLowerCase();

/** Relit `lire()` jusqu a ce que `passt()` reponde vrai, ou jusqu au cap.
 *  Doctrine B : une ecriture peut mettre plusieurs secondes a se relire ; on
 *  attend le FAIT, jamais une duree devinee (REZEPTE §7.7). */
async function abwarten(lire, passt, sekunden = 12, pas = 500) {
  const t0 = Date.now();
  let dernier = null;
  for (;;) {
    try { dernier = await lire(); } catch (e) { dernier = { fehler: String((e && e.message) || e).slice(0, 160) }; }
    if (passt(dernier)) return { ok: true, wert: dernier, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert: dernier, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

// ============================================================
//  1. LA BOITE DE LA MAISON (frage) — mesurer l EFFET, jamais le clic
// ============================================================

/** Ce que la boite `.modal.frage-box` dit en ce moment (null : aucune boite). */
const frageLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ok = m.querySelector(".m-actions button.btn-prim");
  return {
    titel: n((m.querySelector(".modal-h b") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 240),
    okText: ok ? n(ok.innerText) : null,
    okAus: ok ? !!ok.disabled : true,
  };
});

/** Confirme la boite par son bouton primaire (jamais par son libelle, qui est
 *  traduit). Rend ce que la boite disait — la preuve que la question a bien ete
 *  posee, et laquelle. */
async function frageBestaetigen(page, sekunden = 10) {
  const w = await abwarten(() => frageLesen(page), (f) => !!f && !f.okAus, sekunden, 300);
  if (!w.ok) {
    return { ok: false, frage: w.wert || null,
      grund: w.wert ? `la boite « ${w.wert.titel} » garde son bouton de confirmation ferme`
        : "aucune boite « .modal.frage-box » ne s est ouverte apres le clic" };
  }
  await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions button.btn-prim");
    if (b && !b.disabled) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
  });
  const zu = await abwarten(() => frageLesen(page), (f) => !f, 10, 300);
  return { ok: true, frage: w.wert, geschlossen: zu.ok };
}

// ============================================================
//  2. ATTEINDRE L ECRAN, L ONGLET, LA SEMAINE
// ============================================================

/** La barre d onglets du LN-Management est-elle rendue ? (dix boutons au
 *  moins huit : le Wochenplan a lui aussi une `.plan-toolbar`, mais pas cette
 *  barre-la.) */
const lnDa = (page) => page.evaluate(() =>
  document.querySelectorAll(".plan-toolbar .seg2.wrap button").length >= 8);

async function zumLnManagement(page, o) {
  if (await lnDa(page)) return { ok: true, wie: "deja a l ecran" };
  const nav = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
  if (!nav.ok) return { ok: false, grund: `ecran « Leistungsnachweise » inatteignable : ${nav.grund}` };
  const w = await abwarten(() => lnDa(page), (x) => x === true, 20);
  if (!w.ok) return { ok: false, grund: "l entree « Leistungsnachweise » est active mais la barre « .plan-toolbar .seg2.wrap » (les dix onglets du LN-Management) ne se rend pas" };
  return { ok: true, wie: `menu PLANUNG (${nav.aktiv})` };
}

const zeichenDa = (page, zeichen) => page.evaluate((z) =>
  [...document.querySelectorAll("section.sec .sec-n")]
    .some((s) => String(s.innerText || "").replace(/\s+/g, " ").trim() === z), zeichen);

/** Ouvre l onglet par son RANG, et ne rend vrai que si la SECTION attendue est
 *  la. Un onglet clique n est pas un onglet ouvert. */
async function reiter(page, cle) {
  const r = REITER[cle];
  if (await zeichenDa(page, r.zeichen)) {
    const actif = await page.evaluate((i) => {
      const bs = [...document.querySelectorAll(".plan-toolbar .seg2.wrap button")];
      return bs[i] ? bs[i].classList.contains("on") : null;
    }, r.i);
    if (actif) return { ok: true, wie: "deja ouvert", name: r.name };
  }
  const k = await page.evaluate((i) => {
    const bs = [...document.querySelectorAll(".plan-toolbar .seg2.wrap button")];
    const b = bs[i];
    if (!b) return { ok: false, anzahl: bs.length, texte: bs.map((x) => String(x.innerText || "").replace(/\s+/g, " ").trim()) };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, anzahl: bs.length, text: String(b.innerText || "").replace(/\s+/g, " ").trim() };
  }, r.i);
  if (!k.ok) {
    return { ok: false, grund: `la barre du LN-Management ne porte pas de ${r.i + 1}e onglet (attendu « ${r.name} ») : ${k.anzahl} boutons, ${JSON.stringify(k.texte || []).slice(0, 200)}` };
  }
  const w = await abwarten(() => zeichenDa(page, r.zeichen), (x) => x === true, 15);
  if (!w.ok) return { ok: false, grund: `l onglet n° ${r.i + 1} (« ${k.text} », attendu « ${r.name} ») a ete clique, mais aucune section « ${r.zeichen} » ne se rend 15 s apres` };
  return { ok: true, wie: `onglet n° ${r.i + 1} « ${k.text} »`, name: r.name };
}

/** Le selecteur de semaine, tel que l ecran le rend. */
const wochenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sel = document.querySelector(".wp select");
  if (!sel) return { da: false };
  return { da: true, gewaehlt: sel.selectedIndex,
    aktuell: n((sel.options[sel.selectedIndex] || {}).text),
    optionen: [...sel.options].map((op, i) => ({ i, wert: op.value, text: n(op.text) })) };
});

/** « KW 41 · 05.10-11.10.26 » couvre-t-il ce jour-la ? Le libelle est lu
 *  (weekLabel, lib/dates.js l.42-44), jamais devine. */
function wocheDeckt(text, tagISO) {
  const m = String(text || "").match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
  if (!m) return null;
  const [, jd, jm, ed, em, ey] = m;
  const endeJahr = 2000 + Number(ey);
  const startJahr = Number(jm) > Number(em) ? endeJahr - 1 : endeJahr;
  const debut = new Date(startJahr, Number(jm) - 1, Number(jd), 0, 0, 0);
  const fin = new Date(endeJahr, Number(em) - 1, Number(ed), 23, 59, 59);
  const cible = new Date(String(tagISO) + "T12:00:00");
  return cible >= debut && cible <= fin;
}

/** Amene l ecran sur la semaine qui couvre `tagISO`. Le `<select>` est vise par
 *  sa CLASSE (`.wp select`) : son `aria-label` passe par `tt()`. */
async function wocheWaehlen(page, tagISO) {
  const av = await wochenLesen(page);
  if (!av.da) return { ok: false, grund: "le selecteur de semaine « .wp select » est absent de l ecran" };
  if (wocheDeckt(av.aktuell, tagISO)) return { ok: true, woche: av.aktuell, wie: "deja affichee" };
  const ziel = av.optionen.find((op) => wocheDeckt(op.text, tagISO));
  if (!ziel) {
    return { ok: false, grund: `aucune option du selecteur ne couvre le ${tagISO} (${av.optionen.length} semaines, de « ${(av.optionen[0] || {}).text} » a « ${(av.optionen[av.optionen.length - 1] || {}).text} »)` };
  }
  await page.evaluate((v) => {
    const sel = document.querySelector(".wp select");
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(sel, v);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, ziel.wert);
  const w = await abwarten(() => wochenLesen(page), (x) => x && x.da && wocheDeckt(x.aktuell, tagISO), 15);
  if (!w.ok) return { ok: false, grund: `le selecteur n a pas pris la semaine « ${ziel.text} » (il affiche « ${w.wert && w.wert.aktuell} »)` };
  return { ok: true, woche: w.wert.aktuell, wie: `selecteur, option ${ziel.i}` };
}

// ============================================================
//  2 bis. LE VERLAUF — LA MARQUE QUE SEUL LE GESTE POSE
//
//  Relire « le chantier porte la facture N » apres avoir clique n a aucune
//  valeur quand c est justement ce qui a servi a CHOISIR la cible : la
//  premiere lecture repond oui, avant meme qu une ecriture ait pu partir. Les
//  trois modes de Zuordnung ecrivent en revanche, chacun, une ligne au
//  journal de la maison — `rechnung_manuell_zugeordnet`,
//  `rechnung_anr_zugeordnet`, `rechnung_zeitraum_zugeordnet`
//  (rechnungRepository.js l.95 et l.123, VERLAUF_LABEL management.js
//  l.889-896) — et le hook rafraichit la liste juste apres (hooks.js, chaque
//  porte finit par `verlaufQ.refetch()`).
//
//  CE QUI SE COMPARE, ET CE QUI NE SE COMPARE PAS. Le LIBELLE de la ligne
//  passe par `tt()` : il est traduit, on ne le lit pas. Ce qui se compare est
//  le NOMBRE de lignes et le texte de la premiere — qui porte l acteur et
//  l horodatage a la seconde (`v.akteur · toLocaleString`,
//  LnManagementView.jsx l.1138). Une ligne de plus, ou une premiere ligne
//  differente : une ecriture a eu lieu pendant le geste. Rien de tout cela ne
//  peut etre vrai AVANT le clic.
// ============================================================

const verlaufLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⟲");
  if (!sec) return null;
  const zeilen = [...sec.querySelectorAll(".ln-verlauf .ln-vrow")].map((x) => n(x.innerText).slice(0, 200));
  return { anzahl: zeilen.length, oben: zeilen.slice(0, 5) };
});

/** L etat du journal AVANT un geste (l onglet ⟲ reste ouvert a la sortie). */
async function verlaufFoto(page) {
  const r = await reiter(page, "verlauf");
  if (!r.ok) return { ok: false, grund: `onglet ⟲ Verlauf : ${r.grund}` };
  const w = await abwarten(() => verlaufLesen(page), (x) => !!x, 15);
  if (!w.ok || !w.wert) return { ok: false, grund: "l onglet ⟲ Verlauf est ouvert mais sa section ne rend aucune liste" };
  return { ok: true, anzahl: w.wert.anzahl, oben: w.wert.oben };
}

/** Le journal a-t-il gagne une ligne depuis `vorher` ? Rend aussi la photo
 *  nouvelle, qui sert de reference au geste suivant. */
async function verlaufNeu(page, vorher, sekunden = 25) {
  const r = await reiter(page, "verlauf");
  if (!r.ok) return { ok: false, grund: `onglet ⟲ Verlauf : ${r.grund}` };
  const w = await abwarten(() => verlaufLesen(page),
    (x) => !!x && (x.anzahl > vorher.anzahl || String((x.oben || [])[0] || "") !== String((vorher.oben || [])[0] || "")),
    sekunden);
  if (!w.ok) {
    return { ok: false, foto: w.wert || null,
      grund: `le Verlauf du LN-Management ne porte aucune ligne neuve ${sekunden} s apres le clic (${(w.wert || {}).anzahl} lignes avant comme apres, meme premiere ligne « ${((vorher.oben || [])[0] || "").slice(0, 90)} ») : rien n a ete ecrit` };
  }
  return { ok: true, anzahl: w.wert.anzahl, vorher: vorher.anzahl, oben: w.wert.oben,
    neueste: (w.wert.oben || [])[0] || "", dauer_s: w.sekunden };
}

// ============================================================
//  3. L ONGLET « RECHNUNGEN » — LIRE, PUIS AGIR
// ============================================================

/** Tout ce que l onglet Rechnungen montre, section par section, par le SIGNE
 *  de chaque section. Les numeros sont rendus en minuscules (la pastille est
 *  mise en capitales par le CSS, et `innerText` rend la transformation). */
const abgleichLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const nrAus = (s) => n(s).replace(/^nr\.?\s*/i, "");
  const sec = (z) => [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z) || null;
  const karten = (klasse) => [...document.querySelectorAll(".rg-card." + klasse)].map((c) => ({
    titel: n((c.querySelector(".rg-t") || {}).innerText).replace(/^🏗\s*/, ""),
    nr: nrAus((c.querySelector(".rg-num") || {}).innerText),
    chips: [...c.querySelectorAll(".wchip")].map((x) => n(x.innerText)),
    knopfe: [...c.querySelectorAll(".rg-actions button")].map((b) => n(b.innerText)),
    txt: n(c.innerText).slice(0, 320),
  }));
  const zSec = sec("✓");
  const zugeordnet = zSec ? [...zSec.querySelectorAll(".drow")].map((d) => ({
    titel: n((d.querySelector(".b.w150") || {}).innerText),
    nr: nrAus((d.querySelector(".wchip") || {}).innerText),
    re: [...d.querySelectorAll(".wchip")].some((x) => /^re\s*✓/i.test(n(x.innerText))),
    txt: n(d.innerText).slice(0, 320),
  })) : null;
  const oSec = sec("○");
  const offen = oSec ? [...oSec.querySelectorAll(".drow")].map((d) => ({
    titel: n((d.querySelector(".b.w150") || {}).innerText), txt: n(d.innerText).slice(0, 200),
  })) : [];
  const kpi = {};
  for (const k of document.querySelectorAll(".kpis .kpi")) {
    const l = n((k.querySelector(".kl") || {}).innerText);
    if (l) kpi[l] = n((k.querySelector(".kv") || {}).innerText);
  }
  return {
    da: !!sec("🎯"),
    ausgangFehlt: /Noch kein Rechnungsausgang geladen|Kein Rechnungsausgang geladen/.test(document.body.innerText || ""),
    vorschlag: karten("vorschlag"), abgelehnt: karten("abgelehnt"), manuell: karten("manuell"),
    zugeordnet, offen, kpi,
  };
});

/** Clique, DANS la carte qui porte ce titre, le bouton qui commence par ce
 *  signe. Le signe distingue « ✕ Vorschlag ablehnen » de « ✓ Bestätigen »
 *  sans jamais lire un mot traduit. */
const karteKnopf = (page, klasse, titel, zeichen) => page.evaluate(({ klasse, titel, zeichen }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const c = [...document.querySelectorAll(".rg-card." + klasse)]
    .find((x) => nl2((x.querySelector(".rg-t") || {}).innerText).includes(nl2(titel)));
  if (!c) return { ok: false, grund: `aucune carte « .rg-card.${klasse} » ne porte « ${titel} »` };
  const knopfe = [...c.querySelectorAll(".rg-actions button")];
  const b = knopfe.find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, grund: `la carte « ${titel} » n offre aucun bouton commencant par « ${zeichen} »`, knopfe: knopfe.map((x) => n(x.innerText)) };
  if (b.disabled || b.getAttribute("aria-disabled") === "true") return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive`, knopfe: knopfe.map((x) => n(x.innerText)) };
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${n(b.innerText)} » n a aucune surface (${Math.round(r.width)}x${Math.round(r.height)})` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, { klasse, titel, zeichen });

/** Le « ✕ aufheben » d une ligne de la section ZUGEORDNET (un `.linkbtn.del`
 *  au bout de la ligne, pas un bouton de carte). */
const zugeordnetAufhebenKlick = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
  if (!sec) return { ok: false, grund: "la section ZUGEORDNET (signe ✓) n est pas rendue" };
  const d = [...sec.querySelectorAll(".drow")]
    .find((x) => nl2((x.querySelector(".b.w150") || {}).innerText) === nl2(titel));
  if (!d) return { ok: false, grund: `aucune ligne ZUGEORDNET ne porte « ${titel} »` };
  const b = d.querySelector("button.linkbtn.del");
  if (!b || b.disabled) return { ok: false, grund: `la ligne « ${titel} » n offre pas son bouton de retrait` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, titel);

/** Le panneau de choix (`renderPick`) ouvert pour cette Baustelle : il se
 *  reconnait a son titre « € Rechnung für <titre> wählen » (`.ln-panel-t`),
 *  seul point commun aux quatre endroits ou il peut s ouvrir. */
const pickWaehlen = (page, titel, nr) => page.evaluate(({ titel, nr }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const panel = [...document.querySelectorAll(".ln-panel")]
    .find((p) => p.querySelector(".rg-pick") && nl2((p.querySelector(".ln-panel-t") || {}).innerText).includes(nl2(titel)));
  if (!panel) return { ok: false, grund: `aucun panneau « Rechnung für ${titel} wählen » n est ouvert` };
  const sel = panel.querySelector(".rg-pick select");
  if (!sel) return { ok: false, grund: "le panneau de choix n a pas de selecteur de Rechnung" };
  const opt = [...sel.options].find((op) => nl2(op.text).includes(nl2("Nr. " + nr)));
  if (!opt) return { ok: false, grund: `« Nr. ${nr} » absente du selecteur du panneau`, optionen: [...sel.options].map((op) => n(op.text)).slice(0, 12) };
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: n(opt.text) };
}, { titel, nr });

const pickSenden = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const panel = [...document.querySelectorAll(".ln-panel")]
    .find((p) => p.querySelector(".rg-pick") && nl2((p.querySelector(".ln-panel-t") || {}).innerText).includes(nl2(titel)));
  if (!panel) return { ok: false, grund: "le panneau de choix s est referme avant l envoi" };
  const b = panel.querySelector(".rg-pick button.btn-mini");
  if (!b || b.disabled) return { ok: false, grund: "le bouton « Zuordnen & RE setzen » du panneau est absent ou desactive" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, titel);

/** Remet une Baustelle a son numero, par le panneau de choix, quel que soit
 *  l endroit ou sa carte a atterri (vorschlag / abgelehnt / manuell / offen /
 *  zugeordnet avec le MAUVAIS numero, ce que le mode Leistungszeitraum
 *  fabrique sur les chantiers voisins).
 *  C est la porte de retour de toutes les ancres Rechnung de ce lot.
 *
 *  LE BOUTON QUI OUVRE LE PANNEAU N EST PAS LE MEME PARTOUT : sur une carte
 *  Vorschlag c est « ↔ Andere Rechnung wählen », sur une carte refusee ou
 *  manuelle c est « € Rechnung zuordnen … », et dans « OHNE RECHNUNG » c est
 *  un `.linkbtn` qui commence lui aussi par « € » (RechnungAbgleich.jsx
 *  l.342, l.394, l.416, l.461). Un seul signe pour les quatre aurait rate
 *  justement le cas le plus frequent. */
const PICK_OEFFNER = { vorschlag: "↔", abgelehnt: "€", manuell: "€" };
async function wiederZuordnen(page, titel, nr) {
  let etat = await abgleichLesen(page);
  const schon = (etat.zugeordnet || []).find((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr));
  if (schon) return { ok: true, wie: "rien a refaire, la ligne est deja la", zeile: schon.txt };
  // Deja rattachee, mais au MAUVAIS numero : il faut d abord defaire.
  const falsch = (etat.zugeordnet || []).find((z) => nl(z.titel) === nl(titel));
  let vorher = null;
  if (falsch) {
    const k = await zugeordnetAufhebenKlick(page, titel);
    if (!k.ok) return { ok: false, grund: `« ${titel} » porte « ${falsch.nr} » au lieu de « ${nr} » et son retrait est indisponible : ${k.grund}` };
    const f = await frageBestaetigen(page);
    if (!f.ok) return { ok: false, grund: `« ${titel} » porte « ${falsch.nr} » au lieu de « ${nr} » et la question du retrait ne s est pas laissee confirmer : ${f.grund}` };
    const weg = await abwarten(() => abgleichLesen(page),
      (e) => !(e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel)), 20);
    if (!weg.ok) return { ok: false, grund: `« ${titel} » porte encore « ${falsch.nr} » 20 s apres un retrait confirme` };
    vorher = falsch.nr;
    etat = weg.wert;
  }
  let ouvert = null;
  for (const klasse of ["vorschlag", "abgelehnt", "manuell"]) {
    const k = await karteKnopf(page, klasse, titel, PICK_OEFFNER[klasse]);
    if (k.ok) { ouvert = klasse; break; }
  }
  if (!ouvert) {
    // La section « OHNE RECHNUNG IM REGISTER » offre le meme panneau par un
    // `.linkbtn` qui commence lui aussi par « € ».
    const k = await page.evaluate((titel) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nl2 = (s) => n(s).toLowerCase();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "○");
      if (!sec) return { ok: false, grund: "la section OHNE RECHNUNG (signe ○) n est pas rendue" };
      const d = [...sec.querySelectorAll(".drow")]
        .find((x) => nl2((x.querySelector(".b.w150") || {}).innerText) === nl2(titel));
      if (!d) return { ok: false, grund: `« ${titel} » n est pas non plus dans OHNE RECHNUNG` };
      const b = [...d.querySelectorAll("button")].find((x) => n(x.innerText).startsWith("€"));
      if (!b) return { ok: false, grund: "la ligne OHNE RECHNUNG n offre pas « € manuell zuordnen … »" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, titel);
    if (!k.ok) return { ok: false, grund: `impossible de rouvrir un panneau de choix pour « ${titel} » : ${k.grund}` };
    ouvert = "offen";
  }
  await warten(500);
  const w = await pickWaehlen(page, titel, nr);
  if (!w.ok) return { ok: false, grund: `${w.grund} (panneau ouvert depuis la file « ${ouvert} »)` };
  const s = await pickSenden(page, titel);
  if (!s.ok) return { ok: false, grund: s.grund };
  const f = await abwarten(() => abgleichLesen(page),
    (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)), 20);
  if (!f.ok) return { ok: false, grund: `« ${titel} · ${nr} » ne se relit pas dans ZUGEORDNET 20 s apres le renvoi` };
  const zeile = (f.wert.zugeordnet || []).find((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr));
  return { ok: true, wie: `panneau de choix (file « ${ouvert} »)${vorher ? `, apres avoir defait « ${vorher} »` : ""}`,
    zeile: zeile.txt, re: zeile.re };
}

/** Ramene l ecran sur l onglet Rechnungen de la semaine du lauf. Sert apres
 *  chaque detour (dossier du Postfach, onglet ⟲ Verlauf) : les deux font
 *  remonter un autre composant, et le panneau 🎯 repart a vide. */
async function zumAbgleich(page, o, g) {
  const ecran = await zumLnManagement(page, o);
  if (!ecran.ok) return { ok: false, grund: ecran.grund };
  const w = await wocheWaehlen(page, tagVon(g));
  if (!w.ok) return { ok: false, grund: w.grund };
  const r = await reiter(page, "rechnung");
  if (!r.ok) return { ok: false, grund: r.grund };
  return { ok: true, woche: w.woche };
}

/** Prepare l onglet Rechnungen : ecran, onglet, semaine, registre. */
async function rechnungenBereit(page, o, g) {
  const w = await zumAbgleich(page, o, g);
  if (!w.ok) return { ok: false, grund: w.grund };
  const etat = await abgleichLesen(page);
  if (etat.ausgangFehlt) {
    return { ok: false, grund: "l Ausgangstabelle (Rechnungsausgang) n est pas chargee : sans registre, RechnungAbgleich n offre ni Vorschlag ni mode de Zuordnung (Wortlaut §90, la Nr est TOUJOURS reprise du registre). Le profil lnb n a pas acces a l ecran « Kosten & Erlöse » qui l importe." };
  }
  if (!etat.da) return { ok: false, grund: "l onglet Rechnungen est ouvert mais le panneau de commande (section 🎯) ne se rend pas" };
  return { ok: true, woche: w.woche, etat };
}

// ============================================================
//  4. LE PANNEAU DE COMMANDE 🎯 (les trois modes de Zuordnung)
// ============================================================

/** Ce que le panneau 🎯 montre : la Rechnung retenue, le mode actif, les
 *  selecteurs visibles, les Baustellen annoncees comme touchees, et l etat du
 *  bouton d action. Le mode actif se lit sur la classe `green` du bouton de
 *  mode (RechnungAbgleich.jsx l.194-199), jamais sur un mot. */
const panelLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
  const p = sec ? sec.querySelector(".ln-panel") : null;
  if (!p) return { da: false };
  const alle = [...p.querySelectorAll("button.btn-mini")];
  const modi = alle.filter((b) => /^[🏗🔑🗓]/.test(n(b.innerText)));
  const aktion = alle.find((b) => n(b.innerText).startsWith("✓")) || null;
  const selects = [...p.querySelectorAll("select")].filter((s) => s.getBoundingClientRect().width > 0)
    .map((s, i) => ({ i, wert: s.value, gewaehlt: n((s.options[s.selectedIndex] || {}).text), anzahl: s.options.length }));
  return {
    da: true,
    modus: (modi.find((b) => b.classList.contains("green")) || {}).innerText ? n(modi.find((b) => b.classList.contains("green")).innerText) : null,
    modiTexte: modi.map((b) => n(b.innerText)),
    selects,
    betroffene: [...p.querySelectorAll(".wchip.blue")].map((x) => n(x.innerText)),
    aktion: aktion ? { text: n(aktion.innerText), aus: !!aktion.disabled, titel: n(aktion.getAttribute("title")) } : null,
    hinweise: [...p.querySelectorAll(".fns, .hint")].map((x) => n(x.innerText)).filter(Boolean).slice(0, 8),
  };
});

const panelModus = (page, zeichen) => page.evaluate((z) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
  const p = sec ? sec.querySelector(".ln-panel") : null;
  if (!p) return { ok: false, grund: "le panneau 🎯 n est pas rendu" };
  const b = [...p.querySelectorAll("button.btn-mini")].find((x) => n(x.innerText).startsWith(z));
  if (!b) return { ok: false, grund: `aucun bouton de mode « ${z} » dans le panneau 🎯` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, zeichen);

/** Choisit, dans le n-ieme `<select>` visible du panneau 🎯, l option qui
 *  contient `teil`. Les selecteurs sont positionnels : leur ORDRE est ecrit
 *  dans le JSX, leurs libelles sont traduits. */
const panelSelect = (page, idx, teil) => page.evaluate(({ idx, teil }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
  const p = sec ? sec.querySelector(".ln-panel") : null;
  if (!p) return { ok: false, grund: "le panneau 🎯 n est pas rendu" };
  const sels = [...p.querySelectorAll("select")].filter((s) => s.getBoundingClientRect().width > 0);
  const sel = sels[idx];
  if (!sel) return { ok: false, grund: `le panneau 🎯 n a pas de ${idx + 1}e selecteur visible (il en a ${sels.length})` };
  const opt = [...sel.options].find((op) => nl2(op.text).includes(nl2(teil)));
  if (!opt) return { ok: false, grund: `« ${teil} » absent du ${idx + 1}e selecteur`, optionen: [...sel.options].map((op) => n(op.text)).slice(0, 14) };
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: n(opt.text) };
}, { idx, teil });

/** Les options du n-ieme `<select>` visible du panneau 🎯, avec leur valeur.
 *  Le mode « Leistungszeitraum » offre Von (1) et Bis (2), dont les options
 *  sont les jours de la semaine (`value={t.d}`, RechnungAbgleich.jsx
 *  l.288-293) : leur LIBELLE est traduit (« Mo 05.10.26 »), leur VALEUR non. */
const panelSelectOptionen = (page, idx) => page.evaluate((idx) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
  const p = sec ? sec.querySelector(".ln-panel") : null;
  if (!p) return { ok: false, grund: "le panneau 🎯 n est pas rendu" };
  const sels = [...p.querySelectorAll("select")].filter((s) => s.getBoundingClientRect().width > 0);
  const sel = sels[idx];
  if (!sel) return { ok: false, grund: `le panneau 🎯 n a pas de ${idx + 1}e selecteur visible (il en a ${sels.length})` };
  return { ok: true, optionen: [...sel.options].map((op, i) => ({ i, wert: op.value, text: n(op.text) })) };
}, idx);

/** Pose une VALEUR (pas un libelle) dans le n-ieme `<select>` visible du 🎯. */
const panelSelectWert = (page, idx, wert) => page.evaluate(({ idx, wert }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
  const p = sec ? sec.querySelector(".ln-panel") : null;
  if (!p) return { ok: false, grund: "le panneau 🎯 n est pas rendu" };
  const sels = [...p.querySelectorAll("select")].filter((s) => s.getBoundingClientRect().width > 0);
  const sel = sels[idx];
  if (!sel) return { ok: false, grund: `le panneau 🎯 n a pas de ${idx + 1}e selecteur visible (il en a ${sels.length})` };
  if (![...sel.options].some((op) => op.value === String(wert))) {
    return { ok: false, grund: `la valeur « ${wert} » n est pas une option du ${idx + 1}e selecteur` };
  }
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
  setter.call(sel, String(wert));
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: n((sel.options[sel.selectedIndex] || {}).text) };
}, { idx, wert });

const panelAktion = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
  const p = sec ? sec.querySelector(".ln-panel") : null;
  if (!p) return { ok: false, grund: "le panneau 🎯 n est pas rendu" };
  const b = [...p.querySelectorAll("button.btn-mini")].find((x) => n(x.innerText).startsWith("✓"));
  if (!b) return { ok: false, grund: "le panneau 🎯 n offre aucun bouton d action « ✓ … »" };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est DESACTIVE : ${n(b.getAttribute("title")) || "sans motif affiche"}` };
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${n(b.innerText)} » n a aucune surface` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
});

// ============================================================
//  5. L ONGLET « TANKBELEGE »
// ============================================================

const tankbelegeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = (z) => [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z) || null;
  const karte = (c) => {
    const chips = [...(c.querySelector(".ln-card-h") || c).querySelectorAll(".wchip")].map((x) => n(x.innerText));
    return {
      name: n((c.querySelector(".ln-card-t") || {}).innerText),
      chips,
      zugeordnet: chips.some((t) => t.startsWith("🛠")),
      zielChips: [...c.querySelectorAll(".ln-card-z .wchip")].map((x) => n(x.innerText)),
      notiz: [...c.querySelectorAll(".ln-card-z")].map((x) => n(x.innerText)).find((t) => t.startsWith("📝")) || "",
      knopfe: [...c.querySelectorAll(".ln-card-actions button")].map((b) => n(b.innerText)),
      txt: n(c.innerText).slice(0, 420),
    };
  };
  const offenSec = sec("⛽");
  const proSec = sec("🛠");
  const kpi = {};
  for (const k of document.querySelectorAll(".kpis .kpi")) {
    const l = n((k.querySelector(".kl") || {}).innerText);
    if (l) kpi[l] = n((k.querySelector(".kv") || {}).innerText);
  }
  return {
    da: !!offenSec,
    kpi,
    ohneKasten: offenSec ? [...offenSec.querySelectorAll(":scope > .sec-b > .ln-card")].map(karte) : [],
    proKasten: proSec ? [...proSec.querySelectorAll(":scope > .sec-b > .ln-card")].map((grp) => ({
      baustelle: n((grp.querySelector(".ln-card-t") || {}).innerText),
      zeilen: [...grp.querySelectorAll(".drow")].map((d) => n(d.innerText).slice(0, 300)),
    })) : [],
  };
});

/** Clique un bouton d une carte de Tankbeleg (section « ohne Kasten »).
 *  LA CARTE SE RECONNAIT PAR SON MONTANT, jamais par sa note : la note
 *  disparait avec la Zuordnung (`b.zugeordnet && b.note`, LnManagementView.jsx
 *  l.1315), le montant reste. `muster` est la source d une expression, `text`
 *  un fragment brut ; l un des deux suffit, et les deux se cumulent. */
const tbKarteKnopf = (page, such, zeichen) => page.evaluate(({ such, zeichen }) => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const passt = (t) => {
    if (such.muster && !new RegExp(such.muster).test(n(t))) return false;
    if (such.text && !nl2(t).includes(nl2(such.text))) return false;
    return !!(such.muster || such.text);
  };
  const karten = [...document.querySelectorAll("section.sec .ln-card")].filter((x) => x.querySelector(".ln-card-actions"));
  const treffer = karten.filter((x) => passt(x.innerText));
  if (!treffer.length) return { ok: false, grund: `aucune carte de Tankbeleg ne repond a « ${such.text || such.muster} »` };
  if (treffer.length > 1) {
    return { ok: false, grund: `${treffer.length} cartes de Tankbeleg repondent a « ${such.text || such.muster} » : le lot ne devine pas laquelle est la sienne`,
      karten: treffer.map((x) => n(x.innerText).slice(0, 140)) };
  }
  const c = treffer[0];
  const knopfe = [...c.querySelectorAll(".ln-card-actions button")];
  const b = knopfe.find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, grund: `la carte ne porte aucun bouton « ${zeichen} … »`, knopfe: knopfe.map((x) => n(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText), karte: n(c.innerText).slice(0, 200) };
}, { such, zeichen });

/** Le meme geste sur une LIGNE de la section « pro Baustellenkasten »
 *  (`.drow`, dont les boutons sont des `.linkbtn` : « ✎ », « ⬇ », « ✕ »).
 *  Une piece rattachee a plusieurs Kästen a une ligne PAR Kasten : le geste
 *  vaut pour le Beleg entier, on prend donc la premiere ligne qui repond. */
const tbZeileKnopf = (page, such, zeichen) => page.evaluate(({ such, zeichen }) => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const passt = (t) => {
    if (such.muster && !new RegExp(such.muster).test(n(t))) return false;
    if (such.text && !nl2(t).includes(nl2(such.text))) return false;
    return !!(such.muster || such.text);
  };
  const d = [...document.querySelectorAll("section.sec .ln-card .drow")].find((x) => passt(x.innerText));
  if (!d) return { ok: false, grund: `aucune ligne « pro Baustellenkasten » ne repond a « ${such.text || such.muster} »` };
  const b = [...d.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, grund: `la ligne ne porte aucun bouton « ${zeichen} … »`, knopfe: [...d.querySelectorAll("button")].map((x) => n(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText), zeile: n(d.innerText).slice(0, 200) };
}, { such, zeichen });

/** La fiche de Zuordnung (`PickPanel`) ouverte pour le Beleg : elle porte le
 *  titre « 🛠 Tankbeleg zuordnen » et vit DANS la carte ou la ligne. */
const tbFicheLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const p = [...document.querySelectorAll(".ln-panel")]
    .find((x) => n((x.querySelector(".ln-panel-t") || {}).innerText).startsWith("🛠") && x.querySelector("textarea"));
  if (!p) return { da: false };
  const alle = [...p.querySelectorAll("button.btn-mini")];
  const modi = alle.filter((b) => /^[🛠🗓🔑]/.test(n(b.innerText)));
  const senden = alle.find((b) => !/^[🛠🗓🔑]/.test(n(b.innerText))) || null;
  return {
    da: true,
    modus: modi.find((b) => b.classList.contains("green")) ? n(modi.find((b) => b.classList.contains("green")).innerText) : null,
    selects: [...p.querySelectorAll("select")].filter((s) => s.getBoundingClientRect().width > 0)
      .map((s, i) => ({ i, gewaehlt: n((s.options[s.selectedIndex] || {}).text), anzahl: s.options.length })),
    betroffene: [...p.querySelectorAll(".wchip.blue")].map((x) => n(x.innerText)),
    sendenText: senden ? n(senden.innerText) : null,
    sendenAus: senden ? !!senden.disabled : true,
  };
});

const tbFicheGeste = (page, was, arg) => page.evaluate(({ was, arg }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const p = [...document.querySelectorAll(".ln-panel")]
    .find((x) => n((x.querySelector(".ln-panel-t") || {}).innerText).startsWith("🛠") && x.querySelector("textarea"));
  if (!p) return { ok: false, grund: "la fiche « 🛠 Tankbeleg zuordnen » n est pas ouverte" };
  const alle = [...p.querySelectorAll("button.btn-mini")];
  if (was === "modus") {
    const b = alle.find((x) => n(x.innerText).startsWith(arg));
    if (!b) return { ok: false, grund: `la fiche n offre pas le mode « ${arg} »`, modi: alle.map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, text: n(b.innerText) };
  }
  if (was === "notiz") {
    const t = p.querySelector("textarea");
    if (!t) return { ok: false, grund: "la fiche n a pas de champ de note" };
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    setter.call(t, String(arg));
    t.dispatchEvent(new Event("input", { bubbles: true }));
    t.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, text: String(arg) };
  }
  if (was === "select") {
    const sels = [...p.querySelectorAll("select")].filter((s) => s.getBoundingClientRect().width > 0);
    const sel = sels[arg.idx];
    if (!sel) return { ok: false, grund: `la fiche n a pas de ${arg.idx + 1}e selecteur visible (elle en a ${sels.length})` };
    const opt = [...sel.options].find((op) => nl2(op.text).includes(nl2(arg.teil)));
    if (!opt) return { ok: false, grund: `« ${arg.teil} » absent du ${arg.idx + 1}e selecteur de la fiche`, optionen: [...sel.options].map((op) => n(op.text)).slice(0, 14) };
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gewaehlt: n(opt.text) };
  }
  // envoyer : le seul `.btn-mini` qui n est pas un bouton de mode
  const b = alle.find((x) => !/^[🛠🗓🔑]/.test(n(x.innerText)));
  if (!b) return { ok: false, grund: "la fiche n offre pas son bouton « Zuordnen »" };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » de la fiche est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: n(b.innerText) };
}, { was, arg });

// ============================================================
//  6. LE BAUSTELLEN-POSTFACH
// ============================================================

const postfachDa = (page) => page.evaluate(() =>
  [...document.querySelectorAll("section.sec .sec-n")]
    .some((s) => String(s.innerText || "").trim() === "✅"));

async function zumPostfach(page, o) {
  if (await postfachDa(page)) return { ok: true, wie: "deja a l ecran" };
  const nav = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
  if (!nav.ok) return { ok: false, grund: `ecran « Baustellen-Postfach » inatteignable : ${nav.grund}` };
  const w = await abwarten(() => postfachDa(page), (x) => x === true, 20);
  if (!w.ok) return { ok: false, grund: "l entree « Baustellen-Postfach » est active mais la section « ✅ LEISTUNGSNACHWEISE & RECHNUNG » ne se rend pas" };
  return { ok: true, wie: `menu PLANUNG (${nav.aktiv})` };
}

/** Le selecteur de chantier du dossier (`label` « 🗂 Baustelle »). */
const postfachBaustellen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sel = [...document.querySelectorAll("select.inp")].find((s) => {
    const l = s.closest("label");
    return l && /🗂|Baustelle/i.test(n(l.innerText));
  });
  if (!sel) return { da: false };
  return { da: true, gewaehlt: sel.value, aktuell: n((sel.options[sel.selectedIndex] || {}).text),
    optionen: [...sel.options].map((op) => ({ wert: op.value, text: n(op.text) })).filter((op) => op.wert) };
});

async function postfachBaustelleWaehlen(page, wert) {
  const ok = await page.evaluate((v) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sel = [...document.querySelectorAll("select.inp")].find((s) => {
      const l = s.closest("label");
      return l && /🗂|Baustelle/i.test(n(l.innerText));
    });
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(sel, v);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return sel.value === v;
  }, wert);
  if (!ok) return { ok: false, grund: `le selecteur de chantier n a pas pris « ${wert} »` };
  await warten(1600);
  return { ok: true };
}

/** Le dossier ouvert : ses jours d Einsatz (LN / RE / fichier), ses Rechnungen,
 *  ses Tankbelege. C est ce que RELISENT les gestes du Postfach. */
const dossierLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = (z) => [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z) || null;
  const lnSec = sec("✅");
  const tage = lnSec ? [...lnSec.querySelectorAll("table.tbl tbody tr")].map((tr) => {
    const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
    return { tag: td[0] || "", anr: td[1] || "", status: td[2] || "", ln: td[3] === "✓", re: td[4] === "✓",
      datei: !!(td[5] && td[5] !== "—"), herkunft: td[6] || "" };
  }) : [];
  const rechnungen = lnSec ? [...lnSec.querySelectorAll(".drow")].map((d) => n(d.innerText).slice(0, 240)) : [];
  const tbSec = sec("⛽");
  const tankbelege = tbSec ? [...tbSec.querySelectorAll(".drow")].map((d) => n(d.innerText).slice(0, 300)) : [];
  const kopf = document.querySelector(".ln-card");
  return {
    titel: kopf ? n((kopf.querySelector(".ln-card-t") || {}).innerText).replace(/^🛠\s*/, "") : "",
    kopfChips: kopf ? [...kopf.querySelectorAll(".wchip")].map((x) => n(x.innerText)) : [],
    tage, rechnungen, tankbelege,
    hatPanel: !!sec("➕"),
  };
});

/** ------------------------------------------------------------
 *  CE QUE LE DOSSIER DIT DE L ARGENT D UN CHANTIER.
 *
 *  « Un refus n attribue RIEN » ne se prouve pas en constatant que la carte
 *  est dans la file des refuses : `rechnungAbgleich` teste `o.rechnr` AVANT
 *  la branche « abgelehnt » (rechnung.js l.165-168 puis l.190), donc les deux
 *  files s excluent par construction et le controle est vrai d avance.
 *  La preuve se lit sur un AUTRE ecran, qui relit le meme fait : l en-tete du
 *  dossier ne porte sa pastille « 🧾 <Nr> » que si le Kasten a un numero
 *  (BaustellenPostfach.jsx l.1027), et la colonne RE du tableau des
 *  Einsatztage dit jour par jour si le haken est pose (l.1085).
 *  ------------------------------------------------------------ */
async function dossierGeldLesen(page, o, titel) {
  const ecran = await zumPostfach(page, o);
  if (!ecran.ok) return { ok: false, grund: ecran.grund };
  const liste = await postfachBaustellen(page);
  if (!liste.da) return { ok: false, grund: "le Baustellen-Postfach n offre pas son selecteur « 🗂 Baustelle »" };
  const op = (liste.optionen || []).find((x) => nl(x.text).includes(nl(titel)));
  if (!op) return { ok: false, grund: `« ${titel} » n est pas dans le selecteur du Baustellen-Postfach` };
  const s = await postfachBaustelleWaehlen(page, op.wert);
  if (!s.ok) return { ok: false, grund: s.grund };
  const w = await abwarten(() => dossierLesen(page), (d) => d && nl(d.titel).includes(nl(titel)), 20);
  if (!w.ok) return { ok: false, grund: `le dossier de « ${titel} » ne se rend pas (en-tete lu : « ${(w.wert || {}).titel} »)` };
  const d = w.wert;
  const chip = (d.kopfChips || []).map((c) => norm(c)).find((c) => c.startsWith("🧾"));
  return { ok: true, titel: d.titel, kopf: d.kopfChips,
    nr: chip ? chip.replace(/^🧾\s*/, "").trim() : "",
    re_tage: (d.tage || []).filter((t) => t.re).map((t) => t.tag) };
}

/** Le panneau ➕ « Dokument hinzufügen » : choix du type par son SIGNE
 *  (✅ / 🧾 / ⛽ / 📷), jamais par son mot. */
const postfachTyp = (page, zeichen) => page.evaluate((z) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sec) return { ok: false, grund: "le panneau « ➕ DOKUMENT HINZUFÜGEN » n est pas rendu (droit d ecriture absent ?)" };
  const b = [...sec.querySelectorAll(".seg button")].find((x) => n(x.innerText).startsWith(z));
  if (!b) return { ok: false, grund: `le panneau ➕ n offre pas l onglet « ${z} »`, onglets: [...sec.querySelectorAll(".seg button")].map((x) => n(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `l onglet « ${n(b.innerText)} » est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, zeichen);

const postfachPanelLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sec) return { da: false };
  const chip = [...sec.querySelectorAll(".wchip")].find((x) => n(x.innerText).startsWith("🎯"));
  return {
    da: true,
    typ: (() => { const b = [...sec.querySelectorAll(".seg button")].find((x) => x.classList.contains("on")); return b ? n(b.innerText) : null; })(),
    ziele: chip ? n(chip.innerText) : null,
    zieleAnzahl: chip ? Number((n(chip.innerText).match(/(\d+)/) || [])[1] || 0) : null,
    zieleTitel: chip ? n(chip.getAttribute("title")) : null,
    selects: [...sec.querySelectorAll("select")].map((s) => ({ gewaehlt: n((s.options[s.selectedIndex] || {}).text), anzahl: s.options.length })),
    daten: [...sec.querySelectorAll("input[type=date]")].map((i) => i.value),
    hinweise: [...sec.querySelectorAll(".fns")].map((x) => n(x.innerText)).filter(Boolean).slice(0, 6),
  };
});

/** Pose une valeur dans un champ du panneau ➕, repere par son rang dans son
 *  genre (selects : 0 = Baustelle (Name), 1 = A-Nummer ; dates : 0 = von, 1 = bis). */
const postfachFeld = (page, art, idx, wert) => page.evaluate(({ art, idx, wert }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sec) return { ok: false, grund: "le panneau ➕ n est pas rendu" };
  if (art === "select") {
    const sels = [...sec.querySelectorAll("select")];
    const sel = sels[idx];
    if (!sel) return { ok: false, grund: `le panneau ➕ n a pas de ${idx + 1}e selecteur` };
    const opt = [...sel.options].find((op) => nl2(op.text).includes(nl2(wert)));
    if (!opt) return { ok: false, grund: `« ${wert} » absent du ${idx + 1}e selecteur du panneau ➕`, optionen: [...sel.options].map((op) => n(op.text)).slice(0, 14) };
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gewaehlt: n(opt.text) };
  }
  const liste = art === "datum" ? [...sec.querySelectorAll("input[type=date]")]
    : [...sec.querySelectorAll("input.inp")].filter((i) => i.type !== "date" && i.type !== "file");
  const el = liste[idx];
  if (!el) return { ok: false, grund: `le panneau ➕ n a pas de ${idx + 1}e champ « ${art} »` };
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, wert: el.value };
}, { art, idx, wert });

/** Attache la piece au seul `input[type=file]` rendu par le panneau ➕ : le JSX
 *  n en monte qu UN a la fois (celui du type actif). */
async function postfachDateiLegen(page, pfad) {
  const alle = await page.$$("input[type=file]");
  if (!alle.length) return { ok: false, grund: "aucun input[type=file] a l ecran du Baustellen-Postfach" };
  const imPanel = [];
  for (const h of alle) {
    const dedans = await h.evaluate((el) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = el.closest("section.sec");
      return !!s && n((s.querySelector(".sec-n") || {}).innerText) === "➕";
    });
    if (dedans) imPanel.push(h);
  }
  if (!imPanel.length) {
    return { ok: false, grund: `${alle.length} champ(s) de fichier a l ecran, aucun dans le panneau « ➕ DOKUMENT HINZUFÜGEN » : l onglet actif n en offre pas` };
  }
  if (imPanel.length > 1) {
    return { ok: false, grund: `le panneau ➕ rend ${imPanel.length} champs de fichier a la fois : le lot ne devine pas lequel appartient a l onglet actif (le JSX n en monte qu UN, BaustellenPostfach.jsx l.436, l.458, l.484)` };
  }
  await imPanel[0].uploadFile(pfad);
  return { ok: true, anzahl: alle.length };
}

/** Le 🗑 d un Tankbeleg dans le dossier (section ⛽), repere par son MONTANT
 *  (la ligne du dossier le rend toujours, BaustellenPostfach.jsx l.1147). */
const postfachTankbelegLoeschen = (page, such) => page.evaluate(({ such }) => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const passt = (t) => {
    if (such.muster && !new RegExp(such.muster).test(n(t))) return false;
    if (such.text && !nl2(t).includes(nl2(such.text))) return false;
    return !!(such.muster || such.text);
  };
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⛽");
  if (!sec) return { ok: false, grund: "la section « ⛽ KRAFTSTOFF & TANKBELEGE » n est pas rendue" };
  const treffer = [...sec.querySelectorAll(".drow")].filter((x) => passt(x.innerText));
  if (!treffer.length) return { ok: false, grund: `aucune ligne de Tankbeleg ne repond a « ${such.text || such.muster} »` };
  if (treffer.length > 1) {
    return { ok: false, grund: `${treffer.length} lignes du dossier repondent a « ${such.text || such.muster} » : le lot ne devine pas laquelle est la sienne`,
      zeilen: treffer.map((x) => n(x.innerText).slice(0, 140)) };
  }
  const b = [...treffer[0].querySelectorAll("button")].find((x) => n(x.innerText).startsWith("🗑"));
  if (!b) return { ok: false, grund: "la ligne n offre pas son 🗑 (droit d ecriture absent ?)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, zeile: n(treffer[0].innerText).slice(0, 200) };
}, { such });

/** ------------------------------------------------------------
 *  FABRIQUER UN TANKBELEG A L ECRAN, ET RIEN QU A L ECRAN.
 *
 *  Le profil lnb ne peut pas deposer un Tankbeleg depuis le LN-Management (le
 *  ticket arrive du Kraftstoff). Il le peut depuis le Baustellen-Postfach
 *  (DARF_TANK porte « lnb »), qui appelle `tankbelegDirektAnlegen` puis
 *  `tankbelegMehrfachZuordnen` : la piece existe alors DEJA rattachee a un
 *  Kasten. Montant 0,07 € : assez petit pour ne rien dire de faux sur la
 *  rentabilite d un chantier, assez singulier pour rester reconnaissable
 *  quand la note aura ete effacee par le premier « aufheben ».
 *  Rend { ok, notiz, baustelle, kastenWert, grund }.
 *  ------------------------------------------------------------ */
async function tankbelegAnlegen(page, o, g, marke) {
  const ecran = await zumPostfach(page, o);
  if (!ecran.ok) return { ok: false, grund: ecran.grund };
  const liste = await postfachBaustellen(page);
  if (!liste.da || !liste.optionen.length) return { ok: false, grund: "le dossier n offre aucun chantier dans son selecteur" };
  const tag = tagVon(g);
  const labels = tagLabelsVon(tag);
  // Un chantier du monde, ACTIF le jour du lauf : sans jour actif dans le
  // Zeitraum, le panneau annonce « 🎯 0 Baustelle » et n ecrit rien.
  const kandidaten = liste.optionen.filter((op) => /VT2609-B0\d/i.test(op.text));
  const versuche = (kandidaten.length ? kandidaten : liste.optionen).slice(0, 8);
  let gewaehlt = null, dossier = null;
  for (const op of versuche) {
    const s = await postfachBaustelleWaehlen(page, op.wert);
    if (!s.ok) continue;
    const d = await dossierLesen(page);
    if (!d.hatPanel) return { ok: false, grund: "le dossier se rend mais SANS le panneau « ➕ DOKUMENT HINZUFÜGEN » : le profil n a pas le droit d ecriture « Dateien & Postfach »" };
    if ((d.tage || []).some((t) => labels.some((l) => t.tag.includes(l)))) { gewaehlt = op; dossier = d; break; }
  }
  if (!gewaehlt) return { ok: false, grund: `aucun des ${versuche.length} chantiers essayes n a de jour d Einsatz le ${tag} (${labels[0]}) : le panneau ➕ annoncerait « 0 Baustelle »` };

  const typ = await postfachTyp(page, "⛽");
  if (!typ.ok) return { ok: false, grund: typ.grund };
  await warten(400);
  // La cible : ce chantier-la, et lui seul. Nom + A-Nummer + un seul jour.
  const nom = await postfachFeld(page, "select", 0, dossier.titel);
  if (!nom.ok) return { ok: false, grund: `cible du panneau ➕ : ${nom.grund}` };
  await warten(300);
  await postfachFeld(page, "datum", 0, tag);
  await postfachFeld(page, "datum", 1, tag);
  await warten(600);
  const note = notiz(g, marke);
  const betragOk = await postfachFeld(page, "text", 0, TB_BETRAG_FELD);
  const notizOk = await postfachFeld(page, "text", 1, note);
  if (!notizOk.ok) return { ok: false, grund: `champ « Notiz » du panneau ➕ : ${notizOk.grund}` };
  await warten(300);
  const panel = await postfachPanelLesen(page);
  if (!panel.da || !panel.zieleAnzahl) {
    return { ok: false, grund: `le panneau ➕ annonce « ${panel.ziele || "aucune cible"} » : rien ne serait ecrit (${(panel.hinweise || []).join(" · ").slice(0, 160)})` };
  }
  const pfad = pieceSchreiben(marke);
  const leg = await postfachDateiLegen(page, pfad);
  if (!leg.ok) return { ok: false, grund: leg.grund };
  const f = await abwarten(() => dossierLesen(page),
    (d) => (d.tankbelege || []).some((t) => nl(t).includes(nl(note))), 25);
  if (!f.ok) {
    return { ok: false, grund: `le Tankbeleg « ${note} » ne se relit pas dans le dossier 25 s apres le depot (${((f.wert || {}).tankbelege || []).length} ligne(s) a l ecran)` };
  }
  const zeile = (f.wert.tankbelege || []).find((t) => nl(t).includes(nl(note)));
  if (!istTestBeleg(zeile)) {
    return { ok: false, grund: `la ligne du Tankbeleg d essai ne relit pas son montant ${eur(0.07)} — le champ « Betrag » du panneau ➕ n a pas pris « ${TB_BETRAG_FELD} » (lu : « ${zeile} »). Sans ce montant la piece n est plus reconnaissable des que sa note est effacee : le lot refuse de jouer sur une piece qu il ne saurait pas retrouver.` };
  }
  return { ok: true, notiz: note, baustelle: dossier.titel, kastenWert: gewaehlt.wert,
    ziele: panel.zieleAnzahl, zielTitel: panel.zieleTitel, betragOk: betragOk.ok, zeile, dauer_s: f.sekunden };
}

/** ------------------------------------------------------------
 *  RETIRER LA PIECE D ESSAI — ET NE JAMAIS DIRE « FAIT » SANS L AVOIR FAIT.
 *
 *  Le 🗑 du dossier (`delTankbeleg`, BaustellenPostfach.jsx l.946-983) est le
 *  SEUL geste d ecran qui defait les trois choses a la fois : le Beleg entre
 *  au Papierkorb des Tankbelege, sa piece jointe est detachee, et la Zuordnung
 *  est coupee en dernier. Mais il n est offert que sur une ligne du dossier —
 *  donc seulement tant que la piece est RATTACHEE a ce Kasten (logic.js
 *  l.244-248 : sans Zuordnung, pas de ligne).
 *
 *  L ANCIENNE VERSION RENDAIT « ok » SUR UNE ABSENCE. Des que l ancre avait
 *  joue son « ✕ Zuordnung aufheben », la piece quittait le dossier : le menage
 *  concluait « la ligne n est plus dans le dossier ouvert » et le rapport
 *  disait le monde propre, pendant que la piece restait entiere dans
 *  `state:fuelreq.belege`. Un debris de plus a chaque rejeu.
 *
 *  DESORMAIS : si la ligne manque au dossier, on va la RECHERCHER a l onglet
 *  Tankbelege du LN-Management (par son montant, la seule marque qui survit),
 *  on la rerattache au Kasten d essai, et on revient la supprimer. Et si rien
 *  de tout cela n aboutit, on rend `ok:false` en NOMMANT le debris.
 *  ------------------------------------------------------------ */
async function tankbelegAufraeumen(page, o, g, stueck) {
  const such = { muster: TB_BETRAG_MUSTER };
  const imDossier = async () => {
    const ecran = await zumPostfach(page, o);
    if (!ecran.ok) return { ok: false, grund: ecran.grund };
    if (stueck.kastenWert) await postfachBaustelleWaehlen(page, stueck.kastenWert);
    const d = await dossierLesen(page);
    return { ok: true, da: (d.tankbelege || []).some((t) => istTestBeleg(t)), dossier: d };
  };
  const loeschen = async (wie) => {
    const k = await postfachTankbelegLoeschen(page, such);
    if (!k.ok) return { ok: false, grund: `🗑 du dossier : ${k.grund}` };
    const b = await frageBestaetigen(page);
    if (!b.ok) return { ok: false, grund: `la question du 🗑 ne s est pas laissee confirmer : ${b.grund}` };
    const f = await abwarten(() => dossierLesen(page),
      (d) => !(d.tankbelege || []).some((t) => istTestBeleg(t)), 25);
    return f.ok ? { ok: true, wie, frage: b.frage.titel, zeile: k.zeile }
      : { ok: false, grund: `la piece d essai (${eur(0.07)}) se relit encore dans le dossier 25 s apres le 🗑 confirme` };
  };

  const erste = await imDossier();
  if (!erste.ok) return { ok: false, grund: `la piece d essai n a PAS ete retiree : ${erste.grund}` };
  if (erste.da) return loeschen("🗑 du dossier, question confirmee");

  // La piece n est plus rattachee : la reprendre au LN-Management.
  const zurueck = await (async () => {
    const ecran = await zumLnManagement(page, o);
    if (!ecran.ok) return { ok: false, grund: ecran.grund };
    const w = await wocheWaehlen(page, tagVon(g));
    if (!w.ok) return { ok: false, grund: w.grund };
    const r = await reiter(page, "tankbeleg");
    if (!r.ok) return { ok: false, grund: r.grund };
    const jetzt = await tankbelegeLesen(page);
    const karte = (jetzt.ohneKasten || []).find((c) => istTestBeleg(c.txt));
    if (!karte) {
      return { ok: false, grund: `la piece d essai (${eur(0.07)}) n est ni dans le dossier ni dans « TANKBELEGE OHNE KASTEN » : elle n a plus aucune porte d ecran (sans fichier elle quitte aussi la liste du LN-Management)` };
    }
    const oeff = await tbKarteKnopf(page, such, karte.zugeordnet ? "✎" : "🛠");
    if (!oeff.ok) return { ok: false, grund: `la fiche de Zuordnung ne s ouvre pas : ${oeff.grund}` };
    await warten(600);
    const m = await tbFicheGeste(page, "modus", "🛠");
    if (!m.ok) return { ok: false, grund: `mode « Ein Kasten » : ${m.grund}` };
    await warten(400);
    const ziel = await tbFicheGeste(page, "select", { idx: 0, teil: stueck.baustelle });
    if (!ziel.ok) return { ok: false, grund: `le Kasten « ${stueck.baustelle} » n est pas offert par la fiche : ${ziel.grund}` };
    await tbFicheGeste(page, "notiz", `${stueck.notiz} aufraeumen`);
    const s = await tbFicheGeste(page, "senden");
    if (!s.ok) return { ok: false, grund: `la re-attribution n a pas pu etre envoyee : ${s.grund}` };
    // On attend la marque que SEUL ce geste pose (« … aufraeumen ») : « une
    // piece a 0,07 € est dans un Kasten » pourrait etre vrai d une autre.
    const c = await abwarten(() => tankbelegeLesen(page),
      (t) => (t.proKasten || []).some((grp) => grp.zeilen.some((z) => istTestBeleg(z) && nl(z).includes(nl(`${stueck.notiz} aufraeumen`)))), 25);
    return c.ok ? { ok: true }
      : { ok: false, grund: "la piece d essai ne se relit sous aucun Baustellenkasten 25 s apres la re-attribution" };
  })();
  if (!zurueck.ok) {
    return { ok: false, debris: true,
      grund: `la piece d essai (Tankbeleg ${eur(0.07)}, note « ${stueck.notiz} », chantier « ${stueck.baustelle} ») est RESTEE dans le monde : ${zurueck.grund}. A reprendre au pupitre (Kraftstoff › Belege).` };
  }
  const nochmal = await imDossier();
  if (!nochmal.ok || !nochmal.da) {
    return { ok: false, debris: true,
      grund: `la piece d essai a ete rerattachee a « ${stueck.baustelle} » mais ne reparait pas dans le dossier : elle est RESTEE dans le monde. A reprendre au pupitre.` };
  }
  return loeschen("rerattachee au Kasten d essai, puis 🗑 du dossier confirme");
}

// ============================================================
//  LES CINQ GESTES
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S170 · Rechnung › ✓ Bestätigen & RE setzen / ✕ Vorschlag ablehnen /
  //         ↩ Wieder als Vorschlag
  //
  //  LES TROIS BOUTONS VIVENT SUR LA MEME CARTE, ET ILS SE SUIVENT. Refuser
  //  un Vorschlag n attribue RIEN : la carte passe dans « ABGELEHNTE
  //  VORSCHLÄGE » avec sa pastille « abgelehnt ». « ↩ Wieder als Vorschlag »
  //  retire cette trace et la carte redevient un Vorschlag. « ✓ Bestätigen &
  //  RE setzen » pose alors la Nr. au Kasten ET le haken RE : la Baustelle
  //  quitte les cartes pour la section ZUGEORDNET, ou la ligne porte le
  //  numero, le montant et la pastille « RE ✓ ».
  //
  //  IL FAUT UN VORSCHLAG, ET LA CAMPAGNE N EN LAISSE AUCUN : les sept
  //  chantiers portent deja leur facture. Le seul chemin honnete est la porte
  //  de RETOUR — « ✕ aufheben » sur une ligne ZUGEORDNET rend le Kasten a son
  //  etat d avant, et `rechnungAbgleich` le reclasse « vorschlag » des lors
  //  qu il n a qu UN candidat valide (rechnung.js l.212-221). B03 en a deux
  //  (son Nachtrag) et tomberait en file manuelle : le lot ne choisit donc que
  //  des chantiers dont le monde ne connait qu UNE facture, et il VERIFIE la
  //  reclassification au lieu de l esperer.
  //
  //  ET LE MONDE REVIENT A SA PLACE — PAR TOUTES LES SORTIES. Le chemin
  //  heureux se termine sur « Bestätigen », qui repose exactement la facture
  //  retiree. Mais un FAIL ou un BLOCKED laissait, lui, le chantier SANS sa
  //  Rechnungs-Nr. et sans ses hakens RE : l argent disparaissait de sa
  //  rentabilite et le rapport ne disait qu un mot (`nicht_wiederhergestellt`).
  //  La remise vit donc maintenant dans `schluss(...)`, l unique porte de
  //  sortie de l ancre : quel que soit le statut rendu, si une facture a ete
  //  retiree pour fabriquer la precondition, elle est REPOSEE et le resultat
  //  de la remise est joint a `lu.wiederhergestellt`.
  //  Le sidecar d audit repasse alors de « manuell » a « bestätigt »
  //  (rechnungRepository.js l.85-104) : c est la seule trace qui change, et
  //  `lu.weltnotiz` la nomme.
  //
  //  ET « UN REFUS N ATTRIBUE RIEN » SE MESURE AILLEURS. Le controle « le
  //  chantier refuse n est pas aussi dans ZUGEORDNET » ne pouvait jamais
  //  echouer : `rechnungAbgleich` classe par `o.rechnr` AVANT de regarder le
  //  refus (rechnung.js l.165 puis l.190), les deux files s excluent par
  //  construction. Le fait se relit donc au Baustellen-Postfach, qui montre
  //  l argent du chantier sans rien savoir de ces files : pas de pastille
  //  « 🧾 <Nr> » a l en-tete, aucun haken RE dans la colonne des Einsatztage.
  // ------------------------------------------------------------
  "lnb-rechnung-abgleich": async (page, o, g) => {
    const bereit = await rechnungenBereit(page, o, g);
    if (!bereit.ok) return { statut: "BLOCKED", grund: bereit.grund };
    const av = bereit.etat;
    const protokoll = { woche: bereit.woche, zugeordnet_vorher: (av.zugeordnet || []).map((z) => `${z.titel} · ${z.nr}${z.re ? " · RE ✓" : ""}`) };

    // 1) Trouver (ou fabriquer) un Vorschlag.
    let cible = (av.vorschlag || [])[0] || null;
    let vorbedingung = "aucune : un Vorschlag 1:1 attendait deja d etre tranche";
    let zurueck = null;   // ce qu il faudra remettre si le geste tourne court

    /** L UNIQUE porte de sortie : elle repose la facture retiree, toujours.
     *  Si rien n a ete retire, elle ne fait rien et le dit. Si la remise
     *  echoue, le motif rendu porte les deux : le defaut mesure ET le
     *  chantier laisse sans son numero, avec son numero attendu. */
    const schluss = async (statut, grund, extra = {}) => {
      const fertig = (st, gr, lu) => (gr == null ? { statut: st, lu } : { statut: st, grund: gr, lu });
      if (!zurueck) return fertig(statut, grund, { ...protokoll, vorbedingung, ...extra });
      const heim = await zumAbgleich(page, o, g);   // la remise se joue sur SON ecran
      if (!heim.ok) {
        return { statut: statut === "PASS" ? "FAIL" : statut,
          lu: { ...protokoll, vorbedingung, ...extra,
            wiederhergestellt: { baustelle: zurueck.titel, nr: zurueck.nr, ok: false, grund: heim.grund } },
          grund: `${grund || "les gestes de l ancre sont poses et relus"} — ET « ${zurueck.titel} » n a PAS pu retrouver sa facture ${zurueck.nr} : l onglet Rechnungen ne se rouvre pas (${heim.grund}). Le chantier reste sans son numero ; a reprendre au pupitre.` };
      }
      const rz = await wiederZuordnen(page, zurueck.titel, zurueck.nr);
      const lu = { ...protokoll, vorbedingung, ...extra,
        wiederhergestellt: rz.ok ? { baustelle: zurueck.titel, nr: zurueck.nr, wie: rz.wie, zeile: rz.zeile }
          : { baustelle: zurueck.titel, nr: zurueck.nr, ok: false, grund: rz.grund } };
      if (rz.ok) return fertig(statut, grund, lu);
      return { statut: statut === "PASS" ? "FAIL" : statut, lu,
        grund: `${grund || "les gestes de l ancre sont poses et relus"} — ET « ${zurueck.titel} » n a PAS retrouve sa facture ${zurueck.nr} : ${rz.grund}. Le chantier reste sans son numero et sans ses hakens RE ; a reprendre au pupitre.` };
    };

    if (!cible) {
      const kandidaten = (av.zugeordnet || []).filter((z) => EINDEUTIGE_TITEL.has(nl(z.titel)) && z.nr);
      if (!kandidaten.length) {
        return { statut: "BLOCKED", lu: protokoll,
          grund: `aucun Vorschlag 1:1 a l ecran, et aucune ligne ZUGEORDNET ne porte un chantier dont le monde ne connaisse qu UNE facture (les seuls candidats surs d etre reclasses « vorschlag » apres un retrait) : ${(av.zugeordnet || []).map((z) => z.titel).join(", ") || "section ZUGEORDNET vide"}` };
      }
      let erklaerung = [];
      for (const k of kandidaten.slice(0, 3)) {
        const klick = await zugeordnetAufhebenKlick(page, k.titel);
        if (!klick.ok) { erklaerung.push(`${k.titel} : ${klick.grund}`); continue; }
        const frage = await frageBestaetigen(page);
        if (!frage.ok) { erklaerung.push(`${k.titel} : ${frage.grund}`); continue; }
        zurueck = { titel: k.titel, nr: k.nr };
        const f = await abwarten(() => abgleichLesen(page),
          (e) => (e.vorschlag || []).some((v) => nl(v.titel) === nl(k.titel))
            || (e.manuell || []).some((v) => nl(v.titel) === nl(k.titel))
            || (e.offen || []).some((v) => nl(v.titel) === nl(k.titel)), 20);
        const neu = f.wert || await abgleichLesen(page);
        const alsVorschlag = (neu.vorschlag || []).find((v) => nl(v.titel) === nl(k.titel));
        if (alsVorschlag) {
          cible = alsVorschlag;
          vorbedingung = `la facture ${k.nr} de « ${k.titel} » a ete retiree par « ✕ aufheben » (question « ${frage.frage.titel} » confirmee) : le chantier est redevenu un Vorschlag 1:1, qui sera reconfirme a la fin du geste`;
          break;
        }
        // Reclasse ailleurs : on le remet tout de suite et on essaie le suivant.
        const rz = await wiederZuordnen(page, k.titel, k.nr);
        erklaerung.push(`${k.titel} : retire, mais reclasse « ${(neu.manuell || []).some((v) => nl(v.titel) === nl(k.titel)) ? "manuell" : "offen"} » au lieu de « vorschlag »${rz.ok ? " (remis en place)" : ` — ET NON REMIS : ${rz.grund}`}`);
        if (rz.ok) zurueck = null;
      }
      if (!cible) {
        return schluss("BLOCKED",
          `impossible de fabriquer un Vorschlag 1:1 a l ecran : ${erklaerung.join(" | ") || "aucun candidat"}`,
          { versuche: erklaerung });
      }
    }

    const titel = cible.titel;
    const nr = cible.nr || (zurueck && zurueck.nr) || "";
    const weltBetrag = (WELT_RECHNUNGEN.find((r) => nl(r.nr) === nl(nr)) || {}).betrag;

    // 2) ✕ Vorschlag ablehnen — rien ne doit etre attribue.
    const ab = await karteKnopf(page, "vorschlag", titel, "✕");
    if (!ab.ok) {
      return schluss("BLOCKED", `« ✕ Vorschlag ablehnen » indisponible sur la carte « ${titel} » : ${ab.grund}`,
        { karte: cible.txt });
    }
    const nachAb = await abwarten(() => abgleichLesen(page),
      (e) => (e.abgelehnt || []).some((v) => nl(v.titel) === nl(titel)), 20);
    const karteAb = ((nachAb.wert || {}).abgelehnt || []).find((v) => nl(v.titel) === nl(titel));
    if (!karteAb) {
      return schluss("FAIL",
        `« ${ab.text} » clique, mais « ${titel} » ne se relit pas dans la section ABGELEHNTE VORSCHLÄGE (✕) 20 s apres`);
    }
    // LA PREUVE DU REFUS SE LIT AILLEURS (cf. en-tete) : le dossier du
    // chantier, qui ne connait ni file ni classe, ne doit montrer NI numero de
    // facture a son en-tete NI haken RE sur ses jours.
    const geld = await dossierGeldLesen(page, o, titel);
    const zurueckZumAbgleich = await zumAbgleich(page, o, g);
    if (!geld.ok) {
      return schluss("BLOCKED",
        `le refus est pose, mais le dossier du Baustellen-Postfach ne se laisse pas relire pour prouver qu il n a RIEN attribue : ${geld.grund}`,
        { karte_abgelehnt: karteAb.txt });
    }
    if (geld.nr || geld.re_tage.length) {
      return schluss("FAIL",
        `« ${titel} » est refuse et le dossier lui compte pourtant de l argent : en-tete « 🧾 ${geld.nr || "—"} », haken RE sur ${geld.re_tage.length} jour(s) (${geld.re_tage.join(", ") || "—"}). Un refus ne doit RIEN attribuer (rechnungRepository.js l.141-156 : ni rechnr, ni RE).`,
        { karte_abgelehnt: karteAb.txt, dossier: geld });
    }
    if (!zurueckZumAbgleich.ok) {
      return schluss("BLOCKED",
        `le refus est pose et le dossier prouve que rien n a ete attribue, mais l onglet Rechnungen ne se rouvre pas pour la suite : ${zurueckZumAbgleich.grund}`,
        { karte_abgelehnt: karteAb.txt, dossier: geld });
    }

    // 3) ↩ Wieder als Vorschlag — la trace de refus disparait.
    const wieder = await karteKnopf(page, "abgelehnt", titel, "↩");
    if (!wieder.ok) {
      return schluss("BLOCKED", `« ↩ Wieder als Vorschlag » indisponible sur la carte refusee de « ${titel} » : ${wieder.grund}`,
        { karte_abgelehnt: karteAb.txt, dossier: geld });
    }
    const nachWieder = await abwarten(() => abgleichLesen(page),
      (e) => (e.vorschlag || []).some((v) => nl(v.titel) === nl(titel)), 20);
    const karteVor = ((nachWieder.wert || {}).vorschlag || []).find((v) => nl(v.titel) === nl(titel));
    if (!karteVor) {
      return schluss("FAIL", `« ${wieder.text} » clique, mais « ${titel} » ne redevient pas un Vorschlag 1:1 (section €) 20 s apres`,
        { karte_abgelehnt: karteAb.txt, dossier: geld });
    }
    const nochAbgelehnt = ((nachWieder.wert || {}).abgelehnt || []).some((v) => nl(v.titel) === nl(titel));

    // 4) ✓ Bestätigen & RE setzen — la Nr et le haken RE se posent.
    const best = await karteKnopf(page, "vorschlag", titel, "✓");
    if (!best.ok) {
      return schluss("BLOCKED", `« ✓ Bestätigen & RE setzen » indisponible sur la carte « ${titel} » : ${best.grund}`,
        { dossier: geld });
    }
    const nachBest = await abwarten(() => abgleichLesen(page),
      (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && (!nr || nl(z.nr) === nl(nr))), 25);
    const zeile = ((nachBest.wert || {}).zugeordnet || []).find((z) => nl(z.titel) === nl(titel));
    if (!zeile) {
      return schluss("FAIL",
        `« ${best.text} » clique, mais « ${titel} » ne se relit pas dans la section ZUGEORDNET (✓) 25 s apres — le chantier reste SANS sa facture ${nr}`,
        { karte_vorschlag: karteVor.txt, dossier: geld });
    }
    if (nr && nl(zeile.nr) !== nl(nr)) {
      return schluss("FAIL", `« ${titel} » est bien dans ZUGEORDNET mais avec « ${zeile.nr} » au lieu de « ${nr} »`,
        { zeile: zeile.txt, dossier: geld });
    }
    const betragOk = weltBetrag == null ? null : hatBetrag(zeile.txt, weltBetrag);
    if (betragOk === false) {
      return schluss("FAIL", `la ligne ZUGEORDNET de « ${titel} · ${nr} » ne relit pas ${eur(weltBetrag)} : « ${zeile.txt} »`,
        { zeile: zeile.txt, erwartet: eur(weltBetrag), dossier: geld });
    }
    if (!zeile.re) {
      return schluss("FAIL",
        `« Bestätigen & RE setzen » a pose la Nr mais la ligne porte « RE fehlt » : le haken RE n a pas ete mis (RechnungAbgleich.jsx l.446-447)`,
        { zeile: zeile.txt, dossier: geld });
    }

    return schluss("PASS", undefined, {
      baustelle: titel, rechnung: nr, betrag: weltBetrag == null ? null : eur(weltBetrag),
      abgelehnt: { knopf: ab.text, karte: karteAb.txt, chips: karteAb.chips,
        nichts_zugeordnet_laut_dossier: { nr: geld.nr || "—", re_tage: geld.re_tage, kopf: geld.kopf } },
      wiederhergestellt_als_vorschlag: { knopf: wieder.text, karte: karteVor.txt, spur_weg: !nochAbgelehnt },
      bestaetigt: { knopf: best.text, zeile: zeile.txt, re: zeile.re, dauer_s: nachBest.sekunden },
      kpi: (nachBest.wert || {}).kpi,
      weltnotiz: zurueck
        ? `la facture ${nr} de « ${titel} » a ete retiree puis REPOSEE par « Bestätigen » : le chantier retrouve son numero et son haken RE, seul le sidecar d audit passe de « manuell » a « bestätigt » (rechnungRepository.js l.85-104). La remise est verifiee une seconde fois a la sortie de l ancre.`
        : "aucun chantier du monde n a ete touche : le Vorschlag existait deja",
    });
  },

  // ------------------------------------------------------------
  //  S170 · Rechnung › Zuordnen manuell / par Leistungszeitraum / par
  //         A-Nummer / aufheben
  //
  //  QUATRE FAITS, UN SEUL PANNEAU (le 🎯, tout en haut). La Rechnung est
  //  TOUJOURS reprise de l Ausgangstabelle (§90) ; le mode change ce que le
  //  numero touche : UNE Baustelle (§133), toutes celles de la periode (§88),
  //  ou toutes celles qui portent l A-Nummer (§139). « ✕ Zuordnung aufheben »
  //  defait, apres la question de la maison.
  //
  //  L ORDRE EST CHOISI POUR NE PAS DEPLACER D ARGENT.
  //   ① MANUELL sur le chantier qui porte DEJA cette facture.
  //   ② A-NUMMER avec l A-Nummer de ce chantier : `baustellenNachAnr` filtre
  //     jour par jour sur `days[d].anr`, donc une seule cible — l ecran
  //     l annonce avant le clic (« Betroffene Baustellen (1) ») et le lot
  //     REFUSE de cliquer si le compte n est pas 1.
  //   ③ ZEITRAUM, celui qui peut toucher plusieurs chantiers : sur la semaine
  //     pre-remplie ils sont SEPT. Le lot ne joue pas ce mode-la sur le monde
  //     trouve : il BORNE Von et Bis a UN MEME JOUR, essaie les jours de la
  //     semaine jusqu a en trouver un ou l ecran n annonce QU UNE Baustelle —
  //     la sienne — et rend BLOCKED si aucun jour ne le permet. Un mode dont
  //     la couverture ne se prouve qu en deplacant six factures de la
  //     campagne n est pas un mode qu une recette a le droit de jouer.
  //   ④ AUFHEBEN sur le chantier de depart, puis remise en place.
  //
  //  ET CHAQUE MODE DOIT PROUVER QU IL A ECRIT. Les trois relisaient « le
  //  chantier porte la facture N » — c est-a-dire EXACTEMENT le critere qui
  //  avait servi a choisir la cible, donc une phrase deja vraie avant le clic :
  //  `abwarten` repondait oui a la premiere lecture, `dauer_s: 0`, et un toast
  //  d avertissement a la place de l ecriture aurait ete enregistre PASS. Le
  //  lot photographie donc le ⟲ Verlauf AVANT chaque clic et exige APRES une
  //  ligne neuve (cf. la section « 2 bis »). L aller-retour vers l onglet ⟲
  //  remonte le composant et vide le panneau 🎯 : la Rechnung est reprise au
  //  selecteur ① avant chaque mode, ce que `modusVorbereiten` fait.
  // ------------------------------------------------------------
  "lnb-rechnung-manuel-zeitraum-anr": async (page, o, g) => {
    const bereit = await rechnungenBereit(page, o, g);
    if (!bereit.ok) return { statut: "BLOCKED", grund: bereit.grund };
    const av = bereit.etat;
    const vorher = new Map((av.zugeordnet || []).map((z) => [nl(z.titel), z]));
    const protokoll = { woche: bereit.woche, zugeordnet_vorher: [...vorher.values()].map((z) => `${z.titel} · ${z.nr}`) };

    // Le chantier de travail : une ligne ZUGEORDNET dont le monde connait la
    // facture ET l A-Nummer (sans quoi le mode ③ n a pas de clef a saisir).
    const kandidat = (av.zugeordnet || [])
      .map((z) => {
        const w = WELT_RECHNUNGEN.find((r) => nl(r.nr) === nl(z.nr) && nl(r.titel) === nl(z.titel));
        return w ? { ...z, key: w.key, anr: ANR_VON_BAUSTELLE[w.key], betrag: w.betrag } : null;
      })
      .filter((z) => z && z.anr && ANZAHL_RECHNUNGEN[z.key] === 1)[0];
    if (!kandidat) {
      return { statut: "BLOCKED", lu: protokoll,
        grund: `aucune ligne ZUGEORDNET de la semaine ${bereit.woche} ne correspond a une Rechnung du monde dont la Baustelle porte une A-Nummer connue : les trois modes n auraient alors que des cibles inventees (${protokoll.zugeordnet_vorher.join(" | ") || "section ZUGEORDNET vide"})` };
    }
    const titel = kandidat.titel, nr = kandidat.nr, anr = kandidat.anr;
    const schritte = {};
    const zurueckgestellt = [];

    /** Avant chaque mode : photographier le Verlauf, revenir a l onglet
     *  Rechnungen, y reprendre la Rechnung (le selecteur ① repart a vide
     *  apres chaque aller-retour) et choisir le mode. */
    const modusVorbereiten = async (zeichen, name) => {
      const foto = await verlaufFoto(page);
      if (!foto.ok) return { ok: false, grund: `mode « ${name} » : ${foto.grund}` };
      const heim = await zumAbgleich(page, o, g);
      if (!heim.ok) return { ok: false, grund: `mode « ${name} » : ${heim.grund}` };
      const m = await panelModus(page, zeichen);
      if (!m.ok) return { ok: false, grund: `mode « ${name} » : ${m.grund}` };
      await warten(400);
      const rn = await panelSelect(page, 0, `Nr. ${nr}`);
      if (!rn.ok) {
        return { ok: false, panel: await panelLesen(page),
          grund: `« Nr. ${nr} » absente du selecteur « Rechnung aus dem Ausgang » (mode « ${name} ») : ${rn.grund}` };
      }
      await warten(400);
      return { ok: true, foto, rechnung: rn.gewaehlt, modus: m.text };
    };

    // ---- ① MANUELL (une Baustelle, sans Leistungszeitraum) -------------
    const v1 = await modusVorbereiten("🏗", "Manuell");
    if (!v1.ok) return { statut: "BLOCKED", lu: { ...protokoll, panel: v1.panel }, grund: v1.grund };
    const mNr = { gewaehlt: v1.rechnung };
    const mBst = await panelSelect(page, 1, titel);
    if (!mBst.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, panel: await panelLesen(page) },
        grund: `« ${titel} » absente du selecteur de Baustelle du mode Manuell : ${mBst.grund}` };
    }
    await warten(300);
    const panel1 = await panelLesen(page);
    const a1 = await panelAktion(page);
    if (!a1.ok) return { statut: "BLOCKED", lu: { ...protokoll, panel: panel1 }, grund: `mode Manuell : ${a1.grund}` };
    const f1 = await abwarten(() => abgleichLesen(page),
      (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)), 25);
    const z1 = ((f1.wert || {}).zugeordnet || []).find((z) => nl(z.titel) === nl(titel));
    if (!z1 || nl(z1.nr) !== nl(nr)) {
      return { statut: "FAIL", lu: { ...protokoll, panel: panel1, knopf: a1.text },
        grund: `mode Manuell : « ${a1.text} » clique, mais « ${titel} · ${nr} » ne se relit pas dans ZUGEORDNET 25 s apres (ligne lue : « ${z1 ? z1.txt : "aucune"} »)` };
    }
    // La ligne ZUGEORDNET etait deja vraie avant le clic : la PREUVE de
    // l ecriture est la ligne neuve du journal.
    const vl1 = await verlaufNeu(page, v1.foto);
    if (!vl1.ok) {
      return { statut: "FAIL", lu: { ...protokoll, panel: panel1, knopf: a1.text, zeile: z1.txt, verlauf: vl1.foto },
        grund: `mode Manuell : ${vl1.grund}. La ligne « ${titel} · ${nr} » se relit, mais elle se relisait deja AVANT le clic (c est elle qui a servi a choisir la cible) : sans ligne au Verlauf, rien ne prouve que « ${a1.text} » ait ecrit quoi que ce soit.` };
    }
    schritte.manuell = { knopf: a1.text, rechnung: mNr.gewaehlt, baustelle: mBst.gewaehlt,
      zeile: z1.txt, re: z1.re, montant_relu: kandidat.betrag == null ? null : hatBetrag(z1.txt, kandidat.betrag),
      verlauf_neu: vl1.neueste, verlauf_zeilen: `${vl1.vorher} → ${vl1.anzahl}`, dauer_s: f1.sekunden };

    // ---- ② PAR A-NUMMER (clef universelle, une seule cible ici) ---------
    const v2 = await modusVorbereiten("🔑", "Nach A-Nummer");
    if (!v2.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: v2.panel }, grund: v2.grund };
    const aNr = await panelSelect(page, 1, anr);
    if (!aNr.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: await panelLesen(page) },
        grund: `l A-Nummer « ${anr} » de « ${titel} » est absente du selecteur du mode A-Nummer : ${aNr.grund}` };
    }
    await warten(600);
    const panel2 = await panelLesen(page);
    const zahl2 = Number(((panel2.aktion || {}).text || "").match(/\((\d+)\)/) ? ((panel2.aktion || {}).text || "").match(/\((\d+)\)/)[1] : NaN);
    if (!(zahl2 === 1) || (panel2.betroffene || []).length !== 1 || !nl((panel2.betroffene || [])[0] || "").includes(nl(titel))) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panel2 },
        grund: `le mode A-Nummer annonce ${panel2.betroffene.length} chantier(s) touche(s) (« ${(panel2.betroffene || []).join(" · ")} », bouton « ${(panel2.aktion || {}).text} ») : le lot ne pose une facture que sur le chantier qui la porte deja, jamais sur un voisin` };
    }
    const a2 = await panelAktion(page);
    if (!a2.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panel2 }, grund: `mode A-Nummer : ${a2.grund}` };
    const f2 = await abwarten(() => abgleichLesen(page),
      (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)), 25);
    const z2 = ((f2.wert || {}).zugeordnet || []).find((z) => nl(z.titel) === nl(titel));
    if (!z2 || nl(z2.nr) !== nl(nr)) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, panel: panel2, knopf: a2.text },
        grund: `mode A-Nummer : « ${a2.text} » clique, mais « ${titel} · ${nr} » ne se relit pas dans ZUGEORDNET 25 s apres` };
    }
    const vl2 = await verlaufNeu(page, v2.foto);
    if (!vl2.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, panel: panel2, knopf: a2.text, zeile: z2.txt, verlauf: vl2.foto },
        grund: `mode A-Nummer : ${vl2.grund}. La ligne « ${titel} · ${nr} » se relisait deja avant le clic : sans ligne au Verlauf, rien ne prouve que « ${a2.text} » ait ecrit.` };
    }
    schritte.anr = { knopf: a2.text, a_nummer: aNr.gewaehlt, betroffene: panel2.betroffene, zeile: z2.txt, re: z2.re,
      verlauf_neu: vl2.neueste, verlauf_zeilen: `${vl2.vorher} → ${vl2.anzahl}`, dauer_s: f2.sekunden };

    // ---- ③ PAR LEISTUNGSZEITRAUM, BORNE A UN SEUL CHANTIER -------------
    //  Le Von/Bis pre-rempli couvre la semaine entiere : sept Baustellen de la
    //  campagne recevraient une facture qui n est pas la leur, et la remise ne
    //  ramenerait que le NUMERO (l audit reecrit, les cloches parties, les
    //  hakens RE poses restent). On cherche donc un JOUR ou l ecran n annonce
    //  qu une seule Baustelle, la notre, et on refuse de cliquer sinon.
    const v3 = await modusVorbereiten("🗓", "Leistungszeitraum");
    if (!v3.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: v3.panel }, grund: v3.grund };
    await warten(400);
    const tage3 = await panelSelectOptionen(page, 1);   // le selecteur « Von »
    if (!tage3.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: await panelLesen(page) },
        grund: `mode Leistungszeitraum : ${tage3.grund} — sans Von/Bis, le lot ne peut pas borner la periode a un seul chantier` };
    }
    let panel3 = null, tag3 = null;
    const versuche3 = [];
    for (const opt of tage3.optionen) {
      const sv = await panelSelectWert(page, 1, opt.wert);
      const sb = await panelSelectWert(page, 2, opt.wert);
      if (!sv.ok || !sb.ok) { versuche3.push(`${opt.text} : ${(sv.grund || sb.grund)}`); continue; }
      await warten(700);
      const p = await panelLesen(page);
      const ziele = (p.betroffene || []).map((c) => norm(c).replace(/^🏗\s*/, "").split(" · ")[0]);
      versuche3.push(`${opt.text} → ${ziele.length} (${ziele.join(", ") || "aucune"})`);
      if (ziele.length === 1 && nl(ziele[0]) === nl(titel)) { panel3 = p; tag3 = opt; break; }
    }
    if (!tag3) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, versuche: versuche3 },
        grund: `aucun jour de la semaine ${bereit.woche} ne couvre « ${titel} » SEUL : le mode Leistungszeitraum ne pourrait donc se jouer qu en posant ${nr} sur des chantiers voisins de la campagne VT2609 — ce que le lot s interdit (l argent d un chantier ne se deplace pas pour une preuve d ecran). Jours essayes : ${versuche3.join(" | ")}` };
    }
    const cibles3 = [titel];
    const a3 = await panelAktion(page);
    if (!a3.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panel3 }, grund: `mode Leistungszeitraum : ${a3.grund}` };
    const f3 = await abwarten(() => abgleichLesen(page),
      (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)), 30);
    const nach3 = f3.wert || await abgleichLesen(page);
    const gesetzt3 = cibles3.filter((c) => (nach3.zugeordnet || []).some((z) => nl(z.titel) === nl(c) && nl(z.nr) === nl(nr)));
    const vl3 = await verlaufNeu(page, v3.foto);
    if (!vl3.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, panel: panel3, knopf: a3.text, verlauf: vl3.foto },
        grund: `mode Leistungszeitraum : ${vl3.grund}. La ligne « ${titel} · ${nr} » se relisait deja avant le clic : sans ligne au Verlauf, rien ne prouve que « ${a3.text} » ait ecrit.` };
    }
    schritte.zeitraum = { knopf: a3.text, zeitraum: `${tag3.text} → ${tag3.text}`,
      angekuendigt: panel3.betroffene, gesetzt: gesetzt3,
      zeilen: (nach3.zugeordnet || []).filter((z) => cibles3.some((c) => nl(c) === nl(z.titel))).map((z) => z.txt),
      verlauf_neu: vl3.neueste, verlauf_zeilen: `${vl3.vorher} → ${vl3.anzahl}`,
      versuche: versuche3, dauer_s: f3.sekunden };

    // La lecture du Verlauf a laisse l ecran sur l onglet ⟲ : le filet et le
    // geste ④ se jouent dans la section ZUGEORDNET, il faut y revenir.
    const heim3 = await zumAbgleich(page, o, g);
    if (!heim3.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte },
        grund: `les trois modes sont poses et relus, mais l onglet Rechnungen ne se rouvre pas pour le geste « ✕ aufheben » : ${heim3.grund}` };
    }

    // ------------------------------------------------------------
    //  LE FILET : ET SI L ECRAN AVAIT TOUCHE PLUS QU IL N ANNONCAIT ?
    //  Le mode ③ est borne a un seul chantier, annonce avant le clic — mais
    //  une annonce n est pas une garantie. On compare donc la section
    //  ZUGEORDNET d AVANT a celle d APRES et on remet tout chantier dont le
    //  numero a bouge. Deux cas, et le second est celui qu on oublie : un
    //  chantier qui portait UNE AUTRE facture doit la retrouver ; un chantier
    //  qui n en portait AUCUNE (file « OHNE RECHNUNG IM REGISTER ») doit
    //  redevenir vide, sans quoi le lot laisse de l argent sur un chantier qui
    //  n en avait pas. Le retrait passe par la question de la maison.
    // ------------------------------------------------------------
    const beruehrt3 = (nach3.zugeordnet || [])
      .filter((z) => nl(z.titel) !== nl(titel))
      .filter((z) => { const alt = vorher.get(nl(z.titel)); return !alt || nl(alt.nr) !== nl(z.nr); })
      .map((z) => z.titel);
    for (const c of beruehrt3) {
      const alt = vorher.get(nl(c));
      const jetzt = (nach3.zugeordnet || []).find((z) => nl(z.titel) === nl(c));
      if (!jetzt) continue;
      if (alt && nl(jetzt.nr) === nl(alt.nr)) continue;
      if (alt) {
        const rz = await wiederZuordnen(page, c, alt.nr);
        zurueckgestellt.push({ baustelle: c, zurueck_auf: alt.nr, ok: rz.ok, wie: rz.wie || rz.grund });
        continue;
      }
      // Ce chantier ne portait AUCUNE facture avant le geste : on la retire.
      const k = await zugeordnetAufhebenKlick(page, c);
      if (!k.ok) { zurueckgestellt.push({ baustelle: c, zurueck_auf: "aucune facture", ok: false, wie: k.grund }); continue; }
      const fr = await frageBestaetigen(page);
      if (!fr.ok) { zurueckgestellt.push({ baustelle: c, zurueck_auf: "aucune facture", ok: false, wie: fr.grund }); continue; }
      const weg = await abwarten(() => abgleichLesen(page),
        (e) => !(e.zugeordnet || []).some((z) => nl(z.titel) === nl(c)), 20);
      zurueckgestellt.push({ baustelle: c, zurueck_auf: "aucune facture (etat d avant : file OHNE RECHNUNG)",
        ok: weg.ok, wie: weg.ok ? "« ✕ aufheben » confirme" : `la ligne « ${c} » se relit encore 20 s apres le retrait confirme` });
    }
    const nichtZurueck = zurueckgestellt.filter((r) => !r.ok);
    if (nichtZurueck.length) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt },
        grund: `le mode Leistungszeitraum a pose ${nr} sur ${gesetzt3.length} chantier(s) et ${nichtZurueck.length} n a PAS pu etre remis a son numero d origine : ${nichtZurueck.map((r) => `${r.baustelle} → ${r.zurueck_auf} (${r.wie})`).join(" | ")}` };
    }
    if (gesetzt3.length !== cibles3.length) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt },
        grund: `le mode Leistungszeitraum annoncait ${cibles3.length} chantier(s) (« ${cibles3.join(" · ")} ») et seuls ${gesetzt3.length} portent ${nr} 30 s apres le clic` };
    }

    // ---- ④ ✕ ZUORDNUNG AUFHEBEN (avec la question de la maison) ---------
    const auf = await zugeordnetAufhebenKlick(page, titel);
    if (!auf.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, zurueckgestellt },
        grund: `« ✕ aufheben » indisponible sur la ligne « ${titel} » : ${auf.grund}` };
    }
    const frage = await frageBestaetigen(page);
    if (!frage.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, zurueckgestellt },
        grund: `« ✕ aufheben » clique sur « ${titel} » mais la question de la maison ne s est pas laissee confirmer : ${frage.grund}` };
    }
    const f4 = await abwarten(() => abgleichLesen(page),
      (e) => !(e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)), 25);
    if (!f4.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt, frage: frage.frage },
        grund: `« ${auf.text} » confirme, mais « ${titel} · ${nr} » se relit ENCORE dans ZUGEORDNET 25 s apres` };
    }
    schritte.aufheben = { knopf: auf.text, frage: frage.frage.titel, frage_text: frage.frage.text,
      frage_details: frage.frage.details, bestaetigt_mit: frage.frage.okText, dauer_s: f4.sekunden };

    // Remise du chantier de travail.
    const rzEnd = await wiederZuordnen(page, titel, nr);
    zurueckgestellt.push({ baustelle: titel, zurueck_auf: nr, ok: rzEnd.ok, wie: rzEnd.wie || rzEnd.grund });
    if (!rzEnd.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt },
        grund: `les quatre gestes sont poses et relus, mais « ${titel} » n a PAS pu retrouver sa facture ${nr} : ${rzEnd.grund}. Le chantier reste SANS Rechnung — a reprendre au pupitre.` };
    }

    return { statut: "PASS", lu: {
      ...protokoll,
      baustelle: titel, rechnung: nr, a_nummer: anr,
      schritte,
      zurueckgestellt,
      weltnotiz: `le monde retrouve son etat : « ${titel} » porte de nouveau ${nr} avec son haken RE (${rzEnd.wie}). AUCUN chantier voisin n a ete touche : les trois modes ont ete joues sur le seul chantier qui portait deja cette facture, le mode Leistungszeitraum borne au ${tag3.text} (l ecran n y annoncait qu une Baustelle), et le filet a compare la section ZUGEORDNET d avant et d apres — ${zurueckgestellt.length ? `${zurueckgestellt.length} chantier(s) remis` : "rien a remettre"}. Deux nuances restent, et elles ne s effacent pas : le sidecar d audit de « ${titel} » est reecrit « manuell » avec l acteur de la sonde (rechnungRepository.js l.113-121), et la remise passe par « Zuordnen & RE setzen », qui pose le haken RE sur TOUS les jours du Kasten (setRechnung, hooks.js l.184-192), la ou le Leistungszeitraum ne l avait pose que sur les jours couverts — le chantier peut donc ressortir avec un RE de plus qu avant, jamais avec un de moins.`,
    } };
  },

  // ------------------------------------------------------------
  //  S170 · Tankbelege › Zuordnen (manuell / Zeitraum / A-Nr), freigeben /
  //         verwerfen, löschen
  //
  //  LE LOT FABRIQUE SA PROPRE PIECE, ET NE TOUCHE AUCUNE PIECE DU MONDE.
  //  Le profil lnb ne depose pas de Tankbeleg depuis le LN-Management (il
  //  arrive du Kraftstoff), mais il le peut depuis le Baustellen-Postfach
  //  (DARF_TANK porte « lnb »). On y cree donc un Tankbeleg a 0,07 € — assez
  //  petit pour ne rien dire de faux sur la rentabilite d un chantier, assez
  //  singulier pour rester reconnaissable — et c est sur LUI que les gestes se
  //  jouent, avant qu il reparte a la corbeille.
  //
  //  L ENCHAINEMENT SUIT LA VIE DE LA PIECE :
  //    a. creee au Postfach, donc DEJA rattachee (Zeitraum d un jour) ;
  //    b. « ✕ Zuordnung aufheben » sur sa ligne : elle tombe dans
  //       « TANKBELEGE OHNE KASTEN » (⛽) — c est la premiere preuve ;
  //    c. « 🛠 Ein Kasten » + note : la ligne porte « 🛠 <Baustelle> » et la
  //       note « … manuell » ;
  //    d. « 🗓 Leistungszeitraum » : la note devient « … zeitraum » ;
  //    e. « 🔑 Nach A-Nummer » : la note devient « … anr » ;
  //    f. retrait final, puis retour de la piece a la corbeille par le 🗑 du
  //       dossier.
  //
  //  APRES LE PREMIER RETRAIT, LA PIECE N A PLUS DE NOM. `tankbelegAufheben`
  //  efface le rec de Zuordnung, et la note vit sur ce rec : la carte « ohne
  //  Kasten » ne rend d ailleurs sa note que `b.zugeordnet && b.note`. Les
  //  quatre reperages par la note ne pouvaient donc QUE rendre FAIL. La piece
  //  se reconnait desormais a son montant ; la note reste la PREUVE qu un mode
  //  a ecrit (chaque mode pose la sienne, et le verdict l exige).
  //
  //  LE PAS « … zeitraum » N EST PAS UN PAS DE PLUS, C EST UN AUTRE FAIT. Se
  //  contenter de « la piece est dans au moins un Kasten » apres le mode ③
  //  revient a relire une phrase deja vraie depuis le mode ② : c est la NOTE
  //  neuve qu il faut exiger, et un mode « plusieurs Kästen » qui n en annonce
  //  qu un ne prouve pas ce que la fiche promet — le lot rend alors BLOCKED.
  //
  //  TROIS PORTES DE LA FICHE NE SE JOUENT PAS, ET LE VERDICT LES NOMME (voir
  //  l en-tete du fichier) : `freigeben` et `verwerfen` n ont ni producteur ni
  //  bouton ; « 🗑 Datei löschen » est offert mais rendrait la piece d essai
  //  injoignable — plus de fichier, donc plus de carte au LN-Management ; plus
  //  de Zuordnung, donc plus de ligne au dossier — et le lot ne pourrait plus
  //  la retirer. L ancre rend donc BLOCKED en le disant, avec les quatre
  //  gestes joues et relus dans `lu`.
  // ------------------------------------------------------------
  "lnb-tankbeleg": async (page, o, g) => {
    const neu = await tankbelegAnlegen(page, o, g, "TB");
    if (!neu.ok) return { statut: "BLOCKED", grund: `impossible de fabriquer le Tankbeleg d essai au Baustellen-Postfach : ${neu.grund}` };
    const note = neu.notiz;
    const stueck = { notiz: note, baustelle: neu.baustelle, kastenWert: neu.kastenWert };
    const such = { muster: TB_BETRAG_MUSTER };
    const schritte = { vorbedingung: `Tankbeleg d essai cree au Baustellen-Postfach de « ${neu.baustelle} » (${eur(0.07)}, note « ${note} », ${neu.ziele} cible(s)) : ${neu.zeile}` };
    /** Quoi qu il arrive ensuite, la piece d essai repart — et si elle ne
     *  repart pas, le rapport NOMME le debris au lieu de dire « retiree ». */
    const schluss = async (statut, grund, extra = {}) => {
      const putz = await tankbelegAufraeumen(page, o, g, stueck);
      const lu = { ...schritte, ...extra,
        aufgeraeumt: putz.ok ? (putz.wie || "retiree") : `NON RETIREE : ${putz.grund}` };
      if (putz.ok) return { statut, grund, lu };
      return { statut: statut === "PASS" ? "FAIL" : statut, lu,
        grund: `${grund || "les gestes de l ancre sont poses et relus"} — ET la piece d essai n a PAS ete retiree : ${putz.grund}` };
    };

    const ecran = await zumLnManagement(page, o);
    if (!ecran.ok) return schluss("BLOCKED", ecran.grund);
    const w = await wocheWaehlen(page, tagVon(g));
    if (!w.ok) return schluss("BLOCKED", w.grund);
    const r = await reiter(page, "tankbeleg");
    if (!r.ok) return schluss("BLOCKED", r.grund);
    schritte.woche = w.woche;

    const av = await tankbelegeLesen(page);
    schritte.kpi_vorher = av.kpi;
    const imKasten = (av.proKasten || []).some((grp) => grp.zeilen.some((z) => istTestBeleg(z)));
    const ohne = (av.ohneKasten || []).some((c) => istTestBeleg(c.txt));
    if (!imKasten && !ohne) {
      return schluss("BLOCKED",
        `le Tankbeleg d essai « ${note} » a ete relu au Postfach mais l onglet Tankbelege de la semaine ${w.woche} ne le montre ni dans « ohne Kasten » ni « pro Baustellenkasten »`,
        { onglet: { ohneKasten: (av.ohneKasten || []).length, proKasten: (av.proKasten || []).map((x) => x.baustelle) } });
    }
    // LE MONTANT DOIT DESIGNER UNE SEULE PIECE. S il en designe deux, un lauf
    // precedent a laisse un debris : le lot ne devine pas laquelle est la
    // sienne, il le dit (et nomme ce qu il a vu).
    // (Une piece RATTACHEE a plusieurs Kästen a une ligne par Kasten : les
    //  groupes ne se comptent donc pas, seule leur presence compte.)
    const gleicheKarten = (av.ohneKasten || []).filter((c) => istTestBeleg(c.txt)).map((c) => c.txt);
    const gleicheZeilen = [...new Set((av.proKasten || []).flatMap((grp) => grp.zeilen).filter((z) => istTestBeleg(z)))];
    if (gleicheKarten.length > 1 || (gleicheKarten.length >= 1 && gleicheZeilen.length >= 1)) {
      return schluss("BLOCKED",
        `l onglet Tankbelege montre plus d une piece a ${eur(0.07)} : le lot ne devine pas laquelle est la sienne. Un lauf precedent a laisse un debris — a reprendre au pupitre (Kraftstoff › Belege).`,
        { gefunden: { ohne_kasten: gleicheKarten, pro_kasten: gleicheZeilen } });
    }

    // ---- b. ✕ Zuordnung aufheben (depuis la ligne « pro Kasten ») -------
    if (imKasten) {
      const k = await tbZeileKnopf(page, such, "✕");
      if (!k.ok) return schluss("BLOCKED", `« ✕ aufheben » indisponible sur la ligne du Tankbeleg d essai : ${k.grund}`);
      const frage = await frageBestaetigen(page);
      if (!frage.ok) return schluss("BLOCKED", `« ✕ aufheben » clique mais la question de la maison ne s est pas laissee confirmer : ${frage.grund}`);
      // LA NOTE EST MORTE AVEC LA ZUORDNUNG : la carte se cherche au montant.
      const f = await abwarten(() => tankbelegeLesen(page),
        (t) => (t.ohneKasten || []).some((c) => istTestBeleg(c.txt)), 25);
      if (!f.ok) {
        return schluss("FAIL", `« ${k.text} » confirme, mais le Tankbeleg d essai (${eur(0.07)}) n apparait pas dans « TANKBELEGE OHNE KASTEN » 25 s apres`,
          { frage: frage.frage });
      }
      const karteWeg = (f.wert.ohneKasten || []).find((c) => istTestBeleg(c.txt)) || {};
      schritte.aufheben = { knopf: k.text, frage: frage.frage.titel, frage_details: frage.frage.details,
        bestaetigt_mit: frage.frage.okText, karte: karteWeg.txt,
        notiz_weg: !nl(karteWeg.txt || "").includes(nl(note)), dauer_s: f.sekunden };
    } else {
      schritte.aufheben = { uebersprungen: "la piece etait deja « ohne Kasten » a l arrivee sur l onglet" };
    }

    // Les Kästen offerts par la fiche (ceux de la semaine affichee).
    const karteJetzt = (await tankbelegeLesen(page)).ohneKasten.find((c) => istTestBeleg(c.txt));
    if (!karteJetzt) return schluss("FAIL", `la carte du Tankbeleg d essai (${eur(0.07)}) a disparu de « ohne Kasten » avant la Zuordnung`);
    schritte.knopfe_der_karte = karteJetzt.knopfe;
    // La fiche annonce-t-elle une liberation a donner ? (cf. en-tete, ①②)
    schritte.freigabe_knopf = (karteJetzt.knopfe || []).find((t) => /freigeb|verwerf/i.test(t)) || null;

    // ---- c. 🛠 Ein Kasten (manuell) -------------------------------------
    const oeff1 = await tbKarteKnopf(page, such, karteJetzt.zugeordnet ? "✎" : "🛠");
    if (!oeff1.ok) return schluss("BLOCKED", `la fiche de Zuordnung ne s ouvre pas : ${oeff1.grund}`);
    await warten(600);
    const m1 = await tbFicheGeste(page, "modus", "🛠");
    if (!m1.ok) return schluss("BLOCKED", `mode « Ein Kasten » : ${m1.grund}`);
    await warten(400);
    const ziel1 = await tbFicheGeste(page, "select", { idx: 0, teil: neu.baustelle });
    if (!ziel1.ok) return schluss("BLOCKED", `le Baustellenkasten « ${neu.baustelle} » n est pas offert par la fiche : ${ziel1.grund}`);
    await tbFicheGeste(page, "notiz", `${note} manuell`);
    await warten(300);
    const fiche1 = await tbFicheLesen(page);
    const s1 = await tbFicheGeste(page, "senden");
    if (!s1.ok) return schluss("BLOCKED", `mode « Ein Kasten » : ${s1.grund}`, { fiche: fiche1 });
    const c1 = await abwarten(() => tankbelegeLesen(page),
      (t) => (t.proKasten || []).some((grp) => nl(grp.baustelle).includes(nl(neu.baustelle))
        && grp.zeilen.some((z) => istTestBeleg(z) && nl(z).includes(nl(`${note} manuell`)))), 25);
    if (!c1.ok) {
      return schluss("FAIL", `mode « Ein Kasten » : « ${s1.text} » clique, mais le Tankbeleg d essai ne se relit pas sous « 🛠 ${neu.baustelle} » avec sa note « ${note} manuell » 25 s apres`, { fiche: fiche1 });
    }
    const grp1 = c1.wert.proKasten.find((grp) => nl(grp.baustelle).includes(nl(neu.baustelle)));
    schritte.manuell = { knopf: s1.text, kasten: ziel1.gewaehlt, notiz: `${note} manuell`,
      zeile: grp1.zeilen.find((z) => istTestBeleg(z)), dauer_s: c1.sekunden };

    // ---- d. 🗓 Leistungszeitraum ----------------------------------------
    //  CE QUI SE MESURE ICI EST LA NOTE, PAS LA PRESENCE. « la piece est dans
    //  au moins un Kasten » est vrai depuis le pas c : la condition serait
    //  remplie a la premiere lecture, `dauer_s: 0`, sans qu aucune ecriture
    //  n ait eu lieu. Seule la note « … zeitraum » est posee par CE geste.
    //  Et un mode « plusieurs Kästen » qui n en annonce qu un ne prouve pas ce
    //  que la fiche promet : le lot rend alors BLOCKED en le nommant.
    const oeff2 = await tbZeileKnopf(page, such, "✎");
    if (!oeff2.ok) return schluss("BLOCKED", `« ✎ ändern » indisponible sur la ligne du Tankbeleg d essai : ${oeff2.grund}`);
    await warten(600);
    const m2 = await tbFicheGeste(page, "modus", "🗓");
    if (!m2.ok) return schluss("BLOCKED", `mode « Leistungszeitraum » : ${m2.grund}`);
    await warten(700);
    const fiche2 = await tbFicheLesen(page);
    if (!fiche2.da || !(fiche2.betroffene || []).length) {
      return schluss("BLOCKED", `le mode Leistungszeitraum de la fiche n annonce aucun Kasten pour le Von/Bis pre-rempli : rien ne serait ecrit (LnManagementView.jsx l.1253-1259)`, { fiche: fiche2 });
    }
    if ((fiche2.betroffene || []).length < 2) {
      return schluss("BLOCKED",
        `le mode Leistungszeitraum n annonce qu UN Kasten (« ${(fiche2.betroffene || []).join(" · ")} ») pour le Von/Bis pre-rempli : le joue ne dirait rien de plus que le mode « Ein Kasten » deja pose, et la fiche promet « plusieurs Kästen » (Wortlaut §131). Il manque une semaine ou au moins deux chantiers sont actifs sur la periode.`,
        { fiche: fiche2 });
    }
    await tbFicheGeste(page, "notiz", `${note} zeitraum`);
    const s2 = await tbFicheGeste(page, "senden");
    if (!s2.ok) return schluss("BLOCKED", `mode « Leistungszeitraum » : ${s2.grund}`, { fiche: fiche2 });
    const c2 = await abwarten(() => tankbelegeLesen(page),
      (t) => (t.proKasten || []).some((grp) => grp.zeilen.some((z) => istTestBeleg(z) && nl(z).includes(nl(`${note} zeitraum`)))), 25);
    const nach2 = c2.wert || await tankbelegeLesen(page);
    const gruppen2 = (nach2.proKasten || []).filter((grp) => grp.zeilen.some((z) => istTestBeleg(z)));
    const zeile2 = gruppen2.flatMap((x) => x.zeilen).find((z) => istTestBeleg(z));
    if (!c2.ok) {
      return schluss("FAIL",
        `mode « Leistungszeitraum » : « ${s2.text} » clique, mais aucune ligne du Tankbeleg d essai ne relit sa nouvelle note « ${note} zeitraum » 25 s apres (lue : « ${zeile2 || "aucune"} », ${gruppen2.length} Kasten/Kästen)`,
        { fiche: fiche2 });
    }
    schritte.zeitraum = { knopf: s2.text, angekuendigt: fiche2.betroffene, kaesten: gruppen2.map((x) => x.baustelle),
      notiz: `${note} zeitraum`, zeile: zeile2, dauer_s: c2.sekunden };

    // ---- e. 🔑 Nach A-Nummer --------------------------------------------
    const oeff3 = await tbZeileKnopf(page, such, "✎");
    if (!oeff3.ok) return schluss("BLOCKED", `« ✎ ändern » indisponible avant le mode A-Nummer : ${oeff3.grund}`);
    await warten(600);
    const m3 = await tbFicheGeste(page, "modus", "🔑");
    if (!m3.ok) return schluss("BLOCKED", `mode « Nach A-Nummer » : ${m3.grund}`);
    await warten(700);
    let fiche3 = await tbFicheLesen(page);
    // Choisir une A-Nummer : celle du chantier d essai si elle est offerte.
    const weltKey = (DATENSATZ.baustellen || []).find((b) => nl(baustelleName(b.key)) === nl(neu.baustelle));
    const anrWunsch = weltKey ? ANR_VON_BAUSTELLE[weltKey.key] : null;
    let anrGewaehlt = null;
    if (anrWunsch) {
      const a = await tbFicheGeste(page, "select", { idx: 0, teil: anrWunsch });
      if (a.ok) anrGewaehlt = a.gewaehlt;
    }
    if (!anrGewaehlt) {
      const a = await tbFicheGeste(page, "select", { idx: 0, teil: "A-" });
      if (!a.ok) {
        return schluss("BLOCKED", `le mode A-Nummer n offre aucune A-Nummer a choisir (${a.grund})`, { fiche: fiche3 });
      }
      anrGewaehlt = a.gewaehlt;
    }
    await warten(700);
    fiche3 = await tbFicheLesen(page);
    if (!(fiche3.betroffene || []).length) {
      return schluss("BLOCKED", `le mode A-Nummer annonce « ${(fiche3.betroffene || []).join(" · ") || "aucune Baustelle"} » pour « ${anrGewaehlt} » : rien ne serait ecrit`, { fiche: fiche3 });
    }
    await tbFicheGeste(page, "notiz", `${note} anr`);
    const s3 = await tbFicheGeste(page, "senden");
    if (!s3.ok) return schluss("BLOCKED", `mode « Nach A-Nummer » : ${s3.grund}`, { fiche: fiche3 });
    const c3 = await abwarten(() => tankbelegeLesen(page),
      (t) => (t.proKasten || []).some((grp) => grp.zeilen.some((z) => istTestBeleg(z) && nl(z).includes(nl(`${note} anr`))))
        || (t.ohneKasten || []).some((c) => istTestBeleg(c.txt) && nl(c.txt).includes(nl(`${note} anr`))), 25);
    const nach3 = c3.wert || await tankbelegeLesen(page);
    const gruppen3 = (nach3.proKasten || []).filter((grp) => grp.zeilen.some((z) => istTestBeleg(z)));
    const zeile3 = gruppen3.flatMap((x) => x.zeilen).find((z) => istTestBeleg(z));
    if (!zeile3 || !nl(zeile3).includes(nl(`${note} anr`))) {
      return schluss("FAIL", `mode « Nach A-Nummer » : « ${s3.text} » clique, mais la ligne du Tankbeleg d essai ne relit pas sa nouvelle note « ${note} anr » 25 s apres (lue : « ${zeile3 || "aucune"} »)`, { fiche: fiche3 });
    }
    schritte.anr = { knopf: s3.text, a_nummer: anrGewaehlt, angekuendigt: fiche3.betroffene,
      kaesten: gruppen3.map((x) => x.baustelle), zeile: zeile3, dauer_s: c3.sekunden };

    // ---- f. retrait final -----------------------------------------------
    const k4 = await tbZeileKnopf(page, such, "✕");
    if (!k4.ok) return schluss("BLOCKED", `« ✕ aufheben » indisponible pour le retrait final : ${k4.grund}`);
    const frage4 = await frageBestaetigen(page);
    if (!frage4.ok) return schluss("BLOCKED", `la question du retrait ne s est pas laissee confirmer : ${frage4.grund}`);
    const f4 = await abwarten(() => tankbelegeLesen(page),
      (t) => (t.ohneKasten || []).some((c) => istTestBeleg(c.txt)), 25);
    if (!f4.ok) return schluss("FAIL", `apres le retrait confirme, le Tankbeleg d essai (${eur(0.07)}) n apparait pas dans « TANKBELEGE OHNE KASTEN »`);
    schritte.retrait_final = { knopf: k4.text, frage: frage4.frage.titel, dauer_s: f4.sekunden };

    // ---- « 🗑 Datei löschen » : offert, et pourtant NON JOUE --------------
    //  Le bouton existe sur la carte (LnManagementView.jsx l.1320) et le lot
    //  pourrait le cliquer : c est sa propre piece. Mais `tankbelegDateien`
    //  ne garde que les Belege portant un fichier (management.js l.828) et le
    //  dossier ne liste que ceux qui ont une Zuordnung (logic.js l.244-248) —
    //  la piece n aurait plus AUCUNE porte d ecran, et resterait pour toujours
    //  dans `state:fuelreq`, une de plus a chaque rejeu. Le lot refuse : une
    //  couverture d ecran ne vaut pas un debris dans le monde joue.
    const delKnopf = (await tankbelegeLesen(page)).ohneKasten.find((c) => istTestBeleg(c.txt));
    schritte.datei_loeschen = {
      gespielt: false,
      knopf_am_bildschirm: (delKnopf && (delKnopf.knopfe || []).find((t) => t.startsWith("🗑"))) || null,
      grund: "joue sur la piece d essai, « 🗑 Datei löschen » la rendrait injoignable (sans fichier elle quitte la liste du LN-Management, sans Zuordnung elle a deja quitte le dossier) : le lot ne pourrait plus la retirer et laisserait un Beleg orphelin dans state:fuelreq a chaque rejeu. Le retrait complet par le 🗑 du dossier appelle la MEME porte tankbelegDateiLoeschen en deuxieme maillon (BaustellenPostfach.jsx l.966-972), mais lui laisse la maison propre.",
    };

    // Le Verlauf du LN-Management doit porter la trace des gestes poses.
    const v = await reiter(page, "verlauf");
    if (v.ok) {
      schritte.verlauf = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⟲");
        if (!sec) return null;
        return [...sec.querySelectorAll(".ln-verlauf > *")].slice(0, 6).map((x) => n(x.innerText).slice(0, 160));
      });
    }

    await schreibungenAbwarten(page, 60);
    return schluss("BLOCKED",
      `quatre gestes de la fiche sont poses et relus (aufheben, Ein Kasten, Leistungszeitraum, Nach A-Nummer, chacun sur sa propre marque) ; TROIS ne se jouent pas et l ancre ne se declare donc pas verte. ① « freigeben » et ② « verwerfen » ne sont offerts par AUCUN ecran : tankbelegZuordnungFreigeben / …Verwerfen (managementRepository.js l.812-841) ne sont appelees par aucun composant et ne s appliquent qu a une Zuordnung « automatisch:true », qu aucune porte de l app n ecrit jamais. ③ « 🗑 Datei löschen » est offert mais rendrait la piece d essai injoignable — le lot ne laisse pas un Beleg orphelin dans le monde joue pour une couverture d ecran.`,
      {
        freigeben_verwerfen: {
          am_bildschirm: false,
          gesucht: "un bouton de la carte ou de la ligne commencant par « ✓ » / contenant « freigeb » ou « verwerf »",
          gefunden: schritte.freigabe_knopf,
          grund: "aucune Zuordnung n est jamais posee avec « automatisch:true » (tankbelegZuordnen et tankbelegMehrfachZuordnen posent un geste HUMAIN, qui vaut tout de suite) : la proposition machine que ces deux portes liberent n existe pas a l ecran",
        },
      });
  },

  // ------------------------------------------------------------
  //  S171 · Baustellen-Postfach › Dokument hinzufügen (LN / Rechnung /
  //         Tankbeleg unifié)
  //
  //  TROIS ONGLETS, TROIS VRAIS MOTEURS. Le Postfach n est pas un magasin :
  //  chaque ajout appelle la porte deja decrite ailleurs (lnHochladen +
  //  boxManuellZuordnen, rechnungRepository.zeitraumZuordnen,
  //  tankbelegDirektAnlegen + tankbelegMehrfachZuordnen). Les trois sont
  //  offerts a lnb (DARF_LN / DARF_RECH / DARF_TANK, l.62-64) ; la PHOTO ne
  //  l est pas (DARF_FOTO, l.70), et le lot le VERIFIE au lieu de le croire.
  //
  //  LE LEISTUNGSNACHWEIS NE SE DEPOSE PAS, ET VOICI POURQUOI.
  //  Trois ecritures partent d un seul depot (`addLn`, BaustellenPostfach.jsx
  //  l.255-282), et AUCUNE des trois ne se defait a l ecran :
  //   ① `lnHochladen` construit un rec NEUF et `setRec` remplace la cle en
  //     entier (managementRepository.js l.648-663 et l.71-76). Un jour dont le
  //     LN a ete DEMANDE (`st:"angefordert"`), REFUSE (`st:"abgelehnt"` + son
  //     motif et son Sakra) ou dont la piece attend au `dateiPapierkorb` perd
  //     tout cela en silence — et le binaire garde devient irrecuperable.
  //   ② `boxManuellZuordnen` REECRIT la box du chantier (`${tag}|${bi}|box`,
  //     l.534-547) : le Leistungszeitraum pose par la campagne est remplace.
  //   ③ `updateWeek` coche `days[d].ln` sur tous les jours vises.
  //  Et la seule porte de retour de l ecran, « 🗑 LN entfernen » (l.864-886),
  //  efface les LN de TOUS les jours du chantier et decoche TOUS les hakens :
  //  elle ne defait pas le depot, elle detruit le dossier.
  //
  //  UN JOUR « LIBRE » NE SE LIT PAS SUR DEUX COLONNES. La colonne LN ne dit
  //  que le haken (`isX(D.ln) || st ∈ {geprueft, akzeptiert}`, logic.js l.197)
  //  et la colonne Datei que `rec.fileId` : un rec « angefordert » ou
  //  « abgelehnt » passe les deux. La colonne « Zugeordnet von » est, elle, le
  //  temoin direct du rec (`herkunftText(rec)`, l.213) — le lot la lit, avec la
  //  colonne Status, et ne retient un jour que si les QUATRE sont vides.
  //  Meme alors il ne depose rien : il NOMME le jour retenu et rend BLOCKED.
  //
  //  CE QUI SE JOUE QUAND MEME. La Rechnung : le lot repose le numero que le
  //  chantier porte DEJA, sur un seul jour et un seul chantier (le panneau
  //  l annonce, et le lot refuse si la cible n est pas unique). Le Tankbeleg :
  //  le lot fabrique le sien a 0,07 € et le retire par le 🗑 du dossier.
  //  Les deux sont reels et reversibles ; le verdict de l ancre reste BLOCKED
  //  tant que la porte LN n a pas de quoi se jouer sans detruire.
  // ------------------------------------------------------------
  "lnb-postfach-dokument": async (page, o, g) => {
    const ecran = await zumPostfach(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const liste = await postfachBaustellen(page);
    if (!liste.da || !liste.optionen.length) {
      return { statut: "BLOCKED", grund: "le Baustellen-Postfach n offre aucun chantier dans son selecteur « 🗂 Baustelle »" };
    }
    const tag = tagVon(g);
    const labels = tagLabelsVon(tag);
    const kandidaten = liste.optionen.filter((op) => /VT2609-B0\d/i.test(op.text));
    const versuche = (kandidaten.length ? kandidaten : liste.optionen).slice(0, 10);

    // Un jour est « vierge » quand les QUATRE colonnes du tableau se taisent :
    // pas de haken LN, pas de piece, pas de Status, et surtout pas de
    // « Zugeordnet von » — cette derniere est le temoin direct d un rec
    // `state:ln` a cette cle (herkunftText, logic.js l.213).
    const vierge = (t) => !t.ln && !t.datei
      && (!norm(t.status) || norm(t.status) === "—")
      && (!norm(t.herkunft) || norm(t.herkunft) === "—");

    // Un dossier qui porte le jour du lauf ET un jour vierge (pour l onglet ✅).
    let gewaehlt = null, dossier = null, freierTag = null, mitTag = null;
    const gesehen = [];
    for (const op of versuche) {
      const s = await postfachBaustelleWaehlen(page, op.wert);
      if (!s.ok) continue;
      const d = await dossierLesen(page);
      gesehen.push({ titel: d.titel, tage: (d.tage || []).length,
        ohne_ln: (d.tage || []).filter((t) => !t.ln).length,
        unberuehrt: (d.tage || []).filter(vierge).map((t) => t.tag) });
      if (!d.hatPanel) {
        return { statut: "BLOCKED", lu: { dossier: d.titel },
          grund: "le dossier se rend SANS le panneau « ➕ DOKUMENT HINZUFÜGEN » : le profil n a pas le droit d ecriture « Dateien & Postfach » (BaustellenPostfach.jsx l.542, l.1066)" };
      }
      const auTag = (d.tage || []).find((t) => labels.some((l) => t.tag.includes(l)));
      const libre = (d.tage || []).find(vierge);
      if (auTag && libre) { gewaehlt = op; dossier = d; mitTag = auTag; freierTag = libre; break; }
      if (auTag && !gewaehlt) { gewaehlt = op; dossier = d; mitTag = auTag; }
    }
    if (!gewaehlt) {
      return { statut: "BLOCKED", lu: { gesehen },
        grund: `aucun des ${versuche.length} dossiers essayes n a de jour d Einsatz le ${tag} (${labels[0]}) : le panneau ➕ annoncerait « 0 Baustelle » et n ecrirait rien` };
    }
    if (!freierTag) {
      await postfachBaustelleWaehlen(page, gewaehlt.wert);
      dossier = await dossierLesen(page);
      freierTag = (dossier.tage || []).find(vierge) || null;
    }
    const protokoll = { dossier: dossier.titel, kopf: dossier.kopfChips, tag_des_laufs: mitTag ? mitTag.tag : null,
      tage_ohne_ln: (dossier.tage || []).filter((t) => !t.ln).map((t) => t.tag),
      tage_unberuehrt: (dossier.tage || []).filter(vierge).map((t) => t.tag) };
    const schritte = {};

    // ---- le droit : trois onglets oui, la photo non ---------------------
    const onglets = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
      return sec ? [...sec.querySelectorAll(".seg button")].map((b) => n(b.innerText)) : null;
    });
    schritte.onglets = onglets;
    for (const z of ["✅", "🧾", "⛽"]) {
      if (!(onglets || []).some((t) => t.startsWith(z))) {
        return { statut: "BLOCKED", lu: { ...protokoll, schritte },
          grund: `le panneau ➕ n offre pas l onglet « ${z} » : les trois portes de l ancre (LN, Rechnung, Tankbeleg) ne sont pas toutes ouvertes a ce profil (onglets lus : ${JSON.stringify(onglets)})` };
      }
    }
    schritte.foto_nicht_erlaubt = !(onglets || []).some((t) => t.startsWith("📷"));

    // ---- ① LEISTUNGSNACHWEIS — REGARDE, JAMAIS DEPOSE -------------------
    //  L onglet ✅ s ouvre, sa cible et son Zeitraum se lisent : le lot va
    //  jusqu au bord du geste et s arrete AVANT la piece, parce qu aucune des
    //  trois ecritures du depot ne se defait a l ecran (cf. l en-tete).
    //  Ce qui manque pour jouer cette porte est nomme dans `lu.leistungsnachweis`.
    const tagIso = freierTag ? (() => {
      const m = String(freierTag.tag).match(/(\d{2})\.(\d{2})\.(\d{2,4})/);
      if (!m) return null;
      const jahr = m[3].length === 2 ? "20" + m[3] : m[3];
      return `${jahr}-${m[2]}-${m[1]}`;
    })() : null;
    const tLn = await postfachTyp(page, "✅");
    if (!tLn.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: tLn.grund };
    await warten(400);
    const lnName = await postfachFeld(page, "select", 0, dossier.titel);
    if (!lnName.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: `cible du LN : ${lnName.grund}` };
    await warten(300);
    if (tagIso) {
      await postfachFeld(page, "datum", 0, tagIso);
      await postfachFeld(page, "datum", 1, tagIso);
      await warten(700);
    }
    const panelLn = await postfachPanelLesen(page);
    const lnDateiFeld = (await page.$$("input[type=file]")).length;
    schritte.leistungsnachweis = {
      gespielt: false,
      onglet: tLn.text, ziel: lnName.gewaehlt,
      tag_unberuehrt: freierTag ? freierTag.tag : null, zeitraum: tagIso,
      panel: { ziele: panelLn.ziele, zieleAnzahl: panelLn.zieleAnzahl, zieleTitel: panelLn.zieleTitel,
        hinweise: panelLn.hinweise, datei_feld_da: lnDateiFeld > 0 },
      grund: freierTag
        ? `le jour ${freierTag.tag} de « ${dossier.titel} » est vierge (ni haken LN, ni piece, ni Status, ni « Zugeordnet von ») et le panneau annonce « ${panelLn.ziele} » : le depot ECRIRAIT. Il ne se defait pourtant pas — « 🗑 LN entfernen » (BaustellenPostfach.jsx l.864-886) efface les LN de TOUS les jours du chantier et decoche TOUS les hakens, et rien ne ramene la box reecrite par boxManuellZuordnen. Un LN d essai (PNG de 1 pixel, quelle « ln_manager ») resterait donc dans la campagne VT2609, compte par la Sakra-Qualität, la Wochenbilanz et la facturation.`
        : `aucun jour d Einsatz de « ${dossier.titel} » n est vierge : tous portent deja un haken LN, une piece, un Status ou une provenance. Deposer la ecraserait le rec du jour en entier (lnHochladen fait un setRec complet, managementRepository.js l.648-663) — statut, motif de refus, nom du Sakra et pointeur dateiPapierkorb compris.`,
      was_fehlt: "un chantier jetable (hors campagne VT2609) avec au moins un jour d Einsatz, OU une porte d ecran qui retire UN seul Leistungsnachweis — celle qui existe les efface tous.",
    };
    if (panelLn.zieleAnzahl && panelLn.zieleAnzahl > 1) {
      schritte.leistungsnachweis.zusatz = `le panneau vise ${panelLn.zieleAnzahl} chantiers a la fois (« ${panelLn.zieleTitel} ») : un depot en toucherait plusieurs d un coup.`;
    }

    // ---- ② RECHNUNG (le numero que le chantier porte deja) --------------
    const dossierJetzt = await dossierLesen(page);
    const nrAusKopf = (dossierJetzt.kopfChips || []).map((c) => norm(c)).find((c) => c.startsWith("🧾"));
    let nr = nrAusKopf ? nrAusKopf.replace(/^🧾\s*/, "") : null;
    if (!nr) {
      const w = WELT_RECHNUNGEN.find((r) => nl(r.titel) === nl(dossierJetzt.titel));
      nr = w ? w.nr : null;
    }
    if (!nr) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte },
        grund: `« ${dossierJetzt.titel} » ne porte aucune Rechnungs-Nr. dans son en-tete et le monde ne lui en connait pas : reposer une facture ici reviendrait a en inventer une, ce que le lot s interdit (l argent d un chantier ne se deplace pas pour une preuve d ecran)` };
    }
    const tRe = await postfachTyp(page, "🧾");
    if (!tRe.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: tRe.grund };
    await warten(500);
    const reZiel = await postfachFeld(page, "select", 0, dossierJetzt.titel);
    if (!reZiel.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: `cible de la Rechnung : ${reZiel.grund}` };
    await warten(300);
    const tagRe = (mitTag && mitTag.tag) || (freierTag && freierTag.tag) || null;
    if (!tagRe) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte },
        grund: `« ${dossierJetzt.titel} » n offre aucun jour d Einsatz a viser pour le Zeitraum du panneau ➕` };
    }
    const tagReIso = (() => {
      const m = String(tagRe).match(/(\d{2})\.(\d{2})\.(\d{2,4})/);
      if (!m) return tagIso;
      const jahr = m[3].length === 2 ? "20" + m[3] : m[3];
      return `${jahr}-${m[2]}-${m[1]}`;
    })();
    await postfachFeld(page, "datum", 0, tagReIso);
    await postfachFeld(page, "datum", 1, tagReIso);
    await warten(700);
    const reWahl = await postfachFeld(page, "select", 2, `Nr. ${nr}`);
    if (!reWahl.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: await postfachPanelLesen(page) },
        grund: `« Nr. ${nr} » absente du selecteur « Rechnungs-Nr. aus Ausgangstabelle » du panneau ➕ : ${reWahl.grund}` };
    }
    await warten(400);
    const panelRe = await postfachPanelLesen(page);
    if (!panelRe.zieleAnzahl || panelRe.zieleAnzahl > 1) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panelRe },
        grund: `le panneau ➕ annonce « ${panelRe.ziele} » (« ${panelRe.zieleTitel} ») : le lot ne pose une facture que lorsqu UN SEUL chantier est vise, et que c est celui qui la porte deja` };
    }
    const reKlick = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
      if (!sec) return { ok: false, grund: "le panneau ➕ n est plus rendu" };
      const b = [...sec.querySelectorAll("button.btn-dark")].find((x) => n(x.innerText).startsWith("🧾"));
      if (!b) return { ok: false, grund: "le bouton « 🧾 Rechnung zuordnen » est absent", knopfe: [...sec.querySelectorAll("button")].map((x) => n(x.innerText)) };
      if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est DESACTIVE : ${n(b.getAttribute("title")) || "sans motif affiche"}` };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, text: n(b.innerText) };
    });
    if (!reKlick.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panelRe }, grund: `onglet 🧾 : ${reKlick.grund}` };
    const fRe = await abwarten(() => dossierLesen(page),
      (d) => (d.rechnungen || []).some((r) => nl(r).includes(nl(nr)))
        && (d.tage || []).some((t) => t.tag === tagRe && t.re), 30);
    if (!fRe.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, panel: panelRe, dossier_nach: (fRe.wert || {}).rechnungen },
        grund: `« ${reKlick.text} » clique pour « Nr. ${nr} », mais le dossier ne relit pas la facture dans sa section RECHNUNG avec le haken RE du ${tagRe} 30 s apres` };
    }
    schritte.rechnung = { onglet: tRe.text, knopf: reKlick.text, nummer: nr, ziele: panelRe.ziele,
      zeile: (fRe.wert.rechnungen || []).find((r) => nl(r).includes(nl(nr))),
      re_am_tag: tagRe, dauer_s: fRe.sekunden };

    // ---- ③ TANKBELEG ----------------------------------------------------
    const note = notiz(g, "POSTFACH");
    const tTb = await postfachTyp(page, "⛽");
    if (!tTb.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: tTb.grund };
    await warten(400);
    await postfachFeld(page, "select", 0, dossierJetzt.titel);
    await warten(300);
    await postfachFeld(page, "datum", 0, tagReIso);
    await postfachFeld(page, "datum", 1, tagReIso);
    await warten(500);
    await postfachFeld(page, "text", 0, TB_BETRAG_FELD);
    const tbNotiz = await postfachFeld(page, "text", 1, note);
    if (!tbNotiz.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: `champ « Notiz » du Tankbeleg : ${tbNotiz.grund}` };
    await warten(300);
    const panelTb = await postfachPanelLesen(page);
    if (!panelTb.zieleAnzahl) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panelTb },
        grund: `le panneau ➕ annonce « ${panelTb.ziele} » pour le Tankbeleg : rien ne serait ecrit` };
    }
    const legTb = await postfachDateiLegen(page, pieceSchreiben("tb"));
    if (!legTb.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panelTb }, grund: `onglet ⛽ : ${legTb.grund}` };
    const fTb = await abwarten(() => dossierLesen(page),
      (d) => (d.tankbelege || []).some((t) => nl(t).includes(nl(note))), 30);
    if (!fTb.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, panel: panelTb, tankbelege: ((fTb.wert || {}).tankbelege || []).slice(0, 4) },
        grund: `Tankbeleg depose (note « ${note} »), mais la section « ⛽ KRAFTSTOFF & TANKBELEGE » du dossier ne le relit pas 30 s apres` };
    }
    schritte.tankbeleg = { onglet: tTb.text, notiz: note, ziele: panelTb.ziele,
      zeile: (fTb.wert.tankbelege || []).find((t) => nl(t).includes(nl(note))), dauer_s: fTb.sekunden };

    // La piece d essai repart : le 🗑 du dossier (les trois portes a la fois).
    await schreibungenAbwarten(page, 60);
    const putz = await tankbelegAufraeumen(page, o, g,
      { notiz: note, baustelle: dossierJetzt.titel, kastenWert: gewaehlt.wert });

    const lu = {
      ...protokoll,
      schritte,
      aufgeraeumt: putz.ok ? (putz.wie || "Tankbeleg d essai retire du dossier") : `NON RETIRE : ${putz.grund}`,
      weltnotiz: `deux des trois portes ont ete jouees pour de vrai : la Rechnung ${nr} a ete REPOSEE sur le chantier qui la portait deja (un seul chantier vise, un seul jour — le sidecar d audit se reecrit « manuell · zeitraum » avec l acteur de la sonde, rechnungRepository.js l.113-121, et une cloche part a la GF et au Projektmanager), et le Tankbeleg d essai (${eur(0.07)}) est reparti a la corbeille. AUCUN Leistungsnachweis n a ete depose : le lot ne joue pas une porte dont l ecran ne defait pas l ecriture.`,
    };
    if (!putz.ok) {
      return { statut: "FAIL", lu,
        grund: `les portes Rechnung et Tankbeleg sont jouees et relues, mais la piece d essai n a PAS ete retiree : ${putz.grund}` };
    }
    return { statut: "BLOCKED", lu,
      grund: `deux des trois portes de l ancre sont posees et relues (Rechnung, Tankbeleg) ; la TROISIEME, le Leistungsnachweis, ne se joue pas : son depot ecrit trois fois (rec du jour remplace par setRec, box du chantier reecrite par boxManuellZuordnen, hakens LN coches) et l ecran n en defait AUCUNE — « 🗑 LN entfernen » efface les LN de TOUS les jours du chantier. ${schritte.leistungsnachweis.grund} Ce qu il manque : ${schritte.leistungsnachweis.was_fehlt}`,
    };
  },

  // ------------------------------------------------------------
  //  S171 · Leistungsnachweise › Sakra-Qualität (taux de rejet, lecture)
  //
  //  UNE LECTURE SE JOUE COMME UN GESTE : on va a l ecran, et on RELIT ce que
  //  la fiche annonce. `sakraQualitaet` (management.js l.783-807) rend, par
  //  Sakra : total, acceptes, en attente, refuses, taux de rejet — et le taux
  //  se calcule sur les LN DEJA TRANCHES (refuses / (acceptes + refuses)),
  //  correction du 12.08 apres une mesure en production ou un LN accepte
  //  comptait encore 100 % de rejet. Le lot REFAIT ce calcul sur les colonnes
  //  lues : un tableau qui s affiche sans que ses chiffres se tiennent n est
  //  pas un ecran juste. L en-tete « ALLE WOCHEN » dit que la semaine
  //  affichee n entre pas dans le calcul : le lot le verifie en changeant de
  //  semaine et en relisant le meme tableau.
  // ------------------------------------------------------------
  "lnb-sakra-qualitaet": async (page, o, g) => {
    const ecran = await zumLnManagement(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const w = await wocheWaehlen(page, tagVon(g));
    if (!w.ok) return { statut: "BLOCKED", grund: w.grund };
    const r = await reiter(page, "qualitaet");
    if (!r.ok) return { statut: "BLOCKED", grund: r.grund };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "★");
      if (!sec) return { da: false };
      const t = sec.querySelector("table.tbl");
      const titel = n((sec.querySelector(".sec-t") || {}).innerText);
      const sub = n((sec.querySelector(".sec-sub") || {}).innerText);
      if (!t) return { da: true, titel, sub, tabelle: false, leer: n(sec.innerText).slice(0, 200) };
      const kopf = [...t.querySelectorAll("thead th")].map((th) => n(th.innerText));
      const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => n(td.innerText)));
      return { da: true, titel, sub, tabelle: true, kopf, zeilen };
    });

    const tab = await abwarten(lesen, (x) => x && x.da, 15);
    if (!tab.ok || !tab.wert.da) {
      return { statut: "BLOCKED", grund: "l onglet Sakra-Qualität est ouvert mais aucune section « ★ » ne se rend" };
    }
    const q = tab.wert;
    if (!q.tabelle) {
      return { statut: "FAIL", lu: { titel: q.titel, sub: q.sub, leer: q.leer },
        grund: `la section « ${q.titel} » ne rend aucun tableau : « ${q.leer} ». Le monde joue porte quatorze jours de Leistungsnachweise ; un ecran qui n en compte aucun contredit les autres onglets du meme module.` };
    }
    if (!q.zeilen.length) {
      return { statut: "FAIL", lu: { titel: q.titel, kopf: q.kopf },
        grund: "le tableau de la Sakra-Qualität se rend avec son en-tete mais sans une seule ligne, alors que le monde joue porte quatorze jours de Leistungsnachweise" };
    }

    // Le taux de rejet se recalcule sur les colonnes lues : gesamt, akzeptiert,
    // offen/eingereicht, abgelehnt, Ablehnquote (l ordre est celui du JSX).
    const zahl = (s) => { const m = String(s || "").match(/-?\d+/); return m ? Number(m[0]) : null; };
    const geprueft = q.zeilen.map((z) => {
      const gesamt = zahl(z[1]), akz = zahl(z[2]), offen = zahl(z[3]), abg = zahl(z[4]), quote = zahl(z[5]);
      const getroffen = akz != null && abg != null ? (akz + abg) : null;
      const soll = getroffen ? Math.round((abg / getroffen) * 100) : 0;
      return { sakra: z[0], gesamt, akzeptiert: akz, offen, abgelehnt: abg, quote,
        summe_stimmt: gesamt != null && akz != null && offen != null && abg != null ? (akz + offen + abg) === gesamt : null,
        quote_stimmt: quote != null ? quote === soll : null, erwartete_quote: soll };
    });
    const falscheQuote = geprueft.filter((x) => x.quote_stimmt === false);
    const falscheSumme = geprueft.filter((x) => x.summe_stimmt === false);
    if (falscheQuote.length) {
      return { statut: "FAIL", lu: { titel: q.titel, kopf: q.kopf, zeilen: geprueft },
        grund: `le taux de rejet affiche ne se deduit pas des colonnes de la meme ligne (refuses / (acceptes + refuses), management.js l.800-802) : ${falscheQuote.map((x) => `${x.sakra} affiche ${x.quote} % pour ${x.abgelehnt}/${x.akzeptiert + x.abgelehnt} soit ${x.erwartete_quote} %`).join(" | ")}` };
    }
    if (falscheSumme.length) {
      return { statut: "FAIL", lu: { titel: q.titel, kopf: q.kopf, zeilen: geprueft },
        grund: `« LN gesamt » ne vaut pas acceptes + en attente + refuses : ${falscheSumme.map((x) => `${x.sakra} : ${x.gesamt} ≠ ${x.akzeptiert} + ${x.offen} + ${x.abgelehnt}`).join(" | ")}` };
    }

    // « ALLE WOCHEN » : le tableau ne doit pas bouger quand la semaine change.
    let wochenProbe = { versucht: false };
    const wl = await wochenLesen(page);
    if (wl.da && wl.optionen.length > 1) {
      const andere = wl.optionen.find((op) => op.i !== wl.gewaehlt);
      await page.evaluate((v) => {
        const sel = document.querySelector(".wp select");
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
        setter.call(sel, v);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }, andere.wert);
      await warten(1600);
      const r2 = await reiter(page, "qualitaet");
      const q2 = r2.ok ? await lesen() : null;
      const gleich = !!(q2 && q2.tabelle && JSON.stringify(q2.zeilen) === JSON.stringify(q.zeilen));
      wochenProbe = { versucht: true, andere_woche: andere.text, gleich,
        zeilen_dort: q2 && q2.tabelle ? q2.zeilen.length : null };
      // On revient sur la semaine du lauf : l ecran doit rester ou on l a pris.
      await wocheWaehlen(page, tagVon(g));
      await reiter(page, "qualitaet");
      if (!gleich) {
        return { statut: "FAIL", lu: { titel: q.titel, zeilen: geprueft, wochenProbe },
          grund: `l en-tete annonce « ALLE WOCHEN » mais le tableau change avec la semaine affichee (« ${wl.aktuell} » puis « ${andere.text} »)` };
      }
    }

    const gesamt = geprueft.reduce((s, x) => s + (x.gesamt || 0), 0);
    return { statut: "PASS", lu: {
      woche: w.woche, titel: q.titel, untertitel: q.sub, spalten: q.kopf,
      sakras: geprueft.length, ln_gesamt: gesamt,
      zeilen: geprueft,
      schlechtester: geprueft[0] ? `${geprueft[0].sakra} · ${geprueft[0].quote} %` : null,
      quote_nachgerechnet: "refuses / (acceptes + refuses), sur chaque ligne",
      alle_wochen: wochenProbe,
    } };
  },
};
