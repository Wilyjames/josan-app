// ============================================================
//  Z1 · F5b (13.12.2026) — FAHRGEMEINSCHAFT (concept ch. 6, Terrain : « Kann nicht mitfahren recompose le groupe et
//  prévient les autres » ; Ressourcen : « Groupes recalculés à chaque changement de plan, meilleur compromis de
//  kilomètres »). Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  UNE AUTORITÉ : les règles de la Fahrgemeinschaft (fahrgemeinschaft/logic.js) — `fgPlanGeaendert` (qui n'est plus au
//  plan ce jour), `planEintraegeAm` (le plan d'un jour), les propositions déjà calculées (km de référence, km du groupe,
//  économie). Le Zwilling regarde les 14 jours qui viennent, chaque groupe confirmé :
//   · « kann nicht mitfahren » (fg.absagen) ou personne sortie du plan → le groupe est à recomposer ; les AUTRES membres
//     sont nommés (ceux à prévenir) ;
//   · la proposition du même jour et du même chantier qui reprend le groupe → son conducteur et ses km économisés ;
//   · les propositions ouvertes (pas encore confirmées) → le meilleur compromis de km, en tête.
//  Aucun montant (les km seulement), aucune donnée de santé (le motif d'une absence n'est pas lu).
// ============================================================
import { fahrgemeinschaftInfo } from "./ressourcenInfo1223.js";   // ressourcen:info_1223 (AUS : le Befund tel quel)
import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js"; import { amTagDatum, fahrzeugEinsatzFehler, fgPlanGeaendert, planEintraegeAm } from "../../fahrgemeinschaft/logic.js"; import { schalterAn } from "../../../lib/schalterKarte.js"; const ohneIdAn = () => { try { return schalterAn("fix:namen_ohne_id_1219") === true; } catch { return false; } };   // E2 fix:namen_ohne_id_1219
import { handAlsFg } from "../../fahrgemeinschaft/handfahrten1223.js";

const HORIZONT = 14;
const plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const norm = (s) => String(s || "").trim().toLowerCase();
const nameVon = (p) => (p && (p.name || p.maId)) || ""; const nameZeigen = (p) => (ohneIdAn() && p && !p.name && p.maId ? "eine Person" : nameVon(p));   // E2 : l'appariement garde nameVon, l'affichage jamais une maId (clé AN)
const km = (n) => `${Math.round(+n || 0)} km`;

const NIEMAND = /^(storniert|ausfallschicht)/i;
/** Les Baustellen des prochains jours : 2 personnes ou plus, et aucune Fahrgemeinschaft confirmée ce jour-là. Une ligne par Baustelle. */
export function baustellenOhneFahrt({ weeks = [], fahrgemeinschaften = [], planAm = null, heute = "", tage = HORIZONT } = {}) {
  const plan = planAm || ((t) => planEintraegeAm(weeks, t));
  const hat = new Set((Array.isArray(fahrgemeinschaften) ? fahrgemeinschaften : []).filter((f) => f && ["Bestätigt", "Beendet", "Problem", "Änderung erforderlich"].includes(f.status)).map((f) => `${f.datum}|${norm(f.baustelle)}`));
  const je = new Map();
  for (let i = 0; i < tage; i++) {
    const t = plus(heute, i), bst = new Map();
    for (const e of plan(t) || []) if (e.baustelle && !NIEMAND.test(e.status)) { const k = norm(e.baustelle); if (!bst.has(k)) bst.set(k, { name: e.baustelle, leute: new Set() }); bst.get(k).leute.add(norm(e.maId || e.name)); }
    for (const [k, b] of bst) {
      if (b.leute.size < 2 || hat.has(`${t}|${k}`)) continue;
      if (!je.has(k)) je.set(k, { baustelle: b.name, tage: [], personen: 0 });
      const o = je.get(k); o.tage.push(t); o.personen = Math.max(o.personen, b.leute.size);
    }
  }
  return [...je.values()].sort((a, b) => a.tage[0].localeCompare(b.tage[0]) || b.personen - a.personen);
}

/** Le Befund. `weeks` : le plan ; `fahrgemeinschaften` : les groupes confirmés ; `vorschlaege` : les propositions. */
export function fahrgemeinschaftBefund({ weeks = [], fahrgemeinschaften = [], vorschlaege = [], heute = "", zuVorschlaegen = null, probleme = null, zuSeg = null, fahrzeuge = undefined, handfahrten = null } = {}) {
  const bis = plus(heute, HORIZONT - 1);
  const imFenster = (t) => t && t >= heute && t <= bis;
  const planJe = new Map();
  const planAm = (t) => { if (!planJe.has(t)) planJe.set(t, planEintraegeAm(weeks, t)); return planJe.get(t); };
  const zeilen = [];
  let neu = 0, problem = 0, ohneFzUrteil = 0;   // A4 23.12 : un groupe au statut « Problem » n'est jamais « passt zum Plan »
  const benutzt = new Set();
  for (const fg of (Array.isArray(fahrgemeinschaften) ? fahrgemeinschaften : []).filter((f) => f && imFenster(f.datum) && ["Bestätigt", "Problem"].includes(f.status))) {
    const raus = new Map();
    for (const [wer, a] of Object.entries(fg.absagen || {})) raus.set(norm((a && a.name) || wer), { name: (a && a.name) || (ohneIdAn() ? "eine Person" : wer), warum: "kann nicht mitfahren" });
    const eintraege = planAm(fg.datum);
    if (eintraege) for (const p of fgPlanGeaendert(fg, { eintraege })) {
      const n = (/^Fahrer (.+?) ist nicht mehr/.exec(p.text) || /^(.+?) ist nicht mehr eingeplant/.exec(p.text) || [])[1] || "";
      if (n && !raus.has(norm(n))) raus.set(norm(n), { name: ohneIdAn() && [fg.fahrer, ...(fg.mitfahrer || [])].some((x) => x && !x.name && x.maId === n) ? "eine Person" : n, warum: "nicht mehr eingeplant", fahrer: p.typ === "fahrer_ausgefallen" });
    }
    if (!raus.size) {
      if (fg.status !== "Problem") {
        // A4 23.12 : « Alle … passen » pendant que la voiture d'aujourd'hui n'a plus de TÜV. Le contrôle du serveur ne passe que chez qui écrit ; la règle est la même (fgAktualitaet).
        if (fahrzeuge === undefined || !fg.fahrzeugId || fg.fahrzeugId === "privat") continue;
        if (!Array.isArray(fahrzeuge) || !fahrzeuge.length) { ohneFzUrteil++; continue; }
        const fz = fahrzeuge.find((x) => x && x.id === fg.fahrzeugId);
        const sperre = fz ? fahrzeugEinsatzFehler(fz, { sperre: fahrzeugNutzungssperre(fz, amTagDatum(fg.datum) || new Date()) }) : "Fahrzeug existiert nicht mehr im Fuhrpark";
        if (!sperre) continue;
        problem++;
        zeilen.push({ key: fg.id || `${fg.datum}|${fg.baustelle}`, tag: kurz(fg.datum), klein: "Fahrzeug gesperrt", wer: fg.baustelle || "Fahrgemeinschaft", was: `Fahrer ${nameZeigen(fg.fahrer) || "—"}`,
          grund: sperre, warum: [`Fahrzeug ${(fz && fz.kennzeichen) || "unbekannt"}. Ein anderes Fahrzeug nehmen oder die Gruppe neu zusammensetzen.`], ton: "rot", rang: 0 });
        continue;
      }
      problem++;
      zeilen.push({ key: fg.id || `${fg.datum}|${fg.baustelle}`, tag: kurz(fg.datum), klein: "Problem offen", wer: fg.baustelle || "Fahrgemeinschaft", was: `Fahrer ${nameZeigen(fg.fahrer) || "—"}`,
        grund: "Problem gemeldet, noch nicht geklärt", warum: ["Der Grund steht unter „Probleme“. Danach die Fahrgemeinschaft wieder aktivieren oder beenden."], ton: "orange", rang: 1 });
      continue;
    }
    neu++;
    const alle = [fg.fahrer, ...(fg.mitfahrer || [])].filter(Boolean);
    const bleiben = alle.filter((p) => !raus.has(norm(nameVon(p))));
    const fahrerRaus = fg.fahrer && raus.has(norm(nameVon(fg.fahrer)));
    const v = fahrerRaus ? (Array.isArray(vorschlaege) ? vorschlaege : []).find((x) => x && !benutzt.has(x) && x.datum === fg.datum && norm(x.baustelle) === norm(fg.baustelle) && x.fahrer && !raus.has(norm(nameVon(x.fahrer)))) : null;
    if (v) benutzt.add(v);
    const wer = [...raus.values()].map((r) => `${r.name} ${r.warum}`).join(" · ");
    zeilen.push({
      key: fg.id || `${fg.datum}|${fg.baustelle}`, tag: kurz(fg.datum), klein: fahrerRaus ? "Fahrer fällt aus" : "Gruppe neu",
      wer: fg.baustelle || "Fahrgemeinschaft", was: `Fahrer ${nameZeigen(fg.fahrer) || "—"}`,
      grund: v ? `${wer} → neu: Fahrer ${nameZeigen(v.fahrer)}${v.kmErsparnis ? `, spart ${km(v.kmErsparnis)}` : ""}` : fahrerRaus ? `${wer} → Gruppe neu zusammensetzen` : `${wer} → Platz frei, Fahrer ${nameZeigen(fg.fahrer)} bleibt`,
      warum: [bleiben.length ? `Zu informieren: ${bleiben.map(nameZeigen).join(", ")}` : "Niemand bleibt in der Gruppe.", v ? `Vorschlag aus dem aktuellen Plan: ${1 + (v.mitfahrer || []).length} Personen` : fahrerRaus ? "Kein Vorschlag mit verfügbarem Fahrer für diesen Tag." : "Der freie Platz kann neu vergeben werden."],
      ton: fahrerRaus ? "rot" : "orange", rang: fahrerRaus ? 0 : 1,
    });
  }
  const offen = (Array.isArray(vorschlaege) ? vorschlaege : []).filter((v) => v && imFenster(v.datum) && (+v.kmErsparnis || 0) > 0 && !(v.status && v.status !== "offen"));
  const kmSumme = offen.reduce((s, v) => s + (+v.kmErsparnis || 0), 0);
  for (const v of [...offen].sort((a, b) => (+b.kmErsparnis || 0) - (+a.kmErsparnis || 0)).slice(0, 3)) {
    zeilen.push({
      key: `v|${v.datum}|${v.baustelle}|${nameVon(v.fahrer)}`, tag: kurz(v.datum), klein: "bester Kompromiss",
      wer: v.baustelle || "Baustelle", was: `Fahrer ${nameZeigen(v.fahrer)} + ${(v.mitfahrer || []).length}`,
      grund: `spart ${km(v.kmErsparnis)} gegenüber Einzelfahrten`, warum: [`${km(v.kmReferenz)} einzeln, ${km(v.kmFahrgemeinschaft)} gemeinsam`], ton: "info", rang: 2,
    });
  }
  // 23.12.2026 — « ruhig » alors qu'une équipe n'avait aucune Fahrt : chaque Baustelle avec 2 personnes ou plus un jour
  // sans Fahrgemeinschaft est nommée, une ligne par Baustelle. Un simple hinweis (info), jamais avant un groupe à refaire.
  // Z5 23.12 : une Fahrt saisie au bureau (« Neue Fahrt ») est une Fahrt ; le même écran la montrait et disait « ohne Fahrt ».
  const gesetzt = (Array.isArray(handfahrten) ? handfahrten : []).filter((f) => f && f.id && !f.geloescht).map(handAlsFg);
  const ohne = baustellenOhneFahrt({ weeks, fahrgemeinschaften: gesetzt.length ? [...(Array.isArray(fahrgemeinschaften) ? fahrgemeinschaften : []), ...gesetzt] : fahrgemeinschaften, planAm, heute, tage: HORIZONT });
  for (const o of ohne.slice(0, 5)) zeilen.push({
    key: `ohne|${o.baustelle}`, tag: kurz(o.tage[0]), klein: "ohne Fahrt", wer: o.baustelle, was: `${o.tage.length} ${o.tage.length === 1 ? "Tag" : "Tage"}, bis zu ${o.personen} Personen`,
    grund: "Noch keine Fahrgemeinschaft bestätigt", warum: [`Betroffen: ${o.tage.map(kurz).join(", ")}`], ton: "info", rang: 3 });
  zeilen.sort((a, b) => a.rang - b.rang);
  return fahrgemeinschaftInfo({
    titel: neu ? `${neu} ${neu === 1 ? "Fahrgemeinschaft muss" : "Fahrgemeinschaften müssen"} neu zusammengesetzt werden` : problem ? `${problem} ${problem === 1 ? "Fahrgemeinschaft hat ein offenes Problem" : "Fahrgemeinschaften haben ein offenes Problem"}` : offen.length ? `${km(kmSumme)} sparbar mit ${offen.length} ${offen.length === 1 ? "offenen Vorschlag" : "offenen Vorschlägen"}` : "Alle Fahrgemeinschaften passen zum Plan",
    ruhig: !zeilen.length,
    ruhigText: ohneFzUrteil ? `Alle Fahrgemeinschaften der nächsten 14 Tage passen zum aktuellen Plan — ${ohneFzUrteil} mit Firmenfahrzeug: TÜV hier nicht geprüft` : "Alle Fahrgemeinschaften der nächsten 14 Tage passen zum aktuellen Plan",
    ...(ohneFzUrteil ? { ruhigOffen: true } : {}),
    sub: "Bei jeder Planänderung und jeder Absage neu gerechnet; die übrigen Mitfahrer werden genannt, der neue Vorschlag nimmt den besten Kompromiss der Kilometer.",
    zahlen: [
      { n: neu, text: "Gruppen neu bilden", ton: neu ? "orange" : "ok" },
      { n: offen.length, text: "offene Vorschläge", ton: "info" },
      { n: Math.round(kmSumme), text: "km sparbar", ton: "info" },
    ],
    zeilen,
    listeLabel: "Fahrgemeinschaften nach Dringlichkeit",
    aktion: zeilen.length && typeof zuVorschlaegen === "function" ? { text: "Zu den Vorschlägen", anker: "zwilling.fg-vorschlaege", los: zuVorschlaegen } : null,
    ...(ohne.length && zeilen.length === Math.min(5, ohne.length) ? { titel: `${ohne.length} ${ohne.length === 1 ? "Baustelle hat" : "Baustellen haben"} Tage ohne Fahrgemeinschaft` } : {}),   // nur wenn nichts Dringenderes da ist
  }, { fahrgemeinschaften, probleme, vorschlaege, heute, bis, zuSeg });
}
