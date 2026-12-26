// ============================================================
//  25.12.2026 · DER ZWILLING LÖST · VON DER LISTE ZUM KNOPF (CONTENU) — eine Zeile der gemeinsamen Liste (zwillingNeu/kern/liste.js) → { ursache, dinge }, so wie
//  register.js und die Türen sie verstehen (lib/zwilling/loesen/vertrag.js). PUR : keine Lesung, keine Uhr, kein Speicher ; `mem` ist, was die App schon hält (speicher.js#memJetzt).
//
//  Die Regel, die alles hält : GENAU DIE SACHEN, DIE DIE ZEILE ZÄHLT. Eine Zeile sagt « 6 » : es müssen sechs Dinge gefunden sein, sonst null — und der Knopf von heute bleibt.
//   ① die Nummern der Zeile selbst (`ids`) ; eine Nummer « …:gesamt » nennt nichts ;
//   ② die Sachen, die der berechnete Fall mitbringt (`objekte`) ;
//   ③ ein reiner Zähler (« Fehlende Tankbelege: 2 ») : die Liste, aus der die App ihn gezählt hat (`mem.total(regel)`), mit derselben Regel und derselben Zahl.
// ============================================================
import { PROFIL_NAME } from "../../lib/zwilling/loesen/u-meldungen.js";

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim(), klein = (x) => s(x).toLowerCase();
const GESAMT = "gesamt";
/** Der Server schreibt Umlaute einer Nummer als « .fc. » : der Name dahinter ist dann nicht mehr sicher. */
const VERSCHLUESSELT = /\.[0-9a-f]{2}\./;

const kompass = (regel) => (rest) => ({ id: `kompass:${regel}:${rest}` });
const alsId = (art) => (rest) => ({ id: `${art}:${rest}` });
/** Eine Schicht im Plan : ihre feste Kennung (block.days[d].sid) → Montag, Kasten, Tag. Genau ein Treffer, sonst nichts. */
export function schichtMitSid(sid, weeks) {
  const k = klein(sid), da = []; if (!k) return null;
  for (const w of L(weeks)) L(w && w.blocks).forEach((b, bi) => L(b && b.days).forEach((D, d) => { if (D && klein(D.sid) === k) da.push({ w, b, bi, d }); }));
  return da.length === 1 ? da[0] : null;
}
const isoMontag = (w, mem) => (mem && typeof mem.montag === "function" ? s(mem.montag(w)) : s(w && w.monday));
const titel = (b, d) => s(L(b && b.titles)[d]);
function lnDing(rest, e, mem) { const x = schichtMitSid(rest, mem && mem.weeks), m = x && isoMontag(x.w, mem); return m ? { id: `ln:${m}:${x.bi}-${x.d}`, name: titel(x.b, x.d) } : null; }
/** « 2027-01-04 » und « 3-1 » aus dem berechneten Fall : er rechnet auf der laufenden Woche und schreibt ihre Schichten ohne Montag. */
function schichtDing(art) {
  return (id, e, mem) => {
    const m = /^[a-z_-]+:(?:(\d{4}-\d\d-\d\d):)?(\d+)-([0-6])$/.exec(s(id)); if (!m || !mem) return null;
    const w = L(mem.weeks).find((x) => x && isoMontag(x, mem) === (m[1] || s(mem.montagHeute))), b = w && L(w.blocks)[+m[2]], ort = titel(b, +m[3]); if (!ort) return null;
    return { id: `${art}:${isoMontag(w, mem)}:${m[2]}-${m[3]}`, name: ort };
  };
}
/** « ereignis:ausfall:schicht:<Kennwert> » : der Fakt trägt nur den Kennwert seiner Schicht (`mem.mitKennwert` sucht ihn im Plan). Ein vergangener Tag lässt sich nicht mehr besetzen. */
function leereSchicht(rest, e, mem) { const m = /^schicht:([0-9a-f]+)$/.exec(rest), x = m && mem && typeof mem.mitKennwert === "function" ? mem.mitKennwert(m[1]) : null; return x && mem.heute && x.tag >= mem.heute ? { id: `schicht:${isoMontag(x.w, mem)}:${x.bi}-${x.d}`, name: titel(x.b, x.d), tag: x.tag } : null; }
const nurArt = (...arten) => (id) => (arten.includes(s(id).split(":")[0]) ? { id: s(id) } : null);

/** Der Satz wählt die Knöpfe (loesen/meldung.js) : hier liegt schon ein Blatt, also ein Urteil und keine Erinnerung. */
const WARTET = "Der Leistungsnachweis wartet auf die Prüfung";
/** « ln-woche:<Montag>:<Kasten>:<Baustelle> » : eine Baustelle, ihre Woche ; die Türen kennen sie so. */
const lnWoche = (id, e, mem) => { const m = /^ln-woche:\d{4}-\d\d-\d\d:\d+(?::(.+))?$/.exec(s(id)); return m ? { id: s(id), ...(s(m[1]) ? { name: s(m[1]) } : {}), grund: WARTET } : ((d) => d && { ...d, grund: WARTET })(schichtDing("ln")(id, e, mem)); };
/** « Probeheim Strecke: Bedarf bestätigt, kein Haus gebucht » : der Fall nennt Häuser oder Entscheidungen, die Sache ist die Baustelle. */
const ohneHaus = (e) => { const m = /^(.+?): Bedarf bestätigt, kein Haus gebucht$/u.exec(s(e.was)); return m ? { ursache: "bett", dinge: [{ id: `bedarf-ort:${s(m[1])}`, name: s(m[1]) }] } : null; };

/** Regel der Liste → { ursache, ding: Nummer des Fakts → Ding }. `buendel` : eine Nummer, die von Haus aus mehrere Sachen meint und die ihre Tür genau so auflöst. */
export const REGEL = Object.freeze({
  ln_fehlt: { ursache: "ln", ding: lnDing }, ausfall: { ursache: "person", ding: leereSchicht },
  ln_ruecklauf_zu_pruefen: { ursache: "pruefen", ding: (rest) => ({ id: `ln:${rest}`, grund: WARTET }) }, ln_zuordnung_abweichung: { ursache: "pruefen", ding: alsId("ln") }, ln_scan_ohne_zuordnung: { ursache: "pruefen", ding: alsId("ln") },
  ln_unterschrift_fehlt: { ursache: "pruefen", ding: alsId("ln") }, ln_korrektur_angefordert: { ursache: "pruefen", ding: alsId("ln") }, ln_freigabe_ohne_empfaenger: { ursache: "pruefen", ding: alsId("ln") },
  schicht_unbestaetigt: { ursache: "zusage" }, kraftstoff_offen: { ursache: "pruefen" }, beleg_fehlt: { ursache: "beleg" },
  pflicht_vor_einsatz: { ursache: "nachweis", ding: kompass("pflicht_vor_einsatz") }, nachweis_laeuft_ab: { ursache: "nachweis", ding: kompass("nachweis_laeuft_ab") }, ma_nicht_planbar: { ursache: "nachweis", ding: kompass("ma_nicht_planbar") },
  abwesenheit_offen: { ursache: "abwesend", ding: alsId("abwesenheit") }, tausch_offen: { ursache: "ja", ding: alsId("antrag") },
  fahrzeug_tuev_laeuft_ab: { ursache: "fahrzeug", ding: alsId("fahrzeug") }, fahrzeug_bedarf: { ursache: "fahrzeug", ding: kompass("fahrzeug_bedarf") },
  fuehrerschein_laeuft_ab: { ursache: "fahrzeug", ding: (rest) => { const m = /^fs\|([^|]+)$/.exec(rest); return m ? { id: `schein:${m[1]}` } : null; } },
  bestand_niedrig: { ursache: "bestand", ding: alsId("artikel") },
  material_nicht_bereit: { ursache: "material", ding: (rest) => ({ id: /^engpass\|/.test(rest) ? `kompass:material_nicht_bereit:${rest}` : `nichterhalten:${rest}` }) },
  material_rueckgabe_ueberfaellig: { ursache: "rueckgabe", ding: (rest) => { const i = rest.indexOf("|"), ort = rest.slice(i + 1); return i < 1 || VERSCHLUESSELT.test(rest) ? { id: `kompass:material_rueckgabe_ueberfaellig:${rest}` } : { id: `draussen:${rest.slice(0, i)}:${ort && ort !== "—" ? ort : "Ohne Baustelle"}` }; } },
  unterkunft_fehlt: { ursache: "bett", ding: kompass("unterkunft_fehlt") }, fahrt_nach_planaenderung: { ursache: "fahrt", ding: kompass("fahrt_nach_planaenderung") },
  rechnung_fehlt: { ursache: "rechnung", ding: kompass("rechnung_fehlt"), buendel: true }, rechnung_ueberfaellig: { ursache: "zahlung", ding: alsId("rechnung") },
  lohn_ist_abweichung: { ursache: "stunden", ding: kompass("lohn_ist_abweichung") }, stunden_ohne_lv: { ursache: "projekt", ding: kompass("stunden_ohne_lv") },
  lv_alarm: { ursache: "projekt", ding: kompass("lv_alarm") }, lv_waechter: { ursache: "projekt", ding: (rest) => ({ id: `${/^los:[0-9a-f]{16}/.test(rest) ? "assistent" : "kompass"}:lv_waechter:${rest}` }) },
  abweichung: { ursache: "abweichung", ding: alsId("abweichung") }, nk_bewertung_offen: { ursache: "abweichung", ding: kompass("nk_bewertung_offen") }, nk_frist_ueberschritten: { ursache: "abweichung", ding: kompass("nk_frist_ueberschritten") }, nk_wirksamkeit_offen: { ursache: "abweichung", ding: kompass("nk_wirksamkeit_offen") }, nk_massnahme_fehlt: { ursache: "abweichung", ding: kompass("nk_massnahme_fehlt") }, bg_anzeige_frist: { ursache: "unfall", ding: kompass("bg_anzeige_frist") },
  traeger_ohne_recht: { ursache: "recht", ding: kompass("traeger_ohne_recht") },
  aufgabe_ueberfaellig: { ursache: "ablauf", ding: alsId("aufgabe") }, aufgabe_blockiert: { ursache: "ablauf", ding: alsId("aufgabe") },   // A1 25.12 : u-vorgang.js
});
/** Reine Zähler, deren Sachen loesen/meldung.js selbst nachliest. */
const MELDUNG = new Set(["schicht_unbestaetigt", "kraftstoff_offen", "beleg_fehlt"]);
/** Fälle, die nur die Rechnung des Zwillings kennt, und die Sachen, die jeder Fall mitbringt. */
const FALL = Object.freeze({
  posten: ["person", schichtDing("schicht")], niemand: ["person", schichtDing("schicht")], abwesend: ["person", schichtDing("schicht")], absage_gemeldet: ["absage", schichtDing("schicht")], abgesagt: ["absage", schichtDing("schicht")],
  schicht_unbestaetigt: ["zusage", schichtDing("schicht")], ln_fehlt: ["ln", schichtDing("ln")], ln_ruecklauf_zu_pruefen: ["pruefen", lnWoche],
  beleg_fehlt: ["beleg", nurArt("anfrage")], kraftstoff_offen: ["pruefen", nurArt("anfrage")], abwesenheit_offen: ["abwesend", nurArt("abwesenheit", "antrag")], fahrzeug_tuev_laeuft_ab: ["fahrzeug", nurArt("fahrzeug")], nachweis_laeuft_ab: ["nachweis", nurArt("dokument")],
  material_nicht_bereit: ["material", nurArt("bedarf", "nichterhalten")],
});

/** Die Zahl, die der Satz selbst nennt : « 6 Leistungsnachweise … », « Für 73 Baustellen-Wochen … », « Fehlende Tankbelege: 2 » ; sonst null. */
export function zahlImSatz(was) { const m = /^(?:Für )?(\d{1,3}(?:\.\d{3})+|\d+) \p{L}/u.exec(s(was)) || /: (\d{1,3}(?:\.\d{3})+|\d+)$/.exec(s(was)); return m ? Number(m[1].replace(/\./g, "")) : null; }
/** Ein Vorlauf, der mit seiner Sache in einer Zeile steht, ist keine zweite Sache (liste.js#sachen). */
const gezaehlt = (e) => (Number(e.anzahl) || 1) - (Number(e.vorab) || 0);
const einmalig = (l) => [...new Map(l.map((d) => [d.id, d])).values()];

/** Der berechnete Fall nennt nur Nummern : hält die App dieselben Sachen mit ihren Personen, sagt der Knopf « 2 Personen » und nicht « 2 Sachen ». */
function mitNamen(dinge, regel, mem) {
  if (dinge.every((d) => d.namen) || !mem || typeof mem.total !== "function") return dinge; const t = mem.total(regel), je = new Map(L(t && t.dinge).map((d) => [d.id, d]));
  return dinge.map((d) => (je.has(d.id) ? { ...je.get(d.id), ...d } : d));
}

const NEIN = (grund) => ({ grund });
/** Dasselbe wie dingVon, mit dem Grund, wenn es keine Knöpfe gibt : { ursache, dinge } | { grund }. */
export function dingLage(e, mem = null) {
  if (!e || typeof e !== "object") return NEIN("keine Zeile");
  if (e.art === "ablauf") return ablauf(e);
  if (e.art === "aufgabe" && L(e.ids).length === 1 && !/[:#]/.test(s(e.ids[0]))) return { ursache: "todo", dinge: [{ id: `aufgabe:${s(e.ids[0])}`, name: s(e.was) }] };   // eine Aufgabe ist genau sie selbst (u-todo.js, u-vorgang.js)
  // ein Vorlauf (« Frist morgen: … ») spricht für die Sache, deren Frist kommt
  const vor = s(e.vor), regel = vor ? vor.split(":")[0] : s(e.regel), T = REGEL[regel] || null, F = FALL[regel] || null; if (!T && !F) return NEIN(`Regel ${regel || "?"}: keine Lösung im Vertrag`);
  const satz = zahlImSatz(e.was), soll = satz ?? gezaehlt(e), teil = new Map(L(e.teile).filter((t) => t && L(t.ids).length).flatMap((t) => t.ids.map((i) => [klein(i), t])));
  const nummern = einmalig((vor ? [vor] : L(e.ids)).map((i) => s(i).replace(/^(?:kompass|ereignis|assistent):/, "")).map((i) => (regel === "fahrzeug_bedarf" && i.startsWith("fz-bedarf:") ? `${regel}:${i}` : i)).filter((i) => i.startsWith(`${regel}:`)).map((id) => ({ id })));
  const genannt = nummern.filter((x) => x.id !== `${regel}:${GESAMT}`);
  const wer = (d, t) => { const name = d.name || s(t && (t.person || t.wo)) || s(t && t.was), namen = s(t && t.person) ? [s(t.person)] : null; return { ...d, ...(name ? { name } : {}), ...(namen ? { namen } : {}), ...(s(t && t.tag) ? { tag: s(t.tag) } : {}) }; };
  if (T && T.ding && genannt.length) {
    const allein = genannt.length === 1, dinge = einmalig(genannt.map((x) => { const d = T.ding(x.id.slice(regel.length + 1), e, mem); return d && wer(d, teil.get(klein(x.id)) || (allein ? e : null)); }).filter(Boolean));
    if (dinge.length === soll || (T.buendel && dinge.length === genannt.length && (allein || soll >= dinge.length))) return { ursache: T.ursache, dinge };
  }
  if (F && L(e.objekte).length) {
    const alle = einmalig(e.objekte.map((o) => F[1](o, e, mem)).filter(Boolean)), dazu = regel === "ln_ruecklauf_zu_pruefen" && satz != null && alle.length === satz + 1;   // « Dazu ist ein Tag abgelehnt » : der Fall stellt ihn vorn dazu und zählt ihn nicht (faelle/nachlauf.js#lnPruefen)
    const dinge = (dazu ? alle.slice(1) : alle).map((d, i, l) => (l.length === 1 ? wer(d, { ...e, was: "" }) : d));
    if (dinge.length && (satz == null || dinge.length === satz)) return { ursache: F[0], dinge: mitNamen(dinge, regel, mem) };
  }
  if (regel === "unterkunft_fehlt" && !genannt.length) { const x = ohneHaus(e); if (x) return x; }
  if (!genannt.length && T && mem && typeof mem.total === "function") {
    const t = mem.total(regel); if (t && t.n === soll && L(t.dinge).length) return { ursache: T.ursache, dinge: einmalig(t.dinge) };
    if (!t && MELDUNG.has(regel)) return { ursache: T.ursache, dinge: [{ id: `kompass:${regel}:${GESAMT}`, name: s(e.was) }] };   // die App hält die Liste gerade nicht : die Meldung selbst, loesen/meldung.js liest ihre Sachen nach
    return NEIN(t ? `${soll} gezeigt, ${t.n} gefunden` : "nur eine Zahl, die Sachen dahinter sind nicht gelesen");
  }
  return NEIN(`${soll} gezeigt, die Sachen dahinter nicht genau gefunden`);
}
/** Ein Schritt eines Ablaufs : « netz:<Dossier>#2 » (Fakt) oder die Nummer des Dossiers mit seinem Schritt. */
function ablauf(e) {
  const m = /^netz:(.+)#(\d+)$/.exec(s(e.id)), kette = m ? m[1] : e.schritt && Number(e.schritt.nr) > 0 && !/[#]/.test(s(e.id)) ? s(e.id) : "", nr = m ? m[2] : kette ? e.schritt.nr : null, dran = e.meins === true ? "Du" : PROFIL_NAME[e.dran] || "";
  return kette ? { ursache: "ablauf", dinge: [{ id: `ablauf:${kette}:${nr}`, name: s(e.was).replace(/^Frist (?:heute|morgen): /, "") || s(e.wo), ...(dran ? { dran } : {}) }] } : NEIN("der Schritt nennt seine Nummer nicht");
}
/** Eine Zeile der gemeinsamen Liste → { ursache, dinge }, oder null : dann bleibt der Knopf von heute. */
export function dingVon(e, mem = null) { const l = dingLage(e, mem); return l.grund ? null : l; }
