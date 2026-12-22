// ============================================================
//  PLANSPIEL 1222 · K10 — LES QUATRE DÉCISIONS DANS LA VILLE (concept V2 1.2, 7.3 à 7.6). Clé planspiel:ville_entscheidungen_1222
//  (compte4/lots/ville-entscheidungen.js ; AUS : ce fichier n'est jamais chargé). Fiche : docs/schalter/planspiel-ville-entscheidungen-1222.md.
//  Complète les fiches existantes (« Überblick », la fiche d'une Baustelle, les lieux où l'on décide) ; rien n'est remplacé.
//  Le calcul se fait après la peinture, une fois par version de l'état ; seul un clic ouvre un écran de l'app, qui garde ses droits.
// ============================================================
import { zuSchirm } from "../../../../suche/ziel.js";
import { antwortPruefen } from "../../../../v2/personal/antwortTor.js";
import { wocheHolen, standVersion } from "./daten.js";
import { dienstModell, eingabeVon, std } from "./dienst.js";
import { auftragGang } from "./auftragGang.js";
import { auftragBlock } from "./malenAuftrag.js";
import { lageGang } from "./lageGang.js";
import { lageBlock } from "./malenLage.js";
import { verbessernGang } from "./verbessernGang.js";
import { verbessernBlock } from "./malenVerbessern.js";
import { dienstBlock, esc, h4, klappe, kopf, satz, STIL } from "./malen.js";

export const ANSICHTEN = Object.freeze(["plan", "unbest", "fuhrpark", "material", "unterkunft"]);
/** Les quatre décisions (1.2) : où elles se prennent dans la ville. */
export const ENTSCHEIDUNGEN = Object.freeze([
  { id: "auftrag", titel: "Einen Auftrag annehmen", frage: "Schaffen wir ihn zusätzlich, und was sagen wir dem Kunden?", orte: ["prof.projektmanager"] },
  { id: "dienst", titel: "Den Dienst halten", frage: "Welche Teams stehen, welche wackeln, und was hilft?", orte: ["prof.einsatzleiter", "prof.teamleiter"] },
  { id: "lage", titel: "Die Lage wiederherstellen", frage: "Jemand fällt aus: was geht noch, wie sicher und bis wann?", orte: ["rk.stoerung"] },
  { id: "verbessern", titel: "Das Unternehmen verbessern", frage: "Was fehlt immer wieder, und welcher Weg bringt am meisten?", orte: ["prof.chefin"] },
]);

export function anlegen({ fenster = window, holen = wocheHolen, version = standVersion, spaeter = (f) => setTimeout(f, 30), oeffnen = zuSchirm } = {}) {
  const Z = { v: null, wert: null, plan: false, auf: new Set() };
  const dok = fenster.document;
  function rechnen() {
    const v = version(); let wert;
    try { const h = holen(); wert = h.grund ? h : { ...h, dienst: dienstModell(h.w, h.verdikte, h) }; }
    catch (e) { console.error(e); wert = { grund: "Die Woche konnte nicht gerechnet werden. Nichts wird angenommen." }; }
    Object.assign(Z, { v, wert, plan: false }); neu();
  }
  function stand() {
    if (Z.v !== version() && !Z.plan) { Z.plan = true; spaeter(rechnen); }
    return Z.wert;
  }
  const auftrag = auftragGang({ holen, spaeter, neu: () => neu() });
  const lage = lageGang({ spaeter, neu: () => neu() });
  const verbessern = verbessernGang({ spaeter, neu: () => neu() });
  const INHALT = { verbessern: (s) => verbessernBlock(verbessern.sicht(s), Z.auf), lage: (s) => lageBlock(lage.sicht(s), Z.auf), auftrag: (s) => auftragBlock(auftrag.sicht(s), Z.auf), dienst: (s) => dienstBlock(s.dienst, Z.auf) };
  function inhalt(platz) {
    const s = stand(), [art, name] = [platz.split("|")[0], platz.slice(platz.indexOf("|") + 1)];
    const titel = h4(art === "bau" ? "Steht das ganze Team?" : art === "ort" ? "Hier wird entschieden" : "Was entscheidest du?");
    if (!s) return titel + satz("Die Woche wird gerechnet …", "pl-hinweis");
    if (s.grund) return titel + satz(s.grund);
    if (art === "bau") return titel + dienstBlock(s.dienst, Z.auf, { bau: name });
    return titel + ENTSCHEIDUNGEN.filter((e) => art === "alle" || e.id === name).map((e) => klappe(`e:${e.id}`, Z.auf, kopf(e.titel, e.frage), INHALT[e.id](s))).join("");
  }
  const huelle = (platz) => `<div class="pl-echt pl-eng k10" data-k10="${esc(platz)}">${inhalt(platz)}</div>`;
  function neu() { for (const el of dok.querySelectorAll("[data-k10]")) el.innerHTML = inhalt(el.getAttribute("data-k10")); }

  function antwort(zi, pi) {
    const s = Z.wert, z = s && s.dienst && s.dienst.zeilen[zi], p = z && z.posten[pi]; if (!p) return;
    let r = null; try { r = antwortPruefen(eingabeVon(s.w.l), { ressourceId: p.id }); } catch (e) { console.error(e); }
    const x = r && r.personen[0], sagen = (f, wort) => { const n = f.wechsel.filter((y) => y.engagementId === z.id)[0], w = { bereit: "bereit", zu_bestaetigen: "weiter zu bestätigen", nicht_moeglich: "nicht möglich" };
      return `Sagt ${p.wer} ${wort}: dieser Einsatz ${n ? `wird ${w[n.nachher]}` : "ändert sich nicht"}. In der Woche stehen dann ${std(f.minutenBereit)} bereit${f.postenFehlend ? `, ${f.postenFehlend} ${f.postenFehlend === 1 ? "Posten fehlt" : "Posten fehlen"}` : ""}.`; };
    p.antwort = x ? { zusage: sagen(x.zusage, "zu"), absage: sagen(x.absage, "ab") } : { zusage: "Hier geht es nicht um eine offene Zusage der Person.", absage: p.vorbehalt ? `Offen ist: ${p.vorbehalt}.` : "" };
    neu();
  }
  function tat(t) {
    const [was, a, b] = t.split(":");
    if (was === "auf" && ANSICHTEN.includes(a)) oeffnen(a, "");
    else if (was === "antwort") antwort(+a, +b);
    else if (was === "l") lage.tat(t.split(":").slice(1));
    else if (was === "v") verbessern.tat(t.split(":").slice(1));
    else if (was === "a") auftrag.tat(t.split(":").slice(1));
  }

  /** Enveloppe les fiches de la ville, une seule fois par ville démarrée. */
  function einhaengen() {
    const PL = fenster.PL, wurzel = fenster.PL_WURZEL;
    if (!PL || !PL.app || !wurzel || PL.app._k10) return !!(PL && PL.app && PL.app._k10);
    PL.app._k10 = true;
    const blatt0 = PL.app.blatt, frage0 = PL.app.frage;
    PL.app.blatt = (id, reiter) => {
      const b = blatt0(id, reiter); if (!b || typeof id !== "string" || (reiter && reiter !== "was")) return b;
      const e = ENTSCHEIDUNGEN.find((x) => x.orte.includes(id)), platz = /^bau\./.test(id) && b.name ? `bau|${b.name}` : e ? `ort|${e.id}` : null;
      return platz ? { ...b, inhalt: `${b.inhalt || ""}${huelle(platz)}`, keine: false } : b;
    };
    PL.app.frage = (f) => { const r = frage0(f); return f === "ueberblick" && Array.isArray(r) ? [r[0], r[1], `${huelle("alle|")}${r[2] || ""}`] : r; };
    if (!dok.getElementById("ps1222-k10")) { const s = dok.createElement("style"); s.id = "ps1222-k10"; s.textContent = STIL; dok.head.appendChild(s); }
    wurzel.addEventListener("click", (ev) => { const k = ev.target && ev.target.closest ? ev.target.closest("[data-k10-tat]") : null; if (k) { ev.stopPropagation(); tat(k.getAttribute("data-k10-tat")); } });
    wurzel.addEventListener("toggle", (ev) => { const d = ev.target, k = d && d.getAttribute ? d.getAttribute("data-k10-auf") : null; if (k) Z.auf[d.open ? "add" : "delete"](k); }, true);
    return true;
  }
  return { einhaengen, neu, inhalt, tat, Z, auftrag, lage, verbessern };
}

let EINS = null;
/** Appelé avant chaque lecture de la ville : la première fois la ville peut ne pas être démarrée, on attend au plus 20 s. */
export function montieren(app, { fenster = window, neuMalen = () => import("../../neuMalen.js").then((m) => m.neuMalen()) } = {}) {
  if (!app) return null;
  EINS = EINS || anlegen({ fenster });
  const versuch = (n) => { if (EINS.einhaengen()) { if (!EINS.gemalt) { EINS.gemalt = true; neuMalen(); } else EINS.neu(); } else if (n > 0) setTimeout(() => versuch(n - 1), 250); };
  versuch(80);
  return EINS;
}
