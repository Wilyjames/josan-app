// ZWILLING NEU · Z1 — LA SITUATION EN UNE PHRASE ET LES GROUPES PAR URGENCE (INFO-STANDARD, 23.12.2026). PUR.
// Compte des LIGNES (`karten`), les mêmes que « Alle ansehen » ouvre : le nombre touché = la liste ouverte. Une ligne qui en réunit plusieurs le dit dans son titre.
import { tagePlus } from "../kern/zeit.js";

const L = (x) => (Array.isArray(x) ? x : []);
/** Quelqu'un attend ou est en danger en ce moment. Seulement si le jour de la chose est venu. */
export const PASSIERT = new Set(["panne", "arbeitsunfall", "sicherheitsrisiko", "problem_gemeldet", "chat_problem", "kraftstoff_offen", "schicht_problem"]);
export const STUFEN = Object.freeze([
  Object.freeze({ id: "jetzt", name: "Passiert gerade" }), Object.freeze({ id: "heute", name: "Heute zu klären" }),
  Object.freeze({ id: "woche", name: "Diese Woche" }), Object.freeze({ id: "spaeter", name: "Später oder ohne Termin" }),
]);
const sonntag = (iso) => tagePlus(iso, (7 - new Date(`${iso}T12:00:00Z`).getUTCDay()) % 7);
/** Une Schicht de demain matin se sauve aujourd'hui : elle est dans « heute ». */
export function stufeVon(e, heute) {
  if ((e.lage && e.lage.jetzt) || (PASSIERT.has(e.regel) && (!e.tag || e.tag <= heute))) return "jetzt";   // le Planspiel connaît le vrai début
  if (e.dringend || (e.tag && e.tag <= tagePlus(heute, 1))) return "heute";
  return e.tag && e.tag <= sonntag(heute) ? "woche" : "spaeter";
}
export const zahlWort = (n, eins, mehr) => (n === 1 ? eins : `${n} ${mehr}`);
/** → { stufen: [{ id, name, eintraege }] (sans les vides), satz } ; `sonst` : le Lohn, son propre travail, est déjà écrit au-dessus. */
export function lageVon(karten, heute, { sonst = false } = {}) {
  const je = new Map(STUFEN.map((x) => [x.id, []])); for (const e of L(karten)) je.get(stufeVon(e, heute)).push(e);
  const stufen = STUFEN.map((x) => ({ ...x, eintraege: je.get(x.id) })).filter((x) => x.eintraege.length);
  const mein = L(karten).filter((e) => e.meins !== false), eilt = mein.filter((e) => ["jetzt", "heute"].includes(stufeVon(e, heute)));
  const spaet = eilt.filter((e) => e.tag && e.tag < heute).length, rest = mein.length - eilt.length, fremd = L(karten).length - mein.length;
  // la première limite qui n'est pas passée ; une chose sans heure ne se place pas devant une heure connue
  const frist = eilt.filter((e) => e.bis && e.tag && e.tag >= heute).sort((a, b) => a.tag.localeCompare(b.tag) || (uhr(a.bis) || "99").localeCompare(uhr(b.bis) || "99"))[0];
  const satz = [];
  if (eilt.length) satz.push(`${zahlWort(eilt.length, "Eine Sache braucht", "Sachen brauchen")} dich heute${spaet ? `, ${spaet === eilt.length ? (spaet === 1 ? "sie ist" : "alle sind") : spaet === 1 ? "eine ist" : `${spaet} sind`} überfällig` : ""}.`);
  else if (mein.length) satz.push("Heute eilt nichts bei dir.");
  else if (fremd) satz.push(sonst ? "Sonst ist dir nichts zugeteilt." : "Dir selbst ist nichts zugeteilt.");
  if (frist) satz.push(`Nächste Frist: ${frist.bis}.`);
  if (rest) satz.push(`${eilt.length ? zahlWort(rest, "Eine weitere hat", "weitere haben") : zahlWort(rest, "Eine Sache hat", "Sachen haben")} noch Zeit.`);
  if (fremd) satz.push(`${zahlWort(fremd, "Eine Sache liegt", "Sachen liegen")} bei anderen.`);
  return { stufen, satz: satz.join(" ") };
}
const uhr = (t) => (/(\d{2}:\d{2}) Uhr/.exec(t || "") || [])[1] || null;
/** La recherche : dans ce que la carte écrit, sans les majuscules. */
export const passtZu = (e, frage) => { const q = String(frage || "").trim().toLowerCase(); return !q || [e.was, e.wo, e.wann, e.folge, e.bis, e.person].filter(Boolean).join(" ").toLowerCase().includes(q); };
/** Au-delà, la liste a une recherche en haut. */
export const SUCHE_AB = 12;
