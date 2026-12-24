// ============================================================
//  DER ZWILLING LÖST · u-meldungen.js (ZWILLING-SMART-4, 24.12.2026 ; ordre du Chef, 23:08) — LES MELDUNGEN ET LES ABLÄUFE.
//  Causes : ablauf, spaet, offen, alt, nachricht, anders, kenntnis (seite/stau.js, table U). Plan : bus, compte4/reprise-1224/ZWILLING-LOEST-1224.md.
//  Une solution : { id, ursache, haupt, einzeln, knopf(n, dinge, k), wirkung(n, dinge, k), gilt?(dinge, k), tun(dinge, P), zurueck?(ergebnis, P) }.
//   · `dinge` : exactement les lignes montrées : { id, auch?: [ids], name, dran, profil? } ; jamais « tout ce qui manque ».
//   · `tun`   → { getan: [id], nicht: [[id, raison]], text, zurueck: <ce que `zurueck` reprend> | null } ; ce qui n'est pas confirmé par une relecture n'est pas « getan ».
//   · `P`     : les portes de la maison (`meldungenPorten` plus bas) ; aucune écriture neuve : la cloche, les Aufgaben et les Ablauf-Schritte gardent leurs règles et leurs droits.
//  Pas de clé ici : `zwilling:loest_alles_1224` est lue par le registre (JUMEAU-1).
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (x) => (Array.isArray(x) ? x : []);
const O = (x) => (x && typeof x === "object" ? x : {});
const einmal = (l) => [...new Set(l)];
const wieviel = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const GRUND_ZURUECK = "Im Zwilling rückgängig gemacht";
export const NICHT_GELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.";
const FREMD = "Diese Meldung gehört jemand anderem.";
const ANTWORT_FEHLT = "Nicht bestätigt: Die Antwort des Servers fehlt.";

/** Les identifiants de cloche derrière une ligne : `signal:<id>` et les copies que la page a réunies (`auch`). */
export const glockenIds = (d) => einmal([...L(d && d.auch), d && d.id].map(txt).filter((x) => /^signal:/.test(x)).map((x) => x.slice(7)).filter((x) => x && !/^abwesenheit(:|$)/.test(x)));
/** « ablauf:<ketteId>:<nr> » → { ketteId, nr } ; l'identifiant d'une chaîne porte lui-même des « : ». */
export function schrittVon(d) { const m = /^ablauf:(?!bald:|fertig:)(.+):(\d+)$/.exec(txt(d && d.id)); return m ? { ketteId: m[1], nr: Number(m[2]) } : null; }
const namen = (l, max = 3) => { const n = einmal(l.map((d) => txt(d && d.name)).filter(Boolean)); return n.length > max ? `${n.slice(0, max).join(", ")} und ${n.length - max} weitere` : n.join(", "); };
const mitGlocke = (dinge) => dinge.some((d) => glockenIds(d).length);
const profile = (dinge, P) => { const m = new Map(); for (const d of dinge) for (const p of P.profileVon(d)) m.set(p, [...(m.get(p) || []), d]); return m; };
/** Kurze Kennung derselben Zeilen: zweimal derselbe Druck am selben Tag ist eine Nachricht, eine Aufgabe. */
const kennung = (l) => { let h = 5381; for (const c of einmal(l.map((d) => txt(d.id))).sort().join("|")) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const grundVon = (e) => txt(e && (e.text || (e.refus && e.refus.text) || e.message || e.fehler)).slice(0, 160) || ANTWORT_FEHLT;
/** Une chose est faite quand toutes ses cloches le sont. */
function bilanz(dinge, erledigt, fehler) {
  const getan = [], nicht = [];
  for (const d of dinge) { const ids = glockenIds(d), offen = ids.filter((i) => !erledigt.has(i)); if (ids.length && !offen.length) getan.push(d.id); else nicht.push([d.id, ids.length ? fehler.get(offen[0]) || ANTWORT_FEHLT : "Zu dieser Zeile gibt es keine einzelne Meldung."]); }
  return { getan, nicht };
}

/** Lire, agir une cloche après l'autre, relire : seule la relecture dit ce qui est fait. */
async function anGlocken(dinge, P, { tun, fertig }) {
  const wer = P.wer(), repo = await P.glocke();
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
const glockeZurueck = (geste, noch) => async (e, P) => {
  const repo = await P.glocke(), wer = P.wer(), ids = L(e && e.ids), nein = new Set();
  for (const id of ids) try { await repo[geste](wer, id, { grund: GRUND_ZURUECK }); } catch { nein.add(id); }
  //  relu ici aussi : une marque restée en place n'est pas « zurückgenommen »
  const nach = await repo.list(wer).catch(() => null); if (!Array.isArray(nach)) return { ok: false, text: "Gerade nicht gelesen. Schau bitte in der Glocke nach, ob es zurückgenommen ist." };
  for (const n of nach) if (ids.includes(txt(n.id)) && noch(n)) nein.add(txt(n.id));
  const blieb = [...nein];
  return blieb.length ? { ok: false, text: `${wieviel(blieb.length, "Meldung ließ", "Meldungen ließen")} sich nicht zurücknehmen.` } : { ok: true, text: "Zurückgenommen." };
};

const bestaetigen = (ursache, haupt, wort) => ({ id: `${ursache}_bestaetigen`, ursache, haupt, einzeln: true, gilt: mitGlocke,
  knopf: (n) => (n === 1 ? wort[0] : wort[1].replace("#", n)),
  wirkung: (n) => `${n === 1 ? "Die Meldung ist" : `${n} Meldungen sind`} danach bestätigt und verlassen deine Liste. An der Sache selbst ändert sich nichts.`,
  tun: async (dinge, P) => { const r = await anGlocken(dinge, P, { tun: (repo, wer, id) => repo.bestaetigen(wer, id), fertig: (x) => !!x.bestaetigt_am }); return { ...r, text: r.getan.length ? `${wieviel(r.getan.length, "Meldung", "Meldungen")} bestätigt` : "Nichts bestätigt", zurueck: r.ids.length ? { ids: r.ids } : null }; },
  zurueck: glockeZurueck("quittungZuruecknehmen", (x) => !!x.bestaetigt_am) });

/** Une Erinnerung par profil, qui nomme toutes ses lignes ; les mêmes lignes le même jour : la cloche la remplace au lieu d'en ajouter une. */
const erinnern = (ursache, haupt) => ({ id: `${ursache}_erinnern`, ursache, haupt, einzeln: true, gilt: (dinge, k) => dinge.some((d) => L(k && k.profileVon ? k.profileVon(d) : []).length),
  knopf: (n, dinge, k) => { const p = [...profile(dinge, k).keys()]; return p.length === 1 ? `${k.profilName(p[0])} jetzt erinnern` : `${p.length} Abteilungen jetzt erinnern`; },
  wirkung: (n, dinge, k) => `${[...profile(dinge, k)].map(([p, l]) => `${k.profilName(p)}: ${namen(l)}`).join(". ")}. Jede Abteilung bekommt eine Nachricht, die alles nennt.`,
  tun: async (dinge, P) => {
    const je = profile(dinge, P), repo = await P.glocke(), an = [], ids = [], fehler = new Map(), ok = new Set();
    for (const [p, l] of je) {
      const id = `zw-erinnerung:${ursache}:${p}:${P.heute()}:${kennung(l)}`;
      try {
        await repo.sende({ id, an: `dispo:${p}`, typ: "aufgabe_erinnerung", prioritaet: "wichtig", titel: `Erinnerung: ${l.length === 1 ? txt(l[0].name) : ursache === "ablauf" ? `${l.length} Abläufe sind über der Frist` : `${l.length} Punkte warten`}`,
          text: `${P.wer().name ? `${P.wer().name} erinnert dich` : "Erinnerung"}: ${namen(l, 6)}.`, ziel: { view: ursache === "ablauf" ? "todos" : "mein_zwilling" } });
        an.push(P.profilName(p)); ids.push(id); l.forEach((d) => ok.add(d.id));
      } catch (e) { l.forEach((d) => fehler.set(d.id, grundVon(e))); }
    }
    return { getan: dinge.filter((d) => ok.has(d.id)).map((d) => d.id), nicht: dinge.filter((d) => !ok.has(d.id)).map((d) => [d.id, fehler.get(d.id) || "Hier ist niemand genannt."]), text: an.length ? `${an.join(", ")} erinnert` : "Niemand erinnert", zurueck: ids.length ? { ids } : null };
  },
  zurueck: async (e, P) => { await (await P.glocke()).zurueckziehenAlle(L(e && e.ids)); return { ok: true, text: "Die Erinnerung ist zurückgezogen." }; } });

/** Une Aufgabe par profil, avec toutes ses lignes ; la règle « qui donne une Aufgabe » reste celle de la maison. */
const aufgabe = (ursache, haupt = false) => ({ id: `${ursache}_aufgabe`, ursache, haupt, einzeln: true, gilt: (dinge, k) => k.darfAufgabe() && profile(dinge, k).size > 0,
  knopf: (n, dinge, k) => { const p = [...profile(dinge, k).keys()]; return p.length === 1 ? `Aufgabe an ${k.profilName(p[0])}` : `Aufgabe an ${p.length} Abteilungen`; },
  wirkung: (n, dinge, k) => `${[...profile(dinge, k)].map(([p, l]) => `${k.profilName(p)}: ${namen(l)}`).join(". ")}. Frist: ${k.bisText()}.`,
  tun: async (dinge, P) => {
    const an = [], neu = [], ok = new Set(), fehler = new Map(), T = await P.aufgaben();
    for (const [p, l] of profile(dinge, P)) {
      const titel = (l.length === 1 ? `${txt(l[0].name)} klären` : `${l.length} Punkte klären: ${namen(l, 4)}`).slice(0, 160);
      try { const r = await T.aufgabeAnlegen({ an: p, titel, bis: P.bis(), profil: P.wer().drole, ruf: `zwilling:${ursache}:${p}:${P.heute()}:${kennung(l)}` }); if (!r || !r.ok) throw r; an.push(P.profilName(p)); neu.push(r.id); l.forEach((d) => ok.add(d.id)); }
      catch (e) { l.forEach((d) => fehler.set(d.id, grundVon(e))); }
    }
    return { getan: dinge.filter((d) => ok.has(d.id)).map((d) => d.id), nicht: dinge.filter((d) => !ok.has(d.id)).map((d) => [d.id, fehler.get(d.id) || "Hier ist niemand genannt."]), text: an.length ? `Aufgabe an ${an.join(", ")} gegeben` : "Keine Aufgabe angelegt", zurueck: neu.length ? { aufgaben: neu } : null };
  },
  zurueck: async (e, P) => { const T = await P.aufgaben(), nein = []; for (const id of L(e && e.aufgaben)) { let r; try { r = await T.aufgabeWeg({ profil: P.wer().drole, ergebnis: { id } }); } catch (x) { r = { ok: false, refus: { text: grundVon(x) } }; } if (!r || !r.ok) nein.push(grundVon(r)); } return nein.length ? { ok: false, text: nein[0] } : { ok: true, text: "Die Aufgabe ist wieder gelöscht." }; } });

/** « Schritt erledigt » : la porte de « Mein Zwilling » (ablaufGesten.weitergeben) ferme l'étape de qui la porte et donne la suivante. Une étape d'un autre : refusée par elle, avec sa raison. */
const schrittErledigen = { id: "ablauf_erledigen", ursache: "ablauf", haupt: true, einzeln: true, gilt: (dinge, k) => dinge.some((d) => schrittVon(d) && k.istMeins(d)),
  knopf: (n) => (n === 1 ? "Schritt erledigt, weitergeben" : `${n} Schritte erledigt, weitergeben`),
  wirkung: (n) => `${n === 1 ? "Der Schritt ist" : `${n} Schritte sind`} danach erledigt, und die nächste Abteilung bekommt ihren Schritt. Das lässt sich nicht zurücknehmen.`,
  tun: async (dinge, P) => {
    const G = await P.ablaeufe(), s = await G.liste().catch(() => null); if (!s || s.fehler || !Array.isArray(s.ketten)) return { getan: [], nicht: dinge.map((d) => [d.id, NICHT_GELESEN]), text: "Nichts geändert", zurueck: null };
    const getan = [], nicht = [], ich = P.wer();
    for (const d of dinge) {
      const w = schrittVon(d), k = w && s.ketten.find((x) => x && x.kette && txt(x.kette.id) === w.ketteId), z = k && L(k.lage).find((x) => x && Number(x.nr) === w.nr);
      if (!z) { nicht.push([d.id, "Diesen Schritt gibt es nicht mehr."]); continue; }
      const offen = z.teile && z.teile.length ? L(z.teile).filter((t) => t && !["erledigt", "geprueft", "storniert"].includes(t.stand) && txt(t.profil) === ich.drole).map((t) => t.aufgabe) : [z.aufgabe];
      const a = offen.find((x) => x && x.id); if (!a) { nicht.push([d.id, "Zu diesem Schritt steht bei dir keine Aufgabe offen."]); continue; }
      const r = await G.weitergeben({ aufgabeId: a.id, ich, heute: P.heute() }).catch((e) => ({ fehler: grundVon(e) }));
      if (r && r.erledigt) getan.push(d.id); else nicht.push([d.id, grundVon(r)]);
    }
    return { getan, nicht, text: getan.length ? `${wieviel(getan.length, "Schritt", "Schritte")} erledigt und weitergegeben` : "Nichts geändert", zurueck: null };
  } };

const gelesen = (ursache, haupt, eins, viele) => ({ id: `${ursache}_gelesen`, ursache, haupt, einzeln: true, gilt: mitGlocke, knopf: (n) => (n === 1 ? eins : viele.replace("#", n)),
  wirkung: (n) => `${n === 1 ? "Der Hinweis gilt" : `${n} Hinweise gelten`} danach als gelesen.`,
  tun: async (dinge, P) => { const r = await anGlocken(dinge, P, { tun: (repo, wer, id) => repo.markGelesen(wer, id), fertig: (x) => !!x.gelesen_am }); return { ...r, text: r.getan.length ? `${wieviel(r.getan.length, "Hinweis", "Hinweise")} gelesen` : "Nichts geändert", zurueck: r.ids.length ? { ids: r.ids } : null }; },
  zurueck: glockeZurueck("markUngelesen", (x) => !!x.gelesen_am) });

// ---- Die Nachrichten der Gruppe « Disposition » und « Alle » : ces lignes n'ont pas de cloche, leur porte est le chat (dispoteam/gruppe.js, chat/teamRechte.js).
/** « gruppe:neu » · « gruppe:erinnerung:<id> » · « gruppe:<id> » (mon message, pas lu par tous) · « dringend:<id> » (à tous ; « Deine … » = le mien). */
export function nachrichtVon(d) {
  const i = txt(d && d.id), m = /^gruppe:erinnerung:(.+)$/.exec(i); if (m) return { art: "erinnerung", id: m[1] };
  if (i === "gruppe:neu") return { art: "neu", id: "" };
  if (/^gruppe:.+/.test(i)) return { art: "mein", id: i.slice(7) };
  if (/^dringend:.+/.test(i)) return { art: /^Deine /.test(txt(d.name)) ? "mein_alle" : "alle", id: i.slice(9) };
  return null;
}
const istArt = (...a) => (d) => { const n = nachrichtVon(d); return !!n && a.includes(n.art); };
const AN_MICH = istArt("neu", "erinnerung", "alle"), OHNE_WEG = "Diese Nachricht erledigt sich, wenn die anderen sie lesen.";
/** Une ligne après l'autre ; `tun` rend une raison, ou rien quand la relecture le confirme. */
async function jeZeile(dinge, tun) { const getan = [], nicht = []; for (const d of dinge) { let g; try { g = await tun(d); } catch (e) { g = grundVon(e); } if (g) nicht.push([d.id, g]); else getan.push(d.id); } return { getan, nicht }; }
export const ANTWORT_TEXT = "Gelesen, ich kümmere mich darum.";
const gruppeGelesen = async (N) => { const l = await N.gruppeUngelesen(); if (!l) return NICHT_GELESEN; await N.gruppeGelesen(l); const nach = await N.gruppeUngelesen(); return nach && !l.some((i) => nach.includes(i)) ? null : ANTWORT_FEHLT; };
const nachrichtLesen = { id: "nachricht_lesen", ursache: "nachricht", haupt: true, einzeln: true, gilt: (dinge) => dinge.some(AN_MICH),
  knopf: (n, dinge) => (n > 1 ? `Alle ${n} gelesen, erledigt` : istArt("erinnerung")(dinge[0]) ? "Erledigt" : "Gelesen"),
  wirkung: () => "Die anderen sehen danach, dass du es gelesen hast. Eine Erinnerung gilt als erledigt. Das lässt sich nicht zurücknehmen.",
  tun: async (dinge, P) => { const N = await P.nachrichten(), r = await jeZeile(dinge, (d) => { const n = nachrichtVon(d); return !n || !AN_MICH(d) ? OHNE_WEG : n.art === "neu" ? gruppeGelesen(N) : n.art === "erinnerung" ? N.erledigt(n.id) : N.alleGelesen(n.id); }); return { ...r, text: r.getan.length ? `${wieviel(r.getan.length, "Nachricht", "Nachrichten")} gelesen` : "Nichts geändert", zurueck: null }; } };
/** Répondre sur place, d'un appui : une phrase fixe, dite sur le bouton, dans la même conversation. */
const nachrichtAntworten = { id: "nachricht_antworten", ursache: "nachricht", haupt: false, einzeln: true, gilt: (dinge) => dinge.some(istArt("neu")),
  knopf: () => `Antworten: „${ANTWORT_TEXT}“`, wirkung: () => "Diese Antwort steht danach in der Gruppe der Disposition, und die Nachrichten gelten als gelesen.",
  tun: async (dinge, P) => { const N = await P.nachrichten(); let id = null; const r = await jeZeile(dinge, async (d) => { if (!istArt("neu")(d)) return "Hier gibt es keine Antwort in der Gruppe."; id = await N.senden(ANTWORT_TEXT); await gruppeGelesen(N); return id ? null : ANTWORT_FEHLT; }); return { ...r, text: id ? "In der Gruppe geantwortet" : "Nicht gesendet", zurueck: id ? { nachricht: id } : null }; },
  zurueck: async (e, P) => { await (await P.nachrichten()).zurueckziehen(e.nachricht); return { ok: true, text: "Die Antwort ist zurückgezogen." }; } };
/** Mon message que tous n'ont pas lu : une cloche par profil concerné, jamais un nom ni le texte dedans. */
const nachrichtNochmal = { id: "nachricht_nochmal", ursache: "nachricht", haupt: false, einzeln: true, gilt: (dinge) => dinge.some(istArt("mein")), knopf: () => "Wer nicht gelesen hat, jetzt erinnern", wirkung: () => "Jede Abteilung, in der jemand deine Nachricht noch nicht gelesen hat, bekommt eine Erinnerung.",
  tun: async (dinge, P) => { const N = await P.nachrichten(), repo = await P.glocke(), je = new Map(), an = [], r = await jeZeile(dinge, async (d) => { const n = nachrichtVon(d); if (!n || n.art !== "mein") return OHNE_WEG; const p = await N.nichtGelesenVon(n.id); if (!p) return NICHT_GELESEN; if (!p.length) return "Inzwischen haben es alle gelesen."; for (const x of p) je.set(x, [...(je.get(x) || []), d]); });
    const ids = []; for (const [p, l] of je) { const id = `zw-erinnerung:nachricht:${p}:${P.heute()}:${kennung(l)}`; try { await repo.sende({ id, an: `dispo:${p}`, typ: "aufgabe_erinnerung", prioritaet: "wichtig", titel: "Bitte lies die Gruppe der Disposition", text: `${P.wer().name || "Jemand aus dem Büro"} wartet darauf, dass du ${l.length === 1 ? "eine Nachricht" : `${l.length} Nachrichten`} liest.`, ziel: { view: "showroom" } }); ids.push(id); an.push(P.profilName(p)); } catch (e) { for (const d of l) { r.getan = r.getan.filter((x) => x !== d.id); if (!r.nicht.some(([x]) => x === d.id)) r.nicht.push([d.id, grundVon(e)]); } } }
    return { ...r, text: an.length ? `${an.join(", ")} erinnert` : "Niemand erinnert", zurueck: ids.length ? { ids } : null }; },
  zurueck: async (e, P) => { await (await P.glocke()).zurueckziehenAlle(L(e && e.ids)); return { ok: true, text: "Die Erinnerung ist zurückgezogen." }; } };

/** Personne n'est nommé, ou une personne sans profil : la fenêtre garde un bouton. L'Aufgabe va à celui qui regarde, avec la même Frist. */
const selbst = (ursache) => { const a = aufgabe(ursache), ich = (P) => ({ ...P, profileVon: () => [P.wer().drole] }); return { ...a, id: `${ursache}_selbst`, gilt: (dinge, k) => !!k.wer().drole && !profile(dinge, k).size,
  knopf: () => "Als Aufgabe für mich merken", wirkung: (n, dinge, k) => `Du bekommst eine Aufgabe, die alles nennt: ${namen(dinge)}. Frist: ${k.bisText()}.`,
  tun: async (dinge, P) => { const r = await a.tun(dinge, ich(P)); return { ...r, text: r.getan.length ? "Steht bei deinen Aufgaben" : r.text }; } }; };

const JA = ["Bestätigen", "Alle # bestätigen"];
export const LOESUNGEN = Object.freeze([
  schrittErledigen, erinnern("ablauf", false), aufgabe("ablauf"),
  bestaetigen("spaet", true, ["Erledigt, bestätigen", "Alle # erledigt, bestätigen"]), erinnern("spaet", false), aufgabe("spaet"),
  bestaetigen("offen", true, JA), erinnern("offen", false), aufgabe("offen"),
  bestaetigen("alt", true, JA), aufgabe("alt"),
  nachrichtLesen, { ...bestaetigen("nachricht", true, JA) }, nachrichtNochmal, nachrichtAntworten, erinnern("nachricht", false), aufgabe("nachricht"),
  aufgabe("anders", true), erinnern("anders", false), bestaetigen("anders", false, JA),
  gelesen("kenntnis", true, "Zur Kenntnis genommen", "Alle # zur Kenntnis genommen"), aufgabe("kenntnis"),
  ...["ablauf", "spaet", "offen", "alt", "nachricht", "anders", "kenntnis"].map(selbst),
]);
/** Les boutons d'une fenêtre : ce qui s'applique à CES lignes et à CE profil ; un seul est le principal (le premier qui s'applique, quand celui prévu ne peut pas). */
export function loesungenFuer(ursache, dinge, P) {
  const l = LOESUNGEN.filter((x) => x.ursache === ursache && dinge.length && (!x.gilt || x.gilt(dinge, P))), h = l.find((x) => x.haupt) || l[0];
  return l.map((x) => ({ ...x, haupt: x === h })).sort((a, b) => Number(b.haupt) - Number(a.haupt));
}
/** Une chose réglée ailleurs emporte ses Meldungen, chez tout le monde (la porte de glocke-erledigt : rien n'est effacé, tout est retiré). À appeler après un `getan` d'un autre domaine. */
export async function meldungenSchliessen(dinge, P) {
  const ids = einmal(L(dinge).flatMap(glockenIds)); if (!ids.length) return { entfernt: 0, ids };
  return { ids, entfernt: Number(((await (await P.glocke()).zurueckziehenAlle(ids)) || {}).entfernt) || 0 };
}

/** Le nom que la page donne au responsable → le profil. Les mots de la maison (DROLE_LABEL) et ceux de la page (domaenen/signale.js, PROFIL_WORT). */
const SEITE_WORT = Object.freeze({ geschäftsführung: "chefin", administration: "master", administrator: "master", teamleitung: "teamleiter", einsatzleitung: "einsatzleiter", disposition: "einsatzleiter", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft", "statistik und rechnung": "statistiker", statistik: "statistiker", statistiker: "statistiker",
  projektleitung: "projektmanager", projektmanager: "projektmanager", kraftstoff: "kraftstoff", fuhrpark: "fuhrpark", verwaltung: "verwaltung", material: "material", materialwirtschaft: "material", leistungsnachweise: "lnb", "ln-management": "lnb", qualitätsmanagement: "qm", qm: "qm" });
export const profilVon = (wort) => SEITE_WORT[txt(wort).toLowerCase()] || null;

/** Les portes de la maison. `wer` : { art: "dispo", drole, name, kontoId, email, dispoProfiles? } de la session ; `name(profil)` : son nom. */
export function meldungenPorten({ wer, heute, bis, bisText, profilName, darfAufgabe }) {
  const eigen = () => wer().drole;
  return Object.freeze({ wer, heute, bis, bisText, profilName, darfAufgabe,
    profileVon: (d) => { const p = einmal([txt(d && d.profil), ...txt(d && d.dran).split(/, | und /).map(profilVon)].filter(Boolean)); return p.filter((x) => x !== "lohn"); },
    istMeins: (d) => txt(d && d.profil) === eigen() || txt(d && d.dran).split(/, | und /).some((x) => x === "Du" || profilVon(x) === eigen()),
    glocke: async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository,
    //  la même Aufgabe que « Weise der Verwaltung eine Aufgabe zu » (assistent/handelnBuero.js), par la même porte des Aufgaben ; sans la clé de Wily
    aufgaben: async () => {
      const repo = (await import("../../../modules/koordination/repository.js")).koordinationRepository;
      return {
        aufgabeAnlegen: async ({ an, titel, bis: frist, profil, ruf }) => ({ ok: true, id: (await repo.todoSpeichern({ titel, besitzerRolle: an, deadline: frist, prioritaet: "wichtig", quelle: "zugewiesen", zugewiesenVon: profil, gesetztVon: profil, clientRequestId: ruf })).id }),
        aufgabeWeg: async ({ profil, ergebnis }) => {
          const u = await repo.uebersicht({ drole: profil }); if (u.leseFehler) return { ok: false, text: NICHT_GELESEN };
          const t = u.todos.find((x) => x.id === ergebnis.id); if (!t) return { ok: true };
          if (!["offen", "zugewiesen"].includes(t.status)) return { ok: false, text: "Diese Aufgabe wird schon bearbeitet. Sprich bitte mit der Abteilung." };
          await repo.todoLoeschen(t.id, GRUND_ZURUECK, { rolle: profil }); return { ok: true };
        },
      };
    },
    nachrichten: async () => {
      const [{ dispoGruppeRepository: G }, { kommServer }, { teamServer }, { gruppeAnkuendigen, gruppeLaden }] = await Promise.all([import("../../../modules/dispoteam/gruppe.js"), import("../../../modules/dispoteam/kommServer.js"), import("../../../modules/chat/teamRechte.js"), import("../../../modules/dispoteam/gruppeSpeicher.js")]);
      const w = wer(), ich = { id: w.kontoId || undefined, email: w.email }, mein = new Set([w.kontoId, w.email].map((x) => txt(x).toLowerCase()).filter(Boolean)), hat = (karte, m) => !!(karte && (karte[m.id] || karte[m.email])), von = (n, m) => !!n.fromId && (n.fromId === m.id || n.fromId === m.email), selber = (m) => mein.has(txt(m.id).toLowerCase()) || mein.has(txt(m.email).toLowerCase());
      const lies = () => G.lesen(ich, w.dispoProfiles), neu = () => { gruppeAnkuendigen(); Promise.resolve(gruppeLaden()).catch(() => {}); };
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
    },
    ablaeufe: async () => (await import("../../../modules/tagesbericht/ablaufRepository.js")).ablaufGesten });
}
