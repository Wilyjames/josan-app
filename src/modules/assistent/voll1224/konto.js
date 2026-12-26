// S2, 24.12.2026 (ordre du Chef : Wily fait TOUS les ordres ; examen de Z0, profil Administrator) — DIE ZUGÄNGE DURCH DEN SATZ : sperren, wieder öffnen, Rolle geben oder nehmen, neues Passwort, Konto löschen.
// La porte est celle de l'écran « Konto » (lib/adminTuer.js → admin-accounts), avec ses gardes : Administrator seul, jamais son propre compte, le serveur trace. Aucun mot de passe ne passe par Wily : la personne reçoit son lien.
import { txt, klein, nein, maVon, abteilungIm } from "../handelnBueroHilfe.js"; import { genannte } from "./kartenWache.js"; import { rolleNeu, rolleWeg } from "./rolleWeg1226.js"; import { istAdmin, DROLE_LABEL } from "../../../lib/roles.js";

export const KONTO_TUER = Object.freeze({ AKTIV: "kontoSperren", ROLLEN: "kontoRollen", LINK: "kontoPasswortLink", LOESCHEN: "kontoLoeschen" });
const NUR = "Zugänge verwaltet nur der Administrator.", tuer = () => import("../../../lib/adminTuer.js"), label = (r) => DROLE_LABEL[r] || r;
const rollenVon = (k) => [...new Set((Array.isArray(k.droles) && k.droles.length ? k.droles : [k.drole]).map(txt).filter(Boolean))], rollenWort = (l) => (l.length ? l.map(label).join(", ") : "Mitarbeiter");
/** Le compte de la personne dite. `{ konto, name, zeilen }` ou `{ halt, zeilen }`. */
async function kontoVon(o, bsp) {
  if (!istAdmin(o.kontext.drole)) return { halt: NUR }; const P = genannte(o.satz, maVon(o.welt)); if (P.length !== 1) return { halt: P.length ? `Eine Person nach der anderen, bitte. ${bsp}` : `Um wen geht es? ${bsp}` }; if (P[0].length > 1) return { halt: `Mehrere heißen so: ${P[0].slice(0, 5).join(", ")}. Nenn bitte Vor- und Nachnamen.` };
  const name = P[0][0], m = maVon(o.welt).find((x) => txt(x.name) === name) || {}, zeilen = [["Person", name]]; let l = null; try { l = await o.lesen.konten(); } catch { l = null; } if (!Array.isArray(l)) return { halt: "Die Konten sind gerade nicht gelesen. Es wird nichts geändert.", zeilen };
  const { mailGleich } = await import("../../verwaltung/einladung.js"), k = l.filter((c) => c && ((txt(m.id) && txt(c.mitarbeiter_id) === txt(m.id)) || (txt(m.email) && mailGleich(c.email, m.email)))); if (!k.length) return { halt: `${name} hat noch kein Konto. Sag zum Beispiel: Lade ${name} zur App ein`, zeilen };
  if (k.length > 1) return { halt: `${name} hat mehrere Konten. Welches gemeint ist, entscheidest du unter „Konto“.`, zeilen }; return { konto: k[0], name, zeilen: [...zeilen, ["Konto", txt(k[0].email)], ["Rolle", rollenWort(rollenVon(k[0]))], ["Zugang", k[0].aktiv === false ? "gesperrt" : "offen"]] };
}
const grundIm = (s) => { const m = /(?:,\s*|\b(?:weil|wegen|denn)\s+|:\s+)([^,:]+)$/iu.exec(s); return m ? txt(m[1]).replace(/[.!]+$/u, "") : ""; };

const AUF = /\b(?:entsperr\S*|freischalt\S*|aktivier\S*|reaktivier\S*)\b|\bschalt\S*\b.*\bfrei\b|\b(?:wieder|erneut)\s+(?:auf|frei|öffnen|offen|an|aktiv)\b|(?:^|\s)öffne\b.*\bwieder\b/iu;
async function sperrLesen(o) {
  const auf = AUF.test(o.satz) && !/\bdeaktivier/iu.test(o.satz), bsp = auf ? "Zum Beispiel: Öffne den Zugang von Max Muster wieder" : "Zum Beispiel: Sperr den Zugang von Max Muster", r = await kontoVon(o, bsp); if (!r.konto) return r; const { konto: k, name } = r; if ((k.aktiv !== false) === auf) return { halt: auf ? "Dieser Zugang ist schon offen." : "Dieser Zugang ist schon gesperrt.", zeilen: r.zeilen }; const g = grundIm(o.satz);
  return { zeilen: [...r.zeilen.filter((z) => z[0] !== "Zugang"), ["Danach", auf ? "offen" : "gesperrt"], ...(g && !new RegExp(klein(name).split(" ")[0], "iu").test(g) ? [["Grund", g]] : [])], offen: [auf ? "Die Person kann sich danach wieder anmelden." : "Die Person kann sich danach nicht mehr anmelden, auch nicht an Geräten, die sie schon benutzt. In der Personalakte und im Plan ändert sich nichts."],
    schritt: { porte: KONTO_TUER.AKTIV, args: { userId: k.id, email: txt(k.email), name, aktiv: auf, profil: o.kontext.drole }, text: auf ? `Den Zugang von ${name} wieder öffnen` : `Den Zugang von ${name} sperren` } };
}
/** Die Rolle im Satz : ihr Name in der App, sonst das Wort der Abteilung. */
export function rolleIm(satz, name = "") {
  const s = ` ${klein(satz).replace(new RegExp(klein(name).split(" ").filter(Boolean).join("|") || "$^", "gu"), " ")} `, l = Object.entries(DROLE_LABEL).filter(([, n]) => s.includes(klein(n))).sort((a, b) => b[1].length - a[1].length); if (l.length) return l[0][0];
  return /\b(?:chefs?|chefin|geschäftsleitung)\b/u.test(s) ? "chefin" : /\badmin/u.test(s) ? "master" : /\beinsatzleit/u.test(s) ? "einsatzleiter" : /\bteamleit/u.test(s) ? "teamleiter" : /\bprojektleit|\bprojektmanag/u.test(s) ? "projektmanager" : abteilungIm(s);
}
async function rolleLesen(o) {
  const bsp = "Zum Beispiel: Gib Max Muster die Rolle Einsatzleiter. Oder: Nimm Max Muster die Rolle Fuhrpark", r = await kontoVon(o, bsp); if (!r.konto) return r; const { konto: k, name } = r, neu0 = rolleNeu(o.satz), weg = rolleWeg(o.satz), rolle = (neu0 && rolleIm(neu0, name)) || rolleIm(o.satz, name), hat = rollenVon(k), dazu = /\b(?:auch|zusätzlich|dazu|noch|weiter)\b/iu.test(o.satz); if (!rolle) return { halt: `Welche Rolle? ${bsp}`, zeilen: r.zeilen };
  const neu = weg ? hat.filter((x) => x !== rolle) : hat.includes(rolle) && !dazu ? [rolle] : dazu ? [...new Set([...hat, rolle])] : [rolle]; if (neu.join() === hat.join()) return { halt: weg ? `${name} hat die Rolle ${label(rolle)} nicht.` : `${name} hat diese Rolle schon.`, zeilen: r.zeilen }; if (!neu.length) return { halt: "Eine Rolle muss bleiben. Soll die Person gar nicht mehr hinein, sag: Sperr den Zugang.", zeilen: r.zeilen };
  return { zeilen: [...r.zeilen.filter((z) => !["Rolle", "Zugang"].includes(z[0])), ["Bisher", rollenWort(hat)], ["Danach", rollenWort(neu)]], offen: ["Das gilt ab der nächsten Anmeldung der Person. Verliert sie Rechte, bekommt sie Bescheid.", ...(neu.includes("master") || neu.includes("chefin") ? ["Diese Rolle sieht auch Löhne und Verträge."] : []), ...(hat.length ? [] : ["Zurück auf „Mitarbeiter“ stellst du das Konto nur unter „Konto“."])],
    schritt: { porte: KONTO_TUER.ROLLEN, args: { userId: k.id, email: txt(k.email), name, droles: neu, vorher: hat, profil: o.kontext.drole }, text: `${name}: Rolle ${rollenWort(neu)}` } };
}
async function linkLesen(o) {
  const r = await kontoVon(o, "Zum Beispiel: Setz das Passwort von Max Muster zurück"); if (!r.konto) return r; const { konto: k, name } = r; if (k.aktiv === false) return { halt: `Der Zugang ist gesperrt. Sag zuerst: Öffne den Zugang von ${name} wieder`, zeilen: r.zeilen };
  return { zeilen: r.zeilen, offen: [`${name} bekommt eine E-Mail mit einem Link und legt damit selbst ein neues Passwort fest. Das alte gilt, bis das neue gesetzt ist.`], schritt: { porte: KONTO_TUER.LINK, args: { email: txt(k.email), name, bestaetigt: k.confirmed !== false, profil: o.kontext.drole }, text: `Den Link für ein neues Passwort an ${txt(k.email)} senden` } };
}
async function loeschLesen(o) {
  const r = await kontoVon(o, "Zum Beispiel: Lösch das Konto von Max Muster"); if (!r.konto) return r; const { konto: k, name } = r;
  return { zeilen: r.zeilen, offen: ["Das Konto lässt sich danach nicht zurückholen. Soll die Person nur vorübergehend draußen bleiben, sag: Sperr den Zugang.", "Die Personalakte bleibt."], schritt: { porte: KONTO_TUER.LOESCHEN, args: { userId: k.id, email: txt(k.email), name, profil: o.kontext.drole }, text: `Das Konto von ${name} löschen` } };
}

const ZUGANG = "(?:zugang|zugänge|konto|account|login|zugriff\\s+auf\\s+die\\s+app)", KEIN = /\b(?:bank|urlaubs|stunden|arbeitszeit|zeit)konto\b|\biban\b|\?\s*$|^(?:wer|wie|was|welche[rsnm]?|wann|zeig|sag|frag|schreib|weis)\b/iu;
const g = (id, titel, re, lesen, passt) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["konto", "stamm"], wer: istAdmin, re, lesen, passt: (s, welt) => !KEIN.test(s) && (!passt || passt(s, welt)) });
const ROLLE_SATZ = /^(?:bitte\s+)?(?:gib|gebe|mach|setz|stell|nimm|entzieh|entfern|änder)\S*\b.*\brollen?\b(?!\s+(?:\p{L}+\s+)?das\s+(?:schreib)?recht)|\b(?:ist|is|wird)\s+(?:jetzt|jetz|ab\s+(?:jetzt|sofort|heute)|nun)\s+(?:der\s+|die\s+|unser\s+|unsere\s+)?(?:neue[rn]?\s+)?\p{L}*(?:leit|manag|verwalt|disposition|buchhalt|administrator|geschäftsf|fuhrpark|material|statistik|qualität)\p{L}*/iu;
export const KONTO_GESTEN = Object.freeze([
  g("konto_loeschen", "Konto löschen", new RegExp(`^(?:bitte\\s+)?lösch\\S*\\b.*\\b${ZUGANG}\\b`, "iu"), loeschLesen),
  g("konto_passwort", "Neues Passwort", /\b(?:passwor[td]|kennwort)\b/iu, linkLesen, (s) => /\b(?:zurücksetz\S*|zurück|neues?|vergessen|reset\S*|schick\S*)\b|(?:^|\s)änder/iu.test(s) && !/(?:^|\s)(?:ich|mein\p{L}*)(?!\p{L})/iu.test(s)),
  g("konto_sperren", "Zugang sperren oder öffnen", new RegExp(`(?:^|\\s)(?:sperr|entsperr|deaktivier|aktivier|reaktivier|schalt|öffne|schließ|schliess|mach|stell)\\S*\\b.*\\b${ZUGANG}\\b|\\b${ZUGANG}\\b.*\\b(?:sperren|entsperren|deaktivieren|aktivieren|zu|dicht|freischalten|abschalten|zumachen)\\b`, "iu"), sperrLesen, (s) => !/\brechte?\b/iu.test(s)),
  g("konto_rolle", "Rolle ändern", ROLLE_SATZ, rolleLesen, (s, welt) => !/\b(?:schreib)?recht\b/iu.test(s) && genannte(s, maVon(welt)).length > 0),
]);

const lauf = async (f) => { const r = await f(); try { (await import("../../../lib/kontenCache.js")).kontenVergessen(); } catch { /* die Liste liest sich neu */ } return r && r.refus ? r : { ok: true }; }, darf = (profil) => (istAdmin(profil) ? null : nein("recht", NUR));
/** SMART-1 26.12 (CSS-BUERO) : der Satz der Anmeldung spricht zur Person des Kontos (« dein Passwort ») ; hier liest ihn, wer den Auftrag gegeben hat. */
export const passwortFremd = (text, name) => txt(text).replace(/\bdein Passwort\b/gu, txt(name) ? `das Passwort von ${txt(name)}` : "das Passwort der Person");
export const kontoTueren = () => ({
  [KONTO_TUER.AKTIV]: async ({ userId, email, name, aktiv, profil, von: wer } = {}) => darf(profil) || lauf(async () => { await (await tuer()).zugangAktivSetzen({ userId, email, name, aktiv }, wer); }),
  kontoSperrenZurueck: async ({ userId, email, name, aktiv, profil, von: wer } = {}) => darf(profil) || lauf(async () => { await (await tuer()).zugangAktivSetzen({ userId, email, name, aktiv: !aktiv }, wer); }),
  [KONTO_TUER.ROLLEN]: async ({ userId, email, name, droles, vorher, profil, von: wer } = {}) => darf(profil) || lauf(async () => { await (await tuer()).zugangRollenSetzen({ userId, email, name, droles, vorher }, wer); }),
  kontoRollenZurueck: async ({ userId, email, name, droles, vorher, profil, von: wer } = {}) => darf(profil) || (!(vorher || []).length ? nein("nicht_moeglich", "Zurück auf „Mitarbeiter“ stellst du das Konto unter „Konto“.") : lauf(async () => { await (await tuer()).zugangRollenSetzen({ userId, email, name, droles: vorher, vorher: droles }, wer); })),
  [KONTO_TUER.LINK]: async ({ email, name, bestaetigt, profil } = {}) => darf(profil) || lauf(async () => {
    const T = await tuer(), redirectTo = typeof location !== "undefined" ? location.origin : undefined; if (!bestaetigt || T.vorfuehrmodus()) { await T.adminAufruf({ action: "reinvite", email, redirectTo }).catch((e) => { if (!T.vorfuehrmodus()) throw e; }); return null; }
    const { supabase } = await import("../../../supabase.js"), { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo }); if (!error) return null; const { zuruecksetzenFehlerText } = await import("../../rechte/zuruecksetzen.js"); return nein("nicht_gesendet", passwortFremd(zuruecksetzenFehlerText(error), name));
  }),
  [KONTO_TUER.LOESCHEN]: async ({ userId, email, name, profil, von: wer } = {}) => darf(profil) || lauf(async () => { await (await tuer()).zugangLoeschen({ userId, email, name }, wer); }),
});
/** « Leg für Mika Neuprobe ein Konto als Mitarbeiter an » : wer schon in der App steht, wird eingeladen ; sonst kommt zuerst die Aufnahme. */
export function kontoSatz(q, welt) {
  const m = /^(?:bitte\s+)?(?:leg|erstell|mach|richt)\S*\s+(?:mir\s+|mal\s+)?(?:für\s+(.+?)\s+)?(?:ein(?:en)?|nen|das|n)\s+(?:neues\s+|neuen\s+)?(?:konto|zugang|account)\b(?:\s+für\s+(.+?))?(?:\s+als\s+\p{L}+)?(?:\s+(?:an|ein))?[.!]*$/iu.exec(txt(q)), roh = m && txt(m[1] || m[2]); if (!roh) return null;
  const p = genannte(roh, maVon(welt)); return p.length === 1 && p[0].length === 1 ? `Lade ${p[0][0]} zur App ein` : p.length ? null : /^\p{Lu}[\p{L}'-]+(?:\s+\p{Lu}[\p{L}'-]+)+$/u.test(roh) ? `Bereite die Aufnahme von ${roh} vor` : null;
}
