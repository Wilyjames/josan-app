// ============================================================
//  PLANSPIEL · WENN-EINS P6 (compte 2, 22.12.2026) — « 05:40 → 05:52 » SUR L'ÉTAT PRÉSENT (test d'acceptation du concept, ch. 16).
//  Une vraie Schicht à venir, une vraie personne : le calcul est celui de SIM-KERN (`rechnen`, `nachOption`), sur l'état déjà lu par
//  l'app. Clé commune planspiel:plan_konzept_1222, chargé par import() clé AN seulement. PUR sauf `quellenLesen` (lectures).
//   · Leistungsnachweis : l'état lu par la ville (`_q.leitstand.lnState`), clé « semaine|bloc|jour » = la Schicht ;
//   · Fahrt : les deux listes du module Fahrgemeinschaft ; une lecture en faute rend null, jamais une liste vide ;
//   · lit : les Belegungen de l'app, la nuit de la Schicht.
//  Non lu → « nicht gelesen ». Sans droit → « keine Berechtigung ». Les noms passent par `nameVon`, un chantier caché n'est jamais nommé.
// ============================================================
import { rechnen } from "./plan1222/simkern/index.js";
import { eingangAusApp, lnAusApp } from "./plan1222/simkern/eingang.js";
import { nachOption } from "./plan1222/simkern/szenarien.js";
import { gleicherTag, NG, nameVon, tagText } from "./wennEinsModell1222.js";
import { berlinTeile, stundenText } from "../../v2/kern/zeit.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const KEIN = "keine Berechtigung";
const mz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const EL = "prof.einsatzleiter", LN = "state:ln";

/** Les lectures en plus de l'état : { lnState, fahrten } ; null = nicht gelesen. `ln` : () => l'état des LN déjà lu par la ville. */
export async function quellenLesen({ ln = () => null, laden = () => import("../../fahrgemeinschaft/repository.js"), regeln = () => import("../../fahrgemeinschaft/logic.js"), fehler = () => import("../../../lib/leseFehler.js"), speicher = () => import("../../../lib/storage.js") } = {}) {
  const objekt = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);
  let lnState, fahrten = null;
  try { lnState = objekt(ln()); } catch { lnState = null; }
  if (!lnState) try {   // la ville ne l'a pas (encore) lu : la même lecture que le Leitstand (laden.js)
    const [D, F] = await Promise.all([speicher(), fehler()]), x = objekt(await D.sGet(LN, null));
    lnState = F.leseFehlerFuer([LN]) ? null : x;
  } catch { lnState = null; }
  try {
    const [R, L, F] = await Promise.all([laden(), regeln(), fehler()]);
    const [einzeln, gemein] = await Promise.all([R.fahrgemeinschaftRepository.liste(), R.fahrgemeinschaftenRepository.liste()]);
    if (Array.isArray(einzeln) && Array.isArray(gemein) && !F.leseFehlerFuer([R.FAHRG_KEY, R.FAHRGN_KEY])) {
      const alle = [...einzeln, ...L.fgAlsFahrten(gemein)].filter(Boolean);
      fahrten = alle.map((f) => ({ ...f, fahrer: { maId: txt(f.fahrerId) } }));   // la forme attendue par simkern/eingang.js
    }
  } catch { fahrten = null; }
  return { lnState, fahrten };
}

/** Les Schichten à venir avec quelqu'un dedans : d'abord celles du matin (l'appel est à 05:40), puis dans l'ordre du temps. */
export function schichtenWahl(b) {
  const zut = liste(b.l.a.eingabe.zuteilungen).filter((z) => !z.zweitfunktion);
  return b.gezeigt.map((x) => {
    const t = berlinTeile(x.segment.von), e = berlinTeile(x.segment.bis);
    return { id: x.engagementId, wo: x.baustelle, tag: t.tag, von: x.segment.von, wann: `${tagText(t.tag)}, ${t.uhr}–${e.uhr} Uhr`, frueh: t.uhr >= "05:52" && t.uhr < "12:00",
      team: [...new Map(zut.filter((z) => z.engagementId === x.engagementId).map((z) => [z.ressourceId, { id: z.ressourceId, name: nameVon(b, z.ressourceId), funktion: txt(z.rolle) }])).values()] };
  }).filter((s) => s.team.length).sort((a, c) => a.von - c.von || a.wo.localeCompare(c.wo, "de"));
}
export const vorschlag = (S) => { const s = S.find((x) => x.frueh) || S[0]; return s ? { schichtId: s.id, personId: s.team[0].id } : null; };

/** Les noms de chantier que ce lecteur ne voit pas ne sortent pas des phrases du calcul. */
const rein = (b, t) => txt(t).replace(/„([^“]*)“/g, (g, ort) => (b.sichtbar(ort) ? g : "einer anderen Baustelle"));

function lnZeile(Q, s, offen) {
  if (!Q.lnState) return NG;
  const st = Q.lnState[s.id] && txt(Q.lnState[s.id].st);
  if (st) return `Zu dieser Schicht liegt schon einer vor (${{ hochgeladen: "eingegangen", geprueft: "geprüft", akzeptiert: "akzeptiert", unterschrieben: "unterschrieben", abgeleitet: "digital", digital: "digital begonnen", angefordert: "angefordert", abgelehnt: "zurückgewiesen" }[st] || "Stand unbekannt"}). Er passt dann nicht mehr zur Besetzung.`;
  return offen ? `Entsteht erst nach der Schicht. Ohne Ersatz fehlen darin ${stundenText(offen)}` : "Entsteht erst nach der Schicht. Es fehlen keine Stunden darin.";
}
function fahrtZeile(b, Q, E, s, pid) {
  if (!b.leser.darf.fuhrpark) return KEIN;
  const wagen = b.l.welt.fahrzeug && Array.isArray(b.l.welt.fahrzeug.fahrzeuge) ? b.l.welt.fahrzeug : null, teile = [];
  const G = liste(E.gruppen).filter((g) => g.engagementIds.includes(s.id));
  if (!Array.isArray(E.gruppen)) teile.push(`Fahrgemeinschaft: ${NG}.`);
  else {
    const f = G.find((g) => g.fahrerId === pid), m = G.find((g) => g.mitfahrerIds.includes(pid));
    if (f) teile.push(f.mitfahrerIds.length ? `Fährt die Fahrgemeinschaft: ${mz(f.mitfahrerIds.length, "Person steht", "Personen stehen")} ohne Fahrer da.` : "Fährt allein in einer eingetragenen Fahrt.");
    else if (m) teile.push("Fährt mit: ein Platz wird frei.");
    else teile.push("In keiner Fahrgemeinschaft eingetragen.");
  }
  if (!wagen) teile.push(`Fahrzeug: ${NG}.`);
  else { const bel = liste(wagen.belegt).find((x) => x.rolle !== "ausfall" && x.personId === pid && x.segment.von < s.bis && s.von < x.segment.bis); if (bel) { const w = wagen.fahrzeuge.find((x) => x.id === bel.ressourceId), kz = w && txt(w.eigenschaften.kennzeichen); teile.push(`Hat ${kz && kz !== bel.ressourceId ? `das Fahrzeug ${kz}` : "ein Fahrzeug"}: jemand anders muss es übernehmen.`); } }
  return teile.join(" ");
}
function bettZeile(b, s, pid) {
  if (!b.leser.darf.unterkunft) return KEIN;
  if (!Array.isArray(b.stand.unterkuenfte)) return NG;
  for (const u of b.stand.unterkuenfte) for (const x of liste(u && u.belegungen)) if (x && txt(x.maId) === pid && gleicherTag(x, s.tag) && !["storniert", "abgelehnt"].includes(txt(x.status).toLowerCase())) return `Bett in ${b.sichtbar(u.baustelle) ? txt(u.name) || "einer Unterkunft" : "einer Unterkunft"}${/^\d{4}-\d{2}-\d{2}/.test(txt(x.bis)) ? `, belegt bis ${tagText(txt(x.bis).slice(0, 10))}` : ""}: wird nicht gebraucht.`;
  return "Kein Bett für diese Nacht eingetragen.";
}

const ZUSTAND = { gut: "ok", rot: "rot", achtung: "gold" };
const marken = (r) => { const karte = {}; for (const m of liste(r && r.marken)) if (/^prof\./.test(m.an)) karte[m.an] = [`Probe: ${m.text}`, ZUSTAND[m.zustand] || "gold"]; return { karte, orte: Object.keys(karte) }; };

/**
 * Le récit. → { fehler } | { schritte: [{ uhr, titel, text, zeilen: [], folgen?: [{ was, text }], marken }], werte }
 * @param Q { lnState, fahrten } (quellenLesen) ; `jetzt` : minute epoch (l'état est celui de maintenant).
 */
export function heuteSpielen(b, { schichtId, personId }, Q, { jetzt }) {
  const S = schichtenWahl(b), s0 = S.find((x) => x.id === schichtId), wer = s0 && s0.team.find((x) => x.id === personId);
  if (!wer) return { fehler: "Diese Schicht ist nicht mehr zu rechnen. Bitte eine andere wählen." };
  const s = { ...s0, bis: b.gezeigt.find((x) => x.engagementId === s0.id).segment.bis }, eing = eingangAusApp({ stand: b.stand, jetzt: jetzt * 60000, fahrten: b.leser.darf.fuhrpark ? Q.fahrten : null, ln: lnAusApp(Q.lnState) });
  const krank = [{ art: "krank", personId, von: s.tag, bis: s.tag }], r = rechnen(eing, krank);
  if (!r.gelesen) return { fehler: r.grund };
  const z = r.schichten.find((x) => x.schichtId === s.id), offen = z ? Math.max(0, z.minutenOffen) : 0, P = r.profile.filter((p) => p.key !== "sakra").map((p) => p.label);
  const wege = r.optionen.map((o) => ({ o, wer: [...new Set(o.schritte.map((x) => x.personId).filter(Boolean))].map((id) => nameVon(b, id)) }));
  //  les mêmes personnes pour la suite : « Damit weiterrechnen » les reprend telles quelles (une seule réponse, pas deux classements)
  const rolle = (liste(b.l.a.eingabe.zuteilungen).find((x) => x.engagementId === s.id && x.ressourceId === personId && !x.zweitfunktion) || {}).rolle;
  const setzen = wege.map((w) => w.o.schritte.filter((x) => x.personId && !x.hausId && !x.fahrzeugId && / auf „/.test(txt(x.text)))).filter((l) => l.length === 1 && l[0].schichtId === s.id && l[0].personId !== personId).map((l) => ({ rid: l[0].personId, eid: s.id, rolle }));
  const m = marken(r), start = { karte: { "org.sinne": ["Probe: Ereignis", "gold"] }, orte: ["org.sinne"] };
  const schritte = [
    { uhr: "05:40", titel: `${wer.name} meldet sich krank`, text: `${s.wo}, ${s.wann}.`, zeilen: ["Gerechnet wird nur dieser eine Tag."], marken: start },
    { uhr: "05:40", titel: "Der Zwilling misst die Wirkung", text: P.length ? `Betroffen: ${P.join(", ")}.` : "Niemand sonst ist betroffen.", zeilen: [], marken: m,
      folgen: [{ was: "Schicht", text: offen ? `${stundenText(offen)} von ${stundenText(z.minuten)} sind nicht gedeckt.` : "Bleibt gedeckt." }, { was: "Leistungsnachweis", text: lnZeile(Q, s, offen) }, { was: "Fahrt", text: fahrtZeile(b, Q, eing, s, personId) }, { was: "Bett", text: bettZeile(b, s, personId) }] },
    { uhr: "05:41", titel: wege.length ? mz(wege.length, "Weg ist gerechnet", "Wege sind gerechnet") : "Kein Weg gefunden", text: wege.length ? "Bestätigte Schichten bleiben, wie sie sind." : rein(b, r.ohneOption.text), zeilen: wege.length ? wege.map((w, i) => `${i + 1}. ${w.wer.length ? w.wer.join(", ") : rein(b, w.o.titel)}: ${rein(b, w.o.satz)}`) : liste(r.ohneOption.gruende).slice(0, 3).map((t) => rein(b, t)), marken: m },
  ];
  const A = wege[0], werte = { offen, optionen: wege.length, gruen: null };
  if (!A) return { schritte, werte };
  schritte.push({ uhr: "05:43", titel: "Eine Karte für die Einsatzleitung", text: `Vorgeschlagen: ${A.wer.join(", ") || rein(b, A.o.titel)}.`, zeilen: A.o.warum.slice(0, 2).map((t) => rein(b, t)), marken: { karte: { [EL]: ["Probe: Karte wartet", "gold"] }, orte: [EL] } });
  const noch = [...new Set(A.o.schritte.flatMap((x) => liste(x.zuBestaetigen)))];
  schritte.push({ uhr: "05:44", titel: "Nach dem Ja", text: `${mz(A.o.schritte.length, "Änderung", "Änderungen")} gehören zusammen:`.replace("1 Änderung gehören zusammen:", "Eine Änderung reicht:"), zeilen: [...A.o.schritte.map((x) => `${x.personId ? `${nameVon(b, x.personId)}: ` : ""}${rein(b, x.text)}`), ...(noch.length ? [`Noch zu bestätigen: ${noch.map((t) => rein(b, t)).join(" · ")}`] : [])], marken: { karte: { ...m.karte, [EL]: ["Probe: entschieden", "ok"] }, orte: m.orte } });
  const n = nachOption(eing, krank, r, A.o), jetztS = n.ergebnis.gelesen ? n.ergebnis.lage.danach : null;
  werte.gruen = n.gruen;
  //  « Übernehmen » d'ici passe par plan.besetzen : l'absence n'a pas à être enregistrée d'abord ; le reste de la main est dit, même quand c'est vert
  const hand = liste(A.o.handarbeit).map((x) => rein(b, x.text)).filter((t) => !t.startsWith("Zuerst die Abwesenheit eintragen")).map((t) => (n.gruen ? `Von Hand: ${t}` : t));
  schritte.push({ uhr: "05:52", titel: n.gruen ? "Der Ersatz steht im Plan" : "Noch nicht alles gedeckt", text: !jetztS ? "Der neue Plan konnte nicht gerechnet werden." : n.gruen ? "Der Plan wurde mit dem Ersatz neu gerechnet: es ist nicht mehr offen als vor der Meldung." : `Offen bleiben ${txt(jetztS.stunden.offen).replace(/\.$/, "")}. Diese Schritte macht die App nicht selbst:`,
    zeilen: [...(n.gruen ? ["Voraussetzung: die Person sagt zu."] : []), ...hand], marken: { karte: { [EL]: n.gruen ? ["Probe: gedeckt", "ok"] : ["Probe: noch offen", "gold"] }, orte: [EL] } });
  return { schritte, werte, wege: setzen };
}

/** Le même Ersatz dans le calcul commun (Fahrzeug, Bett, Material) : ce qui manque encore se dit à 05:52, pas seulement après. `R` : durchspielen(…, { setzen: [wege[0]] }). PUR. */
export function mitGesamt(x, R, eid) {
  const z = R && !R.fehler ? R.zeilen.find((y) => y.id === eid) : null;
  if (!z || !z.fehlt.length || !x.werte.gruen) return x;
  const letzter = x.schritte.length - 1;
  return { ...x, werte: { ...x.werte, gruen: false }, schritte: x.schritte.map((s, i) => (i !== letzter ? s : { ...s, titel: "Die Person ist gefunden, etwas fehlt noch", text: `Es fehlt noch: ${z.fehlt.join(", ")}.`, zeilen: ["Das steht beim Übernehmen als Aufgabe in der Liste.", ...s.zeilen], marken: { karte: { [EL]: ["Probe: noch offen", "gold"] }, orte: [EL] } })) };
}
