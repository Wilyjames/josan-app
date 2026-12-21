// ============================================================
//  Module dateien — logique PURE (P6, Wortlaut §25 + PLAN-V2 §2.9/§4.3).
//
//  Deux surfaces s'appuient sur ces fonctions :
//   1. EINGANG (réception des fichiers classés) — « tout les profils
//      disposition recoivent tout mais classés » : chaque profil Dispo voit
//      les fichiers de SON domaine (klassifikation), avec un statut de suivi
//      neu → in_bearbeitung → bearbeitet → archiviert/geloescht.
//   2. BAUSTELLEN-POSTFACH (dossier complet du chantier) — regroupe AU MÊME
//      ENDROIT tout ce qui concerne UNE Baustelle : LN, Rechnung, Tankbelege
//      + consommation carburant, matériel, photos, Ereignisse, communication.
//
//  RÉTROCOMPATIBILITÉ : ce module ne fait que LIRE les sources existantes
//  (state:ln, state:fuelreq, state:antraege, state:qualis, state:lohn,
//  state:tankbelegzuordnung) — il n'en renomme ni n'en réécrit aucun champ.
//  Le suivi de statut vit dans un sidecar NEUF (state:dateien_status) et les
//  photos de chantier dans un sidecar NEUF (state:baustellenfotos).
//
//  Fonctions pures et testables sans React.
// ============================================================
import { tagGeplant, tagNachweisbar } from "../../lib/tagMarken.js";
import { clean } from "../../lib/format.js";
import { herkunftText } from "../../lib/herkunft.js";
import { abgeleiteteLnIndex, abgeleiteterLn } from "../../lib/dokument/abgeleitet.js";
import { sidFuer } from "../../lib/schichtId.js";
import { schreibWacheFehler } from "../verwaltung/components/schreibWache.js"; import { readFromKarte } from "../../data/backendFlag.js";   // 28.11 · ln:papier_haken_ln_1128
import { dayDate } from "../../lib/dates.js";
import { sichtBeobachten } from "../../lib/sichtBeobachten.js";   // REV 14
import { lnRecMitInhalt, lnRecAkzeptiert } from "../ln/logic.js";
import { kraftstoffProBaustelle } from "../kraftstoff/logic.js";
import { materialPlanStatus, keinMaterialAusgang } from "../material/logic.js"; import { nkSichtbarFuer, nkFuerBaustellen } from "../../lib/audit/nichtkonformitaeten.js";   // EXT-04 · PF2 · P016-F5

const normTitle = (s) => clean(s).toLowerCase().replace(/\s+/g, " ");

// n°116 — « lorsqu'un Schicht est storniert … tout ce qui le concerne est
// storniert dans TOUTE l'application ». UNE seule définition pour le module :
// le ciblage (`zielBefund`) et le dossier (`postfachBaustellen`) la partagent,
// et c'est leur divergence qui a fait le n°262. Le mot est comparé exactement —
// les `Ausfallschicht` gardent leur dossier, donc restent ciblables.
const tagStorniert = (D) => clean(D && D.status) === "Storniert";

// Toutes les Baustellen ciblées pour la Zuordnung LN/RE/Tankbeleg (Wortlaut
// 19.07 : « avant de zuordnen on choisit le Leistungszeitraum, le nom du
// chantier ET l'A-Nummer »). Filtre par nom ET par A-Nummer (chacun OPTIONNEL :
// vide = pas de filtre sur ce critère) parmi TOUTES les semaines, en ne gardant
// que les jours actifs qui tombent dans [vonISO, bisISO]. Renvoie, par cible,
// les jours couverts. Renvoie [] si aucun critère n'est fourni (garde-fou).
//
// ============================================================
//  19.08 · DÉFAUT n°262 — ON POUVAIT CLASSER UN DOCUMENT DANS UN DOSSIER
//  QUE PERSONNE NE PEUT OUVRIR.
//
//  MESURÉ EN PRODUCTION (Baustellen-Postfach, KW 07 · 15.02-21.02.27) :
//  `Baustelle (Name) = T12-C` + Zeitraum 15.02→21.02.27 annonçait
//  « 🎯 1 BAUSTELLE », alors que la liste des dossiers de cette semaine
//  n'offre QUE `T12-B` et `T12-D-APRES`. Le seul jour planifié de T12-C
//  (Mi 17.02, 08:00-16:00) est `Storniert`.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : DEUX fonctions du
//  MÊME module donnaient deux définitions du « jour actif d'un chantier ».
//  `postfachBaustellen` (plus bas) applique le n°116 — « lorsqu'un Schicht
//  est storniert … tout ce qui le concerne est storniert dans TOUTE
//  l'application » — et saute les jours stornierts ; le CIBLAGE, lui, ne
//  regardait pas le statut. Ce qu'on y déposait était donc écrit pour de
//  bon (`lnHochladen`, `boxManuellZuordnen`, `rechnung.zeitraumZuordnen`,
//  et les coches `ln`/`re` posées SUR LE JOUR ANNULÉ) sans qu'aucun écran
//  ne puisse jamais le montrer.
//
//  LA RÈGLE EST CELLE DU LECTEUR, mot pour mot : un jour storniert ne
//  reçoit plus rien. Elle n'est PAS étendue aux `Ausfallschicht` — le
//  dossier, lui, reste ouvert pour eux : les en exclure creuserait le trou
//  symétrique (un dossier qu'on voit mais qu'on ne peut plus remplir).
//
//  INVARIANT tenu par le banc `n262` : ciblable ⇒ le dossier existe.
// ============================================================
export function zielBefund(weeks, { name, anr, vonISO, bisISO }) {
  const von = vonISO ? new Date(vonISO + "T00:00:00") : null;
  const bis = bisISO ? new Date(bisISO + "T23:59:59") : null;
  const nName = name ? normTitle(name) : "";
  const nAnr = anr ? clean(anr) : "";
  if (!nName && !nAnr) return { ziele: [], storniert: [] };
  const out = [], storniert = [];
  (weeks || []).forEach((w, wi) => {
    const monday = w && w.monday ? new Date(w.monday) : null;
    ((w && w.blocks) || []).forEach((b, bi) => {
      if (!b) return; const bTitle = (b.titles || []).find(Boolean) || "";
      const bAnrs = new Set((b.days || []).map((D) => clean(D && D.anr)).filter(Boolean));
      if (nName && normTitle(bTitle) !== nName) return;
      if (nAnr && !bAnrs.has(nAnr)) return;
      const tage = []; let storniertImZeitraum = 0;
      for (let d = 0; d < 7; d++) {
        const D = b.days && b.days[d];
        // 16.10.2026 · BUGS-947 S101-4 — CETTE LIGNE AVAIT SA PROPRE
        // DEFINITION DU JOUR PLANIFIE. Elle testait `uhrzeit // kunde // anr`
        // a la main, quand tout le reste de ce fichier (l.165, l.202, l.353)
        // demande `tagGeplant`, qui accepte AUSSI la marque `marken.geplant`.
        // Un jour planifie par la seule marque — sans heure, sans client, sans
        // ANR — n'obtenait donc aucune cible ici : le depot d'un LN, d'une
        // Rechnung ou d'un Tankbeleg repondait « Keine Baustelle im Zeitraum »
        // devant un chantier qui est bien au plan. C'est exactement la
        // divergence qui avait fait le n°262, et le commentaire de
        // `postfachLn` la nomme dix lignes plus bas.
        if (!D || !tagGeplant(D)) continue;   // R34 · W1 : une CIBLE de dépôt, pas un jour à prouver — tagGeplant reste la règle ici
        // 16.10.2026 · BUGS-947 S101-5 — UNE SEULE BORNE DESARMAIT LE FILTRE
        // ENTIER. `von && bis && monday` : avec un `von` sans `bis` (ou
        // l'inverse), la periode ne filtrait RIEN et tous les jours du
        // chantier entraient dans les cibles. Chaque borne garde desormais sa
        // moitie, et une borne absente reste simplement ouverte.
        if (monday && (von || bis)) {
          const dd = dayDate(monday, d);
          if (!dd || (von && dd < von) || (bis && dd > bis)) continue;
        }
        // n°262 : le jour annulé ne reçoit rien — même règle que le dossier.
        if (tagStorniert(D)) { storniertImZeitraum++; continue; }
        tage.push(d);
      }
      // Le refus doit dire POURQUOI (décision 09.08) : le chantier existait
      // bien dans la période, c'est son jour qui est annulé.
      if (!tage.length) {
        if (storniertImZeitraum) storniert.push(bTitle || name);
        return;
      }
      out.push({ key: `${w.tag}|${bi}`, weekTag: w.tag, wi, bi, title: bTitle || name, tage });
    });
  });
  return { ziele: out, storniert };
}

export function zielBaustellen(weeks, kriterien) {
  return zielBefund(weeks, kriterien).ziele;
}

// EXT-26 · 28.10.2026 — Inhaber-Entscheid 18:5xZ (#28 6477775685), option (a).
// 19-FINAL reste : même nom + même A-Nr. + période = le même LN. Mais deux
// Kästen de la MÊME semaine qui travaillent le MÊME jour (Original et Kopie
// d'un « Duplizieren ») le reçoivent tous deux, et le dépôt doit le DIRE avant
// le clic, avec leur nombre. Rend le plus grand nombre de cibles qui partagent
// une semaine et un jour (0 quand aucune ne partage).
export function gleicherTagZiele(ziele) {
  const zahl = new Map();
  for (const z of ziele || []) for (const d of (z && z.tage) || []) {
    const k = `${z.weekTag}|${d}`;
    zahl.set(k, (zahl.get(k) || 0) + 1);
  }
  const max = Math.max(0, ...zahl.values());
  return max >= 2 ? max : 0;
}
export const GLEICHER_TAG_HINWEIS = (n, tt = (x) => x) =>
  `${n} ${tt("Kästen am selben Tag: Original und Kopie erhalten dasselbe LN")}`;

// ------------------------------------------------------------
//  Cycle de vie d'un fichier reçu (PLAN-V2 §2.9). L'archivage ne déplace
//  jamais le binaire (le path est immuable) ; le statut vit dans le sidecar.
//  « löschen » = soft-delete réversible (le binaire n'est pas purgé ici ;
//  la purge dure reste au Speicher étendu du LN-Management / cron P8).
// ------------------------------------------------------------
export const DATEI_STATUS = ["neu", "in_bearbeitung", "bearbeitet", "archiviert", "geloescht"];
export const DATEI_STATUS_META = {
  neu:            { label: "Neu",            ic: "●", chip: "blue" },
  in_bearbeitung: { label: "In Bearbeitung", ic: "◐", chip: "amber" },
  bearbeitet:     { label: "Bearbeitet",     ic: "✓", chip: "green" },
  archiviert:     { label: "Archiviert",     ic: "📦", chip: "slate" },
  geloescht:      { label: "Gelöscht",       ic: "🗑", chip: "red" },
};
export const statusMeta = (s) => DATEI_STATUS_META[s] || DATEI_STATUS_META.neu;

/** Statut de suivi effectif d'une entrée = overlay s'il existe, sinon le
 *  statut de départ dérivé de la source (un LN akzeptiert arrive « bearbeitet »). */
export function statusVon(eintrag, overlay = {}) {
  const o = overlay && overlay[eintrag.id];
  return (o && o.status) || eintrag.startStatus || "neu";
}

/** Titre d'un bloc de Kasten (premier titre renseigné de la semaine). */
const blockTitel = (week, bi) => {
  const b = week && week.blocks && week.blocks[bi];
  return (b && b.titles && b.titles.find(Boolean)) || ("Baustelle " + ((bi | 0) + 1));
};

// ------------------------------------------------------------
//  Baustellen-Postfach — assemblage du dossier d'UNE Baustelle (un bloc de
//  Kasten). Réutilise les données déjà en place (ln, kraftstoff, material).
// ------------------------------------------------------------
/** Toutes les Baustellen (Kästen) sélectionnables dans le Postfach.
 *  clé `${week.tag}|${bi}` — la MÊME que LN-Management & Kraftstoff. */
export function postfachBaustellen(weeks) {
  const out = [];
  for (const week of weeks || []) {
    if (!week || !week.blocks) continue;
    week.blocks.forEach((b, bi) => {
      const tage = []; if (!b) return;
      const anrs = new Set();
      // n°107 : les numéros de FACTURATION du Kasten — Projekt-Nr (tous les
      // clients), Share-ID + SAP-Nr (Projekte Fahrwegdienst/FWD).
      const pnrs = new Set(), shareIds = new Set(), saps = new Set();
      let kunde = "";
      // n°116 : « lorsqu'un Schicht est storniert … tout ce qui le concerne
      // est storniert dans TOUTE l'application ». Un jour storniert ne compte
      // plus dans le dossier du chantier — et un Kasten dont TOUS les jours
      // sont stornierts disparaît de la liste.
      for (let d = 0; d < 7; d++) {
        const D = (b.days && b.days[d]) || {};
        if (tagStorniert(D)) continue;
        if (tagNachweisbar(b, d)) tage.push(d);
        if (D.anr) anrs.add(clean(D.anr));
        if (D.pnr) pnrs.add(clean(D.pnr));
        if (D.shareId) shareIds.add(clean(D.shareId));
        if (D.sap) saps.add(clean(D.sap));
        if (!kunde && D.kunde) kunde = D.kunde;
      }
      if (!tage.length) return;
      out.push({
        key: `${week.tag}|${bi}`, weekTag: week.tag, wi: weeks.indexOf(week), bi,
        title: blockTitel(week, bi), addr: b.addr || "", kunde, rechnr: b.rechnr || "",
        anrs: [...anrs], pnrs: [...pnrs], shareIds: [...shareIds], saps: [...saps], tage,
        von: dayDate(week.monday, tage[0]), bis: dayDate(week.monday, tage[tage.length - 1]),
      });
    });
  }
  return out.sort((a, b) => ((a.von && a.von.getTime()) || 0) - ((b.von && b.von.getTime()) || 0)
    || a.title.localeCompare(b.title));
}

/** Retrouve une Baustelle par sa clé `${tag}|${bi}`. */
export function baustelleAusKey(weeks, key) {
  return postfachBaustellen(weeks).find((b) => b.key === key) || null;
}

/** Volet LN/RE du dossier : par jour actif { d, dd, ln, re, status } + totaux. */
export function postfachLn(week, bi, lnState = {}, dokumente = null) {
  const b = week && week.blocks && week.blocks[bi];
  if (!b) return { tage: [], ohneLn: 0, ohneRe: 0, komplett: false };
  const isX = (v) => clean(v).toUpperCase() === "X";
  // 516 : le Leistungsnachweis DÉRIVÉ du plan (507), rangé dans la
  // Dokumentenablage, compte comme LN du jour, exactement comme chez le
  // LN-Management (`lib/dokument/abgeleitet.js`, une lecture pour les deux).
  const abgeleitete = abgeleiteteLnIndex(dokumente);
  const tage = [];
  for (let d = 0; d < 7; d++) {
    const D = (b.days && b.days[d]) || {};
    if (!(tagNachweisbar(b, d))) continue;
    const rec = lnRecMitInhalt(lnState[`${week.tag}|${bi}|${d}`]);   // la coquille vide = pas de rec
    const abg = abgeleiteterLn(abgeleitete, sidFuer(D.sid, week.tag, bi, d));
    const lnVor = isX(D.ln) || (rec && (rec.st === "geprueft" || rec.st === "akzeptiert")) || !!abg;
    tage.push({
      d, dd: dayDate(week.monday, d), uhrzeit: D.uhrzeit || "", anr: D.anr || "",
      // « Le volet LN du dossier réclame un Lieferschein pour un jour ANNULÉ »
      // (02.09.2026, agents) — n°116 : le jour reste VISIBLE dans le dossier
      // avec son mot brut (n°259 : le dossier ne tait plus l'annulation), mais
      // il ne DOIT plus rien : personne n'est allé sur le chantier, aucun
      // Lieferschein n'existera jamais et aucune Rechnung n'est due. Sinon
      // l'écran réclame pour toujours un papier impossible et le dossier ne
      // peut PLUS être déclaré complet. Même définition que
      // `postfachBaustellen` (l.160) et `zielBefund` (l.90) — c'est leur
      // divergence qui avait fait le n°262.
      storniert: tagStorniert(D),
      status: D.status || "", ln: !!lnVor, re: isX(D.re),
      lnStatus: rec ? rec.st : (abg ? abg.lnStatus : ""), lnDatei: rec ? rec.fileId || null : null, lnName: rec ? rec.fname || "" : "",
      lnDokument: abg ? abg.dokument : null,
      // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ».
      lnHerkunft: rec ? herkunftText(rec) : "",
    });
  }
  const ohneLn = tage.filter((t) => !t.storniert && !t.ln).length;
  const ohneRe = tage.filter((t) => !t.storniert && !t.re).length;
  // « komplett » se juge sur les jours TRAVAILLÉS : un dossier dont tous les
  // jours sont annulés ne se déclare pas complet par forfait.
  const gearbeitet = tage.filter((t) => !t.storniert).length;
  return { tage, ohneLn, ohneRe, komplett: gearbeitet > 0 && ohneLn === 0 && ohneRe === 0 };
}

/** Volet Kraftstoff du dossier : conso agrégée + Tankbelege attribués au Kasten. */
export function postfachKraftstoff(fuelreq, kasten, tbZuordnung = {}, verbrauch = null) {
  if (!kasten) return { km: 0, liter: 0, betrag: 0, hatLiter: false, anfragenAnzahl: 0, belege: [] };
  const konso = kraftstoffProBaustelle(fuelreq, {
    namen: [kasten.title, kasten.addr], anrs: kasten.anrs || [],
    weekTag: kasten.weekTag, bi: kasten.bi, tankbelegZuordnung: tbZuordnung, verbrauch,
  });
  // Tankbelege dont la Zuordnung pointe sur CE Kasten (manuell ou multi-cibles).
  const S = fuelreq || {};
  const txById = new Map((S.transaktionen || []).map((t) => [t.id, t]));
  const anfById = new Map((S.anfragen || []).map((a) => [a.id, a]));
  const belege = [];
  for (const b of S.belege || []) {
    // n°436 — LE DOSSIER SUIT LA CORBEILLE, PAS LE FIL. Une pièce au
    // Papierkorb des Tankbelege ne compte déjà plus dans l'argent du chantier
    // (`kraftstoffProBaustelle` filtre `geloescht`) ; elle restait pourtant
    // LISTÉE ici, avec son 🗑, tant que sa Zuordnung tenait. La ligne
    // disparaissait donc parce qu'on coupait le fil en premier, et non parce
    // que la pièce était retirée : deux vérités pour un même Beleg.
    if (b.geloescht) continue;
    const z = (tbZuordnung || {})[b.id];
    if (!z) continue;
    const ziele = Array.isArray(z.ziele) ? z.ziele.map((x) => x.baustelleKey)
      : z.baustelleKey ? [z.baustelleKey] : [];
    if (!ziele.includes(kasten.key)) continue;
    const tx = txById.get(b.transaktionId) || null;
    const anf = tx ? anfById.get(tx.anfrageId) || null : null;
    belege.push({
      belegId: b.id, dateiId: b.dateiId || null,
      // 05.09.2026 — S51 « Ein Beleg, zweimal eingereicht » : le dossier de la
      // Baustelle promet « les Tankbelege » et n'en montrait qu'UNE PIÈCE par
      // Beleg (`dateiId`, la première). Le ticket photographié puis scanné se
      // range sur le MÊME Beleg avec deux fichiers (`dateien`, Bloc 16 / n°249)
      // et la seconde pièce n'avait aucun chemin depuis le dossier : ni
      // ouverture, ni preuve. Un Beleg, plusieurs pièces, UN SEUL montant —
      // c'est la liste des fichiers qui s'allonge, jamais la somme.
      dateien: (Array.isArray(b.dateien) && b.dateien.length
        ? b.dateien : [b.dateiId]).filter(Boolean),
      belegBetrag: b.belegBetrag != null ? b.belegBetrag : null,
      maName: (anf && anf.name) || clean(b.erfasstVon) || "", note: z.note || "",   // AUDIT 1111 · aup-dt-01 (VT #124) : un Beleg déposé sans demande nomme qui l'a déposé
      fahrt: (anf && (anf.zielAdresse || anf.besonderheitGrund)) || "",
      herkunft: herkunftText(z), // qui a rattaché ce Beleg au chantier, et quand
    });
  }
  return {
    km: konso.km, liter: konso.liter, betrag: konso.betrag, hatLiter: konso.hatLiter,
    anfragenAnzahl: (konso.anfragen || []).length, belege,
  };
}

/** Volet Material du dossier : lignes b.mat groupées par jour actif.
 *
 *  n°257 (18.08) — MÊME FAMILLE que l'aperçu Echtzeit : ce volet promet
 *  « mit Menge, Status und Standort » et affichait « — » pour les deux,
 *  parce qu'il lisait `m.status`, la surcharge MANUELLE, vide tant que
 *  personne ne l'a forcée. Le statut réel est dérivé des mouvements QR par
 *  `materialPlanStatus` ; on le lit, on ne le refait pas. Sans le magasin
 *  (appel historique à deux arguments), le comportement d'avant est gardé
 *  tel quel plutôt que d'inventer un statut. */
export function postfachMaterial(week, bi, { inventar = [], bewegungen = [], rueckgaben = [] } = {}) {
  const b = week && week.blocks && week.blocks[bi];
  const mat = (b && b.mat) || [];
  const titel = ((b && b.titles) || []).find(Boolean) || "";
  return mat
    .filter((m) => m && (clean(m.name) || clean(m.menge) || clean(m.status)))
    .map((m) => {
      const tag = +m.tag || 0;
      // n°259 (18.08) — LE DOSSIER TAISAIT L'ANNULATION DU JOUR.
      //
      // Wortlaut n°116 (06.08) : « lorsque un schicht est storniert ou
      // manuellement gelöscht..tout ce qui concerne le schicht doit etre
      // storniert ou geloscht dans toute l application ». La maison a écrit
      // la règle sous son nom métier — `keinMaterialAusgang(dayStatus)`
      // (`niemandVorOrt` : personne sur le chantier, donc rien ne sort du
      // Lager) — et QUATRE lecteurs l'appliquaient déjà : la Wochenbilanz
      // « Material im Einsatz », `stornoMaterial`, la pré-saisie d'Ausgabe
      // et la liste de pénurie. Ce volet-ci, le cinquième, ne lisait pas
      // le jour du tout : il affichait la position comme un matériel
      // ordinairement planifié, alors que le volet LN du MÊME dossier écrit
      // « Storniert » sur ce jour et que les Ereignisse l'annoncent.
      // Famille (ii) — une valeur que personne ne lit ici.
      //
      // On ne cache pas la ligne (un dossier ne perd pas de données) : le
      // jour parle par-dessus la dérivation QR, exactement comme le volet
      // voisin, avec le mot brut du plan (« Storniert », « Ausfallschicht »…)
      // — donc sans inventer ni statut ni traduction.
      const dayStatus = clean((b.days && b.days[tag] && b.days[tag].status) || "");
      const ohneAusgang = keinMaterialAusgang(dayStatus);
      // une ligne sans nom n'a pas de statut à dériver — elle n'est encore
      // rien ; lui coller « nicht im Bestand » serait un faux.
      const auto = clean(m.name) && (inventar || []).length
        ? materialPlanStatus(m, titel, inventar, bewegungen, rueckgaben) : null;
      return {
        d: tag, dd: dayDate(week.monday, tag),
        // JOSAN-P1-027 : l'unite accompagne la Menge partout — ici aussi.
        name: m.name || "", menge: m.menge || "", einheit: clean(m.einheit) || "",
        // 29.09.2026 · UPDATE 3 — LE POINTEUR VERS L'ARTICLE VOYAGE AVEC LA
        // LIGNE. Le volet reconstruit la position champ par champ, et
        // `artikelId` n'y était pas nommé : il disparaissait. Or c'est le SEUL
        // fait dur qui dise qu'une position est du matériel DE LA MAISON — la
        // Checkliste s'en sert pour ranger l'objet en section A ou B (« FA
        // fourni par une autre société et Sh2 fourni par JOSAN »). Sans lui,
        // le rangement retombait sur le nom, donc sur une graphie.
        artikelId: clean(m.artikelId) || "",
        //  16.10.2026 (ordre de Proprietaire) : la regle de la ligne voyage avec la
        //  position — planBedarf ne doit pas deviner ce que l'Einsatzleiter a dit.
        regel: m.regel === "taeglich" ? "taeglich" : "",
        dayStatus, ohneAusgang,
        status: ohneAusgang ? dayStatus : (m.status || (auto ? auto.status : "")),
        standort: m.standort || (auto ? auto.standort : ""),
      };
    })
    .sort((a, b2) => (a.d - b2.d) || String(a.name).localeCompare(String(b2.name)));
}

/** Volet Ereignisse : timeline dérivée des statuts de Schicht + Stellungnahmen.
 *  `stellungnahmen` = liste déjà filtrée pour cette Baustelle (passée par l'UI). */
export function postfachEreignisse(week, bi, stellungnahmen = [], nks = []) {   // EXT-04 · PF2 : + les Abweichungen (NK) du chantier
  const b = week && week.blocks && week.blocks[bi];
  const out = [];
  if (b) {
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      if (!(tagGeplant(D))) continue;
      const st = clean(D.status);
      const kr = clean(D.kritisch).toUpperCase() === "JA";
      if (!st && !kr) continue;
      let art = "info";
      if (kr || /storniert|ausfall|problem/i.test(st)) art = "warn";
      if (/erfolg/i.test(st)) art = "ok";
      out.push({
        dd: dayDate(week.monday, d), art,
        text: [kr ? "Kritisch" : "", st].filter(Boolean).join(" · ") || "Ereignis",
      });
    }
  }
  for (const s of stellungnahmen || []) {
    out.push({ dd: s.erstellt ? new Date(s.erstellt) : null, art: "warn",
      text: "Stellungnahme: " + (s.text || s.beschreibung || "").slice(0, 120) });
  }
  return [...out, ...nkEreignisse(nks)].sort((a, b2) => ((b2.dd && b2.dd.getTime()) || 0) - ((a.dd && a.dd.getTime()) || 0));
}

/** Équipe (dédupliquée) de la Baustelle sur toute la semaine — pour la
 *  communication (contacts) et l'en-tête du dossier. */
export function postfachTeam(week, bi, einsaetze, { nachId = false } = {}) {
  const seen = new Map();
  for (const e of einsaetze || []) {
    if (e.block !== bi || !e.name) continue;
    // M3 fix-gros2 n°10 (08.12, sous read_from doku:fix_gros2_1208) : deux homonymes = deux personnes, par leur maId.
    if (nachId) { const k = e.maId ? "id:" + e.maId : "n:" + e.name; if (!seen.has(k)) seen.set(k, { name: e.name, funktion: e.funktion || "", maId: e.maId || "" }); continue; }
    if (!seen.has(e.name)) seen.set(e.name, { name: e.name, funktion: e.funktion || "" });
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// ------------------------------------------------------------
//  EXT-04 · PF2 (28.10.2026) — LES ÉCARTS DU CHANTIER SONT DES ÉREIGNISSE.
//  Écran-Test Staging : le Baustellen-Postfach montrait le statut des jours
//  et les Stellungnahmen, jamais une Nichtkonformität (Abweichung) pourtant
//  rangée sous ce chantier. `nks` = les dossiers du registre déjà filtrés
//  par l'appelant (chantier + ce que le profil a le droit de voir). Un écart
//  clos ou vérifié efficace se lit « ok », tout autre reste « warn ».
//  Posé en FIN de fichier : les lignes citées au-dessus ne bougent pas.
// ------------------------------------------------------------
const NK_ERLEDIGT = ["geschlossen", "wirksamkeit_geprueft"];
function nkEreignisse(nks) {
  return (Array.isArray(nks) ? nks : []).filter((n) => n && n.id).map((n) => {
    const t = Date.parse(n.erfasstAm || "");
    const erledigt = NK_ERLEDIGT.includes(n.status);
    return { dd: Number.isFinite(t) ? new Date(t) : null, art: erledigt ? "ok" : "warn", nk: n.id,
      text: "Abweichung: " + String(n.titel || "").slice(0, 120) + (erledigt ? " · erledigt" : " · offen") };
  });
}

/** Les dossiers NK de CE chantier que CE profil peut voir : la règle de
 *  visibilité du registre (`nkSichtbarFuer`), puis le chantier
 *  (`nkFuerBaustellen`, la même autorité que l'Audit-Probe de l'Akte). */
export function postfachNks(alle, { titel = "", drole = "", person = null, schreibRechte = null } = {}) {
  const sichtbar = nkSichtbarFuer(Array.isArray(alle) ? alle : [], { drole, person, schreibRechte });
  const ids = new Set(nkFuerBaustellen(sichtbar, { namen: [titel] }).map((x) => x.id));
  return sichtbar.filter((n) => n && ids.has(n.id));
}

// ------------------------------------------------------------
//  11.11.2026 · MOD-DATEIEN 5 — LA CORBEILLE DES PHOTOS EST CELLE DU KASTEN
//  OUVERT. L'écran la charge par un effet, sans annulation : en passant vite
//  du Kasten A au Kasten B, la réponse lente de A arrivait après celle de B et
//  la corbeille de A s'affichait sous B — « Wiederherstellen » répondait alors
//  « Foto nicht im Papierkorb ». Chaque pièce de corbeille porte son Kasten
//  (`baustelleKey`, écrit par `fotoLoeschen`) : l'écran ne montre que celles
//  du Kasten ouvert, quelle que soit la réponse arrivée en dernier.
// ------------------------------------------------------------
export function fotoKorbVon(korb, kastenKey) {
  if (!kastenKey) return [];
  return (Array.isArray(korb) ? korb : []).filter((f) => f && f.baustelleKey === kastenKey);
}

// ------------------------------------------------------------
//  11.11.2026 · REV-DATEIEN 1 — LA CORBEILLE D'UN KASTEN NE S'EFFACE PAS PAR
//  CELLE D'UN AUTRE. `fotoKorbVon` (MOD-DATEIEN 5) filtre au rendu, mais l'état
//  gardait la DERNIÈRE réponse arrivée : la réponse lente de A, arrivée après
//  celle de B, remplaçait la liste de B — filtrée sous B, elle rendait une
//  corbeille VIDE alors que B en a une. Chaque réponse ne remplace donc que les
//  pièces de SON Kasten ; `fotoKorbVon` choisit ensuite celles du Kasten ouvert.
// ------------------------------------------------------------
export function fotoKorbMischen(alt, kastenKey, neu) {
  const rest = (Array.isArray(alt) ? alt : []).filter((f) => f && f.baustelleKey !== kastenKey);
  return [...rest, ...(Array.isArray(neu) ? neu : []).filter((f) => f && f.baustelleKey === kastenKey)];
}

// ------------------------------------------------------------
//  11.11.2026 · REV-DATEIEN 2 — TRANCHÉ (D7 de l'audit) : UN ZEITRAUM SANS
//  BORNE NE VISE PAS TOUT LE PASSÉ. Le panneau « Dokument hinzufügen » remet
//  les dates du Kasten ouvert ; vider « von » (ou « bis ») laissait la borne
//  ouverte, et `zielBefund` (qui la tolère, S101-5) visait alors TOUTES les
//  semaines antérieures du chantier : un LN, une Rechnung ou un Tankbeleg
//  partait sur des dizaines de Kästen. Le DÉPÔT exige les deux bornes ; la
//  règle de `zielBefund` elle-même ne change pas pour ses autres appelants.
// ------------------------------------------------------------
export const ZEITRAUM_FEHLT = "Einsatzzeitraum unvollständig — „von“ und „bis“ angeben";
export function ablageZiele(weeks, { name, anr, vonISO, bisISO } = {}) {
  if (!clean(vonISO) || !clean(bisISO)) return { ziele: [], storniert: [], ohneZeitraum: true };
  return zielBefund(weeks, { name, anr, vonISO, bisISO });
}

// ------------------------------------------------------------
//  11.11.2026 · REV-DATEIEN 3 — TRANCHÉ (D8 de l'audit) : OUVRIR UNE PIÈCE NE
//  JETTE PAS, ET HORS LIGNE NE DIT PAS « GELÖSCHT ». `getFile` pouvait rejeter
//  (promesse sans `catch` dans la vignette et dans « öffnen ») ; et hors ligne
//  la lecture rend `null`, que l'écran traduisait « Datei nicht gefunden (evtl.
//  gelöscht) » — une pièce bien là, annoncée détruite. On distingue : hors
//  ligne → le dire ; sinon le mot d'avant. Ne rejette jamais.
// ------------------------------------------------------------
export const DATEI_OFFLINE = "Offline — die Datei lässt sich gerade nicht laden. Mit Netz erneut öffnen.";
export const DATEI_FEHLT = "Datei nicht gefunden (evtl. gelöscht)";
export const DATEI_NICHT_LADBAR = "Die Datei lässt sich gerade nicht laden — bitte erneut öffnen.";
export async function dateiLaden(laden, fileId, online = true) {
  let datei = null, geworfen = false;
  try { datei = await laden(fileId); } catch { geworfen = true; }
  if (datei) return { datei, fehler: "" };
  return { datei: null, fehler: online === false ? DATEI_OFFLINE : geworfen ? DATEI_NICHT_LADBAR : DATEI_FEHLT };
}
// ------------------------------------------------------------
//  11.11.2026 · P016-F5 — UN DÉPÔT RÉUSSI NE CRIE PAS « KEINE BERECHTIGUNG ».
//  Le dépôt d'un LN au Postfach pose aussi la marque `ln = "X"` sur les jours
//  du plan. Le Teamleiter peut déposer (garde `dateien`) mais pas écrire le
//  plan : `updateWeek` était refusé et l'écran affichait une erreur après un
//  dépôt réussi. La marque n'est posée que si la porte du plan l'accepte ; le
//  LN se lit de toute façon depuis state:ln (`postfachLn`). Aucun droit ne
//  change : qui ne pouvait pas écrire le plan ne l'écrit toujours pas.
// ------------------------------------------------------------
// ------------------------------------------------------------
//  28.11.2026 · AUDIT APP LOT LN — LA CROIX LN DU PAPIER, POSÉE PAR QUI JUGE LE LN.
//  Le dépôt papier du LN-Management au Postfach (« erhalten » = accepté) ne posait pas la
//  croix LN du plan : le profil lnb n'a pas `plan`. Or l'écran 07 la pose pour ce même profil
//  (useLnManagement.akzeptieren / lnSelbstHochladen, colonne ln_nr permise au serveur), et le
//  serveur R9 (read_from["db:pflichten"] = "ein") refuse ensuite toute RE d'un jour sans croix :
//  « Rechnung zuordnen » de la box retombe en « der Plan wurde nicht gespeichert ».
//  Mesuré en prod (lecture seule, 28.11) : 4 LN « whatsapp » du Postfach, sans croix.
//  Clé NEUVE, ÉTEINTE : `ln:papier_haken_ln_1128`. AUS (absente, autre valeur, carte
//  illisible) = la garde d'hier, octet pour octet. AN = la croix LN passe aussi pour qui écrit
//  le domaine `ln` (jamais pour le Teamleiter : ni `plan` ni `ln`). Fiche :
//  docs/schalter/ln-papier-haken-ln-1128.md. Banc : src/__tests__/app-audit-ln/.
// ------------------------------------------------------------
export const LN_PAPIER_HAKEN_SCHALTER = "ln:papier_haken_ln_1128";
function lnMarkeDurchLnRecht() {
  try { if (readFromKarte()[LN_PAPIER_HAKEN_SCHALTER] !== "an") return false; } catch { return false; }
  return !schreibWacheFehler("ln", "lnMarke");
}
export function lnPlanMarkeSetzen(updateWeek, z) {
  if (typeof updateWeek !== "function" || !z || (schreibWacheFehler("plan", "lnMarke") && !lnMarkeDurchLnRecht())) return false;
  updateWeek(z.wi, (ww) => {
    const b = ww && ww.blocks && ww.blocks[z.bi]; if (!b) return;
    (z.tage || []).forEach((d) => { if (b.days && b.days[d]) b.days[d].ln = "X"; });
  });
  return true;
}

// P016-F5, même famille : la facture rattachée (`rechnr`, croix RE) et les
// retraits LN/RE touchent aussi le plan. Même garde : le registre fait foi,
// le plan ne reçoit la marque que de qui peut l'écrire.
export function planSchreiben(updateWeek, wi, fn) {
  if (typeof updateWeek !== "function" || schreibWacheFehler("plan", "postfachMarke")) return false;
  updateWeek(wi, fn);
  return true;
}

// ------------------------------------------------------------
//  11.11.2026 · REV 13 (P023-F4) — LA PHRASE NOMME CE QUI EST OFFERT.
//  « Dokument hinzufügen » filtrait ses choix par les droits, mais la phrase
//  restait fixe : l'Einsatzleitung, qui ne reçoit que « Foto », lisait
//  « Leistungsnachweis, Rechnung, Tankbeleg oder Foto … mit Einsatzzeitraum ».
//  La phrase suit maintenant les choix ; le Zeitraum n'est annoncé que si une
//  pièce offerte en demande un (la photo va au dossier ouvert, sans Zeitraum).
//  Les quatre pièces → la phrase d'avant, mot pour mot.
// ------------------------------------------------------------
const HINZUFUEGEN_WORT = { ln: "Leistungsnachweis", rechnung: "Rechnung", tankbeleg: "Tankbeleg", foto: "Foto" };
export function hinzufuegenSatz(typen, tt = (x) => x) {
  const da = Object.keys(HINZUFUEGEN_WORT).filter((k) => Array.isArray(typen) && typen.includes(k));
  if (!da.length) return "";
  const worte = da.map((k) => tt(HINZUFUEGEN_WORT[k]));
  const liste = worte.length > 1 ? `${worte.slice(0, -1).join(", ")} ${tt("oder")} ${worte[worte.length - 1]}` : worte[0];
  const zeitraum = da.some((k) => k !== "foto");
  return `${liste} ${tt("zu dieser Baustelle hinzufügen")}${zeitraum ? ` — ${tt("mit Einsatzzeitraum")}.` : "."}`;
}

// ------------------------------------------------------------
//  11.11.2026 · REV 14 — LA VIGNETTE NE LIT SON FICHIER QU'EN ENTRANT EN VUE.
//  MESURÉ : `FotoThumb` lisait `file:<id>` (l'image entière) dès son montage.
//  Un Kasten de 40 photos + 12 à la corbeille (repliée) lançait 52 lectures à
//  l'ouverture du dossier, alors que FOTOS est sa dernière section. La règle
//  de la maison (`sichtBeobachten`, marge 300 px) déclenche la lecture à
//  l'entrée en vue ; un `<details>` fermé n'est jamais « en vue ». Sans
//  IntersectionObserver, lecture immédiate comme hier. Rend le nettoyage :
//  après lui, rien n'est lu ni rendu (composant démonté).
// ------------------------------------------------------------
export function fotoBeiSichtLaden(el, fileId, laden, onDatei, { IO, marge = "300px" } = {}) {
  let lebt = true;
  const opt = IO === undefined ? { marge } : { marge, IO };
  const ab = sichtBeobachten(el, () => {
    if (!lebt) return;
    dateiLaden(laden, fileId).then((r) => { if (lebt && onDatei) onDatei(r.datei); });
  }, opt);
  return () => { lebt = false; ab(); };
}
// Le clic sur une vignette : la pièce déjà lue s'ouvre telle quelle ; sinon on
// la lit maintenant (avant REV 14, un clic avant la fin du chargement — ou sur
// une pièce illisible — ne faisait rien et ne disait rien).
export async function fotoOeffnen(datei, fileId, laden, online = true) {
  if (datei) return { datei, fehler: "" };
  return dateiLaden(laden, fileId, online);
}

// ------------------------------------------------------------
//  11.11.2026 · BA-06 T1 — UN JOUR DÉJÀ GEPRÜFT NE FAIT PLUS ÉCHOUER LE DÉPÔT.
//  La porte `lnHochladen` (ln/managementRepository.js, rev-ln P092-3) refuse
//  de remplacer un LN accepté sans `ersetzenBestaetigt`. Le Postfach dépose sur
//  N cases : il sépare d'abord celles qui portent un LN accepté (à confirmer)
//  des cases libres. La porte reste juge ; ceci ne fait que préparer la question.
// ------------------------------------------------------------
export const lnZielKey = (z) => `${z.weekTag}|${z.bi}|${(z.tage || [])[0]}`;
export function lnZieleTeilen(ziele, lnState) {
  const ln = lnState && typeof lnState === "object" ? lnState : {};
  const geprueft = []; const frei = [];
  for (const z of ziele || []) (lnRecAkzeptiert(ln[lnZielKey(z)]) ? geprueft : frei).push(z);
  return { geprueft, frei };
}
