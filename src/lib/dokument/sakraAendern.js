// ============================================================
//  K3-SAKRA-LN-AENDERN · 30.10.2026 (Koordinator #20 6523654296, Punkt 22)
//  DER SAKRA ÄNDERT DEN LEISTUNGSNACHWEIS SEINER BAUSTELLE.
//
//  INHABER : « Der Sakra muss den LN (digitalisiert) selbst ändern können,
//  wenn sich an der Baustelle etwas ändert. »
//
//  WAS VORHER WAR. Der Sakra (Mitarbeiterkonto) sah den LN in `MaDokument`
//  mit `darfSchreiben={false}` und ohne `onKorrigieren` : kein « Bearbeiten ».
//  Und der Server (trg_15, `app_state_ma_dokumente`) nähte einen geänderten
//  Inhalt still zurück und lehnte eine neue Fassung ab.
//
//  DIE REGEL (dieselbe am Server : `ln_sakra_fassung_grund`,
//  20261031120300) :
//   · das Recht `ln.sakra_aendern` (Standard : mitarbeiter, im Rechte-Schirm
//     einstellbar) ;
//   · das Konto ist Sakra im Kasten `baustelle` des LN (« <Woche>|<Block> »,
//     Funktion 150/175, irgendein Tag) ;
//   · kein Kunde hat unterschrieben (Kundenmodus oder Zone « auftraggeber »),
//     der LN-Manager hat nicht angenommen, der LN ist nicht abgeschlossen ;
//   · die Fassung ist die letzte ihrer Kette.
//  JEDE ÄNDERUNG WIRD EINE NEUE FASSUNG (objekt.js#neueVersion) : die alte
//  bleibt, wie sie ist, die neue trägt die Änderung mit Herkunft « sakra »,
//  ihr Verlauf und ihr Grund sagen es, und der LN-Manager bekommt eine Glocke.
//
//  14.11.2026 · TRAIN 42 · P3 P94 (C-LN, M3.lnp3) — repris de
//  feat/sakra-ln-aendern@f69c47201d, RÉÉCRIT sur le candidat 42, SOUS
//  INTERRUPTEUR `ln:sakra_aendern` (AUS) : à AUS, sakraFaeden rend {} (aucun
//  bouton, l'écran d'hier) et la porte sakraLnAendern refuse (`sakra_aus`).
//  À allumer SEULEMENT après la migration serveur (A.mig, numéro 4334xx :
//  droit ln.sakra_aendern + enveloppe app_state_ma_dokumente, après 433010 et
//  433050) : sans elle, trg_15 recoud la Fassung du Sakra.
//  docs/schalter/ln-sakra-aendern.md.
// ============================================================
import { sGet, sSet, sSeriell } from "../storage.js";
import { rechtOderStandard } from "../rechteSpeicher.js";
import { logEreignis, akteurPerson, verlaufAkteur } from "../verlauf.js";
import { clean, gleicherName, uid } from "../format.js";
import { weekEinsaetze } from "../woche.js";
import { isSakraEinsatz } from "../lohn.js";
import { istLnwVorlage } from "../lnwVordruck.js";
import { normGabarit } from "./pdf.js";
import {
  normDokument, neueVersion, feldSetzen, zelleSetzen, EINGEFRORENE_ZUSTAENDE, Z_ZURUECK, D_ANGENOMMEN,
  UNTERSCHRIFT_MODUS_KUNDE,
} from "./objekt.js";
import { korrekturPruefenAlle, KORREKTUR_ART, KORREKTUR_SCHICHT } from "./korrektur.js";
import { profileMitAnsicht } from "../roles.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { schalterAn } from "../../data/backendFlag.js";

export const LN_SAKRA_AENDERN_SCHALTER = "ln:sakra_aendern";
let ERZWUNGEN;   // undefined = la carte ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnSakraAendernSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
export function lnSakraAendernAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_SAKRA_AENDERN_SCHALTER) === true; } catch { return false; }
}

const DOKUMENTE_KEY = "state:dokumente";   // = ablage.js (ohne Import : ablage → hier wäre ein Kreis)
const txt = (v) => clean(v == null ? "" : String(v));

export const LN_SAKRA_AENDERN = "ln.sakra_aendern";
const LN_SAKRA_AENDERN_STANDARD = Object.freeze(["mitarbeiter"]);
/** Die Herkunft jeder Zelle, die der Sakra setzt. */
export const SAKRA_HERKUNFT = "sakra";
export const SAKRA_GRUND = "Änderung durch den Sakra auf der Baustelle";

/** Darf dieses Profil (der `drole` der Sitzung) den LN als Sakra ändern ? */
export const darfSakraAendern = (drole) => !!drole && rechtOderStandard("ln.sakra_aendern", drole, LN_SAKRA_AENDERN_STANDARD);   // A2-droits-01 : sans profil = refus

export const SAKRA_REFUS = Object.freeze({
  kein_recht: "Das Recht „Sakra: Leistungsnachweis der eigenen Baustelle ändern“ fehlt.",
  kein_sakra: "Nur der Sakra dieser Baustelle ändert den Leistungsnachweis.",
  kein_ln: "Nur ein Leistungsnachweis wird hier geändert.",
  kunde: "Der Kunde hat den Leistungsnachweis unterschrieben. Änderungen sind gesperrt.",
  angenommen: "Der LN-Manager hat den Leistungsnachweis angenommen. Änderungen sind gesperrt.",
  abgeschlossen: "Der Leistungsnachweis ist abgeschlossen. Änderungen sind gesperrt.",
  nicht_aktuell: "Es gibt schon eine neuere Fassung. Bitte die neueste öffnen.",
  unbekannt: "Der Leistungsnachweis wurde nicht gefunden.",
  aus: "Der Sakra ändert den Leistungsnachweis hier noch nicht.",   // P94 : ln:sakra_aendern AUS
});
const nein = (code, extra) => ({ code: "sakra_" + code, text: SAKRA_REFUS[code], ...(extra || {}) });

/** Hat der Kunde (Bauüberwacher, Auftraggeber) diese Fassung unterschrieben ? */
export function kundeHatUnterschrieben(dok) {
  const d = normDokument(dok);
  return !!d && d.unterschriften.some((u) => u.modus === UNTERSCHRIFT_MODUS_KUNDE || u.zone === "auftraggeber");
}

/** Hat der LN-Manager diese Fassung angenommen ? */
export const istAngenommen = (dok) => {
  const d = normDokument(dok);
  return !!d && d.entscheidungen.some((e) => e && e.art === D_ANGENOMMEN);
};

/** Ist `person` ({ name, maId }) Sakra im Kasten des LN (Wochenplan, irgendein Tag) ?
 *  Dieselbe Quelle wie der Server : der Kasten `baustelle` = « <Woche>|<Block> ». */
export function istSakraDesLn(weeks, dok, person) {
  const [wtag, bi] = txt(dok && dok.baustelle).split("|");
  if (!wtag || bi == null || !person) return false;
  const week = (Array.isArray(weeks) ? weeks : []).find((w) => w && w.tag === wtag);
  if (!week) return false;
  const maId = txt(person.maId), name = txt(person.name);
  return weekEinsaetze(week).some((e) => String(e.block) === String(bi) && isSakraEinsatz(e)
    && txt(e.status) !== "Storniert"
    && ((maId && txt(e.maId) === maId) || (name && gleicherName(e.name, name))));
}

/**
 *  Darf der Sakra DIESE Fassung jetzt ändern ? `null` = ja, sonst ein Refus
 *  mit deutschem Satz (das Schirm zeigt ihn am Knopf). `liste` : alle
 *  Dokumente (für « die letzte ihrer Kette »), darf fehlen.
 */
export function sakraAendernPruefen({ dokument, gabarit = null, recht, istSakra, liste = null }) {
  const d = normDokument(dokument);
  if (!d) return nein("unbekannt");
  const G = gabarit ? normGabarit(gabarit) : null;
  if (!istLnwVorlage(d.vorlage) || (G && !istLnwVorlage(G.id))) return nein("kein_ln");
  if (!recht) return nein("kein_recht");
  if (!istSakra) return nein("kein_sakra");
  if (kundeHatUnterschrieben(d)) return nein("kunde");
  if (istAngenommen(d)) return nein("angenommen");
  if (EINGEFRORENE_ZUSTAENDE.includes(d.zustand) || d.zustand === Z_ZURUECK) return nein("abgeschlossen", { zustand: d.zustand });
  if (Array.isArray(liste) && liste.some((x) => x && x.vorgaenger === d.id)) return nein("nicht_aktuell");
  return null;
}

/**
 *  DAS TOR. Liest die Liste, prüft, legt die neue Fassung an, setzt die
 *  Änderungen (Herkunft « sakra », Stempel), schreibt NUR diese Fassung
 *  (dokument_setzen), trägt den Verlauf ein und klingelt beim LN-Manager.
 *  → { dokument, vorgaenger, geaendert } | { refus }
 */
export function sakraLnAendern(id, gabarit, { aenderungen = [], person = null, weeks = null, drole = null, grund = "" } = {}) {
  if (!lnSakraAendernAn()) return Promise.resolve({ refus: nein("aus") });   // P94 : AUS = la porte d'hier (aucune Fassung du Sakra)
  return sSeriell(DOKUMENTE_KEY, async () => {
    const a = verlaufAkteur();
    const rolle = drole || (a && a.drole) || null;   // A2-droits-01 : sans profil, aucun repli sur mitarbeiter → kein_recht
    const roh = await sGet(DOKUMENTE_KEY, []);
    const liste = Array.isArray(roh) ? roh.map(normDokument).filter(Boolean) : [];
    const dok = liste.find((d) => d.id === txt(id));
    if (!dok) return { refus: nein("unbekannt") };
    const nicht = sakraAendernPruefen({ dokument: dok, gabarit, liste,
      recht: darfSakraAendern(rolle), istSakra: istSakraDesLn(weeks, dok, person) });
    if (nicht) return { refus: nicht };
    const jetzt = new Date().toISOString();
    const wer = akteurPerson(person && person.name) || txt(person && person.name) || null;
    const warum = txt(grund) || SAKRA_GRUND;
    const v = neueVersion(dok, { id: "dok-" + uid(), jetzt, von: wer, grund: warum });
    if (v.refus) return v;
    const geprueft = korrekturPruefenAlle(gabarit, v.dokument, aenderungen);
    if (geprueft.refus) return geprueft;
    const stempel = { am: jetzt, von: wer };
    let neu = v.dokument;
    for (const x of geprueft.aenderungen) {
      const r = x.art === KORREKTUR_ART.ZELLE
        ? zelleSetzen(neu, x.tabelle, x.zeile, x.feld, x.wert, KORREKTUR_SCHICHT, SAKRA_HERKUNFT, stempel)
        : feldSetzen(neu, x.feld, x.wert, KORREKTUR_SCHICHT, SAKRA_HERKUNFT, stempel);
      if (r.refus) return r;
      neu = r.dokument;
    }
    const zellen = geprueft.aenderungen.filter((x) => x.art === KORREKTUR_ART.ZELLE).length;
    const felder = geprueft.aenderungen.length - zellen;
    neu = { ...neu, geaendertAm: jetzt,
      verlauf: [...(neu.verlauf || []), { von: neu.zustand, nach: neu.zustand, am: jetzt, wer, grund: `${warum} (${felder} Felder, ${zellen} Zellen)`, herkunft: SAKRA_HERKUNFT }] };
    await sSet(DOKUMENTE_KEY, [...liste, neu], { dok: neu });
    try { queryClient.invalidateQueries({ queryKey: ["dokumente"] }); } catch { /* hors React */ }
    try {
      logEreignis({ aktion: "ausgangsdokument_korrigiert", domaene: "dateien", grund: warum,
        ref: { typ: "dokument", id: neu.id, version: neu.version, vorlage: neu.vorlage },
        details: { felder, zellen, herkunft: SAKRA_HERKUNFT, schicht: KORREKTUR_SCHICHT, wer, grund: warum,
          neueVersion: neu.version, vorgaenger: dok.id, vorgaengerVersion: dok.version } });
    } catch { /* eine Spur, die scheitert, ändert die Fassung nicht */ }
    try {
      await notificationsRepository.sendeAlle(profileMitAnsicht("ln").map((p) => ({
        id: `ln-sakra-geaendert-${neu.id}-${p}`, an: `dispo:${p}`, typ: "ln_sakra_geaendert", prioritaet: "wichtig",
        titel: "Leistungsnachweis vom Sakra geändert",
        text: `${wer || "Der Sakra"} hat den Leistungsnachweis geändert (v${dok.version} → v${neu.version}). Die alte Fassung bleibt erhalten.`,
        dokumentId: neu.id, ziel: { view: "ln" } })));
    } catch { /* die Glocke ist ein Hinweis ; die Fassung steht */ }
    return { dokument: neu, vorgaenger: dok.id, geaendert: geprueft.aenderungen.length, neueVersion: true };
  });
}

/**
 *  DIE FÄDEN FÜR `DokumentAnsicht` (MaDokument) : `{}` für jeden, der nicht
 *  Sakra dieses LN mit dem Recht ist (kein Knopf), sonst `sakraPruefen` (der
 *  Knopf trägt den Grund, wenn der Kunde unterschrieben oder der LN-Manager
 *  angenommen hat) und `onKorrigieren` (das Tor ; danach öffnet sich die neue
 *  Fassung).
 */
export function sakraFaeden({ dokument, kette = null, gabarit = null, data = null, person = null, nurLesen = false, onOeffnen = null, toast = null } = {}) {
  if (!lnSakraAendernAn() || nurLesen || !dokument || !istLnwVorlage(dokument.vorlage)) return {};   // P94 : AUS = aucun fil, l'écran d'hier
  const a = verlaufAkteur();
  const drole = (a && a.drole) || null;   // A2-droits-01 : sans profil, aucun fil
  const weeks = data && data.weeks;
  if (!darfSakraAendern(drole) || !istSakraDesLn(weeks, dokument, person)) return {};
  return {
    sakraPruefen: (d) => sakraAendernPruefen({ dokument: d, gabarit, recht: true, istSakra: true, liste: kette }),
    onKorrigieren: async (id, aenderungen) => {
      const r = await sakraLnAendern(id, gabarit, { aenderungen, person, weeks, drole });
      if (r && r.dokument) {
        if (typeof toast === "function") toast(`Neue Fassung v${r.dokument.version} gespeichert. Die alte bleibt erhalten.`);
        if (typeof onOeffnen === "function") onOeffnen(r.dokument.id);
      }
      return r;
    },
  };
}
