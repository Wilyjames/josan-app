// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — les blocs dans les fiches et la question « Überblick », en HTML de la ville (classes pl-). PUR.
//  Tout texte passe par esc ; aucun nom de personne, aucun montant. Un bloc replié porte sa réponse dans son titre.
// ============================================================
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { std, wannDe, schichtName, datumDe } from "./zeit.js";
import { ART_WORT } from "./quellen.js";
import { schrittSatz } from "./lage.js";
import { berlinTeile } from "../../../../v2/kern/zeit.js";

export const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const wer = (p) => DROLE_LABEL[p] || p;
const n = (k, eins, viele) => `${k} ${k === 1 ? eins : viele}`;
export const schichten = (k) => n(k, "Schicht", "Schichten");
const TON = { gut: ["ok", "✓"], warten: ["offen", "…"], rot: ["rot", "!"], ruhig: ["ruhig", "?"] };
export const marke = (ton, wort) => `<em class="pl-bau-st vc-st ${TON[ton][0]}"><i aria-hidden="true">${TON[ton][1]}</i>${esc(wort)}</em>`;
export const klapp = (key, titel, wert, innen, offen) => `<details class="vc-k" data-vc-k="${esc(key)}"${offen.has(key) ? " open" : ""}><summary><span>${esc(titel)}</span>${wert}</summary><div class="vc-i">${innen}</div></details>`;
export const zeile = (titel, unter, wert, attr = "") => `<${attr ? `button type="button" ${attr}` : "div"} class="pl-z"><span class="pl-bau-n"><b>${esc(titel)}</b>${unter ? `<small>${esc(unter)}</small>` : ""}</span>${wert || ""}</${attr ? "button" : "div"}>`;
export const block = (innen) => `<div class="pl-echt vc">${innen}</div>`;
export const h4 = (t) => `<h4 class="pl-h4">${esc(t)}</h4>`;
export const satz = (t) => `<p class="pl-satz klein">${esc(t)}</p>`, hinweis = (t) => `<p class="pl-hinweis">${esc(t)}</p>`;
const MAX = 8;
export const schichtListe = (l, bau) => `<div class="pl-liste">${l.slice(0, MAX).map(bau).join("")}</div>${l.length > MAX ? hinweis(`und ${schichten(l.length - MAX)} mehr, in den Stunden oben mitgezählt`) : ""}`;
/** Une Schicht se touche : « Warum? » ouvre son chemin (warum.js). */
export const schichtZeile = (s, unter, wert) => zeile(schichtName(s), unter, wert, `data-vc-schicht="${esc(s.id)}"`);

// ---------- 6.7 : les heures distinctes ----------
export function distinktSatz(d) {
  if (!d.minuten) return "Keine Stunde bedroht.";
  const k = d.ursachen.length, eine = Math.max(...d.ursachen.map((u) => u.gewinn));
  return `${std(d.minuten)} bedroht${d.teamMinuten > d.minuten ? `, mit den ganzen Teams ${std(d.teamMinuten)}` : ""} · ${n(k, "Ursache", "Ursachen")}${k > 1 ? ` · ${std(eine)} zurück durch eine einzelne Maßnahme` : ""} · ${std(d.alleGewinn)}, wenn ${k === 1 ? "sie" : k === 2 ? "beide" : "alle"} behoben ${k === 1 ? "ist" : "sind"}`;
}
function distinktInnen(M) {
  const d = M.vorUns, a = M.abgleich, T = [];
  T.push(satz(d.anzahl ? `${distinktSatz(d)}.` : "In dieser Woche liegt keine Schicht mehr vor uns."));
  if (d.doppeltMinuten) T.push(satz(`Die Büros zusammengezählt ergäben ${std(d.einzelnMinuten)}. ${std(d.doppeltMinuten)} davon sind dieselben Stunden, von mehreren Büros gemeldet. Hier zählt jede Stunde einmal.`));
  if (d.ursachen.length) T.push(`<div class="pl-liste">${d.ursachen.map((u) => zeile(u.ursache, `${wer(u.profil)} · ${schichten(u.schichten.length)} · nur diese gelöst: ${u.gewinn ? `${std(u.gewinn)} zurück` : "0 Std., es fehlt noch etwas anderes"}`, `<em>${esc(std(u.minuten))}</em>`)).join("")}</div>`);
  if (d.teamMinuten > d.minuten) T.push(hinweis("Fehlt einer, kann das ganze Team nicht arbeiten. Darum kommen mehr Stunden zurück, als direkt fehlen."));
  if (d.schichten.length) T.push(h4("Dieselben Schichten für alle Büros"), schichtListe(d.schichten, (x) => schichtZeile(x.s, x.ursachen.map((u) => `${u.ursache} (${wer(u.profil)})`).join(" · "), marke("rot", n(x.ursachen.length, "Ursache", "Ursachen")))));
  if (M.vier.posten) { const v = M.vier; T.push(h4("Offen vor uns, vier verschiedene Zahlen"), `<dl class="pl-dl vc-dl">${[["Offene Posten", v.posten], ["Gruppen, in denen jemand fehlt (Baustelle, Tag, Zeit, Funktion)", v.gruppen], ["Verschiedene Personen im Plan", v.ohnePerson ? `mindestens ${v.personen}` : v.personen], ["Offene Stunden", std(v.minuten)]].map(([x, y]) => `<div><dt>${esc(x)}</dt><dd>${esc(y)}</dd></div>`).join("")}</dl>`); }
  if (d.nichtGelesen.length) T.push(hinweis(`Nicht gelesen, also nicht mitgezählt: ${d.nichtGelesen.join(", ")}.`));
  if (a.leitstand || a.inFaellen.length) {
    T.push(h4(`Abgleich mit dem Leitstand (${M.stand.fenster.text})`));
    T.push(`<dl class="pl-dl vc-dl">${[...(a.leitstand ? [["Bedingungen einzeln", std(a.leitstand)], ["davon doppelt", std(a.doppelt)], ...(a.rest ? [["ohne passende Schicht", std(a.rest)]] : []), ["jede Stunde einmal", std(a.einmal)], ["davon trotzdem geleistet", std(a.erbracht)]] : []), ...a.inFaellen.map((f) => [f.label, `${n(f.faelle, "Fall", "Fälle")}, nicht in Stunden messbar`])].map(([x, y]) => `<div><dt>${esc(x)}</dt><dd>${esc(y)}</dd></div>`).join("")}</dl>`);
  }
  return T.join("");
}

// ---------- 6.5 : en attente, en retard ----------
const STAND = { ueberfaellig: ["Überfällig", "rot"], korrektur: ["Korrektur nötig", "warten"], wartet: ["Wartet", "warten"], zu_pruefen: ["Zu prüfen", "ruhig"] };
/** Le chiffre de la gare ne compte que les Schichten finies : la part de cette liste qui y manque vraiment est nommée, le reste court encore. */
function zaehltSchon(x, vor) {
  const lauf = x.minuten - x.gezaehlt; if (!lauf) return "";
  return `${vor}${x.gezaehlt ? `${std(x.gezaehlt)} davon fehlen schon in der Zahl oben, ` : ""}${std(lauf)} ${x.gezaehlt ? "" : "davon "}gehören zu Schichten, die noch laufen`;
}
function fristUnter(k, x, f) {
  const e = x.liste[0]; if (!e) return "";
  if (k === "ueberfaellig") return `${schichten(x.liste.length)}${zaehltSchon(x, " · ")} · älteste fällig seit ${wannDe(e.faelligAm)} · zuständig: ${wer(f.profil)}`;
  if (k === "wartet") return `${schichten(x.liste.length)} · nächste Frist ${wannDe(e.faelligAm)}`;
  if (k === "korrektur") return `${schichten(x.liste.length)} · Nachweis abgelehnt · zuständig: ${wer(f.profil)}`;
  return `${schichten(x.liste.length)} · die Quelle ist nicht gelesen, also kein Rot`;
}
function fristInnen(M, nr, offen) {
  const f = M.fristen.find((x) => x.nr === nr); if (!f) return "";
  const da = Object.keys(STAND).filter((k) => f[k].minuten);
  const Z = da.map((k) => klapp(`g${nr}.${k}`, STAND[k][0], marke(STAND[k][1], std(f[k].minuten)), hinweis(fristUnter(k, f[k], f)) + schichtListe(f[k].liste, (x) => schichtZeile(x.s, (k === "ueberfaellig" && f[k].gezaehlt && f[k].gezaehlt < f[k].minuten ? (x.s.gezaehlt ? "Fehlt oben. " : "Läuft noch. ") : "") + schrittSatz(M.schritt(x.s)) || `Frist ${wannDe(x.faelligAm)}`, `<em>${esc(std(x.s.stunden * 60))}</em>`)), offen));
  return h4("Wartet oder zu spät?") + (Z.length ? Z.join("") : satz("Nichts offen: alles, was fällig war, ist da.")) + hinweis(`Frist: ${f.regel}. Vorher heißt es „wartet“, erst danach „überfällig“.`);
}
function fristSumme(M) { return M.fristen.reduce((a, f) => ({ spaet: a.spaet + f.ueberfaellig.minuten, warten: a.warten + f.wartet.minuten }), { spaet: 0, warten: 0 }); }

// ---------- 6.2, 13.3 : la source ----------
const Q_TON = { gelesen: "gut", teilweise: "warten", veraltet: "warten", "nicht gelesen": "ruhig", widerspruch: "rot", "nicht erlaubt": "ruhig" };
const Q_WORT = { gelesen: "gelesen", teilweise: "teilweise", veraltet: "veraltet", "nicht gelesen": "nicht gelesen", widerspruch: "widersprüchlich", "nicht erlaubt": "nicht freigegeben" };
const Q_SATZ = {
  gelesen: "", teilweise: "Nur der beantwortete Teil ist sicher, der Rest ist offen.", veraltet: "Nur noch Geschichte. Vor einer Entscheidung neu lesen.",
  "nicht gelesen": "Kein Schluss möglich. Eine leere Anzeige heißt hier nicht „erledigt“.", widerspruch: "Zwei Quellen sagen das Gegenteil. Der Schluss ruht, bis die Einsatzleitung es klärt.", "nicht erlaubt": "Dein Profil darf diese Quelle nicht lesen.",
};
export const uhr = (min, jetzt) => { if (min == null) return "Uhrzeit unbekannt"; const t = berlinTeile(min); return t.tag === berlinTeile(jetzt).tag ? `${t.uhr} Uhr` : `${datumDe(t.tag)}, ${t.uhr} Uhr`; };
function quelleZeile(q, jetzt) {
  const d = q.deckung && q.deckung.von ? (q.deckung.mit ? ` · ${std(q.deckung.mit)} von ${std(q.deckung.von)} beantwortet` : ` · für ${std(q.deckung.von)} noch keine Antwort`) : "";
  return zeile(q.name, [q.zustand === "nicht erlaubt" ? null : q.zustand === "nicht gelesen" ? "nicht gelesen" : `Stand ${uhr(q.um, jetzt)}${d}`, q.zustand === "teilweise" && !q.deckung.mit ? "Noch kein Schluss möglich." : Q_SATZ[q.zustand]].filter(Boolean).join(". "), marke(Q_TON[q.zustand], Q_WORT[q.zustand]));
}
const streitListe = (M) => (M.widersprueche.length ? h4("Zwei Quellen, zwei Antworten") + schichtListe(M.widersprueche, (x) => schichtZeile(x.s, `${x.a.quelle}: ${x.a.wert} · ${x.b.quelle}: ${x.b.wert}`, marke("rot", "klären"))) : "");
const FOLGE = { gilt: ["gut", "sicher"], begrenzt: ["warten", "teils sicher"], wartet: ["ruhig", "noch offen"], ausgesetzt: ["rot", "ruht"], ungueltig: ["warten", "neu lesen"] };
function vertrauenInnen(M, nr) {
  const v = M.vertrauen[nr - 1], g = M.stand.glieder[nr - 1], [ton, wort] = g.messung.ist == null ? ["ruhig", "keine Aussage"] : FOLGE[v.schluss.folge];
  const f = M.fristen.find((x) => x.nr === nr), nochNicht = g.messung.ist == null && f && f.wartet.minuten > 0 && !f.ueberfaellig.minuten && !v.quellen.some((q) => q.zustand === "nicht gelesen" || q.zustand === "nicht erlaubt");
  const kopf = nochNicht ? zeile("Noch nicht fällig", `${std(f.wartet.minuten)} warten · Frist ${f.regel}`, marke("warten", "wartet")) : zeile(g.messung.ist == null ? "Keine Zahl" : `${v.art === "geschaetzt" ? "≈ " : ""}${std(g.messung.ist * 60)}`, [ART_WORT[v.art] || v.art, g.messung.ist == null ? null : v.frischeText, M.stand.fenster.text].filter(Boolean).join(" · "), marke(ton, wort));
  return h4("Wie sicher ist die Zahl?") + `<div class="pl-liste">${kopf}${v.quellen.map((q) => quelleZeile(q, M.jetzt)).join("")}</div>` + (nr === 4 ? streitListe(M) : "");
}

// ---------- « Was zuerst? » ----------
function zuerstInnen(M) {
  if (!M.zuerst.length) return satz("Nichts drängt: kein Abstand zum Ziel, keine bedrohte Schicht vor uns.");
  return `<div class="pl-liste">${M.zuerst.map((x) => (x.art === "team" ? zeile(schichtName(x.team.erste), `${x.regel} · Beginn ${wannDe(x.team.beginn)}`, `<em>${esc(std(x.team.minuten))}</em>`)
    : zeile(`Bahnhof ${x.glied.nr} · ${x.glied.label}`, `${x.regel} · ${wer(x.glied.profil)}`, `<em>${esc(std(x.abweichung))}</em>`, `data-geh="g${x.glied.nr}"`))).join("")}</div>`
    + hinweis("Reihenfolge: Was in der nächsten Stunde nicht mehr zu retten ist, steht vorn. Danach zählt der größte Abstand.");
}

/** `mehr` : des blocs de plus, déjà en HTML (ansicht2.js). */
export function ueberblickBlock(M, offen, mehr = "") {
  const s = fristSumme(M), schlecht = M.quellen.filter((q) => q.zustand !== "gelesen"), d = M.vorUns;
  return block(h4("Zahlen, denen du trauen kannst")
    + klapp("ub.distinkt", "Bedrohte Stunden, jede einmal", marke(d.minuten ? "rot" : "gut", std(d.minuten)), distinktInnen(M), offen)
    + klapp("ub.zuerst", "Was zuerst?", `<em>${M.zuerst.length}</em>`, zuerstInnen(M), offen)
    + klapp("ub.frist", "Wartet oder zu spät?", marke(s.spaet ? "rot" : s.warten ? "warten" : "gut", s.spaet ? `${std(s.spaet)} überfällig` : s.warten ? "nur wartend" : "nichts offen"),
      `<div class="pl-liste">${M.fristen.map((f) => zeile(`Bahnhof ${f.nr} · ${f.label}`, `${std(f.wartet.minuten)} warten · Frist ${f.regel}${f.korrektur.minuten ? ` · ${std(f.korrektur.minuten)} zur Korrektur` : ""}`, marke(f.ueberfaellig.minuten ? "rot" : f.wartet.minuten ? "warten" : "gut", f.ueberfaellig.minuten ? `${std(f.ueberfaellig.minuten)} überfällig` : f.wartet.minuten ? "wartet" : "im Plan"), `data-geh="g${f.nr}"`)).join("")}</div>`, offen)
    + klapp("ub.quellen", "Woher die Zahlen kommen", marke(schlecht.some((q) => q.zustand === "widerspruch") ? "rot" : schlecht.length ? "warten" : "gut", schlecht.length ? `${schlecht.length} unsicher` : `alle ${M.quellen.length} gelesen`),
      `<div class="pl-liste">${M.quellen.map((q) => quelleZeile(q, M.jetzt)).join("")}</div>${streitListe(M)}`, offen) + mehr);
}
export const gliedBlock = (M, nr, offen) => block(vertrauenInnen(M, nr) + fristInnen(M, nr, offen));
/** La condition vue de son service : ses heures, et les mêmes Schichten que les autres services retiennent aussi. */
export function bedingungBlock(M, key) {
  const b = M.stand.bedingungen.find((x) => x.key === key); if (!b) return "";
  if (b.messung.ist == null) return block(h4("Bedrohte Stunden vor uns") + satz(`Nicht gelesen: ${b.messung.nichtGelesen}. Das heißt nicht „alles frei“.`));
  const u = M.vorUns.ursachen.find((x) => x.key === key), l = M.vorUns.schichten.filter((x) => x.ursachen.some((y) => y.key === key));
  if (!u) return block(h4("Bedrohte Stunden vor uns") + satz("Diese Bedingung hält diese Woche keine kommende Schicht auf."));
  const auch = l.filter((x) => x.ursachen.length > 1);
  return block(h4("Bedrohte Stunden vor uns") + `<div class="pl-liste">${zeile(std(u.minuten), `${schichten(l.length)} · nur diese gelöst: ${u.gewinn ? `${std(u.gewinn)} zurück` : "0 Std., es fehlt noch etwas anderes"}`, marke("rot", "bedroht"))}</div>`
    + (auch.length ? satz(`${schichten(auch.length)} davon ${auch.length === 1 ? "hält" : "halten"} auch andere Büros auf. In der Summe der Stadt zählen sie trotzdem nur einmal.`) : "")
    + schichtListe(l, (x) => { const mit = x.ursachen.filter((y) => y.key !== key); return schichtZeile(x.s, mit.length ? `auch: ${mit.map((y) => y.ursache).join(", ")}` : "nur diese Bedingung", `<em>${esc(std(x.s.stunden * 60))}</em>`); }));
}

export const STIL = `.vc-fuss{margin:1rem 0;padding:.25rem 1rem 1rem;border:1px solid var(--linie);border-radius:1rem}.vc .vc-k{border-top:1px solid var(--linie)}.vc .vc-k>summary{display:flex;align-items:center;gap:.5rem;min-height:2.75rem;cursor:pointer;list-style:none;font-size:var(--fs-lg,.9375rem);font-weight:650}
.vc .vc-k>summary::-webkit-details-marker{display:none}.vc .vc-k>summary::after{content:"";flex:none;width:.4375rem;height:.4375rem;margin:0 .25rem;border-right:.125rem solid currentColor;border-bottom:.125rem solid currentColor;transform:rotate(45deg)}
.vc .vc-k[open]>summary::after{transform:rotate(-135deg)}.vc .vc-k>summary>span{flex:1;min-width:0}.vc .vc-k>summary:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
.vc .vc-i{padding:0 0 .75rem}.vc button.pl-z{text-align:left;cursor:pointer}.vc .pl-bau-n{min-width:0;overflow-wrap:anywhere}.vc .pl-bau-n small{display:block;color:var(--tx-muted)}.vc .pl-z>em:not(.vc-st),.vc summary>em:not(.vc-st){font-style:normal;font-variant-numeric:tabular-nums;white-space:nowrap}
.vc .vc-st{flex:none;max-width:48%;white-space:normal}.ps1215 .pl .vc .pl-z>em.vc-st{border-radius:1rem;padding:.25rem .625rem !important;font-weight:650 !important}.ps1215 .pl .vc .pl-z>em.vc-st.ok{background:var(--st-ok-fl) !important;color:var(--st-ok) !important}.ps1215 .pl .vc .pl-z>em.vc-st.offen{background:var(--st-warn-fl) !important;color:var(--st-warn) !important}.ps1215 .pl .vc .pl-z>em.vc-st.rot,.vc .vc-st.rot{background:var(--st-gefahr-fl) !important;color:var(--st-gefahr) !important}`;
