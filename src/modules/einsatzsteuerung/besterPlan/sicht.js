// ============================================================
//  24.12.2026 · LE MEILLEUR PLAN AVANT « PLAN SENDEN » — ce que la ligne dit, à partir du résultat de `vorschlagen`
//  (optimum/zwillingModell.js : le calcul de « Der beste Plan » du Zwilling). PUR : rien n'est recalculé ici, aucun
//  deuxième moteur ; les heures et le titre sont ceux du moteur, mot pour mot.
// ============================================================
import { funktionsName } from "../../../lib/funktionen.js";
import { planUngeprueftAn } from "./schalter.js";
const L = (x) => (Array.isArray(x) ? x : []);
const txt = (x) => (x == null ? "" : String(x)).trim();
const gross = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
/** Les profils que la feuille « Übernehmen » connaît (planspielFassung/geste/vertrag.js, PROFILE) : jamais la paie. */
const PROFILE = ["einsatzleiter", "teamleiter", "projektmanager", "fuhrpark", "fahrgemeinschaft", "material", "lnb", "verwaltung", "qm", "unterkunft", "kraftstoff", "statistiker", "chefin"];
const ORT = /^([^|]{3,40})\|(\d{1,3})\|([0-6])$/;

/** La phrase d'un pas, telle que le moteur l'écrit : « 200 HELFER auf „Ort“, Fr 25.12.2026, 07:00–15:00 Uhr ». → ses morceaux, ou null. */
const PAS = /^(.*?)\s*(?:auf|für)\s*„([^“]+)“,\s*(\S+)\s+(\d{2}\.\d{2}\.)\d{4},\s*(\d{2}):(\d{2})–(\d{2}):(\d{2})\s*Uhr/;
const uhr = (h, m) => (m === "00" ? h : `${h}:${m}`);
export function pasLesen(text) {
  const m = PAS.exec(txt(text)); if (!m) return null;
  return { was: m[1].trim(), ort: m[2], tag: `${m[3]} ${m[4]}`, zeit: `${uhr(m[5], m[6])}–${uhr(m[7], m[8])} Uhr` };
}
/** « 200 HELFER » → « Helfer » : le nom de la fonction, sans son numéro. */
export function funktionOhneNummer(was) {
  const m = /^(\d{2,4})\s+(.*)$/.exec(txt(was)); if (!m) return txt(was);
  return funktionsName(m[1]) || m[2];
}
/** Ce qui reste à confirmer, en mots simples, avec le geste quand l'app en a un. */
function klaerung(t, wer) {
  const s = txt(t), vor = (wer || "").split(" ")[0] || "die Person";
  if (/kein Bett/.test(s)) return { text: `Für ${wer || "die Person"} ist noch kein Bett gefunden.`, geste: { label: "Bett suchen", view: "unterkunft" } };
  if (/Verfügbarkeit nicht erklärt|nicht zugesagt/.test(s)) return { text: `${wer || "Die Person"} hat noch nicht zugesagt. Die Anfrage geht mit „Plan senden“ hinaus.`, geste: null, kurz: `${vor} fragen` };
  if (/Nachweis/.test(s)) return { text: `${wer ? `${wer}: ` : ""}Der Nachweis für diese Funktion ist noch nicht geprüft.`, geste: null };
  return { text: `${wer ? `${wer}: ` : ""}${s.charAt(0).toUpperCase()}${s.slice(1)}${/[.!?]$/.test(s) ? "" : "."}`, geste: null };
}

/** id → nom, depuis les Stammdaten lues par l'app ; « name:… » : une personne sans fiche, son nom est dans l'id. */
export function namenAus(stand) {
  const m = new Map();
  for (const p of L(stand && stand.sd && stand.sd.mitarbeiter)) if (p && p.id != null && txt(p.name)) m.set(String(p.id), txt(p.name));
  return (id) => { const s = txt(id); return m.get(s) || (s.startsWith("name:") ? s.slice(5) : ""); };
}
export function fahrzeugeAus(stand) {
  const m = new Map();
  const fp = stand && stand.fuhrpark;   // { fahrzeuge, zuordnungen } (v2/anschluss/zusatz.js)
  for (const f of L(fp && fp.fahrzeuge)) if (f && f.id != null) m.set(String(f.id), txt(f.kennzeichen) || txt(f.name) || txt(f.bezeichnung) || String(f.id));
  return (id) => m.get(txt(id)) || "";
}

/** Le pas d'une ligne, à l'écran : rien n'est encore inscrit (le Chef, 26.12). `tut` garde ses mots : le dossier du Smart en fait son empreinte (smartDossier.js#fassung). PUR. */
export const tutWort = (t) => txt(t).replace(/^springt ein als (.+)$/, "könnte als $1 einspringen").replace(/^fährt (.+)$/, "könnte $1 fahren");

/**
 * @param V       le résultat de `vorschlagen` (ou null : rien n'est lu)
 * @param titelVon (option) => son titre, comme dans la ville (direkt/teile/motoren.js#optionsTitel)
 * @returns null (rien à dire : pas lu, ou toute la semaine est couverte)
 *        | { art: "bester", satz }                       rien de mieux n'existe aujourd'hui
 *        | { art: "besser", satz, gerettet, titel, schritte: [{ nr, text, person, fahrzeug, offen: [texte], schichtId, personId, fahrzeugId }], fehlt: [{ text, profil }] }
 */
export function besterPlanSicht(V, { name = () => "", fahrzeug = () => "", titelVon = (o) => o.titel, wochenTag = "", kommend = false } = {}) {
  if (!V || V.gelesen !== true || !V.lage || !V.lage.danach) return null;
  if (!(V.lage.danach.minutenOffen > 0)) return null;
  const o = L(V.optionen)[0];
  if (!o || !(o.minutenGerettet > 0)) return { art: "bester", satz: "Dein Plan ist der beste, der heute geht." };
  const titel = gross(txt(titelVon(o))).replace(/\.$/, "");
  const schritte = L(o.schritte).map((s, i) => ({ nr: i, text: txt(s.text), person: s.personId != null ? name(s.personId) : "", fahrzeug: s.fahrzeugId != null ? fahrzeug(s.fahrzeugId) : "",
    offen: L(s.zuBestaetigen).map(txt).filter(Boolean), schichtId: txt(s.schichtId), personId: s.personId != null ? txt(s.personId) : "", fahrzeugId: s.fahrzeugId != null ? txt(s.fahrzeugId) : "" }));
  const fehlt = L(o.handarbeit).map((h) => ({ text: txt(h.text), profil: txt(h.profil) })).filter((h) => h.text);
  // UNE LIGNE PAR PERSONNE ET PAR JOUR (pas par ressource) : la personne qui entre, son lit, le véhicule qu'elle conduit.
  const je = new Map(), klaeren = [], gesehen = new Set();
  const merken = (k) => { const key = `${k.text}|${k.geste ? k.geste.view : ""}`; if (!gesehen.has(key)) { gesehen.add(key); klaeren.push(k); } };
  for (const s of schritte) {
    const p = pasLesen(s.text), id = `${s.schichtId}|${s.personId || `fz:${s.fahrzeugId}`}`;
    if (!je.has(id)) je.set(id, { id, nrs: [], tag: p ? p.tag : "", zeit: p ? p.zeit : "", ort: p ? p.ort : "", wer: s.person || s.fahrzeug || "", tut: [], danach: !!wochenTag && !!s.schichtId && !s.schichtId.startsWith(`${wochenTag}|`) });
    const z = je.get(id); z.nrs.push(s.nr);
    const tut = s.fahrzeugId ? `${s.person ? "fährt" : "Fahrzeug"} ${s.fahrzeug || ""}`.trim() : !p ? s.text : /^Bett suchen/.test(s.text) ? "Bett suchen" : /^Bett/.test(s.text) ? "Bett ist frei" : `springt ein als ${funktionOhneNummer(p.was)}`;
    if (!z.tut.includes(tut)) z.tut.push(tut);
    for (const t of s.offen) for (const teil of t.split(/;\s*/)) merken(klaerung(teil, s.fahrzeugId ? s.fahrzeug : s.person));
  }
  // « Zuerst die Abwesenheit eintragen » : pour qui (la personne remplacée, dans les gestes du moteur), et le bouton
  const abwesend = [...new Set(L(o.aktionen).map((a) => txt(a && a.werte && a.werte.abwesender)).filter(Boolean))];
  for (const h of fehlt) {
    if (/^Zuerst die Abwesenheit eintragen/.test(h.text)) merken({ text: abwesend.length ? `Zuerst die Abwesenheit von ${abwesend.join(" und ")} eintragen. Sonst nimmt die App den Ersatz nicht an.` : h.text, geste: { label: "Abwesenheit eintragen", view: "abwesenheiten" } });
    else if (/^Unterkunft suchen/.test(h.text)) { if (![...gesehen].some((k) => k.endsWith("|unterkunft"))) merken({ text: h.text, geste: { label: "Bett suchen", view: "unterkunft" } }); }
    else merken({ text: h.text, geste: null });
  }
  // le moteur compte aussi le lundi d'après (son monde va jusque-là) : la carte le DIT, « Plan senden » n'envoie que la semaine affichée
  const spaeter = [...je.values()].filter((z) => z.danach), tage = [...new Set(spaeter.map((z) => z.tag).filter(Boolean))];
  const hinweis = spaeter.length ? `Davon ${spaeter.length === 1 ? "ein Schritt" : `${spaeter.length} Schritte`} nach dieser Woche${tage.length ? ` (${tage.join(", ")})` : ""}. „Plan senden“ sendet nur diese Woche.` : kommend && schritte.some((s) => s.fahrzeugId) ? "Jetzt wechselt noch kein Fahrzeug: Der Fuhrpark bekommt eine Aufgabe für den Tag." : "";
  return { art: "besser", ...(kommend ? { kommend: true } : {}), gerettet: o.stunden.gerettet, zahl: `+${o.stunden.gerettet}`, titel, hinweis, warum: txt(V.ueberblick), satz: `Besserer Plan möglich: ${o.stunden.gerettet} mehr besetzt.${titel ? ` ${titel}.` : ""}`,
    schritte, fehlt, zeilen: [...je.values()], klaeren };
}

/**
 * Le message pour la feuille « Übernehmen » de l'app (planspielFassung/geste/vertrag.js) : seulement les pas cochés.
 * La page n'écrit rien : l'app relit tout, montre sa liste, un humain dit Ja, et « Rückgängig » est le sien.
 * @returns le message, ou null si l'app ne saurait pas retrouver une Schicht.
 */
export function gesteAus(V, sicht, { aus = new Set(), ruf, stand = "" } = {}) {
  const o = L(V && V.optionen)[0]; if (!o || !sicht || sicht.art !== "besser") return null;
  // l'option rendue ne porte plus son détail (`_o` est retiré par SIMKERN) : la Baustelle et la fonction sont dans la phrase du pas,
  // écrite par le moteur (« 200 HELFER auf „Ort“, Fr 25.12.2026, … ») ; l'heure vient de la semaine quand la Schicht y est.
  const woche = new Map(L(o.woche).map((x) => [txt(x.schichtId), x]));
  const bauVon = (s) => { const m = /„([^“]+)“/.exec(s.text), z = woche.get(s.schichtId); return txt(m ? m[1] : z && z.baustelle); };
  const je = new Map(), offen = [], spaeterFz = new Map();
  const weg = new Set(L(sicht.zeilen).filter((z) => aus.has(z.id)).flatMap((z) => z.nrs));   // une ligne décochée emporte tous ses pas
  for (const s of sicht.schritte) {
    if (aus.has(s.nr) || weg.has(s.nr) || !s.schichtId) continue;
    if (!ORT.test(s.schichtId)) return null;
    const z = woche.get(s.schichtId), bau = bauVon(s);
    if (!bau) return null;
    if (!je.has(s.schichtId)) je.set(s.schichtId, { id: s.schichtId, bau, von: z && z.segment ? z.segment.von : null, personen: [], fahrzeug: null });
    const e = je.get(s.schichtId);
    if (s.fahrzeugId) {   // le pas d'un véhicule : sa personne est le conducteur, jamais une case de l'équipe
      if (!s.fahrzeug) return null;
      if (sicht.kommend) {   // 25.12.2026 : ein Wechsel gilt in der App sofort ; für eine kommende Woche nähme er heute jemandem das Fahrzeug. Darum eine Aufgabe an den Fuhrpark, mit dem Tag.
        const p = pasLesen(s.text), k = `${s.fahrzeugId}|${s.personId}|${bau}`; if (!spaeterFz.has(k)) spaeterFz.set(k, { s, bau, tage: [] }); if (p && !spaeterFz.get(k).tage.includes(p.tag)) spaeterFz.get(k).tage.push(p.tag); if (!je.get(s.schichtId).personen.length) je.delete(s.schichtId); continue;
      }
      e.fahrzeug = { name: s.fahrzeug, id: s.fahrzeugId, ...(s.person ? { fahrer: s.person } : {}), ...(s.personId && !s.personId.startsWith("name:") ? { fahrerId: s.personId } : {}) };
      for (const t of s.offen) offen.push({ profil: "fuhrpark", name: "Fahrzeug", z: "w", titel: `${s.fahrzeug}: ${t}`, text: `${s.fahrzeug}: ${t}`, ids: [s.schichtId] });
      continue;
    }
    if (!s.personId) continue;
    if (/^Bett /.test(s.text)) {   // un lit n'est pas une case du plan : l'app le dit avant le Ja (une seule fois : le moteur le dit souvent déjà dans « Fehlt noch »)
      if (/^Bett suchen/.test(s.text) && !sicht.fehlt.some((h) => h.profil === "unterkunft")) offen.push({ profil: "unterkunft", name: "Unterkunft", z: "f", titel: "Bett fehlt", text: `${s.person || "Die Person"}: ${s.text}.`, ids: [s.schichtId] });
      continue;
    }
    if (!s.person) return null;
    const fm = /^(.+?) auf „/.exec(s.text);
    if (!e.personen.some((p) => p.name === s.person)) e.personen.push({ name: s.person, id: s.personId.startsWith("name:") ? "" : s.personId, funktion: txt(fm && fm[1]) });
    for (const t of s.offen) for (const teil of t.split(/;\s*/)) {   // les mots de la carte, pas ceux du moteur (« Nachweis für 200 »)
      if (/Verfügbarkeit nicht erklärt|nicht zugesagt/.test(teil)) continue;   // la feuille le dit elle-même (« hat noch nicht zugesagt »)
      const k = klaerung(teil, s.person).text.replace(/\.$/, "");
      if (!offen.some((x) => x.text === k)) offen.push({ profil: "einsatzleiter", name: "Qualifikation", z: "w", titel: k, text: k });
    }
  }
  for (const { s, bau, tage } of spaeterFz.values()) offen.push({ profil: "fuhrpark", name: "Fahrzeug", z: "f", titel: `${s.fahrzeug} für „${bau}“${tage.length ? `, ${tage[0]}` : ""}`, text: `${s.fahrzeug} für „${bau}“${s.person ? ` an ${s.person} geben` : " einplanen"}${tage.length ? `: ${tage.join(", ")}` : ""}` });
  const fuerWen = L(sicht.klaeren).map((k) => k.text).find((x) => /^Zuerst die Abwesenheit von /.test(x));   // la feuille dit pour qui, comme la carte
  // Ein Teil abgewählt (24.12., Fahrzeug allein gespielt) : was nur zu den abgewählten Schritten gehört, wird keine Aufgabe ; Titel und « Warum » sagen, was wirklich übernommen wird.
  const raus = (s) => aus.has(s.nr) || weg.has(s.nr), teil = sicht.schritte.some(raus), wo = (t) => (/„[^“]+“, [^:]*\d{4}, \d\d:\d\d–\d\d:\d\d/.exec(t) || [""])[0], bleibtWo = new Set(sicht.schritte.filter((s) => !raus(s)).map((s) => wo(s.text)).filter(Boolean)), menschen = new Set([...je.values()].flatMap((e) => e.personen.map((p) => p.name))), autos = new Set([...[...je.values()].filter((e) => e.fahrzeug).map((e) => e.fahrzeug.id), ...[...spaeterFz.values()].map((x) => x.s.fahrzeugId)]);
  const gehoert = (h) => !teil || (h.profil === "unterkunft" || /^Zuerst die Abwesenheit/.test(h.text) ? menschen.size > 0 : !wo(h.text) || bleibtWo.has(wo(h.text)));
  const titel = teil ? [menschen.size && `${menschen.size} ${menschen.size === 1 ? "Person könnte" : "Personen könnten"} einspringen`, autos.size && `${autos.size} ${autos.size === 1 ? "Fahrzeug würde" : "Fahrzeuge würden"} wechseln`].filter(Boolean).join(", ") || sicht.titel : sicht.titel;
  for (const h of sicht.fehlt) if (PROFILE.includes(h.profil) && gehoert(h)) offen.push({ profil: h.profil, text: (fuerWen && /^Zuerst die Abwesenheit eintragen/.test(h.text) ? fuerWen : h.text).replace(/\.$/, "") });   // la feuille met elle-même le point
  const schichten = [...je.values()].filter((s) => s.personen.length || s.fahrzeug), da = new Set(schichten.map((s) => s.id));
  const bleibt = offen.filter((x) => !Array.isArray(x.ids) || x.ids.some((i) => da.has(i)));   // rien d'annoncé pour une Schicht qui ne part pas
  if (!schichten.length && !spaeterFz.size) return null;
  return { kanal: "josan-planspiel", v: 1, art: "uebernehmen", ruf, titel: `${teil ? "Teil des besseren Plans" : "Besserer Plan"}: ${titel}`.slice(0, 120), grund: teil ? "Du hast nur einen Teil des Plans gewählt. Wie viele Stunden dieser Teil allein rettet, ist nicht gerechnet." : sicht.warum || "", ...(stand ? { stand } : {}), schichten, offen: bleibt };   // « Warum » : la raison du moteur, pas le titre redit
}

/** Le lundi (JJJJ-MM-TT) du jour de Berlin. */
export function montagHeute(jetzt = Date.now()) {
  const d = new Date(`${heuteBerlin(jetzt)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
export const heuteBerlin = (jetzt = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(jetzt));
const TAGE_KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
/**
 *  24.12.2026 · Les Schichten sans personne ET sans fonction, à partir d'aujourd'hui (lib/planung/wochenVorschlag.js#schichtenOhneFunktion).
 *  Le moteur ne peut pas les compter (sans fonction, pas d'heures ni de candidat) : la carte et Josan le disent, pour que « der beste Plan » ne se dise jamais complet à tort.
 *  → null | { zahl, satz, zeilen:[« Fr 25.12. · 14:00–22:30 · Ort »] }
 */
export function ohneFunktionSicht(posten, { heute = heuteBerlin(), kommend = false } = {}) {
  const l = L(posten).filter((p) => p && p.ohneFunktion && (!p.datum || p.datum >= heute));
  if (!l.length) return null;
  const tag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); return Number.isNaN(d.getTime()) ? "" : `${TAGE_KURZ[d.getUTCDay()]} ${iso.slice(8, 10)}.${iso.slice(5, 7)}.`; };
  return { zahl: l.length, satz: `${l.length === 1 ? "1 Schicht hat" : `${l.length} Schichten haben`} ${kommend ? "in dieser Woche" : "ab heute"} niemanden und keine Funktion. Erst die Funktion eintragen, dann kann die App sie besetzen.`,
    zeilen: l.map((p) => [p.datum ? tag(p.datum) : "", txt(p.uhrzeit), txt(p.baustelle) || "ohne Titel"].filter(Boolean).join(" · ")) };
}
/**
 *  26.12.2026 · Was der Rechner nicht prüfen konnte, steht neben der Zahl : ohne Dokumente hält er eine Schicht für besetzt, der ein Nachweis fehlt.
 *  Die medizinischen allein (nachweise1226.js) : ihr eigener Satz. → "" | Satz
 */
export const MEDIZIN_QUELLE = "Medizinische Nachweise";
const NACHWEIS_QUELLEN = ["Qualifikationen", "Mitarbeiter-Dokumente", "Schulungen"];
export function ohneNachweise(V) {
  if (!planUngeprueftAn() || !V || V.gelesen !== true) return "";
  const fehlt = L(V.nichtGelesen).map(txt);
  return fehlt.some((q) => NACHWEIS_QUELLEN.includes(q)) ? "Ohne Nachweise gerechnet. Es können mehr Stunden offen sein."
    : fehlt.includes(MEDIZIN_QUELLE) ? "Medizinische Nachweise sind nicht geprüft. Es können mehr Stunden offen sein." : "";
}
