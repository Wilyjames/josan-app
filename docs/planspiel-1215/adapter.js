// ============================================================
//  Planspiel 1215 · maquette — LE SEUL module d'adaptation des données.
//  Aujourd'hui il lit daten.json (monde factice fixe, calculé par les vrais moteurs : scripts/planspiel-1215/zahlen.mjs)
//  et element-motor.json (le registre « élément → moteur »). Demain, dans l'app, chaque fonction ci-dessous appelle le
//  moteur nommé dans le registre : les composants ne changent pas.
//  Règle : ce module ne CALCULE aucun chiffre métier. Il ne fait que lire, trier et mettre en mots.
// ============================================================
window.PlanspielAdapter = (() => {
  let D = null, R = null, ST = null, ZR = null, KZ = null;
  const zahl = (x) => (x == null ? null : Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 }));
  const std = (x) => (x == null ? "nicht gemessen" : `${zahl(x)} Std.`);

  // dans l'app (window.PL_DATEI), les fichiers sont embarqués : aucun fetch, rien de public/
  const holen = (f) => (window.PL_DATEI && Object.prototype.hasOwnProperty.call(window.PL_DATEI, f) ? Promise.resolve(window.PL_DATEI[f]) : fetch(f).then((x) => (x.ok ? x.json() : null)));
  async function laden() {
    const [d, r, st, zr] = await Promise.all([holen("daten.json"), holen("element-motor.json"), holen("stadt.json").catch(() => null), holen("zahlen-register.json").catch(() => null)]);
    D = d; R = r; ST = st; ZR = zr;
    // Katalog 1213 (1535 Zeilen, Wortlaut der Seed-Datei) : facultatif, la page marche sans lui
    try { const k = await holen("katalog-1213.json"); if (k && k.zeilen) KZ = new Map(k.zeilen.map((z) => [z.id, z])); } catch { KZ = null; }
    return true;
  }
  const L = () => D.listen;
  // PUPITRE 1217 (Chefin, K8 « les anciens Abläufe périmés complètement effacés ») : l'hôte pose window.PL_APP.ohneAlt (un Set
  // des 53 Modelle v1, src/lib/altWeg1217.gen.json) SEULEMENT sous la clé planspiel:pupitre_1217 ; absent → les listes d'hier.
  const ALT = () => { const s = window.PL_APP && window.PL_APP.ohneAlt; return s && typeof s.has === "function" ? s : null; };
  const istAlt = (s, id) => s.has(String(id == null ? "" : id).replace(/^(abl|kette)\./, "").split("#")[0]);
  const ohneAlt = (liste, idVon) => { const s = ALT(); return s && Array.isArray(liste) ? liste.filter((x) => !istAlt(s, idVon(x))) : liste; };
  const mitSpiel = (l) => { const S = window.PL_APP && typeof window.PL_APP.spielAblaeufe === "function" ? window.PL_APP.spielAblaeufe() : null; return Array.isArray(S) && S.length ? [...(l || []), ...S] : l; };   // T5 TROUS 22.12
  const ratOhneAlt = (r) => { const s = ALT(); if (!s || !r || !r.tabelle) return r; return { ...r, tabelle: Object.fromEntries(Object.entries(r.tabelle).map(([g, ids]) => [g, (ids || []).filter((a) => !istAlt(s, a))])) }; };

  // — Korrekturen : état des 15 corrections, tel que REPRISE-COORDINATION-1215 §5 le donne (base reprise/train-1215).
  const KORREKTUR = {
    1: "in Basis", 2: "in Basis", 3: "in Basis", 4: "in Prod", 5: "in Prod", 6: "in Prod",
    // 15.12. abends, Produktion 68cdb3a561 : 7, 8, 10, 13, 14, 15 geliefert, Schlüssel an (befund-regelkreis Nr. 34–35) ; 11 und 12 : Rest in hotfix:rest_1215, noch nicht an
    7: "in Prod", 8: "in Prod", 9: "teilweise", 10: "in Prod", 11: "in Arbeit", 12: "teilweise", 13: "in Prod", 14: "in Prod", 15: "in Prod",
  };
  const PROFIL = { chefin: "Geschäftsführung", master: "Administrator", einsatzleiter: "Einsatzleitung", verwaltung: "Verwaltung", qm: "QM", lnb: "LN-Management",
    lohn: "Lohnbuchhaltung", projektmanager: "Projektmanager", statistiker: "Statistiker", fuhrpark: "Fuhrpark", fahrgemeinschaft: "Fahrgemeinschaft",
    unterkunft: "Unterkunft", material: "Materialwirtschaft", kraftstoff: "Kraftstoff", teamleiter: "Teamleiter", mitarbeiter: "Mitarbeiter", sakra: "Sakra vor Ort", cockpit: "Cockpit" };
  const korrigiert = (n) => ["in Basis", "in Prod"].includes(KORREKTUR[n]);
  // HOTFIX 19.12. (COORD 05:59Z, le Chef : « rien d'inventé ») · clé fix:planspiel_keine_fakezahlen_1219. Dans l'app, clé AN
  // (PL_APP.lesen.ohneFakezahlen, posé par host/leser.js), l'adaptateur ne rend AUCUN nombre du monde d'exercice (daten.json,
  // zahlen-register.json) : welt, goldwert, gewicht et zaehler rendent null ; la chaîne garde ses 7 gares (nr, key, label, profil,
  // modul : le dessin) sans heures, pertes, goulot, horodatage ni chantiers inventés ; les conditions gardent leurs mots, sans
  // « offen ». Clé AUS ou hors app : les fichiers tels quels — la ville d'hier, à l'octet.
  const OHNE = () => { const A = window.PL_APP; return !!A && (A.ohneFakezahlen === true || !!(A.lesen && A.lesen.ohneFakezahlen === true)); };   // PL_APP.ohneFakezahlen : posée AVANT les lectures (fenêtre de chargement)
  let KETTE_OHNE = null, BED_OHNE = null;
  const ketteOhne = () => KETTE_OHNE || (KETTE_OHNE = { luecke: null, engpass: null, projekte: [],
    glieder: D.kette.glieder.map((g) => ({ nr: g.nr, key: g.key, label: g.label, profil: g.profil, modul: g.modul, gemessen: false, stunden: null, wirksam: null, verlust: null, geschaetzt: false, stand: null, quelle: null, jeProjekt: [] })) });
  const bedOhne = () => BED_OHNE || (BED_OHNE = D.bedingungen.map((b) => ({ ...b, offen: null, stunden: null, stundenText: "nicht gemessen" })));

  return {
    laden,
    welt: () => (OHNE() ? null : D.welt),
    stadt: () => ST,
    // Registre des chiffres (reprise/z-1215, docs/zahlen/REGISTER-1215.json) : valeur d'or si « richtig », sinon « wird korrigiert (Korrektur n) ».
    goldwert: (rid) => { if (OHNE()) return null; const z = ZR && ZR.zeilen.find((x) => x.id === rid); if (!z) return null; const n = (z.wartet_auf && z.wartet_auf.korrektur) || (z.korrekturen || [])[0];
      return { id: z.id, schirm: z.schirm, komponente: z.komponente, motor: z.motor, periode: z.periode, welt: z.welt, richtig: z.stand === "richtig", ziel: z.gold.anzeige, korr: n, anzeige: z.stand === "richtig" ? z.gold.anzeige : `wird korrigiert (Korrektur ${n})` }; },
    std, zahl,
    korrektur: (n) => ({ n, stand: KORREKTUR[n], fertig: korrigiert(n), text: korrigiert(n) ? null : `wird korrigiert (Korrektur ${n})` }),
    motor: (id) => { const s = ALT(); return s && /^(abl|kette)\./.test(String(id)) && istAlt(s, id) ? null : R.elemente[id] || null; },
    // Une ligne du catalogue (annexe du concept) : champs bruts du fichier (d, m, b, e, a, h, art, v, eig) + leurs noms lisibles.
    // null tant que le fichier n'est pas lu ou si l'id n'existe pas.
    katalogZeile: (zid) => { const z = KZ && KZ.get(zid); if (!z) return null;
      return { ...z, domaene: z.d, modul: z.m, schirm: z.b, eintrag: z.e, ausloeser: z.a, heute: z.h, profile: z.v || [], art: z.art, eigen: !!z.eig }; },
    // Profils lus dans le code (src/lib/roles.js · DROLE_LABEL), écrits comme le registre les écrit dans « rollen ».
    profilName: (pid) => PROFIL[pid] || null,
    // Poids d'un profil (kette.js#profilSollAusGesamt : soll_h, ist_h, verlust_h, gewicht…) : lu dans daten.json « gewichte »
    // quand zahlen.mjs l'écrit ; sinon null (= « nicht gelesen »). L'adaptateur ne le calcule pas.
    // Le moteur est lu (zahlen.mjs), mais aucune valeur d'or dans le registre Z : on n'affiche jamais le chiffre, seulement « nicht gelesen ».
    gewicht: (pid) => { if (OHNE()) return null; const w = D && D.gewichte && D.gewichte.werte && D.gewichte.werte[pid]; return w ? { ...w, gold: !!D.gewichte._gold, anzeige: D.gewichte._gold ? null : "nicht gelesen" } : null; },
    // « Kein Zugriff » (§F) — règle simple, lue dans le champ « rollen » du registre (demain : les droits réels de l'app) :
    //  1. pas de rollen, ou « nach den Rechten der App » → ouvert (la maquette ne sait pas mieux) ;
    //  2. Geschäftsführung et Administrator ouvrent tout (sauf la paie, toujours sans lien, réglée avant) ;
    //  3. « jedes Profil » → ouvert ; « jedes Büro-Profil » ou « (Büro: lesen und üben) » → ouvert sauf Mitarbeiter et Sakra vor Ort ;
    //  4. sinon le profil doit être nommé dans rollen (« Leitung » = Geschäftsführung, Administrator).
    zugriff: (rollen, profil) => {
      const p = profil || "Geschäftsführung";
      if (!rollen || /nach den Rechten/i.test(rollen)) return { ok: true, text: "nach den Rechten der App" };
      if (p === "Geschäftsführung" || p === "Administrator") return { ok: true, text: rollen };
      if (/jedes Profil/i.test(rollen)) return { ok: true, text: rollen };
      const buero = p !== "Mitarbeiter" && p !== "Sakra vor Ort";
      if (buero && /jedes Büro-Profil|Büro: lesen/i.test(rollen)) return { ok: true, text: rollen };
      const teile = rollen.replace(/\(.*?\)/g, "").split(/[,;]/).map((t) => t.trim()).filter((t) => t && t !== "Leitung");
      return { ok: teile.some((t) => p.startsWith(t) || t.startsWith(p)), text: rollen };
    },
    registerListe: () => ohneAlt(Object.entries(R.elemente), ([k]) => (/^(abl|kette)\./.test(k) ? k : "")),

    // Plan A — die Kette (stundenKette.js#ketteSumme, déjà calculée par zahlen.mjs)
    kette: () => (OHNE() ? ketteOhne() : D.kette),
    glied: (nr) => (OHNE() ? ketteOhne() : D.kette).glieder.find((g) => g.nr === nr),
    bedingungen: () => (OHNE() ? bedOhne() : D.bedingungen),

    // Listen (extraire.mjs)
    zaehler: () => (OHNE() ? null : L().zaehler),
    profile: () => L().profile,
    funktionen: () => L().funktionen,
    ablaeufe: () => ohneAlt(mitSpiel(L().ablaeufe), (a) => a && !a.katalog1217 && a.id),   // T5 TROUS 22.12 (planspiel:t5_ablaeufe_spiel_1222 ; AUS : spielAblaeufe absent, mitSpiel rend la liste d'hier) : le catalogue 1217 pour le lecteur d'histoires (ses alias v1 ne sont pas retirés)
    signale: () => L().signale,
    starter: () => ohneAlt(L().starter, (x) => x && x.ablauf),
    module: () => L().module,
    ketten: () => L().ketten,
    katalog: () => L().katalog,
    schalter: () => L().schalter,
    rattachement: () => ratOhneAlt(L().rattachement),
  };
})();
