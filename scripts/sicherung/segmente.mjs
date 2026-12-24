// =============================================================================
// T18 (C) · format « JOSAN-SICHERUNG-3 » : la copie PAR TABLE, en SEGMENTS — PUR (WebCrypto seulement,
// aucun import node:) : le Worker l'écrit, wiederherstellen.mjs (Node, clé privée) le relit.
//
// Une copie = DEUX objets R2 :
//   · les DONNÉES (`….<lauf>.daten`) : les segments mis bout à bout, envoyés en multipart ;
//     un segment = iv (12 o) | AES-256-GCM( gzip(texte) ) avec l'étiquette de 16 o à la fin ;
//     AAD = « JOSAN-SICHERUNG-3|<lauf>|<nr>|<tabelle> » : un segment déplacé, échangé ou recopié d'une autre
//     copie ne se déchiffre pas ;
//     segment 0 = le PLAN (anzahl, md5, bytes de chaque table : sicherung_export_plan), chiffré lui aussi ;
//     segments suivants = une tranche d'UNE table : ses lignes en to_jsonb::text, une par ligne de texte.
//   · le MANIFESTE (`….manifest.json`, en clair, SANS donnée) : format, lauf, tag, erstellt_am, schema,
//     la clé AES enveloppée par RSA-OAEP-SHA-256 (base64), le nom de l'objet de données, sa taille, et pour
//     chaque segment : nr, tabelle, von, laenge, sha256 du segment chiffré. Le manifeste est posé EN DERNIER,
//     après la relecture des données sur R2 ; son SHA-256 relu est la preuve envoyée à la base.
// Une clé AES neuve par copie (par lauf). La clé privée reste hors ligne chez le propriétaire.
// =============================================================================
import { gzip, gunzip, sha256Hex, jwkPruefen } from "./hybrid.mjs";

const subtle = globalThis.crypto.subtle;
const RSA = { name: "RSA-OAEP", hash: "SHA-256" };
export const FORMAT3 = "JOSAN-SICHERUNG-3";
export const PLAN = "*plan*";

const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const aad = (lauf, nr, tabelle) => new TextEncoder().encode(`${FORMAT3}|${lauf}|${nr}|${tabelle}`);

export const laufErzeugen = () => [...globalThis.crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, "0")).join("");

/** Une clé AES neuve et son enveloppe RSA (base64). Seule la clé PUBLIQUE sert. La clé AES ne s'exporte pas. */
export async function umschlagErzeugen(oeffentlichJwk) {
  jwkPruefen(oeffentlichJwk, false);
  const pub = await subtle.importKey("jwk", { kty: oeffentlichJwk.kty, n: oeffentlichJwk.n, e: oeffentlichJwk.e, alg: "RSA-OAEP-256", ext: true }, RSA, false, ["encrypt"]);
  const roh = globalThis.crypto.getRandomValues(new Uint8Array(32));
  const aes = await subtle.importKey("raw", roh, { name: "AES-GCM" }, false, ["encrypt"]);
  const umschlag = b64(new Uint8Array(await subtle.encrypt(RSA, pub, roh)));
  roh.fill(0);
  return { aes, umschlag };
}

/** L'enveloppe ouverte avec la clé PRIVÉE (hors ligne) → clé AES de déchiffrement. */
export async function umschlagOeffnen(umschlag, privatJwk) {
  jwkPruefen(privatJwk, true);
  const priv = await subtle.importKey("jwk", { ...privatJwk, alg: "RSA-OAEP-256", key_ops: ["decrypt"] }, RSA, false, ["decrypt"]);
  const roh = new Uint8Array(await subtle.decrypt(RSA, priv, unb64(umschlag)));
  const aes = await subtle.importKey("raw", roh, { name: "AES-GCM" }, false, ["decrypt"]);
  roh.fill(0);
  return aes;
}

export async function segmentVerschluesseln(aes, { lauf, nr, tabelle }, text) {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad(lauf, nr, tabelle) }, aes, await gzip(new TextEncoder().encode(text))));
  const aus = new Uint8Array(12 + c.length);
  aus.set(iv, 0); aus.set(c, 12);
  return aus;
}

export async function segmentEntschluesseln(aes, { lauf, nr, tabelle }, bytes) {
  const gz = new Uint8Array(await subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12), additionalData: aad(lauf, nr, tabelle) }, aes, bytes.subarray(12)));
  return new TextDecoder().decode(await gunzip(gz));
}

/** Le manifeste est-il entier ? Segments contigus depuis 0, le plan en premier, tailles et sommes présentes. */
export function manifestPruefen(m) {
  if (!m || m.format !== FORMAT3 || !/^[0-9a-f]{16}$/.test(m.lauf || "") || !m.umschlag || !m.daten || !Array.isArray(m.segmente) || !m.segmente.length) {
    throw new Error("T18: kein JOSAN-SICHERUNG-3-Manifest");
  }
  let von = 0;
  m.segmente.forEach((s, i) => {
    if (s.nr !== i || s.von !== von || !(s.laenge > 28) || !/^[0-9a-f]{64}$/.test(s.sha256 || "") || typeof s.tabelle !== "string") {
      throw new Error(`T18: Manifest-Segment ${i} unstimmig`);
    }
    von += s.laenge;
  });
  if (m.segmente[0].tabelle !== PLAN) throw new Error("T18: Manifest ohne Plan-Segment");
  if (m.daten_bytes !== von) throw new Error("T18: Manifest-Größe unstimmig");
  return m;
}

/**
 * Lit un objet de données segment par segment, en FLUX (body du R2 : jamais l'objet entier en mémoire),
 * contrôle le SHA-256 de chaque segment et la taille totale ; `jeSegment(s, bytes)` reçoit chaque segment.
 */
export async function segmenteLesen(obj, m, jeSegment = null) {
  const segs = m.segmente;
  let i = 0, teile = [], lang = 0, gesamt = 0;
  const fertig = async () => {
    const s = segs[i];
    const bytes = teile.length === 1 ? teile[0] : (() => { const u = new Uint8Array(lang); let o = 0; for (const t of teile) { u.set(t, o); o += t.length; } return u; })();
    if ((await sha256Hex(bytes)) !== s.sha256) throw new Error(`T18: Segment ${s.nr} (${s.tabelle}) stimmt nicht mit dem Manifest`);
    if (jeSegment) await jeSegment(s, bytes);
    teile = []; lang = 0; i++;
  };
  const reader = obj.body.getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    let c = value instanceof Uint8Array ? value : new Uint8Array(value);
    gesamt += c.length;
    while (c.length) {
      if (i >= segs.length) throw new Error("T18: Daten länger als das Manifest — stimmt nicht");
      const k = Math.min(segs[i].laenge - lang, c.length);
      teile.push(c.subarray(0, k)); lang += k; c = c.subarray(k);
      if (lang === segs[i].laenge) await fertig();
    }
  }
  if (i !== segs.length || gesamt !== m.daten_bytes) throw new Error("T18: Daten kürzer als das Manifest — stimmt nicht");
  return { segmente: i, bytes: gesamt };
}

/**
 * Le tampon des parties multipart : R2 veut des parties de MÊME taille (sauf la dernière), ≥ 5 Mio.
 * `schreiben` découpe les octets en parties de `teil` octets ; `schliessen` envoie le reste et rend la liste.
 */
export function teilPuffer(upload, teil) {
  const teile = [];
  let puffer = new Uint8Array(teil), voll = 0;
  return {
    async schreiben(bytes) {
      let o = 0;
      while (o < bytes.length) {
        const k = Math.min(teil - voll, bytes.length - o);
        puffer.set(bytes.subarray(o, o + k), voll); voll += k; o += k;
        if (voll === teil) { teile.push(await upload.uploadPart(teile.length + 1, puffer)); puffer = new Uint8Array(teil); voll = 0; }
      }
    },
    async schliessen() {
      if (voll > 0 || teile.length === 0) teile.push(await upload.uploadPart(teile.length + 1, puffer.slice(0, voll)));
      return teile;
    },
  };
}

/** Copie v3 → paquet v1 { format, version, erstellt_am, schema, tabellen: { t: { anzahl, md5, zeilen } } } (Node, clé privée). */
export async function buendelAusSegmenten(m, obj, privatJwk) {
  manifestPruefen(m);
  const aes = await umschlagOeffnen(m.umschlag, privatJwk);
  let plan = null;
  const zeilen = {};
  await segmenteLesen(obj, m, async (s, bytes) => {
    const text = await segmentEntschluesseln(aes, { lauf: m.lauf, nr: s.nr, tabelle: s.tabelle }, bytes);
    if (s.tabelle === PLAN) { plan = JSON.parse(text); return; }
    if (!plan || !plan.tabellen.some((t) => t.tabelle === s.tabelle)) throw new Error(`T18: Segment ${s.nr}: Tabelle ${s.tabelle} nicht im Plan`);
    const z = (zeilen[s.tabelle] ||= []);
    if (text) for (const l of text.split("\n")) z.push(JSON.parse(l));
  });
  const tabellen = {};
  for (const t of plan.tabellen) {
    const z = zeilen[t.tabelle] || [];
    if (z.length !== t.anzahl) throw new Error(`T18: Tabelle ${t.tabelle}: ${z.length} Zeilen, Plan ${t.anzahl}`);
    tabellen[t.tabelle] = { anzahl: t.anzahl, md5: t.md5, ...(t.summe ? { summe: t.summe } : {}), zeilen: z };
  }
  return { format: "josan-sicherung", version: 1, erstellt_am: plan.erstellt_am, schema: plan.schema, tabellen };
}

/** G1 (24.12) — lecture en flux : `beiPlan(plan)` d'abord, puis `beiZeilen(tabelle, texte)` par segment (une ligne JSON par ligne). Rien n'est gardé. */
export async function segmenteOeffnen(m, obj, privatJwk, { beiPlan, beiZeilen }) {
  manifestPruefen(m);
  const aes = await umschlagOeffnen(m.umschlag, privatJwk);
  let plan = null;
  await segmenteLesen(obj, m, async (s, bytes) => {
    const text = await segmentEntschluesseln(aes, { lauf: m.lauf, nr: s.nr, tabelle: s.tabelle }, bytes);
    if (s.tabelle === PLAN) { plan = JSON.parse(text); await beiPlan(plan); return; }
    if (!plan || !plan.tabellen.some((t) => t.tabelle === s.tabelle)) throw new Error(`T18: Segment ${s.nr}: Tabelle ${s.tabelle} nicht im Plan`);
    if (text) await beiZeilen(s.tabelle, text);
  });
  if (!plan) throw new Error("T18: kein Plan in der Sicherung");
  return plan;
}
