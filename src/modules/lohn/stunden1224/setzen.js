// ZWILLING-LOHN 1224 (Z4) — LE GESTE D'UNE PERSONNE SUR LES SCHICHTEN QU'ELLE A CHOISIES. Une Schicht après l'autre, par la porte d'aujourd'hui (abrechnungSetzen ; mois clos : abrechnungNachtragen,
//  Geschäftsführung) : mêmes droits, même catégorie et même texte obligatoires, une trace par Schicht. Rien n'est choisi ici.
//   · avant d'écrire, l'heure réelle est relue : changée depuis l'écran, la Schicht n'est pas touchée et le dit ;
//   · un refus n'arrête pas les autres et garde sa raison ; une seule cloche par destinataire pour tout le groupe, au lieu d'une par Schicht.
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { abrechnungRolleFehler } from "../../zeitbefund/abrechnung.js";

export const SETZEN_TEXT = Object.freeze({ geaendert: "Die Ist-Zeit hat sich geändert. Bitte neu ansehen.", ungelesen: "Die Ist-Zeiten sind nicht gelesen. Nichts wurde abgerechnet.", keiner: "Keine Sitzung mit Profil. Nichts wurde abgerechnet.", keinerGesehen: "Keine Sitzung mit Profil. Nichts wurde gespeichert." });
const s = (x) => String(x ?? "").trim();
/** La personne de la session ; sans nom ou sans profil : personne, et rien ne s'écrit. */
const ich = () => { const a = verlaufAkteur(), name = s(a && a.name), drole = s(a && a.drole); return name && drole ? { name, drole } : null; };
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export const lohnStundenDarf = (profil) => !abrechnungRolleFehler(profil);
export const monatWort = (m) => `${MONATE[+s(m).slice(5, 7) - 1] || ""} ${s(m).slice(0, 4)}`.trim();

const PORTEN = async () => {
  const [z, a, n, g, st, lf] = await Promise.all([import("../../zeitbefund/repository.js"), import("../../zeitbefund/abrechnung.js"), import("../../notifications/repository.js"), import("../../zeitbefund/maLohnSicht.js"), import("../../../lib/storage.js"), import("../../../lib/leseFehler.js")]);
  return { setzen: (x) => z.zeitbefundRepository.abrechnungSetzen(x), nachtragen: (x) => z.zeitbefundRepository.abrechnungNachtragen(x), ziele: a.BLICK_ZIELE, glocke: (x) => n.notificationsRepository.sende(x),
    maGlocke: (x) => g.maLohnGlockeSenden(n.notificationsRepository, x), maText: g.abrechnungGruppeGlocke, ist: async () => { const i = await st.sGet("state:ist", null); return lf.leseFehlerFuer("state:ist") ? null : i; } };
};

/** @param o { faelle (choisis par la personne), kategorie, text, grund (mois clos), mindestGrund (moins de 8 heures : le motif que la porte demande), fortschritt(n), geschrieben(fall, eintrag) }
 *  @returns { fertig: [id], nicht: [{ id, text }], fehler?: phrase si rien n'a pu commencer } */
export async function gruppeAbrechnen({ faelle, kategorie, text, grund = "", mindestGrund = null, fortschritt = null, geschrieben = null }, porten = null) {
  const P = porten || await PORTEN(), i = ich(), fertig = [], nicht = [];
  if (!i) return { fertig, nicht, fehler: SETZEN_TEXT.keiner };
  const ist = await P.ist(); if (!ist) return { fertig, nicht, fehler: SETZEN_TEXT.ungelesen };
  const lauf = `r-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, gerufen = new Set();
  for (const f of faelle) {
    try {
      const r = ist[f.istKey];
      if (!r || s(r.st) !== "ok" || s(r.von) !== f.ist.von || s(r.bis) !== f.ist.bis || s(r.pause) !== s(f.ist.pause)) throw new Error(SETZEN_TEXT.geaendert);
      const x = { sid: f.sid, tag: f.tag, person: f.person, ort: f.ort, minuten: f.minuten, kategorie, text, vorschlagMinuten: f.vorschlag, satzCentProStunde: f.satzCent, funktion: f.funktion, andereMinuten: f.andere, ...(s(mindestGrund) ? { mindestGrund: s(mindestGrund) } : {}), akteur: i.name, rolle: i.drole, clientRequestId: `${lauf}:${f.id}`, glocken: false };
      const e = f.zu ? await P.nachtragen({ ...x, grund }) : await P.setzen({ ...x, erwartetAbrechnung: null });
      fertig.push(f.id); if (geschrieben) geschrieben(f, e);   // die Zeile, die das Rückgängig braucht
      // la cloche part à la première Schicht réglée, pas à la fin : la page peut se fermer en route
      const m = `${lauf}:${f.monat}`;
      if (!gerufen.has(m)) { gerufen.add(m); for (const an of P.ziele) { try { await P.glocke({ an, typ: f.zu ? "zeitbefund_nachtrag" : "zeitbefund_abgerechnet", prioritaet: "wichtig", id: `zeitbefund-gruppe:${m}:${an}`, titel: f.zu ? "Nachtrag nach Monatsabschluss — bitte ansehen" : "Lohn-Manager hat Stunden abgerechnet — bitte ansehen", text: `Mehrere Schichten im ${monatWort(f.monat)}` }); } catch (e) { console.warn("[lohn-stunden] cloche", e); } } }
      const wem = `${f.person.maId || ""}:${f.monat}`;
      if (f.person.maId && !gerufen.has(wem)) { gerufen.add(wem); P.maGlocke(P.maText({ gruppe: lauf, maId: f.person.maId, monat: monatWort(f.monat), rolle: i.drole })); }
    } catch (e) { nicht.push({ id: f.id, text: s(e && e.message) || "Nicht gespeichert." }); }
    if (fortschritt) fortschritt(fertig.length + nicht.length);
  }
  return { fertig, nicht };
}

/** « Als gesehen » pour tout un groupe : le regard de CETTE personne, posé sur chaque décompte par la porte d'aujourd'hui. @returns { fertig: [id], nicht: [{ id, text }], fehler? } */
export async function gruppeGesehen({ faelle, fortschritt = null }, tuer = null) {
  const i = ich(), fertig = [], nicht = []; if (!i) return { fertig, nicht, fehler: SETZEN_TEXT.keinerGesehen };
  const T = tuer || (await import("../../zeitbefund/repository.js")).zeitbefundRepository.korrekturAlsGelesen;
  for (const f of faelle) {
    try { await T({ id: f.id, korrekturId: f.korrekturId, rolle: i.drole, akteur: i.name }); fertig.push(f.id); } catch (e) { nicht.push({ id: f.id, text: s(e && e.message) || "Nicht gespeichert." }); }
    if (fortschritt) fortschritt(fertig.length + nicht.length);
  }
  return { fertig, nicht };
}
