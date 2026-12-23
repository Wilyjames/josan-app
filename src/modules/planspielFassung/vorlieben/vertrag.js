// ============================================================
//  PLANSPIEL-FASSUNG · VORLIEBEN (C2-SIM-FREI, L12, 23.12.2026) — LE MESSAGE « Vorlieben (nur bei Gleichstand) » (page → app) et sa réponse. PUR.
//  Rien de neuf au serveur : la liste et les deux écritures du lot 22 (v2_praeferenzen_lesen / v2_praeferenz_setzen / v2_praeferenz_loeschen),
//  par les portes de planspiel1215/host/PraeferenzenTeil1221.jsx, sous LES MÊMES clés (concept:v2_praeferenzen_1220 et
//  fix:planspiel_l14_ecrans_v2_1221). La page ne connaît aucun identifiant : elle dit un nom ou un Kennzeichen, l'app cherche la ressource.
//    page → app : { kanal, v: 1, art: "vorlieben", ruf, tun: "lesen" | "merken" | "entfernen", sorte?: "fahrzeug"|"buero", name?, baustelle?, id? }
//    app → page : { kanal, v: 1, art: "vorlieben-antwort", ruf, stand: "ok"|"ungelesen"|"abgelehnt", satz?, schreiben, liste?: [ZEILE], ohneWirkung }
//      ZEILE : { id, art, name, baustelle, einsatz }   name "" = la ressource n'est plus connue ; einsatz : ne vaut que pour UN Einsatz
//      ohneWirkung : combien de préférences Material ou Projekt (la page ne choisit pas de matériel ; Projekte reste manuel)
//      sans `liste` : la page garde celle qu'elle a (jamais une liste vide à la place d'une lecture tombée)
//  AN_MARKE = "1" dans sessionStorage : l'app écoute.
// ============================================================
import { KANAL, VERSION } from "../geste/vertrag.js";
import { praeferenzenNormal } from "../../planspiel1215/host/praeferenzen1221.js";
export const AN_MARKE = "josan-planspiel-vorlieben-an", SORTEN = Object.freeze(["fahrzeug", "buero"]);
const text = (v, n = 200) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : typeof v === "number" && Number.isFinite(v) ? String(v) : "");
const klein = (t) => text(t).toLowerCase(), kz = (t) => klein(t).replace(/[^a-z0-9äöü]/g, "");

/** Relu champ par champ. → { ruf, tun, sorte, name, baustelle, id } | null (pas pour nous, ou illisible : aucune réponse) */
export function frageLesen(m) {
  if (!m || typeof m !== "object" || m.kanal !== KANAL || m.art !== "vorlieben" || m.v !== VERSION || !text(m.ruf, 80)) return null;
  const f = { ruf: text(m.ruf, 80), tun: m.tun, sorte: m.sorte, name: text(m.name), baustelle: text(m.baustelle) || null, id: text(m.id, 40) };
  if (f.tun === "lesen") return f;
  if (f.tun === "merken") return SORTEN.includes(f.sorte) && f.name ? f : null;
  return f.tun === "entfernen" && f.id ? f : null;
}

export const antwort = (frage, stand, mehr = {}) => ({ kanal: KANAL, v: VERSION, art: "vorlieben-antwort", ruf: frage.ruf, stand, ...mehr });

/** Le nom dit par la page → la ressource. Jamais deviné : aucun ou plusieurs → { fehler }. `d` = { mitarbeiter, fahrzeuge } */
export function ressource(d, sorte, name) {
  const l = sorte === "fahrzeug" ? d.fahrzeuge.filter((f) => f && f.id && kz(f.kennzeichen) && kz(f.kennzeichen) === kz(name)) : d.mitarbeiter.filter((m) => m && m.id && klein(m.name) === klein(name));
  if (l.length === 1) return { id: text(l[0].id) };
  return { fehler: l.length ? "Nicht gespeichert: Diesen Namen gibt es mehrmals." : sorte === "fahrzeug" ? "Nicht gespeichert: Dieses Fahrzeug steht nicht im Fuhrpark." : "Nicht gespeichert: Diese Person steht nicht in den Stammdaten." };
}

/** La liste du serveur → les lignes de la page. */
export function zeilen(roh, d) {
  const p = new Map(d.mitarbeiter.filter((m) => m && m.id).map((m) => [text(m.id), text(m.name)])), f = new Map(d.fahrzeuge.filter((x) => x && x.id).map((x) => [text(x.id), text(x.kennzeichen)]));
  const alle = roh.flatMap((r) => praeferenzenNormal([r]).map((n) => ({ ...n, id: r.id ?? null })));
  return {
    liste: alle.filter((n) => SORTEN.includes(n.art)).map((n) => ({ id: n.id, art: n.art, name: (n.art === "fahrzeug" ? f : p).get(n.ressourceId) || "", baustelle: n.baustelle, einsatz: !!n.engagementId })),
    ohneWirkung: alle.filter((n) => !SORTEN.includes(n.art)).length,
  };
}
