// Scène de banc du plan B (bancs et captures) : les vraies vues, la donnée INVENTÉE de STUNDE (_probe.js), le catalogue public du dépôt.
// Aucune base, aucun réseau. Jamais importée par l'app.
import { createRoot } from "react-dom/client";
import katalog from "../../../../../../../docs/planspiel-1215/katalog-1213.json";
import { probeStand } from "../../stunde/_probe.js";
import { PLAN_DESIGN_CSS } from "../../design/stil.js";
import PlanB from "../PlanB.jsx";
import MeinZwilling from "../MeinZwilling.jsx";
import { modell } from "../teil.js";
import { stadtMontieren } from "../stadt.jsx";
import { PROFILE } from "../daten.js";
import { FUNKTIONEN } from "../funktionen.js";
import { spielLeeren, spielSetzen } from "../spiel.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { STOERUNGEN } from "../regelkreis.js";
import { PROFIL_REGELKREISE } from "../../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { regelVon } from "../../../../../../lib/entscheidungen.js";

import { ruhig } from "./_schirm.js";

const HEUTE = "2026-12-22";
schalterLeserSetzen(() => ({ "planspiel:plan_konzept_1222": "an" }));   // sonst zeigt die Hand nichts
const VERTRETUNG = { einsatzleiter: "teamleiter", teamleiter: "einsatzleiter", lnb: "projektmanager", lohn: "verwaltung", fuhrpark: "material", chefin: "master" };
const app = { _heute: HEUTE, _p22Schirme: ruhig(), _q: { karte: {}, katalog: { zeilen: katalog.zeilen, vertretungen: PROFILE.map((p) => ({ profil: p, abwesend: false, vertretung: VERTRETUNG[p] || null })) },
  autonomie: { zeilen: katalog.zeilen.map((z, i) => ({ id: z.id, stufe: 1 + (i % 4), grenze: 4 })) } } };
// un plan de Vertretung INVENTÉ : personnes « Person A » … ; deux trous, trois remplacements
const planProbe = () => { const ids = FUNKTIONEN.map((f) => f.id), wer = (i) => `u${i % 9}`;
  return { von: HEUTE, bis: "2027-01-18", funktionen: ids.map((id) => ({ id, name: "" })), kann_nicht: [], fenster: [{ profil_id: "u1", von: "2026-12-21", bis: "2026-12-30" }],
    raenge: ids.map((id, i) => ({ funktion_id: id, profil_id: wer(i + 4), rang: 1, gueltig_ab: "2026-01-01" })),
    tage: ids.map((id, i) => ({ funktion_id: id, datum: HEUTE, werktag: true, konflikt: false, traeger: i === 5 ? null : wer(i) === "u1" ? wer(i + 4) : wer(i), art: i === 5 ? "ungedeckt" : wer(i) === "u1" ? "vertretung" : "haupt" })) }; };
const stammProbe = () => ({ zuordnungen: FUNKTIONEN.map((f, i) => ({ funktion_id: f.id, profil_id: `u${i % 9}`, art: "haupt", gueltig_ab: "2026-01-01" })) });
const NAMEN = Object.fromEntries("ABCDEFGHI".split("").map((b, i) => [`u${i}`, `Person ${b}`]));
// une file INVENTÉE par profil, tirée de ses propres règles (objectifs, Störungen) : deux cas de la première règle, un cas de deux autres ; les heures d'une partie seulement
const regelnVon = (p) => [...new Set([...PROFIL_REGELKREISE[p].ziele.flatMap((z) => z.regeln), ...STOERUNGEN[p].flatMap((x) => x.regeln)])].filter(regelVon);
const file = (p) => regelnVon(p).slice(0, 3).flatMap((regel, i) => Array.from({ length: i ? 1 : 2 }, (_, j) => ({ id: `f${i}${j}`, regel, sid: i < 2 ? `s0${i + j + 1}` : null, baustelle: `Musterbaustelle ${i + j + 1}`, tag: "2026-12-22", person: null, anzahl: 1, nichtGemessen: false })));
const zieleProbe = (p) => { const r = file(p).map((x) => x.regel); return PROFIL_REGELKREISE[p].ziele.map((z) => { const n = r.filter((x) => z.regeln.includes(x)).length; return { id: z.id, text: z.text, stand: !z.regeln.length ? "nicht_messbar" : n ? "abweichung" : "erreicht", spaet: n, grund: null }; }); };
const standBauen = () => { const s = probeStand(), p = o.profil || "chefin", fertig = o.fertig === true; if (o.fakten === false) return s;
  Object.assign(s.profile.find((x) => x.key === p), { ziele: fertig ? zieleProbe(p).map((z) => ({ ...z, stand: "erreicht", spaet: 0 })) : zieleProbe(p), alleWahr: fertig, aktionen: fertig ? [] : file(p).slice(0, 3).map((x, i) => ({ regel: x.regel, text: "probe", anzahl: 1, stunden: i < 2 ? 8 : null })) }); return s; };

let was = "planb", o = {};
const kBauen = () => ({ app: Object.assign(app, { _profil: o.profil || "chefin", faelleLesen: () => (o.fakten === false || o.leer ? null : o.fertig ? [] : file(o.profil || "chefin")) }) && o.leer ? { _q: {}, _heute: HEUTE } : app, profil: o.profil || "chefin", stand: o.leer ? null : standBauen(), zoom: { stufe: "profil", id: o.id || null },
  zoomen: (s, id) => { window.ZOOM = [s, id]; }, neu: () => { window.NEU = (window.NEU || 0) + 1; zeichnen(); } });
const zeichnen = () => { const k = kBauen(); wurzel.render(was === "mein" ? <MeinZwilling k={k} /> : <PlanB k={k} />); };
window.modell = () => modell(kBauen());
let wurzel = null;
window.malen = (was1, o1 = {}) => {
  was = was1; o = o1;
  spielLeeren();
  spielSetzen({ funktionen: o.leer ? { heute: HEUTE } : { heute: HEUTE, vertretungsplan: planProbe(), stamm: stammProbe(), namen: NAMEN }, ...(o.wahl || {}) });
  if (!document.getElementById("d")) { const s = document.createElement("style"); s.id = "d"; s.textContent = PLAN_DESIGN_CSS; document.head.append(s); }
  window.PL_SEITE = null; if (wurzel) wurzel.unmount(); document.body.innerHTML = '<div class="psd-wurzel" data-nacht style="background:var(--psd-grund);padding:1rem"></div>';
  wurzel = createRoot(document.body.firstChild); zeichnen();
};
window.waehlen = (x) => spielSetzen(x);
// une fausse ville : le même panneau que planspiel.gen.js (.pl-seite, .pl-frage, .pl-blatt), repeint par innerHTML comme elle le fait
window.stadt = (st) => {
  spielLeeren(); o = { profil: st.ich || "lnb" }; window.ST = { frage: null, ich: "lnb", karte: null, zeile: null, ...st };
  document.body.innerHTML = '<div class="ps1215" style="background:#08121B"><aside class="pl-seite"><div class="pl-blatt"></div><div class="pl-frage"></div></aside></div>';
  window.PL = { kat: () => katalog.zeilen };
  window.PL_SEITE = { stand: () => window.ST, oeffne: (id) => { window.ST = { ...window.ST, karte: id }; window.repeindre(); }, frage: (f) => { window.ST = { ...window.ST, frage: f, karte: null, zeile: null }; window.repeindre(); } };
  window.repeindre = () => { const s = window.ST, karte = s.karte || s.zeile != null, el = document.querySelector(karte ? ".pl-blatt" : ".pl-frage"), alt = el.querySelector(".pl-blatt-i"), oben = alt ? alt.scrollTop : 0;
    document.querySelector(karte ? ".pl-frage" : ".pl-blatt").innerHTML = "";
    el.innerHTML = `${karte ? '<nav class="pl-reiter"><button role="tab" aria-selected="true" data-reiter="was">Was ist das?</button></nav>' : ""}<div class="pl-blatt-i" style="height:20rem;overflow:auto"><p class="pl-satz">Satz der Stadt</p><p>Rest der Stadt</p></div>`; el.querySelector(".pl-blatt-i").scrollTop = oben; };
  window.repeindre(); return stadtMontieren(Object.assign(app, { _profil: window.ST.ich, faelleLesen: () => file(window.ST.ich) }));
};
