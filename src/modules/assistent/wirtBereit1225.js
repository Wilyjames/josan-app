// 25.12.2026 (ZWILLING-SMART-4) — EINE FRAGE, DIE DER WIRT STELLT (ein Satz aus einem Chat, die Stadt), KOMMT OFT, WÄHREND WILY GERADE ERST AUFGEHT.
//  Gesehen : als erste Frage der Sitzung bekam « Weiß jemand, wo … am Montag ist? » ein Stück Handbuch, und ein Werkstatt-Termin « Die Fahrzeuge sind nicht gelesen ». Getippt, einen Augenblick später : richtig.
//  Darum wartet sie, bis die Leser und die Quellen da sind, höchstens HOECHSTENS ; danach wird sie gestellt wie bisher, und Wily sagt selbst, was fehlt.
import { fragenAn } from "../../lib/assistent/wissen/fragen/schalter.js";
import { fragenTuer } from "../../lib/assistent/wissen/fragen/tuer.js";
import { wissenAn } from "../../lib/assistent/wissen/vertrag.js";
import { quellenNamen } from "./wissen/useWissenQuellen.js";
import { trainiertAn, trainiertDa } from "./trainiert1225.js";

export const HOECHSTENS = 6000, TAKT = 100;
/** `wissen` : { Quelle: Wert | null }, eine Quelle ohne Eintrag ist noch unterwegs ; ohne `wissen` fragt niemand danach. */
export const wirtBereit = (wissen) => (!fragenAn() || !!fragenTuer()) && (!trainiertAn() || trainiertDa()) && (!wissen || !wissenAn() || quellenNamen().every((n) => n in wissen));
let genug = false;   // einmal vergeblich gewartet (ohne Netz) : die nächste Frage wartet nicht noch einmal
/** Ruft `tun` sofort, wenn alles da ist, sonst sobald es da ist ; rend le geste qui l'arrête. */
export function wennBereit(istBereit, tun, { ms = HOECHSTENS, takt = TAKT } = {}) {
  if (genug || istBereit()) { tun(); return () => {}; }
  const ab = Date.now(), uhr = setInterval(() => { const da = istBereit(); if (!da && Date.now() - ab < ms) return; if (!da) genug = true; clearInterval(uhr); tun(); }, takt);
  return () => clearInterval(uhr);
}
export const _wirtBereitZurueck = () => { genug = false; };
