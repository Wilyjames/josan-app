// ============================================================
//  C2-EINSTELLEN K3 (23.12.2026) — QUI REMPLACE UN PROFIL AUJOURD'HUI EN VOIT LES ÉCRANS.
//  Clé `rollen:vertretung_menue_1223` (fiche docs/schalter/rollen-vertretung-menue-1223.md), AUS : rien n'est lu, la liste du compte reste la même.
//  Le serveur donne les droits du jour (20261217200500, fix:vertretung_recht_1217) et les dit par `meine_vertretung_rechte()` ; aucun écran ne s'ouvrait.
//  Ici, le profil remplacé entre dans la liste des profils du compte pour ce jour : menu, écrans, boutons et cloches sont alors ceux que ce profil a
//  déjà partout dans l'app. Rien n'est écrit au compte. `lohn` et `master` n'y entrent jamais (même règle que le serveur).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { schalterAn } from "../../lib/schalterKarte.js";
import { istProfil, KEIN_PROFIL } from "../../lib/roles.js";
import { VERTRETUNG_RECHT_KARTE } from "../../lib/refusVorab1218.js";
import { DEMO } from "../../lib/storage.js";

export const VERTRETUNG_MENUE_SCHALTER = "rollen:vertretung_menue_1223";
const NIE = Object.freeze(["lohn", "master"]);
const LEER = Object.freeze([]);
/** Les deux clés : celle de l'écran, et celle du serveur (sans elle, aucun droit n'est donné). */
export function vertretungMenueAn() { try { return schalterAn(VERTRETUNG_MENUE_SCHALTER) && schalterAn(VERTRETUNG_RECHT_KARTE); } catch { return false; } }

export const berlinTag = (d = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d);

/** La réponse du serveur, encore valable aujourd'hui, sans profil inconnu ni profil que le compte a déjà. → [{ profil, bis }] */
export function vertretungGueltig(roh, eigene, tag = berlinTag()) {
  if (!Array.isArray(roh)) return LEER;
  const aus = [];
  for (const z of roh) {
    const profil = z && String(z.profil || ""), bis = z && String(z.bis || "").slice(0, 10);
    if (!istProfil(profil) || NIE.includes(profil) || (eigene || []).includes(profil) || !(bis >= tag) || aus.some((x) => x.profil === profil)) continue;
    aus.push({ profil, bis });
  }
  return aus.length ? aus : LEER;
}

/** Les profils du compte, puis ceux qu'il remplace. Un compte sans profil n'en gagne pas. Rien à ajouter : le MÊME tableau. */
export function mitVertretung(liste, vertretung) {
  if (!Array.isArray(liste) || !liste.length || liste.includes(KEIN_PROFIL) || !vertretung || !vertretung.length) return liste;
  return [...liste, ...vertretung.map((v) => v.profil)];
}

async function lesen() {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("meine_vertretung_rechte", {});
  if (error) throw new Error("meine_vertretung_rechte: " + error.message);
  return data;
}

/** [{ profil, bis }] pour ce compte et ce jour. Relu au retour sur l'app et toutes les 10 minutes ; à minuit la date (`bis`) ferme. */
export function useVertretungHeute(account, eigene) {
  const id = (account && account.role === "disposition" && account.id) || null, tag = berlinTag();
  const an = vertretungMenueAn() && !!id && !DEMO;
  const { data } = useQuery({ queryKey: ["vertretung", "heute", id, tag], queryFn: lesen, enabled: an, staleTime: 60_000, refetchInterval: 600_000, refetchOnWindowFocus: true });
  const kette = (eigene || []).join("|");
  return useMemo(() => (an ? vertretungGueltig(data, kette.split("|"), tag) : LEER), [an, data, kette, tag]);
}
