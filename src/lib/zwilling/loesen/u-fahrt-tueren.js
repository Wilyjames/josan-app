// DER ZWILLING LÖST · FAHRGEMEINSCHAFT, DIE TÜREN (JUMEAU-2, 25.12.2026) — dieselben Türen wie der Schirm und Wily (haus-a5c.js, haus-a5d.js, fuhrpark/repository.js) ; die Autos rechnet planBedarf.js. Jede liest frisch.
import { berlinTag, anzeigeTag } from "../../dates.js"; import { abHeute } from "../../abHeute1223.js"; import { clean } from "../../format.js";
import { BEDARF, PROBLEM } from "./u-fahrt.js"; import { nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = clean, wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", RUECK = "Im Zwilling zurückgenommen", UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", WEG = "Diese Fahrt gibt es nicht mehr.";
const repo = async () => import("../../../modules/fahrgemeinschaft/repository.js"), glocken = async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository;
export const FA_HAUS = {
  welt: async () => (await import("../../../modules/assistent/voll1224/haus-fahrten.js")).FG_LESEN.fahrtWelt(),
  tueren: async () => (await import("../../../modules/assistent/voll1224/haus.js")).hausTueren({}),
  probleme: async () => { const x = await (await import("../../../modules/assistent/handelnBueroHilfe.js")).stand("state:fahrgemeinschaft_probleme", { probleme: [] }); return x && !x.gefallen ? L(x.probleme) : null; },
  sende: async (n) => (await glocken()).sende(n), zieh: async (id) => (await glocken()).zurueckziehen(id),
  zusage: async (id, p, wer) => (await repo()).fahrgemeinschaftenRepository.empfangBestaetigen(id, p, wer), zusageWeg: async (id, p, wer) => (await repo()).fahrgemeinschaftenRepository.empfangZurueckziehen(id, p, RUECK, wer),
  vorschlagWeg: async (...a) => (await repo()).fgVorschlagRepository.entfernen(...a), korb: async () => import("../../../modules/fahrgemeinschaft/vorschlagKorb1224.js"), autos: async () => import("../../../modules/fuhrpark/planBedarf.js"), fuhrpark: async () => (await import("../../../modules/fuhrpark/repository.js")).fuhrparkRepository,
  async plan(montag) { const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js"), { stand } = await import("../../../modules/assistent/handelnBueroHilfe.js"); const [t, sd] = await Promise.all([planungRepository.listWeeks(), stand("app:stammdaten")]), weeks = await wochenLesen(L(t), { basis: false }); return Array.isArray(weeks) && sd && Array.isArray(sd.mitarbeiter) ? { weeks: L(weeks).filter((w) => !montag || w.monday), stammdaten: sd } : null; },
};
const nr = (id) => txt(id).replace(/^(?:fahrgemeinschaft|vorschlag):/u, ""), problemNr = (id) => (PROBLEM.exec(txt(id)) || [])[1] || "", kz = (f) => [txt(f.kennzeichen), txt(f.name)].filter(Boolean).join(" · ");
const zugesagt = (f, p) => !!(f.empfangen && typeof f.empfangen === "object" && (f.empfangen[txt(p.maId)] || (!txt(p.maId) && f.empfangen[txt(p.name).toLowerCase()])));
const wartend = (f) => (f && f.status === "Bestätigt" && !f.durchgefuehrt ? L(f.mitfahrer).filter((p) => !zugesagt(f, p)) : []);
const fahrtVon = (W, id) => L(W.fgs).find((f) => f.id === nr(id) && !f.deletedAt);
const beide = (r) => { if (!r || r.ok === false) throw new Error((r && r.refus && r.refus.text) || "Das wurde nicht gespeichert."); return r; };
const wer3 = (wer) => ({ profil: wer.drole, schreibRechte: wer.schreibRechte || null, von: wer.name });
/** Eine nach der anderen ; ein Nein hält die anderen nicht auf. `tun(id)` → [Schritt zurück …], null : es geht nicht zurück. */
async function lauf(ids, wer, tun, text, mehr = () => ({})) {
  const getan = [], nicht = [], zurueck = []; let fest = false; for (const id of L(ids)) try { const z = await tun(id); getan.push(id); if (z) zurueck.push(...[].concat(z).map((s) => ({ ding: id, ...s }))); else fest = true; } catch (e) { nicht.push([id, wort(e)]); }
  return { getan, nicht, text: getan.length ? `${text(getan.length)}, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Es gab nichts zu tun.", ...mehr(), zurueck: zurueck.length && !fest ? { porte: "faZurueck", args: { schritte: zurueck } } : null };
}

// ---------- das Auto ----------
/** Was heute zurückgegeben wurde, ist wieder frei (wie rsFuhrpark.js#halter). Autos, die an diesen Tagen fahren dürfen, frei sind und genug Plätze haben ; eine andere Fahrt am selben Tag nimmt sie weg. */
async function autosFuer(id, W, wer) {
  const A = await FA_HAUS.autos(), q = { fahrzeuge: L(W.fuhr.fahrzeuge).filter((f) => !f.deletedAt), zuordnungen: L(W.fuhr.zuordnungen).filter((z) => !(z.bis && z.beendetAm && txt(z.bis).slice(0, 10) >= berlinTag(wer.jetzt))), protokolle: L(W.fuhr.protokolle) }, b = BEDARF.exec(txt(id));
  if (b) {
    const P = await FA_HAUS.plan(b[1]); if (!P) return null; const x = A.fahrzeugBedarf({ data: P, montage: [b[1]], mitarbeiter: P.stammdaten.mitarbeiter, ...q, fuehrerscheine: W.fuhr.fuehrerscheine || {}, vorschlagMax: 30 }).find((e) => A.bedarfSchluessel(e) === `fz-bedarf:${b[1]}:${b[2]}:${b[3]}_${b[4]}`);
    if (!x || x.status !== "offen" || !x.maId) return { liste: [] }; const zeit = abHeute({ von: x.von, bis: x.bis }), liste = L(x.vorschlaege).map((v) => q.fahrzeuge.find((f) => f.id === v.fahrzeugId)).filter(Boolean); return { bedarf: x, zeit: { von: zeit.von, bis: x.bis }, liste };
  }
  const f = fahrtVon(W, id); if (!f || f.durchgefuehrt || txt(f.datum) < berlinTag(wer.jetzt)) return { liste: [] };
  const weg = new Set(L(W.fgs).filter((x) => x.id !== f.id && !x.deletedAt && x.datum === f.datum && !["Abgelehnt", "Beendet"].includes(x.status)).map((x) => x.fahrzeugId)), n = 1 + L(f.mitfahrer).length;
  const liste = A.fahrzeugVorschlaege({ bedarf: { von: f.datum, bis: f.datum, plaetzeNoetig: n, maId: txt(f.fahrer && f.fahrer.maId) }, ...q, max: 30 }).map((v) => q.fahrzeuge.find((x) => x.id === v.fahrzeugId)).filter((x) => x && !weg.has(x.id) && x.id !== f.fahrzeugId); return { fahrt: f, liste };
}
const geht = (f) => async ({ dinge }, wer) => { const W = await FA_HAUS.welt(); if (!W) return null; const gut = []; for (const id of L(dinge)) { const x = await f(id, W, wer); if (x === null) return null; if (x) gut.push(id); } return gut; };
const autoDa = geht(async (id, W, wer) => { const a = await autosFuer(id, W, wer); return a && a.liste.length > 0; });

// ---------- ein gemeldetes Problem wirklich lösen (JUMEAU-2 25.12) : erst die Fahrt, dann « geklärt » ----------
const WEG_RE = /^(.+?) ist nicht mehr eingeplant/u;
/** Das offene Problem mit seiner Fahrt, heute oder später ; undefined : nichts zu tun, null : nicht gelesen. */
async function fallVon(id, wer) { const [W, P] = await Promise.all([FA_HAUS.welt(), FA_HAUS.probleme()]); if (!W || !P) return null; const p = P.find((x) => x.id === problemNr(id) && x.status === "offen"), f = p && p.fgId && fahrtVon(W, p.fgId); return f && !f.durchgefuehrt && txt(f.datum) >= berlinTag(wer.jetzt) ? { W, p, f } : undefined; }
const raus = ({ p, f }) => { const n = p.typ === "passagier_offen" && (WEG_RE.exec(txt(p.text)) || [])[1]; return n ? L(f.mitfahrer).find((m) => txt(m.name) === txt(n) || txt(m.maId) === txt(n)) || null : null; };
async function fahrerFuer({ W, p, f }) {   // zuerst wer schon mitfährt, dann wer an dem Tag dort arbeitet und in keinem anderen Auto sitzt ; nur mit gültigem Führerschein
  if (p.typ !== "fahrer_ausgefallen") return []; const [{ fahrbereitAm }, { weekEinsaetze }, { dayDate }, P] = await Promise.all([import("../../../modules/fahrgemeinschaft/logic.js"), import("../../woche.js"), import("../../dates.js"), FA_HAUS.plan()]);
  const tag = txt(f.datum).slice(0, 10), klein = (x) => txt(x).toLowerCase(), wer = (x) => [klein(x && x.maId), klein(x && x.name)].filter(Boolean), raus1 = new Set(wer(f.fahrer)), sitzt = new Set(L(W.fgs).filter((x) => x.id !== f.id && !x.deletedAt && txt(x.datum).slice(0, 10) === tag && !["Abgelehnt", "Beendet"].includes(x.status)).flatMap((x) => [x.fahrer, ...L(x.mitfahrer)].flatMap(wer)));
  const dort = L(P && P.weeks).flatMap((w) => weekEinsaetze(w).filter((e) => { const d = dayDate(w.monday, e.tag); return d && berlinTag(d) === tag && klein(e.baustelle) === klein(f.baustelle) && txt(e.name); }).map((e) => ({ maId: txt(e.maId) || txt((L(P.stammdaten.mitarbeiter).find((m) => klein(m.name) === klein(e.name)) || {}).id), name: txt(e.name), neu: true })));
  // eine Fahrt von Hand am selben Tag : dieselbe Regel wie die Tür (repository.js#fahrtenKollisionPruefen), sonst sagte der Druck nein
  const hand = L(W.hand).filter((x) => !x.deletedAt && txt(x.datum).slice(0, 10) === tag), frei = (m) => { const mannschaft = [m, ...L(f.mitfahrer).filter((x) => !wer(x).some((k) => wer(m).includes(k)))].flatMap(wer); return !hand.some((x) => !wer({ maId: x.fahrerId, name: x.fahrerName }).some((k) => wer(m).includes(k)) && [{ maId: x.fahrerId, name: x.fahrerName }, ...L(x.mitfahrer)].flatMap(wer).some((k) => mannschaft.includes(k))); };
  const da = new Set(); return [...L(f.mitfahrer), ...dort.filter((x) => !wer(x).some((k) => sitzt.has(k)))].filter((m) => { const id = txt(m.maId); if (!id || da.has(id) || wer(m).some((k) => raus1.has(k)) || !fahrbereitAm((W.fuhr.fuehrerscheine || {})[id] || null, f.datum).fahrbereit || !frei(m)) return false; da.add(id); return true; });
}
const fallKann = (f) => async ({ dinge }, wer) => { const gut = []; for (const id of L(dinge)) { const x = await fallVon(id, wer); if (x === null) return null; if (x && (await f(x, wer))) gut.push(id); } return gut; };
/** `tun(Fall, Türen)` → { porte, args, zurueck } ; danach ist das Problem geklärt. Zurück : erst die Fahrt, dann das Problem. */
const fallLauf = async (dinge, wer, tun, text) => { const T = await FA_HAUS.tueren(); return lauf(dinge, wer, async (id) => { const x = await fallVon(id, wer); if (x === null) throw new Error(UNGELESEN); if (!x) throw new Error("Dieses Problem ist schon geklärt, oder die Fahrt ist vorbei."); const s = await tun(x), r = { ...beide(await T[s.porte]({ ...s.args, ...wer3(wer) })), ...(s.dazu || {}) }, args = { id: x.p.id };
  let k; try { k = beide(await T.fahrtProblemGeklaert({ ...args, ...wer3(wer) })); } catch (e) { await T[`${s.porte}Zurueck`]({ ...s.args, ergebnis: r, ...wer3(wer) }); throw e; }
  return [{ art: "tuer", porte: `${s.porte}Zurueck`, args: { ...s.args, ergebnis: r } }, { art: "tuer", porte: "fahrtProblemWiederOffen", args: { ...args, ergebnis: k } }]; }, text); };
const bild = async (f) => (await import("../../../modules/assistent/voll1224/haus-a5.js")).A5_INNEN.bildFg(f), nurP = (p) => ({ maId: txt(p.maId) || null, name: txt(p.name) });

export const TUEREN = {
  faPlatzKann: fallKann(raus), faNeuerFahrerKann: fallKann(async (x) => (await fahrerFuer(x)).length),
  faNeuerFahrerWahl: async ({ dinge }, wer) => { const x = await fallVon(L(dinge)[0], wer); return x ? (await fahrerFuer(x)).map((m) => [txt(m.maId), txt(m.name) || "ohne Namen", m.neu ? "Arbeitet an dem Tag dort" : "Fährt schon mit"]) : []; },
  faPlatzFrei: async ({ dinge }, wer) => { const namen = []; return { ...(await fallLauf(dinge, wer, async (x) => { const m = raus(x); if (!m) throw new Error("Diese Person fährt schon nicht mehr mit."); namen.push(txt(m.name)); return { porte: "fahrtMitfahrerSetzen", args: { id: x.f.id, vorher: await bild(x.f), mitfahrer: L(x.f.mitfahrer).filter((y) => y !== m).map(nurP) } }; }, (n) => (n === 1 ? `Platz von ${namen[0]} ist frei` : `${n} Plätze sind frei`))), namen }; },
  // `dazu.alt` : der bisherige Fahrer fährt nicht mit, aber der Rückweg braucht ihn
  faNeuerFahrer: async ({ dinge, eingabe }, wer) => { let neu = ""; return fallLauf(dinge, wer, async (x) => { const m = (await fahrerFuer(x)).find((y) => txt(y.maId) === txt(eingabe)); if (!m) throw new Error("Bitte wählen, wer fährt."); neu = txt(m.name); return { porte: "fahrtFahrerSetzen", args: { id: x.f.id, vorher: await bild(x.f), fahrer: nurP(m), alt: null }, dazu: { alt: nurP(x.f.fahrer || {}) } }; }, () => `${neu} fährt`); },

  faZusageKann: geht((id, W, wer) => { const f = fahrtVon(W, id); return !!f && txt(f.datum) >= berlinTag(wer.jetzt) && wartend(f).length > 0; }), faAutoKann: autoDa, faBedarfKann: autoDa,
  faVorschlagKann: geht((id, W) => L(W.vorschlaege).some((v) => v.id === nr(id))), faProblemKann: async ({ dinge }) => { const P = await FA_HAUS.probleme(); return P && L(dinge).filter((id) => P.some((p) => p.id === problemNr(id) && p.status === "offen")); },
  faAutoWahl: async ({ dinge }, wer) => { const W = await FA_HAUS.welt(), a = W && (await autosFuer(L(dinge)[0], W, wer)); return L(a && a.liste).map((f) => [f.id, kz(f), f.tuevBis ? `TÜV bis ${anzeigeTag(txt(f.tuevBis).slice(0, 10))}` : ""]); },
  async faAuto({ dinge, eingabe }, wer) {
    const W = await FA_HAUS.welt(); if (!W) return nichts(L(dinge), UNGELESEN); const T = await FA_HAUS.tueren(); let auto = null, gesperrt = "";
    return lauf(dinge, wer, async (id) => { const a = await autosFuer(id, W, wer); if (!a.fahrt) throw new Error(WEG); auto = a.liste.find((f) => f.id === txt(eingabe)); if (!auto) throw new Error("Dieses Fahrzeug ist an dem Tag nicht frei."); const args = { id: a.fahrt.id, fahrzeugId: auto.id, kennzeichen: txt(auto.kennzeichen), vorher: { fahrzeugId: a.fahrt.fahrzeugId || null, kennzeichen: a.fahrt.kennzeichen || null } }, r = beide(await T.fahrtWagenSetzen({ ...args, ...wer3(wer) }));
      const alt = L(W.fuhr.fahrzeuge).find((f) => f.id === a.fahrt.fahrzeugId), { fahrzeugNutzungssperre } = await import("../../../modules/fuhrpark/logic.js"); if (alt && fahrzeugNutzungssperre(alt, new Date(`${a.fahrt.datum}T12:00:00`))) { gesperrt = kz(alt); return null; } return { art: "tuer", porte: "fahrtWagenSetzenZurueck", args: { ...args, ergebnis: r } }; },   // ein Auto, das nicht fahren darf, kommt nicht zurück
    () => `Die Fahrt läuft jetzt mit ${kz(auto)}`, () => (gesperrt ? { hinweis: `${gesperrt} darf an dem Tag nicht fahren und kommt deshalb nicht zurück.` } : {}));
  },
  async faFahrzeugGeben({ dinge, eingabe }, wer) {
    const W = await FA_HAUS.welt(); if (!W) return nichts(L(dinge), UNGELESEN); const R = await FA_HAUS.fuhrpark(); let auto = null, name = "", tage = "";
    return lauf(dinge, wer, async (id) => { const a = await autosFuer(id, W, wer); if (!a) throw new Error(UNGELESEN); if (!a.bedarf) throw new Error("Nach dem Plan fehlt hier kein Fahrzeug mehr."); auto = a.liste.find((f) => f.id === txt(eingabe)); if (!auto) throw new Error("Dieses Fahrzeug ist nicht mehr frei."); name = a.bedarf.name; tage = a.zeit.von === a.zeit.bis ? `am ${anzeigeTag(a.zeit.von)}` : `bis ${anzeigeTag(a.zeit.bis)}`;
      const ruf = `zwilling-${a.bedarf.schluessel}-${wer.jetzt.getTime().toString(36)}`; await R.zuordnungPeriodeSpeichern({ fahrzeugId: auto.id, mitarbeiterId: a.bedarf.maId, mitarbeiterName: name, ...a.zeit, akteur: wer.name, grund: "Im Zwilling gegeben", rolle: wer.drole, schreibRechte: wer.schreibRechte || null, clientRequestId: ruf }); return { art: "periode", ruf }; },
    () => `${name} hat ${kz(auto)} ${tage}`, () => (name ? { namen: [name] } : {}));
  },

  // ---------- die Zusage ----------
  async faZusageErinnern({ dinge }, wer) {
    const W = await FA_HAUS.welt(); if (!W) return nichts(L(dinge), UNGELESEN); const je = new Map(), nicht = [], getan = new Set(), ids = [], namen = [];
    for (const id of L(dinge)) { const f = fahrtVon(W, id), l = wartend(f), mit = l.filter((p) => txt(p.maId)); if (!f) nicht.push([id, WEG]); else if (!l.length) nicht.push([id, "Alle haben schon zugesagt."]); else if (!mit.length) nicht.push([id, "Diese Person hat keinen Zugang zur App."]); else for (const p of mit) je.set(txt(p.maId), { name: txt(p.name), l: [...((je.get(txt(p.maId)) || {}).l || []), { id, f }] }); }
    for (const [ma, p] of je) { const gid = `zwilling-mitfahrt:${ma}:${wer.jetzt.getTime().toString(36)}`; try { await FA_HAUS.sende({ id: gid, an: `ma:${ma}`, typ: "erinnerung", prioritaet: "wichtig", titel: "Fährst du mit?", text: p.l.map(({ f }) => `${anzeigeTag(f.datum)}: ${txt(f.baustelle)}${txt(f.abfahrtZeit) ? `, Abfahrt ${txt(f.abfahrtZeit)}` : ""}${txt(f.abfahrtOrt) ? ` ab ${txt(f.abfahrtOrt)}` : ""}`).join("\n"), ziel: { view: "fahrgemeinschaft" } }); ids.push(gid); namen.push(p.name); p.l.forEach((x) => getan.add(x.id)); } catch (e) { p.l.forEach((x) => nicht.push([x.id, `${p.name}: ${wort(e)}`])); } }
    return { getan: [...getan], nicht: nicht.filter(([id]) => !getan.has(id)), text: getan.size ? `${viele(namen.length, "Person", "Personen")} erinnert, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Es gab niemanden zu erinnern.", namen, zurueck: ids.length ? { porte: "faZurueck", args: { schritte: [{ art: "glocke", ids, dinge: [...getan] }] } } : null };
  },
  async faZusageEintragen({ dinge }, wer) {
    const W = await FA_HAUS.welt(), namen = new Set(); if (!W) return nichts(L(dinge), UNGELESEN);
    return lauf(dinge, wer, async (id) => { const f = fahrtVon(W, id), l = wartend(f); if (!f) throw new Error(WEG); if (!l.length) throw new Error("Alle haben schon zugesagt."); const s = []; for (const p of l) { const wen = { maId: txt(p.maId) || undefined, name: txt(p.name) }; await FA_HAUS.zusage(f.id, wen, wer.name); namen.add(wen.name); s.push({ art: "zusage", id: f.id, wen }); } return s; }, () => (namen.size === 1 ? `${[...namen][0]} fährt mit` : `${namen.size} Personen fahren mit`), () => ({ namen: [...namen] }));
  },

  // ---------- Vorschlag und Problem ----------
  async faVorschlagWeg({ dinge }, wer) { const K = await FA_HAUS.korb(); return lauf(dinge, wer, async (id) => { const G = "Passt nicht mehr zum Plan"; if (!K.vorschlagKorbAn()) { await FA_HAUS.vorschlagWeg(nr(id), wer.name, G); return null; } const am = await K.vorschlagKorb.entfernen(nr(id), wer.name, G); if (!am) throw new Error("Diesen Vorschlag gibt es nicht mehr."); return { art: "vorschlag", id: nr(id), am }; }, (n) => viele(n, "Vorschlag verworfen", "Vorschläge verworfen")); },
  async faProblemKlar({ dinge }, wer) { const T = await FA_HAUS.tueren(); return lauf(dinge, wer, async (id) => { const args = { id: problemNr(id) }, r = beide(await T.fahrtProblemGeklaert({ ...args, ...wer3(wer) })); return { art: "tuer", porte: "fahrtProblemWiederOffen", args: { ...args, ergebnis: r } }; }, (n) => (n === 1 ? "Problem geklärt" : `${n} Probleme geklärt`)); },

  async faZurueck({ schritte }, wer) {
    const T = await FA_HAUS.tueren(), getan = new Set(), nicht = [];
    for (const s of L(schritte)) try {
      if (s.ding && nicht.some(([d]) => d === s.ding)) continue;   // der erste Schritt ging nicht zurück : der zweite bleibt auch stehen
      if (s.art === "glocke") { for (const id of s.ids) await FA_HAUS.zieh(id); s.dinge.forEach((d) => getan.add(d)); continue; }
      if (s.art === "tuer") beide(await T[s.porte]({ ...s.args, ...wer3(wer) }));
      else if (s.art === "zusage") await FA_HAUS.zusageWeg(s.id, s.wen, wer.name);
      else if (s.art === "vorschlag") await (await FA_HAUS.korb()).vorschlagKorb.wiederherstellen({ id: s.id, geloeschtAm: s.am, grund: RUECK, akteur: wer.name, rolle: wer.drole, schreibRechte: wer.schreibRechte || null });
      else { const R = await FA_HAUS.fuhrpark(), z = L((await R.uebersicht()).zuordnungen).find((x) => x.clientRequestId === s.ruf); if (!z) throw new Error("Diese Zuordnung gibt es nicht mehr."); await R.zuordnungPeriodeLoeschen({ id: z.id, rolle: wer.drole, schreibRechte: wer.schreibRechte || null, grund: RUECK }); }
      getan.add(s.ding);
    } catch (e) { nicht.push([s.ding || (s.dinge || [])[0], wort(e)]); }
    const g = [...getan].filter((d) => !nicht.some(([x]) => x === d)); return { getan: g, nicht, text: g.length ? `Zurückgenommen, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1], zurueck: null };
  },
};
