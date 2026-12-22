// C2-PS-INNEN-W1 · 22.12.2026 — DOMAINE « Sakra » (le Sakra sur place, konzept §2 plan B et §10 ; contrat CONTRAT-INNEN-1222). Pur, voir _w1.js.
// Le fil d'une Schicht vu par son Sakra : désigné → prêt → sur place → preuve rendue → preuve acceptée. L'objet change de forme en
// avançant : une Schicht sans Sakra, puis la personne, puis le Leistungsnachweis.
import { kontext, schichtenLesen, schichtObjekt, schichtUrteil, lnObjekt, lnFaellig, nichtGelesenVon, modellBauen, verweigertModell, geste, gesteSatz, nurEchte, zahlWort, datum, std, NG, nachDringlichkeit } from "./_w1.js";

export const DOMAENE = "sakra";
export const FRAGE = "Hat jede Schicht einen Sakra, und bringt er den Nachweis?";
export const QUELLEN = Object.freeze(["weeks", "sperren", "bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "baustellen", "mitarbeiter"]);
export const STUFEN = Object.freeze([{ id: "ohne_sakra", name: "Ohne Sakra" }, { id: "bereit", name: "Vor der Schicht" }, { id: "heute", name: "Heute vor Ort" }, { id: "nachweis", name: "Nachweis offen" }, { id: "pruefung", name: "Beim LN-Management" }, { id: "fertig", name: "Nachweis angenommen" }]);
const TEAM = new Set(["besetzt", "anwesend", "bestaetigt", "einweisung", "material", "uhrzeit", "problem"]);

function sakraObjekt(K, s, p, stufe) {
  const u = schichtUrteil(K, s), nurEr = schichtUrteil(K, { ...s, personen: [p], sollFehlt: [], soll: null, material: [], einweisung: null });
  const eigen = nurEr.bedingungen.filter((b) => /^(anwesend|bestaetigt|doppelt)$/.test(b.id)).map((b) => (b.id === "bestaetigt" && b.zustand === "ok" ? { ...b, name: "Hat die Schicht bestätigt" } : b.id === "bestaetigt" && b.zustand === "offen" ? { ...b, name: "Hat die Schicht noch nicht bestätigt" } : b));
  const team = u.bedingungen.filter((b) => TEAM.has(b.id) && b.zustand !== "ok");
  const B = [{ id: "sakra", name: `Als ${p.funktion || "Sakra"} eingeteilt`, zustand: "ok" }, ...eigen, { id: "team", name: team.length ? `Team und Schicht: ${team.map((b) => b.name).join(", ")}` : "Team und Schicht: vollständig", zustand: team.length ? ["blockiert", "offen", "ohne"].find((z) => team.some((b) => b.zustand === z)) : "ok" }];
  const w = ["blockiert", "offen", "ohne"].map((z) => B.find((b) => b.zustand === z)).find(Boolean), zustand = w ? w.zustand : "ok";
  const gesten = nurEchte([...u.gesten.filter((g) => g.id !== "oeffnen"), geste(K, "sakra_kanal", "Sakra im Kanal anschreiben", { view: "wa", montag: s.montag, bereich: "sakra" })]);
  return { id: `sakra:${s.montag}:${s.bi}-${s.d}-${p.pi}`, art: "person", name: `${p.anzeige}, ${s.baustelle}`, stufe, zustand, grund: w ? `${w.name}.` : null, verantwortlich: w ? "Einsatzleitung" : null, frist: w ? datum(s.datum) : null, stunden: u.stunden,
    links: nurEchte([s.id, p.maId && K.sieht(p.maId) && `mitarbeiter:${p.maId}`, s.bauId && `baustelle:${s.bauId}`]), bedingungen: B, gesten,
    fuenf: { geplant: `Führt am ${datum(s.datum)} ${zahlWort(u.koepfe, "Person", "Personen")} auf ${s.baustelle}${u.stunden != null ? `, ${std(u.stunden)} ohne Pausenabzug` : ""}.`, getan: `${zahlWort(s.personen.length, "Person", "Personen")} eingeteilt.`,
      beweise: `Seine Bestätigung: ${p.bestaetigt == null ? NG : p.bestaetigt === "bestaetigt" ? "ja" : p.bestaetigt === "abgelehnt" ? "abgelehnt" : "noch nicht"}.`, fehlt: B.filter((b) => b.zustand !== "ok").map((b) => b.name).join(" · ") || "Nichts. Nach der Schicht folgt der Leistungsnachweis.", geste: gesteSatz(gesten) } };
}

export function modell(opt = {}) {
  const K = kontext(opt);
  if (!K.sichten.includes("plan") && !K.sichten.includes("ln")) return verweigertModell(FRAGE);
  const achse = { art: "fluss", stufen: [...STUFEN] }, nichtGelesen = nichtGelesenVon(K.q, QUELLEN);
  if (!K.g) nichtGelesen.push({ id: "kw", name: "Kalenderwoche" });
  const S = K.g ? schichtenLesen(K) : null;
  if (!S) return modellBauen({ frage: FRAGE, achse, nichtGelesen, leer: `Wochenplan: ${NG}.` });
  const lebt = S.filter((s) => !s.storniert && !s.ausfall), objekte = [];
  for (const s of lebt) {
    const sakras = s.personen.filter((p) => p.sakra && (!p.maId || K.sieht(p.maId)));
    if (lnFaellig(s)) { const st = s.ln.st; objekte.push(lnObjekt(K, s, st === "eingereicht" ? "pruefung" : st === "akzeptiert" || st === "unterschrieben" ? "fertig" : "nachweis")); continue; }
    if (s.vorbei) continue;   // une Schicht passée sans personne n'a pas de preuve à rendre : elle est au Wochenplan
    if (sakras.length) { for (const p of sakras) objekte.push(sakraObjekt(K, s, p, s.datum === K.heute ? "heute" : "bereit")); continue; }
    const o = schichtObjekt(K, s, { stufe: "ohne_sakra" });
    o.id = `ohne-sakra:${s.montag}:${s.bi}-${s.d}`;
    o.links = [s.id, ...o.links];
    o.bedingungen = [{ id: "sakra", name: "Sakra: nicht eingeteilt", zustand: "offen" }, ...o.bedingungen];
    if (o.zustand !== "blockiert") { o.zustand = "offen"; o.grund = s.personen.length ? "Kein Sakra eingeteilt: das ganze Team muss den Nachweis bringen." : o.grund; o.verantwortlich = "Einsatzleitung"; o.frist = datum(s.datum); }
    o.gesten = nurEchte([geste(K, "sakra_einteilen", "Sakra einteilen", { view: "plan", montag: s.montag, objekt: { art: "kasten", bi: s.bi }, bereich: "plan" }), ...o.gesten.filter((g) => g.id !== "oeffnen")]);
    o.fuenf = { ...o.fuenf, fehlt: `Sakra: nicht eingeteilt${o.fuenf.fehlt && !/^Nichts/.test(o.fuenf.fehlt) ? ` · ${o.fuenf.fehlt}` : ""}`, geste: gesteSatz(o.gesten) };
    objekte.push(o);
  }
  objekte.sort((a, b) => STUFEN.findIndex((x) => x.id === a.stufe) - STUFEN.findIndex((x) => x.id === b.stufe) || nachDringlichkeit(a, b));
  const ohne = objekte.filter((o) => o.stufe === "ohne_sakra").length, offen = objekte.filter((o) => o.stufe === "nachweis"), ungelesen = offen.filter((o) => o.zustand === "ohne").length, n = offen.length - ungelesen;
  return modellBauen({ frage: FRAGE, achse, objekte, nichtGelesen,
    antwort: !lebt.length ? null : `${ohne ? `${zahlWort(ohne, "kommende Schicht", "kommende Schichten")} ohne Sakra` : "Jede kommende Schicht hat einen Sakra"}, ${n ? `${zahlWort(n, "Nachweis", "Nachweise")} offen` : ungelesen ? `Nachweise: ${NG}` : "kein Nachweis offen"}.`,
    leer: lebt.length ? null : `Keine Schicht in der ${K.kwText}.` });
}
export default modell;
