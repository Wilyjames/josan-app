// ============================================================
//  C2-EINSTELLEN 8 (23.12.2026) — « EINSTELLUNGEN: WAS FEHLT » : chaque réglage vide ou loin du standard, son effet, et le geste.
//  Clé `einstellungen:was_fehlt_1223` (fiche docs/schalter/einstellungen-was-fehlt-1223.md), AUS : le bloc n'existe pas, rien n'est lu.
//  Une source illisible se dit (« nicht gelesen »), jamais « fehlt ».  PUR : ni réseau, ni React.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { STANDARDWERTE, STANDARD_WORT, standardAn } from "./katalog.js";

export const WAS_FEHLT_SCHALTER = "einstellungen:was_fehlt_1223";
export function wasFehltAn() { try { return schalterAn(WAS_FEHLT_SCHALTER) === true; } catch { return false; } }

export const BETT_STANDARD = Object.freeze({ km: 400, minuten: 180 });   // ENTSCHIEDEN-C2-1223 : 400 km oder 180 min
const liste = (x) => (Array.isArray(x) ? x : []);
const plus = (x) => x != null && x !== "" && Number(x) > 0;
const leer = (x) => !String(x ?? "").trim();
export const zahlText = (x) => Number(x).toLocaleString("de-DE", { maximumFractionDigits: 2 });
const euro = (x) => `${Number(x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
export const wertText = (d, w) => (d.einheit === "€" ? euro(w) : `${zahlText(w)} ${d.einheit}`);

/** Qui saisit la donnée (le profil qui en a le droit d'écrire ; banc : les droits de production). */
export const WER = Object.freeze({ chefTel: "chefin", bett: "unterkunft", betten: "unterkunft", matPreis: "material", matMindest: "material", mat: "material", fz: "fuhrpark", fzVerbrauch: "fuhrpark", tuev: "fuhrpark",
  liter: "kraftstoff", fuelBudget: "kraftstoff", pj: "projektmanager", pjPreis: "projektmanager", pjBudget: "projektmanager", posten: "projektmanager", adressen: "verwaltung", startpunkt: "verwaltung",
  vertrag: "lohn", nachweise: "verwaltung", mail: "chefin", mailAbsender: "chefin", ziele: "chefin" });

/** Une saisie de téléphone : au moins six chiffres, rien d'autre que chiffres, espaces, + ( ) / - ; sinon null. */
export const telefonLesen = (t) => { const s = String(t ?? "").trim(); return /^[+\d][\d\s()/-]*$/.test(s) && s.replace(/\D/g, "").length >= 6 ? s : null; };

/**
 * q : { sd, standard (état de useStandardwerte ou null), regeln, material, fuhrpark, projekte, mail, ziele, orte, betten, vertrag, nachweise, posten } — null = non lu,
 *   undefined = en cours ; les quatre derniers viennent de fehlZaehlen.js.
 * → [{ key, name, stand: "fehlt"|"abweichung"|"standard"|"ok"|"ungelesen", jetzt, wirkung, wer (profil), namen (à remplir), standard?, gesten: [{ art, … }] }]
 * art : "standardwert" (Eingabe, zurück) · "telefon" · "bett" · "ziel" (ouvre l'écran qui règle ; « #adressen » = une section de cette page).
 */
export function wasFehlt(q = {}) {
  const out = [], sd = q.sd || {}, hin = (view, text) => ({ art: "ziel", view, text });
  const dazu = (key, name, stand, jetzt, wirkung, gesten = [], standard = null, quelle = null, namen = []) => out.push({ key, name, stand, jetzt, wirkung, wer: WER[key] || "chefin", namen, standard, quelle, gesten });
  const mitQuelle = (roh, key, name, wirkung, view, text, fn) => {
    if (roh === undefined) return;   // la lecture court encore : la ligne vient ensuite
    if (roh === null) dazu(key, name, "ungelesen", "nicht gelesen", wirkung, [hin(view, text)]); else fn(roh);
  };
  // S2 24.12. : `sd: null` = Stammdaten non lues ; leurs lignes disent « nicht gelesen », jamais « 6 von 6 ohne Adresse »
  const ausStamm = (key, name, wirkung, view, text, fn) => (q.sd === null ? dazu(key, name, "ungelesen", "nicht gelesen", wirkung, [hin(view, text)]) : fn());
  const viele = (n, von, was) => `${n} von ${von} ${was}`;

  const tel = !leer(sd.chefTel), telWozu = "Ohne Nummer fehlt bei den Mitarbeitern der Knopf „Geschäftsführung anrufen“, und die Berichte öffnen WhatsApp ohne Empfänger.";
  if (q.sd === null) dazu("chefTel", "Telefon der Geschäftsführung", "ungelesen", "nicht gelesen", telWozu);
  else dazu("chefTel", "Telefon der Geschäftsführung", tel ? "ok" : "fehlt", tel ? "eingetragen" : "leer", telWozu, tel ? [] : [{ art: "telefon" }]);

  mitQuelle(q.regeln, "bett", "Unterkunft: ab welcher Strecke", "Liegt die Schwelle zu hoch, schlägt die App nie ein Bett vor.", "unterkunft", "Unterkunft öffnen", (r) => {
    const km = Number(r.kandidatAbKm), min = Number(r.kandidatAbMinuten), und = r.kandidatVerknuepfung === "und", S = BETT_STANDARD;
    const gut = km === S.km && min === S.minuten && !und;
    dazu("bett", "Unterkunft: ab welcher Strecke", gut ? "ok" : "abweichung", `${zahlText(km)} km ${und ? "und" : "oder"} ${zahlText(min)} Minuten`,
      "Liegt die Schwelle zu hoch, schlägt die App nie ein Bett vor. Liegt sie zu tief, prüft sie auch kurze Wege.", gut ? [] : [{ art: "bett" }], `${S.km} km oder ${S.minuten} Minuten`);
  });

  const satz = q.standard ? q.standard.satz : null, rechnet = standardAn() && satz;
  for (const d of STANDARDWERTE) {
    const x = satz && satz[d.key];
    dazu(`sw:${d.key}`, d.name, x && x.eigen ? "ok" : rechnet ? "standard" : "fehlt",
      x && x.eigen ? `${wertText(d, x.wert)}, von der Leitung festgelegt` : rechnet ? `${wertText(d, d.wert)} (${STANDARD_WORT})` : "leer",
      `${d.wirkung}.${rechnet ? "" : " Die App rechnet noch nicht mit Standardwerten."}`, rechnet ? [{ art: "standardwert", wert: d.key, eigen: !!(x && x.eigen) }] : [], rechnet && !(x && x.eigen) ? null : wertText(d, d.wert), rechnet && !(x && x.eigen) ? d.quelle : null);
  }

  const nenne = (x) => (typeof x === "string" ? x : x.name || x.kennzeichen || "ohne Namen");
  const stand = (key, name, z, was, wirkung, view, text, std) => {   // z : { n, von, namen }
    if (z.von) dazu(key, name, !z.n ? "ok" : std && standardAn() ? "standard" : "fehlt", z.n ? viele(z.n, z.von, was) : "vollständig", wirkung, z.n ? [hin(view, text)] : [], std || null, null, z.namen);
  };
  const zaehlen = (key, name, l, fehltBei, ...rest) => { const f = l.filter(fehltBei); stand(key, name, { n: f.length, von: l.length, namen: f.map(nenne) }, ...rest); };

  mitQuelle(q.betten, "betten", "Betten in den Unterkünften", "Ohne Betten kann die App niemanden unterbringen und keine Übernachtung vorschlagen.", "unterkunft", "Unterkunft öffnen", (b) => {
    const gut = b.betten > 0 && !b.namen.length;
    dazu("betten", "Betten in den Unterkünften", gut ? "ok" : "fehlt", !b.von ? "keine Unterkunft angelegt" : b.namen.length ? viele(b.namen.length, b.von, "Unterkünften ohne Betten") : `${zahlText(b.betten)} Betten`,
      "Ohne Betten kann die App niemanden unterbringen und keine Übernachtung vorschlagen.", gut ? [] : [hin("unterkunft", "Unterkunft öffnen")], null, null, b.namen);
  });
  mitQuelle(q.vertrag, "vertrag", "Vertragsstunden der Mitarbeiter", "Ohne Vertragsstunden weiß der Wochenplan nicht, ob jemand zu viel oder zu wenig arbeitet.", "loehne", "Vertragsstunden eintragen", (v) =>
    stand("vertrag", "Vertragsstunden der Mitarbeiter", v, "Mitarbeitern ohne Vertragsstunden", "Ohne Vertragsstunden weiß der Wochenplan nicht, ob jemand zu viel oder zu wenig arbeitet.", "loehne", "Vertragsstunden eintragen"));
  mitQuelle(q.nachweise, "nachweise", "Abgelaufene Nachweise", "Mit einem abgelaufenen Nachweis darf die Person die Funktion nicht übernehmen, und der Plan verliert sie.", "dokumente", "Dokumente öffnen", (v) =>
    stand("nachweise", "Abgelaufene Nachweise", v, "Mitarbeitern mit abgelaufenem Nachweis", "Mit einem abgelaufenen Nachweis darf die Person die Funktion nicht übernehmen, und der Plan verliert sie.", "dokumente", "Dokumente öffnen"));
  mitQuelle(q.material, "mat", "Material", "Lager und Materialkosten", "material", "Material öffnen", (m) => {
    const inv = liste(m.inventar).filter((a) => a && !a.geloescht);
    zaehlen("matPreis", "Preise im Lager", inv, (a) => !plus(a.preis), "ohne Preis", "Der Wert des Lagers und die Materialkosten einer Baustelle sind nur geschätzt.", "material", "Material öffnen", "Richtpreis der App oder der Standardwert oben");
    zaehlen("matMindest", "Mindestbestand im Lager", inv, (a) => leer(a.mindest), "ohne Mindestbestand", "Ohne eigenen Wert kommt der Hinweis „Nachbestellen“ erst beim Standardwert.", "material", "Material öffnen", "der Standardwert oben");
  });
  mitQuelle(q.fuhrpark, "fz", "Verbrauch der Fahrzeuge", "Tankgeld und Kosten je Fahrzeug", "fzliste", "Fahrzeugliste öffnen", (f) => {
    const fz = liste(f.fahrzeuge).filter((x) => x && !x.geloescht), n = fz.filter((x) => !plus(x.verbrauch)).length;
    if (fz.length) dazu("fzVerbrauch", "Verbrauch der Fahrzeuge", n ? "standard" : "ok", n ? viele(n, fz.length, "ohne eigenen Verbrauch") : "vollständig",
      "Ohne eigenen Wert rechnet die App für jedes Auto und jeden Bus gleich.", n ? [hin("fzliste", "Fahrzeugliste öffnen")] : [], "8 l für ein Auto, 12 l für einen Bus, je 100 km", null, fz.filter((x) => !plus(x.verbrauch)).map(nenne));
    zaehlen("tuev", "TÜV-Termine der Fahrzeuge", fz, (x) => leer(x.tuevBis), "ohne TÜV-Termin", "Ohne Datum warnt die App nicht vor dem Ablauf und sperrt das Fahrzeug nicht.", "fzliste", "Fahrzeugliste öffnen");
  });
  ausStamm("liter", "Preis je Liter Kraftstoff", "Das Tankgeld lässt sich nicht berechnen.", "fuel", "Kraftstoff öffnen", () => {
    if (!plus(sd.preis)) dazu("liter", "Preis je Liter Kraftstoff", "fehlt", "leer", "Das Tankgeld lässt sich nicht berechnen.", [hin("fuel", "Kraftstoff öffnen")]);
  });
  const bud = plus(sd.fuelBudget);
  ausStamm("fuelBudget", "Monatsbudget für Kraftstoff", "Ohne Budget zeigt die App nicht, ob ein Monat zu teuer wird.", "fuel", "Kraftstoff öffnen", () => dazu("fuelBudget", "Monatsbudget für Kraftstoff", bud ? "ok" : standardAn() ? "standard" : "fehlt", bud ? euro(sd.fuelBudget) : "leer", "Ohne Budget zeigt die App nicht, ob ein Monat zu teuer wird.",
    bud ? [] : [hin("fuel", "Kraftstoff öffnen")], "Durchschnitt der letzten drei Monate, plus 10 %"));
  mitQuelle(q.projekte, "pj", "Preise in den Projekten", "Budget der Projekte", "projekte", "Projekte öffnen", (p) => {
    const l = liste(p).filter((x) => x && !x.geloescht);
    zaehlen("pjPreis", "Projekte ohne Preise", l, (x) => !Object.values(x.preise || {}).some(plus), "ohne Preis", "Das verbrauchte Budget ist nicht messbar.", "projekte", "Projekte öffnen");
    zaehlen("pjBudget", "Projekte ohne Budget", l, (x) => !plus((x.budget || {}).gesamt) && !liste(x.lose).length, "ohne Budget und ohne LV", "Die App warnt nicht, wenn das Geld knapp wird.", "projekte", "Projekte öffnen");
  });
  mitQuelle(q.posten, "posten", "Preise je Funktion", "Kosten und Erlös dieser Schichten sind nicht messbar.", "projekte", "Projekte öffnen", (v) =>
    stand("posten", "Preise je Funktion", v, "Schichten ab diesem Monat ohne Preis", "Kosten und Erlös dieser Schichten sind nicht messbar.", "projekte", "Projekte öffnen", "Durchschnitt der Preise im selben Projekt"));
  const adrWozu = "Ohne Adresse kennt die App die Strecke nicht: keine Fahrtkosten, keine Prüfung der Unterkunft.", startWozu = "Ohne Startpunkt kennt die App den Weg zur Baustelle nicht.";
  if (q.orte) ausStamm("adressen", "Adressen der Baustellen", adrWozu, "#adressen", "Zu den Adressen", () => {
    const adr = sd.baustellenAdr || {};
    zaehlen("adressen", "Adressen der Baustellen", liste(q.orte), (o) => leer(baustellenAdresse(adr, o)), "ohne Adresse", adrWozu, "#adressen", "Zu den Adressen");
  });
  ausStamm("startpunkt", "Startpunkt der Mitarbeiter", startWozu, "#mitarbeiter", "Zu den Mitarbeitern", () => zaehlen("startpunkt", "Startpunkt der Mitarbeiter", liste(sd.mitarbeiter).filter((m) => m && !m.archiviert && !m.austritt && !m.geloescht), (m) => leer(m.start), "ohne Startpunkt", startWozu, "#mitarbeiter", "Zu den Mitarbeitern"));
  mitQuelle(q.mail, "mail", "LN-Versand per Mail", "Versand der Leistungsnachweise", "projekte", "Projekte öffnen", (m) => {
    const gut = liste(m.absender).filter((a) => a && a.aktiv !== false && a.testmail_status === "ok");
    dazu("mailAbsender", "Absender für Leistungsnachweise", gut.length > 1 ? "ok" : "fehlt", gut.length === 1 ? "nur eine geprüfte Adresse" : gut.length ? `${gut.length} geprüfte Adressen` : "keine geprüfte Adresse",
      "Mit nur einer Adresse geht nichts hinaus, wenn diese Person fehlt.", gut.length > 1 ? [] : [hin("projekte", "Projekte öffnen")]);
  });
  mitQuelle(q.ziele, "ziele", "Ziele der Profile", "Ampel im Zwilling", "zwilling_regler", "Regler öffnen", (z) => {
    const n = liste(z).filter((x) => x && x.aktiv !== false).length;
    dazu("ziele", "Ziele der Profile", n ? "ok" : "fehlt", n ? `${n} Ziele gesetzt` : "kein Ziel gesetzt", "Ohne Ziel misst die App, kann aber nicht sagen, ob es reicht.", n ? [] : [hin("zwilling_regler", "Regler öffnen")]);
  });
  return out;
}

const RANG = { fehlt: 0, abweichung: 1, ungelesen: 2, standard: 3, ok: 4 };
export const STAND_WORT = Object.freeze({ fehlt: "Fehlt", abweichung: "Weicht vom Standard ab", ungelesen: "Nicht gelesen", standard: STANDARD_WORT, ok: "In Ordnung" });
/** L'ordre de lecture : ce qui bloque d'abord. Et le compte par état. */
export function ordnen(zeilen) {
  const z = [...liste(zeilen)].sort((a, b) => RANG[a.stand] - RANG[b.stand]);
  return { offen: z.filter((x) => x.stand !== "ok"), gut: z.filter((x) => x.stand === "ok"), n: (s) => z.filter((x) => x.stand === s).length };
}
