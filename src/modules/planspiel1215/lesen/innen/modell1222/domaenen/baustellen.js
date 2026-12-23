// C2-PS-INNEN-W1 · 22.12.2026 — DOMAINE « Baustellen » (contrat CONTRAT-INNEN-1222). Pur, voir _w1.js.
// Une question de tri : quelles Baustellen de la semaine peuvent travailler, lesquelles non. Placées par leur ÉTAT, le pire d'abord.
import { kontext, schichtenLesen, schichtUrteil, nichtGelesenVon, modellBauen, verweigertModell, geste, gesteSatz, nurEchte, summe, std, zahlWort, schlimmster, nachDringlichkeit, datum, lnFaellig, NG, RANG, schichtRaum, heutiges } from "./_w1.js";
import { SCHICHT_RAEUME } from "./_raeume.js";
import { lesenInnenBaustelle } from "../../baustelle.js";
import { gruppeSorten } from "./_herkunft1222.js";   // C2-NICHT-GELESEN P12 (fix:planspiel_herkunft_1222)

export const DOMAENE = "baustellen";
export const FRAGE = "Welche Baustelle kann diese Woche nicht wie geplant arbeiten?";
export const QUELLEN = Object.freeze(["weeks", "sperren", "bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "baustellen", "mitarbeiter"]);
const PRUEFEN = [["besetzt", "Besetzt"], ["anwesend", "Alle verfügbar"], ["doppelt", "Niemand doppelt eingeteilt"], ["bestaetigt", "Bestätigt"], ["uhrzeit", "Uhrzeiten vollständig"], ["einweisung", "Einweisungen"], ["material", "Material"], ["problem", "Keine gemeldeten Probleme"], ["durchgefuehrt", "Durchführung festgestellt"], ["nachweis", "Leistungsnachweise"]];

/** L'objet « baustelle » d'un groupe de Schichten (sert aussi au domaine projekte). */
export function baustelleObjekt(K, name, bauId, schichten, stufe = null) {
  const lebt = schichten.filter((s) => !s.storniert && !s.ausfall);
  const U = lebt.map((s) => [s, schichtUrteil(K, s)]);
  const zustand = schlimmster(U.map(([, u]) => u.zustand));
  const bedingungen = PRUEFEN.map(([id, wort]) => {
    const l = U.map(([s, u]) => [s, u.bedingungen.find((b) => b.id === id)]).filter(([, b]) => b);
    if (!l.length) return null;
    const z = schlimmster(l.map(([, b]) => b.zustand)), schlecht = l.filter(([, b]) => b.zustand === z);
    return { id, name: z === "ok" ? l.length === 1 ? `${wort}: ja` : `${wort}: ja, in allen ${l.length} Schichten` : z === "ohne" ? `${wort}: ${NG}` : `${wort}: nicht am ${[...new Set(schlecht.map(([s]) => datum(s.datum)))].join(", ")}`, zustand: z };
  }).filter(Boolean);
  const erste = U.filter(([, u]) => u.zustand === zustand && u.grund).sort((a, b) => a[0].datum.localeCompare(b[0].datum))[0] || null;
  // la pièce : celle de la Schicht qui l'arrête ; sinon celle de sa Schicht la moins avancée
  const raeume = U.map(([s, u]) => schichtRaum(K, s, u.bedingungen)), folge = SCHICHT_RAEUME.map((r) => r.id);
  const raum = !lebt.length ? "ablage" : erste && zustand !== "ok" ? schichtRaum(K, erste[0], erste[1].bedingungen) : folge.find((id) => raeume.includes(id));
  const betroffen = U.filter(([, u]) => u.zustand === "blockiert" || u.zustand === "offen");
  const stunden = summe(U.map(([, u]) => u.stunden)), inGefahr = summe(betroffen.map(([, u]) => u.stunden));
  const vu = new Set(), gesten = [];
  for (const [, u] of [...U].sort((a, b) => RANG[a[1].zustand] - RANG[b[1].zustand])) if (u.zustand !== "ok") for (const g of u.gesten) if (!vu.has(g.id)) { vu.add(g.id); gesten.push(g); }
  if (!gesten.length) gesten.push(...nurEchte([lebt[0] && geste(K, "oeffnen", "Baustelle im Wochenplan ansehen", { view: "plan", montag: lebt[0].montag, objekt: { art: "kasten", bi: lebt[0].bi } })]));
  const leute = new Set(lebt.flatMap((s) => s.personen.map((p) => p.maId || p.name))).size, vorbei = lebt.filter((s) => s.vorbei).length;
  const faellig = lebt.filter(lnFaellig), belegt = faellig.filter((s) => /^(akzeptiert|unterschrieben)$/.test(s.ln.st || "")).length;
  const sorten = gruppeSorten(K.q, U.map(([, u]) => u.stunden));
  return { ...(sorten ? { sorten } : {}), id: bauId ? `baustelle:${bauId}` : `baustelle-name:${name}`, art: "baustelle", name, stufe: stufe || raum, zustand,
    grund: !lebt.length ? "Alle Schichten dieser Woche sind abgesagt." : erste && zustand !== "ok" ? `${datum(erste[0].datum)}: ${erste[1].grund}` : null,
    verantwortlich: erste && zustand !== "ok" ? erste[1].verantwortlich : null, frist: erste && zustand !== "ok" ? erste[1].frist : null, stunden,
    links: nurEchte([bauId && `baustelle:${bauId}`, ...schichten.map((s) => s.id)]), bedingungen, gesten,
    fuenf: { geplant: `${zahlWort(lebt.length, "Schicht", "Schichten")} ${leute ? `mit ${zahlWort(leute, "Person", "Personen")}` : "ohne eingeteilte Person"}${stunden != null ? `, ${std(stunden)} ohne die Pause` : ""}.`,
      getan: lebt.length === 1 ? (vorbei ? "Die Schicht ist vorbei." : "Die Schicht kommt noch.") : `${vorbei} von ${lebt.length} Schichten sind vorbei.`,
      beweise: !faellig.length ? "Noch kein Leistungsnachweis fällig." : faellig.every((s) => !s.ln.st) ? `Leistungsnachweise: ${NG}.` : `Leistungsnachweise: ${belegt} von ${faellig.length} angenommen.`,
      fehlt: betroffen.length ? `${zahlWort(betroffen.length, "Schicht", "Schichten")} mit einem offenen Punkt${inGefahr != null ? `, ${std(inGefahr)} betroffen` : ""}.` : zustand === "ohne" && lebt.length ? "Eine Lesung fehlt." : "Nichts.",
      geste: gesteSatz(gesten) } };
}

export function modell(opt = {}) {
  const K = kontext(opt);
  if (!K.sichten.includes("plan")) return verweigertModell(FRAGE);
  const bau = { plan: "baustellen", alt: heutiges(lesenInnenBaustelle, { ...opt, ziel: null }) };
  const S = K.g ? schichtenLesen(K) : null;
  const nichtGelesen = nichtGelesenVon(K.q, QUELLEN);
  if (!K.g) nichtGelesen.push({ id: "kw", name: "Kalenderwoche" });
  if (!S) return modellBauen({ frage: FRAGE, ...bau, kw: K.g ? K.g.kw : null, nichtGelesen, leer: `Wochenplan: ${NG}.` });
  const je = new Map();
  for (const s of S) { const k = s.bauId || `n:${s.baustelle.toLowerCase()}`; if (!je.has(k)) je.set(k, [s.baustelle, s.bauId, []]); je.get(k)[2].push(s); }
  const objekte = [...je.values()].map(([n, id, l]) => baustelleObjekt(K, n, id, l)).sort(nachDringlichkeit);
  const kommt = new Set([...je.values()].filter(([, , l]) => l.some((s) => !s.vorbei && !s.storniert && !s.ausfall && schichtUrteil(K, s).zustand === "blockiert")).map(([n]) => n));
  const nein = objekte.filter((o) => kommt.has(o.name)), rest = objekte.filter((o) => o.zustand === "offen" || (o.zustand === "blockiert" && !kommt.has(o.name))), offen = rest.length;   // une Schicht passée n'empêche plus de travailler : elle a un point ouvert
  return modellBauen({ frage: FRAGE, ...bau, kw: K.g ? K.g.kw : null, objekte, nichtGelesen,
    antwort: !objekte.length ? null : nein.length ? `${nein.slice(0, 3).map((o) => o.name).join(", ")}${nein.length > 3 ? ` und ${nein.length - 3} weitere` : ""}.` : offen ? `Keine. Bei ${offen === 1 ? "1 Baustelle" : `${offen} Baustellen`} ist noch etwas zu tun${rest[0].grund ? `, ${offen > 1 ? "zuerst " : ""}${rest[0].name} (${rest[0].grund.replace(/\.$/, "")})` : ""}.` : objekte.some((o) => o.zustand === "ohne") ? "Nicht sicher: es fehlt eine Lesung." : "Keine: alle stehen.",
    leer: objekte.length ? null : `In der ${K.kwText} hat keine Baustelle eine Schicht.` });
}
export default modell;
