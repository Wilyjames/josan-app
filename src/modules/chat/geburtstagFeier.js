// ============================================================
//  10.11.2026 · KOMM-12 — DIE GEBURTSTAGSFEIER IM KANAL « ALLE MITARBEITER »
//  (le propriétaire : « lorsqu'un Mitarbeiter a un anniversaire, un message dans le groupe Josan Mitarbeiter — le groupe où il y a
//  tout le monde — doit le célébrer, le mettre en avant et appeler à lui souhaiter un joyeux anniversaire, avec un très
//  beau message en allemand »).
//
//  · QUI : team_alle_geburtstage_heute() (migration KOMM-12, lecture seule) — les Mitarbeiter actifs dont c'est
//    l'anniversaire AUJOURD'HUI à Berlin (29.02 fêté le 28.02 hors année bissextile), pour les membres du fil seulement.
//    Le serveur ne rend que le nom : ni date de naissance, ni âge.
//  · LA CARTE : en tête du fil (Dispo et Mitarbeiter) et dans l'aperçu de la ligne — rien n'est écrit pour l'afficher.
//  · LE VŒU : « Glückwunsch senden » envoie un message ORDINAIRE au fil, au nom de celui qui clique (team_alle_senden
//    existant) ; son id est stable (geb-<ma>-<jour>-<moi>) : un vœu par personne, par collègue et par jour, rejouable.
//  · Démo et monde komm : le monde komm (DEV) montre une collègue inventée ; la démo de production, personne.
// ============================================================
import { DEMO } from "../../lib/storage.js";
import { kommWeltAktiv } from "../../lib/demo/kommWelt.js";

/** Le jour de Berlin, « AAAAMMJJ » (le vœu d'aujourd'hui et celui de demain ne se confondent pas). */
export function berlinTag(jetzt = new Date()) {
  try {
    const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);
    return t.replace(/-/g, "");
  } catch { return jetzt.toISOString().slice(0, 10).replace(/-/g, ""); }
}

const sauber = (s) => String(s == null ? "" : s).trim().replace(/\s+/g, " ");
/** Le prénom affiché : le premier mot plein du nom (« Anna » de « Anna Nkem ») ; sinon le nom entier. */
export function vornameVon(p) {
  const v = sauber(p && p.vorname), n = sauber(p && p.name);
  const w = (v || n).split(" ")[0] || "";
  return /^\p{L}[\p{L}'’-]+$/u.test(w) ? w : n;
}

/** La réponse du serveur → [{ ma, name, vorname }] propres (sans doublon, sans nom vide). */
export function geburtstagListe(r) {
  const seen = new Set(), aus = [];
  for (const x of Array.isArray(r) ? r : []) {
    const ma = sauber(x && x.ma), name = sauber(x && x.name);
    if (!ma || !name || seen.has(ma)) continue;
    seen.add(ma); aus.push({ ma, name, vorname: vornameVon(x) });
  }
  return aus;
}

const aufzaehlen = (w) => (w.length <= 1 ? w.join("") : w.slice(0, -1).join(", ") + " und " + w[w.length - 1]);

/** Les textes de la carte (allemand). */
export function feierTexte(liste) {
  const l = Array.isArray(liste) ? liste : [];
  if (!l.length) return null;
  const vn = l.map((p) => p.vorname || p.name), voll = l.map((p) => p.name);
  const einer = l.length === 1;
  return {
    titel: einer ? `Heute hat ${vn[0]} Geburtstag!` : `Heute haben ${aufzaehlen(vn)} Geburtstag!`,
    text: einer
      ? `Heute feiern wir ${voll[0]}! Das ganze Josan-Team gratuliert von Herzen zum Geburtstag und wünscht dir Gesundheit, Glück, Erfolg und ein neues Lebensjahr voller schöner Momente – auf der Baustelle und überall sonst. Schön, dass du zu unserem Team gehörst!`
      : `Heute feiern wir ${aufzaehlen(voll)}! Das ganze Josan-Team gratuliert euch von Herzen zum Geburtstag und wünscht euch Gesundheit, Glück, Erfolg und ein neues Lebensjahr voller schöner Momente – auf der Baustelle und überall sonst. Schön, dass ihr zu unserem Team gehört!`,
    aufruf: einer ? `Lasst uns gemeinsam gratulieren – schickt ${vn[0]} eure Glückwünsche!` : "Lasst uns gemeinsam gratulieren – schickt ihnen eure Glückwünsche!",
    vorschau: einer ? `🎂 Heute hat ${vn[0]} Geburtstag – gratuliere jetzt!` : `🎂 Heute haben ${aufzaehlen(vn)} Geburtstag – gratuliere jetzt!`,
  };
}

/** Le vœu envoyé au fil, au nom de celui qui clique. */
export const glueckwunschText = (p) => `🎉 Alles Gute zum Geburtstag, ${(p && (p.vorname || p.name)) || ""}! Ich wünsche dir einen wunderschönen Tag, viel Gesundheit und ein großartiges neues Lebensjahr! 🎂🥳`;

// une empreinte courte et stable de l'expéditeur (jamais son adresse dans l'id)
const kurz = (s) => { let h = 5381; for (const c of String(s || "")) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const idTeil = (s, n) => String(s || "").replace(/[^A-Za-z0-9_.:-]/g, "").slice(0, n) || "x";

/** L'id du vœu : geb-<ma>-<jour>-<moi> (format des ids du fil : [A-Za-z0-9_.:-]{1,80}). */
export function glueckwunschId(p, tag, ich) {
  return "geb-" + idTeil(p && p.ma, 40) + "-" + idTeil(tag, 8) + "-" + kurz(String(ich || "").trim().toLowerCase());
}

/** Ai-je déjà envoyé mon vœu à cette personne aujourd'hui ? (un message de MOI portant l'id) */
export const schonGratuliert = (nachrichten, id) => (nachrichten || []).some((n) => n && n.id === id);

const lokal = () => DEMO || kommWeltAktiv();
const KOMM_DEMO = Object.freeze([{ ma: "komm-geb-1", name: "Anna Nkem", vorname: "Anna" }]);

/** Les anniversaires du jour ; [] si personne, si le serveur ne connaît pas encore la fonction, ou en cas de refus. */
export async function geburtstageHeute() {
  if (kommWeltAktiv()) return geburtstagListe(KOMM_DEMO);   // monde komm (DEV) : une collègue inventée
  if (DEMO) return [];                                          // démo de production : personne
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("team_alle_geburtstage_heute");
    if (error) { console.warn("[geburtstag]", error.code); return []; }
    return geburtstagListe(data);
  } catch (e) { console.warn("[geburtstag]", e && e.code); return []; }
}

/** Ma clé d'expéditeur pour l'id du vœu : l'id de mon compte (session), jamais l'adresse. Démo / monde komm : "lokal". */
export async function ichSchluessel() {
  if (lokal()) return "lokal";
  try {
    const { supabase } = await import("../../supabase.js");
    const { data } = await supabase.auth.getSession();
    return (data && data.session && data.session.user && data.session.user.id) || "";
  } catch { return ""; }
}
