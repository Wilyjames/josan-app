// ============================================================
//  25.12.2026 · HOTFIX (ordre du Chef, capture 16:44) — UNE PHOTO OU UN DOCUMENT DANS UN GROUPE.
//  « Ganzes Team », « Alle Mitarbeiter » et les groupes Team. Le serveur le sait depuis le 11.11.2026
//  (20261111410000 : team_anhang_senden, team_anhaenge_lesen, team_anhang_lesen) ; seul l'écran refusait.
//  Un appel = le message ET sa pièce : jamais l'un sans l'autre. Les octets se lisent à la demande.
// ============================================================
import { useCallback, useEffect, useState } from "react"; import { useTabellenRuf } from "../../lib/useTabellenRunde.js";
import { kommWelt } from "../../lib/demo/kommWelt.js";
import { DEMO } from "../../lib/storage.js";

export const ortVon = ({ team = false, alle = false, gruppe = "" } = {}) => (team ? "dispo" : alle ? "alle" : gruppe ? "gruppe:" + gruppe : "");

const rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const f = new Error(error.message || "Team nicht erreichbar"); if (error.code) f.code = error.code; throw f; }
  return data;
};

const ENDUNG = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm" };
export const ERLAUBT = Object.freeze([...new Set(Object.values(ENDUNG))]);
export const istBild = (mime) => /^image\//.test(String(mime || ""));

/** Pur : la pièce préparée (prepFile) → ce que le serveur attend. Le type est celui des OCTETS (une photo est recomprimée en JPEG). */
export function anhangDatei(pf) {
  const m = /^data:([^;,]*)(?:;[^,]*)?,([\s\S]*)$/.exec(String((pf && pf.data) || ""));
  if (!m || !m[2]) throw new Error("Datei ist leer");
  const roh = String((pf && pf.name) || "").replace(/[/\\\p{Cc}]/gu, " ").replace(/\s+/g, " ").trim();
  const endung = (/\.([a-z0-9]+)$/i.exec(roh) || [])[1];
  let mime = m[1].toLowerCase();
  if (!ERLAUBT.includes(mime)) mime = ENDUNG[String(endung || "").toLowerCase()] || mime;
  if (!ERLAUBT.includes(mime)) throw Object.assign(new Error("Dateityp nicht erlaubt"), { code: "22023" });
  let name = roh || (istBild(mime) ? "Foto.jpg" : "Dokument");
  if (mime === "image/jpeg" && !/\.jpe?g$/i.test(name)) name = name.replace(/\.[a-z0-9]+$/i, "") + ".jpg";
  if (name.length > 200) name = name.slice(0, 190) + (/\.[a-z0-9]{1,5}$/i.exec(name) || [""])[0];
  return { name, mime, daten: m[2] };
}

/** Le refus du serveur, en mots de l'écran. */
export function anhangFehlerText(e) {
  const t = String((e && e.message) || "");
  if (/Dateityp/.test(t)) return "Dieser Dateityp geht nicht. Möglich sind Fotos, PDF, Word, Excel und kurze Videos.";
  if (/zu gro/i.test(t)) return "Die Datei ist zu groß.";
  if (/Zu viele Anh/.test(t)) return "Heute wurden schon sehr viele Anhänge gesendet. Bitte morgen weiter senden.";
  if (/unlesbar|leer|gelesen/i.test(t)) return "Die Datei ist nicht lesbar.";
  return "";
}

const vorfuehrung = () => DEMO || !!kommWelt();
const demo = new Map();
const demoGib = (ort) => { if (!demo.has(ort)) demo.set(ort, {}); return demo.get(ort); };
const speicher = new Map(), SPEICHER_MAX = 40;

/** Envoyer. `text` : l'envoi ordinaire du texte, pour le monde de démonstration seulement. */
export async function anhangSenden(ort, id, inhalt, datei, text) {
  const { prepFile } = await import("../../lib/files.js");
  const d = anhangDatei(await prepFile(datei, 1600));
  const url = "data:" + d.mime + ";base64," + d.daten;
  let r;
  if (vorfuehrung()) { r = await text(); demoGib(ort)[id] = { name: d.name, mime: d.mime, groesse: Math.floor(d.daten.length * 3 / 4), url }; }
  else r = await rpc("team_anhang_senden", { p_ort: ort, p_id: id, p_inhalt: inhalt, p_datei: d });
  merken(ort, id, { name: d.name, type: d.mime, data: url });
  return r;
}
function merken(ort, id, f) { const k = ort + "|" + id; speicher.delete(k); speicher.set(k, f); while (speicher.size > SPEICHER_MAX) speicher.delete(speicher.keys().next().value); }

// Z3 25.12. — le fil d'un seul Mitarbeiter (« ma:<id> ») et le Sakra-Kanal (« sakra ») : leurs messages vivent dans app_state, pas dans une table de groupe.
//  La pièce part d'abord (20261224022900 : team_faden_anhang_ablegen), le message la nomme ensuite ({ id, name, mime, groesse }). Qui lit le message lit la pièce.
export const FADEN_SAKRA = "sakra";
export const fadenOrt = (maId) => "ma:" + String(maId || "");
const istFaden = (ort) => ort === FADEN_SAKRA || String(ort || "").startsWith("ma:");
/** La référence rangée dans un message, telle que l'écran la montre ; tout autre contenu : null. */
export const fadenAnhangVon = (x) => (x && typeof x === "object" && /^[A-Za-z0-9_-]{16,80}$/.test(String(x.id || "")) && x.name && x.mime ? x : null);
/** Une clé par fichier choisi : renvoyé après une panne, le même envoi ne range pas la pièce deux fois. */
const fadenIds = new WeakMap();
export async function fadenAnhangAblegen(ort, datei) {
  if (!fadenIds.has(datei)) fadenIds.set(datei, crypto.randomUUID());
  const id = fadenIds.get(datei), { prepFile } = await import("../../lib/files.js"), d = anhangDatei(await prepFile(datei, 1600));
  const url = "data:" + d.mime + ";base64," + d.daten; let r = { id, name: d.name, mime: d.mime, groesse: Math.floor(d.daten.length * 3 / 4) };
  if (vorfuehrung()) demoGib(ort)[id] = { ...r, url };
  else r = await rpc("team_faden_anhang_ablegen", { p_ort: ort, p_id: id, p_datei: d });
  merken(ort, id, { name: d.name, type: d.mime, data: url });
  return { id, name: r.name, mime: r.mime, groesse: r.groesse };
}

/** Les octets d'une pièce : { name, type, data }. Lue une fois, gardée le temps de la page. */
export async function anhangLesen(ort, id) {
  const da = speicher.get(ort + "|" + id); if (da) return da;
  if (vorfuehrung()) { const x = demoGib(ort)[id]; if (!x) throw new Error("fehlt"); return { name: x.name, type: x.mime, data: x.url }; }
  const r = istFaden(ort) ? await rpc("team_faden_anhang_lesen", { p_ort: ort, p_id: id }) : await rpc("team_anhang_lesen", { p_ort: ort, p_nachricht: id });
  const f = { name: r.name, type: r.mime, data: "data:" + r.mime + ";base64," + r.daten };
  merken(ort, id, f); return f;
}

/** Les pièces du fil ouvert : { <id> : { name, mime, groesse } }. `takt` change (un message de plus) → relu ; une panne garde ce qui est là. */
export function useTeamAnhaenge(ort, takt) {
  const [stand, setStand] = useState({ ort: "", karte: {} });
  const laden = useCallback(() => {
    if (!ort) return Promise.resolve();
    const p = vorfuehrung() ? Promise.resolve({ ...demoGib(ort) }) : rpc("team_anhaenge_lesen", { p_ort: ort, p_seit: null });
    return p.then((k) => { if (k) setStand({ ort, karte: k }); }, (e) => console.warn("[team] Anhänge", e));
  }, [ort]);
  useEffect(() => { laden(); }, [laden, takt]); useTabellenRuf(/anhaenge$/, laden, !!ort);   // 26.12 : une photo envoyée d'ailleurs (echtzeit:tabellen_1226)
  return stand.ort === ort ? stand.karte : {};
}
/** Sans texte : une photo s'annonce « 📷 Foto » (liste, cloche, app d'avant), un document par son nom. */
export const FOTO_TEXT = "📷 Foto";
export const textFuerDatei = (f) => (f && istBild(f.type) ? FOTO_TEXT : (f && f.name) || "Dokument");
/** Sous la pièce, ce remplaçant ne se répète pas. */
export const ohneDateiname = (text, a) => (a && [a.name, FOTO_TEXT].includes(String(text || "").trim()) ? "" : text);
