// ============================================================
//  PLAN 1222 · HAND — LE PLAN : Ersatz (la chaîne « Ersatz vorbereiten »), Plan senden, Bestätigung par l'Einsatzleitung.
//  Un geste = { art, titel, bereich, lesen, pruefen, satz, betroffen, zurueck, tun, rueck, ziel } ; voir ../katalog.js.
// ============================================================
import { ART } from "../_vertrag.js";
import { txt, gleich, datum, wocheText, TAGE, tagIso, HandNein, gescheitert, neinWenn, RUECK_GRUND, eingeplantUrteil, urteilGefragt, NACHWEIS_OFFEN } from "../form.js";

const ort = (w) => ({ block: Number(w.block), tag: Number(w.tag), pi: Number(w.pi) });
const wocheApp = (p, tag) => ((p.fenster() || {}).weeks || []).find((x) => x && x.tag === tag) || null;
const wannText = (w, l) => `${TAGE[Number(w.tag)] || "Tag"}, ${l && l.datum ? datum(l.datum) : wocheText(w.weekTag)}`;
const planZiel = (w) => ({ view: "plan", weekTag: w.weekTag, bi: w.block == null ? undefined : Number(w.block) });

/** Le jugement « darf eingeplant werden » de l'app vaut pour la semaine affichée : la semaine du geste est affichée d'abord. */
export async function wocheStellen(p, tag) {
  const da = () => { const f = p.fenster(); return f && f.week && f.week.tag === tag && typeof f.darf === "function" ? f : null; };
  if (da()) return da();
  const f = p.fenster();
  if (f && f.week && f.week.tag !== tag && typeof f.ziel === "function") f.ziel({ weekTag: tag });
  for (let i = 0; i < 20; i += 1) { await p.warten(150); if (da()) return da(); }
  throw new HandNein("Die App konnte nicht prüfen, ob der Ersatz eingeplant werden darf. Nichts wurde geändert.");
}
const tagVon = (woche, w) => (((((woche || {}).blocks || [])[Number(w.block)] || {}).days || [])[Number(w.tag)]) || null;
/** Avec la case vient l'heure de son changement (`stand` du jour, posé au serveur). Sans elle, « Plan senden » ne voyait rien de neuf chez une personne
 *  déjà servie dans la semaine avant les copies d'envoi : « Alle Eingeplanten haben den aktuellen Plan schon », et la suite du Weg s'arrêtait (24.12, app montée). */
export function stempelNachziehen(x, woche, w, jetzt = new Date().toISOString()) {
  const neu = tagVon(woche, w), alt = tagVon(x, w); if (!neu || !alt || txt(neu.sid) !== txt(alt.sid)) return false;
  const frisch = neu.stand && txt(neu.stand.am) > txt((alt.stand || {}).am);
  // la réponse n'apporte pas d'heure neuve (elle s'est perdue, la semaine a été relue) : la case vient pourtant de changer. `stand` ne part jamais d'ici : l'écriture le recalcule contre la semaine du serveur (planStand.js)
  alt.stand = frisch ? JSON.parse(JSON.stringify(neu.stand)) : txt((alt.stand || {}).am) > jetzt ? alt.stand : { am: jetzt, von: null }; return true;   // une heure plus récente sur l'appareil reste
}
/** La chaîne a écrit le plan : la semaine ouverte dans l'app reprend SEULEMENT cette case ; on attend qu'elle montre `name` (le pas suivant, Plan senden, la lit). */
export async function wocheNachziehen(p, f, w, r, name) {
  if (!f || typeof f.updateWeek !== "function") return;
  const m = await p.plan();
  f.updateWeek(w.weekTag, (x) => { const da = m.uebernehmen(x, r.woche, ort(w), (r.ergebnis || {}).nachher || null); if (da) stempelNachziehen(x, r.woche, w); return da; });
  for (let i = 0; name && i < 20; i += 1) { const x = wocheApp(p, w.weekTag); if (!x || gleich((m.lage(x, ort(w)) || {}).abwesender, name)) break; await p.warten(150); }
}
export const abwesendGemeldet = (liste, name, tag) => liste.some((a) => a && gleich(a.name, name) && !a.deletedAt && !["abgelehnt", "storniert"].includes(txt(a.status))
  && (!tag || (txt(a.von) && txt(a.von) <= tag && tag <= (txt(a.bis) || txt(a.von)))));

/** « Achtung: … weniger als 11 Stunden Ruhe » pour la phrase du geste ; "" si une étape avant change déjà cette semaine (jugé alors par la porte) ou si rien n'est lisible. */
export async function ruheVorher(p, w, name, feld) {
  return [await neinVorher(p, w, name, feld), await nurRuhe(p, w, name, feld)].filter(Boolean).join(" ");
}
/** « hat diese Schicht schon abgelehnt » : la réponse enregistrée à CETTE place ; pas lue → rien n'est affirmé. */
async function neinVorher(p, w, name, feld) {
  if (!txt(name) || typeof p.einplanen !== "function") return "";
  try { const e = await p.einplanen(), n = typeof e.hatAbgelehnt === "function" ? await e.hatAbgelehnt(wocheApp(p, w.weekTag), w, name, feld) : null; return n ? `Achtung: ${name} hat diese Schicht schon abgelehnt${n.am ? ` (${datum(n.am)})` : ""}${n.grund ? `. Grund: ${n.grund.replace(/\.+$/, "")}` : ""}.` : ""; } catch { return ""; }
}
async function nurRuhe(p, w, name, feld) {
  if (typeof p.fenster !== "function") return "";
  const f = p.fenster() || {}, week = wocheApp(p, w.weekTag);
  if (!txt(name) || !week || typeof p.einplanen !== "function" || (p.davor || []).some((a) => { const x = (a && a.werte) || {}; return gleich(x.statt, name) || gleich(x.abwesender, name); })) return "";
  try { const e = await p.einplanen(); return typeof e.ruheAchtung === "function" ? e.ruheAchtung({ week, ...ort(w), name, wochen: f.weeks, feld }) : ""; } catch { return ""; }
}
export const ersatz = {
  art: ART.ersatz, titel: "Ersatz einsetzen", bereich: "plan", neu: [["plan"], ["ketten"]],
  async lesen(w, p) {
    const [m, woche] = await Promise.all([p.plan(), p.woche(w.weekTag)]);
    if (!woche) return null;
    const l = m.lage(woche, ort(w)), datumL = l ? tagIso(woche.monday, w.tag) : "";
    if (l) await urteilGefragt(p, () => eingeplantUrteil(p.fenster(), { name: w.ersatz, maId: w.ersatzMaId, datum: datumL, funktion: l.funktion }, w.weekTag));   // `pruefen` juge ensuite avec la réponse
    const achtung = l ? await ruheVorher(p, w, w.ersatz, "abgerechnet") : "";
    return l ? { ...l, datum: tagIso(woche.monday, w.tag), ...(achtung ? { achtung } : {}) } : { abwesender: "", funktion: "", datum: "" };
  },
  schonDa: (w, l) => (gleich(l.abwesender, w.ersatz) ? `${w.ersatz} steht schon in dieser Schicht.` : ""),
  pruefen(w, l, p) {
    if (!l.abwesender) return "Diese Schicht steht nicht mehr im Wochenplan.";
    if (!gleich(l.abwesender, w.abwesender)) return { veraltet: `In dieser Schicht steht jetzt ${l.abwesender}.` };
    if (gleich(w.ersatz, w.abwesender)) return "Ersatz und abwesende Person sind dieselbe.";
    const f = p.fenster();
    if (!f || typeof f.updateWeek !== "function") return { schirm: "Der Wochenplan ist hier nicht geladen." };
    if (Array.isArray(f.antraege) && !abwesendGemeldet(f.antraege, w.abwesender, l.datum)) return `Für ${w.abwesender} ist an diesem Tag keine Abwesenheit gemeldet. Erst die Abwesenheit eintragen.`;
    const r = eingeplantUrteil(f, { name: w.ersatz, maId: w.ersatzMaId, datum: l.datum, funktion: l.funktion }, w.weekTag);
    if (r.offen) return { nichtGelesen: NACHWEIS_OFFEN(w.ersatz) };
    if (r.ok === false) return `${w.ersatz} darf für diese Schicht nicht eingeplant werden${r.text ? `: ${r.text}` : ""}.`;
    if (r.ok === null && f.week && f.week.tag === w.weekTag) return `Die App konnte nicht prüfen, ob ${w.ersatz} hier eingeplant werden darf.`;
    return "";
  },
  satz: (w, l) => `${w.ersatz} arbeitet statt ${w.abwesender} (${wannText(w, l)}).${l && l.achtung ? ` ${l.achtung}` : ""}`,
  betroffen: (w) => [w.abwesender, w.ersatz],
  zurueck: { moeglich: true, satz: "Rückgängig möglich, solange niemand die Schicht danach ändert." },
  async tun(w, l, p) {
    const f = await wocheStellen(p, w.weekTag), wer = p.wer(), m = await p.plan();
    const woche = await p.woche(w.weekTag);
    if (!woche) throw new HandNein("Der Wochenplan ist nicht gelesen.");
    const k = neinWenn(m.kontext({ week: woche, ...ort(w), ersatz: w.ersatz, ersatzMaId: w.ersatzMaId || "", datum: l.datum }));
    if ((await urteilGefragt(p, () => eingeplantUrteil(p.fenster() || f, { name: w.ersatz, maId: w.ersatzMaId, datum: l.datum, funktion: l.funktion }, w.weekTag))).offen) throw new HandNein(NACHWEIS_OFFEN(w.ersatz));
    const von = wer.name, drole = wer.drole;
    const v = neinWenn(await m.ketten.vorbereiten({ kette: k.kette, kontext: k.kontext, von, drole }));
    const id = v.kette.id, st = (v.kette.schritte || []).find((s) => s.code === "plan_ersetzen");
    if (!st || !st.freigabe) neinWenn(await m.ketten.freigeben({ ketteId: id, schritte: ["plan_ersetzen"], von, drole }));
    const r = neinWenn(await m.ketten.schrittAusfuehren({ ketteId: id, schritt: "plan_ersetzen", von, drole, woche, darfEingeplant: (x) => eingeplantUrteil(p.fenster() || f, x, w.weekTag).ok }));
    if (r.art === "fehlgeschlagen") throw gescheitert(r.fehler);
    if (r.woche) await wocheNachziehen(p, f, w, r, w.ersatz);
    return { merk: { ketteId: id }, hinweis: "Die weiteren Schritte (Bescheid, Fahrt, Unterkunft) stehen in der Kette „Ersatz“ und brauchen je ein eigenes Ja." };
  },
  async rueck(w, merk, p) {
    const wer = p.wer(), m = await p.plan(), woche = await p.woche(w.weekTag);
    const r = neinWenn(await m.ketten.schrittZurueckziehen({ ketteId: merk.ketteId, schritt: "plan_ersetzen", grund: RUECK_GRUND, von: wer.name, drole: wer.drole, woche }));
    if (r.art === "fehlgeschlagen" || r.fehler) throw gescheitert(r.fehler);
    const f = p.fenster();
    if (r.woche) await wocheNachziehen(p, f, w, r, "");
  },
  ziel: planZiel, zielName: "Wochenplan",
};

/** Ce que les pas d'avant changent dans cette semaine : [case, personne qui y entre]. */
const eintritte = (w, p) => ((p && p.davor) || []).filter((a) => a && (a.art === ART.ersatz || a.art === ART.besetzen) && (a.werte || {}).weekTag === w.weekTag)
  .map((a) => ({ ...ort(a.werte), name: txt(a.art === ART.ersatz ? a.werte.ersatz : a.werte.name), id: txt(a.art === ART.ersatz ? a.werte.ersatzMaId : a.werte.maId) })).filter((e) => e.name);
/** La semaine telle qu'elle sera à l'envoi (rien n'est écrit) : l'app compte ALORS qui reçoit le plan. Lue telle quelle, la liste disait « geht an 1 Person » en nommant
 *  quelqu'un d'autre que la personne choisie ; et qui n'a plus aucune Schicht après le remplacement ne reçoit rien (les deux vus en Staging le 23.12.2026). */
export const wocheNachher = (woche, rein, jetzt = new Date().toISOString()) => rein.reduce((x, e) => ({ ...x, blocks: (x.blocks || []).map((b, bi) => (bi !== e.block || !b ? b : { ...b, ...(Array.isArray(b.days) ? { days: b.days.map((D, d) => (d === e.tag && D ? { ...D, stand: { am: jetzt, von: null } } : D)) } : null), pers: (b.pers || []).map((z, i) => (i !== e.pi || !z || !z.perDay ? z : { ...z, perDay: z.perDay.map((c, d) => {
  if (d !== e.tag || !c) return c;
  const steht = txt(c.abgerechnet) || txt(c.gemeldet);
  return gleich(steht, e.name) ? c : steht ? { ...c, abgerechnet: e.name, abMaId: e.id } : { ...c, gemeldet: e.name, maId: e.id };
}) })) })) }), woche);
export const planSenden = {
  art: ART.planSenden, titel: "Plan senden", bereich: "plan", neu: [["whatsapp"]],
  async lesen(w, p) {
    const f = p.fenster(), woche = wocheApp(p, w.weekTag);
    if (!f || !woche || !f.waState || !f.stammdaten) return null;
    const s = (await p.senden()).lage({ week: woche, waState: f.waState, stammdaten: f.stammdaten });
    return { offen: s.zuSenden.length, namen: [...s.zuSenden].sort().join(", ") };
  },
  /** Qui recevra le plan au moment de l'envoi, après les pas d'avant ; aucun pas d'avant → null (l'état lu suffit). Jamais dans `lesen` : au « Ja » l'état est relu SANS ces pas et doit être le même. */
  async vorschau(w, l, p) {
    const rein = eintritte(w, p), f = p.fenster(), woche = wocheApp(p, w.weekTag);
    if (!rein.length || !woche) return null;
    const s = (await p.senden()).lage({ week: wocheNachher(woche, rein), waState: f.waState, stammdaten: f.stammdaten });
    return rein.reduce((x, e) => (x.some((n) => gleich(n, e.name)) ? x : [...x, e.name]), [...s.zuSenden]).sort();   // qui entre par un pas d'avant a toujours un plan nouveau
  },
  schonGut: (w, l) => (l && l.offen === 0 ? "Nichts zu senden: alle Eingeplanten haben den aktuellen Plan schon." : ""),
  pruefen(w, l, p) {
    if (!l.offen && !eintritte(w, p).length) return "Alle Eingeplanten haben den aktuellen Plan schon.";
    const f = p.fenster();
    return typeof f.setMsgs === "function" && typeof f.setWaState === "function" ? "" : { schirm: "Das Senden geht nur im Wochenplan." };
  },
  satz: (w, l, p, an) => { const n = an ? an.length : l ? l.offen : null; return n === 0 ? `Danach geht der neue Plan für die ${wocheText(w.weekTag)} an alle, bei denen sich etwas ändert.${p && p.einJa ? "" : " Die App fragt vor dem Senden noch einmal."}` : `Der Plan für die ${wocheText(w.weekTag)} geht an ${n === null ? "nicht gelesen" : n} ${n === 1 ? "Person" : "Personen"}.${p && p.einJa ? "" : " Die App fragt vor dem Senden noch einmal."}`; },
  betroffen: (w, l, p, an) => an || (l && l.namen ? l.namen.split(", ") : []),
  zurueck: { moeglich: false, satz: "Nicht rückgängig: eine gesendete Nachricht bleibt gesendet." },
  async tun(w, l, p) {
    const f = p.fenster(), woche = wocheApp(p, w.weekTag), s = await p.senden();
    if (!woche) throw new HandNein("Die Woche ist nicht mehr geladen.");
    const lage = s.lage({ week: woche, waState: f.waState, stammdaten: f.stammdaten });
    let letzte = "";
    const toast = (t, art) => { letzte = txt(t); if (f.toast) f.toast(t, art); };
    const ok = await s.senden({ week: woche, wi: f.weeks.indexOf(woche), hinweise: f.hinweise, stammdaten: f.stammdaten, wochen: f.weeks, eins: lage.einsaetze,
      setMsgs: f.setMsgs, setWaState: f.setWaState, toast, nurNeue: true, waState: f.waState });
    if (ok !== true) throw new HandNein(letzte || "Der Plan wurde nicht gesendet.");
    s.melden(woche, lage);
    // la garde de l'app (Nachweis, absence, refus) peut avoir écarté quelqu'un : qui n'a rien reçu est nommé, jamais « erledigt » pour tous
    for (let i = 0; i < 20 && p.fenster().waState === f.waState; i += 1) await p.warten(150);
    const fehlen = (x) => { const da = new Set(s.lage({ week: x, waState: p.fenster().waState, stammdaten: f.stammdaten }).zuSenden); return lage.zuSenden.filter((n) => da.has(n)); };
    let ohne = fehlen(wocheApp(p, w.weekTag) || woche);
    // l'envoi écrit aussi sa copie dans la semaine du SERVEUR ; la semaine de l'écran la reçoit plus tard : au deuxième envoi, elle seule dirait « 0 von 2 » alors que tout est parti
    if (ohne.length) { const x = await Promise.resolve(p.woche(w.weekTag)).catch(() => null); if (x) ohne = fehlen(x).filter((n) => ohne.includes(n)); }
    const schluessel = ["state:msgs", "state:wa"];   // une panne : le plan attend sur l'appareil, il n'est chez personne. « Gesendet » n'est dit que si rien n'attend
    return ohne.length ? { teil: true, schluessel, hinweis: `Gesendet an ${lage.zuSenden.length - ohne.length} von ${lage.zuSenden.length}. Nicht gesendet an: ${ohne.join(", ")}.` } : { schluessel, hinweis: `Gesendet an ${lage.zuSenden.length} von ${lage.zuSenden.length}.` };
  },
  ziel: (w) => ({ view: "plan", weekTag: w.weekTag }), zielName: "Wochenplan",
};

const QUELLE = { whatsapp: "WhatsApp", telefon: "Telefon", manuell: "vor Ort", app: "App", tausch: "Tausch" };
const einsatzVon = (m, woche, w) => m.einsaetze(woche).find((e) => e.block === Number(w.block) && e.tag === Number(w.tag) && e.id.endsWith(`_${Number(w.pi)}`)) || null;
export const bestaetigen = {
  art: ART.bestaetigen, titel: "Schicht bestätigen", bereich: "bestaetigung", neu: [["bestaetigung"]],
  async lesen(w, p) {
    const [b, woche] = await Promise.all([p.bestaetigung(), p.woche(w.weekTag)]);
    if (!woche) return null;
    const stand = await b.repo.list(w.weekTag), e = einsatzVon(b, woche, w);
    if (!e) return { name: "", status: "", datum: "" };
    const st = b.status(woche, (stand || {}).conf || {}, (stand || {}).conf2 || {}).get(e.id);
    return { name: e.name, status: (st && st.st) || "offen", von: e.von || "", bis: e.bis || "", datum: tagIso(woche.monday, w.tag) };
  },
  pruefen(w, l) {
    if (!l.name) return "Diese Schicht steht nicht mehr im Wochenplan.";
    if (!gleich(l.name, w.name)) return { veraltet: `In dieser Schicht steht jetzt ${l.name}.` };
    return l.status === "bestaetigt" ? "Diese Schicht ist schon bestätigt." : "";
  },
  satz: (w, l) => `Schicht von ${w.name} (${wannText(w, l)}) wird bestätigt. Eingetragen von dir, Quelle: ${QUELLE[w.quelle] || w.quelle}.`,
  betroffen: (w) => [w.name],
  zurueck: { moeglich: true, satz: "Rückgängig möglich: die Schicht steht dann wieder auf offen." },
  async tun(w, l, p) {
    const [b, woche] = await Promise.all([p.bestaetigung(), p.woche(w.weekTag)]), wer = p.wer();
    const einsatz = woche && einsatzVon(b, woche, w);
    if (!einsatz) throw new HandNein("Diese Schicht steht nicht mehr im Wochenplan.");
    await b.bestaetigen({ week: woche, einsatz, name: einsatz.name, status: "bestaetigt", grund: w.grund, quelle: w.quelle, stellvertretend: true, erfasstVon: wer.name, drole: wer.drole, schreibRechte: p.rechte() });
    return { merk: { name: einsatz.name, maId: einsatz.maId || null, schichtKey: b.sKey(einsatz), monat: txt(l.datum).slice(0, 7) }, schluessel: ["state:conf2"] };
  },
  async rueck(w, merk, p) {
    const [b, woche] = await Promise.all([p.bestaetigung(), p.woche(w.weekTag)]);
    if (merk.monat && await b.monatZu(merk.monat)) throw new HandNein("Der Monat ist abgeschlossen: keine Änderung mehr möglich.");
    await b.repo.antwort({ tag: w.weekTag, name: merk.name, maId: merk.maId, schichtKey: merk.schichtKey, status: "offen", grund: RUECK_GRUND, quelle: "dispo-tag", alleSchichten: b.alleSchichten(woche, merk.name) });
  },
  ziel: () => ({ view: "unbest" }), zielName: "Bestätigungen",
};
