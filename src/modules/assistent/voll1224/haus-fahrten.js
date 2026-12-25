// JOSAN HANDELN 12 (24.12.2026) — Fahrgemeinschaft : les autos d'un jour, les trajets d'une semaine, les trajets qui ne collent plus au plan. Clé `josan:zwilling_eins_1223`.
// Le calcul est celui de l'écran (`fgAnalyse`, `fgAktualitaet`) ; les écritures passent par ses portes. Au oui, Josan relit le plan et les magasins et
// refait le calcul : un autre résultat que sur la carte, et rien ne s'écrit. Les adresses privées ne sont ni sur la carte ni dans l'ordre.
import { urteil, ANTWORT_FEHLT } from "../../../lib/assistent/antwortFehlt.js"; import { spurJetzt } from "../../../lib/antwortSpur.js";
import { anzeigeTag, berlinTag, berlinTagPlus, dayDate } from "../../../lib/dates.js";
import { weekEinsaetze } from "../../../lib/woche.js"; import { gleicherName, slug } from "../../../lib/format.js";
import { txt, klein, nein, RUECKNAHME, stand, maVon, sdVon, periodeLesen, orteImSatz } from "../handelnBueroHilfe.js";
import { kurz, spanne, profil, leuteIm, fremdesWort } from "./haus-hilfe.js";

export const FG_TUER = Object.freeze({ PLANEN: "fahrtenPlanen", ANPASSEN: "fahrtenAnpassen" });
const NICHT = "Der Plan, die Fahrzeuge oder die Fahrgemeinschaften sind nicht gelesen. Es wird nichts geändert."; const GRUND = "Dem Plan angepasst"; const MAX_AUTOS = 20;
const tagVon = (x) => txt(x && x.datum).slice(0, 10); const person = (p) => txt(p && p.name) || "ohne Namen"; const slugOrt = (s) => slug(txt(s));
const gleich = (a, b) => !!a && !!b && (txt(a.maId) && txt(b.maId) ? txt(a.maId) === txt(b.maId) : gleicherName(a.name, b.name));
const leute = (f) => [f && f.fahrer, ...((f && f.mitfahrer) || [])].filter(Boolean); const wer1 = (p) => txt(p && p.maId) || klein(p && p.name);

// ---- ce qui se lit -------------------------------------------------------------------
/** Les magasins du calcul, d'un coup. `null` : une lecture est tombée (jamais « aucune »). */
async function fahrtWelt() {
  const [{ fuhrparkRepository }, { leseFehlerFuer }] = await Promise.all([import("../../fuhrpark/repository.js"), import("../../../lib/leseFehler.js")]);
  const [fgs, hand, regeln, haus, vor, fuhr] = await Promise.all([
    stand("state:fahrgemeinschaften", { fahrgemeinschaften: [] }), stand("state:fahrgemeinschaft", { fahrten: [] }), stand("state:fahrgemeinschaft_regeln", {}),
    stand("state:unterkunft", { unterkuenfte: [] }), stand("state:fahrgemeinschaft_vorschlaege", { vorschlaege: [] }), fuhrparkRepository.uebersicht()]);
  if (!fgs || !hand || !regeln || !haus || !vor || !fuhr || fuhr.leseFehler || !Array.isArray(fuhr.fahrzeuge) || leseFehlerFuer(["state:fuhrpark"])) return null;
  return { fgs: fgs.fahrgemeinschaften || [], hand: hand.fahrten || [], regeln, haeuser: haus.unterkuenfte || [], vorschlaege: vor.vorschlaege || [], fuhr };
}
/** Le plan relu au moment du oui : les semaines de ces jours et les personnes. `null` : pas lu. */
async function planFrisch(wochen) {
  const [{ planungRepository }, { STAMMDATEN_KEY }] = await Promise.all([import("../../../data/repositories/planung.js"), import("../../../lib/lohnsaetze.js")]);
  const stamm = await stand(STAMMDATEN_KEY); if (!stamm || !Array.isArray(stamm.mitarbeiter)) return null;
  const weeks = await Promise.all(wochen.map((t) => planungRepository.readWeek(t, { basis: false }))); return weeks.every(Boolean) ? { weeks, stamm } : null;
}
/** Jour → étiquette de sa semaine, pour les semaines chargées. */
const tageDer = (weeks) => { const m = new Map(); for (const w of weeks || []) for (let t = 0; t < 7; t += 1) { const d = dayDate(w && w.monday, t); if (d) m.set(berlinTag(d), w.tag); } return m; };
/** Les Schichten d'un jour, comme l'écran les lit ; un absent n'est pas prévu (`ohneAbwesende`). */
export async function eintraegeAm(weeks, tag) {
  const { ohneAbwesende } = await import("../../fahrgemeinschaft/fahrerAbwesend1223.js"); const l = [];
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    const d = dayDate(w.monday, e.tag); if (!d || berlinTag(d) !== tag || !txt(e.name)) continue;
    l.push({ name: txt(e.name), maId: e.maId || null, baustelle: e.baustelle || "", von: e.von || "", bis: e.bis || "", status: e.status || "", ...(e.unbestaetigt ? { unbestaetigt: true } : {}) });
  }
  return ohneAbwesende(l, tag);
}
/** Les distances des adresses que l'app connaît déjà (son cache) : Josan n'interroge pas la carte ; inconnue = pas de distance, comme à l'écran. */
async function distanzen(adressen) {
  const { GEO, cacheSchluessel, geoCacheVorladen, hav } = await import("../../../lib/geo.js"); const l = [...new Set(adressen.filter(Boolean))]; await geoCacheVorladen(l).catch(() => 0);
  const p = new Map(); for (const a of l) p.set(a, GEO[await cacheSchluessel("geo:", slug(a))] || null);
  return (a, b) => { if (!a || !b) return null; if (a === b) return 0; const A = p.get(a), B = p.get(b); return A && B ? Math.round(hav(A, B) * 1.3 * 10) / 10 : null; };
}
const alsFahrt = (f) => ({ datum: tagVon(f), baustelle: f.baustelle, fahrerId: f.fahrer && f.fahrer.maId, fahrerName: f.fahrer && f.fahrer.name, mitfahrer: f.mitfahrer || [], fahrzeugId: f.fahrzeugId || null });

// ---- le calcul : jour × Baustelle, l'un après l'autre (personne n'est dans deux autos) ----
async function rechnen({ weeks, stamm, W, ziele }) {
  const [{ fgAnalyse }, { fahrzeugNutzungssperre }, { baustellenAdresse }] = await Promise.all([import("../../fahrgemeinschaft/logic.js"), import("../../fuhrpark/logic.js"), import("../../../lib/baustellen-adresse.js")]);
  const mitarbeiter = stamm.mitarbeiter || []; const fahrten = [...W.hand, ...W.fgs.filter((f) => f && f.status === "Bestätigt").map(alsFahrt)]; const aus = [];
  for (const z of ziele) {
    const alle = await eintraegeAm(weeks, z.tag); const eintraege = alle.filter((e) => klein(e.baustelle) === klein(z.baustelle)); const adr = baustellenAdresse(stamm.baustellenAdr || {}, z.baustelle);
    const dist = await distanzen([adr, ...eintraege.map((e) => (mitarbeiter.find((m) => m && gleicherName(m.name, e.name)) || {}).start), ...W.haeuser.map((u) => u && u.adresse)]);
    const r = fgAnalyse({ datum: z.tag, baustelle: z.baustelle, baustellenAdr: adr, eintraege, mitarbeiter, unterkuenfte: W.haeuser, fuehrerscheine: W.fuhr.fuehrerscheine || {}, zuordnungen: W.fuhr.zuordnungen || [], fahrzeuge: W.fuhr.fahrzeuge, fahrten, regeln: W.regeln, dist, sperreFn: fahrzeugNutzungssperre, fruehereFahrgemeinschaften: W.fgs });
    for (const v of r.vorschlaege) fahrten.push(alsFahrt(v)); aus.push({ ...z, r, eintraege: alle });
  }
  return aus;
}
/** Le même identifiant que la porte des Vorschläge (`speichern`). */
const idVon = (v) => `fgv:${v.datum}:${slugOrt(v.baustelle)}:${txt(v.fahrer && v.fahrer.maId) || slugOrt(v.fahrer && v.fahrer.name)}`;
/** Ce que la carte a montré, sans adresse : conducteur, voiture, passagers, départ. */
const marke = (x) => [x.tag, klein(x.baustelle), ...x.r.vorschlaege.map((v) => [wer1(v.fahrer), v.fahrzeugId, (v.mitfahrer || []).map(wer1).sort().join("+"), v.abfahrtEmpfohlen || "", v.simulation ? "offen" : ""].join(","))].join("|");
const autoZeile = (v) => [`Fahrer ${person(v.fahrer)}`, v.kennzeichen || (v.fahrzeugArt === "privat" ? "privates Auto" : "Fahrzeug offen"), `mit ${(v.mitfahrer || []).map(person).join(", ")}`, v.abfahrtEmpfohlen ? `Abfahrt ${v.abfahrtEmpfohlen} Uhr${v.abfahrtVortag ? " am Tag davor" : ""}` : "Abfahrt offen"].join(", ");
function ohneAuto(l) {
  const m = new Map();
  for (const { r } of l) { for (const p of [...r.alleine, ...r.adressePruefen]) m.set(klein(p.name), `${p.name} (${txt(p.grund)})`); for (const g of r.ohneFahrer) for (const p of g.mitglieder) m.set(klein(p.name), `${p.name} (${txt(g.grund)})`); }
  return [...m.values()];
}
/** Les jours, chantiers et personnes dits. */
function rahmen(o) { const orte = orteImSatz(o.satz, o.welt); return { orte, ...leuteIm(o.satz, o, orte), wann: periodeLesen(o.satz, o.jetzt) }; }
const wochenVon = (o) => { const w = ((o.welt || {}).data || {}).weeks; return Array.isArray(w) ? w : null; };
async function zieleIm(o, orte, ab, bis) {
  const { baustellenMitBedarf } = await import("../../fahrgemeinschaft/logic.js"); const weeks = wochenVon(o); const da = tageDer(weeks); const l = [];
  for (let t = ab; t <= bis; t = berlinTagPlus(t, 1)) if (da.has(t)) for (const b of baustellenMitBedarf({ weeks, datumIso: t })) if (!orte.length || orte.some((x) => klein(x) === klein(b.baustelle))) l.push({ tag: t, weekTag: da.get(t), baustelle: b.baustelle, anzahl: b.anzahl });
  return l;
}
const stammVon = (o) => ({ mitarbeiter: maVon(o.welt), baustellenAdr: (sdVon(o.welt) || {}).baustellenAdr || {} });

// ---- fg-a1 et fz-a4 -------------------------------------------------------------------
const BSP_AUTOS = "Zum Beispiel: Stell die Autos für Hanau am 12.01.2027 zusammen";
async function autosLesen(o, { woche = false } = {}) {
  const weeks = wochenVon(o); if (!weeks) return { halt: NICHT }; const heute = berlinTag(o.jetzt); const { orte, personen, halt, rest, wann } = rahmen(o); if (halt) return { halt };
  if (personen.length) return { halt: "Wily stellt hier ganze Autos zusammen, nach Tag oder Baustelle. Eine einzelne Fahrt legst du in der Fahrgemeinschaft an." };
  const fremd = fremdesWort(rest, [], { bekannt: orte }); if (fremd) return { halt: `Wily findet „${fremd}“ im Plan nicht. Schreib die Baustelle bitte so wie im Plan.` };
  const geladen = tageDer(weeks); let zeit = wann; let ziele;
  if (woche) {
    let so = heute; while (so && new Date(`${so}T12:00:00Z`).getUTCDay() !== 0) so = berlinTagPlus(so, 1); zeit = wann || { von: heute, bis: so }; ziele = await zieleIm(o, orte, zeit.von, zeit.bis);
    if (!ziele.length && !wann) { zeit = { von: berlinTagPlus(so, 1), bis: berlinTagPlus(so, 7) }; ziele = await zieleIm(o, orte, zeit.von, zeit.bis); }   // la semaine en cours n'a plus rien : la suivante, et la carte montre laquelle
  } else if (wann) ziele = await zieleIm(o, orte, wann.von, wann.bis);
  else {
    const alle = await zieleIm(o, orte, heute, [...geladen.keys()].sort().at(-1) || heute);
    if (!orte.length) return { halt: `Für welchen Tag oder welche Baustelle? ${BSP_AUTOS}`, zeilen: alle.length ? [["Möglich", kurz(alle.map((z) => `${anzeigeTag(z.tag)}, ${z.baustelle}, ${z.anzahl} Personen`), 5)]] : [] };
    ziele = alle.filter((z) => z.tag === alle[0].tag); if (ziele.length) zeit = { von: ziele[0].tag, bis: ziele[0].tag };
  }
  const zeilen = [...(zeit ? [[zeit.von === zeit.bis ? "Tag" : "Zeitraum", spanne(zeit)]] : []), ...(orte.length ? [["Baustelle", orte.join(", ")]] : [])];
  if (zeit) { const fehlt = []; for (let t = zeit.von; t <= zeit.bis; t = berlinTagPlus(t, 1)) if (!geladen.has(t)) fehlt.push(t); if (fehlt.length) return { halt: "Diese Woche ist im Plan nicht geladen.", zeilen }; }
  if (!ziele.length) return { halt: "Dort sind keine zwei Personen am selben Tag und Ort eingeplant. Es gibt nichts zusammenzustellen.", zeilen };
  const W = await o.lesen.fahrtWelt(); if (!W) return { halt: NICHT, zeilen };
  const alle = await rechnen({ weeks, stamm: stammVon(o), W, ziele }); const mit = alle.filter((x) => x.r.vorschlaege.length); const autos = mit.flatMap((x) => x.r.vorschlaege.map((v) => ({ x, v }))); const fest = autos.filter(({ v }) => !v.simulation);
  if (autos.length > MAX_AUTOS) return { halt: `Das wären ${autos.length} Autos auf einmal. Nenn bitte einen Tag oder eine Baustelle.`, zeilen };
  const zuFuss = ohneAuto(alle); const schon = [...new Set(alle.flatMap((x) => x.r.bereitsUnterwegs.map((p) => p.name)))];
  zeilen.push(...autos.map(({ x, v }, i) => [`Auto ${i + 1}, ${[zeit.von === zeit.bis ? "" : anzeigeTag(x.tag), v.baustelle].filter(Boolean).join(", ")}`, autoZeile(v)]), ...(zuFuss.length ? [["Ohne Auto", kurz(zuFuss, 8)]] : []), ...(schon.length ? [["Fahren schon mit", kurz(schon, 8)]] : []));
  if (!autos.length) return { halt: "Es lässt sich kein Auto zusammenstellen.", zeilen }; if (!woche && !fest.length) return { halt: "Hier sind Schichten noch nicht bestätigt. Erst die Schichten bestätigen lassen, dann die Autos.", zeilen };
  const alt = W.vorschlaege.some((v) => v && mit.some((x) => x.tag === tagVon(v) && slugOrt(x.baustelle) === slugOrt(v.baustelle)));
  const offen = [
    !woche && fest.length < autos.length ? `${autos.length - fest.length} von ${autos.length} Autos bleiben ein Vorschlag, weil dort eine Schicht noch nicht bestätigt ist.` : "",
    autos.some(({ v }) => v.umwegGesamt == null) ? "Entfernungen fehlen zum Teil: der Umweg ist dort nicht geprüft." : "",
    !woche && fest.some(({ v }) => !txt(v.treffpunkt || v.unterkunftName)) ? "Ein Treffpunkt fehlt noch. Den trägst du in der Fahrgemeinschaft nach." : "",
    alt ? "Offene Vorschläge für diese Tage und Baustellen werden ersetzt." : "", woche ? "Das sind Vorschläge. Bestätigt wird jede Fahrt für sich." : ""].filter(Boolean);
  return { zeilen, offen, schritt: { porte: FG_TUER.PLANEN, args: { fest: !woche, ziele: mit.map((x) => ({ tag: x.tag, weekTag: x.weekTag, baustelle: x.baustelle, marke: marke(x), ids: x.r.vorschlaege.filter((v) => woche || !v.simulation).map(idVon) })), ...profil(o) },
    text: woche ? `${autos.length === 1 ? "Den Vorschlag" : `${autos.length} Vorschläge`} in der Fahrgemeinschaft speichern` : `${fest.length === 1 ? "Die Fahrt" : `${fest.length} Fahrten`} bestätigen; Fahrer und Mitfahrer bekommen eine Nachricht` } };
}

// ---- fg-a4 : ce qui ne colle plus au plan ------------------------------------------------
/** Pour chaque trajet qui ne colle plus : la correction (`ziel`), la fin (`ende`), ou la raison de la laisser à la personne (`hand`). */
async function abgleich({ weeks, stamm, W, tage, waehle = [] }) {
  const [L, { fahrzeugNutzungssperre }] = await Promise.all([import("../../fahrgemeinschaft/logic.js"), import("../../fuhrpark/logic.js")]); const aus = []; const scheine = W.fuhr.fuehrerscheine || {};
  const maIdVon = (n) => { const m = (stamm.mitarbeiter || []).filter((x) => x && !x.deletedAt && gleicherName(x.name, n)); return m.length === 1 ? txt(m[0].id) : null; };
  for (const tag of tage) {
    const l = W.fgs.filter((f) => f && tagVon(f) === tag && ["Bestätigt", "Problem"].includes(f.status)); if (!l.length) continue;
    const eintraege = await eintraegeAm(weeks, tag); const pruefen = { eintraege, fahrzeuge: W.fuhr.fahrzeuge, sperreFn: fahrzeugNutzungssperre, fuehrerscheine: scheine }; const vergeben = [];
    for (const f of l) {
      const probleme = L.fgAktualitaet({ ...f, status: "Bestätigt" }, pruefen); if (!probleme.length && !f.fahrerFehlt) continue;
      const namen = L.nochGeplantNamen(f, eintraege); const vorOrt = eintraege.filter((e) => klein(e.baustelle) === klein(f.baustelle) && namen.has(klein(e.name))).map((e) => ({ maId: txt(e.maId) || maIdVon(e.name), name: e.name, ab: txt(e.von) })); const da = (p) => vorOrt.some((e) => gleich(e, p));
      const andere = [...W.fgs.filter((x) => x && x.id !== f.id && x.status === "Bestätigt" && tagVon(x) === tag).flatMap(leute), ...W.hand.filter((x) => x && tagVon(x) === tag).flatMap((x) => [{ maId: x.fahrerId, name: x.fahrerName }, ...(x.mitfahrer || [])]), ...vergeben];
      const frei = vorOrt.filter((e, i) => vorOrt.findIndex((x) => gleich(x, e)) === i && (!txt(f.uhrzeit) || !e.ab || e.ab === txt(f.uhrzeit)) && !leute(f).some((x) => gleich(x, e)) && !andere.some((x) => gleich(x, e))).map(({ maId, name }) => ({ maId, name }));
      const kann = (p) => !!txt(p.maId) && L.fahrbereitAm(scheine[p.maId] || null, tag).fahrbereit; const bleiben = (f.mitfahrer || []).filter(da); const weg = leute(f).filter((p) => !da(p)); const eintrag = { f, tag, weg, neue: [] };
      let fahrer = null;
      if (!(f.fahrer && !f.fahrerFehlt && da(f.fahrer) && (!txt(f.fahrer.maId) || kann(f.fahrer)))) {
        const kandidaten = [...bleiben, ...frei].filter(kann); const gesagt = kandidaten.filter((p) => waehle.some((w) => gleich(w, p)));
        if (bleiben.length + frei.length < 2) { aus.push({ ...eintrag, ende: true }); continue; }
        if (f.fahrzeugId === "privat") { aus.push({ ...eintrag, hand: "Das private Auto des Fahrers fehlt. Bitte die Fahrt neu zusammenstellen." }); continue; }
        fahrer = gesagt.length === 1 ? gesagt[0] : kandidaten.length === 1 ? kandidaten[0] : null;
        if (!fahrer) { aus.push({ ...eintrag, hand: kandidaten.length ? `Wer fährt? Möglich: ${kandidaten.map(person).join(", ")}` : "Niemand aus dem Auto hat einen gültigen Führerschein in der App" }); continue; }
      }
      const sitze = bleiben.filter((p) => !fahrer || !gleich(p, fahrer)); const platz = f.plaetze == null ? 99 : Number(f.plaetze) || 0; const plan = fahrer && !bleiben.some((p) => gleich(p, fahrer)) ? weg.length - 1 : weg.length; const neue = frei.filter((p) => !fahrer || !gleich(p, fahrer)).slice(0, Math.max(0, Math.min(plan, platz - sitze.length)));
      const mitfahrer = [...sitze, ...neue].map((p) => ({ maId: txt(p.maId) || null, name: person(p) })); if (!mitfahrer.length) { aus.push({ ...eintrag, ende: true }); continue; }
      const ziel = { fahrer: fahrer ? { maId: fahrer.maId, name: fahrer.name } : null, mitfahrer }; const bleibt = L.fgAktualitaet({ ...f, status: "Bestätigt", fahrer: ziel.fahrer || f.fahrer, mitfahrer }, pruefen);
      if (bleibt.length) { aus.push({ ...eintrag, hand: bleibt.map((p) => p.text).join(" · ") }); continue; }
      vergeben.push(...neue, ...(fahrer ? [fahrer] : [])); aus.push({ ...eintrag, ziel, neue });
    }
  }
  return aus;
}
const bildFg = (f) => [f.status, f.fahrerFehlt ? "fehlt" : "", wer1(f.fahrer), f.fahrzeugId || "", (f.mitfahrer || []).map(wer1).sort().join("+")].join("|");
const bildZiel = (a) => (a.ende ? "ende" : a.ziel ? [a.ziel.fahrer ? wer1(a.ziel.fahrer) : "", a.ziel.mitfahrer.map(wer1).sort().join("+")].join("|") : "hand");
const wasWird = (a) => (a.ende ? "Fahrt beenden: es bleiben keine zwei Personen für dieses Auto" : a.hand ? `Bleibt offen: ${a.hand}` : [a.ziel.fahrer ? `neuer Fahrer ${a.ziel.fahrer.name}` : "", a.weg.length ? `ohne ${a.weg.map(person).join(", ")}` : "", a.neue.length ? `neu dabei ${a.neue.map(person).join(", ")}` : "", `Mitfahrer danach: ${a.ziel.mitfahrer.map(person).join(", ")}`].filter(Boolean).join("; "));
async function pruefenLesen(o) {
  const weeks = wochenVon(o); if (!weeks) return { halt: NICHT }; const heute = berlinTag(o.jetzt); const { orte, personen, halt, rest, wann } = rahmen(o); if (halt) return { halt };
  const fremd = fremdesWort(rest.replace(/(?:Ersatz|Plan|Ordnung|Änderung|Umplanung)\p{L}*/gu, " "), personen, { bekannt: orte }); if (fremd) return { halt: `Wily findet „${fremd}“ weder bei den Personen noch auf den Baustellen. Schreib den Namen bitte so wie in der App.` };
  const W = await o.lesen.fahrtWelt(); if (!W) return { halt: NICHT }; const geladen = tageDer(weeks); const passtZeit = (t) => t >= heute && (!wann || (t >= wann.von && t <= wann.bis)); const passtOrt = (f) => !orte.length || orte.some((x) => klein(x) === klein(f.baustelle));
  const lebt = W.fgs.filter((f) => f && ["Bestätigt", "Problem"].includes(f.status) && passtZeit(tagVon(f)) && passtOrt(f)); const tage = [...new Set(lebt.map(tagVon))].sort(); const blind = tage.filter((t) => !geladen.has(t));
  const alle = await abgleich({ weeks, stamm: stammVon(o), W, tage: tage.filter((t) => geladen.has(t)), waehle: personen });
  const l = alle.filter((a) => lebt.some((f) => f.id === a.f.id) && (!personen.length || personen.some((p) => [...leute(a.f), ...a.neue, ...(a.ziel && a.ziel.fahrer ? [a.ziel.fahrer] : [])].some((x) => gleich(x, p)))));
  const { fahrtenOhneSchicht } = await import("../../fahrgemeinschaft/logic.js"); const vonHand = [];
  for (const t of [...new Set(W.hand.map(tagVon))].filter((x) => geladen.has(x) && passtZeit(x))) { const h = W.hand.filter((f) => tagVon(f) === t && passtOrt(f)); const m = fahrtenOhneSchicht({ fahrten: h, eintraege: await eintraegeAm(weeks, t) }); for (const f of h) if (m.has(f.id)) vonHand.push(`${anzeigeTag(t)}, ${txt(f.baustelle)}, ${txt(f.fahrerName) || "Fahrer offen"}`); }
  const zeilen = [["Geprüft", `${lebt.filter((f) => geladen.has(tagVon(f))).length} Fahrten`], ...l.map((a) => [`${anzeigeTag(a.tag)}, ${txt(a.f.baustelle)}, ${person(a.f.fahrer)}`, wasWird(a)]), ...(vonHand.length ? [["Von Hand eingetragen, passt nicht mehr", kurz(vonHand)]] : []), ...(blind.length ? [["Nicht geprüft, Woche nicht geladen", kurz(blind.map((t) => anzeigeTag(t)))]] : [])];
  const selbst = vonHand.length ? "Die von Hand eingetragenen Fahrten änderst du in der Fahrgemeinschaft selbst." : ""; const tun = l.filter((a) => a.ziel || a.ende);
  if (!l.length) return { halt: `${blind.length ? "Nicht alle Wochen sind geladen. Die geprüften Fahrgemeinschaften passen zum Plan." : lebt.length ? "Die Fahrgemeinschaften passen zum Plan." : "Hier steht keine bestätigte Fahrgemeinschaft."} ${selbst}`.trim(), zeilen };
  if (!tun.length) return { halt: "Hier braucht es deine Entscheidung. Ist der Fahrer offen, nenn ihn, zum Beispiel: Prüfe die Fahrten nach dem Ersatz, Max Muster fährt", zeilen };
  const offen = [tun.some((a) => a.ziel && a.ziel.fahrer) ? "Schau bitte, ob das Auto beim neuen Fahrer steht: die Zuordnung im Fuhrpark ändert Wily hier nicht." : "", tun.some((a) => a.ziel) ? "Kilometer und Ersparnis rechnet die App dabei nicht neu. Wer nicht mehr mitfährt, bekommt dazu keine eigene Nachricht." : "", selbst].filter(Boolean);
  return { zeilen, offen, schritt: { porte: FG_TUER.ANPASSEN, args: { teile: tun.map((a) => ({ id: a.f.id, tag: a.tag, weekTag: geladen.get(a.tag), vorher: bildFg(a.f), nachher: bildZiel(a) })), waehle: personen, ...profil(o) }, text: `${tun.length === 1 ? "Diese Fahrt" : `Diese ${tun.length} Fahrten`} dem Plan anpassen; wer im Auto sitzt, bekommt eine Nachricht` } };
}

const KEINE_FRAGE = (s) => !/\?\s*$/u.test(s) && !/^(?:wer|wann|wo|was|welche\S*|wie|warum)\b/iu.test(s);
const FG = { auftrag: "fahrgemeinschaft-zusammenstellen", ansichten: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"] };
export const FG_GESTEN = Object.freeze([
  { id: "fg_autos", titel: "Autos zusammenstellen", ...FG, re: /^(?:bitte\s+)?(?:stell\S*\s+.*\b(?:autos?|fahrgemeinschaft(?:en)?|fahrten)\b.*\bzusammen\b|(?:bild|organisier|mach|erstell)\S*\s+.*\b(?:autos|fahrgemeinschaften|fahrten)\b|(?:verteil|teil)\S*\s+.*\bautos\b)/iu, passt: KEINE_FRAGE, lesen: (o) => autosLesen(o) },
  { id: "fg_woche", titel: "Fahrten vorbereiten", ...FG, re: /^(?:bitte\s+)?(?:bereite?|plane?)\s+(?!hat|ist|wurde)\S.*\b(?:autos|fahrgemeinschaften|fahrten)\b/iu, passt: KEINE_FRAGE, lesen: (o) => autosLesen(o, { woche: true }) },
  { id: "fg_pruefen", titel: "Fahrten dem Plan anpassen", ...FG, re: /^(?:bitte\s+)?(?:(?:prüf|kontrollier|korrigier|aktualisier|pass|gleich)\S*|bring)\s+.*\b(?:fahrten|fahrt|fahrgemeinschaft(?:en)?|autos)\b/iu, passt: (s) => KEINE_FRAGE(s) && !/\b(?:tank|beleg|kraftstoff|rechnung|kosten|unterkunft)/iu.test(s), lesen: pruefenLesen },
]);
export const FG_LESEN = Object.freeze({ fahrtWelt });
/**
 * Ce que la porte `fahrtenPlanen` attend pour proposer (jamais confirmer) les trajets d'un chantier : le même calcul, la même marque.
 * Pour « Ein Ziel, drei Pläne » (zielPlan1224/fahrten.js). Sans `weeks` : le plan est relu au serveur. `betten` : des séjours pas encore écrits.
 * → null : pas lu ; sinon { ziele, autos, ohne: [phrases] }
 */
/** `nurFest` : nur Autos, die sich gleich bestätigen lassen (JUMEAU-2 25.12, Zwilling « Fahrt eintragen ») ; `fest` zählt sie. */
export async function vorschlaegeFuer({ weekTag, baustelle, tage, weeks = null, stamm = null, betten = null, nurFest = false }) {
  const plan = weeks ? { weeks, stamm: stamm || {} } : await planFrisch([weekTag]).catch(() => null); const W0 = await fahrtWelt(); if (!plan || !W0) return null;
  const W = betten ? { ...W0, haeuser: W0.haeuser.map((u) => { const l = betten.filter((b) => u && b.unterkunftId === u.id); return l.length ? { ...u, belegungen: [...(u.belegungen || []), ...l.flatMap((b) => b.leute.map((p) => ({ maId: p.maId, name: p.name, von: b.zeit.von, bis: b.zeit.bis })))] } : u; }) } : W0;
  const alle = await rechnen({ ...plan, W, ziele: tage.map((tag) => ({ tag, weekTag, baustelle })) }); const mit = alle.filter((x) => x.r.vorschlaege.length);
  return { ziele: mit.map((x) => ({ tag: x.tag, weekTag, baustelle: x.baustelle, marke: marke(x), ids: x.r.vorschlaege.filter((v) => !nurFest || !v.simulation).map(idVon) })), autos: mit.reduce((n, x) => n + x.r.vorschlaege.length, 0), fest: mit.reduce((n, x) => n + x.r.vorschlaege.filter((v) => !v.simulation).length, 0), ohne: ohneAuto(alle) };
}

/** Die bestätigten Fahrten ab heute, die nicht mehr zum Plan passen und die sich ohne Frage anpassen lassen (neuer Fahrer, andere Mitfahrer, beenden) ; null : nicht gelesen. Für den Zwilling, der es allein tut (vernetzung/wirkung/alleTueren1225.js). */
export async function anpassenFuer({ weeks, stamm, heute }) {
  const W = await fahrtWelt(); if (!W) return null; const geladen = tageDer(weeks); const tage = [...new Set(W.fgs.filter((f) => f && ["Bestätigt", "Problem"].includes(f.status)).map(tagVon))].filter((t) => t >= heute && geladen.has(t));
  return (await abgleich({ weeks, stamm, W, tage })).filter((a) => a.ziel || a.ende).map((a) => ({ id: a.f.id, tag: a.tag, weekTag: geladen.get(a.tag), ort: txt(a.f.baustelle), vorher: bildFg(a.f), nachher: bildZiel(a) }));
}

export function fgTueren() {
  const fg = () => import("../../fahrgemeinschaft/repository.js"); const wochen = (l) => [...new Set(l.map((z) => z.weekTag))]; const NOCHMAL = "Es wird nichts geschrieben: bitte noch einmal fragen.";
  /** Le compte rendu d'une suite d'écritures : ce qui est sûr se défait (`teil`), ce qui n'a pas répondu se dit autrement que ce qui est refusé. */
  const schluss = (aus, teil, weg, unklar, grund) => (unklar.length ? { ...nein(ANTWORT_FEHLT.code, `Nicht bestätigt: ${unklar.join(" · ")}. ${ANTWORT_FEHLT.text}`), ...aus, teil } : weg.length ? { ...nein("nicht_alles", `Nicht geschrieben: ${weg.join(" · ")}. ${grund || ""}`.trim()), ...aus, teil } : { ok: true, ...aus });
  return {
    [FG_TUER.PLANEN]: async ({ fest, ziele = [], profil: rolle, schreibRechte, von: wer } = {}) => {
      const W = await fahrtWelt(); if (!W) return nein("nicht_gelesen", NICHT); const ids = ziele.flatMap((z) => z.ids);
      const steht = (id) => (fest ? W.fgs.some((f) => f && f.quelleVorschlagId === id && f.status === "Bestätigt") : false); if (fest && ids.length && ids.every(steht)) return { ok: true, neu: [], ziele: [], hinweis: "Diese Fahrten waren schon bestätigt." };
      const plan = await planFrisch(wochen(ziele)).catch(() => null); if (!plan) return nein("nicht_gelesen", NICHT);
      const neu = await rechnen({ ...plan, W, ziele }); if (neu.some((x, i) => marke(x) !== ziele[i].marke)) return nein("geaendert", `Der Plan, die Fahrzeuge oder die Fahrten haben sich inzwischen geändert. ${NOCHMAL}`);
      const [R, { fahrzeugNutzungssperre }, { fahrgemeinschaftBestaetigen }] = await Promise.all([fg(), import("../../fuhrpark/logic.js"), import("../../../lib/befehle.metier.js")]); const geschrieben = []; const fertig = []; const weg = []; const unklar = []; let grund = null;
      for (const x of neu) {
        const ort = `${anzeigeTag(x.tag)}, ${x.baustelle}`; const vorher = W.vorschlaege.filter((v) => v && tagVon(v) === x.tag && slugOrt(v.baustelle) === slugOrt(x.baustelle)); const ab = spurJetzt(); let l;
        try { l = await R.fgVorschlagRepository.speichern({ datum: x.tag, baustelle: x.baustelle, vorschlaege: x.r.vorschlaege }, wer); } catch (e) { (urteil(e, ab).art !== "nein" ? unklar : weg).push(ort); grund = txt(e && e.message); continue; }
        if (!l.length) { weg.push(ort); grund = "Dieser Monat ist abgeschlossen."; continue; }   // la porte rend une liste vide pour un mois clos
        const gleichWieVorher = vorher.length === l.length && l.every((v) => vorher.some((y) => y.id === v.id && y.ts === v.ts)); if (!gleichWieVorher) geschrieben.push({ tag: x.tag, baustelle: x.baustelle, vorher, ids: l.map((v) => v.id) }); if (!fest) continue;
        for (const v of l.filter((y) => !y.simulation && (y.status || "Vorschlag") === "Vorschlag")) {
          const ab2 = spurJetzt();
          try {
            const { ergebnis } = await fahrgemeinschaftBestaetigen({ akteur: wer, drole: rolle, vorschlag: { ...v, treffpunkt: v.treffpunkt || v.unterkunftName || "", abfahrtZeit: v.abfahrtEmpfohlen || "", rolle, schreibRechte, fahrzeuge: W.fuhr.fahrzeuge, pruefung: { eintraege: x.eintraege, fahrzeuge: W.fuhr.fahrzeuge, sperreFn: fahrzeugNutzungssperre, fuehrerscheine: W.fuhr.fuehrerscheine || {} } } });
            fertig.push({ id: ergebnis.id, bild: bildFg(ergebnis) });
          } catch (e) { (urteil(e, ab2).art !== "nein" ? unklar : weg).push(`Auto von ${person(v.fahrer)}`); grund = txt(e && e.message); }
        }
      }
      const r = schluss({ neu: fertig, ziele: geschrieben }, geschrieben.length + fertig.length > 0, weg, unklar, grund); return r.ok && !geschrieben.length && !fertig.length ? { ...r, hinweis: "Diese Vorschläge standen schon da." } : r;
    },
    fahrtenPlanenZurueck: async ({ ergebnis, von: wer } = {}) => {
      const e = ergebnis || {}; if (!(e.neu || []).length && !(e.ziele || []).length) return nein("nichts", "Hier ist nichts zurückzunehmen: das stand schon vorher so."); const W = await fahrtWelt(); if (!W) return nein("nicht_gelesen", NICHT); const R = await fg();
      if ((e.neu || []).some((x) => { const f = W.fgs.find((y) => y && y.id === x.id); return !f || bildFg(f) !== x.bild; })) return nein("geaendert", "Eine dieser Fahrten wurde inzwischen geändert. Es wird nichts zurückgenommen.");
      for (const x of e.neu || []) await R.fahrgemeinschaftenRepository.bestaetigungAufheben(x.id, RUECKNAHME, wer);
      let anders = 0; for (const z of e.ziele || []) { const l = W.vorschlaege.filter((v) => tagVon(v) === z.tag && slugOrt(v.baustelle) === slugOrt(z.baustelle)); if (l.some((v) => !z.ids.includes(v.id))) { anders += 1; continue; } if (l.length || z.vorher.length) await R.fgVorschlagRepository.speichern({ datum: z.tag, baustelle: z.baustelle, vorschlaege: z.vorher }, wer); }
      return anders ? nein("teilweise", "Für einen Teil gibt es schon neue Vorschläge. Die bleiben stehen.") : { ok: true };
    },
    [FG_TUER.ANPASSEN]: async ({ teile = [], waehle = [], profil: rolle, schreibRechte, von: wer } = {}) => {
      const W = await fahrtWelt(); if (!W) return nein("nicht_gelesen", NICHT); const plan = await planFrisch(wochen(teile)).catch(() => null); if (!plan) return nein("nicht_gelesen", NICHT);
      const l = await abgleich({ ...plan, W, tage: [...new Set(teile.map((t) => t.tag))], waehle }); const fuer = (t) => l.find((a) => a.f.id === t.id); const jetzt = (t) => W.fgs.find((x) => x && x.id === t.id);
      const angepasst = (t) => { const f = jetzt(t); if (!f || fuer(t)) return false; if (t.nachher === "ende") return f.status === "Beendet"; const [fahrer, mit] = t.nachher.split("|"); return (!fahrer || wer1(f.fahrer) === fahrer) && (f.mitfahrer || []).map(wer1).sort().join("+") === mit; };
      if (teile.length && teile.every(angepasst)) return { ok: true, neu: [], hinweis: "Diese Fahrten sind schon angepasst." };
      if (teile.some((t) => { const a = fuer(t); return !a || bildFg(a.f) !== t.vorher || bildZiel(a) !== t.nachher; })) return nein("geaendert", `Der Plan oder eine Fahrt hat sich inzwischen geändert. ${NOCHMAL}`);
      const R = (await fg()).fahrgemeinschaftenRepository; const neu = []; const weg = []; const unklar = []; let grund = null; const recht = { rolle, schreibRechte };
      for (const t of teile) {
        const a = fuer(t); const f = a.f; const ab = spurJetzt(); let angefasst = false;
        const vorher = { status: f.status, fahrer: f.fahrer || null, mitfahrer: f.mitfahrer || [], fehlt: f.fahrerFehlt ? { maId: f.fahrerAusgefallenId || null, grund: f.fahrerFehltGrund || "" } : null };
        try {
          if (a.ende) { await R.statusSetzen(f.id, "Beendet", wer, GRUND, recht); angefasst = true; } else {
            await R.aendern(f.id, { mitfahrer: a.ziel.mitfahrer.map((m) => (f.mitfahrer || []).find((x) => gleich(x, m)) || m) }, wer); angefasst = true;
            if (a.ziel.fahrer) await R.fahrerWechseln(f.id, { fahrerId: a.ziel.fahrer.maId, fahrerName: a.ziel.fahrer.name, fuehrerscheine: W.fuhr.fuehrerscheine || {} }, GRUND, wer);
            if (f.status === "Problem") await R.statusSetzen(f.id, "Bestätigt", wer, GRUND, recht);
          }
        } catch (e) { (urteil(e, ab).art !== "nein" ? unklar : weg).push(`${anzeigeTag(a.tag)}, ${txt(f.baustelle)}`); grund = txt(e && e.message); }
        if (angefasst) { const nach = (await R.liste()).find((x) => x && x.id === f.id); neu.push({ id: f.id, tag: a.tag, vorher, nachher: nach ? bildFg(nach) : "" }); }
      }
      return schluss({ neu }, neu.length > 0, weg, unklar, grund);
    },
    fahrtenAnpassenZurueck: async ({ ergebnis, profil: rolle, schreibRechte, von: wer } = {}) => {
      const l = (ergebnis && ergebnis.neu) || []; if (!l.length) return nein("nichts", "Hier ist nichts zurückzunehmen: die Fahrten waren schon angepasst."); const W = await fahrtWelt(); if (!W) return nein("nicht_gelesen", NICHT); const R = (await fg()).fahrgemeinschaftenRepository; const recht = { rolle, schreibRechte };
      if (l.some((x) => { const f = W.fgs.find((y) => y && y.id === x.id); return !f || bildFg(f) !== x.nachher; })) return nein("geaendert", "Eine dieser Fahrten wurde inzwischen geändert. Es wird nichts überschrieben.");
      for (const { id, tag, vorher: v } of l) {
        const f = W.fgs.find((y) => y.id === id); if (f.status !== v.status) await R.statusSetzen(id, v.status, wer, RUECKNAHME, recht); if (f.status === "Beendet") continue;
        if (v.fahrer && (v.fehlt || !gleich(f.fahrer, v.fahrer))) await R.fahrerWechseln(id, { fahrerId: v.fahrer.maId || (v.fehlt && v.fehlt.maId) || null, fahrerName: v.fahrer.name }, RUECKNAHME, wer);
        await R.aendern(id, { mitfahrer: v.mitfahrer }, wer); if (v.fehlt && v.fehlt.maId) await R.fahrerAusgefallen(v.fehlt.maId, tag, { grund: v.fehlt.grund, akteur: wer });
      }
      return { ok: true };
    },
  };
}
