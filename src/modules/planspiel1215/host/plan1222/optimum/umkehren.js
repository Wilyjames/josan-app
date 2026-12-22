// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM · M.1 — VOM ZIEL HER : « was müsste passieren, damit diese Schichten halten? » (concept V2 §8.1). PUR.
//  ① le moteur P1 cherche avec ce que la maison a : les gestes, dans l'ordre du temps, avec l'heure au plus tard ;
//  ② ce qu'il ne sauve pas : on ajoute une SUPPOSITION à la fois dans la copie (une personne de telle fonction, un véhicule, un
//     permis dans le team), jusqu'à ce que le but tienne ; puis on retire tout ce qui était superflu. Ce qui reste est nécessaire,
//     et le juge commun l'a accepté. Une supposition n'est jamais un fait : elle dit ce qu'il faut trouver.
//  Jamais proposé : passer outre un repos, 60 Std. par semaine, un titre ou une absence.
//
//  wasMuessteSein(welt, stoerung, { ziel: [engagementId], …opt de P1, maxZusatz = 6 }) →
//    { schreibt: false, haelt (le but tient déjà), erreichbar: "schon"|"mit_uns"|"mit_zusatz"|"nicht", minuten: { ziel, offen, mitUns, mitZusatz },
//      schritte: [{ code: "KOMBINATION", engagementId, baustelle, segment, bis (minute|null), sicher, rolle, text }], option (P1, rang 1) | null,
//      fehlt:    [{ code: "PERSON"|"FAHRZEUG"|"FUEHRERSCHEIN", funktion?, engagementIds, rolle, text }],
//      nicht:    [{ engagementId, baustelle, gruende }],       même avec un ajout : passée, matériel, ou trop d'ajouts
//      satz, nichtGelesen, suche }
// ============================================================
import { besteKombination } from "./kombination.js";
import { liste } from "./weltStoerung.js";
import { stundenText } from "../../../../v2/kern/zeit.js";

const PRAEFIX = "\u0000zusatz:";
const TEXT = {
  PERSON: (x, fn) => `Eine weitere Person für ${fn(x.funktion)}, frei und ausgeruht`,
  FAHRZEUG: () => "Ein weiteres freies Fahrzeug",
  FUEHRERSCHEIN: () => "Jemand im Team mit gültigem Führerschein",
};
const ROLLE = { PERSON: "teamleiter", FAHRZEUG: "fuhrpark", FUEHRERSCHEIN: "fuhrpark" };

/** Le monde avec les suppositions ; chacune ne vaut que pour SA Schicht (elle ne sauve rien d'autre en cachette). */
function mitZusatz(welt, zusatz) {
  const seg = (x) => ({ von: x.e.segment.von, bis: x.e.segment.bis });
  const personen = zusatz.filter((x) => x.code === "PERSON").map((x) => ({ typ: "person", id: `${PRAEFIX}${x.nr}`, verfuegbar: [], eigenschaften: { funktionen: { [x.funktion]: { gueltig: [seg(x)] } }, sperren: [], nein: [], unsicher: [] } }));
  const wagen = zusatz.filter((x) => x.code === "FAHRZEUG").map((x) => ({ typ: "fahrzeug", id: `${PRAEFIX}${x.nr}`, verfuegbar: [seg(x)], eigenschaften: { kennzeichen: "", status: "verfuegbar", sperre: null, sitze: 99 } }));
  return { ...welt, personal: { ...welt.personal, ressourcen: [...liste(welt.personal && welt.personal.ressourcen), ...personen] },
    fahrzeug: wagen.length && welt.fahrzeug ? { ...welt.fahrzeug, fahrzeuge: [...liste(welt.fahrzeug.fahrzeuge), ...wagen] } : welt.fahrzeug };
}

export function wasMuessteSein(welt = {}, stoerung = {}, opt = {}) {
  const { ziel = [], maxZusatz = 6, funktionText = (f) => f, ...rest } = opt;
  const E = new Map(liste(welt.engagements).map((e) => [e.engagementId, e])), will = new Set(liste(ziel).filter((id) => E.has(id)));
  const P = { ...rest, umfang: [...will], anzahl: 1 };
  const rechnen = (zusatz) => {
    const fs = P.fuehrerscheine, teamSchein = zusatz.filter((x) => x.code === "FUEHRERSCHEIN");
    const schein = (id) => (String(id).startsWith(PRAEFIX) || teamSchein.some((x) => x.personId === id) ? "gueltig" : typeof fs === "function" ? fs(id) : fs && fs[id]);
    return besteKombination(mitZusatz(welt, zusatz), stoerung, { ...P, fuehrerscheine: schein });
  };
  // une Schicht hors du but, touchée par la même perturbation, garde sa priorité : elle n'est ni promise ni sacrifiée en silence
  const offenVon = (K) => K.betroffen.filter((b) => will.has(b.engagementId)).filter((b) => !(K.optionen[0] && K.optionen[0].wahl.some((w) => w.engagementId === b.engagementId && w.zustand !== "nicht_moeglich" && w.beginn === w.segment.von)));
  const minutenVon = (l) => l.reduce((n, b) => n + b.minuten, 0);
  const K0 = rechnen([]), betroffen = K0.betroffen.filter((b) => will.has(b.engagementId)), offen0 = offenVon(K0);
  const minutenZiel = [...will].reduce((n, id) => n + liste(E.get(id).posten).reduce((s, p) => s + (Number(p.anzahl) || 0), 0) * (E.get(id).segment.bis - E.get(id).segment.von), 0);

  // ---- ② les suppositions, Schicht par Schicht, la plus proche d'abord ------------------------------------------------
  let zusatz = [], K = K0, nr = 0; const nicht = [];
  const unrettbar = (id) => (K0.offen.find((o) => o.engagementId === id) || { gruende: [] }).gruende.filter((g) => ["VORBEI", "MATERIAL_FEHLT"].includes(g.code));
  for (const b of [...offen0].sort((x, y) => x.segment.von - y.segment.von)) {
    const id = b.engagementId, hart = unrettbar(id);
    if (!hart.length && Number.isInteger(P.jetzt) && b.segment.von <= P.jetzt) hart.push({ code: "LAEUFT", text: "Die Schicht läuft schon. Ein Ersatz rettet nur noch den Rest." });
    if (!offenVon(K).some((x) => x.engagementId === id)) continue;   // une supposition d'avant a suffi à libérer quelqu'un
    if (hart.length) { nicht.push({ engagementId: id, baustelle: b.baustelle, gruende: hart }); continue; }
    const e = E.get(id), team = [...new Set(liste(welt.personal && welt.personal.zuteilungen).filter((z) => z.engagementId === id).map((z) => z.ressourceId))];
    const bau = [...b.offen.map((x) => ({ code: "PERSON", funktion: x.funktion, e })), ...(e.fahrzeug ? [{ code: "FAHRZEUG", e }, ...(team[0] ? [{ code: "FUEHRERSCHEIN", e, personId: team[0] }] : [])] : [])];
    // les plus petits ensembles d'abord (une même fonction demandée deux fois n'est essayée qu'une fois)
    const gesehen = new Set(); let treffer = null;
    const mengen = [];
    for (let m = 1; m < 1 << Math.min(bau.length, 8); m += 1) { const s = bau.filter((_, i) => m & (1 << i)), k = s.map((x) => `${x.code}${x.funktion || ""}`).sort().join(); if (!gesehen.has(k)) { gesehen.add(k); mengen.push(s); } }
    mengen.sort((x, y) => x.length - y.length);
    const vorher = new Set(offenVon(K).map((x) => x.engagementId));
    for (const s of mengen) {
      if (zusatz.length + s.length > maxZusatz) break;
      const neu = [...zusatz, ...s.map((x) => ({ ...x, nr: (nr += 1) }))], R = rechnen(neu), o = offenVon(R).map((x) => x.engagementId);
      if (!o.includes(id) && o.every((x) => vorher.has(x))) { treffer = { neu, R }; break; }
    }
    if (treffer) { zusatz = treffer.neu; K = treffer.R; } else nicht.push({ engagementId: id, baustelle: b.baustelle, gruende: (K0.offen.find((o) => o.engagementId === id) || {}).gruende || [{ code: "ZU_VIEL", text: "Es fehlt zu viel auf einmal" }] });
  }
  // ---- retirer le superflu : chaque supposition gardée est nécessaire ---------------------------------------------------
  for (const x of [...zusatz]) {
    const ohne = zusatz.filter((y) => y !== x), R = rechnen(ohne);
    if (offenVon(R).length <= offenVon(K).length) { zusatz = ohne; K = R; }
  }

  const option = K0.optionen[0] || null, mitUns = minutenVon(betroffen) - minutenVon(offen0), offenEnde = minutenVon(offenVon(K));
  const schritte = (option ? option.wahl : []).filter((w) => will.has(w.engagementId) && w.zustand !== "nicht_moeglich").map((w) => {
    const neu = w.besetzung.filter((x) => x.neu), weg = Math.max(0, ...neu.map((x) => (x.fahrt && x.fahrt.minuten) || 0)), fz = w.fahrzeug && ["uebergabe", "neu"].includes(w.fahrzeug.art);
    const t = [neu.length ? `Ersatz einteilen (${neu.map((x) => funktionText(x.funktion)).join(", ")})` : "", fz ? w.fahrzeug.text : "", neu.some((x) => x.unterkunft && ["frei", "suchen"].includes(x.unterkunft.art)) ? "Bett klären" : ""].filter(Boolean);
    return t.length ? { code: "KOMBINATION", engagementId: w.engagementId, baustelle: w.baustelle, segment: { ...w.segment }, bis: Math.max(Number.isInteger(P.jetzt) ? P.jetzt : -Infinity, w.segment.von - weg), sicher: w.zustand === "bereit", rolle: "einsatzleiter", text: t.join("; ") } : null;
  }).filter(Boolean).sort((a, b) => a.bis - b.bis);
  const gruppen = new Map();
  for (const x of zusatz) { const k = `${x.code}|${x.funktion || ""}`; const g = gruppen.get(k) || { code: x.code, ...(x.funktion ? { funktion: x.funktion } : {}), anzahl: 0, engagementIds: [], rolle: ROLLE[x.code], text: TEXT[x.code](x, funktionText) }; g.anzahl += 1; if (!g.engagementIds.includes(x.e.engagementId)) g.engagementIds.push(x.e.engagementId); gruppen.set(k, g); }
  const fehlt = [...gruppen.values()], haelt = !betroffen.length;
  const erreichbar = haelt ? "schon" : !offen0.length ? "mit_uns" : nicht.length || offenEnde ? "nicht" : "mit_zusatz";
  const minuten = { ziel: minutenZiel, offen: minutenVon(betroffen), mitUns, mitZusatz: minutenVon(betroffen) - offenEnde - mitUns };
  const satz = { schon: "Das Ziel hält schon mit dem heutigen Plan.", mit_uns: `Mit den eigenen Leuten und Fahrzeugen erreichbar: ${stundenText(mitUns)} werden frei.`,
    mit_zusatz: `Allein nicht erreichbar. Es fehlt: ${fehlt.map((x) => `${x.anzahl > 1 ? `${x.anzahl} × ` : ""}${x.text}`).join("; ")}.`,
    nicht: `Nicht ganz erreichbar: ${stundenText(offenEnde)} bleiben auch mit Verstärkung offen.` }[erreichbar];
  return { schreibt: false, haelt, erreichbar, minuten, schritte, option, fehlt, nicht, satz, nichtGelesen: K0.nichtGelesen, suche: { vollstaendig: K0.suche.vollstaendig && K.suche.vollstaendig } };
}
