// JOSAN · sources des questions KOMMUNIKATION (S1-FRAGEN). Aucun texte de message ne sort d'ici : l'heure et l'auteur seulement.
// bauChat dépend de la Baustelle (quellenSchluessel) et des semaines du plan (ctx.weeks) : les mêmes fils que l'écran Mitteilungen.
import { isoDay, dayDate, berlinTag, berlinTagPlus } from "../../../../lib/dates.js";
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";
import { kv } from "./grund.js";

export const QUELLEN = {
  async bauChat(ctx, f) {
    if (!Array.isArray(ctx.weeks)) return null;
    const [{ wochenFaeden }, { chatRepository, chatNachrichtenVorlesen, CHAT_KONV_KEY }] = await Promise.all([import("../../../chat/logic.js"), import("../../../chat/repository.js")]);
    const heute = berlinTag(new Date()), z = f.zeit, seit = z.genannt === "tag" ? z.tag : z.genannt === "woche" ? z.woche.montag : berlinTagPlus(heute, -1), ort = String(f.baustelle || "").toLowerCase();
    const faeden = ctx.weeks.filter((w) => w && w.monday && isoDay(dayDate(w.monday, 6)) >= berlinTagPlus(seit, -1) && isoDay(dayDate(w.monday, 0)) <= heute).flatMap((w) => wochenFaeden(w)).filter((y) => !ort || String(y.baustelle).toLowerCase() === ort);
    const ids = [...new Set(faeden.flatMap((y) => [y.id, ...(y.fragmente || [])]))]; await chatNachrichtenVorlesen(faeden.map((y) => y.id));
    const l = await Promise.all(faeden.map(async (y) => ({ baustelle: y.baustelle, weekTag: y.weekTag, nachrichten: ((await chatRepository.nachrichten(y.id)) || []).filter((m) => m && !m.zurueckgezogen).map((m) => ({ ts: m.ts || "", von: m.vonName || "", rolle: m.vonRolle || "" })) })));
    return leseFehlerFuer(ids.map(CHAT_KONV_KEY)) ? null : l;
  },
  async chatFaeden(ctx) {
    const [{ chatRepository }, { chatAbteilungenLesen }] = await Promise.all([import("../../../chat/repository.js"), import("../../../chat/abteilungLesen.js")]);
    const abteilungen = chatAbteilungenLesen(ctx.drole).map((a) => a.id), l = abteilungen.length ? await chatRepository.abteilungPosteingang({ drole: ctx.drole, michId: ctx.kontoId || null }) : [];
    if (!Array.isArray(l) || leseFehlerFuer("state:chatindex") || (abteilungen.length && !frischGelesen("state:chatindex"))) return null;
    return { abteilungen, faeden: l.map((y) => ({ konvId: y.konvId, abteilungId: y.abteilungId, abteilung: y.abteilung, wer: y.wer, maId: y.maId, letzteTs: y.letzteTs, vomBuero: !!y.vomBuero, archiviert: !!y.archiviert })) };
  },
  /** Z0 24.12 — les Mitteilungen des Mitarbeiter (state:msgs) que le bureau n'a pas encore lues, pour les thèmes de CE profil (la règle de betriebMitteilungen, la même que « Jetzt erledigen » dans la Lage) : qui et depuis quand, jamais le texte. Lecture tombée : null. */
  async maNachrichten(ctx) {
    if (!ctx || !ctx.drole) return null; const { ROLE_TOPICS, TOPICS, themenVon, msgTopic } = await import("../../../../lib/roles.js"); const msgs = await kv("state:msgs", []);
    if (!Array.isArray(msgs) || leseFehlerFuer("state:msgs")) return null; const themen = ROLE_TOPICS[ctx.drole] ? themenVon(ctx.drole) : Object.keys(TOPICS);
    return msgs.filter((m) => m && m.from === "ma" && !m.rd && m.ts && themen.includes(msgTopic(m))).map((m) => ({ wer: String(m.name || ""), maId: String(m.maId || ""), letzteTs: m.ts }));
  },
  /** Les jours « kann nicht » que les personnes ont donnés elles-mêmes : la seconde source de l'écran « Abwesenheiten ». */
  async maVerfuegbar() { const v = await kv("state:verf", {}); return v && typeof v === "object" ? v : null; },
  async bestStand() { const [conf, conf2, msgs] = await Promise.all([kv("state:conf", {}), kv("state:conf2", {}), kv("state:msgs", []).catch(() => null)]); return conf && conf2 ? { conf, conf2, absagen: Array.isArray(msgs) && !leseFehlerFuer("state:msgs") ? msgs.filter((m) => m && m.from === "ma" && /^(?:✋ ABSAGE · |🙋 KANN DOCH KOMMEN · )/u.test(String(m.text || ""))) : null } : null; },   // COORD2 24.12 : ein Ja, dem eine Absage folgte, ist ein Nein (geltendeAntworten), wie in Bestätigungen
  /** S2 25.12 (Z0 r39) : die gültigen Aushänge und wer von den Mitarbeitern sie gelesen hat ; derselbe Zähler wie am Schwarzen Brett. Nur für den, der das Brett verwaltet, sonst null. */
  async aushang(ctx) {
    const [{ darfSchreiben, schreibRechteAktuell }, { alleAnschlaege, istGueltig, anschlagEmpfaenger, offeneLeser, anschlagText, kurzTitel }] = await Promise.all([import("../../../../lib/roles.js"), import("../../../anschlaege/logic.js")]); if (!ctx || !ctx.drole || !darfSchreiben("anschlaege", ctx.drole, schreibRechteAktuell())) return null;
    const [store, lesungen, sd] = await Promise.all([kv("state:anschlaege", { items: [] }), kv("state:anschlag_lesungen", {}), kv("app:stammdaten", null)]); if (!sd || !Array.isArray(sd.mitarbeiter) || leseFehlerFuer("state:anschlaege") || leseFehlerFuer("state:anschlag_lesungen")) return null;
    const mitarbeiter = sd.mitarbeiter.filter((m) => m && m.id && m.aktiv !== false), Q = { mitarbeiter, droles: [] }, name = new Map(mitarbeiter.map((m) => [String(m.id), String(m.name || "")]));
    return alleAnschlaege(store).filter((a) => a && istGueltig(a)).map((a) => { const an = anschlagEmpfaenger(a, Q).filter((e) => e.startsWith("ma:")).map((e) => name.get(e.slice(3))).filter(Boolean), offen = offeneLeser(a, lesungen, Q).filter((p) => p.art === "ma").map((p) => String(p.name)); return { titel: String(a.titel || kurzTitel(anschlagText(a)) || "Ohne Titel"), ts: String(a.ts || a.createdAt || ""), von: String(a.von || ""), an: an.length, offen, gelesen: an.filter((n) => !offen.includes(n)) }; }).filter((a) => a.an).sort((a, b) => b.ts.localeCompare(a.ts));
  },
};
