// ============================================================
//  22.11.2026 · M8 nuit, LOT PAIE (OUI CODER M3) — LA LIGNE DE PAIE SUIT LA FICHE, PAS LE NOM.
//  Défaut préexistant : `berechneLohnMonat` (lohn/logic.js) range chaque Einsatz sous `namensSchluessel(e.name)`,
//  et `lohnVoll` (lib/lohn.js) lit le taux par `lohnStamm(sd, e.name)` — le PREMIER homonyme. Deux fiches MA
//  distinctes au même nom donnaient UNE ligne : heures et montants fusionnés, au taux du premier.
//
//  Clé : lohn:gruppe_maid_1122 — AUS par défaut, lue `schalterAn(...) === true`, repli false
//  (docs/schalter/lohn-gruppe-maid-1122.md). AUS : chaque fonction rend `null` (ou le chemin d'aujourd'hui),
//  et l'appelant garde son calcul, octet pour octet.
//
//  Sous AN, l'identité d'un Einsatz est le `maId` de la cellule (W1 : `abMaId` si substitué, `maId` sinon) :
//   · maId connu (fiche vivante, sinon registre des départs) → la ligne de CETTE fiche, son taux, son contrat ;
//   · sans maId (ou maId inconnu) → le nom, SEULEMENT s'il désigne une seule fiche ;
//   · sans maId et nom partagé → une ligne À PART, sans fiche (sans taux : « ohne Satz »), JAMAIS l'homonyme deviné.
//  La garde « nom partagé » lit LA MÊME source que l'identité : `sd.mitarbeiter` (vivants) puis `sd.austritte`
//  (départs), dans l'ordre de `lohnStamm` — un nom porté par un vivant ne compte que les vivants.
//  Tant que le nom ne désigne qu'une fiche et que la cellule la désigne aussi, le chemin est CELUI D'AUJOURD'HUI
//  (même clé `namensSchluessel(e.name)`, mêmes `sd` et Einsatz) : un monde sans homonyme paie à l'octet pareil.
// ============================================================
import { lohnGruppeSchalterLesen } from "./lohnGruppeQuelle.js";   // n°1047 (M3.w10e) : plus d'import de src/data (t40) ; backendFlag.js inscrit `schalterAn`
import { lohnStamm } from "../../lib/lohn.js";
import { clean, gleicherName, namensSchluessel } from "../../lib/format.js";

export const LOHN_GRUPPE_MAID_SCHALTER = "lohn:gruppe_maid_1122";
export function lohnGruppeMaIdAn() { try { return lohnGruppeSchalterLesen(LOHN_GRUPPE_MAID_SCHALTER) === true; } catch { return false; } }

const reg = (S) => (S && S.austritte && typeof S.austritte === "object" ? S.austritte : {});
const lebende = (S) => (S && Array.isArray(S.mitarbeiter) ? S.mitarbeiter : []);

/** A6 · 23.12.2026 — LA LISTE DU PERSONNEL SE LIT UNE FOIS, plus une fois par personne et par mois (la recherche normalisait
 *  tous les noms à chaque appel). L'index vit avec SA liste ; avant chaque lecture il vérifie que les fiches, leurs noms et
 *  leurs ids sont encore les mêmes : une liste changée sur place se relit, un index périmé ne peut pas répondre. */
const INDEX = new WeakMap();
function namenIndex(liste) {
  const da = INDEX.get(liste);
  if (da && da.stand.length === liste.length * 3 && liste.every((m, i) => da.stand[i * 3] === m && da.stand[i * 3 + 1] === (m && m.name) && da.stand[i * 3 + 2] === (m && m.id))) return da.karte;
  const karte = new Map(), stand = [];
  for (const m of liste) {
    stand.push(m, m && m.name, m && m.id);
    if (!m || !m.name) continue;
    const k = namensSchluessel(m.name), id = clean(m.id) || "";
    if (karte.has(k)) karte.get(k).push(id); else karte.set(k, [id]);
  }
  INDEX.set(liste, { karte, stand });
  return karte;
}

/** Les ids des fiches qui portent ce nom — vivants d'abord ; les départs seulement si aucun vivant ne le porte
 *  (la règle de `lohnStamm` / `ausgeschiedenerStamm`). */
export function fichenMitNamen(sd, name) {
  const S = sd || {};
  const l = namenIndex(lebende(S)).get(namensSchluessel(name));
  if (l) return l.slice();
  return Object.entries(reg(S)).filter(([, e]) => e && e.datum && e.name && gleicherName(e.name, name)).map(([id]) => id);
}

/** Les Stammdaten VUES par une seule fiche : `lohnStamm(view, name)` ne peut rendre qu'elle. `null` = aucune. */
function sicht(S, id) {
  const m = lebende(S).find((x) => x && clean(x.id) === id);
  if (m) return { sd: merke({ ...S, mitarbeiter: [m], austritte: {} }, S, id), name: m.name };
  const a = reg(S)[id];
  if (a && a.datum) return { sd: merke({ ...S, mitarbeiter: [], austritte: { [id]: a } }, S, id), name: clean(a.name) };
  return null;
}
const OHNE_FICHE = (S) => merke({ ...S, mitarbeiter: [], austritte: {} }, S, null);
/** M3.w13b · Les vues fabriquées ici gardent, À CÔTÉ (WeakMap, rien dans l'objet), les Stammdaten entières et la
 *  fiche qu'elles voient (`null` = la ligne sans fiche). Ni AUS ni le monde sans homonyme n'en fabriquent. */
const VUES = new WeakMap();
function merke(v, S, id) { VUES.set(v, { S, id }); return v; }

/** Le résolveur du mois, ou `null` sous AUS. `G.einsatz(e)` → `{ key, sd, e }` ; `G.name(name)` → `{ key, sd }`
 *  pour les portes qui n'ont qu'un nom (catégories, AZK, Ausgleich). `sd` / `e` sont ceux d'aujourd'hui tant que
 *  la fiche est celle que le nom trouve. Mémorisé par fiche : les vues restent les mêmes objets. */
export function lohnGruppeResolver(sd) {
  if (!lohnGruppeMaIdAn()) return null;
  const S = sd || {};   // pour lire ; les chemins d'aujourd'hui rendent `sd` LUI-MÊME
  const sichten = new Map(); const ohne = OHNE_FICHE(S); const geteilt = new Map();
  const sichtVon = (id) => { if (!sichten.has(id)) sichten.set(id, sicht(S, id)); return sichten.get(id); };
  const istGeteilt = (name) => { const k = namensSchluessel(name); if (!geteilt.has(k)) geteilt.set(k, fichenMitNamen(S, name).length > 1); return geteilt.get(k); };
  const nachName = (name) => (istGeteilt(name) ? { key: "?" + namensSchluessel(name), sd: ohne, offen: true } : { key: namensSchluessel(name), sd });
  const nachSchluessel = (n) => {   // T3 : une clé de fiche « #id » (lohnFicheSchluessel) rend SA vue ; un nom, comme avant
    const t = String(n == null ? "" : n);
    if (t[0] === "#") {   // la clé que `einsatz` donne aux Einsätze de CETTE fiche — une seule vérité
      const id = t.slice(1), v = sichtVon(id);
      if (v) { const heute = lohnStamm(S, v.name); if (heute && heute.ma && clean(heute.ma.id) === id) return { key: namensSchluessel(v.name), sd, name: v.name };
        const f = fichenMitNamen(S, v.name); return { key: f.length === 1 && f[0] === id ? namensSchluessel(v.name) : t, sd: v.sd, name: v.name }; }
    }
    if (t[0] === "?") return { key: t, sd: ohne, offen: true };
    return nachName(n);
  };
  return {
    S: sd, name: nachSchluessel,
    einsatz(e) {
      const id = clean(e && e.maId);
      if (id) {
        const heute = lohnStamm(S, e.name);
        if (heute && heute.ma && clean(heute.ma.id) === id) return { key: namensSchluessel(e.name), sd, e };
        const v = sichtVon(id);
        if (v) {
          const f = fichenMitNamen(S, v.name);
          const key = f.length === 1 && f[0] === id ? namensSchluessel(v.name) : "#" + id;
          return { key, sd: v.sd, e: { ...e, name: v.name } };
        }
      }
      const n = nachName(e && e.name);
      return { ...n, e };
    },
  };
}

/** La fiche d'une LIGNE de paie (`A` de `berechneLohnMonat`) pour les portes d'export : AUS, `lohnStamm(sd, A.name)`
 *  — aujourd'hui ; AN, la fiche de `A.maId` (vivante, sinon le registre), et RIEN pour une ligne sans maId dont le
 *  nom est partagé (la ligne à part : pas de Personalnummer devinée). */
export function lohnStammZeile(sd, A) {
  const name = A && A.name;
  if (!lohnGruppeMaIdAn()) return lohnStamm(sd, name);
  const S = sd || {};
  const id = clean(A && A.maId);
  if (id) { const v = sicht(S, id); if (v) return lohnStamm(v.sd, v.name); }
  if (fichenMitNamen(S, name).length > 1) return null;
  return lohnStamm(S, name);
}

/** La clé d'une ligne dans la carte legacy (`lohnMonatKarte`) : AUS, `namensSchluessel(A.name)` ; AN, la même tant
 *  que ce nom retrouve CETTE fiche (`maByName`/`lohnStamm`, ce que lit LohnMonatView), sinon le maId de la ligne
 *  (l'écran l'utilise alors tel quel comme id de Freigabe), et « ?nom » pour la ligne sans fiche. */
export function lohnKarteSchluessel(sd, A) {
  const k = namensSchluessel(A && A.name);
  if (!sd || !lohnGruppeMaIdAn()) return k;
  const st = lohnStamm(sd, A && A.name);
  const nameId = (st && st.ma && st.ma.id) || null;
  const maId = (A && A.maId) || null;
  if (maId === nameId) return k;
  return maId || "?" + k;
}

/** LohnMonatView (App.jsx) : la fiche d'une clé de ligne. AUS → `undefined` (l'appelant garde `maByName`). AN → la
 *  fiche vivante dont l'id EST cette clé (clé de ligne d'un homonyme, voir `lohnKarteSchluessel`). */
export function lohnKarteFiche(sd, n) {
  if (!lohnGruppeMaIdAn()) return undefined;
  return lebende(sd).find((m) => m && m.id && m.id === n);
}

/** LohnMonatView (App.jsx) : la ligne de la carte d'une fiche. AUS → l'expression d'aujourd'hui. AN → la ligne
 *  dont le maId est celui de la fiche, sinon l'expression d'aujourd'hui. */
export function lohnKarteZeile(rows, m, name) {
  const heute = () => rows[namensSchluessel(m.name)] || rows[namensSchluessel(name)];
  if (!lohnGruppeMaIdAn() || !m || !m.id) return heute();
  return Object.values(rows || {}).find((v) => v && v.maId === m.id) || heute();
}

/** LohnMonatView (App.jsx) : ce que la garde des Personalnummern (`datevPnrPruefliste`) reçoit. AUS → les clés,
 *  comme aujourd'hui. AN → la clé d'un nom telle quelle ; la ligne d'un homonyme par `{ maId, name }` ; la ligne
 *  sans fiche est laissée à la question « sans Personalnummer » (datevOhnePnr), jamais à l'homonyme deviné. */
export function lohnKartePrueflinge(rows) {
  if (!lohnGruppeMaIdAn()) return Object.keys(rows || {});
  const out = [];
  for (const [k, v] of Object.entries(rows || {})) {
    if (!v || k === namensSchluessel(v.name)) out.push(k);
    else if (v.maId) out.push({ maId: v.maId, name: v.name });
  }
  return out;
}

/** T3 (portes à montants) : la clé d'une FICHE dans les cartes par Mitarbeiter (catégories, AZK, Ausgleich).
 *  AUS → `namensSchluessel(ma.name)`, aujourd'hui. AN → la même tant que le nom ne désigne que cette fiche ;
 *  « #id » pour un homonyme — la clé que `lohnGruppeResolver(...).einsatz` donne à ses Einsätze. */
export function lohnFicheSchluessel(sd, ma) {
  const k = namensSchluessel(ma && ma.name);
  if (!lohnGruppeMaIdAn()) return k;
  const id = clean(ma && ma.id);
  if (!id) return k;
  const f = fichenMitNamen(sd || {}, ma.name);
  return (f.length > 1 && f.includes(id)) || (f.length && !f.includes(id) && (reg(sd)[id] || {}).datum) ? "#" + id : k;   // MA-2 24.12 : un sorti dont un vivant porte le nom : SA clé, pas celle du vivant
}

/** T3 : la clé d'une LIGNE de paie (`A` de `berechneLohnMonat`, ou une ligne de photo `{ name, maId }`) dans une
 *  carte relue par `berechneLohnMonat` (ausgleichJeMa). AUS → `namensSchluessel(A.name)`. AN → `lohnFicheSchluessel`
 *  de la fiche du maId ; sans maId et nom partagé, « ?nom » (la ligne à part). Sans `sd` : le nom, comme aujourd'hui. */
export function lohnZeileSchluessel(sd, A) {
  const k = namensSchluessel(A && A.name);
  if (!sd || !lohnGruppeMaIdAn()) return k;
  const id = clean(A && A.maId);
  if (id) return lohnFicheSchluessel(sd, { id, name: A.name });
  return fichenMitNamen(sd, A && A.name).length > 1 ? "?" + k : k;
}

/** M3.w9 · LohnBereich (Freigabe, Sperre, exports) : l'id de Freigabe d'une ligne. AUS, ou sans ligne `A` :
 *  `lohnFreigabeId(sd, name)` d'aujourd'hui (logic.js), recopiée ici pour ne pas boucler les imports.
 *  AN : la fiche de la LIGNE (`lohnStammZeile` : son maId) ; la ligne sans fiche (nom partagé, sans maId) rend
 *  « ?nom » — aucune Freigabe n'existe sous cette clé, jamais celle de l'homonyme devinée. */
export function lohnZeileFreigabeId(sd, name, A = null) {
  const heute = () => { const ma = (lohnStamm(sd || {}, name) || {}).ma; return (ma && (ma.id || ma.maId)) || namensSchluessel(name); };
  if (!A || !lohnGruppeMaIdAn()) return heute();
  const st = lohnStammZeile(sd, A);
  if (st && st.ma) return st.ma.id || st.ma.maId || heute();
  return "?" + namensSchluessel(name);
}

/** M3.w9 · LohnBereich : la clé React et la clé de dépliage d'une ligne. AUS → `A.name`, aujourd'hui. AN → `A.name`
 *  tant que la ligne est celle que le nom trouve, sinon sa clé de ligne (« #id » / « ?nom ») : deux homonymes,
 *  deux clés. */
export function lohnZeileAnzeigeKey(sd, A) {
  const name = A && A.name;
  if (!sd || !lohnGruppeMaIdAn()) return name;
  const k = lohnZeileSchluessel(sd, A);
  return k === namensSchluessel(name) ? name : k;
}

/** M3.w13b · Sonderfall (`state:lohnsonderfall`, clé `lohnSonderfallKey(<nom>, <jour>)`) : le « nom » de la clé
 *  pour une ligne de paie lue avec ces Stammdaten (`mindestJeTag(rows, { name, sd })`).
 *  AUS, `sd` absent, nom porté par une seule fiche : `name`, aujourd'hui, octet pour octet.
 *  AN et nom PARTAGÉ : « #<maId> » de la fiche de la ligne — la vue de `lohnGruppeResolver` dit laquelle ; des
 *  Stammdaten entières (écrans par nom) désignent la fiche que le nom trouve (`lohnStamm`, le premier homonyme).
 *  La ligne sans fiche (« ?nom ») rend `null` : aucun Sonderfall. Une entrée posée par le NOM pour un nom partagé
 *  n'est plus lue sous AN : elle valait pour les deux, elle n'est attribuée à aucun (jamais devinée). */
export function lohnSonderfallName(sd, name) {
  if (!sd || !lohnGruppeMaIdAn()) return name;
  const v = VUES.get(sd);
  const S = v ? v.S : sd;
  if (fichenMitNamen(S, name).length <= 1) return name;
  if (v) return v.id ? "#" + v.id : null;
  const st = lohnStamm(S, name);
  const id = clean(st && st.ma && st.ma.id);
  return id ? "#" + id : null;
}

/** M3.w13b/w13c · Le même « nom » de clé à l'ÉCRITURE (sonderfall.js, `setzen` / `aufheben`). `sdLesen` n'est appelé
 *  que sous AN. AUS : `name`, aujourd'hui. AN : nom non partagé → `name` ; nom partagé → « #<maId> » de la fiche
 *  DONNÉE (une des fiches de ce nom). `alt` (lever une ANCIENNE entrée « nom|jour ») → `name`.
 *  Refus (rien d'écrit) : Stammdaten illisibles (D2 — une clé par nom ne serait pas lue par la paie) ; nom partagé
 *  sans maId d'une de ses fiches (D3 — jamais la première fiche devinée). */
export const SONDERFALL_STAMM_FEHLT = "Sonderfall nicht gespeichert: Stammdaten nicht lesbar";
export const SONDERFALL_FICHE_FEHLT = "Sonderfall nicht gespeichert: mehrere Mitarbeiter mit diesem Namen, keine Zuordnung";
export async function lohnSonderfallNameSchreiben({ name, maId = null, sdLesen, alt = false }) {
  if (!lohnGruppeMaIdAn() || alt) return name;
  let sd;
  try { sd = await sdLesen(); } catch { sd = null; }
  if (!sd || typeof sd !== "object") throw new Error(SONDERFALL_STAMM_FEHLT);
  const f = fichenMitNamen(sd, name);
  if (f.length <= 1) return name;
  const id = clean(maId);
  if (!id || !f.includes(id)) throw new Error(SONDERFALL_FICHE_FEHLT);
  return "#" + id;
}

/** MA-2 · 24.12.2026 — EINE AKTIVE UND EINE AUSGETRETENE PERSON MIT GLEICHEM NAMEN. `fichenMitNamen` nennt dann nur die aktive, also galt
 *  der Name als nicht geteilt : Urlaub, Krank, Arbeitstage und AZK der einen zählten bei der anderen mit. Rend `null` (AUS, oder kein solcher
 *  Fall), sonst die Frage « gehört dieser Eintrag zu `ma` ? » : die ausgetretene nur mit ihrer Nummer ; die aktive alles außer den Nummern der
 *  Ausgetretenen — ein Eintrag ohne Nummer bleibt bei ihr, wie seine Lohnzeile (`lohnGruppeResolver.einsatz`). */
export function trenntVonAusgetretenen(sd, ma) {
  if (!lohnGruppeMaIdAn() || !sd || !ma || !ma.id || !ma.name) return null;
  const id = clean(ma.id), aktiv = namenIndex(lebende(sd)).get(namensSchluessel(ma.name));
  if (!aktiv || !aktiv.length) return null;
  const weg = new Set(ausgetreteneNeben(sd, ma.name));
  if (weg.has(id)) return (x) => clean(x && x.maId) === id;
  return aktiv.length === 1 && weg.size ? (x) => !weg.has(clean(x && x.maId)) : null;
}

/** Die Nummern der Ausgetretenen, deren Namen heute eine aktive Person trägt ; ohne aktive Person : keine (dann gilt `fichenMitNamen`). */
export function ausgetreteneNeben(sd, name) {
  const aktiv = namenIndex(lebende(sd)).get(namensSchluessel(name));
  if (!aktiv || !aktiv.length) return [];
  return Object.entries(reg(sd)).filter(([x, e]) => e && e.datum && e.name && !aktiv.includes(x) && gleicherName(e.name, name)).map(([x]) => x);
}
