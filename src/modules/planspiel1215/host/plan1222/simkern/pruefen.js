// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LA VÉRIFICATION FINALE, LA MÊME POUR TOUS LES ÉCRANS (audit §6, sept points ; AU-6.23, 6.2, 2.3).
//  Un écran a SA façon de trouver un plan (Ziel suchen, Lage, neue Baustelle A/B…). Avant de le montrer comme faisable, il le pose ici :
//  toute l'entreprise, tout le monde en même temps, sur l'état lu. PUR : n'écrit rien, n'invente rien.
//
//    endpruefung(eingang, vorschlag) → PRUEFUNG
//      vorschlag = { besetzung?: [{ schichtId, personId, funktion }],        qui prendrait quelle place libre
//                    fahrzeuge?: [{ schichtId, fahrzeugId, fahrerId? }],
//                    neu?: [{ baustelle, tage, von?, bis?, posten?, personIds?, fahrzeugId?, fahrzeug?, naechte?, material? }],
//                                fahrzeug, naechte : true = nötig, false = ausdrücklich nicht nötig, absent = nicht angegeben (à vérifier)
//                    ereignisse?: [EREIGNIS] }                                ce qui se passe en même temps
//      Un renfort supposé (id « extern:… ») tient la place, mais reste une CONDITION : jamais « möglich » sans réserve.
//    PRUEFUNG = { schreibt: false, stand, wort, satz, je: [{ schichtId, baustelle, wann, stand, hindernis, bedingungen: [texte] }],
//                 konflikte: [{ art: "person"|"fahrzeug", id, schichtIds, text }], nichtGelesen: [texte] }
//    platzPruefen(eingang, schichtId) → { stand, wort, satz, kandidaten: [KANDIDAT], suche }      la place vide, cherchée dans toute l'entreprise
//      KANDIDAT = { personId, funktion, stand: "moeglich"|"vorbehalt"|"ausgeschlossen", gruende: [texte],
//                   erreichbar (un numéro est saisi), frei (laut Plan), gemeldet (s'est dite disponible ce jour), zugesagt, eingeteilt : true | false | null (nicht gelesen) }
//    stand (le plus grave l'emporte) : keine > angabe > abgebrochen > vorbehalt > moeglich ; platzPruefen aussi : besetzt.
// ============================================================
import { FUNKTIONS_KATALOG, funktionsCode } from "../../../../../lib/funktionen.js";
import { berlinMinuten, stundenText } from "../../../../v2/kern/zeit.js";
import { RUHE_STANDARD } from "../../../../v2/personal/motor.js";
import { stoerungAnwenden } from "../optimum/kombination.js";
import { rechnen } from "./index.js";
import { EREIGNIS } from "./_vertrag.js";
import { liste, txt, gleich, tagVon, istIsoTag, mitWochen, weltLesen, wochenZwischen, fahrerSetzen } from "./lesen.js";
import { ereignissePruefen, fensterTage, fakten, anwenden, codeVon, datum, funktionName } from "./ereignisse.js";
import { schichtenLesen, fahrzeugAus } from "./lage.js";
import { segmentWort, satzRein } from "./worte.js";
import { ortSichtbar } from "./wochenbild.js";

export const STAND_WORT = Object.freeze({ keine: "keine Lösung", angabe: "Angabe fehlt", abgebrochen: "Suche abgebrochen", vorbehalt: "möglich unter Vorbehalt", moeglich: "möglich", besetzt: "besetzt" });
const SUCHE_INNEN = 3;
const RANG = ["keine", "angabe", "abgebrochen", "vorbehalt", "moeglich"];
const schlimmster = (l) => RANG.find((r) => l.includes(r)) || "moeglich";
const istExtern = (id) => /^(extern|spiel):/.test(String(id));
const eins = (l) => [...new Set(l.filter(Boolean))];
const nah = (a, b, ruhe) => a.von < b.bis + ruhe && b.von < a.bis + ruhe;

/** Un besoin que personne n'a saisi n'est pas « nicht nötig » : il est à vérifier. */
function bedarfOffen(e, welt, neu) {
  const out = [], frage = (feld, gelesen, wort, tag) => {
    if (neu && neu[tag] === false) return;
    if (e[feld]) { if (!gelesen) out.push(`${wort} nicht gelesen`); return; }
    out.push(gelesen ? `${wort}: kein Bedarf eingetragen, bitte prüfen` : `${wort} nicht gelesen`);
  };
  frage("fahrzeug", !!(welt.fahrzeug && Array.isArray(welt.fahrzeug.fahrzeuge)), "Fahrzeug", "fahrzeug");
  frage("bett", !!(welt.betten && Array.isArray(welt.betten.unterkuenfte)), "Unterkunft", "naechte");
  frage("material", !!welt.material, "Material", "material");
  return out;
}

export function endpruefung(eingang, vorschlag = {}) {
  const E = eingang || {}, V = vorschlag || {}, aus = (stand, satz, mehr = {}) => ({ schreibt: false, stand, wort: STAND_WORT[stand], satz, je: [], konflikte: [], nichtGelesen: [], ...mehr });
  if (!istIsoTag(E.heute)) return aus("angabe", "Der heutige Tag fehlt.");
  if (!E.stand || !Array.isArray(E.stand.weeks) || !E.stand.weeks.length) return aus("angabe", "Der Wochenplan ist nicht gelesen.", { nichtGelesen: ["Wochenplan"] });
  // ① une commande à moitié décrite n'est pas jugée à moitié : ce qui manque est nommé
  const je = [], ganz = [];
  liste(V.neu).forEach((n, i) => {
    const tage = liste(n.tage).filter(istIsoTag);
    const fehlt = [!txt(n.baustelle) && "Baustelle", !tage.length && "Tage", !(txt(n.von) && txt(n.bis)) && "Uhrzeit", !liste(n.posten).length && "Funktionen und Anzahl"].filter(Boolean);
    if (fehlt.length) je.push({ schichtId: null, baustelle: txt(n.baustelle) || `Neuer Auftrag ${i + 1}`, wann: "", stand: "angabe", hindernis: `Es fehlt: ${fehlt.join(", ")}.`, bedingungen: [] });
    else if (tage.some((t) => t < E.heute)) je.push({ schichtId: null, baustelle: txt(n.baustelle), wann: "", stand: "keine", hindernis: `Der ${datum(tage.filter((t) => t < E.heute).sort()[0])} ist schon vorbei: bitte einen späteren Tag wählen.`, bedingungen: [] });
    else ganz.push({ n: { ...n, tage }, e: { art: EREIGNIS.auftragNeu, id: `neu${i + 1}`, baustelle: `${txt(n.baustelle)}`, tage, von: n.von, bis: n.bis, posten: n.posten, fahrzeug: n.fahrzeug === true || !!n.fahrzeugId, naechte: n.naechte === true, material: liste(n.material) } });
  });
  // ② le même monde pour tous : l'état, ce qui se passe, les commandes
  const { gut, abgelehnt } = ereignissePruefen([...liste(V.ereignisse), ...ganz.map((x) => x.e)], { heute: E.heute, katalog: E.katalog });
  for (const a of abgelehnt) je.push({ schichtId: null, baustelle: "", wann: "", stand: "angabe", hindernis: a.grund, bedingungen: [] });
  const F = fensterTage(gut, E.heute), tageDer = liste(V.besetzung).concat(liste(V.fahrzeuge)).map((b) => String(b.schichtId));
  const alleWochen = E.stand.weeks.map((w) => ({ tag: String(w && w.tag), mo: w && w.monday ? tagVon(Math.floor(new Date(w.monday).getTime() / 60000)) : null })).filter((w) => w.mo && tageDer.some((id) => id.startsWith(`${w.tag}|`))).map((w) => w.mo);
  const montage = wochenZwischen([F.von, ...alleWochen].sort()[0], [F.bis, ...alleWochen].sort().at(-1)), stand0 = mitWochen(E.stand, montage), alt = weltLesen(stand0, montage);
  if (!alt.gelesen) return aus("angabe", alt.grund);
  const stand1 = fakten(stand0, gut, { sonntag: alt.bis }), neu1 = stand1 === stand0 ? alt : weltLesen(stand1, montage), A = anwenden(neu1.welt, alt.welt, gut, { sonntag: alt.bis, ln: E.ln, stand: E.stand });
  let w = stoerungAnwenden(A.welt, A.stoerung);   // rend une copie : le monde lu, gardé en cache, n'est jamais touché (banc)
  const eng = new Map(w.engagements.map((e) => [e.engagementId, e])), neuJe = new Map(), mein = new Set(), extern = new Map(), fremd = [];
  for (const { n } of ganz) for (const e of w.engagements) if (A.neu.has(e.engagementId) && gleich(e.baustelle, n.baustelle) && n.tage.includes(tagVon(e.segment.von)) && !neuJe.has(e.engagementId)) neuJe.set(e.engagementId, n);
  for (const id of neuJe.keys()) mein.add(id);
  // ③ poser les personnes et les véhicules du plan proposé, tous ensemble
  const zut = [...liste(w.personal.zuteilungen)], res = [...liste(w.personal.ressourcen)], bekannt = new Set(res.map((r) => String(r.id)));
  const setzen = (id, personId, funktion) => {
    const e = eng.get(id); if (!e) { fremd.push(id); return; }
    const pid = istExtern(personId) ? String(personId) : String(alt.idVon(personId)), rolle = codeVon(funktion);
    if (zut.some((z) => z.engagementId === id && z.ressourceId === pid && String(z.rolle) === rolle)) return;   // déjà au plan : ce n'est pas une proposition
    mein.add(id);
    if (istExtern(pid)) { extern.set(id, (extern.get(id) || 0) + 1); if (!bekannt.has(pid)) { bekannt.add(pid); const immer = [{ von: 0, bis: 9e12 }]; res.push({ typ: "person", id: pid, verfuegbar: immer, eigenschaften: { funktionen: { [rolle]: { gueltig: immer, offen: [], abgelaufen: [], gesperrt: [] } }, sperren: [], nein: [], unsicher: [], fiktiv: true, anzeige: "Verstärkung" } }); } }
    zut.push({ engagementId: id, ressourceId: pid, rolle, segment: { ...e.segment } });
  };
  for (const b of liste(V.besetzung)) setzen(String(b.schichtId), b.personId, b.funktion);
  // une équipe choisie sans fonctions : chacun va à une place que ses titres permettent (la plus rare d'abord) ; sinon la place reste ouverte et le dit
  for (const [id, n] of neuJe) {
    const e = eng.get(id), frei = liste(n.personIds).map((x) => String(alt.idVon(x))), kann = (pid, f) => { const r = res.find((x) => String(x.id) === pid), q = r && r.eigenschaften && r.eigenschaften.funktionen; return !q || (!!q[f] && !!(liste(q[f].gueltig).length || liste(q[f].offen).length)); };
    const plaetze = liste(e.posten).flatMap((p) => Array.from({ length: Math.max(0, Number(p.anzahl) || 0) }, () => String(p.funktion))), platzVon = new Map();
    const suchen = (i, gesehen) => { for (const pid of frei) { if (gesehen.has(pid) || !kann(pid, plaetze[i])) continue; gesehen.add(pid); if (!platzVon.has(pid) || suchen(platzVon.get(pid), gesehen)) { platzVon.set(pid, i); return true; } } return false; };
    plaetze.forEach((_, i) => suchen(i, new Set()));
    for (const [pid, i] of platzVon) setzen(id, pid, plaetze[i]);
  }
  const belegt = [...liste(w.fahrzeug && w.fahrzeug.belegt)], wagen = [];
  const wagenSetzen = (id, fahrzeugId, fahrerId) => { const e = eng.get(id); if (!e) { fremd.push(id); return; } mein.add(id); wagen.push({ id: String(fahrzeugId), schichtId: id, segment: e.segment }); belegt.push({ ressourceId: String(fahrzeugId), engagementId: id, personId: fahrerId ? String(alt.idVon(fahrerId)) : (zut.find((z) => z.engagementId === id) || {}).ressourceId || null, segment: { ...e.segment }, rolle: "fahrzeug" }); e.fahrzeug = e.fahrzeug || {}; };
  for (const f of liste(V.fahrzeuge)) wagenSetzen(String(f.schichtId), f.fahrzeugId, f.fahrerId);
  for (const [id, n] of neuJe) if (n.fahrzeugId) wagenSetzen(id, n.fahrzeugId, n.fahrerId);
  w = fahrerSetzen({ ...w, personal: { ...w.personal, ressourcen: res, zuteilungen: zut } }, stand1);
  // ④ une personne, une voiture : une seule à la fois, repos compris, dans TOUTE l'entreprise (aussi les Schichten que le plan ne nomme pas)
  const konflikte = [], haken = new Map(), dazu = (id, t) => haken.set(id, eins([...(haken.get(id) || []), t]));
  const ruhe = w.personal.regeln && Number.isFinite(w.personal.regeln.ruheMinuten) ? w.personal.regeln.ruheMinuten : RUHE_STANDARD;
  const paare = (l, art, abstand, wort) => {
    for (let i = 0; i < l.length; i += 1) for (let j = i + 1; j < l.length; j += 1) {
      const a = l[i], b = l[j]; if (a.id !== b.id || a.schichtId === b.schichtId || !(mein.has(a.schichtId) || mein.has(b.schichtId)) || !nah(a.segment, b.segment, abstand)) continue;
      const zugleich = nah(a.segment, b.segment, 0); if (konflikte.some((k) => k.art === art && k.id === a.id && k.schichtIds.includes(a.schichtId) && k.schichtIds.includes(b.schichtId))) continue;
      konflikte.push({ art, id: a.id, schichtIds: [a.schichtId, b.schichtId], text: zugleich ? `${wort} ist zur gleichen Zeit auch für „${eng.get(b.schichtId).baustelle}“ vorgesehen` : `Zwischen zwei Schichten fehlt die Ruhezeit von ${stundenText(ruhe)}` });
      for (const [x, y] of [[a, b], [b, a]]) dazu(x.schichtId, zugleich ? `${wort} ist zur gleichen Zeit auch für „${eng.get(y.schichtId).baustelle}“ vorgesehen` : `Einer Person fehlt die Ruhezeit von ${stundenText(ruhe)} zu „${eng.get(y.schichtId).baustelle}“`);
    }
  };
  const namenIds = zut.filter((z) => eng.has(z.engagementId) && !z.zweitfunktion).map((z) => ({ id: String(z.ressourceId), schichtId: z.engagementId, segment: eng.get(z.engagementId).segment }));
  const vorIds = new Set(namenIds.filter((x) => mein.has(x.schichtId)).map((x) => x.id));
  paare(namenIds.filter((x) => vorIds.has(x.id)), "person", ruhe, "Eine Person");
  // la voiture que l'équipe d'une AUTRE Schicht tient à ce moment-là compte aussi
  const halten = belegt.filter((b) => b.rolle !== "ausfall" && b.rolle !== "fahrzeug" && b.personId && wagen.some((x) => x.id === String(b.ressourceId))).flatMap((b) => namenIds.filter((x) => x.id === String(b.personId) && nah(x.segment, b.segment, 0)).map((x) => ({ id: String(b.ressourceId), schichtId: x.schichtId, segment: x.segment })));
  paare([...wagen, ...halten], "fahrzeug", 0, "Das Fahrzeug");
  for (const x of wagen) if (!w.fahrzeug || !Array.isArray(w.fahrzeug.fahrzeuge)) dazu(x.schichtId, "Fahrzeuge nicht gelesen"); else if (fahrzeugAus(w.fahrzeug, x.id, x.segment)) dazu(x.schichtId, "Das Fahrzeug ist in dieser Zeit nicht einsetzbar");
  if (w.fahrzeug && wagen.length) w = { ...w, fahrzeug: { ...w.fahrzeug, belegt } };
  // ⑤ le même juge que partout ; une Schicht d'ailleurs que ce plan ouvre est nommée aussi
  const geplant = new Map(); for (const z of zut) geplant.set(z.engagementId, [...(geplant.get(z.engagementId) || []), { ressourceId: z.ressourceId, rolle: String(z.rolle || "") }]);
  const S = schichtenLesen(w, { geplant });
  for (const k of konflikte) for (const id of k.schichtIds) mein.add(id);
  // un renfort supposé alors que quelqu'un de la maison peut : dit (cherché pour les premières Schichten seulement, la recherche coûte)
  const innen = new Map([...extern.keys()].slice(0, SUCHE_INNEN).map((id) => { const p = platzPruefen(E, id); return [id, ["vorbehalt", "moeglich"].includes(p.stand) ? "In der Firma kann jemand diesen Platz übernehmen: eine Verstärkung ist vielleicht nicht nötig" : null]; }));
  for (const id of [...mein].sort((a, b) => eng.get(a).segment.von - eng.get(b).segment.von || (a < b ? -1 : 1))) {
    const s = S.get(id), e = w.engagements.find((x) => x.engagementId === id), hart = haken.get(id) || [], ng = hart.filter((t) => /nicht gelesen/.test(t)), schlimm = hart.filter((t) => !/nicht gelesen/.test(t));
    const offen = s.zustand === "offen" ? s.gruende.map((g) => g.text) : [], hindernis = schlimm[0] || offen[0] || null;
    const bedingungen = eins([...(extern.has(id) ? [`${extern.get(id)} ${extern.get(id) === 1 ? "Verstärkung ist" : "Verstärkungen sind"} nur angenommen, noch niemand hat zugesagt`, innen.get(id)] : []), ...liste(s.klaeren), ...ng, ...bedarfOffen(e, w, neuJe.get(id) || null)]);
    je.push({ schichtId: id, baustelle: s.baustelle, wann: segmentWort(s.segment), stand: hindernis ? "keine" : bedingungen.length || s.zustand === "zu_bestaetigen" ? "vorbehalt" : "moeglich", hindernis: hindernis ? satzRein(`${hindernis}.`) : null, bedingungen });
  }
  for (const id of new Set(fremd)) je.push({ schichtId: id, baustelle: "", wann: "", stand: "angabe", hindernis: "Diese Schicht steht nicht im gelesenen Plan.", bedingungen: [] });
  if (!je.length) return aus("angabe", "Es gibt nichts zu prüfen: Am Plan ändert sich nichts.");
  const stand = schlimmster(je.map((x) => x.stand)), erste = je.find((x) => x.stand === stand), n = je.filter((x) => x.stand === "keine").length, bed = eins(je.flatMap((x) => x.bedingungen));
  const satz = stand === "keine" ? `So geht es nicht: ${n} von ${je.length} ${je.length === 1 ? "Schicht" : "Schichten"} ${n === 1 ? "hält" : "halten"} nicht. Zuerst: ${erste.baustelle ? `„${erste.baustelle}“, ` : ""}${erste.hindernis}`
    : stand === "angabe" ? erste.hindernis : stand === "vorbehalt" ? `Möglich, wenn das geklärt ist: ${bed.slice(0, 3).join("; ") || "die Bestätigungen"}${bed.length > 3 ? ` und ${bed.length - 3} mehr` : ""}.` : "Alles geprüft: Personen, Fahrzeug, Unterkunft und Material passen zusammen.";
  return { schreibt: false, stand, wort: STAND_WORT[stand], satz: satzRein(satz), je, konflikte, nichtGelesen: alt.nichtGelesen };
}

/** Une place vide, cherchée dans toute l'entreprise : quatre réponses différentes, jamais confondues. */
export function platzPruefen(eingang, schichtId, { grenzeKnoten = undefined } = {}) {
  const id = String(schichtId || ""), aus = (stand, satz, mehr = {}) => ({ schreibt: false, stand, wort: STAND_WORT[stand], satz, bedingungen: [], kandidaten: [], suche: null, ...mehr });
  const E = eingang || {}, w0 = liste(E.stand && E.stand.weeks).find((w) => w && id.startsWith(`${w.tag}|`));
  if (!w0) return aus("angabe", E.stand && Array.isArray(E.stand.weeks) ? "Diese Schicht steht nicht im gelesenen Plan." : "Der Wochenplan ist nicht gelesen.");
  if (!(E.stand.sd && Array.isArray(E.stand.sd.mitarbeiter))) return aus("angabe", "Die Stammdaten sind nicht gelesen: Niemand kann vorgeschlagen werden.");
  const mo = tagVon(Math.floor(new Date(w0.monday).getTime() / 60000)), heute = E.heute, jetzt = Number.isInteger(E.jetzt) ? E.jetzt : berlinMinuten(heute, "00:00");
  const r = rechnen({ ...E, heute, jetzt }, [], { umfang: [id], bis: mo > heute ? mo : null, mitKandidaten: true, ...(grenzeKnoten ? { grenzeKnoten } : {}) });
  if (!r.gelesen) return aus("angabe", r.grund);
  const s = r.woche.find((x) => x.schichtId === id);
  if (!s) return aus("angabe", mo < heute ? "Diese Schicht liegt in einer vergangenen Woche." : "Bei dieser Schicht fehlt die Uhrzeit oder die Besetzung, die gebraucht wird.");
  if (!s.minutenOffen) return aus("besetzt", "Alle Plätze dieser Schicht sind besetzt.");
  if (s.segment.bis <= jetzt) return aus("keine", "Diese Schicht ist schon vorbei.");
  const kandidaten = kandidatenLesen(E, id, s, r), o = r.optionen.find((x) => (x.woche.find((y) => y.schichtId === id) || {}).minutenOffen === 0), sus = r.suche;
  if (o) { const z = o.woche.find((y) => y.schichtId === id), bedingungen = eins([...o.schritte.filter((x) => x.schichtId === id).flatMap((x) => x.zuBestaetigen), ...liste(z.klaeren), ...bedarfOffenVon(E, id)]);
    const stand = z.zustand === "gedeckt" && !bedingungen.length ? "moeglich" : "vorbehalt";
    return aus(stand, satzRein(`${o.titel}.${bedingungen.length ? ` Vorher zu klären: ${bedingungen.slice(0, 3).join("; ")}.` : stand === "vorbehalt" ? " Die Person muss noch zusagen." : ""}`), { bedingungen, kandidaten, suche: sus, option: o.id }); }
  if (!sus.vollstaendig) return aus("abgebrochen", "Die Suche wurde vorher beendet. Bisher ist niemand gefunden; das heißt nicht, dass es niemanden gibt.", { kandidaten, suche: sus });
  // personne n'est exclu par un fait : seules des sources manquent
  if (kandidaten.length && kandidaten.every((k) => k.stand === "ausgeschlossen") && kandidaten.some((k) => k.unklar)) return aus("angabe", "Bei mindestens einer Person fehlt eine Angabe. Erst danach steht fest, ob jemand kann.", { kandidaten, suche: sus });
  return aus("keine", satzRein(`Niemand in der Firma kann diesen Platz übernehmen. ${r.ohneOption && r.ohneOption.gruende[0] ? `${r.ohneOption.gruende[0]}.` : ""}`), { kandidaten, suche: sus });
}
function bedarfOffenVon(E, id) {
  const w0 = E.stand.weeks.find((w) => w && id.startsWith(`${w.tag}|`)), w = weltLesen(E.stand, [tagVon(Math.floor(new Date(w0.monday).getTime() / 60000))]), e = w.gelesen && w.welt.engagements.find((x) => x.engagementId === id);
  return e ? bedarfOffen(e, w.welt, null) : [];
}

const UNKLAR = /nicht gelesen|NICHT_GELESEN|unbekannt|_OFFEN$/;
/** Une ligne par personne et par fonction : les raisons d'entrer et de sortir, et quatre faits qu'on ne confond pas. */
function kandidatenLesen(E, id, s, r) {
  const ma = new Map(E.stand.sd.mitarbeiter.filter((m) => m && m.id).map((m) => [String(m.id), m])), out = new Map(), tag = tagVon(s.segment.von), plan = weltImPlan(E, id);
  const imPlan = (pid) => ({ hier: plan.some((z) => z.schichtId === id && z.personId === pid), dann: plan.some((z) => z.personId === pid && nah(z.segment, s.segment, 0)) });
  for (const k of liste(r.kandidaten)) {
    if (k.engagementId !== id) continue;
    const key = `${k.personId}|${k.funktion}`, alt = out.get(key); if (alt && alt.stand !== "ausgeschlossen") continue;
    const m = ma.get(String(k.personId)), p = imPlan(String(k.personId)), v = E.stand.verf && E.stand.verf[k.personId] ? txt(E.stand.verf[k.personId][tag]).toLowerCase() : null;
    const offen = k.gruende.some((g) => /BESTAETIGEN|OFFEN|NICHT_GELESEN|UNSICHER/.test(g.code)) || k.gruende.some((g) => /zu bestätigen|nicht erklärt|nicht geprüft|nicht gelesen/.test(g.text));
    out.set(key, { personId: String(k.personId), funktion: funktionName(k.funktion), stand: k.stand === "ausgeschlossen" ? "ausgeschlossen" : offen ? "vorbehalt" : "moeglich", gruende: eins(k.gruende.map((g) => g.text)), unklar: k.stand === "ausgeschlossen" && k.gruende.every((g) => UNKLAR.test(g.code) || UNKLAR.test(g.text)),
      erreichbar: m ? !!(txt(m.tel) || txt(m.telefon) || txt(m.handy)) : null, frei: !p.dann, gemeldet: v == null || v === "" ? null : v === "ja", zugesagt: false, eingeteilt: p.hier });   // « hat zugesagt » : la réponse à CETTE Schicht ; l'app n'en garde aucune pour une place vide
  }
  const rang = { moeglich: 0, vorbehalt: 1, ausgeschlossen: 2 };
  return [...out.values()].sort((a, b) => rang[a.stand] - rang[b.stand] || (a.personId < b.personId ? -1 : 1));
}
function weltImPlan(E, id) {
  const w0 = E.stand.weeks.find((w) => w && id.startsWith(`${w.tag}|`));
  const w = weltLesen(E.stand, [tagVon(Math.floor(new Date(w0.monday).getTime() / 60000))]), l = !w.gelesen ? [] : w.welt.personal.zuteilungen.map((z) => ({ personId: String(z.ressourceId), schichtId: z.engagementId, segment: z.segment || (w.welt.engagements.find((e) => e.engagementId === z.engagementId) || {}).segment })).filter((z) => z.segment);
  return l;
}

const ANDERE = "eine andere Baustelle";
/** Ce que CE lecteur peut lire : sans droit sur le plan, rien ; une Baustelle cachée n'est pas nommée. */
export function pruefungFuer(r, leser) {
  if (!r || !(leser && leser.darf && leser.darf.plan)) return null;
  const da = ortSichtbar(leser), rein = (t) => (t == null ? t : String(t).replace(/„([^“]*)“/g, (g, o) => (da(o) ? g : ANDERE)));
  return { ...r, satz: rein(r.satz), je: r.je.map((x) => ({ ...x, baustelle: !x.baustelle || x.schichtId == null || da(x.baustelle) ? x.baustelle : "Eine andere Baustelle", hindernis: rein(x.hindernis), bedingungen: x.bedingungen.map(rein) })), konflikte: r.konflikte.map((k) => ({ ...k, text: rein(k.text) })) };
}

/** Les fonctions qu'on peut demander : celles du plan lu (demandées ou portées par quelqu'un) ; aucune lue → le catalogue de l'app. */
export const funktionenVon = (weeks) => {
  const codes = (weeks || []).flatMap((w) => (w && w.blocks) || []).filter(Boolean)
    .flatMap((b) => [...(b.soll || b.sl || []), ...(b.pers || []).flatMap((p) => (p && p.perDay) || [])]).map((x) => funktionsCode(x && x.funktion)).filter(Boolean);
  return [...new Set(codes.length ? codes : FUNKTIONS_KATALOG.map((k) => k.code))].sort().map(funktionName);
};
