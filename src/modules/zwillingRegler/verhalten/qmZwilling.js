// ============================================================
//  Z1 · F5b (13.12.2026) — QUALITÄT & KOORDINATION (concept ch. 6, groupe « qm »). Clé zwilling:modul_verhalten_1213.
//  Logique PURE, aucune écriture, aucune lecture : chaque fonction reçoit ce que l'écran a DÉJÀ lu.
//
//   · abweichungen  — « Die Wirksamkeit einer Maßnahme wird gemessen: ist die Abweichung wiedergekommen? »
//                     Une NK dont une mesure vivante est déclarée faite (gemeldetAm) : une NK PLUS RÉCENTE au même objet
//                     (ziel art+id, sinon sa bezeichnung) avec le même titre (casse et espaces ignorés) = « wiedergekommen » ;
//                     une autre NK au même objet après la mesure = « am Objekt erneut » (à regarder, pas un verdict) ;
//                     une NK sans objet ne se mesure pas (« nicht gemessen »).
//   · auditmappe    — « Eine Nichtkonformität ist mit ihrer Ursache in der Kette verbunden. » Les NK des chantiers de
//                     la Mappe (ziel.id = A-Nummer ou nom du chantier), chacune avec sa Ursache (les Warum du dossier)
//                     et le maillon « Abweichungen » de la Nachweiskette de son chantier.
//   · qmcockpit / ueberwachung — « Kontrollen dorthin, wo das Risiko am höchsten ist. » Les chantiers rangés par ce qui
//                     y est MESURÉ, dans un ordre fixe et dit : NK « hoch » ouvertes, Abweichungen wiedergekommen,
//                     faits rouges de la file, NK ouvertes, faits orange. Aucun poids inventé.
//   · koord         — « Aufgaben entstehen aus einer Abweichung und schließen sich zur Abnahme vor, wenn sie verschwunden
//                     ist. » La file (faits mesurés) contre les tâches : fait sans tâche → « Aufgabe anlegen? » ;
//                     tâche ouverte dont le fait a disparu ET dont la source a répondu (entscheidungAbgleich =
//                     erledigt) → « zur Abnahme vorgeschlagen ». Source muette → « nicht gemessen ». Rien n'est écrit.
//   · todosall      — « Aufgaben entstehen aus einer Abweichung, hängen an ihrem Objekt und werden nach Wirkung
//                     gereiht. » Les tâches ouvertes rangées par l'effet de leur fait (nachEffekt, la file du Zwilling),
//                     puis les autres par Frist ; une tâche sans Baustelle ni Schicht est dite « ohne Objekt ».
// ============================================================
import { nkStatus, nkSichtbareMassnahmen, NK_SCHWERE_WORT } from "../../../lib/audit/nichtkonformitaeten.js";
import { ENTSCHEIDUNG_REF_TABELLE, ABSCHLUSS, aufgabeZurEntscheidung } from "../../../lib/entscheidungen.js";
import { nachEffekt } from "../etape5/gesten.js";

const txt = (v) => String(v == null ? "" : v).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(t)); return m ? `${m[3]}.${m[2]}.` : ""; };
const norm = (s) => txt(s).toLowerCase().replace(/\s+/g, " ");
const plural = (n, a, b) => (n === 1 ? a : b);

/** L'objet d'une NK (clé stable) ; "" : sans objet, rien à comparer. */
export function nkObjekt(n) {
  const z = (n && n.ziel) || {};
  if (txt(z.art) && txt(z.id)) return `${txt(z.art)}:${norm(z.id)}`;
  if (txt(z.bezeichnung)) return `b:${norm(z.bezeichnung)}`;
  return "";
}
const nkName = (n) => txt(n && n.ziel && (n.ziel.bezeichnung || n.ziel.id)) || "Ohne Objekt";
const offenNk = (n) => !["geschlossen", "wirksamkeit_geprueft"].includes(nkStatus(n));

/** La date de la dernière mesure vivante déclarée faite, ou "" (aucune). */
export function massnahmeGemeldetAm(n) {
  return nkSichtbareMassnahmen(n).map((m) => txt(m.gemeldetAm)).filter(Boolean).sort().pop() || "";
}

/** ① Les retours : pour chaque NK dont une mesure est déclarée faite, les NK plus récentes au même objet. */
export function wiederkehr(nks = []) {
  const alle = liste(nks).filter((n) => n && txt(n.id));
  const aus = [];
  for (const n of alle) {
    const am = massnahmeGemeldetAm(n);
    if (!am) continue;
    const obj = nkObjekt(n);
    if (!obj) { aus.push({ n, am, art: "ungemessen", spaeter: [] }); continue; }
    const spaeter = alle.filter((x) => x.id !== n.id && nkObjekt(x) === obj && txt(x.erfasstAm) > am);
    const gleich = spaeter.filter((x) => norm(x.titel) && norm(x.titel) === norm(n.titel));
    aus.push({ n, am, art: gleich.length ? "wieder" : spaeter.length ? "erneut" : "ruhig", spaeter: gleich.length ? gleich : spaeter });
  }
  return aus;
}

/** Bewertet, aber niemand ist zuständig und kein Tag steht fest : keine geltende Maßnahme. Auch nach einer Maßnahme, die nicht gewirkt hat, solange keine neue da ist (Z3 25.12.). Das Schwerste zuerst, dann das Älteste. */
const STUFE = { hoch: 0, mittel: 1, gering: 2, niedrig: 2 };
export function ohneMassnahme(nks = []) {
  const schwere = (n) => txt(n.bewertung && n.bewertung.schwere), da = (n) => (nkStatus(n) === "bewertet" ? "keine" : nkStatus(n) === "wirksamkeit_fehlgeschlagen" && !nkSichtbareMassnahmen(n).some((m) => !txt(m.gemeldetAm)) ? "neue" : "");
  return liste(nks).filter((n) => n && txt(n.id) && da(n)).map((n) => ({ n, art: da(n), schwere: schwere(n) }))
    .sort((p, q) => ((STUFE[p.schwere] ?? 1) - (STUFE[q.schwere] ?? 1)) || txt(p.n.erfasstAm).localeCompare(txt(q.n.erfasstAm)));
}

/** abweichungen — la Wirksamkeit mesurée par le retour de l'écart. `nks` : null = registre non lu. */
export function wirksamkeitBefund({ nks = null, offene = false, massnahme = null } = {}) {   // offene (Z3 25.12, josan:zwilling_eins_1223) : auch die Fälle ohne Maßnahme ; massnahme(id) : nur mit dem Recht
  if (!Array.isArray(nks)) return { titel: "Register nicht gelesen", ruhig: true, ruhigText: "Wirksamkeit nicht gemessen — das Register hat noch nicht geantwortet" };
  const w = wiederkehr(nks);
  const wieder = w.filter((x) => x.art === "wieder");
  const erneut = w.filter((x) => x.art === "erneut");
  const ruhig = w.filter((x) => x.art === "ruhig");
  const ungemessen = w.filter((x) => x.art === "ungemessen");
  const ohne = offene ? ohneMassnahme(nks) : [];
  const zeilen = [
    ...ohne.map(({ n, art, schwere }) => ({ key: `${n.id}|o`, tag: kurz(n.erfasstAm), klein: n.id, wer: nkName(n), was: n.titel || "",
      grund: art === "neue" ? "Die Maßnahme hat nicht gewirkt, eine neue fehlt" : `Bewertet${schwere ? ` (${NK_SCHWERE_WORT[schwere] || schwere})` : ""}, aber noch keine Maßnahme`,
      warum: ["Ohne Maßnahme ist niemand zuständig und kein Tag steht fest.", `Erfasst am ${kurz(n.erfasstAm)}.`], ton: schwere === "hoch" ? "rot" : "orange", rang: -1,
      ...(massnahme ? { knoepfe: { zeile: true, liste: [{ text: "Maßnahme festlegen", title: "Was, wer und bis wann eintragen", anker: "zwilling.massnahme-festlegen", los: () => massnahme(n.id) }] } } : {}) })),
    ...wieder.map(({ n, am, spaeter }) => {
      const neu = spaeter[spaeter.length - 1];
      const bestaetigt = !!(n.wirksamkeit && n.wirksamkeit.wirksam === true);
      return { key: `${n.id}|w`, tag: kurz(neu.erfasstAm), klein: neu.id, wer: nkName(n), was: n.titel || "",
        grund: bestaetigt ? "Wirksamkeit bestätigt — die Abweichung ist trotzdem wiedergekommen" : "Die Abweichung ist nach der Maßnahme wiedergekommen",
        warum: [`Maßnahme gemeldet am ${kurz(am)} (${n.id}).`, ...spaeter.map((x) => `Wieder erfasst am ${kurz(x.erfasstAm)}: ${x.id}`), "Gleiches Objekt, gleicher Titel."], ton: "rot", rang: bestaetigt ? 0 : 1 };
    }),
    ...erneut.map(({ n, am, spaeter }) => ({ key: `${n.id}|e`, tag: kurz(spaeter[0].erfasstAm), klein: spaeter[0].id, wer: nkName(n), was: n.titel || "",
      grund: "Nach der Maßnahme eine andere Abweichung am selben Objekt — prüfen, ob sie zusammenhängen",
      warum: [`Maßnahme gemeldet am ${kurz(am)} (${n.id}).`, ...spaeter.map((x) => `${kurz(x.erfasstAm)}: ${x.titel || x.id}`)], ton: "orange", rang: 2 })),
    ...ungemessen.map(({ n }) => ({ key: `${n.id}|u`, tag: kurz(massnahmeGemeldetAm(n)), klein: n.id, wer: "Ohne Objekt", was: n.titel || "", grund: "Nicht gemessen — die Abweichung nennt kein Objekt", ton: "info", rang: 3 })),
  ].sort((a, b) => a.rang - b.rang);
  const titel = ohne.length ? `${ohne.length} ${plural(ohne.length, "Abweichung", "Abweichungen")} ohne Maßnahme` : wieder.length ? `${wieder.length} ${plural(wieder.length, "Abweichung ist", "Abweichungen sind")} nach der Maßnahme wiedergekommen`
    : erneut.length ? `${erneut.length} ${plural(erneut.length, "Objekt hat", "Objekte haben")} nach der Maßnahme eine neue Abweichung`
      : "Keine Abweichung ist nach ihrer Maßnahme wiedergekommen";
  return {
    titel,
    sub: ohne.length ? "Ohne Maßnahme ist niemand zuständig und kein Tag steht fest." : "Gemessen am Register: nach jeder gemeldeten Maßnahme wird geprüft, ob am selben Objekt dieselbe Abweichung wieder erfasst wurde.",
    zahlen: [
      ...(offene ? [{ n: ohne.length, text: "ohne Maßnahme", ton: ohne.some((x) => x.schwere === "hoch") ? "rot" : ohne.length ? "orange" : "ok" }] : []),
      { n: wieder.length, text: "wieder da", ton: wieder.length ? "rot" : "ok" },
      { n: erneut.length, text: "neu am Objekt", ton: erneut.length ? "orange" : "ok" },
      { n: ruhig.length, text: "ohne Wiederkehr", ton: "ok" },
    ],
    zeilen,
    ruhig: !zeilen.length,
    ruhigText: w.length ? `${ruhig.length} ${plural(ruhig.length, "Maßnahme", "Maßnahmen")} gemeldet, keine Abweichung wiedergekommen` : "Noch keine gemeldete Maßnahme — Wirksamkeit noch nicht messbar",
    listeLabel: "Wirksamkeit der Maßnahmen",
  };
}

/** auditmappe — chaque NK du chantier, liée à sa Ursache et au maillon « Abweichungen » de la Nachweiskette. */
export function mappeUrsacheBefund({ ketten = [], nks = null } = {}) {
  if (!Array.isArray(nks)) return { titel: "Register nicht gelesen", ruhig: true, ruhigText: "Abweichungen der Mappe nicht gemessen — das Register hat noch nicht geantwortet" };
  const kk = liste(ketten).filter(Boolean);
  if (!kk.length) return { titel: "Kein Umfang", ruhig: true, ruhigText: "Noch kein Umfang — keine Abweichung zu verbinden" };
  const zeilen = [];
  let ohne = 0, halb = 0, mit = 0;
  for (const k of kk) {
    const namen = new Set([k.aNummer, k.baustelle].map(norm).filter(Boolean));
    const glied = liste(k.glieder).find((g) => g && g.code === "abweichungen");
    const gliedWort = glied ? (glied.kurz || (glied.stand === "vorhanden" ? "vorhanden" : glied.stand === "fehlt" ? "fehlt" : "nicht gemessen")) : "nicht gemessen";
    for (const n of liste(nks)) {
      if (!n || !n.ziel || n.ziel.art !== "baustelle" || !namen.has(norm(n.ziel.id))) continue;
      const u = n.ursache || null;
      const warum = liste(u && u.warum).map(txt).filter(Boolean);
      const ursache = txt(u && u.ergebnis) || warum[warum.length - 1] || "";
      const art = !u ? "ohne" : warum.length < 5 ? "halb" : "mit";
      if (art === "ohne") ohne++; else if (art === "halb") halb++; else mit++;
      const offen = offenNk(n);
      zeilen.push({
        key: `${k.aNummer}|${n.id}`, tag: kurz(n.erfasstAm), klein: n.id, wer: k.baustelle || k.aNummer || "Baustelle", was: n.titel || "",
        grund: art === "ohne" ? "Ohne Ursache — die Abweichung hängt an keinem Glied der Kette" : art === "halb" ? `Ursache unvollständig (${warum.length} von 5 Warum): ${ursache}` : `Ursache: ${ursache}`,
        warum: [...warum.map((x, i) => `${i + 1}. Warum: ${x}`), `Glied „Abweichungen“ dieser Baustelle: ${gliedWort}.`, `Stand: ${offen ? "offen" : "abgeschlossen"}.`],
        ton: art === "ohne" ? (offen ? "rot" : "orange") : art === "halb" ? "orange" : "ok", rang: art === "ohne" ? 0 : art === "halb" ? 1 : 2,
      });
    }
  }
  zeilen.sort((a, b) => a.rang - b.rang);
  return {
    titel: ohne ? `${ohne} ${plural(ohne, "Abweichung", "Abweichungen")} der Mappe ohne Ursache` : halb ? `${halb} ${plural(halb, "Ursache", "Ursachen")} unvollständig` : zeilen.length ? "Jede Abweichung der Mappe trägt ihre Ursache" : "Keine Abweichung in den Baustellen der Mappe",
    sub: "Jede Abweichung der Baustellen dieser Mappe mit ihrer Ursache (die fünf Warum des Registers) und dem Glied „Abweichungen“ ihrer Nachweiskette.",
    zahlen: [
      { n: ohne, text: "ohne Ursache", ton: ohne ? "rot" : "ok" },
      { n: halb, text: "Ursache halb", ton: halb ? "orange" : "ok" },
      { n: mit, text: "mit Ursache", ton: "ok" },
    ],
    zeilen,
    ruhig: !ohne && !halb,
    ruhigText: zeilen.length ? `Jede der ${zeilen.length} Abweichungen der Mappe trägt ihre vollständige Ursache` : "Keine Abweichung in den Baustellen dieser Mappe erfasst",
    listeLabel: "Abweichungen und ihre Ursache",
  };
}

/** qmcockpit / ueberwachung — les chantiers rangés par le risque MESURÉ, dans un ordre fixe. */
export function kontrollRisikoBefund({ faelle = null, nks = null, oeffnen = null, kontrolle = null } = {}) {   // kontrolle (Z3 25.12) : { los(name), sagt: { name, text } }, seulement pour qui a le droit de préparer le Bogen
  const gemessenF = Array.isArray(faelle), gemessenN = Array.isArray(nks);
  if (!gemessenF && !gemessenN) return { titel: "Nicht gemessen", ruhig: true, ruhigText: "Risiko nicht gemessen — weder die Abweichungen noch die Fakten haben geantwortet" };
  const b = new Map();
  const zu = (name) => { const k = norm(name); if (!k) return null; if (!b.has(k)) b.set(k, { name: txt(name), hoch: 0, wieder: 0, rot: 0, offen: 0, orange: 0, warum: [] }); return b.get(k); };
  if (gemessenN) {
    for (const n of nks) {
      if (!n || !n.ziel || n.ziel.art !== "baustelle" || !offenNk(n)) continue;
      const x = zu(n.ziel.bezeichnung || n.ziel.id); if (!x) continue;
      x.offen++;
      const s = n.bewertung && n.bewertung.schwere;
      if (s === "hoch") x.hoch++;
      x.warum.push(`Abweichung offen${s ? ` (${NK_SCHWERE_WORT[s] || s})` : ""}: ${n.titel || n.id}`);
    }
    for (const w of wiederkehr(nks)) {
      if (w.art !== "wieder" || !w.n.ziel || w.n.ziel.art !== "baustelle") continue;
      const x = zu(w.n.ziel.bezeichnung || w.n.ziel.id); if (!x) continue;
      x.wieder++; x.warum.push(`Nach der Maßnahme wiedergekommen: ${w.n.titel || w.n.id}`);
    }
  }
  if (gemessenF) {
    for (const e of faelle) {
      if (!e || e.nichtGemessen || !e.baustelle) continue;
      if (e.schwere !== "rot" && e.schwere !== "orange") continue;
      const x = zu(e.baustelle); if (!x) continue;
      if (e.schwere === "rot") x.rot++; else x.orange++;
      x.warum.push(`${e.schwere === "rot" ? "Rot" : "Orange"}: ${e.text}`);
    }
  }
  const reihe = [...b.values()].filter((x) => x.hoch + x.wieder + x.rot + x.offen + x.orange > 0)
    .sort((p, q) => (q.hoch - p.hoch) || (q.wieder - p.wieder) || (q.rot - p.rot) || (q.offen - p.offen) || (q.orange - p.orange) || p.name.localeCompare(q.name));
  const zeilen = reihe.map((x, i) => {
    const teile = [x.hoch && `${x.hoch} hoch`, x.wieder && `${x.wieder} wiedergekommen`, x.rot && `${x.rot} rot`, x.offen && `${x.offen} offen`, x.orange && `${x.orange} orange`].filter(Boolean);
    return { key: x.name, tag: `${i + 1}.`, klein: i === 0 ? "zuerst" : "", wer: x.name, was: "",
      grund: `${i === 0 ? "Hier zuerst kontrollieren" : "Kontrolle danach"} — ${teile.join(" · ")}`,
      warum: [...x.warum.slice(0, 8), "Reihenfolge: Abweichungen „hoch“, dann wiedergekommen, dann rote Fakten, offene Abweichungen, orange Fakten."],
      ...(kontrolle ? { knoepfe: { zeile: true, liste: [{ text: "Kontrolle vorbereiten", title: `Den Kontrollbogen für ${x.name} öffnen`, anker: "zwilling.kontrolle-vorbereiten", los: () => kontrolle.los(x.name) }], nach: kontrolle.sagt && kontrolle.sagt.name === x.name ? kontrolle.sagt.text : "" } } : {}),
      ton: x.hoch || x.wieder || x.rot ? "rot" : "orange" };
  });
  const sum = (k) => reihe.reduce((a, x) => a + x[k], 0);
  return {
    titel: reihe.length ? `Zuerst kontrollieren: ${reihe[0].name}` : "Keine Baustelle mit gemessenem Risiko",
    sub: `Baustellen nach dem gemessenen Risiko: offene Abweichungen aus dem Register${gemessenN ? "" : " (nicht gemessen)"} und Fakten der Entscheidungsliste${gemessenF ? "" : " (nicht gemessen)"}.`,
    zahlen: [
      { n: reihe.length, text: "Baustellen mit Risiko", ton: reihe.length ? "orange" : "ok" },
      gemessenN ? { n: sum("hoch") + sum("wieder"), text: "hoch oder wieder", ton: sum("hoch") + sum("wieder") ? "rot" : "ok" } : { n: "–", text: "Register nicht gemessen", ton: "info" },
      { n: sum("rot"), text: "rote Fakten", ton: sum("rot") ? "rot" : "ok" },
    ],
    zeilen,
    ruhig: !reihe.length,
    ruhigText: "Keine Baustelle mit offener Abweichung oder rotem Fakt — keine Kontrolle drängt",
    listeLabel: "Kontrollen nach Risiko",
    aktion: reihe[0] && typeof oeffnen === "function" ? { text: "Abweichungen öffnen", anker: "zwilling.qm-risiko-oeffnen", los: () => oeffnen(reihe[0].name) } : null,
  };
}

const ZU = new Set(["erledigt", "geprueft", "storniert", "verworfen"]);
const offenT = (t) => t && !ZU.has(txt(t.status) || "offen");

/** La pastille « Cockpit » compte ce qui est rangé dans la Lage ; cette liste, tous les écrans du profil. Les deux parts se disent, sinon 59 et 67 semblent se contredire (24.12.). */
const woListe = (l) => { const lage = l.filter((e) => e.ziel === "lage").length, rest = l.length - lage; return lage && rest ? `${lage} davon in der Lage, ${rest} in anderen Bereichen. ` : ""; };

/** koord — Abweichung → Aufgabe ; Abweichung verschwunden → Abnahme vorgeschlagen. `abgleich` : entscheidungAbgleich(ids, welt). */
export function koordAufgabenBefund({ faelle = null, todos = null, abgleich = null, jetzt = undefined } = {}) {
  if (!Array.isArray(todos)) return { titel: "Aufgaben nicht gelesen", ruhig: true, ruhigText: "Aufgaben nicht gemessen — die Koordination hat noch nicht geantwortet" };
  const ab = abgleich && typeof abgleich === "object" ? abgleich : {};
  const verbunden = todos.filter((t) => offenT(t) && txt(t.refTabelle) === ENTSCHEIDUNG_REF_TABELLE && txt(t.refId));
  const weg = verbunden.filter((t) => ab[txt(t.refId)] === ABSCHLUSS.ERLEDIGT);
  const stumm = verbunden.filter((t) => ab[txt(t.refId)] === ABSCHLUSS.UNKLAR);
  const ohne = Array.isArray(faelle) ? nachEffekt(faelle.filter((e) => e && !e.nichtGemessen && txt(e.id) && !aufgabeZurEntscheidung(todos, e.id)), jetzt) : [];
  const zeilen = [
    ...weg.map((t) => ({ key: `${t.id}|ab`, tag: kurz(t.deadline), klein: t.besitzerName || t.besitzerRolle || "", wer: t.titel || "Aufgabe", was: t.baustelle || "",
      grund: "Abweichung verschwunden — Aufgabe zur Abnahme vorgeschlagen", warum: ["Der Fakt, aus dem die Aufgabe entstand, ist nicht mehr in der Liste.", "Seine Quelle hat in diesem Durchlauf geantwortet.", "Abgenommen wird wie gewohnt in der Aufgabe."], ton: "orange", rang: 0 })),
    ...ohne.slice(0, 12).map((e) => ({ key: `${e.id}|neu`, tag: kurz(e.frist), klein: e.schwere === "rot" ? "rot" : "", wer: e.text, was: e.baustelle || "",
      grund: "Abweichung ohne Aufgabe — Aufgabe anlegen?", warum: [e.ursache, "Angelegt wird über den Fakt in der Entscheidungsliste (eine Abweichung, eine Aufgabe)."].filter(Boolean), ton: e.schwere === "rot" ? "rot" : "info", rang: e.schwere === "rot" ? 1 : 2 })),
    ...stumm.map((t) => ({ key: `${t.id}|st`, tag: kurz(t.deadline), klein: "", wer: t.titel || "Aufgabe", was: t.baustelle || "", grund: "Nicht gemessen — die Quelle des Fakts hat nicht geantwortet", ton: "info", rang: 3 })),
  ].sort((a, b) => a.rang - b.rang);
  return {
    titel: weg.length ? `${weg.length} ${plural(weg.length, "Aufgabe", "Aufgaben")} zur Abnahme: die Abweichung ist verschwunden` : ohne.length ? `${ohne.length} ${plural(ohne.length, "Abweichung", "Abweichungen")} ohne Aufgabe` : "Jede Abweichung hat ihre Aufgabe",
    sub: `${woListe(ohne)}Aufgaben gegen die Entscheidungsliste: verschwindet der Fakt und hat seine Quelle geantwortet, wird die Aufgabe zur Abnahme vorgeschlagen. Nur Vorschläge — nichts wird geschlossen.`,
    zahlen: [
      { n: weg.length, text: "zur Abnahme", ton: weg.length ? "orange" : "ok" },
      { n: ohne.length, text: "ohne Aufgabe", ton: ohne.some((e) => e.schwere === "rot") ? "rot" : ohne.length ? "orange" : "ok" },
      { n: verbunden.length - weg.length - stumm.length, text: "Abweichung noch da", ton: "info" },
    ],
    zeilen,
    ruhig: !weg.length && !ohne.length,
    ruhigText: Array.isArray(faelle) ? "Jede Abweichung hat ihre Aufgabe, keine Aufgabe wartet auf die Abnahme" : "Keine Aufgabe wartet auf die Abnahme — Abweichungen ohne Aufgabe nicht gemessen",
    listeLabel: "Aufgaben aus Abweichungen",
  };
}

/** todosall — Aufgaben nach Wirkung gereiht, an ihrem Objekt. */
export function aufgabenReiheBefund({ faelle = null, todos = null, jetzt = undefined } = {}) {
  if (!Array.isArray(todos)) return { titel: "Aufgaben nicht gelesen", ruhig: true, ruhigText: "Aufgaben nicht gemessen — die Koordination hat noch nicht geantwortet" };
  const offen = todos.filter(offenT);
  const reihe = Array.isArray(faelle) ? nachEffekt(faelle.filter((e) => e && !e.nichtGemessen), jetzt) : [];
  const rang = new Map(reihe.map((e, i) => [txt(e.id), i]));
  const fakt = new Map(reihe.map((e) => [txt(e.id), e]));
  const mitF = (t) => txt(t.refTabelle) === ENTSCHEIDUNG_REF_TABELLE && rang.has(txt(t.refId));
  const ohneObjekt = (t) => !txt(t.baustelle) && !txt(t.sid);
  const geordnet = [...offen].sort((a, b) => {
    const ra = mitF(a) ? rang.get(txt(a.refId)) : Infinity, rb = mitF(b) ? rang.get(txt(b.refId)) : Infinity;
    if (ra !== rb) return ra - rb;
    return (txt(a.deadline) || "9999").localeCompare(txt(b.deadline) || "9999") || txt(a.id).localeCompare(txt(b.id));
  });
  const aus = offen.filter(mitF).length, oO = offen.filter(ohneObjekt).length;
  const zeilen = geordnet.map((t, i) => {
    const e = mitF(t) ? fakt.get(txt(t.refId)) : null;
    return { key: t.id || i, tag: `${i + 1}.`, klein: kurz(t.deadline), wer: t.titel || "Aufgabe", was: t.baustelle || (txt(t.sid) ? "Schicht" : ""),
      grund: e ? `Aus Abweichung: ${e.text}${ohneObjekt(t) ? " — ohne Objekt" : ""}` : txt(t.refTabelle) === ENTSCHEIDUNG_REF_TABELLE ? "Abweichung nicht mehr in der Liste — nach Frist gereiht" : ohneObjekt(t) ? "Ohne Abweichung und ohne Objekt — nach Frist gereiht" : "Ohne Abweichung — nach Frist gereiht",
      warum: e ? [e.ursache, e.stunden != null ? `${e.stunden} Stunden im Spiel.` : "", "Gereiht nach der Wirkung des Fakts (Stunden, dann Rang der Entscheidungsliste)."].filter(Boolean) : [],
      ton: e ? (e.schwere === "rot" ? "rot" : "orange") : ohneObjekt(t) ? "orange" : "info" };
  });
  return {
    titel: offen.length ? (aus ? `${aus} von ${offen.length} offenen Aufgaben aus einer Abweichung, nach Wirkung gereiht` : `${offen.length} offene ${plural(offen.length, "Aufgabe", "Aufgaben")}, keine aus einer Abweichung`) : "Keine offene Aufgabe",
    sub: `Zuerst die Aufgaben, deren Abweichung am meisten bewirkt${Array.isArray(faelle) ? "" : " (Abweichungen nicht gemessen)"}; dann die übrigen nach Frist. Die Liste darunter bleibt, wie sie ist.`,
    zahlen: [
      { n: aus, text: "aus Abweichung", ton: aus ? "orange" : "ok" },
      { n: oO, text: "ohne Objekt", ton: oO ? "orange" : "ok" },
      { n: offen.length, text: "offen", ton: "info" },
    ],
    zeilen,
    ruhig: !offen.length,
    ruhigText: "Keine offene Aufgabe",
    listeLabel: "Aufgaben nach Wirkung",
  };
}
