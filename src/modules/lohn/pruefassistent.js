// ============================================================
//  LOHN-PRÜFASSISTENT — Konzept Optimierung 08.08 §8.2, logique PURE.
//
//  « Vérifier uniquement les anomalies. » Le Lohn ne se relit pas ligne
//  par ligne : le module cherche les dix cas que le concept nomme, et
//  ne montre QUE ceux-là. Chaque trouvaille porte le nom du Mitarbeiter
//  et de quoi la vérifier — jamais un chiffre corrigé en douce.
// ============================================================
import { clean } from "../../lib/format.js";

const norm = (s) => clean(s).toLowerCase();
const R2 = (x) => Math.round((+x || 0) * 100) / 100;

export const LOHN_PRUEF_REGELN_STANDARD = {
  zuschlagUngewoehnlich: 0.4,   // > 40 % de majorations sur le brut : à voir
  azkAbweichung: 20,            // heures d'écart AZK qui interrogent
  stundenTagMax: 14,            // au-delà, une journée pose question
};
export const lohnPruefRegelnMitStandard = (r) => ({ ...LOHN_PRUEF_REGELN_STANDARD, ...(r || {}) });

/**
 * §8.2 — les anomalies du mois. Tout vient de l'appelant (règle §2.2 :
 * chaque module reste maître de sa donnée) ; ce qui n'est pas fourni ne
 * produit aucune anomalie.
 *  zeilen : [{ maId, name, stunden, brutto, zuschlaege, schichten:
 *              [{ datum, baustelle, durchgefuehrt, bestaetigt, stunden }],
 *              vertragStunden?, azkSaldo?, azkErwartet?,
 *              vorschussOffen?, kraftstoffAbzugOffen?,
 *              funktion?, zulageErwartet?, zulageGezahlt?,
 *              abwesend? }]
 */
export function lohnAnomalien(zeilen = [], regeln = null) {
  const R = lohnPruefRegelnMitStandard(regeln);
  const out = [];
  const add = (z, typ, schwere, text) => out.push({
    maId: z.maId || null, name: clean(z.name), typ, schwere, text });

  for (const z of zeilen || []) {
    if (!z) continue;
    const schichten = z.schichten || [];

    // ① des heures SANS constat de Durchführung
    const ohneDurch = schichten.filter((s) => s && +s.stunden > 0 && s.durchgefuehrt === false);
    if (ohneDurch.length)
      add(z, "stunden_ohne_durchfuehrung", "hoch",
        `${ohneDurch.length} Schicht(en) mit Stunden, aber ohne Durchführungs-Nachweis`);

    // ② une Schicht payée mais jamais confirmée
    const ohneBest = schichten.filter((s) => s && +s.stunden > 0 && s.bestaetigt === false);
    if (ohneBest.length)
      add(z, "nicht_bestaetigt", "mittel",
        `${ohneBest.length} Schicht(en) nicht bestätigt`);

    // ③ deux fois le même jour — la même saisie répétée, ET la journée
    //    impossible. Deux Schichten distinctes le même jour restent
    //    légitimes : seule la RÉPÉTITION à l'identique est une anomalie.
    const jeTag = new Map();
    const gesehen = new Map();
    const doppelteSaetze = [];
    for (const s of schichten) {
      const t = String((s && s.datum) || "").slice(0, 10);
      if (!t) continue;
      jeTag.set(t, R2((jeTag.get(t) || 0) + (+s.stunden || 0)));
      const sig = `${t}|${norm(s.baustelle)}|${R2(s.stunden)}`;
      gesehen.set(sig, (gesehen.get(sig) || 0) + 1);
      if (gesehen.get(sig) === 2) doppelteSaetze.push(`${t} (${R2(s.stunden)} h)`);
    }
    if (doppelteSaetze.length)
      add(z, "doppelte_stunden", "hoch",
        `identische Erfassung: ${doppelteSaetze.join(", ")} — Doppelerfassung?`);
    const zuLang = [...jeTag.entries()].filter(([, h]) => h > R.stundenTagMax);
    if (zuLang.length)
      add(z, "stunden_tag_hoch", "hoch",
        zuLang.map(([t, h]) => `${t}: ${R2(h)} h`).join(", ")
        + ` — mehr als ${R.stundenTagMax} h an einem Tag`);

    // ④ des heures pendant une absence
    if (z.abwesend && schichten.some((s) => +s.stunden > 0))
      add(z, "abwesend_mit_stunden", "hoch", "als abwesend geführt, aber Stunden erfasst");

    // ⑤ des majorations inhabituelles
    if (+z.brutto > 0 && +z.zuschlaege > 0) {
      const anteil = (+z.zuschlaege) / (+z.brutto);
      if (anteil > R.zuschlagUngewoehnlich)
        add(z, "zuschlag_ungewoehnlich", "mittel",
          `Zuschläge ${Math.round(anteil * 100)} % vom Brutto (${R2(z.zuschlaege)} €)`);
    }

    // ⑥ AZK qui ne colle pas
    if (z.azkSaldo != null && z.azkErwartet != null
      && Math.abs(+z.azkSaldo - +z.azkErwartet) > R.azkAbweichung)
      add(z, "azk_abweichung", "mittel",
        `AZK ${R2(z.azkSaldo)} h statt ${R2(z.azkErwartet)} h`);

    // ⑦ Vorschuss approuvé non traité
    if (+z.vorschussOffen > 0)
      add(z, "vorschuss_offen", "hoch",
        `Vorschuss ${R2(z.vorschussOffen)} € genehmigt, aber nicht abgezogen`);

    // ⑧ retenue carburant en attente
    if (+z.kraftstoffAbzugOffen > 0)
      add(z, "kraftstoff_abzug_offen", "mittel",
        `Kraftstoff-Abzug ${R2(z.kraftstoffAbzugOffen)} € steht aus`);

    // ⑨ dépassement du contrat
    if (+z.vertragStunden > 0 && +z.stunden > +z.vertragStunden)
      add(z, "vertrag_ueberschritten", "mittel",
        `${R2(z.stunden)} h bei ${R2(z.vertragStunden)} h Vertrag`);

    // ⑩ fonction sans sa Zulage
    if (z.zulageErwartet != null && z.zulageGezahlt != null
      && R2(z.zulageErwartet) !== R2(z.zulageGezahlt))
      add(z, "zulage_falsch", "hoch",
        `${clean(z.funktion) || "Funktion"}: ${R2(z.zulageGezahlt)} € statt ${R2(z.zulageErwartet)} €`);
  }
  const rang = { hoch: 0, mittel: 1, niedrig: 2 };
  return out.sort((a, b) => (rang[a.schwere] - rang[b.schwere])
    || String(a.name).localeCompare(String(b.name), "de"));
}

/**
 * §8.2 MIXTE — « heures Büro/Baustelle séparées, règles propres, total
 * consolidé ». Chaque part garde son taux ; le total ne se recalcule pas
 * sur une moyenne inventée, il additionne les deux calculs.
 *  zeile : { schichten: [{ stunden, art: "buero"|"baustelle" }],
 *            satzBuero?, satzBaustelle? }
 */
export function gemischteStunden(zeile = {}) {
  const teile = { buero: { stunden: 0, satz: R2(zeile.satzBuero), betrag: 0 },
    baustelle: { stunden: 0, satz: R2(zeile.satzBaustelle), betrag: 0 } };
  for (const s of zeile.schichten || []) {
    if (!s) continue;
    const k = norm(s.art) === "buero" ? "buero" : "baustelle";
    teile[k].stunden = R2(teile[k].stunden + (+s.stunden || 0));
  }
  for (const k of ["buero", "baustelle"])
    teile[k].betrag = R2(teile[k].stunden * teile[k].satz);
  const gemischt = teile.buero.stunden > 0 && teile.baustelle.stunden > 0;
  return { ...teile, gemischt,
    stunden: R2(teile.buero.stunden + teile.baustelle.stunden),
    betrag: R2(teile.buero.betrag + teile.baustelle.betrag),
    text: gemischt
      ? `${teile.baustelle.stunden} h Baustelle + ${teile.buero.stunden} h Büro — getrennt gerechnet`
      : "" };
}

/** §8.2 — la simulation AVANT clôture : la masse salariale, les effets
 *  Vorschüsse et Ausfallschichten, et l'écart au mois précédent. */
export function lohnSimulation({ zeilen = [], anomalien = [], vormonatBrutto = null } = {}) {
  const summe = (f) => R2((zeilen || []).reduce((s, z) => s + (+((z || {})[f]) || 0), 0));
  const brutto = summe("brutto");
  const stunden = summe("stunden");
  const vorschuesse = summe("vorschussOffen");
  const ausfall = R2((zeilen || []).reduce((s, z) => s
    + ((z && z.schichten) || []).filter((x) => x && x.ausfall).reduce((t, x) => t + (+x.stunden || 0), 0), 0));
  const offen = (anomalien || []).filter((a) => a.schwere === "hoch").length;
  return { brutto, stunden, vorschuesse,
    ausfallStunden: ausfall,
    auszahlung: R2(brutto - vorschuesse),
    offeneKorrekturen: offen,
    vormonatBrutto: vormonatBrutto != null ? R2(vormonatBrutto) : null,
    veraenderung: vormonatBrutto ? R2(brutto - vormonatBrutto) : null,
    veraenderungProzent: vormonatBrutto > 0 ? R2((brutto - vormonatBrutto) / vormonatBrutto * 100) : null,
    abschlussBereit: offen === 0 };
}

/** §8.2 — « chaque montant doit être traçable ». Rend le calcul en
 *  clair, ligne par ligne, tel que le concept l'écrit. */
export function lohnErklaerung({ grundlohn = 0, zulagen = [], zuschlagProzent = 0,
  stunden = 0 } = {}) {
  const zeilen = [{ label: "Grundlohn", wert: `${R2(grundlohn)} €` }];
  for (const z of zulagen || [])
    zeilen.push({ label: clean(z.label) || "Zulage", wert: `+${R2(z.betrag)} €` });
  const basis = R2(+grundlohn + (zulagen || []).reduce((s, z) => s + (+z.betrag || 0), 0));
  if (+zuschlagProzent > 0)
    zeilen.push({ label: "Zuschlag", wert: `+${R2(zuschlagProzent)} %` });
  zeilen.push({ label: "Stunden", wert: `${R2(stunden)}` });
  const satz = R2(basis * (1 + (+zuschlagProzent || 0) / 100));
  return { zeilen, stundensatz: satz, summe: R2(satz * (+stunden || 0)) };
}
