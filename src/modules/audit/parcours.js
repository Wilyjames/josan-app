// ============================================================
//  11.11.2026 · M2 — L'AUDIT EN PARCOURS GUIDÉ (interrupteur
//  `audit:parcours_gefuehrt`, AUS par défaut).
//
//  DEMANDE DU PROPRIÉTAIRE : « Transformer l'audit en parcours guidé […]
//  l'Audit-Mappe est actuellement vide et l'entrée commence par un titre à
//  saisir. Je proposerais un démarrage guidé : choisir le périmètre,
//  sélectionner les chantiers, reprendre les preuves disponibles, afficher les
//  manques, attribuer les corrections et préparer le dossier de contrôle. Une
//  correction devrait ensuite avoir une preuve d'efficacité, au-delà du statut
//  « terminé ». »
//
//  CE FICHIER EST LA LOGIQUE PURE DU PARCOURS. Il ne lit aucun magasin et ne
//  rend aucun écran. Il ne juge rien de neuf non plus :
//    · la chaîne de preuve est celle de la Mappe (`lib/audit/auditMappe.js`,
//      `mappeQuellen.js`) — calculée ici comme l'écran classique la calcule ;
//    · les trois phases sont celles du QM (`QM_PHASEN`, qmLage.js) ;
//    · les exigences sont celles de la matrice DB (`lib/audit/db-anforderungen.js`),
//      reliées aux maillons par leurs SOURCES (`DB_QUELLEN`), pas par une table
//      de jugement ;
//    · le statut d'une correction est `nkStatus` (lib/audit/nichtkonformitaeten.js),
//      lu et dit autrement, JAMAIS doublé d'un second statut ;
//    · les indicateurs sont `auditKennzahlen` (lib/audit/kennzahlen.js), qui
//      n'avait jusqu'ici aucun appelant dans l'application.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { clean } from "../../lib/format.js";
import { isoDay, berlinTag, berlinTagPlus, anzeigeTag, isoTageLesbar } from "../../lib/dates.js";
import {
  MAILLONS, MAILLON_STAND, ketteFuer, gleisBefunde, befundeZusammenfuehren, umfangWaehlen,
} from "../../lib/audit/auditMappe.js";
import { DB_ANFORDERUNGEN } from "../../lib/audit/db-anforderungen.js";
import { NK_ERGEBNIS_WORT, nkErgebnis, nkStatus, nkFuerBaustellen } from "../../lib/audit/nichtkonformitaeten.js";
import { auditKennzahlen } from "../../lib/audit/kennzahlen.js";
import { QM_PHASEN } from "./qmLage.js";
import { mappeBaustellen, baustellenAusWochen, mappeZusammenfuehren, wochenBefunde, mitMessHinweisen } from "./mappeQuellen.js";

const txt = (v) => clean(v);

// ------------------------------------------------------------
//  L'INTERRUPTEUR. Lu par la carte `read_from` (backendFlag.js), comme les
//  autres interrupteurs client. Valeur ON : "ein". Absent, illisible, ou toute
//  autre valeur : AUS — l'Audit-Mappe d'aujourd'hui, inchangée.
// ------------------------------------------------------------
export const PARCOURS_SCHALTER = "audit:parcours_gefuehrt";

export function auditParcoursAn(karte = null) {
  try {
    const k = karte || readFromKarte();
    return !!k && k[PARCOURS_SCHALTER] === "ein";
  } catch { return false; }
}

/** Les six pas, dans l'ordre de celui qui prépare un contrôle. */
export const PARCOURS_SCHRITTE = Object.freeze([
  { n: 1, code: "umfang", wort: "Umfang" },
  { n: 2, code: "baustellen", wort: "Baustellen" },
  { n: 3, code: "nachweise", wort: "Nachweise übernehmen" },
  { n: 4, code: "luecken", wort: "Lücken" },
  { n: 5, code: "korrekturen", wort: "Korrekturen zuweisen" },
  { n: 6, code: "pruefmappe", wort: "Prüfmappe" },
]);

// ------------------------------------------------------------
//  LES MAILLONS DANS LES TROIS PHASES DU CHANTIER. Lu sur les phrases mêmes de
//  `QM_PHASEN` : « Vor der Baustelle » nomme Qualifikationen, Unterweisung,
//  Sicherungsplan, Material ; « Auf der Baustelle » Kontrolle, Feststellung,
//  Abweichung ; « Nach der Baustelle » Leistungsnachweis, Wirksamkeit,
//  Nachweis-Paket. Le contrat (Auftrag), la Betra, la Fortbildung et la PSA se
//  préparent avant ; qui était là (Besetzung) se constate sur place.
// ------------------------------------------------------------
export const MAILLON_PHASE = Object.freeze({
  auftrag: "plan", sicherungsplan: "plan", betra: "plan", qualifikation: "plan",
  fortbildung: "plan", unterweisung: "plan", psa: "plan", material: "plan",
  besetzung: "befund", kontrolle: "befund", abweichungen: "befund",
  leistungsnachweis: "beleg", paket: "beleg",
});

// ------------------------------------------------------------
//  LES MAILLONS ET LES EXIGENCES DB, PAR LEURS SOURCES. Un maillon sert une
//  exigence quand la source qui le mesure figure parmi les sources de preuve
//  de cette exigence (`DB_ANFORDERUNGEN[].quellen`). Un maillon dont aucune
//  source n'est nommée par la matrice (Auftrag, Sicherungsplan, Betra, PSA,
//  Material) ne se range sous aucune exigence : il se montre à part, au lieu
//  d'être rangé au hasard.
// ------------------------------------------------------------
export const MAILLON_DB_QUELLEN = Object.freeze({
  auftrag: [], sicherungsplan: [], betra: [], psa: [], material: [],
  besetzung: ["zeitbefund"],
  qualifikation: ["qualifikation"],
  fortbildung: ["qualifikation"],
  unterweisung: ["unterweisung"],
  kontrolle: ["kontrolle"],
  abweichungen: ["nichtkonformitaeten"],
  leistungsnachweis: ["leistungsnachweis", "ln_deckung"],
  paket: ["nachweis_paket"],
});

/** Les codes d'exigence (V1 … M12) qu'un maillon sert. */
export function anforderungenFuerGlied(code) {
  const q = new Set(MAILLON_DB_QUELLEN[txt(code)] || []);
  if (!q.size) return [];
  return DB_ANFORDERUNGEN.filter((a) => a.quellen.some((s) => q.has(s))).map((a) => a.code);
}

/** Le titre que le parcours propose : type + période (+ client). Modifiable. */
export function titelVorschlag({ artWort = "", von = "", bis = "", kunde = "" } = {}) {
  const zeit = von || bis ? `${von ? anzeigeTag(von) : "…"} – ${bis ? anzeigeTag(bis) : "…"}` : "";
  return [txt(artWort) || "Audit", txt(kunde), zeit].filter(Boolean).join(" · ");
}

/** Les chantiers que la Mappe peut prendre, depuis les projets : une ligne par
 *  A-Nummer. `null` tant que les projets ne sont pas lus. (Même lecture que
 *  l'écran classique, AuditMappe.jsx.) */
export function baustellenAusProjekten(projekte) {
  if (!Array.isArray(projekte)) return null;
  const vu = new Map();
  for (const p of projekte) {
    if (!p) continue;
    for (const a of Array.isArray(p.anrs) ? p.anrs : []) {
      const an = txt(a);
      if (!an || vu.has(an)) continue;
      vu.set(an, {
        aNummer: an, name: txt(p.titel) || null, kunde: txt(p.kunde) || null,
        von: txt(p.zeitraum && p.zeitraum.von) || null, bis: txt(p.zeitraum && p.zeitraum.bis) || null,
      });
    }
  }
  return [...vu.values()];
}

/** Les chantiers lus (projets + Wochenplan), `undefined` tant que les projets
 *  ne sont pas lus, `null` s'ils sont illisibles — comme l'écran classique. */
export function parcoursBaustellen(projekte, quellen) {
  if (projekte === undefined) return undefined;
  return mappeBaustellen(baustellenAusProjekten(projekte), quellen ? baustellenAusWochen(quellen.weeks) : null);
}

/** Le pas 2 en aperçu : les chantiers de la période (et du client), avant
 *  tout enregistrement. Le tirage réel se fait dans le magasin. */
export function baustellenDerPeriode(baustellen, { von = "", bis = "", kunde = "" } = {}) {
  if (!Array.isArray(baustellen)) return [];
  const zeitraum = von || bis ? { von: von || null, bis: bis || null } : null;
  return umfangWaehlen(baustellen, { zeitraum, kunde }).baustellen;
}

/** LA CHAÎNE DE PREUVE DE LA MAPPE, chantier par chantier — le calcul même de
 *  l'écran classique (AuditMappe.jsx, `ketten`), sorti ici pour le parcours. */
export function kettenFuerMappe({ mappe, baustellen, quellen, heute = null }) {
  if (!mappe) return [];
  const stichtag = (mappe.auswahl && mappe.auswahl.zeitraum && mappe.auswahl.zeitraum.bis) || heute || isoDay(new Date());
  const bekannte = new Set((baustellen || []).filter((b) => b.quelle !== "wochenplan").map((b) => b.aNummer));
  return mappeZusammenfuehren(mappe.baustellen, baustellen).map((b) => {
    const gleis = gleisBefunde(mappe.gleis[b.aNummer], stichtag);
    const woche = quellen ? wochenBefunde({ aNummer: b.aNummer, planSchluessel: b.planSchluessel || [], stichtag, ...quellen }) : {};
    const gemessen = { ...woche, ...gleis.befunde };
    if (Array.isArray(baustellen) && bekannte.has(b.aNummer)) gemessen.auftrag = MAILLON_STAND.DA;
    const kette = ketteFuer(b, mitMessHinweisen(befundeZusammenfuehren(gemessen, mappe.hand[b.aNummer]), woche));
    const glieder = (kette.glieder || []).map((g) => (g.herkunft === "gemessen" && woche[`${g.code}_kurz`] ? { ...g, kurz: woche[`${g.code}_kurz`] } : g));
    return { ...kette, glieder, gleis: gleis.detail };
  });
}

/** PAS 3 — LES PREUVES REPRISES, rangées par phase. Rien n'est écrit : les
 *  sources de l'app sont relues, et ce qu'elles prouvent est « übernommen ». */
export function nachweiseNachPhase(ketten) {
  const summe = { gemessen: 0, hand: 0, offen: 0 };
  const baustellen = (Array.isArray(ketten) ? ketten : []).map((k) => {
    const phasen = QM_PHASEN.map((p) => ({
      code: p.code, wort: p.wort,
      glieder: (k.glieder || []).filter((g) => MAILLON_PHASE[g.code] === p.code),
    }));
    for (const g of k.glieder || []) {
      if (g.stand === MAILLON_STAND.DA && g.herkunft === "gemessen") summe.gemessen += 1;
      else if (g.stand === MAILLON_STAND.DA) summe.hand += 1;
      else summe.offen += 1;
    }
    return { aNummer: k.aNummer, baustelle: k.baustelle, da: k.da, fehlt: k.fehlt, ungemessen: k.ungemessen, phasen };
  });
  return { baustellen, summe };
}

/** PAS 4 — LES MANQUES PAR EXIGENCE. `gewaehlt` vide : toutes les exigences.
 *  Un manque dont le maillon ne sert aucune exigence va dans `ohneZuordnung`. */
export function lueckenJeAnforderung(lueckenListe, gewaehlt = []) {
  const wahl = new Set((gewaehlt || []).map(txt).filter(Boolean));
  const anforderungen = DB_ANFORDERUNGEN.filter((a) => !wahl.size || wahl.has(a.code));
  const je = anforderungen.map((a) => ({
    code: a.code, anforderung: a.anforderung,
    luecken: (lueckenListe || []).filter((l) => anforderungenFuerGlied(l.glied).includes(a.code)),
  }));
  const ohneZuordnung = (lueckenListe || []).filter((l) => !anforderungenFuerGlied(l.glied).length);
  return { je, ohneZuordnung };
}

/** La référence d'un manque dans le registre des écarts : la Mappe, le
 *  chantier, le maillon. Elle sert de `herkunftRef` à la NK d'origine
 *  « audit », et c'est par elle que le parcours retrouve la correction. */
export const lueckeRef = (mappeId, aNummer, glied) => `${txt(mappeId)}:${txt(aNummer)}:${txt(glied)}`;

/** La NK qui porte la correction d'un manque, ou `null`. La plus récente
 *  d'abord (une récidive après clôture est un fait neuf). */
export function korrekturFuer(nks, ref) {
  if (!Array.isArray(nks)) return null;
  const eigene = nks.filter((n) => n && n.herkunft && n.herkunft.art === "audit" && txt(n.herkunft.ref) === txt(ref));
  if (!eigene.length) return null;
  return eigene.slice().sort((a, b) => txt(b.erfasstAm).localeCompare(txt(a.erfasstAm)))[0];
}

const STAND_TEXT = { [MAILLON_STAND.DA]: "vorhanden", [MAILLON_STAND.FEHLT]: "fehlt", [MAILLON_STAND.UNGEMESSEN]: "nicht gemessen" };

/** La mesure que le parcours propose pour un manque (modifiable). */
export const massnahmeVorschlag = (l) => `Nachweis „${txt(l && l.wort)}“ für ${txt(l && l.aNummer)} beschaffen`;

/** PAS 5 — UNE CORRECTION POUR UN MANQUE, PAR LES PORTES DU REGISTRE.
 *  ① la Nichtkonformität d'origine « audit » (référence : Mappe, chantier,
 *     maillon), si elle n'existe pas déjà — le registre refuse le doublon
 *     (`schon_erfasst`) et rend l'id, que l'on reprend ;
 *  ② la mesure, avec responsable et échéance (`massnahmeHinzufuegen`), sous la
 *     clef d'envoi `ruf` : un second départ du même clic ne pose pas deux
 *     mesures. Les refus du registre (sans nom, sans délai, droit) remontent
 *     tels quels. */
export async function korrekturZuweisen({ register, mappe, luecke, nks = null, text = "", verantwortlich = "", frist = "", ruf = null, verantwortlichId = null }) {   // M3 08.12 gros-3 n°8 : l'ID du responsable (seulement sous projekte:fix_gros3_1208)
  const l = luecke || {};
  const ref = lueckeRef(mappe.id, l.aNummer, l.glied);
  let nk = korrekturFuer(nks, ref);
  if (!nk) {
    const e = await register.erfassen({
      herkunft: "audit", herkunftRef: ref,
      ziel: { art: "baustelle", id: txt(l.aNummer), bezeichnung: txt(l.baustelle) || txt(l.aNummer) },
      titel: `Audit-Lücke: ${txt(l.wort)}`,
      beschreibung: [txt(l.aNummer), txt(l.baustelle), STAND_TEXT[l.stand] || txt(l.stand), isoTageLesbar(txt(l.hinweis)), txt(mappe.titel)].filter(Boolean).join(" · "),
    });
    if (e && e.refus && e.refus.code !== "schon_erfasst") return e;
    nk = e && e.nichtkonformitaet ? e.nichtkonformitaet : { id: e.refus.id };
  } else if (lebendeMassnahme(nk)) {
    return { art: "massnahme", unveraendert: true, nichtkonformitaet: nk };
  }
  return register.massnahmeHinzufuegen({
    id: nk.id, art: "korrektur", text: txt(text) || massnahmeVorschlag(l), verantwortlich, frist, clientRequestId: ruf, ...(verantwortlichId ? { verantwortlichId } : {}),
  });
}

// ------------------------------------------------------------
//  « ERLEDIGT » N'EST PAS « WIRKSAM ».
//
//  Le registre le dit depuis S5 (« une correction déclarée n'est pas une
//  efficacité vérifiée ») ; le parcours le dit avec les mots du propriétaire.
//  Le mot se LIT sur `nkStatus`, il ne se pose pas : aucun second statut.
//    massnahmen          → « offen »
//    korrektur_gemeldet  → « erledigt, Wirksamkeit offen »
//    wirksamkeit_geprueft→ « wirksam »  (le registre exige une preuve datée)
//    wirksamkeit_fehlgeschlagen → « nicht wirksam »
// ------------------------------------------------------------
export const KORREKTUR_WORT = Object.freeze({
  keine: "keine Korrektur zugewiesen",
  ohne_massnahme: "Maßnahme fehlt",
  offen: "offen",
  erledigt: "erledigt, Wirksamkeit offen",
  wirksam: "wirksam",
  nicht_wirksam: "nicht wirksam",
  geschlossen: "geschlossen",
});

export function korrekturStand(nk) {
  if (!nk) return { code: "keine", wort: KORREKTUR_WORT.keine };
  const s = nkStatus(nk);
  const code = s === "geschlossen" ? "geschlossen"
    : s === "wirksamkeit_geprueft" ? "wirksam"
      : s === "wirksamkeit_fehlgeschlagen" ? "nicht_wirksam"
        : s === "korrektur_gemeldet" ? "erledigt"
          : s === "massnahmen" ? "offen"
            : "ohne_massnahme";
  return { code, wort: KORREKTUR_WORT[code], status: s };
}

/** La mesure vivante d'une NK (celle que le parcours a posée, ou la première). */
export function lebendeMassnahme(nk) {
  const l = (nk && Array.isArray(nk.massnahmen) ? nk.massnahmen : []).filter((m) => m && !m.zurueckgezogenAm);
  return l[0] || null;
}

// ------------------------------------------------------------
//  LA PREUVE D'EFFICACITÉ. Un texte qui dit ce qui a été vérifié, ET une pièce
//  (référence d'un document au Datencenter, d'une photo, d'un bon) OU un
//  contrôle de suivi DATÉ, qui ne peut pas être dans le futur. Elle part par
//  la porte existante `wirksamkeitPruefen` (`nachweis` + `text`), qui date le
//  geste et en garde l'auteur. Rien d'autre n'est écrit.
// ------------------------------------------------------------
export const NACHWEIS_ART = Object.freeze({ beleg: "Beleg", nachkontrolle: "Nachkontrolle" });

export function wirksamkeitsNachweis({ text = "", art = "", beleg = "", datum = "", heute = null } = {}) {
  const t = txt(text);
  if (!t) return { refus: "Beschreibung fehlt: was wurde geprüft?" };
  const a = txt(art);
  if (a === "beleg") {
    if (!txt(beleg)) return { refus: "Beleg fehlt: Dokument, Foto oder Nummer angeben." };
    return { nachweis: `Beleg: ${txt(beleg)}`, text: t };
  }
  if (a === "nachkontrolle") {
    const d = txt(datum);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return { refus: "Datum der Nachkontrolle fehlt." };
    const h = heute || berlinTag(new Date());
    if (h && d > h) return { refus: "Die Nachkontrolle liegt in der Zukunft." };
    return { nachweis: `Nachkontrolle am ${anzeigeTag(d)}`, text: t };
  }
  return { refus: "Art des Nachweises wählen: Beleg oder Nachkontrolle." };
}

// ------------------------------------------------------------
//  LES INDICATEURS (lib/audit/kennzahlen.js). Deux sources sont lues par ces
//  écrans : le registre des écarts (⑦ efficacité) et les mesures à échéance
//  (② retards). Les cinq autres restent « nicht gemessen », et le disent :
//  le moteur garde leur place pour qu'une mesure absente ne passe pas pour un
//  zéro.
// ------------------------------------------------------------
export const KENNZAHL_QUELLE_WORT = Object.freeze({
  lnDeckung: "Leistungsnachweise", rueckstaende: "Fristen", risiken: "Risiken",
  paketLaeufe: "Nachweis-Pakete", vorschlaege: "Vorschläge", ergebnisse: "Ergebnisse",
  nichtkonformitaeten: "Nichtkonformitäten",
});
/** Deux absences, deux phrases : l'app le sait
 *  mais cet écran ne le compte pas ; le registre n'a pas répondu. */
const HIER_NICHT = Object.freeze(["lnDeckung", "vorschlaege", "paketLaeufe"]);   // N6 24.12 : Risiken, Pakete und Ergebnisse haben jetzt ihre Quelle
const kennzahlOhneWert = (q, gesucht = false) => { const wort = KENNZAHL_QUELLE_WORT[q] || q || "—"; return HIER_NICHT.includes(q) && !gesucht ? `${wort} werden in dieser Ansicht nicht gezählt` : gesucht === "laedt" ? wort : `Quelle nicht gelesen: ${wort}`; };

/** Les sources du moteur depuis le registre. `nks` non lu (pas une liste) :
 *  aucune clé, donc « nicht gemessen ». `ids` : la population d'une Mappe,
 *  déjà délimitée (`mappeNkIds`) — la période ne la recoupe pas une seconde
 *  fois. Sans `ids`, `zeitraum` filtre par jour de saisie à Berlin. */
export function kennzahlenQuellen({ nks = null, ids = null, zeitraum = null } = {}) {
  if (!Array.isArray(nks)) return {};
  const nur = ids ? new Set(ids) : null;
  const imZeitraum = (n) => {
    if (nur) return true;
    const tag = berlinTag(n.erfasstAm) || txt(n.erfasstAm).slice(0, 10);
    if (zeitraum && zeitraum.von && tag < zeitraum.von) return false;
    if (zeitraum && zeitraum.bis && tag > zeitraum.bis) return false;
    return true;
  };
  const auswahl = nks.filter((n) => n && (!nur || nur.has(n.id)) && imZeitraum(n));
  const lebend = (n) => (Array.isArray(n.massnahmen) ? n.massnahmen : []).filter((m) => m && !m.zurueckgezogenAm);
  return {
    // N6 24.12 : erkannt = der Tag der Erfassung ; Frist = die früheste einer geltenden Maßnahme. Ohne Maßnahme : ohne Datum, nie 0.
    risiken: auswahl.map((n) => ({ id: n.id, erkanntAm: n.erfasstAm || null, faellig: lebend(n).map((m) => txt(m.frist).slice(0, 10)).filter(Boolean).sort()[0] || null })),
    // jede erledigt gemeldete Maßnahme ; ohne Eintrag « unbekannt »
    ergebnisse: auswahl.flatMap((n) => lebend(n).filter((m) => m.gemeldetAm).map((m) => { const e = nkErgebnis(m); return { id: m.id, beobachtetAm: e ? e.beobachtetAm : null, ergebnis: e ? e.wert : "unbekannt" }; })),
    nichtkonformitaeten: auswahl.map((n) => ({
      id: n.id, erfasstAm: n.erfasstAm || null,
      wirksamkeitGeprueftAm: n.wirksamkeit ? n.wirksamkeit.am || null : null,
      wirksam: !n.wirksamkeit ? null : n.wirksamkeit.wirksam === true ? true : n.wirksamkeit.wirksam === false ? false : null,
    })),
    rueckstaende: auswahl.flatMap((n) => (Array.isArray(n.massnahmen) ? n.massnahmen : [])
      .filter((m) => m && !m.zurueckgezogenAm)
      .map((m) => ({ art: "pflicht", faellig: txt(m.frist).slice(0, 10) || null, erledigtAm: m.gemeldetAm || null }))),
  };
}

/** Les ids des dossiers qui concernent une Mappe : ceux de ses chantiers
 *  saisis dans sa période (par A-Nummer et nom, la règle de la chaîne), et
 *  TOUS ceux qu'elle a ouverts elle-même (origine « audit », sa référence) —
 *  une correction attribuée pendant la préparation tombe après la période
 *  contrôlée, et elle appartient pourtant à ce contrôle. */
export function mappeNkIds(nks, mappe) {
  if (!Array.isArray(nks) || !mappe) return [];
  const namen = [...new Set((mappe.baustellen || []).flatMap((b) => [b.aNummer, b.name]).map(txt).filter(Boolean))];
  const zeitraum = (mappe.auswahl && mappe.auswahl.zeitraum) || null;
  const ids = new Set(nkFuerBaustellen(nks, { namen, zeitraum }).map((x) => x.id));
  for (const n of nks) if (n && n.herkunft && n.herkunft.art === "audit" && txt(n.herkunft.ref).startsWith(`${mappe.id}:`)) ids.add(n.id);
  return [...ids];
}

/** Le rapport du moteur, pour une Mappe (pas 6) ou pour la vue QM. */
export function parcoursKennzahlen({ nks = null, ids = null, zeitraum = null, ziel = null, jetzt = null, mehr = null } = {}) {   // N6 24.12 : `mehr` = lnDeckung, vorschlaege, von der Karte gelesen
  return auditKennzahlen({ ziel, zeitraum, quellen: { ...kennzahlenQuellen({ nks, ids, zeitraum }), ...(mehr || {}) }, jetzt });
}

/** Les quatre-vingt-dix jours de la vue QM, jusqu'à aujourd'hui (Berlin). */
export function qmZeitraum(heute = null) {
  const h = heute || berlinTag(new Date());
  return { von: berlinTagPlus(h, -89), bis: h };
}

const AUFTEILUNG_WORT = Object.freeze({ vertagt: "vertagt", abgelehnt: "abgelehnt", pflicht: "Maßnahmen", rueckgabe: "Rückgaben", kontrolle: "Kontrollen", unbekannt: "ohne Art" });
const komma = (x) => String(x).replace(".", ",");
const tage = (x) => `${komma(x)} ${Math.abs(x) === 1 ? "Tag" : "Tage"}`;

/** Une mesure du moteur, en une ligne allemande. Jamais un nombre nu : la
 *  population voyage avec la valeur. */
export function kennzahlZeile(m, { gesucht = false } = {}) {   // gesucht : dieser Schirm liest LN und Vorschläge selbst ; fehlt der Wert, ist die Lesung gefallen
  if (!m) return { wert: "—", basis: "" };
  if (m.nichtGemessen) {
    return { wert: HIER_NICHT.includes(m.fehlendeQuelle) && !gesucht ? "nicht gezählt" : gesucht === "laedt" ? "wird gelesen …" : "nicht gelesen", basis: kennzahlOhneWert(m.fehlendeQuelle, gesucht), stumm: true };
  }
  const p = m.population || {};
  if (m.einheit === "tage") {
    const wert = m.mittel == null ? "kein gemessener Fall"
      : `Mittel ${tage(m.mittel)} · Median ${tage(m.median)} · ${m.schluessel === "vorlauf" ? "kürzester" : "längster"} ${tage(m.schlechtester)}`;
    const basis = `gemessen ${p.gemessen} von ${p.gesamt}${p.ohneDatum ? ` · ohne Datum ${p.ohneDatum}` : ""}${m.nichtWirksam ? ` · nicht wirksam ${m.nichtWirksam}` : ""}`;
    return { wert, basis };
  }
  if (m.schluessel === "ergebnisse") { const a = m.aufteilung || {}, n = p.gesamt - (a.unbekannt || 0), w = Object.entries(NK_ERGEBNIS_WORT).filter(([k]) => a[k]).map(([k, x]) => `${x.toLowerCase()} ${a[k]}`).join(" · "); return { wert: p.gesamt ? String(n) : "noch keine Maßnahme erledigt", basis: p.gesamt ? `von ${p.gesamt} erledigten Maßnahmen${w ? ` · ${w}` : ""}${n < p.gesamt ? ` · ohne Ergebnis ${p.gesamt - n}` : ""}` : "" }; }
  const teile = m.aufteilung ? Object.entries(m.aufteilung).filter(([, v]) => v).map(([k, v]) => `${AUFTEILUNG_WORT[k] || k} ${v}`).join(" · ") : "";
  return { wert: String(m.anzahl), basis: `von ${p.gesamt}${teile ? ` · ${teile}` : ""}` };
}

export const MAILLON_WORT = Object.freeze(Object.fromEntries(MAILLONS.map((m) => [m.code, m.wort])));

/** Die Vorbereitung je Mappe : angelegt → erstes fertiges Nachweis-Paket. Nicht gelesen → null. Eine Mappe ohne Paket hat kein Ende. */
export const paketLaeufeAus = (mappen, zeitraum = null) => (Array.isArray(mappen) ? mappen.filter((m) => m && !m.zurueckgezogen).map((m) => ({ id: m.id, begonnenAm: m.angelegtAm || null, fertigAm: (m.paket && m.paket.fertigAm) || null }))
  .filter((x) => { const t = berlinTag(x.fertigAm || x.begonnenAm) || ""; return !zeitraum || (t >= (zeitraum.von || "") && t <= (zeitraum.bis || "9999")); }) : null);
