// ============================================================
//  MESURE (Z1, 13.12.2026) — LES LECTURES DE LA MESURE (clé zwilling:messung_alles_1213). AUS : rien n'est lu.
//   · serveur : zwilling_messung_lesen() — les agrégats du profil PRINCIPAL de l'appelant (aucun nom, aucun montant) ;
//   · écran, avec ce que le Leitstand lit déjà :
//      – ausser_lv (Projektmanager) : la règle de N3 (business:stunden_ohne_lv_position_1213) — nachtragKandidaten de
//        type « funktion_fremd » sur le Wochenplan × LV-Soll × Nachträge ; un cas par (projet, fonction), avec ses heures ;
//      – schalter_fiche (Administrator) : le manifeste généré au build (scripts/messung-schalter-manifest.mjs).
//  Une lecture tombée : la source manque (« nicht gemessen »), jamais un zéro. Le geste : zwilling_messung_geste_setzen.
// ============================================================
import { tor } from "../leitstand/laden.js";

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

export const GESTE_REFUS = Object.freeze({
  "55000": "Die Messung ist gerade ausgeschaltet.",
  "42501": "Nur das zuständige Profil kann das festhalten.",
  "22023": "Diese Angabe ist nicht gültig.",
});
export const gesteRefusText = (r) => GESTE_REFUS[String((r && r.code) || "")] || "Nicht gespeichert — bitte erneut versuchen.";

/** Les portes serveur de la mesure. */
export function messungPorten(rpc = echtesRpc) {
  return {
    // Revue Z1/HF2 (13.12) : la lecture d'un profil dont l'appelant est le Träger résolu (le serveur juge) ; sans profil : son principal.
    lesen: (profil = null) => tor("zwilling_messung_lesen", profil ? { p_profil: profil } : {}, rpc),
    gesteSetzen: (art, ref) => tor("zwilling_messung_geste_setzen", { p_art: art, p_ref: ref }, rpc),
    /** Ligne 76 : les heures en jeu mesurées sur le plan, déposées fait par fait ; la somme, faite au serveur. */
    stundenSetzen: (mess) => tor("zwilling_messung_stunden_setzen", { p_mess: mess }, rpc),
    imSpiel: (profil) => tor("zwilling_messung_im_spiel", { p_profil: profil }, rpc),
    /** Ligne 124 : le point proposé, ACCEPTÉ par la personne, posé par la porte de la Notation (ses droits, son Verlauf,
     *  son « einmalig » : un même fait ne compte qu'une fois). */
    async punktBuchen(v) {
      try {
        const { notationRepository } = await import("../../notation/repository.js");
        const { verlaufAkteur } = await import("../../../lib/verlauf.js");
        const a = (() => { try { return verlaufAkteur(); } catch { return null; } })();
        await notationRepository.bewertungEinmalig({ mitarbeiterId: v.mitarbeiterId, quelle: v.quelle, delta: Number(v.delta),
          refTabelle: v.refTabelle || null, refId: v.refId || null, notiz: `${v.notiz} — aus Fakten vorgeschlagen, angenommen`,
          erstelltVon: (a && a.name) || null });
        return { ok: true };
      } catch { return { fehler: true, code: "" }; }
    },
  };
}

const aktiv = (p) => p && p.id && !p.geloescht && !p.archiviert;
const zahl = (x) => Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });

/** ausser_lv : pur. projekte (state:projekte), weeks (tout le Wochenplan), nachtraege, logik = { projektIst, nachtragKandidaten }. */
export function ausserLvMessen(projekte, { weeks = [], nachtraege = [], heute = null, logik } = {}) {
  if (!Array.isArray(projekte) || !Array.isArray(weeks) || !logik) return null;
  const faelle = [];
  let basis = 0;
  for (const p of projekte) {
    if (!aktiv(p)) continue;
    basis += 1;
    let ist, kand;
    try { ist = logik.projektIst({ weeks, projekt: p, katalogKunde: {}, heute }); } catch { continue; }
    try { kand = logik.nachtragKandidaten({ projekt: p, ist, katalogKunde: {}, vorhandene: nachtraege }); } catch { continue; }
    for (const k of kand || []) {
      if (!k || k.typ !== "funktion_fremd" || !(k.menge > 0)) continue;
      const code = String(k.ref).replace(/^ff:/, "");
      const titel = String(p.titel || p.name || p.kunde || "Projekt").trim().slice(0, 60);
      faelle.push({ id: `ohne-lv:${p.id}:${code}`, text: `${titel} · Funktion ${code}: ${zahl(k.menge)} h ohne LV-Position`, stunden: Math.round(k.menge * 10) / 10 });
    }
  }
  faelle.sort((a, b) => b.stunden - a.stunden || a.id.localeCompare(b.id));
  return { basis, faelle };
}

/** schalter_fiche : pur. Le manifeste → un cas par clé sans fiche ou sans retour (la clé n'est pas montrée). */
export function schalterFicheMessen(manifest) {
  if (!manifest || !Number.isFinite(Number(manifest.schalter))) return null;
  const ohneF = Array.isArray(manifest.ohneFiche) ? manifest.ohneFiche : [];
  const ohneR = Array.isArray(manifest.ohneRueckweg) ? manifest.ohneRueckweg : [];
  return { basis: Number(manifest.schalter), faelle: [
    ...ohneF.map((k) => ({ id: `schalter:${k}`, text: "Schalter ohne Fiche" })),
    ...ohneR.map((k) => ({ id: `rueckweg:${k}`, text: "Fiche ohne Rückweg" })),
  ] };
}

async function alleWochen() {
  const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js");
  const idx = await planungRepository.listWeeks();
  if (!Array.isArray(idx)) return null;
  return (await wochenLesen(idx)).filter(Boolean);
}

/**
 * La mesure complète d'un profil. `lv` : la lecture lvCockpitLesen déjà faite par le Leitstand (ou null).
 * → { quellen, seit, lokal, gelesen }
 */
export async function messungLesen(profil, { heute = null, lv = null, porten = messungPorten(), wochen = alleWochen } = {}) {
  const r = await porten.lesen(profil || null);
  const lokal = {};
  if (profil === "projektmanager" && lv && Array.isArray(lv.projekte)) {
    try {
      const logik = await import("../../projekte/logic.js");
      const weeks = await wochen();
      const m = ausserLvMessen(lv.projekte, { weeks, nachtraege: Array.isArray(lv.nachtraege) ? lv.nachtraege : [], heute, logik });
      if (m) lokal.ausser_lv = m;
    } catch { /* la source manque : « nicht gemessen » */ }
  }
  if (profil === "master") {
    try { const mod = await import("./schalterManifest.json"); const m = schalterFicheMessen(mod.default || mod); if (m) lokal.schalter_fiche = m; } catch { /* idem */ }
  }
  const gelesen = !!(r && !r.fehler && r.quellen && typeof r.quellen === "object");
  return { quellen: gelesen ? r.quellen : {}, seit: gelesen ? r.stand : null, lokal, gelesen };
}
