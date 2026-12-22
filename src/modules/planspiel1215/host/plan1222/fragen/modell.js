// ============================================================
//  PLANSPIEL · PLAN 1222 · FRAGEN — les cinq questions (konzept §3), les six gestes et « Warum? » (§7) sur chaque point.
//  Clé planspiel:plan_konzept_1222 (AUS : personne ne charge ce dossier). PUR : ni React, ni réseau, ni horloge.
//  Tout vient de l'état commun (stunde/_vertrag.js) : aucun Soll, Ist, goulot ou total n'est recalculé ici. Pas lu = null →
//  « nicht gelesen » (jamais 0). Aucun nom de personne, aucun montant. Lohn (maillon 6) : visible, jamais joué.
//  Points : "g1".."g7" · "bed.<key>" · "prof.<key>" · "schicht:<id>" · "projekt:<id>".
// ============================================================
export const NG = "nicht gelesen";
export const FRAGEN = Object.freeze(["Was ist geplant?", "Was ist getan?", "Welche Beweise gibt es?", "Was fehlt?", "Was bringt es weiter?"]);

const liste = (x) => (Array.isArray(x) ? x : []);
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const R1 = (x) => Math.round(x * 10) / 10;
const text = (n) => String(R1(n)).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const menge = (n, einheit = "h") => (zahl(n) == null ? null : einheit === "h" ? `${text(n)} Std.` : `${text(n)} ${einheit}`);
const anzahl = (n, ein, viele) => `${n} ${n === 1 ? ein : viele}`;
const TAG = /^\d{4}-\d{2}-\d{2}/;
export const datum = (iso) => (TAG.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : null);
/** L'heure de Berlin d'une lecture : TT.MM.JJJJ, hh:mm. */
const ZEIT = (() => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return null; } })();
export const zeitpunkt = (iso) => { const d = new Date(iso || NaN); return ZEIT && !Number.isNaN(d.getTime()) ? ZEIT.format(d) : null; };
export function montagVon(iso) { if (!TAG.test(String(iso || ""))) return null; const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); }

/** Les vrais écrans de l'app, par lieu (l'adresse n'est pas un droit : la coque juge). Lohn : aucun. */
export const ECRAN = Object.freeze({ g1: ["projekte", "Projekte öffnen"], g2: ["plan", "Wochenplan öffnen"], g3: ["unbest", "Bestätigungen öffnen"], g4: ["durchfuehrung", "Durchführung öffnen"], g5: ["ln", "Leistungsnachweise öffnen"], g7: ["projekte", "Projekte öffnen"],
  "bed.person_regel": ["dokumente", "Dokumente öffnen"], "bed.einweisung": ["qmcockpit", "QM-Übersicht öffnen"], "bed.fahrzeug": ["fzliste", "Fahrzeugliste öffnen"], "bed.fahrt": ["fahrgemeinschaft", "Fahrgemeinschaft öffnen"], "bed.unterkunft": ["unterkunft", "Unterkunft öffnen"],
  "bed.material": ["material", "Material öffnen"], "bed.kraftstoff": ["fuel", "Kraftstoff öffnen"], "bed.system": ["diagnose", "System-Zustand öffnen"] });
const weg = (ort, montag) => (ECRAN[ort] ? { view: ECRAN[ort][0], text: ECRAN[ort][1], montag: montag || null } : null);
/** Le prochain pas, par maillon où l'heure se perd. */
const SCHRITT = Object.freeze({ 1: "Auftrag klären", 2: "freie Funktion besetzen", 3: "Bestätigung holen", 4: "Durchführung feststellen", 5: "Leistungsnachweis holen", 7: "LV-Menge prüfen" });

const profilName = (s, key) => { const p = liste(s.profile).find((x) => x.key === key); return p ? p.label : key === "lohn" ? "Lohnbuchhaltung" : null; };
const beweis = (m) => (m && m.ist != null ? [m.istQuelle, zeitpunkt(m.istZeit) ? `gelesen ${zeitpunkt(m.istZeit)}` : "", m.geschaetzt ? "geschätzt" : ""].filter(Boolean).join(" · ") : null);
const soll = (m) => (m && m.soll != null ? `${menge(m.soll, m.einheit)}${m.sollHerkunft && m.sollHerkunft.text ? ` · ${m.sollHerkunft.text}` : ""}` : null);
const blockierende = (s, x) => liste(s.bedingungen).filter((b) => x.bedingungen && x.bedingungen[b.key] === "blockiert");
/** Les Schichten perdues ou en attente, heures en jeu d'abord, puis la plus ancienne (la plus urgente). */
export const nachStunden = (l) => [...l].sort((a, b) => (zahl(b.stunden) || 0) - (zahl(a.stunden) || 0) || (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.id < b.id ? -1 : 1));
const zeile = (x) => ({ id: `schicht:${x.id}`, name: x.baustelle || "Baustelle ohne Namen", neben: [datum(x.datum), x.zeit && x.zeit.von ? `${x.zeit.von}–${x.zeit.bis}` : "", x.funktion].filter(Boolean).join(" · "), wert: menge(x.stunden), zustand: x.verlorenAn != null ? "blockiert" : "offen" });
const summe = (l) => l.reduce((a, x) => a + (zahl(x.stunden) || 0), 0);
const glied = (s, nr) => liste(s.glieder).find((g) => g.nr === nr) || null;
const antworten = (l) => FRAGEN.map((frage, i) => ({ frage, antwort: l[i] == null || l[i] === "" ? null : l[i] }));

/** « Warum? » d'UNE Schicht : ce qui bloque → qui le lève → le maillon où l'heure s'arrête → les maillons qu'elle n'atteint plus. */
export function ketteVon(s, x) {
  const nr = x.verlorenAn ?? x.offenAn; if (nr == null) return [];
  const g = glied(s, nr), bed = blockierende(s, x)[0], aus = [];
  if (bed) aus.push({ id: `bed.${bed.key}`, text: `${bed.label} blockiert` });
  else if (g) aus.push({ id: `prof.${g.profil}`, text: `${profilName(s, g.profil) || g.label} ist dran` });
  if (g) aus.push({ id: `g${nr}`, text: x.verlorenAn != null ? `${menge(x.stunden)} bleiben bei „${g.label}“ stehen` : `${menge(x.stunden)} warten bei „${g.label}“` });
  for (let n = nr + 1; n <= 7; n += 1) if (n !== 6) { const h = glied(s, n); if (h) aus.push({ id: `g${n}`, text: `„${h.label}“ wird nicht erreicht` }); }
  return aus;
}
export const linienAus = (kette) => liste(kette).slice(1).map((k, i) => ({ von: kette[i].id, nach: k.id, text: i === 0 ? kette[0].text : "", art: "ursache", gestrichelt: i > 0 }));

function ausSchichten(s, l) {
  const verloren = nachStunden(l.filter((x) => x.verlorenAn != null)), offen = nachStunden(l.filter((x) => x.verlorenAn == null && x.offenAn != null)), alle = [...verloren, ...offen], erste = alle[0] || null;
  const U = new Map();
  for (const x of verloren) { const b = blockierende(s, x)[0], g = glied(s, x.verlorenAn), k = b ? `bed.${b.key}` : `g${x.verlorenAn}`; const u = U.get(k) || { id: k, name: b ? b.label : g ? `„${g.label}“ nicht erreicht` : NG, profil: b ? b.profil : g ? g.profil : null, stunden: 0 }; u.stunden += zahl(x.stunden) || 0; U.set(k, u); }
  const ursachen = [...U.values()].sort((a, b) => b.stunden - a.stunden);
  const frueh = [...alle].sort((a, b) => (a.datum < b.datum ? -1 : 1))[0];
  return { verloren, offen, alle, erste, ursachen, verlust: summe(verloren), wartet: summe(offen), frist: !frueh ? "keine offene Frist" : frueh.faellig ? `überfällig seit ${datum(frueh.datum)}` : `vor dem ${datum(frueh.datum)}` };
}
const fehltText = (v, o) => [v > 0 ? `${menge(v)} verloren` : "", o > 0 ? `${menge(o)} warten noch` : ""].filter(Boolean).join(" · ") || "nichts";
const ursacheText = (u) => (u.length ? u.slice(0, 3).map((x) => `${x.name} (${menge(x.stunden)})`).join(" · ") : null);
const wirkung = (v, o) => (v + o > 0 ? `Gelöst kommen bis zu ${menge(v + o)} weiter.` : "Keine Stunde ist bedroht.");

function vonGlied(s, nr) {
  const g = glied(s, nr); if (!g) return null;
  const m = g.messung || {}, lohn = nr === 6, x = ausSchichten(s, liste(s.schichten).filter((y) => y.verlorenAn === nr || (y.verlorenAn == null && y.offenAn === nr)));
  const v = zahl(g.verlustStunden), o = zahl(g.offenStunden), spiel = v == null && o == null ? null : (v || 0) + (o || 0), engt = s.engpass && s.engpass.nr === nr;
  const u = engt && Array.isArray(s.engpass.ursachen) && s.engpass.ursachen.length ? s.engpass.ursachen.map((y) => ({ name: y.text, stunden: y.stunden })) : x.ursachen;
  return { titel: g.label, zustand: m.ist == null ? null : v > 0 ? "blockiert" : o > 0 ? "offen" : "ok", engpass: engt ? s.engpass.satz : null,
    fragen: antworten(lohn ? ["Lohn bleibt außen: hier nur sichtbar.", menge(m.ist, m.einheit), beweis(m), spiel == null ? null : fehltText(v || 0, o || 0), "Kein Schritt im Planspiel."]
      : [soll(m), menge(m.ist, m.einheit), beweis(m), spiel == null ? null : fehltText(v || 0, o || 0), spiel == null ? null : spiel > 0 ? `${profilName(s, g.profil) || g.label}: ${SCHRITT[nr]}` : "Kein Schritt offen."]),
    ursache: spiel === 0 ? "keine" : ursacheText(u), zustaendig: profilName(s, g.profil), frist: x.alle.length ? x.frist : spiel === 0 ? "keine offene Frist" : null, stunden: menge(spiel), wirkung: spiel == null ? null : lohn ? "Lohn wird hier nie durchgespielt." : wirkung(v || 0, o || 0),
    kette: lohn || !x.erste ? [] : ketteVon(s, x.erste), schichten: lohn ? [] : x.alle.map(zeile), weg: weg(`g${nr}`, s.fenster && s.fenster.montag), verbunden: [`prof.${g.profil}`], glieder: [nr] };
}
function vonBedingung(s, key) {
  const b = liste(s.bedingungen).find((x) => x.key === key); if (!b) return null;
  const m = b.messung || {}, l = liste(s.schichten).filter((x) => x.bedingungen && x.bedingungen[key] === "blockiert"), frei = liste(s.schichten).filter((x) => x.bedingungen && x.bedingungen[key] === "frei").length, x = ausSchichten(s, l), n = zahl(b.faelle), h = m.einheit === "h" ? zahl(m.ist) : null;
  const gelesen = m.ist != null || n != null;
  return { titel: b.label, zustand: !gelesen ? null : n > 0 || m.ist > 0 ? "blockiert" : "ok",
    fragen: antworten([l.length + frei ? `Für ${anzahl(l.length + frei, "Schicht", "Schichten")} geprüft` : null, frei || l.length ? `${anzahl(frei, "Schicht", "Schichten")} frei` : null, beweis(m), !gelesen ? null : n > 0 ? anzahl(n, "offener Fall", "offene Fälle") : m.ist > 0 ? menge(m.ist, m.einheit) : "nichts", !gelesen ? null : n > 0 || m.ist > 0 ? `${profilName(s, b.profil) || b.label}: Fälle klären` : "Kein Schritt offen."]),
    ursache: !gelesen ? null : l.length ? `${b.label} blockiert ${anzahl(l.length, "Schicht", "Schichten")}` : n > 0 ? anzahl(n, "offener Fall", "offene Fälle") : "keine", zustaendig: profilName(s, b.profil), frist: l.length ? x.frist : gelesen && !n ? "keine offene Frist" : null, stunden: menge(h), wirkung: h == null ? null : wirkung(h, 0),
    kette: x.erste ? ketteVon(s, x.erste) : [], schichten: x.alle.map(zeile), weg: weg(`bed.${key}`, s.fenster && s.fenster.montag), verbunden: [`prof.${b.profil}`, ...new Set(l.filter((y) => y.verlorenAn != null).map((y) => `g${y.verlorenAn}`))], glieder: [] };
}
function vonProfil(s, key) {
  const p = liste(s.profile).find((x) => x.key === key); if (!p) return null;
  const G = liste(p.glieder).map((n) => glied(s, n)).filter(Boolean), je = s.summe && s.summe.organisation ? liste(s.summe.organisation.je).find((x) => x.profil === key) : null, lohn = key === "lohn";
  const meine = liste(s.schichten).filter((x) => { const nr = x.verlorenAn ?? x.offenAn; if (nr == null) return false; const b = x.verlorenAn != null ? blockierende(s, x)[0] : null; return b ? b.profil === key : G.some((g) => g.nr === nr); }), x = ausSchichten(s, lohn ? [] : meine), m = p.messung || {}, gelesen = m.ist != null || p.faelle != null;
  const v = je ? zahl(je.stunden) : s.summe && s.summe.verlust != null ? 0 : null, top = [...G].sort((a, b) => (zahl(b.verlustStunden) || 0) - (zahl(a.verlustStunden) || 0))[0], ort = p.bedingung && !(top && top.verlustStunden > 0) ? `bed.${p.bedingung}` : top ? `g${top.nr}` : null;
  return { titel: p.label, zustand: !gelesen ? null : v > 0 || p.faelle > 0 ? "blockiert" : x.wartet > 0 ? "offen" : "ok",
    fragen: antworten([soll(m) || (p.ziele && p.ziele.length ? p.ziele.map((z) => (typeof z === "string" ? z : z.text)).filter(Boolean).slice(0, 2).join(" · ") : null), menge(m.ist, m.einheit), beweis(m), v == null ? null : fehltText(v, x.wartet) === "nichts" && p.faelle > 0 ? anzahl(p.faelle, "offener Fall", "offene Fälle") : fehltText(v, x.wartet), lohn ? "Kein Schritt im Planspiel." : x.erste ? `Zuerst: ${zeile(x.erste).name}, ${datum(x.erste.datum)}` : gelesen ? "Kein Schritt offen." : null]),
    ursache: x.ursachen.length ? ursacheText(x.ursachen) : v === 0 ? "keine" : null, zustaendig: p.label, frist: x.alle.length ? x.frist : gelesen ? "keine offene Frist" : null, stunden: menge(v == null ? null : v + x.wartet), wirkung: v == null ? null : wirkung(v, x.wartet),
    kette: x.erste ? ketteVon(s, x.erste) : [], schichten: x.alle.map(zeile), weg: lohn || !ort ? null : weg(ort, s.fenster && s.fenster.montag), verbunden: [...G.map((g) => `g${g.nr}`), ...(p.bedingung ? [`bed.${p.bedingung}`] : [])], glieder: G.map((g) => g.nr) };
}
const WORT = { ja: "erreicht", offen: "wartet", nein: "nicht erreicht" };
function vonSchicht(s, id) {
  const x = liste(s.schichten).find((y) => String(y.id) === id); if (!x) return null;
  const nr = x.verlorenAn ?? x.offenAn, g = nr == null ? null : glied(s, nr), b = blockierende(s, x), st = x.stufen || {}, erreicht = liste(s.glieder).filter((y) => y.nr !== 6 && st[y.nr] === "ja").map((y) => y.label), a = ausSchichten(s, [x]);
  const wer = b[0] ? b[0].profil : g ? g.profil : "einsatzleiter";
  return { titel: x.baustelle || "Baustelle ohne Namen", unter: zeile(x).neben, zustand: x.verlorenAn != null ? "blockiert" : x.offenAn != null ? "offen" : erreicht.length ? "ok" : null,
    fragen: antworten([[menge(x.stunden), x.funktion].filter(Boolean).join(" · "), erreicht.length ? `erreicht: ${erreicht.join(", ")}` : null, st[5] === "ja" ? "Leistungsnachweis liegt vor" : st[5] == null ? null : `Leistungsnachweis: ${WORT[st[5]]}`, g ? `${x.verlorenAn != null ? "bleibt stehen" : "wartet"} bei „${g.label}“` : "nichts", b[0] ? `${profilName(s, wer)}: ${b[0].label} klären` : g && SCHRITT[nr] ? `${profilName(s, wer)}: ${SCHRITT[nr]}` : g ? null : "Kein Schritt offen."]),
    ursache: b.length ? `${b.map((y) => y.label).join(", ")} blockiert` : x.verlorenAn != null ? a.ursachen[0].name : x.offenAn != null ? `„${g.label}“ steht noch aus` : "keine", zustaendig: profilName(s, wer), frist: a.frist, stunden: menge(a.verlust + a.wartet), wirkung: wirkung(a.verlust, a.wartet),
    kette: ketteVon(s, x), schichten: [], weg: { view: "plan", text: "Diese Woche im Wochenplan öffnen", montag: montagVon(x.datum) }, bedingungen: liste(s.bedingungen).map((y) => ({ id: `bed.${y.key}`, name: y.label, zustand: (x.bedingungen || {})[y.key] === "frei" ? "ok" : (x.bedingungen || {})[y.key] === "blockiert" ? "blockiert" : null })),
    verbunden: ["g2", "g3", "g4", "g5", ...new Set([`prof.${wer}`, ...liste(s.glieder).filter((y) => y.nr >= 2 && y.nr <= 5).map((y) => `prof.${y.profil}`)])], glieder: [2, 3, 4, 5] };
}
function vonProjekt(s, id) {
  const p = liste(s.projekte).find((y) => String(y.id) === id); if (!p) return null;
  const ids = new Set(liste(p.schichten)), l = liste(s.schichten).filter((x) => ids.has(x.id)), x = ausSchichten(s, l), v = zahl(p.verlustStunden), o = zahl(p.offenStunden), spiel = v == null && o == null ? null : (v || 0) + (o || 0), g4 = liste(p.glieder).find((g) => g.nr === 4), g5 = liste(p.glieder).find((g) => g.nr === 5), m4 = (g4 && g4.messung) || {}, m5 = (g5 && g5.messung) || {};
  return { titel: p.name, zustand: spiel == null ? null : v > 0 ? "blockiert" : o > 0 ? "offen" : "ok",
    fragen: antworten([p.stunden == null ? null : `${anzahl(l.length, "Schicht", "Schichten")} · ${menge(p.stunden)}`, m4.ist == null ? null : `${menge(m4.ist)} durchgeführt`, m5.ist == null ? null : `${menge(m5.ist)} nachgewiesen`, spiel == null ? null : fehltText(v || 0, o || 0), x.erste ? `Zuerst: ${datum(x.erste.datum)}, ${SCHRITT[x.erste.verlorenAn ?? x.erste.offenAn] || "klären"}` : spiel === 0 ? "Kein Schritt offen." : null]),
    ursache: spiel === 0 ? "keine" : ursacheText(x.ursachen), zustaendig: profilName(s, "projektmanager"), frist: x.alle.length ? x.frist : spiel === 0 ? "keine offene Frist" : null, stunden: menge(spiel), wirkung: spiel == null ? null : wirkung(v || 0, o || 0),
    kette: x.erste ? ketteVon(s, x.erste) : [], schichten: x.alle.map(zeile), weg: weg("g1"), verbunden: ["prof.projektmanager", ...liste(p.glieder).filter((g) => g.verlustStunden > 0).map((g) => `g${g.nr}`)], glieder: [] };
}

/** La fiche d'un point ; null = ce point n'appartient pas à ce morceau, ou l'état commun n'est pas là. */
export function punktFragen(wahl, stand) {
  const id = String(wahl || ""); if (!stand || !id) return null; let m, r = null;
  if ((m = /^g([1-7])$/.exec(id))) r = vonGlied(stand, Number(m[1]));
  else if ((m = /^bed\.(.+)$/.exec(id))) r = vonBedingung(stand, m[1]);
  else if ((m = /^prof\.(.+)$/.exec(id))) r = vonProfil(stand, m[1]);
  else if ((m = /^schicht:(.+)$/.exec(id))) r = vonSchicht(stand, m[1]);
  else if ((m = /^projekt:(.+)$/.exec(id))) r = vonProjekt(stand, m[1]);
  return r ? { id, bedingungen: [], ...r } : null;
}
