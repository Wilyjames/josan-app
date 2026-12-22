// C2-PS-INNEN-W1 · 22.12.2026 — DOMAINE « Berichte » avec LN-Management (contrat CONTRAT-INNEN-1222). Pur, voir _w1.js.
// Le trajet d'une heure travaillée vers sa preuve : pas rendue → chez le LN-Management → renvoyée → acceptée. Une preuve en retard des
// semaines passées reste sur le trajet (« Frühere Wochen »), une ligne par Baustelle et semaine, comme la Baustellenbox de l'écran LN.
// Les Tagesberichte du bureau ont leur propre place ; ni leur contenu ni l'adresse d'une personne ne sort.
import { kontext, schichtenLesen, lnObjekt, lnFaellig, lnVerantwortlich, nichtGelesenVon, modellBauen, verweigertModell, geste, gesteSatz, nurEchte, summe, rund, std, zahlWort, datum, isoTag, inKw, istObj, txt, liste, NG, nachDringlichkeit, LN_TEXT, heutiges } from "./_w1.js";
import { lesenInnenBerichte } from "../../berichte.js";

export const DOMAENE = "berichte";
export const FRAGE = "Ist jede gearbeitete Stunde belegt?";
export const QUELLEN_LN = Object.freeze(["weeks", "lnStaende", "lnDigital", "bestaetigungen", "durchfuehrung", "baustellen", "mitarbeiter"]);
export const QUELLEN_TB = Object.freeze(["tbStand"]);
const LN_RAEUME = ["kommt", "frueher", "offen", "pruefung", "korrektur", "fertig"], TB_RAEUME = ["tagesberichte", "fertig"], FOLGE = ["kommt", "frueher", "tagesberichte", "offen", "pruefung", "korrektur", "fertig"];
const STUFE = { fehlt: "offen", abgeleitet: "offen", eingereicht: "pruefung", abgelehnt: "korrektur", akzeptiert: "fertig", unterschrieben: "fertig" };

/** Les preuves encore ouvertes des semaines passées, par Baustelle et semaine. `S` = les Schichten de toutes les semaines lues. */
export function alteKisten(K, S) {
  const kisten = new Map();
  for (const s of S) if (s.montag < K.g.von && lnFaellig(s) && /^(fehlt|abgelehnt|abgeleitet|eingereicht)$/.test(s.ln.st || "")) { const k = `${s.montag}|${s.bi}|${s.baustelle}`; if (!kisten.has(k)) kisten.set(k, []); kisten.get(k).push(s); }
  return { objekte: [...kisten.values()].map((l) => alteKiste(K, l)), tage: [...kisten.values()].reduce((n, l) => n + l.length, 0) };
}
/** Les preuves ouvertes d'une Baustelle dans UNE semaine passée, réunies. */
function alteKiste(K, l) {
  const s0 = l[0], je = (st) => l.filter((s) => s.ln.st === st), zahlen = ["fehlt", "abgelehnt", "abgeleitet", "eingereicht"].map((st) => [st, je(st).length]).filter(([, n]) => n);
  const stunden = summe(l.map((s) => (s.je == null ? null : rund(s.je * s.personen.length)))), kw = `KW ${Number(s0.kw.slice(-2))}`;
  const nurPruefen = je("eingereicht").length === l.length, ab = je("abgelehnt").length > 0;
  const wer = nurPruefen ? "LN-Management" : lnVerantwortlich(l.find((s) => s.ln.st !== "eingereicht") || s0);
  const zu = (id, name, bereich) => geste(K, id, name, { view: "ln", montag: s0.montag, bereich });
  const gesten = nurEchte([je("fehlt").length ? zu("ln_anfordern", "Leistungsnachweis anfordern", "ln_anforderung") : null, ab ? zu("ln_nachfassen", "Korrektur nachfassen", "ln_anforderung") : null, je("eingereicht").length ? zu("ln_pruefen", "Leistungsnachweis prüfen", "ln") : null, je("abgeleitet").length ? zu("ln_unterschrift", "Unterschrift einholen", "ln_anforderung") : null]);
  const motive = [...new Set(l.map((s) => txt(s.ln.motiv)).filter(Boolean))];
  const text = zahlen.map(([st, n]) => `${zahlWort(n, "Tag", "Tage")} ${LN_TEXT[st]}`).join(", ");
  return { id: `ln-woche:${s0.montag}:${s0.bi}:${s0.bauId || s0.baustelle}`, art: "beleg", name: s0.baustelle, titel: `Leistungsnachweise ${s0.baustelle}, ${kw}`, kurz: `Nachweise ${kw} · ${zahlWort(l.length, "Tag", "Tage")}`, stufe: ab ? "korrektur" : "frueher", zustand: ab ? "blockiert" : "offen", grund: `${text}${motive.length ? `: ${motive.join(", ")}` : ""}.`, verantwortlich: wer, frist: null, stunden,
    links: nurEchte([s0.bauId && `baustelle:${s0.bauId}`]), bedingungen: l.map((s) => ({ id: s.id, name: `${datum(s.datum)}: ${LN_TEXT[s.ln.st]}${s.ln.motiv ? `, Grund: ${s.ln.motiv}` : ""}`, zustand: s.ln.st === "abgelehnt" ? "blockiert" : "offen" })), gesten,
    fuenf: { geplant: `Nachweise für ${zahlWort(l.length, "Tag", "Tage")} der ${kw}${stunden != null ? `, ${std(stunden)} ohne die Pause` : ""}.`, getan: `${text}.`, beweise: je("eingereicht").length ? "Eingereichte Dateien liegen vor." : "Kein gültiger Nachweis.", fehlt: nurPruefen ? "Die Prüfung." : ab ? `Erwartet: ein korrigierter Nachweis${motive.length ? `. Grund der Ablehnung: ${motive.join(", ")}` : ". Der Grund wurde nicht eingetragen"}.` : "Gültige Nachweise.", geste: gesteSatz(gesten) } };
}

function tagesberichte(K, nameVon) {
  return K.q.tbStand.personen.filter((p) => istObj(p) && txt(p.profil_id) && K.sieht(p.profil_id)).map((p, i) => {
    const offen = liste(p.offen).map(isoTag).filter((d) => d && inKw(d, K.g)).sort(), frueher = liste(p.offen).map(isoTag).filter((d) => d && d < K.g.von).length, n = offen.length;
    const ist = typeof p.erfasst === "number" ? p.erfasst : null, soll = typeof p.soll === "number" ? p.soll : null;
    const zustand = n || frueher ? "offen" : "ok", name = nameVon(txt(p.profil_id)) || `Konto ${i + 1}`;
    const gesten = nurEchte([zustand === "offen" ? geste(K, "erinnern", "An den Tagesbericht erinnern", { view: "berichte" }) : null]);
    const zahl = ist != null && soll != null ? `${ist} von ${soll} Tagen eingetragen` : `Zahl der Tage: ${NG}`;
    return { id: `tagesbericht:${txt(p.profil_id)}`, art: "dokument", name, titel: `Tagesberichte ${name}`, kurz: n + frueher ? `${zahlWort(n + frueher, "Tag", "Tage")} offen` : "vollständig", stufe: zustand === "ok" ? "fertig" : "tagesberichte", zustand, grund: n ? `Offen am ${offen.map(datum).join(", ")}.` : frueher ? `${zahlWort(frueher, "Tag", "Tage")} aus früheren Wochen offen.` : null, verantwortlich: zustand === "offen" ? name : null, frist: null, stunden: null, links: [],
      bedingungen: [{ id: "woche", name: n ? `Diese Woche: ${zahlWort(n, "Tag", "Tage")} offen` : "Diese Woche: vollständig", zustand: n ? "offen" : "ok" }, { id: "frueher", name: frueher ? `Frühere Wochen: ${zahlWort(frueher, "Tag", "Tage")} offen` : "Frühere Wochen: nichts offen", zustand: frueher ? "offen" : "ok" }], gesten,
      fuenf: { geplant: soll != null ? `${zahlWort(soll, "Bericht", "Berichte")} in den letzten Wochen.` : `Soll: ${NG}.`, getan: `${zahl}.`, beweise: isoTag(p.letzter_tag) ? `Letzter Bericht vom ${datum(p.letzter_tag)}.` : "Noch kein Bericht.", fehlt: n || frueher ? `${zahlWort(n + frueher, "Tag", "Tage")}.` : "Nichts.", geste: gesteSatz(gesten) } };
  }).sort((a, b) => a.name.localeCompare(b.name, "de", { numeric: true }));   // l'alphabet, jamais un classement par retard
}

export function modell(opt = {}) {
  const K = kontext(opt), lnRecht = K.sichten.includes("ln"), tbRecht = K.sichten.includes("berichte");
  if (!lnRecht && !tbRecht) return verweigertModell(FRAGE);
  const nur = [...(lnRecht ? LN_RAEUME : []), ...(tbRecht ? TB_RAEUME : [])];
  const nichtGelesen = nichtGelesenVon(K.q, [...(lnRecht ? QUELLEN_LN : []), ...(tbRecht ? QUELLEN_TB : [])]);
  if (!K.g) nichtGelesen.push({ id: "kw", name: "Kalenderwoche" });
  const bau = { plan: "berichte", nur, alt: heutiges(lesenInnenBerichte, opt) }, objekte = [];
  const S = lnRecht && K.g ? schichtenLesen(K, () => true) : null;
  let woche = [], alt = 0;
  if (S) {
    woche = S.filter((s) => s.kw === K.g.kw && lnFaellig(s));
    for (const s of woche) {
      objekte.push(lnObjekt(K, s, s.ln.st ? STUFE[s.ln.st] : "offen"));
    }
    // les autres Schichten de la semaine : leur Nachweis n'est pas encore dû, ou il n'en faut pas ; on le dit, on ne le compte pas
    for (const s of S) if (s.kw === K.g.kw && !lnFaellig(s)) objekte.push(lnObjekt(K, s, s.vorbei || s.storniert || s.ausfall ? "fertig" : "kommt"));
    const frueher = alteKisten(K, S); objekte.push(...frueher.objekte); alt = frueher.tage;
    objekte.sort((a, b) => FOLGE.indexOf(a.stufe) - FOLGE.indexOf(b.stufe) || nachDringlichkeit(a, b));
  }
  let tb = [];
  if (tbRecht && K.g && istObj(K.q.tbStand) && Array.isArray(K.q.tbStand.personen)) {
    const zu = new Map(liste(K.q.kontoMa).filter(istObj).map((x) => [txt(x.konto), txt(x.ma)])), stamm = new Set(liste(K.q.mitarbeiter).filter(istObj).map((m) => txt(m.id)));
    tb = tagesberichte(K, (konto) => { const ma = zu.get(konto); return ma && stamm.has(ma) ? K.anzeige(ma) : null; });
    objekte.push(...tb);
  }
  const gut = woche.filter((s) => STUFE[s.ln.st] === "fertig").length, blind = woche.filter((s) => !s.ln.st).length, fehlend = summe(woche.filter((s) => s.ln.st && STUFE[s.ln.st] !== "fertig").map((s) => (s.je == null ? null : rund(s.je * s.personen.length))));
  const saetze = [];
  if (S && woche.length) saetze.push(blind === woche.length ? `Leistungsnachweise: ${NG}` : `${gut} von ${woche.length} Schichten dieser Woche belegt${fehlend ? `, ${std(fehlend)} noch ohne gültigen Nachweis` : ""}`);
  if (alt) saetze.push(`${zahlWort(alt, "Tag", "Tage")} aus früheren Wochen offen`);
  if (tb.length) saetze.push(`Tagesberichte: ${tb.filter((o) => o.zustand === "ok").length} von ${tb.length} Personen vollständig`);
  return modellBauen({ frage: FRAGE, ...bau, kw: K.g ? K.g.kw : null, objekte, nichtGelesen, antwort: saetze.length ? `${saetze.join(". ")}.` : null,
    leer: objekte.length ? null : lnRecht && !S ? `Wochenplan: ${NG}.` : tbRecht && !lnRecht && !K.q.tbStand ? `Tagesberichte: ${NG}.` : `In der ${K.kwText} ist noch kein Nachweis fällig.` });
}
export default modell;
