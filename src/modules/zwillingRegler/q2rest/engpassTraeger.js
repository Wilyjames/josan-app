// ============================================================
//  Z1 · N3 « reste Q2 », contre-audit 6.A1 (13.12.2026) — ENGPASS JE TRÄGER (clé n3:q2_reste_1213).
//  L'Ablauf-Kontrolle dit chaque écart par PROFIL ; il manquait le goulot PAR TITULAIRE. La porte serveur
//  n3_engpass_traeger (migration 20261213660900, Leitung par son profil principal) range chaque étape ouverte chez son
//  titulaire ; ce fichier la lit (clé AUS : null, aucun appel) et met les chiffres en phrases allemandes (pur).
//  « Vertretung vorschlagen » n'est qu'un indice : rien n'est réattribué ici.
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { anzeigeTag } from "../../../lib/dates.js";

export const EP_SCHALTER = "n3:q2_reste_1213";
export const engpassAn = () => { try { return readFromKarte()[EP_SCHALTER] === "an"; } catch { return false; } };
/** Ceux qui voient le Leitstand : Geschäftsführung et Administrator — jugés sur le profil PRINCIPAL seul. */
export const EP_LEITUNG = Object.freeze(["chefin", "master"]);
export const engpassDarf = (drole) => EP_LEITUNG.includes(String(drole || ""));

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** → null (clé AUS ou profil principal hors Leitung : aucun appel) | { gelesen, tag, schritte, traeger:[…] } | { fehler, code } */
export async function engpassLesen({ drole = "", rpc = echtesRpc, an = engpassAn } = {}) {
  if (!an() || !engpassDarf(drole)) return null;
  let d;
  try { d = await rpc("n3_engpass_traeger", {}); } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
  if (!d || d.gelesen !== true || !Array.isArray(d.traeger)) return { fehler: true, code: "" };
  return d;
}

const EXTRA = { buero: "Büro", mitarbeiter: "Mitarbeitende", sakra: "SAKRA" };
export const profilName = (p) => DROLE_LABEL[p] || EXTRA[p] || String(p || "");
const kurz = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const nf = (x) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 }).format(Math.max(0, Math.round(Number(x) || 0)));
const zahlWort = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** Un compte sans nom (le serveur rend « Ohne Namen ») se dit par son profil : « Konto Fuhrpark (ohne Namen) ». */
const OHNE = "Ohne Namen";
const personName = (t) => (t.name && t.name !== OHNE ? t.name : t.profil ? `Konto ${profilName(t.profil)} (ohne Namen)` : "Konto ohne Namen");

/** Le titulaire, dit pour l'écran : la personne (et son profil), sinon le profil, sinon « ohne Träger ». */
export function traegerName(t) {
  if (!t) return "Ohne Träger";
  if (t.art === "person") return personName(t);
  if (t.art === "profil") return `Profil ${profilName(t.profil)}`;
  return "Ohne Träger";
}
export function traegerUnter(t) {
  if (!t) return "";
  if (t.art === "person") return profilName(t.profil);
  if (t.art === "profil") return "mehrere Konten, niemand fest zugeordnet";
  return "Schritt ohne Besitzer und ohne Funktion";
}

/** Heures d'attente → « 36 h » sous 2 jours, sinon « 5 Tage ». */
export function wartenText(stunden) {
  const h = Math.max(0, Math.round(Number(stunden) || 0));
  return h < 48 ? `${nf(h)} Std.` : zahlWort(Math.round(h / 24), "Tag", "Tage");
}

/** La plus ancienne étape, en une ligne. */
export function aeltesterText(a) {
  if (!a) return "";
  const wo = `${a.name || "Ablauf"} · Schritt ${a.nr}/${a.anzahl}`;
  const seit = a.seit ? ` · offen seit ${kurz(a.seit)}` : "";
  const spaet = a.tage > 0 ? ` · ${zahlWort(a.tage, "Tag", "Tage")} über der Frist` : a.frist ? ` · Frist ${anzeigeTag(String(a.frist).slice(0, 10))}` : "";
  return `${wo}${seit}${spaet}`;
}

/** Ce qui attend derrière le titulaire. */
export function blockiertText(t) {
  const teile = [zahlWort(Number(t.faelle) || 0, "Ablauf", "Abläufe")];
  if (Number(t.folgeschritte) > 0) teile.push(`${zahlWort(Number(t.folgeschritte), "Folgeschritt wartet", "Folgeschritte warten")}`);
  return teile.join(" · ");
}

/** L'indice de Vertretung (jamais une réattribution). null : rien à proposer. */
export function vertretungText(t) {
  const v = t && t.vertretung;
  if (!v) return null;
  if (v.art === "person") return `${personName(v)}${v.name && v.name !== OHNE ? ` (${profilName(v.profil)})` : ""} ist heute da und als Vertretung eingetragen.`;
  return `Profil ${profilName(v.profil)} ist als Vertretung eingetragen und heute besetzt.`;
}

/** Le ton d'une ligne : en retard ou absent → gefahr ; ouvert seulement → warn. */
export const traegerTon = (t) => (t && (Number(t.verspaetet) > 0 || t.abwesend) ? "gefahr" : "warn");

/** La phrase de tête de la carte. */
export function engpassSatz(d) {
  const l = (d && Array.isArray(d.traeger)) ? d.traeger : [];
  if (!l.length) return "Kein offener Ablauf-Schritt — niemand hält etwas auf.";
  const erst = l[0];
  const spaet = Number(erst.verspaetet) || 0;
  return `${traegerName(erst)} hält ${zahlWort(Number(erst.offen) || 0, "offenen Schritt", "offene Schritte")}${spaet ? `, davon ${spaet} über der Frist` : ""}.`;
}
