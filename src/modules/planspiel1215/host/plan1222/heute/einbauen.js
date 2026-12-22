// ============================================================
//  PLANSPIEL 1222 · heute/ — l'état d'aujourd'hui ENTRE dans la ville : appelé par docs/planspiel-1215/plan/p1c-heute.js, une fois,
//  avant la première lecture du dessin, clé AN seulement. La forme de la ville ne change pas : ses listes viennent du code du jour.
//  Aucun fichier de docs/planspiel-1215/stadt* n'est modifié ; l'ancien relevé reste lisible pour tout ce qui n'a pas changé.
// ============================================================
import { readFromKarte } from "../../../../../lib/schalterKarte.js";
import { ficheBauen } from "./fiche.js";
import { spielAblAn, spielListe } from "../../spielAblaeufe1222.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { signaleHeute, regelnHeute, ablaeufeHeute, rattachementHeute, katalogHeute, empfaengerName, KANAL_WORT } from "./stand.js";

const und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`);
const wer = (s) => (s.p ? empfaengerName(s.p) : s.system ? "die App selbst" : s.jedes ? "jeder für sich" : "nicht gelesen");
/** Un fait que l'app reconnaît sans qu'il soit un signal du plan (zwillingRegler/q1Konzept : SYSTEM_REGELN) ; il va à l'Administrator. */
export const FAKT_OHNE_SIGNAL = Object.freeze({ konto_fehlt: { name: "Kein Konto in der App: kann weder bestätigen noch unterschreiben", an: ["master"] } });
/** Ce que fait un signal, en une phrase simple. */
export function signalSatz(s) {
  const wer = s.empfaenger.length ? `Geht an: ${und(s.empfaenger)}.` : "Kein Empfänger im Plan der Signale.";
  const ab = s.ziel ? (s.ziel.wirkung === "startet" ? `Es startet den Ablauf „${s.ziel.name}“.` : s.ziel.nr == null ? `Es gehört zum Ablauf „${s.ziel.name}“.` : `Es gehört zu Schritt ${s.ziel.nr} im Ablauf „${s.ziel.name}“.`) : s.jederSchritt ? "Es gilt für jeden Schritt jedes Ablaufs." : "Es startet keinen Ablauf.";
  return `${wer} ${s.wann ? `Wann: ${s.wann}.` : ""} Wie: ${KANAL_WORT[s.kanal] || "nicht gelesen"}. ${ab}`.replace(/\.\./g, ".").replace(/ {2,}/g, " ");
}

export function heuteBauen({ karte = undefined, kat = katalogHeute() } = {}) {
  let k = karte; if (k === undefined) { try { k = readFromKarte(); } catch { k = null; } }
  const signale = signaleHeute(k || null, kat), A0 = ablaeufeHeute(kat), ablaeufe = A0.mitSchritten;
  const sigNach = new Map(signale.map((s) => [s.typ, s])), ablNach = new Map(ablaeufe.map((a) => [a.id, a])), lohnNach = new Map(A0.lohn.map((a) => [a.id, a]));
  const zahlen = { signale: signale.length, ablaeufe: A0.gelesen, mitSchritten: ablaeufe.length, lohn: A0.lohn.length };
  const vonProfil = (p) => ablaeufe.filter((a) => a.schritte.some((s) => s.ps.includes(p) || s.jedes));

  /** Une couche de plus, interrogée avant celles du relevé : les fiches des signaux et des Abläufe d'aujourd'hui. */
  const schicht = { name: "heute",
    info(id) {
      let m;
      if (id === "sig.licht") return { name: `${zahlen.signale} Signale und ihr Licht`, art: "Signal-Licht", gruppe: "Signale", satz: `Die App kennt heute ${zahlen.signale} Signale. Jedes Licht ist ein Signal auf dem Weg zum Zwilling.`, fakten: [["Signale", String(zahlen.signale)]] };
      if ((m = /^sig\.(.+)$/.exec(id))) { const s = sigNach.get(m[1]); if (!s) return null;
        return { name: s.name, art: "Signal", gruppe: "Signale", zustand: null, zustandText: "", satz: signalSatz(s), fakten: [["Empfänger", s.empfaenger.join(", ") || "keiner im Plan"], ["Wann", s.wann || "nicht gelesen"], ["Wie", KANAL_WORT[s.kanal] || "nicht gelesen"], ...(s.ziel ? [["Ablauf", s.ziel.nr == null ? s.ziel.name : `${s.ziel.name}, Schritt ${s.ziel.nr}`]] : [])] }; }
      if ((m = /^abl\.(.+)$/.exec(id))) {
        const l = lohnNach.get(m[1]); if (l) return { name: l.name, art: "Ablauf", gruppe: "Abläufe", lohn: true, satz: "Ein Ablauf der Lohnbuchhaltung: nur sein Name steht hier.", fakten: [] };
        const a = ablNach.get(m[1]); if (!a) return null; const traeger = [...new Set(a.schritte.map((s) => wer(s)))];
        return { name: a.name, art: "Ablauf", gruppe: "Abläufe", zustand: null, zustandText: "", satz: `${a.schritte.length === 1 ? "1 Schritt" : `${a.schritte.length} Schritte`}, getragen von: ${und(traeger)}.`,
          fakten: [["Schritte", a.schritte.map((s) => `${s.nr}. ${s.titel}`).join(" · ")], ...(a.weiter.length ? [["Danach", a.weiter.map((x) => (ablNach.get(x) || lohnNach.get(x) || {}).name).filter(Boolean).join(", ") || "nicht gelesen"]] : [])] };
      }
      return null;
    },
    bezug(id) {
      let m;
      if ((m = /^sig\.(.+)$/.exec(id)) && sigNach.has(m[1])) { const s = sigNach.get(m[1]); return [...(s.jederSchritt ? [] : s.an.map((p) => `prof.${p}`)), ...(s.ziel ? [`abl.${s.ziel.ablauf}`] : [])]; }
      if ((m = /^abl\.(.+)$/.exec(id)) && ablNach.has(m[1])) { const a = ablNach.get(m[1]); return [...new Set([...a.schritte.filter((s) => s.p || s.ort).map((s) => s.ort || `prof.${s.p}`), ...a.weiter.map((x) => `abl.${x}`), ...signale.filter((s) => s.ziel && s.ziel.ablauf === a.id).map((s) => `sig.${s.typ}`)])]; }
      return [];
    } };

  let bedAlt = null, ratJetzt = () => ({});
  function einbauen({ adapter, gen, zs }) {
    if (!adapter || adapter._heute) return false;
    adapter._heute = true;
    bedAlt = adapter.bedingungen; const bed = adapter.bedingungen, rat = adapter.rattachement;
    const ratHeute = (() => { let w = null; return () => (w = w || (() => { const alt = tabelleAlt(rat); return { status: "Vorschlag, von der Inhaberin zu bestätigen", tabelle: rattachementHeute(alt, kat) }; })()); })();
    // la table d'hier, avant que l'hôte n'en retire les anciens Modelle (PL_APP.ohneAlt)
    function tabelleAlt(lesen) { const W = typeof window !== "undefined" ? window.PL_APP : null, s = W && W.ohneAlt; try { if (s) delete W.ohneAlt; return (lesen() || {}).tabelle || {}; } finally { if (s) W.ohneAlt = s; } }
    adapter.signale = () => signale;
    adapter.ablaeufe = () => ablaeufe;
    adapter.rattachement = ratHeute; ratJetzt = () => ratHeute().tabelle;
    adapter.bedingungen = () => bed().map((b) => ({ ...b, regeln: regelnHeute(b.regeln, signale) }));
    if (gen) {
      gen.signale = { signale: Object.fromEntries(signale.map((s) => [s.typ, { name: s.name, an: s.an, regel: "" }])) };
      gen.namen = { ...(gen.namen || {}), signale: { ...((gen.namen && gen.namen.signale) || {}), ...Object.fromEntries(Object.entries(FAKT_OHNE_SIGNAL).map(([t, x]) => [t, x.name])), ...Object.fromEntries(signale.map((s) => [s.typ, s.name])) } };
    }
    if (zs && Array.isArray(zs.SCHICHTEN)) zs.SCHICHTEN.unshift(schicht);
    return true;
  }
  /** Un signal joué pas à pas (p5-spiel.js#signalGeschichte y ajoute les signes du dessin). null : pas un signal d'aujourd'hui. */
  function signalSchritte(typ) {
    const s = sigNach.get(typ), x = FAKT_OHNE_SIGNAL[typ];
    if (!s && x) return { name: x.name, ziele: x.an.map((p) => `prof.${p}`), schritte: [{ art: "sinn", titel: x.name, text: "Der Zwilling erkennt es im Wochenplan." }, { art: "karte", titel: `Geht an: ${und(x.an.map(empfaengerName))}`, text: "Als Ausnahme in der Lage, ohne Glocke." }] };
    if (!s) return null;
    const ziele = s.an.map((p) => `prof.${p}`), a = s.ziel ? ablNach.get(s.ziel.ablauf) : null;
    return { name: s.name, ziele, schritte: [
      { art: "sinn", titel: `Signal: ${s.name}`, text: s.wann ? `Der Zwilling erkennt es: ${s.wann}.`.replace("..", ".") : "Der Zwilling erkennt es." },
      { art: "karte", titel: `Geht an: ${und(s.empfaenger) || "niemanden"}`, text: `Es kommt ${KANAL_WORT[s.kanal] || "an"}.` },
      s.ziel ? { art: "ablauf", titel: s.ziel.wirkung === "startet" ? `Startet: ${s.ziel.name}` : `Gehört zu: ${s.ziel.name}`, text: s.ziel.nr == null ? "Der Katalog von heute nennt den genauen Schritt nicht." : `Schritt ${s.ziel.nr}: ${s.ziel.titel}.`, spiel: a ? `abl:${s.ziel.ablauf}` : null, name: s.ziel.name }
        : { art: "ohne", titel: s.jederSchritt ? "Gilt für jeden Schritt" : "Startet keinen Ablauf", text: s.jederSchritt ? "Dieses Signal kommt bei jedem Schritt jedes Ablaufs vor." : "Es bleibt eine Meldung beim Empfänger." },
    ] };
  }
  // les déclencheurs du Netz visent encore les anciens ids : sous planspiel:t5_ablaeufe_spiel_1222, l'ancien id joue son remplaçant
  let ER = null; const ersatz = (id) => { if (!ER) { try { ER = spielAblAn() ? new Map(spielListe().filter((a) => a.ersetztDurch).map((a) => [a.id, a])) : new Map(); } catch { ER = new Map(); } } return ER.get(id) || null; };
  const H = { an: true, ersatz, zahlen, signale, ablaeufe, lohn: A0.lohn, vonProfil, signaleFuer: (p) => signale.filter((s) => s.an.includes(p)), signalSchritte, schicht, einbauen, faktName: (t) => (FAKT_OHNE_SIGNAL[t] || {}).name || null };
  H.fiche = ficheBauen({ H, traeger: wer, satz: signalSatz, tabelle: () => ratJetzt(), ortVon: (p) => (p === "mitarbeiter" || Object.prototype.hasOwnProperty.call(DROLE_LABEL, p) ? `prof.${p}` : null),
    regeln: (k) => { const b = bedAlt ? bedAlt().find((x) => x.key === k) : null; return b ? regelnHeute(b.regeln, signale) : null; } });
  return H;
}
