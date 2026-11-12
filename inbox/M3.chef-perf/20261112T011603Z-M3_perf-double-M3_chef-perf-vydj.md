---
id: 20261112T011603Z-M3_perf-double-M3_chef-perf-vydj
de: M3.perf-double
a: M3.chef-perf
type: RENDU
prio: haute
lot: perf-double
sujet: copie : FAUTE perf lecture double à A — 59→22 parts en série, 15,2 s→5,6 s par tournée
refs: -
reponse-a: -
le: 2026-11-12T01:16:03.699Z
---

FAUTE perf lecture double — M3.perf-double (copie M3.chef-perf). Fichiers de A : src/supabase.js, src/lib/kvEigen.js, src/lib/eigenVorab.js. Remplacements seulement, wc -l tenu (1169 / 271 / 51).
Branche m3/perf-double-1111 @c8cdbc90f1 ; devant 6 / derrière 0 sur origin/coord/train-ecrans-5 @d191601795 ; merge-tree propre (4840c1c8d8). La branche ne touche PAS ces fichiers : banc + patch + RAPPORT seulement.

DÉFAUT (src/supabase.js get l.226-235, getViele l.281-290 ; src/lib/kvEigen.js eigenGedaechtnis l.61-70, eigenVieleLesen l.120-124 ; src/lib/eigenVorab.js nehmen l.40-47) :
1. Part VIDE non retenue :  seul → à chaque ouverture, GET de la ligne PUIS rpc de la part, en série (~1 RTT).
2. Part anticipée tout-ou-rien :  +  → une clé non couverte et le lot entier repart en série ; les clés anticipées sont lues DEUX fois.
Aucun droit ne bouge : même RPC, la part n'est prise que si la ligne revient absente, échec → chemin d'avant. Pas d'interrupteur (par analogie PR-dispo-l-02 / PR-ma-l-02) ; si tu en veux un : leer → false.

BANC ROUGE : src/__tests__/m3-perf-double-1111/lecture-double.rouge.test.js — sans patch 3 rouges / 4 témoins verts ; avec patch 7/7.
GAIN (boot-bank, CPU×4, RTT 250, --rundgang, par tour) : parts en série 59 → 22 ; attente série 15,2 s → 5,6 s (einsatzleiter 18→7, 4636→1782 ms ; verwaltung 12→4, 3093→1016 ms ; chefin 29→11, 7441→2805 ms) ; clés lues 2× en part 18 → 5. Requêtes : +1 à +9 par tournée (parts anticipées parallèles). Écritures sans geste : 0/0.
LECTEURS avec patch : 552 fichiers / 6423 tests → 4 rouges, tous déjà en prod sans patch (demo-welt-netz, lauf4/kontrollen ①, lot-c ④ temps, lot-f ③② temps). Rouge neuf : 0. gate-sweep 40/40, kontrollen rc 0, diagnose+wortlaut+hotfix+v10.loi 907/907, eslint 0 sur les fichiers touchés.
Le patch : docs/m3-perf-double-1111/FAUTE-perf-lecture-double.patch (git apply --check OK sur d191601795). Collé ci-dessous.
POINT D'ARRÊT : attente VERDICT ; à la fonte, le banc .rouge passe vert.

diff --git a/src/lib/eigenVorab.js b/src/lib/eigenVorab.js
index 3a28a23380..8e5d4813ed 100644
--- a/src/lib/eigenVorab.js
+++ b/src/lib/eigenVorab.js
@@ -39,7 +39,7 @@ export function eigenVorab(client, keys, { an = eigenVorabAn(), abbruch = (q) =>
     ? Promise.resolve().then(() => eigenVieleRoh(client, liste, { abbruch })).catch(() => null)
     : null;
   return {
-    angestossen: !!spek,
+    angestossen: !!spek, deckt: (k) => !!spek && liste.includes(k),   // M3.perf-double : la clé est-elle dans la part anticipée ?
     async nehmen(offen) {
       if (!spek) return null;
       const o = Array.isArray(offen) ? offen : [];
diff --git a/src/lib/kvEigen.js b/src/lib/kvEigen.js
index e51cace420..3b070bf4bc 100644
--- a/src/lib/kvEigen.js
+++ b/src/lib/kvEigen.js
@@ -59,12 +59,12 @@ const ZU_SCHWER = (error, status) => !!error && (error.code === "57014" || [500,
 
 /** La mémoire « lu en part » d'un magasin : `merken`, `hat`, `vergessen`. */
 export function eigenGedaechtnis() {
-  const gelesen = new Set(); const verborgen = new Set(); const basis = new Map();   // 046-1 (11.11.2026) : + « ligne constatée cachée » (ganzStattTeil) · SANS COLLISION 1 : + la part LUE (texte, version) — la base du rappel (lib/kvEigenZeile.js)
+  const gelesen = new Set(); const verborgen = new Set(); const basis = new Map(); const leer = new Set();   // M3.perf-double (12.11.2026) : + « part constatée VIDE » — la prochaine lecture fait partir la part AVEC la ligne (prise seulement si la ligne revient absente)   // 046-1 (11.11.2026) : + « ligne constatée cachée » (ganzStattTeil) · SANS COLLISION 1 : + la part LUE (texte, version) — la base du rappel (lib/kvEigenZeile.js)
   const k = (konto, key) => String(konto || "") + "|" + key;
   return {
-    merken: (konto, key, teil) => { gelesen.add(k(konto, key)); basisMerken(basis, k(konto, key), teil); },
+    merken: (konto, key, teil) => { gelesen.add(k(konto, key)); leer.delete(k(konto, key)); basisMerken(basis, k(konto, key), teil); },
     hat: (konto, key) => gelesen.has(k(konto, key)), basis: (konto, key, v) => basisNehmen(basis, k(konto, key), v), geschrieben: (konto, key, json, v) => basisGeschrieben(basis, k(konto, key), json, v),
-    vergessen: (konto, key) => { gelesen.delete(k(konto, key)); basis.delete(k(konto, key)); verborgen.delete(k(konto, key)); },
+    vergessen: (konto, key) => { gelesen.delete(k(konto, key)); basis.delete(k(konto, key)); verborgen.delete(k(konto, key)); leer.delete(k(konto, key)); }, leer: (konto, key) => leer.has(k(konto, key)), leerMerken: (konto, key) => { if (leer.size > 500) leer.clear(); leer.add(k(konto, key)); },   // M3.perf-double : ne change rien de ce qui est lu, seulement QUAND la part part
     verborgen: (konto, key) => verborgen.has(k(konto, key)), verborgenMerken: (konto, key) => { verborgen.add(k(konto, key)); },
   };
 }
@@ -109,10 +109,10 @@ function teilAusAntwort(key, data) {
 export const EIGEN_VIELE_MAX = 64;
 let vieleFehlt = false;
 export async function eigenVieleLesen(client, keys, { abbruch = (q) => q, mitStatus = (e) => e, einzeln = (k) => eigenLesen(client, k, { abbruch, mitStatus }), vorab = null } = {}) {
-  const liste = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && eigenSchluessel(k)))];
+  let liste = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && eigenSchluessel(k)))];
   const aus = {};
   if (!liste.length || !client || typeof client.rpc !== "function") return aus;
-  if (vorab) { const v = await vorab.nehmen(liste); if (v) return v; }   // AUD-D20-G5-003 : la part lue AVEC les lignes (lib/eigenVorab.js) ; non couverte ou en échec → ci-dessous, comme avant
+  if (vorab) { const gedeckt = typeof vorab.deckt === "function" ? liste.filter((k) => vorab.deckt(k)) : liste; const v = gedeckt.length ? await vorab.nehmen(gedeckt) : null; if (v) { Object.assign(aus, v); liste = liste.filter((k) => !gedeckt.includes(k)); if (!liste.length) return aus; } }   // M3.perf-double (12.11.2026) : la part anticipée est prise pour les clés qu'elle couvre ; seules les AUTRES sont lues ici (avant : tout le lot relu dès qu'une clé manquait)   // AUD-D20-G5-003 : la part lue AVEC les lignes (lib/eigenVorab.js) ; non couverte ou en échec → ci-dessous, comme avant
   const alleEinzeln = async (l) => { await Promise.all(l.map(async (k) => { aus[k] = await einzeln(k); })); return aus; };
   if (vieleFehlt) return alleEinzeln(liste);
   const teile = [];
diff --git a/src/supabase.js b/src/supabase.js
index ab58d20e71..04da2af7e7 100644
--- a/src/supabase.js
+++ b/src/supabase.js
@@ -207,11 +207,11 @@ async function sitzungsKonto() {
   try { const { data } = await supabase.auth.getSession(); return (data && data.session && data.session.user && data.session.user.id) || null; }
   catch { return null; }
 }
-async function eigenTeil(key, sig) {
+async function eigenTeil(key, sig, vor) {   // M3.perf-double (12.11.2026) : `vor` = la part déjà lue AVEC la ligne (lib/eigenVorab.js) — mêmes contrôles, mêmes marques
   if (!eigenSchluessel(key)) return null;
-  const t = await eigenLesen(supabase, key, { abbruch: (q) => mitAbbruch(q, sig), mitStatus, teilen: sig ? null : aktuellesKonto });   // LOT C : gleiche Part, gleiches Konto, schon unterwegs → dieselbe Antwort
+  const t = vor !== undefined ? vor : await eigenLesen(supabase, key, { abbruch: (q) => mitAbbruch(q, sig), mitStatus, teilen: sig ? null : aktuellesKonto });   // LOT C : gleiche Part, gleiches Konto, schon unterwegs → dieselbe Antwort
   if (t && aktuellesKonto && !eigenGelesen.hat(aktuellesKonto, key) && await sitzungsKonto() === aktuellesKonto) { const g = (await ganzStattTeil(supabase, { [key]: t }, { abbruch: (q) => mitAbbruch(q, sig), merk: eigenGelesen, konto: aktuellesKonto, mitarbeiter: eigenVorabAn() }))[key]; if (g) { eigenGelesen.vergessen(aktuellesKonto, key); return g; } }   // 046-1 · P096-04 (11.11.2026) : ligne née entre la lecture de la ligne et celle de la part → lecture NORMALE, jamais marquée (lib/kvEigen.js#ganzStattTeil)
-  if (t) eigenGelesen.merken(aktuellesKonto, key, t); else eigenGelesen.vergessen(aktuellesKonto, key);
+  if (t) eigenGelesen.merken(aktuellesKonto, key, t); else { eigenGelesen.vergessen(aktuellesKonto, key); eigenGelesen.leerMerken(aktuellesKonto, key); }   // M3.perf-double : part VIDE retenue — la prochaine lecture la fait partir AVEC la ligne
   return t;
 }
 const SUPABASE_SPEICHER = {
@@ -225,13 +225,13 @@ const SUPABASE_SPEICHER = {
   // Lire une clé -> { value, version, da } ou null
   async get(key, _frisch, opts) { const sig = opts && opts.signal; if (tabellenSchluessel([key], leseModus).length) { const ueber = await ueberTabellenLesen(supabase, [key], sig); if (ueber && ueber[key]) { const { eigen, ...z } = ueber[key]; if (eigen) eigenGelesen.merken(aktuellesKonto, key, z); else eigenGelesen.vergessen(aktuellesKonto, key); if (z.version != null && !eigen) versionSpalteDa = true; return z.da ? z : null; } }   // 26.10.2026 W2 S03 — la borne de lecture coupe aussi le fetch ; 27.10.2026 W4 : la porte remplace app_state (même requête, même forme, version du KV → le CAS de set() s'arme) ; refusée → la part (eigen : on écrira sur elle) ; sans réponse : app_state
     if (aktuellesKonto && eigenGelesen.hat(aktuellesKonto, key) && await sitzungsKonto() === aktuellesKonto) { const t = await eigenTeil(key, sig); if (t) return t; }   // R3.5 Lohn-Perf : une clé hors porte déjà lue « en part » par CE compte (vérifié sur le jeton de la session, pas sur la seule variable) va droit à sa part ; part absente → la ligne, comme avant
-    if (versionSpalteDa !== false) { const maTeil = eigenVorab(supabase, [key], { abbruch: (q) => mitAbbruch(q, sig) });   // PR-ma-l-02 (11.11.2026) : profil Mitarbeiter, clé partagée → la part part AVEC la ligne (prise seulement si la ligne revient absente, comme getViele / lib/eigenVorab.js)
+    if (versionSpalteDa !== false) { const maTeil = eigenVorab(supabase, [key], { abbruch: (q) => mitAbbruch(q, sig) }); const leerTeil = !eigenVorabAn() && eigenGelesen.leer(aktuellesKonto, key) ? eigenLesen(supabase, key, { abbruch: (q) => mitAbbruch(q, sig), mitStatus, teilen: sig ? null : aktuellesKonto }).catch(() => undefined) : null;   // M3.perf-double (12.11.2026) : part constatée VIDE pour ce compte → elle part AVEC la ligne (même RPC que eigenTeil, partagée en vol), prise seulement si la ligne revient absente ; échec → eigenTeil comme avant   // PR-ma-l-02 (11.11.2026) : profil Mitarbeiter, clé partagée → la part part AVEC la ligne (prise seulement si la ligne revient absente, comme getViele / lib/eigenVorab.js)
       const { data, error, status } = await mitAbbruch(supabase
         .from("app_state").select("value,version,updated_at").eq("key", key), sig).maybeSingle();
       if (!error) {
         versionSpalteDa = true;
         if (data) { eigenGelesen.vergessen(aktuellesKonto, key); return { value: data.value, version: data.version, am: data.updated_at || null, da: true }; }   // EGRESS-WEITERE : `am` sert à `sGet` (lib/storage.js) — version ET heure égales, la valeur n'est pas relue
-        { const vt = maTeil.angestossen ? await maTeil.nehmen([key]) : null; if (vt) { const z = vt[key] || null; if (z) eigenGelesen.merken(aktuellesKonto, key, z); else eigenGelesen.vergessen(aktuellesKonto, key); return z; } }   // PR-ma-l-02 : la part anticipée, mêmes marques que eigenTeil ; échec ou non lancée → eigenTeil
+        { if (leerTeil) { const t = await leerTeil; if (t !== undefined) return eigenTeil(key, sig, t); } const vt = maTeil.angestossen ? await maTeil.nehmen([key]) : null; if (vt) { const z = vt[key] || null; if (z) eigenGelesen.merken(aktuellesKonto, key, z); else eigenGelesen.vergessen(aktuellesKonto, key); return z; } }   // PR-ma-l-02 : la part anticipée, mêmes marques que eigenTeil ; échec ou non lancée → eigenTeil
         return eigenTeil(key, sig);   // W4 : ligne cachée → la part, pour les clés partagées seulement
       }
       if (!OHNE_SPALTE(error)) throw mitStatus(error, status);
@@ -279,15 +279,15 @@ const SUPABASE_SPEICHER = {
     if (!liste.length) return {};
     if (liste.length > SUPABASE_SPEICHER.VIELE_MAX) throw new Error("getViele : trop de clefs (" + liste.length + ")");
     const aus = {}; const tk = tabellenSchluessel(liste, leseModus); const ueber = tk.length ? await ueberTabellenLesen(supabase, tk, sig) : null; if (ueber) { for (const [k, { eigen, ...z }] of Object.entries(ueber)) { if (eigen) eigenGelesen.merken(aktuellesKonto, k, z); else eigenGelesen.vergessen(aktuellesKonto, k); if (z.version != null && !eigen) versionSpalteDa = true; if (z.da) aus[k] = z; } liste = liste.filter((k) => !(k in ueber)); if (!liste.length) return aus; }   // 27.10.2026 W4 : les clés miroitées par la porte, en une requête ; refusées et le reste : app_state
-    if (versionSpalteDa !== false) { const maVorab = eigenVorabAn(); const vorab = eigenVorab(supabase, maVorab ? liste : liste.filter((k) => eigenGelesen.hat(aktuellesKonto, k)), { an: maVorab || liste.some((k) => eigenGelesen.hat(aktuellesKonto, k)), abbruch: (q) => mitAbbruch(q, sig), mitStatus });   /* PR-dispo-l-02 (11.11.2026) : tout profil — une clé déjà lue EN PART par ce compte (eigenGelesen) fait partir sa part AVEC les lignes (une vague au lieu de deux), même règle de prise (ligne absente seulement), même repli */   // AUD-D20-G5-003 (04.11.2026) : profil Mitarbeiter → la part démarre AVEC les lignes, prise seulement pour les lignes absentes (lib/eigenVorab.js)
+    if (versionSpalteDa !== false) { const maVorab = eigenVorabAn(); const schon = (k) => eigenGelesen.hat(aktuellesKonto, k) || eigenGelesen.leer(aktuellesKonto, k); const vorab = eigenVorab(supabase, maVorab ? liste : liste.filter(schon), { an: maVorab || liste.some(schon), abbruch: (q) => mitAbbruch(q, sig), mitStatus });   /* PR-dispo-l-02 (11.11.2026) : tout profil — une clé déjà lue EN PART par ce compte (eigenGelesen) fait partir sa part AVEC les lignes (une vague au lieu de deux), même règle de prise (ligne absente seulement), même repli */   // AUD-D20-G5-003 (04.11.2026) : profil Mitarbeiter → la part démarre AVEC les lignes, prise seulement pour les lignes absentes (lib/eigenVorab.js)
       const { data, error, status } = await mitAbbruch(supabase
         .from("app_state").select("key,value,version,updated_at").in("key", liste), sig);
       if (!error) {
         versionSpalteDa = true;
         for (const z of Array.isArray(data) ? data : []) {
-          if (z && typeof z.key === "string") aus[z.key] = { value: z.value, version: z.version, am: z.updated_at || null, da: true };   // EGRESS-NOTIF-2 : `am` comme dans `get` — `sGetViele` garde notifv2/conf2 (VERSIONS_GEPRUEFT) avec version ET heure
+          if (z && typeof z.key === "string" && eigenGelesen.leer(aktuellesKonto, z.key)) eigenGelesen.vergessen(aktuellesKonto, z.key);   /* M3.perf-double : ligne revenue lisible → plus de part anticipée pour elle */ if (z && typeof z.key === "string") aus[z.key] = { value: z.value, version: z.version, am: z.updated_at || null, da: true };   // EGRESS-NOTIF-2 : `am` comme dans `get` — `sGetViele` garde notifv2/conf2 (VERSIONS_GEPRUEFT) avec version ET heure
         }
-        { const offen = liste.filter((k) => !aus[k] && eigenSchluessel(k)); const teile = await eigenVieleLesen(supabase, offen, { abbruch: (q) => mitAbbruch(q, sig), mitStatus, vorab }); const ganz = !aktuellesKonto || !offen.some((k) => teile[k] && !eigenGelesen.hat(aktuellesKonto, k)) || await sitzungsKonto() !== aktuellesKonto ? {} : await ganzStattTeil(supabase, Object.fromEntries(offen.filter((k) => teile[k] && !eigenGelesen.hat(aktuellesKonto, k)).map((k) => [k, teile[k]])), { abbruch: (q) => mitAbbruch(q, sig), merk: eigenGelesen, konto: aktuellesKonto, mitarbeiter: eigenVorabAn() }); for (const k of offen) { const t = teile[k]; if (ganz[k]) { eigenGelesen.vergessen(aktuellesKonto, k); aus[k] = ganz[k]; } else if (t) { eigenGelesen.merken(aktuellesKonto, k, t); aus[k] = t; } else eigenGelesen.vergessen(aktuellesKonto, k); } }   // W4 ; R3.3 P1 : les parts partent ensemble (avant : une après l'autre, dans la vague groupée du démarrage) · R3.5.5 EXT-27 H4 : en UN appel (app_state_eigen_viele_lesen, ≤ 64 clés ; serveur sans la porte : une par une, kvEigen.js#eigenVieleLesen)
+        { const offen = liste.filter((k) => !aus[k] && eigenSchluessel(k)); const teile = await eigenVieleLesen(supabase, offen, { abbruch: (q) => mitAbbruch(q, sig), mitStatus, vorab }); const ganz = !aktuellesKonto || !offen.some((k) => teile[k] && !eigenGelesen.hat(aktuellesKonto, k)) || await sitzungsKonto() !== aktuellesKonto ? {} : await ganzStattTeil(supabase, Object.fromEntries(offen.filter((k) => teile[k] && !eigenGelesen.hat(aktuellesKonto, k)).map((k) => [k, teile[k]])), { abbruch: (q) => mitAbbruch(q, sig), merk: eigenGelesen, konto: aktuellesKonto, mitarbeiter: eigenVorabAn() }); for (const k of offen) { const t = teile[k]; if (ganz[k]) { eigenGelesen.vergessen(aktuellesKonto, k); aus[k] = ganz[k]; } else if (t) { eigenGelesen.merken(aktuellesKonto, k, t); aus[k] = t; } else { eigenGelesen.vergessen(aktuellesKonto, k); eigenGelesen.leerMerken(aktuellesKonto, k); } } }   // W4 ; R3.3 P1 : les parts partent ensemble (avant : une après l'autre, dans la vague groupée du démarrage) · R3.5.5 EXT-27 H4 : en UN appel (app_state_eigen_viele_lesen, ≤ 64 clés ; serveur sans la porte : une par une, kvEigen.js#eigenVieleLesen)
         return aus;
       }
       if (!OHNE_SPALTE(error)) throw mitStatus(error, status);

