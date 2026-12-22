// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM · M.1 — VOM ZIEL HER : « was müsste passieren, damit diese Schichten halten? » (concept V2 §8.1). PUR.
//  ① le moteur P1 cherche avec ce que la maison a : les gestes, dans l'ordre du temps, avec l'heure au plus tard ;
//  ② ce qu'il ne sauve pas : on ajoute une SUPPOSITION à la fois dans la copie (une personne de telle fonction, un véhicule, un
//     permis dans le team), jusqu'à ce que le but tienne ; puis on retire tout ce qui était superflu. Ce qui reste est nécessaire,
//     et le juge commun l'a accepté. Une supposition n'est jamais un fait : elle dit ce qu'il faut trouver.
//  Jamais proposé : passer outre un repos, 60 Std. par semaine, un titre ou une absence.
//
//  wasMuessteSein(welt, stoerung, { ziel: [engagementId], …opt de P1, maxZusatz = 6 }) →
//    opt en plus : personenMax, bettenMax (le plafond : combien de personnes de l'extérieur, combien de lits de plus ; null : aucun),
//                  bestaetigt: [engagementId] (les Schichten confirmées : jamais déplacées, seulement nommées comme assouplissement)
//    { schreibt: false, haelt (le but tient déjà), erreichbar: "schon"|"mit_uns"|"mit_zusatz"|"nicht", minuten: { ziel, offen, mitUns, mitZusatz },
//      schritte: [{ code: "KOMBINATION", engagementId, baustelle, segment, bis (minute|null), sicher, rolle, text }], option (P1, rang 1) | null,
//      fehlt:    [{ code: "PERSON"|"FAHRZEUG"|"FUEHRERSCHEIN", funktion?, engagementIds, rolle, text }],
//      nicht:    [{ engagementId, baustelle, gruende }],       même avec un ajout : passée, matériel, ou trop d'ajouts
//      entscheidenBis (minute : la première heure limite des gestes) | null,
//      grenzen: [{ code: "PERSONEN"|"BETTEN", erlaubt, noetig (nombre | null) }],   le plafond qui empêche le but
//      lockerung: [{ code: "PERSONEN"|"BETTEN"|"UMPLANEN", text, engagementId?, minuten }],   le plus petit assouplissement utile, un seul à la fois,
//                 rejoué ; `minuten` : ce qu'il sauve en plus
//      satz, nichtGelesen, suche }
// ============================================================
import { besteKombination } from "./kombination.js";
import { liste, netto } from "./weltStoerung.js";
import { stundenText } from "../../../../v2/kern/zeit.js";

const PRAEFIX = "\u0000zusatz:";
const TEXT = {
  PERSON: (x, fn) => `Eine weitere Person für ${fn(x.funktion)}, frei und ausgeruht${x.schein ? ", mit gültigem Führerschein" : ""}`,
  FAHRZEUG: () => "Ein weiteres freies Fahrzeug",
  FUEHRERSCHEIN: () => "Jemand im Team mit gültigem Führerschein",
};
const ROLLE = { PERSON: "teamleiter", FAHRZEUG: "fuhrpark", FUEHRERSCHEIN: "fuhrpark" };

/** Ajouter ce qu'il faut pour une Schicht : la MÊME personne (ou le même véhicule) sert d'abord encore une fois, si les heures le permettent ; le juge tranche. */
const RUHE = 660;
function dazu(zusatz, s, nummer) {
  const r = zusatz.map((x) => ({ ...x }));
  for (const x of s) {
    const pause = x.code === "PERSON" ? RUHE : 0;
    const y = x.code === "FUEHRERSCHEIN" ? null : r.find((z) => z.code === x.code && z.funktion === x.funktion && z.es.every((e) => e.segment.bis + pause <= x.es[0].segment.von || x.es[0].segment.bis + pause <= e.segment.von));
    if (y) { y.es = [...y.es, ...x.es]; if (x.schein) y.schein = true; } else r.push({ ...x, nr: nummer() });
  }
  return r;
}
/** Le monde avec les suppositions ; chacune ne vaut que pour SES Schichten (elle ne sauve rien d'autre en cachette). */
function mitZusatz(welt, zusatz) {
  const seg = (x) => x.es.map((e) => ({ von: e.segment.von, bis: e.segment.bis }));
  const personen = zusatz.filter((x) => x.code === "PERSON").map((x) => ({ typ: "person", id: `${PRAEFIX}${x.nr}`, verfuegbar: [], eigenschaften: { funktionen: { [x.funktion]: { gueltig: seg(x) } }, sperren: [], nein: [], unsicher: [] } }));
  const wagen = zusatz.filter((x) => x.code === "FAHRZEUG").map((x) => ({ typ: "fahrzeug", id: `${PRAEFIX}${x.nr}`, verfuegbar: seg(x), eigenschaften: { kennzeichen: "", status: "verfuegbar", sperre: null, sitze: 99 } }));
  return { ...welt, personal: { ...welt.personal, ressourcen: [...liste(welt.personal && welt.personal.ressourcen), ...personen] },
    fahrzeug: wagen.length && welt.fahrzeug ? { ...welt.fahrzeug, fahrzeuge: [...liste(welt.fahrzeug.fahrzeuge), ...wagen] } : welt.fahrzeug };
}

export function wasMuessteSein(welt = {}, stoerung = {}, opt = {}) {
  const { ziel = [], maxZusatz = 6, personenMax = null, bettenMax = null, bestaetigt = [], funktionText = (f) => f, ...rest } = opt;
  const E = new Map(liste(welt.engagements).map((e) => [e.engagementId, e])), will = new Set(liste(ziel).filter((id) => E.has(id)));
  const P = { ...rest, umfang: [...will], anzahl: 1, ...(Number.isInteger(bettenMax) ? { bettenMax } : {}) };
  const rechnen = (zusatz, mehr = {}) => {
    const fs = P.fuehrerscheine, teamSchein = zusatz.filter((x) => x.code === "FUEHRERSCHEIN");
    const { ohneSchein, ...extra } = mehr;
    const schein = (id) => (ohneSchein != null && id === `${PRAEFIX}${ohneSchein}` ? "ungueltig" : String(id).startsWith(PRAEFIX) || teamSchein.some((x) => x.personId === id) ? "gueltig" : typeof fs === "function" ? fs(id) : fs && fs[id]);
    return besteKombination(mitZusatz(welt, zusatz), stoerung, { ...P, ...extra, fuehrerscheine: schein });
  };
  const personenIn = (l) => l.filter((x) => x.code === "PERSON").length;
  // une Schicht hors du but, touchée par la même perturbation, garde sa priorité : elle n'est ni promise ni sacrifiée en silence
  const offenVon = (K) => K.betroffen.filter((b) => will.has(b.engagementId)).filter((b) => !(K.optionen[0] && K.optionen[0].wahl.some((w) => w.engagementId === b.engagementId && w.zustand !== "nicht_moeglich" && w.beginn === w.segment.von)));
  const minutenVon = (l) => l.reduce((n, b) => n + b.minuten, 0);
  const K0 = rechnen([]), betroffen = K0.betroffen.filter((b) => will.has(b.engagementId)), offen0 = offenVon(K0);
  const minutenZiel = [...will].reduce((n, id) => n + liste(E.get(id).posten).reduce((s, p) => s + (Number(p.anzahl) || 0), 0) * netto(E.get(id).segment), 0);

  // ---- ② les suppositions, Schicht par Schicht, la plus proche d'abord ------------------------------------------------
  let zusatz = [], K = K0, nr = 0, ueberPersonen = false; const nicht = [];
  const unrettbar = (id) => (K0.offen.find((o) => o.engagementId === id) || { gruende: [] }).gruende.filter((g) => ["VORBEI", "MATERIAL_FEHLT"].includes(g.code));
  for (const b of [...offen0].sort((x, y) => x.segment.von - y.segment.von)) {
    const id = b.engagementId, hart = unrettbar(id);
    if (!hart.length && Number.isInteger(P.jetzt) && b.segment.von <= P.jetzt) hart.push({ code: "LAEUFT", text: "Die Schicht läuft schon. Ein Ersatz rettet nur noch den Rest." });
    if (!offenVon(K).some((x) => x.engagementId === id)) continue;   // une supposition d'avant a suffi à libérer quelqu'un
    if (hart.length) { nicht.push({ engagementId: id, baustelle: b.baustelle, gruende: hart }); continue; }
    const e = E.get(id), team = [...new Set(liste(welt.personal && welt.personal.zuteilungen).filter((z) => z.engagementId === id).map((z) => z.ressourceId))];
    const ohneSchein = b.ursachen.some((x) => x.code === "FAHRER_OHNE_SCHEIN");   // la place ouverte est celle du conducteur
    const bau = [...b.offen.map((x) => ({ code: "PERSON", funktion: x.funktion, es: [e], ...(ohneSchein ? { schein: true } : {}) })), ...(e.fahrzeug ? [{ code: "FAHRZEUG", es: [e] }, ...(team[0] && !ohneSchein ? [{ code: "FUEHRERSCHEIN", es: [e], personId: team[0] }] : [])] : [])];
    // les plus petits ensembles d'abord (une même fonction demandée deux fois n'est essayée qu'une fois)
    const gesehen = new Set(); let treffer = null;
    const mengen = [];
    for (let m = 1; m < 1 << Math.min(bau.length, 8); m += 1) { const s = bau.filter((_, i) => m & (1 << i)), k = s.map((x) => `${x.code}${x.funktion || ""}`).sort().join(); if (!gesehen.has(k)) { gesehen.add(k); mengen.push(s); } }
    mengen.sort((x, y) => x.length - y.length);
    const vorher = new Set(offenVon(K).map((x) => x.engagementId));
    for (const s of mengen) {
      const nummer = () => (nr += 1), wieder = dazu(zusatz, s, nummer), einzeln = [...zusatz, ...s.map((x) => ({ ...x, nr: nummer() }))];
      for (const neu of wieder.length < einzeln.length ? [wieder, einzeln] : [einzeln]) {
        if (neu.length > maxZusatz) continue;
        if (personenMax != null && personenIn(neu) > personenMax) { ueberPersonen = true; continue; }
        const R = rechnen(neu), o = offenVon(R).map((x) => x.engagementId);
        if (!o.includes(id) && o.every((x) => vorher.has(x))) { treffer = { neu, R }; break; }
      }
      if (treffer) break;
    }
    if (treffer) { zusatz = treffer.neu; K = treffer.R; } else nicht.push({ engagementId: id, baustelle: b.baustelle, gruende: (K0.offen.find((o) => o.engagementId === id) || {}).gruende || [{ code: "ZU_VIEL", text: "Es fehlt zu viel auf einmal" }] });
  }
  // ---- retirer le superflu : chaque supposition gardée est nécessaire ---------------------------------------------------
  for (const x of [...zusatz]) {
    const ohne = zusatz.filter((y) => y !== x), R = rechnen(ohne);
    if (offenVon(R).length <= offenVon(K).length) { zusatz = ohne; K = R; }
  }

  // le moteur suppose le permis de la personne ajoutée : s'il est nécessaire, il fait partie de ce qu'il faut trouver, et c'est dit
  for (const x of zusatz) if (x.code === "PERSON" && !x.schein && offenVon(rechnen(zusatz, { ohneSchein: x.nr })).length > offenVon(K).length) x.schein = true;

  const option = K0.optionen[0] || null, mitUns = minutenVon(betroffen) - minutenVon(offen0), offenEnde = minutenVon(offenVon(K));
  const schritte = (option ? option.wahl : []).filter((w) => (will.has(w.engagementId) || w.umgeplant) && w.zustand !== "nicht_moeglich").map((w) => {
    const neu = w.besetzung.filter((x) => x.neu), weg = Math.max(0, ...neu.map((x) => (x.fahrt && x.fahrt.minuten) || 0)), fz = w.fahrzeug && ["uebergabe", "neu"].includes(w.fahrzeug.art);
    const t = [neu.length ? `${w.umgeplant ? "Umplanen, noch nicht bestätigt: neu" : "Ersatz"} einteilen (${neu.map((x) => funktionText(x.funktion)).join(", ")})` : "", fz ? w.fahrzeug.text : "", neu.some((x) => x.unterkunft && ["frei", "suchen"].includes(x.unterkunft.art)) ? "Bett klären" : ""].filter(Boolean);
    return t.length ? { code: "KOMBINATION", engagementId: w.engagementId, baustelle: w.baustelle, segment: { ...w.segment }, bis: Math.max(Number.isInteger(P.jetzt) ? P.jetzt : -Infinity, w.segment.von - weg), sicher: w.zustand === "bereit", rolle: "einsatzleiter", text: t.join("; ") } : null;
  }).filter(Boolean).sort((a, b) => a.bis - b.bis);
  const gruppen = new Map();
  for (const x of zusatz) { const k = `${x.code}|${x.funktion || ""}|${x.schein ? 1 : 0}`; const g = gruppen.get(k) || { code: x.code, ...(x.funktion ? { funktion: x.funktion } : {}), anzahl: 0, engagementIds: [], rolle: ROLLE[x.code], text: TEXT[x.code](x, funktionText) }; g.anzahl += 1; for (const e of x.es) if (!g.engagementIds.includes(e.engagementId)) g.engagementIds.push(e.engagementId); gruppen.set(k, g); }
  const fehlt = [...gruppen.values()], haelt = !betroffen.length;
  const erreichbar = haelt ? "schon" : !offen0.length ? "mit_uns" : nicht.length || offenEnde ? "nicht" : "mit_zusatz";
  // ---- ce qu'il faudrait assouplir : une seule chose à la fois, la plus petite, rejouée avec le même moteur ------------------
  const grenzen = [], lockerung = [], offenMin = minutenVon(offen0);
  if (offen0.length) {
    if (P.bettenMax != null) {
      const R = rechnen([], { bettenMax: null }), rest = minutenVon(offenVon(R)), n = R.optionen[0] ? R.optionen[0].kosten.bettSuchen : 0;
      if (rest < offenMin) {
        let m = n, minuten = offenMin - rest;                         // le plus petit plafond qui sauve déjà autant
        for (let v = P.bettenMax + 1; v < n; v += 1) { const x = minutenVon(offenVon(rechnen([], { bettenMax: v }))); if (x <= rest) { m = v; break; } }
        grenzen.push({ code: "BETTEN", erlaubt: P.bettenMax, noetig: m });
        lockerung.push({ code: "BETTEN", minuten, text: `${m} statt ${P.bettenMax} zusätzliche ${m === 1 ? "Bettnacht" : "Bettnächte"} erlauben` });
      }
    }
    if (ueberPersonen) {
      const R = wasMuessteSein(welt, stoerung, { ...opt, personenMax: null, bestaetigt: [], bettenMax: null }), n = R.fehlt.filter((x) => x.code === "PERSON").reduce((k, x) => k + x.anzahl, 0), gewinn = R.minuten.mitZusatz + R.minuten.mitUns - (minutenVon(betroffen) - offenEnde);
      if (n > personenMax && gewinn > 0) { grenzen.push({ code: "PERSONEN", erlaubt: personenMax, noetig: n }); lockerung.push({ code: "PERSONEN", minuten: gewinn, text: `${n} statt ${personenMax} ${n === 1 ? "Person" : "Personen"} von außen erlauben` }); }
    }
    // une Schicht confirmée, seule, qui libérerait quelqu'un : nommée, jamais déplacée ici
    const best = liste(bestaetigt).map((id) => E.get(id)).filter((e) => e && !will.has(e.engagementId) && offen0.some((b) => e.segment.von < b.segment.bis + 660 && b.segment.von < e.segment.bis + 660)).slice(0, 40)
      .map((e) => ({ e, gewinn: offenMin - minutenVon(offenVon(rechnen([], { beweglich: [...liste(rest.beweglich), e.engagementId], nebenwirkungen: false }))) })).filter((x) => x.gewinn > 0)
      .sort((a, b) => b.gewinn - a.gewinn || a.e.segment.von - b.e.segment.von);
    if (best[0]) lockerung.push({ code: "UMPLANEN", engagementId: best[0].e.engagementId, baustelle: best[0].e.baustelle || "", segment: { ...best[0].e.segment }, minuten: best[0].gewinn, text: "Eine bestätigte Schicht umplanen; ihre Personen müssen neu zusagen" });
    lockerung.sort((a, b) => b.minuten - a.minuten);
  }
  const minuten = { ziel: minutenZiel, offen: minutenVon(betroffen), mitUns, mitZusatz: minutenVon(betroffen) - offenEnde - mitUns };
  const satz = { schon: "Das Ziel hält schon mit dem heutigen Plan.", mit_uns: `Mit den eigenen Leuten und Fahrzeugen erreichbar: ${stundenText(mitUns)} werden frei.`,
    mit_zusatz: `Allein nicht erreichbar. Es fehlt: ${fehlt.map((x) => `${x.anzahl > 1 ? `${x.anzahl} × ` : ""}${x.text}`).join("; ")}.`,
    nicht: `Nicht ganz erreichbar: ${stundenText(offenEnde)} bleiben auch mit Verstärkung offen.` }[erreichbar];
  return { schreibt: false, haelt, erreichbar, minuten, schritte, entscheidenBis: schritte.length ? schritte[0].bis : null, option, fehlt, nicht, grenzen, lockerung, satz, nichtGelesen: K0.nichtGelesen, suche: { vollstaendig: K0.suche.vollstaendig && K.suche.vollstaendig, knoten: K0.suche.knoten, grenze: K0.suche.grenze } };
}
