// A2-TERRAIN · 23.12.2026 — les cas de `qmLeitwerk` (une seule fonction : la ville, la QM-Übersicht, « Mein digitaler Zwilling ») → la ligne commune de Z0 (zwillingNeu/kern/Karten.jsx).
// Rien n'est compté, trié ni jugé ici : mêmes cas, mêmes nombres, même ordre. PUR.
import { DROLE_LABEL } from "../../lib/roles.js";
import { zielVon } from "../zwillingNeu/kern/liste.js";
import { bisText, deTag, wannText } from "../zwillingNeu/kern/zeit.js";
import { QM_REGISTER } from "./abweichungVorlage.js";

const s = (x) => String(x ?? "").trim();
/** La feuille « Abweichung » d'un cas : le titre est la sorte de cas, jamais une personne (le registre se lit à plusieurs) ; le même titre au même endroit se reconnaît ensuite comme une répétition. */
export const vorlageVon = (f) => ({ titel: f.art, baustelle: f.wo, tag: f.tag, objekt: f.objekt && f.objekt !== f.wen ? f.objekt : null, quelle: "QM-Übersicht", regel: f.regel });

/** `profil` : la QM-Übersicht est aussi ouverte à la direction et à l'Administrator ; « Dran bist du » et l'écran ouvert suivent celui qui regarde. */
export function zeileVon(f, heute, profil = "qm") {
  const wer = s(f.wer), ziel = f.regel === "abweichung" ? { view: QM_REGISTER, anker: "nk.dossier", reiter: null, pfad: `/${QM_REGISTER}` } : zielVon({ regel: f.regel, ziel: f.ziel && f.ziel.view, sid: f.sid, tag: f.tag, anker: f.ziel && f.ziel.anker }, profil);
  const bis = f.bis ? (f.ueberfaellig ? deTag(f.bis) : bisText(f.bis, heute)) : null, seit = f.seit ? deTag(f.seit) : "", was = f.regel === "abweichung" ? `${f.art}: ${f.was}` : f.art;
  return {
    id: f.id, art: "meldung", was, kurz: null, wo: [f.wen, f.wo || (f.objekt !== f.wen ? f.objekt : null)].filter(Boolean).join(", ") || null, wann: f.tag ? wannText(null, f.tag) : null,
    folge: f.sonst, bis, seit: f.ueberfaellig ? f.bis : null, tag: f.ueberfaellig ? f.bis : f.tag || f.bis, warumDu: wer && wer === profil ? "Dran bist du." : wer ? `Dran ist ${DROLE_LABEL[wer] || wer}.` : "Wer dran ist, ist nicht eingetragen.",
    geste: f.tun, ziel, regel: f.regel, schwere: f.schwere, dringend: f.ueberfaellig, anzahl: 1, dran: wer || null, person: f.wen, warum: f.warum, quelle: f.quelle, such: ziel.anker === "nk.dossier" && f.ziel.nk ? [`nk:${f.ziel.nk}`] : [],
    lage: { wen: [f.wen, f.wo, f.objekt !== f.wen ? f.objekt : null, f.stueck > 1 ? `${f.stueck} Stück` : ""].filter(Boolean).join(" · "), seit, bis: f.ueberfaellig ? `überfällig seit ${bis}` : bis || "", warum: f.warum || "", quelle: f.regel === "abweichung" ? "aus dem Abweichungsregister" : "aus der gemeinsamen Lage" },
    ...(f.teil === 3 ? {} : { auch: { geste: "Als Abweichung festhalten", ziel: { view: QM_REGISTER, anker: "nk.panel.erfassen", reiter: null, pfad: `/${QM_REGISTER}` }, vorlage: vorlageVon(f) } }),
  };
}
