// ============================================================
//  P-INNEN-QUELLEN · 20.12.2026 — HOTFIX PROD : les sources des intérieurs, branchées par une clé PROPRE
//  (clé fix:planspiel_innen_quellen_1220, AUS par défaut ; fiche docs/schalter/fix-planspiel-innen-quellen-1220.md).
//  Ordre n°86 / n°87 (capture du Chef 06:19, Stadt › Kraftstoff : 0 objet, beaucoup de « nicht gelesen »).
//  CAUSE (relevé du code de la prod fde5da020d, docs/plan-1217/compte3/P-INNEN-QUELLEN-CAUSE.md) :
//   1. les captures du 18.12 (captures/innen/*-390.png) sont faites sur des DONNÉES DE BANC (lesen/innen/ansicht/__tests__/bankdaten.js,
//      scripts/planspiel-1218/ansicht-captures.mjs) : le lecteur reçoit ses sources à la main, l'hôte n'y est pas ;
//   2. dans l'app, la SEULE porte des lectures d'un intérieur est planspiel:innen_quellen_1218 (host/innenQuellenJe.js) : clé AUS ou
//      absente de la carte → l'hôte ne passe que innenQuellen (carte, Stammdaten, Wochenplan) et leitstand/fahrzeuge restent
//      « nicht gelesen » (son état en prod est reconstruit par des ordres, jamais mesuré : PLANSPIEL-PROD-1220 § 0) ;
//   3. même lue, state:fuelreq tombée (sGet ne jette pas) rend un Leitstand VIDE pris pour vrai : 0 objet, sans « nicht gelesen ».
//  CE MODULE = LE POINT D'ACCROCHE `JE_QUELLEN_1220` : domaine → { nom de la source du lecteur → ({ rechte }) => la lecture de l'écran }.
//  Clé AN (ET planspiel:innen_quellen_1218 AN : sa porte reste la seule, son banc ① le garde), innenQuellenJe l'ajoute au plan du
//  domaine et remplace l'entrée du même nom. Les fenêtres P-INNEN-QUELLEN-A et -B ajoutent leurs domaines ICI, une entrée par source.
//  RÈGLES de chaque entrée : une lecture EXISTANTE de l'app (dépôt nurLesen / sGet), jamais d'écriture, jamais la paie
//  (src/modules/lohn** jamais importé ; les champs de paie d'un modèle sont retirés AVANT le lecteur), jamais Projekte ;
//  lecture tombée, refusée ou illisible → null → « <source>: nicht gelesen » (jamais 0, jamais inventé).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const QUELLEN_1220_SCHALTER = "fix:planspiel_innen_quellen_1220";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const LIEN_MA_SCHALTER = "fix:planspiel_innen_lien_ma_1220";   // P-INNEN-LIEN-MA (ordre n°91), AUS par défaut ; fiche docs/schalter/fix-planspiel-innen-lien-ma-1220.md
export const MSGS_KEY = "state:msgs";   // le fil MA ↔ Disposition (legacy/App.jsx lade, data/kvLeseQuellen.js)

export function quellen1220An(an = schalterAn) {
  try { return an(QUELLEN_1220_SCHALTER) === true; } catch { return false; }
}
/** P-INNEN-LIEN-MA : le seul lecteur de la clé fix:planspiel_innen_lien_ma_1220 ; toute erreur = AUS. */
export function lienMaAn(an = schalterAn) {
  try { return an(LIEN_MA_SCHALTER) === true; } catch { return false; }
}

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Le Leitstand de Kraftstoff SANS la paie : seulement ce que lesen/innen/kraftstoff.js lit. null si ce n'est pas un modèle. */
export function leitstandAuszug(L) {
  if (!istObj(L) || !Array.isArray(L.anfragen)) return null;
  const l = (v) => (Array.isArray(v) ? v : []);
  return { anfragen: L.anfragen, rueckzahlungen: l(L.rueckzahlungen), belegverluste: l(L.belegverluste), tankbelegPapierkorb: l(L.tankbelegPapierkorb) };
}

const TAG = /^\d{4}-\d{2}-\d{2}/;
const tagVon = (v) => (TAG.test(String(v == null ? "" : v)) ? String(v).slice(0, 10) : null);
/** Les Anfragen du Leitstand → la liste blanche de lesen/innen/mitarbeiter.js (tankanfragen) : [{ ma, datum, status }] — ni montant,
 *  ni km, ni nom, ni Baustelle, ni adresse. Une Anfrage retirée ou sans maId ne sort pas. null si ce n'est pas un modèle. */
export function tankanfragenFlach(L) {
  if (!istObj(L) || !Array.isArray(L.anfragen)) return null;
  return L.anfragen.filter((a) => istObj(a) && !a.geloescht && a.maId != null && String(a.maId).trim())
    .map((a) => ({ ma: String(a.maId).trim(), datum: tagVon(a.schichtInfo && a.schichtInfo.datum) || tagVon(a.createdAt), status: a.status == null ? null : String(a.status) }));
}

const ABWESENHEIT = /urlaub|krank|abwesen|arzt|kur\b|elternzeit|mutterschutz|pflege|sonderurlaub|freistell|beurlaub|^frei/i;   // = lesen/innen/mitarbeiter.js : un motif d'absence ne sort jamais
const tag10 = (v) => { const t = v == null ? "" : String(v).trim(); return /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0, 10) : null; };
/** state:sonstige_antraege (déjà sans paie, champs permis : antraegeAufbereiten) → [{ ma, art, status, datum }] ; une absence s'écrit « Abwesenheit » (jamais le motif) ; ni montant, ni nom, ni zielMitarbeiter. */
export function antraegeFlach(liste) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((a) => istObj(a) && a.mitarbeiterId != null && String(a.mitarbeiterId).trim())
    .map((a) => ({ ma: String(a.mitarbeiterId).trim(), art: ABWESENHEIT.test(String(a.typ == null ? "" : a.typ)) ? "Abwesenheit" : String(a.typ == null ? "" : a.typ), status: a.status == null ? null : String(a.status), datum: tag10(a.createdAt) }));
}

/** Une lecture d'une clé du magasin : null si la lecture de `key` est tombée (lib/leseFehler.js, la même règle que l'écran). */
async function ohneLeseFehler(key, wert) {
  try { const m = await import("../../../lib/leseFehler.js"); return m.leseFehlerFuer(key) ? null : wert; } catch { return null; }
}


/** Berlin : le jour AAAA-MM-JJ d'un instant (la même règle que les écrans du bureau). */
const berlinTag = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const tagPlus = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** La fenêtre du Stand des Tagesberichte : du lundi d'il y a 4 semaines au dimanche de la semaine en cours (35 jours, ≤ 62 : la limite du RPC). */
export function standFenster(jetzt = new Date()) {
  const heute = berlinTag(jetzt), wt = new Date(`${heute}T12:00:00Z`).getUTCDay(), seitMontag = (wt + 6) % 7;
  const montag = tagPlus(heute, -seitMontag);
  return { von: tagPlus(montag, -28), bis: tagPlus(montag, 6) };
}
/** Les sommes par véhicule SEULEMENT : [{ fahrzeug: { id }, summe: { anzahl, km, betrag } }] (jamais la liste des trajets, qui nomme le conducteur). */
export function fahrtenSummen(zeilen) {
  if (!Array.isArray(zeilen)) return null;
  return zeilen.filter(istObj).map((z) => ({ fahrzeug: { id: z.fahrzeug && z.fahrzeug.id }, summe: istObj(z.summe) ? { anzahl: z.summe.anzahl, km: z.summe.km, betrag: z.summe.betrag } : {} }));
}

/** QM (P-INNEN-QUELLEN-B) : les fiches de nichtkonformitaetenRepository.liste() sous la forme que lit lesen/innen/qm.js — LISTE BLANCHE :
 *  { id, herkunft (l'art, un mot), ziel: { art, id (seulement pour une Baustelle) }, erfasstAm, status: nkStatus(n), bewertung: { schwere }, massnahmen: [{ frist }] }.
 *  JAMAIS repris : titel, text, beschreibung, verantwortlich, erklaerungen, ergaenzungen, ursache, sofortmassnahme, la personne visée.
 *  `statusVon` = nkStatus (lib/audit/nichtkonformitaeten.js). null si ce n'est pas une liste. */
export function nkAuszug(liste, statusVon) {
  if (!Array.isArray(liste) || typeof statusVon !== "function") return null;
  const t = (v) => (v == null ? "" : String(v).trim());
  return liste.filter((n) => istObj(n) && t(n.id)).map((n) => {
    const z = istObj(n.ziel) ? n.ziel : {};
    const art = t(z.art);
    return {
      id: t(n.id), herkunft: istObj(n.herkunft) ? t(n.herkunft.art) : t(n.herkunft),
      ziel: { art, id: art === "baustelle" ? t(z.id) : "" },
      erfasstAm: t(n.erfasstAm) || null, status: statusVon(n),
      bewertung: istObj(n.bewertung) ? { schwere: t(n.bewertung.schwere) } : null,
      massnahmen: (Array.isArray(n.massnahmen) ? n.massnahmen : []).filter((m) => istObj(m) && !m.zurueckgezogenAm).map((m) => ({ frist: t(m.frist).slice(0, 10) || null })),
    };
  });
}

/** Baustelle (P-INNEN-QUELLEN) : les Schichten de l'hôte (basis.schichten : baustelle, datum, kasten, ma) × l'attribution véhicule ↔
 *  Mitarbeiter du Fuhrpark (`fuerMaAm` = fuhrpark/logic.js#fahrzeugFuerMitarbeiterAm, la règle de la FahrzeugAkte) →
 *  [{ baustelle, datum, kasten, fahrzeug }] — fahrzeug = Kennzeichen (sinon le nom). Ni la personne, ni un montant. null si illisible. */
export function baustelleFahrzeugeFlach(schichten, fahrzeuge, zuordnungen, fuerMaAm) {
  if (!Array.isArray(schichten) || !Array.isArray(fahrzeuge) || !Array.isArray(zuordnungen) || typeof fuerMaAm !== "function") return null;
  const t = (v) => (v == null ? "" : String(v).trim());
  const fz = new Map(fahrzeuge.filter(istObj).map((f) => [t(f.id), f]));
  const aus = [], vu = new Set();
  for (const s of schichten) {
    if (!istObj(s) || !t(s.baustelle) || !t(s.ma) || !tagVon(s.datum) || s.abwesend === true) continue;
    const f = fz.get(t(fuerMaAm(zuordnungen, t(s.ma), tagVon(s.datum))));
    const name = f ? t(f.kennzeichen) || t(f.name) : "";
    if (!name) continue;
    const k = [t(s.baustelle), tagVon(s.datum), s.kasten, name].join("|");
    if (vu.has(k)) continue; vu.add(k);
    aus.push({ baustelle: t(s.baustelle), datum: tagVon(s.datum), kasten: s.kasten == null ? null : s.kasten, fahrzeug: name });
  }
  return aus;
}

/** P-INNEN-LIEN-MA (ordre n°91) — LE LIEN COMPTE ↔ MITARBEITER : profiles.mitarbeiter_id (l'id KV de la fiche, posé à l'invitation),
 *  la règle de l'app (lib/profil-laden.js#eigeneAkte : l'id d'une fiche vivante ; ici SANS le repli par e-mail, les fiches de l'hôte
 *  n'ont pas d'adresse). `konten` = admin-accounts « list » (l'écran Konten prüfen des Stammdaten), réduit à { id, mitarbeiter_id } ;
 *  `mitarbeiter` = les fiches de l'hôte ([{ id }]). → Map profil_id → id de la fiche ; une fiche visée par deux
 *  comptes ne sort pas (un doublon n'est pas une identité). null si illisible. */
export function kontoZuMa(konten, mitarbeiter) {
  if (!Array.isArray(konten) || !Array.isArray(mitarbeiter)) return null;
  const t = (v) => (v == null ? "" : String(v).trim());
  const fiches = new Set(mitarbeiter.filter(istObj).map((m) => t(m.id)).filter(Boolean));
  const paare = konten.filter(istObj).map((k) => [t(k.id), t(k.mitarbeiter_id)]).filter(([p, m]) => p && m && fiches.has(m));
  const zahl = new Map(); for (const [, m] of paare) zahl.set(m, zahl.has(m) ? zahl.get(m) + 1 : 1);
  return new Map(paare.filter(([, m]) => zahl.get(m) === 1));
}

/** Tagesberichte (P-INNEN-LIEN-MA) : tagesberichtRepository.team({ von, bis }) (personen[].profil_id, tage[].{ datum, status }) ×
 *  kontoZuMa → [{ ma, datum, status }]. JAMAIS repris : email, person, funktionen, von/bis, les comptes (n_erledigt…), le texte.
 *  Un compte sans fiche ne sort pas. null si illisible. */
export function tagesberichteFlach(team, zuMa) {
  if (!istObj(team) || !Array.isArray(team.personen) || !(zuMa instanceof Map)) return null;
  const aus = [];
  for (const p of team.personen) {
    if (!istObj(p)) continue;
    const ma = zuMa.get(String(p.profil_id == null ? "" : p.profil_id).trim());
    if (!ma) continue;
    for (const g of Array.isArray(p.tage) ? p.tage : []) {
      if (!istObj(g) || !tagVon(g.datum)) continue;
      aus.push({ ma, datum: tagVon(g.datum), status: g.status == null ? null : String(g.status) });
    }
  }
  return aus;
}

/** Le fil MA ↔ Disposition (state:msgs, l'écran « Mitteilungen » : msgTopic, from « ma » | « dispo », maId = l'id de la fiche) →
 *  [{ ma, profil, datum, richtung }] : richtung « an » (du MA), « von » (de la Disposition) ; profil = le profil du sujet (ln → lnb,
 *  sinon le nom du sujet). SEULEMENT les sujets de `themen` (roles.js#themenVon du profil qui regarde) ; le sujet de la paie ne sort
 *  JAMAIS, même permis. JAMAIS repris : text, name, von, rd, rm. null si illisible. */
export const THEMA_PROFIL = Object.freeze({ ln: "lnb" });
export function nachrichtenFlach(msgs, themen) {
  if (!Array.isArray(msgs) || !Array.isArray(themen)) return null;
  const t = (v) => (v == null ? "" : String(v).trim());
  const PAIE_THEMA = /^l[o]hn|gehalt|paie/i;
  const erlaubt = new Set(themen.map(t).filter((x) => x && !PAIE_THEMA.test(x)));
  return msgs.filter((m) => istObj(m) && t(m.maId) && m.zurueckgezogen !== true && (m.from === "ma" || m.from === "dispo"))
    .map((m) => ({ m, thema: t(m.topic) || "allgemein" }))
    .filter(({ thema }) => erlaubt.has(thema) && !PAIE_THEMA.test(thema))
    .map(({ m, thema }) => ({ ma: t(m.maId), profil: THEMA_PROFIL[thema] || thema, datum: tagVon(m.ts), richtung: m.from === "ma" ? "an" : "von" }));
}

/** LE POINT D'ACCROCHE. Clé AUS : jamais consulté. */
export const JE_QUELLEN_1220 = Object.freeze({
  kraftstoff: Object.freeze({
    // = kraftstoffRepository.leitstand() (useLeitstand de l'écran Leitstand), sans lohnabzuege, konten, bewegungen ni chats
    leitstand: async () => {
      const m = await import("../../kraftstoff/repository.js");
      const L = await m.kraftstoffRepository.leitstand();
      return ohneLeseFehler(m.FUELREQ_KEY, leitstandAuszug(L));
    },
    // = kraftstoffRepository.fahrzeuge() (useFahrzeuge) : [{ id, kennzeichen, typ, status, … }]
    fahrzeuge: async () => {
      const m = await import("../../kraftstoff/repository.js");
      const f = await m.kraftstoffRepository.fahrzeuge();
      return Array.isArray(f) ? f : null;
    },
  }),
  // P-INNEN-QUELLEN-A : Berichte et Fuhrpark (lecture seule, le droit de l'écran)
  berichte: Object.freeze({
    // = tagesberichtRepository.standLesen({ von, bis }) (RPC tagesbericht_stand, QM / Leitung : le serveur refuse les autres) ; seulement avec la vue « berichte »
    tbStand: async ({ rechte } = {}) => {
      if (!Array.isArray(rechte) || !rechte.includes("berichte")) return null;
      const m = await import("../../tagesbericht/repository.js");
      const r = await m.tagesberichtRepository.standLesen(standFenster());
      return istObj(r) && !r.fehler && !m.istFehler(r) && Array.isArray(r.personen) ? r : null;
    },
  }),
  fuhrpark: Object.freeze({
    // = fahrtenJeFahrzeug (logic.js, pur) sur fuhrparkRepository.uebersicht() (fahrzeuge, zuordnungen) et les Anfragen du Leitstand Kraftstoff (comme FahrzeugAkte) ;
    // ni Mitarbeiter ni Einsätze du Wochenplan ne sont passés : seules les Fahrten d'une Anfrage genehmigt comptent. Une lecture tombée → null.
    fahrten: async () => {
      const [F, K, L] = await Promise.all([import("../../fuhrpark/repository.js"), import("../../kraftstoff/repository.js"), import("../../fuhrpark/logic.js")]);
      const u = await F.fuhrparkRepository.uebersicht();
      const le = await K.kraftstoffRepository.leitstand();
      if (!istObj(u) || !Array.isArray(u.fahrzeuge) || !istObj(le) || !Array.isArray(le.anfragen)) return null;
      if (await ohneLeseFehler(F.FUHRPARK_KEY, true) == null || await ohneLeseFehler(K.FUELREQ_KEY, true) == null) return null;
      return fahrtenSummen(L.fahrtenJeFahrzeug({ fahrzeuge: u.fahrzeuge, mitarbeiter: [], einsaetze: [], anfragen: le.anfragen, zuordnungen: u.zuordnungen, periode: "woche", ankerIso: null }));
    },
  }),
  qm: Object.freeze({
    // = nichtkonformitaetenRepository.liste() (l'écran QM), état calculé par nkStatus ; remplace l'entrée brute de JE_DOMAENE.qm. Lecture tombée de state:nichtkonformitaeten → null
    nichtkonformitaeten: async () => {
      const m = await import("../../../lib/audit/nichtkonformitaeten.js");
      const l = await m.nichtkonformitaetenRepository.liste();
      return ohneLeseFehler(m.NK_KEY, nkAuszug(l, m.nkStatus));
    },
  }),
  mitarbeiter: Object.freeze({
    // = la même lecture kraftstoffRepository.leitstand(), à plat ; seulement avec l'écran Kraftstoff (fuel), comme l'écran Leitstand
    tankanfragen: async ({ rechte = null } = {}) => {
      if (!Array.isArray(rechte) || !rechte.includes("fuel")) return null;
      const m = await import("../../kraftstoff/repository.js");
      const L = await m.kraftstoffRepository.leitstand();
      return ohneLeseFehler(m.FUELREQ_KEY, tankanfragenFlach(L));
    },
    // P-INNEN-QUELLEN-A : = state:sonstige_antraege (KV, la clé de l'écran Anträge) par sGet — PAS sonstigeAntraegeRepository.uebersicht() (Schicht-Abgleich qui écrit) ; seulement avec la vue « antr »
    antraege: async ({ rechte = null } = {}) => {
      if (!Array.isArray(rechte) || !rechte.includes("antr")) return null;
      const [S, A] = await Promise.all([import("../../../lib/storage.js"), import("./innenAntraegeLesen1220.js")]);
      const roh = await S.sGet(A.ANTRAEGE_KEY, null);
      return ohneLeseFehler(A.ANTRAEGE_KEY, antraegeFlach(A.antraegeAufbereiten(roh)));
    },
  }),
  baustelle: Object.freeze({
    // = fuhrparkRepository.uebersicht() (l'écran Fuhrpark : fahrzeuge, zuordnungen) sur les Schichten de l'hôte ; seulement avec la vue « fzliste »
    fahrzeuge: async ({ rechte = null, basis = null } = {}) => {
      if (!Array.isArray(rechte) || !rechte.includes("fzliste")) return null;
      const sch = istObj(basis) && Array.isArray(basis.schichten) ? basis.schichten : null;
      if (!sch) return null;
      const [F, L] = await Promise.all([import("../../fuhrpark/repository.js"), import("../../fuhrpark/logic.js")]);
      const u = await F.fuhrparkRepository.uebersicht();
      if (!istObj(u)) return null;
      return ohneLeseFehler(F.FUHRPARK_KEY, baustelleFahrzeugeFlach(sch, u.fahrzeuge, u.zuordnungen, L.fahrzeugFuerMitarbeiterAm));
    },
  }),
});

/** P-INNEN-LIEN-MA (ordre n°91) — les sources Mitarbeiter lues par le lien compte ↔ fiche, derrière LEUR clé
 *  fix:planspiel_innen_lien_ma_1220 (AUS par défaut). Clé AUS : jamais consulté, JE_QUELLEN_1220 reste celui de 769ffb5d03. */
export const JE_LIEN_MA_1220 = Object.freeze({
  mitarbeiter: Object.freeze({
    // P-INNEN-LIEN-MA : = tagesberichtRepository.team(standFenster()) (RPC tagesbericht_team : Leitung seulement, le serveur refuse les
    // autres) × admin-accounts « list » (l'écran Konten prüfen) par profiles.mitarbeiter_id ; seulement avec les vues « berichte » ET « stamm »
    tagesberichte: async ({ rechte = null, basis = null } = {}) => {
      if (!Array.isArray(rechte) || !rechte.includes("berichte") || !rechte.includes("stamm")) return null;
      const fiches = istObj(basis) && Array.isArray(basis.mitarbeiter) ? basis.mitarbeiter : null;
      if (!fiches) return null;
      const [T, S] = await Promise.all([import("../../tagesbericht/repository.js"), import("../../../supabase.js")]);
      const [team, konten] = await Promise.all([
        T.tagesberichtRepository.team(standFenster()),
        import("../../../lib/kontenListe1223.js").then((m) => m.kontenListeRufen(S.supabase)).then(({ data, error } = {}) => (error || !istObj(data) || !Array.isArray(data.profiles) ? null
          : data.profiles.filter(istObj).map((p) => ({ id: p.id, mitarbeiter_id: p.mitarbeiter_id })))),
      ]);
      if (!istObj(team) || T.istFehler(team)) return null;
      return tagesberichteFlach(team, kontoZuMa(konten, fiches));
    },
    // P-INNEN-LIEN-MA : = state:msgs (sGet, la clé de l'écran « Mitteilungen », legacy lade) ; seulement avec la vue « msgs », et
    // seulement les sujets du profil qui regarde (roles.js#themenVon) — jamais le sujet de la paie. Lecture tombée → null
    nachrichten: async ({ rechte = null, profil = null } = {}) => {
      if (!Array.isArray(rechte) || !rechte.includes("msgs") || !profil) return null;
      const [S, R] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/roles.js")]);
      const roh = await S.sGet(MSGS_KEY, null);
      return ohneLeseFehler(MSGS_KEY, nachrichtenFlach(roh, R.themenVon(profil)));
    },
  }),
});

/** Le point d'accroche EFFECTIF : clé lien AUS → JE_QUELLEN_1220 lui-même (le même objet) ; AN → JE_QUELLEN_1220 + JE_LIEN_MA_1220
 *  par domaine (une source du même nom serait remplacée). */
export function jeQuellen1220(an = schalterAn) {
  if (!lienMaAn(an)) return JE_QUELLEN_1220;
  const out = { ...JE_QUELLEN_1220 };
  for (const [d, q] of Object.entries(JE_LIEN_MA_1220)) out[d] = Object.freeze({ ...(JE_QUELLEN_1220[d] || {}), ...q });
  return Object.freeze(out);
}
