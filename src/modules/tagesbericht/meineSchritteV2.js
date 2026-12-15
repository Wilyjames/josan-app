// ============================================================
//  HOTFIX 15.12.2026 (REPRISE, lot H3 du Planspiel) — clé client `hotfix:meine_schritte_v2_1215`, AUS par défaut.
//  Fiche : docs/schalter/hotfix-meine-schritte-v2-1215.md.
//  « Meine Schritte » et le Leitstand des Netzes comptaient les étapes par FONCTION → Abteilung (l'ancien rattachement) :
//  Kraftstoff, Unterkunft, Fahrgemeinschaft, Statistiker et Teamleiter y voyaient 0 étape, LN-Management trop.
//  La répartition en vigueur est la v2 (profilVerteilungV2.json ; clés netz:profil_verteilung_1207 et
//  netz:profil_empfang_1206 « an » en prod) : chaque étape va à son `profil`, ou à chacun de ses `teile` ; une étape que la
//  v2 laisse où elle est (`nicht_anwendbar` : Lohn, vier Augen) reste chez le détenteur de sa fonction — exactement le
//  routage réel (une étape sans profil ni teile est servie à la fonction).
//  AFFICHAGE SEUL : aucun routage ne change, rien n'est lu ni écrit au serveur. AUS (absente, « aus », autre valeur, carte
//  illisible) : chaque fonction rend la valeur d'aujourd'hui (`alt`) ou null — l'app de 6346443653, à l'octet.
//  Pur : aucun React, aucun DOM, aucune I/O ; ne lève jamais.
// ============================================================
import V2 from "./profilVerteilungV2.json";
import KAT from "../../lib/zwilling/katalogModelle-1204.gen.json";
import { schalterAn } from "../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../lib/roles.js";

export const MS2_SCHALTER = "hotfix:meine_schritte_v2_1215";
const V2_ABLAEUFE = V2 && V2.ablaeufe, V2_NICHT = V2 && V2.nicht_anwendbar, KAT_MODELLE = KAT && KAT.modelle, KAT_FUNKTIONEN = KAT && KAT.funktionen;
export const MS2_VERSION = V2 && V2.version;

/** La clé est-elle allumée ? Seule la valeur exacte « an » ; sans carte ou carte illisible : éteinte. */
export function ms2An() {
  try { return schalterAn(MS2_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const zahl = (n) => (Number.isFinite(Number(n)) ? Number(n) : 0);
const schluessel = (a, nr) => `${txt(a)}#${zahl(nr)}`;
/** Le nom allemand d'un profil (DROLE_LABEL). */
export const profilName = (p) => DROLE_LABEL[txt(p)] || txt(p);
/** L'ordre des profils : celui de DROLE_LABEL (le même que partout dans l'app). */
const ORDNUNG = Object.keys(DROLE_LABEL);

// ---- la table, construite une fois -----------------------------------------------------------------------------------
let TABELLE = null;
function tabelle() {
  if (TABELLE) return TABELLE;
  const abteilung = new Map(liste(KAT_FUNKTIONEN).map((f) => [txt(f.id), txt(f.abteilung)]));
  const funktionVon = new Map();
  for (const m of liste(KAT_MODELLE)) for (const s of liste(m && m.schritte)) funktionVon.set(schluessel(m.id, s.nr), txt(s.funktion_id));
  const ablaufName = new Map(liste(V2_ABLAEUFE).map((a) => [txt(a.id), txt(a.name) || txt(a.id)]));
  const schritte = new Map();   // "ablauf#nr" → { ablauf_id, ablauf, nr, titel, profile: [{ profil, teil }], quelle }
  for (const a of liste(V2_ABLAEUFE)) {
    for (const s of liste(a && a.schritte)) {
      const profile = typeof s.profil === "string" && s.profil ? [{ profil: s.profil, teil: null }]
        : liste(s.teile).filter((t) => t && t.profil).map((t) => ({ profil: t.profil, teil: txt(t.titel) || null }));
      schritte.set(schluessel(a.id, s.nr), { ablauf_id: txt(a.id), ablauf: ablaufName.get(txt(a.id)), nr: zahl(s.nr), titel: txt(s.titel), profile, quelle: "v2" });
    }
  }
  for (const e of liste(V2_NICHT)) {   // laissée où elle est : chez le détenteur de la fonction (Lohn compris)
    const k = schluessel(e.ablauf_id, e.nr);
    if (schritte.has(k)) continue;
    const ab = abteilung.get(funktionVon.get(k) || "");
    schritte.set(k, { ablauf_id: txt(e.ablauf_id), ablauf: ablaufName.get(txt(e.ablauf_id)) || txt(e.ablauf_id), nr: zahl(e.nr), titel: txt(e.titel),
      profile: ab ? [{ profil: ab, teil: null }] : [], quelle: txt(e.grund) === "lohn" ? "lohn" : "funktion" });
  }
  TABELLE = { schritte, abteilung };
  return TABELLE;
}

/**
 * Les profils qui portent l'étape `nr` de l'Ablauf `ablaufId` selon la v2 (dédoublonnés, dans l'ordre des teile).
 * Étape inconnue de la v2 : le détenteur de sa fonction (`funktionId`, sinon `abteilung` donnée), sinon [].
 */
export function schrittProfile(ablaufId, nr, { funktionId = null, abteilung = null } = {}) {
  try {
    const s = tabelle().schritte.get(schluessel(ablaufId, nr));
    if (s) return [...new Set(s.profile.map((p) => p.profil))];
    const ab = tabelle().abteilung.get(txt(funktionId)) || txt(abteilung);
    return ab ? [ab] : [];
  } catch { return []; }
}

/** Ce qu'un profil porte selon la v2 : { profil, name, schritte, ablaeufe, eintraege: [{ key, ablauf_id, ablauf, nr, titel, teil, quelle }] }. */
export function profilSchritte(profil) {
  const p = txt(profil);
  const eintraege = [];
  try {
    for (const s of tabelle().schritte.values()) {
      for (const x of s.profile) {
        if (x.profil !== p) continue;
        eintraege.push({ key: `${schluessel(s.ablauf_id, s.nr)}${x.teil ? `:${x.teil}` : ""}`, ablauf_id: s.ablauf_id, ablauf: s.ablauf, nr: s.nr, titel: s.titel, teil: x.teil, quelle: s.quelle });
      }
    }
  } catch { /* rien */ }
  eintraege.sort((a, b) => String(a.ablauf).localeCompare(String(b.ablauf), "de") || a.nr - b.nr);
  const schritte = new Set(eintraege.map((e) => schluessel(e.ablauf_id, e.nr))).size;
  return { profil: p, name: profilName(p), schritte, ablaeufe: new Set(eintraege.map((e) => e.ablauf_id)).size, eintraege };
}

/** Tous les profils qui portent au moins une étape, dans l'ordre de l'app, et le total des étapes du réseau. */
export function profilTabelle() {
  let gesamt = 0;
  try { gesamt = tabelle().schritte.size; } catch { gesamt = 0; }
  const zeilen = ORDNUNG.map((p) => profilSchritte(p)).filter((z) => z.schritte > 0);
  return { gesamt, zeilen };
}

/** « 13 Schritte in 10 Abläufen ». */
export const zaehlSatz = (z) => `${zahl(z && z.schritte)} ${zahl(z && z.schritte) === 1 ? "Schritt" : "Schritte"} in ${zahl(z && z.ablaeufe)} ${zahl(z && z.ablaeufe) === 1 ? "Ablauf" : "Abläufen"}`;

// ---- Mein Zwilling · « Meine Schritte » ------------------------------------------------------------------------------
/**
 * Le bloc « Deine Schritte nach Profil » pour la personne connectée. AUS : null (rien n'est rendu).
 * AN : { profil, name, satz, eintraege } ; la Geschäftsführung (qui ne porte aucune partie) : { gf: true, satz, zeilen }.
 * Profil inconnu ou sans étape (Mitarbeiter) : null.
 */
export function meineSchritteSicht(drole) {
  try {
    if (!ms2An()) return null;
    const p = txt(drole);
    if (p === "chefin") {
      const t = profilTabelle();
      return { gf: true, satz: `Die Geschäftsführung trägt selbst keinen Schritt. Im Netz verteilt: ${t.gesamt} Schritte auf ${t.zeilen.length} Profile.`,
        zeilen: t.zeilen.map((z) => ({ key: z.profil, text: `${z.name}: ${zaehlSatz(z)}` })) };
    }
    if (!DROLE_LABEL[p]) return null;
    const z = profilSchritte(p);
    if (!z.schritte) return null;
    return { profil: p, name: z.name, satz: `Als ${z.name} trägst du ${zaehlSatz(z)}.`,
      eintraege: z.eintraege.map((e) => ({ key: e.key, text: `${e.ablauf} · Schritt ${e.nr}: ${e.teil ? `${e.teil} (Teil)` : e.titel}${e.quelle === "lohn" ? " · bleibt beim Lohn" : ""}` })) };
  } catch { return null; }
}

// ---- Leitstand des Netzes --------------------------------------------------------------------------------------------
const MOTIVE = ["verspaetet", "kein_traeger", "wartet_mensch", "wartet_fakt"];
/**
 * Les lignes « Abteilungen » du Leitstand. AUS : `alt` tel quel (les lignes du serveur, par fonction → Abteilung).
 * AN : les mêmes compteurs, recomptés depuis les étapes en cours (`r.netz.laeufe`) par PROFIL de la v2 — une étape à
 * plusieurs teile compte pour chacun de ses profils ; une étape laissée à sa fonction compte chez son détenteur.
 * `zaehlText(z)` est la mise en mots du Leitstand (netzLeitstand.js) ; le résultat a la forme de `alt` : [{ key, text, farbe }].
 */
export function leitstandProfile(alt, r, zaehlText) {
  try {
    if (!ms2An()) return alt;
    const laeufe = liste(r && r.netz && r.netz.laeufe);
    const z = new Map();
    for (const l of laeufe) {
      if (!l || typeof l !== "object") continue;
      const profile = schrittProfile(l.ablauf_id, l.nr, { funktionId: l.funktion_id, abteilung: l.abteilung });
      for (const p of profile.length ? profile : ["-"]) {
        if (!z.has(p)) z.set(p, { laufend: 0, verspaetet: 0, kein_traeger: 0, wartet_mensch: 0, wartet_fakt: 0 });
        const o = z.get(p);
        o.laufend += 1;
        if (MOTIVE.includes(l.motiv)) o[l.motiv] += 1;
      }
    }
    const rang = (p) => (ORDNUNG.includes(p) ? ORDNUNG.indexOf(p) : ORDNUNG.length);
    return [...z.entries()].sort((a, b) => rang(a[0]) - rang(b[0])).map(([p, o]) => ({
      key: p,
      text: `${p === "-" ? "ohne Profil" : profilName(p)}: ${zaehlText(o)}`,
      farbe: MOTIVE.slice(1).some((m) => o[m] > 0) ? "rot" : o.verspaetet > 0 ? "orange" : "gruen",
    }));
  } catch { return alt; }
}

/** Le titre de la liste du Leitstand : AUS `alt` (« Abteilungen ») ; AN « Profile (Verteilung v2) ». */
export function leitstandTitel(alt) { return ms2An() ? "Profile (Verteilung v2)" : alt; }

/** La liste fixe « Schritte je Profil » du Leitstand (ce que chaque profil porte au total) : AUS null ; AN [{ key, text }]. */
export function leitstandVerteilung() {
  try {
    if (!ms2An()) return null;
    return profilTabelle().zeilen.map((z) => ({ key: z.profil, text: `${z.name}: ${zaehlSatz(z)}` }));
  } catch { return null; }
}
