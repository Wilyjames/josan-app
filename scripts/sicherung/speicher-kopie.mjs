// =============================================================================
// scripts/sicherung/speicher-kopie.mjs — SRV2-SCHNELL (24.12.2026) : une copie du casier de fichiers `kv-dateien`, hors de Supabase, et sa preuve.
// La sauvegarde de nuit ne prend pas les fichiers du stockage (docs/sicherung/WIEDERHERSTELLUNG.md). Tant qu'ils sont aussi dans la base, rien ne manque ;
// avant de les en sortir (dateien:zeiger_1223), il faut cette copie. ÉCRIT SEULEMENT : lancé par celui qui pose, staging d'abord.
// =============================================================================
//   node scripts/sicherung/speicher-kopie.mjs --ref <ref> <cible>                                   compter ce qui manque (n'écrit rien)
//   node scripts/sicherung/speicher-kopie.mjs --ref <ref> <cible> --oeffentlich <clé.jwk> --ja      copier ce qui manque, chaque fichier relu
//   node scripts/sicherung/speicher-kopie.mjs --ref <ref> <cible> --pruefen --privat <clé.jwk>      déchiffrer la copie et comparer compte et empreintes à la source
//        [--stichprobe <n>] : ne déchiffrer que n fichiers au hasard (le compte porte toujours sur tous)
//   node scripts/sicherung/speicher-kopie.mjs --ref <ref> <cible> --zurueck --privat <clé.jwk>      REMISE : compter ce qui reviendrait dans le stockage (n'écrit rien)
//   node scripts/sicherung/speicher-kopie.mjs --ref <ref> <cible> --zurueck --privat <clé.jwk> --ja --erwartet <N>     remettre, chaque fichier relu
//        [--nur <clé>] un seul fichier ; [--beschaedigte] aussi remplacer un fichier abîmé
//   node scripts/sicherung/speicher-kopie.mjs --ref <ref> <cible> --aufraeumen <jours> [--ja]       CONSERVATION : marquer les copies devenues inutiles, effacer celles
//        marquées depuis <jours> (183 = 6 mois ; 0 = marquer seulement). Sans --ja : compter. Un frein arrête tout si trop de copies deviennent inutiles d'un coup :
//        regarder pourquoi, puis --erwartet <N> si c'est voulu.
//   <cible> = --ordner <dossier hors du dépôt>  |  --r2   (SICHERUNG_R2_ENDPOINT, _BUCKET, _KEY_ID, _SECRET : comme hochladen.mjs, Union européenne)
//   Accès : le compte de copie (DATEIEN_KOPIE_EMAIL, DATEIEN_KOPIE_PASSWORT, SUPABASE_PUBLISHABLE_KEY), sinon SUPABASE_SERVICE_ROLE_KEY (obligatoire pour remettre). La paire de clés : schluesselpaar.mjs ; la clé privée reste hors ligne et ne sert qu'à --pruefen et --zurueck.
//
// · LA SOURCE N'EST QUE LUE (sauf --zurueck --ja) : liste des objets, contenu des objets, kv_dateien_stand. Aucune écriture, aucun effacement, ni là ni dans la base.
// · LA COPIE est chiffrée comme celle de la nuit (hybrid.mjs). Son nom ne dit rien : dateien/<empreinte du nom>/<version>.jsc. Un contenu
//   changé donne une copie de plus. Rien n'est jamais écrasé dans la cible ; seul --aufraeumen y efface.
// · LE VERZEICHNIS (dateien-verzeichnis/<passage>.jsc, chiffré) porte chaque nom, taille et empreinte. Il n'est écrit que si TOUT est copié sans erreur.
// · LA REMISE ne dépose que ce que la base attend encore, à la bonne empreinte. Un fichier supprimé depuis ne revient pas ; un fichier présent n'est pas écrasé.
// · La sortie ne porte que des comptes : aucun nom de fichier, aucune clé.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { konfig, signieren } from "./hochladen.mjs";
import { aufraeumen, kopieren, pruefen, sha, supabaseQuelle, supabaseSchreiben, zurueckgeben } from "./speicher-kern.mjs";

const PROJEKTE = ["uvtruhrykxkvjutbzkup", "sbiwnyrmfroabvnbjslj"];

export function ordnerZiel(wurzel) {
  const p = (n) => path.join(wurzel, ...n.split("/"));
  return {
    entfernen: async (n) => fs.rmSync(p(n)),
    lesen: async (n) => (fs.existsSync(p(n)) ? fs.readFileSync(p(n)) : null),
    async legen(n, b) { fs.mkdirSync(path.dirname(p(n)), { recursive: true }); const halb = `${p(n)}.${process.pid}.teil`; fs.writeFileSync(halb, b, { mode: 0o600 }); try { fs.linkSync(halb, p(n)); } finally { fs.rmSync(halb); } },   // le nom n'apparaît qu'entier ; link échoue s'il existe
    liste: async (pre) => (fs.existsSync(p(pre)) ? fs.readdirSync(p(pre), { recursive: true }).map((f) => pre + String(f).split(path.sep).join("/")).filter((f) => f.endsWith(".jsc")) : []),
  };
}

export function r2Ziel(env = process.env, holen = globalThis.fetch) {
  const c = konfig(env), leer = sha("");
  const ruf = async (methode, url, body, kopf = {}) => holen(url, { method: methode, body, headers: signieren({ methode, url, kopf, koerperSha: body ? sha(body) : leer, schluesselId: c.schluesselId, geheim: c.geheim }), signal: AbortSignal.timeout(300_000) });
  const url = (n) => `${c.endpoint}/${c.bucket}/${n}`;
  return {
    async entfernen(n) { const r = await ruf("DELETE", url(n)); if (r.status !== 204 && r.status !== 200) throw new Error(`R2 DELETE ${r.status}`); },
    async lesen(n) { const r = await ruf("GET", url(n)); if (r.status === 404) return null; if (r.status !== 200) throw new Error(`R2 GET ${r.status}`); return Buffer.from(await r.arrayBuffer()); },
    async legen(n, b) { const r = await ruf("PUT", url(n), b, { "content-type": "application/octet-stream", "if-none-match": "*" }); if (r.status !== 200) throw new Error(`R2 PUT ${r.status}`); },
    async liste(pre) {
      const aus = []; let weiter = null;
      do {
        const u = new URL(`${c.endpoint}/${c.bucket}`); u.searchParams.set("list-type", "2"); u.searchParams.set("prefix", pre); if (weiter) u.searchParams.set("continuation-token", weiter);
        const r = await ruf("GET", u.toString()); if (r.status !== 200) throw new Error(`R2 LIST ${r.status}`);
        const t = await r.text(); for (const m of t.matchAll(/<Key>([^<]+)<\/Key>/g)) aus.push(m[1]);
        weiter = /<IsTruncated>true</.test(t) ? t.match(/<NextContinuationToken>([^<]+)</)?.[1] : null;
      } while (weiter);
      return aus;
    },
  };
}

async function main() {
  const opt = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, hat = (n) => process.argv.includes(n), halt = (t) => { console.error(t); process.exit(2); };
  const ref = opt("--ref"); if (!PROJEKTE.includes(ref)) halt("--ref <référence du projet> obligatoire");
  const schluessel = process.env.SUPABASE_SERVICE_ROLE_KEY, e = process.env, konto = e.DATEIEN_KOPIE_EMAIL ? { oeffentlich: e.SUPABASE_PUBLISHABLE_KEY, email: e.DATEIEN_KOPIE_EMAIL, passwort: e.DATEIEN_KOPIE_PASSWORT } : null;
  if (konto && !(konto.oeffentlich && konto.passwort)) halt("SUPABASE_PUBLISHABLE_KEY und DATEIEN_KOPIE_PASSWORT fehlen");
  if (!konto && !schluessel) halt("DATEIEN_KOPIE_EMAIL (Kopie-Konto) oder SUPABASE_SERVICE_ROLE_KEY fehlt");
  if (hat("--zurueck") && hat("--ja") && !schluessel) halt("--zurueck --ja schreibt : SUPABASE_SERVICE_ROLE_KEY nötig");
  const ordner = opt("--ordner"); if (!!ordner === hat("--r2")) halt("une cible : --ordner <dossier> ou --r2");
  const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  if (ordner && !path.relative(repo, path.resolve(ordner)).startsWith("..")) halt("le dossier doit être hors du dépôt");
  const jwk = (n) => { const p = opt(n); if (!p) halt(`${n} <fichier .jwk> obligatoire ici`); return JSON.parse(fs.readFileSync(p, "utf8")); };
  const quelle = supabaseQuelle(ref, konto || schluessel), ziel = ordner ? ordnerZiel(path.resolve(ordner)) : r2Ziel(), ja = hat("--ja");
  const n = opt("--stichprobe"); if (n != null && !(Number(n) > 0)) halt("--stichprobe <n> : un nombre au-dessus de 0");
  const log = (s) => console.log(s);
  if (hat("--aufraeumen")) {
    const tage = Number(opt("--aufraeumen")); if (!Number.isInteger(tage) || (tage !== 0 && tage < 30)) halt("--aufraeumen <jours> : 0 (nur markieren) oder mindestens 30");
    const b = await aufraeumen({ quelle, ziel, tage, ja, erwartet: opt("--erwartet") }); console.log(JSON.stringify(b, null, 2)); process.exit(b.bremse ? 1 : 0);
  }
  if (hat("--zurueck")) {
    const b = await zurueckgeben({ quelle, ziel, ja, log, privat: jwk("--privat"), schreiben: supabaseSchreiben(ref, schluessel), erwartet: opt("--erwartet"), beschaedigte: hat("--beschaedigte"), nur: opt("--nur") });
    console.log(JSON.stringify(b, null, 2)); process.exit(b.fehler || b.abbruch ? 1 : 0);
  }
  const b = hat("--pruefen") ? await pruefen({ quelle, ziel, privat: jwk("--privat"), stichprobe: n == null ? null : Number(n) })
    : await kopieren({ quelle, ziel, ja, log, oeffentlich: ja ? jwk("--oeffentlich") : null });
  console.log(JSON.stringify(b, null, 2)); process.exit(b.fehler || b.ok === false || (ja && !b.verzeichnis) ? 1 : 0);
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
