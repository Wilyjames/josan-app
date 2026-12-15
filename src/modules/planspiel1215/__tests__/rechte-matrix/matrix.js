// ============================================================
//  Planspiel 1215 · O10 MATRICE DES DROITS — le calcul ATTENDU, pur (ni React, ni réseau, ni horloge).
//  Source : serverRechte.json (droits serveur figés depuis supabase/migrations, fichier:ligne) + la règle de la Chefin
//  (15.12.2026) : tous les profils VOIENT ; seuls Administrator (master) et Geschäftsführung (chefin) RÈGLENT, et
//  seulement avec le droit serveur du geste ; la Selbstständigkeit : la Geschäftsführung seule ; la paie : toujours grise.
//  Le banc confronte ce calcul aux modules réels (gesten/, host/) et régénère RECHTE-MATRIX.md.
//  Importable par node seul (generieren.mjs) : aucune dépendance hors node:fs et src/lib/roles.js.
// ============================================================
import { readFileSync } from "node:fs";
import { DROLE_LABEL } from "../../../../lib/roles.js";

export const SERVER = JSON.parse(readFileSync(new URL("./serverRechte.json", import.meta.url), "utf8"));

/** La règle de la Chefin : les deux profils qui règlent dans le Planspiel. */
export const REGEL_LEITUNG = Object.freeze(["master", "chefin"]);
/** Les 15 profils du bureau, dans l'ordre de zwilling_buero_profile() (le serveur). */
export const PROFILE = Object.freeze([...SERVER.profile.werte]);

const stelle = (datei, zeile) => `${datei}:${zeile}`;
const label = (p) => DROLE_LABEL[p] || p;

/** Le droit serveur qu'un profil (seul, avec ses droits par défaut) reçoit pour un geste. */
export const serverErlaubt = (g, profil) => g.serverProfile.includes(profil);

/** Les droits lus chez le serveur pour un profil (forme de host/quellen.js rechteAus). */
export function rechteFuer(profil) {
  const r = {};
  for (const g of SERVER.gesten) r[g.recht] = (r[g.recht] || false) || serverErlaubt(g, profil);
  return r;
}

/** Une case de la matrice : { sieht, darf, grund }. */
export function zelle(profil, g) {
  const garde = g.rpc.find((r) => !r.intern) || g.rpc[0];
  const wo = stelle(garde.datei, garde.garde.zeile);
  if (!REGEL_LEITUNG.includes(profil)) {
    return { sieht: true, darf: false, grund: "Nur lesen: das stellen nur Geschäftsführung und Administrator ein." };
  }
  if (!g.clientProfile.includes(profil) || !serverErlaubt(g, profil)) {
    return { sieht: true, darf: false, grund: `Nur lesen: die Selbstständigkeit stellt nur die Geschäftsführung ein (Server ${garde.funktion} → ${garde.helfer} = '${garde.nur}', ${wo}).` };
  }
  let grund = `Leitung und Server-Recht: ${garde.funktion} → ${garde.helfer} (${wo}).`;
  if (STADT_OHNE[g.id]) grund += ` ${STADT_OHNE[g.id]}`;
  return { sieht: true, darf: true, grund };
}

/**
 * Constat O10 sur reprise/planspiel-prod-1215 (8cba4a8774) : deux gestes ne sont PAS atteignables depuis la ville
 * (host/gestenBruecke.js) — personne ne peut les enregistrer là, seulement dans l'app. Plus étroit que la règle, donc sûr ;
 * le banc fige cet état : si H1/H2 branchent ces clés, le banc rougit et la matrice est à régénérer.
 *  · netz    : eingabeAus() ne connaît aucune clé netz.steuerung.* ;
 *  · fristen : zuordnen() rend null pour frist.<art>.<element> (ex. frist.objektiv.ln_3t), et eingabeAus() ne connaît pas
 *              frist.form.* / frist.geste.* que zuordnen() reconnaît.
 */
export const STADT_OHNE = Object.freeze({
  netz: "In der Stadt führt kein Schlüssel zu diesem Geste: Einstellen nur in der App (Netz-Steuerung).",
  fristen: "In der Stadt führt kein Schlüssel zu diesem Geste: Einstellen nur in der App (Zwilling-Steuerung, Fristen).",
});

/** Peut-on l'enregistrer depuis la ville (pont host/gestenBruecke.js) ? */
export const inDerStadt = (profil, g) => (g ? zelle(profil, g).darf && !STADT_OHNE[g.id] : false);

export const GRAU_GRUND = {
  lohn: "Grau: Lohn bleibt außen, hier wird nichts eingestellt und nichts durchgespielt.",
  machbarkeit: "Grau: die Machbarkeit prüft ein Mensch in der App, hier wird sie nicht durchgespielt.",
  lexoffice: "Grau: Lexoffice löst ein Mensch in der App aus.",
};

/** Toutes les lignes : 15 profils × (gestes + gris). */
export function matrix() {
  const zeilen = [];
  for (const p of PROFILE) {
    for (const g of SERVER.gesten) zeilen.push({ profil: p, einstellung: g.id, name: g.name, ...zelle(p, g), stadt: inDerStadt(p, g) });
    for (const x of SERVER.grau) zeilen.push({ profil: p, einstellung: x.id, name: x.name, sieht: true, darf: false, stadt: false, grund: GRAU_GRUND[x.id] });
  }
  return zeilen;
}

const jn = (b) => (b ? "ja" : "nein");

/** Le document docs/planspiel-1215/RECHTE-MATRIX.md, entièrement généré (déterministe). */
export function markdown() {
  const z = matrix();
  const L = [];
  L.push("# Planspiel 1215 · Matrice des droits (O10)");
  L.push("");
  L.push("> Fichier GÉNÉRÉ par `src/modules/planspiel1215/__tests__/rechte-matrix/generieren.mjs` depuis `serverRechte.json`.");
  L.push("> Ne pas éditer à la main : le banc `rechte-matrix-1215.test.js` échoue si ce fichier n'est pas à jour.");
  L.push("");
  L.push("Règle (Chefin, 15.12.2026) : chaque profil **voit** tout le Planspiel. Seuls **Administrator** (`master`) et");
  L.push("**Geschäftsführung** (`chefin`) **règlent**, et seulement avec le droit serveur du geste. La Selbstständigkeit :");
  L.push("la Geschäftsführung seule. Lohn (et Machbarkeit, Lexoffice) : toujours gris, jamais réglé, jamais joué.");
  L.push("");
  L.push("## Droits serveur (lus dans `supabase/migrations`, contrôlés par le banc)");
  L.push("");
  L.push("| Geste | Recht (client) | Fonction serveur | Garde | Profils serveur |");
  L.push("|---|---|---|---|---|");
  for (const g of SERVER.gesten) {
    for (const r of g.rpc) {
      L.push(`| ${g.name} (\`${g.id}\`) | \`${g.recht}\` | \`${r.funktion}\`${r.intern ? " (intern)" : ""} — ${stelle(r.datei, r.zeile)} | \`${r.helfer}\` — ${stelle(r.datei, r.garde.zeile)} | ${g.serverProfile.map(label).join(", ")} |`);
    }
  }
  L.push("");
  L.push("Helfer :");
  L.push("");
  for (const [n, h] of Object.entries(SERVER.helfer)) {
    L.push(`- \`${n}\` — ${stelle(h.datei, h.zeile)}, Garde ${stelle(h.datei, h.garde.zeile)}${h.profile ? ` → ${h.profile.map(label).join(", ")}` : ""}${h.weiter ? ` → \`${h.weiter}\`` : ""}`);
  }
  L.push(`- Profile : \`${SERVER.profile.funktion}()\` — ${stelle(SERVER.profile.datei, SERVER.profile.zeile)} (${PROFILE.length} Profile)`);
  L.push("");
  L.push("## Matrice (15 profils × chaque réglage)");
  L.push("");
  L.push("« darf einstellen » : dans l'app, par le geste existant (même fonction, même RPC). « in der Stadt » : enregistrable");
  L.push("depuis la ville du Planspiel (pont `host/gestenBruecke.js`), constaté sur la tête de `reprise/planspiel-prod-1215`.");
  L.push("");
  L.push("| Profil | Einstellung | sieht | darf einstellen | in der Stadt | Grund |");
  L.push("|---|---|---|---|---|---|");
  for (const r of z) L.push(`| ${label(r.profil)} (\`${r.profil}\`) | ${r.name} | ${jn(r.sieht)} | ${jn(r.darf)} | ${jn(r.stadt)} | ${r.grund} |`);
  L.push("");
  const ja = z.filter((r) => r.darf);
  const st = z.filter((r) => r.stadt);
  L.push(`Résumé : ${z.length} cases ; ${z.filter((r) => r.sieht).length} « sieht = ja » ; ${ja.length} « darf einstellen = ja » (${ja.map((r) => `${r.profil}/${r.einstellung}`).join(", ")}) ; ${st.length} « in der Stadt = ja » (${st.map((r) => `${r.profil}/${r.einstellung}`).join(", ")}).`);
  L.push("");
  return L.join("\n");
}
