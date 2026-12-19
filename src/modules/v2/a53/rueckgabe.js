// ============================================================
//  V2-MZ · A53-3 (19.12.2026) — §11 n° 28 « au retour : résumé des décisions » (AUDIT-FINAL-V2 l. 287 : mz/modell.js
//  passait un protocole VIDE à rueckkehr). Clé fix:v2_a53_rueckweg_1219 (AUS : rien n'est lu, le protocole reste vide,
//  le texte d'hier à l'octet).
//  Source réelle : les dossiers de décision (R6, zwilling_entscheidungen_lesen par speicher.js dossierLesen — mêmes gardes :
//  concept:v2_dossier_1218, compte du bureau). Une décision entre dans le protocole de la Vertretung si ELLE A ÉTÉ PRISE
//  PAR MOI (entschieden_von = mon compte) PENDANT la fenêtre de la Vertretung ; rueckkehr (szenario/profile.js) garde la
//  dernière règle (fenêtre, dossiers exclus — Lohn jamais). Lecture impossible → « nicht gelesen », jamais « 0 ».
//  Limite dite : le dossier ne porte pas le profil pour lequel il est décidé (mandat.verantwortlich = « Büro ») — une décision
//  prise pendant la fenêtre pour mon propre profil compte aussi ; le texte dit « während der Vertretung », pas « für ».
//  Aucune écriture. Aucune donnée de paie (les dossiers la refusent à l'entrée, 22023).
// ============================================================

const txt = (x) => (x == null ? "" : String(x).trim());
const minute = (iso) => { const t = Date.parse(txt(iso)); return Number.isFinite(t) ? Math.floor(t / 60000) : null; };

/** Le protocole de rueckkehr tiré des dossiers lus : { lief, protokoll, dossiers } ; `ent` = { ich, dossiers } ou { fehler }. PUR. */
export function rueckgabeProtokoll(ent, { beginn, ende }) {
  if (!ent || ent.fehler || !txt(ent.ich) || !Array.isArray(ent.dossiers)) return { lief: false, protokoll: [], dossiers: [] };
  const protokoll = [];
  for (const d of ent.dossiers) {
    if (!d || d.phase !== "entschieden" || txt(d.entschieden_von) !== txt(ent.ich)) continue;
    const zeit = minute(d.entschieden_am);
    if (zeit == null || !(zeit >= beginn && zeit < ende)) continue;
    const o = (Array.isArray(d.optionen) ? d.optionen : []).find((x) => x && txt(x.id) === txt(d.gewaehlt));
    protokoll.push({ zeit, dossierId: txt(d.id), art: "entscheidung", text: `${txt(d.objekt) || "Dossier"}: ${txt(o && o.name) || "Option gewählt"}` });
  }
  protokoll.sort((a, b) => a.zeit - b.zeit);
  // une décision prise ferme son dossier : il ne « part » pas comme ouvert (rueckkehr : dernier mot = erledigt)
  return { lief: true, protokoll: protokoll.flatMap((e) => [e, { ...e, art: "erledigt" }]), dossiers: protokoll.map((e) => ({ id: e.dossierId, uebertragbar: true })) };
}

/** La phrase de retour sous la clé : décisions (ou « nicht gelesen ») · offen · les trois premières décisions. PUR. */
export function rueckgabeText({ an, lief, r }) {
  const ent = !lief ? "Entscheidungen: nicht gelesen" : `${r.entscheidungen.length} ${r.entscheidungen.length === 1 ? "Entscheidung" : "Entscheidungen"} während der Vertretung`;
  const liste = lief && r.entscheidungen.length ? ` — ${r.entscheidungen.slice(0, 3).map((e) => e.text).join(" · ")}${r.entscheidungen.length > 3 ? ` · und ${r.entscheidungen.length - 3} weitere` : ""}` : "";
  return `Rückgabe heute um 24 Uhr an ${an}: ${ent} · ${r.offen.length} offen gehen mit${liste}.`;
}
