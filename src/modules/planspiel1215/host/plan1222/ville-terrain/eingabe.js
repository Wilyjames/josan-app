// ============================================================
//  PLANSPIEL 1222 · ville-terrain (K8) — DE CE QUE L'APP A LU AU CHEMIN D'UNE PERSONNE. PUR (les calculs de l'app entrent par `k`).
//  Les mêmes règles que « Mein digitaler Zwilling » (maHeute/components/DeinStand.jsx#useMaKetteDaten), sans la paie : les Schichten
//  viennent de lib/schichtKern.js#weekEinsaetzeOhnePaie. Une source absente reste `undefined` → « nicht gelesen ».
//    q = { weeks, antraege, bst: { conf, conf2 }, fahrgemeinschaften, fuhrpark, unterkuenfte, ln, anwesen }
//    k = { weekEinsaetzeOhnePaie, wochenUmHeute, echteSchichten, maSicht, dayDate, isoDay, kernK (modules de la vue réelle),
//          fgDerSchicht, meinFahrzeug, fuehrerscheinStatus, maUnterkunftAm, abwesendAm, lnGrund, deckenderLn, mapStatus, lnRecMitInhalt }
// ============================================================
import { maKette, tagKurz } from "../../../../maHeute/maKette.js";
import { mitarbeiterWeg, sakraWeg } from "./wege.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, " ");
/** L'id d'abord ; le nom seulement quand un des deux n'a pas d'id. */
export const istDiese = (e, p) => (txt(e.maId) && txt(p.maId) ? txt(e.maId) === txt(p.maId) : !!norm(e.name) && norm(e.name) === norm(p.name));
/** Qui porte le Leistungsnachweis d'une Schicht : Sakra (150, 175) et BÜP (325, 350) — la règle de ln/logic.js#traegtLn, sans son graphe. */
export const istSakraCode = (f) => /^(150|175|325|350)(\s|$)/.test(txt(f));
const zeitTeile = (u) => (/(\d{1,2})[:.](\d{2})\s*(?:-|–|bis)\s*(\d{1,2})[:.](\d{2})/.exec(txt(u)) || /(\d{1,2})[:.](\d{2})/.exec(txt(u)) || []).slice(1).map(Number);

/** Les Schichten qui ont lieu, de toutes les semaines lues : l'Einsatz + sa date, son début et sa fin (heure locale). null : pas lu. */
export function einsaetzeAus(weeks, k) {
  if (!Array.isArray(weeks)) return null;
  const out = [];
  for (const w of weeks) {
    if (!w || !w.monday) continue;
    for (const e of k.weekEinsaetzeOhnePaie(w)) {
      if (!(e.wirk && e.wirk.zaehlt) && !e.unbestaetigt) continue;
      const d = k.dayDate(w.monday, e.tag); if (!d) continue;
      const [h1 = 7, m1 = 0, h2, m2] = zeitTeile(e.uhrzeit), at = (h, m, plus = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + plus, h, m).getTime();
      const start = at(h1, m1), ende = h2 == null ? at(h1 + 8, m1) : at(h2, m2, h2 * 60 + m2 <= h1 * 60 + m1 ? 1 : 0);
      out.push({ ...e, weekTag: w.tag, woche: w, datum: k.isoDay(d), von: zeitTeile(e.uhrzeit).length ? `${String(h1).padStart(2, "0")}:${String(m1).padStart(2, "0")}` : "", startMs: start, endeMs: ende });
    }
  }
  return out.sort((a, b) => a.startMs - b.startMs);
}
const ortVon = (e) => txt(e.baustelle).split(" · ")[0];
const daAm = (p, antraege, tag, k) => { try { return k.abwesendAm({ id: p.maId || null, name: p.name }, antraege, tag) !== true; } catch { return true; } };

export const teamVon = (eins, e) => (e ? (eins || []).filter((x) => x.weekTag === e.weekTag && x.block === e.block && x.tag === e.tag) : []);
/** Sa prochaine Schicht, jours d'absence retirés : la règle du téléphone (lib/woche.js#nextShifts, puis « dès aujourd'hui »), pour que le
 *  bureau et le téléphone montrent la même. `tag` : seulement celle de ce jour (« Mi 23.12. »). */
export const naechsteSchicht = ({ eins, person, q, k, jetzt, tag = "" }) => { const t = jetzt.getTime();   // MA-1 (23.12) : jusqu'à sa vraie fin, pas 6 h après son début
  return (eins || []).find((x) => istDiese(x, person) && x.endeMs > t && (!tag || tagKurz(x.datum) === tag) && daAm(person, q.antraege, x.datum, k)) || null; };
/** Du téléphone au bureau : où en est la Schicht d'avant (Anwesenheit, puis Leistungsnachweis). [] : aucune. Des mots, jamais une raison ni un montant. */
const LN_WORT = { angefordert: "Nachweis fehlt noch", abgelehnt: "Nachweis abgelehnt", eingereicht: "Nachweis im Büro, wird geprüft", akzeptiert: "Nachweis angenommen", abgeleitet: "Nachweis angenommen", unterschrieben: "Nachweis unterschrieben" };
const istGemeldet = (q, x) => { if (!q.anwesen || typeof q.anwesen !== "object") return undefined; const a = q.anwesen[x.id]; return !!(a && txt(typeof a === "object" ? a.st : a)); };
/** « Ich bin vor Ort » de cette personne pour cette Schicht (Anträge › Check-in, antraege/logic.js#checkinRef). undefined : pas lu. */
const ankunft = (q, x, person) => (!Array.isArray(q.checkins) ? undefined : q.checkins.find((c) => c && txt(c.zuweisungRef) === `${x.weekTag}:${x.block}:${x.tag}:${txt(person.maId) || txt(x.maId)}`) || null);
/** MA-1 (23.12) : le Sakra l'a noté absent — le dire, au lieu de « Anwesenheit gemeldet ». */
export const ABWESEND_GEMELDET = "vom Sakra als abwesend gemeldet";
/** MA-1 (23.12) : « Vor Ort » / « Feierabend » dit au Plan (state:anwesen), la même lecture que l'en-tête de Heute. "" : rien de tel. */
const amTagStand = (q, x) => { const a = q.anwesen && typeof q.anwesen === "object" ? q.anwesen[x.id] : null; if (!a || typeof a !== "object") return ""; if (a.st === "abwesend") return ABWESEND_GEMELDET; if (!a.ts) return "";
  return a.st === "vorort" ? `vor Ort seit ${uhrBerlin(a.ts)}` : a.st === "feierabend" ? `Feierabend ${uhrBerlin(a.ts)}` : ""; };
const uhrBerlin = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }); };
export function letzteSchicht({ eins, person, q, k, jetzt }) {
  if (!eins || !Array.isArray(q.antraege)) return [];
  const t = jetzt.getTime(), heute = k.isoDay(jetzt), x = eins.filter((e) => istDiese(e, person) && (e.startMs <= t || (e.datum === heute && !!ankunft(q, e, person))) && daAm(person, q.antraege, e.datum, k)).pop(); if (!x) return [];
  const da = istGemeldet(q, x), vorbei = x.endeMs <= t, laeuft = !vorbei && x.startMs <= t, l = vorbei ? lnStatus(q.ln, x, k, jetzt) : null, an = ankunft(q, x, person), stand = amTagStand(q, x), amTag = x.datum === heute;
  return [[vorbei ? "Letzte Schicht" : laeuft ? "Schicht jetzt" : "Schicht heute", [tagKurz(x.datum), ortVon(x), laeuft ? "läuft" : "",
    stand && (amTag || laeuft || stand === ABWESEND_GEMELDET) ? stand : an ? `vor Ort seit ${uhrBerlin(an.am)}` : !amTag ? "" : an === undefined ? "Ankunft nicht gelesen" : "noch nicht vor Ort gemeldet",
    (!laeuft && !vorbei) || (!vorbei && an && !da) || stand === ABWESEND_GEMELDET ? "" : da === undefined ? "Anwesenheit nicht gelesen" : da ? "Anwesenheit gemeldet" : "Anwesenheit noch nicht gemeldet",
    !vorbei || l === null ? "" : l === undefined ? "Nachweis nicht gelesen" : LN_WORT[l.status] || "Nachweis nicht gelesen"].filter(Boolean).join(" · ")]];
}
/** Ses pièces qui expirent avant une de ses Schichten, 30 jours (la Vorschau du Mitarbeiter, comme sur son téléphone) ; une source manque et rien trouvé → undefined. */
export function ablaufVon({ person, q, k, jetzt }) {
  const p = q.papiere; if (!p || !Array.isArray(q.weeks)) return undefined;
  const v = k.vorschauFuerPerson({ ...p, weeks: q.weeks, sd: q.sd || null, person, jetzt, horizontTage: 30 }); if (!v) return undefined;
  const liste = v.dossiers.filter((d) => d.stueck && txt(d.stueck.gueltigBis)).map((d) => ({ name: d.stueck.name, bis: d.stueck.gueltigBis, schichtTage: (d.schichten || []).map((x) => x && x.datum).filter(Boolean), sperrt: d.stueck.quelle === "maDokument" ? true : ((v.stand && v.stand.fehlendeQuellen) || []).includes("maDokumente") ? undefined : false }));
  return liste.length || !((v.stand && v.stand.fehlendeQuellen) || []).length ? liste : undefined;
}
/** Pourquoi quelque chose n'est pas lu : l'écran que ce profil n'a pas. */
const ohneZugangSatz = (q) => (Array.isArray(q.ohne) && q.ohne.length ? `Dein Profil öffnet nicht: ${q.ohne.join(", ")}.` : "");
/** Le chemin d'un employé. Anträge non lus → un jour d'absence pourrait être montré : la chaîne ne l'est pas (comme la vue réelle, L9). */
export function wegMitarbeiter({ person, q, k, jetzt, alle = undefined }) {
  const eins = alle === undefined ? einsaetzeAus(q.weeks, k) : alle;
  if (!eins || !Array.isArray(q.antraege)) return mitarbeiterWeg({ kette: maKette({}) });
  const heute = k.isoDay(jetzt), e = naechsteSchicht({ eins, person, q, k, jetzt });
  const maId = txt(person.maId), name = person.name, datum = e ? e.datum : heute, team = teamVon(eins, e);
  const fahrer = team.filter((x) => x.auto && !istDiese(x, person)).map((x) => x.name);
  const schicht = e ? { datum, von: e.von, ort: ortVon(e), duFaehrst: team.some((x) => x.auto && istDiese(x, person)), mit: fahrer.join(", ") } : null;
  const fgS = schicht && Array.isArray(q.fahrgemeinschaften) ? k.fgDerSchicht(q.fahrgemeinschaften, { maId, name, datum, baustelle: e.baustelle }) : null;
  const fahrt = !schicht ? null : !Array.isArray(q.fahrgemeinschaften) ? undefined : fgS ? { binFahrer: !!fgS.binFahrer, abgesagt: !!fgS.abgesagt, fahrer: (fgS.fg && fgS.fg.fahrer && fgS.fg.fahrer.name) || "" } : null;
  const fp = q.fuhrpark && Array.isArray(q.fuhrpark.fahrzeuge) ? q.fuhrpark : null;
  const fz = fp ? (k.meinFahrzeug(fp, maId ? { id: maId, name } : name) || {}).fahrzeug || null : undefined;
  // A4 23.12 : la voiture du trajet (Fahrgemeinschaft, sinon celle de qui conduit), jugée comme au bureau : TÜV, atelier
  const fgFahrer = fgS && fgS.fg && fgS.fg.fahrer, planFahrer = team.find((x) => x.auto && !istDiese(x, person));
  const wagen = schicht && typeof k.wagenDerFahrt === "function" ? k.wagenDerFahrt({ bestand: fp, fg: fgS && fgS.fg, datum, fahrer: schicht.duFaehrst || (fgS && fgS.binFahrer) ? { id: maId, name } : fgFahrer ? { id: fgFahrer.maId, name: fgFahrer.name } : planFahrer ? { id: planFahrer.maId, name: planFahrer.name } : null }) : null;
  const fs = fp && fp.fuehrerscheine ? k.fuehrerscheinStatus(fp.fuehrerscheine[maId], new Date(`${datum}T12:00:00`)) : undefined;
  const uk = Array.isArray(q.unterkuenfte) ? k.maUnterkunftAm(q.unterkuenfte, maId || name, datum) : undefined;
  const ablauf = ablaufVon({ person: { name, maId }, q, k, jetzt }), blk = e ? ((e.woche.blocks || [])[e.block] || {}) : {};
  const wer = { person: { name, maId }, weeks: q.weeks, sd: q.sd || null, jetzt }, frage = (f, x) => { try { return typeof f === "function" ? f(x) : undefined; } catch { return undefined; } };
  const unterschreiben = frage(q.unterschriften, wer), aushaenge = frage(q.aushaenge, { ...wer, sakra: sakraEinsaetze(eins, person).length > 0 });
  const kette = maKette({ schicht, fahrt, wagen, heute, jetzt,
    fahrzeug: fz === undefined ? undefined : fz ? { kennzeichen: fz.kennzeichen || "" } : null, fuehrerschein: fs,
    unterkunft: uk === undefined ? undefined : uk ? { name: (uk.unterkunft && uk.unterkunft.name) || "", bis: uk.belegung && uk.belegung.bis } : null,
    material: e ? (Array.isArray(blk.mat) ? blk.mat : []).filter((m) => m && +m.tag === e.tag && txt(m.name)).map((m) => ({ name: m.name, menge: Number(m.menge) || null })) : [],
    dokumente: { ablauf, unterschreiben, aushaenge } });
  // rien d'ouvert, mais une des trois lectures manque : on nomme celle qui manque
  const fehlt = [[ablauf, "Nachweise"], [unterschreiben, "Unterschriften"], [aushaenge, "Aushänge"]].filter(([x]) => x === undefined).map(([, w]) => w);
  if (fehlt.length && fehlt.length < 3) for (const g of kette.glieder) if (g.id === "dokumente" && g.stand === "ungemessen") g.wert = `${fehlt.join(", ")} nicht gelesen, sonst nichts offen`;
  const w = mitarbeiterWeg({ kette, ...schichtLage({ person, q, k, jetzt, e, team }) });
  return { ...w, felder: [...w.felder, ...letzteSchicht({ eins, person, q, k, jetzt })], hinweis: ohneZugangSatz(q) };
}
/** Ce que la Schicht `e` porte en plus de la chaîne : sa confirmation (la règle de la vue réelle, V2 terrain) et les mots du §10.5. */
export function schichtLage({ person, q, k, jetzt, e, team = [] }) {
  let meldung = null, bestaetigt, geaendert, antwort;
  if (e && q.bst && Array.isArray(q.antraege)) {
    const s = (k.echteSchichten({ weeks: q.weeks, antraege: q.antraege }, person, jetzt, k.kernK, q.bst) || []).find((x) => String(x.id) === String(e.id));
    if (s) { antwort = s.status; meldung = k.maSicht({ schichten: [s], gelesen: true, online: true, lokal: false, jetztMs: jetzt.getTime() }).meldungen[0] || null; bestaetigt = s.status === "bestaetigt" ? true : s.status === "nicht gelesen" ? undefined : false;
      geaendert = bestaetigt === undefined ? undefined : (s.aenderungen || []).filter((a) => a && a.feld).map((a) => (a.alt && a.neu ? `${a.feld}: ${a.alt} → ${a.neu}` : a.feld)).join(" · ") || (s.status === "geaendert" ? "Einzelheiten" : ""); }
  }
  const sak = team.find((x) => istSakraCode(x.funktion) || istSakraCode(x.zweitfunktion));
  return { meldung, bestaetigt, antwort, felder: { treffpunkt: e ? txt(e.tp).replace(/https?:\/\/\S+/g, "").replace(/^Treffpunkt:?\s+/i, "").trim() : "", ansprechpartner: e ? [sak && !istDiese(sak, person) ? `Sakra ${sak.name}` : sak ? "ist selbst der Sakra" : "", txt(e.ap)].filter(Boolean).join(" · ") : "", geaendert } };
}

/** L'état du LN d'une Schicht finie, par les règles de l'app (ln/logic.js) : sa ligne, sinon celle d'un autre jour qui la couvre, sinon la
 *  croix du plan. null : aucun Nachweis demandé (Ausfall, non confirmée…). undefined : state:ln pas lu. */
export function lnStatus(ln, e, k, jetzt) {
  if (!ln || typeof ln !== "object" || !k.lnGrund) return undefined;
  const dd = k.dayDate(e.woche.monday, e.tag), key = `${e.weekTag}|${e.block}|${e.tag}`, deckt = k.lnRecMitInhalt(ln[key]) ? null : k.deckenderLn(ln, { tag: e.weekTag, bi: e.block, dd, key });
  const rec = k.lnRecMitInhalt(ln[key]) || (deckt && deckt.rec) || null;
  if (!rec && k.lnGrund(e, { datum: dd, jetzt })) return null;
  const status = k.mapStatus(rec, !!e.ln);
  return { status, motiv: status === "abgelehnt" ? txt(rec && rec.motiv) : "", ...(status === "abgelehnt" && txt(rec && rec.note) ? { note: txt(rec.note) } : {}) };
}
const OFFEN = new Set(["angefordert", "abgelehnt"]);
/** Les Schichten dont cette personne porte le Nachweis (Sakra ou BÜP désigné). */
export const sakraEinsaetze = (eins, person) => (eins || []).filter((x) => istDiese(x, person) && (istSakraCode(x.funktion) || istSakraCode(x.zweitfunktion)));

/** Le chemin du Sakra : la plus ancienne Schicht au Nachweis ouvert, sinon celle qui vient, sinon la dernière. */
export function wegSakra({ person, q, k, jetzt, alle = undefined }) {
  const eins = alle === undefined ? einsaetzeAus(q.weeks, k) : alle;
  if (!eins || !Array.isArray(q.antraege)) return sakraWeg({});
  const jetztMs = jetzt.getTime(), meine = sakraEinsaetze(eins, person).filter((x) => daAm(person, q.antraege, x.datum, k));
  const vorbei = meine.filter((x) => x.endeMs <= jetztMs), mitLn = vorbei.map((x) => [x, lnStatus(q.ln, x, k, jetzt)]);
  const lnDa = !!q.ln && typeof q.ln === "object", offen = lnDa ? mitLn.filter(([, l]) => l && OFFEN.has(l.status)) : null;
  const kommt = meine.find((x) => x.endeMs > jetztMs) || null;
  const e = offen && offen.length ? offen[0][0] : kommt || (vorbei.length ? vorbei[vorbei.length - 1] : null);
  if (!e) return sakraWeg({ schicht: null });
  const team = teamVon(eins, e);
  const gemeldet = q.anwesen && typeof q.anwesen === "object" ? team.some((x) => { const a = q.anwesen[x.id]; return !!(a && txt(typeof a === "object" ? a.st : a)); }) : undefined;
  const fort = lnDa ? mitLn.filter(([x, l]) => x.id !== e.id && l && !OFFEN.has(l.status)).pop() : null;   // le dernier parti : il reste suivi jusqu'à la réponse du bureau
  const w = sakraWeg({ ln: e.endeMs <= jetztMs ? lnStatus(q.ln, e, k, jetzt) : undefined, offen: offen ? offen.length : undefined,
    schicht: { datum: e.datum, von: e.von, ort: ortVon(e), koepfe: new Set(team.map((x) => txt(x.maId) || norm(x.name))).size, vorbei: e.endeMs <= jetztMs, laeuft: e.startMs <= jetztMs && e.endeMs > jetztMs, gemeldet } });
  const v = fort ? { ...w, felder: [...w.felder, ["Letzter Nachweis", `${tagKurz(fort[0].datum)} · ${ortVon(fort[0])} · ${LN_WORT[fort[1].status].replace("Nachweis ", "")}`]] } : w;
  // Aujourd'hui, quelqu'un de son équipe n'est pas encore gemeldet : c'est « Dringend » sur son téléphone (aufgabenQuellen.js, praesenz-), donc la première action ici aussi
  const heute = k.isoDay(jetzt), offenHeute = q.anwesen && typeof q.anwesen === "object" ? meine.filter((x) => x.datum === heute).map((x) => { const t = teamVon(eins, x).filter((y) => !istDiese(y, person)); return [t.filter((y) => istGemeldet(q, y)).length, t.length]; }).find(([da, von]) => da < von) : null;
  return offenHeute ? { ...v, bereit: false, titel: v.bereit && v.tag ? `Stand für ${v.tag}` : v.titel, naechste: { verb: "Präsenz deines Teams melden", sub: `Heute · ${offenHeute[0]} von ${offenHeute[1]}`, halt: "vorort" } } : v;
}

/** Les deux nœuds, vus par le bureau : des nombres seulement, aucun nom. null par champ : pas lu. */
export function knotenLage({ q, k, jetzt }) {
  const eins = einsaetzeAus(q.weeks, k);
  if (!eins) return { mitarbeiter: null, sakra: null };
  const heute = k.isoDay(jetzt), jetztMs = jetzt.getTime(), wer = (x) => txt(x.maId) || norm(x.name);
  const [w0, w1] = k.wochenUmHeute(q.weeks, jetzt), tags = new Set([w0, w1].filter(Boolean).map((w) => w.tag));
  const kommen = eins.filter((x) => x.endeMs > jetztMs && tags.has(x.weekTag));
  let offen = null;
  if (q.bst) { const m = new Map(); for (const w of [w0, w1]) if (w) for (const [id, st] of k.kernK.wochenStatusOhnePaie(w, q.bst.conf, q.bst.conf2)) m.set(id, st && st.st); offen = kommen.filter((x) => { const s = m.get(String(x.id)); return s && s !== "bestaetigt" && s !== "abgelehnt"; }).length; }
  const sak = eins.filter((x) => istSakraCode(x.funktion) || istSakraCode(x.zweitfunktion)), kasten = (l) => new Set(l.map((x) => `${x.weekTag}|${x.block}|${x.tag}`)).size;
  const vorbei = sak.filter((x) => x.endeMs <= jetztMs && w0 && x.weekTag === w0.tag);
  return {
    mitarbeiter: { heute: new Set(eins.filter((x) => x.datum === heute).map(wer)).size, kommen: kommen.length, offen },
    sakra: { heute: new Set(sak.filter((x) => x.datum === heute).map(wer)).size, offen: q.ln ? kasten(vorbei.filter((x) => { const l = lnStatus(q.ln, x, k, jetzt); return !!l && OFFEN.has(l.status); })) : null },
  };
}
export const schluessel = (p) => (p ? (p.maId ? `id:${p.maId}` : `n:${p.name}`) : "");
/** Les personnes du Wochenplan pour ce rôle, une fois chacune, triées. */
export function personenVon(eins, rolle) {
  const m = new Map();
  for (const e of eins || []) { const p = { name: String(e.name || "").trim(), maId: String(e.maId || "").trim() }; if (!p.name || m.has(schluessel(p))) continue; if (rolle === "sakra" && !sakraEinsaetze([e], p).length) continue; m.set(schluessel(p), p); }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name, "de") || a.maId.localeCompare(b.maId));
}
