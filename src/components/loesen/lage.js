// 25.12.2026 · DER ZWILLING LÖST — eine Zeile der gemeinsamen Liste → was ihre Knöpfe brauchen, für DIESES Profil. Kommt erst mit dem Schalter in den Browser (useLoest.js).
import { loesungenFuer, planAufgabe } from "../../lib/zwilling/loesen/register.js";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { dingVon } from "./dingVon.js";
import { memJetzt } from "./speicher.js";
import Loesungen from "./Loesungen.jsx";

/** { ursache, dinge, echt, Loesungen } ; `echt` : dieses Profil kann es selbst lösen, nicht nur weitergeben. null : keine Knöpfe, der von heute bleibt. */
export function lageVon(e) {
  const d = dingVon(e, memJetzt()); if (!d) return null;
  const l = loesungenFuer(d.ursache, d.dinge, werJetzt()); return l.length ? { ...d, echt: l.some((x) => !x.loesung.aufgabe || x.loesung.haupt) || planAufgabe(d.ursache, d.dinge, werJetzt()), Loesungen } : null;
}
