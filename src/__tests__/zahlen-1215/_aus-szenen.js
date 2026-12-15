// ============================================================
//  Z · ZAHLEN 1215 — LES SCÈNES DE LA CLÉ hotfix:zahlen_1215, rendues telles que l'écran les montre. Leur empreinte (md5)
//  a été prise sur la base 2cfbe7e8a3 (fixtures/hotfix-zahlen-1215-aus.json) : sous AUS, chaque scène doit la redonner à
//  l'octet. DONNÉES INVENTÉES. Le banc pose la carte (schalterKarte) et le simulacre de supabase avant d'appeler.
// ============================================================
import crypto from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Z from "./welt.js";

export const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");

const zeile = (betrag) => ({ id: 7, beleg_id: "b-erfunden", status: "wartet_freigabe", voucher_nummer: "TB-0000000007", abgleich_am: "2026-12-14T09:15:00Z",
  abgleich_treffer: false, beleg_datum: "2026-12-12", betrag_gesendet: betrag, betrag_aktuell: betrag, datei_ids: [] });
/** Lexoffice « Vor dem Senden prüfen » : quatre montants (erfunden) — ordinaire, à milliers, vide, illisible. */
export const FAELLE = {
  gewoehnlich: { z: zeile("60.00"), start: { brutto: "58,00", steuer: "9,00" } },
  tausend: { z: zeile("1234.5"), start: { brutto: "1200,00", steuer: "190,00" } },
  leer: { z: zeile(null), start: { brutto: "10,00", steuer: "1,60" } },
  unlesbar: { z: { ...zeile("60.00"), betrag_manuell: "sechzig" }, start: { brutto: "58,00", steuer: "9,00" } },
};
/** Les Kennzahlen d'un mois (erfunden) : sans aucune heure, en partie, complètes, vide. */
export const KZ = {
  ohneZeit: { erfasst: 43, soll: 176, offen: 133, stunden: 0, tageMitZeit: 0, ohneZeit: 43, quote: 43 / 176 },
  teilweise: { erfasst: 10, soll: 20, offen: 10, stunden: 32, tageMitZeit: 4, ohneZeit: 6, quote: 0.5 },
  voll: { erfasst: 4, soll: 4, offen: 0, stunden: 31.5, tageMitZeit: 4, ohneZeit: 0, quote: 1 },
  leer: null,
};

export async function blatt() {
  const { default: Blatt } = await import("../../modules/kraftstoff/components/LexofficeVorschauBlatt.jsx");
  return Object.fromEntries(Object.entries(FAELLE).map(([n, f]) => [`blatt_${n}`, renderToStaticMarkup(h(Blatt, { zeile: f.z, name: "Person Z (erfunden)", start: f.start, onSenden: () => {}, onAbbrechen: () => {} }))]));
}
export async function kalender() {
  const { kalenderLage } = await import("../../modules/tagesbericht/digzwLage.js");
  return Object.fromEntries(Object.entries(KZ).map(([n, g]) => [`kalender_${n}`, JSON.stringify(kalenderLage({ gesamt: g, personen: 16, periode: "Dezember 2026" }))]));
}
/** La Lage (LeitstandPremiumAnsicht) sur W1L, et son héros (heldSatz) ; `stundenKlar` sur des heures choisies. */
export async function lage() {
  const W = Z.W1;
  const woche = await import("../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  (await import("../../modules/zwillingRegler/q3/SchichtLv.jsx")).schichtLvLeserSetzen(async () => ({ projekte: Z.W1L.PROJEKTE(), sd: null }));
  const { leitstandRechnen, heldSatz } = await import("../../modules/zwillingRegler/leitstandPremium/modell.js");
  const { LeitstandPremiumAnsicht } = await import("../../modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
  const { stundenKlar } = await import("../../modules/zwillingRegler/leitstandPremium/lageHf1214.js");
  const x = leitstandRechnen(Z.W1L.daten(), [], W.HEUTE, "woche");
  return {
    lage_held: JSON.stringify(heldSatz(x)),
    lage_seite: renderToStaticMarkup(h(LeitstandPremiumAnsicht, { daten: Z.W1L.daten(), faelle: [], heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true, porten: { autonomieMelden: () => {} } })),
    lage_stundenKlar: JSON.stringify([null, 0, 1, 7.25, 9.96, 10, 107.2, 3016.4].map((v) => stundenKlar(v))),
  };
}
export async function alle() {
  return { ...(await blatt()), ...(await kalender()), ...(await lage()) };
}
