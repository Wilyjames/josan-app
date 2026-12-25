// ============================================================
//  A4 · 23.12.2026 — UNE INFORMATION QUI SERT (ordre du Chef, INFO-STANDARD) sur les panneaux Fuhrpark, Material,
//  Unterkunft et Fahrgemeinschaft. Clé `ressourcen:info_1223`, AUS par défaut (fiche docs/schalter/ressourcen-info-1223.md).
//  AN : une cause = une ligne ; la ligne dit Was, Seit wann, Folge et UN geste ; ouverte, elle répond aux sept questions
//  (`antworten`). Le plus pressé d'abord. Un nombre ouvre la liste exacte qui le compose.
//  AUS : le Befund reçu, tel quel. Pur : aucune lecture, aucune écriture ; les règles restent celles des modules.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const INFO_SCHALTER = "ressourcen:info_1223";
export function infoAn() { try { return schalterAn(INFO_SCHALTER) === true; } catch { return false; } }
/** Chef, 23.12, 23:05 : la carte d'aujourd'hui ne bouge pas ; la version riche est rendue sous `unten`, ZwillingBefund la dessine tout en bas de la page, fermée. */
const unten = (f) => (b, o) => { const reich = f(b, o); return reich === b ? b : { ...b, unten: reich }; };

const tagMs = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
export const kurzTag = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
/** « heute », « morgen », « in 5 Tagen », « seit 3 Tagen » ; "" sans date. */
export function wann(t, heute) {
  const n = Math.round((tagMs(t) - tagMs(heute)) / 86400000);
  if (!Number.isFinite(n)) return "";
  return n === 0 ? "heute" : n === 1 ? "morgen" : n > 1 ? `in ${n} Tagen` : n === -1 ? "seit gestern" : `seit ${-n} Tagen`;
}
const z = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const eigene = (l) => [...new Set(l.filter(Boolean))];
const aufzaehlen = (l, max = 3) => (l.length <= max ? l.join(", ") : `${l.slice(0, max).join(", ")} und ${l.length - max} weitere`);
const antworten = (o) => ["Was", "Wen", "Seit wann, bis wann", "Warum", "Wenn nichts geschieht", "Was tun", "Woher"].map((f) => ({ f, t: o[f] })).filter((x) => x.t);
const eur = (n) => (n < 1 ? "unter 1\u00a0€" : `rund ${Math.round(n).toLocaleString("de-DE")}\u00a0€`);

// ---------------------------------------------------------------- Fuhrpark
const AM_FAHRZEUG = new Set(["tuev", "schaden", "fahrzeug_gesperrt", "versicherung"]);
const FZ_WAS = { tuev: "TÜV abgelaufen", schaden: "Schaden nicht repariert", fahrzeug_gesperrt: "Werkstatt oder stillgelegt", versicherung: "Versicherung endet vor der Fahrt", fuehrerschein: "kein gültiger Führerschein", kein_fahrzeug: "kein Fahrzeug zugeordnet", plaetze: "Fahrzeug hat zu wenige Plätze", unbekannt: "steht nicht in der Stammliste" };
const FZ_WOHER = { tuev: "TÜV-Datum in der Fahrzeugakte", schaden: "Ereignis im Fuhrpark", fahrzeug_gesperrt: "Status in der Fahrzeugakte", versicherung: "Versicherung im Fuhrpark", fuehrerschein: "Führerscheinakte", kein_fahrzeug: "Zuordnungen im Fuhrpark", plaetze: "Sitzplätze in der Fahrzeugakte", unbekannt: "Personalstamm" };
const FZ_TUN = { tuev: "TÜV-Termin machen und das neue Datum eintragen", schaden: "Reparatur abschließen oder ein anderes Fahrzeug zuordnen", fahrzeug_gesperrt: "ein anderes Fahrzeug zuordnen", versicherung: "Versicherung verlängern und das neue Datum eintragen", fuehrerschein: "Führerschein nachtragen oder eine andere Person fahren lassen", kein_fahrzeug: "ein Fahrzeug zuordnen", plaetze: "ein größeres oder ein zweites Fahrzeug zuordnen", unbekannt: "Person im Personalstamm anlegen oder den Namen im Plan berichtigen" };
const FZ_FOLGE = { fuehrerschein: "ohne gültigen Führerschein", kein_fahrzeug: "ohne Auto", plaetze: "mit zu wenig Plätzen", unbekannt: "ohne erkannte Person", versicherung: "ohne Versicherungsschutz" };

const AM_FAHRER = new Set(["fuehrerschein", "unbekannt"]);
/** Une seule phrase pour Fahrzeugliste, TÜV & Wartung et Führerschein (COORD4, 24.12.) : toute la `lage`, jamais la vue. Un Fahrtag = une personne, un jour, compté une fois. */
export function fahrtageSatz(lage, { heute = "", fahrtage = null } = {}) {
  const tage = new Map();
  for (const x of lage) for (const m of x.motive) for (const d of (x.tageJe && x.tageJe[m]) || x.betroffen || x.tage) {
    const k = `${x.name}|${d.datum}`; if (!tage.has(k)) tage.set(k, { datum: d.datum }); tage.get(k)[AM_FAHRER.has(m) ? "fahrer" : "fahrzeug"] = true;
  }
  const alle = [...tage.values()], n = alle.length, beide = alle.filter((d) => d.fahrer && d.fahrzeug).length;
  const teile = [[alle.filter((d) => d.fahrzeug).length - beide, "wegen des Fahrzeugs"], [alle.filter((d) => d.fahrer).length - beide, "wegen des Fahrers"], [beide, "wegen beidem"]].filter(([k]) => k);
  const gesamt = Number.isFinite(fahrtage) && fahrtage >= n ? `${n} von ${fahrtage} Fahrtagen` : z(n, "Fahrtag", "Fahrtage"), erster = alle.map((d) => d.datum).sort()[0];
  return { titel: `${gesamt} der nächsten 8 Wochen ${n === 1 ? "ist" : "sind"} nicht gesichert, der erste ${wann(erster, heute)}`, davon: teile.length === 1 ? (n === 1 ? teile[0][1] : `alle ${teile[0][1]}`) : `davon ${teile.map(([k, w]) => `${k} ${w}`).join(", ")}` };
}

/** `liste` : les besoins (un Fahrer, une semaine) déjà filtrés par la vue ; `nur` : les motifs de la vue ou null. */
export const fuhrparkInfo = unten(function (b, { liste = [], nur = null, heute = "", uebernehmen = null, darf = true, lage = liste, fahrtage = null } = {}) {
  if (!infoAn() || !b || !liste.length || !heute) return b;
  const gruppen = new Map();
  for (const x of liste) {
    const m = x.motive.find((k) => !nur || nur.includes(k)) || x.motive[0];
    const k = `${m}|${AM_FAHRZEUG.has(m) && x.fahrzeugId ? x.fahrzeugId : x.maId || x.name}`;
    if (!gruppen.has(k)) gruppen.set(k, { k, m, teile: [] });
    gruppen.get(k).teile.push({ x, tage: (x.tageJe && x.tageJe[m]) || x.betroffen || x.tage });
  }
  const karten = [...gruppen.values()].map((g) => {
    const tage = g.teile.flatMap((t) => t.tage.map((d) => ({ ...d, wer: t.x.name }))).sort((p, q) => p.datum.localeCompare(q.datum));
    return { ...g, tage, erster: tage[0].datum, letzter: tage[tage.length - 1].datum, personen: eigene(tage.map((d) => d.wer)), orte: eigene(tage.map((d) => d.baustelle)) };
  }).sort((p, q) => p.erster.localeCompare(q.erster) || q.tage.length - p.tage.length);
  const zeilen = karten.map((g) => {
    const e = g.teile[0].x, kz = e.kennzeichen || "", s = (g.m === "tuev" ? e.tuevBis : g.m === "schaden" && e.schaden ? e.schaden.seit : g.m === "versicherung" ? e.versBis : "") || "";
    const was = g.m === "schaden" && e.schaden ? `${e.schaden.art} nicht repariert` : g.m === "tuev" && s && s >= heute ? `TÜV endet am ${kurzTag(s)}` : FZ_WAS[g.m] || g.m;
    const seitText = !s ? "" : g.m === "tuev" ? (s < heute ? `abgelaufen am ${kurzTag(s)}` : `gültig bis ${kurzTag(s)}`) : g.m === "schaden" ? `gemeldet am ${kurzTag(s)}` : `bis ${kurzTag(s)}`;
    const spanne = g.erster === g.letzter ? `am ${kurzTag(g.erster)}` : `vom ${kurzTag(g.erster)} bis ${kurzTag(g.letzter)}`;
    const anteil = z(g.tage.length, "Fahrtag", "Fahrtage"), folge = `${anteil} ${spanne} ${FZ_FOLGE[g.m] || "ohne zulässiges Fahrzeug"}`;
    const mit = g.teile.find((t) => (t.x.vorschlaege || []).length && t.x.motive.some((k) => !["fuehrerschein", "unbekannt", "versicherung"].includes(k)));
    const v = mit && mit.x.vorschlaege[0], name = v && (v.kennzeichen || v.name || "Fahrzeug");
    const ziel = mit && { ...mit.x, von: mit.tage[0].datum, bis: mit.tage[mit.tage.length - 1].datum };   // nur die Tage, an denen etwas fehlt
    const vt = ziel && (ziel.bis !== ziel.von ? `${kurzTag(ziel.von)}–${kurzTag(ziel.bis)}` : kurzTag(ziel.von));
    const fahrzeug = AM_FAHRZEUG.has(g.m) && kz;
    const auch = eigene(g.teile.flatMap((t) => t.x.motive)).filter((k) => k !== g.m).map((k) => FZ_WAS[k] || k);
    return {
      key: g.k, tag: kurzTag(g.erster), klein: wann(g.erster, heute), wer: fahrzeug || e.name, was: [was, fahrzeug ? seitText && (g.m !== "tuev" || s < heute) ? seitText.replace(/^abgelaufen am /, "seit ") : "" : kz].filter(Boolean).join(" · "),
      grund: `${fahrzeug ? `${aufzaehlen(g.personen, 2)}: ` : ""}${folge}`, ton: ["tuev", "schaden", "fahrzeug_gesperrt", "fuehrerschein"].includes(g.m) ? "rot" : "orange",
      knoepfe: v && typeof uebernehmen === "function" ? { liste: [{ text: `${name} für ${mit.x.name}, ${vt}`, title: darf ? "Du bestätigst vor dem Speichern." : "Nur-Lese-Zugriff auf den Fuhrpark.", anker: "zwilling.fz-vorschlag-zeile", ...(darf ? { los: () => uebernehmen(ziel, v) } : {}) }] } : null,
      antworten: antworten({
        Was: `${fahrzeug || e.name}: ${was}`,
        Wen: `${aufzaehlen(g.personen)} · ${anteil}${g.orte.length ? ` · ${aufzaehlen(g.orte, 2)}` : ""}`,
        "Seit wann, bis wann": [seitText, `erste Fahrt ${kurzTag(g.erster)} (${wann(g.erster, heute)})`, g.letzter !== g.erster ? `letzte geplante ${kurzTag(g.letzter)}` : ""].filter(Boolean).join(", "),
        Warum: [g.m === "tuev" ? (s ? `In der Akte steht TÜV bis ${kurzTag(s)}, kein neueres Datum` : "In der Akte steht kein gültiges TÜV-Datum") : g.m === "fuehrerschein" ? e.fsText || "Kein gültiger Führerschein in der Akte" : `${fahrzeug || e.name}: ${was}`, auch.length ? `dazu: ${auch.join(", ")}` : ""].filter(Boolean).join(" · "),
        "Wenn nichts geschieht": folge,
        "Was tun": `${v ? `${name} zuordnen (${(v.gruende || []).slice(0, 3).join(", ")}). Oder: ` : ["kein_fahrzeug", "tuev", "schaden", "fahrzeug_gesperrt", "plaetze"].includes(g.m) ? "Kein anderes Fahrzeug ist in dieser Zeit frei. " : ""}${FZ_TUN[g.m] || ""} · dran: ${g.m === "unbekannt" ? "Personal" : "Fuhrpark"}`,
        Woher: `Wochenplan (Auto angekreuzt) und ${FZ_WOHER[g.m] || "Fuhrpark"}`,
      }),
    };
  });
  const nachPerson = (gs) => { const m = new Map(); for (const g of gs) for (const d of g.tage) { if (!m.has(d.wer)) m.set(d.wer, new Set()); m.get(d.wer).add(d.datum); } return [...m].map(([wer, t]) => ({ key: wer, text: wer, klein: `${z(t.size, "Fahrtag", "Fahrtage")} ab ${kurzTag([...t].sort()[0])}` })); };
  const kachel = (text, ms, ton) => { const l = nachPerson(karten.filter((g) => ms.includes(g.m))); return { n: l.length, text, liste: l, ton: l.length ? ton : "ok", title: l.length ? "Zeigt, wer betroffen ist." : "Niemand betroffen." }; };
  const kacheln = [kachel("Fahrer: Fahrzeug darf nicht fahren", ["tuev", "schaden", "fahrzeug_gesperrt", "versicherung"], "rot"), kachel("Fahrer ohne gültigen Führerschein", ["fuehrerschein"], "rot"), kachel("Fahrer ohne passendes Fahrzeug", ["kein_fahrzeug", "plaetze", "unbekannt"], "orange")];
  const satz = fahrtageSatz(lage, { heute, fahrtage });
  return { ...b, titel: satz.titel,
    sub: `${satz.davon[0].toUpperCase()}${satz.davon.slice(1)}. ${nur ? "Auf dieser Seite: " : ""}${z(karten.length, "Ursache", "Ursachen")}, die nächste Fahrt zuerst.`, zahlen: nur ? kacheln.filter((k) => k.n) : kacheln, zeilen, listeLabel: "Ursachen, die nächste Fahrt zuerst", aktion: null };
});

// ---------------------------------------------------------------- Fahrgemeinschaft
/** `probleme` : les cas signalés (fgProblemRepository) ; la raison déjà connue de l'app vient dans la ligne. */
export const fahrgemeinschaftInfo = unten(function (b, { fahrgemeinschaften = [], probleme = null, vorschlaege = [], heute = "", bis = "", zuSeg = null } = {}) {
  if (!infoAn() || !b || b.ruhig) return b;
  const fgVon = new Map(fahrgemeinschaften.filter(Boolean).map((f) => [f.id, f])), auf = new Map();
  const zeilen = [];
  for (const zl of b.zeilen) {
    const fg = fgVon.get(zl.key);
    if (!fg) {
      const v = vorschlaege.find((x) => x && zl.key === `v|${x.datum}|${x.baustelle}|${(x.fahrer && (x.fahrer.name || x.fahrer.maId)) || ""}`);
      const n = v ? 1 + (v.mitfahrer || []).length : 0;
      zeilen.push({ ...zl, klein: v ? wann(v.datum, heute) : zl.klein, warum: null, grund: v ? `${n} Personen in einem Auto statt einzeln: ${Math.round(+v.kmErsparnis)} km weniger` : zl.grund,
        ...(v ? { antworten: antworten({ Was: `Vorschlag für ${v.baustelle}: gemeinsam fahren`, Wen: `Fahrer ${v.fahrer.name || "—"}${(v.mitfahrer || []).length ? `, mit ${aufzaehlen(v.mitfahrer.map((p) => p.name || "eine Person"))}` : ""}`, "Seit wann, bis wann": `Fahrt am ${kurzTag(v.datum)} (${wann(v.datum, heute)}), bis dahin zu entscheiden`,
          Warum: `Einzeln ${Math.round(+v.kmReferenz || 0)} km, gemeinsam ${Math.round(+v.kmFahrgemeinschaft || 0)} km (geschätzt aus den Adressen)`, "Wenn nichts geschieht": "Alle fahren einzeln", "Was tun": "Vorschlag annehmen oder ablehnen · dran: Fahrgemeinschaft", Woher: "Wochenplan und Adressen" }) } : {}) });
      continue;
    }
    const wer = [fg.fahrer, ...(fg.mitfahrer || [])].filter(Boolean).map((p) => p.name || "eine Person");
    const cas = (probleme || []).filter((p) => p && p.fgId === fg.id && p.status === "offen").sort((x, y) => String(x.ts || "").localeCompare(String(y.ts || "")));
    const warum = zl.klein === "Problem offen" ? eigene(cas.map((p) => p.text)).join(" · ") || (probleme ? "Grund nicht eingetragen" : "Grund noch nicht gelesen") : zl.grund;
    const auto = fg.fahrzeugId && (zl.klein === "Fahrzeug gesperrt" || (zl.klein === "Problem offen" && cas.length && cas.every((p) => p.typ === "fahrzeug_problem"))) ? `${fg.fahrzeugId}|${warum}` : "";
    if (auto && auf.has(auto)) { auf.get(auto).fahrten.push({ fg, wer }); continue; }
    const eintrag = { zl, warum, cas, fahrten: [{ fg, wer }] };
    if (auto) auf.set(auto, eintrag);
    zeilen.push(eintrag);
  }
  const problem = new Set();
  const fertig = zeilen.map((e) => {
    if (!e.fahrten) return e;
    e.fahrten.sort((x, y) => x.fg.datum.localeCompare(y.fg.datum));
    const erste = e.fahrten[0].fg, letzte = e.fahrten[e.fahrten.length - 1].fg, wer = eigene(e.fahrten.flatMap((f) => f.wer)), ts = e.cas[0] && e.cas[0].ts;
    const istProblem = e.zl.klein === "Problem offen", ohneGrund = istProblem && !!probleme && !e.cas.length;
    if (istProblem || e.zl.klein === "Fahrzeug gesperrt") for (const f of e.fahrten) problem.add(f.fg.id);
    const folge = istProblem || e.zl.ton === "rot" ? `${z(wer.length, "Person hat", "Personen haben")} ${e.fahrten.length > 1 ? `an ${e.fahrten.length} Tagen` : `am ${kurzTag(erste.datum)}`} keine sichere Fahrt` : "Ein Platz bleibt leer, die Fahrt findet statt";
    const ziel = istProblem ? "probleme" : "vorschlaege";
    return { ...e.zl, tag: kurzTag(erste.datum), klein: wann(erste.datum, heute), wer: aufzaehlen(eigene(e.fahrten.map((f) => f.fg.baustelle)), 2) || "Fahrgemeinschaft", was: e.warum, grund: folge, warum: null,
      knoepfe: typeof zuSeg === "function" ? { liste: [{ text: istProblem ? "Fall öffnen und klären" : "Neue Gruppe wählen", anker: "zwilling.fg-zeile", los: () => zuSeg(ziel) }] } : null,
      antworten: antworten({ Was: `Fahrgemeinschaft nach ${aufzaehlen(eigene(e.fahrten.map((f) => f.fg.baustelle)), 2)} ${istProblem ? "ist angehalten" : "passt nicht mehr"}`, Wen: `Fahrer ${e.fahrten[0].wer[0] || "—"}${wer.length > 1 ? `, mit ${aufzaehlen(wer.filter((w) => w !== e.fahrten[0].wer[0]))}` : ""}`,
        "Seit wann, bis wann": [ts ? `gemeldet am ${kurzTag(berlin(ts))}` : "", `Fahrt am ${kurzTag(erste.datum)}${letzte.datum !== erste.datum ? ` bis ${kurzTag(letzte.datum)}` : ""} (${wann(erste.datum, heute)})`].filter(Boolean).join(", "),
        Warum: e.warum, "Wenn nichts geschieht": folge, "Was tun": `${ohneGrund ? "Grund unter „Probleme“ eintragen, dann " : ""}${istProblem ? "den Fall klären und die Fahrgemeinschaft wieder aktivieren oder beenden" : e.zl.warum && /Vorschlag aus/.test(e.zl.warum.join(" ")) ? "den neuen Vorschlag annehmen" : "Gruppe neu zusammensetzen"} · dran: Fahrgemeinschaft`,
        Woher: istProblem && e.cas.length ? "Reiter „Probleme“" : e.zl.klein === "Fahrzeug gesperrt" ? "Fahrzeugakte im Fuhrpark (TÜV-Datum, Status)" : "Vergleich mit dem Wochenplan und den Absagen" }) };
  });
  const naechste = fahrgemeinschaften.filter((f) => f && problem.has(f.id)).map((f) => f.datum).sort()[0] || "";
  const zeile = (f) => ({ key: f.id, text: f.baustelle || "Fahrgemeinschaft", klein: `${kurzTag(f.datum)} · Fahrer ${(f.fahrer && f.fahrer.name) || "eine Person"}` });
  const neu = fahrgemeinschaften.filter((f) => f && !problem.has(f.id) && b.zeilen.some((x) => x.key === f.id)), offen = vorschlaege.filter((v) => v && v.datum >= heute && v.datum <= String(bis) && (+v.kmErsparnis || 0) > 0 && !(v.status && v.status !== "offen"));
  const nurGleich = (n, l) => (l.length === n && n ? { liste: l.map(zeile), title: "Zeigt die Fahrten." } : {});   // un nombre n'ouvre une liste que si elle le compose exactement
  const text = { "offene Vorschläge": "Vorschläge in 14 Tagen, noch nicht entschieden", "km sparbar": "km weniger mit diesen Vorschlägen (geschätzt)" };
  const zahlen = (b.zahlen || []).map((k, i) => ({ ...k, text: text[k.text] || k.text, ...(i === 0 ? nurGleich(k.n, neu) : i === 1 ? nurGleich(k.n, offen) : {}) }));
  const mitVorschlag = fertig.some((x) => String(x.key).startsWith("v|"));
  if (problem.size) zahlen.unshift({ n: problem.size, text: "Fahrgemeinschaften können so nicht fahren", ton: "orange", ...nurGleich(problem.size, fahrgemeinschaften.filter((f) => f && problem.has(f.id))) });
  return { ...b, ...(/offenes Problem/.test(b.titel) ? { titel: `${z(problem.size, "Fahrgemeinschaft kann", "Fahrgemeinschaften können")} so nicht fahren, die nächste ${wann(naechste, heute)}` } : {}), sub: "Die nächsten 14 Tage. Was eine Fahrt gefährdet, steht zuerst.", zahlen: zahlen.filter((k) => k.n), zeilen: fertig, aktion: mitVorschlag ? b.aktion : null };
});
const berlin = (ts) => { try { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date(ts)); } catch { return ""; } };

// ---------------------------------------------------------------- Material
/** `engpass` : materialEngpass (ce que le plan demande et que le Lager n'a pas ; `abTag` : le prochain jour du plan ; null : non calculé) ; `inventar` : lagerInventar. */
export const materialInfo = unten(function (b, { inventar = [], rueckgaben = [], engpass = [], heute = "", zuSeg = null, imAlarm = false } = {}) {
  if (!infoAn() || !b || b.ruhig) return b;
  const art = new Map((inventar || []).map((a) => [a && a.id, a]));
  const knopf = (text, seg) => (typeof zuSeg === "function" ? { liste: [{ text, anker: "zwilling.mat-zeile", los: () => zuSeg(seg) }] } : null);
  const zeilen = b.zeilen.map((zl) => {
    const a = art.get(zl.key);
    if (a) {
      const plan = (engpass || []).filter((e) => e && e.artikelId === a.id && (e.fehlt > 0 || !e.imBestand)), einheit = a.einheit || "Stück";
      const tag = plan.map((e) => String(e.abTag || "").slice(0, 10)).filter(Boolean).sort()[0] || "";
      const orte = eigene(plan.map((e) => e.baustelle)), fehlt = Math.max(0, +a.mindest - +a.verfuegbar);
      const folge = plan.length ? `Für ${aufzaehlen(orte, 2)} fehlen ${plan.reduce((s, e) => s + (+e.fehlt || +e.benoetigt || 0), 0).toLocaleString("de-DE")} ${einheit}${tag ? ` ab ${kurzTag(tag)}` : ""}` : +a.verfuegbar <= 0 ? "Nichts mehr für die nächste Ausgabe" : fehlt && engpass ? "Der Plan der nächsten Wochen ist noch gedeckt" : fehlt ? "Die Reserve im Lager ist angebrochen" : zl.grund;
      return { ...zl, tag: tag ? kurzTag(tag) : zl.tag, klein: tag ? wann(tag, heute) : zl.klein, was: fehlt ? `${a.verfuegbar} da, Mindestbestand ${a.mindest}` : zl.was, grund: folge, warum: null, ton: plan.length ? "rot" : zl.ton, _tag: tag ? `0${tag}` : `1${zl.rang}`, knoepfe: knopf("Im Bestand öffnen", "bestand"),
        antworten: antworten({ Was: `${a.name}: ${a.verfuegbar} von mindestens ${a.mindest} ${einheit} verfügbar`, Wen: orte.length ? `Baustelle ${aufzaehlen(orte)}` : engpass ? "Keine geplante Baustelle betroffen" : "Baustelle nicht berechnet", "Seit wann, bis wann": tag ? `gebraucht ab ${kurzTag(tag)} (${wann(tag, heute)})` : zl.tag === "jetzt" ? "Seit wann zu wenig da ist, steht nicht in der App" : `voraussichtlich am ${zl.tag}`,
          Warum: fehlt && Number.isFinite(+a.bestand) ? (+a.bestand > 0 ? `${a.bestand} im Bestand${+a.draussen > 0 ? `, davon ${a.draussen} draußen` : ""}${+a.defekt > 0 ? `, ${a.defekt} defekt` : ""}` : "Kein Stück im Bestand") : (zl.warum || []).join(" · "), "Wenn nichts geschieht": folge, "Was tun": `${fehlt ? `${fehlt} ${einheit} bestellen oder von einer Baustelle zurückholen` : "Rechtzeitig nachbestellen"}. Ob schon bestellt ist, steht nicht in der App · dran: Lager`, Woher: "Bestand, Ausgaben und Rückgaben im Lager, Material im Wochenplan" }) };
    }
    const r = (rueckgaben || []).find((x) => zl.key === `r|${x.artikelId}|${x.baustelle}`);
    if (!r) return zl;
    const seit = r.seit ? berlin(r.seit) : "", ende = r.ende ? berlin(r.ende) : "";
    const folge = r.einsatzVorbei ? `Liegt auf einer Baustelle ohne Schicht und fehlt im Lager` : r.baustelleEntfallen ? "Die Baustelle gibt es nicht mehr, das Material fehlt im Lager" : "Fehlt im Lager, solange niemand den Stand meldet";
    return { ...zl, grund: folge, klein: r.einsatzVorbei && ende ? wann(ende, heute) : seit ? wann(seit, heute) : zl.klein, warum: null, _tag: "19", knoepfe: knopf("Zur Rückgabe", "ar"),
      antworten: antworten({ Was: `${r.menge} × ${r.name} noch nicht zurück`, Wen: `Baustelle ${r.baustelle}`, "Seit wann, bis wann": [seit ? `draußen seit ${kurzTag(seit)}` : "Ausgabe ohne Datum", r.einsatzVorbei && ende ? `letzte Schicht dort am ${kurzTag(ende)}` : ""].filter(Boolean).join(", "), Warum: zl.grund, "Wenn nichts geschieht": folge, "Was tun": "Rückgabe buchen oder melden, dass es noch gebraucht wird · dran: Lager", Woher: "Ausgaben im Lager und Wochenplan" }) };
  });
  // ce que le plan attend d'abord, par jour ; puis sous le minimum, bientôt, les retours
  zeilen.sort((x, y) => String(x._tag || "").localeCompare(String(y._tag || "")));
  const liste = (rang) => b.zeilen.filter((x) => x.rang === rang).map((x) => ({ key: x.key, text: x.wer, klein: x.was }));
  const zahlen = (b.zahlen || []).map((k, i) => { const l = liste(i); return l.length === k.n ? { ...k, text: ["Artikel unter dem Mindestbestand", "Artikel in 3 Wochen am Mindestbestand", "Rückgaben überfällig"][i] || k.text, liste: l, title: l.length ? "Zeigt die Artikel." : "Kein Artikel." } : k; });
  // « Woche » : l'alerte « Materialprüfung vor Einsatz », juste dessous, dit déjà ce qui manque au plan, où et quand — une seule ligne par manque ; les nombres gardent tout le monde
  const unten = new Set(imAlarm ? (engpass || []).filter((e) => e && e.artikelId).map((e) => e.artikelId) : []), hier = zeilen.filter((x) => !unten.has(x.key));
  return { ...b, zahlen, zeilen: hier, aktion: null, ...(hier.length < zeilen.length ? { sub: `Was dem Plan fehlt (${zeilen.length - hier.length}), steht weiter unten in der Materialprüfung vor dem Einsatz.` } : {}) };
});

// ---------------------------------------------------------------- Unterkunft
/** `kosten(u)` : le loyer du mois (monatsKostenAm, l'autorité du module) ; nuit d'un lit = loyer ÷ Plätze ÷ 30, estimé. */
export const unterkunftInfo = unten(function (b, { heute = "", kosten = null, oeffnen = null } = {}) {
  if (!infoAn() || !b || b.ruhig) return b;
  const nacht = (u) => { const k = +kosten(u) || 0; return k > 0 && +u.plaetze > 0 ? k / +u.plaetze / 30 : 0; };
  const gelesen = typeof kosten === "function";   // Mietverträge noch nicht gelesen ≠ Miete fehlt
  let summe = 0, ohnePreis = 0;
  let zeilen = b.zeilen.map((zl) => {
    const u = zl.haus, d = zl.info || {}, leer = d.leer || [], n = leer.length, preis = gelesen && n ? nacht(u) * n : 0;
    if (d.art !== "kap" && d.bezahlt && n) { if (preis) summe += preis; else if (gelesen) ohnePreis += n; }
    const geld = d.art === "kap" ? "" : preis ? `${eur(preis)} für leere Betten (geschätzt)` : d.bezahlt && n ? (gelesen ? "Das Bett kostet weiter; Preis nicht zu berechnen, Miete oder Plätze fehlen" : "Das Bett kostet weiter") : "Das Bett bleibt für andere belegt";
    const zuviel = d.art === "kap" ? d.zahl - d.plaetze : 0, person = d.name || "Person";
    const was = d.art === "kap" ? `${d.zahl} Personen für ${z(d.plaetze, "Platz", "Plätze")}` : d.art === "ohne" ? "gebucht ohne Ende, keine Schicht in 14 Tagen" : `${z(n, "Nacht", "Nächte")} gebucht ohne Schicht`;
    const folge = d.art === "kap" ? `${z(zuviel, "Person hat", "Personen haben")} am ${kurzTag(d.tag)} kein Bett` : geld;
    const bis = leer.length ? leer[leer.length - 1] : "";
    return { ...zl, tag: kurzTag(d.tag || leer[0]), klein: wann(d.tag || leer[0], heute), wer: d.art === "kap" ? u.name || "Unterkunft" : person, was: d.art === "kap" ? was : `${was} · ${u.name || "Unterkunft"}`, grund: folge, warum: null, _preis: preis, _tag: d.tag || leer[0] || "",
      knoepfe: typeof oeffnen === "function" ? { liste: [{ text: `${u.name || "Unterkunft"} öffnen`, anker: "zwilling.uk-zeile", los: () => oeffnen(u.id) }] } : null,
      antworten: antworten({ Was: d.art === "kap" ? `${u.name || "Unterkunft"}: ${was}` : `${person} in ${u.name || "Unterkunft"}: ${was}`, Wen: d.art === "kap" ? `${zuviel} von ${d.zahl} Personen${u.baustelle ? ` · ${u.baustelle}` : ""}` : `${person}${u.baustelle ? ` · ${u.baustelle}` : ""}`, "Seit wann, bis wann": d.art === "kap" ? `am ${kurzTag(d.tag)} (${wann(d.tag, heute)})` : n ? `${n === 1 ? `Nacht ${kurzTag(leer[0])}` : `zwischen ${kurzTag(leer[0])} und ${kurzTag(bis)}`}${d.art === "ohne" ? ", ohne Enddatum" : ""}` : "ohne Enddatum",
        Warum: d.art === "kap" ? "Mehr Buchungen als Plätze in dieser Nacht" : d.art === "ohne" ? "Die Buchung hat kein Ende, der Plan nennt keine Schicht mehr" : "Am selben und am nächsten Tag steht keine Schicht im Plan", "Wenn nichts geschieht": folge,
        "Was tun": `${d.art === "kap" ? "Eine Person in ein anderes Haus buchen" : d.art === "ohne" ? "Buchung beenden, wenn die Person nicht zurückkommt" : "Bett in diesen Nächten jemand anderem geben oder die Buchung kürzen"} · dran: Unterkunft`, Woher: `Buchungen und Wochenplan${preis ? "; Preis: Monatsmiete geteilt durch Plätze und 30 Nächte" : ""}` }) };
  });
  const gebucht = zeilen;
  zeilen = hausZeilen(zeilen, heute);
  zeilen.sort((x, y) => (x.rang === 0 ? 0 : 1) - (y.rang === 0 ? 0 : 1) || y._preis - x._preis || x._tag.localeCompare(y._tag));
  const liste = [(x) => x.info && x.info.bezahlt && (x.info.leer || []).length, (x) => x.info && x.info.art === "ohne", (x) => x.info && x.info.art === "kap"];
  const zahlen = (b.zahlen || []).map((k, i) => { const l = gebucht.filter(liste[i]); return { ...k, liste: l.map((x) => ({ key: x.key, text: x.wer, klein: i === 0 ? z(x.info.leer.length, "Nacht", "Nächte") : x.was })), title: l.length ? "Zeigt die Buchungen." : "Keine Buchung betroffen." }; });
  const titel = summe ? `${b.titel}, ${eur(summe)} (geschätzt)` : b.titel;
  return { ...b, titel, sub: `Eine Nacht zählt als genutzt, wenn am selben oder am nächsten Tag eine Schicht ist.${ohnePreis ? ` ${z(ohnePreis, "Nacht", "Nächte")} ohne berechenbaren Preis.` : ""}`, zahlen, zeilen, aktion: null };
});

/** Les nuits vides d'une même maison sont une ligne : même geste (ouvrir la maison), même effet. */
function hausZeilen(zeilen, heute) {
  const jeHaus = new Map(), aus = [];
  for (const x of zeilen) {
    if (!x.info || x.info.art !== "leer") { aus.push(x); continue; }
    if (!jeHaus.has(x.haus.id)) { const g = { alle: [] }; jeHaus.set(x.haus.id, g); aus.push(g); }
    jeHaus.get(x.haus.id).alle.push(x);
  }
  return aus.map((g) => {
    if (!g.alle) return g;
    if (g.alle.length === 1) return g.alle[0];
    const u = g.alle[0].haus, l = g.alle, tage = eigene(l.flatMap((x) => x.info.leer)).sort(), n = l.reduce((s, x) => s + x.info.leer.length, 0), preis = l.reduce((s, x) => s + x._preis, 0);
    const namen = eigene(l.map((x) => x.info.name || "Person")), folge = preis ? `${eur(preis)} für leere Betten (geschätzt)` : l[0].grund, spanne = `zwischen ${kurzTag(tage[0])} und ${kurzTag(tage[tage.length - 1])}`;
    const setze = { Was: `${u.name || "Unterkunft"}: ${n} Nächte gebucht ohne Schicht`, Wen: `${l.map((x) => `${x.info.name || "Person"} (${x.info.leer.length})`).join(", ")}${u.baustelle ? ` · ${u.baustelle}` : ""}`, "Seit wann, bis wann": spanne, "Wenn nichts geschieht": folge };
    return { ...l[0], key: `${u.id}|leer`, tag: kurzTag(tage[0]), klein: wann(tage[0], heute), wer: u.name || "Unterkunft", was: `${n} Nächte gebucht ohne Schicht · ${aufzaehlen(namen, 3)}`, grund: folge, _preis: preis, _tag: tage[0], antworten: l[0].antworten.map((a) => ({ f: a.f, t: setze[a.f] || a.t })) };
  });
}

// ---------------------------------------------------------------- Kraftstoff
const euro2 = (n) => `${(+n || 0).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0€`;
/** Les pleins payés sans Beleg, en UNE ligne. `fehlt` : [{ name, seit: "AAAA-MM-JJ"|"", eur: nombre|null }]. */
function belegZeile(fehlt, heute) {
  const l = [...fehlt].sort((x, y) => (x.seit || "9").localeCompare(y.seit || "9")), alt = l[0].seit, ohne = l.filter((x) => x.eur == null).length;
  const summe = l.reduce((s, x) => s + Math.round((x.eur || 0) * 100), 0) / 100, je = new Map(); for (const x of l) je.set(x.name, (je.get(x.name) || 0) + 1);
  const namen = [...je].map(([n, k]) => (k > 1 ? `${n} (${k})` : n)), was = z(l.length, "Tankbeleg fehlt", "Tankbelege fehlen"), folge = `${euro2(summe)} Tankgeld ohne Nachweis für die Buchhaltung${ohne ? `, dazu ${ohne} ohne Betrag` : ""}`;
  return { key: "belegFehlt", tag: alt ? kurzTag(alt) : "", klein: alt ? wann(alt, heute) : "", wer: aufzaehlen(namen, 3), was, grund: folge, ton: "rot", rang: -1,
    antworten: antworten({ Was: was, Wen: l.map((x) => `${x.name}${x.eur == null ? "" : ` ${euro2(x.eur)}`}`).slice(0, 8).join(", ") + (l.length > 8 ? ` und ${l.length - 8} weitere` : ""), "Seit wann, bis wann": alt ? `der älteste ${wann(alt, heute)} (Freigabe vom ${kurzTag(alt)})` : "Tag der Freigabe nicht eingetragen", Warum: "Tankgeld freigegeben, noch kein Beleg hochgeladen", "Wenn nichts geschieht": folge, "Was tun": "Unter „Belege & Geld“ nachfragen, oder den Beleg selbst hochladen · dran: die Person, dann Kraftstoff", Woher: "Freigaben und Tankbelege" }) };
}

/** Le panneau Kraftstoff : les demandes sans trajet calculé deviennent une ligne ; chaque écart répond aux sept questions. */
export const kraftstoffInfo = unten(function (b, { anfragen = [], ohnePlan = [], schwelle = 10, belegeFehlen = [], heute = "" } = {}) {
  if (!infoAn() || !b) return b;
  const von = new Map(anfragen.filter(Boolean).map((a) => [a.id, a])), seit = (a) => (a.createdAt || a.eingereichtAm ? berlin(a.createdAt || a.eingereichtAm) : "");
  const zeilen = (b.zeilen || []).map((zl) => {
    const a = von.get(String(zl.key).replace(/\|b$/, "")), beleg = String(zl.key).endsWith("|b");
    if (!a) return { ...zl, warum: null, antworten: antworten({ Was: `${zl.wer}: Verbrauch ${zl.klein} gegenüber der Fahrzeugakte`, Wen: zl.wer, "Seit wann, bis wann": "über alle gemessenen Strecken", Warum: zl.grund, "Wenn nichts geschieht": "Tankgeld wird weiter nach dem falschen Verbrauch berechnet", "Was tun": "Belege und Kilometerstand vergleichen, dann den Verbrauch in der Fahrzeugakte berichtigen · dran: Kraftstoff", Woher: (zl.warum || [])[0] || "Tankbelege" }) };
    const folge = beleg ? "Die Differenz ist nicht erklärt" : `${a.name || "Die Person"} wartet auf das Tankgeld`;
    return { ...zl, warum: null, antworten: antworten({ Was: beleg ? "Tankbeleg höher als die Auszahlung" : `Anfrage weicht ${zl.klein} vom geplanten Weg ab`, Wen: [a.name, zl.was].filter(Boolean).join(" · "), "Seit wann, bis wann": [seit(a) ? `angefragt am ${kurzTag(seit(a))}` : "", !beleg && zl.tag ? `Fahrt am ${zl.tag}` : ""].filter(Boolean).join(", ") || "Datum nicht eingetragen",
      Warum: zl.grund, "Wenn nichts geschieht": folge, "Was tun": beleg ? "Mehrbetrag klären und den Beleg annehmen oder zurückgeben · dran: Kraftstoff" : `${/ohne Begründung/.test(zl.grund) ? "Nach dem Grund fragen, dann entscheiden" : "Begründung lesen und entscheiden"} · dran: Kraftstoff`, Woher: beleg ? "Tankbeleg und Auszahlung" : `Wochenplan und Adressen; Regel: ab ${schwelle}\u00a0%` }) };
  });
  if (ohnePlan.length) {
    const alt = ohnePlan.map(seit).filter(Boolean).sort()[0] || "", namen = eigene(ohnePlan.map((a) => a.name || "Person"));
    zeilen.push({ key: "ohnePlan", tag: alt ? kurzTag(alt) : "", klein: "angefragt", wer: aufzaehlen(namen, 3), was: `${z(ohnePlan.length, "Anfrage", "Anfragen")} ohne Vergleich mit dem Plan`, grund: `${z(namen.length, "Person wartet", "Personen warten")} auf das Tankgeld; den Betrag musst du selbst beurteilen`, ton: "orange", rang: 4,
      antworten: antworten({ Was: `${z(ohnePlan.length, "Anfrage", "Anfragen")} ohne Vergleich mit dem Plan`, Wen: aufzaehlen(namen), "Seit wann, bis wann": alt ? `die älteste vom ${kurzTag(alt)}` : "Datum nicht eingetragen", Warum: "Für die Schicht ist kein Weg berechnet: Schicht, Wohnort oder Adresse der Baustelle fehlt", "Wenn nichts geschieht": `${z(namen.length, "Person wartet", "Personen warten")} weiter auf das Tankgeld`, "Was tun": "Kilometer und Betrag in der Anfrage ansehen und entscheiden; fehlende Adresse nachtragen · dran: Kraftstoff", Woher: "Anfragen und Wochenplan" }) });
  }
  if (belegeFehlen.length) zeilen.unshift(belegZeile(belegeFehlen, heute));
  return zeilen.length ? { ...b, ruhig: false, zeilen } : b;
});
