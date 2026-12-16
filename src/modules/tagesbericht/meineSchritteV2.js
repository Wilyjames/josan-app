// ============================================================
//  HOTFIX 15.12.2026 (REPRISE, lot H3 du Planspiel) — clé client `hotfix:meine_schritte_v2_1215`, AUS par défaut.
//  Fiche : docs/schalter/hotfix-meine-schritte-v2-1215.md.
//  « Meine Schritte » et le Leitstand des Netzes comptaient les étapes par FONCTION → Abteilung (l'ancien rattachement) :
//  Kraftstoff, Unterkunft, Fahrgemeinschaft, Statistiker et Teamleiter y voyaient 0 étape, LN-Management trop.
//  La répartition en vigueur est la v2 (profilVerteilungV2.json ; clés netz:profil_verteilung_1207 et
//  netz:profil_empfang_1206 « an » en prod) : chaque étape va à son `profil`, ou à chacun de ses `teile`. Une étape que la
//  v2 laisse où elle est (`nicht_anwendbar` : 7 Lohn, 2 vier Augen) n'a AUCUN profil fixe : le serveur la sert à la personne
//  qui porte la fonction ce jour (ueber_funktion). Elle est comptée À PART, jamais dans le total d'un profil (décision de
//  cohérence avec O1, O8 et la prod, 15.12). Une étape hors de la v2 : même chose (servie à la fonction).
//  AFFICHAGE SEUL : aucun routage ne change, rien n'est lu ni écrit au serveur. AUS (absente, « aus », autre valeur, carte
//  illisible) : chaque fonction rend la valeur d'aujourd'hui (`alt`) ou null — l'app de 6346443653, à l'octet.
//  Pur : aucun React, aucun DOM, aucune I/O ; ne lève jamais.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { katalogFuer, katalogTabelle, jumeauAn } from "../../lib/zwilling/katalogTor.js";   // ADAPT JUMEAU 16.12 : la porte du catalogue (concept:jumeau_ablaeufe_1216 ; AUS : profilVerteilungV2.json, le même objet)

export const MS2_SCHALTER = "hotfix:meine_schritte_v2_1215";
export const MS2_VERSION = katalogFuer({}).version;

/** La clé est-elle allumée ? Seule la valeur exacte « an » ; sans carte ou carte illisible : éteinte.
 *  ADAPT JUMEAU 16.12 : concept:jumeau_ablaeufe_1216 « an » montre aussi le bloc (chaque profil voit ses pas). */
export function ms2An() {
  try { return schalterAn(MS2_SCHALTER) === true || jumeauAn(); } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const zahl = (n) => (Number.isFinite(Number(n)) ? Number(n) : 0);
const schluessel = (a, nr) => `${txt(a)}#${zahl(nr)}`;
/** Le nom allemand d'un profil (DROLE_LABEL). */
export const profilName = (p) => DROLE_LABEL[txt(p)] || txt(p);
/** L'ordre des profils : celui de DROLE_LABEL (le même que partout dans l'app). */
const ORDNUNG = Object.keys(DROLE_LABEL);

// ---- la table : celle de la porte (une par catalogue, construite une fois) -------------------------------------------
//  AUS : la table de profilVerteilungV2.json, à l'octet (mêmes entrées, même ueberFunktion) ; AN : celle du catalogue tiré du code.
function tabelle() { return katalogTabelle(katalogFuer().verteilung); }

/**
 * Les profils qui portent l'étape `nr` de l'Ablauf `ablaufId` selon la v2 (dédoublonnés, dans l'ordre des teile).
 * [] : aucun profil fixe — l'étape va à la personne qui porte la fonction ce jour (nicht_anwendbar de la v2, ou hors v2).
 */
export function schrittProfile(ablaufId, nr) {
  try {
    const s = tabelle().schritte.get(schluessel(ablaufId, nr));
    return s ? [...new Set(s.profile.map((p) => p.profil))] : [];
  } catch { return []; }
}

/** Les étapes sans profil fixe (nicht_anwendbar de la v2) : { gesamt, lohn, vier_augen, sonst }. */
export function ueberFunktion() {
  try { return { ...tabelle().ueberFunktion }; } catch { return { gesamt: 0, lohn: 0, vier_augen: 0, sonst: 0 }; }
}
/** « 9 Schritte gehen an die Person, die die Funktion heute trägt (7 Lohn, 2 Vier-Augen) ». */
export function ueberFunktionSatz() {
  const u = ueberFunktion();
  const teile = [u.lohn ? `${u.lohn} Lohn` : "", u.vier_augen ? `${u.vier_augen} Vier-Augen` : "", u.sonst ? `${u.sonst} andere` : ""].filter(Boolean).join(", ");
  return `${u.gesamt} ${u.gesamt === 1 ? "Schritt geht" : "Schritte gehen"} an die Person, die die Funktion heute trägt${teile ? ` (${teile})` : ""}`;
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

/** Tous les profils qui portent au moins une étape, dans l'ordre de l'app ; le total des étapes du réseau (avec celles sans profil). */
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
    if (Array.isArray(drole)) return meineSchritteSichtKonto(drole);
    const p = txt(drole);
    if (p === "chefin") {
      const t = profilTabelle();
      const u = ueberFunktion();
      const netz = `Im Netz: ${t.gesamt} Schritte, davon ${t.gesamt - u.gesamt} auf ${t.zeilen.length} Profile verteilt.`;
      const eigen = jumeauAn() ? profilSchritte("chefin") : null;   // ADAPT JUMEAU : im Katalog aus dem Code trägt die GF eigene Schritte (Entscheidungen)
      const profilZeilen = [...t.zeilen.map((z) => ({ key: z.profil, text: `${z.name}: ${zaehlSatz(z)}` })), { key: "ueber_funktion", text: ueberFunktionSatz() }];
      if (eigen && eigen.schritte) {
        return { gf: true, satz: `Als ${eigen.name} trägst du ${zaehlSatz(eigen)}. ${netz}`,
          zeilen: [...eigen.eintraege.map((e) => ({ key: `eigen:${e.key}`, text: `${e.ablauf} · Schritt ${e.nr}: ${e.titel}` })), ...profilZeilen] };
      }
      return { gf: true, satz: `Die Geschäftsführung trägt selbst keinen Schritt. ${netz}`, zeilen: profilZeilen };
    }
    if (!DROLE_LABEL[p]) return null;
    const z = profilSchritte(p);
    if (!z.schritte) return null;
    return { profil: p, name: z.name, satz: `Als ${z.name} trägst du ${zaehlSatz(z)}.`,
      eintraege: [...z.eintraege.map((e) => ({ key: e.key, text: `${e.ablauf} · Schritt ${e.nr}: ${e.teil ? `${e.teil} (Teil)` : e.titel}` })), { key: "ueber_funktion", text: `Nicht mitgezählt: ${ueberFunktionSatz()}.` }] };
  } catch { return null; }
}

/**
 * ADAPT JUMEAU 16.12 : un compte à plusieurs profils (drole + droles) voit les pas de CHACUN de ses profils.
 * Un seul profil : la vue d'un profil (même forme qu'hier). Plusieurs : { profile: [vue…], satz, eintraege } (concaténés).
 */
function meineSchritteSichtKonto(profile) {
  const ps = [...new Set(profile.map(txt).filter(Boolean))];
  if (ps.length <= 1) return meineSchritteSicht(ps[0] || "");
  const sichten = ps.map((p) => meineSchritteSicht(p)).filter((x) => x && !x.gf);
  const gf = ps.includes("chefin") ? meineSchritteSicht("chefin") : null;
  if (!sichten.length) return gf;
  if (sichten.length === 1 && !gf) return sichten[0];
  if (gf) return { ...gf, satz: [gf.satz, ...sichten.map((x) => x.satz)].join(" "),   // GF + autres profils : la vue GF garde ses lignes, les pas des autres profils s'y ajoutent
    zeilen: [...sichten.flatMap((x) => x.eintraege.filter((e) => e.key !== "ueber_funktion").map((e) => ({ key: `${x.profil}:${e.key}`, text: `${x.name} · ${e.text}` }))), ...gf.zeilen] };
  return { profil: sichten.map((x) => x.profil).join(","), name: sichten.map((x) => x.name).join(", "), profile: sichten,
    satz: sichten.map((x) => x.satz).join(" "),
    eintraege: sichten.flatMap((x) => x.eintraege.filter((e) => e.key !== "ueber_funktion").map((e) => ({ key: `${x.profil}:${e.key}`, text: `${x.name} · ${e.text}` })))
      .concat([{ key: "ueber_funktion", text: `Nicht mitgezählt: ${ueberFunktionSatz()}.` }]) };
}

// ---- Leitstand des Netzes --------------------------------------------------------------------------------------------
const MOTIVE = ["verspaetet", "kein_traeger", "wartet_mensch", "wartet_fakt"];
/**
 * Les lignes « Abteilungen » du Leitstand. AUS : `alt` tel quel (les lignes du serveur, par fonction → Abteilung).
 * AN : les mêmes compteurs, recomptés depuis les étapes en cours (`r.netz.laeufe`) par PROFIL de la v2 — une étape à
 * plusieurs teile compte pour chacun de ses profils ; une étape sans profil fixe va sur la ligne « Über die Funktion ».
 * `zaehlText(z)` est la mise en mots du Leitstand (netzLeitstand.js) ; le résultat a la forme de `alt` : [{ key, text, farbe }].
 */
export function leitstandProfile(alt, r, zaehlText) {
  try {
    if (!ms2An()) return alt;
    const laeufe = liste(r && r.netz && r.netz.laeufe);
    const z = new Map();
    for (const l of laeufe) {
      if (!l || typeof l !== "object") continue;
      const profile = schrittProfile(l.ablauf_id, l.nr);   // [] : sans profil fixe, à la personne qui porte la fonction ce jour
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
      text: `${p === "-" ? "Über die Funktion (wer sie heute trägt)" : profilName(p)}: ${zaehlText(o)}`,
      farbe: MOTIVE.slice(1).some((m) => o[m] > 0) ? "rot" : o.verspaetet > 0 ? "orange" : "gruen",
    }));
  } catch { return alt; }
}

/** Le titre de la liste du Leitstand : AUS `alt` (« Abteilungen ») ; AN « Profile (Verteilung v2) ». */
export function leitstandTitel(alt) { return !ms2An() ? alt : jumeauAn() ? "Profile (Abläufe aus dem Code)" : "Profile (Verteilung v2)"; }

/** La liste fixe « Schritte je Profil » du Leitstand (ce que chaque profil porte au total) : AUS null ; AN [{ key, text }]. */
export function leitstandVerteilung() {
  try {
    if (!ms2An()) return null;
    return [...profilTabelle().zeilen.map((z) => ({ key: z.profil, text: `${z.name}: ${zaehlSatz(z)}` })), { key: "ueber_funktion", text: ueberFunktionSatz() }];
  } catch { return null; }
}
