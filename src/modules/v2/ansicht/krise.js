// ============================================================
//  V2 · ÉCRANS · krise.js — « Krise A · B · C » (concept ch. 09 ; maquette #krise), sur l'état de référence FICTIF.
//  Ce qui s'est passé (4 événements), ce que cela implique (szenario/krise.js `kriseVerstehen`), les trois plans
//  (vergleich.js → moteurs V2), le repli P0, et le lit qui manque à C (szenario/gesamt.js → ressourcen/betten.js :
//  « zu bestätigen » + une tâche de recherche ; Josan ne réserve jamais). PUR : aucune lecture, aucune écriture.
// ============================================================
import { kriseVerstehen } from "../szenario/krise.js";
import { gesamtPruefen } from "../szenario/gesamt.js";
import { stundenText as std } from "../kern/index.js";
import { kriseWelt } from "./kriseWelt.js";
import { varianteRechnen } from "./vergleich.js";
import { kriseKopie } from "./geldKopie.js";

export const EREIGNISSE = Object.freeze([
  { art: "fehlt", text: "SI von Baustelle A abwesend" },
  { art: "fehlt", text: "SI von Baustelle B abwesend" },
  { art: "fehlt", text: "Fahrzeug V-B in der Werkstatt" },
  { art: "offen", text: "Neue Anfrage C: 16 Std., 2 Betten für die Nacht 15./16.12., 1 sicher" },
]);

const kurzId = (id) => `v2·${String(id || "").replace(/^v2-/, "").slice(0, 4)}`;

/** RECETTE 19.12 (b) : hors profil Geld (fix:v2_geld_sicht_1218 AN), aucun € sur la copie ; sinon à l'octet. */
export const kriseBild = (planId) => kriseKopie(kriseRoh(planId));
function kriseRoh(planId = "P1") {
  const welt = kriseWelt();
  const k = kriseVerstehen(welt, { fest: ["A", "B"], neu: ["C"] });
  const c = gesamtPruefen(welt).jeEngagement.find((x) => x.engagementId === "C");
  const b = c && c.domaene.bett;
  const suche = b && b.suche && b.suche[0] ? b.suche[0] : null;
  return {
    titel: "A und B schützen. Für C fehlt ein Bett.",
    ereignisse: EREIGNISSE.map((e) => ({ ...e })),
    bedeutung: [
      { was: "Fest (A + B)", wert: std(k.festMinuten) },
      { was: "Mit C", wert: std(k.studiertMinuten) },
      { was: "Ohne Verstärkung höchstens", wert: `${k.teamsVollstaendig} vollständige Teams` },
    ],
    bedeutungSatz: k.text.replace(/\.\./g, "."),
    plan: varianteRechnen(planId, welt),
    rueckfall: "P0 · A und B halten, C absagen: gilt, wenn bis zur Frist keine Zusage für C da ist.",
    bett: b ? {
      id: b.id, kurz: kurzId(b.id), zustand: b.zustand, baustelle: "C", gruende: b.gruende.map((g) => g.text), fehlend: [], quellen: { ...b.quellen },
      satz: `${b.personenNaechte.nachgewiesen} von ${b.personenNaechte.soll} Betten belegt. Für ${b.personenNaechte.fehlt} Person fehlt 1 Nacht.`,
      suche: suche ? { ort: "Baustelle C (erfunden)", anreise: suche.anreise, abreise: suche.abreise, naechte: suche.naechte, personen: suche.personen, bucht: suche.bucht } : null,
    } : null,
    kopie: true, schreibt: false,
  };
}
