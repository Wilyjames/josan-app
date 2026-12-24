// RECHTE-1223 · die zwei Türen des Servers (20261223661100) und die reinen Regeln des Schirms.
import { zeitBerlin } from "./zeit.js";
export const SCHALTER = Object.freeze([
  { id: "lesen", name: "Ansehen", satz: "Sieht den ganzen Digitalen Zwilling." },
  { id: "simulieren", name: "Simulieren und übernehmen", satz: "Probiert alles aus und übernimmt ein Ergebnis." },
  { id: "einstellen", name: "Einstellen", satz: "Ändert Fristen, Vertretungen und Zuständigkeiten." },
]);
/** Die vierte Spalte : zu sehen, nie umzulegen (der Server weist es ebenso ab). */
export const TIEF = Object.freeze({ name: "Tiefe Einstellungen", satz: "Ändert Soll, Abläufe und Motoren.", wer: "Nur Administrator" });
export const FEST = "Soll, Abläufe und Motoren stellt nur der Administrator ein.";
const drei = (w) => ({ lesen: !!(w && w.lesen), simulieren: !!(w && w.simulieren), einstellen: !!(w && w.einstellen) });
export const gleich = (a, b) => SCHALTER.every((s) => drei(a)[s.id] === drei(b)[s.id]);
/** Ein Schalter umgelegt : ohne « Ansehen » fallen die zwei anderen, wer etwas darf, darf auch ansehen. */
export function umlegen(werte, id, an) {
  const w = { ...drei(werte), [id]: !!an };
  if (id === "lesen" && !an) return { lesen: false, simulieren: false, einstellen: false };
  return an ? { ...w, lesen: true } : w;
}
/** « Einstellen: an → aus » für eine Änderung, in der Reihenfolge der Schalter. */
export const unterschied = (vorher, nachher) => SCHALTER.filter((s) => drei(vorher)[s.id] !== drei(nachher)[s.id]).map((s) => `${s.name}: ${drei(vorher)[s.id] ? "an" : "aus"} → ${drei(nachher)[s.id] ? "an" : "aus"}`).join(" · ");
/** Zurücknehmen geht für die jüngste Änderung eines Profils, solange sie noch gilt. */
export const zurueckMoeglich = (e, verlauf, profile) => (verlauf || []).find((x) => x.profil === e.profil) === e && gleich(((profile || []).find((p) => p.profil === e.profil) || {}).werte, e.nachher);
export const wann = zeitBerlin;

const satz = (e) => { const t = String((e && e.message) || ""); return /[äöüß ]/.test(t) && !/fetch|network|JSON|permission denied|schema cache/i.test(t) ? t : ""; };
/** Der Zugang der App ; die Probe gibt ihren eigenen. */
export const dieApp = async (sb) => sb || (await import("../../../supabase.js")).supabase;
export async function freigabeLesen(sb) {
  const { data, error } = await (await dieApp(sb)).rpc("planspiel_freigabe_lesen");
  if (error || !data || !Array.isArray(data.profile)) throw new Error(satz(error) || "Die Freigaben sind gerade nicht gelesen.");
  return { an: data.an === true, profile: data.profile.map((p) => ({ profil: p.profil, konten: Number(p.konten), werte: drei(p.werte) })), verlauf: Array.isArray(data.verlauf) ? data.verlauf : [] };
}
export async function freigabeSetzen(sb, profil, werte, erwartet) {
  const { data, error } = await (await dieApp(sb)).rpc("planspiel_freigabe_setzen", { p_profil: profil, p_werte: drei(werte), p_erwartet: drei(erwartet) });
  if (error) throw new Error(satz(error) || "Nicht gespeichert. Bitte noch einmal versuchen.");
  return data;
}
