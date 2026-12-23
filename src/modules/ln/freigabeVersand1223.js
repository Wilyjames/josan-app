// ============================================================
//  P4-LN-AUTO (23.12.2026) — AVANT DE LIBÉRER UN LN BÜRO : CE QUI PART, À QUI, QUAND.
//  La Freigabe est la source de l'e-mail au client (ln-mail) : la boîte le dit avant le clic, elle ne se contente pas d'un « OK ».
//  `versandAussicht` est PUR et n'affirme que ce qui est lu : réglages illisibles = « nicht gelesen », jamais « rien ne part ».
//  Le oui d'une personne (P5, `bestaetigt_am`) : colonne absente = l'ancienne fonction de bord, qui envoie sans redemander.
// ============================================================
import { lnMailAn, lnMailLaden } from "../projekte/lnVersand/lnVersandDaten.js";
import { adressenLesen, naechsterTermin, planNormal } from "../projekte/lnVersand/lnMailRegeln.js";
import { offenePflicht } from "../../lib/dokument/objekt.js";
import { istBueroLn } from "../../lib/dokument/lnBueroKopf1212.js";
import { bueroUnterschrieben } from "./projektBuero.js";
import { frage } from "../../lib/frage.js";
import { PFLICHT_TEXT } from "./pflichtHilfe.js";
import { tt } from "../../i18n.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const tagDe = (iso) => { const [j, m, t] = txt(iso).split("-"); return t ? `${t}.${m}.${j}` : txt(iso); };
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** Les phrases, dans l'ordre : quoi, à qui, quand. `einstellungen` = lignes de ln_mail_einstellungen, ou null (non lues). */
export function versandAussicht({ dokument = null, einstellungen = null, projektId = "", mailAn = false, jetzt = new Date(), offen: genannt = null } = {}) {
  const d = dokument || {};
  const nr = txt(d.lnNummer), z = d.zeitraum || {};
  const zeilen = [{ code: "was", text: tt("Leistungsnachweis"), wert: `${nr || tt("ohne Nummer")}${z.von ? ` · ${tagDe(z.von)}${z.bis && z.bis !== z.von ? ` – ${tagDe(z.bis)}` : ""}` : ""}` }];
  const offen = [...new Set((genannt || offenePflicht(d).map((o) => o.label)).map((l) => tt(l)))];
  if (offen.length) zeilen.push({ code: "offen", text: tt("Noch offen, steht so auf dem Dokument"), wert: offen.join(", ") });
  const an = (code, text, wert = "") => zeilen.push({ code, text, wert });
  if (!istBueroLn(d)) { an("kein_projekt", tt("Dieser Leistungsnachweis trägt kein Büro-Projekt: Empfänger und Termin stehen nicht fest.")); return zeilen; }
  if (!mailAn) { an("aus", tt("Der E-Mail-Versand ist ausgeschaltet: es geht nichts hinaus.")); return zeilen; }
  if (!Array.isArray(einstellungen) || !einstellungen.length) {
    an("nicht_gelesen", tt("Empfänger und Termin konnten nicht gelesen werden. Nach der Freigabe kann dieser Leistungsnachweis per E-Mail an den Kunden gehen."));
    return zeilen;
  }
  const global = einstellungen.find((e) => e && e.projekt_key === "*") || {};
  const p = einstellungen.find((e) => e && txt(e.projekt_key) === txt(projektId)) || null;
  const lies = (o) => ["an", "cc", "bcc"].map((k) => adressenLesen(o && o[k]).liste);
  const eigene = lies(p), ziel = eigene[0].length ? eigene : lies(global);
  an("an", tt("Geht per E-Mail an"), ziel[0].length ? [...new Set(ziel.flat())].join(", ") : tt("keine Empfänger eingetragen"));
  if (!p || p.aktiv !== true) { an("inaktiv", tt("Der automatische Versand ist für dieses Projekt nicht aktiv: ohne „Jetzt versenden“ geht nichts hinaus.")); return zeilen; }
  const plan = planNormal({ ...(global.plan || {}), ...(p.plan || {}) });
  const t = naechsterTermin(plan, jetzt);
  if (!t) { an("hand", tt("Der Versand ist pausiert oder nur von Hand: ohne „Jetzt versenden“ geht nichts hinaus.")); return zeilen; }
  const ohneJa = p.bestaetigt_am === null || Array.isArray(p.bestaetigt_lns);   // un oui « pour cette liste » ne couvre pas un LN libéré après lui
  if (ohneJa) an("ja_fehlt", tt("Von selbst geht nichts hinaus: zuerst muss eine Person in „LN-Versand“ Ja sagen."));
  an("termin", tt("Nächster Versandtermin"), `${WT[new Date(`${t.tag}T12:00:00Z`).getUTCDay()]} ${tagDe(t.tag)}, ${t.uhrzeit}`);
  if (!ohneJa) an("von_selbst", plan.nachtrag === "sofort"
    ? tt("Achtung: der Leistungsnachweis kann ohne weitere Rückfrage hinausgehen, auch schon in wenigen Minuten.")
    : tt("Achtung: der Leistungsnachweis kann zu diesem Termin ohne weitere Rückfrage hinausgehen."));
  return zeilen;
}

/** Lit les réglages et rend les phrases. Ne lève jamais : une lecture tombée se dit dans la boîte. */
export async function versandAussichtLesen(dokument, projektId, { laden = lnMailLaden, mailAn = lnMailAn(), jetzt = new Date(), offen = null } = {}) {
  let einstellungen = null;
  if (mailAn) { try { const r = await laden(); einstellungen = r && Array.isArray(r.einstellungen) ? r.einstellungen : null; } catch { einstellungen = null; } }
  return versandAussicht({ dokument, einstellungen, projektId, mailAn, jetzt, offen });
}

/** La question avant la Freigabe d'un LN Büro. true = la personne a lu et dit oui. */
export async function freigabeFragen(dokument, projektId, opt = {}) {
  const zeilen = await versandAussichtLesen(dokument, projektId, opt);
  return !!(await (opt.fragen || frage)({
    gefahr: false, titel: tt("Leistungsnachweis freigeben?"), text: tt("Die Freigabe ist die Erlaubnis, diesen Leistungsnachweis an den Kunden zu senden."),
    details: zeilen.map((x) => (x.wert ? `${x.text}: ${x.wert}` : x.text)).join("\n"), okLabel: tt("Jetzt freigeben"),
  }));
}

export const TROU_KNOPF = "Offen lassen und bestätigen";
/** Un trou restant d'un LN Büro, confirmé par la personne : rend le motif, ou "" (annulé). */
export async function trouFragen(punkt, { fragen = frage } = {}) {
  const a = await fragen({ gefahr: false, titel: `${tt("Offene Angabe bestätigen")}: ${tt(punkt.label)}`, text: tt("Die Angabe wird dadurch nicht ausgefüllt. Mit Ihrer Bestätigung kann das LN-Management trotzdem unterschreiben. Ihr Name und Ihre Begründung stehen im Verlauf."),
    eingabe: { label: tt(PFLICHT_TEXT.begruendung), pflicht: true, mehrzeilig: true }, okLabel: tt(TROU_KNOPF) });
  return a && a.ok ? txt(a.text) : "";
}

// ---- LE JA DU ZWILLING : la même boîte, et jamais un trou non confirmé ----
export const JA_TEXT = Object.freeze({
  nichtGelesen: "Der Leistungsnachweis ist nicht lesbar: nichts freigegeben.",
  unterschrift: "Das LN-Management hat noch nicht unterschrieben: nichts freigegeben.",
  offen: "Offene Angaben: zuerst im Leistungsnachweis ausfüllen oder dort bestätigen. Nichts freigegeben.",
  abgebrochen: "Abgebrochen: nichts freigegeben.",
});
/** Pourquoi ce LN ne peut PAS être libéré par le Zwilling, ou null. */
export function freigabeSperre(dokument) {
  if (!dokument) return { grund: "nicht_gelesen", text: tt(JA_TEXT.nichtGelesen) };
  if (offenePflicht(dokument).length) return { grund: "pflicht_offen", text: tt(JA_TEXT.offen) };
  if (istBueroLn(dokument) && !bueroUnterschrieben(dokument)) return { grund: "unterschrift_fehlt", text: tt(JA_TEXT.unterschrift) };
  return null;
}
/** Avant le Ja : { ja: true }, ou pourquoi non. */
export async function freigabeVorJa(dokument, opt = {}) {
  const nein = freigabeSperre(dokument);
  if (nein) return { ja: false, ...nein };
  return await freigabeFragen(dokument, dokument.lnProjekt, opt) ? { ja: true } : { ja: false, grund: "abgebrochen", text: tt(JA_TEXT.abgebrochen) };
}
