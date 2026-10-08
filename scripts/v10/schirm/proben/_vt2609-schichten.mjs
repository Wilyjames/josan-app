// ============================================================
//  VT2609 · LAUF 3 · LE SOL DES SCHICHTEN, ET LA MISE EN FACE D'UNE LIGNE
//  D'ÉCRAN AVEC SA SCHICHT. Pur : aucun navigateur, aucune page.
//  (Concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §7.)
//
//  POURQUOI CE MODULE EXISTE. La sonde `vt2609-zeiterfassung` doit dire, pour
//  CHAQUE ligne de la grille, de quelle Schicht du sol elle parle, et combien
//  de minutes son Plan porte. Deux pièges :
//
//    ① L'IDENTIFIANT DE LA LIGNE NE SE DÉRIVE PAS DU SOL. `zeitbefundId`
//       (src/modules/zeitbefund/logic.js) rend « s:<sid>|p:<personne> », et ce
//       `sid` naît de `neueSid()` au moment où le plan s'écrit (`leererTag`,
//       src/lib/woche.js l.555) : il est TIRÉ AU SORT, pas calculé depuis le
//       cahier. Chercher la Schicht par l'identifiant serait donc chercher par
//       une valeur que le sol ne connaît pas.
//    ② LA PERSONNE ET LE JOUR NE SUFFISENT PAS. Le rejeu le dit lui-même
//       (`kalender.js` : « Un homme peut porter deux Schichten le même jour sur
//       DEUX chantiers … : deux Kasten »). Deux hommes du monde sont dans ce
//       cas. Une ligne relue par (jour, personne) tomberait sur deux Schichten.
//
//  LA CLÉ EST DONC LE TRIPLE (CHANTIER, JOUR, PERSONNE), et le rejeu garantit
//  qu'il est unique : « Jamais deux sur le même chantier le même jour — un
//  Kasten n'a qu'un horaire par jour » (`wochenBauen` lève une exception
//  sinon). La grille porte les trois : le chantier au titre du groupe
//  (`.ze-gruppe-name`), le jour à la tête du Kasten (`.ze-kasten-tag`), la
//  personne sur la ligne (`.ze-name`).
//
//  CE QU'ON NE FAIT PAS : conclure quand le triple n'est pas unique DANS CE
//  QUI A ÉTÉ LU. Deux lignes qui portent le même triple sont une ambiguïté
//  mesurée : la sonde la NOMME et sort SANS MESURE sur cette ligne
//  ([[un-pass-qui-commente-le-desastre]]), elle ne choisit pas la première.
//
//  LE SOL EST LU CHEZ SON PRODUCTEUR, jamais recopié : le dépliage vient de
//  `src/__tests__/vt2609/welt/entfalten.js` (le même que le rejeu emploie), et
//  les minutes nettes de `netMinutes` (src/lib/lohn.js), la fonction de la paie.
// ============================================================
import { kalenderEntfalten, planMinuten, baustelleName, maName } from
  "../../../../src/__tests__/vt2609/welt/entfalten.js";

/** Un nom comparable entre un écran et le sol : blancs réduits, casse ôtée.
 *  Jamais d'accent retiré — « Şahin » et « Sahin » sont deux noms, et le
 *  monde en porte un seul ([[sonde-ecran-montants-casse]]). */
export const nameSchluessel = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim().toLowerCase();

/** « 26.11.2026 » → « 2026-11-26 ». Rend null sur tout le reste — un format
 *  qui ne colle pas se lit comme une absence, jamais comme une date
 *  ([[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]]). */
export function tagAusDeutsch(txt) {
  const m = String(txt || "").trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

/** La plage lue dans une cellule : « 06:00–18:00 » (tiret demi-cadratin posé
 *  par `plage()` de Zeiterfassung.jsx l.96), ou avec un tiret simple, un tiret
 *  cadratin, des blancs autour. Rend { von, bis } ou null. */
export function plageAus(txt) {
  const m = String(txt || "").match(/(\d{2}:\d{2})\s*[-–—]\s*(\d{2}:\d{2})/);
  return m ? { von: m[1], bis: m[2] } : null;
}

/** Les minutes nettes d'une plage, par le moteur de la paie. */
export const minutenAus = (von, bis) => planMinuten({ von, bis });

/** Le triple qui identifie une Schicht, des deux côtés. */
export const tripel = (baustelle, tag, person) =>
  `${nameSchluessel(baustelle)}|${String(tag || "")}|${nameSchluessel(person)}`;

// ------------------------------------------------------------
//  LE SOL, INDEXÉ UNE FOIS.
// ------------------------------------------------------------
const entfaltet = kalenderEntfalten();

/** Les Schichten du sol, chacune avec le nom de chantier et le nom de
 *  personne que l'ÉCRAN montre, et ses minutes de Plan. */
export const SCHICHTEN = entfaltet.schichten.map((s) => ({
  maId: s.maId,
  person: maName(s.maId),
  datum: s.datum,
  baustelleKey: s.baustelle,
  baustelle: baustelleName(s.baustelle),
  funktion: s.funktion,
  von: s.von,
  bis: s.bis,
  planMinuten: planMinuten(s),
  fall: s.fall || null,
}));

/** Les absences décidées du sol, par (personne, jour) — une ligne de la
 *  grille peut être une absence et n'avoir aucune Schicht : c'est un FAIT du
 *  sol, pas un trou. */
export const ABWESENHEITEN = entfaltet.abwesenheiten.map((a) => ({
  maId: a.maId, person: maName(a.maId), typ: a.typ, von: a.von, bis: a.bis,
  tage: entfaltet.absenzTage(a),
}));

const SOL = new Map();
for (const s of SCHICHTEN) {
  const k = tripel(s.baustelle, s.datum, s.person);
  if (!SOL.has(k)) SOL.set(k, []);
  SOL.get(k).push(s);
}

/** Les triples que LE SOL lui-même porte deux fois. Le rejeu le refuse
 *  (`wochenBauen` lève), donc cette liste doit être vide ; elle est rendue
 *  pour qu'un banc le PROUVE au lieu de le supposer. */
export const SOL_DOPPELT = [...SOL.entries()].filter(([, v]) => v.length > 1).map(([k]) => k);

/** La Schicht du sol pour un triple, ou null. */
export function schichtFuer(baustelle, tag, person) {
  const v = SOL.get(tripel(baustelle, tag, person));
  return v && v.length === 1 ? v[0] : null;
}

/** Une personne est-elle absente (décidée) ce jour-là ? */
export const istAbwesend = (person, tag) => ABWESENHEITEN.some((a) =>
  nameSchluessel(a.person) === nameSchluessel(person) && a.tage.includes(String(tag || "")));

// ------------------------------------------------------------
//  LA MISE EN FACE — PURE, ET C'EST ELLE QUE LE BANC JUGE.
//
//  `gelesen` : les lignes telles que le lecteur d'écran les rend, chacune
//  { baustelle, tagText, tag, person, id, planText, istVon, istBis }.
//
//  Rend, pour chaque ligne, un verdict de LIAISON — jamais une comparaison
//  de minutes : la sonde compare, ce module relie.
//    · `lage: "gebunden"`  — un triple unique ici ET au sol : `schicht` est à elle.
//    · `lage: "mehrdeutig"`— deux lignes lues portent le même triple, ou le sol
//                            en porte deux : rien n'est conclu, `grund` le dit.
//    · `lage: "ohne_sol"`  — aucune Schicht du sol à ce triple (une ligne
//                            d'absence, ou un chantier hors cahier).
//    · `lage: "unlesbar"`  — le jour ou la personne ne se lisent pas.
//  `gebundenOhneSid` dit en plus qu'une ligne liée ne porte PAS de « s:<sid> » :
//  son identifiant est retombé sur « t:<jour>|p:<personne> », donc le plan ne
//  lui a pas donné de Schicht. C'est un fait à nommer, pas un vert.
// ------------------------------------------------------------
export function zeilenZuordnen(gelesen) {
  const lignes = Array.isArray(gelesen) ? gelesen : [];
  const compteTripel = new Map();
  const compteId = new Map();
  for (const z of lignes) {
    const k = tripel(z.baustelle, z.tag || tagAusDeutsch(z.tagText), z.person);
    compteTripel.set(k, (compteTripel.get(k) || 0) + 1);
    if (z.id) compteId.set(z.id, (compteId.get(z.id) || 0) + 1);
  }
  const out = lignes.map((z, i) => {
    const tag = z.tag || tagAusDeutsch(z.tagText);
    const nom = nameSchluessel(z.person);
    const base = { nr: i, baustelle: z.baustelle || null, tag, person: z.person || null, id: z.id || null };
    if (!tag || !nom) {
      return { ...base, lage: "unlesbar", schicht: null,
        grund: !tag ? `la tête du Kasten ne rend pas une date lisible (lu « ${z.tagText || ""} »)`
          : "la ligne ne rend aucun nom de personne" };
    }
    const k = tripel(z.baustelle, tag, z.person);
    const nLues = compteTripel.get(k) || 0;
    const auSol = SOL.get(k) || [];
    if (nLues > 1) {
      return { ...base, lage: "mehrdeutig", schicht: null,
        grund: `${nLues} lignes de l'écran portent le même triple (chantier « ${z.baustelle} », ${tag}, ${z.person}) : aucune ne peut être rapportée à SA Schicht` };
    }
    if (auSol.length > 1) {
      return { ...base, lage: "mehrdeutig", schicht: null,
        grund: `le sol porte ${auSol.length} Schichten au triple (${z.baustelle}, ${tag}, ${z.person}) — le rejeu l'interdit, le sol est à instruire` };
    }
    if (z.id && (compteId.get(z.id) || 0) > 1) {
      return { ...base, lage: "mehrdeutig", schicht: null,
        grund: `deux lignes de l'écran portent le même identifiant « ${z.id} »` };
    }
    if (!auSol.length) {
      return { ...base, lage: "ohne_sol", schicht: null,
        abwesend: istAbwesend(z.person, tag),
        grund: `aucune Schicht du cahier au triple (${z.baustelle}, ${tag}, ${z.person})` };
    }
    return { ...base, lage: "gebunden", schicht: auSol[0],
      gebundenOhneSid: !String(z.id || "").startsWith("s:"), grund: "" };
  });
  return {
    zeilen: out,
    gebunden: out.filter((x) => x.lage === "gebunden").length,
    mehrdeutig: out.filter((x) => x.lage === "mehrdeutig").length,
    ohneSol: out.filter((x) => x.lage === "ohne_sol").length,
    unlesbar: out.filter((x) => x.lage === "unlesbar").length,
  };
}

/** Le verdict d'UNE ligne liée contre son Plan : les minutes nettes que la
 *  cellule Plan montre sont-elles celles de la Schicht du sol ? Rend
 *  `{ messbar, soll, gelesen, gleich, grund }` — `messbar:false` quand la
 *  cellule ne porte aucune plage (« nicht geplant »), ce qui n'est ni un vert
 *  ni un rouge mais une absence de mesure. */
export function planUrteil(zuordnung, planText) {
  const s = zuordnung && zuordnung.schicht;
  if (!s) return { messbar: false, soll: null, gelesen: null, gleich: null, grund: "ligne non liée à une Schicht" };
  const p = plageAus(planText);
  if (!p) return { messbar: false, soll: s.planMinuten, gelesen: null, gleich: null,
    grund: `la cellule Plan ne porte aucune plage horaire (lu « ${String(planText || "").slice(0, 60)} »)` };
  const min = minutenAus(p.von, p.bis);
  return { messbar: true, soll: s.planMinuten, gelesen: min, von: p.von, bis: p.bis,
    sollVon: s.von, sollBis: s.bis,
    gleich: min === s.planMinuten && p.von === s.von && p.bis === s.bis, grund: "" };
}

/** Le verdict d'UNE ligne liée contre son Ist. Le monde de septembre ne pose
 *  AUCUNE heure réelle (`kalender.js` : `await sSet(IST_KEY, {})`) : la cellule
 *  Ist vide est donc le FAIT attendu, et une heure posée est l'exception à
 *  dire. Rend `{ erfasst, von, bis, minuten }` — jamais un zéro inventé pour
 *  une absence ([[une-source-absente-et-un-zero-disent-deux-choses]]). */
export function istUrteil(istVon, istBis) {
  const von = String(istVon || "").trim();
  const bis = String(istBis || "").trim();
  if (!von && !bis) return { erfasst: false, halb: false, von: null, bis: null, minuten: null };
  if (!von || !bis) return { erfasst: false, halb: true, von: von || null, bis: bis || null, minuten: null };
  return { erfasst: true, halb: false, von, bis, minuten: minutenAus(von, bis) };
}

// ------------------------------------------------------------
//  LES SEMAINES DE LA FENÊTRE, ET LE LIBELLÉ QUE LE PLAN LEUR DONNE.
//
//  La Zeiterfassung montée sous « Durchführung » reçoit UNE semaine
//  (`week`, App.jsx l.5670) : la grille ne porte donc jamais les quatorze
//  jours d'un coup. Les semaines se DÉRIVENT de la fenêtre du monde, et leur
//  libellé est celui du sélecteur du Wochenplan — « 23.11-29.11.26 » — repris
//  du calcul que `vt2609-vier-schirme` fait depuis le 10.09, désormais ici une
//  seule fois.
// ------------------------------------------------------------
const p2 = (n) => String(n).padStart(2, "0");
const isoVon = (dt) => `${dt.getUTCFullYear()}-${p2(dt.getUTCMonth() + 1)}-${p2(dt.getUTCDate())}`;

/** Le lundi, le dimanche et le libellé de la semaine ISO qui porte `vonISO`.
 *  Tout en UTC : le fuseau de la machine qui joue la sonde ne doit pas
 *  déplacer une semaine. */
export function semaineIso(vonISO) {
  const [jj, mm, dd] = String(vonISO).split("-").map(Number);
  const d = new Date(Date.UTC(jj, mm - 1, dd));
  const dow = (d.getUTCDay() + 6) % 7;              // 0 = lundi … 6 = dimanche
  const lundi = new Date(d); lundi.setUTCDate(d.getUTCDate() - dow);
  const dimanche = new Date(lundi); dimanche.setUTCDate(lundi.getUTCDate() + 6);
  return {
    lundiIso: isoVon(lundi), dimancheIso: isoVon(dimanche),
    libelle: `${p2(lundi.getUTCDate())}.${p2(lundi.getUTCMonth() + 1)}-${p2(dimanche.getUTCDate())}.${p2(dimanche.getUTCMonth() + 1)}.${String(dimanche.getUTCFullYear()).slice(-2)}`,
  };
}

/** Les semaines ISO que la fenêtre du monde touche, sans doublon, dans
 *  l'ordre, chacune avec les jours de la fenêtre qu'elle porte. */
export const WOCHEN = (() => {
  const vus = new Map();
  for (const s of SCHICHTEN) {
    const w = semaineIso(s.datum);
    if (!vus.has(w.lundiIso)) vus.set(w.lundiIso, { ...w, tage: new Set() });
    vus.get(w.lundiIso).tage.add(s.datum);
  }
  return [...vus.values()]
    .sort((a, b) => a.lundiIso.localeCompare(b.lundiIso))
    .map((w) => ({ ...w, tage: [...w.tage].sort() }));
})();
