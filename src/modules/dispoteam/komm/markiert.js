// ============================================================
//  08.11.2026 · KOMM-DESIGN-9 — B5 « Markierte Nachrichten » sur le serveur de B.ks2 (20261108270200 / 270400,
//  contrat MARKIERT de _vertrag.js) : team_nachricht_markieren, team_nachricht_entmarkieren, team_markierte_lesen.
//  Gardes : sous Nur-Ansicht (nurLesen) RIEN n'est lu ni écrit (même garde que kommServer.nurAnsicht, que le banc mute).
//  Monde « komm » (DEV) : la liste du seed, en mémoire ; AUCUN appel serveur.
//  Lecture : null quand le serveur refuse ou manque (l'écran le dit) ; écriture : lève (l'écran dit l'échec).
// ============================================================
import { kommWelt } from "../../../lib/demo/kommWelt.js";
import { nurAnsicht } from "../kommServer.js";

export const MARKIERT_QUELLEN = Object.freeze(["gruppe", "alle", "dispo_gruppe", "dm"]);

const rpc = async (name, args) => {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message || "Nicht gespeichert");
  return data;
};

let demo = null;   // la liste du monde komm, copiée une fois (les gestes de la séance y vivent)
const demoListe = (kw) => { if (!demo) demo = (kw.markierte || []).map((z) => ({ ...z })); return demo; };
/** Pour les bancs. */
export const _demoVergessen = () => { demo = null; };

const pruefen = (quelle, id) => {
  if (!MARKIERT_QUELLEN.includes(quelle)) throw new Error("Quelle unbekannt");
  if (!id || typeof id !== "string") throw new Error("Nachricht unbekannt");
};

export const markiertServer = {
  /** ZEILE[] ({ quelle, id, am, verfuegbar, nachricht: { wer, ts, text, ort } | null }), ou null. */
  lesen: async (o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt();
    if (kw) return demoListe(kw).map((z) => ({ ...z }));
    try { const r = await rpc("team_markierte_lesen", {}); return Array.isArray(r) ? r : null; } catch (e) { console.warn("[komm] markierte", e); return null; }
  },
  markieren: async (quelle, id, nachricht = null, o) => {
    if (nurAnsicht(o)) return null;
    pruefen(quelle, id);
    const kw = kommWelt();
    if (kw) {
      const l = demoListe(kw);
      if (!l.some((z) => z.quelle === quelle && z.id === id)) l.unshift({ quelle, id, am: new Date().toISOString(), verfuegbar: !!nachricht, nachricht });
      return { quelle, id, markiert: true, am: l[0].am };
    }
    return rpc("team_nachricht_markieren", { p_quelle: quelle, p_id: id });
  },
  entmarkieren: async (quelle, id, o) => {
    if (nurAnsicht(o)) return null;
    pruefen(quelle, id);
    const kw = kommWelt();
    if (kw) { demo = demoListe(kw).filter((z) => !(z.quelle === quelle && z.id === id)); return { quelle, id, markiert: false }; }
    return rpc("team_nachricht_entmarkieren", { p_quelle: quelle, p_id: id });
  },
};

const ORT = { alle: "Alle Mitarbeiter", dispo_gruppe: "Ganzes Team", dm: "Direktnachricht" };
/** Une ligne de la liste (sres de la palette) : « wer · Ort · Zeit » puis le texte ; un message retiré le dit. */
export function markiertZeile(z, zeit = (t) => t) {
  const n = z && z.nachricht;
  const ort = n && n.ort && n.ort.name ? n.ort.name : ORT[z && z.quelle] || "";
  return { key: (z && z.quelle) + ":" + (z && z.id), kopf: [n && n.wer, ort, n && n.ts ? zeit(n.ts) : ""].filter(Boolean).join(" · "),
    text: z && z.verfuegbar && n ? n.text || "" : "Nachricht nicht mehr verfügbar", weg: !(z && z.verfuegbar && n) };
}
