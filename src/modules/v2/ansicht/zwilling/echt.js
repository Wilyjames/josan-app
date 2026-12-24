// ============================================================
//  V2 · ÉCRANS · Lot « Büro / Strategie » (fenêtre P, 18.12.2026) · echt.js — le modèle PUR des deux scénarios sur
//  données RÉELLES, sous la clé concept:v2_zwilling_echt_1218 (AUS : les écrans disent « nicht angeschlossen », à l'octet).
//   · Büro (concept 11.2, E1-423) : la réponse de zwilling_buero_offen_lesen (migration 20261218510000 : faits ouverts de
//     tout le bureau, profils, comptes, Vertretung du profil ; sans paie) + le CHOIX de l'écran (qui manque) → les quatre
//     listes de bueroZwilling : fällig · übernommen (un autre Träger du même profil) · Kapazität offen (la Vertretung
//     existe, mais sa capacité n'est pas mesurée : aucune durée n'est lue) · ohne Empfänger + première échéance à risque.
//     Aucune absence n'est lue : l'absence est l'hypothèse du scénario.
//   · Strategie 30/90 (concept 8.5) : le plan RÉEL déjà chargé par l'app (appStand : weeks, sd, verf ; clé
//     concept:v2_echte_daten_1217) → ziel/lesen/realZustand.js → ziel/strategie.js, avec les options SAISIES à l'écran.
//     Une semaine non chargée est dite ; un coût non saisi est « nicht gemessen ».
//  La porte serveur est INJECTÉE (`rpc`) : aucun import de supabase ni de la paie ici.
// ============================================================
import { realZustand } from "../../ziel/lesen/realZustand.js";
import { strategieVergleich } from "../../ziel/strategie.js";
import { plusTage } from "../../kern/index.js";
import { montagVon } from "../../anschluss/echt.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { risikoFrist, kontenAbwesend } from "../../szenario/arbeit11Tor.js";   // JUMEAU-3 24.12 : la correction du chapitre 11 (clé concept:v2_audit11_1219 ; éteinte : null) n'était appelée par aucun écran

// fix:v2_wochen_montag_1218 (fenêtre DOSSIER, 18.12 ; bug réel trouvé par le compte 2, C2-RELECTURE-C2-ECRANS B-I1) : l'app range
// `monday` à MINUIT DE BERLIN (« 2026-12-13T23:00:00.000Z » en hiver, ou une Date) ; slice(0, 10) lisait le jour UTC (dimanche)
// → la semaine chargée était dite « nicht gelesen ». Clé AN : le lundi est lu en heure de Berlin (anschluss/echt.js montagVon,
// la lecture du moteur). AUS : la lecture d'hier, à l'octet. Fiche : docs/schalter/fix-v2-wochen-montag-1218.md.
export const WOCHEN_MONTAG_FIX = "fix:v2_wochen_montag_1218";
export function wochenMontagFixAn(an = schalterAn) { try { return an(WOCHEN_MONTAG_FIX) === true; } catch { return false; } }

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const FEHLT = new Set(["42883", "PGRST202"]);
const NICHT_BUERO = new Set(["mitarbeiter", "sakra", "lohn"]);

// ---------------------------------------------------------------- porte (lecture seule)
export function bueroPorten(rpc = null) {
  return {
    lesen: async () => {
      if (typeof rpc !== "function") return { fehler: true, code: "" };
      try { const d = await rpc("zwilling_buero_offen_lesen", {}); return d && typeof d === "object" ? d : { fehler: true, code: "" }; }
      catch (e) { const code = String((e && e.code) || ""); return { fehler: true, code, fehlt: FEHLT.has(code) }; }
    },
  };
}

/** Le motif d'une lecture refusée, en allemand. */
export function bueroFehlerText(r) {
  const c = r && r.code;
  if (c === "55000") return "Ausgeschaltet: Büro-Zwilling mit echten Daten oder die Verteilung nach Katalog ist aus.";
  if (c === "42501") return "Nur für das Büro.";
  if (r && r.fehlt) return "Die Lesefunktion ist auf diesem Server noch nicht eingespielt.";
  return "Nicht gelesen.";
}

/** Les comptes du bureau, une fois chacun, triés par nom : { id, name, profile:[…] }. */
export function bueroKonten(antwort) {
  const je = new Map();
  for (const p of liste(antwort && antwort.profile)) for (const k of liste(p.konten)) {
    const id = txt(k.id); if (!id) continue;
    const x = je.get(id) || { id, name: txt(k.name) || "—", profile: [], ...(txt(k.person) ? { person: txt(k.person) } : {}) };
    x.profile.push(txt(p.profil)); je.set(id, x);
  }
  return [...je.values()].sort((a, b) => a.name.localeCompare(b.name, "de") || (a.id < b.id ? -1 : 1));
}

/**
 * JUMEAU-3 24.12 (concept 11.2, AUDIT-11 n°16) : une personne à plusieurs comptes les perd TOUS quand elle manque.
 * → { weg: [kontoId] (le choix + les autres comptes des mêmes personnes), dazu: [{ id, name }] (ceux ajoutés) }.
 * Clé concept:v2_audit11_1219 éteinte, ou serveur qui ne rend pas encore « person » (migration 20261224012900) : le choix tel quel.
 */
export function bueroWeg(antwort, abwesend = []) {
  const gewaehlt = [...new Set(liste(abwesend).map(txt).filter(Boolean))];
  const konten = bueroKonten(antwort);
  if (!konten.length || !konten.every((k) => k.person)) return { weg: gewaehlt, dazu: [] };
  const je = new Map(); for (const k of konten) je.set(k.person, [...(je.get(k.person) || []), k.id]);
  const alle = kontenAbwesend([...je].map(([person, ids]) => ({ person, konten: ids })), konten.filter((k) => gewaehlt.includes(k.id)).map((k) => k.person));
  if (!alle) return { weg: gewaehlt, dazu: [] };
  const mehr = alle.filter((id) => !gewaehlt.includes(id));
  return { weg: [...gewaehlt, ...mehr], dazu: konten.filter((k) => mehr.includes(k.id)).map((k) => ({ id: k.id, name: k.name })) };
}

/**
 * Les quatre listes de l'absence choisie.
 * @param antwort  réponse de zwilling_buero_offen_lesen
 * @param abwesend [kontoId] choisis à l'écran
 */
export function bueroBild(antwort, abwesend = []) {
  const mit = bueroWeg(antwort, abwesend), weg = new Set(mit.weg);
  const profile = new Map(liste(antwort && antwort.profile).map((p) => [txt(p.profil), p]));
  const da = (profil) => liste((profile.get(profil) || {}).konten).filter((k) => !weg.has(txt(k.id)));
  const hatWeg = (profil) => liste((profile.get(profil) || {}).konten).some((k) => weg.has(txt(k.id)));
  const faellig = [], uebernommen = [], kapazitaet = [], ohne = [];
  for (const f of liste(antwort && antwort.offen)) {
    const zust = [...new Set([...liste(f.profile), ...liste(f.inhaber)].map(txt))].filter((p) => p && !NICHT_BUERO.has(p) && profile.has(p));
    if (!zust.some(hatWeg)) continue;                         // ne touche pas l'absence choisie
    const zeile = { id: f.id, titel: txt(f.titel), frist: f.frist || null, schwere: f.schwere || "info", profile: zust };
    faellig.push(zeile);
    const traeger = zust.find((p) => da(p).length > 0);
    if (traeger) { uebernommen.push({ ...zeile, anProfil: traeger, durch: da(traeger).map((k) => txt(k.name)) }); continue; }
    const vt = zust.map((p) => txt((profile.get(p) || {}).vertretung)).find((v) => v && profile.has(v) && da(v).length > 0);
    if (vt) { kapazitaet.push({ ...zeile, anProfil: vt, durch: da(vt).map((k) => txt(k.name)), grund: "Kapazität der Vertretung nicht gemessen" }); continue; }
    ohne.push({ ...zeile, grund: zust.some((p) => txt((profile.get(p) || {}).vertretung)) ? "Vertretung ebenfalls abwesend oder ohne Konto" : "keine Vertretung eingestellt" });
  }
  const ersteFrist = ohne.reduce((m, x) => (x.frist && (m == null || x.frist < m) ? x.frist : m), null);
  // La première échéance EN DANGER : « ohne Empfänger » OU « Kapazität offen » (la Vertretung existe, mais rien ne dit qu'elle a le temps).
  // Avant, seule la liste « ohne Empfänger » comptait : une échéance plus proche, confiée à une Vertretung non mesurée, n'était dite nulle part.
  const alsZahl = (x) => { const t = Date.parse(x.frist || ""); return { id: x.id, frist: Number.isFinite(t) ? t : null }; };
  const r = risikoFrist({ ohneEmpfaenger: ohne.map(alsZahl), kapazitaet: kapazitaet.map(alsZahl) });
  const quelle = r ? (r.liste === "kapazitaet" ? kapazitaet : ohne).find((x) => Date.parse(x.frist || "") === r.frist) : null;
  const risiko = quelle ? { frist: quelle.frist, liste: r.liste, titel: quelle.titel } : null;
  return {
    faellig, uebernommen, kapazitaet, ohneEmpfaenger: ohne, ersteFrist, ...(risiko ? { risiko } : {}), ...(mit.dazu.length ? { mitPerson: mit.dazu } : {}),
    text: `${faellig.length} fällig · ${uebernommen.length} übernommen · ${kapazitaet.length} Kapazität offen · ${ohne.length} ohne Empfänger.`,
    gelesenAm: (antwort && antwort.gelesen_am) || null, kopie: true, schreibt: false,
  };
}

// ---------------------------------------------------------------- Strategie 30/90 sur le plan réel
export const OPTION_WAHL = Object.freeze([
  Object.freeze({ art: "einstellung", label: "Einstellung" }),
  Object.freeze({ art: "schulung", label: "Schulung mehrerer Freiwilliger" }),
]);
export const AB_WAHL = Object.freeze([7, 14, 30]);

/** Les semaines (lundi) de l'horizon et celles que l'app a chargées. */
export function wochenAbdeckung(weeks, heute, horizontTage, an = schalterAn) {
  const bis = plusTage(heute, horizontTage);
  const montag = (iso) => { const [y, m, d] = iso.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1, d)); const w = (t.getUTCDay() + 6) % 7; return plusTage(iso, -w); };
  const soll = [];
  for (let d = montag(heute); d < bis; d = plusTage(d, 7)) soll.push(d);
  const berlin = wochenMontagFixAn(an);
  const roh = (w) => (berlin && w && w.monday ? montagVon(w) : txt(w && (w.monday || w.tag)));
  const geladen = new Set(liste(weeks).map(roh).filter(Boolean).map((x) => (x.length >= 10 ? montag(x.slice(0, 10)) : x)));
  return { soll, gelesen: soll.filter((d) => geladen.has(d)), fehlt: soll.filter((d) => !geladen.has(d)) };
}

/**
 * @param stand   appStand() : { weeks, sd, verf } ou null
 * @param o.heute « AAAA-MM-JJ » ; o.horizontTage 30 | 90 ; o.optionen [{ art, anzahl, funktion, abTage, kosten? (€) }]
 */
export function strategieEcht(stand, { heute, horizontTage = 30, optionen = [] } = {}) {
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return { gelesen: false, grund: "Der Wochenplan ist in dieser Sitzung nicht geladen: öffne den Wochenplan, dann neu rechnen." };
  const abdeckung = wochenAbdeckung(stand.weeks, heute, horizontTage);
  const bis = plusTage(heute, horizontTage);
  const rz = realZustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von: heute, bis, mitRichter: false });
  const funktionen = [...new Set(rz.zustand.engagements.flatMap((e) => e.posten.map((p) => p.funktion)))].sort();
  const opt = liste(optionen).map((o, i) => ({
    id: `${o.art}-${i + 1}`, art: o.art, label: o.label, anzahl: Math.max(1, Math.trunc(Number(o.anzahl) || 1)), funktion: txt(o.funktion) || funktionen[0] || "",
    verfuegbarAb: plusTage(heute, Number(o.abTage) || 14),
    ...(Number.isFinite(Number(o.kosten)) && o.kosten !== "" && o.kosten != null ? { kosten: { betrag: Number(o.kosten), quelle: "Eingabe" } } : {}),
  }));
  const r = strategieVergleich({ mandat: rz.mandat, zustand: rz.zustand, heute, horizontTage, optionen: opt });
  return { gelesen: true, abdeckung, funktionen, stand: rz.stand, ergebnis: r, kopie: true, schreibt: false };
}
