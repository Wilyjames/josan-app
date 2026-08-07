// ============================================================
//  DURCHFÜHRUNG PAR DIFFÉRENCE — Konzept Optimierung 08.08 §5.1,
//  logique PURE.
//
//  « L'écran reprend automatiquement le planning. L'utilisateur modifie
//    UNIQUEMENT : absences, remplaçants, horaires réels, fonctions
//    réelles, véhicule réel, événements, incidents. »
//
//  Deux services :
//   ① `schichtDifferenz` — ce qui a VRAIMENT changé entre le plan et le
//      réel, en clair, plus le raccourci « wie geplant » (un seul clic
//      quand rien ne diffère) ;
//   ② `widersprueche` — les sept contradictions que le concept nomme.
//      Elles ne bloquent pas : elles se montrent, l'homme tranche.
// ============================================================
import { clean } from "../../lib/format.js";

const norm = (s) => clean(s).toLowerCase();
const minuten = (hhmm) => {
  const m = String(hhmm || "").match(/^\s*(\d{1,2})[:.](\d{2})/);
  return m ? +m[1] * 60 + +m[2] : null;
};

/** Une personne au plan ou au réel :
 *  { name, funktion, anwesend, von, bis, fahrzeug } */
const person = (p) => ({ name: clean(p && p.name), funktion: clean(p && p.funktion),
  anwesend: p && p.anwesend !== false, von: clean(p && p.von), bis: clean(p && p.bis),
  fahrzeug: clean(p && p.fahrzeug),
  // Ce que l'appelant SAIT et que nous ne pouvons pas déduire : le motif
  // de l'absence, et le verdict « cette fonction lui est interdite »
  // (la règle des Scheine vit chez la Verwaltung, pas ici).
  grund: clean(p && p.grund), funktionUnmoeglich: !!(p && p.funktionUnmoeglich) });

/**
 * §5.1 — le DIFF entre le planning et la réalité constatée.
 *  `plan` / `ist` : { von, bis, fahrzeug, status, personen: [...] }
 *  Rend : { wieGeplant, unterschiede: [{art, wer?, text}], zahlen }
 *  « wieGeplant » ne dit pas « tout va bien » — il dit « rien ne
 *  diffère », ce qui est exactement le clic que le concept demande.
 */
export function schichtDifferenz({ plan = {}, ist = {} } = {}) {
  const planP = (plan.personen || []).map(person).filter((p) => p.name);
  const istP = (ist.personen || []).map(person).filter((p) => p.name);
  const planVon = new Map(planP.map((p) => [norm(p.name), p]));
  const istVon = new Map(istP.map((p) => [norm(p.name), p]));
  const unterschiede = [];

  // ---- les gens : absents, remplaçants, fonctions ----
  for (const p of planP) {
    const r = istVon.get(norm(p.name));
    if (!r || !r.anwesend) {
      unterschiede.push({ art: "abwesend", wer: p.name,
        text: `${p.name} war nicht dabei${r && r.grund ? ` (${r.grund})` : ""}` });
      continue;
    }
    if (r.funktion && p.funktion && norm(r.funktion) !== norm(p.funktion))
      unterschiede.push({ art: "funktion", wer: p.name,
        text: `${p.name}: Funktion ${p.funktion} → ${r.funktion}` });
    // AUDIT G08 — L'HEURE PRÉVUE D'UNE PERSONNE EST CELLE DE SA SCHICHT.
    //
    // Dans le plan, l'horaire vit sur la SCHICHT ; les personnes en héritent
    // et ne le répètent pas. La comparaison exigeait pourtant `p.von` sur la
    // personne : sans lui, elle ne se déclenchait jamais. Anna arrivée à 09:00
    // pour une Schicht de 07:00 donnait « wie geplant » — l'Einsatzleitung
    // cliquait sur le bouton vert et deux heures se payaient sans avoir été
    // travaillées. À défaut d'heure propre, on prend celle de la Schicht.
    const sollVon = p.von || clean(plan.von);
    const sollBis = p.bis || clean(plan.bis);
    if ((r.von && sollVon && r.von !== sollVon) || (r.bis && sollBis && r.bis !== sollBis))
      unterschiede.push({ art: "zeit_person", wer: p.name,
        text: `${p.name}: ${sollVon || "?"}–${sollBis || "?"} → ${r.von || "?"}–${r.bis || "?"}` });
  }
  for (const r of istP) {
    if (!r.anwesend) continue;
    if (!planVon.has(norm(r.name)))
      unterschiede.push({ art: "ersatz", wer: r.name,
        text: `${r.name} war zusätzlich dabei (nicht geplant)` });
  }

  // ---- l'horaire et le véhicule de la Schicht ----
  const pv = clean(plan.von), pb = clean(plan.bis), iv = clean(ist.von), ib = clean(ist.bis);
  if ((iv && pv && iv !== pv) || (ib && pb && ib !== pb))
    unterschiede.push({ art: "zeit", text: `Uhrzeit ${pv || "?"}–${pb || "?"} → ${iv || "?"}–${ib || "?"}` });
  const pf = clean(plan.fahrzeug), inf = clean(ist.fahrzeug);
  if (inf && pf && norm(inf) !== norm(pf))
    unterschiede.push({ art: "fahrzeug", text: `Fahrzeug ${pf} → ${inf}` });

  const anwesend = istP.filter((p) => p.anwesend).length;
  return {
    wieGeplant: unterschiede.length === 0,
    unterschiede,
    zahlen: { geplant: planP.length, anwesend,
      fehlend: unterschiede.filter((u) => u.art === "abwesend").length,
      ersatz: unterschiede.filter((u) => u.art === "ersatz").length },
  };
}

/**
 * §5.1 — LES SEPT CONTRADICTIONS. Chacune décrit un état du monde qui ne
 * peut pas être vrai en même temps. On les MONTRE (l'homme tranche) —
 * jamais de correction automatique.
 *  `status` : le statut de Schicht (Erfolgreich / Ausfallschicht … / Problem)
 */
export function widersprueche({ plan = {}, ist = {}, status = "" } = {}) {
  const out = [];
  const istP = (ist.personen || []).map(person).filter((p) => p.name);
  const planP = (plan.personen || []).map(person).filter((p) => p.name);
  const planNamen = new Set(planP.map((p) => norm(p.name)));
  const planFn = new Map(planP.map((p) => [norm(p.name), p.funktion]));
  const st = clean(status);

  // ① absent MAIS des heures saisies
  for (const p of istP)
    if (!p.anwesend && (p.von || p.bis))
      out.push({ typ: "abwesend_mit_zeit", wer: p.name,
        text: `${p.name}: als abwesend markiert, aber Zeiten erfasst (${p.von || "?"}–${p.bis || "?"})` });

  // ② présent mais JAMAIS planifié — un remplaçant se saisit, il ne se devine pas
  for (const p of istP)
    if (p.anwesend && !planNamen.has(norm(p.name)))
      out.push({ typ: "nicht_geplant", wer: p.name,
        text: `${p.name}: anwesend, aber nicht eingeplant — als Ersatz eintragen?` });

  // ③ fonction impossible : le réel nomme une fonction que le plan ignorait
  //    ET que la personne ne portait pas
  for (const p of istP) {
    if (!p.anwesend || !p.funktion) continue;
    const gp = planFn.get(norm(p.name));
    if (gp && norm(gp) !== norm(p.funktion) && p.funktionUnmoeglich)
      out.push({ typ: "funktion_unmoeglich", wer: p.name,
        text: `${p.name}: Funktion ${p.funktion} ohne gültigen Schein` });
  }

  // ④ véhicule différent de celui qui était prévu
  const pf = clean(plan.fahrzeug), inf = clean(ist.fahrzeug);
  if (inf && pf && norm(inf) !== norm(pf))
    out.push({ typ: "fahrzeug_abweichend",
      text: `Fahrzeug ${inf} statt ${pf} — Fuhrpark und Kraftstoff prüfen` });

  // ⑤ fin AVANT le début (hors service de nuit déclaré)
  const v = minuten(ist.von), b = minuten(ist.bis);
  if (v != null && b != null && b <= v && !ist.nachtschicht)
    out.push({ typ: "ende_vor_beginn",
      text: `Ende ${ist.bis} liegt vor dem Beginn ${ist.von} — Nachtschicht?` });

  // ⑥ Ausfallschicht MAIS activité complète
  const anwesend = istP.filter((p) => p.anwesend).length;
  if (st.startsWith("Ausfallschicht") && anwesend > 0 && (ist.von || ist.bis))
    out.push({ typ: "ausfall_mit_aktivitaet",
      text: `Status „${st}“, aber ${anwesend} Mitarbeiter mit Zeiten erfasst` });

  // ⑦ Erfolgreich SANS personne présente
  if (st === "Erfolgreich" && anwesend === 0)
    out.push({ typ: "erfolg_ohne_personal",
      text: "Status „Erfolgreich“, aber niemand als anwesend erfasst" });

  return out;
}
