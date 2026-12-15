// ============================================================
//  Planspiel 1215 · V19 — LES DONNÉES DU DESSIN (aucun calcul métier ici).
//  Ce fichier lit ce qui existe déjà : l'adaptateur (daten.json, stadt.json, katalog-1213.json), les couches du relevé
//  (stadt/schicht-*.js : 1320 éléments, leurs phrases, leurs liens, leurs « Warum? / Verlauf / Und wenn? »),
//  le relevé des réglages (window.ZS_STELL : 1270 réglages et gestes) et l'état des clés lu en production (PL_GEN).
//  Il donne à chaque élément UN LIEU sur le dessin (« heim ») : rien n'est oublié, rien n'est inventé.
// ============================================================
window.PL = (() => {
  const A = window.PlanspielAdapter, Z = window.ZS, GEN = window.PL_GEN || {};
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const zahl = (x) => (x == null || Number.isNaN(+x) ? null : Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 }));
  const std = (x) => (x == null ? "nicht gemessen" : `${zahl(x)} Std.`);
  const ruhig = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  let CTX = null, KAT = [], BEREIT = false;
  const BUS = {}; const auf = (name, fn) => { (BUS[name] = BUS[name] || []).push(fn); }; const ruf = (name, ...a) => { (BUS[name] || []).forEach((f) => { try { f(...a); } catch (e) { console.error(e); } }); };

  // ---------- les mots simples : le relevé parle parfois comme l'ancienne ville 3D ou comme le code ----------
  const KLAR = [
    [/Er geht nur durch die bestehende Tür .+? und nur nach einem Ja\./g, "Er geht durch ein bestehendes Fenster der App und nur nach einem Ja."], [/Schranke (\d+) von/g, "Schritt $1 von"], [/Dossier-Zug/g, "Dossier"],
    [/ Der Pfad ist blau gestrichelt; die Störungswolke über dem Katalog zeigt jede einzeln\./g, ""], [/ Die rote Linie läuft am Turm vorbei\./g, ""], [/ und läuft als goldenes Kabel vom Regler zu jedem Bahnhof/g, " und gilt für jeden Bahnhof"],
    [/: der Blitz trifft /g, ": trifft "], [/ \((grün|blau|rot)\)/g, ""], [/Lohn bleibt immer auf Stufe 1 \(Schloss\)/g, "Lohn bleibt immer auf Stufe 1"], [/ \(Schloss\)/g, ""], [/— noch nicht programmiert\./g, "Noch nicht gebaut."],
    [/Träger des Tages/g, "Zuständigen des Tages"], [/\bJ\+(\d)/g, "Tag $1 danach"], [/\(Server nicht gelesen\) ; /g, "· "], [/ ; /g, " · "],
    [/Schlucht zwischen („[^“]+“) und („[^“]+“): hier fallen (.*?) aus der Kette( und fließen ins Becken der Lücke)?\./g, "Zwischen $1 und $2 gehen $3 verloren."],
    [/Leitplanke der ganzen Stadt: /g, ""], [/Oben auf den Türmen sitzt der Regler: /g, "Der Regler: "], [/ Von hier fallen die goldenen Soll-Kabel[^.]*\./g, ""],
    [/Feine goldene Fäden vom Regler zu jeder Schranke und jedem Stellwerk: /g, ""], [/, in einer Glasblase, die Glocken stumm/g, " als Probe, ohne Meldungen"],
    [/Diese Stadt: /g, "Dieses Bild: "], [/Becken der Lücke/g, "Lücke"], [/die ganze Stadt/g, "der ganze Betrieb"], [/die Stadt zeigt/g, "das Bild zeigt"], [/\bder Stadt\b/g, "des Bildes"], [/\b([Dd])ie Stadt\b/g, "$1as Bild"], [/über der Stadt /g, ""], [/\bGlieds\b/g, "Bahnhofs"], [/\bGliedern\b/g, "Bahnhöfen"], [/\(Engpass\)/g, ""], [/\bEngpass bei\b/g, "Es hakt bei"],
    [/Schlucht vor Bahnhof (\d): hier fallen die Stunden heraus/g, "Vor Bahnhof $1 gehen die Stunden verloren"],
    [/Becken der Lücke: hier sammelt sich, was aus allen Schluchten fällt\.\s*/g, ""],
    [/ und fließen ins Becken der Lücke/g, ""],
    [/der Wasserturm füllt sich mit den Abrufen am LV-Tracker/g, "hier zählen die Abrufe am LV-Tracker"],
    [/Geisterlichter über dem Wasserturm: /g, ""], [/LV-Speicher neben dem Wasserturm: /g, ""],
    [/Stellwerk ([A-ZÄÖÜ])/g, "$1"], [/Haltestelle der Mitarbeiter: /g, ""], [/; die Tram fährt zu den Baustellen/g, ""],
    [/Aus der Wolke fallen die Störungen als blaue Blitze auf Bahnhöfe, Bedingungen und Baustellen/g, "Störungen treffen Bahnhöfe, Bedingungen und Baustellen"],
    [/Das Viertel der Mitarbeiter-App, für sich\./g, "Die Mitarbeiter-App."], [/im Viertel Terrain/g, "in der Mitarbeiter-App"],
    [/Die Abfahrtstafel der Ausnahmen: /g, ""], [/Fahrkarten \(Optionen\)/g, "Optionen"], [/\bFahrkarten\b/g, "Optionen"], [/\bFahrkarte\b/g, "Option"],
    [/Der langsame Ring um die ganze Stadt: /g, ""], [/die ganze Stadt mit/g, "der ganze Betrieb mit"], [/rund um die Stadt/g, ""],
    [/Die gestrichelten Fäden führen/g, "Gestrichelte Linien führen"], [/Zwei Geister nebeneinander/g, "Zwei Proben nebeneinander"],
    [/\bViertel\b/g, "Bereich"], [/Rangierbahnhof/g, "Verteiler"], [/\bSchranken\b/g, "Bedingungen"], [/Schranke „/g, "Bedingung „"],
    [/Ein Blitz der Störung, dann steigt ein Licht zum Turm\./g, "Der Zwilling erfährt es sofort."],
    [/Gesamt-Soll/g, "Gesamt-Ziel"], [/Soll-Werte/g, "Ziel-Werte"], [/\b([Dd])as Soll\b/g, "$1as Ziel"], [/\bSoll gegen Ist\b/g, "Ziel gegen Ist"],
    [/\bGlieder\b/g, "Bahnhöfe"], [/\bGlied (\d)/g, "Bahnhof $1"], [/\bGlied\b/g, "Bahnhof"], [/\bTotzeit/g, "Wartezeit"],
    [/\bRegelkreis-Ring\b/g, "Ring des Zwillings"], [/\b([Mm])ein Regelkreis\b/g, "$1ein Kreislauf"],
    [/\bEngpass im Plan\b/g, "Wo es im Plan hakt"], [/\bEngpass führt\b/g, "wo es hakt, führt"], [/\bEngpass\b/g, "wo es hakt"],
    [/\bLücke der Woche\b/g, "was diese Woche fehlt"], [/\bLücke geschlossen\b/g, "nichts fehlt mehr"], [/\bLücke\b/g, "was fehlt"],
    [/\bBeobachter\b/g, "Schätzer"], [/\bQuelle\b/g, "Herkunft"], [/\bMedian\b/g, "üblicher Wert"],
    [/\bSoll(?=[-\/,:)]|$| ·| je\b| aus\b| festlegen| der Abdeckung)/g, "Ziel"], [/([-\/]|→ )Soll\b/g, "$1Ziel"], [/(\d)\s?h\b/g, "$1 Std."],
    [/ {2,}/g, " "],
  ];
  const klar = (t) => { let s = String(t == null ? "" : t); for (const [re, neu] of KLAR) s = s.replace(re, neu); return s.trim(); };
  const FAKT_NAME = { Soll: "Ziel", "Verlust an diesem Glied": "Fehlt hier", Quelle: "Gemessen in", Stand: "Stand der Messung", Profil: "Hält den Bahnhof", "Zeilen im Katalog": "Zeilen im Katalog", Hält: "Hält" };
  const kurz = (t, n) => { const s = String(t || ""); return s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s; };

  // ---------- les lieux du dessin : chacun est un élément réel du jumeau ----------
  // typ : organ · turm · profil · bahnhof · mensch · kanal · baustelle · bedingung · aussen · boden
  // wer : qui agit ici — "zwilling", "mensch" ou "beide" (le Zwilling propose, une personne décide)
  const ORTE = [
    { id: "org.sinne", typ: "organ", name: "Sinne", kurz: "misst, was ist", wer: "zwilling", satz: "Die Sinne messen, was im Betrieb wirklich passiert: Stunden, Fristen, Nachweise, Meldungen. Weicht etwas ab, wird daraus ein Signal." },
    { id: "org.voraus", typ: "organ", name: "Vorausschau", kurz: "sieht, was kommt", wer: "zwilling", satz: "Die Vorausschau schaut 28 Tage nach vorn: Urlaub, ablaufende Nachweise, Fristen. So warnt der Zwilling, bevor eine Stunde verloren geht." },
    { id: "zw.tuerme", typ: "turm", name: "Regler", kurz: "vergleicht mit dem Ziel", wer: "beide", satz: "Der Regler ist das Herz des Zwillings. Er hält das Ziel, vergleicht es mit dem, was gemessen ist, und entscheidet, was vorgeschlagen wird. Hier stellst du das Ziel ein." },
    { id: "org.vorschlag", typ: "organ", name: "Vorschläge", kurz: "macht Vorschläge", wer: "zwilling", satz: "Aus jeder Abweichung macht der Zwilling einen Vorschlag: wenige Optionen, eine Karte, ein Knopf. Die Karte geht an das Profil, das entscheiden darf." },
    { id: "org.sim", typ: "organ", name: "Probe", kurz: "probiert vorher aus", wer: "zwilling", satz: "Hier wird ausprobiert, bevor etwas geändert wird: „Was wäre, wenn?“. Eine Probe schreibt nichts in den Betrieb." },
    { id: "org.haende", typ: "organ", name: "Hände", kurz: "handelt", wer: "beide", satz: "Die Hände führen aus. Je nach Stufe meldet der Zwilling nur, schlägt vor, fragt dich oder macht es selbst. Lohn und Geld macht er nie allein." },
    { id: "org.stimme", typ: "organ", name: "Stimme", kurz: "spricht mit dir", wer: "zwilling", satz: "Die Stimme ist Josan. Er sagt jedem Profil und jedem Mitarbeiter, was zu tun ist: über Glocke, Chat und Mitteilungen. Jeder bekommt nur seinen Teil." },
    { id: "org.gedaechtnis", typ: "organ", name: "Gedächtnis", kurz: "merkt sich alles", wer: "zwilling", satz: "Das Gedächtnis behält, was passiert ist und was es gebracht hat. Daraus lernt der Zwilling einmal im Monat und schlägt bessere Ziele vor." },
    { id: "prof.projektmanager", typ: "profil", p: "projektmanager", kurz: "holt den Auftrag, zieht Bilanz" },
    { id: "prof.einsatzleiter", typ: "profil", p: "einsatzleiter", kurz: "plant und besetzt" },
    { id: "prof.chefin", typ: "profil", p: "chefin", kurz: "gibt das Ziel vor" },
    { id: "prof.teamleiter", typ: "profil", p: "teamleiter", kurz: "organisiert das Team" },
    { id: "prof.lnb", typ: "profil", p: "lnb", kurz: "sichert den Nachweis" },
    { id: "prof.lohn", typ: "profil", p: "lohn", kurz: "rechnet ab · bleibt außen", lohn: true },
    { id: "prof.statistiker", typ: "profil", p: "statistiker", kurz: "wertet aus" },
    { id: "ort.kanal", typ: "kanal", name: "Kommunikation", kurz: "Glocke · Chat · Josan · Entscheidungen", wer: "beide", gruppe: "Kommunikation", satz: "Über diese Wege sprechen Büro, Mitarbeiter und Zwilling miteinander. Jede Meldung der App geht über einen davon, und jeder bekommt nur, was ihn betrifft." },
    { id: "prof.mitarbeiter", typ: "mensch", p: "mitarbeiter", name: "Der Mitarbeiter", kurz: "macht die Stunde", wer: "mensch", satz: "Der Mitarbeiter steht in der Mitte: er bestätigt seine Schicht, arbeitet auf der Baustelle und meldet, was passiert. Ohne ihn gibt es keine Stunde. Personen werden gezählt, nie genannt." },
    { id: "prof.sakra", typ: "mensch", p: "sakra", name: "Sakra vor Ort", kurz: "meldet das Team, reicht den Nachweis ein", wer: "mensch", satz: "Der Sakra vor Ort meldet, wer wirklich da war, und reicht den Leistungsnachweis ein. So wird aus der Arbeit eine nachgewiesene Stunde." },
    { id: "bs.A", typ: "baustelle" }, { id: "bs.B", typ: "baustelle" }, { id: "bs.C", typ: "baustelle" },
    { id: "rk.stoerung", typ: "aussen", name: "Störungen", kurz: "kommen von außen", wer: "zwilling", satz: "Krankheit, Planänderung, neuer Auftrag, Panne: Störungen treffen den Betrieb von außen. Der Zwilling erkennt sie und startet den passenden Ablauf." },
    { id: "bed.gleis", typ: "sammel", name: "Die nächsten 28 Tage", kurz: "alle 8 Bedingungen werden vorab geprüft", wer: "zwilling", satz: "Für jede geplante Schicht der nächsten 28 Tage prüft der Zwilling die 8 Bedingungen. Fehlt eine, hält er die Stunde fest, bevor sie verloren geht." },
    { id: "netz", typ: "boden", name: "Netz der Abläufe", kurz: "53 Abläufe · 17 Funktionen", wer: "beide", satz: "Jeder Ablauf ist ein fester Weg mit Schritten und Fristen. Ein Signal startet ihn. Der Zwilling gibt ihn von Schritt zu Schritt weiter, erinnert und eskaliert." },
    { id: "kat", typ: "boden", name: "Katalog", kurz: "1535 Zeilen: wer bekommt was", wer: "zwilling", satz: "Der Katalog ist die eine Verteiltabelle. Jede Meldung, Entscheidung und Aktion der App steht hier, mit den Profilen, die sie bekommen." },
    { id: "ort.fenster", typ: "boden", name: "Fenster der App", kurz: "alle Module und ihr Verhalten", wer: "mensch", gruppe: "Module", satz: "Jedes Fenster der App mit seinem Verhalten: was es zeigt, was es vorher durchspielt und was geschützt ist." },
    { id: "ort.zeit", typ: "boden", name: "Zeit", kurz: "heute · Rückblick · 28 Tage voraus", wer: "zwilling", gruppe: "Zeit", satz: "Der Zwilling arbeitet in vier Geschwindigkeiten: Stunde, Tag, Woche, Monat. Hier stehen die Uhr, die Zeitfenster und der Rückblick." },
    { id: "ort.umsetzung", typ: "boden", name: "Umsetzung und Schalter", kurz: "was gebaut ist, was noch kommt", wer: "mensch", gruppe: "Umsetzung", satz: "Der Stand des Baus: Phasen, Korrekturen, Schritte. Und die Schalter, hinter denen jede Funktion liegt, mit ihrem Stand in der Produktion." },
  ];
  const BED_PROFIL = ["verwaltung", "qm", "fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "master"];
  const BED_KURZ = { verwaltung: "hält die Papiere in Ordnung", qm: "weist ein und prüft", fuhrpark: "stellt Fahrzeug und Fahrer", fahrgemeinschaft: "organisiert die Fahrt", unterkunft: "bucht das Bett", material: "stellt das Material", kraftstoff: "sorgt für Kraftstoff", master: "hält das System am Laufen" };
  const BAHNHOF_SATZ = { 1: "Hier beginnt jede Stunde: der Kunde beauftragt sie.", 2: "Hier wird die Stunde geplant: eine Person, ein Ort, ein Tag.", 3: "Hier bestätigt der Mitarbeiter seine Schicht. Erst dann ist die Stunde sicher besetzt.",
    4: "Hier wird gearbeitet: die Stunde ist auf der Baustelle geleistet.", 5: "Hier wird die Stunde nachgewiesen: der Leistungsnachweis ist unterschrieben zurück.", 6: "Hier wird die Stunde freigegeben. Die Lohnberechnung selbst bleibt außen.", 7: "Hier zeigt sich, was von der beauftragten Stunde am Ende angekommen ist." };
  const ORGAN_CODE = { Sinne: "org.sinne", Vorausschau: "org.voraus", Vorschläge: "org.vorschlag", Simulation: "org.sim", Hände: "org.haende", Gedächtnis: "org.gedaechtnis", Stimme: "org.stimme", Turm: "zw.tuerme", Störung: "rk.stoerung" };
  const ORT = new Map();

  // ---------- accès aux couches du relevé ----------
  const ROH = new Map(), BEZ = new Map();
  const schichten = () => Z.SCHICHTEN.filter((s) => s.name !== "essenz");
  function roh(id) { if (ROH.has(id)) return ROH.get(id); let r = null; for (const s of schichten()) if (s.info) { try { r = s.info(id, CTX); } catch (e) { r = null; } if (r) break; } ROH.set(id, r); return r; }
  function geste(fn, id) { for (const s of schichten()) if (s[fn]) { try { const r = s[fn](id, CTX); if (r && (!Array.isArray(r) || r.length)) return r; } catch (e) { /* une couche ne casse jamais la page */ } } return null; }
  function bezug(id) { if (BEZ.has(id)) return BEZ.get(id); const S = new Set(); for (const s of schichten()) if (s.bezug) { try { (s.bezug(id, CTX) || []).forEach((x) => { if (x && x !== id) S.add(x); }); } catch (e) { /* */ } } const l = [...S].filter((x) => gibt(x)); BEZ.set(id, l); return l; }
  const gibt = (id) => ORT.has(id) || !!roh(id);
  const fakt = (r, name) => { const f = r && (r.fakten || []).find((x) => x[0] === name); return f ? String(f[1]) : null; };
  const ZUSTAND_WORT = { ok: "läuft", zb: "braucht Aufmerksamkeit", eng: "hier hakt es", nm: "nicht gemessen", blau: "Störung" };
  function info(id) {
    const o = ORT.get(id), r = roh(id); if (!o && !r) return null;
    const lohn = !!((r && r.lohn) || (o && o.lohn) || id === "prof.lohn");
    return { id, ort: !!o, typ: o ? o.typ : null, name: (o && o.name) || klar((r && r.name) || id), kurz: (o && o.kurz) || "", satz: (o && o.satz) || klar((r && r.satz) || ""), gruppe: (r && r.gruppe) || (o && o.gruppe) || "Weitere",
      zustand: lohn ? "nm" : (r && r.zustand) || null, zustandText: r && r.zustandText ? klar(r.zustandText) : "", fakten: ((r && r.fakten) || []).filter((f) => !/^Inventar|^Im Code$|^Tür$|^Drähte hinein \(Inventar\)/.test(f[0])).map((f) => [FAKT_NAME[f[0]] || klar(f[0]), klar(f[1])]),
      programmiert: r ? r.programmiert : true, lohn, oeffnen: lohn ? null : (r && r.oeffnen) || null, schluessel: (r && r.schluessel) || null, wer: (o && o.wer) || null, roh: r };
  }
  const name = (id) => { const i = info(id); return i ? i.name : id; };

  // ---------- le lieu de chaque élément (« heim ») ----------
  const HEIM = new Map();
  const NACH_GRUPPE = {
    Module: "ort.fenster", Verhalten: "ort.fenster", Abläufe: "netz", Aufgaben: "netz", Funktionen: "netz", Vorgänge: "netz", Blockaden: "netz", "Netz-Zentrale": "netz", Netz: "netz",
    Optionen: "org.vorschlag", Ausnahmen: "org.vorschlag", Signale: "org.sinne", Starter: "org.sinne", Weichen: "org.sinne",
    Kettenschritte: "org.haende", Handlungsketten: "org.haende", "Regelkreis · Kette": "org.haende", Hände: "org.haende", Selbstständigkeit: "org.haende", Schutz: "org.haende", Eskalation: "org.haende",
    Etappen: "ort.zeit", Zeit: "ort.zeit", Zeitfenster: "ort.zeit", Zeitregler: "ort.zeit", Montag: "ort.zeit", "Nächste 28 Tage": "org.voraus", Rückblick: "org.gedaechtnis", "Vier Geschwindigkeiten": "zw.tuerme",
    Regelkreis: "zw.tuerme", Regler: "zw.tuerme", Fähigkeiten: "zw.tuerme", Anschlüsse: "zw.tuerme", Leitstand: "zw.tuerme", Fristen: "zw.tuerme", Zwilling: "zw.tuerme", Querwirkungen: "zw.tuerme", Blicke: "zw.tuerme",
    Phasen: "ort.umsetzung", Korrekturen: "ort.umsetzung", Umsetzung: "ort.umsetzung", Umsetzungsschritte: "ort.umsetzung", Schalter: "ort.umsetzung", Audit: "ort.umsetzung",
    Katalog: "kat", Bereiche: "kat", Verteilung: "org.stimme", Störungen: "rk.stoerung", Ereignisse: "rk.stoerung", "Und wenn?": "org.sim", Organe: "zw.tuerme", Terrain: "prof.mitarbeiter", Bedingungen: "bed.gleis", Geld: "prof.kraftstoff",
  };
  function heim(id) {
    if (HEIM.has(id)) return HEIM.get(id);
    const set = (v) => { HEIM.set(id, v); return v; };
    if (ORT.has(id)) return set(id);
    const pr = (p) => (ORT.has(`prof.${p}`) ? `prof.${p}` : null); let m;
    if ((m = /^(?:ziel|hebel)\.([a-z_]+)\.\d+$/.exec(id)) && pr(m[1])) return set(pr(m[1]));
    if ((m = /^(?:karte|gewicht|matrix)\.([a-z_]+)$/.exec(id)) && pr(m[1])) return set(pr(m[1]));
    if ((m = /^ver\.([a-z_]+)\./.exec(id)) && pr(m[1])) return set(pr(m[1]));
    if ((m = /^(?:soll|frische|totzeit|beobachter|luecke)\.g(\d)$/.exec(id))) return set(`g${m[1]}`);
    if (/^g5\.s/.test(id)) return set("g5");
    if (id === "luecke") return set(`g${A.kette().engpass || 3}`);
    if (id === "lv" || /^bilanz/.test(id)) return set("g7");
    if (id === "schicht" || id === "wochenplan.zwilling") return set("g2");
    if (id === "prof.cockpit") return set("prof.chefin");
    if (id === "ma.band" || /^ter(\.|$)/.test(id)) return set("prof.mitarbeiter");
    if (id === "motor.uhr") return set("ort.zeit");
    if (id === "ki.feder" || /^kat\.regel\./.test(id) || id === "verteilung.geldschritte") return set("org.stimme");
    if (/^mod\./.test(id)) { const md = A.module().find((x) => `mod.${x.view}` === id), b = md ? String(md.bereich || "") : ""; if (/Kommunikation/i.test(b)) return set("ort.kanal"); if (/Terrain|Mitarbeiter/i.test(b)) return set("prof.mitarbeiter"); return set("ort.fenster"); }
    if (id === "kat.dom.kommunikation" || id === "ber.kommunikation") return set("ort.kanal");
    if (/^as\./.test(id)) { const o = String(fakt(roh(id), "Organ") || "").split(" ")[0]; return set(ORGAN_CODE[o] || "zw.tuerme"); }
    if (/^ww\./.test(id)) { const e = bezug(id).filter((x) => !/^ww\./.test(x)); for (const x of e) { const h = heim(x); if (h) return set(h); } return set("netz"); }
    const r = roh(id); const g = r && r.gruppe;
    if (g === "Profile") return set("zw.tuerme");
    return set(NACH_GRUPPE[g] || "zw.tuerme");
  }
  let IDS = [], BEW = null;
  function bewohner(ortId) {
    if (!BEW) { BEW = new Map(); for (const id of IDS) { if (ORT.has(id)) continue; const h = heim(id), i = info(id); if (!i) continue; if (!BEW.has(h)) BEW.set(h, new Map()); const G = BEW.get(h); if (!G.has(i.gruppe)) G.set(i.gruppe, []); G.get(i.gruppe).push(id); } }
    return BEW.get(ortId) || new Map();
  }

  // ---------- le catalogue (1535 lignes) : qui parle à qui, par quel canal ----------
  const KANAELE = [
    { id: "glocke", name: "Glocke", satz: "Die Glocke meldet jedem, was ihn betrifft.", re: /Glocke|Benachrichtigung/i },
    { id: "chat", name: "Chat", satz: "Chat im Team, auf der Baustelle und für Anträge und Belege.", re: /Chat|Faden|Kanal „|Posteingang/i },
    { id: "josan", name: "Josan", satz: "Josan antwortet, erinnert und nimmt Aufträge an.", re: /Josan|Assistent/i },
    { id: "entscheid", name: "Entscheidungen", satz: "Was eine Entscheidung braucht, steht im Entscheidungsfeld des Profils.", re: /Entscheidung|Kompass/i },
    { id: "lage", name: "Lage und Verlauf", satz: "Die Lage, das Dossier und der Verlauf: wer hat was getan.", re: /./ },
  ];
  const kanalVon = (z) => KANAELE.find((k) => k.re.test(z.b || "")) || KANAELE[KANAELE.length - 1];
  const reP = new Map(); const hatH = (z, p) => { if (!reP.has(p)) reP.set(p, new RegExp(`(^|[^a-zäöü])${p}([^a-zäöü]|$)`, "i")); return reP.get(p).test(z.h || ""); };
  const zeilenAn = (p) => KAT.filter((z) => (z.v || []).includes(p));
  const zeilenVon = (p) => KAT.filter((z) => hatH(z, p));
  const KOMM = () => KAT.filter((z) => z.d === "kommunikation");
  // ce que le Mitarbeiter déclenche et qui arrive chez un profil ; ce qu'un profil reçoit en tout
  function austausch(p) {
    const vomMa = KAT.filter((z) => hatH(z, "mitarbeiter") && (z.v || []).includes(p)), anMa = KAT.filter((z) => (z.v || []).includes("mitarbeiter") && hatH(z, p));
    return { vomMa, anMa };
  }

  // ---------- les profils : « Mein Zwilling » (stadt.json) + le réseau (Abläufe, Signale) ----------
  const PROFILE = ["chefin", "teamleiter", "master", "einsatzleiter", "lohn", "verwaltung", "lnb", "projektmanager", "kraftstoff", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "qm", "statistiker"];
  const VERTRETUNG = {}; // lu dans les éléments ver.a.b du relevé (proposition du code, jamais décidée ici)
  const pname = (p) => A.profilName(p) || p;
  const abtVon = (f) => { const x = A.funktionen().find((y) => y.id === f); return x ? x.abteilung : null; };
  const gliedNr = (key) => { for (let n = 1; n <= 7; n += 1) if (A.glied(n).key === key) return n; return 0; };
  function profil(p) {
    const st = (A.stadt() && A.stadt().profile[p]) || null, fn = A.funktionen().filter((f) => f.abteilung === p).map((f) => f.id);
    const schritte = []; A.ablaeufe().forEach((a) => a.schritte.forEach((s) => { if (fn.includes(s.f)) schritte.push({ ablauf: a.id, nr: s.nr, f: s.f, frist: s.frist }); }));
    const signale = A.signale().filter((s) => s.funktion_id && fn.includes(s.funktion_id));
    const bed = A.bedingungen().filter((b) => b.profil === p);
    return { p, name: pname(p), rolle: st ? st.rolle : "", ziele: st ? st.ziele || [] : [], hebel: st ? st.hebel || [] : [], last: st ? st.last : (A.stadt().extra || {})[p] || 0,
      bahnhoefe: st && st.glieder ? st.glieder.map(gliedNr).filter(Boolean) : [], funktionen: fn, schritte, ablaeufe: [...new Set(schritte.map((s) => s.ablauf))], signale, bedingungen: bed, vertretung: VERTRETUNG[p] || null };
  }
  // où passe un Ablauf : la suite des profils (une fonction sans Abteilung = pas de lieu)
  function ablaufWeg(a) { return a.schritte.map((s) => { const p = abtVon(s.f); return { nr: s.nr, f: s.f, p, ort: p && ORT.has(`prof.${p}`) ? `prof.${p}` : null, frist: s.frist, lohn: p === "lohn" }; }); }
  const ablaufName = (id) => { const r = roh(`abl.${id}`); return (r && r.name) || id; };
  const ablaufTexte = (id) => (fakt(roh(`abl.${id}`), "Schritte") || "").split(" · ").map((x) => x.trim().replace(/^\d+\.\s*/, ""));
  const funktionName = (id) => { const r = roh(`fn.${id}`); return ((r && r.name) || id).replace(/^Funktion\s+/, ""); };
  const signalName = (typ) => (GEN.namen && GEN.namen.signale && GEN.namen.signale[typ]) || ((roh(`sig.${typ}`) || {}).name) || typ;
  // les Abläufe rattachés à une halte (table « rattachement » : proposition, à confirmer par la propriétaire)
  function ablaeufeAm(n) { const t = (A.rattachement() || {}).tabelle || {}; const out = []; Object.entries(t).forEach(([k, l]) => { const nrs = (k.match(/\d/g) || []).map(Number); const von = nrs[0], bis = nrs[nrs.length - 1]; if (n >= von && n <= bis) out.push(...l); }); return [...new Set(out)]; }

  // ---------- les clés (Schalter) : état lu en production, seulement pour les clés que la maquette nomme ----------
  const SCHL = (GEN.schluessel && GEN.schluessel.zustand) || {};
  const schluesselStand = (GEN.schluessel && GEN.schluessel.stand) || null;
  function schluessel(k) { if (!k) return null; const teile = String(k).split(/[,;]|\s+mit\s+|\(|\)/).map((x) => x.trim()).filter((x) => /[:.]/.test(x)); const l = (teile.length ? teile : [String(k)]).map((x) => ({ k: x, z: SCHL[x] || null })); return l; }
  const schluesselWort = (z) => (z === "an" || z === "ein" ? "an" : z === "aus" ? "aus" : z === "anders" ? "anders eingestellt" : "nicht gelesen");

  // ---------- démarrage ----------
  async function start() {
    await A.laden();
    try { const k = await fetch("katalog-1213.json").then((x) => (x.ok ? x.json() : null)); KAT = (k && k.zeilen) || []; } catch (e) { KAT = []; }
    CTX = { A, ZS: Z, S: { modus: "2d", profil: "Geschäftsführung", stufe: 1, szen: 0, schritt: -1 } };
    Z.plaetzeSammeln(CTX);
    // les lieux qui dépendent des données : profils, haltes, conditions, chantiers
    for (const o of ORTE) { if (o.p && !o.name) o.name = pname(o.p); ORT.set(o.id, o); }
    for (let n = 1; n <= 7; n += 1) { const g = A.glied(n); ORT.set(`g${n}`, { id: `g${n}`, typ: "bahnhof", n, name: g.label, kurz: "", wer: "mensch", satz: BAHNHOF_SATZ[n] }); }
    A.bedingungen().forEach((b, i) => { ORT.set(`bed.${b.key}`, { id: `bed.${b.key}`, typ: "bedingung", key: b.key, name: b.label, kurz: "", wer: "beide", i }); const p = b.profil || BED_PROFIL[i]; if (!ORT.has(`prof.${p}`)) ORT.set(`prof.${p}`, { id: `prof.${p}`, typ: "profil", p, name: pname(p), kurz: BED_KURZ[p] || "", unten: true, i }); });
    ["A", "B", "C"].forEach((b) => { const o = ORT.get(`bs.${b}`); o.name = `Baustelle ${b}`; o.kurz = "(erfunden)"; });
    for (const o of ORT.values()) if (o.typ === "profil" && !o.satz) { const st = A.stadt().profile[o.p]; o.satz = klar(`${st ? st.rolle : ""}${o.lohn ? " Lohn bleibt außen: sichtbar, aber nie gespielt und nie einstellbar." : ""}`); o.wer = "mensch"; }
    IDS = [...new Set([...Z.PLATZ.keys(), ...ORT.keys()])].filter((id) => gibt(id));
    IDS.forEach((id) => { const m = /^ver\.([a-z_]+)\.([a-z_]+)$/.exec(id); if (m) VERTRETUNG[m[1]] = m[2]; });
    BEREIT = true; return true;
  }

  return { A, Z, GEN, esc, zahl, std, ruhig, klar, kurz, auf, ruf, start, bereit: () => BEREIT, ORT, ORTE: () => [...ORT.values()], PROFILE, BED_PROFIL,
    roh, info, name, geste, bezug, gibt, fakt, heim, bewohner, ids: () => IDS, ZUSTAND_WORT,
    kat: () => KAT, KANAELE, kanalVon, KOMM, zeilenAn, zeilenVon, austausch, hatH,
    pname, profil, abtVon, gliedNr, ablaufWeg, ablaufName, ablaufTexte, funktionName, signalName, ablaeufeAm, VERTRETUNG,
    schluessel, schluesselWort, schluesselStand, ctx: () => CTX };
})();
