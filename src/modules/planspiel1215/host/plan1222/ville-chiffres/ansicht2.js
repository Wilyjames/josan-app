// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — « Gleicher Umfang » (6.6), le tableau aux dénominateurs (6.4) et « Warum? » (5.2, 5.3), en HTML de la ville. PUR.
// ============================================================
import { std, wannDe, schichtName, datumDe } from "./zeit.js";
import { esc, marke, klapp, zeile, h4, satz, hinweis, schichtListe, schichtZeile, schichten, uhr } from "./ansicht.js";
import { fensterTage } from "./vergleich.js";
import { schrittSatz } from "./lage.js";

// ---------- 6.6 ----------
const tage = (x) => { const t = fensterTage(x.fenster); return t.von === t.bis ? datumDe(t.von) : `${datumDe(t.von)} bis ${datumDe(t.bis)}`; };
const pz = (a, b) => (b ? `${(Math.round((a / b) * 1000) / 10).toLocaleString("de-DE")} %` : "keine Schicht");
const wahl = (liste, an, attr, gesperrt) => `<div class="vc-wahl" role="group" aria-label="${attr === "a" ? "Erste Zahl" : "Zweite Zahl"}">${liste.map((x) => `<button type="button" data-vc-${attr}="${esc(x.key)}" aria-pressed="${x.key === an}"${x.key === gesperrt ? " disabled" : ""}>${esc(x.name)}</button>`).join("")}</div>`;
export function vergleichInnen(V, liste, mess, offen) {
  const T = [satz("Zwei Zahlen wählen. Hier siehst du, ob sie über dieselben Tage und Schichten sprechen."), klapp("vg.a", `Erste Zahl: ${V.a.name}`, "", wahl(liste, V.a.key, "a", V.b.key), offen), klapp("vg.b", `Zweite Zahl: ${V.b.name}`, "", wahl(liste, V.b.key, "b", V.a.key), offen)];
  T.push(h4("1. So steht es in der Stadt"), `<div class="pl-liste">${[V.a, V.b].map((x) => (x.fehlt ? zeile(x.name, `nicht gelesen: ${x.fehlt}`, marke("ruhig", "keine Zahl")) : zeile(x.name, `${tage(x)} · ${std(x.drin)} von ${std(x.summe)}`, `<em>${esc(pz(x.drin, x.summe))}</em>`))).join("")}</div>`);
  if (!V.gleich) return T.join("") + satz(`Kein Vergleich möglich. Es fehlt: ${V.fehlt.join(", ")}.`);
  const g = V.gleich;
  T.push(h4("2. Gleicher Umfang"));
  if (!g.anzahl) T.push(satz("Die beiden Zahlen haben keine einzige Schicht gemeinsam. Sie lassen sich nicht vergleichen."));
  else T.push(satz(`${g.titel}, ${std(g.minuten)}.${V.gleicheBasis ? "" : " Die Zahlen oben bleiben gültig, sie beantworten eine andere Frage."}`), `<div class="pl-liste">${zeile(V.a.name, `${std(g.a)} von ${std(g.minuten)}`, `<em>${esc(pz(g.a, g.minuten))}</em>`)}${zeile(V.b.name, `${std(g.b)} von ${std(g.minuten)}`, `<em>${esc(pz(g.b, g.minuten))}</em>`)}</div>`,
    V.anders.length ? klapp("vg.anders", "Hier sagen beide etwas anderes", `<em>${V.anders.length}</em>`, schichtListe(V.anders, (x) => schichtZeile(x.s, `${V.a.name}: ${x.a ? "ja" : "nein"} · ${V.b.name}: ${x.b ? "ja" : "nein"}`, `<em>${esc(std(x.s.stunden * 60))}</em>`)), offen) : hinweis("Auf diesen Schichten sagen beide dasselbe."));
  T.push(h4("3. Was übrig bleibt"));
  const r = V.rest;
  if (!r.gruende.length) T.push(satz("Kein Rest: beide zählen dieselben Schichten."));
  else T.push(satz([r.nurA ? `Nur in „${V.a.name}“: ${std(r.nurA)}` : null, r.nurB ? `Nur in „${V.b.name}“: ${std(r.nurB)}` : null].filter(Boolean).join(". ") + "."),
    r.gruende.map((x) => klapp(`vg.r.${x.key}`, x.text.charAt(0).toUpperCase() + x.text.slice(1), `<em>${esc(std(x.minuten))}</em>`, schichtListe(x.schichten, (s) => schichtZeile(s, "", `<em>${esc(std(s.stunden * 60))}</em>`)), offen)).join(""));
  if (r.rundung) T.push(hinweis(`Rundung: ${std(r.rundung * 60)}. Nichts wird passend gemacht.`));
  T.push(h4("Wie viel davon ist überhaupt messbar?"), satz(mess.teil || (mess.zustand === "nicht_gemessen" ? "Durchführung nicht gelesen." : mess.text)), hinweis("Freigegeben und Bilanz werden nicht je Schicht gelesen. Darum stehen sie hier nicht zur Wahl."));
  return T.join("");
}

// ---------- 6.4 ----------
export function tafelInnen(Z) {
  const text = (z) => [z.warum ? z.warum.replace(/\.$/, "") : z.key === "verlust" ? z.satz.replace(/· 1 Fälle offen/, "· 1 Fall offen") : `${z.zaehler} von ${z.nenner}`, z.warum ? null : z.basis === "Basis Plan" ? "nur aus dem Plan, keine eigene Bestellung gelesen" : z.basis, z.warum ? null : z.umfang,
    z.faellig ? `davon schon fällig: ${z.faellig}` : null, z.nichtFaellig || null, z.ohneDatum ? `${std(z.ohneDatum)} ohne lesbares Datum, nicht mitgezählt` : null, z.teilteams && z.teilteams !== "0 Std." ? `${z.teilteams} ohne Person` : null, z.quelleUnbekannt && z.quelleUnbekannt !== "0 Std." ? `${z.quelleUnbekannt} mit nicht gelesener Bedingung` : null].filter(Boolean).join(" · ");
  return `<div class="pl-liste">${Z.map((z) => `<div class="pl-z"><span class="pl-bau-n"><b>${esc(z.name)}</b><small>${esc(text(z))}</small><small class="vc-heisst">${esc(z.heisst)}</small></span>${z.warum ? marke("ruhig", "nicht gelesen") : `<em>${esc(z.key === "verlust" ? z.zaehler : z.quote)}</em>`}</div>`).join("")}</div>`;
}

// ---------- 5.2 et 5.3 ----------
const TON = { ok: ["gut", "geprüft"], ohne: ["gut", "nicht nötig"], rot: ["rot", "fehlt"], offen: ["warten", "offen"], unbekannt: ["ruhig", "nicht gelesen"] };
const BINDUNG = { pflicht: "Pflicht", alternativ: "Eine davon genügt", fakultativ: "Kann, muss nicht", provisorisch: "Vorläufig" };
const PRUEFUNG = { geprueft: "geprüft", offen: "noch offen", unbekannt: "nicht gelesen" };
const zurueck = `<button type="button" class="vc-zur" data-vc-zurueck="1">← Zurück</button>`;
function lienText(b, jetzt) {
  return `<dl class="pl-dl vc-dl">${[["Gilt ab", wannDe(b.segment.von)], ["Gilt bis", b.segment.bis == null ? "Ende offen" : wannDe(b.segment.bis)], ["Art", BINDUNG[b.bindung]], ["Herkunft", b.quelle], ["Gelesen", b.gelesenAm == null ? "nicht gelesen" : uhr(b.gelesenAm, jetzt)], ["Version", b.version || "ohne Nummer, es gilt der gelesene Stand"], ["Stand", PRUEFUNG[b.pruefung]], ["Sichtbar für", b.sichtbarkeit === "lohn" ? "Lohnbüro und Leitung" : "das zuständige Büro"]].map(([x, y]) => `<div><dt>${esc(x)}</dt><dd>${esc(y)}</dd></div>`).join("")}</dl>`;
}
function knoten(x, M, offen, pre) {
  const frist = x.frist ? (x.frist.stand === "ueberfaellig" ? ` · überfällig seit ${wannDe(x.frist.faelligAm)}` : x.frist.stand === "wartet" ? ` · Frist ${wannDe(x.frist.faelligAm)}` : "") : "";
  const ton = x.frist && x.frist.stand === "ueberfaellig" ? ["rot", "überfällig"] : TON[x.zustand];
  const dinge = (x.dinge || []).length ? `<div class="vc-wahl">${x.dinge.map((d) => `<button type="button" data-vc-ding="${esc(d.id)}">${esc(d.name)}</button>`).join("")}</div>` : "";
  return `<li class="vc-kn ${ton[0]}">${klapp(`${pre}.${x.key}`, x.titel, marke(ton[0], ton[1]), x.bz ? lienText(x.bz, M.jetzt) : hinweis("Ohne Uhrzeit im Plan ist der Zeitraum nicht bekannt."), offen)}<p class="pl-hinweis">${esc(x.text + frist)}</p>${dinge}</li>`;
}
const ast = (titel, l, M, offen, pre) => h4(titel) + `<ol class="vc-baum">${l.map((x) => knoten(x, M, offen, pre)).join("")}</ol>`;
export function warumSchichtInnen(W, M, offen, kaputt = false) {
  const z = W.zaehler, pre = "wa";
  return zurueck + h4("Warum?") + `<div class="pl-liste">${zeile(schichtName(W.s), `${std(W.s.stunden * 60)} · ${z.geprueft} geprüft, ${z.offen} offen, ${z.unbekannt} nicht gelesen`, z.rot ? marke("rot", `${z.rot} ${z.rot === 1 ? "fehlt" : "fehlen"}`) : z.offen || z.unbekannt ? marke("warten", "offen") : marke("gut", "alles geprüft"))}</div>` + satz(schrittSatz(M.schritt(W.s)))
    + (W.ungelesenGraph ? hinweis(kaputt ? "Fahrzeuge, Betten und Material: nicht gelesen." : "Fahrzeuge, Betten und Material werden noch gelesen.") : "")
    + ast("Woher sie kommt", W.stamm, M, offen, pre) + ast("Was sie braucht, alles davon", W.braucht, M, offen, pre) + (W.ersatz ? ast("Wenn jemand fehlt", [W.ersatz], M, offen, pre) : "") + ast("Was daraus wird", W.danach, M, offen, pre)
    + (W.naechste && W.naechste.length ? h4("Wartet danach auf dasselbe") + `<div class="pl-liste">${W.naechste.map((x) => zeile(x.ding.name, `teilt: ${[...new Set(x.wege)].join(", ")}`, "", x.einsatz ? `data-vc-schicht="${esc(x.einsatz)}"` : "")).join("")}</div>` : "");
}
const ART_SATZ = { fahrzeug: ["Diese Fahrten hängen daran", "Fällt es aus"], unterkunft: ["Diese Schichten schlafen hier", "Fällt sie aus"], material: ["Diese Schichten brauchen es", "Fehlt es"] };
export function warumDingInnen(W) {
  const [t, aus] = ART_SATZ[W.art];
  return zurueck + h4(W.ding.name) + satz(W.vor.anzahl ? `${aus}: ${schichten(W.vor.anzahl)} vor uns, ${std(W.vor.minuten)}, jede Stunde einmal gezählt.${W.vor.ohneStunden ? ` ${schichten(W.vor.ohneStunden)} ohne gelesene Stunden.` : ""}` : "In dieser Woche hängt keine kommende Schicht mehr daran.")
    + W.konflikt.map((x) => satz(x)).join("") + h4(t)
    + `<div class="pl-liste">${W.fahrten.map((x) => zeile(x.ding.name, [x.vorbei ? "vorbei" : "vor uns", x.minuten == null ? "Stunden nicht gelesen" : std(x.minuten)].join(" · "), x.konflikt ? marke("rot", "doppelt belegt") : "", x.einsatz ? `data-vc-schicht="${esc(x.einsatz)}"` : "")).join("")}</div>`;
}
export const warumWeg = (laeuft = false) => zurueck + satz(laeuft ? "Wird noch gelesen." : "Das steht nicht mehr im gelesenen Plan.");
export const STIL2 = `.vc .pl-bau-n small.vc-heisst{margin-top:.125rem;font-style:italic}.vc .vc-wahl{display:flex;flex-wrap:wrap;gap:.5rem;padding:.25rem 0 .5rem}.vc .vc-wahl button,.vc .vc-zur{min-height:2.75rem;padding:.25rem .875rem;border:1px solid var(--linie);border-radius:1.375rem;background:transparent;color:inherit;font:inherit;font-size:var(--fs-md,.875rem);cursor:pointer}
.vc .vc-wahl button[aria-pressed="true"]{border-color:var(--akzent);font-weight:650;box-shadow:inset 0 0 0 1px var(--akzent)}.vc .vc-wahl button:disabled{opacity:.45;cursor:default}.vc .vc-zur{margin:.5rem 0}
.vc .vc-baum{list-style:none;margin:0;padding:0 0 0 1.25rem}.vc .vc-kn{position:relative;padding:0 0 .25rem}.vc .vc-kn::before{content:"";position:absolute;left:-1.25rem;top:0;bottom:0;border-left:.125rem solid var(--linie)}.vc .vc-kn:last-child::before{bottom:auto;height:1.375rem}
.vc .vc-kn::after{content:"";position:absolute;left:-1.5rem;top:1.0625rem;width:.625rem;height:.625rem;border-radius:50%;background:var(--tx-muted)}.vc .vc-kn.gut::after{background:var(--st-ok)}.vc .vc-kn.rot::after{background:var(--st-gefahr)}.vc .vc-kn.warten::after{background:var(--st-warn)}
.vc .vc-kn .vc-k{border-top:0}.vc .vc-kn>.pl-hinweis{margin:0 0 .25rem}.vc .vc-kn:only-child::before{display:none}.vc [data-vc-schicht][aria-current]{outline:.125rem solid var(--akzent);outline-offset:.125rem;border-radius:.5rem}.vc :is(.vc-wahl button,.vc-zur,button.pl-z):focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}`;
