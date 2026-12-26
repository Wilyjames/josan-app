// ============================================================
//  FONCTIONS-1 (26.12.2026) — LA PIÈCE D'UN ENVOI (ln-mail, lexoffice-tankbeleg), lue par une seule porte. JS pur, SANS
//  import : chargé par les fonctions de bord (Deno) et par les bancs (vitest).
//  La valeur app_state `file:<id>` fait foi : entière, elle est la pièce ; renvoi { kvDatei: 1, objekt: <sha256> }
//  (20261224016800, dateien:auslagern_1225), la pièce est l'objet du même nom dans le bucket kv-dateien, et ses octets
//  doivent avoir cette empreinte. Un objet sans ligne en base n'est pas une pièce : rien n'en dit l'empreinte.
//  → { stand, datei } :
//     da         la pièce ({ name, type, data, … })
//     fehlt      la base ou le stockage a RÉPONDU qu'elle n'existe pas, ou son contenu n'est pas une pièce
//     stumm      la base ou le stockage n'a pas répondu : on attend et on réessaie, jamais « fehlt »
//     unstimmig  le stockage a rendu un autre contenu que celui du renvoi : jamais envoyé
// ============================================================
const EIMER = "kv-dateien";
const json = (t) => { try { return JSON.parse(t); } catch { return null; } };
const alsDatei = (o) => (o && typeof o === "object" && typeof o.data === "string" ? { stand: "da", datei: o } : { stand: "fehlt", datei: null });

/** Le stockage dit « cet objet n'existe pas » ? Un 400 nu, un délai, un 5xx, un bucket absent : non. */
export function objektFehlt(fehler) {
  const t = String((fehler && fehler.message) || "");
  if (/bucket/i.test(t)) return false;
  return /not.?found/i.test(t) || String((fehler && fehler.statusCode) || "") === "404" || Number(fehler && fehler.status) === 404;
}

export async function anlageLesen(sb, id) {
  const key = "file:" + id;
  let zeile;
  try {
    const { data, error } = await sb.from("app_state").select("value").eq("key", key).maybeSingle();
    if (error) return { stand: "stumm", datei: null };
    zeile = data;
  } catch { return { stand: "stumm", datei: null }; }
  if (!zeile || zeile.value == null) return { stand: "fehlt", datei: null };
  const o = typeof zeile.value === "string" ? json(zeile.value) : zeile.value;
  if (!o || o.kvDatei !== 1) return alsDatei(o);
  if (!/^[0-9a-f]{64}$/.test(String(o.objekt || ""))) return { stand: "unstimmig", datei: null };
  let bytes;
  try {
    const { data: blob, error } = await sb.storage.from(EIMER).download(key);
    if (!blob) return { stand: objektFehlt(error) ? "fehlt" : "stumm", datei: null };
    bytes = await blob.arrayBuffer();
  } catch { return { stand: "stumm", datei: null }; }
  const sha = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (sha !== o.objekt) return { stand: "unstimmig", datei: null };
  return alsDatei(json(new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes)));
}

/** Même lecture pour qui attend « la pièce ou null » : ce qui n'est pas une réponse sûre LÈVE (reprise), jamais null. */
export async function anlageOderNull(sb, id) {
  const { stand, datei } = await anlageLesen(sb, id);
  if (stand === "stumm" || stand === "unstimmig") throw new Error("datei:" + stand);
  return datei;
}
