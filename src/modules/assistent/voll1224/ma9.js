// ============================================================
//  MA-3 (24.12.2026) — CE QUI SE CONFIRME D'UN MOT : « ich habe den Aushang gelesen », « die Checkliste ist erledigt », « die Aufgabe ist fertig ».
//  La carte montre d'abord le texte de l'Aushang ou chaque point ; le « Ja » appelle la fonction du bouton de l'écran.
// ============================================================
import { txt, klein } from "../handelnBueroHilfe.js"; import { kahl } from "./ma4.js";

export const MA9_TUER = Object.freeze({ AUSHANG: "maAushangGelesen", ERLEDIGT: "maAnfrageErledigt", PSA: "maPsaDa" });
const PROFIL_FEHLT = { halt: "Dein Profil lädt gerade nicht. Es wird nichts gesendet." }, NICHT_GELESEN = "lädt gerade nicht. Es wird nichts gesendet.";
const kurz = (s, n = 400) => { const t = txt(s).replace(/\s+/gu, " "); return t.length > n ? `${t.slice(0, n)} …` : t; };
const LEER = new Set("ich habe hab den die das der ist sind alle aushang aushänge aufgabe checkliste gelesen verstanden erledigt fertig gemacht bestätigen bestätige und vom von zum zur mit auf ein eine neue neuen".split(" "));
/** Ce que la phrase nomme : la ligne dont le titre porte un de ses mots. */
const genannt = (satz, l, name) => { const w = klein(satz).split(/[^\p{L}\d]+/u).filter((x) => x.length > 3 && !LEER.has(x)); return w.length ? l.filter((x) => w.some((y) => klein(name(x)).includes(y))) : []; };
const ALLE = /\balle\b/iu;

const AUSHANG = /\baush(?:ang|änge|aenge)\S*\b.*\b(?:gelesen|verstanden|bestätig\S*|unterschreib\S*|gesehen)(?![\p{L}])|\b(?:bestätig|unterschreib)\S*\b.*\baush(?:ang|änge|aenge)\S*(?![\p{L}])/iu;
async function aushangLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const l = await o.lesen.maAushaenge(M); if (!Array.isArray(l)) return { halt: `Der Aushang ${NICHT_GELESEN}` };
  if (!l.length) return { halt: "Kein Aushang wartet auf deine Bestätigung.", fertig: true }; const treffer = ALLE.test(o.satz) ? l : genannt(kahl(o.satz), l, (a) => a.titel), nimm = treffer.length ? treffer : l;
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
  return { zeilen: [["Für dich", kurz(nenn(k), 200)], ["Von", txt(k.von).replace(/^Von\s+/u, "")], ...k.punkte.map((p, i) => [`Punkt ${i + 1}`, p])], offen: [k.punkte.length ? "Mit deinem Ja sind alle Punkte erledigt. Fehlt noch einer, sag Nein und hak ihn unter Heute ab." : "Das Büro sieht sofort, dass es erledigt ist. Das lässt sich nicht zurückholen."],
    schritt: { porte: MA9_TUER.ERLEDIGT, args: { id: k.id, antwort: k.punkte.length ? { punkte: k.punkte.map((_, i) => i) } : k.antwort }, text: k.punkte.length ? "Alle Punkte als erledigt melden" : "Als erledigt melden" } };
}

/** « Meine PSA ist vollständig » : le bouton de la Schicht du jour (knopfTun, MA-TELEFON). « bekommen » reste une signature. */
const PSA = /^(?:(?:ich\s+habe\s+)?(?:meine|die|alle)?\s*(?:psa|schutzausrüstung|schutzkleidung)\b.*\b(?:vollständig|komplett|ok|okay|in\s+ordnung|geprüft|angelegt|angezogen|dabei|an)(?![\p{L}])|ich\s+habe\s+(?:helm|weste|warnweste)\b.*\b(?:an|dabei|auf))$/iu;
async function psaLesen(o) {
  const M = o.welt && o.welt.ma, [{ meine }, { berlinTag, anzeigeTag }, { psaFuer }] = await Promise.all([import("./ma.js"), import("../../../lib/dates.js"), import("../../../lib/psa.js")]); const alle = M ? meine(M) : null; if (!alle) return { halt: `Dein Plan ${NICHT_GELESEN}` };
  const h = berlinTag(o.jetzt), heute = alle.filter((x) => x.tag === h); if (!heute.length) return { halt: "Heute hast du keine Schicht. Deine Schutzausrüstung (PSA) bestätigst du am Tag der Schicht." }; const da = await o.lesen.maPsaDa(); if (!da) return { halt: `Deine PSA ${NICHT_GELESEN}` };
  const offen = heute.filter((x) => !da[x.e.id]); if (!offen.length) return { halt: "Deine Schutzausrüstung (PSA) ist für heute schon bestätigt.", fertig: true }; const teile = (() => { try { return psaFuer(M.stammdaten || {}, offen[0].e.funktion) || []; } catch { return []; } })().map((x) => txt(x && x.name ? x.name : x)).filter(Boolean);
  return { zeilen: [...offen.map((x) => ["Schicht", [anzeigeTag(x.tag), txt(x.e.von) && txt(x.e.bis) ? `${x.e.von}–${x.e.bis}` : "", txt(x.e.baustelle)].filter(Boolean).join(" · ")]), ...(teile.length ? [["Dazu gehört", teile.join(", ")]] : [])], schritte: offen.map((x) => ({ porte: MA9_TUER.PSA, args: { schicht: x.e.id }, text: `PSA vollständig bestätigen: ${txt(x.e.baustelle) || "heutige Schicht"}` })) };
}

const g = (id, titel, auftrag, re, lesen) => ({ id, titel, auftrag, re: { test: (s) => { const t = kahl(s); return !/\?\s*$|\b(?:nicht|kein\S*|noch\s+nie)\b|^(?:wo|wer|was|wann|wie|welche\S*|zeig|öffne)\b|:\s/iu.test(t) && re.test(t); } }, lesen });
export const MA9_GESTEN = Object.freeze([
  g("ma_aushang", "Aushang bestätigen", "aushang-bestaetigen", AUSHANG, aushangLesen),
  g("ma_psa", "PSA bestätigen", "psa-bestaetigen", PSA, psaLesen),
  g("ma_aufgabe", "Als erledigt melden", "aufgabe-erledigt", AUFGABE, aufgabeLesen),
]);

export const MA9_LESEN = Object.freeze({
  /** Ce que l'app a déjà confirmé, par Schicht ; `null` : l'app n'a pas donné ses portes. */
  maPsaDa: async () => { const { knopfHost } = await import("../../maHeute/knoepfe1224.js"), h = knopfHost(); return h && h.psaq && typeof h.psaq === "object" ? h.psaq : null; },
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
    const id = await wer(); if (!id) return nein("kein_profil", "Dein Profil lädt gerade nicht. Es ist nichts gesendet."); const [{ anschlaegeRepository }, { anschlagGlockenIds }] = await teile(); await anschlaegeRepository.alsGelesen({ id: a.id, leserId: id, stand: a.stand });
    const [{ notificationsRepository }, { aushangAnforderungSchliessen }] = await Promise.all([import("../../notifications/repository.js"), import("../../anschlaege/anforderungSchliessen.js")]); Promise.resolve().then(() => notificationsRepository.zurueckziehenAlle(anschlagGlockenIds(a.id, [`ma:${id}`]))).catch(() => {}); aushangAnforderungSchliessen({ anschlagId: a.id }).catch(() => {}); await neuLesen(); return { ok: true, id: a.id };
  };
  const zurueck = async (a) => { const id = await wer(); const [{ anschlaegeRepository }] = await teile(); await anschlaegeRepository.lesungZuruecknehmen({ id: a.id, leserId: id, grund: "Über Wily zurückgenommen", von: K.name, vonRolle: null }); await neuLesen(); return { ok: true }; };
  const erledigt = async (a) => { try { const { anforderungenRepository } = await import("../../anforderungen/anforderungen.js"); await anforderungenRepository.antworten(a.id, a.antwort || {}); } catch (e) { return nein("nicht_gesendet", txt(e && e.message) || "Das ist nicht gespeichert. Bitte noch einmal versuchen."); } await neuLesen(); return { ok: true, id: a.id }; };
  const psa = async (a) => { const { knopfTun } = await import("../../maHeute/knopfTun1224.js"), r = await knopfTun({ tun: "psa", schicht: a.schicht }); return r.ok ? { ok: true, id: a.schicht, ...(r.wartet ? { hinweis: r.text } : {}) } : nein("nicht_gespeichert", txt(r.text) || "Deine Schutzausrüstung (PSA) ist nicht gespeichert."); };
  const psaWeg = async (a) => { const [{ knopfHost }, { rueckmeldung }] = await Promise.all([import("../../maHeute/knoepfe1224.js"), import("../../../lib/ehrlicheRueckmeldung.js")]), h = knopfHost(); if (!h || !h.psaq || !h.setPsaq) return nein("nicht_gelesen", "Deine Schutzausrüstung (PSA) lädt gerade nicht."); const r = await rueckmeldung(h.setPsaq({ ...h.psaq, [a.schicht]: undefined }), "state:psaq"); return r.ok ? { ok: true } : nein("nicht_gespeichert", "Das ist nicht gespeichert."); };
  return { maPsaDa: tuer(psa), maPsaWeg: tuer(psaWeg), maAushangGelesen: tuer(gelesen), maAushangZurueck: tuer(zurueck), maAnfrageErledigt: tuer(erledigt) };
}
