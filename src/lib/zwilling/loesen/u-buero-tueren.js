// ============================================================
//  DER ZWILLING LÖST · BÜRO, DIE TÜREN (JUMEAU-3, 24.12.2026) — jede führt zu einer Tür, die es schon gibt: Tagesbericht (Funktion übergeben), Rechte, Konten prüfen (Stammdaten), Koordination.
//  Eine Tür handelt auf GENAU die gezeigten Dinge, liest vorher frisch und sagt für jedes, was nicht ging. Rechte: dieselben wie auf dem Schirm, der Server prüft noch einmal.
// ============================================================
import { relaisFeld } from "./relais.js";
import { darfMitarbeiterEinladen, darfRechteAendern, istAdmin, DROLE_LABEL } from "../../roles.js";
import { berlinTag, berlinTagPlus } from "../../dates.js";
import { DIENST, nichts, uhr, viele } from "./vertrag.js";
import { kontoWissenSetzen } from "./u-buero.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), klein = (v) => txt(v).toLowerCase().replace(/\s+/gu, " ");
const UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", KEIN_RECHT = "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter.", GEAENDERT = "Das wurde inzwischen geändert. Es wird nichts überschrieben.", RUECK = "Im Zwilling zurückgenommen";
const grundVon = (e) => txt((e && (e.message || e.fehler)) || e) || "Unbekannter Fehler", rest = (id) => txt(id).slice(txt(id).indexOf(":") + 1), kurzL = (l, max = 6) => `${l.slice(0, max).join(", ")}${l.length > max ? ` und ${l.length - max} weitere` : ""}`;
/** Jedes Ding einzeln: ein Fehler hält die anderen nicht auf. tun → '' (getan) oder der Grund. */
async function einzeln(dinge, tun, wort = grundVon) { const getan = [], nicht = []; for (const id of L(dinge)) { try { const g = await tun(id); if (g) nicht.push([id, g]); else getan.push(id); } catch (e) { nicht.push([id, wort(e)]); } } return { getan, nicht }; }
const fertig = (r, text, wer, { namen = [], zurueck = null, danach = "" } = {}) => ({ ...r, text: r.getan.length ? `${text}, ${uhr(wer.jetzt)}${danach ? `. ${danach}` : ""}` : (r.nicht[0] || [])[1] || "Nichts geändert.", namen: [...new Set(namen)], zurueck: r.getan.length ? zurueck : null });

/** Was die Türen lesen und schreiben (Bänke: eigene, nie die echte Datenbank). */
export const BUERO_HAUS = Object.freeze({
  async stamm() { const r = await (await import("../../../modules/tagesbericht/repository.js")).tagesberichtRepository.stammLesen(); return r && !r.fehler && Array.isArray(r.zuordnungen) ? r : null; },
  async stammSchreiben(ops) { const r = await (await import("../../../modules/tagesbericht/repository.js")).tagesberichtRepository.stammSchreiben(ops); if (r && r.fehler) throw new Error(r.fehler); return r; },
  async traeger() { const r = await (await import("../../../modules/zwillingRegler/traeger.js")).traegerLesen(); return r && !r.fehler ? r : null; },
  async konten() { const r = await (await import("../../adminTuer.js")).adminAufruf({ action: "list" }); return r && Array.isArray(r.profiles) ? r.profiles : null; },
  async akten() { const [{ sGet }, { leseFehlerFuer }] = await Promise.all([import("../../storage.js"), import("../../leseFehler.js")]), sd = await sGet("app:stammdaten", null); return leseFehlerFuer(["app:stammdaten"]) || !sd || !Array.isArray(sd.mitarbeiter) ? null : sd.mitarbeiter; },
  async einladen(maId, email) { return (await import("../../adminTuer.js")).adminAufruf({ action: "invite", email, role: "mitarbeiter", mitarbeiter_id: maId, redirectTo: typeof location !== "undefined" ? location.origin : undefined }); },
  async rpc(name, args) { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.rpc(name, args); if (error) throw error; return data; },
  async aktivSetzen(k, wer) { return (await import("../../adminTuer.js")).zugangAktivSetzen(k, wer); },
  async rechte() { const [a, b, c, d] = await Promise.all([import("../../rechte.js"), import("../../rechteKatalog.js"), import("../../rechteSpeicher.js"), import("../../rechteMaSpalte.js")]); return { ...d, ...b, ...c, ...a, setzen: async (l) => a.rechteSetzen((await import("../../../supabase.js")).supabase, l) }; },
  async spur(z) { try { await (await import("../../verlauf.js")).logEreignis(z); } catch { /* die Änderung steht */ } },
  async glocke(n) { await (await import("../../../modules/notifications/repository.js")).notificationsRepository.sende(n); },
  async glockeWeg(id) { await (await import("../../../modules/notifications/repository.js")).notificationsRepository.zurueckziehen(id); },
  async koordination() { return (await import("../../../modules/koordination/repository.js")).koordinationRepository; },
});

// ---------- Aufgaben (Koordination) ----------
async function aufgabeGeben(H, { titel, beschreibung = "", an }, wer) {
  const selbst = an === wer.drole;
  if (!selbst && wer.drole === "qm") { const glocke = `zwilling-hinweis:buero:${an}:${wer.jetzt.getTime().toString(36)}`; await H.glocke({ an: `dispo:${an}`, id: glocke, typ: "info", prioritaet: "wichtig", titel, text: `Hinweis vom Qualitätsmanagement: ${titel}.${beschreibung ? `\n${beschreibung}` : ""}`, ziel: { view: "mein_zwilling" } }); return { glocke }; }   // das Qualitätsmanagement schlägt vor, es weist keine Aufgabe zu
  return (await H.koordination()).todoSpeichern({ titel, beschreibung, besitzerRolle: an, deadline: berlinTagPlus(berlinTag(wer.jetzt), 1), prioritaet: "wichtig", quelle: selbst ? "selbst" : "zugewiesen", ...(selbst ? {} : { zugewiesenVon: wer.drole }), gesetztVon: wer.drole, ...relaisFeld(wer) });
}
const spaet = (l) => (l.some((t) => t && t.glockeFehler) ? ". Noch nicht benachrichtigt." : "");
async function aufgabenZurueck({ aufgaben }, wer, H) {
  const alle = L(aufgaben), dinge = alle.flatMap((a) => L(a.dinge)); if (alle.every((a) => a.glocke)) { for (const a of alle) await H.glockeWeg(a.glocke); return fertig({ getan: dinge, nicht: [] }, "Zurückgenommen", wer); } const repo = await H.koordination(), s = await repo.uebersicht({ drole: wer.drole }); if (!s || s.leseFehler) return nichts(dinge, UNGELESEN); const getan = [], nicht = [];
  for (const a of alle) { const t = L(s.todos).find((x) => x.id === a.id), g = !t ? "Diese Aufgabe gibt es nicht mehr." : !["offen", "zugewiesen"].includes(t.status) ? "Diese Aufgabe wird schon bearbeitet." : ""; if (g) { nicht.push(...L(a.dinge).map((d) => [d, g])); continue; } try { await repo.todoLoeschen(a.id, RUECK, { rolle: wer.drole, eigene: true }); getan.push(...L(a.dinge)); } catch (e) { nicht.push(...L(a.dinge).map((d) => [d, grundVon(e)])); } }
  return fertig({ getan, nicht }, "Zurückgenommen", wer);
}

// ---------- recht ----------
/** « [stoerungen:]kompass:traeger_ohne_recht:tor:<Konto>:<Funktion>:<art>:<Recht> » */
export const rechtDing = (id) => { const m = /^(?:stoerungen:)?kompass:traeger_ohne_recht:tor:([0-9a-f-]{36}):([a-z0-9_]+):(haupt|vertretung):(.+)$/u.exec(txt(id)); return m ? { konto: m[1], funktion: m[2], art: m[3], recht: m[4] } : null; };
const gilt = (z, tag) => !z.archiviert && z.gueltig_ab <= tag && (!z.gueltig_bis || z.gueltig_bis >= tag), profileVon = (k) => (L(k.profile).length ? L(k.profile) : [k.drole]);
const HAT = "Das Profil hat dieses Recht schon.", SCHON = "Diese Aufgabe liegt nicht mehr bei der Person.";
/** Wer darf den Bildschirm schon öffnen, der Beste zuerst: wer die Funktion schon vertritt, dann wessen eigenes Profil es ist, dann wer weniger trägt. Die Geschäftsführung schreibt keinen Tagesbericht. */
export function mitRecht({ ding, stamm, konten, rollen, tag }) {
  const z = L(stamm.zuordnungen).filter((x) => gilt(x, tag)), last = (id) => z.filter((x) => x.profil_id === id).length, vertritt = (id) => z.some((x) => x.profil_id === id && x.funktion_id === ding.funktion && x.art === "vertretung"), hat = (id) => z.some((x) => x.profil_id === id && x.funktion_id === ding.funktion && (x.art === "haupt" || x.art === ding.art));
  const punkt = (k) => (vertritt(k.id) ? 0 : 4) + (["master", "teamleiter"].includes(k.drole) ? 2 : 0) + (rollen.includes(k.drole) ? 0 : 1);
  return L(konten).filter((k) => k.id !== ding.konto && txt(k.name) && profileVon(k).some((p) => rollen.includes(p)) && !(profileVon(k).includes("chefin") && !profileVon(k).includes("master")) && !hat(k.id))
    .sort((a, b) => punkt(a) - punkt(b) || last(a.id) - last(b.id) || a.name.localeCompare(b.name, "de"))
    .map((k) => ({ id: k.id, name: txt(k.name).includes("@") ? `${DROLE_LABEL[k.drole] || "Büro"} (ohne Namen)` : txt(k.name), grund: vertritt(k.id) ? "vertritt sie schon" : `${DROLE_LABEL[profileVon(k).find((p) => rollen.includes(p))] || "Büro"}, ${viele(last(k.id), "Funktion", "Funktionen")}` }));
}
async function rechtLage(H, wer) { const [stamm, t, R] = await Promise.all([H.stamm(), H.traeger(), H.rechte()]); return stamm && t && R.rechteGeladen() ? { stamm, konten: t.konten, R, tag: berlinTag(wer.jetzt) } : null; }
async function uebergeben({ dinge, an }, wer, H) {
  if (!istAdmin(wer.drole)) return nichts(dinge, KEIN_RECHT); const X = await rechtLage(H, wer); if (!X) return nichts(dinge, UNGELESEN);
  const { funktionUebergeben, zuordnungBeenden, zuordnungOp, neueId } = await import("../../../modules/tagesbericht/stammOps.js"), namen = [], rueck = [];
  const r = await einzeln(dinge, async (id) => {
    const d = rechtDing(id); if (!d) return "Dafür gibt es hier keine Aufgabe."; const alt = L(X.stamm.zuordnungen).filter((z) => gilt(z, X.tag) && z.profil_id === d.konto && z.funktion_id === d.funktion && z.art === d.art); if (!alt.length) return SCHON;
    const l = mitRecht({ ding: d, stamm: X.stamm, konten: X.konten, rollen: X.R.rollenMitRecht(d.recht), tag: X.tag }), neu = an ? l.find((k) => k.id === an) : l[0]; if (!neu) return an ? "Diese Person darf den Bildschirm nicht öffnen." : "Sonst darf niemand diesen Bildschirm öffnen. Gib das Recht.";
    const ops = d.art === "haupt" ? funktionUebergeben({ stamm: X.stamm, funktion_id: d.funktion, von_profil: d.konto, an_profil: neu.id, ab: X.tag }) : [...alt.flatMap((z) => zuordnungBeenden({ zuordnung: z, ab: X.tag })), zuordnungOp({ id: neueId(), profil_id: neu.id, funktion_id: d.funktion, rolle: "vertretung", gueltig_ab: X.tag, gueltig_bis: null })];
    await H.stammSchreiben(ops); const vorher = ops.map((o) => X.stamm.zuordnungen.find((z) => z.id === o.id)).filter(Boolean);
    rueck.push({ ding: id, vorher, ops }); namen.push(neu.name.replace(/ \(ohne Namen\)$/u, "")); X.stamm = { ...X.stamm, zuordnungen: [...X.stamm.zuordnungen.filter((z) => !ops.some((o) => o.id === z.id)), ...ops.map((o) => ({ ...o, art: o.rolle }))] }; return "";
  });
  return fertig(r, r.getan.length === 1 ? `An ${namen[0]} gegeben` : `${r.getan.length} Aufgaben weitergegeben`, wer, { namen, zurueck: { porte: "bueroUebergabeZurueck", args: { schritte: rueck } } });
}
async function uebergabeZurueck({ schritte }, wer, H) {
  const l = L(schritte), dinge = l.map((x) => x.ding); if (!istAdmin(wer.drole)) return nichts(dinge, KEIN_RECHT); const stamm = await H.stamm(); if (!stamm) return nichts(dinge, UNGELESEN); const { zuordnungOp } = await import("../../../modules/tagesbericht/stammOps.js");
  const r = await einzeln([...l].reverse(), async (x) => {
    const wie = (o) => { const z = stamm.zuordnungen.find((y) => y.id === o.id); return z && z.profil_id === o.profil_id && z.art === o.rolle && (z.gueltig_bis || null) === (o.gueltig_bis || null) && !!z.archiviert === !!o.archiviert; }; if (!x.ops.every(wie)) return GEAENDERT;
    await H.stammSchreiben([...x.ops.filter((o) => !x.vorher.some((v) => v.id === o.id)).map((o) => ({ ...o, archiviert: true })), ...x.vorher.map((v) => zuordnungOp(v))]); return "";
  });
  return fertig({ getan: r.getan.map((x) => x.ding), nicht: r.nicht.map(([x, g]) => [x.ding, g]) }, "Zurückgenommen", wer);
}
async function rechtGeben({ dinge }, wer, H) {
  if (!istAdmin(wer.drole)) return nichts(dinge, KEIN_RECHT); const [R, t] = await Promise.all([H.rechte(), H.traeger()]); if (!t || !R.rechteGeladen()) return nichts(dinge, UNGELESEN);
  const rolle = (d) => (L(t.konten).find((k) => k.id === d.konto) || {}).drole, wort = (d) => ((R.rechteKatalog().find((e) => e.recht === d.recht) || {}).label || d.recht).replace(/^Menü: /u, ""), satz = (d) => `${DROLE_LABEL[rolle(d)] || rolle(d)}: ${wort(d)}`;
  if (!darfRechteAendern(wer.drole)) {   // Rechte ändert nur der Administrator (Inhaber, 27.10.2026): die Geschäftsführung gibt es ihm als Aufgabe
    const warum = (id) => { const d = rechtDing(id); return !d || !rolle(d) ? "Das Konto ist nicht gelesen." : R.rollenMitRecht(d.recht).includes(rolle(d)) ? HAT : ""; }, nicht = L(dinge).map((id) => [id, warum(id)]).filter(([, g]) => g), gut = L(dinge).filter((id) => !warum(id)); if (!gut.length) return { getan: [], nicht, text: (nicht[0] || [])[1] || "Nichts geändert.", zurueck: null };
    const l = [...new Set(gut.map((id) => satz(rechtDing(id))))], a = await aufgabeGeben(H, { an: "master", titel: `Recht geben: ${kurzL(l, 2)}`, beschreibung: l.join("\n") }, wer);
    return { worte: Object.fromEntries(gut.map((id) => [id, "An den Administrator übergeben"])), ...fertig({ getan: gut, nicht }, "Aufgabe an den Administrator", wer, { namen: l, zurueck: a && a.id ? { porte: "bueroAufgabenZurueck", args: { aufgaben: [{ id: a.id, dinge: gut }] } } : null }) };
  }
  const neu = new Map(), namen = [];
  const r = await einzeln(dinge, async (id) => {
    const d = rechtDing(id), ro = d && rolle(d); if (!ro) return "Das Konto ist nicht gelesen."; const k = `${ro}|${d.recht}`; if (neu.has(k)) return ""; const e = R.rechteKatalog().find((x) => x.recht === d.recht);
    if (R.rollenMitRecht(d.recht).includes(ro)) return HAT; if (R.nurAdministrator(d.recht) || !R.rechtImSchirm(d.recht) || R.maSpalteGesperrt(ro, d.recht, e)) return "Dieses Recht lässt sich nicht vergeben.";
    const vorher = R.rollenMitRecht(d.recht).join(", "); await R.setzen([{ drole: ro, recht: d.recht, an: true }]); neu.set(k, { drole: ro, recht: d.recht, ding: id }); namen.push(satz(d));
    await H.spur({ domaene: "stammdaten", aktion: "schreibrechte_geaendert", ref: { recht: d.recht, feld: wort(d) }, vorher, nachher: R.rollenMitRecht(d.recht).join(", "), details: { recht: d.recht, label: wort(d) } });
    try { await H.glocke({ an: `dispo:${ro}`, typ: "recht_geaendert", prioritaet: "wichtig", id: `recht-geaendert:${d.recht}:${ro}`, titel: "Recht erhalten", text: `${wort(d)}: Du darfst das jetzt. · ${wer.name}`, ziel: { view: "konto" } }); } catch { /* das Recht steht */ } return "";
  });
  return fertig(r, neu.size === 1 ? "Recht gegeben" : `${neu.size} Rechte gegeben`, wer, { namen, zurueck: { porte: "bueroRechtZurueck", args: { dinge: r.getan, rechte: [...neu.values()] } } });
}
async function rechtZurueck({ dinge, rechte }, wer, H) {
  if (!darfRechteAendern(wer.drole)) return nichts(dinge, KEIN_RECHT); const R = await H.rechte(), l = L(rechte).filter((x) => R.rollenMitRecht(x.recht).includes(x.drole)); if (!l.length) return nichts(dinge, "Das Recht ist schon zurückgenommen."); await R.setzen(l.map(({ drole, recht }) => ({ drole, recht, an: false })));
  for (const x of l) await H.spur({ domaene: "stammdaten", aktion: "schreibrechte_geaendert", ref: { recht: x.recht }, nachher: R.rollenMitRecht(x.recht).join(", "), details: { recht: x.recht, grund: RUECK } });
  return fertig({ getan: L(dinge), nicht: [] }, "Zurückgenommen", wer);
}

// ---------- konto ----------
/** Konten und Personalakten, geprüft wie im Schirm « Konten prüfen » ; null: nicht gelesen. */
async function kontenLage(H, wer) { const [konten, mitarbeiter] = await Promise.all([H.konten(), H.akten()]); if (!konten || !mitarbeiter) return null; const K = await import("../../../modules/stammdaten/kontenHotfix1213.js"), p = K.kontenPruefung({ konten, mitarbeiter, heute: berlinTag(wer.jetzt) }); return p && { ...p, mitarbeiter, wort: K.kontenFehlerText, anzeige: K.kontoAnzeige }; }
const MAIL = /^\S+@\S+\.\S+$/u;
async function einladen({ dinge, mail }, wer, H) {
  if (!darfMitarbeiterEinladen(wer.drole)) return nichts(dinge, KEIN_RECHT); const K = await kontenLage(H, wer); if (!K) return nichts(dinge, UNGELESEN); const namen = []; let halt = "";
  const r = await einzeln(dinge, async (id) => {
    if (halt) return halt; const m = K.ohneZugang.find((x) => txt(x.id) === rest(id)); if (!m) return "Diese Person hat inzwischen einen Zugang oder ist ausgetreten."; const email = txt(mail) || txt(m.email); if (!email) return "In der Akte steht keine E-Mail. Nimm „An andere E-Mail einladen“."; if (!MAIL.test(email)) return "Diese E-Mail ist nicht vollständig.";
    try { await H.einladen(txt(m.id), email); } catch (e) { if (e && (e.status === 429 || e.grund === "versand_limit")) halt = grundVon(e); throw e; } namen.push(txt(m.name)); return "";
  });
  return fertig(r, `${viele(r.getan.length, "Person", "Personen")} eingeladen`, wer, { namen });
}
/** Liest nur: wer hat keine E-Mail in der Akte? */
async function kontoWissen({ dinge }, wer, H) {
  const l = L(dinge).map((d) => txt(d && d.id ? d.id : d)).filter((id) => id.startsWith("zugang:")); if (!l.length || !darfMitarbeiterEinladen(wer.drole)) return { gelesen: false }; const K = await kontenLage(H, wer); if (!K) return { gelesen: false };
  const je = new Map(K.ohneZugang.map((m) => [txt(m.id), m])); kontoWissenSetzen(Object.fromEntries(l.map((id) => [id, { weg: !je.has(rest(id)), ohneMail: je.has(rest(id)) && !txt(je.get(rest(id)).email) }]))); return { gelesen: true };
}
async function mailNachtragen({ dinge }, wer, H) {
  if (!darfMitarbeiterEinladen(wer.drole)) return nichts(dinge, KEIN_RECHT); const K = await kontenLage(H, wer); if (!K) return nichts(dinge, UNGELESEN); const da = (id) => K.ohneZugang.find((x) => txt(x.id) === rest(id));
  const warum = (id) => (!da(id) ? "Diese Person hat inzwischen einen Zugang oder ist ausgetreten." : txt(da(id).email) ? "Die E-Mail steht inzwischen in der Akte." : ""), nicht = L(dinge).map((id) => [id, warum(id)]).filter(([, g]) => g), gut = L(dinge).filter((id) => !warum(id)); if (!gut.length) return { getan: [], nicht, text: (nicht[0] || [])[1] || "Nichts geändert.", zurueck: null };
  const n = gut.map((id) => txt(da(id).name)), a = await aufgabeGeben(H, { an: "verwaltung", titel: `E-Mail eintragen: ${kurzL(n, 3)}`, beschreibung: n.join("\n") }, wer);
  return fertig({ getan: gut, nicht }, wer.drole === "verwaltung" ? "In deinen Aufgaben" : "Aufgabe an die Verwaltung", wer, { namen: n, zurueck: a && (a.id || a.glocke) ? { porte: "bueroAufgabenZurueck", args: { aufgaben: [{ ...(a.id ? { id: a.id } : { glocke: a.glocke }), dinge: gut }] } } : null });
}
/** Welcher Zugang bleibt: der zuletzt benutzte, sonst der einzige je benutzte ; null: nicht eindeutig. */
export function werBleibt(konten) {
  const l = L(konten), mit = l.filter((k) => k.last_sign_in_at).sort((a, b) => String(b.last_sign_in_at).localeCompare(String(a.last_sign_in_at))); if (mit.length) return mit[0];
  const an = l.filter((k) => k.confirmed); return an.length === 1 ? an[0] : null;
}
async function doppeltSchliessen({ dinge, bleibt }, wer, H) {
  if (!darfMitarbeiterEinladen(wer.drole)) return nichts(dinge, KEIN_RECHT); const K = await kontenLage(H, wer); if (!K) return nichts(dinge, UNGELESEN); const namen = [];
  const r = await einzeln(dinge, async (id) => {
    const g = K.doppelt.find((x) => txt(x.akte.id) === rest(id)); if (!g) return "Diese Person hat nur noch einen Zugang."; const da = bleibt ? g.konten.find((k) => k.id === bleibt) : werBleibt(g.konten); if (!da) return "Es ist nicht klar, welcher Zugang benutzt wird. Wähle selbst, welcher bleibt.";
    for (const k of g.konten.filter((x) => x.id !== da.id)) await H.rpc("konto_zweitkonto_deaktivieren", { p_profil: k.id }); namen.push(txt(g.akte.name)); return "";
  }, K.wort);
  return fertig(r, r.getan.length === 1 ? "Doppelter Zugang geschlossen" : `${r.getan.length} doppelte Zugänge geschlossen`, wer, { namen, danach: "Wieder öffnen: Stammdaten, bei der Person „Aktivieren“, wenn der andere gesperrt ist." });   // kein Weg zurück: der Server lässt je Akte nur einen offenen Zugang (g38), das Wieder-Öffnen würde immer abgelehnt
}
async function akteVerbinden({ dinge, akte }, wer, H) {
  if (!darfMitarbeiterEinladen(wer.drole)) return nichts(dinge, KEIN_RECHT); const K = await kontenLage(H, wer); if (!K) return nichts(dinge, UNGELESEN); const namen = [], weg = new Set();
  const r = await einzeln(dinge, async (id) => {
    const a = K.verwaist.find((x) => x.id === rest(id)); if (!a) return "Dieser Zugang hat inzwischen eine Personalakte."; const frei = K.freieAkten.filter((m) => !weg.has(m.id)), l = akte ? frei.filter((m) => txt(m.id) === akte) : txt(a.name) ? frei.filter((m) => klein(m.name) === klein(a.name)) : [];
    if (l.length !== 1) return akte ? "Diese Personalakte hat inzwischen einen Zugang." : l.length ? "Mehrere Akten tragen diesen Namen. Wähle die Akte selbst." : "Keine freie Akte trägt diesen Namen. Wähle die Akte selbst."; await H.rpc("konto_akte_verknuepfen", { p_profil: a.id, p_akte: l[0].id }); weg.add(l[0].id); namen.push(txt(l[0].name)); return "";
  }, K.wort);
  return fertig(r, r.getan.length === 1 ? "Mit der Personalakte verbunden" : `${r.getan.length} Zugänge verbunden`, wer, { namen, danach: "Ändern: Stammdaten, bei der Person „Umhängen“ (Administrator)." });
}
async function sperren({ dinge }, wer, H) {
  if (!darfMitarbeiterEinladen(wer.drole)) return nichts(dinge, KEIN_RECHT); const K = await kontenLage(H, wer); if (!K) return nichts(dinge, UNGELESEN); const l = [], da = (id) => K.verwaist.find((x) => x.id === rest(id)), WEG = "Dieser Zugang ist schon gesperrt oder hat eine Personalakte.";
  if (!istAdmin(wer.drole)) { const gut = L(dinge).filter(da), nicht = L(dinge).filter((id) => !da(id)).map((id) => [id, WEG]); if (!gut.length) return { getan: [], nicht, text: WEG, zurueck: null }; const n = gut.map((id) => K.anzeige(da(id))), a = await aufgabeGeben(H, { an: "chefin", titel: `Zugang sperren: ${kurzL(n, 3)}`, beschreibung: n.join("\n") }, wer); return fertig({ getan: gut, nicht }, "Aufgabe an die Geschäftsführung", wer, { zurueck: a && a.id ? { porte: "bueroAufgabenZurueck", args: { aufgaben: [{ id: a.id, dinge: gut }] } } : null }); }
  const r = await einzeln(dinge, async (id) => { const a = da(id); if (!a) return WEG; await H.aktivSetzen({ userId: a.id, email: a.email, name: txt(a.name), aktiv: false }, wer.name); l.push({ ding: id, id: a.id, email: a.email, name: txt(a.name) }); return ""; });
  return fertig(r, r.getan.length === 1 ? "Zugang gesperrt" : `${r.getan.length} Zugänge gesperrt`, wer, { zurueck: { porte: "bueroZugangOeffnen", args: { konten: l } } });
}
async function oeffnen({ konten }, wer, H) {
  const dinge = [...new Set(L(konten).map((k) => k.ding))]; if (!istAdmin(wer.drole)) return nichts(dinge, KEIN_RECHT);
  return fertig(await einzeln(dinge, async (d) => { for (const k of L(konten).filter((x) => x.ding === d)) await H.aktivSetzen({ userId: k.id, email: k.email, name: k.name, aktiv: true }, wer.name); return ""; }), "Wieder geöffnet", wer);
}

// ---------- niemand ----------
async function zustaendig({ dinge, wer: an, namen: worte = {} }, wer, H) {
  const je = new Map(), nicht = []; for (const id of L(dinge)) { const p = an && an[id]; if (!DIENST[p] && p !== "master") nicht.push([id, "Diese Abteilung gibt es nicht."]); else je.set(p, [...(je.get(p) || []), id]); }
  const getan = [], aufgaben = [], alle = [];
  for (const [p, l] of je) { const n = [...new Set(l.map((id) => txt(worte[id])).filter(Boolean))]; try { const a = await aufgabeGeben(H, { an: p, titel: `Du bist zuständig: ${n.length ? kurzL(n, 2) : viele(l.length, "Sache", "Sachen")}`, beschreibung: n.length > 2 ? n.slice(0, 60).join("\n") : "" }, wer); getan.push(...l); alle.push(a); if (a && (a.id || a.glocke)) aufgaben.push({ ...(a.id ? { id: a.id } : { glocke: a.glocke }), dinge: l }); } catch (e) { nicht.push(...l.map((id) => [id, grundVon(e)])); } }
  const t = await H.traeger().catch(() => null), leute = t ? [...je.keys()].flatMap((p) => traegerNamen(t, p)) : [], ps = [...je.keys()], r = fertig({ getan, nicht }, ps.length === 1 ? `${DROLE_LABEL[ps[0]] || "Die Abteilung"} ist zuständig` : `An ${ps.length} Abteilungen gegeben`, wer, { namen: leute, zurueck: aufgaben.length === je.size ? { porte: "bueroAufgabenZurueck", args: { aufgaben } } : null });
  return { ...r, text: r.text + (getan.length ? spaet(alle) : "") };
}
const traegerNamen = (t, p) => { const x = L(t.profile).find((y) => y.profil === p); return L(x && x.konten).map((id) => txt((L(t.konten).find((k) => k.id === id) || {}).name)).filter((n) => n && !n.includes("@")); };   // ein Konto ohne Namen trägt am Server seine E-Mail: die zeigen wir hier nicht

const alle = { bueroAufgabeUebergeben: uebergeben, bueroUebergabeZurueck: uebergabeZurueck, bueroRechtGeben: rechtGeben, bueroRechtZurueck: rechtZurueck, bueroEinladen: einladen, async bueroEinladenKann({ dinge }, wer, H) { const K = await kontenLage(H, wer), da = K && new Set(K.ohneZugang.filter((m) => MAIL.test(txt(m.email))).map((m) => txt(m.id))); return da && L(dinge).filter((id) => da.has(rest(id))); }, bueroKontoWissen: kontoWissen, bueroMailNachtragen: mailNachtragen, bueroDoppeltSchliessen: doppeltSchliessen, bueroAkteVerbinden: akteVerbinden, bueroZugangSperren: sperren, bueroZugangOeffnen: oeffnen, bueroZustaendig: zustaendig, bueroAufgabenZurueck: aufgabenZurueck,
  /** Die Wahlen: [[Wert, Wort, Grund?]] */
  async bueroMitRecht({ dinge }, wer, H) { const d = rechtDing(L(dinge)[0]), X = d && istAdmin(wer.drole) ? await rechtLage(H, wer) : null; return X ? mitRecht({ ding: d, stamm: X.stamm, konten: X.konten, rollen: X.R.rollenMitRecht(d.recht), tag: X.tag }).map((k) => [k.id, k.name, k.grund]) : []; },
  async bueroZugaenge({ dinge }, wer, H) { const K = darfMitarbeiterEinladen(wer.drole) ? await kontenLage(H, wer) : null, g = K && K.doppelt.find((x) => txt(x.akte.id) === rest(L(dinge)[0])); return g ? g.konten.map((k) => [k.id, txt(k.email) || K.anzeige(k), k.last_sign_in_at ? `zuletzt am ${new Date(k.last_sign_in_at).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" })}` : k.confirmed ? "schon angemeldet" : "nie angemeldet"]) : []; },
  async bueroFreieAkten({ dinge }, wer, H) { const K = darfMitarbeiterEinladen(wer.drole) ? await kontenLage(H, wer) : null; if (!K) return []; const a = K.verwaist.find((x) => x.id === rest(L(dinge)[0])), teile = klein(a && a.name).split(" ").filter((x) => x.length > 2), nah = (m) => teile.filter((x) => klein(m.name).includes(x)).length; return [...K.freieAkten].sort((x, y) => nah(y) - nah(x)).map((m) => [txt(m.id), txt(m.name), ...(nah(m) ? ["ähnlicher Name"] : [])]); },
  async bueroAbteilungen(_a, wer, H) { const t = await H.traeger().catch(() => null); return Object.keys(DIENST).map((p) => { const n = t ? traegerNamen(t, p) : []; return [p, DROLE_LABEL[p] || p, ...(n.length ? [kurzL(n, 3)] : [])]; }); },
};
/** `H` nur für die Bänke. */
export const bueroTueren = (H = BUERO_HAUS) => Object.fromEntries(Object.entries(alle).map(([k, f]) => [k, (args, wer) => f(args || {}, wer || {}, H)]));
export const TUEREN = bueroTueren();
