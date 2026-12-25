// ============================================================
//  C2-PS-INNEN-W1 · 22.12.2026 — L'AIDE COMMUNE des domaines baustelle, baustellen, wochenplan, berichte, mitarbeiter, sakra,
//  projekte (clé planspiel:innen_modell_1222, lue par le socle, jamais ici). Contrat : compte2/CONTRAT-INNEN-1222.md.
//  PUR : aucune lecture, aucun dessin, aucune horloge (le jour vient de `heute`). Ce qui n'est pas lu vaut null et se dit
//  « nicht gelesen » : jamais 0, jamais « ok ».
//
//  `gelesen` = les sources de l'hôte (host/innen.js#innenQuellen et lectures à l'ouverture), sous les noms d'aujourd'hui, plus
//  celles de host/innenW1Lesen1222.js :
//   · bestaetigungen [{ montag, bi, d, pi, st }]         st : bestaetigt | offen | geaendert | abgelehnt | pendeln
//   · lnStaende      [{ montag, bi, d, st, von, bis, motiv, am }]   une ligne par pièce du registre des Leistungsnachweise
//   · lnDigital      [{ montag, bi, d, st }]             st : abgeleitet (zur Unterschrift) | unterschrieben
//   · durchfuehrung  [{ montag, bi, d, pi, st }]         st : durchgefuehrt | nicht_durchgefuehrt (jamais le motif)
//   · darf           { bereich: bool }                   les domaines que le profil peut écrire (roles.js) ; aussi darfSchreiben [bereich, …]
//  Une Schicht = un jour d'un Kasten du Wochenplan. La personne = la règle de l'app (lib/schichtKern.js#effektiveZelle).
//  Les règles reprises telles quelles : couverture d'un LN par sa période (ln/logic.js#deckenderLn), responsable du LN
//  (sakrasDesTeams : les Sakras et BÜP, sinon toute l'équipe), Sollbesetzung (lib/sollBesetzung.js#sollAbgleich).
//  Les heures sont celles du plan, de « von » à « bis », la pause RETIRÉE (lib/pauseRegel.js, la règle de la ville) : « ohne die Pause ».
// ============================================================
import { txt, liste, istObj, isoTag, namenRegel, nurSelbst, baustellenIndex } from "../../_innen.js";
import { kwGrenzen, kwVon, inKw } from "../../kw.js";
import { quelleWort } from "../../quelleWort.js";
import { idVonNameEindeutig } from "../../_schichten.js";
import { adresseBauen, linkAdresse } from "../../../../../../lib/navigation/adresse.js";
import { sollAbgleich, sollNormalisieren } from "../../../../../../lib/sollBesetzung.js";
import { funktionsCode, normFunktion } from "../../../../../../lib/funktionen.js";
import { isX, splitUhrzeit } from "../../../../../../lib/format.js";
import { namenWorte, planAuskunft } from "../../../../../../lib/planAuskunft1223.js";   // C2-ANSCHLUSS-PLAN : Treffpunkt, Ansprechpartner, notes, travail, numéros
import { arbzgArbeitsMinuten } from "../../../../../../lib/pauseRegel.js";
import { schichtZeit, uhrVon } from "../schichtZeit1223.js";
import { gebaeude, haltepunkt, kurzVon, raumNach, wegVon } from "./_raeume.js";
import { planBedingung, planStandVon, stundenHerkunft, vierDatenVon } from "./_planStand1222.js";   // C2-NICHT-GELESEN P11 (fix:planspiel_plan_stand_1222) : sans la source, rien ne change
import { gruppeSorten, sortenVon, wissenVon } from "./_herkunft1222.js";   // C2-NICHT-GELESEN P12 (fix:planspiel_herkunft_1222) : idem

export const NG = "nicht gelesen";
export const TAGE = Object.freeze(["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]);
export const WORT = Object.freeze({ bestaetigungen: "Bestätigungen", lnStaende: "Leistungsnachweise", lnDigital: "Unterschriften in der App",
  durchfuehrung: "Durchführung", nachweise: "Nachweise der Mitarbeiter", sperren: "Abwesenheiten", kw: "Kalenderwoche", tbStand: "Stand der Tagesberichte",
  fotos: "Fotos der Baustelle", rechnungsdateien: "Rechnungsdateien", unterschriftsdokumente: "Dokumente zur Unterschrift" });
export const quelleName = (n) => WORT[n] || quelleWort(n);
/** nichtGelesen : le mot simple de chaque source absente (jamais une clé de code). */
export const nichtGelesenVon = (gelesen, namen) => [...namen, ...(istObj(gelesen) && gelesen.nachweise === null ? ["nachweise"] : [])].filter((n) => !istGelesen(gelesen, n)).map((n) => ({ id: n, name: quelleName(n) }));
export const istGelesen = (q, n) => {
  const v = istObj(q) ? q[n] : null;
  if (n === "tbStand") return istObj(v) && Array.isArray(v.personen);
  return Array.isArray(v);
};

/** Le droit d'écrire : `darf` { bereich: bool } (la forme de l'hôte) ou `darfSchreiben` [bereich] ; rien de passé → pas de limite ici (l'écran ouvert la pose). */
const schreibt = (q, b) => (istObj(q.darf) ? q.darf[b] === true : !Array.isArray(q.darfSchreiben) || q.darfSchreiben.includes(b));

/** « 14.12.2026 » ; "" si illisible. */
export const datum = (iso) => { const s = isoTag(iso); return s ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : ""; };
/** « 8,5 Std. » ; "" sans valeur. */
export const std = (h) => (typeof h === "number" && Number.isFinite(h) ? `${(Math.round(h * 100) / 100).toLocaleString("de-DE", { useGrouping: "always", maximumFractionDigits: 2 })} Std.` : "");
export const zahlWort = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
export const rund = (h) => Math.round(h * 100) / 100;
/** Somme des heures ; null si aucune n'est connue. */
export const summe = (l) => { const w = l.filter((x) => typeof x === "number"); return w.length ? rund(w.reduce((a, b) => a + b, 0)) : null; };
const storniert = (d) => /storn|abgesagt|entf/i.test(txt(d && d.status));
const ausfall = (d) => /^ausfallschicht/i.test(txt(d && d.status));
const norm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
const minuten = (hm) => { const m = /^(\d{1,2}):(\d{2})$/.exec(txt(hm)); return m ? +m[1] * 60 + +m[2] : null; };
/** La durée du plan en heures, de « von » à « bis » (après minuit compris), sans retirer la pause ; null si une heure manque. */
export function dauer(von, bis) {
  const a = minuten(von), b = minuten(bis);
  if (a == null || b == null || a === b) return null;
  return rund((b > a ? b - a : b + 1440 - a) / 60);
}
/** Les heures travaillées : la durée moins la pause, comme la ville les compte ; null si la durée manque. */
export const netto = (h) => (h == null ? null : rund(arbzgArbeitsMinuten(h * 60) / 60));
const CODE_SAKRA = new Set(["150", "175"]), CODE_BUEP = new Set(["325", "350"]);
const code = (f) => { try { return funktionsCode(f); } catch { return null; } };
export const istSakraFunktion = (f) => CODE_SAKRA.has(code(f));
const traegtNachweis = (f) => istSakraFunktion(f) || CODE_BUEP.has(code(f));

/* C2-PROFILE13 (23.12.2026) : 96 Baustellen et 106 personnes sont ouvertes l'une après l'autre avec la MÊME lecture (direkt/innenViele.js). Chacune relisait
 * toutes les semaines du plan. `merk` : un objet vide que l'appelant garde le temps de cette lecture ; ce qui ne dépend que d'elle n'est calculé qu'une
 * fois. Sans `merk` : comme toujours. Avec : le même résultat, octet pour octet (__tests__/merk-1223.test.js). */
const merkFuer = (merk, q) => { if (!merk) return null; if (merk.q !== q) { for (const k of Object.keys(merk)) delete merk[k]; merk.q = q; merk.schichten = new Map(); } return merk; };
/** Les personnes nommées par des Schichten, dans l'ordre : assez pour rejouer K.anzeige (qui apprend les noms et compte « Mitarbeiter n »). */
function folgeAus(K, schichten) {
  const stamm = new Map(liste(K.q.mitarbeiter).filter((m) => istObj(m) && txt(m.id) && txt(m.name)).map((m) => [txt(m.id), txt(m.name)]));
  const alle = schichten.flatMap((s) => s.personen.map((p) => [p.maId, p.name])), kurz = new Map();
  for (const [id, n] of alle) { const w = txt(n) || stamm.get(txt(id)); if (!w) return alle; kurz.set(txt(id) || `name:${norm(n)}`, [id, w]); }   // le dernier nom gagne, la première place reste
  return [...kurz.values()];
}
const kopieVon = (l) => l.map((s) => ({ ...s, personen: s.personen.map((p) => ({ ...p })) }));

/**
 * Le contexte d'un domaine. `profil` et `selbst` règlent les noms (namenRegel, la règle de l'app) ; sans profil du bureau, une
 * personne s'appelle « Mitarbeiter n ».
 */
export function kontext({ gelesen, heute = null, uhr: uhr0, kw = null, rechte = null, profil = null, selbst = null, merk = null } = {}) {
  const q = istObj(gelesen) ? gelesen : {}, M = merkFuer(merk, q);
  const tag = isoTag(heute) || null;
  // l'heure : reçue, sinon celle de la LECTURE (`quellenAm`), pour qui appelle le modèle sans passer par l'hôte (direkt/innenViele.js) ; ni l'une ni l'autre : la règle du jour
  const am = istObj(q.quellenAm) ? Date.parse(q.quellenAm.durchfuehrung || q.quellenAm.bestaetigungen || q.quellenAm.lnStaende || "") : NaN;
  const uhr = uhr0 !== undefined ? uhr0 : tag && Number.isFinite(am) ? uhrVon(tag, am) : null;
  const g = kwGrenzen(kw || (tag ? kwVon(tag) : null));
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const nr = new Map(); let gefragt = false;
  const anzeige = (maId, name = "") => {
    gefragt = true;
    const id = txt(maId) || (txt(name) ? `name:${norm(name)}` : "");
    if (!id) return "Mitarbeiter";
    N.add(id, name);
    const k = N.karte();
    if (k && k[`mitarbeiter:${id}`]) return k[`mitarbeiter:${id}`];
    if (!nr.has(id)) nr.set(id, nr.size + 1);
    return `Mitarbeiter ${nr.get(id)}`;
  };
  const idx = (n) => (Array.isArray(q[n]) ? new Map(q[n].filter(istObj).map((x) => [`${isoTag(x.montag)}|${x.bi}|${x.d}${n === "bestaetigungen" || n === "durchfuehrung" ? `|${x.pi}` : ""}`, x])) : null);
  const lnListe = (M && M.index && M.index.lnListe) || new Map();
  if (!lnListe.size) for (const x of liste(q.lnStaende)) if (istObj(x)) { const k = `${isoTag(x.montag)}|${x.bi}`; if (!lnListe.has(k)) lnListe.set(k, []); lnListe.get(k).push(x); }
  const sichten = Array.isArray(rechte) ? rechte : [];
  const index = (M && M.index) || {
    bauId: baustellenIndex(q.baustellen) || (() => null), idVonName: idVonNameEindeutig(q.mitarbeiter),
    sperren: Array.isArray(q.sperren) ? new Set(q.sperren.filter(istObj).map((s) => `${txt(s.maId)}|${isoTag(s.datum)}`)) : null,
    // les personnes dont un Nachweis ne tient pas pour une Schicht (host/nachweisGilt1223.js) ; null : demandé, pas lu ; undefined : ce lieu ne le demande pas
    nachweise: Array.isArray(q.nachweise) ? new Map(q.nachweise.filter(istObj).map((x) => [`${isoTag(x.montag)}|${x.bi}|${isoTag(x.datum)}|${txt(x.ma)}`, x.st])) : q.nachweise === null ? null : undefined,
    bestaetigungen: idx("bestaetigungen"), durchfuehrung: idx("durchfuehrung"), lnDigital: idx("lnDigital"), lnListe,
  };
  if (M) M.index = index;
  return {
    q, heute: tag, uhr, g, kwText: g ? `KW ${Number(g.kw.slice(-2))}` : "Woche", profil, sichten,
    darf: (view, bereich = null) => sichten.includes(view) && (!bereich || schreibt(q, bereich)),
    anzeige, merk: M, unberuehrt: () => !gefragt, wer: `${txt(profil)}|${txt(selbst)}`, sieht: txt(profil) ? nurSelbst(profil, selbst) : () => true,   // sans profil : les droits d'écran (`rechte`) décident, et aucun nom ne sort
    ...index, lnGelesen: Array.isArray(q.lnStaende),
  };
}

/** Une geste de l'app : seulement si le profil a l'écran (et le droit d'écrire du domaine, quand il est lu). */
export function geste(K, id, name, { view, bereich = null, montag = null, objekt = null }) {
  if (!K.darf(view, bereich)) return null;
  const pfad = adresseBauen({ view, montag, objekt });
  return pfad === "/" ? null : { id, name, ziel: linkAdresse(pfad) };
}
export const nurEchte = (l) => l.filter(Boolean);
/** La phrase de la cinquième question, tirée des gestes possibles (jamais une geste que l'objet n'offre pas). */
export const gesteSatz = (gesten, ruhig = "Nichts zu tun.") => (gesten.length ? gesten[0].name : ruhig);

const LN_REC = { hochgeladen: "eingereicht", digital: "eingereicht", geprueft: "akzeptiert", whatsapp: "akzeptiert", excel: "akzeptiert", abgelehnt: "abgelehnt" };
const LN_DECKT = new Set(["hochgeladen", "digital", "geprueft", "whatsapp", "excel"]);
export const LN_TEXT = Object.freeze({ akzeptiert: "angenommen", unterschrieben: "in der App unterschrieben", abgeleitet: "wartet auf die Unterschrift",
  eingereicht: "eingereicht, noch nicht geprüft", abgelehnt: "abgelehnt", fehlt: "fehlt", spaeter: "erst nach der Schicht fällig", entfaellt: "nicht nötig" });
/** L'état du Leistungsnachweis d'une Schicht : { st, motiv, am, gedeckt } ; st null = pas lu. */
function lnVon(K, s) {
  if (s.storniert || s.ausfall) return { st: "entfaellt" };
  if (s.planLn) return { st: LN_TEXT[s.lnSchirm] ? s.lnSchirm : "akzeptiert" };   // aus dem Plan ausgefüllt ist nicht angenommen (ln/ketteLnSchirm1223.js)
  const alle = K.lnListe.get(`${s.montag}|${s.bi}`) || [];
  const eigen = alle.find((x) => String(x.d) === String(s.d) && txt(x.st));
  if (eigen) return { st: LN_REC[txt(eigen.st)] || "eingereicht", motiv: txt(eigen.st) === "abgelehnt" ? txt(eigen.motiv) || null : null, ...(eigen.motivZu === true ? { motivZu: true } : {}), am: isoTag(eigen.am) || null };
  const deckt = alle.find((x) => LN_DECKT.has(txt(x.st)) && isoTag(x.von) && isoTag(x.bis) && isoTag(x.von) <= s.datum && s.datum <= isoTag(x.bis));
  if (deckt) return { st: LN_REC[txt(deckt.st)], am: isoTag(deckt.am) || null, gedeckt: true };
  const dig = K.lnDigital && K.lnDigital.get(`${s.montag}|${s.bi}|${s.d}`);
  if (dig && LN_TEXT[txt(dig.st)]) return { st: txt(dig.st) };
  if (K.heute && !s.vorbei) return { st: "spaeter" };
  if (!K.heute || !K.lnGelesen || !K.lnDigital) return { st: null };   // une source tombée : on ne dit pas « fehlt »
  return { st: "fehlt" };
}

const MAT_OFFEN = /nicht geliefert|nicht im bestand|defekt|ausstehend|teilweise|fehlgeschlagen|abgelehnt/i;
const EINWEISUNG_TEXT = { zu_tun: "noch zu machen", geplant: "geplant", erfolgt: "erfolgt", unterschrift_ausstehend: "Unterschrift fehlt noch", nachweis_erhalten: "Nachweis erhalten" };

/**
 * Ce qui manque à une Schicht : les places du Soll sans personne ET les lignes qui portent une Funktion sans nom (« Posten offen » de l'écran :
 * lib/planung/wochenVorschlag.js#offenePosten, la même règle, une place jamais comptée deux fois) → [{ funktion, fehlt }].
 */
export function postenOffen(b, d) {
  const m = new Map(sollAbgleich(b, d).map((f) => [f.funktion, { ...f }])), leer = new Map();
  for (const r of liste(b.pers)) {
    const p = istObj(r) && istObj(liste(r.perDay)[d]) ? r.perDay[d] : null, f = p ? txt(p.funktion) : "";
    if (!f || txt(p.gemeldet) || txt(p.abgerechnet)) continue;
    const k = normFunktion(f) || f; leer.set(k, (leer.get(k) || 0) + 1);
  }
  for (const [funktion, n] of leer) { const da = m.get(funktion); if (!da) m.set(funktion, { funktion, fehlt: n }); else da.fehlt = Math.max(da.fehlt, n); }
  return [...m.values()];
}

/** Le matériel d'une Schicht avec le Stand écrit au Wochenplan ; `offen` : il manque encore. La même liste pour le Wochenplan et l'Einsatzleitung. */
export const materialDerSchicht = (b, d) => liste(b.mat).filter((m) => istObj(m) && Number(m.tag ?? 0) === d && (txt(m.name) || txt(m.artikelId)))
  .map((m) => ({ name: txt(m.name) || "Material", menge: txt(m.menge), einheit: txt(m.einheit), status: txt(m.status), offen: MAT_OFFEN.test(txt(m.status)) }));

/** Les Schichten des semaines du plan retenues par `passt(g)` (défaut : la KW du contexte) ; null si le Wochenplan n'est pas lu. */
export function schichtenLesen(K, passt = null) {
  if (passt || !K.merk || !K.g || !K.unberuehrt()) return schichtenNeu(K, passt || ((w) => !!K.g && w.kw === K.g.kw));
  const k = `${K.wer}|${K.heute}|${K.uhr}|${K.g.kw}`, da = K.merk.schichten.get(k);
  if (da) { for (const [id, n] of da.folge) K.anzeige(id, n); return kopieVon(da.schichten); }
  const l = schichtenNeu(K, (w) => w.kw === K.g.kw); if (l) K.merk.schichten.set(k, { schichten: kopieVon(l), folge: folgeAus(K, l) });
  return l;
}
/** Les Kästen d'une Baustelle dans toutes les semaines lues : Set « montag|bi ». Seulement quand le plan est lu. */
export function kaestenVon(K, bauId) {
  const lies = () => schichtenNeu(K, () => true), je = (l) => { const m = new Map(); for (const s of l) { if (!m.has(s.bauId)) m.set(s.bauId, new Set()); m.get(s.bauId).add(`${s.montag}|${s.bi}`); } return m; };
  if (!K.merk) return je(lies()).get(bauId) || new Set();
  if (K.merk.kaesten) for (const [id, n] of K.merk.kaesten.folge) K.anzeige(id, n); else { const l = lies(); K.merk.kaesten = { je: je(l), folge: folgeAus(K, l) }; }
  return K.merk.kaesten.je.get(bauId) || new Set();
}
function schichtenNeu(K, passt) {
  if (!Array.isArray(K.q.weeks)) return null;
  const aus = [], worte = namenWorte(K.q.mitarbeiter);
  for (const w of K.q.weeks) {
    const g = istObj(w) ? kwGrenzen(isoTag(w.monday)) : null;
    if (!g || !passt(g)) continue;
    liste(w.blocks).forEach((b, bi) => {
      if (!istObj(b)) return;
      for (let d = 0; d < 7; d++) {
        const name = txt(liste(b.titles)[d]);
        if (!name) continue;
        const day = istObj(liste(b.days)[d]) ? b.days[d] : {};
        const [von, bis] = splitUhrzeit(day.uhrzeit || "");
        const s = { id: `schicht:${g.von}:${bi}-${d}`, montag: g.von, kw: g.kw, bi, d, datum: g.tage[d], baustelle: name, bauId: K.bauId(name),
          von: von || (/^\d{1,2}:\d{2}/.exec(txt(day.uhrzeit)) || [null])[0], bis: bis || null, lang: dauer(von, bis), je: netto(dauer(von, bis)), anr: txt(day.anr), pnr: txt(day.pnr),
          storniert: storniert(day), ausfall: ausfall(day), problem: /^problem$/i.test(txt(day.status)), planLn: isX(day.ln), ...(day.lnSchirm ? { lnSchirm: txt(day.lnSchirm) } : {}), spur: { F: "Früh", T: "Tag", S: "Spät", N: "Nacht" }[txt(b.spur).toUpperCase()] || null };
        Object.assign(s, schichtZeit({ datum: s.datum, von: s.von, bis: s.bis, heute: K.heute, uhr: K.uhr }));   // finie = passée (l'écran Durchführung), pas « datée d'hier »
        const zumPlan = geste(K, "oeffnen", "", { view: "plan", montag: g.von, objekt: { art: "kasten", bi } });
        s.auskunft = planAuskunft(b, d, { profil: K.profil, namen: worte, ziel: zumPlan && zumPlan.ziel, vorbei: s.vorbei || s.storniert || s.ausfall });
        const personen = [];
        liste(b.pers).forEach((r, pi) => {
          const p = istObj(r) && istObj(liste(r.perDay)[d]) ? r.perDay[d] : null;
          if (!p) return;
          const ab = txt(p.abgerechnet), nm = ab || txt(p.gemeldet);
          const maId = (ab ? txt(p.abMaId) : txt(p.maId)) || K.idVonName.get(norm(nm)) || null;
          if (!nm && !maId) return;
          const k = `${g.von}|${bi}|${d}|${pi}`;
          const best = K.bestaetigungen ? (K.bestaetigungen.get(k) || {}).st || null : null;
          const durch = K.durchfuehrung ? (K.durchfuehrung.get(k) || {}).st || "offen" : null;
          personen.push({ pi, maId, name: nm, anzeige: K.anzeige(maId, nm), sakra: istSakraFunktion(p.funktion) || istSakraFunktion(p.zweitfunktion),
            nachweis: traegtNachweis(p.funktion) || traegtNachweis(p.zweitfunktion), funktion: txt(p.funktion), auto: isX(p.auto),
            abwesend: !K.sperren || !maId ? null : K.sperren.has(`${maId}|${s.datum}`), ...(K.nachweise && maId && K.nachweise.has(`${g.von}|${bi}|${s.datum}|${maId}`) ? { nachweisZu: K.nachweise.get(`${g.von}|${bi}|${s.datum}|${maId}`) } : {}), bestaetigt: best === NG ? null : best, durch });
        });
        s.personen = personen;
        s.soll = sollNormalisieren(b.soll);
        s.sollFehlt = postenOffen(b, d);
        s.material = materialDerSchicht(b, d);
        const e = istObj(day.z) && istObj(day.z.einweisung) ? day.z.einweisung : null;
        s.einweisung = e && (e.pflicht === true || txt(e.status)) ? { status: txt(e.status) || null } : null;
        s.ln = lnVon(K, s);
        aus.push(s);
      }
    });
  }
  // la même personne à deux endroits à des heures qui se recouvrent
  const jeTag = new Map();
  for (const s of aus) if (!s.storniert && !s.ausfall) for (const p of s.personen) if (p.maId) { const k = `${p.maId}|${s.datum}`; if (!jeTag.has(k)) jeTag.set(k, []); jeTag.get(k).push([s, p]); }
  for (const l of jeTag.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const [a, pa] = l[i], [b, pb] = l[j];
    if (a === b) continue;
    const [av, bv] = [minuten(a.von), minuten(b.von)], [ad, bd] = [a.lang, b.lang];
    if (av == null || bv == null || ad == null || bd == null) continue;
    if (av < bv + bd * 60 && bv < av + ad * 60) { pa.doppelt = b.baustelle; pb.doppelt = a.baustelle; }
  }
  return aus;
}

const namenListe = (l) => { const n = [...new Set(l.map((p) => p.anzeige))]; return n.length > 3 ? `${n.slice(0, 3).join(", ")} und ${n.length - 3} weitere` : n.join(", "); };
/** Qui répond du Leistungsnachweis : les Sakras et BÜP de la Schicht, sinon toute l'équipe (règle de ln/logic.js). */
export function lnVerantwortlich(s) {
  const t = s.personen.filter((p) => p.nachweis);
  return t.length ? namenListe(t) : s.personen.length ? "das ganze Team" : null;
}

/**
 * Le jugement d'une Schicht : { zustand, grund, verantwortlich, bedingungen, stunden, gesten, fuenf }.
 * Une source non lue ne donne jamais « ok ».
 */
export function schichtUrteil(K, s) {
  const tot = s.storniert || s.ausfall, sperrt = s.vorbei ? "offen" : "blockiert", P = s.personen;
  const B = [];
  const dazu = (id, name, zustand, wer) => B.push({ id, name, zustand, wer });
  const fehlend = s.sollFehlt.reduce((n, f) => n + f.fehlt, 0) || (P.length ? 0 : 1);
  if (!tot) {
    if (!P.length) dazu("besetzt", "Besetzt: niemand eingeteilt", sperrt, "Einsatzleitung");
    else if (s.sollFehlt.length) dazu("besetzt", `Besetzt: es fehlt ${s.sollFehlt.map((f) => `${f.fehlt} × ${f.funktion}`).join(", ")}`, sperrt, "Einsatzleitung");
    else dazu("besetzt", `Besetzt: ${zahlWort(P.length, "Person", "Personen")}`, "ok", "Einsatzleitung");
    dazu("uhrzeit", s.je != null ? `Uhrzeit: ${s.von}–${s.bis}` : s.von ? `Uhrzeit: ab ${s.von}, das Ende fehlt` : "Uhrzeit: fehlt", s.je != null ? "ok" : "offen", "Einsatzleitung");
    if (P.length) {
      const weg = P.filter((p) => p.abwesend === true), unklar = P.filter((p) => p.abwesend === null);
      dazu("anwesend", weg.length ? `Abwesend: ${namenListe(weg)}` : unklar.length ? `Verfügbar: ${NG}` : "Verfügbar: alle", weg.length ? sperrt : unklar.length ? "ohne" : "ok", "Einsatzleitung");
      const dop = P.filter((p) => p.doppelt);
      if (dop.length) dazu("doppelt", `Doppelt eingeteilt: ${namenListe(dop)}, gleichzeitig auf ${[...new Set(dop.map((p) => p.doppelt))].join(", ")}`, sperrt, "Einsatzleitung");
      if (!s.vorbei && K.nachweise !== undefined) {   // la porte de l'app, au jour de la Schicht ; une Schicht faite n'est plus jugée
        const zu = P.filter((p) => p.nachweisZu === "ungueltig" && p.abwesend !== true), leer = P.filter((p) => p.nachweisZu === "unklar");
        if (zu.length) dazu("gilt", `Nachweis gilt nicht: ${namenListe(zu)}`, "blockiert", "Verwaltung");
        else dazu("gilt", K.nachweise === null || leer.length ? `Nachweise der Personen: ${NG}` : "Nachweise der Personen: gültig", K.nachweise === null || leer.length ? "ohne" : "ok", "Verwaltung");
      }
      const pl = planBedingung(K.q, s); if (pl) dazu("plan", pl.name, pl.zustand, "Einsatzleitung");
      const nein = P.filter((p) => p.bestaetigt === "abgelehnt"), neu = P.filter((p) => p.bestaetigt === "geaendert"), ja = P.filter((p) => p.bestaetigt === "bestaetigt"), best0 = P.filter((p) => p.bestaetigt == null);
      const warten = P.length - nein.length - neu.length - ja.length - best0.length;
      dazu("bestaetigt", nein.length ? `Bestätigt: ${namenListe(nein)} hat abgelehnt` : warten || neu.length ? `Bestätigt: ${ja.length} von ${P.length}${neu.length ? `, ${neu.length} nach einer Änderung neu zu bestätigen` : ""}`
        : best0.length ? `Bestätigt: ${NG}` : P.length === 1 ? "Bestätigt: ja" : `Bestätigt: alle ${P.length}`, nein.length ? sperrt : warten || neu.length ? "offen" : best0.length ? "ohne" : "ok", "Einsatzleitung");
      const mitAuto = P.filter((p) => p.auto).length;
      if (mitAuto) dazu("fahrt", `Fahrt: ${zahlWort(mitAuto, "Person", "Personen")} mit Auto`, "ok", "Fuhrpark");
    }
    if (s.einweisung) dazu("einweisung", `Einweisung: ${EINWEISUNG_TEXT[s.einweisung.status] || "vorgeschrieben, Stand fehlt"}`, /^(erfolgt|nachweis_erhalten)$/.test(s.einweisung.status || "") ? "ok" : "offen", "Einsatzleitung");
    if (s.material.length) { const o = s.material.filter((m) => m.offen); dazu("material", o.length ? `Material: ${o.map((m) => `${m.name} (${m.status})`).join(", ")}` : `Material: ${zahlWort(s.material.length, "Position", "Positionen")} geplant`, o.length ? "offen" : "ok", "Material"); }
    if (s.problem) dazu("problem", "Gemeldetes Problem in der Schicht", "offen", "Einsatzleitung");
    if (s.vorbei && P.length) {
      const da = P.filter((p) => p.durch === "durchgefuehrt").length, nicht = P.filter((p) => p.durch === "nicht_durchgefuehrt").length;
      dazu("durchgefuehrt", !K.durchfuehrung ? `Durchgeführt: ${NG}` : `Durchgeführt festgestellt: ${da} von ${P.length}${nicht ? `, ${nicht} nicht gearbeitet` : ""}`, !K.durchfuehrung ? "ohne" : da + nicht === P.length ? "ok" : "offen", "Einsatzleitung");
    }
    if (P.length && s.ln.st !== "spaeter") {
      const l = s.ln.st;
      dazu("nachweis", `Leistungsnachweis: ${l ? LN_TEXT[l] : NG}`, !l ? "ohne" : /^(akzeptiert|unterschrieben|entfaellt)$/.test(l) ? "ok" : l === "abgelehnt" ? "blockiert" : "offen",
        /^(eingereicht)$/.test(l || "") ? "LN-Management" : lnVerantwortlich(s));
    }
  }
  const schlimm = haltepunkt(B, s.vorbei);
  const zustand = tot ? "ohne" : schlimm ? schlimm.zustand : "ok";
  const grund = tot ? (s.storniert ? "Storniert: die Schicht findet nicht statt." : "Ausfall: es wurde nicht gearbeitet.") : schlimm ? `${schlimm.name}.` : null;
  const koepfe = P.length, leer = !tot && s.sollFehlt.length ? fehlend : 0;   // les heures comptées sont celles des personnes, comme « geplant » dans l'app ; celles des places vides sont dites à part
  const stunden = tot || s.je == null || !koepfe ? null : rund(s.je * koepfe);
  const stundenFehlt = !leer || s.je == null ? null : rund(s.je * leer);
  const gesten = tot ? [] : schichtGesten(K, s, B);
  const ja = P.filter((p) => p.bestaetigt === "bestaetigt").length;
  const pst = tot ? null : planStandVon(K.q, s), her = tot ? null : stundenHerkunft(K.q, s, !!K.durchfuehrung), vier = vierDatenVon(K.q, s);
  const sorten = sortenVon(K.q, s, { bestaetigungen: !!K.bestaetigungen, durchfuehrung: !!K.durchfuehrung }), wissen = wissenVon(K.q, s);
  return { ...(vier ? { vierDaten: vier } : {}), ...(sorten ? { sorten } : {}), ...(wissen ? { wissen } : {}),
    zustand, grund, verantwortlich: tot || !schlimm ? null : schlimm.wer, bedingungen: B.map((b) => ({ id: b.id, name: b.name, zustand: b.zustand })), stunden, gesten, koepfe,
    frist: tot || !schlimm || s.vorbei ? null : datum(s.datum),
    fuenf: {
      geplant: tot ? "Die Schicht war geplant und findet nicht statt." : `${datum(s.datum)}, ${s.von || "Uhrzeit fehlt"}${s.bis ? `–${s.bis}` : ""}, ${koepfe ? zahlWort(koepfe, "Person", "Personen") : leer ? "niemand eingeteilt" : `Zahl der Personen nicht eingetragen${s.je != null ? `, ${std(s.je)} je Person` : ""}`}${stunden != null ? `, ${std(stunden)} ohne die Pause` : ""}${leer ? `; ${leer} Posten offen${stundenFehlt != null ? ` (${std(stundenFehlt)})` : ""}` : ""}.${pst ? ` Stand: ${pst.text}.` : ""}`,
      getan: P.length ? `${zahlWort(P.length, "Person", "Personen")} eingeteilt: ${namenListe(P)}. Bestätigt: ${K.bestaetigungen ? `${ja} von ${P.length}` : NG}.` : "Niemand ist eingeteilt.",
      beweise: s.vorbei ? `Durchführung: ${K.durchfuehrung ? `${P.filter((p) => p.durch === "durchgefuehrt").length} von ${P.length} festgestellt` : NG}. Leistungsnachweis: ${s.ln.st ? LN_TEXT[s.ln.st] : NG}.${her ? ` ${her}` : ""}`
        : `Bestätigungen in der App: ${K.bestaetigungen ? ja : NG}. Der Leistungsnachweis kommt nach der Schicht.`,
      fehlt: B.filter((b) => b.zustand === "blockiert" || b.zustand === "offen").map((b) => b.name).join(" · ") || (B.some((b) => b.zustand === "ohne") ? B.filter((b) => b.zustand === "ohne").map((b) => b.name).join(" · ") : "Nichts."),
      geste: gesteSatz(gesten),
    },
  };
}

function schichtGesten(K, s, B) {
  const z = new Map(B.map((b) => [b.id, b.zustand])), nichtOk = (id) => z.has(id) && z.get(id) !== "ok" && z.get(id) !== "ohne";
  const kasten = { view: "plan", montag: s.montag, objekt: { art: "kasten", bi: s.bi } };
  const G = [];
  if (!s.vorbei) {
    if (nichtOk("besetzt")) G.push(geste(K, "besetzen", s.personen.length ? "Fehlende Person einteilen" : "Schicht besetzen", { ...kasten, bereich: "plan" }));
    if (nichtOk("anwesend") || nichtOk("doppelt") || nichtOk("gilt") || s.personen.some((p) => p.bestaetigt === "abgelehnt")) G.push(geste(K, "ersatz", "Ersatz einteilen", { ...kasten, bereich: "plan" }));
    if (nichtOk("gilt")) G.push(geste(K, "nachweis_erneuern", "Nachweis erneuern", { view: "dokumente", bereich: "verwaltung" }));
    if (nichtOk("uhrzeit")) G.push(geste(K, "uhrzeit", "Uhrzeit eintragen", { ...kasten, bereich: "plan" }));
    if (z.get("plan") === "offen") G.push(geste(K, "plan_senden", "Plan senden", { view: "plan", montag: s.montag, bereich: "plan" }));   // P11 : la condition n'existe que sous sa clé
    if (z.get("bestaetigt") === "offen") G.push(geste(K, "bestaetigung", "Bestätigung nachfassen", { view: "unbest", montag: s.montag, bereich: "bestaetigung" }));
    if (nichtOk("einweisung")) G.push(geste(K, "einweisung", "Einweisung eintragen", { ...kasten, bereich: "plan" }));
  } else {
    if (nichtOk("durchgefuehrt")) G.push(geste(K, "feststellen", "Durchführung feststellen", { view: "durchfuehrung", montag: s.montag, bereich: "durchfuehrung" }));
    G.push(...lnGesten(K, s));
  }
  if (nichtOk("material")) G.push(geste(K, "material", "Material klären", { view: "material", montag: s.montag, bereich: "material" }));
  if (nichtOk("problem")) G.push(geste(K, "problem", "Problem ansehen", kasten));
  const l = nurEchte(G);
  const schau = geste(K, "oeffnen", "Schicht im Wochenplan ansehen", kasten);
  return l.length ? l : nurEchte([schau]);
}

/** Les gestes d'un Leistungsnachweis dans SON état : rien pour un état fini ou pas encore dû. */
export function lnGesten(K, s) {
  const zu = (id, name, bereich) => geste(K, id, name, { view: "ln", montag: s.montag, bereich, objekt: { art: "kasten", bi: s.bi } });
  if (s.ln.st === "fehlt") return nurEchte([zu("ln_anfordern", "Leistungsnachweis anfordern", "ln_anforderung")]);
  if (s.ln.st === "abgelehnt") return nurEchte([zu("ln_nachfassen", "Korrektur nachfassen", "ln_anforderung")]);
  if (s.ln.st === "eingereicht") return nurEchte([zu("ln_pruefen", "Leistungsnachweis prüfen", "ln")]);
  if (s.ln.st === "abgeleitet") return nurEchte([zu("ln_unterschrift", "Unterschrift einholen", "ln_anforderung")]);
  return [];
}

/** « Mi » pour l'étiquette ; la date entière est dans la fiche. */
export const tagKurz = (s) => TAGE[s.d].slice(0, 2);
const LN_KURZ = { akzeptiert: "angenommen", unterschrieben: "unterschrieben", abgeleitet: "zu signieren", eingereicht: "zu prüfen", abgelehnt: "abgelehnt", fehlt: "fehlt" };
const nachts = (s) => { const v = minuten(s.von), b = minuten(s.bis); return v != null && (v >= 18 * 60 || (b != null && b < v)); };
/** La pièce où une Schicht se tient (_raeume.js) : là où son travail s'arrête. */
export const schichtRaum = (K, s, B) => raumNach(B, { tot: s.storniert || s.ausfall, vorbei: s.vorbei, heute: s.imGang });
/** La pièce d'une personne qui a des Schichten : son arrêt (le lit ne l'arrête pas), sinon l'état de ses jours. */
export function personRaum(K, x, B) {
  const E = x.einsaetze.map(([s]) => s);
  const raum = raumNach(B.filter((b) => b.id !== "bett"), { heute: E.some((s) => s.imGang) });
  return raum === "bereit" && E.length && E.every((s) => s.vorbei) ? "ablage" : raum;
}
/** L'objet « schicht » du contrat. */
export function schichtObjekt(K, s, { stufe = null, name = null } = {}) {
  const u = schichtUrteil(K, s); delete u.koepfe;
  const links = [];
  if (s.bauId) links.push(`baustelle:${s.bauId}`);
  for (const p of s.personen) if (p.maId && K.sieht(p.maId)) links.push(`mitarbeiter:${p.maId}`);
  const zeit = `${s.von || "Uhrzeit fehlt"}${s.bis ? `–${s.bis}` : ""}`, tot = s.storniert || s.ausfall;
  const leer = s.sollFehlt.reduce((n, f) => n + f.fehlt, 0) || (s.personen.length ? 0 : 1);
  return { id: s.id, art: "schicht", name: name || s.baustelle, stufe: stufe || schichtRaum(K, s, u.bedingungen), ...u, links, ...(s.auskunft.length ? { auskunft: s.auskunft } : {}), unter: `${datum(s.datum)}, ${zeit}${s.spur ? `, ${s.spur}` : ""}`, kurz: `${tagKurz(s)} · ${tot ? (s.storniert ? "storniert" : "Ausfall") : kurzVon(u.bedingungen, u.zustand, { vorbei: s.vorbei, sonst: s.von || "Zeit fehlt" })}`,
    bild: { nacht: nachts(s), steht: tot, leute: [...s.personen.map((p) => (p.abwesend || p.doppelt || (p.nachweisZu === "ungueltig" && !s.vorbei) || p.bestaetigt === "abgelehnt" ? "weg" : p.bestaetigt === "bestaetigt" ? "da" : "offen")), ...Array.from({ length: Math.min(4, leer) }, () => "leer")] }, weg: wegVon(u.bedingungen, { tot }) };
}

export const RANG = Object.freeze({ blockiert: 0, offen: 1, ohne: 2, ok: 3 });
/** Le pire état d'une liste ; « ohne » si vide. */
export const schlimmster = (l) => l.reduce((a, z) => (RANG[z] < RANG[a] ? z : a), l.length ? "ok" : "ohne");
/** Tri : le plus grave d'abord, puis le plus d'heures, puis le nom. */
export const nachDringlichkeit = (a, b) => RANG[a.zustand] - RANG[b.zustand] || (b.stunden || 0) - (a.stunden || 0) || a.name.localeCompare(b.name, "de");
export const TAG_STUFEN = (g) => TAGE.map((t, d) => ({ id: `tag-${d}`, name: g ? `${t} ${datum(g.tage[d])}` : t }));
/** La sortie du contrat ; `leer` = la phrase d'un lieu sans objet. */
export const modellBauen = ({ frage, achse = null, objekte = [], nichtGelesen = [], plan = null, alt = null, nur = null, ...rest }) => {
  const M = { frage, achse, objekte, nichtGelesen: [...new Set(nichtGelesen.map((n) => n.name))], ...rest };
  if (!plan) return M;
  return gebaeude(M, { plan, alt, nur, fehlt: new Set(nichtGelesen.map((n) => n.id)), wort: quelleName });
};   // des mots simples (contrat)
/** L'intérieur d'aujourd'hui (lesen/innen/<domaine>.js) : `alt` de l'hôte, sinon le même lecteur pur sur les mêmes sources. */
export const heutiges = (lesen, opt) => { if (opt.alt !== undefined) return opt.alt; if (istObj(opt.gelesen) && istObj(opt.gelesen.alt)) return opt.gelesen.alt; try { return lesen(istObj(opt.gelesen) ? opt.gelesen : {}, { profil: opt.profil, heute: opt.heute, kw: opt.kw, rechte: opt.rechte, selbst: opt.selbst, ziel: opt.ziel, ma: txt(opt.ma) || txt(opt.ziel) || null }); } catch { return null; } };
/** Un Ablauf en cours (un dossier de l'app), comme objet : où il en est, sa Frist ; le lecteur d'aujourd'hui a déjà retiré les motifs. */
export function vorgangObjekt(v, stufe, links = []) {
  const n = zahlOk(v.gesamt), f = zahlOk(v.fertig), fertig = n != null && n > 0 && f === n, frist = datum(v.frist) || null;
  return { id: `vorgang:${txt(v.ketteId)}`, art: "pruefung", name: `Ablauf ${txt(v.name) || "ohne Namen"}`, stufe, zustand: fertig ? "ok" : "offen", grund: fertig ? null : txt(v.schritt) ? `Nächster Schritt: ${txt(v.schritt)}.` : "Der Ablauf ist noch nicht fertig.", verantwortlich: fertig ? null : "wer den nächsten Schritt hat", frist: fertig ? null : frist, stunden: null, links,
    bedingungen: [{ id: "schritte", name: n != null && f != null ? `Schritte: ${f} von ${n} erledigt` : `Schritte: ${NG}`, zustand: fertig ? "ok" : "offen" }], gesten: [],
    fuenf: { geplant: n != null ? `${zahlWort(n, "Schritt", "Schritte")}.` : `Schritte: ${NG}.`, getan: f != null ? `${f} erledigt.` : `${NG}.`, beweise: "Der Ablauf in der App.", fehlt: fertig ? "Nichts." : txt(v.schritt) || "Die offenen Schritte.", geste: gesteSatz([]) } };
}
const zahlOk = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
export const verweigertModell = (frage) => modellBauen({ frage, achse: { art: "zustand", stufen: [] }, verweigert: true, leer: "Diesen Ort darf dein Profil nicht öffnen." });
export { txt, liste, istObj, isoTag, inKw, kwGrenzen, kwVon, namenListe };

/** Les personnes d'une liste de Schichten : [{ maId, name, anzeige, einsaetze: [[s, p]] }], une fois chacune. */
export function personenAus(schichten) {
  const m = new Map();
  for (const s of schichten) if (!s.storniert && !s.ausfall) for (const p of s.personen) {
    const k = p.maId || `name:${norm(p.name)}`;
    if (!m.has(k)) m.set(k, { key: k, maId: p.maId, name: p.name, anzeige: p.anzeige, einsaetze: [] });
    m.get(k).einsaetze.push([s, p]);
  }
  return [...m.values()];
}

/** Le jugement d'une personne sur SES Schichten de la semaine (jamais une note, jamais le motif d'une absence). */
export function personUrteil(K, x, { bett = undefined } = {}) {
  const E = x.einsaetze, B = [], offen = E.filter(([s]) => !s.vorbei), n = E.length;
  const tage = (l) => [...new Set(l.map(([s]) => datum(s.datum)))].join(", ");
  const dazu = (id, name, zustand) => B.push({ id, name, zustand });
  dazu("eingeteilt", `Eingeteilt: ${zahlWort(n, "Schicht", "Schichten")}`, n ? "ok" : "ohne");
  if (n) {
    const weg = E.filter(([, p]) => p.abwesend === true), wegNoch = weg.filter(([s]) => !s.vorbei), unklar = E.some(([, p]) => p.abwesend === null);
    dazu("anwesend", weg.length ? `Abwesend am ${tage(weg)}` : unklar ? `Verfügbar: ${NG}` : "Verfügbar: an allen Tagen", wegNoch.length ? "blockiert" : weg.length ? "offen" : unklar ? "ohne" : "ok");
    const ja = E.filter(([, p]) => p.bestaetigt === "bestaetigt").length, nein = E.filter(([, p]) => p.bestaetigt === "abgelehnt"), leer = E.filter(([, p]) => p.bestaetigt == null).length;
    dazu("bestaetigt", nein.length ? `Bestätigt: abgelehnt am ${tage(nein)}` : leer === n ? `Bestätigt: ${NG}` : `Bestätigt: ${ja} von ${n}`,
      nein.some(([s]) => !s.vorbei) ? "blockiert" : ja + nein.length + leer < n ? "offen" : leer ? "ohne" : "ok");   // eine Absage ist eine Antwort : ist die Schicht vorbei, ist daran nichts mehr offen (JUMEAU-2, 25.12.)
    const dop = E.filter(([, p]) => p.doppelt);
    if (dop.length) dazu("doppelt", `Zwei Schichten gleichzeitig am ${tage(dop)}`, dop.some(([s]) => !s.vorbei) ? "blockiert" : "offen");
    const zu = E.filter(([s, p]) => !s.vorbei && p.nachweisZu === "ungueltig");
    if (zu.length) dazu("gilt", `Nachweis gilt nicht am ${tage(zu)}`, "blockiert");
    if (bett !== undefined) dazu("bett", bett === null ? `Unterkunft: ${NG}` : bett ? `Unterkunft: ${bett}` : "Unterkunft: keine gebucht", bett === null || !bett ? "ohne" : "ok");
    const zeigt = E.filter(([s, p]) => (p.nachweis || lnVerantwortlich(s) === "das ganze Team") && s.vorbei && /^(fehlt|abgelehnt)$/.test(s.ln.st || ""));
    if (zeigt.length) dazu("nachweis", `Leistungsnachweis offen vom ${tage(zeigt)}`, "offen");
  }
  const pflicht = B.filter((b) => b.id !== "bett");   // sans logement réservé, la personne peut travailler : cela se dit, cela ne juge pas
  const schlimm = ["blockiert", "offen", "ohne"].map((z) => pflicht.find((b) => b.zustand === z)).find(Boolean);
  const zustand = schlimm ? schlimm.zustand : "ok";
  const stunden = summe(E.map(([s]) => s.je));
  const erste = offen[0] ? offen[0][0] : null, montag = E[0] ? E[0][0].montag : K.g && K.g.von;
  const z = new Map(B.map((b) => [b.id, b.zustand]));
  const problem = E.find(([s, p]) => !s.vorbei && (p.abwesend === true || p.bestaetigt === "abgelehnt" || p.doppelt || p.nachweisZu === "ungueltig"));
  const lnOffen = E.find(([s, p]) => (p.nachweis || lnVerantwortlich(s) === "das ganze Team") && s.vorbei && /^(fehlt|abgelehnt)$/.test(s.ln.st || "")); const gesten = nurEchte([
    problem && geste(K, "ersatz", "Ersatz einteilen", { view: "plan", montag: problem[0].montag, objekt: { art: "kasten", bi: problem[0].bi }, bereich: "plan" }),
    z.get("bestaetigt") === "offen" && offen.length ? geste(K, "bestaetigung", "Bestätigung nachfassen", { view: "unbest", montag, bereich: "bestaetigung" }) : null,
    z.get("nachweis") === "offen" ? geste(K, "ln_anfordern", "Leistungsnachweis anfordern", { view: "ln", montag: lnOffen ? lnOffen[0].montag : montag, bereich: "ln_anforderung", objekt: lnOffen ? { art: "kasten", bi: lnOffen[0].bi } : null }) : null,
    x.maId ? geste(K, "akte", "Personalakte ansehen", { view: "bestaetigungen", objekt: { art: "person", id: x.maId } }) : null,
  ]);
  const echte = B.filter((b) => b.zustand === "blockiert" || b.zustand === "offen");
  const ohne = B.filter((b) => b.zustand === "ohne" && b.id !== "bett");
  // C2 O5 : les Schichten À VENIR qui attendent encore une réponse. « Bestätigt: 0 von 4 » compte aussi les passées, et un refus est une réponse
  const antwortFehlt = K.bestaetigungen ? offen.filter(([, p]) => p.abwesend !== true && p.bestaetigt != null && p.bestaetigt !== "bestaetigt" && p.bestaetigt !== "abgelehnt").map(([s]) => s.id) : null;
  return { zustand, ...(antwortFehlt ? { antwortFehlt } : {}), grund: schlimm && n ? `${schlimm.name}.` : null, verantwortlich: schlimm && n ? (schlimm.id === "nachweis" ? x.anzeige : schlimm.id === "gilt" ? "Verwaltung" : "Einsatzleitung") : null,
    frist: n && zustand !== "ok" && erste ? datum((problem ? problem[0] : erste).datum) : null, stunden, bedingungen: B, gesten,
    fuenf: {
      geplant: n ? `${zahlWort(n, "Schicht", "Schichten")} auf ${[...new Set(E.map(([s]) => s.baustelle))].join(", ")}${stunden != null ? `, ${std(stunden)} ohne die Pause` : ""}.` : "Diese Woche ist nichts geplant.",
      getan: n ? `Vorbei: ${n - offen.length} von ${n}. Festgestellt: ${K.durchfuehrung ? E.filter(([, p]) => p.durch === "durchgefuehrt").length : NG}.` : "Nichts.",
      beweise: n ? `Bestätigungen: ${K.bestaetigungen ? `${E.filter(([, p]) => p.bestaetigt === "bestaetigt").length} von ${n}` : NG}.` : "Keine nötig.",
      fehlt: (echte.length ? echte : ohne).map((b) => b.name).join(" · ") || "Nichts.",
      geste: gesteSatz(gesten),
    } };
}

/** L'objet « beleg » (Leistungsnachweis d'une Schicht passée). */
export function lnObjekt(K, s, stufe) {
  const st = s.ln.st, warte = !s.personen.length || /^(spaeter|entfaellt)$/.test(st || ""), zustand = warte ? "ohne" : !st ? "ohne" : /^(akzeptiert|unterschrieben)$/.test(st) ? "ok" : st === "abgelehnt" ? "blockiert" : "offen";
  const unbest = s.personen.filter((p) => p.bestaetigt && p.bestaetigt !== "bestaetigt").length;
  const gesten = lnGesten(K, s), stunden = s.je == null ? null : rund(s.je * s.personen.length);
  const wer = st === "eingereicht" ? "LN-Management" : lnVerantwortlich(s);
  const B = [
    { id: "gearbeitet", name: K.durchfuehrung ? `Gearbeitet: ${s.personen.filter((p) => p.durch === "durchgefuehrt").length} von ${s.personen.length} festgestellt` : `Gearbeitet: ${NG}`, zustand: !K.durchfuehrung ? "ohne" : s.personen.every((p) => p.durch !== "offen") ? "ok" : "offen" },
    { id: "bestaetigt", name: !K.bestaetigungen ? `Schicht bestätigt: ${NG}` : unbest ? `Schicht bestätigt: ${unbest} noch offen` : "Schicht bestätigt: ja", zustand: !K.bestaetigungen ? "ohne" : unbest ? "offen" : "ok" },
    { id: "eingereicht", name: `Eingereicht: ${!st ? NG : st === "fehlt" ? "nein" : st === "abgeleitet" ? "aus dem Plan erstellt" : s.ln.gedeckt ? "ja, mit einem Nachweis für mehrere Tage" : `ja${s.ln.am ? `, am ${datum(s.ln.am)}` : ""}`}`, zustand: !st ? "ohne" : st === "fehlt" ? "offen" : "ok" },
    ...(st && st !== "fehlt" ? [{ id: "zugeordnet", name: `Zugeordnet: Schicht vom ${datum(s.datum)}`, zustand: "ok" }] : []),
    { id: "geprueft", name: `Geprüft: ${!st ? NG : zustand === "ok" ? "ja" : st === "abgelehnt" ? "abgelehnt" : "noch nicht"}`, zustand: !st ? "ohne" : zustand === "ok" ? "ok" : st === "abgelehnt" ? "blockiert" : "offen" },
    ...(zustand === "ok" ? [{ id: "angenommen", name: `Angenommen: ${LN_TEXT[st]}`, zustand: "ok" }] : []),
  ];
  return { id: `ln:${s.montag}:${s.bi}-${s.d}`, art: "beleg", name: s.baustelle, titel: `Leistungsnachweis ${s.baustelle}, ${datum(s.datum)}`, kurz: `Nachweis ${datum(s.datum)} · ${warte ? (s.vorbei || s.storniert || s.ausfall ? "nicht nötig" : "kommt noch") : !st ? NG : LN_KURZ[st]}`, stufe, zustand,
    grund: warte ? (s.storniert || s.ausfall ? "Nicht nötig: die Schicht fand nicht statt." : !s.personen.length ? (s.vorbei ? "Nicht nötig: niemand war eingeteilt." : "Noch niemand eingeteilt.") : "Erst nach der Schicht fällig.") : !st ? `Leistungsnachweis: ${NG}.` : st === "abgelehnt" ? (s.ln.motiv ? `Abgelehnt: ${s.ln.motiv}` : s.ln.motivZu ? "Abgelehnt. Den Grund zeigt dein Profil nicht." : "Abgelehnt, ohne Begründung.") : zustand === "ok" ? null : `Leistungsnachweis ${LN_TEXT[st]}.`,
    verantwortlich: zustand === "ok" || warte ? null : wer, frist: null, stunden: stunden || null, links: nurEchte([s.id, s.bauId && `baustelle:${s.bauId}`]), bedingungen: warte ? [{ id: "faellig", name: s.vorbei || s.storniert || s.ausfall ? "Kein Nachweis nötig" : `Fällig nach dem ${datum(s.datum)}`, zustand: "ohne" }] : B, gesten,
    fuenf: { geplant: `Ein Nachweis für ${stunden != null ? std(stunden) : "die Schicht"} am ${datum(s.datum)}${wer && st !== "eingereicht" ? `, von: ${wer}` : ""}.`,
      getan: st === "fehlt" ? "Noch nichts eingereicht." : st ? `Der Nachweis ist ${LN_TEXT[st]}.` : `${NG}.`,
      beweise: zustand === "ok" ? "Der angenommene Nachweis liegt vor." : st === "eingereicht" ? "Die eingereichte Datei liegt vor." : "Kein gültiger Nachweis.",
      fehlt: B.filter((b) => b.zustand !== "ok").map((b) => b.name).join(" · ") || "Nichts.", geste: gesteSatz(gesten),
      ...(warte ? { geplant: s.vorbei || s.storniert || s.ausfall ? "Kein Nachweis nötig." : `Ein Nachweis nach der Schicht am ${datum(s.datum)}.`, getan: "Nichts.", beweise: "Keine.", fehlt: s.vorbei || s.storniert || s.ausfall ? "Nichts." : "Zuerst die Schicht." } : {}) } };
}
/** Une Schicht qui doit un Leistungsnachweis maintenant : passée, tenue, avec une équipe. */
export const lnFaellig = (s) => s.vorbei && !s.storniert && !s.ausfall && s.personen.length > 0;
