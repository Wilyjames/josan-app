// C2-PS-INTERIEURS-3 · 22.12.2026 — « ERSATZ SUCHEN » depuis une Schicht d'un bâtiment (clé planspiel:innen_modell_1222, AUS : jamais chargé).
// Aucun calcul neuf : les candidats sont ceux que le moteur du personnel a jugés sur la semaine déjà lue par la ville (host/plan1222/dinge :
// papiers, Ruhezeit, disponibilité, double emploi), triés par `schichtZoom`. Chargé au premier toucher seulement ; rien n'est écrit, rien
// n'est lu de plus (Nachträge et dossiers sont inutiles ici : leurs lectures sont fermées). Illisible : null, la fiche le dit.
import { kwGrenzen } from "../lesen/innen/kw.js";

const liste = (v) => (Array.isArray(v) ? v : []);
/** « schicht:<Montag>:<Kasten>-<Tag> » ou « schicht:<Kasten>-<Tag> » → { montag, kasten, tag }. */
export function schichtOrt(id, kw = null) {
  const m = /^schicht:(?:(\d{4}-\d{2}-\d{2}):)?(\d+)-(\d)$/.exec(id || ""), g = m && !m[1] ? kwGrenzen(kw) : null;
  return m ? { montag: m[1] || (g && g.von) || null, kasten: m[2], tag: m[3] } : null;
}
/** Ce que la ville a lu, au moment du toucher (PL_APP._q, host/appDaten.jsx) ; `stadt` donné : lui. */
const ausDerStadt = (stadt) => { if (stadt && stadt.leitstand) return stadt.leitstand; try { return window.PL_APP._q.leitstand || null; } catch { return null; } };
const PORTEN = { laden: () => import("./plan1222/dinge/laden.js"), zoom: () => import("./plan1222/dinge/schicht.js"), graph: () => import("./plan1222/dinge/graph.js") };

/** → une fonction (objekt) → { posten: [{ funktion, text, gelesen, sofort: [{ id, name }], klaeren: [{ id, name, grund }] }] } | null ; null = ce profil ne planifie pas. */
export function ersatzSucherVon({ stadt = null, heute = null, profil = null, rechte = null, kw = null } = {}, porten = PORTEN) {
  if (!liste(rechte).includes("plan") || profil === "mitarbeiter") return null;
  let quelle = null, daten = null;   // une copie : le graphe de la ville garde le sien, avec ses Nachträge
  return async (objekt) => {
    const o = schichtOrt(objekt.id, kw), jetzt = ausDerStadt(stadt); if (!o || !o.montag || !jetzt) return null;
    if (jetzt !== quelle) { quelle = jetzt; daten = { ...jetzt }; }
    const [L, Z, G] = await Promise.all([porten.laden(), porten.zoom(), porten.graph()]);
    const zu = async () => null, graph = await L.dingeLaden({ app: { _q: { leitstand: daten }, _heute: heute }, profil, montag: o.montag }, { nachtraege: zu, vorgaenge: zu });
    const d = G.dingeDerArt(graph, "schicht").find((x) => String(x.roh.id).endsWith(`|${o.kasten}|${o.tag}`)), s = d && Z.schichtZoom(graph, d.id); if (!s) return null;
    const weg = new Set(liste(objekt.ersatz && objekt.ersatz.fuer).map(String)), P = liste(d.roh.posten);
    const alle = s.ersatz, dran = alle.filter((e) => e.offen || weg.has(String(P[e.nr] && P[e.nr].person)));
    const eins = (p) => ({ id: `mitarbeiter:${p.person}`, name: p.name, grund: liste(p.gruende).join(", ") || "bitte klären" });
    return { posten: (dran.length ? dran : alle).map((e) => ({ nr: e.nr, funktion: e.offen ? e.funktion : `${e.funktion}, für ${e.jetzt}`, text: e.text, gelesen: e.gelesen, sofort: e.sofort.map(eins), klaeren: e.klaeren.map(eins) })) };
  };
}
