// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — DIE WORTE EINER ENTSCHEIDUNG. PUR. Les mots de la page du Planspiel (planspiel-direkt-1223/seite/klar.js), pour les sortes où l'on choisit un Weg :
//  un cas = où, quand, ce qui manque ; puis une phrase : combien de Schichten, depuis quand, combien d'heures. Aucun code (« 100 SI »).
//  Chaque nombre vient du Fall. Ce qui ne se lit pas laisse le texte de l'app tel quel : rien n'est deviné.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim();
const FN = { 100: "Sicherungsposten", 150: "Sakra", 175: "Sakra Weiche", 200: "Helfer", 225: "Arbeiter Weiche", 250: "Bahnerder", 275: "Monteur / Lokführer", 300: "Schaltantragsteller", 325: "Bahnübergangsposten", 350: "Hilfs-Bahnübergangsposten", 375: "Hilfsbediener", 400: "ATWS-Bediener", 425: "Weichenschließer / HFE" };
const KZ = "(?:SI|SA W|SA|HELFER|ARB W|ARB|BAE|BE|MO LF|SAS|HBÜP|BÜP|HIB|ATWS BED|ATWS B|WS HFE)(?![A-Za-zÄÖÜäöüß])";
const CODE = new RegExp(`(^|[^\\d.,])(${Object.keys(FN).join("|")}) ${KZ}(?: (?:${Object.values(FN).map((t) => t.replace(/[/.]/g, "\\$&")).join("|")}))?`, "g");
/** « 1 × 150 SA fehlt » → « 1 × Sakra fehlt ». */
const NACKT = new RegExp(`(\\(|Nachweis für |Nachweise für )(${Object.keys(FN).join("|")})(?=\\)| )`, "g");
export const fkt = (t) => txt(t).replace(CODE, (_m, v, c) => v + FN[c]).replace(NACKT, (_m, v, c) => v + FN[c]);
const BERUF = new RegExp(`\\beine (${Object.values(FN).map((t) => t.replace(/[/.]/g, "\\$&")).join("|")})(?![A-Za-zÄÖÜäöüß])`, "g");
/** Une phrase : « eine Helfer » → « eine Person als Helfer ». */
export const satz = (t) => fkt(t).replace(BERUF, "eine Person als $1");
/** Le titre d'une carte : « eine 200 HELFER fällt aus » → « ein Helfer fällt aus » ; ailleurs dans la phrase : comme `satz`. Jamais un code ni son numéro. */
const EINER = new RegExp(`\\beine Person als (${Object.values(FN).map((t) => t.replace(/[/.]/g, "\\$&")).join("|")}) (?=fällt |fehlt)`, "g");
export const kurzSatz = (t) => satz(t).replace(EINER, "ein $1 ");

const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], plus = (t, n) => new Date(Date.parse(`${t}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), deTag = (t) => t.split("-").reverse().join(".");
const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1), zahl = (n) => String(Math.round(n * 10) / 10).replace(".", ","), und = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}` : l[0] || "");
const tagName = (t, heute) => (t === heute ? "heute" : t === plus(heute, 1) ? "morgen" : `${TAGE[new Date(`${t}T12:00:00Z`).getUTCDay()]} ${deTag(t)}`), am = (t, heute) => { const n = tagName(t, heute); return /^(heute|morgen)$/.test(n) ? n : `am ${n}`; };
const tageWort = (l, heute) => { const t = [...new Set(l.map((s) => s.tag))].sort(), folge = t.every((x, i) => !i || x === plus(t[i - 1], 1)); return t.length > 2 && folge ? `${tagName(t[0], heute)} bis ${tagName(t[t.length - 1], heute)}` : und(t.map((x) => tagName(x, heute))); };

const RX = /^(?:\d+ Schicht(?:en, zuerst)?: )?(.+?), (?:Mo|Di|Mi|Do|Fr|Sa|So) (\d\d)\.(\d\d)\.(\d{4}), (\d\d:\d\d)–(\d\d:\d\d) Uhr/;
/** Les Schichten d'un Fall qui ne sont pas finies, la plus proche d'abord ; lues dans ses suites. */
export function schichtenVon(f, { min, minuteVon }) {
  const m = new Map();
  const lies = (x) => { const q = RX.exec(txt(x && x.was)); if (!q) return; const tag = `${q[4]}-${q[3]}-${q[2]}`, von = minuteVon(tag, q[5]); let bis = minuteVon(tag, q[6]); if (von == null || bis == null) return; if (bis <= von) bis = minuteVon(plus(tag, 1), q[6]); const k = `${q[1]}|${von}|${x.objekt || ""}`; if (bis > min && !m.has(k)) m.set(k, { ort: q[1], tag, uhr: q[5], von, std: x.stunden ?? null }); };
  L(f && f.folgen).forEach(lies); if (!m.size && f) lies({ was: f.stundenText });   // une seule Schicht nommée : elle donne l'heure, pas une somme
  return [...m.values()].sort((a, b) => a.von - b.von);
}
const KOSTET = new Set(["Niemand eingeteilt", "Stelle unbesetzt", "Absage gemeldet", "Zusage abgelehnt", "Kein passendes Fahrzeug", "TÜV abgelaufen", "Pflicht vor dem Einsatz"]);
/** 0 = une Schicht est en jeu, 1 = le reste. C'est l'ordre de la page : ce qui coûte une Schicht d'abord. */
export const gruppeVon = (f, l) => (KOSTET.has(txt(f && f.sorte)) && l.length ? 0 : 1);

/** → { titel, was } ; un champ vide = garder le texte de l'app. */
export function klar(f, l, { min, heute }) {
  const s = l[0], n = l.length, B = txt(f.baustelle), alt = fkt(f.titel), T = s ? am(s.tag, heute) : "", summe = l.every((x) => x.std != null) ? l.reduce((a, x) => a + x.std, 0) : null, std = summe ? `${zahl(summe)} Std.` : "", laeuft = s && s.von <= min;
  if (txt(f.sorte) === "Unterkunft" && B) return { titel: `${B}: Bett fehlt`, was: txt(f.was).replace("In der App ist kein Haus zugewiesen.", "Gebucht ist noch keins.") };
  if (txt(f.sorte) === "Nachweis abgelaufen" && txt(f.person) && /^Abgelaufen: /.test(alt)) { const rest = L(f.personen).length - 1; return { titel: `${txt(f.person)}: ${alt.slice(12)} abgelaufen${rest > 0 ? `, dazu ${rest} ${rest === 1 ? "Person" : "Personen"}` : ""}`, was: "" }; }
  if (!s || !B) return { titel: "", was: "" };
  switch (txt(f.sorte)) {
    case "Niemand eingeteilt": return { titel: n > 1 ? (s.tag === heute ? `${B}: ab heute niemand eingeteilt` : `${B}: ${n} Schichten ohne Person`) : `${B}: ${T} niemand eingeteilt`,
      was: `${n > 1 ? `${n} Schichten (${tageWort(l, heute)}) haben keine Person.` : `Für die Schicht ${T} ab ${s.uhr} Uhr ist niemand eingeteilt.`}${laeuft ? ` ${n > 1 ? "Die erste" : "Sie"} läuft seit ${s.uhr} Uhr leer.` : ""}${std ? ` Springt niemand ein, fallen ${std} aus.` : ""}` };
    case "Stelle unbesetzt": { const m = /: (eine|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|\d+) (.+?) (fehlt|fehlen|fällt|fallen) /.exec(alt); if (!m) return { titel: "", was: "" };
      const eine = m[1] === "eine", wer = m[2] === "Stellen" ? "Stellen" : m[2]; return { titel: `${B}: ${eine ? wer : `${m[1]} ${wer}`} ${m[3]} ${T}${/^f[aä]ll/.test(m[3]) ? " aus" : ""}`, was: "" }; }
    case "Absage gemeldet": return { titel: `${B}: ${txt(f.person) || "Eine Person"} kann ${T} nicht kommen`, was: "Die Absage kam als Nachricht, im Wochenplan steht die Person noch." };
    case "Zusage abgelehnt": return { titel: n === 1 && /eine Schicht abgelehnt/.test(alt) ? `${B}: Schicht ${T} abgelehnt` : "", was: "" };
    case "Kein passendes Fahrzeug": return { titel: `${B}: ${gross(tagName(s.tag, heute))} um ${s.uhr} Uhr fehlt ein Fahrzeug`, was: `Im Team gibt es kein Auto, das fahren darf, oder niemanden, der es fahren darf.` };
    default: return { titel: "", was: "" };
  }
}

/** Le jour d'une ligne, court et jamais coupé : « Sa 26.12. ». */
export const tagKurz = (t) => (/^\d{4}-\d\d-\d\d/.test(txt(t)) ? `${TAGE[new Date(`${txt(t).slice(0, 10)}T12:00:00Z`).getUTCDay()]} ${txt(t).slice(8, 10)}.${txt(t).slice(5, 7)}.` : "");
/** « bis heute, 14:00 Uhr », « überfällig seit 06:00 Uhr », « überfällig seit 20.12.2026 ». */
export function fristWort(iso, { heute, vorbei }) {
  const m = /^(\d{4}-\d\d-\d\d)(?:T(\d\d:\d\d))?/.exec(txt(iso)); if (!m) return "";
  if (vorbei) return `überfällig seit ${m[1] === heute && m[2] ? `${m[2]} Uhr` : deTag(m[1])}`;
  return `bis ${tagName(m[1], heute)}${m[2] ? `, ${m[2]} Uhr` : ""}`;
}
const ohneKlammer = (n) => txt(n).replace(/ \([^)]*\)$/, "");
/** Le titre d'un Weg : qui viendrait et quel véhicule roulerait (un Vorschlag, le Chef 26.12). `auto` : le problème est un véhicule, il passe donc en premier. `fahrzeuge` : [{ name, fahrer }]. */
export function wegTitel(titel, personen, fahrzeuge, auto = false) {
  const da = personen.map((p) => p.name).filter(Boolean), t = fkt(titel), fz = fahrzeuge.filter((f) => f && f.name);
  if (t && !/^\d+ (Person|Fahrzeug|Bett)|^(Neu einteilen|Nacharbeiten)$/.test(t)) return t;
  const wer = da.length ? `${da.length > 2 ? `${da.slice(0, 2).join(", ")} und ${da.length - 2} weitere` : und(da)} ${da.length === 1 ? "könnte einspringen" : "könnten einspringen"}` : "";
  const wagen = fz.length === 1 ? (auto ? `${ohneKlammer(fz[0].name)} nehmen${fz[0].fahrer ? `, ${fz[0].fahrer} fährt` : ""}` : `${ohneKlammer(fz[0].name)} käme dazu`) : fz.length ? (auto ? `${fz.length} andere Fahrzeuge nehmen` : `${fz.length} Fahrzeuge kämen dazu`) : "";
  return (auto ? [wagen, wer] : [wer, wagen]).filter(Boolean).join(", ") || t || "Neu einteilen";
}
/** Ce qui se perd si rien n'est fait : « 22,5 Std., morgen ». Le Fall compte la Schicht entière, comme ses Wege (faelle_a.js). Sans jours connus : "", jamais un nombre d'heures seul. */
export const verlustVon = (stunden, zeitraum) => (stunden && zeitraum ? `${zahl(stunden)} Std., ${zeitraum}` : "");
/** À quoi tient ce Weg, en une phrase ; "" = à rien. `bett` : aucun lit n'est libre. `offen` : ce que l'app n'a pas pu vérifier pour les personnes. */
export function bedingungVon(bett, offen) {
  const l = [...new Set(offen.map(fkt))], rest = l.length > 2 ? `${l.slice(0, 2).join(", ")} und ${l.length - 2} weitere` : l.join(", ");
  return [bett ? "Nur, wenn ein Bett gefunden wird." : "", rest ? `Noch zu klären: ${rest}.` : ""].filter(Boolean).join(" ");
}
/** Les jours d'un nombre d'heures : « heute und morgen », « heute bis Fr 25.12.2026 ». */
export const tageVon = (tage, heute) => (tage.length ? tageWort(tage.map((tag) => ({ tag })), heute) : "");
/** Les jours des Schichten d'un Fall, finies ou non : ses heures les comptent toutes. */
export function zeitraumVon(f, o, heute) {
  const m = /^(\d+) Schichten, zuerst: /.exec(txt(f && f.stundenText)), l = schichtenVon(f, { ...o, min: -Infinity });
  if (!l.length) return ""; const n = m ? Number(m[1]) : L(f && f.objekte).filter((x) => /^schicht:/.test(txt(x))).length;
  return n > new Set(l.map((x) => x.von)).size ? `${n} Schichten ab ${tagName(l[0].tag, heute)}` : tageVon(l.map((x) => x.tag), heute);
}
/** Le verbe du bouton, celui de la page. */
export const griffWort = (name) => (/^(Schicht besetzen|Fehlende Person einteilen)$/.test(txt(name)) ? "Selbst einteilen" : txt(name));
const ZUERST = { "TÜV abgelaufen": ["Anderes Fahrzeug zuordnen", "fzzuord"], Unterkunft: ["Bett zuweisen", "unterkunft"], "Fahrzeug benötigt": ["Fahrzeug zuordnen", "fzzuord"], "Kein passendes Fahrzeug": ["Fahrzeug zuordnen", "fzzuord"] };
/** Les boutons d'un Fall (trois au plus). Avec un Vorschlag, le premier fait ce que le Vorschlag dit : la Schicht d'une personne qui a annulé, un autre véhicule (s'il est nommé), un lit. */
export function zieleVon(f, griffe, mitWeg, mitWagen = true, auto = false) {
  const l = [...L(f.gesten).filter((g) => g && g.ziel), ...griffe].map((g) => ({ ...g, name: griffWort(g.name) })), s = txt(f.sorte), z = mitWeg && (mitWagen || s !== "TÜV abgelaufen") && ZUERST[s];
  // aucun véhicule ne convient : le parc, pas une affectation impossible
  if (auto && !mitWeg && s !== "TÜV abgelaufen") return [{ name: "Fuhrpark öffnen", ziel: "/?ort=%2Ffzliste" }, ...l.filter((g) => !/zuordnen$/.test(g.name))].slice(0, 3);
  if (z) l.unshift({ name: z[0], ziel: `/?ort=%2F${z[1]}` });
  if (s === "Absage gemeldet" && l[0]) l[0] = { ...l[0], name: "Ersatz einteilen" };
  if (mitWeg && s === "Pflicht vor dem Einsatz") l.sort((a, b) => (b.name === "Ersatz einteilen") - (a.name === "Ersatz einteilen"));
  if (mitWeg && !l.length) l.push({ name: "Wochenplan öffnen", ziel: "/?ort=%2Fplan" });
  const namen = new Map(); for (const g of l) if (!namen.has(g.name)) namen.set(g.name, g);
  return [...namen.values()].filter((g, i, a) => !(z && i && g.ziel === a[0].ziel && s !== "TÜV abgelaufen" && s !== "Unterkunft")).slice(0, 3);
}
/** Un Vorschlag calculé « au cas où » dit sa condition. */
export const fallsWort = (f) => ({ "Zusage fehlt": "Vorschlag, falls die Zusage ausbleibt", "Pflicht vor dem Einsatz": "Vorschlag, falls der Nachweis nicht kommt", "Antrag offen": "Vorschlag, falls die Abwesenheit gilt" })[txt(f.sorte)] || "Vorschlag";

const MITTEL = [["Personal", /^Person einsatzbereit$/], ["Fahrzeug", /^Fahrzeug und Fahrer$/], ["Unterkunft", /^Unterkunft$/], ["Material", /^Material$/]];
const KURZ = [[/^niemand abwesend, Nachweise der Personen nicht gelesen$/, "niemand abwesend, Nachweise nicht gelesen"], [/^kein Fahrzeug zugeordnet$/, "keins zugeordnet"], [/^keine Unterkunft eingetragen$/, "kein Bett eingetragen"], [/^kein Material eingetragen$/, "keins eingetragen"], [/ohne Lagerartikel$/, "nicht im Lager gefunden"]];
/** L'état des moyens de la Schicht (Fall.bedingungen), en mots : [{ name, text, zu }] ; zu = quelque chose y manque. Une condition absente du Fall n'est pas inventée. */
export function mittelVon(f) {
  return MITTEL.flatMap(([name, r]) => { const b = L(f && f.bedingungen).find((x) => x && r.test(txt(x.titel)) && txt(x.text)); if (!b) return []; const k = KURZ.find(([q]) => q.test(txt(b.text))); return [{ name, text: k ? k[1] : fkt(b.text), zu: b.zustand === "fehlt" || b.zustand === "blockiert" || b.zustand === "offen" }]; });
}

/** D'où vient le cas : la maison que le calcul lit pour cette sorte (direkt/teile/faelle_a.js, faelle_b.js). Une sorte absente ne dit rien. */
const WOHER = { "Niemand eingeteilt": "aus dem Wochenplan", "Stelle unbesetzt": "aus dem Wochenplan und den Abwesenheiten", "Kein passendes Fahrzeug": "aus dem Wochenplan und dem Fuhrpark", "Pflicht vor dem Einsatz": "aus den Nachweisen", "Zusage fehlt": "aus den Bestätigungen", "Zusage abgelehnt": "aus den Bestätigungen",
  "Absage gemeldet": "aus einer Nachricht", "TÜV abgelaufen": "aus dem Fuhrpark (TÜV-Datum) und dem Wochenplan", "Nachweis abgelaufen": "aus den Nachweisen und dem Wochenplan", "Antrag offen": "aus den Anträgen und dem Wochenplan", Unterkunft: "aus der Unterkunft und dem Wochenplan", "Material nicht bereit": "aus dem Material-Bestand und dem Wochenplan", "Fahrzeug benötigt": "aus dem Wochenplan", "Panne oder Schaden": "aus dem laufenden Ablauf" };
const tageSeit = (a, heute) => Math.round((Date.parse(`${heute}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);
/** Seit wann : seulement une date ou un nombre de jours que le Fall écrit lui-même. */
function seitVon(f, heute) {
  const s = txt(f.sorte); if (!heute || !/^(TÜV|Nachweis) abgelaufen$/.test(s)) return "";
  const m = /seit (\d\d)\.(\d\d)\.(\d{4})/.exec(txt(f.ursache)), n = m ? tageSeit(`${m[3]}-${m[2]}-${m[1]}`, heute) : Number((/seit (\d+) Tag/.exec(`${txt(f.seitText)} ${txt(f.was)}`) || [])[1] || 0);
  return n > 0 ? `abgelaufen seit ${n} ${n === 1 ? "Tag" : "Tagen"}` : "";
}
/** Les réponses d'INFO-STANDARD que la carte montre sans un clic : { kurz, seit, warum, wen, woher }. `l` : les Schichten à venir du Fall. Une réponse que l'app n'a pas se dit. */
export function antwortenVon(f, l, heute) {
  const m = /^(\d+) Schichten, zuerst: /.exec(txt(f.stundenText)), n = Math.max(l.length, m ? Number(m[1]) : 0), leute = [...new Set([...L(f.personen).map((p) => txt(p && p.name)), txt(f.person)].filter(Boolean))];
  const keine = /^Keine Einsatzstunden|Schicht selbst bleibt möglich/.test(txt(f.stundenText));
  const schichten = n ? `${n} ${n === 1 ? "Schicht" : "Schichten"}${l.length ? `, ${n > l.length ? `ab ${tagName(l[0].tag, heute)}` : tageWort(l, heute)}` : ""}` : keine ? "keine Schicht fällt aus" : "";
  const wer = leute.length > 3 ? `${leute.slice(0, 3).join(", ")} und ${leute.length - 3} weitere` : und(leute);
  return { kurz: f.stunden ? `${zahl(f.stunden)} Std. in Gefahr` : keine ? "keine Schicht in Gefahr" : "", seit: seitVon(f, heute), warum: satz(f.ursache) || "nicht eingetragen", wen: [schichten, wer].filter(Boolean).join(" · ") || "nicht gelesen", woher: WOHER[txt(f.sorte)] || "" };
}
