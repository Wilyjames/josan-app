// ============================================================
//  PROJEKTE & NACHTRÄGE — la logique pure (n°108).
//
//  Le PROJEKT (Maßnahme) : Kunde + Projekt-Nr (+ Share-ID/SAP pour FWD)
//  + A-Nummern. Les Baustellen s'y rattachent par leurs NUMÉROS (n°107) —
//  aucune double saisie : le IST vient du plan (weekEinsaetze), classé
//  KW par KW, par mois, par an, valorisé au tableau de prix du projet
//  (catalogue par Kunde, ajustable par projet).
//
//  Les NACHTRÄGE : la machine détecte les CANDIDATS (heures dépassées,
//  fonction hors devis, matériel au-delà, hors Zeitraum, Ausfallschicht —
//  « quand il y a le Ausfallschicht ça coupe toujours », budget 80/100 %) ;
//  l'homme erfasst → eingereicht → genehmigt/abgelehnt → abgerechnet.
// ============================================================
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";
// n°260 : la question « du matériel sort-il ce jour-là ? » a UNE seule réponse
// dans la maison — celle du module Material, sous son nom métier. On l'importe
// plutôt que d'en réécrire une variante qui divergerait (le voisin `dateien`
// fait de même depuis le n°259).
import { keinMaterialAusgang } from "../material/logic.js";
// PN-19 : interrupteur de la correction des périodes — AUS tant qu'il n'est pas allumé.
import { schalterAn } from "../../data/backendFlag.js";
export const PN19_SCHALTER = "projekte:ist_korrektur_perioden";
import { dayDate, isoDay, montagVonWeekTag } from "../../lib/dates.js";
import { clean, euro, zahlAusDe, namensSchluessel } from "../../lib/format.js";
// n°114 : la règle « seul un Nachtrag accordé compte » vit déjà là — on la
// réutilise plutôt que d'en écrire une seconde qui divergerait un jour.
import { funktionStandard, standardAn } from "../standardwerte/katalog.js"; import { nachtragErloesCt } from "./nachtrag.js"; import { sollLvGruppenAn, sollLvGruppen, sollKandidatenLv } from "./sollLvGruppen1212.js";   // 12.12 · projekte:soll_lv_gruppen_1212
import { readFromKarte } from "../../lib/schalterKarte.js"; import { behinderungLabel } from "../bautagebuch/logic.js";   // N3 6.T7 (13.12) : Behinderung → Nachtrag-Kandidat, clé n3:q2_reste_1213

export const PROJEKTE_KEY = "state:projekte";
export const NACHTRAG_KEY = "state:nachtraege";
export const KATALOG_KEY = "state:kundenkataloge";

// §9.3 (08.08.2026) : « Entwurf → Prüfung → Eingereicht → décision GF ».
// L'étape « pruefung » manquait — on soumettait au client ce que personne
// n'avait relu. Elle s'insère ici, dans la SEULE liste de statuts du module.
export const NACHTRAG_STATUS = ["erfasst", "pruefung", "eingereicht", "genehmigt", "abgelehnt", "abgerechnet", "storniert"]; export const NACHTRAG_G24_SCHALTER = "projekte:nachtrag_g24_1122";   // AUD-D14-005 (04.11.2026) : le retrait d'un Nachtrag saisi par erreur · G24 n°669 (M8, 22.11) : read_from[...] = "an" → « storniert » libère le candidat comme « abgelehnt », et une Menge < 0 est refusée comme le Betrag ; AUS = avant le lot. Fiche docs/schalter/projekte-nachtrag-g24-1122.md
export const NACHTRAG_TYP = {
  stunden: "Stunden über Soll",
  funktion_fremd: "Funktion außerhalb des Solls",
  material: "Material über Soll",
  zeitraum: "Einsatz außerhalb des Zeitraums",
  ausfall: "Ausfallschicht (bezahlt)",
  budget: "Budget-Schwelle erreicht",
  frei: "Frei erfasst",
  behinderung: "Behinderung (Bautagebuch)",   // N3 6.T7 (13.12) : seul un candidat clé n3:q2_reste_1213 AN porte ce typ
};
/** N3 6.T7 (13.12.2026) : une Behinderung du Bautagebuch devient un CANDIDAT de Nachtrag (clé n3:q2_reste_1213 ; AUS : rien lu). */
export const BEHINDERUNG_NT_SCHALTER = "n3:q2_reste_1213";
export const behinderungNachtragAn = () => { try { return readFromKarte()[BEHINDERUNG_NT_SCHALTER] === "an"; } catch { return false; } };

const R2 = (x) => Math.round((+x || 0) * 100) / 100; export const zahlDe = (x) => R2(x).toLocaleString("de-DE", { maximumFractionDigits: 2 }); // W3 · 27.10 : « 335,6 h » — la donnée reste un nombre, seul le texte parle allemand

/* ------------------------------------------------------------
 *  BUGS-947 · n°319 — UN NOMBRE ALLEMAND SE LIT AVEC UN ANALYSEUR,
 *  PAS AVEC `+x`. LA LECTURE A DEMENAGE.
 *
 *  `+"1.150,50"` vaut NaN, `NaN || 0` vaut 0, et ce zero s enregistrait
 *  comme une MESURE. La regle n a pas bouge — une absence et un zero ne
 *  disent pas la meme chose, donc ce qui n est pas un nombre rend `null`,
 *  jamais 0 — mais la FONCTION, elle, a bouge : trois lots l avaient
 *  recopiee le meme jour, faute d avoir le droit de toucher `src/lib/**`.
 *  Elle vit maintenant dans `src/lib/format.js`, avec son histoire et le
 *  pourquoi de son nom (un `zahlDe` prive de `kraftstoff` fait l INVERSE).
 *  Une seule lecture pour les 57 points d appel.
 * ---------------------------------------------------------- */
/** Code d'une fonction — « 100 SI » → « 100 » (la clé des prix/Soll). */
export const fnCode = (funktion) => String(funktion || "").trim().split(/\s+/)[0] || "";

/** Prix de VENTE €/h d'un code : le projet d'abord, sinon le catalogue
 *  du Kunde, sinon 0 (le candidat sort avec menge, sans € inventé). */
export function preisVon(projekt, katalogKunde, code) {
  const p = projekt && projekt.preise && projekt.preise[code];
  if (p != null && p !== "") return +p || 0;
  const k = katalogKunde && katalogKunde[code];
  return k != null && k !== "" ? (+k || 0) : 0;
}

/** Un Einsatz appartient-il au projet ? Par Projekt-Nr d'abord (n°107),
 *  sinon par A-Nummer, sinon par NOM rattaché à la main (n°112 :
 *  projekt.baustellen). Jamais par Kunde seul. */
export function gehoertZuProjekt(projekt, e) {
  if (!projekt || !e) return false;
  const pnr = clean(projekt.pnr).toLowerCase();
  if (pnr && clean(e.pnr).toLowerCase() === pnr) return true;
  const anrs = (projekt.anrs || []).map((a) => clean(a).toLowerCase()).filter(Boolean);
  if (anrs.length && anrs.includes(clean(e.anr).toLowerCase())) return true;
  const namen = (projekt.baustellen || []).map((n) => clean(n).toLowerCase()).filter(Boolean);
  return !!(namen.length && namen.includes(clean(e.baustelle).toLowerCase()));
}

/** §9.3 — jusqu'à QUAND on a réellement travaillé sur le projet, et COMBIEN
 *  de personnes distinctes (« prolongation », « personnel en plus »).
 *  AUD-D14-007 (04.11.2026) — l'écran le calculait avec ses propres règles :
 *  `orte.size && !orte.has(...)` — un projet SANS Baustelle (ensemble vide)
 *  laissait passer TOUS les Einsätze du plan, et la fiche d'un projet à
 *  « 0 Schichten » proposait « Verlängerung 20 Tag(e) … bis 2026-11-26 ».
 *  Une seule appartenance, celle de `projektIst` (gehoertZuProjekt : PNR,
 *  A-Nr, Baustelle) et le même tri : storniert/gelöscht et Ausfall dehors. */
export function projektIstRand({ weeks = [], projekt, heute = null } = {}) {   // m1/ba-04 (revue F8) : `heute` (jour de Berlin, AAAA-MM-JJ) — une Schicht à venir ne mesure pas une Verlängerung ; absent = la règle d'avant
  if (!projekt) return { bisDatum: "", personen: 0 };
  const leute = new Set();
  let bis = "";
  for (const w of weeks || []) {
    if (!w || !w.blocks) continue;
    for (const e of weekEinsaetze(w) || []) {
      if (!gehoertZuProjekt(projekt, e)) continue;
      if (/Ausfall/.test((e.wirk && e.wirk.label) || "")) continue;
      if (!e.wirk || !(e.wirk.zaehlt || e.unbestaetigt)) continue;
      if (e.name) leute.add(e.name);
      const d = dayDate(w.monday, e.tag);
      const iso = d ? isoDay(d) : ""; if (heute && iso > heute) continue;
      if (iso && iso > bis) bis = iso;
    }
  }
  return { bisDatum: bis, personen: leute.size };
}

/** n°112 : les VORSCHLÄGE — les grappes du registre (même Kunde) qui
 *  n'appartiennent PAS encore au projet. « übernehmen » versera leurs
 *  numéros et leur nom dans le projet — jamais automatique (n°34). */
export function baustellenVorschlaegeFuerProjekt({ weeks = [], projekt } = {}) {
  if (!projekt) return [];
  const kKey = clean(projekt.kunde).toLowerCase();
  const gruppe = baustellenRegister({ weeks }).find((g) => clean(g.kunde).toLowerCase() === kKey);
  if (!gruppe) return [];
  const drin = (c) =>
    (c.pnrs || []).some((p) => clean(projekt.pnr).toLowerCase() === clean(p).toLowerCase() && clean(p)) ||
    (c.anrs || []).some((a) => (projekt.anrs || []).map((x) => clean(x).toLowerCase()).includes(clean(a).toLowerCase())) ||
    (c.namen || []).some((n) => (projekt.baustellen || []).map((x) => clean(x).toLowerCase()).includes(clean(n).toLowerCase()));
  return gruppe.eintraege.filter((c) => !drin(c));
}

const imZeitraum = (iso, zeitraum) => {
  if (!zeitraum || (!zeitraum.von && !zeitraum.bis)) return true;
  if (zeitraum.von && iso < String(zeitraum.von).slice(0, 10)) return false;
  if (zeitraum.bis && iso > String(zeitraum.bis).slice(0, 10)) return false;
  return true;
};

/** LE IST — tout ce que le plan sait du projet, classé par période.
 *  Zéro double saisie : weekEinsaetze est la seule source. */
// 04.11.2026 · AUD-D14-004 — `heute` (« YYYY-MM-DD », jour de Berlin) BORNE L'IST : une Schicht ou
// un matériel d'un jour à venir n'est pas LIVRÉ (doctrine 08.08 ci-dessous) et ne va ni au budget
// consommé ni au PDF client ; il se compte à part, dans `vorschau`. Sans `heute`, aucune borne.
export function projektIst({ weeks = [], projekt, katalogKunde = {}, heute = null } = {}) {
  const bis = heute ? String(heute).slice(0, 10) : null;
  const vorschau = { schichten: 0, stunden: 0, betrag: 0 };
  const stunden = {};            // code -> h (prestations comptées)
  const material = {};           // name -> menge (du plan, blocs du projet)
  const ausfaelle = [];          // « ça coupe toujours » — chaque Ausfall, candidat
  const ausserhalb = [];         // Einsätze hors Zeitraum
  const kw = new Map(), monat = new Map(), jahr = new Map();
  let schichten = 0, gesamtStunden = 0, verbraucht = 0;
  let ohnePreisStunden = 0;   // R3.4 P1 : les heures que AUCUN prix ne chiffre

  // AUDIT 06.08 (JOSAN-P1-044) — `ordnung` : la clé de TRI chronologique.
  // La clé d'une période KW est son LIBELLÉ (« 03.08-09.08.26ˇ»), et le tri
  // se faisait dessus en localeCompare : « 03.08 » passait avant « 23.02 » —
  // août avant février dès qu'un projet traverse les mois. Le n°108 exige un
  // « classement KW par KW, par mois, par an » : on mémorise donc le premier
  // JOUR ISO rencontré de la période et on trie dessus.
  const periode = (map, key, label, ordnung = null) => {
    if (!map.has(key)) map.set(key, { key, label, ordnung: ordnung || String(key), schichten: 0, stunden: 0, verbraucht: 0, baustellen: new Map(), jeCode: new Map() });
    const p = map.get(key);
    if (ordnung && ordnung < p.ordnung) p.ordnung = ordnung;
    return p;
  };

  for (const w of weeks || []) {
    if (!w || !w.blocks) continue;
    const bloeckeImProjekt = new Set();
    for (const e of weekEinsaetze(w)) {
      if (!gehoertZuProjekt(projekt, e)) continue;
      const d = dayDate(w.monday, e.tag);
      const iso = d ? isoDay(d) : null;
      const code = fnCode(e.funktion);
      const h = R2((e.net || 0) / 60);
      const istAusfall = /Ausfall/.test((e.wirk && e.wirk.label) || "");
      bloeckeImProjekt.add(e.block);

      if (istAusfall) {
        // n°108 : « quand il y a le Ausfallschicht ça coupe toujours » —
        // TOUJOURS candidate. Le € suit le prix de vente (bezahlt).
        const bezahlt = !!(e.wirk && e.wirk.lohn);
        ausfaelle.push({ id: e.id, datum: iso, baustelle: e.baustelle, name: e.name,
          funktion: e.funktion, stunden: h, bezahlt,
          betrag: bezahlt ? R2(h * preisVon(projekt, katalogKunde, code)) : 0 });
        continue;
      }
      // CORRECTION 08.08 (banc transversal) : storniert/gelöscht restent dehors,
      // mais une Schicht simplement PAS ENCORE CONFIRMÉE entre. Le Ist d'un
      // projet, c'est ce qui a été LIVRÉ au client, au prix client — la porte de
      // confirmation ne concerne que la paie. Sans ce drapeau, un oubli de clic
      // faisait tomber les heures ET le budget consommé à zéro, et la détection
      // de Nachtrag (plan contre ist) ratait les Mehrstunden : la prestation
      // partait en cadeau, sans qu'aucun chiffre rouge ne l'annonce.
      if (!e.wirk || !(e.wirk.zaehlt || e.unbestaetigt)) continue;
      if (bis && iso && iso > bis) {   // AUD-D14-004 : prévu, pas encore livré
        vorschau.schichten++; vorschau.stunden = R2(vorschau.stunden + h);
        vorschau.betrag = R2(vorschau.betrag + h * preisVon(projekt, katalogKunde, code));
        continue;
      }

      schichten++;
      gesamtStunden = R2(gesamtStunden + h);
      if (code) stunden[code] = R2((stunden[code] || 0) + h);
      const eur = R2(h * preisVon(projekt, katalogKunde, code));
      verbraucht = R2(verbraucht + eur);
      if (!(preisVon(projekt, katalogKunde, code) > 0)) ohnePreisStunden = R2(ohnePreisStunden + h);
      if (iso && !imZeitraum(iso, projekt && projekt.zeitraum))
        ausserhalb.push({ id: e.id, datum: iso, baustelle: e.baustelle, name: e.name, stunden: h,
          betrag: eur });

      for (const [map, key, label, ordnung] of [
        [kw, w.tag, "KW " + w.tag, iso],
        [monat, iso ? iso.slice(0, 7) : "?", iso ? iso.slice(0, 7) : "?"],
        [jahr, iso ? iso.slice(0, 4) : "?", iso ? iso.slice(0, 4) : "?"],
      ]) {
        const p = periode(map, key, label, ordnung);
        p.schichten++; p.stunden = R2(p.stunden + h); p.verbraucht = R2(p.verbraucht + eur);
        // PN-19 (14.11.2026) : la part de CHAQUE code dans la période, pour que
        // `mitIstKorrektur` puisse y reporter une correction manuelle.
        if (code) p.jeCode.set(code, R2((p.jeCode.get(code) || 0) + h));
        const bKey = `${w.tag}|${e.block}`;
        if (!p.baustellen.has(bKey))
          p.baustellen.set(bKey, { key: bKey, weekTag: w.tag, bi: e.block,
            titel: e.baustelle, anr: e.anr || "", pnr: e.pnr || "" });
      }
    }
    // Matériel : les mouvements PLANIFIÉS des blocs du projet.
    for (const bi of bloeckeImProjekt) {
      const b = w.blocks[bi];
      for (const m of (b && b.mat) || []) {
        const name = clean(m.name); if (!name) continue;
        // AUDIT 06.08 (JOSAN-P1-029) — n°116 « STORNIERT = STORNIERT PARTOUT ».
        // Les Einsätze d'un jour annulé sont bien écartés plus haut
        // (`e.wirk.zaehlt`), mais le MATÉRIEL de ce même jour entrait dans l'Ist
        // du projet — et en ressortait en candidat Nachtrag FACTURABLE. On
        // proposait de facturer au client le matériel d'un chantier qui n'a pas
        // eu lieu.
        //
        // DÉFAUT n°260 (18.08) — LA MOITIÉ DE LA RÈGLE MANQUAIT ICI.
        // La garde ci-dessus ne fermait que sur le mot EXACT « Storniert ».
        // Or la maison juge cette question sous son nom métier depuis le
        // n°185 : `keinMaterialAusgang(dayStatus)` → `niemandVorOrt` =
        // Storniert OU /^Ausfallschicht/i — « vaut pour TOUS les Ausfall, y
        // compris BEZAHLT : la Schicht est payée, mais personne n'est allé sur
        // le chantier, donc aucun matériel n'en sort ». Quatre lecteurs
        // l'appliquaient déjà (stornoMaterial, la pré-saisie d'Ausgabe, le
        // radar de sortie, le volet Material du Postfach au n°259) ; ce
        // cinquième lisait le jour, mais n'en retenait qu'un statut sur deux.
        // Mesuré en production le 18.08 sur P-N260-PROJEKT : Wochenbilanz
        // « Material im Einsatz » = Dienstag · Mg. 2 (le lundi Ausfall exclu),
        // et au même instant le projet proposait « P-N260-KABEL : 7 Stück
        // geplant, 3 vereinbart » → Nachtrag N-001 de 4 Stück, document client
        // à l'appui. Famille (ii) : la valeur est lue, la règle est écrite,
        // et c'est le jugement qui était incomplet.
        const tagStatus = clean((b.days && b.days[m.tag ?? 0] && b.days[m.tag ?? 0].status) || "");
        if (keinMaterialAusgang(tagStatus)) continue;
        if (bis) { const md = dayDate(w.monday, m.tag ?? 0); if (md && isoDay(md) > bis) continue; }   // AUD-D14-004 : pas encore sorti
        // JOSAN-P1-030 — l'unité était ignorée : 400 Meter + 2 Rolle donnaient
        // « 402 » sous une étiquette « Stück » codée en dur, dans un PDF envoyé
        // au client. On agrège désormais par nom ET unité — additionner des
        // mètres et des rouleaux ne donne rien qui existe.
        const einheit = clean(m.einheit) || "";
        const k = einheit ? `${name}\u0000${einheit}` : name;
        // BUGS-947 · S185-2 — UNE QUANTITÉ DE ZÉRO COMPTAIT POUR UNE.
        // `+m.menge || 1` confondait trois choses : la quantité NON DITE
        // (l'import n'a lu que « ATWS », et la ligne existe : elle compte
        // pour une — comportement voulu, gardé), le ZÉRO explicitement
        // saisi (il valait 1, donc le PDF client facturait une unité que
        // personne n'a sortie) et « 1,5 » (NaN, donc 1 : la demi-unité
        // évaporée). Chacune a maintenant sa réponse.
        const q = zahlAusDe(m.menge);
        material[k] = R2((material[k] || 0) + (q == null ? 1 : q));
      }
    }
  }

  const fertig = (map) => [...map.values()]
    .map((p) => ({ ...p, baustellen: [...p.baustellen.values()], jeCode: Object.fromEntries(p.jeCode) }))
    .sort((a, b) => String(a.ordnung || a.key).localeCompare(String(b.ordnung || b.key)));
  return { stunden, material, ausfaelle, ausserhalb, schichten, gesamtStunden, verbraucht, ohnePreisStunden, vorschau,
    perioden: { kw: fertig(kw), monat: fertig(monat), jahr: fertig(jahr) } };
}

/** n°109 : LE IST SE CORRIGE À LA MAIN — « ce qui est dans le Planung
 *  n'est pas toujours ce qui s'est réellement passé sur la Baustelle ».
 *  projekt.istKorrektur = { code: h } : une valeur saisie REMPLACE celle
 *  du plan pour CE code ; champ vidé = retour à l'automatique. Le budget
 *  consommé et les candidats suivent la valeur corrigée. */
export function mitIstKorrektur(ist, projekt, katalogKunde = {}, mitPerioden = schalterAn(PN19_SCHALTER)) {
  const korr = (projekt && projekt.istKorrektur) || {};
  const stunden = { ...((ist && ist.stunden) || {}) };
  let korrigiert = false;
  for (const [code, v] of Object.entries(korr))
    if (v !== "" && v != null) { stunden[code] = R2(+v || 0); korrigiert = true; }
  // AUDIT 06.08 (JOSAN-P1-045) — le total était recalculé à partir du SEUL
  // dictionnaire par code. Or `projektIst` compte AUSSI dans `gesamtStunden`
  // et `verbraucht` les Einsätze SANS code Funktion (la fonction du plan est
  // vide). Cette fonction étant appliquée systématiquement, ces heures
  // disparaissaient de l'en-tête et de la somme du PDF — même quand AUCUNE
  // correction n'était saisie. Le n°109(a) dit qu'une valeur saisie remplace
  // celle du plan « pour CE code » : les heures sans code ne sont pas ce code,
  // elles restent. On calcule donc la PART SANS CODE de l'original et on la
  // préserve — correction vide = résultat identique à l'automatique.
  let basisStunden = 0, basisVerbraucht = 0;
  for (const [code, h] of Object.entries((ist && ist.stunden) || {})) {
    basisStunden = R2(basisStunden + h);
    basisVerbraucht = R2(basisVerbraucht + h * preisVon(projekt, katalogKunde, code));
  }
  const ohneCodeStunden = R2(((ist && ist.gesamtStunden) || 0) - basisStunden);
  const ohneCodeVerbraucht = R2(((ist && ist.verbraucht) || 0) - basisVerbraucht);
  let gesamtStunden = ohneCodeStunden, verbraucht = ohneCodeVerbraucht;
  // R3.4 P1 : les heures sans code gardent leur part « sans prix » d'origine.
  let ohnePreisStunden = R2(Math.max(0, ((ist && ist.ohnePreisStunden) || 0)
    - Object.entries((ist && ist.stunden) || {}).reduce((s, [c, h]) => s + (preisVon(projekt, katalogKunde, c) > 0 ? 0 : h), 0)));
  for (const [code, h] of Object.entries(stunden)) {
    gesamtStunden = R2(gesamtStunden + h);
    verbraucht = R2(verbraucht + h * preisVon(projekt, katalogKunde, code));
    if (!(preisVon(projekt, katalogKunde, code) > 0)) ohnePreisStunden = R2(ohnePreisStunden + h);
  }
  const basis = { ...ist, stunden, gesamtStunden, verbraucht, ohnePreisStunden, korrigiert };
  if (!korrigiert || !mitPerioden || !basis.perioden) return basis;
  return { ...basis, perioden: periodenKorrigiert(ist, korr, projekt, katalogKunde) };
}

/** PN-19 · PJ-04 (14.11.2026) — LES TABLEAUX KW / MONAT / JAHR SUIVENT LA CORRECTION.
 *  `mitIstKorrektur` corrigeait le total mais rendait `perioden` tel quel : l'en-tête
 *  du projet disait une chose, le tableau par période une autre, et le PDF qui part au
 *  client sortait les lignes NON corrigées.
 *  La correction porte sur UN CODE et sur TOUT le projet ; elle n'a pas de date. On la
 *  répartit donc sur les périodes AU PRORATA des heures que ce code y avait déjà
 *  (part par code gardée par `projektIst`). Un code dont le plan ne porte aucune heure
 *  ne peut être posé nulle part : sa correction ne touche aucune période, et seul le
 *  total la montre. Les heures SANS code ne bougent pas — elles ne sont pas ce code.
 *  Derrière l'interrupteur `projekte:ist_korrektur_perioden`, AUS par défaut. */
export function periodenKorrigiert(ist, korr, projekt, katalogKunde = {}) {
  const refaire = (zeilen) => (zeilen || []).map((z) => {
    const jeCode = { ...((z && z.jeCode) || {}) };
    let stunden = z.stunden, verbraucht = z.verbraucht;
    for (const [code, v] of Object.entries(korr || {})) {
      if (v === "" || v == null) continue;
      const alt = R2(+(((ist && ist.stunden) || {})[code]) || 0);
      const avant = R2(jeCode[code] || 0);
      if (!(alt > 0)) continue;              // rien à répartir : aucune heure de ce code au plan
      const apres = R2((R2(+v || 0) * avant) / alt);
      const preis = preisVon(projekt, katalogKunde, code);
      stunden = R2(stunden - avant + apres);
      verbraucht = R2(verbraucht - avant * preis + apres * preis);
      jeCode[code] = apres;
    }
    return { ...z, stunden, verbraucht, jeCode };
  });
  const p = (ist && ist.perioden) || {};
  return { kw: refaire(p.kw), monat: refaire(p.monat), jahr: refaire(p.jahr) };
}

/** L'état du budget — global d'abord, le détail vit dans le Soll.
 *
 *  ============================================================
 *  13.08 · DÉFAUT n°114 — LE CADRE N'AUGMENTAIT JAMAIS.
 *
 *  Wortlaut, Grand scénario n°11, après `genehmigt` :
 *
 *      « cadre contractuel augmenté
 *        Statistik reçoit la nouvelle recette
 *        LN/Facturation peut la traiter »
 *
 *  Mesuré en production sur FINALTEST-PROJEKT-001 : budget client 600 €,
 *  consommé 1 750 €, et DEUX Nachträge **genehmigt** pour 1 450 € (N-001
 *  950 € + N-002 500 €). L'écran affichait :
 *
 *      292 % · Rest: −1150,00 €      BUDGET ÜBERSCHRITTEN: 1150,00 €
 *
 *  Le client a signé 1 450 € de plus, et l'app annonçait toujours un
 *  dépassement de 1 150 € sur le cadre du premier jour. Un chef de projet
 *  qui lit ça arrête un chantier qui, en vérité, a 300 € de marge.
 *
 *  La donnée était là — `nachtragErloesCt` existe et sert déjà au forecast.
 *  Personne ne l'appelait ICI. Troisième forme de défaut de ce projet : la
 *  règle est écrite, la donnée est présente, rien ne les met en présence.
 *
 *  `basis` et `nachtrag` restent lisibles séparément : un cadre qui grandit
 *  sans dire de combien ni pourquoi ne serait qu'un autre chiffre opaque.
 *  ============================================================
 */
export function budgetStand(projekt, ist, nachtraege = []) {
  const basis = +((projekt && projekt.budget && projekt.budget.gesamt) || 0);
  // Seuls les Nachträge ACCORDÉS élargissent le cadre — un avenant en
  // attente n'est pas une commande. (`nachtragErloesCt` compte `genehmigt`
  // et `abgerechnet`, et rien d'autre.)
  const nachtrag = R2((nachtraege || []).reduce((s, n) => s + nachtragErloesCt(n), 0) / 100);
  const gesamt = R2(basis + nachtrag);
  let verbraucht = (ist && ist.verbraucht) || 0;
  // 28.10.2026 · R3.4 P1 (test d'écran) — « 0 % Budget » sur un projet SANS
  // Preiskatalog : des heures travaillées, aucune chiffrée. 0 % disait « rien
  // consommé » ; la vérité est « pas mesurable ». Sans aucun prix pour les
  // heures faites, la quote se tait et l'état le dit : `ohne_preis`.
  const stunden = +((ist && ist.gesamtStunden) || 0);
  const ohnePreisStunden = +((ist && ist.ohnePreisStunden) || 0);
  // C2-EINSTELLEN W8 (clé standardwerte:rechnen_1223) : les heures d'une fonction sans prix comptent au prix moyen du projet, et le résultat
  // le dit (`standard`). Seulement ici, dans l'état du budget : ni facture, ni Nachtrag. Aucun prix dans le projet : « ohne Preis », comme hier.
  const satzH = ohnePreisStunden > 0 && standardAn() ? funktionStandard(projekt) : null;
  const standard = satzH ? { stunden: R2(ohnePreisStunden), preis: satzH, betrag: R2(ohnePreisStunden * satzH) } : null;
  if (standard) verbraucht += standard.betrag;
  const ohnePreis = !standard && stunden > 0 && ohnePreisStunden >= stunden;
  const quote = gesamt > 0 && !ohnePreis ? verbraucht / gesamt : null;
  return { gesamt, basis, nachtrag, verbraucht: R2(verbraucht), rest: R2(gesamt - verbraucht), quote,
    ohnePreis, ohnePreisStunden: R2(ohnePreisStunden), ...(standard ? { standard } : null),
    stufe: ohnePreis && gesamt > 0 ? "ohne_preis"
      : quote == null ? "offen" : quote >= 1 ? "ueber" : quote >= 0.8 ? "warnung" : "ok" };
}

/** LES CANDIDATS — la machine détecte, l'homme décide (règle n°34).
 *  `vorhandene` = les Nachträge déjà erfasst (leur ref bloque le doublon). */
export function nachtragKandidaten({ projekt, ist, katalogKunde = {}, vorhandene = [], bautagebuch = null } = {}) {   // N3 6.T7 : `bautagebuch` = les entrées lues (bautagebuch_liste), lues seulement clé AN
  if (!projekt || !ist) return [];
  const g24 = schalterAn(NACHTRAG_G24_SCHALTER); const eigene = (vorhandene || []).filter((n) => n.projektId === projekt.id && n.status !== "abgelehnt" && !(g24 && n.status === "storniert"));   // G24 n°669 : sous AN, un Nachtrag storniert ne bloque plus son candidat (des heures saisies par erreur puis stornées reviennent) ; AUS = la ligne d'avant
  const schon = new Set(eigene.flatMap((n) => [n.ref, ...(Array.isArray(n.refs) ? n.refs : [])]).filter(Boolean));   // G 16 : `refs` = les Schichten d'un Nachtrag de groupe (nachtragGruppe1223.js)
  // PJ-02 (07.11.2026) : les Nachträge saisis AVANT la ref stable portent l'ancienne ref (rang de ligne).
  // Elle bloque encore son candidat tant que la ligne n'a pas bougé (`alt`), et, si elle a bougé,
  // par l'objet que le Nachtrag a gardé (date · chantier · nom — le début de son Betreff).
  const altBetreffe = eigene.filter((n) => istAlteEinsatzRef(n.ref)).map((n) => String(n.ref).slice(0, 3) + String(n.betreff || "").split(" — ")[0]);
  // GF-26 (14.11.2026) : l'ancienne ref porte le RANG de la ligne, qui n'appartient à personne.
  // Elle ne doit bloquer QUE son propre homme : on garde, avec elle, l'objet du Nachtrag
  // (début du Betreff : jour · chantier · nom). Sans objet, on bloque comme avant.
  const altObjekt = new Map(eigene.filter((n) => istAlteEinsatzRef(n.ref))
    .map((n) => [String(n.ref), String(n.betreff || "").split(" — ")[0]]));
  const out = [];
  const mach = (ref, typ, betreff, menge, einheit, betrag, detail, alt = null) => {
    if (schon.has(ref)) return;
    if (alt && schon.has(alt)) {
      const objekt = altObjekt.get(String(alt));
      if (!objekt || objekt === String(betreff).split(" — ")[0]) return;   // le même homme, ou un Nachtrag sans objet
    }
    if (alt && altBetreffe.includes(String(alt).slice(0, 3) + String(betreff).split(" — ")[0])) return;
    out.push({ ref, typ, typLabel: NACHTRAG_TYP[typ], betreff, menge: R2(menge), einheit,
      betrag: R2(betrag), detail: detail || "" });
  };

  // 1 · Heures au-delà du Soll, code par code — et fonctions HORS devis.
  const sollLv = sollLvGruppenAn() ? sollLvGruppen(projekt) : null;   // projekte:soll_lv_gruppen_1212 (AUS / projet non visé : null, la boucle d'hier)
  if (sollLv) for (const k of sollKandidatenLv(sollLv, ist, { preisVon: (c) => preisVon(projekt, katalogKunde, c), zahlDe })) mach(...k);
  const soll = sollLv ? {} : (projekt.sollStunden || {});
  const sollDa = Object.values(soll).some((v) => v !== "" && v != null);
  for (const [code, h] of Object.entries(ist.stunden || {})) {
    const s = soll[code];
    // BUGS-947 · S185-3 — UN SOLL DE « 8,5 » NE FAISAIT NI UNE BRANCHE NI
    // L'AUTRE. `+"8,5"` vaut NaN : `h > NaN` est faux, et la branche `else`
    // exige un Soll VIDE — donc aucun Nachtrag ne sortait, en silence, pour
    // les heures au-delà du convenu. Un demi-point d'heure suffisait à
    // faire disparaître une créance.
    const sn = zahlAusDe(s);
    const preis = preisVon(projekt, katalogKunde, code);
    if (sn != null && h > sn) {
      mach("st:" + code, "stunden", `Funktion ${code}: ${zahlDe(h)} h geleistet, ${zahlDe(sn)} h vereinbart`,
        h - sn, "h", (h - sn) * preis);
    } else if (sollDa && (s == null || s === "")) {
      mach("ff:" + code, "funktion_fremd", `Funktion ${code} ist nicht im Soll vereinbart`,
        h, "h", h * preis);
    }
  }
  // 2 · Matériel au-delà du prévu.
  const sollMat = new Map((projekt.sollMaterial || []).map((m) => [clean(m.name).toLowerCase(), +m.menge || 0]));
  for (const [k, menge] of Object.entries(ist.material || {})) {
    // JOSAN-P1-030 : la clé porte « nom\u0000unité » quand une unité est saisie.
    // Le Soll, lui, reste sans unité (`[{name, menge}]`) — on compare donc par
    // NOM, mais on affiche l'unité RÉELLE au lieu du « Stück » qui était en dur.
    const [name, einheit = ""] = String(k).split("\u0000");
    const eh = einheit || "Stück";
    const cle = name.toLowerCase() + (einheit ? ":" + einheit.toLowerCase() : "");
    const s = sollMat.get(name.toLowerCase());
    if (s != null && menge > s)
      mach("mat:" + cle, "material", `${name}: ${zahlDe(menge)} ${eh} geplant, ${zahlDe(s)} vereinbart`, menge - s, eh, 0);   // audit 11.11 : « 1,5 Stück », pas « 1.5 »
    else if (sollMat.size && s == null)
      mach("matf:" + cle, "material", `${name} ist nicht im Soll vereinbart`, menge, eh, 0);
  }
  // 3 · Hors Zeitraum.
  for (const a of ist.ausserhalb || [])
    mach("zt:" + einsatzRefStabil(a), "zeitraum", `${a.datum} · ${a.baustelle} · ${a.name} — außerhalb des vereinbarten Zeitraums`,
      a.stunden, "h", a.betrag, a.datum, "zt:" + a.id);
  // 4 · Ausfallschichten — « ça coupe toujours ».
  for (const a of ist.ausfaelle || [])
    mach("af:" + einsatzRefStabil(a), "ausfall",
      `${a.datum || "?"} · ${a.baustelle} · ${a.name} — Ausfallschicht ${a.bezahlt ? "bezahlt" : "unbezahlt"}`,
      a.stunden, "h", a.betrag, a.datum, "af:" + a.id);
  // 5 · Le budget ? PAS ICI — voir `budgetHinweis` juste en dessous (n°116).
  // 6 · N3 6.T7 (clé n3:q2_reste_1213 ; AUS : la liste d'hier) — chaque Behinderung du Bautagebuch d'une Baustelle du
  //     projet (gehoertZuProjekt, par le nom de Baustelle) est un candidat « behinderung », ref `bh:<id>` : Menge = heures
  //     touchées si saisies, sinon 1 Ereignis ; Betrag = heures × prix de la fonction si les deux sont connus, sinon 0.
  //     Un Nachtrag de même ref (non abgelehnt) le retire. Rien n'est créé : l'homme décide.
  if (behinderungNachtragAn() && Array.isArray(bautagebuch)) {
    for (const e of bautagebuch) {
      if (!e || e.archiviert_am || !gehoertZuProjekt(projekt, { baustelle: e.baustelle })) continue;
      const tag = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(e.tag || ""));
      const datum = tag ? `${tag[3]}.${tag[2]}.${tag[1]}` : "?";
      for (const b of Array.isArray(e.behinderungen) ? e.behinderungen : []) {
        if (!b || !clean(b.id)) continue;
        const h = zahlAusDe(b.stunden);
        const stunden = h != null && h > 0 ? h : null;
        const fn = clean(b.funktion);
        mach("bh:" + clean(b.id), "behinderung",
          `${datum} · ${clean(e.baustelle)} — Behinderung: ${behinderungLabel(b.art)}${clean(b.text) ? ` (${clean(b.text)})` : ""}`,
          stunden || 1, stunden ? "h" : "Ereignis", stunden && fn ? stunden * preisVon(projekt, katalogKunde, fn) : 0, tag ? tag[0] : "");
      }
    }
  }
  return out.sort((x, y) => y.betrag - x.betrag);
}

/** L'état du budget comme ALERTE DE PILOTAGE — jamais comme candidat.
 *
 *  ============================================================
 *  13.08 · DÉFAUT n°116 — LE BUDGET QUI SE REMPLIT N'EST PAS UN AVENANT.
 *
 *  Trouvé en jouant S-100 (« faux Nachtrag interdit », scénario bloquant du
 *  Wortlaut). Mesuré en production sur FINALTEST-PROJEKT-002 : Soll 100 h à
 *  30 €/h, budget 3 000 €, Ist 80 h. L'écran affichait :
 *
 *      NACHTRAG-KANDIDATEN (1)
 *      BUDGET-SCHWELLE ERREICHT — 80 % des Budgets erreicht: 2400,00 € von 3000,00 €
 *                                                [⚖ Als Nachtrag erfassen]
 *
 *  Un projet qui a fait 80 % de ses heures et consommé 80 % de son budget
 *  avance exactement au rythme prévu. RIEN n'est au-dessus du Soll — et l'app
 *  proposait d'en faire un avenant à facturer au client.
 *
 *  La raison tient au calcul : `verbraucht` vaut Σ(heures × prix). Quand le
 *  budget saisi égale Soll × prix, la quote budgétaire et l'avancement des
 *  heures sont MÉCANIQUEMENT le même nombre. Le seuil ne disait alors rien
 *  que `Stunden über Soll` ne dise mieux — et il le disait trop tôt.
 *
 *  Deux natures qu'on ne mélange plus :
 *    · un CANDIDAT = « on a fait plus que convenu », ça se facture ;
 *    · une ALERTE  = « le budget se remplit », ça se pilote.
 *
 *  DÉCISION DU 13.08 (Proprietaire, option 1) : « garder l'alerte, hors de la
 *  liste des candidats — elle informe, elle ne propose plus d'avenant ».
 *  L'information ne se perd pas ; c'est le bouton qui disparaît.
 *  ============================================================
 *
 *  @returns {{stufe, text, verbraucht, gesamt}|null} null = rien à signaler.
 */
export function budgetHinweis({ projekt, ist, nachtraege = [] } = {}) {
  if (!projekt || !ist) return null;
  const b = budgetStand(projekt, ist,
    (nachtraege || []).filter((n) => n && n.projektId === projekt.id));
  if (b.stufe !== "ueber" && b.stufe !== "warnung") return null;
  const herkunft = b.nachtrag ? ` (${euro(b.basis)} + ${euro(b.nachtrag)} Nachträge)` : "";
  return {
    stufe: b.stufe,
    verbraucht: b.verbraucht, gesamt: b.gesamt, ...(b.standard ? { standard: b.standard } : null),
    text: b.stufe === "ueber"
      ? `Budget überschritten: ${euro(b.verbraucht)} von ${euro(b.gesamt)}${herkunft}`
      : `80 % des Budgets erreicht: ${euro(b.verbraucht)} von ${euro(b.gesamt)}${herkunft}`,
  };
}

/** Numéro du prochain Nachtrag d'un projet : N-001, N-002 … */
export function naechsteNachtragNr(nachtraege, projektId) {
  const n = (nachtraege || []).filter((x) => x.projektId === projektId).length + 1;
  return "N-" + String(n).padStart(3, "0");
}

/** n°108 + n°111 : LE BAUSTELLEN-REGISTER — classement STRICT.
 *  Deux entrées FUSIONNENT dès qu'elles partagent le même NOM, la même
 *  A-NUMMER ou la même PROJEKT-NR (transitif : A~B par le nom, B~C par
 *  l'A-Nummer → une seule ligne A+B+C). La ligne fusionnée rassemble
 *  TOUS ses numéros, additionne les Schichten, unit les semaines.
 *  Comparaisons insensibles à la casse/espaces. Le plan est la source. */
function baustellenRegisterRoh({ weeks = [] } = {}) {   // revue 11.11 (PJ2) : le calcul ; la porte exportée, retenue, est en fin de fichier
  const norm = (x) => clean(x).toLowerCase();
  // AUDIT 06.08 (JOSAN-P1-046) — la fusion etait PARTITIONNEE PAR KUNDE avant
  // meme de commencer : le meme chantier saisi une fois avec le client et une
  // fois sans (ou avec une autre graphie du client) tombait dans deux
  // partitions et ne fusionnait JAMAIS, meme avec le meme nom et la meme
  // A-Nummer. C'est precisement le doublon que le n°111 veut eliminer
  // (« la meme Baustelle en double parce qu'un jour porte le numero et
  // l'autre pas »). La fusion est donc GLOBALE ; le Kunde se resout PAR
  // CLUSTER a la fin — le plus frequent non vide l'emporte.
  const g = { index: new Map(), cluster: new Set() };
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    // n°116 : un Schicht storniert n'existe plus — nulle part, registre compris.
    if (clean(e.status) === "Storniert") continue;
    // les clés d'appartenance : nom / A-Nummer / Projekt-Nr
    const keys = [];
    if (norm(e.baustelle)) keys.push("n:" + norm(e.baustelle));
    if (norm(e.anr)) keys.push("a:" + norm(e.anr));
    if (norm(e.pnr)) keys.push("p:" + norm(e.pnr));
    if (!keys.length) keys.push("x:ohne");
    // trouver les clusters existants touchés par CES clés, et les fusionner
    const beruehrt = [...new Set(keys.map((k) => g.index.get(k)).filter(Boolean))];
    let c = beruehrt[0];
    if (!c) {
      c = { namen: new Map(), kunden: new Map(), anrs: new Set(), pnrs: new Set(), shareIds: new Set(),
        saps: new Set(), schichten: 0, wochen: new Set(), schluessel: new Set() };
      g.cluster.add(c);
    }
    for (const alt of beruehrt.slice(1)) {           // fusion transitive
      for (const [n, z] of alt.namen) c.namen.set(n, (c.namen.get(n) || 0) + z);
      for (const [n, z] of alt.kunden) c.kunden.set(n, (c.kunden.get(n) || 0) + z);
      for (const s of ["anrs", "pnrs", "shareIds", "saps", "wochen", "schluessel"])
        for (const v of alt[s]) c[s].add(v);
      c.schichten += alt.schichten;
      g.cluster.delete(alt);
      for (const k of alt.schluessel) g.index.set(k, c);
    }
    // absorber l'entrée courante
    const name = clean(e.baustelle) || "—";
    c.namen.set(name, (c.namen.get(name) || 0) + 1);
    if (clean(e.kunde)) c.kunden.set(clean(e.kunde), (c.kunden.get(clean(e.kunde)) || 0) + 1);
    if (clean(e.anr)) c.anrs.add(clean(e.anr));
    if (clean(e.pnr)) c.pnrs.add(clean(e.pnr));
    if (clean(e.shareId)) c.shareIds.add(clean(e.shareId));
    if (clean(e.sap)) c.saps.add(clean(e.sap));
    c.schichten++; c.wochen.add(w.tag);
    for (const k of keys) { c.schluessel.add(k); g.index.set(k, c); }
  }
  const jeKunde = new Map();
  for (const c of g.cluster) {
    // le Kunde le plus frequent NON VIDE parle pour le cluster
    const kunde = [...c.kunden.entries()].sort((a, b) => b[1] - a[1]).map((x) => x[0])[0] || "— ohne Kunde —";
    if (!jeKunde.has(kunde)) jeKunde.set(kunde, []);
    jeKunde.get(kunde).push({
      // le nom le plus fréquent porte la ligne ; les variantes restent visibles
      baustelle: [...c.namen.entries()].sort((a, b) => b[1] - a[1])[0][0],
      namen: [...c.namen.keys()],
      anrs: [...c.anrs].sort(), pnrs: [...c.pnrs].sort(),
      shareIds: [...c.shareIds].sort(), saps: [...c.saps].sort(),
      schichten: c.schichten, wochen: [...c.wochen].sort((a, b) => (+montagVonWeekTag(a) || 0) - (+montagVonWeekTag(b) || 0) || String(a).localeCompare(String(b))),   // P1 23.12 : dans le temps — en texte, « 02.11 » passait avant « 31.08 »
    });
  }
  return [...jeKunde.entries()].map(([kunde, eintraege]) => ({
    kunde,
    eintraege: eintraege.sort((a, b) => (b.schichten - a.schichten) || a.baustelle.localeCompare(b.baustelle)),
  })).sort((a, b) => a.kunde.localeCompare(b.kunde));
}

/** Les numéros (pnr/anr) vus dans le plan SANS projet — l'écran propose
 *  d'en créer un (Vorschlag, jamais automatique — n°34). */
export function unbekannteNummern({ weeks = [], projekte = [] } = {}) {
  const bekanntPnr = new Set((projekte || []).map((p) => clean(p.pnr).toLowerCase()).filter(Boolean));
  const bekanntAnr = new Set((projekte || []).flatMap((p) => p.anrs || []).map((a) => clean(a).toLowerCase()));
  const funde = new Map(); // pnr|anr -> {pnr, anr, kunde, baustelle}
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    if (clean(e.status) === "Storniert") continue; const pnr = clean(e.pnr), anr = clean(e.anr);   // m1/ba-04 (revue F12) : même règle que le registre (n°116) — une Schicht stornée ne propose pas de projet
    if (pnr && !bekanntPnr.has(pnr.toLowerCase())) {
      if (!funde.has("p:" + pnr.toLowerCase()))
        funde.set("p:" + pnr.toLowerCase(), { pnr, anr, kunde: e.kunde || "", baustelle: e.baustelle });
    } else if (!pnr && anr && !bekanntAnr.has(anr.toLowerCase())) {
      if (!funde.has("a:" + anr.toLowerCase()))
        funde.set("a:" + anr.toLowerCase(), { pnr: "", anr, kunde: e.kunde || "", baustelle: e.baustelle });
    }
  }
  return [...funde.values()];
}

// ============================================================
//  07.11.2026 · AUDIT PJ-02 — LA RÉFÉRENCE D'UN CANDIDAT SUIT L'HOMME, PAS SA
//  LIGNE. L'id d'un Einsatz est `${tag}_${bi}_${d}_${pi}` (woche.js) : `pi` est
//  le RANG de la ligne Personal dans le Kasten. Une ligne retirée au-dessus
//  décale tout le monde : l'Ausfall bezahlt déjà réclamé (N-001 eingereicht)
//  revenait comme non réclamé — une seconde créance au même client (Wortlaut
//  108 (5) : « toujours candidate », mais une fois). La ref stable garde le
//  jour et le Kasten, et remplace le rang par le NOM normalisé. woche.js ne
//  change pas : d'autres lecteurs y lisent l'id.
// ============================================================
export function einsatzRefStabil(a) {
  const teile = String((a && a.id) || "").split("_");
  if (teile.length < 4) return String((a && a.id) || "");
  const [d, bi] = [teile[teile.length - 2], teile[teile.length - 3]];
  const tag = teile.slice(0, teile.length - 3).join("_");
  return `${tag}|${bi}|${d}|${namensSchluessel(a && a.name)}`;
}
/** Une ref d'avant le 07.11.2026 : `af:`/`zt:` suivi d'un id d'Einsatz (rang de ligne compris). */
export function istAlteEinsatzRef(ref) {
  return /^(af|zt):.+_\d+_\d+_\d+$/.test(String(ref || ""));
}


// ============================================================
//  11.11.2026 · AUDIT MODUL PROJEKTE — LA LISTE RECALCULAIT TOUT À CHAQUE
//  FRAPPE. Chaque carte de l'étage 1 appelle `projektIst` (tout le plan,
//  `weekEinsaetze` semaine par semaine) puis `mitIstKorrektur` — à CHAQUE
//  rendu : une lettre dans « Neues Projekt », dans la recherche du registre ou
//  dans le catalogue refaisait Projets × Semaines. Le résultat ne dépend que du
//  plan, du projet, de son catalogue et du jour : tant que ces quatre-là sont
//  les MÊMES objets, on rend le MÊME résultat (react-query garde l'identité
//  d'un projet inchangé). Rien n'est retenu au-delà de la vie du plan et du
//  projet (WeakMap). En fin de fichier : logic.js est cité par numéro de ligne.
// ============================================================
const istMerker = new WeakMap();   // weeks -> WeakMap(projekt -> { katalog, heute, ist })
const leer = (o) => !o || Object.keys(o).length === 0;
export function projektIstGemerkt({ weeks = [], projekt, katalogKunde = {}, heute = null } = {}) {
  const rechne = () => mitIstKorrektur(projektIst({ weeks, projekt, katalogKunde, heute }), projekt, katalogKunde);
  if (!weeks || typeof weeks !== "object" || !projekt || typeof projekt !== "object") return rechne();
  let jeProjekt = istMerker.get(weeks);
  if (!jeProjekt) { jeProjekt = new WeakMap(); istMerker.set(weeks, jeProjekt); }
  const da = jeProjekt.get(projekt);
  if (da && da.heute === heute && (da.katalog === katalogKunde || (leer(da.katalog) && leer(katalogKunde)))) return da.ist;
  const ist = rechne();
  jeProjekt.set(projekt, { katalog: katalogKunde, heute, ist });
  return ist;
}

// ============================================================
//  11.11.2026 · REVUE PROJEKTE — PJ2 : LE REGISTRE REBÂTI À CHAQUE APPEL.
//  `baustellenRegister` parcourt TOUT le plan (chaque semaine, chaque
//  Einsatz) ; phasec/gruppe.js l'appelle à chaque recherche d'une grappe,
//  checkliste.js et `kundenVorschlag` aussi. Le plan ne se modifie jamais en
//  place (App.jsx : `weeks.slice()` puis remplacement ; `wocheAendern`
//  clone) : même tableau et mêmes semaines → même registre. On retient donc
//  le dernier résultat PAR TABLEAU (WeakMap, rien ne survit au plan), avec la
//  liste des semaines lues : un tableau qu'un appelant aurait allongé ou
//  dont il aurait remplacé une semaine se recalcule. Le registre rendu se
//  LIT (aucun appelant ne le modifie).
// ============================================================
const registerMerker = new WeakMap();   // weeks -> { wochen: [semaine…], reg }
export function baustellenRegister({ weeks = [] } = {}) {
  if (!Array.isArray(weeks)) return baustellenRegisterRoh({ weeks });
  const da = registerMerker.get(weeks);
  if (da && da.wochen.length === weeks.length && da.wochen.every((w, i) => w === weeks[i])) return da.reg;
  const reg = baustellenRegisterRoh({ weeks });
  registerMerker.set(weeks, { wochen: weeks.slice(), reg });
  return reg;
}
