// ============================================================
//  MA-3 · 24.12.2026 (F2) — DEUX APPAREILS, UN SEUL GESTE (clé ma:zwei_geraete_1224, éteinte : rien ne change).
//  Le geste fait sans réseau sur le premier téléphone repart au retour du réseau ; entre-temps la même personne l'a refait sur le second.
//  Mesuré au banc : la Krankmeldung, l'Urlaub et le Tankbeleg arrivaient DEUX fois ; la Zusage déjà arrivée restait en file pour toujours
//  (« 1 Änderung wartet … automatisch gesendet », cause « positionell »), avec elle toute réponse suivante.
//  Ici, seulement quand storage.js fusionne une saisie de la file (jamais un envoi direct) :
//   · une demande NEUVE de la file dont le serveur a, depuis la lecture, la jumelle exacte (même personne, même genre, mêmes jours ou même
//     Tankung et même montant, encore valable) et qui n'apporte rien de plus ne repart pas ; ses cloches et son avis d'arrivée non plus.
//     Une pièce jointe, une remarque ou un montant différent : les deux restent, rien ne se perd.
//   · une Zusage : par Schicht, au contenu (`v`), jamais à l'index. Même réponse des deux côtés : celle du serveur reste. Deux réponses de la
//     personne elle-même (quelle « app ») : la plus récente vaut, l'autre est tracée. Tout doute : null, la file garde sa règle d'hier.
//   · une Ist-Zeit et une Anwesenheit (state:ist, state:anwesen ; la clé porte l'index « Woche_Kasten_Tag_Platz ») : par case. Mesuré au banc :
//     un seul téléphone sans réseau, un collègue qui entre SES heures entre-temps, et la saisie restait garée pour toujours. Une case que
//     personne d'autre n'a touchée part ; la même personne a écrit deux fois : la plus récente vaut, l'autre est tracée. Une case de la
//     semaine disparue ou passée à quelqu'un d'autre (la Disposition a renuméroté), ou une heure touchée par le bureau : null, comme hier.
//   · une PSA-Bestätigung (state:psaq) : par case aussi, au nom. L'ôter part de même.
//   · un Leistungsnachweis (state:ln) : par Schicht, entier ; le plus récent vaut, un Nachweis accepté par le bureau reste.
//  PUR : aucun import, aucune lecture ; lib/nachsendenAnbinden1224.js la donne à storage.js, avec `an`. Banc : src/__tests__/nachsenden-doppelt-1224.test.js · fiche : docs/schalter/ma-zwei-geraete-1224.md
// ============================================================
const obj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const kanon = (x) => JSON.stringify(x, (k, v) => (obj(v) ? Object.fromEntries(Object.keys(v).sort().map((y) => [y, v[y]])) : v));
const gleich = (a, b) => kanon(a === undefined ? null : a) === kanon(b === undefined ? null : b);
const leer = (x) => x == null || x === "" || x === false || (Array.isArray(x) && !x.length) || (obj(x) && !Object.keys(x).length);
const liste = (x) => (Array.isArray(x) ? x.filter(obj) : []);
const wort = (x) => String(x == null ? "" : x).trim().toLowerCase();

const WEG = new Set(["abgelehnt", "zurueckgezogen", "zurückgezogen", "storniert", "hinfaellig", "hinfällig", "geloescht", "gelöscht"]);
const gilt = (x) => !x.geloescht && !WEG.has(wort(x.status));
const person = (x) => wort(x.maId || x.name);
/** Ce qui change d'un envoi à l'autre sans rien dire de neuf. */
const NEBEN = new Set(["id", "erstellt", "createdAt", "ts", "am", "status", "entwurfId", "clientRequestId", "sendeSchluessel", "eingereichtAm", "aktualisiertAm", "updatedAt", "version"]);
/** `x` dit-il quelque chose que `zwilling` ne dit pas ? */
const mehr = (x, zwilling, ausser) => Object.keys(x).some((k) => !NEBEN.has(k) && !ausser.has(k) && !leer(x[k]) && !gleich(x[k], zwilling[k]));

const ANTRAG_ARTEN = new Set(["krank", "urlaub", "unbezahlt", "fortbildung"]);
const ANTRAG_KENNT = new Set(["maId", "name"]);
const antragZwilling = (a) => (z) => gilt(z) && z.typ === a.typ && !!a.von && z.von === a.von && (z.bis || "") === (a.bis || "") && person(z) === person(a) && !mehr(a, z, ANTRAG_KENNT);
/** Le même reçu photographié deux fois : autre fichier, autre empreinte, même Tankung, même montant. Seulement si ce montant couvre toute la Tankung et tient
 *  en une pièce : deux reçus de 20 € pour 40 € sont deux vrais reçus. Un kilomètre, une station ou un trajet en plus : les deux restent. */
const BELEG_KENNT = new Set(["dateien", "dateiId", "dateienSha256", "teile", "ocrBetrag", "ocrStatus", "ocrTickets", "ocrNichtGelesen"]);
const einTeil = (b) => !Array.isArray(b.teile) || b.teile.length <= 1;
const belegZwilling = (b) => (z) => gilt(z) && !!b.transaktionId && z.transaktionId === b.transaktionId && Number(b.belegBetrag) > 0 && Number(z.belegBetrag) === Number(b.belegBetrag)
  && Number(b.betragGesendet) > 0 && Number(b.belegBetrag) >= Number(b.betragGesendet) && einTeil(b) && einTeil(z) && !mehr(b, z, BELEG_KENNT);

/** Retire de `wert` les éléments neufs de la file qui ont leur jumelle neuve au serveur. */
function ohneZwillinge(basis, meins, server, wert, passt) {
  const b = new Set(liste(basis).map((x) => String(x.id))), s = new Map(liste(server).map((x) => [String(x.id), x])), weg = [];
  const neuDort = [...s.values()].filter((x) => !b.has(String(x.id)));
  for (const x of liste(meins)) if (x.id != null && !b.has(String(x.id)) && !s.has(String(x.id)) && gilt(x) && neuDort.some(passt(x))) weg.push(String(x.id));
  return weg.length ? { wert: wert.filter((x) => !(x && weg.includes(String(x.id)))), weg } : null;
}

const ohneTs = (x) => { const { ts, ...r } = x; void ts; return r; };
/** state:conf2, par Schicht. → { wert, konflikte } ou null (doute). */
export function zusagenFusion(basis, meins, server) {
  if (![basis, meins, server].every(obj)) return null;
  const wert = { ...server }, konflikte = [];
  if (Object.keys(basis).some((k) => !(k in meins))) return null;   // un retrait n'est pas une réponse
  for (const k of Object.keys(meins)) {
    if (gleich(meins[k], basis[k])) continue;
    const m = meins[k], b = obj(basis[k]) ? basis[k] : {}, s = obj(server[k]) ? server[k] : {};
    if (!obj(m) || !obj(m.schichten)) return null;
    const ms = m.schichten, bs = obj(b.schichten) ? b.schichten : {}, ss = obj(s.schichten) ? s.schichten : {}, neu = { ...ss };
    for (const f of Object.keys(bs)) if (!(f in ms) || !(f in ss) || !obj(bs[f]) || !obj(ss[f]) || !bs[f].v || bs[f].v !== ss[f].v) return null;   // une place a bougé : la Disposition a renuméroté, un index ne se devine pas
    for (const f of Object.keys(ms)) {
      if (gleich(ms[f], bs[f])) continue;
      if (gleich(ss[f], bs[f])) { neu[f] = ms[f]; continue; }
      const x = ms[f], y = ss[f];
      if (!obj(x) || !obj(y) || !x.v || x.v !== y.v) return null;
      if (x.st === y.st && (gleich(ohneTs(x), ohneTs(y)) || x.quelle !== "app" || y.quelle !== "app")) continue;   // même réponse : le serveur reste ; une raison plus récente de la personne elle-même ne se perd pas (A5 24.12)
      if (x.quelle !== "app" || y.quelle !== "app") return null;   // le bureau a répondu à sa place : une personne tranche
      const ich = String(x.ts || "") > String(y.ts || "");
      neu[f] = ich ? x : y; konflikte.push({ pfad: `${k}.schichten.${f}`, server: y, meins: x, gewinner: ich ? "meins" : "server" });
    }
    for (const f of Object.keys(m)) if (f !== "schichten" && f !== "ts" && !gleich(m[f], b[f]) && !gleich(m[f], s[f]) && !(f in s ? gleich(s[f], b[f]) : true)) return null;
    wert[k] = { ...m, ...s, ...Object.fromEntries(Object.keys(m).filter((f) => f !== "schichten" && f !== "ts" && !gleich(m[f], b[f])).map((f) => [f, m[f]])), ts: [m.ts, s.ts].filter(Boolean).sort().pop(), schichten: neu };
  }
  return { wert, konflikte };
}

const EIGEN = {   // l'auteur d'une case, ou null si ce n'est pas la personne elle-même
  "state:ist": (c) => (c.st === "offen" && !c.geprueft && obj(c.meldung) ? wort(c.meldung.wer) : null),
  "state:anwesen": (c) => wort(c.name) || null,
  "state:psaq": (c) => wort(c.name) || null,
};
const PSA = "state:psaq";   // la PSA-Bestätigung ne porte que { ts, name } ; l'ôter efface la case
const platzVon = (c, key) => (obj(c) ? wort(key === PSA ? c.name : c.maId) : "");
/** Une case PSA absente du serveur : ôtée par sa personne, ou la semaine renumérotée (le même nom vient d'apparaître ailleurs dans la semaine) ? */
const psaGewandert = (k, b0, server) => Object.keys(server).some((x) => !(x in b0) && wocheVon(x) === wocheVon(k) && platzVon(server[x], PSA) === platzVon(b0[k], PSA));
const wocheVon = (k) => String(k).split("_")[0];
const ohneZeit = (c) => { const { ts, meldung, ...r } = c; void ts; return obj(meldung) ? { ...r, meldung: { von: meldung.von, bis: meldung.bis } } : r; };
/** state:ist, state:anwesen, par case. → { wert, konflikte, weg } ou null (doute). `weg` : les cases dont la cloche est déjà au serveur. */
export function zellenFusion(key, basis, meins, server) {
  if (!EIGEN[key] || ![meins, server].every(obj)) return null;
  const b0 = obj(basis) ? basis : {}, neu = Object.keys(meins).filter((k) => meins[k] != null && !gleich(meins[k], b0[k])), ab = Object.keys(b0).filter((k) => b0[k] != null && meins[k] == null);
  const wochen = new Set([...neu, ...ab].map(wocheVon)), psa = key === PSA;
  if (ab.length && !psa) return null;   // un effacement ne se rejoue pas seul ; seule la PSA-Bestätigung s'ôte d'un geste
  for (const k of Object.keys(b0)) if (b0[k] != null && wochen.has(wocheVon(k)) && (server[k] == null ? !psa || psaGewandert(k, b0, server) : platzVon(server[k], key) !== platzVon(b0[k], key))) return null;   // la semaine a bougé
  const wert = { ...server }, konflikte = [], weg = [];
  for (const k of ab) if (gleich(server[k], b0[k])) delete wert[k];   // ôtée ici, confirmée de nouveau là-bas : la confirmation reste
  for (const k of neu) {
    const m = meins[k], s = server[k];
    if (!obj(m)) return null;
    if (gleich(s, b0[k])) { wert[k] = m; continue; }
    if (!obj(s) || platzVon(m, key) !== platzVon(s, key)) return null;
    if (gleich(ohneZeit(m), ohneZeit(s))) { weg.push(k); continue; }
    const ich = EIGEN[key](m); if (!ich || ich !== EIGEN[key](s)) return null;
    const spaeter = String(m.ts || "") > String(s.ts || ""); if (spaeter) wert[k] = m;
    konflikte.push({ pfad: k, server: s, meins: m, gewinner: spaeter ? "meins" : "server" }); weg.push(k);
  }
  return { wert, konflikte, weg };
}

const ohneUhr = (e) => { const { ts, quellen, ...r } = e; void ts; return { ...r, quellen: obj(quellen) ? Object.fromEntries(Object.entries(quellen).map(([k, q]) => { if (!obj(q)) return [k, q]; const { wann, ...x } = q; void wann; return [k, x]; })) : null }; };
/** state:zeitbefunde (le compagnon de l'Ist-Zeit, clé = Schicht et personne) : la même personne a écrit deux fois ; à l'heure près la même chose,
 *  la plus récente reste. Une Korrektur, une Klärung ou un autre auteur : null, une personne tranche. */
export function befundeFusion(basis, meins, server) {
  if (![meins, server].every(obj)) return null;
  const b0 = obj(basis) ? basis : {}, wert = { ...server };
  if (Object.keys(b0).some((k) => !(k in meins))) return null;
  for (const k of Object.keys(meins)) {
    const m = meins[k], s = server[k];
    if (gleich(m, b0[k])) continue;
    if (gleich(s, b0[k])) { wert[k] = m; continue; }
    if (!obj(m) || !obj(s) || !gleich(ohneUhr(m), ohneUhr(s))) return null;
    if (String(m.ts || "") > String(s.ts || "")) wert[k] = m;
  }
  return { wert, konflikte: [], weg: [] };
}

const LN_FERTIG = new Set(["geprueft", "whatsapp", "excel"]);   // LN_AKZEPTIERT_ST (modules/ln/logic.js) : un Nachweis accepté ne s'écrase pas
const vomMann = (r) => obj(r) && r.st === "hochgeladen" && (r.quelle === "mitarbeiter" || r.quelle === "sakra");
/** state:ln, par Schicht, le Nachweis ENTIER (jamais un fichier de l'un avec le nom de l'autre). Mesuré au banc : le Leistungsnachweis envoyé sans réseau du
 *  premier téléphone remplaçait, sans un mot, celui du second, pourtant plus récent. Accepté par le bureau : il reste. Refusé par le bureau : le refus visait
 *  l'ancien, le nouveau part. Un retrait, ou tout autre état : null, la règle d'hier. */
export function lnFusion(basis, meins, server) {
  if (![meins, server].every(obj)) return null;
  const b0 = obj(basis) ? basis : {}, wert = { ...server }, konflikte = [];
  if (Object.keys(b0).some((k) => !(k in meins))) return null;
  let zweimal = false;
  for (const k of Object.keys(meins)) {
    const m = meins[k], s = server[k];
    if (gleich(m, b0[k]) || gleich(m, s)) continue;
    if (gleich(s, b0[k])) { wert[k] = m; continue; }
    if (!vomMann(m) || !obj(s) || (m.baustelle && s.baustelle && wort(m.baustelle) !== wort(s.baustelle))) return null;   // die Nummer des Kastens zeigt inzwischen auf eine andere Baustelle
    let ich;
    if (LN_FERTIG.has(s.st)) ich = false;
    else if (s.st === "abgelehnt") ich = true;
    else if (vomMann(s)) { ich = String(m.ts || "") > String(s.ts || ""); zweimal = zweimal || wort(m.wer) === wort(s.wer); }
    else return null;
    if (ich) wert[k] = +s.anzahlAblehnungen > (+m.anzahlAblehnungen || 0) ? { ...m, anzahlAblehnungen: +s.anzahlAblehnungen } : m;
    konflikte.push({ pfad: k, server: s, meins: m, gewinner: ich ? "meins" : "server" });
  }
  return { wert, konflikte, weg: [], still: !zweimal };
}

const KENNT = new Set(["state:ln", "state:zeitbefunde", "state:ist", "state:anwesen", "state:psaq", "state:conf2", "state:antraege", "state:fuelreq"]);
/** Appelée par storage.js sur la valeur fusionnée. → null (rien à dire) ou { wert, weg, konflikte?, sicher? }. `sicher` : jugé au contenu, l'index ne la gare plus. */
export function nachsendenDoppelt(key, { basis, meins, server, wert } = {}, an = () => false) {
  if (!KENNT.has(key) || !an()) return null;   // la question pure d'abord : lire la clé met en route une lecture de la carte
  if (key === "state:zeitbefunde") { const z = befundeFusion(basis, meins, server); return z && { ...z, sicher: true }; }
  if (key === "state:ln") { const z = lnFusion(basis, meins, server); return z && { ...z, sicher: true }; }
  if (EIGEN[key]) { const z = zellenFusion(key, basis, meins, server); return z && { ...z, sicher: true }; }
  if (key === "state:conf2") { const z = zusagenFusion(basis, meins, server); return z && { ...z, weg: [], sicher: true }; }
  if (key === "state:antraege" && [basis, meins, server, wert].every(Array.isArray)) return ohneZwillinge(basis, meins, server, wert, (a) => (ANTRAG_ARTEN.has(a.typ) ? antragZwilling(a) : () => false));
  if (key === "state:fuelreq" && [basis, meins, server, wert].every(obj)) {
    const z = ohneZwillinge(basis.belege, meins.belege, server.belege, liste(wert.belege), belegZwilling);
    return z && { wert: { ...wert, belege: z.wert }, weg: z.weg };
  }
  return null;
}

/** L'identité entière, pas un morceau : la place 1 (« …_0_1_1 ») n'est pas la place 12 (« …_0_1_12 »), A5 24.12. */
const nennt = (id, x) => { const z = /[\p{L}\p{N}]/u; for (let i = id.indexOf(x); i >= 0; i = id.indexOf(x, i + 1)) if (!z.test(id[i - 1] || "") && !z.test(id[i + x.length] || "")) return true; return false; };
/** Les cloches d'un geste qui ne repart pas : `json` de state:notifv2 en file → le même sans elles, ou null (rien à retirer). */
export function glockenOhne(json, weg) {
  try {
    const l = JSON.parse(json), ids = (weg || []).filter((x) => String(x).length >= 6); if (!Array.isArray(l) || !ids.length) return null;
    const rest = l.filter((g) => !(g && ids.some((x) => nennt(String(g.id || ""), String(x)))));
    return rest.length === l.length ? null : JSON.stringify(rest);
  } catch { return null; }
}
