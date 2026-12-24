// ============================================================
//  S6-PLANEN (23.12.2026, V5 §7.4) — LE JUGE DU BROUILLON : LA RÈGLE DU PLANSPIEL, PAS UNE DEUXIÈME.
//
//  Le brouillon (lib/planung/wochenVorschlag.js) juge la porte, les pièces, les 60 Std. et le repos. Ici on demande au moteur
//  du Planspiel (`besteKombination`) si la personne peut vraiment venir : véhicule et conducteur, trajet, lit.
//  RÉELLEMENT EXCLU (« nicht möglich ») : absent, déjà pris, gesperrt par l'app, Schicht finie. Repos sous 11 Std. et plus de 60 Std. : dits (`nachrang`), pas refusés.
//  UN LIT, UN VÉHICULE, UN CONDUCTEUR, DU MATÉRIEL S'ORGANISENT APRÈS LA PLANIFICATION : la personne reste proposée, après les autres
//  (`nachrang`), avec ce qu'il faut faire (« Bett noch buchen (470 km) »). Une source non lue : « zu bestätigen », dite aussi.
//
//  `richterBauen({ stand, matrix, jetzt })` → (week) => séance { pruefen, setzen } | null (état non lu).
//  Une séance suit UN brouillon : `setzen` y pose la personne retenue, pour que la suivante trouve son lit et son véhicule pris.
//  PUR : ni réseau, ni horloge (`jetzt` = minute epoch, passée), ni écriture. L'état reçu n'est jamais modifié.
//
//  La limite, dite : le brouillon remplit les places une à une. Tant qu'une place reste ouverte, un conducteur peut encore
//  arriver ; à la dernière, l'équipe entière doit en avoir un.
// ============================================================
import { besteKombination, REGELN } from "../../planspiel1215/host/plan1222/optimum/kombination.js";
import { scheinVon, montagDes } from "../../planspiel1215/host/plan1222/simkern/lesen.js";
import { weltStueckweise } from "./weltStuecke.js";
import { amStueck } from "../../../lib/planung/inRuhe.js";
import { plusTage, tagVon } from "../../v2/kern/zeit.js";
import { fahrMinuten } from "../../fahrgemeinschaft/fahrzeit.js";
import { planungsDistanz, MATRIX_ART } from "../../einsatzsteuerung/logic.js";
import { maByName } from "../../../lib/lohn.js";
import { clean } from "../../../lib/format.js";
import { normFunktion } from "../../../lib/funktionen.js";
import { dayDate, isoDay } from "../../../lib/dates.js";

export const URTEIL = Object.freeze({ JA: "moeglich", OFFEN: "zu_bestaetigen", NEIN: "nicht_moeglich" });
/** Ce qui empêche, en un mot : l'écran range et compte par ce code. */
export const HINDERNIS = Object.freeze({ PERSONAL: "personal", VORBEI: "vorbei" });

const liste = (x) => (Array.isArray(x) ? x : []);
const fnCode = (f) => { const n = normFunktion(f) || clean(f), m = /^\s*(\d{3})\b/.exec(n); return m ? m[1] : n; };   // = v2/personal/lesen (wocheLesen puis planLesen)
const naechte = (e) => (e.bett && liste(e.bett.naechte).length ? e.bett.naechte : [tagVon(e.segment.von)]);   // = kombination.js, naechteVon
const HINDERNIS_JE_CODE = { VORBEI: HINDERNIS.VORBEI };
const NOCH = { FAHRER: "Noch jemanden mit Führerschein einplanen", FAHRZEUG: "Fahrzeug noch organisieren", MATERIAL: "Material noch organisieren", SPAET: "Kommt erst nach dem Ende der Schicht an",
  RUHE: "Weniger als 11 Std. Ruhe zwischen zwei Schichten", WOCHE: "Mehr als 60 Std. in dieser Woche" };   // règle du Chef : dit avant le oui, la personne du bureau décide
export const BETT_BUCHEN = "BETT_BUCHEN";
const FAHRER_OFFEN = "Im Team fehlt noch jemand mit Führerschein";

/** Les distances de la matrice, par personne et adresse de Baustelle. Une distance devinée ne prouve rien : non lue. */
export function wegAus(matrix, ma, adresse) {
  if (!matrix || !ma) return null;
  const d = planungsDistanz(matrix, { art: MATRIX_ART.MA_BAU, von: clean(ma.start || ma.adresse), nach: clean(adresse) });
  if (d.km == null || !d.rankfaehig) return null;
  const km = Number(d.km);
  return Number.isFinite(km) ? { minuten: fahrMinuten(km), km, quelle: d.quelle || "Entfernungs-Matrix" } : null;
}

export function richterBauen({ stand = null, matrix = null, jetzt = null } = {}) {
  if (!stand || !Array.isArray(stand.weeks)) return () => null;
  const schritte = (week) => sitzung({ stand, matrix, jetzt, week });
  return Object.assign((week) => amStueck(schritte(week)), { schritte });   // `schritte` : la même séance, en laissant la main à l'écran (inRuhe.js)
}

function* sitzung({ stand, matrix, jetzt, week }) {
  if (!week || !Array.isArray(week.blocks) || !week.monday) return null;
  const montag = montagDes(isoDay(dayDate(week.monday, 0)));
  // la semaine AFFICHÉE (ou la copie du « Was wäre wenn ») à la place de celle de l'état
  const da = stand.weeks.some((w) => w && w.tag === week.tag);
  const weeks = da ? stand.weeks.map((w) => (w && w.tag === week.tag ? week : w)) : [...stand.weeks, week];
  let l; try { l = yield* weltStueckweise({ ...stand, weeks, week: null }, montag); } catch { return null; }
  if (!l.gelesen) return null;
  const welt = l.welt;
  const eVon = new Map(liste(welt.engagements).map((e) => [e.engagementId, e]));
  // « Ersatz » et « Was wäre wenn » : la copie n'a plus la personne qui part. Son véhicule et son lit se jugent comme au Planspiel
  // (`stoerung.ohnePersonen` : à remettre, libre après son départ), au lieu de disparaître avec elle.
  const fehlt = new Map();   // engagementId → [personId]
  const alt = stand.weeks.find((w) => w && w.tag === week.tag);
  if (alt && alt !== week) {
    let l0; try { l0 = yield* weltStueckweise({ ...stand, week: null }, montag); } catch { l0 = null; }
    if (l0 && l0.gelesen) {
      const jetztDa = new Set(liste(welt.personal.zuteilungen).map((z) => `${z.engagementId}|${z.ressourceId}`));
      for (const z of liste(l0.welt.personal.zuteilungen)) if (eVon.has(z.engagementId) && !jetztDa.has(`${z.engagementId}|${z.ressourceId}`)) fehlt.set(z.engagementId, [...new Set([...(fehlt.get(z.engagementId) || []), z.ressourceId])]);
      for (const e0 of l0.welt.engagements) if (e0.fahrzeug && fehlt.has(e0.engagementId) && !eVon.get(e0.engagementId).fahrzeug) eVon.set(e0.engagementId, { ...eVon.get(e0.engagementId), fahrzeug: { fahrer: [] } });
    }
  }
  const engagements = [...eVon.values()];
  const resVon = new Map(liste(welt.personal.ressourcen).map((r) => [r.id, r]));
  let zuteilungen = [...liste(welt.personal.zuteilungen)];
  let belegt = welt.fahrzeug ? [...liste(welt.fahrzeug.belegt)] : null;

  // Seules les Schichten du même moment ou de la même nuit partagent un véhicule ou un lit avec celle qu'on juge : les autres ne changent rien au
  // verdict (le banc le compare au plan entier) et coûteraient l'essentiel du temps.
  const naheJe = new Map();
  const nahe = (e) => {
    if (!naheJe.has(e)) { const n = new Set(naechte(e)); naheJe.set(e, engagements.filter((x) => x === e || (x.segment.von < e.segment.bis && e.segment.von < x.segment.bis) || naechte(x).some((t) => n.has(t)))); }
    return naheJe.get(e);
  };
  const engId = (p) => `${week.tag}|${p.bi}|${p.d}`;
  const personId = (name) => { const m = maByName(stand.sd || {}, name); return m && m.id ? String(m.id) : null; };

  // Celui qui part d'ICI peut travailler ailleurs (un échange, ou la Schicht du lendemain) : ses autres places restent prises. Sans cette borne le moteur
  // les croyait vides, y envoyait la personne jugée, et la refusait ici pour une raison étrangère.
  const abwesend = (pid, e) => {
    let von = e.segment.von - 1440, bis = e.segment.bis + 1440;
    for (const z of zuteilungen) {
      if (z.ressourceId !== pid || z.engagementId === e.engagementId) continue;
      if (z.segment.von < e.segment.bis && e.segment.von < z.segment.bis) return null;   // au même moment ailleurs : il n'est pas absent, son véhicule et son lit restent à lui
      if (z.segment.bis <= e.segment.von) von = Math.max(von, z.segment.bis); else bis = Math.min(bis, z.segment.von);
    }
    return { id: pid, von, bis };
  };

  // MA-2, 24.12 : qui passe sur une AUTRE Baustelle au même moment (un échange) ne dort plus dans la maison de celle-ci : son lit y est libre ces
  // nuits-là, dès que la Belegung est réécrite. Une maison sans Baustelle, ou un séjour sans fin écrite : rien ne dit qu'il part.
  const gleich = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();
  function bettenNachWechsel(e, pid) {
    const n = naechte(e), gehtWeg = (id) => { const dort = zuteilungen.filter((z) => z.ressourceId === id && z.engagementId !== e.engagementId).map((z) => eVon.get(z.engagementId)).filter((x) => x && naechte(x).some((t) => n.includes(t)));
      return dort.length > 0 && dort.every((x) => clean(x.baustelle) && !gleich(x.baustelle, e.baustelle)); };
    const weg = new Set((fehlt.get(e.engagementId) || []).filter((id) => id !== pid && gehtWeg(id))), wessen = new Map();
    if (!weg.size || !welt.betten || !Array.isArray(welt.betten.unterkuenfte)) return { betten: welt.betten, wessen };
    const unterkuenfte = welt.betten.unterkuenfte.map((u) => {
      if (!u || !clean(u.baustelle) || !gleich(u.baustelle, e.baustelle)) return u;
      const belegungen = liste(u.belegungen).flatMap((b) => {
        const von = String((b && b.von) || "").slice(0, 10), bis = String((b && b.bis) || "").slice(0, 10), id = String((b && b.maId) || "");
        if (!weg.has(id) || !von || !bis || !n.every((t) => von <= t && t <= bis)) return [b];
        wessen.set(u.id, id);
        const teile = [[von, plusTage(n[0], -1)], ...n.slice(1).map((t, i) => [plusTage(n[i], 1), plusTage(t, -1)]), [plusTage(n[n.length - 1], 1), bis]];
        return teile.filter(([x, y]) => x <= y).map(([x, y]) => ({ ...b, von: x, bis: y }));
      });
      return { ...u, belegungen };
    });
    return { betten: { ...welt.betten, unterkuenfte }, wessen };
  }

  /** Ce qui s'organise encore se note, et on redemande au moteur sans cette exigence : le verdict suivant dit aussi le lit et les km. */
  function pruefen(posten, name) {
    const id = engId(posten), noch = schichtNoch.has(id) ? [schichtNoch.get(id)] : [], ohneX = new Set(noch.map((n) => n.code));   // « Fahrzeug fehlt » vaut pour toute la Schicht : demandé une fois
    for (;;) {
      const u = einmal(posten, name, ohneX);
      if (u.weich && !ohneX.has(u.weich)) { ohneX.add(u.weich); const n = { code: u.weich, text: u.text }; noch.push(n); if (u.text === NOCH.FAHRZEUG) schichtNoch.set(id, n); continue; }
      const rein = { ...u }; delete rein.weich; delete rein.text;
      if (u.weich) return { ...rein, stand: URTEIL.OFFEN, nachrang: true, gruende: noch };
      return !noch.length || rein.stand === URTEIL.NEIN ? rein : { ...rein, stand: URTEIL.OFFEN, nachrang: true, gruende: [...noch, ...rein.gruende.filter((g) => !noch.some((n) => n.code === g.code))] };
    }
  }
  const schichtNoch = new Map(), schichtRaus = new Map();   // schichtRaus : dans l'équipe posée, qui ne peut pas (malade, gesperrt) : sa place ne juge pas les autres
  function einmal(posten, name, ohneX) {
    const e = eVon.get(engId(posten)), ma = maByName(stand.sd || {}, name), id = personId(name);
    if (!e || !id || !resVon.has(id)) return { stand: URTEIL.OFFEN, gruende: [{ code: "NICHT_GELESEN", text: "Fahrt, Bett und Fahrzeug nicht geprüft" }], km: null, minuten: null, fahrzeug: null, unterkunft: null };
    const fn = fnCode(posten.funktion);
    const raus = schichtRaus.get(e.engagementId) || new Set(), drin = (z) => z.engagementId !== e.engagementId || !raus.has(z.ressourceId);
    const team = zuteilungen.filter((z) => z.engagementId === e.engagementId && drin(z));
    // l'équipe déjà posée et CETTE place : la demande jugée ; le reste du plan ne bouge pas
    const zahl = new Map();
    for (const z of team) zahl.set(z.rolle, (zahl.get(z.rolle) || 0) + 1);
    zahl.set(fn, (zahl.get(fn) || 0) + 1);
    const soll = liste(e.posten).reduce((n, p) => n + (Number(p.anzahl) || 0), 0);
    const letzte = [...zahl.values()].reduce((a, b) => a + b, 0) >= soll;
    const nur = new Set([...team.map((z) => z.ressourceId), id]);
    const schein = scheinVon(stand, e.segment.bis);
    let fahrerOffen = false;
    const fuehrerscheine = (pid) => { const s = schein(pid); if (!letzte && s === "ungueltig") return "unbekannt"; return s; };
    if (e.fahrzeug && !letzte && [...nur].every((pid) => schein(pid) === "ungueltig")) fahrerOffen = true;
    const mitFz = e.fahrzeug && !ohneX.has("FAHRZEUG");
    const eng = { ...e, posten: [...zahl].map(([funktion, anzahl]) => ({ funktion, anzahl })), teilbar: false,
      ...(e.fahrzeug ? { fahrzeug: !mitFz ? null : { ...e.fahrzeug, fahrer: [...nur].map((pid) => ({ personId: pid, fuehrerschein: fuehrerscheine(pid) })) } } : {}) };
    const um = nahe(e), umIds = new Set(um.map((x) => x.engagementId));
    const { betten, wessen } = bettenNachWechsel(e, id);
    const w = { ...welt, betten, ...(ohneX.has("MATERIAL") ? { material: null } : {}), engagements: um.map((x) => (x === e ? eng : x)),
      personal: { ...welt.personal, ...(ohneX.has("RUHE") ? { regeln: { ...(welt.personal.regeln || {}), ruheMinuten: 0 } } : {}), ressourcen: [...nur].map((x) => resVon.get(x)).filter(Boolean), zuteilungen: zuteilungen.filter((z) => drin(z) && (nur.has(z.ressourceId) || umIds.has(z.engagementId))) },
      fahrzeug: welt.fahrzeug ? { ...welt.fahrzeug, belegt: belegt.filter((z) => z && z.segment && z.segment.von < e.segment.bis && e.segment.von < z.segment.bis) } : welt.fahrzeug };
    const weggegangen = [...(fehlt.get(e.engagementId) || []), ...raus].filter((pid) => pid !== id).map((pid) => abwesend(pid, e)).filter(Boolean), ohne = weggegangen.length ? { ohnePersonen: weggegangen } : {};
    const weg = wegAus(matrix, ma, posten.adresse);
    const r = besteKombination(w, ohne, { umfang: [e.engagementId], anzahl: 1, ...(ohneX.has("WOCHE") ? { regeln: { wocheMaxMinuten: Infinity } } : {}), nebenwirkungen: false, fuehrerscheine,
      jetzt: !ohneX.has("SPAET") && jetzt != null && e.segment.bis > jetzt ? jetzt : null,   // une Schicht passée se complète encore : pas d'horloge
      wege: (pid) => (pid === id ? weg : null) });
    const basis = { km: weg ? weg.km : null, minuten: weg ? weg.minuten : null, fahrzeug: null, unterkunft: null };
    const noch = (code, text) => ({ ...basis, weich: code, text });
    const nein = (hindernis, text, schichtweit = false) => ({ ...basis, stand: URTEIL.NEIN, hindernis, schichtweit, gruende: [{ code: hindernis, text }] });
    const o = r.optionen[0], wahl = o && o.wahl.find((x) => x.engagementId === e.engagementId);
    const b = wahl && wahl.besetzung.find((x) => x.personId === id && x.neu);
    if (!wahl || !b || wahl.zustand === "nicht_moeglich") {
      const k = r.kandidaten.find((x) => x.personId === id && x.engagementId === e.engagementId && x.stand === "ausgeschlossen" && x.gruende.length);
      const offen = r.offen.find((x) => x.engagementId === e.engagementId);
      // quelqu'un de l'équipe ne tient plus SA place (malade, gesperrt pour sa fonction) : elle s'ouvre, elle ne rend pas les autres « nicht möglich »
      const krank = team.filter((z) => z.ressourceId !== id && r.kandidaten.some((x) => x.engagementId === e.engagementId && x.personId === z.ressourceId && x.funktion === z.rolle && x.stand === "ausgeschlossen")).map((z) => z.ressourceId);
      if (!k && krank.length) { schichtRaus.set(e.engagementId, new Set([...raus, ...krank])); return einmal(posten, name, ohneX); }
      const g = k ? k.gruende[0] : null, u = offen && offen.gruende.find((x) => x.code !== "KEIN_KANDIDAT");
      if (u && u.code === "VORBEI") return nein(HINDERNIS.VORBEI, u.text, true);
      if (u && u.code === "MATERIAL_FEHLT") return noch("MATERIAL", NOCH.MATERIAL);
      if (g && g.code === "ZU_SPAET" && k.gruende.every((x) => x.code === "ZU_SPAET")) return noch("SPAET", NOCH.SPAET);
      if (g && k.gruende.every((x) => (x.code === "RUHE" || x.code === "WOCHE") && !ohneX.has(x.code))) return noch(g.code, NOCH[g.code]);
      if (g && g.code !== "NICHT_IN_OPTION") return nein(HINDERNIS_JE_CODE[g.code] || HINDERNIS.PERSONAL, k.gruende.map((x) => x.text).join("; "));
      const fz = r.fahrzeuge.filter((x) => x.engagementId === e.engagementId && x.stand === "ausgeschlossen");
      const fahrer = fz.some((x) => x.gruende.some((y) => y.code === "FAHRER_FEHLT"));
      if (mitFz) return noch("FAHRZEUG", fahrer ? NOCH.FAHRER : NOCH.FAHRZEUG);
      return nein(HINDERNIS.PERSONAL, (u && u.text) || "geht in dieser Schicht nicht");
    }
    const wer = b.unterkunft && b.unterkunft.art === "frei" ? wessen.get(b.unterkunft.hausId) : null, wechselt = wer ? liste(stand.sd && stand.sd.mitarbeiter).find((m) => m && String(m.id) === wer) || {} : null;
    const unterkunft = b.unterkunft ? { art: b.unterkunft.art, text: wechselt ? `Bett von ${wechselt.name || "der Person, die wechselt,"} wird frei: Belegung noch umschreiben` : b.unterkunft.text } : null;
    const bettFehlt = !!unterkunft && unterkunft.art === "suchen";
    const fahrzeug = wahl.fahrzeug ? { art: wahl.fahrzeug.art, id: wahl.fahrzeug.fahrzeugId, fahrerId: wahl.fahrzeug.fahrerId, sicher: wahl.fahrzeug.sicher, text: wahl.fahrzeug.text } : null;
    const gruende = [];
    if (!b.sicher) gruende.push({ code: "PERSON", text: b.gruende.map((x) => x.text).join("; ") });
    if (bettFehlt) gruende.push({ code: BETT_BUCHEN, text: "Bett noch buchen", km: weg ? weg.km : null });
    if (!weg) gruende.push({ code: "WEG", text: !matrix ? "Entfernung nicht gelesen" : !clean(ma && (ma.start || ma.adresse)) ? "Entfernung nicht berechnet: bei der Person ist keine Adresse eingetragen" : !clean(posten.adresse) ? "Entfernung nicht berechnet: bei der Baustelle ist keine Adresse eingetragen" : "Entfernung noch nicht gemessen" });   // S1 24.12 (N1) : warum sie fehlt ; « nicht gelesen » nur, wenn die Matrix selbst nicht da ist
    if (unterkunft && (unterkunft.art === "frei" || unterkunft.art === "nicht_gelesen")) gruende.push({ code: "BETT", text: unterkunft.text });
    if (fahrerOffen && mitFz) gruende.push({ code: "FAHRER", text: FAHRER_OFFEN });
    else if (fahrzeug && !fahrzeug.sicher) gruende.push({ code: "FAHRZEUG", text: fahrzeug.text });
    if (!welt.fahrzeug) gruende.push({ code: "FAHRZEUG", text: "Fahrzeuge nicht gelesen" });
    return { ...basis, stand: gruende.length ? URTEIL.OFFEN : URTEIL.JA, ...(bettFehlt ? { nachrang: true } : {}), gruende, fahrt: b.fahrt ? b.fahrt.art : null, fahrzeug, unterkunft };
  }

  function setzen(posten, name, urteil = null) {
    const e = eVon.get(engId(posten)), id = personId(name);
    if (!e || !id) return;
    schichtNoch.clear(); schichtRaus.delete(e.engagementId);
    zuteilungen = [...zuteilungen, { ressourceId: id, engagementId: e.engagementId, segment: { ...e.segment }, rolle: fnCode(posten.funktion) }];
    const f = urteil && urteil.fahrzeug;
    if (belegt && f && f.id && f.art !== "bleibt") {   // le véhicule pris ici ne l'est pas ailleurs au même moment ; un choix plus récent de la même Schicht remplace l'ancien
      belegt = belegt.filter((z) => !(z && z.entwurf === e.engagementId));
      belegt = [...belegt, { ressourceId: f.id, engagementId: e.engagementId, personId: f.fahrerId || id, segment: { ...e.segment }, rolle: "fahrzeug", entwurf: e.engagementId }];
    }
  }
  return { pruefen, setzen, nichtGelesen: [...l.nichtGelesen, ...(welt.fahrzeug ? [] : ["Fahrzeuge"]), ...(welt.betten ? [] : ["Unterkünfte"]), ...(matrix ? [] : ["Entfernungen"])], wochen: { von: montag, bis: plusTage(montag, 6) }, regeln: REGELN };
}
