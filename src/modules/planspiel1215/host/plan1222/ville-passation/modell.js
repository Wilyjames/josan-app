// ============================================================
//  PLANSPIEL 1222 · ville-passation (K5) — LES PASSATIONS DE LA VILLE, PUR (concept V2 §11.3 ; recette G.12).
//  Une absence d'un profil = une passation : qui part, qui reprend, de quand à quand, ce qui passe, ce qui reste, et au retour
//  le résumé (décidé, terminé, encore ouvert). Le calcul du relais et du retour est celui de la V2 (szenario/profile.js :
//  passationAnlegen, rueckkehr) ; les dossiers sont ceux que la ville a déjà lus (lesen/ablaeufe.js : dranLesen).
//  Rien n'est lu ici : tout est PASSÉ. Une source absente vaut null et se dit « nicht gelesen », jamais 0. Aucun nom de
//  personne, aucun motif d'absence ne sort ; la paie n'est jamais transmise.
// ============================================================
import { passationAnlegen, rueckkehr } from "../../../../v2/szenario/profile.js";
import { tagSegment } from "../../../../v2/kern/zeit.js";
import { berlinTagPlus } from "../../../../../lib/dates.js";
import { dranLesen } from "../../../lesen/ablaeufe.js";
import { eilige, fensterVerbinden, traegerVon } from "./traeger.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const tag = (v) => (ISO.test(txt(v).slice(0, 10)) ? txt(v).slice(0, 10) : null);
const minute = (iso) => { const t = Date.parse(txt(iso)); return Number.isFinite(t) ? Math.floor(t / 60000) : null; };
export const NG = "nicht gelesen";
/** Fin inconnue : la fenêtre lue au plus loin (la même borne que zwilling_vertretung_bis_lesen). */
export const OFFEN_TAGE = 62;
/** Une passation finie reste visible une semaine : le résumé du retour (la même fenêtre que tagesbericht_uebergabe_lesen). */
export const RUECKBLICK_TAGE = 7;

export const datumText = (iso) => (tag(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
/** Les stations du chemin d'une passation, dans l'ordre du travail. */
export const STATIONEN = Object.freeze(["Übergabe", "Gelesen", "Vertretung", "Rückgabe", "Zurück"]);

/** { profil: suppléant | null } depuis la matrice des Regler ; null = pas lue. */
export function vertretungJeProfil(regler) {
  if (!regler || !Array.isArray(regler.matrix)) return null;
  return Object.fromEntries(regler.matrix.filter((m) => m && txt(m.profil)).map((m) => [txt(m.profil), txt(m.vertretung) || null]));
}

/** Les absences lues, sans doublon : { von, bis, profil, durch, konto, fensterId, herkunft }. */
export function fensterSammeln({ heute, profil = null, plan = null, konten = null, uebergabe = null, vertretung = null, bisListe = null, regler = null }) {
  const vk = vertretungJeProfil(regler), out = [], je = new Set();
  const ab = berlinTagPlus(heute, -RUECKBLICK_TAGE);
  const dazu = (f) => {
    if (!f.profil || !f.von || (f.bis && f.bis < ab) || je.has(`${f.profil}|${f.von}`)) return;
    je.add(`${f.profil}|${f.von}`); out.push(f);
  };
  const rolle = new Map(liste(konten).filter((k) => k && k.id).map((k) => [txt(k.id), txt(k.drole) || null]));
  for (const w of liste(plan && plan.fenster)) {
    const p = rolle.get(txt(w && w.profil_id)); if (!p) continue;
    dazu({ von: tag(w.von), bis: tag(w.bis), profil: p, durch: vk ? vk[p] ?? null : undefined, konto: txt(w.profil_id), fensterId: txt(w.id), herkunft: "plan" });
  }
  for (const w of liste(uebergabe && uebergabe.eigene)) {
    const mich = liste(vertretung && vertretung.mich_vertreten).find((x) => x && txt(x.profil) === profil);
    dazu({ von: tag(w && w.von), bis: tag(w && w.bis), profil, durch: vk ? vk[profil] ?? null : mich ? txt(mich.durch) || null : undefined, konto: null, fensterId: txt(w && w.fenster_id), herkunft: "eigene" });
  }
  for (const x of liste(vertretung && vertretung.ich_vertrete)) {
    const p = txt(x && x.profil); if (!p || out.some((f) => f.profil === p && f.von <= heute && (!f.bis || f.bis >= heute))) continue;
    const b = liste(bisListe).find((y) => y && txt(y.profil) === p), zurueck = b ? tag(b.bis) : null;
    // le début n'est pas servi au relais (non-fuite du serveur) : la journée d'aujourd'hui, dite comme telle
    dazu({ von: heute, bis: zurueck ? berlinTagPlus(zurueck, -1) : null, profil: p, durch: txt(x.durch) || profil, konto: null, fensterId: null, herkunft: "ich", beginnUnbekannt: true });
  }
  return fensterVerbinden(out).sort((a, b) => (a.von < b.von ? -1 : a.von > b.von ? 1 : a.profil < b.profil ? -1 : 1));
}

/** Les pas terminés d'un profil pendant une fenêtre [beginn, ende) : la tâche porte l'heure et le profil. */
export function erledigtImFenster(ketten, profil, beginn, ende) {
  const out = [];
  for (const e of liste(ketten)) {
    const k = e && e.kette; if (!k) continue;
    const folge = k.kontext && k.kontext.folge, name = txt(folge && folge.modell && folge.modell.name) || "Ablauf";
    for (const z of liste(e.lage)) for (const t of liste(z && z.teile).length ? z.teile.map((x) => ({ a: x.aufgabe, p: x.profil, titel: x.titel, k: x.k })) : [{ a: z && z.aufgabe, p: txt(z && z.aufgabe && z.aufgabe.besitzerRolle), titel: z && z.titel, k: 0 }]) {
      if (!t.a || txt(t.p) !== profil) continue;
      const am = minute(t.a.erledigtAm); if (am == null || am < beginn || am >= ende) continue;
      out.push({ id: `${txt(k.id)}#${z.nr}${t.k ? `.${t.k}` : ""}`, zeit: am, name, schritt: txt(t.titel) });
    }
  }
  return out;
}

const station = (titel, stand, text) => ({ titel, stand, text });
function stationen({ phase, notizen, gelesen, rueckgabe, offen, f }) {
  const zu = phase === "zurueck", laeuft = phase === "laeuft";
  return [
    notizen == null ? station("Übergabe", "ungelesen", "Notiz: nicht gelesen") : notizen > 0 ? station("Übergabe", "fertig", notizen === 1 ? "1 Notiz geschrieben" : `${notizen} Notizen geschrieben`)
      : station("Übergabe", phase === "geplant" ? "hier" : "fehlt", "Noch keine Notiz geschrieben"),
    notizen === 0 ? station("Gelesen", "offen", "Es gibt noch nichts zu lesen") : gelesen == null ? station("Gelesen", "ungelesen", "Nicht gelesen, ob die Notiz gelesen ist")
      : gelesen ? station("Gelesen", "fertig", "Die Vertretung hat die Notiz gelesen") : station("Gelesen", laeuft ? "fehlt" : "offen", "Die Vertretung hat die Notiz noch nicht gelesen"),
    f.durch === undefined ? station("Vertretung", "ungelesen", "Wer vertritt: nicht gelesen") : !f.durch ? station("Vertretung", "fehlt", "Niemand ist als Vertretung eingestellt")
      : station("Vertretung", zu ? "fertig" : laeuft ? "hier" : "offen", offen == null ? "Dossiers: nicht gelesen" : `${offen} ${offen === 1 ? "Dossier" : "Dossiers"} offen`),
    rueckgabe == null ? station("Rückgabe", zu || laeuft ? "ungelesen" : "offen", zu || laeuft ? "Rückgabe-Notiz: lesen nur die beiden Beteiligten" : "Kommt am Ende")
      : rueckgabe ? station("Rückgabe", "fertig", "Rückgabe-Notiz geschrieben") : station("Rückgabe", zu ? "fehlt" : "offen", "Noch keine Rückgabe-Notiz"),
    station("Zurück", zu ? "hier" : "offen", f.bis ? `Wieder da ab ${datumText(berlinTagPlus(f.bis, 1))}` : "Tag der Rückkehr offen"),
  ];
}

/**
 * Toutes les passations. eingabe : { heute, jetzt (min), profil, plan, konten, uebergabe, quittungen, rueckgabe, vertretung, bisListe,
 *   regler, ketten, entscheidungen:[dossier]|null, ich }. Chaque source peut être null (pas lue).
 * → { gelesen, passationen:[{ id, von, an, beginn, ende, phase, stationen, dossiers, erledigt, rueck, warnungen }], ungelesen:[…] }
 */
export function passationenBauen(e = {}) {
  const heute = tag(e.heute);
  if (!heute) return { gelesen: false, passationen: [], ungelesen: ["Datum"] };
  const ungelesen = [];
  if (!e.regler) ungelesen.push("Wer wen vertritt");
  if (!Array.isArray(e.ketten)) ungelesen.push("Laufende Dossiers");
  if (!e.uebergabe) ungelesen.push("Übergabe-Notizen");
  if (!Array.isArray(e.entscheidungen)) ungelesen.push("Entscheidungen");
  const F = fensterSammeln({ ...e, heute });
  const dran = Array.isArray(e.ketten) ? dranLesen(e.ketten, { heute }).dran : null;
  const kontenVon = (p) => (Array.isArray(e.konten) ? e.konten.filter((k) => k && txt(k.drole) === p && k.aktiv !== false).map((k) => txt(k.id)) : null);
  const notizListe = [...liste(e.uebergabe && e.uebergabe.leitung), ...liste(e.uebergabe && e.uebergabe.eigene).flatMap((w) => liste(w.funktionen).filter((x) => x && x.notiz).map((x) => x.notiz))].filter((n) => n && n.id && n.archiviert !== true);
  const gelesenJe = new Map([...liste(e.quittungen && e.quittungen.leitung), ...liste(e.quittungen && e.quittungen.eigene)].map((q) => [txt(q.uebergabe_id), q.gelesen_am || null]).concat(liste(e.quittungen && e.quittungen.fuer_mich).map((q) => [txt(q.uebergabe_id), q.quittiert_am || null])));
  const passationen = F.map((f) => {
    const phase = f.von > heute ? "geplant" : f.bis && f.bis < heute ? "zurueck" : "laeuft";
    const lohn = f.profil === "lohn", beginn = tagSegment(f.von).von;
    const ende = tagSegment(berlinTagPlus(f.bis || berlinTagPlus(heute, OFFEN_TAGE), 1)).von;
    const offene = !dran || lohn ? null : dran.filter((d) => d.profil === f.profil).map((d) => ({ id: `${d.ketteId}#${d.nr}`, name: d.name, schritt: d.schritt, nr: d.nr, von: d.von, frist: d.frist, fristLage: d.fristLage }))
      .sort((a, b) => txt(a.frist || "9").localeCompare(txt(b.frist || "9")));
    const erledigt = !dran || lohn ? null : phase === "geplant" ? [] : erledigtImFenster(e.ketten, f.profil, beginn, ende);
    // les décisions prises par le relais pendant la fenêtre (R6) : par ses comptes, jamais par un nom
    const wer = f.herkunft === "ich" ? (e.ich ? [txt(e.ich)] : null) : f.durch ? kontenVon(f.durch) : null;
    const entschieden = !Array.isArray(e.entscheidungen) || !wer ? null : e.entscheidungen.filter((d) => d && d.phase === "entschieden" && wer.includes(txt(d.entschieden_von))).map((d) => {
      const o = liste(d.optionen).find((x) => x && txt(x.id) === txt(d.gewaehlt));
      return { id: `v2:${txt(d.id)}`, zeit: minute(d.entschieden_am), text: `${txt(d.objekt) || "Dossier"}: ${txt(o && o.name) || "Option gewählt"}` };
    }).filter((d) => d.zeit != null && d.zeit >= beginn && d.zeit < ende);
    const dossiers = [...liste(offene), ...liste(erledigt), ...liste(entschieden)];
    const pass = passationAnlegen({ id: `${f.profil}|${f.von}`, vonProfil: f.profil, anProfil: f.durch || "", beginn, ende, domaene: [f.profil], rechte: [f.profil],
      dossiers: [...dossiers.map((d) => ({ id: d.id, uebertragbar: true, frist: d.frist ?? null })), { id: "lohn", uebertragbar: false, grund: "Lohn wird nie übertragen" }] });
    const r = rueckkehr(pass, [...liste(erledigt).map((d) => ({ zeit: d.zeit, dossierId: d.id, art: "erledigt", text: d.schritt })),
      ...liste(entschieden).flatMap((d) => [{ zeit: d.zeit, dossierId: d.id, art: "entscheidung", text: d.text }, { zeit: d.zeit, dossierId: d.id, art: "erledigt", text: d.text }])]);
    const offenIds = new Set(r.offen.map((o) => o.dossierId));
    // le relais lit les notes « Für dich » ; elles ne nomment pas le titulaire : attribuées seulement s'il n'en remplace qu'un
    const nz = f.herkunft === "ich" ? (e.uebergabe && Array.isArray(e.uebergabe.fuer_mich) && F.filter((x) => x.herkunft === "ich").length === 1 ? e.uebergabe.fuer_mich.filter((n) => n && liste(n.tage).some((t) => t >= heute && (!f.bis || t <= f.bis))) : null) : e.uebergabe && (f.herkunft === "eigene" || Array.isArray(e.uebergabe.leitung)) ? notizListe.filter((n) => f.ids.includes(txt(n.fenster_id))) : null;
    const gelesen = !nz || !nz.length ? null : nz.some((n) => !gelesenJe.has(txt(n.id))) ? null : nz.every((n) => gelesenJe.get(txt(n.id)));
    const anMich = f.herkunft === "eigene" && e.rueckgabe ? liste(e.rueckgabe.an_mich).length > 0 : f.herkunft === "ich" && e.rueckgabe && liste(e.rueckgabe.zu_schreiben).length ? liste(e.rueckgabe.zu_schreiben).every((x) => x.rueckgabe) : null;
    const warnungen = [], eilig = lohn ? null : eilige(e.ketten, f.profil);
    if (f.durch === null && phase !== "zurueck") warnungen.push("Niemand ist als Vertretung eingestellt: die Dossiers bleiben liegen.");
    if (f.durch && phase !== "zurueck") {
      const auch = F.find((x) => x.profil === f.durch && x.von <= (f.bis || "9999") && (!x.bis || x.bis >= (f.von > heute ? f.von : heute)));
      if (auch) warnungen.push("Die Vertretung ist in dieser Zeit selbst abwesend.");
    }
    const ueber = liste(offene).filter((d) => d.fristLage === "ueberfaellig").length;
    if (ueber && phase !== "geplant") warnungen.push(ueber === 1 ? "1 Dossier ist über der Frist." : `${ueber} Dossiers sind über der Frist.`);
    const offenAnz = offene ? offene.filter((d) => offenIds.has(d.id)).length : null;
    return { traeger: traegerVon({ phase, von: f.profil, an: f.durch, beginn: f.beginnUnbekannt ? null : f.von, ende: f.bis }), eilig, id: pass.id, von: f.profil, an: f.durch === undefined ? undefined : f.durch, beginn: f.von, ende: f.bis, beginnUnbekannt: !!f.beginnUnbekannt, phase, lohn,
      stationen: stationen({ phase, notizen: nz ? nz.length : null, gelesen, rueckgabe: anMich, offen: offenAnz, f }),
      dossiers: offene, erledigt, entschieden: entschieden ? r.entscheidungen : null, ausgeschlossen: r.ausgeschlossen.map((x) => x.grund), offen: offenAnz, warnungen };
  });
  return { gelesen: !!(e.plan || e.uebergabe || e.vertretung), passationen, ungelesen };
}

/** « bis 24.12.2026 » / « bis auf Weiteres ». */
export const bisText = (p) => (p.ende ? `bis ${datumText(p.ende)}` : "bis auf Weiteres");
/** Le résumé du retour, en une phrase. */
export function rueckText(p) {
  if (p.lohn) return "Lohn wird nie übertragen.";
  const z = (n, eins, viele) => (n == null ? `${viele}: ${NG}` : `${n} ${n === 1 ? eins : viele}`);
  return `${z(p.offen, "Dossier offen", "Dossiers offen")} · ${z(p.erledigt && p.erledigt.length, "Schritt erledigt", "Schritte erledigt")} · ${z(p.entschieden && p.entschieden.length, "Entscheidung", "Entscheidungen")}`;
}
/** Les passations qui touchent un profil : il part, ou il reprend. */
export const fuerProfil = (m, profil) => liste(m && m.passationen).filter((p) => p.von === profil || p.an === profil);
