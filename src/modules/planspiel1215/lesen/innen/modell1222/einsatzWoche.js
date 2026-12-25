// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — LE MODÈLE DE L'EINSATZLEITUNG (clé planspiel:innen_modell_1222, AUS).
//  PUR : ni React, ni réseau, ni horloge (« heute » est reçu). Entrée : les lectures existantes, réduites par l'hôte
//  (host/innenModellEinsatz1222.js). Sortie : la semaine comme un LIEU — Baustellen (voies) × jours, Schichten avec leurs
//  personnes, leurs véhicules et leurs lits — et, pour CHAQUE objet, ce que demande le concept (1-KONZEPT.md §2, §3, §13) :
//    · ses maillons de l'heure (7) et ses conditions (8), une par une, avec le profil qui les tient ;
//    · les cinq questions : geplant, erledigt, Nachweise, fehlt, nächster Schritt ;
//    · chaque point rouge ou orange : cause, responsable, délai, heures en jeu ;
//    · ses gestes, d'après son ÉTAT (jamais d'après son seul type) et les écrans que ce profil ouvre.
//  RÈGLES : une source absente = « nicht gelesen », jamais 0 ; aucun motif d'absence, aucun montant, aucune adresse ;
//  les noms par namenRegel (_innen.js). Aucune écriture : un geste est l'adresse du vrai écran.
// ============================================================
import { schichtZeit } from "./schichtZeit1223.js";
import { txt, liste, istObj, isoTag, namenRegel, baustellenIndex } from "../_innen.js";
import { kwGrenzen, kwVon } from "../kw.js";
import { lnStand } from "./lnStand.js";
import { namenWorte, planAuskunft } from "../../../../../lib/planAuskunft1223.js";
import { fahrtRegel } from "./fahrtRegel1223.js"; import { baldTage } from "../../../../../lib/warnFristen1225.js";
import { adresseBauen, linkAdresse } from "../../../../../lib/navigation/adresse.js";

export const NG = "nicht gelesen";
const TAG_KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const TAG_LANG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const SPUR = Object.freeze({ F: "Früh", T: "Tag", S: "Spät", N: "Nacht" });
export const PROFIL = Object.freeze({ einsatzleiter: "Einsatzleitung", verwaltung: "Verwaltung", qm: "Qualitätsmanagement", fuhrpark: "Fuhrpark",
  fahrgemeinschaft: "Fahrgemeinschaft", unterkunft: "Unterkunft", material: "Materialwirtschaft", kraftstoff: "Kraftstoff", master: "Administrator",
  projektmanager: "Projektmanager", lnb: "LN-Management", lohn: "Lohnbuchhaltung" });
/** La chaîne de l'heure (konzept §2, plan A) : le maillon et le profil qui le tient. */
export const GLIEDER = Object.freeze([[1, "Beauftragt", "projektmanager"], [2, "Geplant", "einsatzleiter"], [3, "Bestätigt", "einsatzleiter"], [4, "Durchgeführt", "einsatzleiter"],
  [5, "Nachgewiesen", "lnb"], [6, "Freigegeben", "lohn"], [7, "Bilanz", "projektmanager"]].map(([nr, titel, profil]) => Object.freeze({ nr, titel, profil })));

const norm = (s) => txt(s).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
export const datumText = (iso) => { const d = isoTag(iso); return d ? `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}` : NG; };
const tageBis = (von, bis) => Math.round((Date.parse(`${bis}T00:00:00Z`) - Date.parse(`${von}T00:00:00Z`)) / 86400000);
const r1 = (n) => Math.round(n * 10) / 10;
export const stundenText = (h) => (typeof h === "number" ? `${h.toLocaleString("de-DE")} Std.` : NG);
const zahlWort = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
/** Le délai, dit depuis aujourd'hui : « heute, 06:00 Uhr », « in 2 Tagen (18.12.2026) », « seit 3 Tagen offen (…) ». */
export function fristText(heute, iso, uhr = null) {
  if (!heute || !iso) return NG;
  const n = tageBis(heute, iso), u = uhr ? `, ${uhr} Uhr` : "";
  if (n === 0) return `heute${u}`;
  if (n === 1) return `morgen${u}`;
  if (n > 1) return `in ${n} Tagen (${datumText(iso)}${u})`;
  return n === -1 ? `seit gestern offen (${datumText(iso)})` : `seit ${-n} Tagen offen (${datumText(iso)})`;
}
const LN_TEXT = Object.freeze({ angefordert: "angefordert", eingereicht: "eingereicht, noch nicht geprüft", abgelehnt: "abgelehnt", akzeptiert: "akzeptiert", abgeleitet: "liegt zur Unterschrift", unterschrieben: "unterschrieben" });
export const EINWEISUNG_TEXT = Object.freeze({ zu_tun: "noch zu machen", geplant: "geplant", erfolgt: "erfolgt", unterschrift_ausstehend: "Unterschrift fehlt noch", nachweis_erhalten: "Nachweis erhalten" });
const EINGEWIESEN = new Set(["erfolgt", "nachweis_erhalten"]);
const LN_BELEGT = new Set(["akzeptiert", "unterschrieben", "abgeleitet"]);

/**
 * @param q  { weeks, einsaetze, nettoJeSchicht, bestaetigungGelesen, durchfuehrungGelesen, soll, lnState, baustellen, mitarbeiter,
 *             sperren, fahrzeuge, zuordnungen, fahrgemeinschaften, vorschlaege, unterkuenfte, tankanfragen, material }  (absent = non lu)
 * @returns le modèle, ou null si la semaine n'est pas lisible du tout (la vue le dit).
 */
export function einsatzModell(q0 = {}, { profil = null, uhr = null, heute: h0 = null, kw = null, rechte = null, selbst = null } = {}) {
  const q = istObj(q0) ? q0 : {};
  const heute = isoTag(h0) || null;
  const g = kwGrenzen(kw || (heute ? kwVon(heute) : null));
  if (!g) return null;
  const darf = (v) => Array.isArray(rechte) && rechte.includes(v);
  const arr = (k) => (Array.isArray(q[k]) ? q[k].filter(istObj) : null);
  const W = arr("weeks"), woche = W ? W.find((w) => { const m = isoTag(w.monday); return !!m && m >= g.von && m <= g.bis; }) || null : null;
  const FZ = arr("fahrzeuge"), ZU = arr("zuordnungen"), FG = arr("fahrgemeinschaften"), VS = arr("vorschlaege"), UN = arr("unterkuenfte"), SP = arr("sperren"), TA = arr("tankanfragen"), MAT = arr("material"), NW = arr("nachweise"), nwOffen = q.nachweise === null;
  const nwVon = new Map(liste(NW).map((x) => [`${isoTag(x.montag)}|${x.bi}|${isoTag(x.datum)}|${txt(x.ma)}`, x.st])), HAND_OFFEN = q.fahrten === null;
  const LN = istObj(q.lnState) ? q.lnState : null;
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const bauId = baustellenIndex(q.baustellen);
  const kwNr = Number(g.kw.slice(-2));
  const montag = g.von;
  const planPfad = (bi) => adresseBauen({ view: "plan", montag, objekt: bi == null ? null : { art: "kasten", bi } });
  const schirm = (view) => adresseBauen({ view, montag });
  /** Un geste : seulement si CE profil ouvre l'écran ; sinon le nom de celui qui le tient (jamais un bouton mort). */
  const geste = (titel, view, pfad, wer) => (darf(view) ? { titel, pfad, link: linkAdresse(pfad), wer: PROFIL[wer] } : { titel, pfad: null, link: null, wer: PROFIL[wer] });

  const tage = g.tage.map((d, i) => ({ id: `tag:${i}`, art: "tag", titel: `${TAG_LANG[i]}, ${datumText(d)}`, schichten: [], i, datum: d, kurz: TAG_KURZ[i], lang: TAG_LANG[i], datumText: datumText(d), heute: d === heute, vergangen: !!heute && d < heute }));

  // ---------- les personnes de la semaine ----------
  const personen = new Map();
  const person = (maId, name) => {
    const id = txt(maId) ? `mitarbeiter:${txt(maId)}` : `person:${norm(name)}`;
    if (!personen.has(id)) { N.add(maId, name); personen.set(id, { id, art: "person", maId: txt(maId) || null, roh: txt(name), schichten: [], abwesend: [], haus: null, fahrzeug: null }); }
    return personen.get(id);
  };
  for (const m of liste(q.mitarbeiter)) if (istObj(m) && txt(m.id)) person(m.id, m.name);
  // le plan nomme parfois une personne sans son numéro : un nom porté par UN SEUL Mitarbeiter est cette personne (sinon elle serait dite
  // « frei » alors qu'elle travaille) ; un nom porté par deux reste un nom, on ne devine pas
  const jeName = new Map();
  for (const m of liste(q.mitarbeiter)) if (istObj(m) && txt(m.id) && norm(m.name)) jeName.set(norm(m.name), jeName.has(norm(m.name)) ? null : txt(m.id));
  const wer = (maId, name) => txt(maId) || jeName.get(norm(name)) || null;
  const abwesend = new Set(liste(SP).filter((s) => txt(s.maId)).map((s) => `${txt(s.maId)}|${isoTag(s.datum)}`));
  for (const s of liste(SP)) { const p = personen.get(`mitarbeiter:${txt(s.maId)}`), i = g.tage.indexOf(isoTag(s.datum)); if (p && i >= 0 && !p.abwesend.includes(i)) p.abwesend.push(i); }

  // ---------- les véhicules ----------
  const fahrzeuge = new Map();
  for (const f of liste(FZ)) {
    if (!txt(f.id) || f.geloescht) continue;
    const tuev = isoTag(f.tuevBis) || null;
    fahrzeuge.set(txt(f.id), { id: `fahrzeug:${txt(f.id)}`, art: "fahrzeug", titel: txt(f.kennzeichen) || "Fahrzeug", typ: txt(f.typ) || null, status: txt(f.status) || null,
      tuev, tuevVorbei: !!(tuev && heute && tuev < heute), tuevBald: !!(tuev && heute && tuev >= heute && tageBis(heute, tuev) <= baldTage()), schichten: [], personen: [] });
  }
  const zuordnungAm = (maId, datum) => {
    const c = liste(ZU).filter((z) => txt(z.mitarbeiterId) === maId && isoTag(z.von) && isoTag(z.von) <= datum && (!isoTag(z.bis) || datum <= isoTag(z.bis)));
    c.sort((a, b) => String(isoTag(b.von)).localeCompare(String(isoTag(a.von))));
    return c.length ? txt(c[0].fahrzeugId) : null;   // = fuhrpark/logic.js#fahrzeugFuerMitarbeiterAm
  };

  // ---------- les logements ----------
  const haeuser = new Map();
  const bettAm = new Map();   // « maId|datum » → id de la maison
  for (const u of liste(UN)) {
    if (!txt(u.id) || /inaktiv|archiv|gek(ü|ue)ndigt|storn/i.test(txt(u.status))) continue;
    const plaetze = Number(u.plaetze) > 0 ? Number(u.plaetze) : null;
    const h = { id: `haus:${txt(u.id)}`, art: "haus", titel: txt(u.name) || "Unterkunft", plaetze, naechte: g.tage.map(() => []), auszug: [], schichten: [] };
    for (const b of liste(u.belegungen)) {
      if (!istObj(b) || /storn/i.test(txt(b.status))) continue;
      const von = isoTag(b.von), bis = isoTag(b.bis) || null;
      if (!von) continue;
      g.tage.forEach((d, i) => { if (d >= von && (!bis || d <= bis)) { const pid = txt(b.maId) ? person(b.maId, b.name).id : null; h.naechte[i].push(pid); if (txt(b.maId)) bettAm.set(`${txt(b.maId)}|${d}`, txt(u.id)); } });
      if (bis && g.tage.includes(bis)) h.auszug.push({ datum: bis, personId: txt(b.maId) ? `mitarbeiter:${txt(b.maId)}` : null });
    }
    haeuser.set(txt(u.id), h);
  }

  // ---------- les Baustellen (voies) et leurs Schichten ----------
  const voies = new Map(), schichten = [];
  const jeKastenTag = new Map();
  for (const e of liste(q.einsaetze)) { const k = `${e.kasten}-${e.tag}`; if (!jeKastenTag.has(k)) jeKastenTag.set(k, []); jeKastenTag.get(k).push(e); }
  const fahrten = [...liste(FG).map((f) => ({ f, vorschlag: false })), ...liste(VS).map((f) => ({ f, vorschlag: true }))].filter(({ f }) => g.tage.includes(isoTag(f.datum)) && !/abgelehnt/i.test(txt(f.status)));   // « Beendet » se juge à la Schicht, plus bas

  const worte = namenWorte(q.mitarbeiter);
  liste(woche && woche.blocks).forEach((b, bi) => {
    if (!istObj(b)) return;
    for (let d = 0; d < 7; d++) {
      const name = txt(liste(b.titles)[d]); if (!name) continue;
      const bk = norm(name);
      if (!voies.has(bk)) voies.set(bk, { id: `baustelle:${voies.size}`, art: "baustelle", titel: name, baustelleId: bauId ? bauId(name) : null, schichten: [], kaesten: [] });
      const voie = voies.get(bk); if (!voie.kaesten.includes(bi)) voie.kaesten.push(bi);
      const day = istObj(liste(b.days)[d]) ? b.days[d] : {};
      const datum = g.tage[d], E = jeKastenTag.get(`${bi}-${d}`) || [];
      const id = `schicht:${bi}-${d}`;
      const status = txt(day.status);
      const storniert = /storn|abgesagt|entf|ausfall/i.test(status);
      const spur = SPUR[txt(b.spur).toUpperCase()] || null;
      const m = /^(\d{1,2})[:.](\d{2})(?:\s*[-–]\s*(\d{1,2})[:.](\d{2}))?/.exec(txt(day.uhrzeit));
      const von = m ? `${m[1].padStart(2, "0")}:${m[2]}` : null, bis = m && m[3] ? `${m[3].padStart(2, "0")}:${m[4]}` : null;
      const netto = istObj(q.nettoJeSchicht) && q.nettoJeSchicht[`${bi}-${d}`] > 0 ? r1(q.nettoJeSchicht[`${bi}-${d}`] / 60) : null;
      const leute = [], zeit = schichtZeit({ datum, von, bis, heute, uhr });
      for (const e of E) { const p = person(wer(e.maId, e.name), e.name); if (!leute.some((x) => x.id === p.id)) leute.push({ id: p.id, maId: p.maId, bestaetigt: e.bestaetigt, durch: e.durch, frei: typeof e.frei === "boolean" ? e.frei : null, abwesend: !!p.maId && abwesend.has(`${p.maId}|${datum}`), gilt: p.maId ? nwVon.get(`${montag}|${bi}|${datum}|${p.maId}`) || null : null, funktion: txt(e.funktion) || null }); }
      const soll = istObj(q.soll) && Number(q.soll[`${bi}-${d}`]) > 0 ? Number(q.soll[`${bi}-${d}`]) : null;
      const fl = istObj(q.fehlen) && Array.isArray(q.fehlen[`${bi}-${d}`]) ? q.fehlen[`${bi}-${d}`] : null, fehlt = fl ? fl.reduce((a, x) => a + x.fehlt, 0) : Math.max(0, (soll || 0) - leute.length), fehltWas = fl && fl.length ? fl.map((x) => `${x.fehlt} × ${x.funktion}`).join(", ") : null;
      const s = { id, art: "schicht", titel: name, kasten: bi, tag: d, datum, baustelle: voie.id, spur, von, bis, nacht: spur ? spur === "Nacht" : !!(von && (von >= "18:00" || von < "04:00")),
        netto, status, storniert, vergangen: zeit.vorbei, istHeute: zeit.imGang, leute, soll, fehlt, fehltWas, fahrzeuge: [], haeuser: [], fahrt: [], auftrag: !!txt(day.anr), pfad: planPfad(bi) };
      s.auskunft = planAuskunft(b, d, { profil, namen: worte, ziel: darf("plan") ? linkAdresse(s.pfad) : null, vorbei: zeit.vorbei || storniert });
      const rec = LN ? LN[`${txt(woche.tag)}|${bi}|${d}`] : null;
      s.ln = !LN ? NG : lnStand(rec) || ((E.length > 0 && E.every((e) => e.lnHaken)) ? "akzeptiert" : null);
      s.abruf = istObj(q.abruf) ? q.abruf[`${bi}-${d}`] || (E.length ? "ohne" : null) : null;
      const ein = istObj(day.z) && istObj(day.z.einweisung) ? day.z.einweisung : null;
      s.einweisung = ein && (ein.pflicht === true || txt(ein.status)) ? txt(ein.status) || "fehlt" : null;
      s.material = MAT ? MAT.filter((x) => isoTag(x.datum) === datum && Number(x.kasten) === bi) : null;
      s.matStand = istObj(q.materialStand) ? liste(q.materialStand[`${bi}-${d}`]) : [];   // le Stand écrit au Wochenplan (_w1.js#materialDerSchicht)
      s.identitaet = (istObj(q.identitaet) && q.identitaet[`${bi}-${d}`]) || null;   // concept 5.4 : une copie dit son origine, deux projets possibles se disent
      s.tank = TA ? TA.filter((x) => isoTag(x.datum) === datum && leute.some((l) => l.maId && l.maId === txt(x.ma))) : null;
      for (const l of leute) {
        const p = personen.get(l.id); if (!storniert) p.schichten.push(id);
        const fz = l.maId ? zuordnungAm(l.maId, datum) : null;
        if (fz && fahrzeuge.has(fz)) { const F = fahrzeuge.get(fz); if (!s.fahrzeuge.includes(F.id)) s.fahrzeuge.push(F.id); if (!F.personen.includes(p.id)) F.personen.push(p.id); p.fahrzeug = F.id; }
        const ha = l.maId ? bettAm.get(`${l.maId}|${datum}`) : null;
        if (ha) { const H = haeuser.get(ha); if (!s.haeuser.includes(H.id)) s.haeuser.push(H.id); p.haus = H.id; }
      }
      for (const { f, vorschlag } of fahrten) {
        if (isoTag(f.datum) !== datum) continue;
        // terminée après une Schicht passée : le trajet reste dans l'histoire (comme FG_ALS_FAHRT_STATUS) ; terminée avant : plus personne ne roule
        if (/beendet/i.test(txt(f.status)) && (vorschlag || !zeit.vorbei)) continue;
        const mit = [txt(f.fahrer && f.fahrer.maId) || txt(f.fahrerId), ...liste(f.mitfahrer).map((x) => txt(x && x.maId))].filter(Boolean);
        if (norm(f.baustelle) !== bk || !leute.some((l) => l.maId && mit.includes(l.maId))) continue;
        s.fahrt.push({ offen: vorschlag || /vorschlag|änderung|problem/i.test(txt(f.status)), personen: mit.length });
        const F = fahrzeuge.get(txt(f.fahrzeugId)); if (F && !s.fahrzeuge.includes(F.id)) s.fahrzeuge.push(F.id);
      }
      if (!storniert) { for (const f of s.fahrzeuge) { const F = [...fahrzeuge.values()].find((x) => x.id === f); F.schichten.push(id); } for (const h of s.haeuser) { const H = [...haeuser.values()].find((x) => x.id === h); if (!H.schichten.includes(id)) H.schichten.push(id); } }
      voie.schichten.push(id); tage[d].schichten.push(id); schichten.push(s);
    }
  });
  const S = new Map(schichten.map((s) => [s.id, s]));
  const namen = N.karte() || {};
  const nameVon = (id) => namen[id] || (id.startsWith("person:") && Object.keys(namen).length && personen.get(id) ? personen.get(id).roh : "") || "Mitarbeiter";
  for (const p of personen.values()) p.titel = nameVon(p.id);

  // ---------- les faits à régler (cause, responsable, délai, heures) ----------
  const befunde = [];
  const befund = (o, art, schwere, titel, ursache, wer, fristIso, uhr, stunden, gesten) => {
    const f = { id: `${o.id}|${art}`, objekt: o.id, art, schwere, titel, ursache, zustaendig: PROFIL[wer], profil: wer, frist: fristIso || null, uhr: uhr || null, fristText: fristText(heute, fristIso, uhr), stunden: typeof stunden === "number" ? r1(stunden) : NG, gesten };
    befunde.push(f); (o.befunde = o.befunde || []).push(f);
  };
  const std = (s, n) => (s.netto == null ? null : s.netto * n);
  for (const s of schichten) {
    s.befunde = [];
    if (s.storniert) continue;
    const kasten = (titel) => geste(titel, "plan", s.pfad, "einsatzleiter");
    const n = s.leute.length;
    if (!n) {
      if (s.vergangen) befund(s, "unbesetzt", "offen", "Niemand war eingeteilt", "Im Wochenplan steht für diesen Tag keine Person.", "einsatzleiter", s.datum, null, std(s, s.soll || 1), [kasten("Schicht im Plan klären")]);
      else befund(s, "luecke", "blockiert", "Niemand eingeteilt", "Im Wochenplan steht für diesen Tag keine Person.", "einsatzleiter", s.datum, s.von, std(s, s.soll || 1), [kasten("Schicht besetzen")]);
    } else if (s.fehlt && !s.vergangen) {
      befund(s, "unterbesetzt", "blockiert", `${zahlWort(s.fehlt, "Person fehlt", "Personen fehlen")}`, s.fehltWas ? `Es fehlt ${s.fehltWas}. Insgesamt ${n === 1 ? "ist 1 Person" : `sind ${n} Personen`} eingeteilt.` : `Verlangt sind ${s.soll}, eingeteilt ${n === 1 ? "ist" : "sind"} ${n}.`, "einsatzleiter", s.datum, s.von, std(s, s.fehlt), [kasten("Fehlende Person einteilen")]);
    }
    const weg = s.leute.filter((l) => l.abwesend);
    if (weg.length && !s.vergangen) befund(s, "abwesend", "blockiert", weg.length === 1 ? `${nameVon(weg[0].id)} ist abwesend` : `${weg.length} Personen sind abwesend`, "Eingeteilt, aber für diesen Tag als abwesend eingetragen.", "einsatzleiter", s.datum, s.von, std(s, weg.length), [kasten("Ersatz einteilen")]);
    const zu = s.leute.filter((l) => l.gilt === "ungueltig" && !l.abwesend);
    if (zu.length && !s.vergangen) befund(s, "gilt", "blockiert", zu.length === 1 ? `Nachweis von ${nameVon(zu[0].id)} gilt nicht` : `Nachweise von ${zu.length} Personen gelten nicht`, "An diesem Tag lässt die App die Person nicht einplanen: ein nötiger Nachweis ist abgelaufen, ungeprüft oder fehlt.", "verwaltung", s.datum, s.von, std(s, zu.length), [kasten("Ersatz einteilen"), geste("Nachweis erneuern", "dokumente", schirm("dokumente"), "verwaltung")]);
    const matOffen = s.matStand.filter((m) => m.offen);
    if (matOffen.length && !s.vergangen) befund(s, "material", "offen", `Material nicht bereit: ${matOffen.map((m) => m.name).join(", ")}`, `Im Wochenplan steht: ${matOffen.map((m) => `${m.name} (${m.status})`).join(", ")}.`, "material", s.datum, s.von, null, [geste("Material klären", "material", schirm("material"), "material")]);
    if (/problem/i.test(s.status)) befund(s, "problem", "blockiert", "Problem gemeldet", "Die Schicht steht im Wochenplan auf „Problem“.", "einsatzleiter", s.datum, s.von, std(s, n), [kasten("Problem im Plan klären")]);
    const unb = s.leute.filter((l) => l.bestaetigt === false && !l.abwesend);
    if (unb.length && !s.vergangen) befund(s, "unbestaetigt", "offen", `${zahlWort(unb.length, "Zusage fehlt", "Zusagen fehlen")}`, `Noch keine Antwort von ${unb.map((l) => nameVon(l.id)).join(", ")}.`, "einsatzleiter", s.datum, s.von, std(s, unb.length), [geste("Bestätigung nachfassen", "unbest", schirm("unbest"), "einsatzleiter")]);
    const offenDurch = s.leute.filter((l) => l.durch === "offen");
    if (s.vergangen && offenDurch.length) befund(s, "durchfuehrung", "offen", "Durchführung nicht eingetragen", `Für ${zahlWort(offenDurch.length, "Person", "Personen")} steht nicht fest, ob gearbeitet wurde.`, "einsatzleiter", s.datum, null, std(s, offenDurch.length), [geste("Durchführung eintragen", "durchfuehrung", schirm("durchfuehrung"), "einsatzleiter")]);
    if (s.vergangen && n && s.ln !== NG && !LN_BELEGT.has(s.ln)) {
      const [t, u, k] = s.ln === "abgelehnt" ? ["Leistungsnachweis abgelehnt", "Der eingereichte Nachweis wurde nicht angenommen.", "Nachweis klären"]
        : s.ln === "eingereicht" ? ["Leistungsnachweis nicht geprüft", "Er ist eingereicht und wartet auf die Prüfung.", "Nachweis prüfen"]
          : ["Leistungsnachweis fehlt", s.ln === "angefordert" ? "Er ist angefordert und noch nicht da." : "Für diese Schicht liegt keiner vor.", "Nachweis anfordern"];
      befund(s, "ln", s.ln === "abgelehnt" ? "blockiert" : "offen", t, u, "lnb", s.datum, null, std(s, n), [geste(k, "ln", schirm("ln"), "lnb")]);
    }
    if (s.einweisung && !EINGEWIESEN.has(s.einweisung) && !s.vergangen) befund(s, "einweisung", "offen", "Einweisung noch nicht erledigt", `Für diese Schicht ist eine Einweisung vorgeschrieben: ${EINWEISUNG_TEXT[s.einweisung] || "ihr Stand fehlt"}.`, "qm", s.datum, s.von, std(s, n), [kasten("Einweisung im Plan eintragen")]);
    const zwei = s.identitaet && s.identitaet.projekte;
    if (zwei) befund(s, "projekt", "offen", `Projekt unklar, ${zwei.anzahl} kommen in Frage`, `${zwei.namen.length ? `${zwei.namen.join(" und ")} passen` : "Mehrere Projekte passen"} zu dieser Schicht. Bis das geklärt ist, zählen ihre Stunden für keines davon.`, "einsatzleiter", s.datum, null, std(s, n), [kasten("Projekt-Nr. in der Schicht eintragen")]);
    if (s.fahrt.some((f) => f.offen) && !s.vergangen) befund(s, "fahrt", "offen", "Fahrgemeinschaft nicht entschieden", "Ein Vorschlag liegt vor und ist noch offen.", "fahrgemeinschaft", s.datum, s.von, null, [geste("Vorschlag entscheiden", "fahrgemeinschaft", schirm("fahrgemeinschaft"), "fahrgemeinschaft")]);
  }
  const erste = (ids) => ids.map((x) => S.get(x)).filter((s) => s && !s.vergangen).sort((a, b) => a.datum.localeCompare(b.datum))[0] || null;
  for (const f of fahrzeuge.values()) {
    f.befunde = [];
    const s = erste(f.schichten);
    const wartung = geste("Termin für den TÜV eintragen", "fzwartung", schirm("fzwartung"), "fuhrpark");
    const kommend = f.schichten.map((x) => S.get(x)).filter((x) => !x.vergangen);
    // les heures des personnes que CE véhicule amène (jamais celles de toute la Schicht)
    const hF = kommend.some((x) => x.netto != null) ? kommend.reduce((a, x) => a + (x.netto || 0) * x.leute.filter((l) => l.maId && zuordnungAm(l.maId, x.datum) === f.id.slice(9)).length, 0) : null;   // garde:null-ok seulement les Schichten qui portent une durée
    const anders = geste("Anderes Fahrzeug zuordnen", "fzzuord", schirm("fzzuord"), "fuhrpark");
    if (f.tuevVorbei) befund(f, "tuev", s ? "blockiert" : "offen", `${f.titel}: TÜV abgelaufen`, `Gültig war er bis ${datumText(f.tuev)}.${s ? " Das Fahrzeug ist trotzdem vorgesehen." : ""}`, "fuhrpark", s ? s.datum : f.tuev, s ? s.von : null, hF || null, s ? [anders, wartung] : [wartung]);
    else if (f.tuevBald) befund(f, "tuev", "offen", `${f.titel}: TÜV läuft bald ab`, `Gültig bis ${datumText(f.tuev)}.`, "fuhrpark", f.tuev, null, null, [wartung]);
    if (/werkstatt|stillgelegt/i.test(f.status || "") && s) befund(f, "werkstatt", "blockiert", `${f.titel} steht nicht bereit`, /werkstatt/i.test(f.status) ? "Das Fahrzeug ist in der Werkstatt, aber für eine Schicht vorgesehen." : "Das Fahrzeug ist stillgelegt, aber für eine Schicht vorgesehen.", "fuhrpark", s.datum, s.von, hF || null, [anders]);
    // la Schicht hérite de l'arrêt de son véhicule : elle n'est pas « bereit » ; le fait n'est compté qu'une fois dans la liste
    const halt = f.befunde.find((b) => b.schwere === "blockiert");
    if (halt) for (const x of kommend) x.befunde.push({ ...halt, id: `${x.id}|${halt.id}`, geerbt: true, frist: x.datum, uhr: x.von, fristText: fristText(heute, x.datum, x.von), stunden: x.netto == null ? NG : r1(x.netto * x.leute.filter((l) => l.maId && zuordnungAm(l.maId, x.datum) === f.id.slice(9)).length) || NG });
  }
  for (const h of haeuser.values()) {
    h.befunde = [];
    const voll = h.plaetze == null ? -1 : h.naechte.findIndex((x, i) => x.length > h.plaetze && (!heute || g.tage[i] >= heute));
    if (voll >= 0) befund(h, "ueberbelegt", "blockiert", `${h.titel} ist überbelegt`, `${h.naechte[voll].length} Personen auf ${h.plaetze} Betten in der Nacht vom ${datumText(g.tage[voll])}.`, "unterkunft", g.tage[voll], null, null, [geste("Belegung ändern", "unterkunft", schirm("unterkunft"), "unterkunft")]);
    const aus = h.auszug.filter((x) => !heute || x.datum >= heute).sort((a, b) => a.datum.localeCompare(b.datum));
    if (aus.length) befund(h, "auszug", "offen", zahlWort(aus.length, "Auszug diese Woche", "Auszüge diese Woche"), `Die Belegung endet am ${datumText(aus[0].datum)}.`, "unterkunft", aus[0].datum, null, null, [geste("Auszug vorbereiten", "unterkunft", schirm("unterkunft"), "unterkunft")]);
  }
  const RANG = { blockiert: 0, offen: 1 };
  befunde.sort((a, b) => RANG[a.schwere] - RANG[b.schwere] || String(a.frist || "9").localeCompare(String(b.frist || "9")) || String(a.uhr || "").localeCompare(String(b.uhr || "")) || a.id.localeCompare(b.id));

  // ---------- maillons et conditions de chaque Schicht ----------
  const fahrtVon = fahrtRegel({ ...q, plan: schichten.filter((s) => !s.storniert).flatMap((s) => s.leute.filter((l) => l.maId).map((l) => ({ ma: l.maId, datum: s.datum, baustelle: s.titel }))) });   // tout le plan de la semaine : un trajet peut servir plusieurs Baustellen
  for (const s of schichten) {
    s.zustand = s.storniert ? "storniert" : s.befunde.some((f) => f.schwere === "blockiert") ? "blockiert" : s.befunde.length ? "offen" : !s.leute.length ? "offen" : s.vergangen && s.ln === NG ? "ng" : "bereit";   // AU-4.2a : Nachweise nicht gelesen → weder « erledigt » noch grün
    s.zustandText = s.storniert ? (/ausfall/i.test(s.status) ? "Ausfall" : "storniert") : s.zustand === "blockiert" || s.zustand === "offen" ? (s.befunde.find((f) => f.schwere === "blockiert") || s.befunde[0]).titel : s.zustand === "ng" ? `Leistungsnachweis: ${NG}` : s.vergangen ? "erledigt" : "bereit";
    s.kette = ketteVon(s); s.bedingungen = bedingungenVon(s);
  }
  // « Freigegeben » : la règle de la Kette der Stunde (freigabeStufe) : après le Nachweis, le statut seul ; « Bilanz » : l'heure appelée au contrat
  function freigabe(s) {
    const n = s.leute.length, L = s.leute, f = L.filter((l) => l.frei === true).length;
    if (!n || !s.vergangen) return ["offen", "steht noch aus"];
    if (L.some((l) => l.frei === null)) return ["ng", `${NG}: diesen Stand zeigt dein Profil nicht`];
    return f === n ? ["ja", "Zeiten freigegeben"] : ["offen", `${f} von ${n} Zeiten freigegeben`];
  }
  function bilanz(s) {
    if (!s.leute.length || !s.vergangen) return ["offen", "steht noch aus"];
    if (s.abruf == null) return ["ng", `${NG}: diesen Stand zeigt dein Profil nicht`];
    return s.abruf === "ja" ? ["ja", "Stunden beim Auftrag abgerufen"] : s.abruf === "offen" ? ["offen", "Stunden noch nicht abgerufen"] : ["offen", "kein Auftrag mit Stunden hinterlegt"];
  }
  function ketteVon(s) {
    const n = s.leute.length, L = s.leute, alle = (w, f) => L.length > 0 && L.every((l) => f(l) === w);
    if (s.storniert) return GLIEDER.map((x) => ({ ...x, zustand: "entfaellt", text: s.zustandText || "storniert" }));
    const bestNg = L.length > 0 && L.every((l) => l.bestaetigt === null), ja = L.filter((l) => l.bestaetigt === true).length;
    const dNg = L.length > 0 && L.some((l) => l.durch === NG);
    const text = [
      s.auftrag ? ["ja", "Auftragsnummer eingetragen"] : ["offen", "keine Auftragsnummer eingetragen"],
      n ? (s.fehlt ? ["offen", s.fehltWas ? `${zahlWort(n, "Person", "Personen")} eingeteilt, es fehlt ${s.fehltWas}` : `${n} von ${s.soll} eingeteilt`] : ["ja", `${zahlWort(n, "Person", "Personen")} eingeteilt`]) : ["nein", "niemand eingeteilt"],
      !n ? ["offen", "noch niemand zu fragen"] : L.some((l) => l.bestaetigt === false) ? ["offen", `${ja} von ${n} zugesagt`] : bestNg ? (q.bestaetigungGelesen ? ["ja", "keine Zusage nötig"] : ["ng", NG]) : ["ja", "alle haben zugesagt"],
      !n ? ["offen", "noch nicht"] : L.some((l) => l.durch === "nein") ? ["nein", "nicht durchgeführt"] : alle("ja", (l) => l.durch) ? ["ja", "durchgeführt"] : !s.vergangen ? ["offen", s.istHeute ? "heute" : "steht noch aus"] : dNg ? ["ng", NG] : ["offen", "nicht eingetragen"],
      s.ln === NG ? ["ng", NG] : LN_BELEGT.has(s.ln) ? ["ja", LN_TEXT[s.ln]] : s.ln === "abgelehnt" ? ["nein", "abgelehnt"] : ["offen", LN_TEXT[s.ln] || (s.vergangen ? "kein Leistungsnachweis" : "steht noch aus")],
      freigabe(s), bilanz(s),
    ];
    return GLIEDER.map((x, i) => ({ ...x, zustand: text[i][0], text: text[i][1] }));
  }
  function bedingungenVon(s) {
    const n = s.leute.length, weg = s.leute.filter((l) => l.abwesend).length;
    const c = (key, titel, wer, zustand, text, ohne = null) => ({ key, titel, profil: PROFIL[wer], zustand, text, ...(ohne != null && { ohne }) });   // `ohne` : combien de personnes n'ont rien, dit à part du texte
    const niemand = ["offen", "niemand eingeteilt"];
    const F = s.fahrzeuge.map((x) => fahrzeuge.get(x.slice(9)));
    const sperre = F.find((f) => (f.befunde || []).some((b) => b.schwere === "blockiert"));
    const imBett = s.leute.filter((l) => l.maId && bettAm.has(`${l.maId}|${s.datum}`)).length;
    const nichtDa = s.leute.filter((l) => l.maId && !l.abwesend), fahrt = (l) => fahrtVon(l.maId, s.datum, { vorbei: s.vergangen, baustelle: s.titel }), ohneF = nichtDa.filter((l) => !fahrt(l)), autoF = nichtDa.filter((l) => fahrt(l) === "auto").length, pruefN = nichtDa.filter((l) => fahrt(l) === "pruefen").length, zuN = s.leute.filter((l) => l.gilt === "ungueltig" && !l.abwesend).length, unklarN = s.leute.some((l) => l.gilt === "unklar"), matZu = s.matStand.filter((m) => m.offen);
    const lager = liste(s.material).filter((x) => txt(x.artikel)).length, matN = liste(s.material).length;
    const tankOffen = liste(s.tank).filter((x) => /offen|eingereicht|angefragt|neu/i.test(txt(x.status))).length;
    const ohneText = ohneF.length ? `${ohneF.length} von ${nichtDa.length} ohne eingetragene Fahrt` : "", pruefText = pruefN ? `${zahlWort(pruefN, "Person", "Personen")}: Fahrt da, Baustelle prüfen` : "";
    const x = [
      ["person", "Person einsatzbereit", "verwaltung", ...(!n ? niemand : !SP ? ["ng", NG] : weg || (zuN && !s.vergangen) ? ["fehlt", [weg && `${weg} von ${n} abwesend`, zuN && !s.vergangen && `bei ${zuN} von ${n} gilt ein Nachweis nicht`].filter(Boolean).join(", ")] : (nwOffen || unklarN) && !s.vergangen ? ["ng", `niemand abwesend, Nachweise der Personen ${NG}`] : ["ja", NW && !s.vergangen ? "niemand abwesend, Nachweise gültig" : "niemand abwesend"])],
      ["einweisung", "Eingewiesen", "qm", ...(!s.einweisung ? ["kein", "keine Einweisung vorgeschrieben"] : [EINGEWIESEN.has(s.einweisung) ? "ja" : "offen", EINWEISUNG_TEXT[s.einweisung] || "vorgeschrieben, Stand fehlt"])],
      ["fahrzeug", "Fahrzeug und Fahrer", "fuhrpark", ...(!FZ || !ZU ? ["ng", NG] : !n ? niemand : sperre ? ["fehlt", `${sperre.titel}: ${sperre.tuevVorbei ? "TÜV abgelaufen" : "steht nicht bereit"}`] : F.length ? ["ja", F.map((f) => f.titel).join(", ")] : ["kein", "kein Fahrzeug zugeordnet"])],
      ["fahrt", "Fahrt", "fahrgemeinschaft", ...(!FG ? ["ng", NG] : !n ? niemand : s.fahrt.some((f) => f.offen) ? ["offen", ["Vorschlag nicht entschieden", ohneText, pruefText].filter(Boolean).join(", ")] : !nichtDa.length ? ["kein", "keine Fahrt eingetragen"]
        : HAND_OFFEN && ohneF.length + pruefN ? ["ng", `${NG}: von Hand eingetragene Fahrten`] : pruefN ? ["offen", [ohneText, pruefText].filter(Boolean).join(", ")] : ohneF.length ? ["kein", ohneF.length === nichtDa.length ? "keine Fahrt eingetragen" : ohneText]
          : ["ja", [nichtDa.length - autoF && `${zahlWort(nichtDa.length - autoF, "Person", "Personen")} mit eingetragener Fahrt`, autoF && `${zahlWort(autoF, "Person", "Personen")} mit Auto`].filter(Boolean).join(", ")]), FG && n && !HAND_OFFEN ? ohneF.length : null],
      ["unterkunft", "Unterkunft", "unterkunft", ...(!UN ? ["ng", NG] : !n ? niemand : imBett === n ? ["ja", `${zahlWort(imBett, "Bett", "Betten")} belegt`] : imBett ? ["kein", `${imBett} von ${n} mit Bett`] : ["kein", "keine Unterkunft eingetragen"])],
      ["material", "Material", "material", ...(matZu.length && !s.vergangen ? ["offen", `${matZu.map((m) => `${m.name} (${m.status})`).join(", ")}`] : s.material == null ? ["ng", NG] : !matN ? ["kein", "kein Material eingetragen"] : lager === matN ? ["ja", `${zahlWort(matN, "Artikel", "Artikel")} aus dem Lager`] : ["offen", `${matN - lager} von ${matN} ohne Lagerartikel`])],
      ["kraftstoff", "Kraftstoff", "kraftstoff", ...(s.tank == null ? ["ng", NG] : tankOffen ? ["offen", zahlWort(tankOffen, "Tankanfrage offen", "Tankanfragen offen")] : liste(s.tank).length ? ["ja", "Tankanfrage beantwortet"] : ["kein", "keine Tankanfrage"])],
      ["system", "System", "master", ...(typeof q.diagnose !== "number" ? ["ng", profil === "chefin" || profil === "master" ? NG : `${NG}: das sehen nur Geschäftsführung und Administrator`] : q.diagnose ? ["offen", zahlWort(q.diagnose, "wiederholter Fehler in 14 Tagen", "wiederholte Fehler in 14 Tagen")] : ["ja", "keine wiederholten Fehler in 14 Tagen"])],
    ];
    return x.map((r) => c(...r));
  }

  // ---------- la chaîne de la semaine, en heures (seulement les Schichten qui portent une durée) ----------
  const zaehlt = schichten.filter((s) => !s.storniert);
  const ohneDauer = zaehlt.filter((s) => s.netto == null).length;
  const summe = (f) => r1(zaehlt.reduce((a, s) => a + (s.netto || 0) * f(s), 0));   // garde:null-ok les Schichten sans durée sont comptées et dites (ohneDauer)
  const bestLesbar = zaehlt.some((s) => s.leute.some((l) => l.bestaetigt !== null)) || q.bestaetigungGelesen === true;
  const dauerDa = zaehlt.length > ohneDauer;
  const kette = GLIEDER.map((x) => {
    const w = !woche || !dauerDa ? null
      : x.nr === 1 ? summe((s) => Math.max(s.soll || 0, s.leute.length + s.fehlt, 1))
        : x.nr === 2 ? summe((s) => s.leute.length)
          : x.nr === 3 ? (bestLesbar ? summe((s) => s.leute.filter((l) => l.bestaetigt !== false).length) : null)
            : x.nr === 4 ? (q.durchfuehrungGelesen ? summe((s) => (s.vergangen ? s.leute.filter((l) => l.durch === "ja").length : 0)) : null)   // comme l'écran : les seuls Einsätze finis, sinon le surplus d'une nuit en cours cache un manque
              : x.nr === 5 ? (LN ? summe((s) => (s.vergangen && LN_BELEGT.has(s.ln) ? s.leute.length : 0)) : null) : null;
    return { ...x, profil: PROFIL[x.profil], stunden: w, text: w == null ? NG : stundenText(w) };
  });
  // chaque maillon face à ce qui lui est dû : le plan, puis (4 et 5) les seules Schichten déjà passées ; le plus grand manque = « größte Lücke »
  const faellig = summe((s) => (s.vergangen ? s.leute.length : 0));
  for (const x of kette) {
    const von = x.nr === 2 ? kette[0].stunden : x.nr === 3 ? kette[1].stunden : x.nr === 4 || x.nr === 5 ? faellig : null;
    x.luecke = x.stunden == null || von == null ? null : Math.max(0, r1(von - x.stunden));
    if (x.luecke != null && von > 0) { x.text = `${x.stunden.toLocaleString("de-DE")} von ${stundenText(von)}`; x.zusatz = x.nr >= 4 ? uhr ? "bis jetzt fällig" : "bis gestern fällig" : null; }
    x.zustand = x.stunden == null ? "ng" : x.nr === 1 || (von > 0 && !x.luecke) ? "ja" : von > 0 ? "offen" : "kein";
    if (x.nr >= 4 && von === 0) x.text = "noch nichts fällig";
  }
  // les deux derniers maillons : le STATUT, compté en Schichten (jamais une heure de la paie)
  const fertig = zaehlt.filter((s) => s.vergangen && s.leute.length), zahl = (i) => fertig.map((s) => s.kette[i].zustand);
  for (const i of [5, 6]) { const z = zahl(i), x = kette[i], ja = z.filter((w) => w === "ja").length; if (z.includes("ng")) continue; x.zustand = !z.length ? "kein" : ja === z.length ? "ja" : "offen"; x.text = z.length ? `${ja} von ${zahlWort(z.length, "Schicht", "Schichten")}` : "noch nichts fällig"; }
  const eng = kette.filter((x) => x.luecke > 0).sort((a, b) => b.luecke - a.luecke)[0]; if (eng) eng.engpass = true;
  kette[0].titel = "Gebraucht";   // la semaine ne lit pas l'enveloppe du contrat : c'est le besoin écrit dans le plan, dit comme tel

  const out = {
    kw: g.kw, kwText: `KW ${kwNr} · ${g.kw.slice(0, 4)}`, von: g.von, bis: g.bis, zeitraum: `${datumText(g.von)} – ${datumText(g.bis)}`, heute, tage,
    gelesen: !!W, woche: !!woche, baustellen: [...voies.values()], schichten,
    personen: [...personen.values()], fahrzeuge: FZ ? [...fahrzeuge.values()] : null, haeuser: UN ? [...haeuser.values()] : null,
    befunde, kette, ohneDauer, zahl: { schichten: zaehlt.length, blockiert: zaehlt.filter((s) => s.zustand === "blockiert").length, bereit: zaehlt.filter((s) => s.zustand === "bereit").length },
    nichtGelesen: [[W, "Wochenplan"], [Array.isArray(q.mitarbeiter), "Mitarbeiter"], [SP, "Abwesenheiten"], [!nwOffen, "Nachweise der Mitarbeiter"], [q.bestaetigungGelesen, "Zusagen"], [q.durchfuehrungGelesen, "Durchführung"], [LN, "Leistungsnachweise"], [FZ && ZU, "Fahrzeuge"], [FG, "Fahrgemeinschaften"], [UN, "Unterkünfte"], [TA, "Tankanfragen"], [MAT, "Material"], [!schichten.some((s) => s.vergangen && s.leute.some((l) => l.frei === null)), "Freigabe der Zeiten"], [istObj(q.abruf), "Abrufe beim Auftrag"]].filter(([v]) => !v).map(([, t]) => t),
    planPfad: planPfad(null), planGeste: geste("Wochenplan öffnen", "plan", planPfad(null), "einsatzleiter"),
  };
  // les gestes des objets sans problème : ce que leur état permet encore
  for (const p of out.personen) p.gesten = personGesten(p);
  for (const f of out.fahrzeuge || []) f.gesten = f.befunde.length ? [] : !f.schichten.length && !/werkstatt|stillgelegt/i.test(f.status || "") ? [geste("Fahrzeug zuordnen", "fzzuord", schirm("fzzuord"), "fuhrpark")] : [];
  for (const h of out.haeuser || []) h.gesten = h.plaetze != null && h.naechte.some((x, i) => x.length < h.plaetze && (!heute || g.tage[i] >= heute)) ? [geste("Freies Bett belegen", "unterkunft", schirm("unterkunft"), "unterkunft")] : [];
  for (const s of schichten) s.gesten = s.storniert || s.befunde.length || s.vergangen ? [] : [geste("Schicht im Plan öffnen", "plan", s.pfad, "einsatzleiter")];
  function personGesten(p) {
    const weg = p.schichten.map((x) => S.get(x)).find((s) => s && !s.vergangen && s.leute.some((l) => l.id === p.id && l.abwesend));
    if (weg) return [geste(`Ersatz für ${TAG_LANG[weg.tag]} einteilen`, "plan", weg.pfad, "einsatzleiter")];
    const unb = p.schichten.map((x) => S.get(x)).find((s) => s && !s.vergangen && s.leute.some((l) => l.id === p.id && l.bestaetigt === false));
    if (unb) return [geste("Bestätigung nachfassen", "unbest", schirm("unbest"), "einsatzleiter")];
    return p.schichten.length || p.abwesend.length ? [] : [geste("In eine Schicht einteilen", "plan", planPfad(null), "einsatzleiter")];
  }
  return out;
}

/** L'objet `id` du modèle ; null = inconnu (ex. la semaine a changé). */
export function objektVon(M, id) {
  if (!M || !id) return null;
  return [M.schichten, M.personen, M.baustellen, M.fahrzeuge, M.haeuser, M.tage].flatMap((l) => l || []).find((x) => x.id === id) || null;
}

/** Les ids que l'objet allume : { ids: Set, linien: [{ von, nach, art }] } — du bord vers ses vrais liens, jamais plus loin. */
export function verbunden(M, id) {
  const o = objektVon(M, id), ids = new Set(), linien = [];
  if (!o) return { ids, linien };
  ids.add(o.id);
  const zu = (von, nach, art = "ok") => { ids.add(von); ids.add(nach); linien.push({ von, nach, art }); };
  const schicht = (s) => { for (const l of s.leute) zu(s.id, l.id, l.abwesend ? "gefahr" : "ok"); for (const f of s.fahrzeuge) { const F = objektVon(M, f); zu(s.id, f, F && F.befunde.some((b) => b.schwere === "blockiert") ? "gefahr" : "ok"); } for (const h of s.haeuser) zu(s.id, h); };
  if (o.art === "schicht") { schicht(o); ids.add(o.baustelle); ids.add(`tag:${o.tag}`); }
  else if (o.art === "baustelle" || o.art === "tag") { for (const x of o.schichten) { const s = objektVon(M, x); ids.add(x); ids.add(s.baustelle); ids.add(`tag:${s.tag}`); for (const y of [...s.leute.map((l) => l.id), ...s.fahrzeuge, ...s.haeuser]) ids.add(y); } }
  else {
    for (const sid of o.schichten || []) { const s = objektVon(M, sid); const l = s && s.leute.find((x) => x.id === o.id); zu(o.id, sid, l && l.abwesend ? "gefahr" : "ok"); if (s) { ids.add(s.baustelle); ids.add(`tag:${s.tag}`); } }
    if (o.art === "person") { if (o.fahrzeug) zu(o.id, o.fahrzeug); if (o.haus) zu(o.id, o.haus); }
    if (o.art === "fahrzeug") for (const p of o.personen) ids.add(p);
    if (o.art === "haus") for (const p of new Set(o.naechte.flat().filter(Boolean))) ids.add(p);
  }
  return { ids, linien };
}

/**
 * La fiche d'un objet : les cinq questions (konzept §3), les faits à régler, les gestes de son état, ses maillons et conditions.
 * → { art, titel, unter, zustand, zustandText, fragen: [{ frage, antwort: [..] }], befunde, gesten, kette, bedingungen, links, innen }
 */
const herkunftText = (h) => (h.art === "gefunden" ? `Kopie der Schicht vom ${h.datum || "unbekannten Tag"}${h.baustelle ? `, ${h.baustelle}` : ""}` : h.art === "nicht_gelesen" ? "Kopie, die Vorlage ist nicht gelesen" : "Kopie, die Vorlage steht nicht in den geladenen Wochen");
export function ficheVon(M, id) {
  const o = objektVon(M, id); if (!o) return null;
  const S = new Map(M.schichten.map((s) => [s.id, s])), tag = (i) => M.tage[i];
  const kurz = (s) => `${tag(s.tag).kurz} ${tag(s.tag).datumText}${s.von ? `, ${s.von}${s.bis ? `–${s.bis}` : ""} Uhr` : ", Uhrzeit nicht eingetragen"}`;
  const L = (x) => { const y = objektVon(M, x); return y ? { id: x, art: y.art, titel: y.art === "schicht" ? `${y.titel}, ${tag(y.tag).kurz} ${tag(y.tag).datumText}` : y.titel } : null; };
  const befunde = o.befunde || [];
  let unter = "", geplant = [], getan = [], beweis = [], fehlt = befunde.map((b) => b.titel), zustand = "bereit", zustandText = "in Ordnung", links = [], innen = null, kette = null, bedingungen = null;
  if (o.art === "schicht") {
    unter = `${tag(o.tag).lang}, ${tag(o.tag).datumText}${o.spur ? ` · ${o.spur}schicht` : ""}`;
    ({ zustand, zustandText, kette, bedingungen } = o);
    geplant = [o.von ? `${o.von}${o.bis ? `–${o.bis}` : ""} Uhr` : "Uhrzeit nicht eingetragen", o.leute.length ? o.leute.map((l) => objektVon(M, l.id).titel).join(", ") : "niemand eingeteilt", ...(o.soll ? [`verlangt: ${zahlWort(o.soll, "Person", "Personen")}`] : []), `Arbeitszeit: ${o.netto == null ? "nicht berechenbar, die Uhrzeit fehlt" : `${stundenText(o.netto)} je Person, zusammen ${stundenText(r1(o.netto * o.leute.length))}`}`];
    if (o.identitaet && o.identitaet.herkunft) geplant.push(herkunftText(o.identitaet.herkunft));
    getan = o.storniert ? [o.zustandText] : o.kette.filter((k) => [3, 4].includes(k.nr)).map((k) => `${k.titel}: ${k.text}`);
    beweis = [`Leistungsnachweis: ${o.ln === NG ? NG : o.ln ? LN_TEXT[o.ln] || o.ln : o.vergangen ? "keiner" : "steht noch aus"}`];
    links = [...o.leute.map((l) => l.id), ...o.fahrzeuge, ...o.haeuser].map(L);
    const b = objektVon(M, o.baustelle); innen = b && b.baustelleId ? { ziel: `baustelle:${b.baustelleId}`, titel: "Baustelle von innen ansehen" } : null;
  } else if (o.art === "person") {
    unter = "Mitarbeiter";
    const ss = o.schichten.map((x) => S.get(x)).sort((a, b) => a.datum.localeCompare(b.datum));
    const weg = ss.filter((s) => !s.vergangen && s.leute.some((l) => l.id === o.id && l.abwesend)), unb = ss.filter((s) => !s.vergangen && s.leute.some((l) => l.id === o.id && l.bestaetigt === false && !l.abwesend));
    geplant = ss.length ? ss.map((s) => `${kurz(s)}: ${s.titel}`) : ["keine Schicht in dieser Woche"];
    const h = ss.filter((s) => s.netto != null).reduce((a, s) => a + s.netto, 0);
    if (ss.length) geplant.push(ss.every((s) => s.netto == null) ? "Arbeitszeit: nicht berechenbar, die Uhrzeiten fehlen" : `Arbeitszeit: ${stundenText(r1(h))}${ss.some((s) => s.netto == null) ? ", ohne die Schichten ohne Uhrzeit" : ""}`);
    const eig = (s) => s.leute.find((l) => l.id === o.id);
    const ja = ss.filter((s) => eig(s).durch === "ja").length, alt = ss.filter((s) => s.vergangen);
    getan = !alt.length ? ["noch keine Schicht vorbei"] : alt.some((s) => eig(s).durch === NG) ? [`Durchführung: ${NG}`] : [`${ja} von ${zahlWort(alt.length, "vergangenen Schicht", "vergangenen Schichten")} durchgeführt`];
    beweis = !alt.length ? ["noch keiner nötig"] : alt.map((s) => `${tag(s.tag).kurz}: Leistungsnachweis ${s.ln === NG ? NG : s.ln ? LN_TEXT[s.ln] || s.ln : "fehlt"}`);
    const zu = ss.filter((s) => !s.vergangen && !weg.includes(s) && s.leute.some((l) => l.id === o.id && l.gilt === "ungueltig"));
    if (o.abwesend.length) geplant.push(`Abwesend: ${[...o.abwesend].sort().map((i) => `${tag(i).kurz} ${tag(i).datumText}`).join(", ")}`);
    fehlt = [...weg.map((s) => `Ersatz am ${tag(s.tag).datumText}: ${s.titel}`), ...(zu.length ? [`Gültiger Nachweis für ${zu.map((s) => tag(s.tag).datumText).join(", ")}`] : []), ...unb.map((s) => `Zusage für ${tag(s.tag).datumText}: ${s.titel}`)];
    zustand = weg.length || zu.length ? "blockiert" : unb.length ? "offen" : "bereit"; zustandText = weg.length ? "eingeteilt, aber abwesend" : zu.length ? "Nachweis gilt nicht" : unb.length ? "Zusage fehlt" : ss.length ? "eingeteilt" : o.abwesend.length ? "abwesend" : "frei";
    links = [...o.schichten, o.fahrzeug, o.haus].filter(Boolean).map(L);
    innen = o.maId ? { ziel: `mitarbeiter:${o.maId}`, titel: "Mitarbeiter von innen ansehen" } : null;
    const eigene = M.befunde.filter((b) => (b.art === "gilt" && zu.some((s) => s.id === b.objekt)) || (b.art === "abwesend" && weg.some((s) => s.id === b.objekt)) || (b.art === "unbestaetigt" && unb.some((s) => s.id === b.objekt)));
    return fertig(eigene.map((b) => ({ ...b, stunden: S.get(b.objekt).netto ?? NG, titel: b.art === "gilt" ? `Nachweis gilt nicht am ${tag(S.get(b.objekt).tag).datumText}` : b.art === "abwesend" ? `Ersatz am ${tag(S.get(b.objekt).tag).datumText}` : `Zusage für ${tag(S.get(b.objekt).tag).datumText}`, ursache: b.art === "abwesend" || b.art === "gilt" ? b.ursache : "Noch keine Antwort auf den Plan.", gesten: [] })), o.gesten);
  } else if (o.art === "fahrzeug") {
    unter = o.typ || "Fahrzeug";
    geplant = o.schichten.length ? o.schichten.map((x) => S.get(x)).map((s) => `${kurz(s)}: ${s.titel}`) : ["für keine Schicht dieser Woche vorgesehen"];
    getan = [`Zustand: ${o.status ? ({ aktiv: "in Betrieb", werkstatt: "in der Werkstatt", stillgelegt: "stillgelegt" })[o.status] || o.status : NG}`];
    beweis = [`TÜV: ${o.tuev ? `gültig bis ${datumText(o.tuev)}` : NG}`];
    if (o.tuevVorbei) beweis = [`TÜV: abgelaufen am ${datumText(o.tuev)}`];
    links = [...o.personen, ...o.schichten].map(L);
  } else if (o.art === "haus") {
    const i = Math.max(0, M.tage.findIndex((t) => t.heute));
    unter = "Unterkunft";
    geplant = M.tage.map((t, k) => `${t.kurz} ${t.datumText}: ${o.naechte[k].length}${o.plaetze == null ? " belegt" : ` von ${o.plaetze} Betten belegt`}`);
    getan = [`${M.tage[i].heute ? "Heute" : "Montag"}: ${zahlWort(o.naechte[i].length, "Person", "Personen")} im Haus`];
    beweis = [o.plaetze == null ? `Zahl der Betten: ${NG}` : `${zahlWort(o.plaetze, "Bett", "Betten")} eingetragen`];
    links = [...new Set(o.naechte.flat().filter(Boolean)), ...o.schichten].map(L);
  } else {
    const ss = o.schichten.map((x) => S.get(x)).filter((s) => !s.storniert);
    const tg = o.art === "tag";
    unter = tg ? zahlWort(ss.length, "Schicht", "Schichten") : `Baustelle · ${zahlWort(ss.length, "Schicht", "Schichten")} in dieser Woche`;
    const wo = (s) => (tg ? s.titel : `${tag(s.tag).kurz} ${tag(s.tag).datumText}`);
    const B = ss.flatMap((s) => s.befunde.map((b) => ({ ...b, objekt: s.id })));
    geplant = o.schichten.map((x) => S.get(x)).map((s) => `${tg ? `${s.titel}${s.von ? `, ${s.von} Uhr` : ""}` : kurz(s)}: ${s.leute.length ? zahlWort(s.leute.length, "Person", "Personen") : "niemand"}${s.storniert ? ` (${s.zustandText})` : ""}`);
    const alt = ss.filter((s) => s.vergangen), dng = alt.some((s) => s.leute.some((l) => l.durch === NG));
    if (!o.schichten.length) geplant = ["keine Schicht an diesem Tag"];
    getan = !alt.length ? ["noch keine Schicht vorbei"] : dng ? [`Durchführung: ${NG}`] : [`${alt.filter((s) => s.leute.length && s.leute.every((l) => l.durch === "ja")).length} von ${zahlWort(alt.length, "vergangenen Schicht", "vergangenen Schichten")} durchgeführt`];
    beweis = ss.some((s) => s.ln === NG) ? [`Leistungsnachweise: ${NG}`] : [`${ss.filter((s) => LN_BELEGT.has(s.ln)).length} von ${zahlWort(ss.length, "Schicht", "Schichten")} mit Leistungsnachweis`];
    fehlt = B.map((b) => `${tg ? S.get(b.objekt).titel : tag(S.get(b.objekt).tag).kurz}: ${b.titel}`);
    zustand = B.some((b) => b.schwere === "blockiert") ? "blockiert" : B.length ? "offen" : "bereit"; zustandText = B.length ? zahlWort(B.length, "Punkt offen", "Punkte offen") : "in Ordnung";
    links = o.schichten.map(L); innen = o.baustelleId ? { ziel: `baustelle:${o.baustelleId}`, titel: "Baustelle von innen ansehen" } : null;
    return fertig(B.sort((a, b) => (a.schwere === b.schwere ? 0 : a.schwere === "blockiert" ? -1 : 1)).map((b) => ({ ...b, titel: `${wo(S.get(b.objekt))}: ${b.titel}` })), []);
  }
  if (o.art === "fahrzeug" || o.art === "haus") {
    zustand = befunde.some((b) => b.schwere === "blockiert") ? "blockiert" : befunde.length ? "offen" : "bereit";
    zustandText = befunde.length ? befunde[0].titel : o.art === "haus" ? "in Ordnung" : o.schichten.length ? "im Einsatz" : "frei";
  }
  return fertig(befunde, o.gesten || []);

  function fertig(bef, gestenRuhig) {
    const vu = new Set();
    const gesten = [...bef.flatMap((b) => b.gesten), ...gestenRuhig].filter((x) => { const k = `${x.titel}|${x.pfad}`; if (vu.has(k)) return false; vu.add(k); return true; });
    return { id: o.id, art: o.art, titel: o.titel, unter, zustand, zustandText, kette, bedingungen, links: links.filter(Boolean), innen, befunde: bef, gesten,
      fragen: [["Was ist geplant?", geplant], ["Was ist erledigt?", getan], ["Welche Nachweise gibt es?", beweis], ["Was fehlt?", fehlt.length ? fehlt : [o.storniert ? "nichts, die Schicht findet nicht statt" : "nichts, was gelesen wurde"]]].map(([frage, antwort]) => ({ frage, antwort })) };
  }
}
