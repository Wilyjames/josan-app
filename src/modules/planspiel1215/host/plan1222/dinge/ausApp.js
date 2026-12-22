// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — DE LA SEMAINE RÉELLE AU GRAPHE : `weltAusApp` construit la forme de graph.js. Rien n'est lu ici
//  (laden.js lit), rien n'est écrit, aucune horloge. Aucun calcul neuf : chaque chiffre vient d'une fonction que l'app utilise déjà.
//   · les Einsätze, leurs heures, leur projet  : leitstand/kette.js wocheMessenVoll (la mesure du Leitstand) ;
//   · le chemin de chaque Einsatz (maillons)   : l'état commun `stand.schichten` (fenêtre STUNDE) quand il est là ; sinon LA même
//                                                règle, wahrheit.js schichtWeg + freigabeStufe ;
//   · postes, candidats, conditions, véhicule… : v2/anschluss/echt.js `lauf` (la semaine déjà jugée, sans paie) ;
//   · LV                                       : projekte/lvVerbrauch1213.js losVerbrauch (tous les Abrufe), codes par LV_GRUPPEN.
//  Une source absente → « nicht gelesen ». Un motif d'absence ne sort jamais : « nicht verfügbar ». Aucun identifiant dans un texte.
// ============================================================
import { wocheMessenVoll, projektSoll, wochenAnteil } from "../../../../zwillingRegler/leitstand/kette.js";
import { aktiveProjekte } from "../../../../zwillingRegler/leitstand/lvAbrufe.js";
import { schichtWeg, freigabeStufe } from "../../../../zwillingRegler/kettePremium/wahrheit.js";
import { losVerbrauch } from "../../../../projekte/lvVerbrauch1213.js";
import { LV_GRUPPEN, gruppenTitel } from "../../../../projekte/sollLvGruppen1212.js";
import { trackerParameter } from "../../../../projekte/trackerEinstellungen.js";
import { hausAktiv } from "../../../../v2/ressourcen/betten.js";
import { namenTafel, namenFuer, namenErsetzen } from "../../../../v2/anschluss/namenSicht.js";
import { dayDate, isoDay } from "../../../../../lib/dates.js";
import { LEITSTAND_TEILE } from "../quellen/halten.js";
import { kwText } from "../../../../../lib/hotfixLesbar1215.js";
import { deckendeAbwesenheit } from "../../../../abwesenheit/deckung.js";
import { antwortVon, gesendetAm, berlinMs, uhr } from "./antwort.js";
import { NG, BEDINGUNGEN, txt, liste, zahl, did, tagPlus, anzahl } from "./_form.js";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
export const NACHWEIS_VORLAUF = 30;   // jours : un Nachweis qui expire dans ce délai est déjà « offen »
export const montagVon = (week) => { try { const d = dayDate(week && week.monday, 0); return d ? isoDay(d) || null : null; } catch { return null; } };

const ok = (text) => ({ zustand: "ok", text }), ng = (text) => ({ zustand: "unbekannt", text: text || NG }), ohne = (text) => ({ zustand: "ohne", text });

/** Les motifs du moteur du personnel → un mot simple. Un motif d'absence n'est jamais dit. */
const GRUND_WORT = Object.freeze({
  FUNKTION_FEHLT: ["rot", "Funktion nicht hinterlegt"], SCHEIN_ABGELAUFEN: ["rot", "Nachweis abgelaufen"], DOSSIER_GESPERRT: ["rot", "Unterlagen gesperrt"], GESPERRT: ["rot", "gesperrt"], NICHT_VERFUEGBAR: ["rot", "nicht verfügbar"],
  BAUSTELLE_NICHT_ZUGELASSEN: ["rot", "für diese Baustelle nicht zugelassen"], RUHE: ["rot", "Ruhezeit zu kurz"], AUSSERHALB_VERFUEGBARKEIT: ["rot", "außerhalb der gemeldeten Verfügbarkeit"],
  NACHWEIS_ABGELAUFEN_OFFEN: ["offen", "Nachweis abgelaufen, bitte klären"], NACHWEIS_OFFEN: ["offen", "Nachweis nicht bestätigt"], NACHWEIS_FEHLT_OFFEN: ["offen", "Nachweis nicht erfasst"], SCHEIN_NICHT_GELESEN: ["offen", "Nachweis nicht gelesen"], VERFUEGBARKEIT_OFFEN: ["offen", "Verfügbarkeit nicht gemeldet"],
});
const STILL = new Set(["IN_LOESUNG_ANDERSWO", "ANDERWEITIG_EINGEPLANT"]);   // le double emploi est jugé contre le plan réel (geteilt.js), pas contre la proposition du moteur
const worte = (codes) => [...new Set(liste(codes).filter((c) => !STILL.has(c)).map((c) => (GRUND_WORT[c] || ["offen", "bitte klären"])[1]))];

function kandidatenAus(slot) {
  if (!slot || !Array.isArray(slot.kandidaten)) return null;
  const out = [];
  for (const k of slot.kandidaten) {
    if (k.zulaessig) out.push({ person: k.ressourceId, art: k.sicher ? "sofort" : "klaeren", gruende: worte(k.gruende) });
    else if (liste(k.gruende).length && k.gruende.every((c) => STILL.has(c))) out.push({ person: k.ressourceId, art: "anderswo", gruende: [] });
  }
  return out;
}

/** « Person in Regel » : ce que le moteur dit des personnes INSCRITES, poste par poste. */
/** `zugesagt` : qui a confirmé CETTE Schicht — une disponibilité non déclarée n'est alors plus une question. */
function personRegel(team, slots, quellen, zugesagt = new Set()) {
  if (!team.length) return ohne("niemand eingeteilt");
  let rot = [], offen = [], gesehen = 0;
  for (const z of team) {
    const slot = slots.find((s) => s.funktion === z.rolle), k = slot && liste(slot.kandidaten).find((x) => x.ressourceId === z.ressourceId);
    if (!k) continue;
    gesehen += 1;
    for (const c of liste(k.gruende)) { if (STILL.has(c) || (c === "VERFUEGBARKEIT_OFFEN" && zugesagt.has(String(z.ressourceId)))) continue; const w = GRUND_WORT[c] || ["offen", "bitte klären"]; (w[0] === "rot" ? rot : offen).push(w[1]); }
  }
  const sagen = (l) => [...new Set(l)].join(", ");
  if (rot.length) return { zustand: "rot", text: sagen(rot) };
  if (offen.length) return { zustand: "offen", text: sagen(offen) };
  const fehlt = ["Qualifikationen", "Mitarbeiter-Dokumente"].filter((q) => quellen && quellen[q] && quellen[q] !== "gelesen");
  if (gesehen < team.length || (quellen && quellen.Qualifikationen !== "gelesen")) return ng(fehlt.length ? `${fehlt.join(", ")}: ${NG}` : NG);
  return fehlt.length ? ng(`Qualifikationen in Ordnung, ${fehlt.join(", ")}: ${NG}`) : ok("alle Nachweise in Ordnung");
}

/** Un domaine jugé (véhicule, lit, matériel) → une condition. « Nicht gelesen » seul n'est ni rouge ni vert. */
function ausDomaene(v, p, gut, rein) {
  if (!p || p.geprueft !== true) { const g = txt(p && p.grund); return !g || /nicht gelesen/i.test(g) ? ng(g) : ohne(g); }
  if (!v) return ng();
  if (v.zustand === "bereit") return ok(gut);
  const echte = liste(v.gruende).filter((g) => !["QUELLE_NICHT_GELESEN", "DATEN_FEHLEN"].includes(g.code)), ungelesen = Object.entries(v.quellen || {}).filter(([, z]) => z !== "gelesen").map(([q]) => q);
  const text = rein([...new Set(echte.map((g) => txt(g.text)))].slice(0, 3).join("; "));
  if (v.zustand === "nicht_moeglich") return { zustand: "rot", text: text || "nicht möglich" };
  if (!echte.length && ungelesen.length) return ng(`${ungelesen.join(", ")}: ${NG}`);
  return { zustand: "offen", text: text || "zu bestätigen" };
}

const LN_BELEGT = new Set(["akzeptiert", "unterschrieben", "abgeleitet"]);
function lnVon(lnState, key, eins, datumIso, heute) {
  if (!istObj(lnState)) return null;
  if (eins.length && eins.every((x) => x.e.ln === true)) return { zustand: "ohne", text: "kein Leistungsnachweis nötig" };
  const st = istObj(lnState[key]) ? txt(lnState[key].st) : "";
  if (LN_BELEGT.has(st)) return ok({ akzeptiert: "akzeptiert", unterschrieben: "unterschrieben", abgeleitet: "aus dem digitalen Nachweis" }[st]);
  if (st === "abgelehnt") return { zustand: "rot", text: "zurückgewiesen, Korrektur nötig" };
  if (datumIso > heute) return null;   // la Schicht n'a pas eu lieu : aucun LN n'est attendu
  return { zustand: "offen", text: { hochgeladen: "eingegangen, noch nicht geprüft", geprueft: "geprüft, noch nicht akzeptiert", digital: "digital begonnen, noch nicht unterschrieben", angefordert: "angefordert, noch nicht eingegangen" }[st] || "noch nicht eingegangen" };
}

function lvVon(p, nachtraege) {
  if (!Array.isArray(p.lose)) return Array.isArray(p.positionen) ? null : [];
  const je = new Map(), nr0 = (x) => txt(x).replace(/\.+$/, "");
  for (const los of p.lose.filter(Boolean)) {
    const einheit = new Map(liste(los.positionen).filter(Boolean).map((x) => [nr0(x.nr), txt(x.einheit)]));
    for (const z of losVerbrauch(los, { nachtraege: liste(nachtraege) })) {
      const x = je.get(z.nr) || { nr: z.nr, text: gruppenTitel(z.kurztext), einheit: einheit.get(z.nr) || "", soll: 0, verbraucht: 0, codes: (LV_GRUPPEN.find((g) => g.art === "pool" && g.nr === z.nr) || { codes: [] }).codes.slice() };
      x.soll += z.soll; x.verbraucht += z.verbraucht; je.set(z.nr, x);
    }
  }
  // une position sans quantité et jamais consommée ne dit rien : elle ne se dessine pas
  return [...je.values()].filter((x) => x.soll > 0 || x.verbraucht > 0).map((x) => ({ ...x, soll: Math.round(x.soll * 1000) / 1000, verbraucht: Math.round(x.verbraucht * 1000) / 1000 }));
}

/**
 * @param q.daten       la lecture du Leitstand (weeks, lnState, istState, wahr, projekte, lvMeldungen, stand)
 * @param q.lauf        la semaine jugée (echt.js lauf) ou null
 * @param q.app         l'état déposé (appStand) : fuhrpark, qualis, sd… ou null
 * @param q.stand       l'état commun de la fenêtre STUNDE ou null
 * @param q.nachtraege  state:nachtraege ou null ; q.vorgaenge : dossiers en cours ([{ id, ablauf, titel, zustand, bezug }]) ou null
 * @param o { heute, montag, profil, selbst }
 */
export function weltAusApp({ daten = null, lauf = null, app = null, stand = null, nachtraege = null, vorgaenge = null, lnFristTage = null, zusagen = null } = {}, { jetzt = null, heute = "", montag = null, profil = null, selbst = null } = {}) {
  const weeks = daten && Array.isArray(daten.weeks) ? daten.weeks : app && Array.isArray(app.weeks) ? app.weeks : null;
  const gelesen0 = { plan: !!weeks, projekte: false, lv: false, nachtraege: Array.isArray(nachtraege), fahrzeuge: false, unterkuenfte: false, material: false, nachweise: false, ln: false, vorgaenge: Array.isArray(vorgaenge) };
  const ziel = montag || (stand && stand.fenster && stand.fenster.montag) || null;
  const week = weeks ? weeks.find((w) => (ziel ? montagVon(w) === ziel : (() => { const m = montagVon(w); return m && m <= heute && heute <= tagPlus(m, 6); })())) : null;
  const von = week ? montagVon(week) : ziel;
  const kopf = { gelesenAm: (daten && daten.stand) || (stand && stand.gelesenAm) || null, kw: von ? kwText(von) || null : null, von, bis: von ? tagPlus(von, 6) : null, heute, jetzt, lnFristTage: zahl(lnFristTage) };
  if (!week) return { ...kopf, gelesen: { ...gelesen0, plan: false }, projekte: [], schichten: [], personen: [], fahrzeuge: [], unterkuenfte: [], material: [], nachweise: [], vorgaenge: null };

  const projekteRoh = daten ? aktiveProjekte(daten.projekte) : [], projekteGelesen = !!daten && (Array.isArray(daten.lvMeldungen) || projekteRoh.length > 0);
  // le Leitstand ne lit les projets que pour ces profils : ailleurs ce n'est pas une lecture tombée, c'est un droit
  const ohneRecht = !projekteGelesen && !!profil && !LEITSTAND_TEILE.lvMeldungen.profile.includes(profil);
  const lnState = daten && istObj(daten.lnState) ? daten.lnState : null, wahr = daten && istObj(daten.wahr) ? daten.wahr : null;
  const m = wocheMessenVoll(week, { projekte: projekteRoh, vorschau: true });
  const gemein = new Map(liste(stand && stand.schichten).map((x) => [String(x.id), x]));
  const standProjekt = new Map(liste(stand && stand.projekte).map((x) => [String(x.id), x]));
  // le même Einsatz dans l'état commun : par son id, sinon par sa place dans le plan (la règle de STUNDE quand l'id porte un nom)
  const gem = (e) => gemein.get(String(e.id)) || gemein.get(`${e.weekTag}_${e.block}_${e.tag}_${e.pi}`) || null;
  const wegVon = (e) => {
    const g = gem(e), eigen = wegEigen(e);
    if (!g || !istObj(g.stufen)) return eigen;
    // une Schicht que la gare compte déjà : ce que la gare n'a pas lu reste « nicht gelesen » ici aussi (une seule source).
    // une Schicht à venir n'a pas encore de réponse aux maillons 4 et 5 dans l'état commun : « offen », pas « nicht gelesen »
    return Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [n, g.stufen[n] != null ? g.stufen[n] : g.gezaehlt !== true && g.verlorenAn == null && eigen[n] === "offen" ? "offen" : null]));
  };
  const wegEigen = (e) => {
    const w = schichtWeg(e, week.tag || e.weekTag, { durch: wahr ? wahr.durch : null, ist: wahr ? wahr.ist : null, anwesen: wahr ? wahr.anwesen : null, ln: lnState });
    const gelesen4 = !!wahr || !!lnState;
    return { 1: "ja", 2: w[2], 3: w[3], 4: gelesen4 ? w[4] : w[4] === "nein" ? "nein" : null, 5: lnState ? w[5] : null, 6: daten && istObj(daten.istState) ? freigabeStufe(w[5], daten.istState[e.id]) : null, 7: null };
  };

  // --- la semaine jugée, par engagement (« semaine|Kasten|jour » : la même clé que le LN et les verdicts V2)
  const E = lauf && lauf.a && lauf.a.eingabe ? lauf.a.eingabe : null, WE = lauf && lauf.welt ? lauf.welt : null;
  const bedarf = new Map(liste(E && E.bedarfe).map((b) => [b.engagementId, b])), je = new Map(liste(lauf && lauf.g && lauf.g.jeEngagement).map((x) => [x.engagementId, x])), eng = new Map(liste(WE && WE.engagements).map((x) => [x.engagementId, x]));
  const teamVon = new Map(); for (const z of liste(E && E.zuteilungen)) if (!z.zweitfunktion) { if (!teamVon.has(z.engagementId)) teamVon.set(z.engagementId, []); teamVon.get(z.engagementId).push(z); }
  const F = WE && WE.fahrzeug && Array.isArray(WE.fahrzeug.fahrzeuge) ? WE.fahrzeug : null, B = WE && WE.betten && Array.isArray(WE.betten.unterkuenfte) ? WE.betten : null, M = WE && WE.material && Array.isArray(WE.material.artikel) ? WE.material : null;
  const belegt = new Map(); for (const b of liste(F && F.belegt)) if (b.personId) { if (!belegt.has(String(b.personId))) belegt.set(String(b.personId), []); belegt.get(String(b.personId)).push(b); }
  const haeuser = liste(B && B.unterkuenfte).filter((u) => { try { return hausAktiv(u); } catch { return false; } });

  let tafel = null; try { tafel = namenTafel(app || {}); } catch { tafel = null; }
  const nameVon = (id, roh = null) => { const wer = tafel && tafel.personen ? tafel.personen.get(String(id)) : null; return namenFuer(wer || (roh ? { id, name: roh } : null), profil, selbst); };
  // un texte du moteur : les noms selon le droit de lire, puis toute parenthèse qui porte une clé technique retirée
  const rein = (t) => txt((tafel ? namenErsetzen(t, tafel, profil, selbst) : t).replace(/\s*\([^()]*[:|][^()]*\)/g, ""));

  const gruppen = new Map();
  for (const x of m.einsaetze) { const k = `${week.tag || x.e.weekTag}|${x.e.block}|${x.e.tag}`; if (!gruppen.has(k)) gruppen.set(k, []); gruppen.get(k).push(x); }
  // une Schicht entièrement vide n'a aucun Einsatz : elle vient du besoin jugé
  for (const b of bedarf.values()) if (!gruppen.has(b.engagementId) && txt(b.engagementId).startsWith(`${week.tag}|`)) gruppen.set(b.engagementId, []);

  const personen = new Map(), genutzteFz = new Set(), genutzteHaus = new Set(), genutzteMat = new Map(), projektId = new Map(projekteRoh.map((p) => [txt(p.titel) || txt(p.id), String(p.id)]));
  const ortProjekt = (ort) => { const p = projekteRoh.find((x) => liste(x.baustellen).some((b) => gleich(b, ort))); return p ? String(p.id) : ort ? `baustelle:${ort}` : null; };
  const schichten = [];
  for (const [k, eins] of gruppen) {
    const b = bedarf.get(k), tagNr = Number(k.split("|")[2]), datum = eins.length ? eins[0].iso : tagPlus(von, tagNr);
    if (!(datum >= von && datum <= kopf.bis)) continue;
    const baustelle = txt(eins.length ? eins[0].e.baustelle : b && b.baustelle), g0 = eins.length ? gem(eins[0].e) : null;
    const j = je.get(k), dom = (j && j.domaene) || {}, pr = (lauf && lauf.pruef && lauf.pruef[k]) || null;
    const slots = liste(dom.personal && dom.personal.detail && dom.personal.detail.teams).flatMap((t) => liste(t.posten)), team = teamVon.get(k) || [];
    // les postes : le besoin écrit, rempli par le PLAN (jamais par la proposition du moteur)
    const posten = [];
    if (b) {
      const frei = [...team], jeFunktion = new Map();
      for (const p of liste(b.posten)) for (let i = 0; i < (Number(p.anzahl) || 0); i += 1) {
        const nr = jeFunktion.get(p.funktion) || 0; jeFunktion.set(p.funktion, nr + 1);
        const z = frei.findIndex((y) => y.rolle === p.funktion), wer = z >= 0 ? frei.splice(z, 1)[0].ressourceId : null;
        const e = eins.find((y) => txt(y.e.funktion).split(/\s+/)[0] === txt(p.funktion)), slot = slots.filter((s) => s.funktion === p.funktion)[nr] || slots.find((s) => s.funktion === p.funktion);
        posten.push({ funktion: e ? txt(e.e.funktion) : txt(p.funktion), person: wer == null ? null : String(wer), kandidaten: kandidatenAus(slot) });
      }
      for (const z of frei) posten.push({ funktion: txt(z.rolle), person: String(z.ressourceId), kandidaten: null });   // inscrit au-delà du besoin : montré, jamais perdu
    } else for (const x of eins) posten.push({ funktion: txt(x.e.funktion), person: x.stufen[2] ? txt(x.e.maId) || `name:${txt(x.e.name).toLowerCase()}` : null, kandidaten: null });
    // inscrit au plan mais plus compté (malade, absent) : le poste est vide ET on sait qui remplacer ; une fois par personne
    const wessen = (x) => txt(x.e.maId) || `name:${txt(x.e.name).toLowerCase()}`, da = new Set(posten.map((p) => p.person).filter(Boolean));
    for (const x of eins) {
      if (!txt(x.e.name) || /^(storniert|ausfall)/i.test(txt(x.e.wirk)) || da.has(wessen(x))) continue;   // une Schicht annulée n'a personne à remplacer
      const p = posten.find((y) => !y.person && !y.fehlt && txt(y.funktion).split(/\s+/)[0] === txt(x.e.funktion).split(/\s+/)[0]); if (p) { p.fehlt = wessen(x); da.add(p.fehlt); }
    }
    // la case vide du plan où ce poste attend quelqu'un : la référence que la main demande ; sans elle, on ne propose pas d'y écrire
    const [kb, kt] = k.split("|").slice(1).map(Number), leere = liste(liste(week.blocks)[kb] && week.blocks[kb].pers).map((p, pi) => ({ pi, z: (p && liste(p.perDay)[kt]) || null })).filter((x) => x.z && txt(x.z.funktion) && !txt(x.z.gemeldet) && !txt(x.z.abgerechnet));
    for (const p of posten) if (!p.person && !p.fehlt) { const i = leere.findIndex((x) => txt(x.z.funktion).split(/\s+/)[0] === txt(p.funktion).split(/\s+/)[0]); if (i >= 0) p.zelle = { weekTag: week.tag, block: kb, tag: kt, pi: leere.splice(i, 1)[0].pi }; }
    for (const x of eins) { const id = txt(x.e.maId) || `name:${txt(x.e.name).toLowerCase()}`; if (!personen.has(id)) personen.set(id, { id, name: nameVon(id, x.e.name) }); }
    for (const p of posten) if (p.person) { if (!personen.has(p.person)) personen.set(p.person, { id: p.person, name: nameVon(p.person) }); }
    for (const p of posten) for (const c of liste(p.kandidaten)) if (!personen.has(c.person)) personen.set(c.person, { id: c.person, name: nameVon(c.person), nurKandidat: true });

    const seg = b ? b.segment : null, wer = new Set(posten.map((p) => p.person).filter(Boolean));
    const fz = [...new Set([...wer].flatMap((id) => liste(belegt.get(id))).filter((z) => seg && z.segment && z.segment.von < seg.bis && seg.von < z.segment.bis).map((z) => String(z.ressourceId)))];
    fz.forEach((x) => genutzteFz.add(x));
    const hs = haeuser.filter((u) => txt(u.baustelle) && gleich(u.baustelle, baustelle)).map((u) => String(u.id)); hs.forEach((x) => genutzteHaus.add(x));
    const mat = liste(eng.get(k) && eng.get(k).material).map((x) => ({ id: txt(x.artikelId) || `name:${txt(x.name).toLowerCase()}`, name: txt(x.name), menge: zahl(x.menge) }));
    for (const x of mat) if (!genutzteMat.has(x.id)) genutzteMat.set(x.id, x.name);

    const bed = {
      person_regel: j ? personRegel(team, slots, E.quellen, new Set(eins.filter((x) => wegVon(x.e)[3] === "ja").map((x) => txt(x.e.maId)))) : ng(),
      einweisung: ng(), fahrt: ng(), kraftstoff: ng(), system: ng(),
      fahrzeug: ausDomaene(dom.fahrzeug, pr && pr.fahrzeug, fz.length ? anzahl(fz.length, "Fahrzeug zugeordnet", "Fahrzeuge zugeordnet") : "Fahrzeug möglich", rein),
      unterkunft: ausDomaene(dom.bett, pr && pr.bett, "Betten reichen", rein), material: ausDomaene(dom.material, pr && pr.material, "Material reicht", rein),
    };
    // l'état commun a lu la file des cas : un cas ouvert bloque ; « frei » répond seulement là où rien d'autre n'a été lu
    const cs = eins.map((x) => gem(x.e)).filter(Boolean).map((x) => x.bedingungen || {});
    for (const { key } of BEDINGUNGEN) {
      if (cs.some((c) => c[key] === "blockiert")) { if (bed[key].zustand !== "rot") bed[key] = { zustand: "rot", text: "offener Fall in der Liste" }; } else if (bed[key].zustand === "unbekannt" && bed[key].text === NG && cs.length && cs.every((c) => c[key] === "frei")) bed[key] = ok("kein offener Fall");
    }
    // sans projet lu : la Baustelle porte la chaîne, sous le même id que l'état commun (« baustelle:<nom> »)
    const pk = g0 && g0.projekt != null ? String(g0.projekt) : eins.length ? projektId.get(eins[0].projekt) || `baustelle:${txt(eins[0].projekt) || baustelle}` : ortProjekt(baustelle);
    const e0 = eins.length ? eins[0].e : null, zeit = e0 && txt(e0.von) && txt(e0.bis) ? `${txt(e0.von)}–${txt(e0.bis)}` : null;
    const a0 = e0 ? uhr(e0.von) : null, z0 = e0 ? uhr(e0.bis) : null, beginnMs = berlinMs(datum, a0), endeMs = a0 == null || z0 == null ? null : berlinMs(datum, z0 <= a0 ? z0 + 1440 : z0);
    // l'absence accordée qui couvre ce jour (la règle de l'app) ; une Schicht confirmée reste confirmée
    const weg = (e) => wegVon(e)[3] !== "ja" && !!deckendeAbwesenheit({ antraege: liste(app && app.antraege), maId: e.maId, name: e.name, iso: datum });
    const antwort = (e) => antwortVon({ abwesend: weg(e), status: zusagen && zusagen.status ? zusagen.status.get(e.id) || null : null, gesendet: zusagen ? gesendetAm(zusagen.wa, week.tag || e.weekTag, e.name, e.maId) : undefined, beginn: beginnMs, ende: endeMs, jetzt, fristH: zusagen ? zusagen.fristH : null });
    schichten.push({ id: k, baustelle, projekt: pk || null, datum, von: seg ? seg.von : null, bis: seg ? seg.bis : null, zeit, beginnMs, endeMs,
      einsaetze: eins.map((x) => ({ id: String(x.e.id), person: txt(x.e.maId) || `name:${txt(x.e.name).toLowerCase()}`, zelle: { weekTag: week.tag || x.e.weekTag, block: x.e.block, tag: x.e.tag, pi: x.e.pi }, funktion: txt(x.e.funktion), stunden: zahl((gem(x.e) || {}).stunden) ?? x.stunden, stufen: wegVon(x.e), antwort: antwort(x.e) })),
      posten, bedingungen: bed, fahrzeuge: fz, unterkuenfte: hs, material: mat.map(({ id, menge }) => ({ id, menge })), ln: lnVon(lnState, k, eins, datum, heute) });
  }

  // --- les projets : ceux du plan de la semaine (leur LV, leur enveloppe) ; un projet de l'état commun garde SA chaîne
  const imPlan = new Set(schichten.map((s) => s.projekt).filter((x) => x != null)), roh = new Map(projekteRoh.map((p) => [String(p.id), p]));
  const projekte = [...new Set([...imPlan, ...roh.keys()])].map((id) => {
    const p = roh.get(id) || null, s = standProjekt.get(id) || null;
    const ort = id.startsWith("baustelle:") ? id.slice(10) : null;   // une Baustelle sans projet : sa chaîne existe, son LV non
    if (!p) return { id, name: (s && txt(s.name)) || ort || "Projekt ohne Namen", baustellen: ort ? [ort] : [], ohneProjekt: ort != null && projekteGelesen, nurOrt: ort != null, ohneRecht, glieder: s ? s.glieder : null, huelle: null, schwelle: null, lv: ort != null && projekteGelesen ? [] : null, nachtraege: null };
    let huelle = null, schwelle, lv;
    {
      try { const soll = projektSoll(p), anteil = soll ? wochenAnteil(p, von) : null; if (soll && anteil != null) huelle = { stunden: Math.round(soll.stunden * anteil * 10) / 10, quelle: soll.quelle === "lv" ? "LV-Hülle, anteilig je Woche" : "Soll je Funktion, anteilig je Woche" }; } catch { huelle = null; }
      try { const t = trackerParameter(p); schwelle = zahl(t && t.alarm); } catch { schwelle = null; }
      try { lv = lvVon(p, nachtraege); } catch { lv = null; }
    }
    return { id, name: txt(p.titel) || "Projekt ohne Namen", baustellen: liste(p.baustellen).map(txt).filter(Boolean), glieder: s ? s.glieder : null, huelle, schwelle, lv,
      nachtraege: Array.isArray(nachtraege) ? nachtraege.filter((n) => istObj(n) && String(n.projektId) === id && !n.geloescht).map((n) => ({ id: String(n.id), name: txt(n.nr) || "Nachtrag", status: txt(n.status) })) : null };
  });

  const ausEinsatz = new Map([...gruppen].flatMap(([k, l]) => l.flatMap((x) => [String(x.e.id), `${x.e.weekTag}_${x.e.block}_${x.e.tag}_${x.e.pi}`].map((id) => [id, did("schicht", k)]))));
  const artikel = new Map(liste(M && M.artikel).map((a) => [txt(a.id), a]));
  const qualis = app && Array.isArray(app.qualis) ? app.qualis : null, tage = (iso) => Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${heute}T12:00:00Z`)) / 864e5);
  const imEinsatz = new Set(schichten.flatMap((s) => s.posten.map((p) => p.person).filter(Boolean)));
  const fenster = stand && stand.fenster && stand.fenster.bis ? stand.fenster : null;   // jusqu'à quel jour l'Ist de l'état commun compte
  return {
    ...kopf, ohneRecht: ohneRecht ? ["projekt", "lv"] : [], istBis: fenster ? txt(fenster.bis) : null, istText: fenster ? txt(fenster.text) : null,
    gelesen: { ...gelesen0, bedarf: !!E, projekte: projekteGelesen || [...standProjekt.keys()].some((x) => !x.startsWith("baustelle:")), lv: projekteGelesen, fahrzeuge: !!F, unterkuenfte: !!B, material: !!M, nachweise: !!qualis, ln: !!lnState },
    projekte, schichten, personen: [...personen.values()].map((p) => (p.nurKandidat && imEinsatz.has(p.id) ? { id: p.id, name: p.name } : p)),   // vue d'abord comme Ersatz, inscrite ailleurs : la même personne
    fahrzeuge: [...liste(F && F.fahrzeuge)].filter((f) => f && f.id != null).map((f) => { const e = f.eigenschaften || {}, st = txt(e.status); const z = e.sperre || st === "stillgelegt" ? ["rot", "gesperrt"] : st === "werkstatt" ? ["rot", "in der Werkstatt"] : ["ok", null];
      return { id: String(f.id), name: txt(e.kennzeichen) || "Fahrzeug ohne Kennzeichen", zustand: genutzteFz.has(String(f.id)) || z[0] === "ok" ? z[0] : "ohne", text: z[1] }; }),
    unterkuenfte: haeuser.map((u) => ({ id: String(u.id), name: txt(u.name) || "Unterkunft ohne Namen", plaetze: txt(u.plaetze) !== "" && Number.isFinite(Number(u.plaetze)) ? Number(u.plaetze) : null })),
    material: [...genutzteMat].map(([id, name]) => { const a = artikel.get(id); return { id, name: name || "Material ohne Namen", frei: a && zahl(a.bestand) != null ? a.bestand - (zahl(a.defekt) || 0) : null }; }),
    nachweise: (qualis == null ? /* pas lu : dit par gelesen.nachweise = false, jamais « lu et vide » */ [] : qualis).filter((q) => istObj(q) && imEinsatz.has(txt(q.maId)) && !q.geloescht).map((q, i) => { const a = /^\d{4}-\d{2}-\d{2}/.test(txt(q.ablauf)) ? txt(q.ablauf).slice(0, 10) : null, t = a && heute ? tage(a) : null;
      return { id: txt(q.id) || `n${i}`, person: txt(q.maId), name: txt(q.name) || "Nachweis", ablauf: a, zustand: t == null ? "unbekannt" : t < 0 ? "rot" : t <= NACHWEIS_VORLAUF ? "offen" : "ok" }; }),
    // un dossier nomme des Einsätze : il touche la Schicht (le Kasten du jour) qui les contient
    vorgaenge: Array.isArray(vorgaenge) ? vorgaenge.map((v) => ({ ...v, bezug: [...new Set([...liste(v.bezug), ...liste(v.einsaetze).map((x) => ausEinsatz.get(String(x))).filter(Boolean)])] })) : null,
  };
}
