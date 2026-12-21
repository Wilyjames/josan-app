// ============================================================
//  04.12.2026 · M3 — ORDRE DE LA PROPRIÉTAIRE : LE CLIENT « InfraGo » FONDU
//  DANS « Infrago ».
//
//  Ne réécrit QUE la valeur exacte « InfraGo » (casse comprise) d'un champ
//  CLIENT, en « Infrago ». Les variantes (« InfraGo - SAG », « DB InfraGO AG »,
//  « INFRAGO », espaces…) sont listées et JAMAIS touchées.
//
//  CE QUI EST RÉÉCRIT, et par quelle porte (celles de l'app) :
//    · les semaines du plan : le champ `kunde` des Schichten, par
//      plan_woche_schreiben_zeile (= plan_woche_schreiben + copie KV
//      plan:week:<tag> dans la même transaction, le chemin de l'app sous
//      schreib_zeile.plan_week = ein), CAS = les empreintes `gelesen` de NOTRE
//      lecture, chaque Schicht changée datée (planStandStempeln, Wortlaut 410) ;
//      JAMAIS d'écriture directe des tables ;
//    · app:stammdaten.kunden (liste des clients proposés) : kv_zeilen_setzen ;
//    · state:projekte (`kunde` d'un projet) : kv_zeilen_setzen ;
//    · state:kundenkataloge (prix par client, clé = client) : kv_zeilen_setzen ;
//      si « InfraGo » ET « Infrago » ont des prix DIFFÉRENTS pour un même
//      code → ARRÊT avec le rapport du conflit, rien n'est écrit ;
//    · state:akten (`kunde` d'une Akte) : akten_zeilen_setzen.
//  CE QUI N'EST JAMAIS TOUCHÉ (histoire, documents, envois) : les copies
//  « gesendet » des semaines (ce que chaque homme a reçu), state:dokumente
//  (LN et pièces, champs Auftraggeber composés), state:msgs, le Verlauf
//  (event_log, state:eventlog*), les fichiers, les photos backup:*.
//  Un AUTRE magasin vivant qui porterait « InfraGo » dans un champ `kunde`
//  arrête l'outil (magasin non couvert : on ne devine pas sa porte).
//
//  UNE TRANSACTION (bloc DO, claims du profil --akteur) : tout ou rien.
//
//  USAGE
//    node scripts/daten/kunde-infrago-fusion.mjs --welt=staging
//    node scripts/daten/kunde-infrago-fusion.mjs --welt=prod --akteur=<uuid> --anwenden
//    node scripts/daten/kunde-infrago-fusion.mjs --welt=prod --wiederherstellen=<ts> [--akteur=<uuid> --anwenden]
//  Codes : 0 inventaire imprimé / écrit / rien à faire ; 1 le monde a bougé
//  ou une écriture a échoué ; 2 arguments, accès, données ou CONFLIT.
// ============================================================
import { pathToFileURL } from "node:url";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
import { planStandStempeln } from "../../src/lib/planStand.js";
import { bereich } from "../../src/lib/umzug/zeileA.js";
import { eingangPruefen, porteOeffnen, akteurPruefen, kvLesen, sicherungSchreiben, photoSchreiben, photoLesen,
  tuerAufruf, wocheAufruf, doBlock, doAusfuehren, spurBauen, spurProbe, spurSchreiben, laufen, refus, lit, jsonOderNull, zeitstempel } from "./_daten.mjs";

export const WERKZEUG = "kunde-infrago-fusion";
export const PHOTO_PREFIX = `backup:${WERKZEUG}:`;
export const ALT = "InfraGo";
export const NEU = "Infrago";
const istVariante = (s) => typeof s === "string" && /infrago/i.test(s) && s !== ALT && s !== NEU;
/** Les magasins d'histoire / de documents : comptés, jamais réécrits. */
const HISTORIE = [/^backup:/, /^file:/, /^state:eventlog/, /^state:dokumente$/, /^state:msgs$/, /^projektierung:dossier:/, /^chat:/];
const GEDECKT = ["app:stammdaten", "state:projekte", "state:kundenkataloge", "state:akten"];
/** Les tables relationnelles où la chaîne a été trouvée (balayage read only du 04.12, prod) : comptées. */
const TABELLEN = [
  { tabelle: "schichten", spalte: "kunde", exakt: true, rolle: "P1 : réécrites par plan_woche_schreiben_zeile" },
  { tabelle: "akten", spalte: "kunde", exakt: true, rolle: "miroir de state:akten (kv_spiegel) : suit la porte" },
  { tabelle: "papierkorb", spalte: "daten_text", rolle: "corbeille : histoire, jamais touchée" },
  { tabelle: "papierkorb_verfallen", spalte: "zeile", rolle: "corbeille échue : histoire, jamais touchée" },
  { tabelle: "chat_kv_nachrichten", spalte: "text", rolle: "messages : histoire, jamais touchés" },
  { tabelle: "dokumente_versionen", spalte: "daten_text", rolle: "versions de documents : jamais touchées" },
  { tabelle: "ausgangsdokumente", spalte: "daten", rolle: "documents sortis (LN…) : jamais touchés" },
  { tabelle: "dokumente_auslagerung_laeufe", spalte: "vorher_text", rolle: "journal technique : jamais touché" },
  { tabelle: "tagesbericht_eintraege", spalte: "erledigt", rolle: "Tagesbericht : histoire, jamais touché" },
];

// ---------- pur ----------
/** Compte les chaînes d'une valeur JSON : exactes, contenant « InfraGo », variantes ; et les champs `kunde` exacts. */
export function zaehlen(wert) {
  const z = { exakt: 0, enthalten: 0, kundeExakt: 0, varianten: {} };
  const walk = (x, feld) => {
    if (typeof x === "string") {
      if (x === ALT) { z.exakt++; if (feld === "kunde") z.kundeExakt++; }
      else if (x.includes(ALT)) z.enthalten++;
      if (istVariante(x) && x.length <= 60) z.varianten[x] = (z.varianten[x] || 0) + 1;
      return;
    }
    if (Array.isArray(x)) { x.forEach((y) => walk(y, feld)); return; }
    if (x && typeof x === "object") for (const [k, y] of Object.entries(x)) walk(y, k);
  };
  walk(wert, "");
  return z;
}

/** Une semaine (forme dépliée) : les Schichten `kunde === InfraGo` → Infrago. Rend { woche, sids }. */
export function wocheUmschreiben(woche) {
  const sids = [];
  const blocks = (woche.blocks || []).map((b) => (!b || !Array.isArray(b.days) ? b : { ...b, days: b.days.map((d) => {
    if (!d || d.kunde !== ALT) return d;
    sids.push(d.sid || ""); return { ...d, kunde: NEU };
  }) }));
  return { woche: { ...woche, blocks }, sids };
}
/** Le retour d'une semaine : pour chaque sid changé, la case de la photo (kunde ET stand) revient — rien d'autre. */
export function wocheZurueck(jetzt, photoWoche, sids) {
  const vorher = new Map();
  for (const b of photoWoche.blocks || []) for (const d of (b && b.days) || []) if (d && d.sid) vorher.set(d.sid, d);
  let n = 0;
  const blocks = (jetzt.blocks || []).map((b) => (!b || !Array.isArray(b.days) ? b : { ...b, days: b.days.map((d) => {
    if (!d || !sids.includes(d.sid) || d.kunde !== NEU || !vorher.has(d.sid)) return d;
    const v = vorher.get(d.sid); n++;
    const r = { ...d, kunde: v.kunde }; if (v.stand) r.stand = v.stand; else delete r.stand; return r;
  }) }));
  return { woche: { ...jetzt, blocks }, n };
}

/** La liste des clients : InfraGo → Infrago, sans doublon (le premier garde sa place). */
export function kundenListe(liste) {
  const out = [];
  for (const k of liste) { const n = k === ALT ? NEU : k; if (!out.includes(n)) out.push(n); }
  return out;
}

/** Le catalogue : { aenderungen, konflikt:[{code, alt, neu}] } — conflit = un même code, deux prix. */
export function katalogPlan(kat) {
  if (!kat || typeof kat !== "object" || !Object.prototype.hasOwnProperty.call(kat, ALT)) return { aenderungen: [], konflikt: [], vorher: {} };
  const a = kat[ALT] || {}, n = kat[NEU] || null;
  const konflikt = [];
  if (n) for (const c of Object.keys(a)) if (Object.prototype.hasOwnProperty.call(n, c) && JSON.stringify(n[c]) !== JSON.stringify(a[c])) konflikt.push({ code: c, [ALT]: a[c], [NEU]: n[c] });
  const vereint = { ...a, ...(n || {}) };
  return { konflikt, vorher: { [ALT]: a, [NEU]: n },
    aenderungen: [{ teil: "", id: NEU, alt: n, neu: JSON.stringify(vereint) }, { teil: "", id: ALT, alt: a, neu: null }] };
}

// ---------- lecture ----------
async function wochenLesen(p, akteurLese) {
  const tab = await p.lesen(`select w.tag, count(*)::int as n from public.schichten s join public.plan_bloecke b on b.id = s.block_id
    join public.plan_wochen w on w.id = b.woche_id where s.kunde = ${lit(ALT)} and w.deleted_at is null group by 1 order by 1`);
  const varianten = await p.lesen(`select s.kunde, count(*)::int as n from public.schichten s where lower(s.kunde) like '%infrago%' and s.kunde not in (${lit(ALT)}, ${lit(NEU)}) group by 1 order by 1`);
  const kv = await p.lesen(`select key from public.app_state where key like 'plan:week:%' and value like ${lit(`%${ALT}%`)} order by 1`);
  const wochen = [];
  const tags = [...new Set([...tab.map((t) => t.tag), ...kv.map((k) => k.key.slice("plan:week:".length))])].sort();
  for (const tag of tags) {
    const r = (await p.lesen(`select (public.plan_woche_lesen(${lit(tag)}))::text as r`, { sub: akteurLese }))[0];
    const server = jsonOderNull(r && r.r) || {};
    if (server.grund) refus(`REFUS : plan_woche_lesen(${tag}) refuse (${server.grund}) pour le profil de lecture. Rien n'est écrit.`);
    const kopie = await kvLesen(p, `plan:week:${tag}`);
    const alt = server.woche ? unpackWeek(server.woche) : null;
    const zTab = (tab.find((t) => t.tag === tag) || { n: 0 }).n;
    const kvWoche = kopie && kopie.value ? unpackWeek(kopie.value) : null;
    const zKv = kvWoche ? wocheUmschreiben(kvWoche).sids.length : 0;
    wochen.push({ tag, server, alt, kopie, zTab, zKv, zKvAndere: kopie ? zaehlen(kopie.value).exakt - zKv : 0 });
  }
  return { wochen, varianten };
}

async function inventar(p, akteurLese) {
  const { wochen, varianten } = await wochenLesen(p, akteurLese);
  const sd = await kvLesen(p, "app:stammdaten");
  const pj = await kvLesen(p, "state:projekte");
  const kat = await kvLesen(p, "state:kundenkataloge");
  const ak = await kvLesen(p, "state:akten");
  const andere = await p.lesen(`select key, value from public.app_state where value like ${lit(`%${ALT}%`)} and key not like 'plan:week:%'
    and key not in (${GEDECKT.map(lit).join(", ")}) order by 1`);
  const zeilen = await p.lesen(`select schluessel, count(*)::int as n from public.kv_zeilen where daten::text like ${lit(`%${ALT}%`)} group by 1 order by 1`);
  const tabellen = [];
  for (const t of TABELLEN) {
    const da = await p.lesen(`select to_regclass(${lit(`public.${t.tabelle}`)}) is not null as da`);
    if (!da[0] || da[0].da !== true) continue;
    const r = await p.lesen(`select count(*)::int as n from public.${t.tabelle} where ${t.exakt ? `${t.spalte} = ${lit(ALT)}` : `${t.spalte}::text like ${lit(`%${ALT}%`)}`}`);
    tabellen.push({ ...t, n: r[0] ? r[0].n : 0 });
  }
  return { wochen, varianten, sd, pj, kat, ak, andere, zeilen, tabellen };
}

// ---------- le retour ----------
async function wiederherstellen(p, e) {
  const photoKey = `${PHOTO_PREFIX}${e.zurueck}`;
  const photo = await photoLesen(p, photoKey);
  if (photo.werkzeug !== WERKZEUG) refus(`REFUS : ${photoKey} n'est pas une photo de ${WERKZEUG}.`);
  console.log(`\nRETOUR depuis ${photoKey} (monde « ${e.weltKurz} ») :`);
  if (!e.anwenden) {
    for (const w of photo.wochen || []) console.log(`  · semaine ${w.tag} : ${w.sids.length} Schicht(en) reviendraient à « ${ALT} » (kunde et date de la photo), si elles portent encore « ${NEU} »`);
    for (const z of photo.zeilen || []) console.log(`  · ${z.key}${z.id ? ` [${z.id}]` : z.teil ? ` [${z.teil}]` : ""} reviendrait à sa valeur de la photo`);
    refus("\nRien n'a été écrit. Ajouter --akteur=<uuid> --anwenden pour appliquer le retour.", 0);
  }
  const akteur = await akteurPruefen(p, e.akteur);
  const aufrufe = [];
  for (const w of photo.wochen || []) {
    const r = jsonOderNull((await p.lesen(`select (public.plan_woche_lesen(${lit(w.tag)}))::text as r`, { sub: akteur }))[0].r) || {};
    if (!r.woche) refus(`REFUS : la semaine ${w.tag} n'est plus lisible. Rien n'est écrit.`);
    const { woche, n } = wocheZurueck(unpackWeek(r.woche), unpackWeek(w.woche), w.sids);
    if (!n) continue;
    const kopie = await kvLesen(p, `plan:week:${w.tag}`);
    aufrufe.push(wocheAufruf(w.tag, packWeek(woche), r.gelesen ?? null, kopie ? kopie.version : null));
    console.log(`  · semaine ${w.tag} : ${n} Schicht(en) → « ${ALT} »`);
  }
  for (const z of photo.zeilen || []) {
    const kv = await kvLesen(p, z.key);
    const jetzt = z.teil === "kunden" ? (kv.value || {}).kunden : z.key === "state:akten"
      ? ((kv.value || {}).eintraege || []).find((x) => x && x.nummer === z.id) ?? null
      : z.key === "state:kundenkataloge" ? ((kv.value || {})[z.id] ?? null)
        : ((kv.value || []).find((x) => x && x.id === z.id) ?? null);
    if (JSON.stringify(jetzt ?? null) === JSON.stringify(z.vorher ?? null)) continue;
    const a = { teil: z.teil || "", id: z.id || "", alt: jetzt ?? null, neu: z.vorher == null ? null : JSON.stringify(z.vorher) };
    aufrufe.push(tuerAufruf(z.tuer, z.key, [a], null, `${z.key}:${z.id || z.teil}`));
    console.log(`  · ${z.key}${z.id ? ` [${z.id}]` : ` [${z.teil}]`} → valeur de la photo`);
  }
  if (!aufrufe.length) refus("Rien à remettre : le monde est déjà à la photo.", 0);
  const spur = spurBauen({ werkzeug: WERKZEUG, domaene: "projekte", aktion: "kunde_fusion_zurueck", ref: { photo: photoKey },
    details: `Retour de la fusion ${ALT} → ${NEU} (${aufrufe.length} écriture(s))`, grund: "Retour à la photo (--wiederherstellen)" });
  await spurProbe(p, akteur, spur);
  await doAusfuehren(p, doBlock(akteur, aufrufe));
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts: e.zurueck, werkzeug: WERKZEUG, photoKey });
  if (f) refus(`ÉCHEC : le retour EST fait, mais sa trace au Verlauf manque (${f}).`, 1);
  console.log("Retour fait.");
}

export async function main(argv, { sql = null, jetzt = () => new Date() } = {}) {
  const e = eingangPruefen(argv);
  const p = porteOeffnen(e.welt, sql);
  if (e.zurueck) return wiederherstellen(p, e);
  //  Lire les semaines demande un profil qui a plan.select : le --akteur s'il est donné, sinon --leser=<uuid>.
  const leser = (e.akteur || e.argOf("leser") || "").toLowerCase();
  if (!leser) refus("REFUS : --akteur=<uuid> (ou --leser=<uuid> pour un inventaire seul) : plan_woche_lesen lit avec les droits d'un profil. Rien n'est lu.");
  const ts = zeitstempel();
  const jetztIso = jetzt().toISOString();

  //  ① L'INVENTAIRE (read only).
  const inv = await inventar(p, leser);
  const sdKunden = inv.sd && inv.sd.value && Array.isArray(inv.sd.value.kunden) ? inv.sd.value.kunden : [];
  const projekte = inv.pj && Array.isArray(inv.pj.value) ? inv.pj.value : [];
  const kat = inv.kat && inv.kat.value && typeof inv.kat.value === "object" ? inv.kat.value : null;
  const akten = inv.ak && inv.ak.value && Array.isArray(inv.ak.value.eintraege) ? inv.ak.value.eintraege : [];

  console.log(`\nMONDE « ${e.weltKurz} » : INVENTAIRE de « ${ALT} » (casse exacte)`);
  console.log("\n  PLAN (tables P1 = la vérité ; copies KV plan:week:*) :");
  let wochenSumme = 0;
  for (const w of inv.wochen) {
    wochenSumme += w.zTab;
    console.log(`    · ${w.tag} : tables ${w.zTab} Schicht(en) kunde=${ALT} · copie KV ${w.zKv}${w.zKvAndere > 0 ? ` (+${w.zKvAndere} dans les copies « gesendet », histoire d'envoi : non touchées)` : ""}${w.zTab !== w.zKv ? "  ! tables et copie KV divergent" : ""}`);
  }
  console.log(`    = ${wochenSumme} Schicht(en) dans ${inv.wochen.filter((w) => w.zTab).length} semaine(s)`);
  for (const v of inv.varianten) console.log(`    variante NON touchée : « ${v.kunde} » × ${v.n}`);
  const sdZ = sdKunden.filter((k) => k === ALT).length;
  console.log(`\n  app:stammdaten.kunden : ${sdZ} entrée(s) « ${ALT} »${sdKunden.includes(NEU) ? ` (« ${NEU} » y est déjà)` : ""} ; variantes NON touchées : ${sdKunden.filter(istVariante).map((k) => `« ${k} »`).join(", ") || "aucune"}`);
  const pjZ = projekte.filter((x) => x && x.kunde === ALT);
  console.log(`  state:projekte : ${pjZ.length} projet(s) kunde=« ${ALT} » ; ${projekte.filter((x) => x && x.kunde === NEU).length} déjà « ${NEU} » ; variantes : ${[...new Set(projekte.map((x) => x && x.kunde).filter(istVariante))].map((k) => `« ${k} »`).join(", ") || "aucune"}`);
  const kp = katalogPlan(kat);
  console.log(`  state:kundenkataloge : ${inv.kat ? `${kat && Object.prototype.hasOwnProperty.call(kat, ALT) ? `catalogue « ${ALT} » (${Object.keys(kat[ALT] || {}).length} prix)` : `aucun catalogue « ${ALT} »`}${kat && kat[NEU] ? ` ; catalogue « ${NEU} » (${Object.keys(kat[NEU]).length} prix)` : ""}` : "clé absente"}`);
  const akZ = akten.filter((x) => x && x.kunde === ALT);
  console.log(`  state:akten : ${akZ.length} Akte(n) kunde=« ${ALT} » ; ${akten.filter((x) => x && x.kunde === NEU).length} déjà « ${NEU} »`);
  console.log("\n  AUTRES MAGASINS (app_state) qui contiennent la chaîne :");
  const fremd = [];
  const familie = (k) => k.replace(/[0-9][0-9.:_-]*[0-9].*$/, "<…>");
  const fam = {};
  for (const r of inv.andere) {
    const z = zaehlen(jsonOderNull(typeof r.value === "string" ? r.value : JSON.stringify(r.value)));
    const hist = HISTORIE.some((re) => re.test(r.key));
    if (!hist && z.kundeExakt > 0) fremd.push(`${r.key} (${z.kundeExakt} champ(s) kunde)`);
    const f = `${familie(r.key)}${hist ? " (histoire/document : jamais touché)" : ""}`;
    fam[f] = fam[f] || { cles: 0, exakt: 0, enthalten: 0, kunde: 0 };
    fam[f].cles++; fam[f].exakt += z.exakt; fam[f].enthalten += z.enthalten; fam[f].kunde += z.kundeExakt;
  }
  for (const [f, v] of Object.entries(fam)) console.log(`    · ${f} : ${v.cles} clé(s), ${v.exakt} valeur(s) exacte(s) dont ${v.kunde} champ(s) kunde, ${v.enthalten} texte(s) qui la contiennent`);
  console.log("  kv_zeilen (miroirs ligne à ligne ; suivent les portes) :");
  for (const z of inv.zeilen) console.log(`    · ${z.schluessel} : ${z.n} ligne(s)`);
  console.log("  tables relationnelles :");
  for (const t of inv.tabellen) console.log(`    · ${t.tabelle}.${t.spalte} : ${t.n} ${t.exakt ? `ligne(s) = « ${ALT} »` : "ligne(s) qui contiennent la chaîne"} — ${t.rolle}`);

  //  ② LES CONFLITS — on s'arrête AVANT tout plan d'écriture.
  if (kp.konflikt.length) {
    console.log(`\n  CONFLIT DE PRIX entre « ${ALT} » et « ${NEU} » (state:kundenkataloge) :`);
    for (const c of kp.konflikt) console.log(`    ! code ${c.code} : ${ALT} = ${c[ALT]} · ${NEU} = ${c[NEU]}`);
    refus("\nARRÊT : deux prix différents pour un même code. À trancher par la propriétaire ; rien n'est écrit.");
  }
  if (fremd.length) refus(`\nARRÊT : magasin(s) vivant(s) non couvert(s) par l'outil : ${fremd.join(" ; ")}. Rien n'est écrit.`);
  const divergent = inv.wochen.filter((w) => w.zKv > 0 && w.zTab === 0);
  if (divergent.length) refus(`\nARRÊT : copie KV sans les tables pour ${divergent.map((w) => w.tag).join(", ")} : la copie suit les tables, on ne l'écrit pas seule. Rien n'est écrit.`);

  //  ③ LE PLAN.
  const aufrufe = [], photoWochen = [], photoZeilen = [];
  for (const w of inv.wochen.filter((x) => x.zTab > 0)) {
    const { woche: neu, sids } = wocheUmschreiben(w.alt);
    const gestempelt = planStandStempeln(w.alt, neu, { jetzt: jetztIso, von: `Werkzeug (${WERKZEUG})` }).woche;
    aufrufe.push(wocheAufruf(w.tag, packWeek(unpackWeek(packWeek(gestempelt))), w.server.gelesen ?? null, w.kopie ? w.kopie.version : null));
    photoWochen.push({ tag: w.tag, sids, woche: w.server.woche, version: w.server.version ?? null, kv: w.kopie ? { version: w.kopie.version } : null });
  }
  if (sdZ) {
    const neuListe = kundenListe(sdKunden);
    aufrufe.push(tuerAufruf("kv_zeilen_setzen", "app:stammdaten", [{ teil: "kunden", id: "", alt: sdKunden, neu: JSON.stringify(neuListe), basis_v: inv.sd.version }], null, "app:stammdaten.kunden"));
    photoZeilen.push({ key: "app:stammdaten", tuer: "kv_zeilen_setzen", teil: "kunden", id: "", vorher: sdKunden, nachher: neuListe });
  }
  if (pjZ.length) {
    const aend = pjZ.map((x) => ({ teil: "", id: x.id, alt: x, neu: JSON.stringify({ ...x, kunde: NEU }), basis_v: inv.pj.version }));
    const w = [...new Set(pjZ.flatMap((x) => [...bereich("p", x.titel, x.pnr, x.kunde), ...bereich("p", x.titel, x.pnr, NEU)]))];
    aufrufe.push(tuerAufruf("kv_zeilen_setzen", "state:projekte", [...aend, ...w.map((id) => ({ teil: "*waechter", id, basis_v: inv.pj.version }))], null, "state:projekte"));
    for (const x of pjZ) photoZeilen.push({ key: "state:projekte", tuer: "kv_zeilen_setzen", teil: "", id: x.id, vorher: x });
  }
  if (kp.aenderungen.length) {
    aufrufe.push(tuerAufruf("kv_zeilen_setzen", "state:kundenkataloge", kp.aenderungen.map((a) => ({ ...a, basis_v: inv.kat.version })), null, "state:kundenkataloge"));
    photoZeilen.push({ key: "state:kundenkataloge", tuer: "kv_zeilen_setzen", teil: "", id: NEU, vorher: kp.vorher[NEU] });
    photoZeilen.push({ key: "state:kundenkataloge", tuer: "kv_zeilen_setzen", teil: "", id: ALT, vorher: kp.vorher[ALT] });
  }
  if (akZ.length) {
    aufrufe.push(tuerAufruf("akten_zeilen_setzen", "state:akten", akZ.map((x) => ({ teil: "", id: x.nummer, alt: x, neu: JSON.stringify({ ...x, kunde: NEU }) })), null, "state:akten"));
    for (const x of akZ) photoZeilen.push({ key: "state:akten", tuer: "akten_zeilen_setzen", teil: "", id: x.nummer, vorher: x });
  }
  console.log(`\n  PLAN : ${photoWochen.length} semaine(s) (${wochenSumme} Schicht(en)) · stammdaten ${sdZ ? 1 : 0} · projets ${pjZ.length} · catalogue ${kp.aenderungen.length ? 1 : 0} · Akten ${akZ.length} — en UNE transaction`);
  if (photoWochen.length) console.log("  NB : une Schicht déjà envoyée dont le kunde change apparaîtra « geändert, nicht gesendet » jusqu'au prochain « Plan senden ».");
  if (!aufrufe.length) refus("\nRien à faire : aucune valeur « InfraGo » à réécrire. Aucune écriture.", 0);
  if (!e.anwenden) refus("\nRien n'a été écrit. Ajouter --akteur=<uuid> --anwenden pour appliquer.", 0);

  //  ④ ÉCRIRE.
  const akteur = await akteurPruefen(p, e.akteur);
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const spur = spurBauen({ werkzeug: WERKZEUG, domaene: "projekte", aktion: "kunde_fusioniert",
    ref: { photo: photoKey, von: ALT, nach: NEU, tags: photoWochen.map((w) => w.tag) },
    details: `Client « ${ALT} » fondu dans « ${NEU} » : ${wochenSumme} Schicht(en) sur ${photoWochen.length} semaine(s), stammdaten ${sdZ ? 1 : 0}, projets ${pjZ.length}, catalogue ${kp.aenderungen.length ? 1 : 0}, Akten ${akZ.length} ; photo ${photoKey}`,
    grund: "Ordre de la propriétaire (fusion des clients InfraGo/Infrago)" });
  await spurProbe(p, akteur, spur);
  const datei = sicherungSchreiben(`INFRAGO-FUSION-SAUVEGARDE-${e.weltKurz}-${ts}.json`, { am: jetztIso, welt: e.weltKurz,
    wochen: inv.wochen.map((w) => ({ tag: w.tag, server: w.server, kopie: w.kopie })), stammdaten: inv.sd, projekte: inv.pj, kataloge: inv.kat, akten: inv.ak });
  console.log(`  sauvegarde fichier : ${datei}`);
  await photoSchreiben(p, photoKey, { am: jetztIso, welt: e.weltKurz, werkzeug: WERKZEUG, wochen: photoWochen, zeilen: photoZeilen });
  await doAusfuehren(p, doBlock(akteur, aufrufe));

  //  ⑤ RELIRE.
  const nach = await inventar(p, akteur);
  const rest = nach.wochen.reduce((s, w) => s + w.zTab, 0) + ((nach.sd.value || {}).kunden || []).filter((k) => k === ALT).length
    + ((nach.pj && nach.pj.value) || []).filter((x) => x && x.kunde === ALT).length
    + ((nach.ak && nach.ak.value && nach.ak.value.eintraege) || []).filter((x) => x && x.kunde === ALT).length
    + (nach.kat && nach.kat.value && Object.prototype.hasOwnProperty.call(nach.kat.value, ALT) ? 1 : 0);
  if (rest) refus(`ÉCHEC : ${rest} valeur(s) « ${ALT} » encore présentes à la relecture.`, 1);
  console.log(`  · relu : plus aucune valeur « ${ALT} » dans les magasins couverts`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts, werkzeug: WERKZEUG, photoKey });
  console.log(`\nFait. Retour possible : node scripts/daten/${WERKZEUG}.mjs --welt=${e.weltKurz} --wiederherstellen=${ts} --akteur=${akteur} --anwenden`);
  if (f) refus(`ÉCHEC : la fusion EST écrite, mais sa trace au Verlauf manque (${f}).`, 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await laufen(main, process.argv.slice(2)));
}
