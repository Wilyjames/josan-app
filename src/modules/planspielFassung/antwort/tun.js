// PLANSPIEL-FASSUNG · ANTWORT — lire, puis faire ce qu'un humain a confirmé : jaSagen, vorschlagAnnehmen, neinSagen, rueckgaengigMachen de la Vernetzung, rien d'autre. PUR (les portes sont données).
//  Mêmes droits, même trace que « Aufträge des Zwillings » dans « Mein Zwilling ». Le résultat est relu au serveur quand une réponse manque.
import { fuerAlle } from "../../zwillingNeu/mein/auftraege.js";
import { OFFEN, WARUM, fragenAus } from "./vertrag.js";

/** → { gelesen: true, gruppen, lohn } | { gelesen: false, code }. Un état après l'autre : la limite du serveur (200, puis 1 000) vaut alors pour chacun. */
export async function lesen(P) {
  try {
    if (!P.an()) return { gelesen: false, code: "aus" };
    const [zustaendig, ...l] = await Promise.all([P.zustaendig().catch(() => null), ...OFFEN.map((s) => P.auftraege.lesen({ p_status: [s] })), P.gestenLaden()]), listen = Object.fromEntries(OFFEN.map((s, i) => [s, l[i]]));
    const weg = OFFEN.map((s) => listen[s]).find((x) => !Array.isArray(x)); if (weg !== undefined || OFFEN.some((s) => !Array.isArray(listen[s]))) return { gelesen: false, code: (weg && weg.code) || "" };
    return { gelesen: true, ...fragenAus(listen, { gesteVon: P.gesteVon, zustaendig, zusatz: P.zusatz }) };
  } catch { return { gelesen: false, code: "" }; }
}
const n = (x) => `${x} ${x === 1 ? "Auftrag" : "Aufträge"}`;
const FERTIG = { ja: "ausgeführt", nein: "abgelehnt", einspruch: "gestoppt" };
const GRUND = { kein_recht: "Dein Profil darf diesen Schritt nicht.", ohne_ausfuehrer: "Die App kann diesen Schritt nicht selbst ausführen.", fehler: "Der Schritt ist nicht gelungen. Bitte erledige ihn selbst: Der Zwilling versucht es nicht noch einmal.", aus: WARUM.aus, vergeben: "Ein anderes Gerät hat ihn gerade." };
/**
 * @param l les ordres cochés par la personne ; @param weiter (faits) → l'avancement
 * @returns { stand: "ganz" | "teilweise" | "nichts", satz, fertig: [id] }
 */
export async function antwortTun(P, l, tun, { grund = "", weiter = null } = {}) {
  let letzter = null; const ok = [], ZIEL = (a) => (tun === "ja" ? "ausgefuehrt" : tun === "einspruch" ? "einspruch" : a.status === "vorschlag" ? "verworfen" : "abgelehnt");
  // la réponse s'est peut-être perdue en route : le serveur sait ce qu'il en est, et les suivants continuent
  const verloren = (r) => !r || (r.grund === "server" && !["42501", "22023", "55000", "PT409"].includes(r.code));
  const f = async (a) => {
    let r = await (tun === "ja" ? (a.status === "vorschlag" ? P.vorschlagAnnehmen : P.jaSagen)(a, {}, P.auftraege) : P.neinSagen(a, grund, P.auftraege)), unklar = false;
    if (verloren(r)) { const da = await P.auftraege.lesen({ p_status: [ZIEL(a)] }).catch(() => null); if (!Array.isArray(da)) unklar = true; else if (da.some((x) => x.id === a.id)) r = { lief: true }; }
    if (r && r.lief) ok.push(a.id); else letzter = { r, unklar }; return r;
  };
  const r = await fuerAlle(l, f, { gleichzeitig: 1, weiter });
  const halt = r.gehalten ? ` ${n(r.gehalten)}: Dein Ja ist gespeichert. Der Bereich ist gestoppt, ausgeführt wird nach „Wieder starten“.` : "";
  if (!r.gestoppt) return { stand: "ganz", satz: `${r.fertig || !halt ? `${n(r.fertig)} ${FERTIG[tun]}.` : ""}${halt}`.trim(), fertig: ok };
  const weil = letzter.unklar ? "Ob der nächste gespeichert ist, ist nicht gelesen." : (letzter.r && (letzter.r.text || GRUND[letzter.r.grund] || (letzter.r.code === "22023" ? "Das hat schon jemand beantwortet." : letzter.r.code && WARUM[letzter.r.code]))) || "Der Server hat nicht geantwortet.";
  // 24.12 : celui dont on ne sait rien n'est pas « noch offen » : le redire le ferait peut-être deux fois
  const vage = letzter.unklar || (letzter.r && (["unklar", "wartet"].includes(letzter.r.grund) || (letzter.r.grund === "server" && !!letzter.r.text))) ? 1 : 0, weg = !vage && letzter.r && letzter.r.code === "22023" ? 1 : 0, bleibt = r.offen - vage - weg;
  const rest = `${vage ? ` ${n(1)} ist nicht bestätigt.` : ""}${bleibt > 0 ? ` ${n(bleibt)} ${bleibt === 1 ? "ist" : "sind"} noch offen.` : ""}`;
  return r.fertig || r.gehalten ? { stand: "teilweise", satz: `${r.fertig ? `${n(r.fertig)} ${FERTIG[tun]}.` : ""}${halt} ${weil}${rest}`.trim(), fertig: ok } : { stand: "nichts", satz: `${weil}${rest}`.trim(), fertig: ok };
}
/** « Rückgängig » pour ce qui vient d'être fait. Les ordres sont relus : le serveur dit ce qui est vraiment exécuté. */
export async function zurueck(P, ids) {
  const l = await P.auftraege.lesen({ p_status: ["ausgefuehrt"] }).catch(() => null); if (!Array.isArray(l)) return { stand: "nichts", satz: "Nicht gelesen, was ausgeführt ist. Nichts wurde zurückgenommen." };
  let stumm = ""; const da = l.filter((a) => ids.includes(a.id)), r = await fuerAlle(da, async (a) => { const x = await P.rueckgaengigMachen(a, {}, P.auftraege); if (x && !x.lief && x.text) stumm = x.text; return x; });
  if (stumm) return { stand: r.fertig ? "teilweise" : "nichts", satz: `${stumm}${r.fertig ? ` ${n(r.fertig)} zurückgenommen.` : ""}` };
  return r.fertig === ids.length ? { stand: "zurueck", satz: `${n(r.fertig)} zurückgenommen.` } : { stand: r.fertig ? "teilweise" : "nichts", satz: `${n(r.fertig)} zurückgenommen, ${ids.length - r.fertig} nicht. Bitte sieh in „Mein Überblick“ nach.` };
}
