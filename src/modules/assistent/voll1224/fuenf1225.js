// S2, 25.12.2026 (dritte Prüfung von Z0, der Rest) — EIN KNOPF OHNE SATZ : eine Person heißt jetzt anders.
// Der Name geht durch dieselbe Tür wie im Schirm « Stammdaten » (umbenennenTuer.js) ; nimmt der Server ihn nicht an, steht danach wieder der alte da.
import { txt, klein, nein, maVon, orteImSatz } from "../handelnBueroHilfe.js";
import { personenLesen } from "./personalHilfe.js"; import { stammAendern } from "./personalAkte.js";
const FRAGE = /\?\s*$|^(?:bitte\s+)?(?:wer|wie\p{L}*|was|wann|wo|warum|welche\p{L}*|ist|hat|haben|zeig\p{L}*|gibt)(?!\p{L})/iu;

// ---- eine Person heißt jetzt anders --------------------------------------------------------------------------------------------
const NAME_NEU = [/\bheißt\s+(?:jetzt|nun|ab\s+(?:jetzt|heute|sofort))\s+(?:nur\s+noch\s+)?(.+)$/iu, /\bnamen?\b.*?\s(?:auf|in|zu)\s+(.+)$/iu, /\bbenenn\p{L}*\s.+?\s(?:in|zu|auf)\s+(.+?)\s+um\b/iu, /\bneuer\s+(?:nach)?name\s+(?:von\s.+?\s)?(?:ist|lautet|:)\s*(.+)$/iu];
const WORT = /^\p{Lu}[\p{L}'’-]+$/u;
const nameNeu = (s) => { for (const re of NAME_NEU) { const m = re.exec(s); if (m) { const w = txt(m[1].split(/[,.;:!]|\s(?:weil|wegen|bitte|seit|ab|hat|ändern?|und)\s?/u)[0]).split(/\s+/u); return w.length && w.length <= 4 && w.every((x) => WORT.test(x) || /^(?:von|van|de|der|zu|al|el|da|di)$/u.test(x)) ? w : []; } } return null; };
const planZieht = async (o) => { const { umbenennenPlanNachziehenAn, darfPlanSchreiben } = await import("../../../lib/bugs947/umbenennenPlanNachziehen.js"); return umbenennenPlanNachziehenAn() && darfPlanSchreiben({ drole: o.kontext.drole }); };
async function nameLesen(o) {
  const bsp = "Zum Beispiel: Ändere den Namen von Max Muster auf Max Beispiel", neu = nameNeu(txt(o.satz)), stelle = neu && neu.length ? o.satz.lastIndexOf(neu[neu.length - 1]) : -1, p = personenLesen(stelle > 0 ? o.satz.slice(0, o.satz.lastIndexOf(neu[0], stelle)) : o.satz, o.welt); if (p.halt) return p; if (p.personen.length !== 1) return { halt: `Wer heißt jetzt anders? ${bsp}` };
  const x = p.personen[0], zeilen = [["Bisher", x.name]]; if (!neu || !neu.length) return { zeilen, halt: `Wie lautet der neue Name? ${bsp}` };
  // Nur der Nachname gesagt : der Vorname bleibt.
  const name = neu.length === 1 ? `${x.name.split(/\s+/u)[0]} ${neu[0]}` : neu.join(" "); if (klein(name) === klein(x.name)) return { zeilen, halt: "So heißt die Person schon.", fertig: true };
  if (maVon(o.welt).some((m) => m && txt(m.id) !== x.maId && klein(m.name) === klein(name))) return { zeilen: [...zeilen, ["Neu", name]], halt: "So heißt schon jemand im Team. Zwei gleiche Namen bringen Plan und Zeiten durcheinander. Nimm bitte einen Zusatz dazu." };
  return { zeilen: [...zeilen, ["Neu", name]], offen: [await planZieht(o) ? "Plan, Bestätigungen, Zeiten und Anträge ziehen mit um." : "Bestätigungen, Zeiten und Anträge ziehen mit um. Den Namen im Wochenplan ändert danach die Einsatzleitung."], schritt: { porte: "personName1225", args: { maId: x.maId, alt: x.name, neu: name, profil: o.kontext.drole }, text: `${x.name} heißt danach ${name}` } };
}
const schreibNamen = async ({ maId, alt, neu, profil }) => { const { darfPersonalakte } = await import("../../stammdaten/stammSchirm.js"); return stammAendern(profil, () => darfPersonalakte(profil), (sd) => { const m = sd.mitarbeiter.find((x) => x && x.id === maId); if (!m) return nein("weg", "Diese Person ist nicht mehr da."); if (m.name !== alt) return nein("geaendert", "Der Name wurde inzwischen geändert. Es wird nichts überschrieben."); return { ...sd, mitarbeiter: sd.mitarbeiter.map((x) => (x === m ? { ...m, name: neu } : x)) }; }); };
async function umbenennen({ maId, alt, neu, profil } = {}) {
  const { umbenennenTuer } = await import("../../stammdaten/umbenennenTuer.js"), tuer = umbenennenTuer(); if (!tuer) return nein("nicht_offen", "Das geht gerade nicht von hier. Ändere den Namen bitte in den Stammdaten.");
  const r = await schreibNamen({ maId, alt, neu, profil }); if (!r.ok) return r; let u, ok = false; try { u = tuer(maId, alt, neu); ok = (await (u && u.fertig)) !== false; } catch { ok = false; }
  if (!ok) { const z = await schreibNamen({ maId, alt: neu, neu: alt, profil }).catch(() => null); return nein("nicht_mitgezogen", z && z.ok ? "Der Server hat den neuen Namen nicht angenommen. Es bleibt beim alten." : "Plan und Zeiten tragen noch den alten Namen, die Akte schon den neuen. Bitte in den Stammdaten nachsehen."); }
  const { logEreignis } = await import("../../../lib/verlauf.js"); await logEreignis({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: maId, vorher: alt, nachher: neu, details: { feld: "name", name: neu } }).catch(() => {});
  return { ok: true, hinweis: u && u.geteilt ? "Den Namen tragen mehrere Personen. Bestätigungen und Zeiten sind deshalb nicht mit umgezogen, bitte die Koordination." : null };
}

const g = (id, titel, ansichten, recht, re, lesen, passt = () => true) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten, recht, re, passt: (s, w, k) => !FRAGE.test(s) && passt(s, w, k), lesen });
export const FUENF1225_GESTEN = Object.freeze([
  g("person_name", "Name ändern", ["stamm"], ["verwaltung"], /\bheißt\s+(?:jetzt|nun|ab\s)|\bbenenn\p{L}*\s.*\sum\b|\b(?:nach)?namen?\b/iu, nameLesen, (s, w) => nameNeu(s) !== null && (/\bheißt\s+(?:jetzt|nun|ab\s)/iu.test(s) || /^(?:bitte\s+)?(?:änder|setz|korrigier|benenn|neuer)\p{L}*\s/iu.test(s)) && !/\b(?:projekt|baustelle|kunde\p{L}*|fahrzeug|unterkunft|artikel|datei|dokument)\b/iu.test(s) && !orteImSatz(s, w).length && ((personenLesen(s, w).personen || []).length > 0)),
]);
export const fuenf1225Tueren = () => ({ personName1225: umbenennen, personName1225Zurueck: ({ maId, alt, neu, profil } = {}) => umbenennen({ maId, alt: neu, neu: alt, profil }) });
