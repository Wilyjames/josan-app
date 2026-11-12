// ============================================================
//  09.11.2026 · KOMM-12 — le NOM et la PHOTO de « Alle Mitarbeiter » (le propriétaire : « on doit pouvoir changer ce groupe
//  photo de profil et même le renommer »). Serveur : 20261109110700 (alle_kanal_profil_lesen / _setzen), droit EXISTANT
//  sonder.betriebsregeln. Tant que la migration n'est pas posée : la lecture rend null → le nom d'avant, aucune photo,
//  et le geste n'est proposé à personne (darfVerwalten faux). Démo : un magasin local, tout le monde peut l'ouvrir.
// ============================================================
import { DEMO, sGet, sSet } from "../../lib/storage.js"; import { queryClient } from "../../data/queryClient.js"; import { alleProfilSchlank } from "./bilderSchlank.js";   // 09.11.2026 train 12 : invalidation ciblée de « alle-profil » (n°39)

export const ALLE_ANZEIGE = "Alle Mitarbeiter";
const DEMO_KEY = "demo:alleprofil";

/** Le profil normalisé : { name, beschreibung, bild, darfVerwalten, vomServer }. */
export function alleProfil(roh) {
  const g = roh && typeof roh === "object" ? roh : null;
  const txt = (x, max) => String(x == null ? "" : x).trim().slice(0, max);
  return {
    name: txt(g && g.name, 80) || ALLE_ANZEIGE,
    beschreibung: txt(g && g.beschreibung, 500),
    bild: g && typeof g.bild === "string" && g.bild.startsWith("data:image/") ? g.bild : null,
    darfVerwalten: !!(g && g.darf_verwalten),
    vomServer: !!g,
  };
}

const rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message || "Nicht gespeichert");
  return data;
};

export const alleProfilRepository = {
  /** Jamais d'exception : null = pas lisible (migration absente, hors ligne) → l'écran d'avant. */
  async lesen() {
    try {
      if (DEMO) { const d = await sGet(DEMO_KEY, null); return alleProfil({ ...(d && typeof d === "object" ? d : {}), darf_verwalten: true }); }
      return alleProfil(await alleProfilSchlank(rpc));   // TEAM CONFORT 1 : sans la photo si le serveur le sait (20261110111000)
    } catch (e) { console.warn("[chat] alle_kanal_profil_lesen", e); return alleProfil(null); }
  },
  /** Lève avec le message du serveur (l'écran le dit). */
  async setzen({ name = null, beschreibung = null, bild = null, bildSetzen = false } = {}, { nurLesen = false } = {}) {
    if (nurLesen) throw new Error("In der Ansicht nur lesen");
    if (DEMO) {
      const alt = (await sGet(DEMO_KEY, null)) || {};
      const g = { name: name == null ? alt.name || ALLE_ANZEIGE : String(name).trim().slice(0, 80) || alt.name || ALLE_ANZEIGE,
        beschreibung: beschreibung == null ? alt.beschreibung || null : String(beschreibung).trim().slice(0, 500) || null,
        bild: bildSetzen ? bild || null : alt.bild || null };
      await sSet(DEMO_KEY, g); queryClient.invalidateQueries({ queryKey: ["alle-profil"] });
      return alleProfil({ ...g, darf_verwalten: true });
    }
    const neu = alleProfil(await rpc("alle_kanal_profil_setzen", { p_name: name, p_beschreibung: beschreibung, p_bild: bild, p_bild_setzen: !!bildSetzen })); queryClient.invalidateQueries({ queryKey: ["alle-profil"] }); return neu;
  },
};
