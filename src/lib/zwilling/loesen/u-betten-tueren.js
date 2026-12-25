// ============================================================
//  DER ZWILLING LÖST · IM HAUS ZU KLÄREN, DIE TÜREN (A4, 25.12.2026) — jede liest frisch und geht durch die Tür, die Wily schon hat (haus-unterkunft.js, haus-a5b.js, haus-a5c.js), mit ihrem Weg zurück.
//  Ein Aufenthalt, der heute schon beginnt, nimmt die Unterkunft nicht zurück : dann steht dort ein Satz statt « Rückgängig ».
// ============================================================
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../dates.js"; import { teile } from "./u-ressourcen.js"; import { nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), klein = (v) => txt(v).toLowerCase(), tag = (v) => txt(v).slice(0, 10), wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler";
const UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", KLAR = "Hier ist nichts mehr zu klären.", KEIN_BETT = "In diesem Haus ist für die ganze Zeit kein Bett frei. Such bitte ein anderes Haus aus.";

/** Was die Türen lesen und schreiben (Bänke : eigenes, nie die echte Datenbank). */
export const BT_HAUS = {
  haeuser: async () => (await import("../../../modules/assistent/voll1224/haus-unterkunft.js")).UK_LESEN.unterkuenfte(),
  vertraege: async () => (await import("../../../modules/unterkunft/repository.js")).unterkunftVertragRepository.liste(),
  probleme: async () => (await import("../../../modules/unterkunft/repository.js")).ukProblemeListe(),
  /** Fahrten, in denen diese Person ab diesem Tag sitzt : [{ datum, baustelle }] ; null : nicht gelesen. */
  fahrten: async (maId, ab) => { const R = await import("../../../modules/fahrgemeinschaft/repository.js"), [neu, hand] = await Promise.all([R.fahrgemeinschaftenRepository.liste(), R.fahrgemeinschaftRepository.liste()]), sitzt = (f) => [f.fahrerId, f.fahrer && f.fahrer.maId, ...L(f.mitfahrer).map((m) => m.maId)].some((x) => txt(x) === maId);
    return [...L(neu).filter((f) => !["Abgelehnt", "Beendet"].includes(f.status)), ...L(hand)].filter((f) => !f.deletedAt && !f.storniert && tag(f.datum) >= ab && sitzt(f)).map((f) => ({ datum: tag(f.datum), baustelle: txt(f.baustelle) })).sort((a, b) => a.datum.localeCompare(b.datum)); },
  nehmen: async (id, a) => (await import("../../../modules/unterkunft/repository.js")).unterkunftProblemUebernehmen(id, a),
  async tueren() { const [{ hausTueren }, { HAUS_WIDERRUF }] = await Promise.all([import("../../../modules/assistent/voll1224/haus.js"), import("../../assistent/widerruf1224/haus.js")]); return { tueren: { ...hausTueren({}), btNehmen: async ({ id, von, profil, schreibRechte }) => { await BT_HAUS.nehmen(id, { akteur: von, drole: profil, schreibRechte }); return { ok: true }; } }, zurueck: Object.fromEntries(Object.entries(HAUS_WIDERRUF).map(([k, v]) => [k, v.porte])) }; },
};

/** `planen(id)` → ein Grund (Text) oder [{ porte, args, wer?, fest? }] ; `args` darf erst beim Schritt lesen. */
async function laufen(dinge, wer, planen, text, hinweis = "") {
  const T = await BT_HAUS.tueren(), w = { profil: wer.drole, schreibRechte: wer.schreibRechte || null, von: wer.name }, getan = [], nicht = [], zurueck = [], leute = []; let fest = false;
  for (const id of L(dinge)) { const vorher = zurueck.length; try {
    const p = await planen(id); if (typeof p === "string") { nicht.push([id, p]); continue; }
    for (const s of p) { const a = typeof s.args === "function" ? await s.args() : s.args, r = await T.tueren[s.porte]({ ...a, ...w }); if (!r || r.ok === false) throw new Error((r && r.refus && r.refus.text) || "Das wurde nicht gespeichert."); if (s.wer) leute.push(s.wer); if (s.fest || !T.zurueck[s.porte]) fest = true; else zurueck.push({ ding: id, porte: T.zurueck[s.porte], args: { ...a, ergebnis: r } }); }
    getan.push(id);
  } catch (e) {
    //  ein Schritt ging nicht : was dieses Ding schon geschrieben hat, geht zurück, und der Satz sagt, was gilt (SMART-4, 25.12.)
    const meine = zurueck.splice(vorher).reverse(); let rest = false; for (const z of meine) try { const r = await T.tueren[z.porte]({ ...z.args, ...w }); if (r && r.ok === false) rest = true; } catch { rest = true; }
    nicht.push([id, `${wort(e).replace(/[.!]?$/u, ".")}${!meine.length ? "" : rest ? " Ein Teil steht noch: Sieh bitte in der Unterkunft nach." : " Nichts bleibt halb: Es ist wieder wie vorher."}`]);
  } }
  const namen = [...new Set(leute)];
  return { getan, nicht, text: getan.length ? `${text(getan.length, namen)}, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Es gab nichts zu tun.", ...(namen.length ? { namen } : {}), ...(getan.length && fest && hinweis ? { hinweis } : {}), zurueck: zurueck.length && !fest ? { porte: "btZurueck", args: { schritte: zurueck } } : null };
}

// ---------- das Haus ----------
const gilt = (b) => b && txt(b.id) && !b.deletedAt && !/storn/iu.test(txt(b.status)), offenAb = (b, heute) => gilt(b) && (!tag(b.bis) || tag(b.bis) >= heute);
const deckt = (a, b) => tag(a.von) <= (tag(b.bis) || "9999") && tag(b.von) <= (tag(a.bis) || "9999");
const zuletzt = (l) => [...l].sort((a, b) => tag(b.von).localeCompare(tag(a.von)) || txt(b.id).localeCompare(txt(a.id)))[0];
const offenesHaus = (u, zeit) => txt(u.name) && !u.deletedAt && !u.archiviert && !/^(?:beendet|nicht verfügbar)$/iu.test(txt(u.status)) && !(tag(u.verfuegbarBis) && tag(u.verfuegbarBis) < (tag(zeit.bis) || "9999"));
/** Das erste Bett, das in der ganzen Zeit frei ist ; wer ohne Bett im Haus schläft, belegt auch eins. */
async function freiesBett(u, zeit, ausser) {
  const { bettenListe } = await import("../../../modules/unterkunft/logic.js"), da = L(u.belegungen).filter((b) => gilt(b) && b.id !== ausser && deckt(b, zeit)), frei = bettenListe(u).filter((n) => !da.some((b) => klein(b.bett) === klein(n)));
  return frei.length > da.filter((b) => !txt(b.bett)).length ? frei[0] : "";
}
/** Das Ding → { u, b } : wessen Aufenthalt es meint ; bei zweien in einem Bett oder zu vielen im Haus : wer zuletzt gekommen ist. */
function wen(q, id, heute) {
  const t = teile(id); if (t.art === "belegung") { for (const u of L(q)) { const b = L(u.belegungen).find((x) => x && txt(x.id) === t.id); if (b) return offenAb(b, heute) && !txt(b.bett) ? { u, b } : null; } return null; }
  const m = /^([^:]+)(?::(.+))?$/u.exec(t.id), u = m && L(q).find((x) => x.id === m[1]); if (!u) return null; const alle = L(u.belegungen).filter((b) => offenAb(b, heute));
  if (t.art === "ueberbelegt") return alle.length > (Number(u.plaetze) || 0) ? { u, b: zuletzt(alle) } : null;
  if (t.art !== "bett" || !m[2]) return null; const hier = alle.filter((b) => klein(b.bett) === klein(m[2])), doppelt = hier.filter((b) => hier.some((c) => c !== b && deckt(b, c) && !(txt(b.maId) && txt(b.maId) === txt(c.maId))));
  return doppelt.length ? { u, b: zuletzt(doppelt) } : hier.length && !offenesHaus(u, zuletzt(hier)) ? { u, b: zuletzt(hier) } : null;
}
const zeitVon = (b) => ({ von: b.von, bis: b.bis || "" });
async function freiSchritt(q, id, heute) { const x = wen(q, id, heute); if (!x) return KLAR; const bett = await freiesBett(x.u, x.b, x.b.id); return bett ? { ...x, bett } : KEIN_BETT; }
async function freiesBettEintragen({ dinge }, wer) {
  const heute = berlinTag(wer.jetzt); return laufen(dinge, wer, async (id) => { const q = await BT_HAUS.haeuser(); if (!q) return UNGELESEN; const x = await freiSchritt(q, id, heute); if (typeof x === "string") return x; return [{ porte: "unterkunftBettSetzen", fest: teile(id).art === "bett", wer: `${txt(x.b.name)}: ${x.bett}`, args: { unterkunftId: x.u.id, belegungId: x.b.id, bett: x.bett, vorher: { ...zeitVon(x.b), bett: txt(x.b.bett) } } }]; }, (n) => `${viele(n, "Bett", "Betten")} eingetragen`, "Das alte Bett war doppelt belegt. Darum gibt es hier kein Rückgängig.");
}
/** Ab wann jemand umziehen kann, und wie er hier aufhört. */
function abschied(u, b, heute) {
  const von = tag(b.von), vorher = zeitVon(b), wer = { unterkunftId: u.id, belegungId: b.id };
  if (von > heute) return { ab: von, schritt: { porte: "unterkunftAufenthaltStornieren", args: { ...wer, vorher: { ...vorher, maId: b.maId || null, name: b.name, bett: txt(b.bett) } } } };
  const ende = von === heute ? heute : berlinTagPlus(heute, -1); return { ab: berlinTagPlus(ende, 1), schritt: { porte: "unterkunftAuszug", args: { ...wer, tag: ende, vorher } } };
}
async function haeuserWahl({ dinge }, wer) {
  const heute = berlinTag(wer.jetzt), q = await BT_HAUS.haeuser(), x = q && wen(q, L(dinge)[0], heute); if (!x) return []; const zeit = { von: abschied(x.u, x.b, heute).ab, bis: x.b.bis || "" }, l = [];
  for (const u of L(q)) if (u.id !== x.u.id && offenesHaus(u, zeit)) { const bett = await freiesBett(u, zeit); if (bett) l.push([u.id, txt(u.name), `${bett} ist frei`]); } return l.slice(0, 30);
}
async function umzug({ dinge, eingabe }, wer) {
  const heute = berlinTag(wer.jetzt), [{ bild }, LOGIK, { rufNeu }] = await Promise.all([import("../../../modules/assistent/voll1224/haus-unterkunft.js"), import("../../../modules/unterkunft/logic.js"), import("../../../modules/assistent/handelnBueroHilfe.js")]); let ziel = "";
  const um = [], r0 = await laufen(dinge, wer, async (id) => {
    const q = await BT_HAUS.haeuser(); if (!q) return UNGELESEN; const x = wen(q, id, heute); if (!x) return KLAR; const { ab, schritt } = abschied(x.u, x.b, heute), zeit = { von: ab, bis: x.b.bis || "" }, neu = L(q).find((u) => u.id === txt(eingabe) && u.id !== x.u.id && offenesHaus(u, zeit)), bett = neu ? await freiesBett(neu, zeit) : ""; if (!bett) return "In diesem Haus ist kein Bett mehr frei. Wähl bitte ein anderes."; if (zeit.bis && zeit.bis < ab) return "Der Aufenthalt endet heute. Ein Umzug lohnt nicht mehr."; ziel = txt(neu.name); if (txt(x.b.maId)) um.push({ id, maId: txt(x.b.maId), name: txt(x.b.name), ab });
    const leute = [{ maId: x.b.maId || null, name: x.b.name }]; return [{ porte: "unterkunftBelegen", wer: txt(x.b.name), args: async () => { const r = await BT_HAUS.haeuser(); if (!r) throw new Error(UNGELESEN); return { unterkunftId: neu.id, haus: ziel, leute, zeit, bett, ruf: rufNeu(), bild: bild(r, neu.id, leute, zeit, LOGIK) }; } }, schritt];   // erst das neue Bett, dann der Auszug : niemand steht ohne Haus da
  }, (n, namen) => `${namen[0] || "Eine Person"} zieht um: ${ziel}`);
  //  wer umzieht, steigt woanders ein : seine Fahrten ab dem Umzug werden genannt, mit dem Weg dorthin
  const l = []; for (const p of um.filter((y) => r0.getan.includes(y.id))) for (const f of L(await BT_HAUS.fahrten(p.maId, p.ab).catch(() => null))) { const tag = anzeigeTag(f.datum); if (!l.some((y) => y.startsWith(tag))) l.push(`${tag} ${f.baustelle}`); }   // je Tag einmal : dieselbe Fahrt steht oft in beiden Registern
  return l.length ? { ...r0, hinweis: `Abfahrtsort prüfen: ${l.slice(0, 3).join(", ")}${l.length > 3 ? ` und ${l.length - 3} weitere` : ""}.`, oeffnen: { text: "Fahrgemeinschaft öffnen", view: "fahrgemeinschaft" } } : r0;
}

// ---------- eine Person, zwei Betten ----------
const aufenthalte = (q, ma, heute) => { const l = L(q).flatMap((u) => L(u.belegungen).filter((b) => offenAb(b, heute) && txt(b.maId) === ma).map((b) => ({ u, b }))); return l.filter((x) => l.some((y) => y !== x && deckt(x.b, y.b))); };
async function giltWahl({ dinge }, wer) { const q = await BT_HAUS.haeuser(), { datumDe } = await import("../../../modules/unterkunft/logic.js"); return q ? aufenthalte(q, teile(L(dinge)[0]).id, berlinTag(wer.jetzt)).map(({ u, b }) => [b.id, `${txt(u.name)}${txt(b.bett) ? `, ${txt(b.bett)}` : ""}`, `seit ${datumDe(tag(b.von))}`]) : []; }
async function giltEintragen({ dinge, eingabe }, wer) {
  const heute = berlinTag(wer.jetzt); let ort = ""; return laufen(dinge, wer, async (id) => { const q = await BT_HAUS.haeuser(); if (!q) return UNGELESEN; const l = aufenthalte(q, teile(id).id, heute), bleibt = l.find((x) => x.b.id === txt(eingabe)); if (l.length < 2) return "Diese Person hat nur noch ein Bett."; if (!bleibt) return "Wähl bitte eines der Betten aus."; ort = txt(bleibt.u.name); return l.filter((x) => x !== bleibt && deckt(x.b, bleibt.b)).map((x) => ({ ...abschied(x.u, x.b, heute).schritt, wer: txt(x.b.name) })); }, (n, namen) => `${namen[0] || "Die Person"} wohnt in ${ort}`);
}

// ---------- ein gemeldetes Problem ----------
const problemKann = async ({ dinge }) => { const l = await BT_HAUS.probleme().catch(() => null); return l ? L(dinge).filter((id) => l.some((p) => p && p.id === teile(id).id && p.status !== "erledigt")) : null; };
const problemNehmen = ({ dinge }, wer) => laufen(dinge, wer, async (id) => [{ porte: "btNehmen", args: { id: teile(id).id } }], (n) => `${viele(n, "Problem", "Probleme")} übernommen`);
const problemFertig = ({ dinge, eingabe }, wer) => laufen(dinge, wer, async (id) => (txt(eingabe) ? [{ porte: "unterkunftProblemErledigen", fest: true, args: { id: teile(id).id, antwort: txt(eingabe) } }] : "Schreib bitte eine Antwort. Die Person liest sie."), (n) => `${viele(n, "Problem", "Probleme")} behoben`);

// ---------- ein Vertrag ----------
const vertragVon = async (id) => { const l = await BT_HAUS.vertraege(); return Array.isArray(l) ? l.find((v) => v && txt(v.id) === teile(id).id) || "Diesen Vertrag gibt es nicht mehr." : UNGELESEN; };
const istTag = (v) => /^\d{4}-\d\d-\d\d$/u.test(txt(v));
const vertragBis = ({ dinge, eingabe }, wer) => laufen(dinge, wer, async (id) => { const v = await vertragVon(id); if (typeof v === "string") return v; if (!istTag(eingabe)) return "Das Datum ist nicht lesbar."; if (txt(eingabe) <= tag(v.bis)) return "Das neue Ende muss nach dem alten liegen."; return [{ porte: "unterkunftVertragBis", args: { id: v.id, bis: txt(eingabe), vorher: zeitVon(v) } }]; }, () => "Vertrag verlängert");
const vertragEnde = ({ dinge }, wer) => laufen(dinge, wer, async (id) => { const v = await vertragVon(id); return typeof v === "string" ? v : !tag(v.bis) ? "Dieser Vertrag hat kein Ende." : [{ porte: "unterkunftVertragBeenden", args: { id: v.id, bis: tag(v.bis), grund: "Läuft aus, wird nicht verlängert", vorher: zeitVon(v) } }]; }, (n) => `${viele(n, "Vertrag läuft", "Verträge laufen")} aus`);
const vertragAuszug = ({ dinge, eingabe }, wer) => laufen(dinge, wer, async (id) => {
  const v = await vertragVon(id); if (typeof v === "string") return v; if (!istTag(eingabe)) return "Das Datum ist nicht lesbar."; const q = await BT_HAUS.haeuser(); if (!q) return UNGELESEN; const u = L(q).find((x) => x.id === v.unterkunftId), l = L(u && u.belegungen).filter((b) => offenAb(b, berlinTag(wer.jetzt)) && (!tag(b.bis) || tag(b.bis) > txt(eingabe))); if (!l.length) return "Nach diesem Tag ist dort niemand mehr eingetragen.";
  return l.map((b) => ({ ...(tag(b.von) > txt(eingabe) ? abschied(u, b, txt(eingabe)).schritt : { porte: "unterkunftAuszug", args: { unterkunftId: u.id, belegungId: b.id, tag: txt(eingabe), vorher: zeitVon(b) } }), wer: txt(b.name) }));
}, (n, namen) => `Auszug für ${viele(namen.length, "Person", "Personen")} eingetragen`);

export const TUEREN = {
  btFreiesBett: freiesBettEintragen, btHaeuser: haeuserWahl, btUmzug: umzug, btGiltWahl: giltWahl, btGilt: giltEintragen, btProblemKann: problemKann, btProblemNehmen: problemNehmen, btProblemFertig: problemFertig, btVertragBis: vertragBis, btVertragEnde: vertragEnde, btVertragAuszug: vertragAuszug,
  btFreiKann: async ({ dinge }, wer) => { const q = await BT_HAUS.haeuser(); if (!q) return null; const gut = []; for (const id of L(dinge)) if (typeof (await freiSchritt(q, id, berlinTag(wer.jetzt))) !== "string") gut.push(id); return gut; },
  async btZurueck({ schritte }, wer) {
    const T = await BT_HAUS.tueren(), w = { profil: wer.drole, schreibRechte: wer.schreibRechte || null, von: wer.name }, gut = new Set(), nicht = []; for (const s of [...L(schritte)].reverse()) try { const r = await T.tueren[s.porte]({ ...s.args, ...w }); if (r && r.ok === false) throw new Error((r.refus && r.refus.text) || "Das ging nicht zurück."); gut.add(s.ding); } catch (e) { nicht.push([s.ding, wort(e)]); }
    const getan = [...gut].filter((x) => !nicht.some(([y]) => y === x)); return getan.length ? { getan, nicht, text: `Zurückgenommen, ${uhr(wer.jetzt)}`, zurueck: null } : nichts(nicht.map(([x]) => x), (nicht[0] || [])[1] || "Es gab nichts zurückzunehmen.");
  },
};
