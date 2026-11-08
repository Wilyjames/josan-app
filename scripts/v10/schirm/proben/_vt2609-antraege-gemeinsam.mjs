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
import { warten } from "./_vt2609-kampagne.mjs";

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
// 07.11.2026 · T2-a v20 : la barre est Heute · Plan · Stunden · Team (id « chat ») · Tank · Material.
// « antr » et « profil » sortent de la barre mais gardent leur écran et leur adresse /ma/<id>
// (le Profil s'ouvre aussi par l'avatar `ma-avatar`). Ils restent ici, APRÈS la barre : leur rang
// ne désigne aucun bouton, et `maTabZu` passe alors par l'adresse (popstate, que l'app écoute).
export const MA_TAB_IDS = ["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"];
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
    if (!b) {
      // T2-a v20 : un onglet hors barre (antr, profil) s'ouvre par son adresse.
      if (!id || !document.querySelector("nav.tabbar")) return false;
      history.pushState({}, "", "/ma/" + id);
      window.dispatchEvent(new PopStateEvent("popstate", { state: {} }));
      return true;
    }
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

/** La ligne (App.jsx l.14420-14429, `.antr-list .antr-item`) qui porte
 *  `iso` — et dit si elle porte aussi `icone` (le même caractère que le
 *  bouton de dépôt : krank🤒, urlaub🏖 — App.jsx l.7806-7810). */
export async function ligneAntragMitarbeiter(page, iso, icone) {
  return page.evaluate(({ iso, icone }) => {
    const list = document.querySelector(".antr-list");
    if (!list) return { gefunden: false, grund: "aucune Anträge listée (« Noch keine Anträge »)" };
    const items = [...list.querySelectorAll(".antr-item")];
    const zeilen = items.map((it) => (it.innerText || "").replace(/\s+/g, " ").trim());
    const idx = zeilen.findIndex((t) => t.includes(iso));
    if (idx < 0) return { gefunden: false, grund: "aucune ligne ne porte cette date", zeilen: zeilen.slice(0, 8) };
    return { gefunden: true, iconeOk: zeilen[idx].includes(icone), texte: zeilen[idx].slice(0, 220) };
  }, { iso, icone });
}

// ---------- côté bureau (side-nav, allemand seul — aucune langue posée
//             sur les 14 profils du sol) ----------

/** La ligne `.antrag-row` (legacy Krankmeldung/Urlaub, App.jsx l.8184-8271)
 *  qui porte `nom` et `typLabel`. Rend aussi si elle est déjà TRANCHÉE
 *  (`.stpill`, présent seulement pour un statut final — genehmigt/
 *  abgelehnt/storniert, jamais pour eingereicht/in_pruefung/rueckfrage). */
export async function antragBueroLireStatut(page, { nom, typLabel }) {
  return page.evaluate(({ nom, typLabel }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const row = [...document.querySelectorAll(".antrag-row")].find((r) => n(r.innerText).includes(nom) && n(r.innerText).includes(typLabel));
    if (!row) return { gefunden: false };
    const pill = row.querySelector(".stpill");
    return { gefunden: true, texte: n(row.innerText).slice(0, 240), entschieden: !!pill, pillText: pill ? n(pill.innerText) : null };
  }, { nom, typLabel });
}

/** Clique, dans la ligne `.antrag-row` qui porte `nom` + `typLabel`, le
 *  bouton dont le texte (normalisé, flèche/icône et casse ignorées)
 *  contient `aktionTxt`. */
export async function antragBueroEntscheiden(page, { nom, typLabel, aktionTxt }) {
  return page.evaluate(({ nom, typLabel, aktionTxt }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const nb = (s) => n(s).toLowerCase().replace(/[^\p{L}\s]/gu, "").trim();
    const rows = [...document.querySelectorAll(".antrag-row")];
    const row = rows.find((r) => n(r.innerText).includes(nom) && n(r.innerText).includes(typLabel));
    if (!row) return { ok: false, grund: "ligne absente", lignes: rows.map((r) => n(r.innerText).slice(0, 90)) };
    const btns = [...row.querySelectorAll("button")];
    const btn = btns.find((b) => nb(b.innerText).includes(nb(aktionTxt)));
    if (!btn) return { ok: false, grund: "bouton absent de la ligne", boutons: btns.map((b) => n(b.innerText)) };
    btn.scrollIntoView({ block: "center", behavior: "instant" });
    btn.click();
    return { ok: true };
  }, { nom, typLabel, aktionTxt });
}

/** La boîte de confirmation (frage(), components/Bestaetigen.jsx —
 *  `.frage-box .m-actions button.btn-prim`) : clique son bouton principal
 *  SI elle est ouverte ; rend false sans rien faire sinon (no-op sûr pour
 *  les décisions qui n'en affichent pas — legacy Krankmeldung/Urlaub en
 *  1er clic, App.jsx l.8242). */
export async function bestaetigenBoite(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-prim, .modal-bg .frage-box button.btn-prim");
    if (!b) return false;
    b.click();
    return true;
  });
}

/** La carte `.kf-item` (Vorschuss, SonstigeAntraegeBereich.jsx) qui porte
 *  `nom` et `betragTxt` (eur()) ; `statusChip` est le DERNIER chip de son
 *  en-tête — le montant est le premier, le statut vient toujours après
 *  (AntragKarte, `kf-item-h`). */
export async function vorschussKarteLire(page, { nom, betragTxt }) {
  return page.evaluate(({ nom, betragTxt }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // eur() (test) laisse une espace INSÉCABLE devant le « € » (sa propre
    // regex de normalisation contient deux espaces NORMALES, jamais l'espace
    // insécable — bug d'outillage préexistant, hors périmètre de cette
    // recette) : on normalise `betragTxt` ICI, comme `c.innerText` l'est déjà.
    const betragN = n(betragTxt);
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => n(c.innerText).includes(nom) && n(c.innerText).includes(betragN));
    if (!carte) return { gefunden: false, cartes: cartes.map((c) => n(c.innerText).slice(0, 140)).filter((t) => t.includes("Vorschuss")) };
    const chips = [...carte.querySelectorAll(".kf-item-h .kf-chip")];
    const statusChip = chips.length ? n(chips[chips.length - 1].innerText) : null;
    return { gefunden: true, texte: n(carte.innerText).slice(0, 240), statusChip };
  }, { nom, betragTxt });
}

export async function vorschussKarteEntscheiden(page, { nom, betragTxt, aktionTxt }) {
  return page.evaluate(({ nom, betragTxt, aktionTxt }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const nb = (s) => n(s).toLowerCase().replace(/[^\p{L}\s]/gu, "").trim();
    const betragN = n(betragTxt); // voir vorschussKarteLire : eur() laisse une espace insécable.
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => n(c.innerText).includes(nom) && n(c.innerText).includes(betragN));
    if (!carte) return { ok: false, grund: "carte absente", cartes: cartes.map((c) => n(c.innerText).slice(0, 90)) };
    const btns = [...carte.querySelectorAll("button")];
    const btn = btns.find((b) => nb(b.innerText).includes(nb(aktionTxt)));
    if (!btn) return { ok: false, grund: "bouton absent de la carte", boutons: btns.map((b) => n(b.innerText)) };
    btn.scrollIntoView({ block: "center", behavior: "instant" });
    btn.click();
    return { ok: true };
  }, { nom, betragTxt, aktionTxt });
}
