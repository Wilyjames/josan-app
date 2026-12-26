// B3 (17.12) · CATALOGUE UNIQUE des Abläufe : D1 + D2 + D3 + D4 + D5 + D-LOHN → KATALOG.json et KATALOG.md.
// Chaque Ablauf : son événement, ses pas, son signal de fin et sa suite (ou le trou noté). Doublons fusionnés
// (b3-zusammenlegung.json, décidé et motivé à la main). Table « ancien id → nouveau ou périmé » et liste exacte
// des anciens Abläufe à effacer complètement (avec les fichiers qui les portent encore).
//   node docs/ablaeufe-1217/katalog-bauen.mjs          → écrit KATALOG.json et KATALOG.md
//   node docs/ablaeufe-1217/katalog-bauen.mjs --check  → code 1 si un des deux n'est pas à jour
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../..");
const DISS = path.join(WURZEL, "docs/ablaeufe-1216/dissection");
const lies = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const QUELLEN = { D1: "D1.json", D2: "D2.json", D3: "D3.json", D4: "D4.json", D5: "D5.json", DL: "lohn/DL.json" };
const SRC = Object.fromEntries(Object.entries(QUELLEN).map(([k, f]) => [k, lies(path.join(DISS, f))]));
const ZUS = lies(path.join(HIER, "b3-zusammenlegung.json"));
const ALTB3 = lies(path.join(HIER, "b3-alt-urteile.json"));
const uniq = (a) => [...new Set(a.filter(Boolean))];
const zeile = (x) => (typeof x === "string" && /\.(jsx?|mjs|sql|ts|json):\d+/.test(x) ? x.match(/[^\s(;,]+\.(?:jsx?|mjs|sql|ts|json):\d+/)[0] : null);
const kurz = (x, n = 400) => { const s = String(x ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };

// ---------- normalisation : un format pour les six dissections ----------
const KAT = new Map();   // id → Ablauf
const UMBENANNT = [];
function artVon(t) {
  const s = String(t || "").toLowerCase();
  if (/^(clic|klick|eingabe|app_eingabe|knopf|bouton|saisie)/.test(s)) return "eingabe";
  if (/^(geste:|signal)/.test(s)) return "signal";
  if (/cron|frist|tic|uhr|zeit|kalender|tag/.test(s)) return "frist";
  if (/db_|trigger|schreib|écriture|ecriture/.test(s)) return "datenaenderung";
  if (/auto|chargement|laden|start|system|rendu|effet/.test(s)) return "system";
  return s ? "eingabe" : "eingabe";
}
function d1d3(q) {
  const d = SRC[q]; const G = new Map(d.gestes.map((g) => [g.id, g]));
  for (const a of d.ablaeufe) {
    const g0 = G.get(a.schritte[0].geste) || {}; const gN = G.get(a.schritte[a.schritte.length - 1].geste) || {};
    const ausl = q === "D1" ? g0.declencheur : g0.ausloeser;
    const ecran = q === "D1" ? g0.ecran : g0.ecran && (g0.ecran.datei || g0.ecran.komponente);
    const beleg0 = q === "D1" ? (g0.appels || [])[0] : g0.definition;
    const sig = q === "D1" ? (gN.signaux || []).find((s) => !s.devrait && s.ou) : (gN.signale || []).find((s) => s.fundstelle);
    const ecrit = q === "D1" ? (gN.ecrit || [])[0] && `${gN.ecrit[0].art}:${gN.ecrit[0].cible}` : (gN.schreibt || [])[0] && `${gN.schreibt[0].art}:${gN.schreibt[0].ziel}`;
    const weiterExt = (a.weiter_extern || []).flat();
    const neuId = KAT.has(a.id) ? `${a.id}.2` : a.id; if (neuId !== a.id) UMBENANNT.push({ alt: a.id, neu: neuId, quelle: q, grund: "id déjà pris par un autre Ablauf de la même dissection" });
    KAT.set(neuId, {
      id: neuId, quelle: q, titel_de: a.titre_de || g0.titre_de || g0.titel_de || a.id,
      ereignis: { art: artVon(ausl), was: kurz(`${ausl || "Eingabe"}${q === "D1" && g0.bouton ? ` · « ${g0.bouton} »` : q === "D3" && g0.ecran && g0.ecran.knopf_de ? ` · « ${g0.ecran.knopf_de} »` : ""}${ecran ? ` — ${ecran}` : ""}`), beleg: zeile(beleg0) || zeile(ecran), abgeleitet: "premier geste (déclencheur, écran)" },
      schritte: a.schritte.map((s) => ({ geste: s.geste, profil: s.profil, ecran: kurz(s.ecran || "", 160) || null, beleg: zeile((G.get(s.geste) || {}).definition) || zeile(((G.get(s.geste) || {}).appels || [])[0]) })),
      endSignal: sig ? { was: kurz(q === "D1" ? `${sig.type} ${sig.quoi}` : `${sig.art} ${sig.typ}`), beleg: zeile(q === "D1" ? sig.ou : sig.fundstelle), abgeleitet: "signal du dernier geste" }
        : { was: kurz(`écriture du dernier geste : ${ecrit || gN.id || "—"} (aucun signal hors écran)`), beleg: zeile(q === "D1" ? (gN.appels || [])[0] : ((gN.schreibt || [])[0] || {}).fundstelle) || zeile(gN.definition), abgeleitet: "écriture du dernier geste" },
      weiter: [...(a.weiter || [])], suite_hors: weiterExt.filter((x) => !/^D\d\./.test(x) || true).map((x) => kurz(x, 200)), trous: [],
      niveau: { regler: "aucun relevé (dissection sans champs d'autonomie)" }, paie: false,
    });
  }
}
d1d3("D1"); d1d3("D3");
for (const a of SRC.D2.ablaeufe) KAT.set(a.id, {
  id: a.id, quelle: "D2", titel_de: a.titre_de,
  ereignis: { art: artVon(a.ereignis && a.ereignis.art), was: kurz(a.ereignis && a.ereignis.was), beleg: zeile(a.ereignis && a.ereignis.erkannt), ...(a.ereignis && a.ereignis.art !== "eingabe" && !zeile(a.ereignis.erkannt) ? { erkennung_fehlt: a.ereignis.erkannt ? `reconnu seulement à la lecture d'un écran, sans ligne qui le détecte (${kurz(a.ereignis.erkannt, 120)}) — trou de détection` : "aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection" } : {}) },
  schritte: a.schritte.map((s) => ({ geste: s.geste, profil: s.profil, ecran: kurz(s.ecran || "", 160) || null, beleg: null })),
  endSignal: { was: kurz(a.endSignal && a.endSignal.was), beleg: zeile(a.endSignal && a.endSignal.beleg) },
  weiter: [...(a.weiter || [])], suite_hors: (a.weiter_ausloesung || []).filter((w) => !(a.weiter || []).includes(w.ablauf)).map((w) => kurz(`${w.ablauf} : ${w.wie}`, 200)),
  trous: (a.trous || []).map((t) => kurz(typeof t === "string" ? t : t.was || JSON.stringify(t), 300)),
  niveau: { regler: kurz(a.stufe_kette && a.stufe_kette.regler, 200), erbt: kurz(a.stufe_kette && a.stufe_kette.erbt, 200) }, paie: false,
});
for (const a of SRC.D4.ablaeufe) KAT.set(a.id, {
  id: a.id, quelle: "D4", titel_de: a.titre_de,
  ereignis: { art: artVon(a.ereignis && a.ereignis.art), was: kurz(a.ereignis && a.ereignis.quoi), beleg: zeile(a.ereignis && a.ereignis.ou) },
  schritte: a.schritte.map((s) => ({ geste: s.geste, profil: s.profil, ecran: kurz(s.ecran || "", 160) || null, beleg: null })),
  endSignal: a.endSignal ? { was: kurz(typeof a.endSignal === "string" ? a.endSignal : a.endSignal.was || a.endSignal.quoi), beleg: zeile(typeof a.endSignal === "string" ? a.endSignal : JSON.stringify(a.endSignal)) }
    : { was: kurz(`écriture du dernier geste : ${a.schritte[a.schritte.length - 1].geste} (aucun signal de fin relevé par D4)`), beleg: zeile(((a.signal_aus || [])[0] || {}).ou) || zeile(a.ereignis && a.ereignis.ou), abgeleitet: "écriture du dernier geste" },
  weiter: [...(a.weiter || [])], suite_hors: (a.weiter_extern || []).flat().map((x) => kurz(x, 200)),
  trous: (a.trous || []).map((t) => kurz(typeof t === "string" ? t : t.was || t.text || JSON.stringify(t), 300)),
  niveau: { regler: kurz(typeof a.regler === "string" ? a.regler : JSON.stringify(a.regler || ""), 200), kette: kurz(typeof a.kette === "string" ? a.kette : JSON.stringify(a.kette || ""), 200) }, paie: false,
});
for (const q of ["D5", "DL"]) for (const a of SRC[q].ablaeufe) KAT.set(a.id, {
  id: a.id, quelle: q, titel_de: a.titre_de,
  ereignis: { art: artVon(a.ereignis && a.ereignis.art), was: kurz(a.ereignis && a.ereignis.text_de), beleg: zeile(a.ereignis && a.ereignis.beleg) },
  schritte: a.schritte.map((s) => ({ geste: s.geste, profil: s.profil, ecran: kurz(s.ecran || "", 160) || null, beleg: zeile(s.beleg) })),
  endSignal: a.endSignal && a.endSignal.name && !/^(null|keins|keines)/i.test(a.endSignal.name) ? { was: kurz(a.endSignal.name), beleg: zeile(a.endSignal.beleg) }
    : { was: kurz(`écriture du dernier pas : ${a.schritte[a.schritte.length - 1].schreibt || a.schritte[a.schritte.length - 1].geste} (aucun signal de fin)`), beleg: zeile(a.schritte[a.schritte.length - 1].beleg), abgeleitet: "écriture du dernier pas" },
  weiter: uniq([...(a.weiter || []), ...(a.weiter_extern || []).map((x) => x.nach)]),
  suite_hors: (a.weiterOffen || []).map((x) => kurz(x, 200)),
  trous: (a.weiter_soll || []).map((x) => kurz(`${x.nach} — ${x.anschluss_de}`, 300)),
  niveau: { regler: kurz(uniq(a.schritte.map((s) => s.regler && s.regler.wo)).join(", "), 200), kette: kurz(a.verkettung_stufe && a.verkettung_stufe.art, 60) }, paie: q === "DL",
});
const N_ROH = KAT.size;
const PRO_QUELLE = Object.fromEntries(Object.keys(QUELLEN).map((q) => [q, SRC[q].ablaeufe.length]));

// ---------- fusion des doublons ----------
const UMLEIT = new Map();
for (const f of ZUS.fusion) {
  const z = KAT.get(f.behalten); if (!z) throw new Error(`fusion : ${f.behalten} inconnu`);
  for (const id of f.absorbiert) {
    const b = KAT.get(id); if (!b) throw new Error(`fusion : ${id} inconnu`);
    const gs = new Set(z.schritte.map((s) => s.geste));
    for (const s of b.schritte) if (!gs.has(s.geste)) z.schritte.push(s);
    z.weitere_ereignisse = [...(z.weitere_ereignisse || []), { ...b.ereignis, von: id }];
    z.weiter = uniq([...z.weiter, ...b.weiter]); z.suite_hors = uniq([...z.suite_hors, ...b.suite_hors]); z.trous = uniq([...z.trous, ...b.trous]);
    z.fusioniert = [...(z.fusioniert || []), { id, quelle: b.quelle, grund: f.grund }];
    z.paie = z.paie || b.paie; UMLEIT.set(id, f.behalten); KAT.delete(id);
  }
}
const ziel = (id) => { let x = id; const seen = new Set(); while (UMLEIT.has(x) && !seen.has(x)) { seen.add(x); x = UMLEIT.get(x); } return x; };
for (const v of ZUS.verwandt) { const a = KAT.get(ziel(v.von)); if (!a) throw new Error(`verwandt : ${v.von} inconnu`); a.weiter = uniq([...a.weiter, ziel(v.nach)]); a.verwandt = [...(a.verwandt || []), { nach: ziel(v.nach), grund: v.grund }]; }

// ---------- suites : résolues, vérifiées ; trou noté s'il n'y en a pas ----------
const offeneVerweise = [];
for (const a of KAT.values()) {
  a.weiter = uniq(a.weiter.map(ziel)).filter((w) => w !== a.id);
  const tot = a.weiter.filter((w) => !KAT.has(w)); const totId = tot.filter((w) => /^[\w.-]+$/.test(w)); if (totId.length) offeneVerweise.push({ ablauf: a.id, verweise: totId });
  a.suite_hors = uniq([...a.suite_hors, ...tot.map((w) => `${w} (id hors catalogue, cité par la dissection)`)]);
  a.weiter = a.weiter.filter((w) => KAT.has(w));
  if (!a.weiter.length && !a.trous.length) a.trous = [a.suite_hors.length ? `aucune suite lancée par le code dans le catalogue ; la dissection nomme : ${kurz(a.suite_hors.join(" ; "), 250)}` : "aucune suite lancée par le code : fin de chaîne ou trou à brancher (B4 ⑤)"];
  a.paie = a.paie || a.schritte.some((s) => /^lohn\b|^lohnsaetze\b/.test(s.geste) || s.profil === "lohn");
}
const von = new Map(); for (const a of KAT.values()) for (const w of a.weiter) von.set(w, [...(von.get(w) || []), a.id]);
for (const a of KAT.values()) a.von = von.get(a.id) || [];
for (const a of KAT.values()) if (!a.ereignis.beleg) { const b = a.schritte.map((s) => zeile(s.ecran) || s.beleg).find(Boolean); if (b) { a.ereignis.beleg = b; a.ereignis.beleg_art = "écran ou ligne du premier pas"; } }

// ---------- ancien catalogue : table ancien id → nouveau ou périmé ----------
const ALTQ = ["docs/ablaeufe-1216/katalog-v2-1216.json", "src/lib/zwilling/katalogModelle.gen.json", /* ablaeufeV2_1216.gen.json porte le NOUVEAU catalogue depuis 6a8a093350 (17.12) : ses 58 anciens ids sont ceux de katalog-v2-1216.json */ "src/modules/tagesbericht/profilVerteilungV2.json", "src/modules/tagesbericht/profilVerteilungV3.json"];
const altIds = [...new Set(ALTQ.flatMap((q) => { const j = lies(path.join(WURZEL, q)); return (j.ablaeufe || j.modelle).map((a) => a.id); }))].sort();
const urteile = new Map(altIds.map((id) => [id, []]));
const sag = (id, quelle, urteil, durch, grund) => { if (urteile.has(id)) urteile.get(id).push({ quelle, urteil, durch: uniq([].concat(durch || [])), grund: kurz(grund, 300) }); };
for (const v of lies(path.join(DISS, "d4-alt.json")).verdikte) sag(v.id, "D4", v.verdikt, v.durch, v.grund);
for (const v of lies(path.join(DISS, "d2-alt-zuordnung.json")).verdikte) sag(v.id, "D2", v.verdikt, v.durch, v.grund);
for (const k of SRC.D5.katalog_alt) sag(k.id, "D5", k.urteil, k.durch, (k.urteile_der_lots || []).join(" ; "));
for (const k of SRC.DL.katalog_alt) sag(k.id, "DL", k.urteil, k.durch, k.hinweis_de || (k.urteile_der_lots || []).join(" ; "));
for (const [id, v] of Object.entries(ALTB3.ersetzt)) sag(id, "B3", "ersetzt", v.durch, v.grund);
for (const [id, g] of Object.entries(ALTB3.veraltet)) sag(id, "B3", "veraltet", [], g);
const DEKL = /__tests__|\.test\.|\/tests?\//;
function spuren(id) {
  let out = ""; try { out = execFileSync("git", ["grep", "-l", "-w", id, "--", "src", "supabase", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":!src/lib/woche.js"], { cwd: WURZEL, encoding: "utf8" }); } catch { out = ""; }
  const nicht = new Set((ALTB3.nicht_loeschen || {})[id] || []);
  return out.split("\n").filter(Boolean).filter((f) => !DEKL.test(f) && !nicht.has(f)).sort();
}
const alt = altIds.map((id) => {
  const u = urteile.get(id);
  const durch = uniq(u.filter((x) => /^(ersetzt|identisch|ausserhalb)/.test(x.urteil)).flatMap((x) => x.durch).map(ziel)).filter((d) => KAT.has(d));
  const nurVeraltet = u.length && u.every((x) => x.urteil === "veraltet" || (/^ausserhalb/.test(x.urteil) && !x.durch.length));
  const urteil = durch.length ? (u.some((x) => x.urteil === "identisch") && !u.some((x) => x.urteil === "ersetzt") ? "identisch" : "ersetzt") : nurVeraltet ? "veraltet" : "offen";
  const widerspruch = uniq(u.map((x) => (x.urteil === "veraltet" ? "veraltet" : /^ausserhalb/.test(x.urteil) ? null : "trägt"))).length > 1
    ? `verdicts divergents (${u.map((x) => `${x.quelle} ${x.urteil}`).join(", ")}) — tranché ${urteil} : du code de l'app porte l'Ablauf (durch)` : null;
  return { id, urteil, durch, ...(urteil === "veraltet" ? { spuren: spuren(id) } : {}), ...(widerspruch ? { widerspruch } : {}), quellen: u };
});
const loeschen = alt.filter((a) => a.urteil === "veraltet").map((a) => ({ id: a.id, dateien: a.spuren, ...((ALTB3.nicht_loeschen || {})[a.id] ? { nicht_anfassen: ALTB3.nicht_loeschen[a.id] } : {}) }));

// ---------- gestes qu'aucun Ablauf ne porte (surtout des réglages) : gardés pour B4 ----------
const imKat = new Set([...KAT.values()].flatMap((a) => a.schritte.map((s) => s.geste)));
const ohne = {};
for (const [q, d] of Object.entries(SRC)) {
  const imSrc = new Set(d.ablaeufe.flatMap((a) => a.schritte.flatMap((s) => [s.geste, ...(s.teile || []).flat()])));
  const l = (d.gestes || []).filter((g) => !imSrc.has(g.id) && !imKat.has(g.id)).map((g) => ({ id: g.id, titel_de: kurz(g.titre_de || g.titel_de || g.titel || g.id, 120), profil: g.profil || null }));
  if (l.length) ohne[q] = l;
}
// ---------- sortie ----------
const liste = [...KAT.values()].sort((a, b) => a.id.localeCompare(b.id));
const zaehl = (f) => liste.reduce((m, a) => ((m[f(a)] = (m[f(a)] || 0) + 1), m), {});
const KATALOG = {
  _quelle: "docs/ablaeufe-1217/katalog-bauen.mjs (B3, 17.12) — D1 9b87ac0319, D2 (B1), D3 915b1ab33c, D4 ea146178c4, D5 (D5bis), D-LOHN (B2). Ne pas éditer à la main : régénérer.",
  regel: {
    ablauf: "événement → pas (un geste chacun, son profil) → signal de fin → suite (weiter : Abläufe du catalogue lancés par le code) ; sans suite, le trou est noté.",
    abgeleitet: "D1 et D3 n'ont pas de champs d'événement : l'événement est celui du premier geste (déclencheur, écran), le signal de fin celui du dernier geste (ou son écriture) — marqué « abgeleitet ».",
    fusion: "b3-zusammenlegung.json : 44 recouvrements relevés par script (même geste ou même ligne d'écriture), tranchés à la main.",
    alt: "verdict par ancien id = synthèse des dissections ; « ersetzt » si un Ablauf du catalogue le porte, « veraltet » si aucun geste (liste d'effacement avec les fichiers), divergences notées.",
  },
  zaehlung: {
    roh: N_ROH, je_quelle: PRO_QUELLE, fusioniert: UMLEIT.size, ablaeufe: liste.length, je_quelle_nach_fusion: zaehl((a) => a.quelle),
    schritte: liste.reduce((s, a) => s + a.schritte.length, 0), mit_suite: liste.filter((a) => a.weiter.length).length,
    trou_seul: liste.filter((a) => !a.weiter.length).length, trous: liste.reduce((s, a) => s + a.trous.length, 0),
    isoliert: liste.filter((a) => !a.weiter.length && !a.von.length).length, paie: liste.filter((a) => a.paie).length,
    abgeleitet: liste.filter((a) => a.ereignis.abgeleitet || a.endSignal.abgeleitet).length,
    alt: alt.reduce((m, a) => ((m[a.urteil] = (m[a.urteil] || 0) + 1), m), {}), alt_widerspruch: alt.filter((a) => a.widerspruch).length,
    gestes_ohne_ablauf: Object.fromEntries(Object.entries(ohne).map(([q, l]) => [q, l.length])),
  },
  ablaeufe: liste,
  umleitung: Object.fromEntries([...UMLEIT.keys()].sort().map((k) => [k, ziel(k)])),
  umbenannt: UMBENANNT, alt, loeschen, offene_verweise: offeneVerweise, gestes_ohne_ablauf: ohne,
};
const t = (x) => String(x ?? "—").replace(/\|/g, "\\|").replace(/\n/g, " ");
const L = [];
const z = KATALOG.zaehlung;
L.push("# KATALOG DER ABLÄUFE — ein Katalog aus D1, D2, D3, D4, D5 und D-LOHN", "");
L.push("Erzeugt durch `docs/ablaeufe-1217/katalog-bauen.mjs` aus den sechs Dissektionen (Code gelesen, Zeilen zitiert). Nicht von Hand ändern.", "");
L.push("## Zählung", "", "| | |", "|---|---|");
L.push(`| Abläufe roh | ${z.roh} (${Object.entries(z.je_quelle).map(([k, v]) => `${k} ${v}`).join(" · ")}) |`, `| zusammengelegt (Doppel) | ${z.fusioniert} |`, `| **Abläufe im Katalog** | **${z.ablaeufe}** |`);
L.push(`| Schritte | ${z.schritte} |`, `| mit Folge-Ablauf | ${z.mit_suite} |`, `| ohne Folge (Lücke notiert) | ${z.trou_seul} |`, `| isoliert (weder Folge noch Vorgänger) | ${z.isoliert} |`, `| Lücken gesamt | ${z.trous} |`, `| berühren den Lohn | ${z.paie} |`, `| Ereignis/Endsignal abgeleitet (D1, D3) | ${z.abgeleitet} |`);
L.push(`| Altkatalog | ${Object.entries(z.alt).map(([k, v]) => `${k} ${v}`).join(" · ")} (widersprüchlich: ${z.alt_widerspruch}) |`, "");
L.push("## Alte Abläufe: alte ID → neu oder veraltet", "", "| alte ID | Urteil | neu (Katalog) | Hinweis |", "|---|---|---|---|");
for (const a of alt) L.push(`| \`${a.id}\` | ${a.urteil} | ${a.durch.map((d) => `\`${d}\``).join(", ") || "—"} | ${t(a.widerspruch || a.quellen.map((q) => `${q.quelle}: ${q.urteil}`).join(", "))} |`);
L.push("", "## Vollständig zu löschende alte Abläufe", "");
for (const x of loeschen) { L.push(`### \`${x.id}\` — ${x.dateien.length} Datei(en)`, ""); for (const f of x.dateien) L.push(`- \`${f}\``); if (x.nicht_anfassen) L.push(`- nicht anfassen (Wort, kein Ablauf): ${x.nicht_anfassen.map((f) => `\`${f}\``).join(", ")}`); L.push(""); }
L.push("## Gesten ohne Ablauf (meist Einstellungen → Regler, B4)", "");
for (const [q, l] of Object.entries(ohne)) L.push(`- ${q} (${l.length}) : ${l.map((g) => `\`${g.id}\``).join(", ")}`);
L.push("");
L.push("## Zusammengelegt (alte Dissektions-ID → Katalog)", "");
for (const [k, v] of Object.entries(KATALOG.umleitung)) L.push(`- \`${k}\` → \`${v}\``);
L.push("", "## Abläufe", "");
for (const q of ["D1", "D2", "D3", "D4", "D5", "DL"]) {
  const as = liste.filter((a) => a.quelle === q); L.push(`### ${q} (${as.length})`, "");
  L.push("| ID | Ablauf | Ereignis | Schritte | Endsignal | Folge | Lücke |", "|---|---|---|---|---|---|---|");
  for (const a of as) L.push(`| \`${a.id}\`${a.paie ? " 💶" : ""} | ${t(a.titel_de)} | ${t(a.ereignis.art)}: ${t(kurz(a.ereignis.was, 120))}${a.ereignis.beleg ? ` <sub>${t(a.ereignis.beleg)}</sub>` : ""} | ${a.schritte.map((s) => `${t(s.geste)} (${t(s.profil)})`).join(" → ")} | ${t(kurz(a.endSignal.was, 120))}${a.endSignal.beleg ? ` <sub>${t(a.endSignal.beleg)}</sub>` : ""} | ${a.weiter.map((w) => `\`${w}\``).join(", ") || "—"} | ${t(kurz(a.trous.join(" · "), 200)) || "—"} |`);
  L.push("");
}
const ausgaben = [[path.join(HIER, "KATALOG.json"), JSON.stringify(KATALOG, null, 1) + "\n"], [path.join(HIER, "KATALOG.md"), L.join("\n") + "\n"]];
if (process.argv.includes("--check")) {
  const alt2 = ausgaben.filter(([f, c]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== c);
  alt2.forEach(([f]) => console.log("NICHT AKTUELL", path.relative(WURZEL, f)));
  process.exit(alt2.length ? 1 : 0);
}
for (const [f, c] of ausgaben) fs.writeFileSync(f, c);
console.log(JSON.stringify(KATALOG.zaehlung));
