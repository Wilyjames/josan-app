// JOSAN · Fragen des Katalogs : MATERIAL (mat-f1 … mat-f9). Les calculs sont ceux du module (materialVerlauf, materialEngpass, artikelStand, traegerAnteile, materialRueckgabeQuelle, offeneMeldungen).
import { materialVerlauf, materialEngpass, artikelStand, traegerAnteile, keinMaterialAusgang } from "../../../../../modules/material/logic.js";
import { mengeMitEinheit } from "../../../../../modules/material/lagerBedarf.js";
import { materialBefund } from "../../../../../modules/zwillingRegler/verhalten/materialZwilling.js";
import { offeneMeldungen } from "../../../../../modules/material/nichterhalten.js";
import { flach } from "../erkennen.js"; import { MEHR_MATERIAL, gesagt } from "./mehrMaterial.js"; import { artikelDer, zusammen } from "./dinge1224.js"; import { zahlWort as zahlAus } from "../../../namen1224.js";
const zahlImSatz = (t) => txt(t).split(/[^\p{L}\d]+/u).map((w) => (/^\d+$/.test(w) ? +w : zahlAus(w) || 0)).find((n) => n > 1) || 0;
import { materialRueckgabeQuelle } from "../../../../vorschau/material.js";
import { gleicherName } from "../../../../format.js"; import { fragtReichtBis } from "../../../reichtBis1226.js"; import { reichtAntwort } from "./materialReicht1226.js";
import { satz, zahlWort, zeitraum, wochenIn, inZeit, istOrt, istPerson, datum, tagWort, tagVon, txt, liste, lebt, einmal, rueckfrage, nichtGelesen, aktive, ding, spitze, zahl } from "../werkzeug.js";

const MAT = { view: "material" }, VER = { view: "matverfolgung" };
const gleich = (a, b) => !!txt(a) && txt(a).toLowerCase() === txt(b).toLowerCase();
const artName = (a) => txt(a.name || a.bezeichnung) || "Artikel ohne Namen";
const inventar = (x) => x.q.material.inventar.filter(lebt);
const ORT = (x) => (x.f.baustelle ? ` für ${x.f.baustelle}` : "");
const stueck = (menge, einheit) => (Number(String(menge).replace(",", ".")) > 0 ? mengeMitEinheit(menge, einheit || "Stück") : "Menge offen");
/** « <Artikel>|<Ort> » der Rückgabe → « draussen:<Artikel>:<Ort> », wie auf der Lage (components/loesen/dingVon.js). */
const draussenDing = (r) => { const a = txt(r.id).split("|")[0]; return ding(a && `draussen:${a}:${r.baustelle || "Ohne Baustelle"}`, r.name); };
const istArtikel = (x, name) => !x.f.artikel || gleich(name, x.f.artikel);
/** Les lignes de matériel du plan, sans les jours où personne n'est sur place. */
const planZeilen = (x, weeks) => materialVerlauf(weeks, x.q.material).filter((r) => r.dateIso && !keinMaterialAusgang(r.dayStatus));
/** Qui tient quoi : le même rejeu des mouvements que l'écran, article par Baustelle. */
function halter(x, artikel) {
  const B = x.q.material.bewegungen;
  return artikel.flatMap((a) => Object.entries(artikelStand(a, B).jeBaustelle || {}).filter(([, m]) => m > 0).flatMap(([baustelle, menge]) => {
    const { anteile, rest } = traegerAnteile(B, { artikelId: a.id, baustelle, menge }), wo = baustelle === "—" ? "" : baustelle;
    return [...anteile.map((t) => ({ name: txt(t.name), menge: t.menge, a, wo })), ...(rest > 0 ? [{ name: "", menge: rest, a, wo }] : [])];
  }));
}
const einheitVon = (x, e) => txt((inventar(x).find((a) => (txt(e.artikelId) ? a.id === e.artikelId : gleich(artName(a), e.artikel))) || {}).einheit);
const nr = (l) => l.sort((a, b) => a.dateIso.localeCompare(b.dateIso));

export const MATERIAL = {
  "mat-f7": {   // le compte de l'écran Material : la même fonction (materialZwilling.js#materialBefund), « jetzt » seulement
    titel: "Mindestbestand", quelle: "Lager (Bestand und Mindestbestand)", ansicht: "material", braucht: ["material"],
    leser(x) {
      const B = x.q.material.bewegungen, inv = inventar(x).filter((a) => istArtikel(x, artName(a))).map((a) => ({ ...a, name: artName(a), verfuegbar: artikelStand(a, B).imLager })), mit = inv.filter((a) => a.mindest != null && a.mindest !== "").length;
      if (!mit) return satz("Im Lager ist für keinen Artikel ein Mindestbestand eingetragen. Ob etwas knapp ist, lässt sich so nicht sagen.", [], { ziel: MAT });
      const je = new Map(inv.map((a) => [a.name, +a.mindest > 0 ? a.verfuegbar / a.mindest : 1])), anteil = (z) => je.get(z.wer) ?? 1;   // le plus vide d'abord
      const l = materialBefund({ inventar: inv, bewegungen: B, heute: x.heute }).zeilen.filter((z) => z.tag === "jetzt").sort((a, b) => anteil(a) - anteil(b)), wo = `Heute im ganzen Lager: ${l.length ? zahlWort(l.length, "Artikel liegt", "Artikel liegen") : "Kein Artikel liegt"} unter dem Mindestbestand`;
      return satz(`${wo}.`, l.map((z) => ({ text: `${z.wer}: ${z.was}, ${z.grund}`, ziel: MAT, ...ding(txt(z.key) && `artikel:${txt(z.key)}`, z.wer) })), { ziel: MAT, grenze: `Geprüft: ${zahlWort(mit, "Artikel", "Artikel")} mit eingetragenem Mindestbestand.` });
    },
  },
  "mat-f1": {
    titel: "Material-Ausgang", quelle: "Wochenplan (Material je Schicht) und Lager (Ausgaben)", braucht: ["plan", "material"],
    leser(x) {
      const z = zeitraum(x.f, "tag"), ganz = z.von !== z.bis;
      const plan = nr(planZeilen(x, wochenIn(x, z)).filter((r) => inZeit(r.dateIso, z) && istOrt(x, r.baustelle) && istArtikel(x, r.name)));
      const inv = new Map(inventar(x).map((a) => [a.id, a]));
      const raus = x.q.material.bewegungen.filter((b) => lebt(b) && b.typ === "ausgabe" && !b.storniert && !b.fehlgeschlagen && !txt(b.quelle).startsWith("transfer") && inZeit(tagVon(b.ts), z) && istOrt(x, b.baustelle) && (!x.f.artikel || istArtikel(x, inv.has(b.artikelId) ? artName(inv.get(b.artikelId)) : "")));
      if (!plan.length && !raus.length && !wochenIn(x, z).length) return satz(`${z.wort}${ORT(x)}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: MAT });
      if (!plan.length && !raus.length) return satz(`${z.wort}${ORT(x)}: ${z.bis < x.heute ? "Es ist kein Material hinausgegangen" : "Es geht kein Material hinaus"}.`, [], { ziel: MAT });
      return satz(`${z.wort}${ORT(x)}: ${plan.length ? `${zahlWort(plan.length, "Position ist", "Positionen sind")} geplant` : "Im Plan steht kein Material"}, ${raus.length ? `${zahlWort(raus.length, "Ausgabe ist", "Ausgaben sind")} gebucht` : "noch keine Ausgabe gebucht"}.`, [
        ...plan.map((r) => ({ text: `Geplant: ${r.name}, ${stueck(r.menge, r.einheit)}, ${r.baustelle}${ganz ? `, ${tagWort(r.dateIso)}` : ""} (${r.status})`, ziel: MAT })),
        ...raus.map((b) => ({ text: `Ausgegeben: ${inv.has(b.artikelId) ? artName(inv.get(b.artikelId)) : "Artikel nicht mehr im Bestand"}, ${stueck(b.menge, inv.has(b.artikelId) ? inv.get(b.artikelId).einheit : "")}${txt(b.empfaenger) ? ` an ${txt(b.empfaenger)}` : ""}${txt(b.baustelle) ? `, ${txt(b.baustelle)}` : ""}${ganz ? `, ${datum(tagVon(b.ts))}` : ""}`, ziel: VER })),
      ], { ziel: MAT });
    },
  },
  "mat-f2": {
    titel: "Überfällige Rückgaben", quelle: "Lager (Ausgaben ohne Rückgabe) und Wochenplan (Ende der Baustelle)", braucht: ["plan", "material"],
    leser(x) {
      const m = x.q.material, l = materialRueckgabeQuelle({ inventar: m.inventar, bewegungen: m.bewegungen, weeks: x.weeks, rueckgaben: m.rueckgaben, jetzt: x.jetzt }).filter((r) => (x.f.baustelle ? istOrt(x, r.baustelle) : true) && istArtikel(x, r.name));
      const wer = (r) => { const [aid, ort] = txt(r.id).split("|"), a = liste(m.inventar).find((e) => txt(e.id) === aid); if (!a) return null; const n = (artikelStand(a, liste(m.bewegungen)).jeBaustelle || {})[ort]; if (!(n > 0)) return null; const { anteile } = traegerAnteile(liste(m.bewegungen), { artikelId: a.id, baustelle: ort, menge: n }); return { n, e: txt(a.einheit), namen: [...new Set(anteile.map((t) => txt(t.name)).filter(Boolean))] }; };   // S2 25.12 : « Wer hat noch …? » nennt die Person und die Menge
      const W = new Map(l.map((r) => [r.id, wer(r)])), leute = [...new Set(l.flatMap((r) => (W.get(r.id) || { namen: [] }).namen))], fragtWer = /^\s*wer\b/iu.test(txt(x.f.roh)) && leute.length > 0, bei = (r) => { const w = W.get(r.id); return w ? `${zahl(w.n)} ${w.e || "Stück"}${w.namen.length ? ` bei ${w.namen.join(" und ")}` : ", ohne Namen ausgegeben"}, ` : ""; };
      return satz(fragtWer ? `${leute.slice(0, 3).join(", ")}${leute.length > 3 ? ` und ${leute.length - 3} weitere` : ""} ${leute.length > 1 ? "haben" : "hat"} noch Material. ${zahlWort(l.length, "Rückgabe ist", "Rückgaben sind")}${ORT(x)} überfällig.` : l.length ? `${zahlWort(l.length, "Rückgabe ist", "Rückgaben sind")}${ORT(x)} überfällig.` : `Keine Rückgabe ist${ORT(x)} überfällig.`,
        l.map((r) => ({ text: `${r.name}${r.baustelle ? `, ${r.baustelle}` : ""}${W.get(r.id) ? `, ${bei(r).slice(0, -2)}` : ""}${r.frist ? `: fällig seit ${datum(r.frist)}` : ": überfällig"}`, ziel: VER, ...draussenDing(r) })), { ziel: VER });
    },
  },
  "mat-f3": {
    titel: "Fehlendes Material", quelle: "Wochenplan (Material je Schicht) und Lager (Bestand)", braucht: ["plan", "material"],
    leser(x) {
      if (!x.f.artikel && /(?:^|\s)(?:reich\p{L}*|genug|genügend|ausreichend|langt|langen)(?:\s|$)/iu.test(txt(x.f.roh))) { const a = artikelDer(x); if (a) x = { ...x, f: { ...x.f, artikel: artName(a) } }; else { const w = /(?:^|\s)(\p{L}*(?:westen?|helme?|handschuhe?|lampen?|leuchten?|gitter|baken?|geräte?|zäune?|schilder|hörner|horn|bagger))(?!\p{L})/iu.exec(txt(x.f.roh)); if (w) return satz(`${w[1].replace(/^\p{L}/u, (c) => c.toUpperCase())}: steht nicht als Artikel im Lager. Ob es reicht, lässt sich so nicht sagen.`, [], { ziel: MAT, grenze: /west|helm|schuh/iu.test(w[1]) ? "Schutzkleidung steht im Bereich Personal, nicht im Lager." : `Zum Anlegen sag: Leg den Artikel ${w[1]} an.` }); } }   // Z1 25.12 : « reichen die Warnwesten für morgen » fragt nur nach den Warnwesten
      if (fragtReichtBis(txt(x.f.roh)) && !x.f.baustelle) { const r = reichtAntwort(x, { plan: planZeilen(x, x.weeks), inventar: inventar(x), name: artName, artikel: x.f.artikel }); if (r) return r; }
      const z = x.f.zeit.genannt ? zeitraum(x.f) : null, wo = `${z ? z.wort : "Ab heute"}${ORT(x)}`;
      const plan = planZeilen(x, z ? wochenIn(x, z) : x.weeks).filter((r) => (z ? inZeit(r.dateIso, z) : r.dateIso >= x.heute) && istOrt(x, r.baustelle) && istArtikel(x, r.name));
      if (!plan.length) { const nah = x.f.artikel ? inventar(x).filter((a) => artName(a) === x.f.artikel) : [artikelDer(x)].filter(Boolean); return satz(`${wo}: Im Plan steht kein Material. Ob etwas fehlt, lässt sich so nicht sagen.`, nah.slice(0, 3).map((a) => ({ text: `${artName(a)}: ${stueck(artikelStand(a, x.q.material.bewegungen).imLager, a.einheit)} im Lager`, ziel: MAT })), { ziel: MAT }); }
      const im = (p) => plan.some((r) => gleich(r.baustelle, p.baustelle) && ((p.artikelId && r.artikelId === p.artikelId) || gleich(r.name, p.name) || liste(p.planNamen).some((n) => gleich(n, r.name))));
      const l = materialEngpass(x.q.material.inventar, x.q.material.bewegungen, x.weeks, { now: x.jetzt }).filter(im);
      return satz(l.length ? `${wo}: ${zahlWort(l.length, "Artikel fehlt", "Artikel fehlen")}.` : `${wo}: Das geplante Material ist da (${zahlWort(plan.length, "Position", "Positionen")}).`,
        l.map((p) => ({ text: `${p.name}, ${p.baustelle}: ${!p.imBestand ? `gebraucht ${stueck(p.benoetigt, p.einheit)}, steht nicht im Bestand` : p.einheitKonflikt ? "die Einheit im Plan passt nicht zum Lager, bitte prüfen" : `es fehlen ${stueck(p.fehlt, p.einheit)} (gebraucht ${stueck(p.benoetigt, p.einheit)}, im Lager ${String(p.imLager).replace(".", ",")})`}`, ziel: MAT, ...(p.imBestand && !p.einheitKonflikt && txt(p.artikelId) && txt(p.baustelle) ? ding(`bedarf:${txt(p.baustelle)}|${txt(p.artikelId)}`, `${p.name} für ${txt(p.baustelle)}`) : {}) })), { ziel: MAT, ...(z && l.length ? { grenze: "Die Mengen gelten für den ganzen offenen Bedarf der Baustelle." } : {}) });
    },
  },
  "mat-f4": {
    titel: "Wer hat das Gerät", quelle: "Lager (Ausgaben und Rückgaben)", braucht: ["material"], gern: ["stammdaten"],
    leser(x) {
      const wahl = (/^(ehemalige|meiste|pruefung)\b/.exec(x.f.text) || [])[1];
      if (wahl === "pruefung") { const r = liste(x.q.material.rueckgaben).filter((e) => e.status === "pruefung"), je = new Map(inventar(x).map((a) => [a.id, a])); return satz(r.length ? `${zahlWort(r.length, "Rückgabe wartet", "Rückgaben warten")} auf die Prüfung.` : "Keine Rückgabe wartet auf die Prüfung.", r.map((e) => ({ text: `${txt(e.name || e.maName || e.von) || "Ohne Namen"}: ${stueck(e.menge, je.has(e.artikelId) ? je.get(e.artikelId).einheit : "")} ${je.has(e.artikelId) ? artName(je.get(e.artikelId)) : txt(e.artikelName) || "Artikel"}${txt(e.baustelle) ? `, ${txt(e.baustelle)}` : ""}`, ziel: VER })), { ziel: VER }); }
      if (wahl === "meiste") { const je = new Map(); for (const h of halter(x, inventar(x))) if (h.name) je.set(h.name, [...(je.get(h.name) || []), h]); const l = [...je].map(([name, k]) => ({ name, k, n: k.reduce((s, h) => s + (+h.menge || 0), 0) })).sort((a, b) => b.n - a.n); return satz(l.length ? `Am meisten ${spitze(l, (e) => e.n, (e) => e.name).n > 1 ? "haben" : "hat"} ${spitze(l, (e) => e.n, (e) => e.name).wort}: ${zahlWort(l[0].n, "Stück", "Stück")}.` : "Es ist gerade kein Material mit Namen ausgegeben.", l.map((e) => ({ text: `${e.name}: ${e.k.map((h) => `${stueck(h.menge, h.a.einheit)} ${artName(h.a)}`).join(", ")}`, ziel: VER })), { ziel: VER, max: 10 }); }
      if (wahl === "ehemalige") { const da = aktive(x); if (!x.leute.length) return satz("Die Personen sind nicht gelesen. Ich kann nicht sagen, wer noch da ist.", [], { ziel: VER }); const l = halter(x, inventar(x)).filter((h) => h.name && !da.some((m) => gleicherName(m.name, h.name))), n = einmal(l.map((h) => h.name)).length; return satz(n ? `${zahlWort(n, "Person ist", "Personen sind")} nicht mehr aktiv und ${n === 1 ? "hat" : "haben"} noch Material.` : "Niemand, der nicht mehr da ist, hat noch Material.", l.map((h) => ({ text: `${h.name}: ${stueck(h.menge, h.a.einheit)} ${artName(h.a)}${h.wo ? `, ${h.wo}` : ""}`, ziel: VER })), { ziel: VER }); }
      const inv = inventar(x), nah = x.f.artikel || x.f.person || x.f.baustelle || x.f.unbekannt ? null : artikelDer(x); if (nah) x = { ...x, f: { ...x.f, artikel: artName(nah) } };   // « wer hat die handlampen alles » (Z0 25.12)
      const einzel = x.f.artikel ? inv.filter((a) => gleich(artName(a), x.f.artikel)) : [];
      if (!x.f.artikel && !x.f.person && !x.f.baustelle) {
        const W = /(?:^| )((?:funk|sprechfunk|warn|rottenwarn|hand|stirn|signal|mess)(?:gerat|lampe|leuchte|weste|horn|horner)[a-z]*)(?= |$)/.exec(zusammen(flach(txt(x.f.roh)).trim())); if (W) { const schoen = W[1].replace(/gerat/, "gerät").replace(/horner/, "hörner"), wort = `${schoen[0].toUpperCase()}${schoen.slice(1)}`; return satz(`Einen Artikel „${wort}“ gibt es im Lager nicht.`, [], { ziel: VER, grenze: inv.length ? "Deshalb kann ich auch nicht sagen, wer eines hat." : "" }); }   // Z0 25.12 : genannt, aber nicht angelegt
        const namen = einmal(halter(x, inv).map((h) => artName(h.a)));
        return namen.length ? rueckfrage("Welches Gerät meinst du? Diese sind gerade ausgegeben:", namen) : satz("Es ist gerade kein Material ausgegeben.", [], { ziel: VER });
      }
      const l = halter(x, einzel.length ? einzel : inv).filter((h) => (!x.f.person || gleicherName(h.name, x.f.person)) && (!x.f.baustelle || istOrt(x, h.wo)));
      const zeile = (h) => ({ text: `${h.name || "Ohne Namen gebucht"}: ${stueck(h.menge, h.a.einheit)} ${artName(h.a)}${h.wo ? `, ${h.wo}` : ""}`, ziel: VER });
      if (x.f.person) return satz(l.length ? `${x.f.person} hat ${zahlWort(l.length, "Position", "Positionen")} Material.` : `${x.f.person} hat ${x.f.artikel ? `${x.f.artikel} nicht` : "kein Material"}.`, l.map(zeile), { ziel: VER });
      if (x.f.baustelle && !x.f.artikel) return satz(l.length ? `Auf ${x.f.baustelle} ${l.length === 1 ? "ist" : "sind"} ${zahlWort(l.length, "Position", "Positionen")} Material ausgegeben.` : `Auf ${x.f.baustelle} ist kein Material mehr ausgegeben.`, l.map(zeile), { ziel: VER });
      const was = x.f.artikel || "Material", wer = einmal(l.map((h) => h.name));
      if (!l.length) return satz(`${was}: Niemand hat es${ORT(x) ? ` auf ${x.f.baustelle}` : ""}, es ist nichts ausgegeben.`, einzel.map((a) => ({ text: `Im Lager: ${stueck(artikelStand(a, x.q.material.bewegungen).imLager, a.einheit)}`, ziel: MAT })), { ziel: VER });
      return satz(`${was}: ${wer.length ? `${wer.length === 2 ? wer.join(" und ") : wer.slice(0, 3).join(", ")}${wer.length > 3 ? ` und ${wer.length - 3} weitere` : ""} ${wer.length === 1 ? "hat" : "haben"} es.` : "ausgegeben, aber ohne Namen gebucht."}`, l.map(zeile), { ziel: VER });
    },
  },
  "mat-f5": {
    titel: "Nicht erhalten", quelle: "Material (Meldungen von der Baustelle)", braucht: ["material"],
    leser(x) {
      const m = x.q.material, z = x.f.zeit.genannt ? zeitraum(x.f) : null, alle = offeneMeldungen(m.nichtErhalten, m.bewegungen, { inventar: m.inventar, now: x.jetzt });
      if (!alle) return nichtGelesen("Nicht erhalten", "Die Meldungen konnten gerade nicht gelesen werden. Das ist keine Null.", MAT);
      const l = alle.filter((e) => (!z || inZeit(e.datum || tagVon(e.gemeldetAm), z)) && istOrt(x, e.baustelle) && istPerson(x, e.person) && istArtikel(x, e.artikel)), wo = `${z ? `${z.wort}: ` : ""}`;
      return satz(l.length ? `${wo}${zahlWort(l.length, "Meldung", "Meldungen")} „nicht erhalten“${l.length === 1 ? " ist" : " sind"}${ORT(x)} noch offen.` : `${wo}Es ist${ORT(x)} keine Meldung „nicht erhalten“ offen.`,
        l.map((e) => ({ text: `${e.artikel || "Artikel ohne Namen"}${e.menge ? `, ${stueck(e.menge, einheitVon(x, e))}` : ""}: ${[e.baustelle, e.person, datum(e.datum) && `Schicht vom ${datum(e.datum)}`, e.gemeldetVon && `gemeldet von ${e.gemeldetVon}`].filter(Boolean).join(", ")}`, ziel: MAT, ...ding(txt(e.id || e.schluessel) && `nichterhalten:${txt(e.id || e.schluessel)}`, txt(e.artikel)) })), { ziel: MAT });
    },
  },
  "mat-f6": {
    titel: "Letzter vergleichbarer Auftrag", quelle: "Wochenplan (Material früherer Schichten)", braucht: ["plan", "material"],
    leser(x) {
      const frueher = planZeilen(x, x.weeks).filter((r) => r.dateIso < x.heute), kasten = (r) => { const w = x.weeks[r.wi]; return (w && liste(w.blocks).length && w.blocks[r.bi]) || {}; };
      const tagDaten = (r) => liste(kasten(r).days).length ? kasten(r).days[r.dtag] || {} : {};
      const kunden = x.f.kunde ? [x.f.kunde] : x.f.baustelle ? einmal(x.weeks.flatMap((w) => liste(w && w.blocks).flatMap((b) => liste(b.days).filter((d, i) => gleich((b.titles || [])[i], x.f.baustelle)).map((d) => d.kunde)))) : [];
      if (!x.f.baustelle && !x.f.kunde && !x.f.auftrag) {
        const orte = einmal(frueher.sort((a, b) => b.dateIso.localeCompare(a.dateIso)).map((r) => r.baustelle));
        return rueckfrage(orte.length ? "Vergleichbar womit? Nenne eine Baustelle oder einen Kunden. Material gab es zuletzt für:" : "Vergleichbar womit? Nenne eine Baustelle oder einen Kunden.", orte);
      }
      const wer = x.f.auftrag || x.f.baustelle || x.f.kunde;
      let art = "dieselbe Baustelle", l = frueher.filter((r) => (x.f.auftrag ? gleich(tagDaten(r).anr, x.f.auftrag) : x.f.baustelle ? istOrt(x, r.baustelle) : false));
      if (!l.length && kunden.length) { art = "derselbe Kunde"; l = frueher.filter((r) => kunden.some((k) => gleich(k, tagDaten(r).kunde))); }
      if (!l.length) return satz(`${wer}: Im geladenen Plan gibt es keinen früheren Auftrag mit Material.`, [], { ziel: MAT });
      const letzte = l.reduce((a, r) => (r.dateIso > a.dateIso ? r : a)), dort = nr(l.filter((r) => r.wi === letzte.wi && r.bi === letzte.bi));
      return satz(`${wer}: Zuletzt war das ${letzte.baustelle} (${art}, ${datum(dort[0].dateIso)}${dort[0].dateIso === letzte.dateIso ? "" : ` bis ${datum(letzte.dateIso)}`}) mit ${zahlWort(dort.length, "Position", "Positionen")} Material.`,
        dort.map((r) => ({ text: `${r.name}: ${stueck(r.menge, r.einheit)}${r.regel === "taeglich" ? " je Tag" : ""}, ${tagWort(r.dateIso)}`, ziel: MAT })), { ziel: MAT, grenze: "Das ist das geplante Material, nicht das verbrauchte." });
    },
  },
  "mat-f8": {
    titel: "Defekt oder verloren", quelle: "Lager (Rückgaben, Schäden und Verluste)", ansicht: "material", braucht: ["material"],
    leser(x) {
      const B = x.q.material.bewegungen.filter((b) => lebt(b) && !b.storniert && !b.fehlgeschlagen), inv = inventar(x).filter((a) => istArtikel(x, artName(a))), je = new Map(inv.map((a) => [a.id, a])), z = x.f.zeit.genannt ? zeitraum(x.f) : null;
      const kaputt = inv.map((a) => ({ a, n: artikelStand(a, x.q.material.bewegungen).defekt || 0 })).filter((e) => e.n > 0);
      const weg = B.filter((b) => b.typ === "verlust" && je.has(b.artikelId) && istOrt(x, b.baustelle) && (!z || inZeit(tagVon(b.ts), z))).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts)));
      const grenze = "Termine für die Prüfung von Geräten stehen nicht in der App.";
      if (x.f.artikel && inv.length === 1) { const n = (kaputt[0] || {}).n || 0, a = inv[0]; return satz(n ? `${artName(a)}: ${stueck(n, a.einheit)} als defekt gebucht.` : `${artName(a)}: Nichts ist als defekt gebucht.`, weg.map((b) => ({ text: `Verloren: ${stueck(b.menge, a.einheit)}${txt(b.baustelle) ? `, ${txt(b.baustelle)}` : ""}${datum(tagVon(b.ts)) ? `, ${datum(tagVon(b.ts))}` : ""}`, ziel: VER })), { ziel: MAT, grenze }); }   // S2 26.12 : « ist der noch heil » nach dem Wagenheber : nur dieser Artikel
      return satz(`${kaputt.length ? zahlWort(kaputt.length, "Artikel ist", "Artikel sind") : "Kein Artikel ist"} als defekt gebucht, ${weg.length ? zahlWort(weg.length, "Verlust ist", "Verluste sind") : "kein Verlust ist"} eingetragen${z ? ` (${z.wort})` : ""}.`,
        [...kaputt.map(({ a, n }) => ({ text: `Defekt: ${stueck(n, a.einheit)} ${artName(a)}`, ziel: MAT })), ...weg.map((b) => ({ text: `Verloren: ${stueck(b.menge, je.get(b.artikelId).einheit)} ${artName(je.get(b.artikelId))}${txt(b.baustelle) ? `, ${txt(b.baustelle)}` : ""}${datum(tagVon(b.ts)) ? `, ${datum(tagVon(b.ts))}` : ""}`, ziel: VER }))], { ziel: MAT, grenze });
    },
  },
  "mat-f9": {
    titel: "Bestand eines Artikels", quelle: "Lager (Bestand, Ausgaben und Rückgaben)", ansicht: "material", braucht: ["material"], nenntSelbst: true,
    leser(x) {
      const inv = inventar(x), batterie = /(?:^|[^\p{L}])(batterien?|(?:ersatz)?akkus?)(?![\p{L}])/iu.exec(x.f.text), zelle = batterie && inv.filter((a) => /batterie|akku/i.test(artName(a)));
      if (batterie) return zelle.length ? satz(`${zelle.map((a) => `${artName(a)}: ${stueck(artikelStand(a, x.q.material.bewegungen).imLager, a.einheit)} im Lager`).join(". ")}.`, [], { ziel: MAT }) : satz("Batterien und Akkus stehen nicht im Lager.", [], { ziel: MAT, grenze: "Sie sind als Artikel nicht angelegt. Leg sie im Lager an, dann zähle ich sie mit." });
      const genannt = inv.filter((a) => x.f.artikel && gleich(artName(a), x.f.artikel)), nah = genannt.length || x.f.unbekannt ? null : artikelDer(x), wahl = genannt.length ? genannt : inv.filter((a) => nah && artName(a) === artName(nah)), B = x.q.material.bewegungen;   // « wo sind die ganzen gitter hin » : das Absperrgitter (A5 25.12)
      if ((!wahl.length && gesagt(x)) || (wahl.length && x.f.baustelle)) return MEHR_MATERIAL["mat-f12"].leser(x);
      if (!wahl.length && x.f.unbekannt) return MEHR_MATERIAL["mat-f12"].leser(x);   // « Funkgeräte » : im Lager heißt es GSM-R ; steht es nicht im Lager, sagt sie das
      if (!wahl.length) return inv.length ? rueckfrage("Welchen Artikel meinst du?", einmal(inv.map(artName))) : satz("Im Lager ist kein Artikel angelegt.", [], { ziel: MAT });
      const S = wahl.map((a) => ({ a, s: artikelStand(a, B) })), sum = (k) => S.reduce((n, e) => n + (e.s[k] || 0), 0), e = wahl[0].einheit, da = sum("imLager"), ort = einmal(wahl.map((a) => txt(a.standort)).filter(Boolean)).join(", ");
      const M = /#menge/.test(x.f.text) ? zahlImSatz(x.f.text.replace(/#menge/, " ")) : 0;
      if (M) return satz(da >= M ? `${artName(wahl[0])}: Ja, ${stueck(da, e)} im Lager, du brauchst ${M}.` : `${artName(wahl[0])}: Nein, ${da ? `nur ${stueck(da, e)}` : "nichts"} im Lager, es fehlen ${stueck(M - da, e)}.`, [{ text: `Ausgegeben: ${sum("draussen") ? stueck(sum("draussen"), e) : "nichts"}`, ziel: VER }], { ziel: MAT });
      if (/#ersatz/.test(x.f.text)) return satz(da ? `Ja, ${stueck(da, e)} ${artName(wahl[0])} im Lager${ort ? `, Standort „${ort}“` : ". Ein Standort ist nicht eingetragen"}.` : `Nein, von ${artName(wahl[0])} ist nichts im Lager.`, [{ text: `Ausgegeben: ${sum("draussen") ? stueck(sum("draussen"), e) : "nichts"}`, ziel: VER }], { ziel: MAT, grenze: "Ist das alte Gerät kaputt, sag mir: „Das Gerät von … ist kaputt.“ Dann buche ich es als defekt." });
      return satz(`${artName(wahl[0])}: ${stueck(sum("bestand"), e)} im Bestand, davon ${sum("imLager") ? stueck(sum("imLager"), e) : "nichts"} im Lager.`,
        [{ text: `Ausgegeben: ${sum("draussen") ? stueck(sum("draussen"), e) : "nichts"}`, ziel: VER }, ...(sum("defekt") ? [{ text: `Defekt: ${stueck(sum("defekt"), e)}`, ziel: MAT }] : []), ...(wahl.length === 1 && +wahl[0].mindest > 0 ? [{ text: `Mindestbestand: ${stueck(wahl[0].mindest, e)}`, ziel: MAT }] : [])], { ziel: MAT });
    },
  },
};
