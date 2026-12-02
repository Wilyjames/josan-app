// ============================================================
//  M9 (02.12.2026) — « AUSNAHME ZURÜCKNEHMEN » : la porte, dans la MÊME file que state:fuelreq (kraftstoffAusnahme,
//  repository.js). Fichier à part pour ne décaler aucune ligne citée de repository.js : la file lui passe ses outils (H).
//  Règles et textes : rueckzahlungAusnahme.js (section « LE RETOUR DE L'EXCEPTION »).
// ============================================================
import { euro } from "../../lib/format.js";
import { ausnahmeAn, AUSNAHME_AUS_TEXT, ausnahmeGrundFehler, ausnahmeKennung, ausnahmeZurueckFehler, ausnahmeZurueckEintrag,
  ausnahmeGlockenZeugen, ausnahmeGlockeZiel } from "./rueckzahlungAusnahme.js";

/** H = { KEY, sGet, sSet, norm, monatsTor, monatDerAnfrage, entscheidungsRechtFehler, melde, logEreignis } */
export async function ausnahmeZuruecknehmenRoh({ id = null, anfrageId = null, grund, bearbeiter, rolle = null, schreibRechte = null } = {}, H) {
  if (!ausnahmeAn()) throw new Error(AUSNAHME_AUS_TEXT);
  const rf = H.entscheidungsRechtFehler(rolle, schreibRechte); if (rf) throw new Error(rf);
  const gf = ausnahmeGrundFehler(grund); if (gf) throw new Error(gf);
  const S = H.norm(await H.sGet(H.KEY, null));
  const kennung = id || ausnahmeKennung(anfrageId);
  const alt = (S.rueckzahlungen || []).find((r) => r && r.id === kennung) || null;
  if (!alt) throw new Error("Ausnahme nicht gefunden");
  const f = ausnahmeZurueckFehler(S, alt); if (f) throw new Error(f);
  const a = (S.anfragen || []).find((x) => x.id === alt.anfrageId) || null;   // sans l'Anfrage, pas de mois : on refuse (comme accorder)
  if (!a) throw new Error("Anfrage nicht gefunden");
  await H.monatsTor(H.monatDerAnfrage(a));
  const neu = ausnahmeZurueckEintrag(alt, { grund, wer: bearbeiter || null });
  await H.sSet(H.KEY, { ...S, rueckzahlungen: S.rueckzahlungen.map((r) => (r.id === alt.id ? neu : r)) });   // aucune ligne de paie : la créance rouverte suit le chemin ordinaire
  const rev = neu.revisionen[neu.revisionen.length - 1];
  for (const drolle of ausnahmeGlockenZeugen()) {   // un id par destinataire, comme l'exception
    await H.melde({ an: "dispo:" + drolle, typ: "kraftstoff_rueckzahlung_ausnahme", prioritaet: "wichtig", id: "ks-ausnahme-zurueck:" + alt.anfrageId + ":" + neu.revisionen.length + ":" + drolle,   /* revue M3 (3) : chaque retour a son avis, même motif */
      titel: "Tank-Rückzahlung: Ausnahme zurückgenommen", text: `${neu.maName || neu.maId} · ${euro(neu.betrag.toFixed(2))} — ${rev.grund}`, ziel: ausnahmeGlockeZiel(drolle) });
  }
  if (neu.maId) await H.melde({ an: "ma:" + neu.maId, typ: "kraftstoff_rueckzahlung", prioritaet: "normal", id: "ks-rueckzahlung:" + alt.anfrageId,   // remplace « Keine Rückzahlung nötig »
    titel: "Rückzahlung offen", text: `${euro(neu.betrag.toFixed(2))} — ${rev.grund}. Der Kraftstoff-Manager hat die Ausnahme zurückgenommen; der Betrag ist zurückzuzahlen.`,   /* revue M3 (2) : « wieder » était faux sans réclamation préalable */
    ziel: { tab: "antr", bereich: "kraftstoff" } });
  await H.logEreignis({ domaene: "kraftstoff", aktion: "rueckzahlung_ausnahme_zurueckgenommen", akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: neu.id,
    vorher: alt.status, nachher: "offen", grund: rev.grund,
    details: { mitarbeiter: neu.maName || neu.maId, betrag: euro(neu.betrag), anfrage: neu.anfrageId || null, forderung: neu.grund || null,
      ausnahmeGrund: rev.ausnahmeGrundAlt, ausnahmeWer: rev.ausnahmeWerAlt, wer: bearbeiter || null } });
  return neu;
}
