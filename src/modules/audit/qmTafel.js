// A2-TERRAIN · 23.12.2026 — les cas de `qmLeitwerk` (une seule fonction : la ville, la QM-Übersicht, « Mein digitaler Zwilling ») → la ligne commune de Z0 (zwillingNeu/kern/Karten.jsx).
// Rien n'est compté, trié ni jugé ici : mêmes cas, mêmes nombres, même ordre. PUR.
import { DROLE_LABEL, istProfil } from "../../lib/roles.js";
import { zielFuer } from "../../lib/entscheidungen.js";
import { zielVon } from "../zwillingNeu/kern/liste.js";
import { wocheKurz } from "../ln/rechnungWochen1223.js";
import { berlinJetzt, bisText, deTag, wannText } from "../zwillingNeu/kern/zeit.js";
import { QM_REGISTER } from "./abweichungVorlage.js";
import { NACHFASS_FALL } from "./nachfassen.js";
import { EIN_NACHWEIS } from "./qmLeitwerk.js";

const s = (x) => String(x ?? "").trim();
/** La feuille « Abweichung » d'un cas : le titre est la sorte de cas, jamais une personne (le registre se lit à plusieurs) ; le même titre au même endroit se reconnaît ensuite comme une répétition. */
export const vorlageVon = (f) => ({ titel: f.art, baustelle: f.wo, tag: f.tag, objekt: f.objekt && f.objekt !== f.wen ? f.objekt : null, quelle: "QM-Übersicht", regel: f.regel });

/** On ne se relance pas soi-même, et une relance va à un profil du bureau. */
export const kannNachfassen = (f, profil = "qm") => istProfil(f.wer) && f.wer !== profil && f.wer !== "qm";
/** Ce que la relance écrit et envoie : la sorte du cas et le lieu, jamais une personne. */
export const nachfassVon = (f) => ({ art: NACHFASS_FALL, refId: f.id, wer: f.wer, titel: f.art, ort: f.wo || "", view: zielFuer(f.regel, f.wer) || "lage" });

/** « Rechnung fehlt » réunit les vieilles semaines d'une Baustelle : le titre court dit combien (« 7 Rechnungen fehlen »), et « 7 ältere Wochen » passe devant le lieu, qui se coupe à 360. Une seule semaine : rien, la date suffit. */
const wochen = (f) => { const k = f.regel === "rechnung_fehlt" ? wocheKurz(f.warum) : ""; return / ältere /.test(k) ? k : null; };

/** `profil` : la QM-Übersicht est aussi ouverte à la direction et à l'Administrator ; « Dran bist du » et l'écran ouvert suivent celui qui regarde. */
export function zeileVon(f, heute, profil = "qm", nachfassen = null) {
  const wer = s(f.wer), ziel = f.regel === "abweichung" ? { view: QM_REGISTER, anker: "nk.dossier", reiter: null, pfad: `/${QM_REGISTER}` } : zielVon({ regel: f.regel, ziel: f.ziel && f.ziel.view, sid: f.sid, tag: f.tag, anker: f.ziel && f.ziel.anker }, profil);
  if (f.kontrolle) ziel.kontrolle = f.kontrolle;
  const bis = f.bis ? (f.ueberfaellig ? deTag(f.bis) : bisText(f.bis, heute)) : null, seit = f.seit ? deTag(f.seit) : "", was = f.regel === "abweichung" ? `${f.art}: ${f.was}` : f.ueberfaellig ? f.art.replace(/ läuft ab$/, " ist abgelaufen") : f.art;
  return {
    id: f.id, ids: [f.regel === "abweichung" && f.ziel && f.ziel.nk ? `abweichung:${f.ziel.nk}` : f.id], art: "meldung", was, kurz: wochen(f) ? `${parseInt(wochen(f), 10)} Rechnungen fehlen` : null, wo: [f.wen, wochen(f), f.wo || (f.objekt !== f.wen && f.objekt !== EIN_NACHWEIS ? f.objekt : null)].filter(Boolean).join(", ") || null, wann: f.tag ? wannText(null, f.tag) : null,
    folge: f.sonst, bis, seit: f.ueberfaellig ? f.bis : null, tag: f.ueberfaellig ? f.bis : f.tag || f.bis, warumDu: wer && wer === profil ? "Dran bist du." : wer ? `Dran ist ${DROLE_LABEL[wer] || wer}.` : "Wer dran ist, ist nicht eingetragen.",
    geste: f.tun, ziel, regel: f.regel, schwere: f.schwere, dringend: f.ueberfaellig, anzahl: 1, dran: wer || null, person: f.wen, warum: f.warum, quelle: f.quelle, such: ziel.anker === "nk.dossier" && f.ziel.nk ? [`nk:${f.ziel.nk}`] : [],
    lage: { wen: [f.wen, f.wo, f.objekt !== f.wen ? f.objekt : null, f.stueck > 1 ? `${f.stueck} Stück` : ""].filter(Boolean).join(" · "), seit, bis: f.ueberfaellig ? `überfällig seit ${bis}` : bis || "", warum: f.warum || "", quelle: f.regel === "abweichung" ? "aus dem Abweichungsregister" : "aus der gemeinsamen Lage" },
    ...(f.teil === 3 ? {} : { auch: [...(nachfassen && kannNachfassen(f, profil) ? [{ geste: `Bei ${DROLE_LABEL[wer]} nachfassen`, tun: () => nachfassen(f) }] : []), { geste: "Als Abweichung festhalten", such: ["nk.panel.erfassen"], ziel: { view: QM_REGISTER, anker: "nk.panel.erfassen", reiter: null, pfad: `/${QM_REGISTER}` }, vorlage: vorlageVon(f) }] }),
  };
}

/** Les lignes d'une partie. Deux cas que rien de ce qu'on sait ne distingue (même sorte, même lieu, même jour) : « 1 von 2 », pas deux fois la même ligne. */
export function zeilenVon(faelle, heute, profil, nachfassen) {
  const z = faelle.map((f) => zeileVon(f, heute, profil, nachfassen)), wie = (e) => [e.was, e.wo, e.wann, e.bis].join("|"), n = new Map(), lauf = new Map(), plus = (m, k) => m.set(k, (m.get(k) || 0) + 1).get(k);
  for (const e of z) plus(n, wie(e));
  return z.map((e) => { const k = wie(e), m = n.get(k); return m > 1 ? { ...e, wo: [e.wo, `${plus(lauf, k)} von ${m}`].filter(Boolean).join(", ") } : e; });
}

/** La feuille « Bei … nachfassen? ». `zuletzt` : l'instant du dernier rappel, "" = aucun, null = pas encore lu. */
export function nachfassBlatt(f, zuletzt) {
  const wer = DROLE_LABEL[f.wer] || f.wer, j = zuletzt ? berlinJetzt(Date.parse(zuletzt)) : null;
  return { id: `nachfassen:${f.id}`, was: `Bei ${wer} nachfassen?`, wo: [f.art, f.wo].filter(Boolean).join(", "), wann: null, folge: null, bis: null, geste: "Jetzt erinnern", schwere: "info", nurBekannt: true, quelle: "", ziel: null,
    warumDu: `${wer} bekommt eine Erinnerung. Du entscheidest damit nichts.${j ? ` Zuletzt erinnert am ${deTag(j.tag)}, ${j.uhr} Uhr.` : ""}` };
}
