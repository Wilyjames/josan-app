// ============================================================
//  DER ZWILLING LÖST · DIE TÜREN DER MELDUNGEN (ZWILLING-SMART-4, 24.12.2026). Contrat : vertrag.js. TÜR(args, wer) → { getan, nicht, text, zurueck: { porte, args } | null }.
//  Chaque porte agit sur exactement les lignes reçues, puis relit : ce qu'aucune relecture ne confirme n'est pas « getan ». Le retour est relu aussi.
//  Portes de la maison : notifications/repository.js · koordination/repository.js · tagesbericht/ablaufRepository.js · dispoteam/gruppe.js · chat/teamRechte.js.
// ============================================================
import { relaisFeld } from "./relais.js";
import { berlinTag, berlinTagPlus } from "../../dates.js";
import { verlaufAkteur } from "../../akteurKarte.js";
import { kontoAktuell } from "../../storage.js";
import { PROFIL_NAME, glockenIds, jeProfil, nachrichtVon, namen, schrittVon } from "./u-meldungen.js";
import { uhr } from "./vertrag.js";

const txt = (v) => (v == null ? "" : String(v)).trim(), L = (x) => (Array.isArray(x) ? x : []), O = (x) => (x && typeof x === "object" ? x : {}), einmal = (l) => [...new Set(l)];
const wieviel = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`, zeit = (t, wer) => `${t}, ${uhr(wer.jetzt)}`, heute = (wer) => berlinTag(wer.jetzt);
const RUECK = "Im Zwilling zurückgenommen", NICHT_GELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", FREMD = "Diese Meldung gehört jemand anderem.", ANTWORT_FEHLT = "Nicht bestätigt: Die Antwort des Servers fehlt.", OHNE_WEG = "Diese Nachricht erledigt sich, wenn die anderen sie lesen.", NIEMAND = "Hier ist niemand genannt.";
const glocke = async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository, koordination = async () => (await import("../../../modules/koordination/repository.js")).koordinationRepository;
/** Das Konto der Sitzung, wie « Mein Zwilling » es liest : ohne es weist die Tür der Abläufe jeden Schritt ab. */
const konto = (wer) => { try { return txt(kontoAktuell()) || txt(wer.id) || null; } catch { return txt(wer.id) || null; } };
const werVon = (wer) => ({ art: "dispo", drole: wer.drole, name: wer.name, kontoId: konto(wer) }), ids = (l) => l.map((d) => d.id);
/** Kurze Kennung derselben Zeilen : zweimal derselbe Druck am selben Tag ist eine Nachricht, eine Aufgabe. */
const kennung = (l) => { let h = 5381; for (const c of einmal(ids(l).map(txt)).sort().join("|")) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const grundVon = (e) => txt(e && (e.text || (e.refus && e.refus.text) || e.message || e.fehler)).slice(0, 160) || ANTWORT_FEHLT;
const zurueckZu = (porte, args, dinge) => ({ porte, args: { ...args, dinge: ids(dinge) } });
/** Une ligne après l'autre ; `tun` rend une raison, ou rien quand la relecture le confirme. */
async function jeZeile(dinge, tun) { const getan = [], nicht = []; for (const d of dinge) { let g; try { g = await tun(d); } catch (e) { g = grundVon(e); } if (g) nicht.push([d.id, g]); else getan.push(d.id); } return { getan, nicht }; }

// ---- Die Glocke
/** Une chose est faite quand toutes ses cloches le sont. */
function bilanz(dinge, erledigt, fehler) {
  const getan = [], nicht = [];
  for (const d of dinge) { const ids = glockenIds(d), offen = ids.filter((i) => !erledigt.has(i)); if (ids.length && !offen.length) getan.push(d.id); else nicht.push([d.id, ids.length ? fehler.get(offen[0]) || ANTWORT_FEHLT : "Zu dieser Zeile gibt es keine einzelne Meldung."]); }
  return { getan, nicht };
}

/** Lire, agir une cloche après l'autre, relire : seule la relecture dit ce qui est fait. */
async function anGlocken(dinge, wer0, { tun, fertig }) {
  const wer = werVon(wer0), repo = await glocke();
  const vor = await repo.list(wer).catch(() => null); if (!Array.isArray(vor)) return { getan: [], nicht: dinge.map((d) => [d.id, NICHT_GELESEN]), ids: [] };
  const da = new Map(vor.map((n) => [txt(n.id), n])), fehler = new Map(), ids = einmal(dinge.flatMap(glockenIds)), neu = [];
  for (const id of ids) {
    const n = da.get(id); if (!n) { fehler.set(id, FREMD); continue; }
    if (fertig(n)) continue;
    try { await tun(repo, wer, id); neu.push(id); } catch (e) { fehler.set(id, grundVon(e)); }
  }
  const nach = await repo.list(wer).catch(() => null), jetzt = Array.isArray(nach) ? new Map(nach.map((n) => [txt(n.id), n])) : null;
  //  une cloche qui n'est plus là a été retirée entre-temps : elle est réglée
  const erledigt = new Set(jetzt ? ids.filter((i) => da.has(i) && !fehler.has(i) && (!jetzt.has(i) || fertig(jetzt.get(i)))) : []);
  return { ...bilanz(dinge, erledigt, fehler), ids: neu.filter((i) => erledigt.has(i)) };
}
/** Bestätigt / gelesen zurücknehmen, und auch das nachlesen. */
async function markeZurueck({ glocken, dinge }, wer0, geste, noch) {
  const repo = await glocke(), wer = werVon(wer0), nein = new Set();
  for (const id of L(glocken)) try { await repo[geste](wer, id, { grund: RUECK }); } catch { nein.add(id); }
  const nach = await repo.list(wer).catch(() => null); if (!Array.isArray(nach)) return { getan: [], nicht: L(dinge).map((d) => [d, NICHT_GELESEN]), text: "Gerade nicht gelesen. Schau bitte in der Glocke nach, ob es zurückgenommen ist.", zurueck: null };
  for (const n of nach) if (L(glocken).includes(txt(n.id)) && noch(n)) nein.add(txt(n.id));
  const t = `${wieviel(nein.size, "Meldung ließ", "Meldungen ließen")} sich nicht zurücknehmen.`; return nein.size ? { getan: [], nicht: L(dinge).map((d) => [d, t]), text: t, zurueck: null } : { getan: dinge, nicht: [], text: zeit("Zurückgenommen", wer0), zurueck: null };
}
/** Une cloche par profil ; `satz(profil, lignes)` → { titel, text }. Les mêmes lignes le même jour remplacent la cloche au lieu d'en ajouter une. */
async function klingeln(je, ursache, view, wer, satz) {
  const repo = await glocke(), gesendet = [], an = [], ok = new Set(), fehler = new Map();
  for (const [p, l] of je) { const id = `zw-erinnerung:${ursache}:${p}:${heute(wer)}:${kennung(l)}`; try { await repo.sende({ id, an: `dispo:${p}`, typ: "aufgabe_erinnerung", prioritaet: "wichtig", ...satz(l), ziel: { view } }); gesendet.push(id); an.push(PROFIL_NAME[p] || p); ids(l).forEach((x) => ok.add(x)); } catch (e) { ids(l).forEach((x) => fehler.set(x, grundVon(e))); } }
  return { gesendet, an, ok, fehler };
}
const erinnert = (an, wer) => (an.length ? zeit(`${an.join(", ")} erinnert`, wer) : "Niemand erinnert");

// ---- Die Gruppe « Disposition » und « Alle » : diese Zeilen haben keine Glocke, ihre Tür ist der Chat
async function chat() {
  const [{ dispoGruppeRepository: G }, { kommServer }, { teamServer }, { gruppeAnkuendigen, gruppeLaden, gruppeKontext }] = await Promise.all([import("../../../modules/dispoteam/gruppe.js"), import("../../../modules/dispoteam/kommServer.js"), import("../../../modules/chat/teamRechte.js"), import("../../../modules/dispoteam/gruppeSpeicher.js")]);
  const { ich, dispoProfiles } = gruppeKontext(); if (!ich) throw new Error(NICHT_GELESEN);
  const mein = new Set([ich.id, ich.email].map((x) => txt(x).toLowerCase()).filter(Boolean)), hat = (karte, m) => !!(karte && (karte[m.id] || karte[m.email])), von = (n, m) => !!n.fromId && (n.fromId === m.id || n.fromId === m.email), selber = (m) => mein.has(txt(m.id).toLowerCase()) || mein.has(txt(m.email).toLowerCase());
  const lies = () => G.lesen(ich, dispoProfiles), neu = () => { gruppeAnkuendigen(); Promise.resolve(gruppeLaden()).catch(() => {}); };
  const alle = async (id) => L((O(await teamServer.alleLesen(null))).nachrichten).find((n) => n && txt(n.id) === id);
  return {
    gruppeUngelesen: async () => { const g = await lies(); if (!g) return null; const i = g.mitglieder.find(selber); return i ? g.nachrichten.filter((n) => !von(n, i) && !hat(n.gelesenAm, i)).map((n) => txt(n.id)) : null; },
    gruppeGelesen: async (ids) => { await G.vermerken(ich, ids, true); neu(); },
    erledigt: async (id) => { if (await kommServer.gruppeErledigt(id) == null) return ANTWORT_FEHLT; const g = await lies(), n = g && g.nachrichten.find((x) => txt(x.id) === id); neu(); return !n || n.erledigt === true ? null : ANTWORT_FEHLT; },
    alleGelesen: async (id) => { await teamServer.alleGelesen([id]); const n = await alle(id); return !n || n.gelesen ? null : ANTWORT_FEHLT; },
    nichtGelesenVon: async (id) => { const g = await lies(), n = g && g.nachrichten.find((x) => txt(x.id) === id); return n ? einmal(g.mitglieder.filter((m) => !selber(m) && !von(n, m) && !hat(n.gelesenAm, m)).map((m) => txt(m.drole)).filter(Boolean)) : null; },
    senden: async (text) => { const id = `zw-${globalThis.crypto.randomUUID()}`; await G.senden(ich, id, { text }); neu(); return id; },
    zurueckziehen: async (id) => { await G.zurueckziehen(ich, id); neu(); },
  };
}
const post = () => import("./post.js"), LEER = Object.freeze({ getan: [], nicht: [] });
const nachWeg = (zeilen) => { const T = { ma: [], post: [], chat: [] }; for (const d of zeilen) { const a = (nachrichtVon(d) || {}).art; (T[a] && a !== "chat" ? T[a] : T.chat).push(d); } return T; };
const gruppeGelesen = async (N) => { const l = await N.gruppeUngelesen(); if (!l) return NICHT_GELESEN; if (l.length) await N.gruppeGelesen(l); const nach = await N.gruppeUngelesen(); return nach && !l.some((i) => nach.includes(i)) ? null : ANTWORT_FEHLT; };

/** L'étape d'une ligne et son Aufgabe ouverte chez ce profil → { a } ou { grund }. */
function schrittAufgabe(ketten, d, wer) {
  const w = schrittVon(d), k = w && ketten.find((x) => x && x.kette && txt(x.kette.id) === w.ketteId), z = k && L(k.lage).find((x) => x && Number(x.nr) === w.nr); if (!z) return { grund: "Diesen Schritt gibt es nicht mehr." };
  const l = z.teile && z.teile.length ? L(z.teile).filter((t) => t && !["erledigt", "geprueft", "storniert"].includes(t.stand) && txt(t.profil) === wer.drole).map((t) => t.aufgabe) : [z.aufgabe], a = l.find((x) => x && x.id); return a ? { a } : { grund: "Zu diesem Schritt steht bei dir keine Aufgabe offen." };
}
export const TUEREN = {
  async meldungBestaetigen({ zeilen }, wer) {
    const r = await anGlocken(zeilen, wer, { tun: (repo, w, id) => repo.bestaetigen(w, id), fertig: (x) => !!x.bestaetigt_am });
    return { getan: r.getan, nicht: r.nicht, text: r.getan.length ? zeit(`${wieviel(r.getan.length, "Meldung", "Meldungen")} bestätigt`, wer) : "Nichts bestätigt", zurueck: r.ids.length ? { porte: "meldungBestaetigenZurueck", args: { glocken: r.ids, dinge: r.getan } } : null };
  },
  /** Liest nur : welche Zeilen meine eigene Glocke trägt. Was jemand anderem gehört, hat keinen Knopf « Bestätigen » (JUMEAU-2 25.12). null : nicht gelesen. */
  async meldungMeine({ dinge, auch }, wer0) { const vor = await (await glocke()).list(werVon(wer0)); if (!Array.isArray(vor)) return null; const da = new Set(vor.map((n) => txt(n.id))); return L(dinge).filter((id) => { const l = glockenIds({ id, auch: (auch || {})[id] }); return l.length > 0 && l.every((i) => da.has(i)); }); },
  meldungBestaetigenZurueck: (a, wer) => markeZurueck(a, wer, "quittungZuruecknehmen", (x) => !!x.bestaetigt_am),
  async meldungGelesen({ zeilen }, wer) {
    const r = await anGlocken(zeilen, wer, { tun: (repo, w, id) => repo.markGelesen(w, id), fertig: (x) => !!x.gelesen_am });
    return { getan: r.getan, nicht: r.nicht, text: r.getan.length ? zeit(`${wieviel(r.getan.length, "Hinweis", "Hinweise")} gelesen`, wer) : "Nichts geändert", zurueck: r.ids.length ? { porte: "meldungGelesenZurueck", args: { glocken: r.ids, dinge: r.getan } } : null };
  },
  meldungGelesenZurueck: (a, wer) => markeZurueck(a, wer, "markUngelesen", (x) => !!x.gelesen_am),

  async meldungErinnern({ ursache, zeilen }, wer) {
    const r = await klingeln(jeProfil(zeilen, wer.drole), ursache, ursache === "ablauf" ? "todos" : "mein_zwilling", wer, (l) => ({ titel: `Erinnerung: ${l.length === 1 ? txt(l[0].name) || "1 Punkt wartet" : ursache === "ablauf" ? `${l.length} Schritte in Abläufen warten` : `${l.length} Punkte warten`}`, text: `${wer.name ? `${wer.name} erinnert dich` : "Erinnerung"}: ${namen(l, 6)}.` }));
    return { getan: ids(zeilen).filter((x) => r.ok.has(x)), nicht: zeilen.filter((d) => !r.ok.has(d.id)).map((d) => [d.id, r.fehler.get(d.id) || NIEMAND]), text: erinnert(r.an, wer), zurueck: r.gesendet.length ? zurueckZu("meldungErinnernZurueck", { glocken: r.gesendet }, zeilen) : null };
  },
  async meldungErinnernZurueck({ glocken, dinge }, wer) { await (await glocke()).zurueckziehenAlle(L(glocken)); return { getan: dinge, nicht: [], text: zeit("Erinnerung zurückgezogen", wer), zurueck: null }; },

  /** Une Aufgabe par profil, avec toutes ses lignes ; la règle « qui donne une Aufgabe » reste celle de la Koordination. */
  async meldungAufgabe({ ursache, zeilen }, wer) {
    const repo = await koordination(), an = [], neu = [], ok = new Set(), fehler = new Map();
    for (const [p, l] of jeProfil(zeilen, wer.drole)) try {
      const t = await repo.todoSpeichern({ titel: (l.length === 1 ? `${txt(l[0].name)} klären` : `${l.length} Punkte klären: ${namen(l, 4)}`).slice(0, 160), beschreibung: l.length > 4 ? einmal(l.map((d) => txt(d.name)).filter(Boolean)).slice(0, 60).join("\n") : "", besitzerRolle: p, deadline: berlinTagPlus(heute(wer), 1), prioritaet: "wichtig", quelle: "zugewiesen", zugewiesenVon: wer.drole, gesetztVon: wer.drole, ...relaisFeld(wer, l.map((d) => d.id)), clientRequestId: `zwilling:${ursache}:${p}:${heute(wer)}:${kennung(l)}` });
      if (!t || !t.id) throw new Error(ANTWORT_FEHLT); neu.push(t.id); an.push(PROFIL_NAME[p] || p); ids(l).forEach((x) => ok.add(x));
    } catch (e) { ids(l).forEach((x) => fehler.set(x, grundVon(e))); }
    return { getan: ids(zeilen).filter((x) => ok.has(x)), nicht: zeilen.filter((d) => !ok.has(d.id)).map((d) => [d.id, fehler.get(d.id) || NIEMAND]), text: an.length ? zeit(`Aufgabe an ${an.join(", ")}`, wer) : "Keine Aufgabe angelegt", zurueck: neu.length ? zurueckZu("meldungAufgabeZurueck", { aufgaben: neu }, zeilen) : null };
  },
  async meldungAufgabeZurueck({ aufgaben, dinge }, wer) {
    const repo = await koordination(), u = await repo.uebersicht({ drole: wer.drole }); if (!u || u.leseFehler) return { getan: [], nicht: dinge.map((d) => [d, NICHT_GELESEN]), text: NICHT_GELESEN, zurueck: null };
    const { aufgabeZugewiesenId } = await import("../../../modules/notifications/aufgabeZugewiesenId.js"), weg = []; let blieb = 0; for (const id of L(aufgaben)) { const t = L(u.todos).find((x) => x.id === id); if (!t) continue; if (!["offen", "zugewiesen"].includes(t.status)) blieb++; else { await repo.todoLoeschen(id, RUECK, { rolle: wer.drole, eigene: true }); weg.push(aufgabeZugewiesenId(id, t.besitzerRolle)); } }
    if (weg.length) await (await glocke()).zurueckziehenAlle(weg.filter(Boolean));   // « Neue Aufgabe zugewiesen » ne rouvre pas une Aufgabe disparue
    const g = `${wieviel(blieb, "Aufgabe wird", "Aufgaben werden")} schon bearbeitet. Sprich bitte mit der Abteilung.`; return blieb ? { getan: [], nicht: dinge.map((d) => [d, g]), text: g, zurueck: null } : { getan: dinge, nicht: [], text: zeit("Aufgabe zurückgenommen", wer), zurueck: null };
  },

  /** Lit seulement : les étapes qui existent encore, avec une Aufgabe ouverte ici. Les autres ne montrent pas « Schritt erledigt », qui ne pourrait dire que non (A6, 25.12.). Pas lu : null, le bouton reste. */
  async schrittKann({ dinge }, wer) { const s = await (await import("../../../modules/tagesbericht/ablaufRepository.js")).ablaufGesten.liste().catch(() => null); return !s || s.fehler || !Array.isArray(s.ketten) ? null : L(dinge).filter((id) => schrittAufgabe(s.ketten, { id }, wer).a); },
  /** « Schritt erledigt » : la porte de « Mein Zwilling » (ablaufGesten.weitergeben) ferme l'étape de qui la porte et donne la suivante. L'étape d'un autre : refusée par elle, avec sa raison. */
  async schrittErledigen({ zeilen }, wer) {
    const G = (await import("../../../modules/tagesbericht/ablaufRepository.js")).ablaufGesten, { sitzungsIch } = await import("../../../modules/tagesbericht/ablaufSicht.js"), ich = { ...sitzungsIch(konto(wer), verlaufAkteur()), drole: wer.drole, name: wer.name }, s = await G.liste().catch(() => null); if (!s || s.fehler || !Array.isArray(s.ketten)) return { getan: [], nicht: zeilen.map((d) => [d.id, NICHT_GELESEN]), text: NICHT_GELESEN, zurueck: null };
    let weiter = 0; const r = await jeZeile(zeilen, async (d) => {
      const { a, grund } = schrittAufgabe(s.ketten, d, wer); if (!a) return grund;
      const x = await G.weitergeben({ aufgabeId: a.id, ich, heute: heute(wer) }); if (x && x.erledigt) { if (x.weitergegeben) weiter++; return null; } return grundVon(x);
    });
    return { ...r, text: r.getan.length ? zeit(`${wieviel(r.getan.length, "Schritt", "Schritte")} erledigt${weiter ? " und weitergegeben" : ""}`, wer) : "Nichts geändert", zurueck: null };
  },

  /** Liest nur : ein Thema, das dieses Profil nicht liest, hat hier weder « Gelesen » noch « Antworten » (JUMEAU-3 25.12) ; alles andere behält seinen Knopf. */
  async nachrichtMeine({ dinge }, wer) { const ma = L(dinge).filter((id) => (nachrichtVon({ id }) || {}).art === "ma"); if (!ma.length) return null; const da = new Set(await (await post()).mitteilungMeine(ma.map((id) => ({ id })), wer)); return L(dinge).filter((id) => !ma.includes(id) || da.has(id)); },
  async nachrichtLesen({ zeilen }, wer) {
    const T = nachWeg(zeilen), P = await post(), k = konto(wer), ma = T.ma.length ? await P.mitteilungLesen(T.ma, wer) : LEER, po = T.post.length ? await P.postfachLesen(T.post, wer, k) : LEER, N = T.chat.length ? await chat() : null;
    const c = await jeZeile(T.chat, (d) => { const n = nachrichtVon(d); return !n || /^mein/.test(n.art) ? OHNE_WEG : n.art === "neu" ? gruppeGelesen(N) : n.art === "erinnerung" ? N.erledigt(n.id) : N.alleGelesen(n.id); });
    const getan = [...ma.getan, ...po.getan, ...c.getan], zu = [...L(ma.gelesen), ...L(po.faeden)].length > 0;
    return { getan, nicht: [...ma.nicht, ...po.nicht, ...c.nicht], text: getan.length ? zeit(`${wieviel(getan.length, "Nachricht", "Nachrichten")} gelesen`, wer) : "Nichts geändert", zurueck: zu ? { porte: "nachrichtLesenZurueck", args: { gelesen: L(ma.gelesen), faeden: L(po.faeden), dinge: [...ma.getan, ...po.getan] } } : null };
  },
  async nachrichtLesenZurueck({ gelesen, faeden, dinge }, wer) { const P = await post(); await P.mitteilungUngelesen(gelesen); await P.postfachUngelesen(faeden, konto(wer)); return { getan: dinge, nicht: [], text: zeit("Wieder ungelesen", wer), zurueck: null }; },
  async nachrichtAntworten({ zeilen, text }, wer) {
    if (!txt(text)) return { getan: [], nicht: zeilen.map((d) => [d.id, "Es fehlt: Antwort."]), text: "Es fehlt: Antwort.", zurueck: null };
    const T = nachWeg(zeilen), P = await post(), k = konto(wer), t = txt(text), ma = T.ma.length ? await P.mitteilungAntworten(T.ma, t, wer) : LEER, po = T.post.length ? await P.postfachAntworten(T.post, t, wer, k) : LEER; let id = null, c = LEER;
    if (T.chat.length) c = await jeZeile(T.chat, async (d) => { if ((nachrichtVon(d) || {}).art !== "neu") return "Hier gibt es keine Antwort in der Gruppe."; const N = await chat(); id = await N.senden(t); await gruppeGelesen(N).catch(() => null); return null; });   // die Antwort steht ; ein stummes « gelesen » macht sie nicht ungeschehen
    const getan = [...ma.getan, ...po.getan, ...c.getan], n = L(ma.gesendet).length + L(po.gesendet).length;
    return { getan, nicht: [...ma.nicht, ...po.nicht, ...c.nicht], text: getan.length ? zeit(id ? (n ? "Geantwortet" : "In der Gruppe geantwortet") : `${wieviel(n, "Person hat", "Personen haben")} deine Antwort`, wer) : "Nicht gesendet", zurueck: getan.length ? { porte: "nachrichtAntwortenZurueck", args: { nachricht: id, ma: L(ma.gesendet), gelesen: L(ma.gelesen), post: L(po.gesendet), dinge: getan } } : null };
  },
  async nachrichtAntwortenZurueck({ nachricht, ma, gelesen, post: faeden, dinge }, wer) {
    const P = await post(), g = []; if (nachricht) await (await chat()).zurueckziehen(nachricht); if (L(ma).length) g.push(await P.mitteilungAntwortWeg(ma, gelesen)); if (L(faeden).length) g.push(await P.postfachAntwortWeg(faeden, konto(wer)));
    const nein = g.filter(Boolean).join(" "); return nein ? { getan: [], nicht: dinge.map((d) => [d, nein]), text: nein, zurueck: null } : { getan: dinge, nicht: [], text: zeit("Antwort zurückgezogen", wer), zurueck: null };
  },
  /** Mon message que tous n'ont pas lu : une cloche par profil concerné, jamais un nom de lecteur ni le texte dedans. */
  async nachrichtNochmal({ zeilen }, wer) {
    const N = await chat(), je = new Map(), r = await jeZeile(zeilen, async (d) => { const n = nachrichtVon(d); if (!n || n.art !== "mein") return OHNE_WEG; const p = await N.nichtGelesenVon(n.id); if (!p) return NICHT_GELESEN; if (!p.length) return "Inzwischen haben es alle gelesen."; for (const x of p) je.set(x, [...(je.get(x) || []), d]); return null; });
    const k = await klingeln(je, "nachricht", "showroom", wer, (l) => ({ titel: "Bitte lies die Gruppe der Disposition", text: `${wer.name || "Jemand aus dem Büro"} wartet darauf, dass du ${l.length === 1 ? "eine Nachricht" : `${l.length} Nachrichten`} liest.` }));
    return { getan: r.getan.filter((x) => k.ok.has(x)), nicht: [...r.nicht, ...r.getan.filter((x) => !k.ok.has(x)).map((x) => [x, k.fehler.get(x)])], text: erinnert(k.an, wer), zurueck: k.gesendet.length ? zurueckZu("meldungErinnernZurueck", { glocken: k.gesendet }, zeilen) : null };
  },
};

/** Une chose réglée ailleurs emporte ses Meldungen, chez tout le monde (la porte de glocke-erledigt : rien n'est effacé, tout est retiré). À appeler après un `getan` d'un autre domaine. */
export async function meldungenSchliessen(dinge) {
  const l = einmal(L(dinge).flatMap(glockenIds)); if (!l.length) return { entfernt: 0, ids: l };
  return { ids: l, entfernt: Number(O(await (await glocke()).zurueckziehenAlle(l)).entfernt) || 0 };
}
