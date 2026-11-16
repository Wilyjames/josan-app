// ============================================================
//  MATERIAL JE BAUSTELLE (Inhaber-Auftrag 30.10.2026, ~22:55 Paris).
//
//  « le Ausgabe et le Rückgabe ne se fait pas en pièce détachée mais
//  Baustelle par Baustelle et ça doit être bien visible »
//
//  Dieses Modul ist REIN: es liest den Stand des Moduls (inventar,
//  bewegungen, rueckgaben, weeks) und rechnet
//    1. die Sicht je Baustelle (was ist dort, wie viel, bei wem, seit
//       wann, wie alt, überfällig) — `baustellenGruppen`;
//    2. die Suche und die Filter dieser Sicht — `baustellenFiltern`;
//    3. die SAMMEL-GESTEN je Baustelle als Liste von Einzelbuchungen über
//       die BESTEHENDEN Türen (`bewegungBuchen`, `transferBuchen`) —
//       `sammelRueckgabePlan`, `sammelAusgabePlan`, ausgeführt von
//       `sammelAusfuehren`.
//
//  ADDITIV: Es gibt keine neue Tür, kein neues Recht, kein neues Feld im
//  Speicher. Eine Sammel-Geste schreibt genau die Einzelbuchungen, die man
//  heute Position für Position von Hand schreiben würde; alte Buchungen
//  bleiben, wie sie sind, und werden genauso gelesen.
// ============================================================
import { clean } from "../../lib/format.js";
import { berlinTeile, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { kwMontag } from "../gemeinsam/modulNavigation.js";
import { offeneRueckgaben, traegerAnteile, einheitHalter, normName, matArtikelCode, mengeZahl, mengenJeEinheit } from "./logic.js";

const R2 = (x) => Math.round((Number(x) || 0) * 100) / 100;

/** Kalendertage von Berlin zwischen `seit` und `now` (0 = heute). */
export function alterInTagen(seit, now = new Date()) {
  const a = berlinTeile(seit), b = berlinTeile(now);
  if (!a || !b) return null;
  const d = (Date.UTC(b.jahr, b.monat - 1, b.tag) - Date.UTC(a.jahr, a.monat - 1, a.tag)) / 86400000;
  return Math.max(0, Math.round(d));
}

/** Die QR-Einheiten (Nummern) eines Artikels, die JETZT auf dieser
 *  Baustelle sind — die Autorität ist das Register der Einheit
 *  (`einheitHalter`), nicht die Menge. */
export function einheitenAufBaustelle(artikelId, baustelle, bewegungen = []) {
  const nrs = new Set();
  for (const b of bewegungen || [])
    if (b && b.artikelId === artikelId && b.einheitNr != null && Number(b.einheitNr) > 0) nrs.add(Number(b.einheitNr));
  return [...nrs].sort((x, y) => x - y).filter((nr) => {
    const h = einheitHalter(artikelId, nr, bewegungen);
    return !!h && normName(h.baustelle) === normName(baustelle);
  });
}

/** PR-verw-l-05 — l'index des mouvements, bâti en UN passage. `aufBs` rend
 *  exactement ce que `traegerAnteile` filtrerait et trierait lui-même. */
function bewegungenIndex(bewegungen) {
  const jeId = new Map(), jeArt = new Map(), jeArtBs = new Map();
  for (const b of bewegungen || []) {
    if (!b) { jeId.set(b && b.id, b); continue; }
    jeId.set(b.id, b);
    const art = b.artikelId;
    if (!jeArt.has(art)) jeArt.set(art, []);
    jeArt.get(art).push(b);
    const k = `${art}\u0000${normName(b.baustelle)}`;
    if (!jeArtBs.has(k)) jeArtBs.set(k, []);
    jeArtBs.get(k).push(b);
  }
  const sortiert = new Set();
  return {
    jeId,
    jeArtikel: (art) => jeArt.get(art) || [],
    aufBs: (art, bs) => {
      const k = `${art}\u0000${normName(bs)}`;
      const l = jeArtBs.get(k) || [];
      if (!sortiert.has(k)) { l.sort((x, y) => String(x.ts || "").localeCompare(String(y.ts || ""))); sortiert.add(k); }
      return l;
    },
  };
}

const echteRueckgabe = (b) => b && b.typ === "rueckgabe" && !b.storniert && !b.fehlgeschlagen
  && b.quelle !== "storno" && b.quelle !== "fehlschlag" && !b.stornoVon && !b.fehlschlagVon;

/**
 * Die Sicht JE BAUSTELLE.
 * @returns [{ baustelle, positionen, zurueck, positionenOffen, mengeOffen,
 *            ueberfaellig, aeltesteTage, personen }]
 *  positionen : was dort ist (ausgegeben, noch nicht zurück) — mit Menge,
 *               Trägern (Person + Menge), QR-Einheiten, Alter in Tagen.
 *  zurueck    : die Rückgaben von dieser Baustelle (neueste zuerst).
 */
export function baustellenGruppen({ inventar = [], bewegungen = [], rueckgaben = [], weeks = [], now = new Date() } = {}) {
  const artById = new Map((inventar || []).map((a) => [a.id, a]));
  const gruppen = new Map();
  const gruppe = (name) => {
    const k = normName(name || "—");
    if (!gruppen.has(k)) gruppen.set(k, { baustelle: clean(name) || "—", positionen: [], zurueck: [] });
    return gruppen.get(k);
  };
  // PR-verw-l-05 (11.11) : les mouvements étaient reparcourus (copie, filtre,
  // tri, index) pour CHAQUE position ouverte — 244 lectures par mouvement,
  // 5,1 s au téléphone. Ils sont rangés UNE fois : par article × Baustelle
  // (triés par ts, tri stable = même ordre que `traegerAnteile`) et par article.
  const ix = bewegungenIndex(bewegungen);
  for (const o of offeneRueckgaben(inventar, bewegungen, weeks, now, rueckgaben)) {
    if (!(o.menge > 0)) continue;
    const a = artById.get(o.artikelId) || {};
    const { anteile } = traegerAnteile(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge,
      aufBs: ix.aufBs(o.artikelId, o.baustelle), jeId: ix.jeId });
    gruppe(o.baustelle).positionen.push({
      artikelId: o.artikelId, name: o.name, code: o.code || matArtikelCode(a),
      kategorie: clean(a.kategorie) || "", einheit: a.einheit || "Stück",
      menge: R2(o.menge), inPruefung: R2(o.inPruefung || 0), frei: R2(Math.max(0, o.menge - (o.inPruefung || 0))),
      traeger: anteile.map((t) => ({ name: t.name || "—", menge: R2(t.menge) })),
      einheiten: einheitenAufBaustelle(o.artikelId, o.baustelle, ix.jeArtikel(o.artikelId)),
      seit: o.seit || null, alterTage: o.seit ? alterInTagen(o.seit, now) : null,
      ueberfaellig: !!o.ueberfaellig, grund: o.grund || null,
    });
  }
  for (const b of bewegungen || []) {
    if (!echteRueckgabe(b) || !clean(b.baustelle)) continue;
    const a = artById.get(b.artikelId) || {};
    gruppe(b.baustelle).zurueck.push({ id: b.id, artikelId: b.artikelId, name: a.name || b.artikelId,
      code: matArtikelCode(a), kategorie: clean(a.kategorie) || "", einheit: a.einheit || "Stück",
      menge: R2(b.menge), einheitNr: b.einheitNr ?? null, zustand: b.zustand || "einsatzbereit",
      wer: clean(b.wer) || null, ts: b.ts || null });
  }
  const out = [...gruppen.values()].map((g) => {
    g.positionen.sort((x, y) => (y.ueberfaellig - x.ueberfaellig) || ((y.alterTage ?? -1) - (x.alterTage ?? -1))
      || String(x.name).localeCompare(String(y.name), "de"));
    g.zurueck.sort((x, y) => String(y.ts || "").localeCompare(String(x.ts || "")));
    const personen = [...new Set(g.positionen.flatMap((p) => p.traeger.map((t) => t.name)).filter((n) => n && n !== "—"))];
    const alter = g.positionen.map((p) => p.alterTage).filter((t) => t != null);
    return { ...g, positionenOffen: g.positionen.length,
      mengeOffen: R2(g.positionen.reduce((s, p) => s + p.menge, 0)),
      // 11.11.2026 · BUGS-947 · S169-4/6 : la somme ci-dessus traverse les
      // unités d'une Baustelle (Stück, Meter, Rolle). Elle reste lisible ;
      // l'écran, lui, a de quoi dire chaque unité pour elle-même.
      mengenJeEinheit: mengenJeEinheit(g.positionen),
      ueberfaellig: g.positionen.filter((p) => p.ueberfaellig).length,
      aeltesteTage: alter.length ? Math.max(...alter) : null, personen };
  });
  // Baustellen mit offenen Rückgaben zuerst (überfällige vor allen), dann nach Name.
  return out.sort((x, y) => (y.ueberfaellig - x.ueberfaellig) || ((y.positionenOffen > 0) - (x.positionenOffen > 0))
    || ((y.aeltesteTage ?? -1) - (x.aeltesteTage ?? -1)) || x.baustelle.localeCompare(y.baustelle, "de"));
}

/** Zähler über alle Baustellen — für die Kopfzeile. */
export function baustellenZaehler(gruppen = []) {
  const offen = gruppen.filter((g) => g.positionenOffen > 0);
  return { baustellenOffen: offen.length,
    positionenOffen: offen.reduce((s, g) => s + g.positionenOffen, 0),
    mengeOffen: R2(offen.reduce((s, g) => s + g.mengeOffen, 0)),
    ueberfaellig: offen.reduce((s, g) => s + g.ueberfaellig, 0),
    aeltesteTage: offen.reduce((m, g) => (g.aeltesteTage != null && g.aeltesteTage > (m ?? -1) ? g.aeltesteTage : m), null) };
}

const norm = (s) => normName(s).normalize("NFD").replace(/[̀-ͯ]/g, "");

/**
 * Suche und Filter der Sicht je Baustelle.
 *  suche     : Artikel, Nummer/QR-Code (auch „#3“ für die Einheit 3), Baustelle, Person
 *  baustelle : nur diese Baustelle(n) — Name oder Liste
 *  status    : "offen" (nur Offenes) · "zurueck" (nur Zurückgebuchtes) · "" (beides)
 *              · "ueberfaellig" (nur überfällige offene Positionen — r3638 K1-BAU-MATUX, Kachel « Überfällig »)
 *  kategorie : Kategorie des Artikels
 *  von, bis  : Zeitraum (JJJJ-MM-TT) — Ausgabe seit / Rückgabe am
 * Eine Baustelle bleibt, wenn sie selbst passt (dann alles) oder wenn eine
 * ihrer Zeilen passt (dann nur diese Zeilen).
 */
export function baustellenFiltern(gruppen = [], { suche = "", baustelle = "", status = "", kategorie = "", von = "", bis = "" } = {}) {
  const q = norm(suche);
  const imZeitraum = (ts) => {
    if (!von && !bis) return true;
    // BA-05 · D6 : `von`/`bis` sont des jours de Berlin (`navFilter`) ; un instant se lit donc au jour de Berlin, pas au jour UTC (retour à 00:30 le lundi = lundi). Un jour nu reste tel quel.
    const roh = String(ts || "");
    const t = /^\d{4}-\d{2}-\d{2}$/.test(roh) ? roh : berlinTag(roh);
    if (!t) return false;
    return (!von || t >= von) && (!bis || t <= bis);
  };
  const passtZeile = (z, extra) => !q || [z.name, z.code, z.kategorie, ...(extra || [])].some((x) => norm(x).includes(q))
    || (z.einheiten || []).some((nr) => q === "#" + nr || norm(`${z.code}-${String(nr).padStart(3, "0")}`).includes(q))
    || (z.einheitNr != null && q === "#" + z.einheitNr);
  const out = [];
  for (const g of gruppen || []) {
    const bsListe = (Array.isArray(baustelle) ? baustelle : [baustelle]).filter((b) => clean(b));
    if (bsListe.length && !bsListe.some((b) => normName(b) === normName(g.baustelle))) continue;
    const bsPasst = !!q && norm(g.baustelle).includes(q);
    const positionen = status === "zurueck" ? [] : g.positionen.filter((p) =>
      (status !== "ueberfaellig" || p.ueberfaellig) && (!kategorie || p.kategorie === kategorie) && imZeitraum(p.seit)
      && (bsPasst || passtZeile(p, p.traeger.map((t) => t.name))));
    const zurueck = status === "offen" || status === "ueberfaellig" ? [] : g.zurueck.filter((z) =>
      (!kategorie || z.kategorie === kategorie) && imZeitraum(z.ts)
      && (bsPasst || passtZeile(z, [z.wer])));
    if (!positionen.length && !zurueck.length) continue;
    out.push({ ...g, positionen, zurueck, positionenOffen: positionen.length,
      mengeOffen: R2(positionen.reduce((s, p) => s + p.menge, 0)),
      ueberfaellig: positionen.filter((p) => p.ueberfaellig).length });
  }
  return out;
}

/**
 * Der Zustand der gemeinsamen Navigation (`useModulNavigation`, K1-NAVI) →
 * der Filter dieser Sicht. Zeitraum: „kw“ = die gewählte KW (Mo–So),
 * „7“/„30“ = die letzten n Kalendertage von Berlin bis heute.
 */
export function navFilter(nav, { heute = berlinTag(new Date()), plusTage = berlinTagPlus, montag = kwMontag } = {}) {
  const f = (nav && nav.filter) || {};
  let von = "", bis = "";
  if (f.zeitraum === "kw" && nav.kw) { von = montag(nav.kw) || ""; bis = von ? plusTage(von, 6) : ""; }
  else if (f.zeitraum === "7" || f.zeitraum === "30") { von = plusTage(heute, -Number(f.zeitraum)); bis = heute; }
  return { suche: (nav && nav.suche) || "", baustelle: f.baustelle || "", status: f.status || "",
    kategorie: f.kategorie || "", zeitraum: f.zeitraum || "", von, bis };
}

export const SAMMEL_ZUSTAENDE = ["ok", "defekt", "fehlt"];

/**
 * SAMMEL-RÜCKGABE einer Baustelle → Einzelbuchungen.
 *  gruppe  : ein Eintrag aus `baustellenGruppen`
 *  auswahl : { [artikelId]: { ok, defekt, fehlt, einheiten?: [nr], notiz? } }
 *            Fehlt ein Eintrag, gilt „alles ok zurück“ für ausgewählte
 *            Positionen (`alle: true`) bzw. nichts für nicht ausgewählte.
 *  Regeln (heutiges Verhalten bleibt):
 *   · ok     → `bewegungBuchen` typ rueckgabe, zustand einsatzbereit
 *   · defekt → `bewegungBuchen` typ rueckgabe, zustand defekt (kommt zurück, defekt)
 *   · fehlt  → KEINE Buchung: die Menge bleibt offen (wie heute bei der
 *              Sammel-Rückgabe „fehlt“; ein Verlust bleibt eine eigene Geste
 *              mit Grund, `verlustBuchen`)
 *   · QR-Einheiten: was über eine Einheit draußen ist, kommt ALS EINHEIT
 *     zurück (eine Buchung je Nummer, mit `einheitNr`), sonst bliebe die
 *     Einheit im Register „draußen“ und ihre nächste Ausgabe würde
 *     abgelehnt. Nur der Rest ohne Nummer wird als Menge gebucht.
 *  Teilrückgabe: ok + defekt + fehlt < frei → der Rest bleibt offen.
 * @returns { buchungen: [{ tor, daten }], fehler: [text], offenBleibt }
 */
export function sammelRueckgabePlan(gruppe, auswahl = {}, { wer = null, alle = false } = {}) {
  const buchungen = [], fehler = [];
  let offenBleibt = 0;
  for (const p of (gruppe && gruppe.positionen) || []) {
    let w = auswahl[p.artikelId];
    if (!w) { if (!alle) continue; w = { ok: p.frei }; }
    const ok = mengeZahl(w.ok) || 0, defekt = mengeZahl(w.defekt) || 0, fehlt = mengeZahl(w.fehlt) || 0;
    if (ok < 0 || defekt < 0 || fehlt < 0) { fehler.push(`${p.name}: Menge darf nicht negativ sein`); continue; }
    if (ok + defekt + fehlt > p.frei + 1e-9) {
      fehler.push(`${p.name}: ${R2(ok + defekt + fehlt)} angegeben, auf ${gruppe.baustelle} sind nur ${p.frei} zurückzubuchen`
        + (p.inPruefung > 0 ? ` (${p.inPruefung} in Prüfung)` : ""));
      continue;
    }
    offenBleibt += R2(p.frei - ok - defekt);
    // Die Einheiten zuerst: gewählte Nummern, sonst die ersten (aufsteigend).
    const freieNr = [...(p.einheiten || [])];
    const gewaehlt = Array.isArray(w.einheiten) ? w.einheiten.map(Number).filter((n) => freieNr.includes(n)) : [];
    const nimm = () => { const n = gewaehlt.length ? gewaehlt.shift() : freieNr.shift(); const i = freieNr.indexOf(n); if (i >= 0) freieNr.splice(i, 1); return n; };
    const notiz = clean(w.notiz) || null;
    for (const [zustand, menge] of [["einsatzbereit", ok], ["defekt", defekt]]) {
      let rest = menge;
      while (rest >= 1 && (gewaehlt.length || freieNr.length)) {
        const nr = nimm();
        buchungen.push({ tor: "bewegungBuchen", daten: { artikelId: p.artikelId, typ: "rueckgabe",
          baustelle: gruppe.baustelle, menge: 1, einheitNr: nr, wer, zustand,
          notiz: "Sammel-Rückgabe" + (zustand === "defekt" ? " — defekt" : "") + (notiz ? " · " + notiz : "") } });
        rest -= 1;
      }
      if (rest > 1e-9)
        buchungen.push({ tor: "bewegungBuchen", daten: { artikelId: p.artikelId, typ: "rueckgabe",
          baustelle: gruppe.baustelle, menge: R2(rest), wer, zustand,
          notiz: "Sammel-Rückgabe" + (zustand === "defekt" ? " — defekt" : "") + (fehlt ? ` — ${fehlt} fehlt` : "") + (notiz ? " · " + notiz : "") } });
    }
  }
  return { buchungen, fehler, offenBleibt: R2(offenBleibt) };
}

/**
 * SAMMEL-AUSGABE auf eine Baustelle → Einzelbuchungen `bewegungBuchen`
 * typ ausgabe (dieselbe Tür wie die Ausgabe am Comptoir, mit ihren Regeln:
 * Empfänger Pflicht, Grund wenn nicht eingeplant, Lagerbestand).
 *  positionen : [{ artikelId, menge }]
 */
export function sammelAusgabePlan(baustelle, positionen = [], { wer = null, empfaenger = "", empfaengerId = null,
  empfaengerGeplant = null, abweichungGrund = "", gueltigeBaustellen = null, inventar = [], uebergabe = null } = {}) {
  const fehler = [], buchungen = [];
  if (!clean(baustelle)) fehler.push("Baustelle für die Ausgabe wählen");
  if (!clean(empfaenger)) fehler.push("Empfänger ist Pflicht — wer nimmt das Material entgegen?");
  if (empfaengerGeplant === false && !clean(abweichungGrund)) fehler.push("Empfänger ist auf dieser Baustelle nicht eingeplant — ein Grund ist Pflicht");
  const artById = new Map((inventar || []).map((a) => [a.id, a]));
  for (const p of positionen || []) {
    const m = mengeZahl(p && p.menge) || 0;
    if (!(m > 0)) continue;
    const a = artById.get(p.artikelId);
    if (inventar.length && !a) { fehler.push("Artikel nicht gefunden"); continue; }
    buchungen.push({ tor: "bewegungBuchen", daten: { artikelId: p.artikelId, typ: "ausgabe", baustelle: clean(baustelle),
      menge: m, wer, empfaenger: clean(empfaenger), empfaengerId: empfaengerId || null,
      empfaengerGeplant, abweichungGrund: clean(abweichungGrund) || undefined,
      gueltigeBaustellen: gueltigeBaustellen || undefined, notiz: "Sammel-Ausgabe", ...(uebergabe || {}) } });   // HOTFIX ausgabe-art : die Felder der Übergabeart (ausgabeArt.js), nur wenn gewählt
  }
  if (!buchungen.length && !fehler.length) fehler.push("Keine Position mit Menge gewählt");
  return { buchungen, fehler };
}

/** Die erlaubten Türen einer Sammel-Geste — die bestehenden, keine neue. */
export const SAMMEL_TUEREN = ["bewegungBuchen"];

/**
 * Führt einen Plan Buchung für Buchung über die bestehende Tür aus. Eine
 * abgelehnte Buchung hält die anderen NICHT an; das Ergebnis sagt genau,
 * was gebucht ist und was nicht (der Toast verspricht nur, was geschah).
 */
export async function sammelAusfuehren(mat, plan) {
  const gebucht = [], abgelehnt = [];
  for (const b of (plan && plan.buchungen) || []) {
    if (!SAMMEL_TUEREN.includes(b.tor) || !mat || typeof mat[b.tor] !== "function") {
      abgelehnt.push({ buchung: b, fehler: "Unbekannte Tür" }); continue;
    }
    try { gebucht.push(await mat[b.tor](b.daten)); }
    catch (e) { abgelehnt.push({ buchung: b, fehler: (e && e.message) || String(e) }); }
  }
  return { gebucht, abgelehnt };
}

// ============================================================
//  11.11.2026 · REVUE c-material §17.16 — LE MOTIF D'UNE ENTORSE AU PLAN
//  NE S'INVENTE PAS (Sammel-Rückgabe → Transfer).
//
//  LA RÈGLE DE LA MAISON, écrite dans la porte elle-même : un destinataire
//  qui n'est PAS prévu au plan sur la Baustelle cible passe quand même,
//  mais « ein Grund ist Pflicht » (`repository.js` ; ici même, l. 280).
//  Ce motif est ce que l'audit du transfert garde pour dire POURQUOI le plan
//  n'a pas été suivi.
//
//  CE QUI SE PASSAIT. Cinq des six chemins de ce module passent le texte
//  de l'homme tel quel et laissent la porte refuser s'il manque (la barre de
//  transfert juste au-dessus, `MaterialBaustellen`, `MaterialAktionSheet`,
//  `MaterialVorschlaege` — qui RENONCE si le texte est vide). Le SIXIÈME, la
//  Sammel-Rückgabe, remplaçait un champ vide par une phrase de son cru :
//  « Sammel-Rückgabe: Material direkt vor Ort übergeben ». Personne ne
//  l'avait dite. Elle AFFIRME un fait du monde (la remise s'est faite sur
//  place) que l'app ne peut pas savoir, et elle entrait dans l'audit comme
//  la raison d'un écart au plan. Le garde-fou de la maison devenait une
//  formalité : la porte voyait toujours un motif, donc elle ne refusait
//  jamais.
//
//  CE QUE JE GARDE, ET POURQUOI CE N'EST PAS LA MÊME CHOSE. Le `grund` du
//  transfert, lui, garde son défaut « Sammel-Rückgabe: Material bleibt im
//  Einsatz » : celui-là DÉCRIT la circonstance du geste, que l'app connaît
//  (l'homme a coché « transfer » dans une Sammel-Rückgabe), il n'affirme
//  rien sur le monde. Un libellé de circonstance n'est pas un fait inventé.
//
//  LE REFUS, ET IL DIT LAQUELLE DES TROIS LACUNES (S38). Le bouton était
//  déjà fermé avec sa phrase, mais UNE seule phrase pour trois manques
//  possibles. `sammelTransferFehlt` rend la phrase exacte, et le `hint`
//  rouge, le `title` du bouton et le toast de `MaterialVerfolgung.jsx` la
//  lisent au même endroit — source unique, comme le commentaire S38 du
//  bouton l'exige déjà. ET AUCUNE PHRASE NEUVE : la phrase du motif manquant
//  est MOT POUR MOT celle que la porte jetterait (`transferBuchen`), celle
//  des lacunes Ziel/Empfänger est celle que l'écran disait déjà.
// ============================================================
export function sammelTransferFehlt(z, cfg = {}, geplanteAuf = null) {
  if (!z || !(z.ausnahmen || []).some((a) => a.art === "transfer")) return "";
  const ziel = clean(cfg.ziel);
  const empf = clean(cfg.empfaenger);
  if (!ziel || !empf)
    return "Für einen Transfer fehlen Ziel-Baustelle und Empfänger — das Material geht nicht zurück, es geht weiter.";
  const geplant = typeof geplanteAuf === "function"
    ? (geplanteAuf(ziel) || []).some((n) => normName(n) === normName(empf)) : true;
  if (!geplant && !clean(cfg.abwGrund))
    return "Empfänger ist nicht auf der Ziel-Baustelle eingeplant — ein Grund ist Pflicht";
  return "";
}