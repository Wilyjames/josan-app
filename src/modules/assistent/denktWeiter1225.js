// ============================================================
//  WILY DENKT WEITER (S1, 25.12.2026 ; ordre du Chef de 16:01 : « Er soll auch Dinge machen, die man ihm nicht sagt ») — Schlüssel `josan:wily_denkt_weiter_1225`.
//  Nach einer Karte, die gelaufen ist : was logisch als Nächstes kommt, schon vorbereitet. Bruno ist krank → Ersatz, Fahrt, Bett, Bescheinigung.
//  Kein zweiter Motor : jeder nächste Schritt ist ein SATZ, den Wily schon kennt. Dieselbe Karte, dasselbe Recht, dieselbe Prüfung, dasselbe « Rückgängig ». Hier steht nur, was auf was folgt.
//  Ein Schritt erscheint nur, wenn seine Karte jetzt wirklich geht (gelesen, nichts fehlt). Nichts läuft ohne Druck. PUR bis auf das Lesen der Karten (`lies`).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { anzeigeTag, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { txt, maVon, orteIm } from "./handelnBueroHilfe.js"; import { schichtenDer, planWochen } from "./voll1224/planOrdres.js"; import { EIGEN } from "./kurzAuftrag1225.js"; import { NUR_FRAGEN } from "./voll1224/werMacht.js";

export const DENKT_SCHALTER = "josan:wily_denkt_weiter_1225";
export const denktAn = () => { try { return schalterAn(DENKT_SCHALTER) === true; } catch { return false; } };
const L = (x) => (Array.isArray(x) ? x : []), einmal = (l) => [...new Set(l.filter(Boolean))], MAX = 4, TAGE = 3;
const ISO = /\b(20\d\d)-(\d\d)-(\d\d)\b/gu, DE = /\b(\d{2})\.(\d{2})\.(20\d\d)\b/gu, WAGEN = /\b\p{Lu}{1,3}-\p{Lu}{1,2} ?\d{1,4}\b|\b(?:Kombi|Kastenwagen|Kleinwagen|Transporter|Sprinter|Bus) \d{1,3}\b/u;

/** Was die Karte meint : Personen, Baustellen, Tage, Fahrzeug. Aus den Zeilen der Karte und den Angaben ihrer Schritte, nie aus dem Satz allein. */
export function sachenDerKarte(befehl, { welt = null, jetzt = new Date() } = {}) {
  const b = befehl || {}, zeilen = L((b.entwurf || {}).zeilen).filter(Array.isArray), args = L((b.auftrag || {}).schritte).map((s) => (s && s.args) || {}), alles = `${zeilen.map((z) => z.join(" ")).join(" | ")} | ${JSON.stringify(args)}`, heute = berlinTag(jetzt);
  const personen = maVon(welt).filter((m) => m && txt(m.name) && alles.includes(txt(m.name))), orte = einmal(orteIm(welt)).filter((o) => o.length > 3 && alles.includes(o));
  const tage = einmal([...[...alles.matchAll(ISO)].map((m) => m[0]), ...[...alles.matchAll(DE)].map((m) => `${m[3]}-${m[2]}-${m[1]}`)]).sort(), von = tage.find((t) => t >= heute) || (tage.length && tage.at(-1) >= heute ? heute : null), bis = tage.length && tage.at(-1) >= heute ? tage.at(-1) : von;
  return { id: txt((b.buero || {}).id) || txt((b.auftrag || {}).id), titel: txt(b.titel), personen, person: personen[0] || null, orte, ort: orte.length === 1 ? orte[0] : null, von: tage[0] && tage[0] >= heute ? tage[0] : von, bis, wagen: (WAGEN.exec(alles) || [])[0] || null, heute, zeilen };
}
/** Die Schichten einer Person in diesen Tagen : [{ iso, ort }]. */
export function schichtenIn(person, von, bis, welt) {
  const weeks = planWochen(((welt || {}).data || {}).weeks || []), aus = []; if (!person || !von) return aus;
  for (let t = von, n = 0; t <= (bis || von) && n < 42; t = berlinTagPlus(t, 1), n += 1) { let l = []; try { l = schichtenDer(weeks, person, t); } catch { l = []; } for (const s of l) aus.push({ iso: t, ort: txt(s.ort) }); }
  return aus;
}

const S = (text, satz, an = null, wenn = null, sonst = null, fuer = null) => ({ text, satz, an, wenn, sonst, fuer }), am = (iso) => anzeigeTag(iso), kurzTag = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
/** « Schichten in dieser Zeit : 2: 28.12.2026, Musterstadt Gbf · … » : die Karte hat sie gezählt, bevor der Plan sie losließ. */
const schichtTage = (k) => k.zeilen.filter((z) => /^Schicht/u.test(txt(z[0]))).flatMap((z) => [...txt(z[1]).matchAll(DE)].map((m) => `${m[3]}-${m[2]}-${m[1]}`));
/** Das Bett geht nur weg, wenn der Aufenthalt in diese Tage fällt und nicht lange danach weiterläuft : wer am Montag zurück ist, behält sein Bett. */
function bettPasst(b, k) { const v = L(b.auftrag.schritte).map((x) => (x.args || {}).vorher).find((x) => x && x.von); if (!v) return true; const von = txt(v.von).slice(0, 10), bis = txt(v.bis).slice(0, 10); return von <= k.bis && (bis ? bis <= berlinTagPlus(k.bis, 3) : k.bis >= berlinTagPlus(k.von, 6)); }
/** Zuerst die Karte mit dem Namen des Besten (planOrdres.js#ersatzLesenKarte) ; steht die Person schon nicht mehr im Plan, sucht der Plan. */
const ersatz = (n, t, alle = [t]) => S(`Ersatz für ${n} am ${kurzTag(t)}`, `Such einen Ersatz für ${n} am ${am(t)} und plan ihn ein`, "einsatzleiter", null, `Such einen Ersatz für ${n} am ${am(t)}`, { text: `Ersatz für ${n}`, was: `Ersatz für ${n} finden, ${alle.map(am).join(" und ")}` });
/** Jemand fehlt : seine Schichten brauchen Ersatz, seine Fahrt einen Blick, sein Bett ist frei. */
function fehlt(k, welt, { krank = false } = {}) {
  if (!k.person || !k.von) return []; const n = txt(k.person.name), tage = einmal([...schichtTage(k), ...schichtenIn(k.person, k.von, k.bis, welt).map((x) => x.iso)]).filter((t) => t >= k.heute).sort().slice(0, TAGE);
  return [...tage.map((t) => ersatz(n, t, tage)), ...(tage.length ? [S(`${n} aus der Fahrt am ${kurzTag(tage[0])} nehmen`, `Nimm ${n} am ${am(tage[0])} aus der Fahrt`, "fahrgemeinschaft"), S(`Fahrten am ${kurzTag(tage[0])} anpassen`, `Prüfe die Fahrten nach dem Ersatz am ${am(tage[0])}`, "fahrgemeinschaft")] : []),
    S("Bett freigeben", `Storniere das Zimmer von ${n} ab ${am(k.von)}`, "unterkunft", (b) => bettPasst(b, k)), ...(krank ? [S(`${n} an die Bescheinigung erinnern`, `Erinnere ${n} an die Krankmeldung`, "verwaltung")] : [])];
}
/** Jemand kommt neu auf eine Schicht : Zusage, Bett, Fahrt. */
function kommt(k) {
  const n = k.person && txt(k.person.name); if (!n || !k.von) return [];
  return [...(k.ort ? [S(`Platz im Auto für ${n}`, `Trag ${n} am ${am(k.von)} bei der Fahrt nach ${k.ort} ein`, "fahrgemeinschaft")] : []), S(`Fahrten am ${kurzTag(k.von)} anpassen`, `Prüfe die Fahrten nach dem Ersatz am ${am(k.von)}`, "fahrgemeinschaft")];
}
/** Ein Fahrzeug fällt aus : wer es hatte, braucht ein anderes. */
function wagenWeg(k, { unfall = false } = {}) {
  const n = k.person && txt(k.person.name), t = k.von || k.heute;
  return [...(n ? [S(`Anderes Fahrzeug für ${n}`, `Gib ${n} ab ${am(t)} ein anderes Fahrzeug`, "fuhrpark")] : []), ...(k.wagen ? [S("Werkstatt-Termin", `Lege einen Werkstatt-Termin für ${k.wagen} am ${am(berlinTagPlus(k.heute, 1))} um 8 Uhr an: Schaden ansehen`, "fuhrpark")] : []), ...(unfall && k.wagen ? [S("Meldung an die Versicherung", `Bereite die Meldung an die Versicherung für ${k.wagen} vor, Panne am ${am(k.heute)}: ${k.titel}`, "fuhrpark")] : [])];
}
const AUFGABE = (k, was, an) => `Weise ${EIGEN[an]} eine Aufgabe zu: ${was}, bis ${am(berlinTagPlus(k.heute, 2))}`;
/** Der Leistungsnachweis ist da : jetzt die Rechnung. Rechnungen schreibt ihr in Lexoffice ; Wily legt die Arbeit dorthin, wo sie gemacht wird. */
const lnDa = (k) => (k.ort ? [S(`Rechnung für ${k.ort} vorbereiten`, AUFGABE(k, `Rechnung für ${k.ort} vorbereiten`, "lnb"), "lnb"), S(`Fehlende Nachweise für ${k.ort} anmahnen`, `Mahne die fehlenden Leistungsnachweise für ${k.ort} an`, "lnb")] : []);
const zeileVon = (k, re) => txt((k.zeilen.find((z) => re.test(txt(z[0]))) || [])[1]);
function neu(k) { const n = zeileVon(k, /^Name$/u) || (k.person && txt(k.person.name)); return n ? [S("Zur App einladen", `Lade ${n} zur App ein`, "verwaltung"), S("Unterweisungen zuweisen", `Weise ${n} die Pflichtunterweisungen zu`, "verwaltung"), S("Kleidung und Schutzausrüstung vorbereiten", AUFGABE(k, `Kleidung und Schutzausrüstung für ${n} bereitlegen`, "material"), "material"), S("Verträge und Nachweise einholen", AUFGABE(k, `Vertrag und Nachweise von ${n} einholen`, "verwaltung"), "verwaltung")] : []; }
function gehtGanz(k) { const n = k.person && txt(k.person.name); return n ? [S("Material zurückfordern", `Mahne die Rückgabe von ${n} an`, "material"), S("Fahrzeug zurücknehmen", `Nimm ${n} das Fahrzeug weg`, "fuhrpark"), S("Auszug eintragen", `${n} zieht am ${am(k.bis || k.heute)} aus`, "unterkunft"), S("Zugang sperren", `Sperr den Zugang von ${n}`, "verwaltung")] : []; }

/** [Karten, (sachen, welt) => nächste Schritte]. Die erste passende Zeile gilt. */
export const KETTEN = Object.freeze([
  [["krank_eintragen", "krank_gesagt", "krank_lang"], (k, w) => fehlt(k, w, { krank: true })],
  [["urlaub_entscheiden", "urlaub_vorbereiten", "urlaub_eintragen", "urlaub_kurz", "antrag_entscheiden", "schulung"], (k, w) => fehlt(k, w)],
  [["pl_raus", "po_frei", "po_reicht", "po_kann_nicht", "pl_raus_woche"], (k, w) => (k.person && k.von ? [ersatz(txt(k.person.name), k.von), ...fehlt(k, w).filter((s) => !s.satz.startsWith("Such")), S(`Fahrten am ${kurzTag(k.von)} anpassen`, `Prüfe die Fahrten nach dem Ersatz am ${am(k.von)}`, "fahrgemeinschaft")] : [])],
  [["po_ein", "po_ersatz", "pl_versetze", "po_person_tag", "ersatz"], (k) => kommt(k)],
  [["fz_kaputt", "fz_schaden"], (k) => wagenWeg(k, { unfall: true })], [["fz_werkstatt", "fz_sperren", "termin", "fz_weg"], (k) => wagenWeg(k).filter((s) => s.text !== "Werkstatt-Termin")],
  [["ln_ja", "ln_foto", "ln_erhalten"], (k) => lnDa(k)],
  [["aufnahme"], (k) => neu(k)], [["person_entfernen"], (k) => gehtGanz(k)],
  [["uk_buchen", "uk_umzug", "uk_bett"], (k) => (k.person ? [S("Adresse schicken", `Schick ${txt(k.person.name)} die Adresse der Unterkunft`, "unterkunft")] : [])],
  [["fg_neu", "fg_autos", "fg_wagen", "fz_fahrt"], (k) => (k.ort && k.von ? [S("Abfahrt mitteilen", `Sag allen Fahrern am ${am(k.von)} die Abfahrt`, "fahrgemeinschaft")] : [])],
  [["abweichung", "nk-mangel"], (k) => (k.ort ? [S("Maßnahme anlegen", AUFGABE(k, `Maßnahme zur Abweichung in ${k.ort} festlegen`, "qm"), "qm"), S("Auftraggeber informieren", `Bereite die Meldung an den Auftraggeber für ${k.ort} vor: Abweichung aufgenommen`, "qm")] : [])],
  [["projektneu"], (k) => { const p = zeileVon(k, /^(?:Projekt|Name)$/u); return p ? [S("Bedarf klären", AUFGABE(k, `Bedarf für ${txt(p)} klären`, "einsatzleiter"), "einsatzleiter")] : []; }],
  [["projektab"], (k) => { const o = zeileVon(k, /^Projekt$/u) || k.ort; return o ? [S("Material zurückholen", AUFGABE(k, `Material von ${o} zurückholen`, "material"), "material"), S("Schlussrechnung vorbereiten", AUFGABE(k, `Schlussrechnung für ${o} vorbereiten`, "lnb"), "lnb"), S("Betten und Fahrten beenden", AUFGABE(k, `Betten und Fahrten von ${o} beenden`, "unterkunft"), "unterkunft")] : []; }],
  [["mt_bestellen", "psa_bestellen"], (k) => [S("An die Lieferung erinnern", `Erinnere mich am ${am(berlinTagPlus(k.heute, 5))} um 8 Uhr an die Bestellung`)]],
]);
/** Was auf diese Karte folgen kann, noch ungeprüft. */
export function naechste(befehl, { welt = null, jetzt = new Date() } = {}) {
  const k = sachenDerKarte(befehl, { welt, jetzt }), z = KETTEN.find(([ids]) => ids.includes(k.id)); if (!z) return []; let l = []; try { l = z[1](k, welt); } catch { l = []; }
  const schon = new Set(); return l.filter((s) => s && s.satz && !schon.has(s.satz) && schon.add(s.satz));
}

/** « Text: Bitte prüfen: Trag … ein » : der Auftrag ging nur als Frage an eine andere Abteilung ; geschehen ist noch nichts, also folgt auch nichts. */
const NUR_GEFRAGT = (b) => L((b.entwurf || {}).zeilen).some((z) => Array.isArray(z) && z[0] === "Text" && /^Bitte prüfen: /u.test(txt(z[1])));
const ALLES_SELBST = /^(?:master|chefin)$/u, NICHT_DEINS = /dein(?:em)? (?:profil|bereich)/iu;
/** Geld nach draußen, Endgültiges : nie mit « Alles machen », nur mit dem eigenen Knopf. */
/** Eine Karte, die nur einen Schirm öffnet, und « Geprüft: 0 Fahrten » sind kein nächster Schritt ; der Plan trennt das Gespräch, darum nie mit « Alles machen ». */
const OEFFNET = (b) => /:vorbereitet$/u.test(txt((b.auftrag || {}).id)), PLAN = (b) => txt(b.titel) === "Im Plan ausführen", LEER = /^Geprüft: 0 /u;
const EINZELN = /nicht zurücknehmen|endgültig|lexoffice|überweis/iu;
/**
 * Die Schritte, deren Karte jetzt geht. `lies(satz)` → die gelesene Karte ({ befehl }) oder null ; so liest dieselbe Stelle wie bei einem gesagten Satz.
 * → [{ text, satz, befehl, wirkung, alle }] ; wer eine Sache nicht selbst darf, bekommt sie als Aufgabe für den, der es darf.
 */
export async function folgenLesen(befehl, { welt = null, kontext = null, jetzt = new Date(), lies, waehlen = null, max = MAX } = {}) {
  if (NUR_GEFRAGT(befehl)) return []; const l = naechste(befehl, { welt, jetzt }), aus = [], gegeben = new Set(), drole = kontext && kontext.drole, k = { heute: berlinTag(jetzt) }; if (!l.length || !drole) return [];
  const geht = (b) => !!b && !!b.auftrag && !b.blockiert && !b.antwort && L(b.auftrag.schritte).length > 0;
  for (const s of l) {
    if (aus.length >= max) break; const selbst = s.an === drole && /^Weise .+? eine Aufgabe zu: (.+)$/u.exec(s.satz); if (selbst) s.satz = `Leg mir eine Aufgabe an: ${selbst[1]}`; let satz = s.satz, text = s.text, b = null; try { b = await lies(satz); } catch { b = null; }
    if (!geht(b) && s.sonst && !(b && b.fremd)) { try { b = await lies(s.sonst); satz = s.sonst; } catch { b = null; } }
    if (((!geht(b) && (!b || b.fremd || b.antwort || NICHT_DEINS.test(JSON.stringify(b.pruefungen || "")))) || NUR_GEFRAGT(b || {})) && s.an && s.an !== drole && EIGEN[s.an] && !ALLES_SELBST.test(drole) && !/^Weise /u.test(s.satz)) { if (gegeben.has(s.an)) continue; gegeben.add(s.an); const was = s.fuer ? s.fuer.was : s.satz.replace(/:\s/gu, ", "); satz = NUR_FRAGEN.includes(drole) ? `Frag ${EIGEN[s.an].replace(/^der /u, "die ").replace(/^dem (?=Fuhr)/u, "den ").replace(/^dem /u, "das ")}: Könnt ihr das bitte übernehmen? ${was}` : AUFGABE(k, was, s.an); text = `${s.fuer ? s.fuer.text : s.text}: Aufgabe an ${EIGEN[s.an].replace(/^(?:der|dem|den|die) /u, "")}`; try { b = await lies(satz); } catch { b = null; } }
    if (!geht(b) && waehlen && b && b.blockiert && !b.fremd && !b.antwort) {   // nur noch eine Wahl offen (« Welches Fahrzeug? ») : der Knopf öffnet die Karte mit ihrer Auswahl
      let wahl = []; try { wahl = L(await waehlen(b, satz)); } catch { wahl = []; } if (wahl.length) aus.push({ text, satz, befehl: { ...b, wahl }, wirkung: `Du wählst: ${wahl.map((w) => txt(w.text)).join(", ")}`, alle: false }); continue;
    }
    if (!geht(b) || (s.wenn && b.auftrag && satz === s.satz && !s.wenn(b))) continue; const wirkung = L(b.entwurf && b.entwurf.zeilen).filter((z) => Array.isArray(z) && z[1]).slice(0, 3).map((z) => `${z[0]}: ${z[1]}`).join(", ") || L(b.auftrag.vorschau)[0] || "";
    const Z = (n) => txt((L(b.entwurf && b.entwurf.zeilen).find((z) => txt(z[0]) === n) || [])[1]), kern = Z("Ersatz") ? `${Z("Ersatz")}: ${Z("Schicht")}` : Z("Neu") && Z("Bisher") ? `${Z("Neu")} statt ${Z("Bisher")}` : wirkung;
    if (OEFFNET(b) || LEER.test(wirkung)) continue; aus.push({ text, satz, befehl: b, wirkung: PLAN(b) ? "öffnet den Plan mit den Besten" : kern, plan: PLAN(b), alle: !PLAN(b) && !EINZELN.test(JSON.stringify([b.auftrag.vorschau, b.pruefungen])) });
  }
  return aus;
}
