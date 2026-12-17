// ============================================================
//  V2 · §11 — LE TRAVAIL DES PROFILS (clé concept:v2_szenario_1216, AUS).
//  Module PUR : aucun import de l'app, ni supabase, ni horloge, ni paie.
//
//  Règle de fond : une responsabilité est portée par un PROFIL, jamais par une personne. Les comptes qui tiennent un
//  profil (Träger) arrivent en IDENTIFIANTS, l'hôte a retiré les noms ; ils ne sortent jamais d'ici : seuls des
//  NOMBRES de comptes sortent. Träger non lus → « nicht gemessen », jamais 0.
//
//  Le catalogue des Abläufe (branche reprise/ablaeufe-audit-1216, docs/ablaeufe-1216/katalog-v2-1216.json) est lu
//  dans SA forme : { ablaeufe:[{ id, schritte:[{ nr, profil, bereich, berechtigt, vertreter, teile? }] }],
//  nicht_anwendbar:[…] }. Même sémantique que son lecteur verantwortung.js (Vertretung réglée si elle a le droit,
//  sinon le suppléant du catalogue). Les pas du bereich « lohn » sont exclus : la paie n'est pas lue ici.
//
//  11.1 ergebnisVerantwortung — un dossier : un pilote, des contributeurs, un profil habilité par décision ;
//       « gelesen » est gardé à part, « erledigt » seulement quand le profil métier atteste.
//  11.2 bueroZwilling — les quatre listes d'une absence de bureau.
//  11.3 passationAnlegen / zugriff / rueckkehr / traegerWechsel.
// ============================================================

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const OHNE_BEREICH = new Set(["lohn"]);

/** { profil: [ids] } ou null (non lu). Forme { profile: [{ profil, konten:[ids] }] }. */
export function traegerKarte(t) {
  if (!istObj(t) || !Array.isArray(t.profile)) return null;
  const k = {};
  for (const x of t.profile) if (istObj(x) && txt(x.profil)) k[txt(x.profil)] = liste(x.konten).map(txt).filter(Boolean);
  return k;
}
/** { profil: vertreter } ou null. Forme { matrix: [{ profil, vertretung }] }. */
export function vertretungKarte(r) {
  if (!istObj(r) || !Array.isArray(r.matrix)) return null;
  const k = {};
  for (const m of r.matrix) if (istObj(m) && txt(m.profil) && txt(m.vertretung)) k[txt(m.profil)] = txt(m.vertretung);
  return k;
}

/** Le pas (ou la partie « teile ») du catalogue ; null si absent ou exclu (lohn, nicht_anwendbar). */
export function schrittFinden(katalog, ablauf, nr, teil = null) {
  const a = liste(katalog && katalog.ablaeufe).find((x) => x.id === ablauf);
  const s = a && liste(a.schritte).find((x) => x.nr === nr);
  if (!s) return null;
  const quelle = liste(s.teile).length ? (teil ? s.teile.find((t) => t.profil === teil) : null) : (!teil || s.profil === teil ? s : null);
  if (!quelle || OHNE_BEREICH.has(txt(quelle.bereich))) return null;
  return { ablauf, nr, teil: liste(s.teile).length ? teil : null, titel: txt(quelle.titel || s.titel), profil: txt(quelle.profil), bereich: txt(quelle.bereich),
    berechtigt: liste(quelle.berechtigt).map(txt), vertreterKatalog: istObj(quelle.vertreter) ? { profil: txt(quelle.vertreter.profil), quelle: txt(quelle.vertreter.quelle) || "vorschlag" } : null,
    frist: { werktage: s.frist_werktage ?? quelle.frist_werktage ?? null, std: s.frist_std ?? quelle.frist_std ?? null } };
}

/** Tous les pas (et parties) hors paie, à plat. */
export function alleSchritte(katalog) {
  const out = [];
  for (const a of liste(katalog && katalog.ablaeufe)) for (const s of liste(a.schritte)) {
    if (liste(s.teile).length) for (const t of s.teile) { const x = schrittFinden(katalog, a.id, s.nr, t.profil); if (x) out.push(x); }
    else { const x = schrittFinden(katalog, a.id, s.nr); if (x) out.push(x); }
  }
  return out;
}

// Comptes restants d'un profil (ids internes ; seul le nombre sort).
const restKonten = (tk, profil, abwesend) => (tk ? liste(tk[profil]).filter((k) => !abwesend.has(k)) : null);

/** Responsable d'un pas : profil, droit, nombre de comptes, suppléant, état. Aucun id ne sort. */
export function verantwortlich(schritt, { traeger = null, regler = null, abwesend = [] } = {}) {
  const tk = traegerKarte(traeger), vk = vertretungKarte(regler), ab = new Set(liste(abwesend).map(txt));
  const recht = schritt.berechtigt;
  const gesetzt = vk ? vk[schritt.profil] || null : null;
  const v = gesetzt && gesetzt !== schritt.profil && recht.includes(gesetzt) ? { profil: gesetzt, quelle: "eingestellt" } : schritt.vertreterKatalog;
  const k = restKonten(tk, schritt.profil, ab), vkonten = v ? restKonten(tk, v.profil, ab) : null;
  const stand = k === null ? "nicht_gemessen" : k.length ? "ok" : vkonten && vkonten.length ? "nur_vertreter" : "kein_verantwortlicher";
  return { profil: schritt.profil, bereich: schritt.bereich, recht: recht.includes(schritt.profil), berechtigt: recht.slice(),
    konten: k === null ? null : k.length,
    vertreter: v ? { profil: v.profil, quelle: v.quelle, recht: recht.includes(v.profil) || v.quelle === "leitung", konten: vkonten === null ? null : vkonten.length } : null,
    stand };
}

// ---------------------------------------------------------------- 11.1
/** Le rattachement du ch. 09 : quel pas du catalogue porte quel résultat. Modifiable par l'appelant. */
export const ERGEBNIS_SCHRITT = {
  team: { ablauf: "abwesenheit_ersatz", nr: 1, teil: null, text: "Teamzusammensetzung bestätigen" },
  fahrzeug: { ablauf: "fahrzeug_schaden", nr: 1, teil: "fuhrpark", text: "Fahrzeug bestätigen" },
  bett: { ablauf: "unterkunft", nr: 3, teil: null, text: "Bett bestätigen" },
  material: { ablauf: "wochenbedarf", nr: 1, teil: "material", text: "Material zuweisen" },
  entscheidung: { ablauf: "angebot_auftrag", nr: 5, teil: "projektmanager", text: "Kundenzusage im Mandat entscheiden" },
};

/** Les résultats d'un dossier tirés d'un gesamtPruefen : une équipe, un véhicule, un lit, du matériel par engagement. */
export function ergebnisseAusGesamt(gesamt, { entscheidung = true } = {}) {
  const out = [];
  for (const e of liste(gesamt && gesamt.jeEngagement)) {
    const d = e.domaene || {};
    if (d.personal) out.push({ id: `${e.engagementId}:team`, art: "team", engagementId: e.engagementId, zustand: d.personal.zustand });
    if (d.fahrzeug) out.push({ id: `${e.engagementId}:fahrzeug`, art: "fahrzeug", engagementId: e.engagementId, zustand: d.fahrzeug.zustand, ressource: d.fahrzeug.fahrzeugId || null });
    if (d.bett) out.push({ id: `${e.engagementId}:bett`, art: "bett", engagementId: e.engagementId, zustand: d.bett.zustand });
    if (d.material) out.push({ id: `${e.engagementId}:material`, art: "material", engagementId: e.engagementId, zustand: d.material.zustand });
  }
  if (entscheidung && out.length) out.push({ id: "dossier:entscheidung", art: "entscheidung", engagementId: null, zustand: null });
  return out;
}

/** État d'une tâche : « gelesen » à part ; « erledigt » seulement si le profil responsable (ou son suppléant habilité) atteste. */
export function aufgabeStand(v, ereignisse = []) {
  const ev = liste(ereignisse);
  const gelesen = ev.some((e) => e.art === "gelesen");
  const darf = (p) => p === v.profil || (v.vertreter && v.vertreter.profil === p && v.vertreter.recht);
  const bestaetigung = ev.find((e) => e.art === "bestaetigt" && darf(txt(e.profil)));
  const abgelehnt = ev.filter((e) => e.art === "bestaetigt" && !darf(txt(e.profil))).map((e) => ({ profil: txt(e.profil), grund: "Profil nicht berechtigt: zählt nicht als erledigt." }));
  return { gelesen, erledigt: !!bestaetigung, bestaetigtVon: bestaetigung ? txt(bestaetigung.profil) : null, abgelehnt };
}

/**
 * 11.1 — dossier = { id, pilot?: profil, ergebnisse:[{ id, art, engagementId, zustand, ressource? }], ereignisse?: { [ergebnisId]: [{ art, profil }] } }
 * → { dossier, pilot, beitraege, cockpit, ohneSchritt, text }. Le pilote ne gagne aucun droit : `pilot.rechteZusaetzlich` = [].
 */
export function ergebnisVerantwortung(dossier, katalog, { traeger = null, regler = null, zuordnung = ERGEBNIS_SCHRITT } = {}) {
  const beitraege = [], ohneSchritt = [];
  for (const r of liste(dossier && dossier.ergebnisse)) {
    const z = zuordnung[r.art];
    const s = z ? schrittFinden(katalog, z.ablauf, z.nr, z.teil) : null;
    if (!s) { ohneSchritt.push({ ergebnis: r.id, art: r.art, text: "Kein Schritt im Katalog: Verantwortung nicht zugeordnet." }); continue; }
    const v = verantwortlich(s, { traeger, regler });
    const aufgabe = aufgabeStand(v, (dossier.ereignisse || {})[r.id]);
    beitraege.push({ ergebnis: r.id, art: r.art, engagementId: r.engagementId, ressource: r.ressource || null, zustand: r.zustand ?? null,
      aufgabe: z.text, ablauf: s.ablauf, nr: s.nr, teil: s.teil, ...v, ...aufgabe });
  }
  const entscheid = beitraege.find((b) => b.art === "entscheidung");
  const pilotProfil = txt(dossier && dossier.pilot) || (entscheid ? entscheid.profil : null);
  const beitragende = [...new Set(beitraege.filter((b) => b.profil !== pilotProfil).map((b) => b.profil))].sort();
  // le cockpit reçoit les statuts, pas les dossiers
  const cockpit = beitraege.map((b) => ({ ergebnis: b.ergebnis, profil: b.profil, status: b.erledigt ? "erledigt" : b.gelesen ? "gelesen" : "offen", verantwortung: b.stand }));
  const offen = beitraege.filter((b) => !b.erledigt).length;
  return {
    dossier: dossier && dossier.id, pilot: { profil: pilotProfil, rechteZusaetzlich: [], sieht: "Abhängigkeiten und Fristen" },
    beitragende, beitraege, cockpit, ohneSchritt,
    text: `${beitraege.length - offen} von ${beitraege.length} Ergebnissen bestätigt; ${offen} offen.${ohneSchritt.length ? ` ${ohneSchritt.length} ohne Schritt im Katalog.` : ""}`,
  };
}

// ---------------------------------------------------------------- 11.2
/**
 * Le jumeau du bureau. eingabe = { katalog, traeger, regler, abwesend:[kontoId], offen:[{ ablauf, nr, teil?, frist (min), dauerMin?, engagementId? }],
 *   kapazitaet:{ profil: minutes | null } (plages de travail disponibles sur la période, lues ailleurs), zeitraum:{ von, bis } }
 * → { faellig, uebernommen, kapazitaet, ohneEmpfaenger, ersteFrist, nichtGemessen, text }. Aucun id de compte ne sort.
 * Une durée de traitement n'est jamais déduite du catalogue : dauerMin absent → « nur Katalogzeile bekannt ».
 */
export function bueroZwilling({ katalog, traeger = null, regler = null, abwesend = [], offen = [], kapazitaet = {}, zeitraum = null } = {}) {
  const faellig = [], uebernommen = [], knapp = [], ohne = [], nichtGemessen = [];
  const rest = { ...kapazitaet };
  const imZeitraum = (f) => !zeitraum || f == null || (f >= zeitraum.von && f < zeitraum.bis);
  const sortiert = liste(offen).slice().sort((a, b) => (a.frist ?? Infinity) - (b.frist ?? Infinity));
  for (const o of sortiert) {
    const s = schrittFinden(katalog, o.ablauf, o.nr, o.teil || null);
    if (!s) continue;                                   // pas exclu (paie) ou inconnu
    if (!imZeitraum(o.frist)) continue;
    const v = verantwortlich(s, { traeger, regler, abwesend });
    const zeile = { ablauf: s.ablauf, nr: s.nr, teil: s.teil, titel: s.titel, profil: s.profil, frist: o.frist ?? null, engagementId: o.engagementId || null,
      dauer: o.dauerMin == null ? "nur Katalogzeile bekannt" : o.dauerMin };
    faellig.push(zeile);
    if (v.stand === "nicht_gemessen") { nichtGemessen.push({ ...zeile, text: "Träger nicht gelesen: Übernahme nicht gemessen." }); continue; }
    if (v.konten > 0) { uebernommen.push({ ...zeile, durch: "verbleibender Träger", anProfil: s.profil, konten: v.konten }); continue; }
    const vt = v.vertreter;
    if (vt && vt.recht && vt.konten > 0) {
      const k = rest[vt.profil];
      if (o.dauerMin == null || k == null) { knapp.push({ ...zeile, anProfil: vt.profil, grund: k == null ? "Kapazität der Vertretung nicht gemessen" : "Bearbeitungsdauer unbekannt (nur Katalogzeile)" }); continue; }
      if (k < o.dauerMin) { knapp.push({ ...zeile, anProfil: vt.profil, grund: "Kapazität der Vertretung reicht nicht", fehlt: o.dauerMin - k }); continue; }
      rest[vt.profil] = k - o.dauerMin;
      uebernommen.push({ ...zeile, durch: "Vertretung", anProfil: vt.profil, konten: vt.konten });
      continue;
    }
    ohne.push({ ...zeile, grund: !vt ? "keine Vertretung im Katalog" : !vt.recht ? "Vertretung ohne Recht" : "Vertretung ebenfalls abwesend oder ohne Konto" });
  }
  const ersteFrist = ohne.reduce((m, x) => (x.frist != null && (m == null || x.frist < m) ? x.frist : m), null);
  return {
    faellig, uebernommen, kapazitaet: knapp, ohneEmpfaenger: ohne, ersteFrist, nichtGemessen,
    text: `${faellig.length} fällig · ${uebernommen.length} übernommen · ${knapp.length} Kapazität offen · ${ohne.length} ohne Empfänger${nichtGemessen.length ? ` · ${nichtGemessen.length} nicht gemessen` : ""}.`,
  };
}

// ---------------------------------------------------------------- 11.3
/**
 * Une suppléance : { id, vonProfil, anProfil, beginn, ende (min), domaene:[bereich], rechte:[…], dossiers:[{ id, uebertragbar, grund?, frist? }] }.
 * Les droits demandés hors du domaine sont refusés ; le relais ne gagne rien d'autre.
 */
export function passationAnlegen(p) {
  if (!istObj(p) || !(p.ende > p.beginn)) throw new TypeError("Vertretung: Beginn und Ende sind Pflicht, das Ende liegt nach dem Beginn.");
  const domaene = liste(p.domaene).map(txt);
  const rechte = liste(p.rechte).map(txt);
  const ds = liste(p.dossiers);
  return {
    id: txt(p.id), vonProfil: txt(p.vonProfil), anProfil: txt(p.anProfil), beginn: p.beginn, ende: p.ende, domaene,
    rechte: rechte.filter((r) => domaene.includes(r)), rechteAbgelehnt: rechte.filter((r) => !domaene.includes(r)),
    uebertragen: ds.filter((d) => d.uebertragbar).map((d) => ({ id: txt(d.id), frist: d.frist ?? null })),
    ausgeschlossen: ds.filter((d) => !d.uebertragbar).map((d) => ({ id: txt(d.id), grund: txt(d.grund) || "nicht übertragbar" })),
    fristen: ds.filter((d) => d.uebertragbar && d.frist != null).map((d) => d.frist).sort((a, b) => a - b),
  };
}

/** Le relais voit-il ce dossier à ce moment ? Même règle par tous les canaux (écran, ancien lien, assistant). */
export function zugriff(passation, { profil, dossierId, zeitpunkt, kanal = "ansicht" }) {
  const nein = (grund) => ({ erlaubt: false, kanal, grund });
  if (txt(profil) !== passation.anProfil) return nein("nicht die Vertretung");
  if (!(zeitpunkt >= passation.beginn)) return nein("Vertretung hat noch nicht begonnen");
  if (!(zeitpunkt < passation.ende)) return nein("Vertretung beendet");
  if (passation.ausgeschlossen.some((d) => d.id === txt(dossierId))) return nein("Dossier von der Übergabe ausgeschlossen");
  if (!passation.uebertragen.some((d) => d.id === txt(dossierId))) return nein("Dossier nicht übergeben");
  return { erlaubt: true, kanal, grund: null };
}

/** Au retour : résumé des décisions prises et des points ouverts, pour le titulaire. protokoll = [{ zeit, dossierId, art:"entscheidung"|"offen"|"erledigt", text }] */
export function rueckkehr(passation, protokoll = []) {
  const gueltig = [], ungueltig = [];
  for (const e of liste(protokoll)) {
    const z = zugriff(passation, { profil: passation.anProfil, dossierId: e.dossierId, zeitpunkt: e.zeit });
    (z.erlaubt ? gueltig : ungueltig).push(z.erlaubt ? e : { ...e, grund: z.grund });
  }
  const letzte = new Map();
  for (const e of gueltig.slice().sort((a, b) => a.zeit - b.zeit)) letzte.set(e.dossierId, e);
  const entscheidungen = gueltig.filter((e) => e.art === "entscheidung").map(({ zeit, dossierId, text }) => ({ zeit, dossierId, text }));
  const offen = passation.uebertragen.filter((d) => !letzte.has(d.id) || letzte.get(d.id).art !== "erledigt")
    .map((d) => ({ dossierId: d.id, frist: d.frist, zuletzt: letzte.has(d.id) ? letzte.get(d.id).text : null }));
  return { anProfil: passation.vonProfil, entscheidungen, offen, ausgeschlossen: passation.ausgeschlossen, ungueltig,
    text: `${entscheidungen.length} Entscheidungen während der Vertretung · ${offen.length} offen${ungueltig.length ? ` · ${ungueltig.length} außerhalb der Vertretung (nicht übernommen)` : ""}.` };
}

/** Le titulaire d'un profil change : chaque pas reste au même profil ; seuls le nombre de comptes et l'état bougent. */
export function traegerWechsel(katalog, vorher, nachher, { regler = null } = {}) {
  const zeilen = alleSchritte(katalog).map((s) => {
    const a = verantwortlich(s, { traeger: vorher, regler }), b = verantwortlich(s, { traeger: nachher, regler });
    return { ablauf: s.ablauf, nr: s.nr, teil: s.teil, profil: s.profil, profilGleich: a.profil === b.profil, kontenVorher: a.konten, kontenNachher: b.konten, standVorher: a.stand, standNachher: b.stand };
  });
  const geaendert = zeilen.filter((z) => z.kontenVorher !== z.kontenNachher || z.standVorher !== z.standNachher);
  return { zeilen, geaendert, schritteBleiben: zeilen.every((z) => z.profilGleich),
    text: `${zeilen.length} Schritte bleiben beim Profil; bei ${geaendert.length} ändert sich nur die Zahl der Konten.` };
}
