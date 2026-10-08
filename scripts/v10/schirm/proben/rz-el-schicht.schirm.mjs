// ============================================================
//  VT2609 · RECETTE « schicht » — L'EINSATZLEITUNG POSE UNE SCHICHT AU
//  WOCHENPLAN (voie 1, 11.09.2026).
//
//  LE GESTE, TEL QUE LE DREHBUCH LE NOMME : « Schicht M01 · VT2609-B05
//  Darmstadt · 100 SI · 06:00-18:00 ». Le joueur le traduit en paramètres
//  { maId, baustelle, code, von, bis, sonntag, samstag, buero, nacht } et
//  cette recette le pose à l'écran, sous le compte de l'Einsatzleitung.
//
//  ------------------------------------------------------------
//  UN KASTEN EST UNE SCHICHT, ET SON ÉQUIPE EST LA LISTE DE SES LIGNES.
//
//  Cette recette a d'abord cru l'inverse : un geste, un Kasten. Elle lisait
//  dans le monde de référence dix-huit blocs pour la semaine du 24.09 et en
//  concluait « un bloc par Schicht, chacun avec son unique ligne ». Le
//  11.09, le pupitre a instruit le défaut (BEFUNDE.jsonl, classe B) : ce
//  n'est pas l'application qui éclate les équipes, c'est la recette. Le chat
//  de Schicht regroupe par (bloc, jour) — donc par KASTEN — et c'est le bon
//  modèle ; la liste des collègues et les Fahrgemeinschaften le lisent
//  pareil. Avec un Kasten par homme, quarante-huit équipes du plan se
//  retrouvaient composées d'une seule personne, et rien de ce qui dérive
//  d'une ÉQUIPE n'était éprouvé. L'argent, lui, était juste : la paie et la
//  rentabilité comptent les Zuweisungen une par une, jamais les Kästen.
//
//  L'IDENTITÉ D'UN KASTEN EST LE TRIPLET (Baustelle, jour, heures).
//   · Même chantier, même jour, mêmes heures ⇒ UN Kasten, une ligne par
//     homme (`button.btn-addp` → `addP`, App.jsx l.5267).
//   · Heures différentes ⇒ DEUX Kästen, et ce n'est pas un pis-aller :
//     l'heure vit sur le JOUR du Kasten (`days[d].uhrzeit`, l.5807), pas sur
//     la personne. La journée 13:00-19:00 qui suit un Bürotag n'est pas la
//     journée 06:00-18:00 ; et le sol du monde fabrique des minutes propres à
//     chaque homme (`justierbar`/`delta` : 18:12 pour l'un, 17:52 pour
//     l'autre sur le même chantier). Les réunir dans un seul Kasten ferait
//     perdre ses minutes — donc son argent — à l'un des deux.
//   · Un homme ne s'ajoute jamais deux fois au même Kasten : la ligne est
//     cherchée avant d'être créée.
//   · La FONCTION (le code : « 150 SA », « 225 ARB W ») est portée par SA
//     ligne, pas par le Kasten : trois hommes d'une même Schicht peuvent
//     avoir trois fonctions différentes.
//
//  La recette reçoit toujours ses gestes UN PAR HOMME — le Drehbuch les
//  nomme ainsi, et le joueur ne les regroupe pas. C'est ELLE qui forme les
//  Kästen, avant de toucher l'écran.
//  ------------------------------------------------------------
//
//  LE CHEMIN, LU DANS App.jsx (jamais deviné) :
//   1. `button.wm-slot` de la colonne du jour → `addForDay(d)` (l.4512) :
//      un bloc neuf, `days[d].uhrzeit = "07:00-15:00"`, et le Kasten OUVERT.
//   2. `input.k2-name` → `setTitle` (l.4776) : le nom ne se pose que sur
//      les jours qui portent déjà quelque chose — donc sur CE jour, puisque
//      l'heure par défaut vient d'y être écrite.
//   3. `input.k2-in.t` → `setDay(bi,d,"uhrzeit",v)` (l.5137).
//   4. `button.btn-addp` → `addP(bi,d)` (l.5267) : la ligne neuve, POUSSÉE
//      EN FIN DE `pers` — c'est donc la DERNIÈRE ligne visible de la table
//      d'équipe du jour, et c'est elle qu'on écrit.
//   5. la FONCTION d'abord (`select.k2-in.cell`), le NOM ensuite : la porte
//      du plan (`zellenEntscheidung` → `darfEingeplantWerden`, l.5430) juge
//      le nom AVEC la fonction déjà posée dans la cellule.
//
//  AUDIT DU 08.10.2026 (lot 2), relu dans App.jsx. Le chemin a changé sur
//  quatre points, et la recette les suit : ① la tuile est celle de la ligne
//  « Neue Baustelle » de la grille en lignes (clause 374), et le jour neuf
//  naît SANS heure (Wortlaut 374 : « c est tjrs a nous meme de mettre
//  l heure »), marqué seulement « geplant » ; ② l'heure et l'A-Nr sont des
//  GeduldigesFeld qui n'écrivent qu'au blur, le Kunde une NamensWahl (ancre
//  `k2-kunde-feld`) ; ③ « Gemeldet als » est une NamensWahl (ancre
//  `k2-gemeldet-feld`) qui écrit à la sortie et dit son refus sous le champ ;
//  ④ le statut du jour est une JosanWahl. Les helpers partagés lisent la
//  grille en lignes (`_rz-el-gemeinsam.mjs`).
//
//  Tout se fait DANS LA SECTION DU JOUR (`.k2-day`, l.5665) : un Kasten en
//  rend une par jour allumé, chacune avec sa table d'équipe, son bouton
//  « + Mitarbeiter » et son statut. `tagAbschnitt` en donne l'index.
//
//  ------------------------------------------------------------
//  LE RYTHME EST UNE PIÈCE DE LA RECETTE, PAS UN CONFORT.
//
//  Mesuré le 11.09 sur le staging, premier lauf des quinze gestes : les
//  cinq premiers passent, le sixième reçoit « Daten wurden zwischenzeitlich
//  geändert » et les dix derniers avec lui — quinze Schichten à l'écran,
//  SIX au serveur. La cause n'est pas la vitesse en soi : `schreibFile`
//  (src/lib/schreibfile.js) RETARDE les écritures de 400 ms mais ne les
//  SÉRIALISE pas — son minuteur appelle `jetztSchreiben` sans attendre
//  l'écriture précédente. Deux écritures de la même clé peuvent donc voler
//  ensemble ; la seconde part avec la version d'avant la première, le
//  serveur la refuse (CAS), et `nachKollision` (storage.js l.404) ferme
//  alors la clé jusqu'à une LECTURE FRAÎCHE. Le défaut est consigné dans
//  BEFUNDE.jsonl ; ici, la recette fait deux choses :
//   · elle GROUPE les champs d'un même Kasten dans la fenêtre de 400 ms
//     (une écriture au lieu de quatre) puis LAISSE PARTIR l'écriture avant
//     le geste suivant — c'est ce qu'un humain fait sans y penser ;
//   · si la collision survient quand même, elle RECHARGE la page (la
//     lecture fraîche rouvre la clé) et REJOUE le Kasten entier. Rejouer
//     n'est pas un risque : la pose est idempotente (le Kasten est cherché
//     avant d'être créé, la ligne avant d'être ajoutée).
//  Le regroupement fait d'ailleurs BAISSER le nombre d'écritures : 162
//  gestes de campagne deviennent 116 Kästen.
//  ------------------------------------------------------------
//
//  LE VERDICT SE PREND APRÈS UN RECHARGEMENT. Relire un champ qu'on vient
//  de remplir ne prouve que React ; la Schicht n'existe que si elle revient
//  du serveur — c'est exactement ce que le lauf du 11.09 a montré. Et la
//  relecture vérifie le Kasten ENTIER : toutes ses lignes, pas seulement
//  celle du geste qu'on juge.
//
//  Elle n'active AUCUN mode démo (contrairement à
//  `m8-k0345-schicht-lebenszyklus`, qui pose `sessionStorage.josan_demo`
//  pour ne rien écrire) : la campagne écrit pour de vrai sur le staging.
// ============================================================
import { gestenLesen, gesteErgebnis, texte, maName, baustelleName, verlauf, DATENSATZ, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import {
  anfangEinsatzleitung, zumWochenplan, wocheSichern, tagIndex, alsDatum,
  kastenAnlegen, kastenLesen, kastenSchliessen, kartenLesen, karteOeffnen, tagAbschnitt,
  feldSetzen, toastsHorchen, toastsHolen, norm,
} from "./_rz-el-gemeinsam.mjs";

/** Le sol du monde, par clé de Baustelle : le nom d'affichage, le client et
 *  l'A-Nummer. Le geste ne porte que la clé ; le reste appartient au monde
 *  (src/__tests__/vt2609/welt/datensatz.json), jamais à cette recette. */
const BAUSTELLE = Object.fromEntries((DATENSATZ.baustellen || [])
  .map((b) => [b.key, { name: b.name, kunde: b.kunde || "", anr: b.anr || "" }]));

/** Le temps qu'on laisse à UNE écriture de la semaine pour aller au serveur :
 *  les 400 ms de repos de `schreibFile` plus le voyage. En dessous, deux
 *  écritures de la même clé volent ensemble et la seconde est refusée. */
const SCHREIBEN_MS = 2100;

/** La phrase du refus de version (`KOLLISION_MELDUNG`, src/lib/storage.js). */
const istKollisionsToast = (toasts) => (toasts || [])
  .some((t) => /zwischenzeitlich ge[äa]ndert|modifi[ée]es entre-temps|changed in the meantime/i.test(t.text || ""));

const zeit = (g) => `${g.params.von}-${g.params.bis}`;

// ------------------------------------------------------------
//  CE QU'ON FAIT DANS LA SECTION D'UN JOUR. `abschnitt` est l'index rendu
//  par `tagAbschnitt` : un Kasten porte une section `.k2-day` par jour
//  allumé, et écrire « la première » écrirait le mauvais jour dès qu'un
//  Kasten en porte deux.
//
//  `table.k2-team:not(.k2-mat)` partout : la table du MATÉRIEL porte la même
//  classe `k2-team` (App.jsx l.6398). Viser `table.k2-team` tout court, sur
//  une Schicht qui porte du matériel, prendrait une position de matériel pour
//  la dernière ligne d'équipe.
// ------------------------------------------------------------

/** Ajoute une ligne d'équipe au jour : le « + Mitarbeiter » qui vit DANS
 *  `.k2-teamwrap` (App.jsx l.6344). Le « + Material » de la même section
 *  porte la même classe `btn-addp` mais vit dehors (l.6415) : viser la
 *  classe seule ajouterait une position de matériel au lieu d'un homme. */
const zeileAnlegen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const tbl = tg.querySelector("table.k2-team:not(.k2-mat)");
  const wrap = tbl ? tbl.closest(".k2-teamwrap") : null;
  const b = (wrap || tg).querySelector("button.btn-addp");
  if (!b || b.disabled || !b.getClientRects().length) {
    return { ok: false, grund: "le bouton « + Mitarbeiter » n'est pas offert (droit d'écriture du plan ?)" };
  }
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, abschnitt);

/** Écrit dans la DERNIÈRE ligne d'équipe du jour — celle que `addP` vient de
 *  pousser en fin de `pers`. `feld` vaut "funktion" (le `<select>`) ou
 *  "gemeldet" (le premier `input.k2-in.cell` de la ligne : le second est
 *  « Abgerechnet als »). */
//  AUDIT DU 08.10.2026 (lot 2). « Gemeldet als » est une NamensWahl depuis
//  W3/W5 (App.jsx, `<NamensWahl anker="k2-gemeldet">`) : son champ porte
//  l'ancre `k2-gemeldet-feld`, et il n'écrit qu'à la SORTIE (`onBlur` puis
//  `abschliessen`), jamais à la frappe. On le vise par son ancre ; le premier
//  `input.k2-in.cell` de la ligne reste le repli.
const zeileSetzen = (page, abschnitt, feld, wert) => page.evaluate(({ abschnitt, feld, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const zeilen = [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")];
  const tr = zeilen[zeilen.length - 1];
  if (!tr) return { ok: false, grund: "aucune ligne de Mitarbeiter dans le Kasten" };
  const el = feld === "funktion" ? tr.querySelector("select.k2-in.cell")
    : (tr.querySelector('input[data-anker="k2-gemeldet-feld"]') || [...tr.querySelectorAll("input.k2-in.cell")][0]);
  if (!el) return { ok: false, grund: `le champ « ${feld} » manque à la ligne` };
  el.scrollIntoView({ block: "center" });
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
    const opt = [...el.options].find((o) => o.value === String(wert) || (o.text || "").trim() === String(wert));
    if (!opt) {
      return { ok: false, grund: `la fonction « ${wert} » n'est pas offerte par le sélecteur`,
        angeboten: [...el.options].map((o) => o.value).filter(Boolean).slice(0, 20) };
    }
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

/** Le blur de la case du nom : `StabilesFeld` rend alors la cellule à la
 *  vérité du magasin (S01). Un nom REFUSÉ par la porte disparaît ici — c'est
 *  ce silence-là qui se lit ensuite dans `kastenLesen`. */
const zeileVerlassen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
  const tr = zeilen[zeilen.length - 1];
  const el = tr ? (tr.querySelector('input[data-anker="k2-gemeldet-feld"]') || [...tr.querySelectorAll("input.k2-in.cell")][0]) : null;
  if (!el) return false;
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, abschnitt);

/** Un champ de l'EN-TÊTE DU JOUR (heure, client, A-Nr) : ils vivent dans
 *  `.k2-dayh` de la section, un jeu par jour allumé. `feldSetzen` du module
 *  partagé ne sait viser qu'un sélecteur CSS ; ici la portée est un index de
 *  section, que `:nth-of-type` ne saurait pas rendre (les `.k2-day` ont des
 *  frères `div` qui ne sont pas des jours).
 *
 *  L'A-Nr. est le champ `input.k2-in.s` qui vit HORS de `.k2-rech` (les trois
 *  autres — Projekt-Nr., Share-ID, SAP-Nr. — y vivent, App.jsx l.5835).
 *
 *  Chaque champ part dans SON appel : quatre `setDay`/`setTitle` dans un seul
 *  tick de page se calculeraient sur le même état de départ, et le dernier
 *  effacerait les trois autres. Séparés, ils tombent quand même tous dans la
 *  fenêtre de repos de 400 ms de `schreibFile` : une seule écriture. */
//
//  AUDIT DU 08.10.2026 (lot 2). TROIS CHAMPS, TROIS PORTES, ET AUCUNE
//  N'ÉCRIT À LA FRAPPE. L'heure (`input.k2-in.t`) et l'A-Nr sont des
//  GeduldigesFeld : ils n'appellent `setDay` qu'au blur ou à Entrée
//  (`onCommit`). Le Kunde est une NamensWahl (ancre `k2-kunde-feld`) : la
//  datalist `k2-kunden` n'existe plus depuis la clause 310, et la recette ne
//  trouvait plus le champ, si bien que le client n'était jamais posé, sans un
//  mot. Chaque champ est donc posé, PUIS quitté par son propre blur, avec une
//  pause entre deux : deux blurs coup sur coup sur le même jour se calculent
//  sur le même état de départ (la perte d'écriture connue des champs onBlur).
const tagFeldSetzen = (page, abschnitt, was, wert) => page.evaluate(({ abschnitt, was, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const el = was === "uhrzeit" ? tg.querySelector("input.k2-in.t")
    : was === "kunde" ? tg.querySelector('input[data-anker="k2-kunde-feld"]')
      : [...tg.querySelectorAll("input.k2-in.s")].filter((e) => !e.closest(".k2-rech"))[0];
  if (!el) return { ok: false, grund: `le champ « ${was} » manque à l'en-tête du jour` };
  el.scrollIntoView({ block: "center" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { abschnitt, was, wert });

/** Le blur d'un champ de l'en-tête du jour : c'est LUI qui écrit (heure et
 *  A-Nr : `onCommit` du GeduldigesFeld ; Kunde : `onWahl` de la NamensWahl).
 *  Rend aussi la valeur relue et le refus éventuel que le champ affiche. */
const tagFeldVerlassen = (page, abschnitt, was) => page.evaluate(({ abschnitt, was }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return false;
  const el = was === "uhrzeit" ? tg.querySelector("input.k2-in.t")
    : was === "kunde" ? tg.querySelector('input[data-anker="k2-kunde-feld"]')
      : [...tg.querySelectorAll("input.k2-in.s")].filter((e) => !e.closest(".k2-rech"))[0];
  if (!el) return false;
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, { abschnitt, was });

/** Le statut DU JOUR. Depuis la clause 459 c'est une JosanWahl
 *  (`.jw.k2-in.st-sel`, dans `.k2-foot` de la section) : sa valeur se lit dans
 *  son bouton, et l'option vide (« Status » entre deux traits, classe
 *  `jw-leer`) vaut vide. `select.k2-in.st-sel` reste lu s'il revient. */
const statusLesen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return null;
  const s = tg.querySelector("select.k2-in.st-sel");
  if (s) return s.value;
  const jw = tg.querySelector(".jw.k2-in.st-sel");
  if (!jw) return null;
  const w = jw.querySelector(".jw-wert");
  if (!w || w.classList.contains("jw-leer")) return "";
  const txt = (w.textContent || "").replace(/\s+/g, " ").trim();
  const strich = String.fromCharCode(0x2014);
  return txt.startsWith(strich) && txt.endsWith(strich) ? "" : txt;
}, abschnitt);

/** Pose le statut du jour : on ouvre la feuille de la JosanWahl de CETTE
 *  section, on choisit la ligne dont le texte est exactement `wert`, puis on
 *  relit le bouton. */
const statusSetzen = async (page, abschnitt, wert) => {
  const auf = await page.evaluate(({ abschnitt, wert }) => {
    const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
    if (!tg) return { ok: false, grund: "la section du jour manque" };
    const s = tg.querySelector("select.k2-in.st-sel");
    if (s) {
      const opt = [...s.options].find((x) => x.value === String(wert));
      if (!opt) return { ok: false, grund: `le statut « ${wert} » n'est pas offert`, angeboten: [...s.options].map((o) => o.value) };
      s.scrollIntoView({ block: "center" });
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, opt.value);
      s.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, nativ: true };
    }
    const k = tg.querySelector(".jw.k2-in.st-sel .jw-knopf");
    if (!k) return { ok: false, grund: "le sélecteur de statut manque à la section du jour" };
    if (k.disabled) return { ok: false, grund: "le sélecteur de statut est fermé (lecture seule)" };
    k.scrollIntoView({ block: "center" });
    if (k.getAttribute("aria-expanded") !== "true") k.click();
    return { ok: true, nativ: false };
  }, { abschnitt, wert });
  if (!auf.ok || auf.nativ) return auf;
  await new Promise((r) => setTimeout(r, 300));
  return page.evaluate((wert) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const zeilen = [...document.querySelectorAll(".jw-blatt .jw-zeile")];
    const z = zeilen.find((x) => n((x.querySelector(".jw-zeile-t") || x).textContent) === n(wert));
    if (!z) return { ok: false, grund: `le statut « ${wert} » n'est pas offert`, angeboten: zeilen.map((x) => n(x.textContent)).slice(0, 20) };
    if (z.disabled) return { ok: false, grund: `le statut « ${wert} » est fermé` };
    z.click();
    return { ok: true };
  }, wert);
};

export const probe = {
  nom: "rz-el-schicht",
  braucht: "sitzung",
  origine: "VT2609 · famille schicht (DREHBUCH-14-TAGE.json, profil einsatzleiter) — les Schichten du jour posées au Wochenplan, une ligne par homme dans le Kasten de son équipe, relues après rechargement",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    o.mesure("rz_gesten", gesten.map((g) => ({ id: g.id, tag: g.tag, params: g.params })));
    if (!gesten.length) { o.ok(false, "aucun geste reçu — JOSAN_V10_GESTEN est vide"); return; }

    const alleBlockiert = (grund) => { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, grund); };

    // ---------- 1. la maison, sous le compte de l'Einsatzleitung ----------
    const start = await anfangEinsatzleitung(page, o);
    o.mesure("rz_anfang", start);
    o.ok(start.ok, `la session de l'Einsatzleitung est vivante${start.ok ? "" : " — " + start.grund}`);
    if (!start.ok) { alleBlockiert(start.grund); return; }

    const tag = gesten[0].tag;
    const d = tagIndex(tag);
    const quantieme = alsDatum(tag) ? alsDatum(tag).getDate() : null;

    // ---------- 2. LES KÄSTEN DU JOUR, FORMÉS DEPUIS LES GESTES ----------
    //  Un Kasten par (Baustelle, heures) — le jour est commun à tout le lauf.
    //  L'ordre des hommes dans un Kasten est celui du Drehbuch ; un homme
    //  nommé deux fois pour le MÊME Kasten n'y entre qu'une fois (il n'aurait
    //  qu'une ligne, et la carte le dirait elle-même : chip « Doppel: 2× »).
    const kaesten = [];
    for (const g of gesten) {
      const p = g.params || {};
      const bs = BAUSTELLE[p.baustelle] || { name: baustelleName(p.baustelle), kunde: "", anr: "" };
      const nom = maName(p.maId);
      const schluessel = `${norm(bs.name)}|${norm(zeit(g))}`;
      let k = kaesten.find((x) => x.schluessel === schluessel);
      if (!k) { k = { schluessel, bs, zeit: zeit(g), leute: [], gesten: [] }; kaesten.push(k); }
      k.gesten.push(g);
      if (!k.leute.some((l) => norm(l.nom) === norm(nom))) k.leute.push({ nom, code: p.code, geste: g.id });
    }
    o.mesure("rz_kaesten_soll", kaesten.map((k) => ({
      baustelle: k.bs.name, zeit: k.zeit, gesten: k.gesten.length,
      team: k.leute.map((l) => `${l.nom} · ${l.code}`),
    })));

    /** Le Kasten cherché est-il CETTE carte ? Le triplet, rien d'autre : le
     *  nom du chantier et les heures du jour. L'équipe ne sert pas à
     *  reconnaître un Kasten — elle est justement ce qu'on y ajoute. */
    const istDerKasten = (c, k) => norm(c.titel) === norm(k.bs.name) && norm(c.uhrzeit) === norm(k.zeit);
    /** Une carte SANS NOM et SANS ÉQUIPE : le Kasten qu'une tentative refusée
     *  a ouvert sans jamais le baptiser (`addForDay` pose « 07:00-15:00 » et
     *  rien d'autre). On le reprend au lieu d'en créer un de plus. */
    const istRohling = (c) => {
      const t = norm(c.titel);
      return (t === "" || t === "—") && (c.team || []).every((x) => !norm(x.nm));
    };

    /** Le plan, sur la bonne semaine. Rejoué après chaque rechargement. */
    const zumPlan = async () => {
      const nav = await zumWochenplan(page, o);
      if (!nav.ok) return { ok: false, grund: `l'entrée « Wochenplan » n'est pas atteignable : ${nav.grund || nav.aktiv}` };
      const w = await wocheSichern(page, o, tag);
      if (!w.ok) return { ok: false, grund: `la semaine du ${tag} n'est ni affichée ni créable : ${w.wie}` };
      return { ok: true, nav, woche: w };
    };

    // 11.09.2026 — LAUF 2, jour 1 : « Runtime.callFunctionOn timed out » pendant la
    // création de la première semaine sur un J0 tout neuf (quinze gestes) ; le même
    // geste, seul, deux minutes plus tard, passait. Une page figée n'est pas un
    // verdict : on la recharge UNE fois et on refait le chemin ; si elle se fige
    // encore, tout est BLOCKED avec ce motif exact, jamais « OHNE ».
    const zumPlanSicher = async () => {
      try { return await zumPlan(); }
      catch (e) {
        o.mesure("rz_ankunft_fehler", String((e && e.message) || e).slice(0, 160));
        try { await page.reload({ waitUntil: "networkidle2", timeout: 60000 }); } catch { /* la page reviendra, ou le second essai le dira */ }
        await o.attendre(3000);
        try { return await zumPlan(); }
        catch (e2) { return { ok: false, grund: `la page s'est figée deux fois en atteignant le Wochenplan (${String((e2 && e2.message) || e2).slice(0, 120)})` }; }
      }
    };
    const ankunft = await zumPlanSicher();
    o.mesure("rz_ankunft", ankunft);
    o.ok(ankunft.ok, `le Wochenplan de la semaine du ${tag} est ouvert${ankunft.ok ? ` (${ankunft.woche.wie})` : " — " + ankunft.grund}`);
    if (!ankunft.ok) { alleBlockiert(ankunft.grund); return; }

    const vorher = await kartenLesen(page, d);
    o.mesure("rz_karten_vorher", vorher);

    // ---------- 3. la pose, KASTEN PAR KASTEN ----------
    //
    //  ELLE NE POSE JAMAIS DEUX FOIS LE MÊME FAIT. Un jour rejoué après un
    //  correctif — le pupitre le fera, et la reprise de collision ci-dessous
    //  aussi — doublerait sinon les Schichten, et la paie du jour avec elles.
    //  Deux garde-fous, à deux étages : le Kasten est cherché par son triplet
    //  avant d'être créé ; la LIGNE est cherchée par son nom avant d'être
    //  ajoutée.
    //
    //  `benutzt` empêche deux Kästen du lauf de se disputer la même carte —
    //  une carte vide, notamment, que deux groupes reprendraient tous les deux.
    const benutzt = new Set();

    /** UNE tentative de pose d'un Kasten entier. Rend { ok, schritte, toasts,
     *  beansprucht }. `beansprucht` porte les cartes que CETTE tentative s'est
     *  attribuées : une tentative refusée les rend, sinon la reprise croirait
     *  la carte prise par quelqu'un d'autre et fabriquerait un doublon
     *  (mesuré le 11.09 : la coquille vide de la B02 est restée au plan pour
     *  cette raison). */
    const posieren = async (k) => {
      const beansprucht = [];
      const schritte = { baustelle: k.bs.name, zeit: k.zeit, team: k.leute.map((l) => `${l.nom} · ${l.code}`) };
      let lage = await kartenLesen(page, d);
      // La colonne affichée est-elle encore celle du geste ? Une semaine
      // arrivée par le temps réel peut décaler l'index (mesuré le 11.09 :
      // « KW 37 » apparue en cours de lauf).
      if (quantieme != null && !String(lage.kopf || "").includes(String(quantieme))) {
        const w = await wocheSichern(page, o, tag);
        schritte.woche_neu = w;
        if (!w.ok) return { ok: false, beansprucht, schritte, grund: `la colonne du ${tag} n'est plus affichée : ${w.wie}` };
        lage = await kartenLesen(page, d);
      }

      // 3a. LE KASTEN : celui du même chantier aux mêmes heures, ou un neuf.
      const da = (lage.karten || []).find((c) => !benutzt.has(c.i) && istDerKasten(c, k));
      if (da) {
        benutzt.add(da.i); beansprucht.push(da.i);
        schritte.kasten_da = { i: da.i, titel: da.titel, uhrzeit: da.uhrzeit, team: da.team };
        if (!await karteOeffnen(page, d, da.i)) return { ok: false, beansprucht, schritte, grund: "le Kasten du même chantier et des mêmes heures ne s'ouvre pas" };
        await o.attendre(1200);
      } else {
        const rohling = (lage.karten || []).find((c) => !benutzt.has(c.i) && istRohling(c));
        if (rohling) {
          benutzt.add(rohling.i); beansprucht.push(rohling.i);
          schritte.rohling = { i: rohling.i, titel: rohling.titel, uhrzeit: rohling.uhrzeit };
          if (!await karteOeffnen(page, d, rohling.i)) return { ok: false, beansprucht, schritte, grund: "la carte vide ne s'ouvre pas" };
          await o.attendre(1200);
        } else {
          await kastenSchliessen(page);
          await o.attendre(500);
          schritte.angelegt = await kastenAnlegen(page, d);
          if (!schritte.angelegt.ok) return { ok: false, beansprucht, schritte, grund: schritte.angelegt.grund };
          await o.attendre(SCHREIBEN_MS);
          const neu = await kastenLesen(page);
          schritte.kasten_neu = { offen: neu.offen, id: neu.id, uhrzeit: neu.uhrzeit, zeilen: (neu.zeilen || []).length };
          if (!neu.offen) return { ok: false, beansprucht, schritte, grund: "le Kasten ne s'ouvre pas après la création" };
        }
        // Les quatre champs de l'en-tête à la suite : ils tombent dans la même
        // fenêtre de repos de 400 ms, donc dans UNE écriture.
        const ab0 = await tagAbschnitt(page, d);
        schritte.abschnitt_kopf = ab0;
        if (!ab0.ok) return { ok: false, beansprucht, schritte, grund: `la section du jour manque au Kasten neuf : ${ab0.grund}` };
        schritte.name = await feldSetzen(page, "input.k2-name", k.bs.name, { wurzel: "#k2-detail" });
        await o.attendre(600);
        // AUDIT DU 08.10.2026 (lot 2) : chaque champ posé PUIS quitté, une
        // pause entre deux. Avant, seule l'heure recevait son blur ; l'A-Nr
        // restait en suspens jusqu'au focus suivant, et le Kunde n'était
        // jamais trouvé (ancre `k2-kunde-feld`, plus de datalist).
        schritte.uhrzeit = await tagFeldSetzen(page, ab0.index, "uhrzeit", k.zeit);
        await o.attendre(300);
        schritte.uhrzeit_verlassen = await tagFeldVerlassen(page, ab0.index, "uhrzeit");
        await o.attendre(900);
        if (k.bs.kunde) {
          schritte.kunde = await tagFeldSetzen(page, ab0.index, "kunde", k.bs.kunde);
          await o.attendre(300);
          schritte.kunde_verlassen = await tagFeldVerlassen(page, ab0.index, "kunde");
          await o.attendre(900);
        }
        if (k.bs.anr) {
          schritte.anr = await tagFeldSetzen(page, ab0.index, "anr", k.bs.anr);
          await o.attendre(300);
          schritte.anr_verlassen = await tagFeldVerlassen(page, ab0.index, "anr");
        }
        await o.attendre(SCHREIBEN_MS);
        const kopfGelesen = await kastenLesen(page, ab0.index);
        schritte.kopf_relu = { uhrzeit: kopfGelesen.uhrzeit, kunde: kopfGelesen.kunde, anr: kopfGelesen.anr };
      }

      // 3b. LES LIGNES : une par homme, jamais deux fois le même.
      const ab = await tagAbschnitt(page, d);
      schritte.abschnitt = ab;
      if (!ab.ok) return { ok: false, beansprucht, schritte, grund: `la section du jour manque au Kasten : ${ab.grund}` };
      schritte.zeilen = [];
      for (const l of k.leute) {
        const vor = await kastenLesen(page, ab.index);
        if ((vor.zeilen || []).some((z) => norm(z.gemeldet) === norm(l.nom))) {
          schritte.zeilen.push({ nom: l.nom, schon_da: true });
          continue;
        }
        const neu = await zeileAnlegen(page, ab.index);
        if (!neu.ok) return { ok: false, beansprucht, schritte, grund: neu.grund };
        await o.attendre(900);
        const funktion = await zeileSetzen(page, ab.index, "funktion", l.code);
        // AUDIT DU 08.10.2026 (lot 2) : la liste des noms que propose la
        // NamensWahl dépend de la fonction de la ligne (`maEintraegeFuer`) ;
        // on laisse React rendre la fonction posée avant de taper le nom.
        await o.attendre(600);
        const gemeldet = await zeileSetzen(page, ab.index, "gemeldet", l.nom);
        await o.attendre(300);
        await zeileVerlassen(page, ab.index);
        await o.attendre(SCHREIBEN_MS);
        // ============================================================
        //  12.09.2026 — L'APP DISAIT POURQUOI, ET PERSONNE N'ECOUTAIT.
        //
        //  MESURE : dix rouges en chaine autour de M06 et M12. Le Kasten se
        //  cree, la ligne se cree, la fonction se pose — et la case du nom
        //  revient VIDE (`gemeldet: ""`, equipe « (offen) »). Le commentaire
        //  de `zeileVerlassen` le savait deja : « un nom REFUSE par la porte
        //  disparait ici ». Mais il ajoutait « c'est ce silence-la qui se lit
        //  ensuite » — or l'app ne se tait PAS : `nameEntgangen` (App.jsx:5706)
        //  emet un toast qui NOMME le refus. La recette ne le ramassait pas,
        //  et le verdict partait chercher la cause ailleurs — jusqu'a
        //  l'attribuer a une expiration de document qui n'existait pas.
        //
        //  On releve donc les toasts juste apres le blur. Ce qu'ils disent
        //  entre au registre : le prochain rouge nommera la porte qui a parle.
        // ============================================================
        const toasts = await page.evaluate(() => [...document.querySelectorAll(".toasts .toast, .toast")]
          .map((t) => String(t.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 4));
        // AUDIT DU 08.10.2026 (lot 2) : un nom refusé par la porte ne passe
        // plus seulement par un toast ; la NamensWahl l'écrit SOUS le champ
        // (`data-anker="k2-gemeldet-refus"`). On relit les deux.
        const posee = await page.evaluate(({ abschnitt }) => {
          const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
          const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
          const tr = zeilen[zeilen.length - 1];
          const el = tr ? (tr.querySelector('input[data-anker="k2-gemeldet-feld"]') || [...tr.querySelectorAll("input.k2-in.cell")][0]) : null;
          const refus = tr ? tr.querySelector('[data-anker="k2-gemeldet-refus"]') : null;
          return { wert: el ? String(el.value || "") : null, refus: refus ? String(refus.textContent || "").replace(/\s+/g, " ").trim() : "" };
        }, { abschnitt: ab.index });
        if (posee.refus) toasts.push(posee.refus);
        if (toasts.length) o.mesure(`schicht:${l.nom}:toasts`, toasts);
        schritte.zeilen.push({ nom: l.nom, code: l.code, funktion, gemeldet, relu_apres_blur: posee.wert, refus_am_feld: posee.refus, toasts });
      }

      schritte.gelesen = await kastenLesen(page, ab.index);
      return { ok: true, beansprucht, schritte };
    };

    const posen = {};
    for (const k of kaesten) {
      let versuch = null;
      let erste = null;                          // ce que la tentative refusée a rendu
      for (let n = 1; n <= 2; n++) {
        try {
          await toastsHolen(page);              // la boîte part vide : les toasts lus seront CEUX de ce Kasten
          versuch = await posieren(k);
          versuch.toasts = await toastsHolen(page);
          versuch.versuch = n;
          if (erste) versuch.erster_versuch = erste;
          if (!istKollisionsToast(versuch.toasts) || n === 2) break;
          // COLLISION : la clé de la semaine est fermée jusqu'à une lecture
          // fraîche (storage.js, n°428). Un rechargement EST cette lecture.
          // Les cartes que cette tentative s'était attribuées lui sont
          // REPRISES : sans cela la reprise les croirait à quelqu'un d'autre
          // et créerait un Kasten de plus.
          for (const i of versuch.beansprucht || []) benutzt.delete(i);
          erste = { toasts: versuch.toasts, schritte: versuch.schritte, kollision: true, neu_geladen: true };
          await schreibungenAbwarten(page, 90); await page.reload({ waitUntil: "networkidle2" });
          await o.attendre(3500);
          await toastsHorchen(page);
          const zurueck2 = await zumPlan();
          if (!zurueck2.ok) { versuch.grund = zurueck2.grund; break; }
        } catch (e) {
          versuch = { ok: false, versuch: n, erster_versuch: erste, schritte: {}, grund: String((e && e.message) || e).slice(0, 200) };
          break;
        }
      }
      posen[k.schluessel] = versuch || { ok: false, schritte: {}, grund: "aucune tentative n'a abouti" };
    }
    o.mesure("rz_posen", posen);
    await kastenSchliessen(page);
    await o.attendre(600);
    await page.screenshot({ path: `v10-rz-el-schicht-${tag}-plan.jpeg` });

    // ---------- 4. LE RECHARGEMENT : les Schichten reviennent-elles du serveur ? ----------
    await schreibungenAbwarten(page, 90); await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(3500);
    await toastsHorchen(page);
    const zurueck = await zumPlan();
    o.mesure("rz_ankunft_nach_reload", zurueck);
    if (!zurueck.ok) {
      alleBlockiert(`après rechargement, le Wochenplan de la semaine du ${tag} n'est pas relisible : ${zurueck.grund}`);
      return;
    }
    const nachher = await kartenLesen(page, d);
    o.mesure("rz_karten_nachher", nachher);
    o.ok((nachher.karten || []).length >= kaesten.length,
      `la colonne du ${tag} porte au moins ${kaesten.length} carte(s) après rechargement (lu ${(nachher.karten || []).length})`);

    // ---------- 5. le verdict, KASTEN PAR KASTEN puis geste par geste ----------
    //  On cherche D'ABORD la carte qui répond au triplet (Baustelle, heures) ;
    //  à défaut, la première carte non encore jugée qui porte AU MOINS un des
    //  noms attendus — c'est elle qui nommera l'écart. Une carte ne sert qu'un
    //  Kasten : deux Schichten du même chantier à des heures différentes se
    //  jugent chacune sur la sienne.
    const gerichtet = new Set();
    for (const k of kaesten) {
      const pose = posen[k.schluessel] || {};
      try {
        let karte = (nachher.karten || []).find((c) => !gerichtet.has(c.i) && istDerKasten(c, k));
        if (!karte) {
          karte = (nachher.karten || []).find((c) => !gerichtet.has(c.i)
            && (c.team || []).some((t) => k.leute.some((l) => norm(t.nm) === norm(l.nom)))) || null;
        }
        if (karte) gerichtet.add(karte.i);
        if (!karte) {
          const toasts = pose.toasts || [];
          const kollision = istKollisionsToast(toasts);
          const err = toasts.filter((t) => t.typ === "err");
          const grund = kollision
            ? `l'écran a porté la Schicht mais le serveur l'a refusée (collision de version, clé plan:week) : « ${err.map((t) => t.text).join(" · ").slice(0, 200)} »`
            : err.length
              ? `l'application a refusé la pose : « ${err.map((t) => t.text).join(" · ").slice(0, 200)} »`
              : (pose.grund || `aucune carte du ${tag} ne porte « ${k.bs.name} » ${k.zeit} après rechargement`);
          const lu = { karten: (nachher.karten || []).map((c) => ({ titel: c.titel, uhrzeit: c.uhrzeit, team: c.team })).slice(0, 24) };
          o.ok(false, `le Kasten « ${k.bs.name} » ${k.zeit} du ${tag} n'est pas au plan après rechargement`);
          for (const g of k.gesten) gesteErgebnis(o, g, (kollision || err.length) ? "BLOCKED" : "FAIL", lu, grund);
          continue;
        }

        // Le Kasten lui-même, rouvert depuis la carte.
        await karteOeffnen(page, d, karte.i);
        await o.attendre(1100);
        const ab = await tagAbschnitt(page, d);

        // 11.09.2026 · décision 1 du pupitre (REZEPTE §7) — LE STATUT DU JOUR.
        //  Le monde de référence porte « Erfolgreich » sur chaque jour de
        //  Schicht et aucun geste du Drehbuch ne le pose. L'argent ne bouge
        //  pas (statusWirkung est le même qu'un statut vide), mais l'Ampel de
        //  clôture réclame « Status setzen ». Il se pose ICI, dans le Kasten,
        //  là où un Einsatzleiter le poserait : le seul endroit de l'app qui
        //  l'offre est `select.k2-in.st-sel`. Il appartient au JOUR, donc au
        //  KASTEN : il se pose UNE FOIS, quels que soient le nombre d'hommes.
        //  On ne l'écrase jamais s'il est déjà rempli, et on laisse partir
        //  l'écriture avant de relire.
        let statut = null; let gesetzt = null;
        if (ab.ok) {
          statut = await statusLesen(page, ab.index);
          if (statut === "") {
            gesetzt = await statusSetzen(page, ab.index, "Erfolgreich");
            await o.attendre(2100);   // la file d'écriture repose 400 ms, le réseau fait le reste
            statut = await statusLesen(page, ab.index);
          }
        }
        o.mesure(`statut:${tag}|${k.schluessel}`, { abschnitt: ab, statut, gesetzt });

        const kasten = ab.ok ? await kastenLesen(page, ab.index) : await kastenLesen(page);
        const zeilen = kasten.zeilen || [];
        // LA RELECTURE DU KASTEN ENTIER : toutes ses lignes, pas seulement
        // celle du geste qu'on juge. C'est cette assertion-là qui prouve
        // qu'une ÉQUIPE existe.
        const fehlende = k.leute.filter((l) => !zeilen.some((z) => norm(z.gemeldet) === norm(l.nom)));
        o.ok(fehlende.length === 0,
          `le Kasten « ${k.bs.name} » ${k.zeit} du ${tag} porte ses ${k.leute.length} ligne(s) d'équipe après rechargement `
          + `(lu ${zeilen.length} : ${zeilen.map((z) => z.gemeldet || "(vide)").join(", ") || "aucune"}`
          + `${fehlende.length ? " — manque " + fehlende.map((l) => l.nom).join(", ") : ""})`);

        const gemeinsam = {
          karte: { titel: karte.titel, uhrzeit: karte.uhrzeit, kunde: karte.kunde, anr: karte.anr, team: karte.team },
          kasten: { id: kasten.id, titel: kasten.titel, uhrzeit: kasten.uhrzeit, kunde: kasten.kunde, anr: kasten.anr, status: kasten.status, zeilen },
        };
        const kastenFehler = [];
        if (!ab.ok) kastenFehler.push(`la section du jour manque au Kasten rouvert : ${ab.grund}`);
        if (norm(karte.titel) !== norm(k.bs.name)) kastenFehler.push(`Baustelle lue « ${karte.titel} » au lieu de « ${k.bs.name} »`);
        if (norm(karte.uhrzeit) !== norm(k.zeit)) kastenFehler.push(`heures lues « ${karte.uhrzeit} » au lieu de « ${k.zeit} »`);
        if (ab.ok && norm(kasten.uhrzeit) !== norm(k.zeit)) kastenFehler.push(`heures du Kasten « ${kasten.uhrzeit} » au lieu de « ${k.zeit} »`);

        for (const g of k.gesten) {
          const p = g.params || {};
          const nom = maName(p.maId);
          const zeile = zeilen.find((z) => norm(z.gemeldet) === norm(nom)) || null;
          const fehler = [...kastenFehler];
          // 11.09.2026 — LAUF 2, jours 8 et 9 (M06, B02) : le Kasten rouvert ne portait
          // aucune ligne à son nom, et la recette rendait FAIL. Or le monde le VEUT :
          // son document (dokumente.ablaufend, typIndex 0) expire le 30.09, « nicht
          // planbar » à partir du 01.10 (chaîne C2, Klärung AH), et la Verwaltung doit
          // le renouveler (geste libre du 30.09). Le refus de l'app est alors le fait
          // attendu : BLOCKED qui nomme le préalable, jamais un FAIL contre l'app.
          // ============================================================
          //  13.09.2026 — LE VERDICT CITE DESORMAIS LA PORTE, PAS LE FICHIER.
          //
          //  HISTOIRE DE CE COMMENTAIRE, EN DEUX TEMPS, PARCE QUE LA PREMIERE
          //  CORRECTION ETAIT FAUSSE.
          //
          //  ① Cette branche lisait l'expiration dans le FICHIER DU MONDE et
          //     en concluait, pour l'ecran, « l'app refuse M06 ». J'ai cru la
          //     prendre en defaut : sous le profil Verwaltung, ecran
          //     « Dokumente & Scheine », les TREIZE documents de M06 sont
          //     valides jusqu'au 31.12.27. J'ai donc reecrit le verdict pour
          //     qu'il n'affirme plus rien de l'app.
          //
          //  ② Je regardais le MAUVAIS ECRAN. Les documents medicaux vivent
          //     dans une section separee et protegee (« MEDIZINISCHE
          //     UNTERLAGEN », article 9 RGPD, dont le contenu « n'apparait
          //     nulle part ailleurs dans l'app »). En faisant enfin ecouter le
          //     toast que l'app emet au blur du nom (nameEntgangen,
          //     App.jsx:5706), on lit :
          //       « ⛔ M06 Andrei Popescu kann nicht eingeplant werden —
          //         Psychologische Untersuchung (abgelaufen · 30.09.26) »
          //     Le monde avait raison, la recette avait raison, et ma mesure
          //     etait incomplete.
          //
          //  LA LECON TIENT QUAND MEME, retournee : un verdict ne doit pas
          //  parler au nom de l'app depuis un fichier — mais la reponse n'est
          //  pas de se taire, c'est d'aller CHERCHER ce que l'app dit. Elle le
          //  disait depuis le debut, dans un toast que personne ne ramassait.
          // ============================================================
          const abgelaufen = ((DATENSATZ.dokumente || {}).ablaufend || []).find((a) => a.maId === p.maId && String(a.ablaufAm || "") < String(g.tag || ""));
          if (!zeile && abgelaufen) {
            const dits = ((pose.schritte && pose.schritte.zeilen) || []).flatMap((z) => (z.toasts || []).filter((t) => t.includes(nom)));
            gesteErgebnis(o, g, "BLOCKED", { ...gemeinsam, zeile, refus_de_l_app: dits, dokument_abgelaufen_selon_le_monde: abgelaufen },
              `l'app REFUSE ${nom}, et elle dit pourquoi : ${dits.length ? `« ${dits.join(" | ")} »` : `(aucun toast relevé ; le monde, lui, prévoit que son document obligatoire n°${Number(abgelaufen.typIndex) + 1} soit expiré depuis le ${abgelaufen.ablaufAm})`}. Refus ATTENDU par le monde (« ${abgelaufen.warum || "sans motif inscrit"} ») ; le préalable est le renouvellement par la Verwaltung, le jour de l'expiration (REZEPTE §7.21(1)) — et ce document-là vit dans « MEDIZINISCHE UNTERLAGEN », pas dans « Dokumente & Scheine ».`);
            continue;
          }
          if (!zeile) fehler.push(`le Kasten rouvert ne porte aucune ligne au nom de « ${nom} »`);
          else if (norm(zeile.funktion) !== norm(p.code)) fehler.push(`fonction lue « ${zeile.funktion} » au lieu de « ${p.code} »`);
          gesteErgebnis(o, g, fehler.length ? "FAIL" : "PASS", { ...gemeinsam, zeile }, fehler.join(" ; "));
        }
      } catch (e) {
        const grund = String((e && e.message) || e).slice(0, 200);
        o.ok(false, `le Kasten « ${k.bs.name} » ${k.zeit} du ${tag} : ${grund}`);
        for (const g of k.gesten) gesteErgebnis(o, g, "FAIL", null, grund);
      }
    }

    await kastenSchliessen(page);
    await o.attendre(500);
    // Le Verlauf, si l'écran en montre un. Le Wochenplan n'en rend aucun : la
    // ligne `plan.schicht_zugewiesen` part au journal (écran PROTOKOLL), que
    // l'Einsatzleitung ne porte pas dans son menu — on le DIT au lieu de le taire.
    o.mesure("rz_verlauf_am_schirm", await verlauf(page, 8));
    o.mesure("rz_seitentext", (await texte(page)).slice(0, 600));
    await page.screenshot({ path: `v10-rz-el-schicht-${tag}-nach-reload.jpeg` });
  },
};
