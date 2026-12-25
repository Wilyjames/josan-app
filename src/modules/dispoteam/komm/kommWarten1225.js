// 25.12.2026 · MA-TELEFON (netz:letzter_stand_1225) — Nachrichten an « Ganzes Team », « Alle Mitarbeiter » und an eine Gruppe, die noch auf dem
//  Gerät warten (chat/kanalWarten.js), als Blasen des Büros. Eine Nachricht, die der Server schon zeigt, steht nicht zweimal da.
import { DEMO } from "../../../lib/storage.js";
import { kommWelt } from "../../../lib/demo/kommWelt.js";
import { letzterStandAn } from "../../../lib/letzterStand1225.js";
import { avatarFarbe, initialen, nameFarbe } from "./kommAnsicht.js";

export const wartenMs = 4000;   // so lange hält das Senden den Schirm ; danach wartet die Nachricht sichtbar im Faden
export const wartenKann = () => letzterStandAn() && !DEMO && !kommWelt();
const passt = (e, art) => (e.art === "gruppe" ? "g:" + e.gruppe === art : e.art === art);

export function wartendeEintraege(zeilen, { art, da = [], ich = {}, jetzt = Date.now() } = {}) {
  const dort = new Set(da.filter((x) => x && x.m).map((x) => x.m.id));
  return (zeilen || []).filter((e) => e && e.id && passt(e, art) && !dort.has(e.id)).map((e, i) => {
    const ts = e.am || new Date(jetzt).toISOString(), wer = ich.email || "ich";
    return { mein: true, first: i === 0, m: { id: e.id, ts, text: e.text, _d: { id: e.id, ts, text: e.text, name: ich.name || "", rolle: "", nc: nameFarbe(wer), ac: avatarFarbe(wer), ini: initialen(ich.name || ""),
      reacts: [], art: (e.inhalt && e.inhalt.art) || "nachricht", dringend: !!(e.dringend || (e.inhalt && e.inhalt.dringend)), wartet: true, wartetFehler: e.fehler || "" } } };
  });
}
