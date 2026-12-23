// ============================================================
//  C2-KONZEPT · 22.12.2026 — LES SIX GESTES D'UNE FICHE, les mêmes dans tous les bâtiments (audit AU-4.3 et AU-6.16, clé
//  planspiel:fiche_sechs_gesten_1222, livrée AUS). PUR : tout vient de l'objet du contrat (_vertrag.js) et de ses voisins dessinés ; rien
//  n'est calculé de nouveau, rien n'est inventé. Ce qui n'est pas lu est dit « nicht gelesen ».
//   1 Kurz gesagt · 2 Was hängt daran? · 3 Nach Stunden · 4 Warum? · 5 Was wäre, wenn? · 6 Verlauf
//  « Was wäre, wenn? » ne simule rien ici : il nomme ce que la simulation unique (host/wennEinsModell1222.js) sait rejouer pour cet objet ;
//  sinon il dit pourquoi non, et quel geste reste possible.
// ============================================================
import { ARTEN, ZUSTAND_WORT } from "./_vertrag.js";
import { josanFragen, josanSchicht } from "../../karteJosan1222.js";
import { kwGrenzen } from "../kw.js";

export const SECHS = Object.freeze([["kurz", "Kurz gesagt"], ["wirkung", "Was hängt daran?"], ["stunden", "Nach Stunden"], ["warum", "Warum?"], ["wenn", "Was wäre, wenn?"], ["verlauf", "Verlauf"]].map(([id, name]) => Object.freeze({ id, name })));
const NG = "nicht gelesen", RANG = { blockiert: 0, offen: 1, ohne: 2, ok: 3 };
const liste = (v) => (Array.isArray(v) ? v : []), punkt = (t) => (/[.!?]$/.test(t) ? t : `${t}.`), hat = (n) => typeof n === "number" && Number.isFinite(n);
export const std = (n) => `${n.toLocaleString("de-DE")} Std.`;
const teil = (id) => { const i = String(id).indexOf(":"); return i < 0 ? ["", String(id)] : [id.slice(0, i), id.slice(i + 1)]; };
const wort = (art, n) => (ARTEN[art] || ["Eintrag", "Einträge"])[n === 1 ? 0 : 1];

const DATUM = /(\d{2})\.(\d{2})\.(\d{4})/;
/** Le nom avec sa date et ses heures, quand elles sont écrites sous le titre : deux Schichten d'un chantier ne se confondent pas. */
export const nameVoll = (o) => { const n = o.titel || o.name; return o.unter && DATUM.test(o.unter) && !DATUM.test(n) ? `${n}, ${o.unter}` : n; };
/** Les voisins dessinés, dans les deux sens (ce qu'il nomme, et ce qui le nomme), sans lui-même. */
export function verbunden(o, je) {
  const l = new Map(); for (const id of liste(o.links)) if (id !== o.id && je.has(id)) l.set(id, je.get(id));
  for (const x of je.values()) if (x.id !== o.id && liste(x.links).includes(o.id)) l.set(x.id, x);
  return [...l.values()];
}
/** Un voisin nommé mais pas dessiné dans ce bâtiment : sa sorte seulement. */
const KIND = { mitarbeiter: ["Person", "Personen"], person: ["Person", "Personen"], baustelle: ARTEN.baustelle, schicht: ARTEN.schicht, fahrzeug: ARTEN.fahrzeug, haus: ARTEN.bett };
function woanders(o, je) {
  const n = new Map(); for (const id of new Set(liste(o.links))) { const [k] = teil(id); if (id !== o.id && !je.has(id) && KIND[k]) n.set(KIND[k], (n.get(KIND[k]) || 0) + 1); }
  return [...n].map(([w, k]) => `${k} ${w[k === 1 ? 0 : 1]}`);
}

function kurz(o) {
  const g = liste(o.gesten)[0], s = [punkt(`${nameVoll(o)}: ${ZUSTAND_WORT[o.zustand]}`)];
  if (o.grund) s.push(punkt(o.grund));
  if (o.verantwortlich || o.frist) s.push(punkt([o.verantwortlich && `Zuständig: ${o.verantwortlich}`, o.frist && `Frist: ${o.frist}`].filter(Boolean).join(", ")));
  if (hat(o.stunden)) s.push(`${std(o.stunden)} hängen daran.`);
  if (g) s.push(punkt(g.ziel ? `Als Nächstes: ${g.name}` : `Als Nächstes: ${g.name}, das macht ${g.wer}`));
  return s;
}
function wirkung(o, je) {
  const v = verbunden(o, je), m = new Map(); for (const x of v) { if (!m.has(x.art)) m.set(x.art, []); m.get(x.art).push(x); }
  const gruppen = [...m].map(([art, l]) => ({ art, name: `${l.length} ${wort(art, l.length)}`, haelt: l.filter((x) => x.zustand === "blockiert").length, objekte: l.sort((a, b) => RANG[a.zustand] - RANG[b.zustand]).map((x) => ({ id: x.id, name: nameVoll(x), zustand: x.zustand })) }))
    .sort((a, b) => b.haelt - a.haelt || b.objekte.length - a.objekte.length);
  const S = v.filter((x) => x.art === "schicht"), h = S.filter((x) => hat(x.stunden));
  // les heures : les siennes si l'objet les dit ; sinon celles des Schichten dessinées qui y tiennent (chacune une fois)
  const stunden = hat(o.stunden) ? o.stunden : h.length ? Math.round(h.reduce((a, x) => a + x.stunden, 0) * 10) / 10 : null;
  return { gruppen, stunden, ohneStunden: hat(o.stunden) ? 0 : S.length - h.length, woanders: woanders(o, je) };
}
const nachStunden = (o, je) => verbunden(o, je).sort((a, b) => (hat(b.stunden) ? b.stunden : -1) - (hat(a.stunden) ? a.stunden : -1) || RANG[a.zustand] - RANG[b.zustand])
  .map((x) => ({ id: x.id, name: nameVoll(x), zustand: x.zustand, stunden: hat(x.stunden) ? x.stunden : null }));

/** De la valeur à sa source : ① ce qui est affiché, ② la Schicht (ou l'objet), ③ le fait, ④ la preuve et l'endroit lu. */
function warum(o, je, { ort, kw }) {
  const B = liste(o.bedingungen), schlecht = B.filter((b) => b.zustand === "blockiert"), offen = B.filter((b) => b.zustand === "offen"), ohne = B.filter((b) => b.zustand === "ohne");
  const S = (o.art === "schicht" ? [o] : verbunden(o, je).filter((x) => x.art === "schicht")).sort((a, b) => RANG[a.zustand] - RANG[b.zustand] || (b.stunden || 0) - (a.stunden || 0));
  const haelt = S.filter((x) => x.zustand !== "ok"), zeigt = (haelt.length ? haelt : S).slice(0, 3);
  // une condition porte souvent son nom au positif (« Zahlung vollständig ») : on dit toujours si elle manque ; ce que la raison dit déjà ne revient pas
  const glatt = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9äöüß]+/g, " ").trim(), neu = (l) => l.map((b) => [b.titel || b.name, b.text].filter(Boolean).join(": ")).filter((n) => !glatt(o.grund).includes(glatt(n)));
  const saetze = [["Nicht erfüllt", neu(schlecht)], ["Noch offen", neu(offen)]].filter(([, l]) => l.length).map(([n, l]) => punkt(`${n}: ${l.join(" · ")}`));
  const beweis = o.fuenf ? o.fuenf.beweise || NG : (liste(o.fragen).find((f) => /Nachweis/.test(f.frage)) || { antwort: [NG] }).antwort.join(" ");
  const woche = kwGrenzen(kw), wo = [ort && ort.titel, woche && !/\bKW \d/.test((ort && ort.titel) || "") ? `KW ${Number(woche.kw.slice(-2))}` : null].filter(Boolean).join(", ");
  return [
    { id: "zahl", name: "Angezeigt", texte: [punkt([ZUSTAND_WORT[o.zustand], hat(o.stunden) ? std(o.stunden) : null].filter(Boolean).join(", "))], objekte: [] },
    { id: "schicht", name: "Schicht", texte: zeigt.length ? (S.length > zeigt.length ? [`${zeigt.length} von ${S.length} Schichten, die mit Problem zuerst.`] : []) : [woanders(o, je).some((t) => /Schicht/.test(t)) ? "Die Schichten stehen in einem anderen Gebäude." : "In diesem Gebäude hängt keine Schicht daran."],
      objekte: zeigt.filter((x) => x.id !== o.id).map((x) => ({ id: x.id, name: nameVoll(x), zustand: x.zustand })), selbst: zeigt.some((x) => x.id === o.id) ? nameVoll(o) : null },
    { id: "tatsache", name: "Tatsache", texte: o.grund || saetze.length ? [...(o.grund ? [punkt(o.grund)] : []), ...saetze] : [B.length ? "Alle gelesenen Voraussetzungen sind erfüllt." : `Voraussetzungen: ${NG}.`], objekte: [] },
    { id: "quelle", name: "Quelle", texte: [punkt(`Nachweis: ${beweis}`), ...(wo ? [`Gelesen in: ${wo}.`] : []), ...(ohne.length ? [`Ohne Stand: ${ohne.map((b) => b.titel || b.name).join(", ")}.`] : [])], objekte: [] },
  ];
}

const KANN = "Durchspielen geht mit Personen, Fahrzeugen, Baustellen, Nachweisen, Unterkünften, Aufträgen und Fristen";
const EREIGNIS = { mitarbeiter: "person", person: "person", fahrzeug: "fahrzeug", haus: "bett", baustelle: "baustelle" };
const SATZ = { person: (n) => (n ? `${n} fällt aus` : "Die Person dieses Eintrags fällt aus"), fahrzeug: (n) => (n ? `${n} fällt weg` : "Das Fahrzeug dieses Eintrags fällt weg"), bett: (n) => (n ? `Unterkunft ${n} fällt weg` : "Die Unterkunft dieses Eintrags fällt weg"), baustelle: (n) => `${n} fällt weg` };
/** Plusieurs du même genre sans nom ici : une seule entrée, la personne choisit dans la simulation. */
const EINE = { person: "Eine Person fällt aus: dort auswählen", fahrzeug: "Ein Fahrzeug fällt weg: dort auswählen", bett: "Eine Unterkunft fällt weg: dort auswählen" };
const nameKurz = (n) => String(n || "").split(/: | · |, /)[0];
/** Ce que la simulation unique peut rejouer pour cet objet ; `wunsch` lui dit quoi choisir. */
function wenn(o, je, { kw, an }) {
  const g = liste(o.gesten).find((x) => x.ziel), stattdessen = g ? `Möglich ist: ${g.name}.` : liste(o.gesten)[0] ? `Weiter kommt es mit: ${o.gesten[0].name} (${o.gesten[0].wer}).` : o.verantwortlich ? `Weiter kommt es über: ${o.verantwortlich}.` : null;
  if (!an) return { wahl: [], grund: "Das Durchspielen ist gerade nicht eingeschaltet.", stattdessen };
  const montag = (kwGrenzen(kw) || {}).von || null, wahl = [], da = new Set();
  const dazu = (id, name) => { const [k, ref] = teil(id), art = EREIGNIS[k]; if (!art || da.has(`${art}:${ref}`) || (art === "baustelle" && !name)) return; da.add(`${art}:${ref}`); wahl.push({ id: `${art}:${ref}`, text: SATZ[art](name), wunsch: { frage: art, ref, name: name || null, montag } }); };
  dazu(o.id, nameKurz(o.name));
  for (const id of liste(o.links)) if (id !== o.id && !(o.art === "schicht" && /^baustelle:/.test(id))) { const x = je.get(id); dazu(id, x ? nameKurz(x.name) : null); }
  if ((o.art === "schicht" && !/^einweisung:/.test(o.id)) || (o.art === "baustelle" && !/^baustelle:/.test(o.id))) dazu(`baustelle:${nameKurz(o.name)}`, nameKurz(o.name));
  if (o.art === "dokument" || /^beleg:quali:/.test(o.id)) wahl.unshift({ id: "nachweis", text: "Ein Nachweis läuft ab", wunsch: { frage: "nachweis", ref: null, name: null, montag } });
  for (const art of Object.keys(EINE)) { const l = wahl.filter((w) => w.wunsch.frage === art && !w.wunsch.name); if (l.length > 1) wahl.splice(wahl.indexOf(l[0]), 1, { id: art, text: EINE[art], wunsch: { frage: art, ref: null, name: null, montag } }); if (l.length > 1) for (const w of l.slice(1)) wahl.splice(wahl.indexOf(w), 1); }
  wahl.splice(6);
  return wahl.length ? { wahl, grund: null, stattdessen: null } : { wahl, grund: `Dieser Eintrag lässt sich nicht durchspielen. ${KANN}.`, stattdessen };
}

/** Son histoire : son propre chemin s'il en a un ; sinon ce qu'il dit de lui-même : prévu, fait, maintenant, délai, suite. */
function verlauf(o) {
  if (liste(o.weg).length) return { schritte: o.weg.map((s) => ({ name: s.name, text: s.text, zustand: s.zustand })), eigen: true };
  const f = o.fuenf || {}, z = [["Geplant", f.geplant], ["Bisher", f.getan], ["Jetzt", o.grund && o.grund !== f.getan ? o.grund : ZUSTAND_WORT[o.zustand]], ["Frist", o.frist], ["Danach", o.tuer && o.tuer.name ? String(o.tuer.name).replace(/^Tür zu /, "weiter zu ") : null]].filter(([, t]) => typeof t === "string" && t.trim() && t !== "Nichts.");
  const stand = { Bisher: "ja", Jetzt: o.zustand === "blockiert" ? "nein" : o.zustand === "ok" ? "ja" : "offen" };
  return { schritte: z.map(([name, text]) => ({ name, text: name === "Frist" ? text : punkt(text), zustand: stand[name] || "offen" })), eigen: false };
}

const THEMA = { fahrzeug: "fahrzeug", bett: "unterkunft", material: "material", dokument: "person_regel", person: "person_regel", pruefung: "einweisung" };
const GLIED = { projekt: 1, beleg: 5, rechnung: 7 };
/** Les questions que l'assistant existant reconnaît (karteJosan1222.js), au périmètre de l'objet : son jour et son chantier d'abord. */
export function josanZu(o, je = new Map()) {
  if (/lohn/i.test(o.id)) return [];
  const m = DATUM.exec(o.frist || "") || DATUM.exec(nameVoll(o)), iso = m ? `${m[3]}-${m[2]}-${m[1]}` : (/\d{4}-\d{2}-\d{2}/.exec(o.id) || [])[0] || null;
  const tag = o.art === "schicht" ? iso : (verbunden(o, je).some((x) => x.art === "schicht") || o.art === "person") && m ? iso : null, F = tag ? josanSchicht({ iso: tag }) : [];
  if (o.art === "schicht" || o.art === "baustelle") F.push("Welche Schichten haben ein Problem?");
  else if (/^anfrage:/.test(o.id)) F.push(...josanFragen({ art: "bedingung", key: "kraftstoff" }));
  else if (/^fahrgemeinschaft:|^ohnefahrt:|^fahrtpruefen:|^selbstfahrt:|^vorschlag:/.test(o.id)) F.push(...josanFragen({ art: "bedingung", key: "fahrt" }));
  else if (THEMA[o.art]) F.push(...josanFragen({ art: "bedingung", key: THEMA[o.art] }));
  else if (GLIED[o.art]) F.push(...josanFragen({ art: "bahnhof", nr: GLIED[o.art] }));
  else F.push(...josanFragen({ art: "gebaeude" }));
  return [...new Set(F)].slice(0, 3);
}

/** Les six réponses d'un objet. `ort`, `kw` : le bâtiment ; `an` : la simulation unique est là ; `josan` : l'écran de l'assistant est ouvert à ce profil. */
export function sechsVon(o, je, { ort = null, kw = null, wennAn = false, josan = false } = {}) {
  return { kurz: kurz(o), wirkung: wirkung(o, je), stunden: nachStunden(o, je), warum: warum(o, je, { ort, kw }), josan: josan ? josanZu(o, je) : [], wenn: wenn(o, je, { kw, an: wennAn }), verlauf: verlauf(o) };
}
