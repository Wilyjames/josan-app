// ============================================================
//  Rapprochement Rechnung ↔ Baustelle — logique pure (PLAN-V2 §2.4
//  « rechnungen / rechnung_zuordnungen », P4 ; cahier §12/§13).
//
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md) :
//    « Chaque baustelle doit avoir un Rechnung qui lui es attribuer […] »
//    « Le Rechnung sera detecter automatiquement dans le tableau de
//      Ausgangsrechnung .. mais sera soumis a une approuvance de LN manager.. »
//    Décision actée : « Rechnung : cas simple 1 RE = 1 Baustelle rapproché
//    automatiquement ; factures multi-chantiers/Storno/avoirs en file manuelle. »
//
//  RÉTROCOMPATIBILITÉ : la SOURCE de vérité du rapprochement reste le legacy —
//    · l'attribution = `week.blocks[bi].rechnr` (le même champ que FinanzenView),
//    · le registre = `rechnreg.rows` (Rechnungsausgang, format v1 inchangé),
//    · le haken RE = `week.blocks[bi].days[d].re` (posé à la confirmation).
//  Cette couche v2 ne fait que LIRE ces sources et proposer un rapprochement ;
//  la confirmation écrit rechnr + RE exactement comme le fait la vue v1.
//  Fonctions pures, testables sans React.
// ============================================================
import { tagNachweisbar } from "../../lib/tagMarken.js";
import { statusWirkung } from "../../lib/lohn.js";
import { isRegStorno, istSammelZeile, doppelteZuordnung, doppeltMitFuer,
  manuelleRechnungenFuer, nrmBst, istGutschrift, gutschriftBezug, buildGeld } from "../../lib/geld.js";
import { clean, euro } from "../../lib/format.js";
import { revDate, dayDate, isoDay, tagStart as tagBeginn, tagEnde } from "../../lib/dates.js";

// ------------------------------------------------------------
//  Prédicats sur une ligne du Rechnungsausgang (rechnreg.rows)
// ------------------------------------------------------------
/** Facture stornée (garde-fou legacy : ne jamais rapprocher automatiquement). */
export const istStorno = (row) => isRegStorno(row && row.status);

/** Avoir / Gutschrift : montant négatif ou statut explicite. Va en file manuelle.
 *  28.10.2026 · EXT-05b : la règle vit dans `lib/geld.js` (le Erlös la lit
 *  aussi) — ré-exportée ici sous son nom, comme `istSammelZeile`. */
export { istGutschrift, gutschriftBezug };

/** A-Nummern d'une ligne (une facture Sammel peut en porter plusieurs). */
export function rowAnrs(row) {
  return String((row && row.anr) || "")
    .split(/[,;/]+/).map((x) => clean(x)).filter(Boolean);
}

/** Sammelrechnung (multi-Auftrag) déclarée sur la ligne elle-même.
 *  n°274 : la règle n'est plus écrite ici — elle vit dans `lib/geld.js`, où
 *  la détection de la double affectation la lit aussi. Deux écritures de la
 *  même règle finissent par diverger (leçon du n°267) : on la ré-exporte. */
export { istSammelZeile };

// ------------------------------------------------------------
//  Motifs de mise en file manuelle (pas de rapprochement auto)
// ------------------------------------------------------------
export const MANUELL_GRUND = {
  storno_konflikt: "Zugeordnete Rechnung ist storniert — bitte ändern",
  storno:          "Nur stornierte Treffer im Register",
  mehrere:         "Mehrere mögliche Rechnungen — manuell wählen",
  multi:           "Sammelrechnung (mehrere Baustellen)",
  gutschrift:      "Gutschrift / Storno-Gutschrift",
  mehr_anr:        "Baustelle mit mehreren Auftragsnummern",
};
export const manuellGrundLabel = (id) => MANUELL_GRUND[id] || id || "";

// ------------------------------------------------------------
//  Baustellen (Kästen) d'une semaine — l'unité « chantier » est le bloc,
//  exactement comme FinanzenView (kmap keyée wi|block). Seuls les blocs avec
//  au moins un jour zählend requièrent une Rechnung (Storno/Ausfall exclus).
// ------------------------------------------------------------
export function baustellenDerWoche(week) {
  if (!week || !week.blocks) return [];
  const out = [];
  (week.blocks || []).forEach((b, bi) => { if (!b) return;
    const anrs = new Set(), kunden = new Set();
    const tage = []; // indices des jours zählenden (support du haken RE)
    let hatContent = false;
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      if (!(tagNachweisbar(b, d))) continue;
      hatContent = true;
      if (D.anr) anrs.add(clean(D.anr));
      if (D.kunde) kunden.add(clean(D.kunde));
      if (statusWirkung(D.status).zaehlt) tage.push(d);
    }
    if (!hatContent || !tage.length) return;
    const title = (b.titles && b.titles.find(Boolean)) || "Baustelle " + (bi + 1);
    const reGesetzt = tage.every((d) => clean(((b.days && b.days[d]) || {}).re) === "X");
    out.push({
      bi, key: `${week.tag}|${bi}`, title,
      anrs: [...anrs], kunden: [...kunden], tage,
      rechnr: clean(b.rechnr || ""),
      reGesetzt,
    });
  });
  return out;
}

// ------------------------------------------------------------
//  Rapprochement complet d'une semaine.
//    @param week       semaine legacy (blocks/days/rechnr)
//    @param rechnreg   { stand, rows } — Rechnungsausgang (v1)
//    @param zuordnung  sidecar state:rechnungzuordnung (audit « bestätigt von »)
//    @param fin        state:finanzen — les recettes SAISIES A LA MAIN (n°279)
//  Renvoie { eintraege, bilanz }. Classes d'une Baustelle :
//    · 'zugeordnet' : rechnr posé, facture valide au registre → OK (RE à cocher)
//    · 'vorschlag'  : rechnr vide, EXACTEMENT une facture valide 1:1 → à confirmer
//    · 'manuell'    : Storno / avoir / Sammel / plusieurs candidats → file manuelle
//    · 'offen'      : aucune facture au registre → rien à proposer
//
// ------------------------------------------------------------
//  n°279 — LE TROISIEME ECRAN MONTRAIT UN NUMERO SANS ARGENT.
//
//  Mesure en production le 19.08 sur P-TEST17-STORNO : 250,00 EUR saisis par
//  la porte « 2 · Manuell » de la carte Kosten & Erloese. La carte affiche
//  `250,00 EUR / GEWINN 162,00 EUR` ; le Baustellen-Postfach affiche
//  `P-N279-M · MANUELL ERFASST · 250,00 EUR · BEZAHLT · <auteur>` ; le module
//  LN, lui, classe bien le chantier en ZUGEORDNET (1) et nomme l'ecart
//  (« nicht im Register · manuell · <auteur> »), mais N'AFFICHE AUCUN EURO :
//  `betrag` ne se lisait QUE dans `regByNr` (le Rechnungsausgang importe).
//  Famille (ii) : la valeur existe, elle a deja une autorite unique
//  (`lib/geld.js#manuelleRechnungenFuer`, posee au n°278), deux ecrans la
//  lisent — le troisieme, non.
//
//  Wortlaut 155 : « une seule autorite, lue par les TROIS ecrans » et « tout
//  ecart doit etre VISIBLE, jamais resolu en silence ». Donc les DEUX a la
//  fois : l'euro s'affiche, ET « manuell erfasst / nicht im Register » reste
//  ecrit. Ignorer la recette manuelle etait la troisieme option possible ;
//  elle est refusee parce que l'ecran qui GERE les Rechnungen serait le seul
//  a taire l'argent que les deux autres montrent.
// ------------------------------------------------------------
// ------------------------------------------------------------
//  28.10.2026 · EXT-05b — L'ARGENT QUE PORTE CHAQUE KASTEN, LU CHEZ `buildGeld`.
//
//  Mesuré en EXT-05 (FRAGE 3) : un Kasten porte UNE Rechnungs-Nr, mais une
//  seconde Teilrechnung de la même A-Nummer entre au Erlös par l'A-Nummer
//  (Rentabilität 1.500,30 €) — la ligne ne montrait que 1.000,10 €. Depuis
//  l'Inhaber-Entscheid du 28.10, une Gutschrift mindert le Erlös : la ligne ne
//  le disait pas non plus, ni la part d'une Sammelrechnung sur plusieurs
//  chantiers. La ligne ne recompte rien : elle LIT `erloesQuellen`, l'autorité
//  que la Statistik lit (Wortlaut 155), et arrondit au cent par les plus
//  grands restes (la somme des factures = le Erlös du Kasten, au cent).
// ------------------------------------------------------------
function groessteResteCt(werte) {
  const roh = werte.map((w) => w * 100), teile = roh.map((x) => Math.floor(x + 1e-9));
  let rest = Math.round(roh.reduce((s, x) => s + x, 0)) - teile.reduce((s, x) => s + x, 0);
  roh.map((x, i) => [x - teile[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])
    .forEach(([, i]) => { if (rest > 0) { teile[i] += 1; rest -= 1; } });
  return teile;
}
/** bi → { betrag, quellen:[{nr,betrag}], gutschriften:[{nr,bezug,minderung,schonAbgezogen}] }
 *  pour la semaine affichée ; `null` si la semaine n'est pas dans `data`.
 *  Le cent se partage PAR FACTURE sur tous les Kästen de toutes les semaines :
 *  la somme des parts d'une facture vaut son Erlös, et le Erlös d'un Kasten
 *  vaut la somme de ses parts. */
function erloesJeKasten(data, fin, rechnreg, week, schichtRechnung = null) {
  const wi = ((data && data.weeks) || []).findIndex((w) => w && w.tag === week.tag);
  if (wi < 0) return null;
  const geld = buildGeld(data, fin, { rechnreg, nurErloes: true, schichtRechnung });   // QCM A1 (K1-ERLOES)
  const spalten = new Map();   // nr → Map(`wi|bi` → Erlös roh)
  geld.valid.forEach((e) => {
    const q = geld.erloesQuellen[e.id];
    if (!q) return;
    Object.entries(q).forEach(([nr, b]) => {
      const s = spalten.get(nr) || new Map();
      const k = `${e.wi}|${e.block}`;
      s.set(k, (s.get(k) || 0) + b);
      spalten.set(nr, s);
    });
  });
  const roh = new Map();   // bi → { nr → ct } (semaine affichée)
  spalten.forEach((s, nr) => {
    const keys = [...s.keys()];
    const ct = groessteResteCt(keys.map((k) => s.get(k)));
    keys.forEach((k, i) => {
      const [w, bi] = k.split("|").map(Number);
      if (w !== wi || !ct[i]) return;
      const m = roh.get(bi) || {};
      m[nr] = ct[i];
      roh.set(bi, m);
    });
  });
  const out = new Map();
  roh.forEach((m, bi) => {
    const nrs = Object.keys(m).sort();
    const quellen = nrs.map((nr) => ({ nr, betrag: m[nr] / 100 }));
    const gutschriften = (geld.gutschriften || [])
      .filter((g) => g.minderung > 0 && g.bezug.some((nr) => nrs.includes(nr)))
      .map((g) => ({ nr: g.nr, bezug: g.bezug, minderung: g.minderung, schonAbgezogen: g.schonAbgezogen }));
    out.set(bi, { betrag: nrs.reduce((s, nr) => s + m[nr], 0) / 100, quellen, gutschriften });
  });
  return out;
}

/** La phrase de la ligne : « Erlös dieses Kastens … » — "" quand il n'y a rien
 *  d'autre à dire que la facture déjà affichée (ni Teilrechnung voisine, ni
 *  Gutschrift, ni Sammelrechnung partagée). */
export function erloesZeile(erloes, rechnr = "") {
  if (!erloes) return "";
  const weitere = erloes.weitere || [];
  const gs = erloes.gutschriften || [];
  if (!weitere.length && !gs.length) return "";
  const teile = (erloes.quellen || []).map((q) =>
    `${q.nr} ${euro(q.betrag)}${q.nr !== clean(rechnr) && weitere.includes(q.nr) ? " (weitere Rechnung)" : ""}`);
  gs.forEach((g) => teile.push(`Gutschrift ${g.nr} mindert ${g.bezug.join(", ")} um ${euro(g.minderung)}`));
  return `Erlös dieses Kastens (Woche): ${euro(erloes.betrag)} — ${teile.join(" · ")}`;
}

export function rechnungAbgleich(week, rechnreg, zuordnung = {}, data = null, fin = null, schichtRechnung = null) {
  const bst = baustellenDerWoche(week);
  // n°274 — la même facture écrite à la main sur DEUX chantiers. `nrTreffer`
  // ci-dessous ne peut pas la voir : il compte les Baustellen que la LIGNE DU
  // REGISTRE matche (A-Nr / nom), pas les Kästen où un humain a posé le
  // numéro. La détection traverse TOUTES les semaines, pas seulement celle
  // affichée — deux personnes ne travaillent pas forcément la même semaine.
  const doppelt = data ? doppelteZuordnung(data, rechnreg) : {};
  const geldJeKasten = data ? erloesJeKasten(data, fin, rechnreg, week, schichtRechnung) : null;
  const rows = (rechnreg && rechnreg.rows) || [];
  const regByNr = {};
  rows.forEach((r) => { if (r && r.nr != null) regByNr[clean(r.nr)] = r; });

  // Combien de Baustellen distinctes chaque facture (par nr) touche → multi-chantier.
  // EXT-05 (28.10.2026) — des BAUSTELLEN, pas des Kästen. Le Set comptait `o.bi` :
  // deux Kästen du MÊME chantier dans la semaine (deux équipes, VT2609-B05 en
  // KW 23.11) faisaient de sa facture une « Sammelrechnung (mehrere Baustellen) » —
  // file manuelle, et même attribuée à la main elle restait « manuell / multi »,
  // jamais « zugeordnet ». La maison compare déjà des NOMS DE CHANTIER pour la
  // même question (`lib/geld.js#doppelteZuordnung`, n°274) : même règle ici.
  const nrTreffer = new Map(); // nr -> Set(nom de chantier normalisé)
  const matchtBaustelle = (r, o) =>
    rowAnrs(r).some((a) => o.anrs.includes(a)) ||
    (r.baustelle && clean(r.baustelle).toLowerCase() === clean(o.title).toLowerCase());
  bst.forEach((o) => rows.forEach((r) => {
    if (istStorno(r)) return;
    if (!matchtBaustelle(r, o)) return;
    const nr = clean(r.nr);
    if (!nrTreffer.has(nr)) nrTreffer.set(nr, new Set());
    nrTreffer.get(nr).add(nrmBst(o.title));
  }));
  const istMultiChantier = (r) =>
    istSammelZeile(r) || (nrTreffer.get(clean(r.nr)) || new Set()).size > 1;

  // 28.10.2026 · EXT-05b — TEILRECHNUNGEN : LA PÉRIODE DE LA FACTURE COMPTE.
  // Le moteur d'argent (`buildGeld`) ne donne une facture trouvée par A-Nummer
  // qu'aux jours de son Leistungszeitraum (surchargé par `fin.regZeit`) ; le
  // rapprochement, lui, l'ignorait. Sur VT2609, B03 porte RE-VT2609-9003
  // (26.11–09.12) et sa Teilrechnung RE-VT2609-9003-N1 (01.12–09.12) : les
  // Kästen de novembre tombaient en « mehrere » pour une facture de décembre
  // qui ne leur rapporte rien. Une ligne sans période reste candidate partout.
  const imZeitraum = (r, o) => {
    const ov = (fin && fin.regZeit && fin.regZeit[r.nr]) || null;
    const v = ov && ov.von ? tagBeginn(ov.von) : (r.von ? tagBeginn(r.von) : null);
    const b = ov && ov.bis ? tagEnde(ov.bis) : (r.bis ? tagEnde(r.bis) : null);
    if (!v && !b) return true;
    const tage = (o.tage || []).map((d) => dayDate(week.monday, d)).filter(Boolean);
    if (!tage.length) return true;
    return tage.some((t) => (!v || t >= v) && (!b || t <= b));
  };
  const eintraege = bst.map((o) => {
    const zrec = zuordnung[o.key] || null;
    const bestaetigt = !!(zrec && zrec.bestaetigt);
    const alle = rows.filter((r) => matchtBaustelle(r, o));
    const valide = alle.filter((r) => !istStorno(r) && !istGutschrift(r) && !istMultiChantier(r) && imZeitraum(r, o));
    const base = { ...o, kandidaten: alle, bestaetigt, zrec };

    // 1) Déjà attribué au Kasten (rechnr posé).
    if (o.rechnr) {
      const reg = regByNr[o.rechnr] || null;
      const doppeltMit = doppeltMitFuer(doppelt, o.rechnr, o.title);
      if (reg && istStorno(reg))
        return { ...base, klasse: "manuell", manuellGrund: "storno_konflikt", reg, betrag: null, doppeltMit };
      // 16.10.2026 (BUGS-947 S160-7) — ET LES DEUX AUTRES LIGNES QUE LA
      // MAISON NE RAPPROCHE JAMAIS SEULE. Trois lignes plus haut, `valide`
      // ecarte le Storno, la Gutschrift ET la Sammelrechnung du rapprochement
      // automatique ; ici, seul le Storno etait juge. Une Gutschrift posee a
      // la main sortait donc « zugeordnet » avec `reg.eingNetto` pour montant
      // — un credit compte comme une recette — et une Sammelrechnung portait
      // sur UN chantier le total de plusieurs. Les deux motifs existent deja
      // au dictionnaire : aucun texte neuf.
      if (reg && (istGutschrift(reg) || istMultiChantier(reg)))
        return { ...base, klasse: "manuell",
          manuellGrund: istGutschrift(reg) ? "gutschrift" : "multi",
          reg, betrag: null, doppeltMit };
      // n°279 : pas de ligne au registre ? la recette a pu etre SAISIE A LA
      // MAIN. Meme autorite que la carte et le Postfach — jamais un troisieme
      // filtre recopie. `null` reste `null` si personne n'a rien saisi : on
      // n'invente pas un montant pour faire joli.
      const manu = reg ? [] : manuelleRechnungenFuer(fin, { title: o.title, anrs: o.anrs })
        .filter((r) => clean(r.nr) === o.rechnr);
      const manuBetrag = manu.length
        ? manu.reduce((s, r) => s + (+r.betrag || 0), 0) : null;
      return { ...base, klasse: "zugeordnet", reg,
        betrag: reg ? reg.eingNetto : manuBetrag,
        imRegister: !!reg, manuellErfasst: !reg && manu.length > 0, doppeltMit };
    }

    // 1b) Vorschlag explicitement REFUSÉ par le LN-Manager (Wortlaut : « le
    //     zuordnung des rechnung reste un vorschlag, le ln manager doit pouvoir
    //     refuser ou accepter ou modifier »). Rien n'est attribué ; on garde une
    //     trace (abgelehnt_am/von) et on affiche le candidat refusé pour permettre
    //     une ré-attribution/re-proposition ultérieure (ne bloque pas définitivement).
    if (zrec && zrec.abgelehnt) {
      const kand = valide.length === 1 && (!clean(zrec.nr) || clean(valide[0].nr) === clean(zrec.nr)) ? valide[0] : null;   // MOD-LN 1111 · 16 : la carte nomme la facture REFUSÉE, pas une autre arrivée depuis
      return { ...base, klasse: "abgelehnt",
        abgelehntAm: zrec.abgelehnt_am || zrec.ts || null,
        abgelehntVon: zrec.abgelehnt_von || zrec.von || null,
        vorschlag: kand
          ? { nr: clean(kand.nr), betrag: kand.eingNetto, netto: kand.netto ?? null, brutto: kand.brutto,
              kunde: kand.kunde, status: kand.status, datum: kand.datum,
              konfidenz: rowAnrs(kand).some((a) => o.anrs.includes(a)) ? "hoch" : "mittel" }
          : (zrec.nr ? { nr: clean(zrec.nr), betrag: zrec.betrag } : null) };
    }

    // 2) Non attribué → chercher un rapprochement 1:1.
    if (o.anrs.length > 1 && valide.length !== 1 && alle.length > 0)   // REV-LN 1111 · D2 : sans AUCUNE facture au registre, le Kasten est « ohne Rechnung », pas « zu bestätigen »
      // Bloc à plusieurs A-Nr sans candidat unique → prudence, file manuelle.
      return { ...base, klasse: "manuell", manuellGrund: "mehr_anr" };

    if (valide.length === 1) {
      const r = valide[0];
      const anrTreffer = rowAnrs(r).some((a) => o.anrs.includes(a));
      return { ...base, klasse: "vorschlag",
        vorschlag: { nr: clean(r.nr), betrag: r.eingNetto, netto: r.netto ?? null, brutto: r.brutto,
          kunde: r.kunde, status: r.status, datum: r.datum,
          konfidenz: anrTreffer ? "hoch" : "mittel" } };
    }
    if (valide.length > 1)
      return { ...base, klasse: "manuell", manuellGrund: "mehrere" };

    // 3) Que des cas non automatisables ?
    if (alle.some(istMultiChantier))
      return { ...base, klasse: "manuell", manuellGrund: "multi" };
    if (alle.some(istGutschrift))
      return { ...base, klasse: "manuell", manuellGrund: "gutschrift" };
    if (alle.length && alle.every(istStorno))
      return { ...base, klasse: "manuell", manuellGrund: "storno" };

    // 4) Aucune facture au registre.
    return { ...base, klasse: "offen" };
  }).map((e) => {
    // EXT-05b — l'argent du Kasten (voir `erloesJeKasten`), seulement avec `data`.
    if (!geldJeKasten) return e;
    // « weitere » : à côté de la facture du Kasten — posée, sinon proposée.
    const g = geldJeKasten.get(e.bi) || { betrag: 0, quellen: [], gutschriften: [] };
    const eigen = clean(e.rechnr) || (e.vorschlag && clean(e.vorschlag.nr)) || "";
    return { ...e, erloes: { ...g, weitere: g.quellen.map((q) => q.nr).filter((nr) => nr !== eigen) } };
  });

  const bilanz = eintraege.reduce((z, e) => {
    z.gesamt++; z[e.klasse] = (z[e.klasse] || 0) + 1;
    if (e.klasse === "zugeordnet" && !e.reGesetzt) z.ohneRe++;
    if ((e.doppeltMit || []).length) z.doppelt++;   // n°274 : compté, donc visible en KPI
    return z;
  }, { gesamt: 0, zugeordnet: 0, vorschlag: 0, manuell: 0, abgelehnt: 0, offen: 0, ohneRe: 0, doppelt: 0 });
  return { eintraege, bilanz };
}

// ------------------------------------------------------------
//  05.09.2026 · S66 — LES VORSCHLÄGE QUI DORMAIENT DANS UNE AUTRE SEMAINE.
//
//  Mesuré à l'écran (S66, voie 4) : un Rechnungsausgang de trois factures
//  importé une seule fois, trois chantiers portant les trois A-Nummern — mais
//  répartis sur DEUX semaines (KW36 et KW37). Le registre est GLOBAL (un
//  fichier pour toute la maison) ; le rapprochement, lui, est semainier —
//  `week.blocks[bi].rechnr` est la source de vérité, et `rechnungAbgleich`
//  ne voit que la semaine affichée. À l'écran, le LN-Manager posé sur KW37
//  lisait donc « Vorschläge (1:1) : 1 » puis, plus bas, la ligne verte
//  « Keine offenen Vorschläge — alles zugeordnet ». Les deux autres
//  Vorschläge existaient, étaient exacts, et rien — pas un chiffre, pas un
//  mot — ne disait qu'ils attendaient une semaine en arrière. Un écran qui
//  affirme « tout est rapproché » alors que le registre qu'il vient de
//  charger porte encore deux rapprochements ouverts ment à son lecteur.
//  Même remède que pour le LN (n°110b, `lnFehltGesamt`) : la semaine
//  affichée ne cache plus les autres, elle les NOMME.
// ------------------------------------------------------------
/** Vorschläge 1:1 qui attendent dans les AUTRES semaines que celle affichée.
 *  @param weeks      toutes les semaines (`data.weeks`)
 *  @param aktuellTag `week.tag` de la semaine affichée — exclue du résultat
 *  @param rechnreg   { stand, rows } — le Rechnungsausgang, global
 *  @param zuordnung  sidecar `state:rechnungzuordnung` (refus déjà décidés)
 *  Renvoie [{ weekTag, wi, anzahl, titel[] }], semaines sans Vorschlag omises.
 *  Lecture SEULE, sans `data`/`fin` : ni la double affectation ni les recettes
 *  saisies à la main ne changent le NOMBRE de Vorschläge, et les recalculer
 *  pour chaque semaine coûterait un balayage complet par semaine. */
export function vorschlaegeAndereWochen(weeks, aktuellTag, rechnreg, zuordnung = {}, fin = null) {
  const rows = (rechnreg && rechnreg.rows) || [];
  if (!rows.length) return [];
  const out = [];
  (weeks || []).forEach((w, wi) => {
    if (!w || w.tag === aktuellTag) return;
    const vs = vorschlagListe(rechnungAbgleich(w, rechnreg, zuordnung, null, fin).eintraege);   // MOD-LN 1111 · 17 : même période saisie à la main (fin.regZeit) que la semaine elle-même
    if (vs.length) out.push({ weekTag: w.tag, wi, anzahl: vs.length, titel: vs.map((e) => e.title) });
  });
  return out;
}

// ------------------------------------------------------------
//  Rechnung sur un LEISTUNGSZEITRAUM (Wortlaut §88 : « si le Rechnung a un
//  Leistungszeitraum il doit pouvoir saisir le einsatzzeitraum et l attribuer a
//  un baustelle..ainsi le baustelle innerhalb ce leistungszeitraum recevrons
//  tous ce Rechnungsnummer »). Miroir KV du RPC rechnung_zeitraum_zuordnen.
// ------------------------------------------------------------
/** Baustellen (Kästen) dont un jour zählend tombe dans [vonD,bisD] — elles
 *  reçoivent toutes la Rechnungs-Nr saisie pour le Leistungszeitraum. */
export function baustellenImZeitraum(week, vonD, bisD) {
  const lo = Math.min(vonD, bisD), hi = Math.max(vonD, bisD);
  return baustellenDerWoche(week)
    .map((o) => ({ ...o, gedeckteTage: (o.tage || []).filter((d) => d >= lo && d <= hi) }))
    .filter((o) => o.gedeckteTage.length > 0);
}

// ------------------------------------------------------------
//  Zuordnung par A-NUMMER (Wortlaut §139 : « chaque zuordnung rechnung ou Ln ou
//  tankbeleg doivent egalement se faire selon le Anummer du baustelle et selon le
//  einsatzzeitraum »). L'A-Nummer est la clé universelle du chantier : attribuer
//  une Rechnung à une A-Nummer (+ éventuellement bornée à un Einsatzzeitraum)
//  pose la Nr sur TOUS les Baustellen/Schichten portant cette A-Nummer. Mode
//  combinable avec le Zeitraum (A-Nummer seule, ou A-Nummer ∩ [von,bis]).
// ------------------------------------------------------------
/** A-Nummern distinctes de la semaine (zählenden) + nb de Baustellen porteuses.
 *  Domaine du sélecteur « par A-Nummer ». Tri naturel (A-100 avant A-1001). */
export function anrDerWoche(week) {
  const map = new Map(); // A-Nr -> Set(bi)
  baustellenDerWoche(week).forEach((o) =>
    (o.anrs || []).forEach((a) => {
      if (!a) return;
      if (!map.has(a)) map.set(a, new Set());
      map.get(a).add(o.bi);
    }));
  return [...map.entries()]
    .map(([anr, set]) => ({ anr, anzahl: set.size }))
    .sort((a, b) => a.anr.localeCompare(b.anr, undefined, { numeric: true }));
}

/** Baustellen portant l'A-Nummer donnée, optionnellement bornées à un
 *  Einsatzzeitraum [vonD,bisD] (indices de jour). gedeckteTage = jours zählenden
 *  de la Baustelle portant cette A-Nummer (∩ période le cas échéant). Base du
 *  mode « par A-Nummer (+ Zeitraum) » pour la Rechnung. */
export function baustellenNachAnr(week, anr, vonD = null, bisD = null) {
  const A = clean(anr);
  if (!A || !week || !week.blocks) return [];
  const hatZr = vonD != null && bisD != null;
  const lo = hatZr ? Math.min(vonD, bisD) : 0;
  const hi = hatZr ? Math.max(vonD, bisD) : 6;
  return baustellenDerWoche(week)
    .map((o) => {
      const b = week.blocks[o.bi] || {};
      const gedeckteTage = (o.tage || []).filter((d) => {
        if (d < lo || d > hi) return false;
        return clean(((b.days && b.days[d]) || {}).anr) === A;
      });
      return { ...o, gedeckteTage };
    })
    .filter((o) => o.gedeckteTage.length > 0);
}

/** Lignes sélectionnables de l'Ausgangstabelle (registre Rechnungsausgang) — la
 *  Rechnungs-Nr est TOUJOURS reprise d'ici, jamais saisie à la main (Wortlaut
 *  §90). Storno exclus. Triées Nr décroissante (les plus récentes d'abord). */
export function ausgangNummern(rechnreg) {
  const rows = (rechnreg && rechnreg.rows) || [];
  return rows
    .filter((r) => r && r.nr != null && String(r.nr).trim() !== "" && !istStorno(r))
    .slice()
    .sort((a, b) => String(b.nr).localeCompare(String(a.nr), undefined, { numeric: true }));
}

/** 23.12.2026 — LE MONTANT D'UNE FACTURE, pas l'argent reçu : une facture ouverte de 870 € se lisait « 0,00 € » dans les
 *  listes et les propositions. Le netto du Rechnungsausgang ; s'il manque, l'argent reçu, nommé comme tel. */
export function rechnungBetragText(r) {
  const zahl = (v) => v != null && v !== "" && Number.isFinite(+v);
  if (r && zahl(r.netto)) return `${euro(+r.netto)} netto`;
  const ein = r ? (r.eingNetto ?? r.betrag) : null;
  return zahl(ein) ? `${euro(+ein)} eingegangen` : "Betrag fehlt";
}

/** 23.12.2026 — LE CHANTIER D'UNE FACTURE, quand il est certain : déjà attribuée à UN Kasten, ou candidate d'UN seul.
 *  Sinon null, et la personne choisit. (Avant : la première facture et le premier chantier de la semaine étaient
 *  choisis d'avance, sans rapport entre eux.) */
export function baustelleZurRechnung(eintraege, nr) {
  const n = clean(nr); if (!n) return null;
  const hat = (eintraege || []).filter((e) => clean(e.rechnr) === n);
  const passt = hat.length ? hat : (eintraege || []).filter((e) => (e.vorschlag && clean(e.vorschlag.nr) === n) || (e.kandidaten || []).some((r) => clean(r && r.nr) === n));
  return passt.length === 1 ? passt[0].bi : null;
}

/** R3.3 — Le sélecteur « Rechnung zuordnen … » d'une Baustelle : d'abord ses
 *  candidats, puis le reste du registre — Storno exclus des deux, comme dans
 *  `ausgangNummern`. Les candidats (`e.kandidaten`) portent TOUTES les lignes
 *  du registre pour cette Baustelle, Storno compris : le premier, présélectionné,
 *  pouvait être une facture stornée, et la Zuordnung retombait aussitôt en
 *  « Zugeordnete Rechnung ist storniert ». Gutschriften ebenso (Koordinator).
 *  Rend `{ kand, rest, vorwahl }`. */
export function rechnungAuswahl(e, rows) {
  // Koordinator-Entscheid : eine Gutschrift ist keine Rechnung, auf die man
  // ein RE setzt — sie bleibt aus dem Wähler wie Storno.
  const gueltig = (r) => r && r.nr != null && String(r.nr).trim() !== "" && !istStorno(r) && !istGutschrift(r);
  const kand = ((e && e.kandidaten) || []).filter(gueltig);
  const kandNr = new Set(kand.map((r) => clean(r.nr)));
  const stornoNr = new Set(((e && e.kandidaten) || []).filter((r) => r && !gueltig(r)).map((r) => clean(r.nr)));
  const rest = (rows || []).filter((r) => gueltig(r) && !kandNr.has(clean(r.nr)) && !stornoNr.has(clean(r.nr)));
  return { kand, rest, vorwahl: kand[0] ? clean(kand[0].nr) : "" };
}

/** R3.3 · Koordinator-Entscheid — DER BEZUG EINER GUTSCHRIFT : `gutschriftBezug`,
 *  depuis le 28.10.2026 dans `lib/geld.js` (ré-exportée plus haut). */

// ------------------------------------------------------------
//  Einsatzzeitraum PORTÉ PAR LA RECHNUNG (Wortlaut §88 : « si le Rechnung a un
//  Leistungszeitraum il doit pouvoir saisir le einsatzzeitraum et l'attribuer a
//  un baustelle..ainsi le baustelle innerhalb ce leistungszeitraum recevrons
//  tous ce Rechnungsnummer »). La ligne de l'Ausgangstabelle porte (ou non) un
//  Leistungszeitraum dans ses colonnes von/bis (dates absolues, remplies à
//  l'import depuis la colonne « leistungszeitraum » ; null si absente). On lit
//  ce zeitraum tel quel pour PRÉ-REMPLIR Von/Bis dès que la facture est choisie.
// ------------------------------------------------------------
/** Einsatzzeitraum lu directement sur la ligne du Rechnungsausgang.
 *  @returns { hat:boolean, von:Date|null, bis:Date|null } — hat=false quand la
 *  facture ne porte aucun Leistungszeitraum (→ saisie manuelle par le Manager). */
export function rechnungZeitraum(row) {
  const von = row && row.von ? revDate(row.von) : null;
  const bis = row && row.bis ? revDate(row.bis) : null;
  if (!von && !bis) return { hat: false, von: null, bis: null };
  const a = von || bis, b = bis || von;
  if (!a || !b) return { hat: false, von: null, bis: null };
  return a <= b ? { hat: true, von: a, bis: b } : { hat: true, von: b, bis: a };
}

/** Jours actifs (index 0..6) d'une semaine — union de tous les blocs avec
 *  contenu (domaine des sélecteurs Von/Bis d'un Leistungszeitraum). */
function aktiveTageIndizes(week) {
  const set = new Set();
  ((week && week.blocks) || []).forEach((b) => {
    for (let d = 0; d < 7; d++) {
      // le contenu du jour n'est pas lu ici : `tagNachweisbar` juge seul (eslint no-unused-vars, K1-ERLOES)
      if (tagNachweisbar(b, d)) set.add(d);
    }
  });
  return [...set].sort((a, b) => a - b);
}
const tagStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };

/** Mappe l'Einsatzzeitraum d'une Rechnung (dates absolues von/bis) sur les index
 *  de jour [0..6] de la semaine affichée, borné à ses jours actifs. Sert à
 *  PRÉ-REMPLIR les sélecteurs Von/Bis quand la facture choisie porte un
 *  Leistungszeitraum.
 *  @returns { vonD, bisD } (index de jour actif) ou null si le zeitraum ne
 *  recoupe pas la semaine / aucune date exploitable. */
export function zeitraumAlsTage(week, von, bis) {
  const tage = aktiveTageIndizes(week);
  const monday = revDate(week && week.monday);
  if (!tage.length || !monday || (!von && !bis)) return null;
  const idx = (dt) => {
    const d = revDate(dt);
    return d ? Math.round((tagStart(d) - tagStart(monday)) / 86400000) : null;
  };
  let vi = idx(von), bi = idx(bis);
  if (vi == null) vi = bi;
  if (bi == null) bi = vi;
  if (vi == null || bi == null) return null;
  if (vi > bi) { const t = vi; vi = bi; bi = t; }
  const lo = tage[0], hi = tage[tage.length - 1];
  if (bi < lo || vi > hi) return null; // hors semaine
  // Snap sur les jours actifs : Von → premier actif ≥ vi ; Bis → dernier actif ≤ bi.
  const vonD = tage.find((d) => d >= vi);
  const bisD = [...tage].reverse().find((d) => d <= bi);
  if (vonD == null || bisD == null) return null;
  return { vonD: Math.min(vonD, bisD), bisD: Math.max(vonD, bisD) };
}

/** Sous-listes prêtes à afficher (ordre : à traiter d'abord). */
export const vorschlagListe = (eintraege) => (eintraege || []).filter((e) => e.klasse === "vorschlag");
export const manuellListe   = (eintraege) => (eintraege || []).filter((e) => e.klasse === "manuell");
export const zugeordnetListe = (eintraege) => (eintraege || []).filter((e) => e.klasse === "zugeordnet");
export const abgelehntListe = (eintraege) => (eintraege || []).filter((e) => e.klasse === "abgelehnt");
export const offenListe     = (eintraege) => (eintraege || []).filter((e) => e.klasse === "offen");

// ------------------------------------------------------------
//  Libellés du Verlauf pour les actions Rechnung (event_log domaine 'ln').
// ------------------------------------------------------------
export const RECHNUNG_VERLAUF = {
  rechnung_zugeordnet:          { label: "Rechnung bestätigt", ic: "€", farbe: "green" },
  rechnung_manuell_zugeordnet:  { label: "Rechnung manuell zugeordnet", ic: "€", farbe: "blue" },
  rechnung_zeitraum_zugeordnet: { label: "Rechnung per Leistungszeitraum zugeordnet", ic: "€", farbe: "green" },
  rechnung_anr_zugeordnet:      { label: "Rechnung per A-Nummer zugeordnet", ic: "€", farbe: "green" },
  rechnung_zuordnung_aufgehoben:{ label: "Rechnungs-Zuordnung aufgehoben", ic: "€", farbe: "amber" },
  rechnung_vorschlag_abgelehnt: { label: "Rechnungs-Vorschlag abgelehnt", ic: "€", farbe: "slate" },
  rechnung_vorschlag_wiederhergestellt: { label: "Rechnungs-Vorschlag wiederhergestellt", ic: "€", farbe: "blue" },
};

/** 28.10.2026 · EXT-05b (Inhaber-Entscheid « erlauben, aber verfolgen ») — der
 *  Vermerk einer Rechnungs-Tür, die einen schon geschlossenen Lohnmonat
 *  berührt hat (`details.vermerk` + `details.nachAbschluss`, geschrieben von
 *  rechnungRepository). Rend « nach Abschluss zugeordnet (Lohnmonat 2026-11
 *  geschlossen) », oder "" ohne Vermerk. */
export function verlaufVermerk(details) {
  const d = details || {};
  const monate = (Array.isArray(d.nachAbschluss) ? d.nachAbschluss : []).filter(Boolean);
  if (!clean(d.vermerk)) return "";
  if (!monate.length) return clean(d.vermerk);
  return `${clean(d.vermerk)} (${monate.length > 1 ? "Lohnmonate" : "Lohnmonat"} ${monate.join(", ")} geschlossen)`;
}

// ------------------------------------------------------------
//  R3.3 — DIE GRENZEN DER ZEILE, AUS IHRER WOCHE. Nach « Bestätigen & RE
//  setzen » (und der manuellen Zuordnung) sucht der Hook dieselbe Baustelle
//  mit derselben A-Nummer in ANDEREN Kästen (`boxenGleicherBaustelle`). Die
//  Zeile aus `baustellenDerWoche` trägt aber kein `von`/`bis` : ohne Grenze
//  setzte EINE Rechnung den RE-Haken auf jede Woche dieser Baustelle —
//  vergangene, künftige, abgeschlossene Monate — ohne Rechnungsnummer.
//  Die Grenze ist die Woche der Zeile (ihre zählenden Tage) ; ohne Tage keine.
// ------------------------------------------------------------
export function zeileZeitraum(week, zeile) {
  const t = (zeile && Array.isArray(zeile.tage) ? zeile.tage : []).filter((d) => Number.isInteger(d));
  if (!week || !week.monday || !t.length) return null;
  const von = dayDate(week.monday, Math.min(...t)), bis = dayDate(week.monday, Math.max(...t));
  return von && bis ? { von: isoDay(von), bis: isoDay(bis) } : null;
}
