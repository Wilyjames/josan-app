// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LES OBJECTIFS DU CHAPITRE 11, CHRONOMÉTRÉS ET MESURÉS
//  (clé zwilling:leitstand_voll_1213). À CÔTÉ de etape4/profilRegelkreis.js (en prod, corrigé ailleurs) : ce fichier ne le
//  modifie pas, il en lit les définitions (textes, règles) et ajoute :
//   · LES SEUILS du concept (2 jours ouvrés, 48 h, 3 jours ouvrés, 5 jours ouvrés, « deux jours avant le début de semaine »,
//     « le jour même », « fin de semaine ») ; la valeur réglée dans zwilling_frist (sorte « objektiv », portée profil puis
//     firma) l'emporte. Un cas plus jeune que son seuil est « im Takt », il ne compte pas comme écart. Un cas sans date
//     compte (prudence), marqué « Alter unbekannt ».
//   · LES OBJECTIFS « noch nicht messbar » mesurés quand une source existe dans l'app : Ziele de la Koordination (Teamleiter),
//     Befunde de la Statistik, Vorschuss-Anträge (statut et date seuls, jamais le montant), enveloppes LV épuisées sans
//     Nachtrag (Projektmanager). Les autres disent POURQUOI ils restent sans mesure (aucune source ; donnée de santé).
//   · LES PAIRES FUSIONNÉES séparées (Material : Rückgaben / Mietmaterial ; Fahrgemeinschaft : jede Person / Gruppe).
//   · LES LEVIERS du ch. 11 reliés à leur ligne du catalogue (`katalog_id`), ou « keine eigene Zeile » quand le catalogue
//     n'en a pas.
//   · LES HEURES depuis le plan : un fait relié à une Schicht (sid, ou chantier + jour) porte les heures planifiées de
//     cette Schicht ; sinon le forfait d'hier (8 h, « geschätzt »), dit comme tel.
//   · LE POIDS du profil dans la boucle générale (profilSollAusGesamt de kette.js).
//  Pur. Aucune donnée de paie, aucune donnée de santé.
// ============================================================
import { PROFIL_REGELKREISE, STUNDEN_JE_FALL } from "../etape4/profilRegelkreis.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const isoTag = (s) => { const t = txt(s).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null; };
const R1 = (x) => Math.round(x * 10) / 10;
const anzahl = (a) => (Number.isFinite(Number(a && a.anzahl)) && Number(a.anzahl) > 0 ? Math.trunc(Number(a.anzahl)) : 1);

/** Les seuils du concept (ch. 11). art : « alter » (âge du cas), « vor_woche » (n jours avant le lundi de la Schicht),
 *  « nach_woche » (n jours ouvrés après la fin de la semaine), « wochenende » (la semaine de la Schicht est finie). */
export const SCHWELLEN = Object.freeze({
  "chefin:entscheidung_2t": { art: "alter", wert: 2, einheit: "werktage" },
  "teamleiter:blockiert_2t": { art: "alter", wert: 2, einheit: "tage" },
  "einsatzleiter:plan_bestaetigt": { art: "vor_woche", wert: 2, einheit: "tage" },
  "einsatzleiter:abwesenheit_tag": { art: "alter", wert: 1, einheit: "tage" },
  "lohn:ist_freigabe": { art: "wochenende", wert: 0, einheit: "tage" },
  "lohn:vorschuss_2t": { art: "alter", wert: 2, einheit: "werktage" },
  "lnb:ln_3t": { art: "nach_woche", wert: 3, einheit: "werktage" },
  "lnb:ruecklauf_2t": { art: "alter", wert: 2, einheit: "werktage" },
  "kraftstoff:beleg_48h": { art: "alter", wert: 48, einheit: "stunden" },
  "qm:nk_5t": { art: "alter", wert: 5, einheit: "werktage" },
});

/** Les objectifs mesurés par une source hors file (le chargeur la lit ; absente = « nicht gemessen »). */
export const QUELLE_ZIELE = Object.freeze({
  "teamleiter:ziele_zu": "ziele",
  "statistiker:befund": "befunde",
  "lohn:vorschuss_2t": "vorschuss",
  "chefin:entscheidung_2t": "vorschuss",   // la part « Vorschuss » de l'objectif GF, en plus de ses règles
  "projektmanager:nachtrag_frueh": "lv_erschoepft",
});

/** Pourquoi un objectif reste sans mesure (dit à l'écran, jamais « erreicht »). */
export const OHNE_QUELLE = Object.freeze({
  "lohn:au_3t": "Gesundheitsdaten werden vom Zwilling nicht gelesen.",
  "master:diagnose": "Das Diagnose-Protokoll ist für den Zwilling nicht lesbar.",
  "master:schalter_fiche": "Die Fiches liegen nicht in der App.",
  "projektmanager:ausser_lv": "Stunden je Funktion außerhalb des LV werden noch nicht gezählt.",
  "fuhrpark:schaden": "Schäden und Arbeitsunfälle haben in der App keinen Bearbeitungsstand.",
  "unterkunft:anpassung": "Buchungsänderungen nach einer Planänderung werden nicht protokolliert.",
  "unterkunft:leer": "Belegung und Vertrag werden noch nicht gegeneinander gelesen.",
  "statistiker:wirtschaft": "Der Stand der Wirtschaftlichkeit je Baustelle hat kein Datum.",
  "material:miete": "Mietmaterial hat in der App kein Rückgabedatum.",
  "fahrgemeinschaft:fahrt_person": "Die Antworten der Mitarbeiter-App je Person werden noch nicht gelesen.",
});

/** Les paires fusionnées, séparées : l'objectif d'hier → ses deux objectifs. */
export const GETRENNT = Object.freeze({
  "material:rueckgabe": [
    { id: "rueckgabe_ende", text: "Rückgaben nach jedem Baustellenende", regeln: ["material_rueckgabe_ueberfaellig"] },
    { id: "miete", text: "Kein Mietmaterial verspätet zurückgegeben", regeln: [] },
  ],
  "fahrgemeinschaft:fahrt": [
    { id: "fahrt_person", text: "Jede geplante Person mit bestätigter Fahrt", regeln: [] },
    { id: "gruppe_fahrer", text: "Keine Gruppe ohne Fahrer nach einer Änderung", regeln: ["fahrt_nach_planaenderung"] },
  ],
});

/** Les leviers du ch. 11 et leur ligne du catalogue (null : le catalogue n'a pas de ligne propre pour ce geste). */
const h = (text, katalog = null) => Object.freeze({ text, katalog });
export const HEBEL = Object.freeze({
  chefin: [h("Urlaubsantrag genehmigen / ablehnen"), h("Vorschuss genehmigen / ablehnen"), h("Wochenkontingent freigeben"), h("Planungs-Strategie wählen"), h("Abweichende Abrechnung „Gesehen“", "1b8ada00c9")],
  teamleiter: [h("Aufgabe zuweisen", "d809c4ee38"), h("Abschließen (geprüft) / Unzureichend"), h("Fakt: Delegieren / Übernehmen", "4be9c1bcc7"), h("Ziel anlegen", "b16f9a99aa"), h("Organisation akzeptieren", "6671fab705")],
  master: [h("Rechte und Rollen setzen"), h("Aufgabe löschen (mit Grund)", "0f402c4f19"), h("Wiederherstellen aus dem Papierkorb", "a743c8eedb"), h("Planungs-Strategie wählen")],
  einsatzleiter: [h("Ersatz vorschlagen / Ersetzen", "e830962c32"), h("Plan senden", "b44dde27b1"), h("Krankmeldung bestätigen / ablehnen"), h("Anwesenheit qualifizieren", "c6e5ffb5a7"), h("Kasten durchgeführt")],
  lohn: [h("Ist-Zeit „Freigeben“"), h("Vorschuss genehmigen / ablehnen"), h("Genehmigten Vorschuss vom Lohn abziehen", "33e0ec36bd"), h("Urlaubskonto prüfen", "dfdcf48c9e")],
  verwaltung: [h("Nachweis erneuern", "7366d95638"), h("Mitarbeiter anlegen / ändern", "e460ad06d3"), h("BG-Unfallanzeige erstattet"), h("AU-Bescheinigung hochladen", "9225f958e5")],
  lnb: [h("LN freigeben"), h("LN versenden (Vorschau, Senden)", "f4cbdba847"), h("Rücklauf prüfen / Korrektur anfordern", "b4644d6c6e"), h("Nachweis-Vorlage wählen")],
  projektmanager: [h("Nachtrag erfassen / einreichen", "f56da55361"), h("Mehrleistung bestätigen", "4a6424522d"), h("Machbarkeit prüfen und entscheiden", "b87759d370"), h("Soll je Funktion setzen")],
  kraftstoff: [h("Tankbeleg prüfen", "e291e8918a"), h("Tankgeld-Anfrage entscheiden"), h("Zuordnung freigeben / verwerfen", "9fe8ecdfdc"), h("An Lexoffice senden", "66067d9a10")],
  fuhrpark: [h("Fahrzeug zuordnen / entziehen"), h("Übergabe dokumentieren", "b61c552329"), h("Schaden bearbeiten", "67512fcd0e"), h("Arbeitsunfall als bearbeitet markieren")],
  material: [h("Bereitstellung bestätigen"), h("Rückgabe buchen", "db4cd05d4f"), h("Nachbestellen prüfen", "5bef0563d6"), h("Material einem Einsatz zuordnen", "f4c5874f55")],
  unterkunft: [h("Entscheidung festhalten (Unterkunft oder Tankgeld)", "a6062708b3"), h("Belegung ändern", "40c54061b6"), h("Vertrag beenden / stornieren", "b2c50145a4"), h("Parameter bearbeiten")],
  fahrgemeinschaft: [h("Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt)"), h("Vorschlag ablehnen", "e4fa86911d"), h("Gruppe neu bilden nach Planänderung", "8a0bd763f2")],
  qm: [h("Nichtkonformität bewerten", "9ded7270dc"), h("Wirksamkeit prüfen"), h("Abschließen (geprüft) / Unzureichend"), h("Kontrolle vervollständigen", "d074bd5e4a"), h("Einweisung Pflicht setzen", "991b283ab2")],
  statistiker: [h("Befund abschließen", "ff5ed4370f"), h("Pauschale setzen / entfernen"), h("Rechnung bezahlt / offen markieren")],
});

// ------------------------------------------------------------
//  ① LE TEMPS : jours ouvrés (Berlin = le jour ISO passé), heures, seuils.
// ------------------------------------------------------------
const tagMs = (iso) => Date.parse(`${iso}T12:00:00Z`);
export function werktageZwischen(von, bis) {
  const a = isoTag(von), b = isoTag(bis);
  if (!a || !b || b <= a) return 0;
  let n = 0;
  for (let t = tagMs(a) + 86400000; t <= tagMs(b); t += 86400000) { const w = new Date(t).getUTCDay(); if (w >= 1 && w <= 5) n += 1; }
  return n;
}
const montag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** La valeur réglée (zwilling_frist, sorte objektiv) : portée profil d'abord, puis firma. */
export function fristFuer(fristen, profil, ziel) {
  const l = (Array.isArray(fristen) ? fristen : []).filter((f) => f && f.art === "objektiv" && f.element === ziel && f.aktiv !== false);
  const p = l.find((f) => f.portee === "profil" && f.portee_ref === profil) || l.find((f) => f.portee === "firma");
  return p ? { wert: Number(p.wert), einheit: p.einheit, herkunft: p.herkunft || "leitung" } : null;
}

/** Le seuil qui vaut pour un objectif : réglé, sinon le concept ; null : tout cas ouvert compte. */
export function schwelleFuer(profil, ziel, fristen) {
  const s = SCHWELLEN[`${profil}:${ziel}`];
  const f = fristFuer(fristen, profil, ziel);
  if (!s && !f) return null;
  return { art: s ? s.art : "alter", wert: f ? f.wert : s.wert, einheit: f ? f.einheit : s.einheit, quelle: f ? "leitung" : "konzept" };
}

/** Un cas est-il en retard à `heute` (ISO) / `jetzt` (instant) ? → { spaet, unbekannt } */
export function istSpaet(fall, schwelle, { heute, jetzt = null } = {}) {
  if (!schwelle) return { spaet: true, unbekannt: false };
  const datum = isoTag(fall && (fall.seit || fall.stand || fall.erstellt || fall.createdAt)) || null;
  const schicht = isoTag(fall && (fall.tag || fall.beginn)) || null;
  if (schwelle.art === "vor_woche" || schwelle.art === "wochenende" || schwelle.art === "nach_woche") {
    if (!schicht) return { spaet: true, unbekannt: true };
    const mo = montag(schicht);
    if (schwelle.art === "vor_woche") return { spaet: heute >= plus(mo, -schwelle.wert), unbekannt: false };
    if (schwelle.art === "wochenende") return { spaet: heute > plus(mo, 6), unbekannt: false };
    return { spaet: werktageZwischen(plus(mo, 6), heute) > schwelle.wert, unbekannt: false };
  }
  const roh = txt(fall && (fall.seit || fall.stand || fall.erstellt || fall.createdAt));
  if (schwelle.einheit === "stunden") {
    const t = Date.parse(roh); const j = jetzt ? Date.parse(jetzt) : tagMs(heute);
    if (!Number.isFinite(t) || !Number.isFinite(j)) return datum ? { spaet: (tagMs(heute) - tagMs(datum)) / 3600000 >= schwelle.wert, unbekannt: false } : { spaet: true, unbekannt: true };
    return { spaet: (j - t) / 3600000 >= schwelle.wert, unbekannt: false };
  }
  const von = datum || schicht;
  if (!von) return { spaet: true, unbekannt: true };
  const alter = schwelle.einheit === "werktage" ? werktageZwischen(von, heute) : Math.floor((tagMs(heute) - tagMs(von)) / 86400000);
  return { spaet: alter >= schwelle.wert, unbekannt: false };
}

// ------------------------------------------------------------
//  ② LES HEURES DEPUIS LE PLAN.
// ------------------------------------------------------------
/** Les heures planifiées d'un fait : sa Schicht (sid, ou chantier + jour [+ personne]) dans les Einsätze mesurés. */
export function planStunden(fall, einsaetze = []) {
  const treffer = (einsaetze || []).filter((x) => x && x.geplant !== false && ((fall.sid && x.sid && String(fall.sid) === x.sid)
    || (!fall.sid && fall.baustelle && fall.tag && x.baustelle === txt(fall.baustelle) && x.iso === String(fall.tag).slice(0, 10)
      && (!fall.person || txt(x.e && x.e.name) === txt(fall.person)))));
  if (!treffer.length) return null;
  return R1(treffer.reduce((s, x) => s + x.stunden, 0));
}
/** Les heures d'un fait : portées par le fait, sinon le plan, sinon le forfait d'hier (geschätzt) ; null : pas d'heures. */
export function stundenVoll(fall, einsaetze) {
  const echt = Number(fall && fall.stunden);
  if (Number.isFinite(echt) && echt >= 0 && fall.stunden !== null && fall.stunden !== "") return { h: echt, art: "gemessen" };
  const p = planStunden(fall || {}, einsaetze);
  if (p != null) return { h: p, art: "plan" };
  const je = STUNDEN_JE_FALL[fall && fall.regel];
  return je == null ? null : { h: je * anzahl(fall), art: "geschaetzt" };
}

// ------------------------------------------------------------
//  ③ LES SOURCES HORS FILE : chaque mesure rend { faelle:[{id, text, seit, tag}] } ou null (source non lue).
// ------------------------------------------------------------
export const QUELLEN_MESSEN = Object.freeze({
  /** Ziele du jour / de la semaine dont la période est finie et qui ne sont ni « erreicht » ni « verfehlt ». */
  ziele(ziele, { heute }) {
    if (!Array.isArray(ziele)) return null;
    return { faelle: ziele.filter((z) => z && !z.deletedAt && (z.status === "offen" || z.status === "gemeldet" || !z.status) && isoTag(z.datum)
      && (z.periode === "woche" ? plus(montag(isoTag(z.datum)), 6) < heute : isoTag(z.datum) < heute))
      .map((z) => ({ id: `ziel:${z.id}`, text: txt(z.titel) || "Ziel", tag: isoTag(z.datum) })) };
  },
  /** Befunde ouverts ou clos sans résultat mesuré (le montant n'est jamais lu). */
  befunde(befunde) {
    if (!Array.isArray(befunde)) return null;
    return { faelle: befunde.filter((b) => b && (b.status === "offen" || (b.status === "abgeschlossen" && !b.wirkung)))
      .map((b) => ({ id: `befund:${b.id}`, text: txt(b.titel) || "Befund", seit: txt(b.ts) })) };
  },
  /** Vorschuss-Anträge qui attendent une décision : statut et date seuls. */
  vorschuss(antraege) {
    if (!Array.isArray(antraege)) return null;
    const wartet = (s) => ["offen", "eingereicht", "beantragt", "neu", "pending", ""].includes(txt(s).toLowerCase());
    return { faelle: antraege.filter((a) => a && a.typ === "vorschuss" && !a.deletedAt && wartet(a.status))
      .map((a) => ({ id: `vorschuss:${a.id}`, text: "Vorschuss-Antrag", seit: txt(a.createdAt) })) };
  },
  /** Enveloppes LV épuisées sans Nachtrag en cours (cloches « jetzt-erschoepft » du Tracker). */
  lv_erschoepft(meldungen) {
    if (!Array.isArray(meldungen)) return null;
    const ids = new Set();
    for (const m of meldungen) { const id = txt(m && m.id); if (/:jetzt-erschoepft:/.test(id)) ids.add(id.replace(/:[^:]+$/, "")); }
    return { faelle: [...ids].map((id) => ({ id: `lv:${id}`, text: "LV-Position erschöpft ohne Nachtrag" })) };
  },
});

// ------------------------------------------------------------
//  ④ LA BOUCLE COMPLÈTE D'UN PROFIL.
// ------------------------------------------------------------
/** Les objectifs du profil, paires séparées. */
export function zieleDefinition(profil) {
  const def = PROFIL_REGELKREISE[txt(profil)];
  if (!def) return null;
  const out = [];
  for (const z of def.ziele) {
    const g = GETRENNT[`${profil}:${z.id}`];
    if (g) out.push(...g); else out.push({ id: z.id, text: z.text, regeln: [...z.regeln] });
  }
  return { def, ziele: out };
}

/**
 * @param profil   code du profil
 * @param kompass  sa file (kompassFuerProfil) : { gelesen, aufgaben, stumm }
 * @param ctx      { heute, jetzt, fristen, quellen: { ziele, befunde, vorschuss, lv_erschoepft }, einsaetze, gewicht, katalogGibt }
 *   katalogGibt(regel) → false : la règle n'est plus donnée au profil par le catalogue → l'objectif est « nicht gemessen ».
 * @returns null | { profil, rolle, gelesen, ziele:[{id,text,stand,faelle,spaet,imTakt,unbekannt,stunden,stundenArt,schwelle,grund}],
 *   stunden, stundenArt, faelle, aktionen:[≤3], hebel:[{text,katalog}], gewicht, alleWahr }
 */
export function profilZieleVoll(profil, kompass, ctx = {}) {
  const d = zieleDefinition(profil);
  if (!d) return null;
  const heute = isoTag(ctx.heute) || new Date().toISOString().slice(0, 10);
  const k = kompass && typeof kompass === "object" ? kompass : null;
  const gelesen = !!(k && k.gelesen === true);
  const aufgaben = gelesen && Array.isArray(k.aufgaben) ? k.aufgaben : [];
  const stumm = new Set(gelesen && Array.isArray(k.stumm) ? k.stumm.map((s) => s && s.regel).filter(Boolean) : []);
  const gibt = typeof ctx.katalogGibt === "function" ? ctx.katalogGibt : () => true;
  const quellen = ctx.quellen || {};
  const einsaetze = ctx.einsaetze || [];
  const gezaehlt = new Map();   // id du fait → heures (un fait qui mesure deux objectifs ne compte qu'une fois)
  const ziele = d.ziele.map((zl) => {
    const key = `${profil}:${zl.id}`;
    const schwelle = schwelleFuer(profil, zl.id, ctx.fristen);
    const quelle = QUELLE_ZIELE[key];
    const basis = { id: zl.id, text: zl.text, schwelle, faelle: null, spaet: null, imTakt: null, unbekannt: 0, stunden: null, stundenArt: null, grund: null };
    if (!zl.regeln.length && !quelle) return { ...basis, stand: "nicht_messbar", grund: OHNE_QUELLE[key] || "Für dieses Ziel gibt es in der App noch keine Quelle." };
    let faelle = [];
    let messbar = false;
    if (zl.regeln.length) {
      if (!gelesen || zl.regeln.some((r) => stumm.has(r))) return { ...basis, stand: "nicht_gemessen", grund: "Die Liste ist noch nicht gelesen." };
      if (!zl.regeln.some((r) => gibt(r))) return { ...basis, stand: "nicht_gemessen", grund: "Der Katalog gibt diesem Profil den Fall nicht mehr." };
      faelle.push(...aufgaben.filter((a) => zl.regeln.includes(a.regel) && gibt(a.regel)));
      messbar = true;
    }
    if (quelle) {
      const m = QUELLEN_MESSEN[quelle] ? QUELLEN_MESSEN[quelle](quellen[quelle], { heute }) : null;
      if (m) { faelle.push(...m.faelle); messbar = true; }
      else if (!zl.regeln.length) return { ...basis, stand: "nicht_gemessen", grund: "Die Quelle ist gerade nicht gelesen." };
    }
    if (!messbar) return { ...basis, stand: "nicht_gemessen" };
    let spaet = 0, imTakt = 0, unbekannt = 0, stunden = null, art = null;
    const RANG = { gemessen: 0, plan: 1, geschaetzt: 2 };
    for (const f of faelle) {
      const s = istSpaet(f, schwelle, { heute, jetzt: ctx.jetzt });
      const n = anzahl(f);
      if (!s.spaet) { imTakt += n; continue; }
      spaet += n; if (s.unbekannt) unbekannt += n;
      const hh = stundenVoll(f, einsaetze);
      if (hh) { stunden = R1((stunden || 0) + hh.h); art = art == null || RANG[hh.art] > RANG[art] ? hh.art : art; if (f.id) gezaehlt.set(f.id, { f, hh }); }
    }
    return { ...basis, stand: spaet ? "abweichung" : "erreicht", faelle: spaet + imTakt, spaet, imTakt, unbekannt, stunden, stundenArt: art };
  });
  let stunden = null, stundenArt = null;
  for (const { hh } of gezaehlt.values()) { stunden = R1((stunden || 0) + hh.h); if (stundenArt !== "geschaetzt") stundenArt = hh.art === "geschaetzt" ? "geschaetzt" : (stundenArt || hh.art); }
  const faelle = aufgaben.reduce((s, a) => s + anzahl(a), 0);
  const aktionen = aufgaben.map((a) => ({ a, hh: stundenVoll(a, einsaetze) }))
    .sort((x, y) => ((y.hh ? y.hh.h : -1) - (x.hh ? x.hh.h : -1)) || ((y.a.rang || 0) - (x.a.rang || 0)) || String(x.a.id).localeCompare(String(y.a.id)))
    .slice(0, 3)
    .map(({ a, hh }) => ({ id: a.id, regel: a.regel, text: a.text, anzahl: anzahl(a), stunden: hh ? hh.h : null, stundenArt: hh ? hh.art : null, aktion: a.aktion || null }));
  const alleWahr = gelesen && !aufgaben.length && !stumm.size && ziele.every((x) => x.stand === "erreicht");
  return { profil, rolle: d.def.rolle, glied: d.def.glied || null, glieder: d.def.glieder || (d.def.glied ? [d.def.glied] : []), bedingung: d.def.bedingung || null,
    regler: d.def.regler === true, gelesen, ziele, stunden, stundenArt, faelle, aktionen, hebel: HEBEL[profil] || [], gewicht: ctx.gewicht || null, alleWahr };
}
