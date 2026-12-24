// ============================================================
//  C2-NICHT-GELESEN P11 · 22.12.2026 — ce qu'une Schicht dit de son PLAN et de ses FAITS (clé fix:planspiel_plan_stand_1222, lue par l'hôte :
//  sans `gelesen.planStand1222`, chaque fonction rend null et le bâtiment est celui d'hier). PUR : ni lecture, ni horloge.
//   · « veröffentlichter Plan » : envoyé à chacune de ses personnes, inchangé depuis ;
//   · « Planentwurf »           : jamais envoyé, ou changé après l'envoi ;
//   · « Annahme »               : la Schicht est passée et personne n'a constaté : ses heures viennent du plan, pas d'un fait ;
//   · « nicht gelesen »         : la lecture est tombée. Jamais un état deviné, jamais 0.
//  Les quatre dates (concept §13.2) : Wirkung, Meldung, Eingang bei Josan, letzte Prüfung ; ce que l'app ne conserve pas = « nicht hinterlegt ».
// ============================================================
const NG = "nicht gelesen", NH = "nicht hinterlegt";
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const gleich = (x, s) => istObj(x) && x.montag === s.montag && Number(x.bi) === s.bi && Number(x.d) === s.d;
const BERLIN = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const uhr = (iso) => { const ms = Date.parse(iso || ""); return Number.isFinite(ms) ? BERLIN.format(ms).replace(",", "") : NH; };
const tagText = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : NH);

/** { art: "plan" | "entwurf" | "ng", text } ou null (clé AUS). */
export function planStandVon(q, s) {
  const P = istObj(q) && istObj(q.planStand1222) ? q.planStand1222 : null;
  if (!P) return null;
  const w = Array.isArray(P.versand) ? P.versand.find((x) => istObj(x) && x.montag === s.montag) : null;
  if (!w) return { art: "ng", text: NG };
  if (!w.gesendet) return { art: "entwurf", text: "Planentwurf, noch nicht gesendet" };
  if (!s.personen.length || w.offen.includes(`${s.bi}_${s.d}`)) return { art: "entwurf", text: `Planentwurf, Änderung noch nicht gesendet${w.zuletzt && uhr(w.zuletzt) !== NH ? `, zuletzt gesendet ${uhr(w.zuletzt)}` : ""}` };   // 24.12. : l'heure du dernier envoi, quand la lecture la porte
  return { art: "plan", text: "veröffentlichter Plan" };
}

/** La condition « Plan » d'une Schicht à venir ; null : rien à dire (clé AUS, passée, sans personne). Des personnes qui ont toutes zugesagt
 *  connaissent le plan : un envoi manquant ne retient plus la Schicht. */
export function planBedingung(q, s) {
  const p = s.vorbei || !s.personen.length ? null : planStandVon(q, s);
  if (!p) return null;
  const alle = s.personen.every((x) => x.bestaetigt === "bestaetigt");
  if (p.art === "entwurf" && alle) return { name: `Plan: ${p.text}, alle haben zugesagt`, zustand: "ok", art: p.art };
  return { name: `Plan: ${p.text}`, zustand: p.art === "plan" ? "ok" : p.art === "entwurf" ? "offen" : "ohne", art: p.art };
}

/** La phrase sur l'origine des heures d'une Schicht passée ; null sinon. `gelesen` = la Durchführung est lue. */
export function stundenHerkunft(q, s, gelesen) {
  if (!istObj(q) || !istObj(q.planStand1222) || !s.vorbei || !s.personen.length) return null;
  if (!gelesen) return `Stunden: aus dem Plan; Durchführung ${NG}.`;
  const offen = s.personen.filter((p) => p.durch !== "durchgefuehrt" && p.durch !== "nicht_durchgefuehrt").length;
  return offen ? `Stunden: Annahme aus dem Plan, bei ${offen} von ${s.personen.length} ist die Durchführung noch nicht festgestellt.` : "Stunden: die Durchführung ist bei allen festgestellt.";
}

/** La Prüfung de l'Einsatzleitung (state:elkontrolle, seulement sous fix:planspiel_herkunft_1222) ; sinon l'app ne la dit pas ici. */
function pruefung(P, s) {
  const l = istObj(P.herkunft) ? P.herkunft.kontrolle : undefined;
  if (l === undefined) return NH;
  const k = Array.isArray(l) ? l.find((x) => gleich(x, s)) : null;
  return !Array.isArray(l) ? NG : k ? uhr(k.am) : "noch nicht geprüft";
}

/** Les quatre dates des faits d'une Schicht : [{ name, zeilen: [{ name, text }] }] ; null si la clé est AUS ou si la Schicht n'est pas passée. */
export function vierDatenVon(q, s) {
  const P = istObj(q) && istObj(q.planStand1222) ? q.planStand1222 : null;
  if (!P || s.storniert || s.ausfall || !s.vorbei) return null;
  const D = istObj(P.daten) ? P.daten : {}, wirkung = tagText(s.datum);
  const fakt = (name, text4) => ({ name, zeilen: ["Wirkung", "Meldung", "Eingang bei Josan", "Letzte Prüfung"].map((n, i) => ({ name: n, text: text4[i] })) });
  const aus = [], ohne = (name, text) => aus.push({ name, zeilen: [{ name: "Stand", text }] });
  const d = Array.isArray(D.durch) ? D.durch.find((x) => gleich(x, s)) : null, l = Array.isArray(D.ln) ? D.ln.find((x) => gleich(x, s)) : null;
  if (!Array.isArray(D.durch)) ohne("Durchführung", NG);
  else if (d) aus.push(fakt("Durchführung", [wirkung, uhr(d.am), uhr(d.am), pruefung(P, s)]));   // le constat est écrit dans l'app : déclaré et reçu au même instant
  else ohne("Durchführung", "noch nicht festgestellt");
  if (D.lnGesperrt) return aus;   // sans l'écran LN : pas une ligne sur lui
  if (!Array.isArray(D.ln)) ohne("Leistungsnachweis", NG);
  else if (l) aus.push(fakt("Leistungsnachweis", [wirkung, NH, uhr(l.am), uhr(l.geprueft)]));
  else ohne("Leistungsnachweis", s.ln && s.ln.gedeckt ? "mit einem Nachweis für mehrere Tage belegt" : "kein eigener Eintrag für diesen Tag");
  return aus;
}

/** Le bâtiment « Einsatzleitung » (modèle `m` du contrat, `M` = einsatzWoche.js) : les mêmes états et dates sur ses Schichten. Sans la source : `m` lui-même. */
export function planStandDazu(m, M, q, mehr = null) {
  if (!m || !M || !istObj(q) || !istObj(q.planStand1222) || !Array.isArray(M.schichten)) return m;
  const montag = M.tage && M.tage[0] ? M.tage[0].datum : null;
  const je = new Map(M.schichten.map((s) => [s.id, { montag, bi: s.kasten, d: s.tag, datum: s.datum, vorbei: s.vergangen, storniert: s.storniert, ausfall: false, ln: null, je: s.netto == null ? null : s.netto, lnRoh: s.ln,
    personen: s.leute.map((l) => ({ bestaetigt: l.bestaetigt === true ? "bestaetigt" : l.bestaetigt === false ? "offen" : null, durch: l.durch === "ja" ? "durchgefuehrt" : l.durch === "nein" ? "nicht_durchgefuehrt" : l.durch === NG ? null : "offen" })) }]));
  const dazu = (F, i, satz) => F.map((x, k) => (k === i && satz ? { ...x, antwort: [...x.antwort, satz] } : x));
  return { ...m, objekte: m.objekte.map((o) => {
    const s = o.art === "schicht" ? je.get(o.id) : null;
    if (!s || s.storniert || !Array.isArray(o.fragen)) return o;
    const p = planStandVon(q, s), vier = vierDatenVon(q, s), her = stundenHerkunft(q, s, s.personen.every((x) => x.durch != null));
    return { ...o, fragen: dazu(dazu(o.fragen, 0, p && `Stand: ${p.text}`), 2, her && her.replace(/\.$/, "")), ...(vier ? { vierDaten: vier } : {}), ...(mehr ? mehr(q, s) : {}) };
  }) };
}
