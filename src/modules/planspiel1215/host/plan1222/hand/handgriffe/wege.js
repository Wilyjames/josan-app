// PLAN 1222 · HAND — LES MOYENS : véhicule, trajet, logement (les repositories de l'app, sous le nom de la personne connectée).
import { ART } from "../_vertrag.js";
import { txt, gleich, datum, RUECK_GRUND } from "../form.js";
import { fahrzeugAndersBesetzt, zweitesFahrzeugText, fuehrerscheinSperrText, fahrzeugNutzungssperre, fahrzeugWarnung } from "../../../../../fuhrpark/logic.js";

const opt = (p) => { const w = p.wer(); return { rolle: w.drole, schreibRechte: p.rechte() }; };
const fzName = (f) => [f.kennzeichen, f.name].map(txt).filter(Boolean).join(" · ") || "Fahrzeug";

const wirdFrei = (p, id) => !!txt(id) && ((p && p.davor) || []).some((a) => a && a.art === ART.fahrzeug && txt((a.werte || {}).fahrzeugId) === txt(id) && !txt(a.werte.mitarbeiterId));
export const fahrzeug = {
  art: ART.fahrzeug, titel: "Fahrzeug zuordnen", bereich: "fuhrpark", neu: [["fuhrpark"]],
  async lesen(w, p) {
    const s = await (await p.fuhrpark()).uebersicht(), f = s && (s.fahrzeuge || []).find((x) => x.id === w.fahrzeugId);
    if (!s) return null;
    if (!f) return { fahrzeug: "", maId: "", person: "" };
    const z = (s.zuordnungen || []).find((x) => x.fahrzeugId === f.id && !x.bis);
    return { fahrzeug: fzName(f), maId: txt(f.mitarbeiterId), person: f.mitarbeiterId ? txt(z && z.mitarbeiterName) || "eine andere Person" : "",
      // AU-4.2e : la serrure du Fuhrpark (TÜV expiré) est dite avant le Ja, sans clé ; rendre un véhicule libre reste possible
      ...(((t) => (t || p.accord ? { tuev: t || "" } : {}))(txt(w.mitarbeiterId) ? fahrzeugNutzungssperre(f, p.jetzt()) : "")),
      ...(!txt(w.mitarbeiterId) && txt(f.mitarbeiterId) && fahrzeugNutzungssperre(f, p.jetzt()) ? { bleibtFrei: true } : {}),   // sans TÜV, le Fuhrpark ne le redonnerait à personne : « Rückgängig » ne se promet pas
      ...(txt(w.mitarbeiterId) && fahrzeugWarnung(f) ? { achtung: fahrzeugWarnung(f) } : {}),   // n°418 : l'atelier se dit avant le Ja, rien n'est refusé
      // VILLE-FRISTEN 22.12 (accord : clé planspiel:ville_fristen_1222) : les refus du Fuhrpark (permis, deuxième véhicule sans motif) sont dits AVANT le Ja, dans son ordre, avec ses fonctions et ses phrases
      ...(p.accord ? { schein: w.mitarbeiterId && s.fuehrerscheine ? fuehrerscheinSperrText(s.fuehrerscheine[w.mitarbeiterId], w.mitarbeiterName, p.jetzt()) || "" : "", ...((a) => (a && !txt(w.grund) ? { zweites: zweitesFahrzeugText(txt(w.mitarbeiterName), a), zweitesId: txt(a.id) } : { zweites: "" }))(fahrzeugAndersBesetzt(s, f.id, w.mitarbeiterId)) } : {}) };
  },
  schonDa: (w, l) => (l.fahrzeug && l.maId === txt(w.mitarbeiterId) ? (l.maId ? "Das Fahrzeug gehört schon dieser Person." : "Das Fahrzeug ist schon frei.") : ""),
  // un pas d'avant dans la même liste rend l'ancien véhicule libre : au moment du geste, la personne n'en a plus d'autre
  pruefen: (w, l, p) => (l.schein || l.tuev || (l.zweites && !wirdFrei(p, l.zweitesId)) ? l.schein || (l.tuev && `${l.tuev}.`) || l.zweites : !l.fahrzeug ? "Dieses Fahrzeug gibt es nicht mehr." : l.maId === txt(w.mitarbeiterId) ? (l.maId ? "Das Fahrzeug gehört schon dieser Person." : "Das Fahrzeug ist schon frei.") : ""),
  // 24.12.2026 (COORD) : der Fuhrpark kennt kein « ab » ; der Wechsel gilt mit dem Ja, auch wenn der Weg das Fahrzeug erst für einen späteren Tag nennt (`fuer`)
  satz: (w, l) => { const f = (l && l.fahrzeug) || "Fahrzeug", sofort = txt(w.fuer) ? ` Der Wechsel gilt sofort, geplant ist er für ${datum(w.fuer)}.` : "", von = l && l.person ? ` Bisher: ${l.person}.` : ""; return (w.mitarbeiterId ? `${f} geht an ${w.mitarbeiterName}.` : `${f} wird frei.`) + von + (l && l.achtung ? ` Achtung: ${l.achtung.replace(/\s—\s/, ". ")}.` : "") + sofort; },
  betroffen: (w, l) => [l && l.person, w.mitarbeiterId && w.mitarbeiterName],
  zurueck: (w, l) => (l && l.bleibtFrei ? { moeglich: false, satz: "Nicht rückgängig: mit abgelaufenem TÜV darf das Fahrzeug an niemanden gehen." } : { moeglich: true, satz: "Rückgängig möglich: das Fahrzeug geht an die Person von vorher zurück." }),
  async tun(w, l, p) {
    await (await p.fuhrpark()).zuordnen({ fahrzeugId: w.fahrzeugId, mitarbeiterId: w.mitarbeiterId || null, mitarbeiterName: w.mitarbeiterName || "", akteur: p.wer().name, erwartetMaId: l.maId || null, grund: w.grund || null, ...opt(p) });
    return { merk: { maId: l.maId || null, person: l.person || "" }, schluessel: ["state:fuhrpark"] };
  },
  async rueck(w, m, p) {
    await (await p.fuhrpark()).zuordnen({ fahrzeugId: w.fahrzeugId, mitarbeiterId: m.maId, mitarbeiterName: m.person, akteur: p.wer().name, erwartetMaId: w.mitarbeiterId || null, grund: RUECK_GRUND, ...opt(p) });
  },
  ziel: () => ({ view: "fzzuord" }), zielName: "Auto ↔ Mitarbeiter",
};

const fahrtText = (f) => [datum(f.datum), txt(f.abfahrtZeit), txt(f.abfahrtOrt) && `ab ${txt(f.abfahrtOrt)}`, txt(f.baustelle) && `nach ${txt(f.baustelle)}`].filter(Boolean).join(" ");
const sitzt = (f, w) => (f.mitfahrer || []).some((m) => (w.maId && m.maId ? m.maId === w.maId : gleich(m.name, w.name)));
async function fahrtLesen(w, p) {
  const l = await (await p.fahrten()).fahrten.liste();
  if (!Array.isArray(l)) return null;
  const f = l.find((x) => x.id === w.fahrtId);
  return f ? { fahrt: fahrtText(f), plaetze: Number.isFinite(+f.plaetze) ? +f.plaetze : null, besetzt: (f.mitfahrer || []).length, dabei: sitzt(f, w) } : { fahrt: "", dabei: false };
}
const einsteigen = async (w, p) => (await p.fahrten()).fahrten.einsteigen(w.fahrtId, { maId: w.maId, name: w.name, ...opt(p) }, p.wer().name);
const aussteigenTun = async (w, p) => (await p.fahrten()).fahrten.aussteigen(w.fahrtId, w.maId || w.name, p.wer().name, opt(p));
const FAHRT = { bereich: "fahrgemeinschaft", neu: [["fahrgemeinschaft"]], lesen: fahrtLesen, betroffen: (w) => [w.name], ziel: () => ({ view: "fahrgemeinschaft" }), zielName: "Fahrgemeinschaft" };
export const mitfahren = { ...FAHRT, art: ART.mitfahren, titel: "Mitfahren lassen", schonDa: (w, l) => (l.dabei ? `${w.name} fährt schon mit.` : ""),   // 25.12 : sans lui, une place partie après une panne restait « nicht angekommen » et « Rückgängig » la laissait
  pruefen: (w, l) => (!l.fahrt ? "Diese Fahrt gibt es nicht mehr." : l.dabei ? `${w.name} fährt schon mit.` : l.plaetze != null && l.besetzt >= l.plaetze ? "In dieser Fahrt ist kein Platz mehr frei." : ""),
  satz: (w, l) => `${w.name} fährt mit${l && l.fahrt ? `: ${l.fahrt}` : ""}.`,
  zurueck: { moeglich: true, satz: "Rückgängig möglich: die Person steigt wieder aus." },
  async tun(w, l, p) { await einsteigen(w, p); return { merk: {}, schluessel: ["state:fahrgemeinschaft"] }; }, rueck: (w, m, p) => aussteigenTun(w, p) };
export const aussteigen = { ...FAHRT, art: ART.aussteigen, titel: "Aus der Fahrt nehmen", schonDa: (w, l) => (l.fahrt && !l.dabei ? `${w.name} fährt hier nicht mit.` : ""),
  pruefen: (w, l) => (!l.fahrt ? "Diese Fahrt gibt es nicht mehr." : l.dabei ? "" : `${w.name} fährt hier nicht mit.`),
  satz: (w, l) => `${w.name} fährt nicht mehr mit${l && l.fahrt ? `: ${l.fahrt}` : ""}.`,
  zurueck: { moeglich: true, satz: "Rückgängig möglich, solange der Platz frei bleibt." },
  async tun(w, l, p) { await aussteigenTun(w, p); return { merk: {}, schluessel: ["state:fahrgemeinschaft"] }; }, rueck: (w, m, p) => einsteigen(w, p) };

async function fahrerSetzen(w, neu, grund, p) {
  const [f, s] = await Promise.all([p.fahrten(), p.fuhrpark().then((r) => r.uebersicht())]);
  await f.gemeinschaften.fahrerWechseln(w.fahrtId, { ...neu, fuehrerscheine: (s && s.fuehrerscheine) || null }, grund, p.wer().name);
}
export const fahrer = { ...FAHRT, art: ART.fahrer, titel: "Fahrer wechseln", schonDa: (w, l) => (l.fahrerId && l.fahrerId === txt(w.fahrerId) ? `${w.fahrerName} fährt schon.` : ""),
  async lesen(w, p) {
    const l = await (await p.fahrten()).gemeinschaften.liste();
    if (!Array.isArray(l)) return null;
    const f = l.find((x) => x.id === w.fahrtId), a = (f && f.fahrer) || {};
    return f ? { fahrt: fahrtText(f) || "Fahrgemeinschaft", fahrerId: txt(a.maId || a.id || f.fahrerId), fahrer: txt(a.name || f.fahrerName) } : { fahrt: "", fahrerId: "", fahrer: "" };
  },
  pruefen: (w, l) => (!l.fahrt ? "Diese Fahrgemeinschaft gibt es nicht mehr." : l.fahrerId && l.fahrerId === txt(w.fahrerId) ? `${w.fahrerName} fährt schon.` : ""),
  satz: (w, l) => `${w.fahrerName} fährt${l && l.fahrer ? ` statt ${l.fahrer}` : ""}. Alle in der Fahrt bekommen Bescheid.`,
  betroffen: (w, l) => [l && l.fahrer, w.fahrerName],
  zurueck: (w, l) => (l && l.fahrerId ? { moeglich: true, satz: "Rückgängig möglich: der alte Fahrer fährt wieder." } : { moeglich: false, satz: "Nicht rückgängig: der alte Fahrer ist nicht bekannt." }),
  async tun(w, l, p) { await fahrerSetzen(w, { fahrerId: w.fahrerId, fahrerName: w.fahrerName }, w.grund, p); return { merk: l.fahrerId ? { fahrerId: l.fahrerId, fahrerName: l.fahrer } : null, schluessel: ["state:fahrgemeinschaften"] }; },
  rueck: (w, m, p) => fahrerSetzen(w, m, RUECK_GRUND, p) };

// ---------- Unterkunft ----------
const HAUS = { bereich: "unterkunft", neu: [["unterkunft"]], ziel: () => ({ view: "unterkunft" }), zielName: "Unterkunft" };
const deckt = (b, von, bis) => !(b.bis && von && b.bis < von) && !(bis && b.von && b.von > bis);
async function hausLesen(w, p) {
  const l = await (await p.unterkunft()).repo.liste();
  if (!Array.isArray(l)) return null;
  const u = l.find((x) => x.id === w.unterkunftId);
  if (!u) return { haus: "" };
  const b = w.belegungId ? (u.belegungen || []).find((x) => x.id === w.belegungId) : null;
  // Règle 15 de l'app (melden statt blockieren) : le lit déjà pris se dit AVANT le Ja, avec sa fonction et ses mots (unterkunft/logic.js)
  let achtung = "";
  const neu = b ? { ...b, ...patch(w) } : { von: w.von, bis: w.bis || "", bett: w.bett };
  if (txt(neu.bett) && neu.von && (!b || Object.keys(patch(w)).length)) { const L = await import("../../../../../unterkunft/logic.js"); achtung = L.bettWarnungText(bettWort(neu.bett), L.bettKonflikte(u, neu, b ? { ausser: b.id } : {}).map((k) => ({ ...k, von: datum(k.von), bis: k.bis ? datum(k.bis) : "" }))); }
  const schon = !w.belegungId && txt(w.maId) && (u.belegungen || []).some((x) => txt(x.maId) === txt(w.maId) && txt(x.von) === txt(w.von) && txt(x.bis) === txt(w.bis) && (!txt(w.bett) || txt(x.bett) === txt(w.bett)));
  const mehr = { ...(achtung ? { achtung } : {}), ...(schon ? { schon: true } : {}) };
  return b ? { haus: txt(u.name), person: txt(b.name), von: txt(b.von), bis: txt(b.bis), bett: txt(b.bett), ...mehr }
    : { haus: txt(u.name), plaetze: Number.isFinite(+u.plaetze) && u.plaetze !== "" && u.plaetze != null ? +u.plaetze : null, belegt: w.belegungId ? null : (u.belegungen || []).filter((x) => deckt(x, w.von, w.bis)).length, person: "", ...mehr };
}
const bettWort = (x) => (/^bett\b/i.test(txt(x)) ? txt(x) : `Bett ${txt(x)}`), mitAchtung = (l) => (l && l.achtung ? ` Achtung: ${l.achtung}.` : "");
const vortag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
/** Ce que le changement remplace : le séjour d'aujourd'hui, et les nuits qui sortent du registre quand le début recule vers l'avant. */
const bisher = (l) => (l && l.von ? ` Bisher: ${datum(l.von)} bis ${l.bis ? datum(l.bis) : "offen"}${l.bett ? `, ${bettWort(l.bett)}` : ""}.` : "");
const verloren = (n, l) => (l && l.von && n.von && n.von > l.von ? ` Achtung: Die Nächte vom ${datum(l.von)} bis ${datum(vortag(n.von))} stehen dann nicht mehr im Verzeichnis. Hat ${l.person || "die Person"} dort geschlafen: den Beginn stehen lassen.` : "");
export const belegen = { ...HAUS, art: ART.belegen, titel: "Unterkunft zuordnen", lesen: hausLesen, schonDa: (w, l) => (l.schon ? `${w.name} hat dieses Bett schon.` : ""),
  pruefen: (w, l) => (!l.haus ? "Diese Unterkunft gibt es nicht mehr." : w.bis && w.bis < w.von ? "Das Ende liegt vor dem Beginn." : ""),
  satz: (w, l) => `${w.name} wohnt ab ${datum(w.von)}${w.bis ? ` bis ${datum(w.bis)}` : ""} in ${(l && l.haus) || "dieser Unterkunft"}.${l && l.plaetze != null && l.belegt != null ? ` Belegt: ${l.belegt} von ${l.plaetze}${l.belegt >= l.plaetze ? ", das Haus ist damit überbelegt" : ""}.` : ""}${mitAchtung(l)}`,
  betroffen: (w) => [w.name],
  zurueck: (w, l, p) => (txt(w.von) > heute(p) ? { moeglich: true, satz: "Rückgängig möglich, bis der Aufenthalt beginnt." } : { moeglich: false, satz: "Nicht rückgängig: der Aufenthalt hat begonnen. Dann hilft nur ein Auszug." }),
  async tun(w, l, p) {
    const u = await p.unterkunft(), a = p.wer();
    const r = await u.zuordnen({ unterkunftId: w.unterkunftId, belegung: { maId: w.maId, name: w.name, von: w.von, bis: w.bis || "", bett: w.bett || "", clientRequestId: p.ruf }, akteur: a.name, drole: a.drole });
    const e = (r && r.ergebnis) || {}, warn = ((r && r.auswirkungen) || []).filter((x) => /doppelt/.test(x.was)).map((x) => x.text);
    const id = e.belegungId || (e.belegung || {}).id || (e.von ? e.id : null) || await gelegt(w, p);
    return { merk: id && txt(w.von) > heute(p) ? { id } : null, hinweis: warn.join(" "), schluessel: ["state:unterkunft"] };
  },
  async rueck(w, m, p) { await (await p.unterkunft()).entfernen(w.unterkunftId, m.id, RUECK_GRUND, p.wer().name); } };
const heute = (p) => p.heute();
/** Le séjour que la porte vient de poser (par la clé du geste). */
async function gelegt(w, p) {
  const u = ((await (await p.unterkunft()).repo.liste()) || []).find((x) => x.id === w.unterkunftId);
  const b = ((u && u.belegungen) || []).find((x) => x.clientRequestId === p.ruf) || null;
  return b ? b.id : null;
}
export const belegungAendern = { ...HAUS, art: ART.belegungAendern, titel: "Belegung ändern", lesen: hausLesen, schonDa: (w, l) => { const n = patch(w), da = Object.keys(n); return l.haus && l.person && da.length && da.every((k) => n[k] === l[k]) ? "Die Belegung steht schon so." : ""; },
  pruefen(w, l) {
    if (!l.haus || !l.person) return "Diese Belegung gibt es nicht mehr.";
    const n = patch(w), da = Object.keys(n);
    if (!da.length) return "Es ist nichts zu ändern angegeben.";
    if (n.bis === "" && l.bis) return "Ein gesetzter Auszug wird im Schirm „Unterkunft“ zurückgenommen.";
    return da.every((k) => n[k] === l[k]) ? "Die Belegung steht schon so." : "";
  },
  satz: (w, l) => { const n = patch(w), t = []; if ("von" in n) t.push(`ab ${datum(n.von)}`); if ("bis" in n) t.push(`bis ${datum(n.bis)}`); if ("bett" in n) t.push(n.bett ? bettWort(n.bett) : "Bett frei wählbar"); return `${(l && l.person) || "Die Belegung"} in ${(l && l.haus) || "der Unterkunft"}: neu ${t.join(", ")}.${bisher(l)}${verloren(n, l)}${mitAchtung(l)}`; },
  betroffen: (w, l) => [l && l.person],
  zurueck: (w, l) => ("bis" in patch(w) && l && !l.bis ? { moeglich: true, satz: "Rückgängig möglich: der Auszug wird zurückgenommen." } : { moeglich: true, satz: "Rückgängig möglich: die alten Angaben kommen zurück." }),
  async tun(w, l, p) { const n = patch(w); await (await p.unterkunft()).repo.belegungAendern(w.unterkunftId, w.belegungId, n, p.wer().name); return { merk: Object.fromEntries(Object.keys(n).map((k) => [k, l[k] || ""])), schluessel: ["state:unterkunft"] }; },
  async rueck(w, m, p) {
    const r = (await p.unterkunft()).repo, alt = { ...m };
    if (alt.bis === "") { await r.belegungWiederOeffnen(w.unterkunftId, w.belegungId, RUECK_GRUND, p.wer().name); delete alt.bis; }
    if (Object.keys(alt).length) await r.belegungAendern(w.unterkunftId, w.belegungId, alt, p.wer().name);
  } };
const patch = (w) => Object.fromEntries(["von", "bis", "bett"].filter((k) => w[k] !== undefined).map((k) => [k, txt(w[k])]));
export const ausziehen = { ...HAUS, art: ART.ausziehen, titel: "Auszug eintragen", lesen: hausLesen, schonDa: (w, l) => (l.person && l.bis && l.bis === txt(w.bis) ? `Der Auszug steht schon: ${datum(l.bis)}.` : ""),
  pruefen: (w, l) => (!l.haus || !l.person ? "Diese Belegung gibt es nicht mehr." : l.bis ? `Der Auszug steht schon: ${datum(l.bis)}.` : w.bis < l.von ? "Der Auszug liegt vor dem Einzug." : ""),
  satz: (w, l) => `${(l && l.person) || "Die Person"} zieht am ${datum(w.bis)} aus ${(l && l.haus) || "der Unterkunft"} aus.`,
  betroffen: (w, l) => [l && l.person],
  zurueck: { moeglich: true, satz: "Rückgängig möglich: der Auszug wird zurückgenommen." },
  async tun(w, l, p) { await (await p.unterkunft()).repo.freigeben(w.unterkunftId, w.belegungId, w.bis, p.wer().name); return { merk: {}, schluessel: ["state:unterkunft"] }; },
  async rueck(w, m, p) { await (await p.unterkunft()).repo.belegungWiederOeffnen(w.unterkunftId, w.belegungId, RUECK_GRUND, p.wer().name); } };
