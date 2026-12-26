// ============================================================
//  25.12.2026 · DIE PLATTFORM « SMART + WILY » — LE DOSSIER DE SMART (clé zwilling:dossier_1225 ; contrat : lib/zwilling/dossier1225.js). PUR.
//   ① la proposition de la semaine → un dossier : les Schichten qu'elle touche, les lignes décochées, l'endroit où revenir ;
//   ② le retour : ce qui était décoché, ici ou dans la ville, l'est encore ; le plan a changé entre-temps : on le dit, et rien n'est repris en silence ;
//   ③ « Noch 3, dann ist die Woche fertig » : ce qui attend CETTE personne cette semaine, groupé par problème, dans l'ordre de la Lage. Aucune urgence calculée ici.
// ============================================================
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { dossierOeffnen, dossierPruefen, dossierZurueck } from "../../../lib/zwilling/dossier1225.js";
import { tonVon } from "../../zwillingNeu/kern/ton.js";

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim();
export const HIER = Object.freeze({ view: "assistent", reiter: "smart" });
/** Smart im Team des Büros (wilyTeam1224/buero, team:wily_alles_1226) : von dort in die Stadt, dorthin zurück. */
export const HIER_TEAM = Object.freeze({ view: "showroom", reiter: "wily" });
export const vonSmart = (z) => !!z && [HIER, HIER_TEAM].some((h) => z.view === h.view && z.reiter === h.reiter);

/** « … „Ort“, Fr 25.12.2026, 07:00–15:00 Uhr » → { tag, von, bis, ort } */
function wannWo(text) { const m = /„([^“]+)“, \p{L}{2} (\d\d)\.(\d\d)\.(\d{4})(?:, (\d\d:\d\d)–(\d\d:\d\d))?/u.exec(s(text)); return m ? { ort: m[1], tag: `${m[4]}-${m[3]}-${m[2]}`, von: m[5] || "", bis: m[6] || "" } : null; }
/** La case du plan (« 21.12-27.12.26|1|5 ») et son jour → « schicht:<Montag>:<Kasten>-<Tag> » */
const schichtNr = (id, tag) => { const m = /\|(\d{1,3})\|([0-6])$/.exec(s(id)); return m && tag ? `schicht:${berlinTagPlus(tag, -Number(m[2]))}:${m[1]}-${m[2]}` : ""; };

/** La proposition montrée → DOSSIER | null (rien de mieux, ou une Schicht illisible : alors pas de demi-dossier). `aus` : les lignes décochées. */
export function planDossier(karte, { aus = new Set(), um = null, auf = false, scroll = 0, modus = "jetzt", hier = HIER } = {}) {
  const sicht = karte && karte.art === "besser" ? karte.sicht : null; if (!sicht) return null; const je = new Map(), nr = new Map(L(sicht.schritte).map((x) => [x.nr, x]));
  for (const z of L(sicht.zeilen)) for (const n of L(z.nrs)) {
    const x = nr.get(n); if (!x || !x.schichtId) continue; const w = wannWo(x.text), id = w && schichtNr(x.schichtId, w.tag); if (!id) return null; const f = /^\S+ (.+?) auf „/u.exec(x.text);
    const e = je.get(id) || { id, name: w.ort, tag: w.tag, von: w.von, bis: w.bis, funktion: "", gewaehlt: false }; if (f && x.personId && !x.fahrzeugId) e.funktion ||= f[1]; if (!aus.has(z.id)) e.gewaehlt = true; je.set(id, e);
  }
  const dinge = [...je.values()]; if (!dinge.length) return null; const orte = [...new Set(dinge.map((d) => d.name))];
  return dossierOeffnen({ art: "person", titel: s(sicht.titel) || s(karte.satz), ort: orte.length === 1 ? orte[0] : "", dinge, schritteAus: [...aus], loesungen: [{ id: "bester-plan", knopf: "Ja, übernehmen", wirkung: s(karte.satz), beste: true }],
    planFassung: fassung(sicht), gelesenAm: um ? new Date(um) : "", modus, zurueck: { ...hier, filter: { auf }, scroll } });
}
/** Ce que la proposition dit, sans ses heures de lecture : le même texte, la même version. */
function fassung(sicht) { let h = 0x811c9dc5; const t = L(sicht.zeilen).map((z) => [z.id, z.zeit, ...L(z.tut)].join("|")).sort().join("\n"); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193) >>> 0; return `plan:${h.toString(36)}`; }

/** Le dossier revient. `dossier` : celui en main ; → null (pas à nous) | { auf, scroll, aus: Set, neu (le plan n'est plus le même), geaendert (et un choix est perdu) }. Une Schicht décochée dans la ville décoche toutes ses lignes ici. */
export function planZurueck(dossier, karte) {
  const z = dossierZurueck(dossier); if (!z || z.view !== HIER.view || z.reiter !== HIER.reiter || dossier.art !== "person") return null; if (!karte || karte.art === "laedt" || karte.art === "nicht") return null; const jetzt = planDossier(karte), basis = { auf: z.filter.auf === true, scroll: z.scroll };
  if (!jetzt || jetzt.id !== dossier.id || dossierPruefen(dossier, { planFassung: jetzt.planFassung }) !== "gleich") return { ...basis, aus: new Set(), neu: true, geaendert: dossier.schritteAus.length > 0 || dossier.dinge.some((d) => !d.gewaehlt) };
  const weg = new Set(dossier.dinge.filter((d) => !d.gewaehlt).map((d) => d.id)), nr = new Map(L(karte.sicht.schritte).map((x) => [x.nr, x])), aus = new Set();
  for (const l of L(karte.sicht.zeilen)) { const x = nr.get(L(l.nrs)[0]), w = x && wannWo(x.text); if (z.schritteAus.includes(l.id) || (w && weg.has(schichtNr(x.schichtId, w.tag)))) aus.add(l.id); }
  return { ...basis, aus, neu: false, geaendert: false };
}

/** Le dimanche de cette semaine, à Berlin. */
export const sonntagVon = (jetzt = Date.now()) => { const h = berlinTag(new Date(jetzt)); return berlinTagPlus(h, 6 - ((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7)); };
/** Une ligne de la liste commune compte-t-elle pour cette semaine ? Pressée, ou son jour tombe avant dimanche soir, ou sans jour mais à faire (« 2 Tankanfragen warten ») ; seulement pour information, sans jour : non. Ce qu'un autre décide : non. */
const dieseWoche = (e, bis) => { if (!e || e.meins === false || e.entscheidet) return false; const ton = tonVon(e), tag = s(e.tag); return ton === "rot" || (/^\d{4}-\d\d-\d\d$/.test(tag) ? tag <= bis : ton === "gelb"); };
/**
 * Deux lignes de la même sorte ne font qu'UNE étape quand un seul bouton les règle toutes (« Beide erinnern ») ; un bouton qui nomme quelqu'un pour une ligne (« Hanno einsetzen ») garde sa ligne.
 * @param liste    la liste commune (daten/liste.js) ; null : pas là
 * @param loesen   (eintraege) => { ursache, dinge, eigen, erste } | null   (kern/loesen1225.js#loesenVon)
 * @param entscheidungen  la carte « Entscheidungen » de Smart (daten/smartKarten.js) ou null : celles qui sont à cette personne font une étape
 * @param lohn     le mois de paie de CE profil (daten/smartLohn.js) ou null : pas son affaire
 * @param haus     ce qui est ouvert dans la maison de CE service (daten/smartHaus.js) ou null
 * @param wieder   (ligne) => bool, ou null : ce qui était réglé et ne l'est plus (kern/wiederOben.js#useWiederDa)
 * @returns null (pas lue) | { zaehlt, ganz, sachen, fehlt, laedt, spaeter, ohneTag, andere, schritte: [{ id, titel, ort, eintrag, eintraege, loesen, karte? }], danach: [comme schritte : à cette personne, sans jour ou plus tard, réglable ici ; pas dans le nombre], helfen: [à un autre, réglable ici] } ; `ganz` : tout est lu, le nombre est vrai
 */
export function wocheFertig(liste, { jetzt = Date.now(), loesen, entscheidungen = null, profil = "", lohn = null, haus = null, wieder = null } = {}) {
  if (!liste || !Array.isArray(liste.eintraege) || !liste.gelesen) return null; const bis = sonntagVon(jetzt), kam = (x) => !!wieder && !!x && wieder(x), dran = (x) => dieseWoche(x, bis) || (kam(x) && x.meins !== false && !x.entscheidet), monat = lohnSchritte(lohn, loesen), { schritte, sachen } = schritteAus(liste, dran, loesen);
  // à moi, sans jour ou plus tard, avec un vrai bouton : « rien à faire » serait faux. La paie n'a pas de ligne dans la liste, seulement son nombre : ses heures font une étape
  const danach = [...monat.filter((x) => !x.haengt), ...(monat.some((x) => x.id === "lohnschritt:stunden") ? [] : stundenSchritt(liste, profil, loesen)), ...schritteAus(liste, (x) => x && x.meins !== false && !x.entscheidet && !dran(x), loesen).schritte.filter((x) => x.loesen && x.loesen.eigen)];
  // à un autre, et ce profil a pourtant un vrai bouton pour ça (le Lohn rappelle les Tankbelege) : jamais une simple tâche
  const helfen = schritteAus(liste, (x) => x && x.meins === false && !x.entscheidet, loesen).schritte.filter((x) => x.loesen && x.loesen.eigen);
  // sa maison : ce que la liste ne nomme pas déjà. Un jour de cette semaine compte dans la semaine, sans jour : ensuite
  const genannt = new Set([...schritte, ...danach, ...helfen].flatMap((x) => (x.loesen ? x.loesen.dinge.map((d) => d.id) : []))), eigen = hausSchritte(haus, loesen, profil).filter((x) => !genannt.has(x.loesen.dinge[0].id));
  schritte.push(...eigen.filter((x) => x.eintrag.tag && x.eintrag.tag <= bis)); danach.push(...eigen.filter((x) => !x.eintrag.tag || x.eintrag.tag > bis));
  schritte.unshift(...monat.filter((x) => x.haengt));   // der Zahltag ist vorbei : das zählt in dieser Woche
  const E = entscheidungen, eLaedt = !!E && E.stand === "laedt", eFehlt = !!E && E.stand === "ungelesen", pressiert = schritte.filter((x) => tonVon(x.eintrag) === "rot").length;
  if (E && E.meine > 0) schritte.splice(pressiert, 0, { id: "entscheidungen", titel: E.meine === 1 ? "Eine Entscheidung wartet auf dich" : `${E.meine} Entscheidungen warten auf dich`, ort: "", eintrag: null, eintraege: [], loesen: null, karte: E.id });
  // gelöst, und nun doch wieder offen (kern/wiederOben.js) : ganz nach vorn, auch wenn ihr Tag erst nächste Woche ist
  if (wieder) { const hoch = schritte.filter((x) => x.eintraege.some(kam)); if (hoch.length) schritte.splice(0, schritte.length, ...hoch, ...schritte.filter((x) => !hoch.includes(x))); }
  const laedt = L(liste.laedt).length > 0 || eLaedt || !!(lohn && lohn.laedt) || !!(haus && haus.laedt), fehlt = [...L(liste.nichtGelesen).filter((x) => !L(liste.laedt).includes(x)), ...(eFehlt ? ["Entscheidungen"] : []), ...(lohn && !lohn.laedt && lohn.fehlt ? ["Lohn-Monat"] : []), ...(haus && !haus.laedt && haus.fehlt ? [haus.name] : [])];
  const zaehlt = !laedt && !liste.vorlaeufig && liste.ganz !== false;   // la règle de la maison (kern/bestand.js) : plus rien ne charge, le nombre s'écrit, et ce qui manque est nommé ; « fertig » demande en plus que rien ne manque
  // ce que « fertig » ne compte pas, et que l'écran dit quand même : plus tard, sans jour fixé, chez d'autres
  const rest = liste.eintraege.filter((e) => e && !dran(e)), mein = rest.filter((e) => e.meins !== false && !e.entscheidet), spaeter = mein.filter((e) => s(e.tag) > bis).sort((a, b) => s(a.tag).localeCompare(s(b.tag)));
  return { spaeter: spaeter[0] ? { was: s(spaeter[0].was), tag: s(spaeter[0].tag), zahl: spaeter.length } : null, ohneTag: mein.length - spaeter.length, andere: rest.filter((e) => !mein.includes(e) && tonVon(e) === "rot").length, zaehlt, ganz: zaehlt && !fehlt.length, fehlt, laedt, sachen, schritte, danach, helfen };
}
/** Les choses ouvertes de sa maison (« Testdorf BÜ: 1 Person ohne eingetragene Fahrt »), chacune avec sa raison et un vrai bouton ; le jour est celui que la chose porte dans son numéro. */
function hausSchritte(haus, loesen, profil) {
  return L(haus && haus.zeilen).filter((z) => z && z.dinge && z.dinge[0]).map((z) => {
    const d = z.dinge[0], id = `haus:${d.id}`, tag = (/^[a-z-]+:(\d{4}-\d\d-\d\d)(?::|$)/.exec(d.id) || [])[1] || "", grund = s(d.grund).replace(/\.$/, "");
    const e = { id, regel: `haus_${z.ursache}`, ids: [id], was: s(d.name), wo: grund, folge: "", anzahl: 1, meins: true, schwere: "orange", tag, sache: { ursache: z.ursache, dinge: z.dinge }, ziel: { view: profil === "fuhrpark" ? "fzliste" : profil, anker: null, reiter: null }, geste: "Öffnen" };
    return { id, titel: e.was, ort: grund, eintrag: e, eintraege: [e], loesen: loesen([e]) };
  }).filter((x) => x.loesen && x.loesen.eigen);
}
/**
 * Le mois de paie, étape par étape, avec les mots du tableau (« Prüfung: 165 Schichten haben keinen Stundensatz ») : seulement ce qui est à cette personne et qu'un vrai bouton règle ici.
 * Ni nom ni montant : la chaîne (lohn/kette1223) ne les donne pas dans `grund`. `haengt` : le jour de paie est passé.
 */
function lohnSchritte(lohn, loesen) {
  return L(lohn && lohn.kette && lohn.kette.schritte).filter((x) => x.beiMir).map((x) => {
    const id = `lohnschritt:${x.id}`, grund = L(x.grund).map(s).filter(Boolean), was = grund[0] ? `${s(x.name)}: ${grund[0]}` : s(x.name);
    const e = { id, regel: "lohnschritt", ids: [id], was, folge: "Der Lohn-Monat bleibt offen.", anzahl: 1, meins: true, schwere: x.stand === "haengt" ? "rot" : "orange", sache: { ursache: "lohn", dinge: [{ id, name: s(x.name), grund: grund.join(" · ") }] }, ziel: { view: "lohn", anker: null, reiter: null, pfad: "/lohn", text: "Lohn öffnen" }, geste: "Lohn öffnen" };
    return { id, titel: was, ort: s(lohn.kette.name), eintrag: e, eintraege: [e], loesen: loesen([e]), haengt: x.stand === "haengt" };
  }).filter((x) => x.loesen && x.loesen.eigen);
}
/** Les heures de la paie qui ne suivent pas le plan : le nombre de la liste (`zahlen.lohnStunden`), sans nom ni montant ; seulement chez la Lohnbuchhaltung. */
function stundenSchritt(liste, profil, loesen) {
  if (profil !== "lohn" || !(liste.zahlen && liste.zahlen.lohnStunden > 0)) return [];
  const e = { id: "lohn-stunden", regel: "lohn_ist_abweichung", ids: ["lohn_ist_abweichung:alle"], was: "Gemeldete Stunden weichen vom Plan ab", folge: "Der Lohn-Monat bleibt offen.", anzahl: 1, meins: true, ziel: { view: "lohn", anker: null, reiter: null, pfad: "/lohn", text: "Lohn öffnen" }, geste: "Lohn öffnen" };
  return [{ id: "lohn-stunden", titel: e.was, ort: "", eintrag: e, eintraege: [e], loesen: loesen([e]) }];
}
/** Les lignes choisies → { sachen, schritte } ; une sorte réglée par un seul bouton ne fait qu'une étape. */
function schritteAus(liste, nur, rechnen) {
  // la même ligne est demandée jusqu'à quatre fois ici : un seul calcul (au téléphone lent, 0,1 s d'arrêt à chaque nouvelle donnée, ville ouverte)
  const da = new Map(), loesen = (l) => { const k = da.get(l[0]) || da.set(l[0], []).get(l[0]), x = k.find((y) => y.l.length === l.length && y.l.every((e, i) => e === l[i])); if (x) return x.r; const r = rechnen(l); k.push({ l, r }); return r; };
  const je = new Map(), art = new Map(), alle = liste.eintraege.filter(nur), mitKnopf = new Set(alle.filter((e) => e.art !== "fall" && loesen([e])).map((e) => e.regel));
  // der berechnete Fall sagt dasselbe noch einmal, ohne Namen, Ort und Knopf (« Stunden ohne LV-Position » unter « Stunden ohne LV-Position: 4 ») : keine zweite Aufgabe
  const doppelt = (e) => e.art === "fall" && !s(e.wer) && !s(e.wo) && mitKnopf.has(e.regel) && !loesen([e]);
  for (const e of alle.filter((x) => !doppelt(x))) { const l = loesen([e]), k = `${l ? l.ursache : ""}|${e.regel}|${s(e.was)}`; if (!art.has(k)) art.set(k, []); art.get(k).push([e, l]); }
  for (const [k, l] of art) { const q = l.length > 1 && l[0][1] ? loesen(l.map(([e]) => e)) : null, zusammen = l.length > 1 && (l.every(([, x]) => !x) || (q && l.every(([, x]) => x && x.erste === q.erste))); if (zusammen) je.set(k, l.map(([e]) => e)); else for (const [e] of l) je.set(`eintrag:${e.id}`, [e]); }
  const rang = new Map(liste.eintraege.map((e, i) => [e, i]));
  const themen = new Map(L(liste.gruppen).map((g) => [g.regel, s(g.thema)]));
  const schritte = [...je].sort((a, b) => rang.get(a[1][0]) - rang.get(b[1][0])).map(([k, l]) => {
    const e = l[0], q = loesen(l), n = l.length, wer = [...new Set(l.map((x) => s(x.wer || x.wo)).filter(Boolean))], titel = n > 1 ? `${themen.get(e.regel) || s(e.was)}: ${n}` : s(e.was);
    const selbst = n > 1 ? `${wer.slice(0, 3).join(", ")}${wer.length > 3 ? ` +${wer.length - 3}` : ""}` : [e.wer, e.wo !== e.wer ? e.wo : "", e.wann].map(s).filter(Boolean).join(" · ");
    // die Zeile zählt nur (« Einer Person fehlt ein gültiger Nachweis ») und nennt niemanden, ihr Knopf aber kennt die Person : dann steht sie da ; nur wer wirklich mit Namen genannt ist (`namen`)
    const leute = selbst || !q ? [] : [...new Set(q.dinge.flatMap((d) => L(d.namen)).map(s).filter(Boolean))], ort = selbst || `${leute.slice(0, 3).join(", ")}${leute.length > 3 ? ` +${leute.length - 3}` : ""}`;
    return { id: k, titel, ort, eintrag: e, eintraege: l, loesen: q };
  });
  return { sachen: [...je.values()].flat().length, schritte };
}
/** Une étape avec exactement ces choses-là. */
export const schrittKey = (x) => `${x.id}|${x.loesen ? x.loesen.dinge.map((d) => d.id).sort().join("|") : ""}`;
/** Les étapes réglées ici, après un appui. Tout est fait : elle en est ; « Rückgängig », ou la source relue dit « wieder offen » : elle n'en est plus ; fait à moitié : elle reste à faire. */
export function nachDruck(fertig, x, r) {
  const ohne = fertig.filter((y) => schrittKey(y) !== schrittKey(x)); if (r.zurueckgenommen || r.wiederOffen || r.rest) return ohne;   // `rest` : ein Teil ist getan (ein Stundensatz von acht), der Schritt bleibt offen
  return L(r.getan).length === x.loesen.dinge.length ? [...ohne, x] : fertig;
}
