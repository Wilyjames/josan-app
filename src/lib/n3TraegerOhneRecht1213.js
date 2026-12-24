// ============================================================
//  Z1 · N3 « reste Q2 » (13.12.2026) — concept 6.V5 : « Rechte, Konto : titulaire ou Vertretung sans le droit ».
//  Clé `n3:q2_reste_1213` (lue par readFromKarte de lib/schalterKarte.js, seul « an » allume). AUS : aucune requête,
//  aucune entrée (n3Abfragen ne monte rien, la règle traeger_ohne_recht ne s'allume pas).
//
//  Le JUGE est le serveur (20261213660700_n3_traeger_ohne_recht.sql, n3_traeger_ohne_recht) : Zuordnungen en vigueur,
//  Abläufe actifs, rôle PRINCIPAL du compte, role_permissions réels. Ce fichier ne juge rien une seconde fois : il
//  appelle la porte (Administrator et Geschäftsführung seulement) et met chaque ligne dans la forme de la file
//  (lib/entscheidungen.js : `name` / `person` / `grund` voyagent hors de la phrase, `fuer` borne aux deux profils).
// ============================================================
import { readFromKarte } from "./schalterKarte.js";

export const TOR_SCHALTER = "n3:q2_reste_1213";
/** Les profils (drole PRINCIPAL) qui reçoivent ce fait : ceux qui règlent les droits et les Zuordnungen. */
export const TOR_PROFILE = Object.freeze(["master", "chefin"]);
export const TOR_QK = Object.freeze(["n3", "traegerOhneRecht"]);

/** « an » seulement ; carte illisible = AUS. `karte` pour les bancs. */
export function torAn(karte) {
  try { return ((karte || readFromKarte()) || {})[TOR_SCHALTER] === "an"; } catch { return false; }
}

/** La lecture part-elle pour ce profil principal ? Clé AN et Administrator / Geschäftsführung seulement. */
export function torDarf(drole, karte) {
  return torAn(karte) && TOR_PROFILE.includes(String(drole || ""));
}

async function echtesRpc() {
  const { supabase } = await import("../supabase.js");
  const { data, error } = await supabase.rpc("n3_traeger_ohne_recht", {});
  if (error) throw error;
  return data;
}

/** La porte réseau (react-query) ; `rpc` pour les bancs et la scène. */
export function traegerOhneRechtLesen(rpc = echtesRpc) { return rpc(); }

const txt = (v) => String(v == null ? "" : v).trim();
const ART_WORT = Object.freeze({ haupt: "Hauptträger", vertretung: "Vertretung" });

/** La réponse du serveur → la source de la règle : [{ id, name, person, grund, stand, frist, betroffen, fuer }].
 *  Réponse illisible → null (« nicht gemessen »), jamais une liste vide. */
export function traegerOhneRechtListe(antwort) {
  const zeilen = antwort && typeof antwort === "object" && Array.isArray(antwort.zeilen) ? antwort.zeilen : null;
  if (!zeilen) return null;
  const out = [];
  for (const z of zeilen) {
    if (!z || typeof z !== "object") continue;
    const person = txt(z.name), funktion = txt(z.funktion) || txt(z.funktion_id), recht = txt(z.recht);
    if (!person || !funktion || !recht) continue;
    const art = ART_WORT[txt(z.art)] || "Träger";
    const label = txt(z.recht_label) || recht;
    const ablaeufe = Array.isArray(z.ablaeufe) ? z.ablaeufe.map(txt).filter(Boolean) : [];
    out.push({
      id: `tor:${txt(z.profil_id) || person}:${txt(z.funktion_id) || funktion}:${txt(z.art)}:${recht}`,
      name: `${funktion} (${art}) — fehlt „${label}“`,
      person,
      grund: `Es fehlt das Recht „${label}“ (${recht})${ablaeufe.length ? ` · Ablauf: ${ablaeufe.join(", ")}` : ""}`,
      stand: txt(z.art) === "vertretung" ? "vertretung" : "haupt",
      funktion, recht, rechtLabel: label, art: txt(z.art), ablaeufe,
      fuer: TOR_PROFILE.slice(),
    });
  }
  return out;
}

/** MA-2 23.12 : la ligne exacte sous « Alle Rechte » (kern/zielOrt.js) : ce droit, à la rôle du compte. Rôle inconnue : null, le bouton ouvre l'écran comme avant. Se lit de la réponse, à part : la forme de la file ne change pas. */
export function traegerRechtZeilen(antwort) {
  const zeilen = antwort && Array.isArray(antwort.zeilen) ? antwort.zeilen : [];
  return zeilen.filter((z) => z && txt(z.recht) && txt(z.profil)).map((z) => ({ id: `tor:${txt(z.profil_id) || txt(z.name)}:${txt(z.funktion_id) || txt(z.funktion)}:${txt(z.art)}:${txt(z.recht)}`, recht: txt(z.recht), rolle: txt(z.profil) }));
}
