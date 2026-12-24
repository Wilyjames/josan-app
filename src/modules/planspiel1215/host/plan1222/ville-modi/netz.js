// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · netz.js — AU-3.9 : ce qui tient à UN service (Was hängt woran?), et 10.7 : ce qui n'a abouti qu'en partie.
//  Aucun calcul propre : le graphe des objets vient de plan1222/dinge (PLAN-DINGE), les décisions exécutées du Tagebuch de
//  plan1222/hand, les dossiers arrêtés de plan1222/ville-passation (K5). Lecture seule : rien n'est exécuté ni repris d'ici.
// ============================================================
const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (x) => (x == null ? "" : String(x)).trim();
const TON = { rot: "rot", offen: "gold", unbekannt: "", ok: "ok", ohne: "" };
const GRUPPEN = [["baustelle", "Baustelle"], ["projekt", "Projekt"], ["lv", "Position im Vertrag"], ["person", "Personen"], ["fahrzeug", "Fahrzeuge"], ["unterkunft", "Unterkunft"], ["material", "Material"], ["nachweis", "Nachweise der Personen"], ["ln", "Leistungsnachweis"]];

/** Le service de la ville dans le graphe : même Baustelle, même jour, même début. */
export function schichtZu(graph, d) {
  if (!graph || !d) return null;
  const s = liste(graph.welt && graph.welt.schichten).filter((x) => txt(x.baustelle) === d.baustelle && x.datum === d.iso), von = txt(d.plage).slice(0, 5);
  const t = s.find((x) => d.beginn != null && x.von === d.beginn) || s.find((x) => txt(x.zeit).startsWith(von)) || (s.length === 1 ? s[0] : null);
  return t ? `schicht:${t.id}` : null;
}
/** Le bâtiment qui porte un objet sur la carte de la ville ; les maisons des Baustellen se marquent à part. */
const ortAuf = (id) => (/^bau\./.test(id) ? "bs.B" : id);
const LINIE = { rot: "fehlt", offen: "liefert", unbekannt: "liefert", ok: "haelt", ohne: "haelt" };

/** → { titel, gruppen: [{ wort, zeilen: [{ text, wort, ton, ort }] }], orte, linien } ; null : ce service n'est pas dans le graphe. */
export function netzBild(graph, d, { D, namen = {}, tafel }) {
  const id = schichtZu(graph, d), a = id ? D.anleuchten(graph, id) : null; if (!a) return null;
  const zeile = (z, text, ort = null) => ({ text, wort: D.ZUSTAND[z] ? D.ZUSTAND[z].wort : "nicht gelesen", ton: TON[z] || "", ort });
  const gruppen = [
    { wort: "Kette", zeilen: a.glieder.map((g) => ({ text: `${g.nr} ${g.label}`, wort: null, ton: "", ort: g.nr === 6 ? null : `g${g.nr}` })) },
    { wort: "Bedingungen", zeilen: a.bedingungen.map((b) => zeile(b.zustand, b.label, `bed.${b.key}`)) },
    { wort: "Zuständig", zeilen: a.profile.filter((p) => p.key !== "lohn").map((p) => ({ text: namen[p.key] || "Ein Profil", wort: null, ton: "", ort: `prof.${p.key}` })) },
    ...GRUPPEN.map(([art, wort]) => ({ wort, zeilen: a.dinge.map((x) => graph.dinge.get(x)).filter((x) => x && x.art === art).map((x) => zeile(x.zustand, x.name)) })),
  ].filter((g) => g.zeilen.length);
  gruppen.push({ wort: "Abläufe", satz: a.ablaeufe.text, zeilen: liste(a.ablaeufe.laufend).slice(0, 8).map((v) => zeile(v.zustand, v.titel, "netz")) });
  const l = D.lichtInDerStadt(graph, id, tafel) || { orte: [], linien: [] }, je = new Map();
  for (const x of l.linien) { const von = ortAuf(x.von), nach = ortAuf(x.nach); if (von !== nach && von !== "g6" && nach !== "g6") je.set(`${von}>${nach}`, { von, nach, art: LINIE[x.zustand] || "haelt", text: "" }); }
  return { titel: a.name, gruppen, orte: [...new Set(["bs.B", ...l.orte.filter((o) => o !== "g6")])], linien: [...je.values()] };
}
const NETZ = () => Promise.all([import("../dinge/graph.js"), import("../dinge/stadtModell.js"), import("../dinge/laden.js"), import("../dinge/_form.js")]);
export async function netzLesen(app, { module = NETZ } = {}) {
  const [G, S, L, F] = await module();
  let stand; try { stand = app.stunde || null; } catch { stand = null; }
  const graph = await L.dingeLaden({ app, stand, profil: app._profil || null });
  return { graph, D: { anleuchten: G.anleuchten, lichtInDerStadt: S.lichtInDerStadt, ZUSTAND: F.ZUSTAND }, tafel: S.bauTafel(app.baustellen) };
}

// ------------------------------------------------------------ 10.7 · l'échec partiel
const GRUND = { fehler: "hat nicht geklappt", gesperrt: "war gesperrt", ohne_recht: "ohne Recht dafür", veraltet: "der Stand hatte sich geändert", zum_teil: "nur zum Teil", wartet: "wartet auf Antwort", nicht_bestaetigt: "noch nicht bestätigt", ausgelassen: "ausgelassen" };
/** Les décisions exécutées à moitié : ce qui est fait, ce qui n'a pas marché (avec sa raison), ce qui reste. Reprises entièrement : plus ici. */
export function teilEntscheidungen(eintraege, { STAND, HANDGRIFFE, AKTIONEN }) {
  if (!Array.isArray(eintraege)) return null;
  const titel = Object.fromEntries(HANDGRIFFE.map((h) => [h.art, h.titel])), fertig = new Set([STAND.erledigt]), haengt = new Set([STAND.fehler, STAND.gesperrt, STAND.ohneRecht, STAND.veraltet]);
  const weg = new Set(eintraege.filter((e) => e && /zurueck/.test(e.aktion) && e.nachher === "zurueck").map((e) => e.ref));
  return eintraege.filter((e) => e && AKTIONEN.includes(e.aktion) && !/zurueck/.test(e.aktion) && e.nachher === "teilweise" && !weg.has(e.ref)).sort((a, b) => String(b.ts).localeCompare(String(a.ts))).map((e) => {
    const s = liste((e.details || {}).schritte), zu = (x) => ({ text: titel[x.art] || "Unbekannter Schritt", grund: fertig.has(x.stand) ? null : GRUND[x.stand] || "nicht ausgeführt" });
    return { id: `e:${e.id}`, titel: txt((e.details || {}).titel) || "Entscheidung im Digitalen Zwilling", wann: e.ts || null, fertig: s.filter((x) => fertig.has(x.stand)).map(zu), haengt: s.filter((x) => haengt.has(x.stand)).map(zu),
      offen: s.filter((x) => !fertig.has(x.stand) && !haengt.has(x.stand)).map(zu), ort: "org.gedaechtnis" };
  });
}
/** Les dossiers où un résultat est arrêté pendant que d'autres sont faits (K5) ; la reprise se fait dans le bâtiment du responsable. */
export function teilDossiers(ketten, { dossierBauen, heute, regler = null, namen = {} }) {
  if (!Array.isArray(ketten)) return null;
  return ketten.map((k) => dossierBauen(k, { heute, regler })).filter((d) => d && d.fertig > 0 && d.raeume.some((r) => r.stand === "hakt")).map((d) => {
    const zu = (r) => ({ text: [r.titel, r.profil ? namen[r.profil] || null : null].filter(Boolean).join(" · "), grund: r.grund || null }), h = d.raeume.filter((r) => r.stand === "hakt"), wer = h.find((r) => r.profil && r.profil !== "lohn");
    return { id: `d:${d.id}`, titel: d.name, wann: null, fertig: d.raeume.filter((r) => r.stand === "erledigt").map(zu), haengt: h.map(zu), offen: d.raeume.filter((r) => r.stand !== "erledigt" && r.stand !== "hakt").map(zu), ort: wer ? `prof.${wer.profil}` : "netz" };
  });
}
const TEIL = () => Promise.all([import("../hand/tagebuchLesen.js"), import("../hand/tagebuch.js"), import("../hand/katalog.js"), import("../hand/_vertrag.js"), import("../ville-passation/dossiers.js"), import("../ville-passation/lesen.js")]);
/** → { entscheidungen, dossiers } ; chacun null = « nicht gelesen », jamais une liste vide inventée. */
export async function teilLesen(app, { heute, namen }, { module = TEIL } = {}) {
  const [TL, T, K, V, D, P] = await module(), q = P.ausStadt(app._q);
  const eintraege = await TL.tagebuchLesen().catch(() => null);
  return { entscheidungen: teilEntscheidungen(eintraege, { STAND: V.STAND, HANDGRIFFE: K.HANDGRIFFE, AKTIONEN: T.TAGEBUCH_AKTIONEN }), dossiers: teilDossiers(q.ketten, { dossierBauen: D.dossierBauen, heute, regler: q.regler, namen }) };
}
