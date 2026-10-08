// ============================================================
//  VT2609 · CE QUE LES RECETTES rz-ma-antrag / rz-gf-antrag / rz-ma-vorschuss
//  / rz-gf-vorschuss / rz-vw-schulung PARTAGENT (11.09.2026).
//
//  DEUX MONDES D'ÉCRAN COHABITENT DANS CETTE FAMILLE.
//  Le Mitarbeiter (mNN) n'a JAMAIS de barre latérale (`.side-nav`) : son
//  écran est un tabbar en bas (App.jsx l.13154, `<nav className="tabbar">`,
//  six onglets, « Anträge » en 5e position). Les 14 comptes de bureau
//  (chefin, verwaltung, …) l'ont toujours.
//
//  LES QUINZE MITARBEITER DU MONDE PORTENT CHACUN SA LANGUE (lu dans
//  src/__tests__/vt2609/welt/datensatz.json : de/tr/fr/en/ro/pl selon
//  l'homme). Tout libellé traduit (`tt()`) côté Mitarbeiter est donc
//  imprévisible d'un profil à l'autre — cette moitié du module n'utilise
//  JAMAIS un mot d'écran : icônes (universelles), classes structurelles
//  posées par le composant, `data-testid` quand il existe, position fixe
//  dans un tableau ordonné par le CODE (pas par la traduction).
//  Les 14 comptes de bureau, eux, ne portent AUCUNE langue dans le sol
//  (datensatz.json → profile[]) : ils restent en allemand, comme les
//  sondes vt2609-*-oracle qui lisent déjà leurs écrans par le mot.
// ============================================================
import { warten, DATENSATZ } from "./_vt2609-kampagne.mjs";

const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
// Comparaison de bouton robuste aux flèches/icônes qui précèdent le mot
// (« → genehmigen », « ✓ Genehmigen ») et à la casse (verbe vs participe).
const normBtn = (s) => norm(s).toLowerCase().replace(/[^\p{L}\s]/gu, "").trim();

// ---------- côté Mitarbeiter (tabbar, langue imprévisible) ----------

/** La session Mitarbeiter est vivante : pas de formulaire de mot de passe,
 *  pas de porte « Profil wählen » (aucun des mNN n'a plus d'un rôle dans ce
 *  monde), le tabbar du bas est monté avec ses six entrées (App.jsx
 *  l.13155 : Plan, Stunden, Chat, Material, Anträge, Profil). */
export async function sessionMitarbeiter(page, o, sekunden = 25) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  for (let i = 0; i < sekunden * 2; i++) {
    const etat = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]"),
      tabs: document.querySelectorAll("nav.tabbar button").length,
      wahl: /Profil w[äa]hlen/i.test((document.body || {}).innerText || ""),
    }));
    if (etat.form) return { ok: false, grund: "formulaire de connexion — la session n'est pas vivante" };
    if (etat.tabs >= 5) return { ok: true };
    if (etat.wahl) return { ok: false, grund: "porte « Profil wählen » inattendue pour un compte Mitarbeiter dédié" };
    await warten(500);
  }
  const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "").replace(/\s+/g, " ").slice(0, 160));
  return { ok: false, grund: `aucun tabbar Mitarbeiter en ${sekunden}s — dernier écran lu : « ${dernier} »` };
}

/** LES ONGLETS DU MITARBEITER, dans l ordre de la barre d aujourd hui
 *  (src/legacy/App.jsx, `nav.tabbar` data-anker="ma-tabbar", l.17086-17091).
 *  01.10.2026 (clause 310, semoir kraftstoff-saat) : « la position est fixe »
 *  ne tenait plus. Le 30.09 (P5, clause 232 ; D5, clause 219) l onglet
 *  « Heute » (la Sakra-Mappe) est entre EN TETE : le rang 4, qui etait les
 *  Anträge, ouvrait « Mein Material », et la grille `.antr-btns` ne venait
 *  jamais. Chaque bouton porte depuis la meme date son ancre
 *  `data-anker="ma-tab-<id>"`, tiree de l ID de l onglet et jamais de son
 *  libelle : c est elle qu on vise. Le rang ne sert plus que de repli pour
 *  un paquet sans ancre, et il suit ce tableau. */
export const MA_TAB_IDS = ["heute", "plan", "stunden", "chat", "material", "antr", "profil"];
export const MA_TAB_ANTRAEGE = MA_TAB_IDS.indexOf("antr");

/** `wohin` : l ID de l onglet (« antr », « profil » …) ou son rang dans
 *  MA_TAB_IDS. Rend `{ id, idx }`, les deux faces du meme onglet. */
export function maTabZiel(wohin) {
  const id = typeof wohin === "string" ? wohin : MA_TAB_IDS[wohin];
  return { id: id || "", idx: MA_TAB_IDS.indexOf(id) };
}

export async function maTabZu(page, idx = MA_TAB_ANTRAEGE) {
  const ok = await page.evaluate(({ id, idx }) => {
    const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`)
      || document.querySelectorAll("nav.tabbar button")[idx];
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  }, maTabZiel(idx));
  await warten(1000);
  return ok;
}

/** Clique le premier bouton, à l'intérieur de `scopeSel`, dont le texte
 *  visible contient l'icône `icone` — un émoji, donc universel (App.jsx
 *  l.14396-14409 : chaque porte de dépôt porte la SIENNE). */
export async function klickIcone(page, scopeSel, icone) {
  const ok = await page.evaluate(({ scopeSel, icone }) => {
    const scope = document.querySelector(scopeSel);
    if (!scope) return false;
    const el = [...scope.querySelectorAll("button")].find((b) => (b.innerText || "").includes(icone));
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click();
    return true;
  }, { scopeSel, icone });
  await warten(900);
  return ok;
}

/** Pose `iso` (YYYY-MM-DD) dans le n-ième <input type=date> de la modale
 *  ouverte (0 = Von/Krank von — App.jsx l.14792 urlaub, l.14802 krank :
 *  dans les DEUX gabarits c'est toujours le premier champ date). Le
 *  DatumFeld (components/DatumFeld.jsx) ne fait que COUVRIR un input natif :
 *  même value ISO, mêmes événements. */
export async function modalDatum(page, nth, iso) {
  return page.evaluate(({ nth, iso }) => {
    const champs = [...document.querySelectorAll(".modal input[type='date'], .modal-bg input[type='date']")];
    const el = champs[nth];
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, iso);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.blur();
    return true;
  }, { nth, iso });
}

/** Le bouton primaire de la modale ouverte (`.m-actions button.btn-prim`) —
 *  « Senden », traduit ; on ne le vise jamais par son mot, seulement par sa
 *  place (App.jsx l.14850-14852). */
export async function modalSenden(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".modal .m-actions button.btn-prim, .modal-bg .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.click();
    return true;
  });
}

/** « 25.09. » (jour.mois. du Drehbuch, cahier 2026) → « 2026-09-25 ». */
export function datumIso(datum, jahr = 2026) {
  const m = /^(\d{1,2})\.(\d{1,2})\.?$/.exec(String(datum || "").trim());
  if (!m) return null;
  const jj = m[1].padStart(2, "0"), mm = m[2].padStart(2, "0");
  return `${jahr}-${mm}-${jj}`;
}

/** La ligne (MaAntraege, `.antr-list[data-testid="antr-meine"] .antr-item`)
 *  qui porte `iso`, et dit si elle porte aussi `icone` (le même caractère
 *  que le bouton de dépôt : krank🤒, urlaub🏖, ANTRAG_META).
 *
 *  AUDIT DU 09.10.2026 (lot 9, reporté du lot 6). MaAntraege rend DEUX
 *  listes `.antr-list` (App.jsx l.20836 et l.20848) : la réclamation de LN
 *  (`antr-ln-anfragen`) AVANT les demandes de l'homme (`antr-meine`). Un
 *  `querySelector(".antr-list")` lisait la première dès qu'une réclamation
 *  était ouverte. Et la ligne retenue était la première qui porte la date,
 *  même d'un autre type (un Urlaub et une Krankmeldung du même jour) :
 *  `iconeOk` jugeait alors l'icône d'une AUTRE demande. La ligne qui porte
 *  la date ET l'icône passe maintenant d'abord ; à défaut, la première qui
 *  porte la date, avec `iconeOk: false`, comme avant. */
export async function ligneAntragMitarbeiter(page, iso, icone) {
  return page.evaluate(({ iso, icone }) => {
    const list = document.querySelector('.antr-list[data-testid="antr-meine"]');
    if (!list) return { gefunden: false, grund: "aucune demande de l'homme listée (« Noch keine Anträge »)" };
    const items = [...list.querySelectorAll(".antr-item")];
    const zeilen = items.map((it) => (it.innerText || "").replace(/\s+/g, " ").trim());
    const beide = zeilen.findIndex((t) => t.includes(iso) && (!icone || t.includes(icone)));
    const idx = beide >= 0 ? beide : zeilen.findIndex((t) => t.includes(iso));
    if (idx < 0) return { gefunden: false, grund: "aucune ligne ne porte cette date", zeilen: zeilen.slice(0, 8) };
    return { gefunden: true, iconeOk: beide >= 0, texte: zeilen[idx].slice(0, 220) };
  }, { iso, icone });
}

// ---------- côté bureau (side-nav, allemand seul — aucune langue posée
//             sur les 14 profils du sol) ----------

// ------------------------------------------------------------
//  AUDIT DU 09.10.2026 (lot 9, reporté des lots 5 et 6) : LA LIGNE ET LA
//  CARTE DU LAUF, PAS LA PREMIÈRE.
//
//  Les quatre helpers du bureau prenaient la PREMIÈRE `.antrag-row` (ou
//  `.kf-item`) qui porte le nom et le type (ou le montant). Le staging garde
//  les demandes et les avances du LAUF 2, déjà tranchées, pour les MÊMES
//  hommes et les MÊMES montants : la première trouvée était celle de
//  septembre, et une recette rendait PASS « déjà genehmigt » sans rien
//  décider, ou décidait sur la mauvaise fiche. Et un bouton DÉSACTIVÉ (une
//  pièce jointe pas encore ouverte : `locked = a.fileId && !seenAU.has(a.id)`,
//  App.jsx l.12992 ; `dateiGeprueft` côté Vorschuss) était cliqué sans effet,
//  et la recette rendait FAIL douze secondes plus tard.
//
//  La règle, écrite d'abord localement dans rz-gf-antrag et rz-gf-vorschuss,
//  vit maintenant ici : seules comptent les lignes dont la date tombe dans la
//  fenêtre du lauf (datensatz.json, `periode`, 26.11 au 09.12.2026), la ligne
//  encore ouverte passe d'abord, deux candidates ouvertes rendent « absente »
//  avec leur compte au lieu d'un choix au hasard, et le bouton verrouillé
//  par la pièce jointe ouvre d'abord CETTE pièce, comme la Geschäftsführung.
//  `von` et `bis` (facultatifs) remplacent la fenêtre quand un appelant joue
//  un autre lauf. La forme des retours d'avant est gardée ; elle gagne des
//  champs (`imLauf`, `offene`, `vons`, `tage`).
// ------------------------------------------------------------
const PERIODE = DATENSATZ.periode || {};

/** La ligne `.antrag-row` (legacy Krankmeldung/Urlaub, App.jsx l.12993) du
 *  lauf qui porte `nom` et `typLabel`. Rend aussi si elle est déjà TRANCHÉE
 *  (`.stpill`, présent seulement pour un statut final — genehmigt/
 *  abgelehnt/storniert, jamais pour eingereicht/in_pruefung/rueckfrage). */
export async function antragBueroLireStatut(page, { nom, typLabel, von = PERIODE.von, bis = PERIODE.bis }) {
  return page.evaluate(({ nom, typLabel, von, bis }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const rows = [...document.querySelectorAll(".antrag-row")].filter((r) => {
      const t = r.querySelector(".antrag-t");
      const name = n(((t && t.querySelector("b")) || {}).innerText);
      return t && name.includes(nom) && n(t.innerText).includes(typLabel);
    });
    // `.antrag-m` : « <créée le> · <von> → <bis> », dates ISO (App.jsx l.12997).
    const mitZeit = rows.map((r) => {
      const m = /(\d{4}-\d{2}-\d{2})\s*→/.exec(n((r.querySelector(".antrag-m") || {}).innerText));
      return { r, von: m ? m[1] : null, offen: !r.querySelector(".stpill") };
    });
    const imLauf = mitZeit.filter((x) => x.von && (!von || x.von >= von) && (!bis || x.von <= bis));
    const offene = imLauf.filter((x) => x.offen);
    const z = offene.length === 1 ? offene[0] : (!offene.length && imLauf.length === 1 ? imLauf[0] : null);
    const vons = mitZeit.map((x) => x.von + (x.offen ? " offen" : "")).slice(0, 8);
    if (!z) return { gefunden: false, alle: rows.length, imLauf: imLauf.length, offene: offene.length, vons };
    const pill = z.r.querySelector(".stpill");
    return { gefunden: true, von: z.von, texte: n(z.r.innerText).slice(0, 240), entschieden: !!pill, pillText: pill ? n(pill.innerText) : null,
      alle: rows.length, imLauf: imLauf.length, offene: offene.length, vons };
  }, { nom, typLabel, von: von || null, bis: bis || null });
}

/** Un tour de décision sur la ligne du lauf : le bouton dont le texte
 *  (normalisé, flèche/icône et casse ignorées) ÉGALE `aktionTxt`, sinon le
 *  contient ; s'il est désactivé, la pièce jointe de LA ligne est ouverte. */
const antragZeileKlick = (page, args) => page.evaluate(({ nom, typLabel, aktionTxt, von, bis }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nb = (s) => n(s).toLowerCase().replace(/[^\p{L}\s]/gu, "").trim();
  const rows = [...document.querySelectorAll(".antrag-row")].filter((r) => {
    const t = r.querySelector(".antrag-t");
    const name = n(((t && t.querySelector("b")) || {}).innerText);
    return t && name.includes(nom) && n(t.innerText).includes(typLabel);
  });
  const mitZeit = rows.map((r) => {
    const m = /(\d{4}-\d{2}-\d{2})\s*→/.exec(n((r.querySelector(".antrag-m") || {}).innerText));
    return { r, von: m ? m[1] : null, offen: !r.querySelector(".stpill") };
  });
  const imLauf = mitZeit.filter((x) => x.von && (!von || x.von >= von) && (!bis || x.von <= bis));
  const offene = imLauf.filter((x) => x.offen);
  const z = offene.length === 1 ? offene[0] : (!offene.length && imLauf.length === 1 ? imLauf[0] : null);
  if (!z) {
    return { ok: false, grund: `ligne du lauf absente ou ambiguë (${imLauf.length} dans la fenêtre, ${offene.length} ouvertes, ${rows.length} au nom)`,
      lignes: mitZeit.map((x) => x.von + (x.offen ? " offen" : "")).slice(0, 8) };
  }
  const btns = [...z.r.querySelectorAll("button")];
  const ziel = nb(aktionTxt);
  const btn = btns.find((b) => nb(b.innerText) === ziel) || btns.find((b) => nb(b.innerText).includes(ziel));
  if (!btn) return { ok: false, grund: "bouton absent de la ligne", boutons: btns.map((b) => n(b.innerText)) };
  if (btn.disabled) {
    const au = btns.find((b) => /📎/.test(b.innerText || "") && !b.disabled);
    if (au) { au.scrollIntoView({ block: "center", behavior: "instant" }); au.click(); return { ok: false, gesperrt: true, auGeoeffnet: true }; }
    return { ok: false, gesperrt: true, grund: "bouton désactivé : " + (btn.getAttribute("title") || "sans motif") };
  }
  btn.scrollIntoView({ block: "center", behavior: "instant" });
  btn.click();
  return { ok: true };
}, args);

/** Clique, dans la ligne `.antrag-row` du lauf qui porte `nom` + `typLabel`,
 *  le bouton `aktionTxt`. Rend { ok, grund?, gesperrt?, boutons? }. */
export async function antragBueroEntscheiden(page, { nom, typLabel, aktionTxt, von = PERIODE.von, bis = PERIODE.bis }) {
  const args = { nom, typLabel, aktionTxt, von: von || null, bis: bis || null };
  let r = await antragZeileKlick(page, args);
  if (r.auGeoeffnet) {
    await warten(1500);
    r = await antragZeileKlick(page, args);
    if (r.gesperrt) r.grund = r.grund || "bouton toujours désactivé après ouverture de la pièce jointe";
  }
  return r;
}

/** La boîte de confirmation (frage(), components/Bestaetigen.jsx —
 *  `.frage-box .m-actions button.btn-prim`) : clique son bouton principal
 *  SI elle est ouverte ; rend false sans rien faire sinon (no-op sûr pour
 *  les décisions qui n'en affichent pas — legacy Krankmeldung/Urlaub en
 *  1er clic).
 *
 *  AUDIT DU 09.10.2026 (lot 9). Une boîte qui exige un MOT (« Zum Bestätigen
 *  dieses Wort eingeben: <b>WORT</b> », Bestaetigen.jsx l.121-131) garde son
 *  bouton fermé tant que le mot n'est pas tapé : le clic ne faisait rien, et
 *  le helper rendait VRAI. Le mot est maintenant tapé d'abord (la même
 *  lecture que `frageWortSetzen` de _rz-el-gemeinsam.mjs : le dernier `<b>`
 *  de `.frage-lbl`, le champ dont le placeholder est ce mot), puis le bouton
 *  est cliqué s'il est OUVERT ; fermé, le helper rend false. */
export async function bestaetigenBoite(page) {
  const wort = await page.evaluate(() => {
    const box = document.querySelector(".modal-bg .frage-box") || document.querySelector(".frage-box");
    if (!box) return { da: false };
    const wortEl = [...box.querySelectorAll(".frage-lbl b")].pop();
    const w = wortEl ? (wortEl.textContent || "").trim() : "";
    const feld = w ? [...box.querySelectorAll("input.frage-voll")].find((i) => (i.getAttribute("placeholder") || "") === w) : null;
    if (feld && feld.value !== w) {
      feld.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(feld, w);
      feld.dispatchEvent(new Event("input", { bubbles: true }));
      return { da: true, getippt: true };
    }
    return { da: true, getippt: false };
  });
  if (!wort.da) return false;
  if (wort.getippt) await warten(300);
  return page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-prim, .modal-bg .frage-box button.btn-prim");
    if (!b || b.disabled) return false;
    b.click();
    return true;
  });
}

/** Les cartes Vorschuss du lauf (titre « 💶 Vorschuss — <nom> », montant
 *  entier, « 📅 26.11.26 » de `dateLabel(createdAt)` dans la fenêtre), et la
 *  carte retenue : l'unique du lauf, sinon l'unique ouverte, sinon l'unique
 *  genehmigt. Source unique pour la lecture et la décision. */
const VORSCHUSS_WAHL = ({ nom, betragTxt, von, bis }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // eur() (test) laisse une espace INSÉCABLE devant le « € » : on normalise
  // `betragTxt` ICI, comme `c.innerText` l'est déjà.
  const betragN = n(betragTxt);
  const iso = (t) => { const m = /📅\s*(\d{2})[./](\d{2})[./](\d{2,4})(?!\d)/.exec(t); return m ? (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + m[2] + "-" + m[1] : null; };
  const cartes = [...document.querySelectorAll(".kf-item")].filter((c) => {
    const t = n((c.querySelector(".kf-item-t") || {}).innerText);
    return t.startsWith("💶") && t.includes(nom) && n(c.innerText).includes(betragN);
  }).map((c) => {
    const chips = [...c.querySelectorAll(".kf-item-h .kf-chip")];
    return { c, tag: iso(n((c.querySelector(".kf-item-z") || c).innerText)), status: chips.length ? n(chips[chips.length - 1].innerText) : null };
  });
  const imLauf = cartes.filter((x) => x.tag && (!von || x.tag >= von) && (!bis || x.tag <= bis));
  const genehmigt = imLauf.filter((x) => String(x.status || "").toLowerCase() === "genehmigt");
  // « offen » se lit au STATUT : une carte tranchée garde elle aussi une
  // rangée de boutons (le retour avec motif).
  const offen = imLauf.filter((x) => !/^(genehmigt|abgelehnt|vom lohn abgezogen|zurückgezogen)/i.test(String(x.status || "")));
  const z = imLauf.length === 1 ? imLauf[0] : (offen.length === 1 ? offen[0] : (!offen.length && genehmigt.length === 1 ? genehmigt[0] : null));
  return { z, alle: cartes.length, imLauf: imLauf.length, offen: offen.length, tage: cartes.map((x) => (x.tag || "?") + " " + (x.status || "")).slice(0, 8) };
};

/** La carte `.kf-item` (Vorschuss, SonstigeAntraegeBereich.jsx) du lauf qui
 *  porte `nom` et `betragTxt` (eur()) ; `statusChip` est le DERNIER chip de
 *  son en-tête : le montant est le premier, le statut vient toujours après
 *  (AntragKarte, `kf-item-h`). */
export async function vorschussKarteLire(page, { nom, betragTxt, von = PERIODE.von, bis = PERIODE.bis }) {
  return page.evaluate(`(() => {
    const w = (${VORSCHUSS_WAHL.toString()})(${JSON.stringify({ nom, betragTxt, von: von || null, bis: bis || null })});
    const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
    if (!w.z) return { gefunden: false, alle: w.alle, imLauf: w.imLauf, offen: w.offen, tage: w.tage };
    return { gefunden: true, tag: w.z.tag, texte: n(w.z.c.innerText).slice(0, 240), statusChip: w.z.status, alle: w.alle, imLauf: w.imLauf };
  })()`);
}

/** Un tour de décision sur la carte du lauf ; un bouton désactivé par une
 *  pièce non vérifiée ouvre d'abord la pièce de CETTE carte (📎). */
const vorschussKlick = (page, args) => page.evaluate(`(() => {
  const a = ${JSON.stringify(args)};
  const w = (${VORSCHUSS_WAHL.toString()})(a);
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const nb = (s) => n(s).toLowerCase().replace(/[^\\p{L}\\s]/gu, "").trim();
  if (!w.z) return { ok: false, grund: "carte du lauf absente ou ambiguë (" + w.imLauf + " dans la fenêtre, " + w.offen + " ouvertes)", tage: w.tage };
  const btns = [...w.z.c.querySelectorAll("button")];
  const ziel = nb(a.aktionTxt);
  const btn = btns.find((b) => nb(b.innerText) === ziel) || btns.find((b) => nb(b.innerText).includes(ziel));
  if (!btn) return { ok: false, grund: "bouton absent de la carte", boutons: btns.map((b) => n(b.innerText)) };
  if (btn.disabled) {
    const pj = btns.find((b) => /📎/.test(b.innerText || "") && !b.disabled);
    if (pj) { pj.scrollIntoView({ block: "center", behavior: "instant" }); pj.click(); return { ok: false, gesperrt: true, pjGeoeffnet: true }; }
    return { ok: false, gesperrt: true, grund: "bouton désactivé : " + (btn.getAttribute("title") || "sans motif") };
  }
  btn.scrollIntoView({ block: "center", behavior: "instant" });
  btn.click();
  return { ok: true };
})()`);

export async function vorschussKarteEntscheiden(page, { nom, betragTxt, aktionTxt, von = PERIODE.von, bis = PERIODE.bis }) {
  const args = { nom, betragTxt, aktionTxt, von: von || null, bis: bis || null };
  let r = await vorschussKlick(page, args);
  if (r.pjGeoeffnet) {
    await warten(1500);
    r = await vorschussKlick(page, args);
    if (r.gesperrt) r.grund = r.grund || "bouton toujours désactivé après ouverture de la pièce jointe";
  }
  return r;
}
