// ============================================================
//  MA-3 (24.12.2026) — CE QUI SE CONFIRME D'UN MOT : « ich habe den Aushang gelesen », « die Checkliste ist erledigt », « die Aufgabe ist fertig ».
//  La carte montre d'abord le texte de l'Aushang ou chaque point ; le « Ja » appelle la fonction du bouton de l'écran. La langue : la vérité, rien à régler.
// ============================================================
import { txt, klein } from "../handelnBueroHilfe.js"; import { kahl } from "./ma4.js";

export const MA9_TUER = Object.freeze({ AUSHANG: "maAushangGelesen", ERLEDIGT: "maAnfrageErledigt" });
const PROFIL_FEHLT = { halt: "Dein Profil ist gerade nicht gelesen. Es wird nichts gesendet." }, NICHT_GELESEN = "ist gerade nicht gelesen. Es wird nichts gesendet.";
const kurz = (s, n = 400) => { const t = txt(s).replace(/\s+/gu, " "); return t.length > n ? `${t.slice(0, n)} …` : t; };
const LEER = new Set("ich habe hab den die das der ist sind alle aushang aushänge aufgabe checkliste gelesen verstanden erledigt fertig gemacht bestätigen bestätige und vom von zum zur mit auf ein eine neue neuen".split(" "));
/** Ce que la phrase nomme : la ligne dont le titre porte un de ses mots. */
const genannt = (satz, l, name) => { const w = klein(satz).split(/[^\p{L}\d]+/u).filter((x) => x.length > 3 && !LEER.has(x)); return w.length ? l.filter((x) => w.some((y) => klein(name(x)).includes(y))) : []; };
const ALLE = /\balle\b/iu;

const AUSHANG = /\baush(?:ang|änge|aenge)\S*\b.*\b(?:gelesen|verstanden|bestätig\S*|unterschreib\S*|gesehen)(?![\p{L}])|\b(?:bestätig|unterschreib)\S*\b.*\baush(?:ang|änge|aenge)\S*(?![\p{L}])/iu;
async function aushangLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const l = await o.lesen.maAushaenge(M); if (!Array.isArray(l)) return { halt: `Der Aushang ${NICHT_GELESEN}` };
  if (!l.length) return { halt: "Du hast schon alle Aushänge bestätigt.", fertig: true }; const treffer = ALLE.test(o.satz) ? l : genannt(kahl(o.satz), l, (a) => a.titel), nimm = treffer.length ? treffer : l;
  if (nimm.length > 1 && !ALLE.test(o.satz)) return { halt: `Welchen Aushang meinst du? Sag zum Beispiel: Ich habe den Aushang „${kurz(nimm[0].titel, 60)}“ gelesen. Oder: Ich habe alle Aushänge gelesen`, zeilen: nimm.slice(0, 6).map((a) => ["Aushang", kurz(a.titel, 80)]) };
  return { zeilen: nimm.flatMap((a) => [["Aushang", kurz(a.titel, 120)], ...(txt(a.text) && klein(a.text) !== klein(a.titel) ? [["Text", kurz(a.text)]] : []), ...(txt(a.dateiName) ? [["Datei", `${kurz(a.dateiName, 80)}, sie liegt am Aushang im Team`]] : [])]), offen: ["Mit deinem Ja sagst du: gelesen und verstanden."],
    schritte: nimm.map((a) => ({ porte: MA9_TUER.AUSHANG, args: { id: a.id, stand: a.stand }, text: `Als gelesen und verstanden bestätigen: ${kurz(a.titel, 80)}` })) };
}

const AUFGABE = /^(?:(?:ich\s+habe\s+)?(?:die|meine|diese|eine)\s+|(?:ich\s+habe\s+)?)(?:\S+-)?(?:aufgabe|checkliste|baustellen-?checkliste|erinnerung|anfrage\s+vom\s+büro)\b.*\b(?:erledigt|fertig|gemacht|abgehakt|gesehen|vollständig|komplett|durch)(?![\p{L}])/iu;
async function aufgabeLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const alle = await o.lesen.maFuerDich(); if (!Array.isArray(alle)) return { halt: `Deine Liste „Für dich“ ${NICHT_GELESEN}` };
  const l = alle.filter((k) => k.kann); if (!l.length) return { halt: alle.length ? `Offen ist noch: ${alle.slice(0, 4).map((k) => k.titel).join(", ")}. Das ist erst fertig, wenn es gesendet ist. Sag mir einfach, was du senden willst.` : "Bei dir ist gerade nichts offen.", fertig: !alle.length };
  const nurListe = /\bcheckliste\b/iu.test(o.satz) ? l.filter((k) => k.punkte.length) : l, basis = nurListe.length ? nurListe : l, t = genannt(kahl(o.satz), basis, (k) => `${k.titel} ${k.text}`), nimm = t.length ? t : basis; const nenn = (k) => [k.titel, k.text].filter(Boolean).join(": ");
  if (nimm.length > 1) return { halt: "Welche meinst du? Nenn bitte ein Wort daraus dazu.", zeilen: nimm.slice(0, 6).map((k) => ["Offen", kurz(nenn(k), 100)]) }; const k = nimm[0];
  return { zeilen: [["Für dich", kurz(nenn(k), 200)], ["Von", k.von], ...k.punkte.map((p, i) => [`Punkt ${i + 1}`, p])], offen: [k.punkte.length ? "Mit deinem Ja sind alle Punkte erledigt. Fehlt noch einer, sag Nein und hak ihn unter Heute ab." : "Das Büro sieht sofort, dass es erledigt ist. Das lässt sich nicht zurückholen."],
    schritt: { porte: MA9_TUER.ERLEDIGT, args: { id: k.id, antwort: k.punkte.length ? { punkte: k.punkte.map((_, i) => i) } : k.antwort }, text: k.punkte.length ? "Alle Punkte als erledigt melden" : "Als erledigt melden" } };
}

const SPRACHEN = "türkisch|polnisch|rumänisch|englisch|französisch|bulgarisch|russisch|ukrainisch|arabisch|kroatisch|serbisch|spanisch|italienisch|portugiesisch|albanisch|kurdisch", VERSTEHT = /^(?:türkisch|polnisch|rumänisch|englisch|französisch)$/iu;
const SPRACHE = new RegExp(`\\b(?:app|sprache|plan|stell|mach|schreib\\S*)\\b.*\\b(?:auf|in)\\s+(${SPRACHEN})(?![\\p{L}])|\\bsprache\\b.*\\b(?:ändern|umstellen|wechseln|einstellen)\\b`, "iu");
async function spracheLesen(o) {
  const m = SPRACHE.exec(o.satz), w = m && m[1] ? `${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()}` : ""; const reden = !w || VERSTEHT.test(w) ? `Du kannst aber ${w ? `auf ${w}` : "in deiner Sprache"} mit mir reden. Ich antworte auf Deutsch.` : "";
  return { halt: `Die App und dein Plan sind nur auf Deutsch. Umstellen kann man das nicht. ${reden}`.trim(), fertig: true };
}

const g = (id, titel, auftrag, re, lesen) => ({ id, titel, auftrag, re: { test: (s) => { const t = kahl(s); return !/\?\s*$|\b(?:nicht|kein\S*|noch\s+nie)\b|^(?:wo|wer|was|wann|wie|welche\S*|zeig|öffne)\b|:\s/iu.test(t) && re.test(t); } }, lesen });
export const MA9_GESTEN = Object.freeze([
  g("ma_aushang", "Aushang bestätigen", "aushang-bestaetigen", AUSHANG, aushangLesen),
  g("ma_aufgabe", "Als erledigt melden", "aufgabe-erledigt", AUFGABE, aufgabeLesen),
  g("ma_sprache", "Sprache", "sprache", SPRACHE, spracheLesen),
]);

export const MA9_LESEN = Object.freeze({
  /** Mes Aushänge pas encore signés, avec la version montrée ; `null` : pas lus. */
  maAushaenge: async (M) => {
    try {
      const [{ anschlaegeRepository: R }, L, { gesehenerStand }, { sakraAushangMaIdAn }, { istSakraRolle }, { istSakra }, { leseFehlerFuer }] = await Promise.all([import("../../anschlaege/repository.js"), import("../../anschlaege/logic.js"), import("../../anschlaege/versionSigniert.js"), import("../../maHeute/sakraAushangMaId.js"), import("../../../lib/sakraMaId.js"), import("../../ln/logic.js"), import("../../../lib/leseFehler.js")]);
      const [store, les] = await Promise.all([R.list(), R.lesungen()]); if (!store || leseFehlerFuer(["state:anschlaege", "state:anschlag_lesungen"])) return null; const data = { weeks: M.weeks || [], stammdaten: M.stammdaten || {} };
      const liste = L.anschlaegeFuer(store, L.leserTokens({ istDispo: false, istSakra: !!(sakraAushangMaIdAn() ? istSakraRolle(data, M.name, M.maId) : istSakra(data, M.name)) })), ich = L.leserId({ istDispo: false, id: M.maId, name: M.name });
      return liste.filter((a) => !L.hatGueltigGelesen(a, les || {}, [ich])).map((a) => ({ id: a.id, titel: txt(a.titel) || "Aushang", text: txt(a.text), dateiName: txt(a.dateiName), stand: gesehenerStand(liste, a.id) }));
    } catch { return null; }
  },
  /** « Für dich » : `kann` = se ferme d'un mot (vu, points d'une checkliste) ; le reste se ferme en envoyant la chose. */
  maFuerDich: async () => {
    try {
      const [{ anforderungenRepository }, { fuerDichAnsicht }] = await Promise.all([import("../../anforderungen/anforderungen.js"), import("../../anforderungen/fuerDichAnsicht.js")]); const l = await anforderungenRepository.fuerDich(); if (!l || !Array.isArray(l.offen)) return null;
      return fuerDichAnsicht(l).gruppen.flatMap((x) => x.karten).map((k) => ({ id: k.id, titel: k.titel, text: k.text, von: k.von, punkte: k.punkte, antwort: (k.vorOrt && k.vorOrt.antwort) || {}, kann: k.gesehen || k.punkte.length > 0 || (!!k.vorOrt && !k.jaNein) }));
    } catch { return null; }
  },
});

/** Les portes : les fonctions des boutons « Gelesen & verstanden », « Gesehen » et « Senden ». */
export function ma9Tueren(K, tuer, nein) {
  const maId = () => (K.me && K.me.id) || null; const neu = async (...keys) => { const { queryClient } = await import("../../../data/queryClient.js"); for (const queryKey of keys) await queryClient.invalidateQueries({ queryKey }).catch(() => {}); };
  const wer = async () => { const { leserId } = await import("../../anschlaege/logic.js"); return leserId({ istDispo: false, id: maId(), name: K.name }); };
  const teile = () => Promise.all([import("../../anschlaege/repository.js"), import("../../anschlaege/hooks.js")]);
  const neuLesen = () => neu(["anschlaege"], ["anforderungen"], ["team", "fuer-dich"]);
  const gelesen = async (a) => {
    const id = await wer(); if (!id) return nein("kein_profil", "Dein Profil ist gerade nicht gelesen. Es ist nichts gesendet."); const [{ anschlaegeRepository }, { anschlagGlockenIds }] = await teile(); await anschlaegeRepository.alsGelesen({ id: a.id, leserId: id, stand: a.stand });
    const [{ notificationsRepository }, { aushangAnforderungSchliessen }] = await Promise.all([import("../../notifications/repository.js"), import("../../anschlaege/anforderungSchliessen.js")]); Promise.resolve().then(() => notificationsRepository.zurueckziehenAlle(anschlagGlockenIds(a.id, [`ma:${id}`]))).catch(() => {}); aushangAnforderungSchliessen({ anschlagId: a.id }).catch(() => {}); await neuLesen(); return { ok: true, id: a.id };
  };
  const zurueck = async (a) => { const id = await wer(); const [{ anschlaegeRepository }] = await teile(); await anschlaegeRepository.lesungZuruecknehmen({ id: a.id, leserId: id, grund: "Über Wily zurückgenommen", von: K.name, vonRolle: null }); await neuLesen(); return { ok: true }; };
  const erledigt = async (a) => { try { const { anforderungenRepository } = await import("../../anforderungen/anforderungen.js"); await anforderungenRepository.antworten(a.id, a.antwort || {}); } catch (e) { return nein("nicht_gesendet", txt(e && e.message) || "Das ist nicht gespeichert. Bitte noch einmal versuchen."); } await neuLesen(); return { ok: true, id: a.id }; };
  return { maAushangGelesen: tuer(gelesen), maAushangZurueck: tuer(zurueck), maAnfrageErledigt: tuer(erledigt) };
}
