// ============================================================
//  24.12.2026 · T2 — DEUX GESTES JUGÉS « AVANT / APRÈS » (pas un événement du moteur : rechnen.js#nachherRechnen), avec la même ligne.
//   · « Jour copié », dans le bandeau « Wirkung dieser Änderung » (qui porte « Rückgängig ») : elle ne parle que si la copie laisse des heures
//     ouvertes, et propose alors ce qui les comble ; « Übernehmen » ouvre la feuille de l'app.
//   · « Schichttausch genehmigen » (Anträge) : la place de l'aperçu d'hier (`mehr`). « Übernehmen » met la solution directement à la place
//     de la personne qui rend sa Schicht (tauschGeste) ; l'Antrag reste à décider.
//  Pas lu : l'écran d'hier.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus } from "../einsatzsteuerung/besterPlan/sicht.js";
import { FolgenZeile, rechteJetzt, geldVon, wegWort, Getan } from "./FolgenVorGeste.jsx";
import { useWerDaZeichen } from "../../lib/verfuegbarkeit/zeichen1226.js"; import { merken } from "./getan.js"; import { useWeg, useGetan, direktTun } from "./direkt.js";
import { ohneAbwesenheitSchritt, tagDerSchicht, nachGeste, gesteStelle } from "./kette.js";
import { tageKurz } from "../../lib/tageKurz1224.js"; import { zweiOrteKommend, zweiOrteGruppen, zweiOrteTage } from "../../lib/planung/zweiOrte1224.js"; import { gleicherName } from "../../lib/format.js"; import { effektiveZelle } from "../../lib/schichtKern.js";

const keinEintrag = (x) => !/^Im Wochenplan eintragen/.test(String((x && x.text) || ""));
/** Le calcul après l'affichage, une fois par empreinte. → { e } : undefined (en route) | null (pas lu, ou pas le droit) | { sicht, r, stand, titelVon } */
function useNachher(schluessel, laden, R) {
  const [erg, setErg] = useState({ k: null, e: null }), lauf = useRef(0), wd = useWerDaZeichen();   // wd (A4 26.12) : « Wer ist da? » a changé
  useEffect(() => {
    if (schluessel == null || !R.lesen) return undefined;
    const nr = ++lauf.current; let lebt = true;
    const halt = imLeerlauf(async () => {
      let e = null;
      try { e = await laden(await geldVon(R.profil)); } catch (x) { console.warn("[folgen] nicht gerechnet", x); }
      if (lebt && nr === lauf.current) setErg({ k: schluessel, e: e || null });
    }, 1500);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel, R, wd]);
  const e = !R.lesen || schluessel == null ? null : erg.k === schluessel ? erg.e : undefined;
  const plan = useMemo(() => (e && e.r && e.sicht.art === "folgen" && e.sicht.loesung.da ? besterPlanSicht(e.r, { name: namenAus(e.stand), fahrzeug: fahrzeugeAus(e.stand), titelVon: e.titelVon || ((o) => o.titel) }) : null), [e]);
  // « Im Wochenplan eintragen » : le moteur le dit quand il ne connaît personne à remplacer ; c'est le pas lui-même, déjà nommé au-dessus (et la feuille le fait) — pas une deuxième tâche
  return { e, plan: useMemo(() => (plan ? { ...plan, klaeren: (plan.klaeren || []).filter(keinEintrag), fehlt: (plan.fehlt || []).filter(keinEintrag) } : null), [plan]) };
}

export default function FolgenKopie({ stand, zellen, rechnen = null, rechte = null, uebergeben = null, toast = () => {} }) {
  const R = useMemo(() => rechte || rechteJetzt(), [rechte]), [auf, setAuf] = useState(false);
  const { e, plan } = useNachher(stand, async (geld) => (rechnen || (await import("./rechnen.js")).kopieRechnen)({ woche: String(stand.tag), alt: stand.altWoche, neu: stand.neuWoche, zellen }, { geld }), R);
  const g = useMemo(() => { try { return plan && plan.art === "besser" ? gesteAus(e.r, plan, { ruf: `folgen-${Date.now()}` }) : null; } catch { return null; } }, [e, plan]);
  const g1 = useMemo(() => (g ? ohneAbwesenheitSchritt(g) : null), [g]), id = `kopie:${stand.id || stand.tag}`, weg = useWeg(e, g1, R.nehmen && !uebergeben), getan = useGetan(id);
  if (getan) return <Getan id={id} x={getan} geste="tag_kopiert" />;
  if (!e || e.sicht.art !== "folgen") return null;
  const nehmen = async () => {
    if (weg) { await direktTun({ id, weg }); return; }
    try { if (!(await (uebergeben || (await import("./rechnen.js")).folgenUebergeben)({ ...ohneAbwesenheitSchritt(g), titel: `${tt("Kopierter Tag")}: ${plan.titel}`.slice(0, 120) }))) toast(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."), "err"); }
    catch (x) { toast(x && x.message ? x.message : String(x), "err"); }
  };
  return <FolgenZeile sicht={e.sicht} plan={plan} geste="tag_kopiert" auf={auf} onAuf={() => setAuf(!auf)} onNehmen={R.nehmen && g ? nehmen : null} {...wegWort(weg)} />;
}

/** « Übernehmen » d'un Tausch : l'échange n'est pas au plan, la place porte encore la personne qui veut la rendre. La solution y entre donc À SA PLACE (`faelltAus`), sans passer par le collègue
 *  qui ne peut pas. Seulement quand la solution tient dans cette Schicht-là ; ailleurs, elle se lit. L'Antrag n'est pas touché : c'est à la personne qui décide. */
export function tauschGeste(e, plan, antrag, ruf) {
  const ref = (antrag && antrag.schichtRef) || {}, id = `${ref.weekTag}|${ref.block}|${ref.tag}`, tag = String((e && e.datum) || "");
  if (!plan || plan.art !== "besser" || !tag) return null;
  const g = gesteAus(e.r, plan, { ruf }); if (!g || !g.schichten.length || g.schichten.some((x) => x.id !== id)) return null;
  return { ...ohneAbwesenheitSchritt(g), titel: `${tt("Ersatz")}: ${plan.titel}`.slice(0, 120), faelltAus: [{ name: antrag.name, id: antrag.mitarbeiterId || "", von: tag, bis: tag }] };
}
/** « Übernehmen » d'une personne inscrite sur deux Baustellen à la même heure : elle garde l'une, la solution prend sa place sur l'autre. → { g, saetze } | null (la solution toucherait une autre Schicht : elle se lit). */
export function zweiOrteGeste(e, plan, gruppe, ruf) {
  if (!e || !plan || plan.art !== "besser") return null;
  const frei = new Set(gruppe.liste.map((k) => (k.a.id === e.frei.id || k.a.block === e.frei.block && k.a.weekTag === e.frei.weekTag ? k.a : k.b).id)), g = gesteAus(e.r, plan, { ruf }); if (!g || !g.schichten.length || g.schichten.some((x) => !frei.has(x.id))) return null;
  // qui prend SA place (même fonction, une par Schicht) ; les autres comblent ce qui manquait déjà là : ça ne se dit pas « von <Name> »
  const wer = new Map(), dazu = new Map(), merke = (m, n, d) => m.set(n, [...(m.get(n) || []), d]);
  for (const s of g.schichten) { const d = Number(s.id.split("|")[2]), i = Math.max(0, s.personen.findIndex((p) => gleicherName(p.funktion, e.frei.funktion))); s.personen.forEach((p, j) => merke(j === i ? wer : dazu, p.name, d)); }
  return { g: { ...ohneAbwesenheitSchritt(g), titel: `${tt("Ersatz")}: ${plan.titel}`.slice(0, 120), faelltAus: e.tage.map((t) => ({ name: gruppe.name, id: gruppe.maId || "", von: t, bis: t })) },
    saetze: [`${gruppe.name} bleibt auf ${e.bleibt.baustelle}.`, ...[...wer].map(([n, d]) => `${n} übernimmt ${e.frei.baustelle}, ${tageKurz(d, tt)}, von ${gruppe.name}.`), ...[...dazu].map(([n, d]) => `${n} springt dort außerdem ein, ${tageKurz(d, tt)}.`)] };
}
/** « Zu tun » (Planungsassistent) : une ligne par personne et par paire de Baustellen, les jours qui viennent (le passé se lit, il ne se règle plus ici). */
export function FolgenZweiOrte({ week, nur = null, jetzt = null, rechnen = null, rechte = null, uebergeben = null, toast = () => {} }) {
  const gruppen = useMemo(() => zweiOrteGruppen(zweiOrteKommend({ week, nur, jetzt })), [week, nur, jetzt]);
  return gruppen.map((g) => <EinKonflikt key={g.id} g={g} week={week} {...{ rechnen, rechte, uebergeben, toast }} />);
}
function EinKonflikt({ g, week, rechnen, rechte, uebergeben, toast }) {
  const R = useMemo(() => rechte || rechteJetzt(), [rechte]), [auf, setAuf] = useState(false);
  const k = useMemo(() => JSON.stringify([g, week.stand || "", (week.blocks || []).map((b) => (b.pers || []).map((z) => (z.perDay || []).map((c) => (c ? effektiveZelle(c).name : ""))))]), [g, week]);
  const { e, plan } = useNachher(k, async (geld) => (rechnen || (await import("./rechnen.js")).zweiOrteRechnen)(g, { geld }), R);
  const z = useMemo(() => { try { return e && plan ? zweiOrteGeste(e, plan, g, `folgen-${Date.now()}`) : null; } catch { return null; } }, [e, plan, g]);
  const fall = `${g.name}, ${zweiOrteTage(g, tt)}: ${g.a.baustelle} ${g.a.zeit} ${tt("und")} ${g.b.baustelle} ${g.b.zeit}`;
  const weg = useWeg(e, z ? z.g : null, R.nehmen && !uebergeben), id = `zwei:${g.id}`, getan = useGetan(id);
  if (getan) return <Getan id={id} x={getan} geste="zwei_orte" />;
  if (!e) return e === undefined ? <FolgenZeile sicht={{ art: "rechnet" }} geste="zwei_orte" /> : null;
  const nehmen = async () => {
    if (weg) { await direktTun({ id, weg }); return; }
    try { if (!(await (uebergeben || (await import("./rechnen.js")).folgenUebergeben)(z.g))) toast(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."), "err"); }
    catch (x) { toast(x && x.message ? x.message : String(x), "err"); }
  };
  return <FolgenZeile sicht={e.sicht} plan={plan} zwei={z ? [...z.saetze, ...(weg ? weg.folgen.map((x) => `${x}.`) : [])] : null} geste="zwei_orte" fall={fall} auf={auf} onAuf={() => setAuf(!auf)} onNehmen={R.nehmen && z ? nehmen : null} {...wegWort(weg, { ohneFolgen: true })} />;
}
/** La solution touche une DEUXIÈME Schicht : le collègue peut prendre la place, mais il en perd une autre (repos trop court …), et c'est elle que la solution remplit. Il faut donc les deux : l'échange, puis
 *  l'Ersatz dans la Schicht du collègue. → { g, saetze: [les deux changements, en clair] } | null (un seul changement, ou une Schicht que le collègue ne tient pas : ça se lit, sans bouton). */
export function tauschBeide(e, plan, antrag, ruf) {
  const a = antrag || {}, ref = a.schichtRef || {}, id = `${ref.weekTag}|${ref.block}|${ref.tag}`, ziel = e && e.ziel, weeks = (e && e.stand && e.stand.weeks) || [];
  if (!plan || plan.art !== "besser" || !ziel || !e.datum || e.gesperrt) return null;
  const g = gesteAus(e.r, plan, { ruf }); if (!g || !g.schichten.length) return null;
  const faelltAus = [];
  for (const s of g.schichten) {
    const [tag, b, d] = s.id.split("|"), w = weeks.find((x) => x && String(x.tag) === tag), von = tagDerSchicht(s.id, weeks), leute = (((w && w.blocks) || [])[Number(b)] || {}).pers || [];
    if (s.id === id || !von || !leute.some((z) => { const c = z && z.perDay && z.perDay[Number(d)]; return c && gleicherName(effektiveZelle(c).name, ziel.name); })) return null;
    faelltAus.push({ name: ziel.name, id: ziel.id || "", von, bis: von });
  }
  const tagWort = (t) => `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(`${t}T12:00:00Z`).getUTCDay()]} ${t.slice(8, 10)}.${t.slice(5, 7)}.`;
  const saetze = [`${ziel.name} übernimmt ${tagWort(e.datum)}${ref.baustelle ? `, ${ref.baustelle},` : ""} von ${a.name}.`,
    ...g.schichten.filter((s) => s.personen.length).map((s) => `${s.personen.map((q) => q.name).join(" und ")} ${s.personen.length === 1 ? "übernimmt" : "übernehmen"} ${tagWort(tagDerSchicht(s.id, weeks))}, ${s.bau}, von ${ziel.name}.`)];
  return saetze.length < 2 ? null : { g: { ...ohneAbwesenheitSchritt(g), titel: `${tt("Ersatz")}: ${plan.titel}`.slice(0, 120), faelltAus }, saetze };
}
/** Le collègue est-il à la place de la demande, dans la semaine de l'app ? */
const tauschSteht = (weeks, ref, name) => { const w = (weeks || []).find((x) => x && String(x.tag) === String(ref.weekTag)), c = ((((((w || {}).blocks || [])[ref.block] || {}).pers || [])[ref.pi] || {}).perDay || [])[ref.tag]; return !!c && gleicherName(effektiveZelle(c).name, name); };
/** « Antrag ablehnen, Ersatz ist gefunden » : la Notiz (obligatoire pour refuser) et le bouton « Ablehnen » de la carte, avec sa question. Une Notiz déjà écrite reste. */
async function ablehnenMitGrund(el) {
  const karte = el.closest(".kf-item"), feld = karte && karte.querySelector("textarea"), knopf = () => karte.querySelector('[data-geste="antrag-ablehnen"]');
  if (!feld || !knopf()) return "Diese Entscheidung ist hier gerade nicht möglich.";
  if (!feld.value.trim()) { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(feld, tt("Ersatz ist gefunden.")); feld.dispatchEvent(new Event("input", { bubbles: true })); await new Promise((ok) => setTimeout(ok, 60)); }
  const k = knopf(); if (!k || k.disabled) return (k && k.title) || "Diese Entscheidung ist hier gerade nicht möglich.";
  k.click(); return "";
}
const platzVon = (a, e) => { const r = a.schichtRef || {}; return { id: `${r.weekTag}|${r.block}|${r.tag}`, bau: r.baustelle || "", iso: e.datum, von: { name: a.name, id: a.mitarbeiterId || "" }, ziel: e.ziel }; };
/** Au-dessus des demandes : ce que l'appui a fait, et son seul « Rückgängig ». La carte, elle, est passée dans une autre liste. */
export function TauschGetan({ liste, zurueck = null }) {
  const [laeuft, setLaeuft] = useState("");
  const weg = async (id, x) => { if (laeuft) return; setLaeuft(id); try { const nein = await (zurueck || (await import("./tauschLoesen.js")).tauschZurueck)(x); merken(id, { art: "tausch", text: nein || tt("Zurückgenommen.") }); } catch (f) { merken(id, { ...x, text: `${x.text} ${(f && f.message) || f}` }); } finally { setLaeuft(""); } };
  return liste.map(([id, x]) => <FolgenZeile key={id} sicht={{ art: "ruhig", satz: x.text }} geste="tausch_getan" onNehmen={x.erg ? () => weg(id, x) : null} nehmenText={laeuft === id ? "Einen Moment …" : "Rückgängig"} leise />);
}
export function FolgenTausch({ antrag, mehr = null, rechnen = null, rechte = null, uebergeben = null, toast = () => {} }) {
  const R = useMemo(() => rechte || rechteJetzt(), [rechte]), [auf, setAuf] = useState(false), [hinweis, setHinweis] = useState("");
  const a = antrag || {}, k = JSON.stringify([a.id, a.schichtRef, a.name, a.mitarbeiterId, a.zielMitarbeiterId]);
  const { e, plan } = useNachher(k, async (geld) => (rechnen || (await import("./rechnen.js")).tauschRechnen)(a, { geld }), R);
  const g = useMemo(() => { try { return e && plan ? tauschGeste(e, plan, a, `folgen-${Date.now()}`) : null; } catch { return null; } }, [e, plan]);   // eslint-disable-line react-hooks/exhaustive-deps
  const zwei = useMemo(() => { try { return e && plan && !g ? tauschBeide(e, plan, a, `folgen-${Date.now()}`) : null; } catch { return null; } }, [e, plan, g]);   // eslint-disable-line react-hooks/exhaustive-deps
  // « Der Zwilling löst » : le chemin (lit, voiture) est prêt avant l'appui, et il est dit ; sans lui, la feuille d'hier
  const weg = useWeg(e, g || (zwei && zwei.g) || null, R.nehmen && !uebergeben, zwei ? platzVon(a, e) : null), direkt = !!weg, laeuft = useRef(false);
  const jetztTun = async (getauscht) => { merken(a.id, { art: "tausch", text: tt("Der Ersatz wird eingesetzt …") });
    try { merken(a.id, await (await import("./tauschLoesen.js")).tauschTun({ antrag: a, weg, getauscht })); } catch (x) { merken(a.id, { art: "tausch", text: `${getauscht ? `${tt("Der Tausch steht im Plan, der Ersatz nicht")}: ` : ""}${(x && x.message) || x}` }); } return true; };
  if (e === undefined) return <FolgenZeile sicht={{ art: "rechnet" }} geste="tausch" mehr={mehr} />;
  if (!e) return mehr;
  if (e.sicht.ersatz) return <FolgenZeile sicht={e.sicht} geste="tausch" hinweis={hinweis} nehmenText="Antrag ablehnen, Ersatz ist gefunden" onNehmen={R.nehmen ? async (ev) => setHinweis(await ablehnenMitGrund(ev.currentTarget)) : null} />;
  // zwei Änderungen : zuerst der Tausch auf seinem eigenen Weg (« Genehmigen », seine Frage, « im Plan eintragen »), dann das Blatt für den Ersatz. Kommt der Tausch nicht in den Plan, öffnet sich nichts
  const beide = async (ev) => {
    const st = gesteStelle(ev.currentTarget, "tausch"), ref = a.schichtRef || {};
    if (!st || st.gesperrt) { setAuf(false); setHinweis((st && st.gesperrt) || "Diese Entscheidung ist hier gerade nicht möglich."); return; }
    setHinweis("");
    try {
      const f = uebergeben || (await import("./rechnen.js")).folgenUebergeben, PL = await import("../../data/repositories/planung.js"), ort = window.location.pathname; let gesehen = 0;
      st.knopf.click();
      const r = await nachGeste({ takt: 1200, bleibt: () => window.location.pathname === ort, dann: () => (weg ? jetztTun(zwei.saetze[0]) : f(zwei.g)), istDa: async () => {
        if (tauschSteht([await PL.planungRepository.readWeek(ref.weekTag, { basis: false })], ref, e.ziel.name)) return true;   // relu là où l'app l'écrit
        // l'Autopilot inscrit l'échange accordé tout seul ; sans lui, « Tausch jetzt im Plan eintragen » attend sur la carte : appuyé une fois, après quelques passages
        const k = [...document.querySelectorAll('[data-geste="antrag-tausch-eintragen"]')].find((x) => x.dataset.id === String(a.id) && !x.disabled);
        if (k && (gesehen += 1) === 4) k.click();
        return false;
      } });
      if (r.art === "offen" && !r.wert) toast(tt("Genehmigt. Der Ersatz lässt sich hier gerade nicht übernehmen: er steht in der Einsatzsteuerung."), "err");
    } catch (x) { toast(x && x.message ? x.message : String(x), "err"); }
  };
  if (zwei) return <FolgenZeile sicht={e.sicht} plan={plan} zwei={[...zwei.saetze, ...(weg ? weg.folgen.map((x) => `${x}.`) : [])]} geste="tausch" fall="Wenn genehmigt" hinweis={hinweis} auf={auf} onAuf={() => setAuf(!auf)} nehmenText="Genehmigen und Ersatz übernehmen" onNehmen={R.nehmen ? beide : null} />;
  const nehmen = async () => {
    if (weg) { if (laeuft.current) return; laeuft.current = true; try { await jetztTun(""); } finally { laeuft.current = false; } return; }
    try { if (!(await (uebergeben || (await import("./rechnen.js")).folgenUebergeben)(g))) toast(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."), "err"); }
    catch (x) { toast(x && x.message ? x.message : String(x), "err"); }
  };
  const mitWeg = plan && R.nehmen && g ? { ...plan, klaeren: [...plan.klaeren, ...(weg ? weg.folgen.map((text) => ({ text })) : []), { text: `${weg ? "Der Knopf" : "„Übernehmen“"} trägt den Ersatz direkt für ${a.name} ein. Der Antrag bleibt offen: danach steht hier „Antrag ablehnen, Ersatz ist gefunden“.` }] } : plan;
  // une seule voix : dès que cette ligne parle, l'aperçu d'hier se retire (il reste quand rien n'est lu)
  return <FolgenZeile sicht={e.sicht} plan={mitWeg} geste="tausch" fall={e.gesperrt ? "" : "Wenn genehmigt"} auf={auf} onAuf={() => setAuf(!auf)} onNehmen={R.nehmen && g ? nehmen : null} {...wegWort(weg, { ohneFolgen: true })} />;
}
