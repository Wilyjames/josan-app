// JOSAN HANDELN 12 (24.12.2026) — « Setz ein Recht für eine Rolle. » : un droit d'écriture d'un profil, donné ou retiré après le « Ja », avec les serrures de
// l'écran Rechte (Administrator seul, droits fixes, dernier profil) et sa porte serveur `rechte_setzen`, qui juge encore.
import { txt, klein, nurZeichen, nein, abteilungIm } from "../handelnBueroHilfe.js";
import { kurz, wer, spur } from "./geldHilfe.js";
import { DROLE_LABEL, DARF_RECHTE_AENDERN } from "../../../lib/roles.js";

export const RECHT_TUER = Object.freeze({ SETZEN: "rechtSetzen" });
const BSP = "Zum Beispiel: Gib der Rolle Fuhrpark das Schreibrecht für Material. Oder: Nimm der Rolle Fuhrpark das Schreibrecht für Material";
const RE = /^(?:bitte\s+)?(?:gib|gebe?|erlaube?|nimm|entzieh|entziehe|setz|setze|verbiete?)\b.*(?:\b(?:schreib)?rechte?\b)/iu;
const WEG = /^(?:bitte\s+)?(?:nimm|entziehe?|verbiete?)\b|\b(?:aus|weg)[.!]?$/iu;
const profilIm = (t) => { const k = klein(t).replace(/^(?:der|die|dem|den|das)\s+/u, "").replace(/^(?:rolle|profil|abteilung)\s+/u, ""); if (!k) return null; const l = Object.entries(DROLE_LABEL).filter(([d, n]) => klein(n) === k || d === k); return l.length === 1 ? l[0][0] : abteilungIm(k); };

/** « Gib der Rolle X das Recht Y » ou « Setz das Recht Y für die Rolle X ». */
export function rechtTeile(satz) {
  const s = txt(satz).replace(/[„“”"»«.!]/gu, " ").replace(/\s+/gu, " ").trim(); const m = /^(?:bitte\s+)?\p{L}+\s*(.*?)\s*\b(?:das|ein|dieses|den)?\s*(?:schreib)?rechte?\b\s*(.*)$/iu.exec(s); if (!m) return { rolle: "", bereich: "", an: true };
  const an = !WEG.test(txt(satz)); const vor = txt(m[1]); let nach = txt(m[2]).replace(/\s*\b(?:zu\s+schreiben|schreiben|an|ein|aus|weg)$/iu, "");
  if (vor) return { rolle: vor, bereich: nach.replace(/^(?:für|auf|im|in|bei|zum|zur|an)\s+(?:(?:den|das|die|der|dem)\s+)?(?:bereich\s+)?/iu, ""), an };
  const f = /^(.*?)\s*\b(?:für|von)\s+((?:(?:die|das|den|der)\s+)?(?:rolle|profil|abteilung)\s+.+)$/iu.exec(nach) || /^(.*\S)\s+(?:für|von)\s+(.+)$/iu.exec(nach); return f ? { rolle: f[2], bereich: f[1].replace(/^(?:für|auf)\s+/iu, "").replace(/\s+(?:zu\s+)?schreiben$/iu, "").replace(/^wochenplan$/iu, "plan"), an } : { rolle: "", bereich: nach, an };
}
const quellen = async () => { const [R, K, S, L, M] = await Promise.all([import("../../../lib/rechte.js"), import("../../../lib/rechteKatalog.js"), import("../../../lib/rechteSpeicher.js"), import("../../../lib/roles.js"), import("../../../lib/rechteMaSpalte.js")]); return { ...R, ...K, ...S, ...L, ...M }; };
const namen = (l) => kurz(l.map((r) => DROLE_LABEL[r] || r), 16);
/** Les serrures de l'écran, une fois pour la carte et une fois pour la porte. `null` : permis. */
function sperre(Q, e, rolle, an, ich) {
  if (!Q.darfRechteAendern(ich)) return "Rechte ändert nur der Administrator."; if (!Q.rechteGeladen()) return "Die Rechte sind nicht vom Server gelesen. Es wird nichts geändert.";
  if (rolle === ich) return "Deine eigenen Rechte ändert Wily nicht."; if (rolle === "master") return "Der Administrator behält alle Rechte. Daran ändert niemand etwas.";
  if (Q.nurAdministrator(e.recht) || !Q.rechtImSchirm(e.recht)) return "Dieses Recht lässt sich nicht vergeben."; if (!an && (e.unentziehbar || []).includes(rolle)) return `${DROLE_LABEL[rolle] || rolle} behält dieses Recht immer.`; if (an && Q.maSpalteGesperrt(rolle, e.recht, e)) return "Dieses Recht ist für diese Rolle nicht vorgesehen.";
  const jetzt = Q.schreibRollen(e.bereich, null); const neu = an ? [...new Set([...jetzt, rolle])] : jetzt.filter((r) => r !== rolle); return Q.schreibRechteFehler(e.bereich, neu.includes("master") ? neu : ["master", ...neu]);
}
async function rechtLesen(o) {
  const Q = await quellen(); const ich = o.kontext.drole; if (!Q.darfRechteAendern(ich)) return { halt: "Rechte ändert nur der Administrator." }; if (!Q.rechteGeladen()) return { halt: "Die Rechte sind nicht vom Server gelesen. Es wird nichts geändert." };
  const t = rechtTeile(o.satz); const rolle = profilIm(t.rolle); const alle = Q.rechteKatalog().filter((e) => e.art === "schreiben").map((e) => ({ ...e, bereich: e.recht.slice("schreiben.".length) })); const k = nurZeichen(t.bereich);
  const genau = k ? alle.filter((e) => nurZeichen(e.label) === k || nurZeichen(e.bereich) === k) : []; const l = genau.length ? genau : k.length > 3 ? alle.filter((e) => nurZeichen(e.label).includes(k)) : []; const e = l.length === 1 ? l[0] : null;
  const zeilen = [["Rolle", rolle ? DROLE_LABEL[rolle] || rolle : "fehlt"], ["Schreibrecht", e ? e.label : "fehlt"]];
  if (!rolle || !e) return { halt: l.length > 1 ? `Mehrere Rechte passen: ${kurz(l.map((x) => x.label), 5)}. Nenn bitte das ganze Wort.` : `Wily braucht die Rolle und den Bereich. ${BSP}`, zeilen: [...zeilen, ...(!rolle ? [["Rollen", namen(Object.keys(DROLE_LABEL))]] : [])] };
  const vorher = Q.schreibRollen(e.bereich, null); const hat = vorher.includes(rolle); zeilen.push(["Vorher", hat ? "darf schreiben" : "darf nur lesen"], ["Nachher", t.an ? "darf schreiben" : "darf nur lesen"]); if (hat === t.an) return { halt: "Das ist schon so. Es gibt nichts zu ändern.", zeilen }; const zu = sperre(Q, e, rolle, t.an, ich); if (zu) return { halt: zu, zeilen };
  return { zeilen: [...zeilen, ["Bisher dürfen schreiben", namen(vorher)]], offen: ["Das gilt sofort und für alle Personen mit dieser Rolle.", "Geschäftsführung, Administrator und die Rolle selbst bekommen eine Nachricht.", ...(Q.PAIE_BEREICHE.includes(e.bereich) ? ["Dieses Recht betrifft den Lohn."] : [])],
    schritt: { porte: RECHT_TUER.SETZEN, args: { recht: e.recht, bereich: e.bereich, rolle, an: t.an, vorher: [...vorher].sort(), ...wer(o) }, text: `${DROLE_LABEL[rolle] || rolle}: Schreibrecht „${e.label}“ ${t.an ? "geben" : "entziehen"}` } };
}
export const RECHTE_GESTEN = Object.freeze([{ id: "recht-setzen", titel: "Recht einer Rolle ändern", auftrag: "aufgabe-zuweisen", ansichten: ["stamm"], wer: (d) => DARF_RECHTE_AENDERN.includes(d), re: RE, lesen: rechtLesen }]);

async function setzen({ recht, bereich, rolle, an, profil, von }) {
  const Q = await quellen(); const e = Q.rechteKatalog().map((x) => ({ ...x, bereich })).find((x) => x.recht === recht); const zu = !e ? "Dieses Recht gibt es nicht mehr." : sperre(Q, e, rolle, an, profil); if (zu) return nein("gesperrt", zu);
  const vorher = Q.schreibRollen(bereich, null); const { supabase } = await import("../../../supabase.js"); await Q.rechteSetzen(supabase, [{ drole: rolle, recht, an }]); const nachher = an ? [...vorher, rolle] : vorher.filter((r) => r !== rolle);
  // La trace et les cloches de l'écran (StammdatenSchirm.jsx, rechteSpur) : mêmes codes, mêmes adresses.
  await spur({ domaene: "stammdaten", aktion: "schreibrechte_geaendert", ref: { bereich, feld: e.label }, vorher: vorher.join(", "), nachher: nachher.join(", "), details: { bereich, label: e.label } });
  try { const { notificationsRepository } = await import("../../notifications/repository.js");
    for (const ziel of ["master", "chefin"]) await notificationsRepository.sende({ an: `dispo:${ziel}`, typ: "recht_geaendert", prioritaet: "wichtig", id: `recht-geaendert:${bereich}:${ziel}`, titel: "Schreibrecht geändert", text: `${e.label}: ${DROLE_LABEL[rolle] || rolle} ${an ? "darf jetzt schreiben" : "darf nicht mehr schreiben"} · ${von}`, ziel: { view: "stamm" } });
    if (!["master", "chefin"].includes(rolle)) await notificationsRepository.sende({ an: `dispo:${rolle}`, typ: "recht_geaendert", prioritaet: "kritisch", id: `recht-geaendert:${bereich}:${rolle}`, titel: an ? "Schreibrecht erhalten" : "Schreibrecht entzogen", text: `${e.label}: ${an ? "Du darfst hier jetzt schreiben." : "Du darfst hier nicht mehr schreiben."} · ${von}`, ziel: { view: "konto" } });
  } catch { return { ok: true, neu: true, hinweis: "Das Recht ist geändert, aber nicht alle sind benachrichtigt." }; }
  return { ok: true, neu: true };
}
export const rechteTueren = () => ({
  [RECHT_TUER.SETZEN]: async (a = {}) => {
    const { schreibRollen, darfRechteAendern } = await import("../../../lib/roles.js"); const { rechteGeladen } = await import("../../../lib/rechteSpeicher.js"); if (!darfRechteAendern(a.profil)) return nein("recht", "Rechte ändert nur der Administrator."); if (!rechteGeladen()) return nein("nicht_gelesen", "Die Rechte sind nicht vom Server gelesen. Es wird nichts geändert.");
    const jetzt = [...schreibRollen(a.bereich, null)].sort(); if (jetzt.includes(a.rolle) === a.an) return { ok: true, neu: false, hinweis: "Das Recht ist schon so gesetzt." };
    if (jetzt.join() !== (a.vorher || []).join()) return nein("geaendert", "Dieses Recht wurde inzwischen geändert. Es wird nichts überschrieben."); return setzen(a);
  },
  rechtZurueck: async ({ ergebnis, ...a } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: das Recht war schon so gesetzt."); const { schreibRollen } = await import("../../../lib/roles.js"); const soll = (a.an ? [...a.vorher, a.rolle] : a.vorher.filter((r) => r !== a.rolle)).sort();
    if ([...schreibRollen(a.bereich, null)].sort().join() !== soll.join()) return nein("geaendert", "Dieses Recht wurde inzwischen geändert. Es wird nichts überschrieben."); const r = await setzen({ ...a, an: !a.an }); return r.ok ? { ok: true } : r;
  },
});
