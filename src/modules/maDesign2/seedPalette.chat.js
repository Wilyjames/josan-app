// ============================================================
//  08.11.2026 · MA-DESIGN-2b — LE TEAM DU MONDE PALETTE (DEV seul) : Schicht-Chat BS-014, Dispo, Abteilung.
//
//  heute-vor / heute-waehrend / heute-nach.png : « Schicht-Chat BS-014 · in Team · neue Nachrichten · 3 ».
//  dk-heute.png, « Neu in Team · 3 ungelesen » (A 10:15Z), les trois entrées par les sources de NeuInTeamQuellen :
//   · « MA-2 · Einsatzleitung · 06:31 » — le fil d'Abteilung Einsatzleitung de MA-13 (vonRolle → vomBuero), LU ;
//   · « Disposition · gestern » — un message Dispo (state msgs : from "dispo", maId ma-13), LU (rm) ;
//   · « MA-14 · BS-014 · gestern » — le dernier message des collègues au fil de la Schicht du lundi.
//  « 3 ungelesen » = les trois messages du Schicht-Chat ; Dispo et Abteilung sont lus (sinon 5).
//  DATES RELATIVES à l'horloge du monde (A, « seed qui ment ») : `jetzt` (par défaut l'horloge de la page — celle du
//  monde des images, lun. 09.11, sous les sondes ; la vraie ailleurs). MA-2 = maintenant − 9 min (06:31 à 06:40) ;
//  le Schicht-Chat et la Dispo = la veille au soir. La carte dit donc 06:31 / gestern / gestern quelle que soit
//  l'horloge, jamais un message daté du futur. Le fil reste celui de la Schicht du lundi (CHAT_PALETTE_MONTAG).
//  Ici seulement la DONNÉE : paletteVersen calcule les clés des fils (`chat:konv:…`) sur le monde assemblé ;
//  `msgs` est posé par le chargeur d'App.jsx (VOM_LADER). Les comptes viennent de la prod (chatBilanz, neuInTeamGemischt).
// ============================================================
import { PALETTE_ICH } from "./seedPalette.plan.js";

export const CHAT_PALETTE_MONTAG = "2026-11-09";
const ICH_ID = "ma-13";
/** La veille de `jetzt` à l'heure locale `uhr` (« gestern 19:45 »). */
const gestern = (jetzt, uhr) => { const [h, m] = uhr.split(":").map(Number); return new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - 1, h, m).toISOString(); };
/** `min` minutes avant `jetzt`. */
const vor = (jetzt, min) => new Date(jetzt.getTime() - min * 60000).toISOString();

export function chatPalette(jetzt = new Date()) {
  const m = (id, vonId, vonName, text, ts) => ({ id, vonId, vonName, text, ts, gelesenVon: [] });
  return {
    schichtChat: {
      montag: CHAT_PALETTE_MONTAG, baustelle: "BS-014", tag: 0,
      messages: [
        m("pal-chat-014-1", "ma-2", "MA-2", "Zufahrt morgen über Tor 2, die Ladestraße ist bis 9 Uhr gesperrt.", gestern(jetzt, "17:10")),
        m("pal-chat-014-2", "ma-17", "MA-17", "Bin um 06:15 am Depot, Halle 2.", gestern(jetzt, "18:05")),
        m("pal-chat-014-3", "ma-14", "MA-14", "Ich bringe die zweite Warnleuchten-Kiste mit.", gestern(jetzt, "19:20")),
      ],
    },
    abteilungChat: {
      abteilung: "einsatzleitung", name: PALETTE_ICH,
      messages: [
        { id: "pal-abt-el-1", vonId: "ma-2", vonName: "MA-2", vonRolle: "einsatzleiter", gelesenVon: [ICH_ID], ts: vor(jetzt, 9),
          text: "Sperrpause ab 07:20 bestätigt. Gleis 4 bleibt befahren, Posten bitte ständig besetzt." },
      ],
    },
    msgs: [
      { id: "pal-dispo-verf-kw48", maId: ICH_ID, name: PALETTE_ICH, from: "dispo", von: "Disposition", topic: "allgemein",
        text: "Bitte bis morgen 12:00 deine Verfügbarkeit für KW 48 angeben.", ts: gestern(jetzt, "19:45"), rd: true, rm: true },
    ],
  };
}
