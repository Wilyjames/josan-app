// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe « komm » — LES FILS DU DISPO-TEAM
//  (Kommunikation › Team › Chats) : « Ganzes Team » (rpc dispo_gruppe_senden,
//  table dispo_gruppe_nachrichten), « Alle Mitarbeiter » (rpc team_alle_senden,
//  table team_alle_nachrichten), fil 1:1 entre deux Disponenten (rpc
//  dispo_nachricht_senden, `state:dispomsgs`).
//
//  JOUÉ, par fil (compte A) :
//   D  double envoi : Entrée ×2, double clic « Senden »                  → 1 ligne
//   L  réponse lente (retenue APRÈS le serveur) + 2e Entrée + clic       → 1 ligne
//   V  réponse PERDUE (le serveur a écrit) puis rejeu par la personne     → 1 ligne (id client stable ?)
//   O  hors ligne : envoi, retour du réseau, rejeu ×2 (Entrée + clic)     → 1 ligne, rien de perdu en silence
//  À deux (A et B, deux Disponenten) :
//   Z1 « Ganzes Team » : A et B envoient au même instant                 → 2 lignes
//   Z2 1:1 croisé : A → B et B → A au même instant                       → 2 messages dans `state:dispomsgs`
//   Z3 « lu » pendant qu'un message arrive (B lit, A envoie le suivant)  → rien perdu, le « lu » posé
//   Z4 brouillon : B a une saisie non envoyée, A envoie (la liste change) → la saisie de B reste
//  ATTENDU : rien perdu, rien en double (docs/ANFORDERUNGEN-WORTLAUT.md, « doppelt », « gleichzeitig »).
//
//  USAGE : cd /home/user/josan-app && TZ=UTC DISPO_C_DIST=<build> \
//          node scripts/profils-1111/dispo-c-komm-team-senden.mjs [--json docs/PROFILS-1111/mesures/dispo-c-komm-team-senden.json] [--nur gruppe,alle,dm,zwei]
//  SORTIE : 0 vert · 1 rouge (faute prouvée) · 2 banc cassé.
// ============================================================
import { bank, DISPO_A, DISPO_B, warte, arg, kaputt } from "./dispo-c-lib.mjs";
import { teamOeffnen, zeileOeffnen, toastsMitschreiben, toastsGesehen, bis, ende } from "./dispo-c-komm-hilfe.mjs";

const NUR = arg("nur", "").split(",").filter(Boolean);
const will = (s) => !NUR.length || NUR.includes(s);
const mesures = {}; const fautes = []; const nicht = [];
const b = await bank();

const dmListe = async () => { const v = await b.kv("state:dispomsgs"); return Array.isArray(v.value) ? v.value : []; };
const FAEDEN = {
  gruppe: { titel: "Ganzes Team", rpc: "dispo_gruppe_senden", zahl: async (t) => (await b.lesen("select count(*)::int n from public.dispo_gruppe_nachrichten where inhalt->>'text' = $1", [t]))[0].n },
  alle: { titel: "Alle Mitarbeiter", rpc: "team_alle_senden", zahl: async (t) => (await b.lesen("select count(*)::int n from public.team_alle_nachrichten where text = $1", [t]))[0].n },
  dm: { titel: null, rpc: "dispo_nachricht_senden", zahl: async (t) => (await dmListe()).filter((m) => m && m.text === t).length },
};
const kennung = (email) => email.split("@")[0].toLowerCase();       // le libellé du compte dans l'annuaire = sa partie locale
async function dmAuf(k, gegenEmail) {
  const nm = kennung(gegenEmail);
  const offen = await k.page.evaluate((n) => { const h = document.querySelector(".teamapp .chead, .teamapp #chead"); return !!h && h.innerText.toLowerCase().includes(n); }, nm);
  if (offen) return;
  const inListe = await k.page.evaluate((n) => { const x = [...document.querySelectorAll(".teamapp button.row")].find((e) => e.innerText.toLowerCase().includes(n)); if (x) x.click(); return !!x; }, nm);
  if (!inListe) {
    await k.page.click(".teamapp button.km-neu-knopf");
    await k.page.waitForFunction((n) => [...document.querySelectorAll(".teamapp button.row")].some((e) => e.innerText.toLowerCase().includes(n)), nm, { timeout: 20000 });
    await k.page.evaluate((n) => { [...document.querySelectorAll(".teamapp button.row")].find((e) => e.innerText.toLowerCase().includes(n)).click(); }, nm);
  }
  await k.page.waitForSelector(".teamapp #text", { timeout: 20000 }); await k.ruhe(1000, 15000);
}
const fadenAuf = async (k, f, gegen) => { if (f === "dm") await dmAuf(k, gegen); else { await zeileOeffnen(k, FAEDEN[f].titel); await k.page.waitForSelector(".teamapp #text", { timeout: 20000 }); } };
const tippe = (k, t) => k.page.fill(".teamapp #text", t);
const saisie = (k) => k.page.inputValue(".teamapp #text");
const sichtbar = (k, t) => k.page.evaluate((x) => [...document.querySelectorAll(".teamapp #msgs .txt, .teamapp .msgs .txt")].some((e) => e.innerText.trim() === x), t);
const rufe = (k, ab, rpc) => k.anfragen.slice(ab).filter((e) => e.rpc === rpc).map((e) => e.st + (e.verloren ? " (réponse perdue)" : "") + " id=" + ((/"(?:p_id|id)":"([^"]+)"/.exec(e.body) || [])[1] || "?").slice(0, 8));
const neueToasts = async (k, t0) => (await toastsGesehen(k)).slice(t0);

let A, B;
try {
  A = await b.kontext({ email: DISPO_A, name: "A" }); await A.anmelden(); await teamOeffnen(A); await toastsMitschreiben(A);
} catch (e) { kaputt("ouverture de Team (A)", e); }

for (const f of ["gruppe", "alle", "dm"]) {
  if (!will(f)) continue;
  const F = FAEDEN[f]; const m = (mesures[f] = {});
  const istRuf = (e) => e.rpc === F.rpc;
  try { await fadenAuf(A, f, DISPO_B); } catch (e) { nicht.push(f + " : le fil ne s'ouvre pas — " + String(e).slice(0, 140)); continue; }

  // D · double envoi
  try {
    const n0 = A.anfragen.length;
    await tippe(A, `dc-${f}-D-entree`); await Promise.all([A.page.keyboard.press("Enter"), A.page.keyboard.press("Enter")]); await A.ruhe(1200, 20000);
    await tippe(A, `dc-${f}-D-clic`); await A.page.dblclick(".teamapp #go").catch(() => {}); await A.ruhe(1200, 20000);
    m.D = { entree_x2: await F.zahl(`dc-${f}-D-entree`), double_clic: await F.zahl(`dc-${f}-D-clic`), appels: rufe(A, n0, F.rpc) };
    if (m.D.entree_x2 !== 1) fautes.push(`${f} D Entrée ×2 : ${m.D.entree_x2} ligne(s) (1 attendue)`);
    if (m.D.double_clic !== 1) fautes.push(`${f} D double clic « Senden » : ${m.D.double_clic} ligne(s) (1 attendue)`);
  } catch (e) { nicht.push(`${f} D ` + String(e).slice(0, 140)); }

  // L · réponse lente
  try {
    const n0 = A.anfragen.length; const tor = A.porte(istRuf, "nach", { einmal: true });
    await tippe(A, `dc-${f}-L`); await A.page.keyboard.press("Enter");
    await Promise.race([tor.gesehenP, warte(15000)]); await warte(400);
    const saisiePendant = await saisie(A);
    await A.page.focus(".teamapp #text"); await A.page.keyboard.press("Enter"); await A.page.click(".teamapp #go", { timeout: 1500, force: true }).catch(() => {});
    await warte(800); tor.auf(); await A.ruhe(1500, 20000);
    m.L = { porte_vue: tor.n, saisie_pendant_l_attente: saisiePendant, en_base: await F.zahl(`dc-${f}-L`), appels: rufe(A, n0, F.rpc), saisie_apres: await saisie(A) };
    if (!tor.n) nicht.push(`${f} L : appel non vu par la porte`);
    else if (m.L.en_base !== 1) fautes.push(`${f} L réponse lente + 2e Entrée : ${m.L.en_base} ligne(s) (1 attendue) ; appels = ${JSON.stringify(m.L.appels)}`);
  } catch (e) { nicht.push(`${f} L ` + String(e).slice(0, 140)); }

  // V · réponse perdue
  try {
    const n0 = A.anfragen.length; const t0 = (await toastsGesehen(A)).length; const tor = A.porte(istRuf, "verlust", { einmal: true });
    await tippe(A, `dc-${f}-V`); await A.page.keyboard.press("Enter");
    await Promise.race([tor.gesehenP, warte(15000)]); await A.ruhe(2500, 25000);
    const apres = { en_base: await F.zahl(`dc-${f}-V`), saisie: await saisie(A), toasts: await neueToasts(A, t0), a_l_ecran: await sichtbar(A, `dc-${f}-V`) };
    let rejeu = "aucun (la saisie est vide)";
    if (apres.saisie) { rejeu = "Entrée (la saisie est restée)"; await A.page.focus(".teamapp #text"); await A.page.keyboard.press("Enter"); await A.ruhe(2500, 25000); }
    m.V = { porte_vue: tor.n, apres_perte: apres, rejeu, en_base_fin: await F.zahl(`dc-${f}-V`), appels: rufe(A, n0, F.rpc), saisie_fin: await saisie(A), toasts_fin: await neueToasts(A, t0), a_l_ecran_fin: await sichtbar(A, `dc-${f}-V`) };
    if (!tor.n) nicht.push(`${f} V : appel non vu par la porte`);
    else {
      if (m.V.en_base_fin !== 1) fautes.push(`${f} V réponse perdue puis rejeu : ${m.V.en_base_fin} ligne(s) en base (1 attendue) ; appels = ${JSON.stringify(m.V.appels)}`);
      if (m.V.saisie_fin) fautes.push(`${f} V : après le rejeu le message EST en base (${m.V.en_base_fin}) mais la saisie reste pleine et l'écran dit ${JSON.stringify(m.V.toasts_fin)} — la personne ne peut pas savoir que c'est parti`);
    }
  } catch (e) { nicht.push(`${f} V ` + String(e).slice(0, 140)); }

  // O · hors ligne
  try {
    const n0 = A.anfragen.length; const t0 = (await toastsGesehen(A)).length;
    await A.ctx.setOffline(true); await warte(400);
    await tippe(A, `dc-${f}-O`); await A.page.keyboard.press("Enter"); await warte(3000);
    const hors = { saisie: await saisie(A), toasts: await neueToasts(A, t0), a_l_ecran: await sichtbar(A, `dc-${f}-O`), en_base: await F.zahl(`dc-${f}-O`) };
    await A.ctx.setOffline(false); await warte(1500); await A.ruhe(2500, 30000);
    const retour = { en_base: await F.zahl(`dc-${f}-O`), saisie: await saisie(A), a_l_ecran: await sichtbar(A, `dc-${f}-O`) };
    let rejeu = "aucun (la saisie est vide)";
    if (retour.saisie) { rejeu = "Entrée + double clic"; await A.page.focus(".teamapp #text"); await A.page.keyboard.press("Enter"); await A.page.dblclick(".teamapp #go", { timeout: 1500 }).catch(() => {}); await A.ruhe(2500, 25000); }
    await warte(1500);
    m.O = { hors_ligne: hors, au_retour: retour, rejeu, en_base_fin: await F.zahl(`dc-${f}-O`), appels: rufe(A, n0, F.rpc), saisie_fin: await saisie(A), a_l_ecran_fin: await sichtbar(A, `dc-${f}-O`) };
    if (m.O.en_base_fin > 1) fautes.push(`${f} O hors ligne puis rejeu : ${m.O.en_base_fin} lignes (1 attendue)`);
    if (m.O.en_base_fin === 0 && !m.O.saisie_fin) fautes.push(`${f} O hors ligne : le message n'est NI en base NI dans la saisie (perdu) ; toasts hors ligne = ${JSON.stringify(hors.toasts)} ; à l'écran = ${m.O.a_l_ecran_fin}`);
    if (m.O.en_base_fin === 0 && m.O.a_l_ecran_fin) fautes.push(`${f} O : le message est montré dans le fil mais n'est pas en base`);
  } catch (e) { nicht.push(`${f} O ` + String(e).slice(0, 140)); await A.ctx.setOffline(false).catch(() => {}); }
}

// ---------- à deux ----------
if (will("zwei")) {
  try { B = await b.kontext({ email: DISPO_B, name: "B" }); await B.anmelden(); await teamOeffnen(B); await toastsMitschreiben(B); } catch (e) { nicht.push("zwei : B ne s'ouvre pas — " + String(e).slice(0, 140)); B = null; }
  const z = (mesures.zwei = {});
  if (B) try {   // Z1 · Ganzes Team, même instant
    await fadenAuf(A, "gruppe"); await fadenAuf(B, "gruppe");
    const tor = A.porte((e) => e.rpc === "dispo_gruppe_senden", "vor", { einmal: true });
    await tippe(A, "dc-z1-von-A"); await A.page.keyboard.press("Enter"); await Promise.race([tor.gesehenP, warte(15000)]);
    await tippe(B, "dc-z1-von-B"); await B.page.keyboard.press("Enter"); await bis(async () => (await FAEDEN.gruppe.zahl("dc-z1-von-B")) === 1, 15000);
    tor.auf(); await A.ruhe(2000, 20000); await B.ruhe(1500, 20000);
    z.Z1 = { A: await FAEDEN.gruppe.zahl("dc-z1-von-A"), B: await FAEDEN.gruppe.zahl("dc-z1-von-B"), ordre: (await b.lesen("select inhalt->>'text' t from public.dispo_gruppe_nachrichten where inhalt->>'text' like 'dc-z1-%' order by ts")).map((r) => r.t.slice(-1)).join(" puis ") };
    if (z.Z1.A !== 1 || z.Z1.B !== 1) fautes.push(`Z1 Ganzes Team, deux Disponenten au même instant : A=${z.Z1.A}, B=${z.Z1.B} (1/1 attendu)`);
  } catch (e) { nicht.push("Z1 " + String(e).slice(0, 140)); }

  if (B) try {   // Z2 · 1:1 croisé
    await fadenAuf(A, "dm", DISPO_B); await fadenAuf(B, "dm", DISPO_A);
    const t0A = (await toastsGesehen(A)).length; const nA = A.anfragen.length, nB = B.anfragen.length;
    const tor = A.porte((e) => e.rpc === "dispo_nachricht_senden", "vor", { einmal: true });
    await tippe(A, "dc-z2-von-A"); await A.page.keyboard.press("Enter"); await Promise.race([tor.gesehenP, warte(15000)]);
    await tippe(B, "dc-z2-von-B"); await B.page.keyboard.press("Enter"); await bis(async () => (await FAEDEN.dm.zahl("dc-z2-von-B")) === 1, 15000);
    tor.auf(); await A.ruhe(2500, 25000); await B.ruhe(1500, 20000);
    z.Z2 = { A: await FAEDEN.dm.zahl("dc-z2-von-A"), B: await FAEDEN.dm.zahl("dc-z2-von-B"), toasts_A: await neueToasts(A, t0A), saisie_A: await saisie(A), appels_A: A.anfragen.slice(nA).filter((e) => e.schreibt && /dispo_nachricht/.test(e.rpc || "")).map((e) => e.rpc + " " + e.st + " " + String(e.antwort).slice(0, 90)), appels_B: B.anfragen.slice(nB).filter((e) => e.schreibt && /dispo_nachricht/.test(e.rpc || "")).map((e) => e.rpc + " " + e.st + " " + String(e.antwort).slice(0, 90)),
      ecran_A: { von_A: await sichtbar(A, "dc-z2-von-A"), von_B: await sichtbar(A, "dc-z2-von-B") }, ecran_B: { von_A: await sichtbar(B, "dc-z2-von-A"), von_B: await sichtbar(B, "dc-z2-von-B") } };
    if (z.Z2.A !== 1 || z.Z2.B !== 1) fautes.push(`Z2 1:1 croisé au même instant : A=${z.Z2.A}, B=${z.Z2.B} (1/1 attendu) ; toasts A = ${JSON.stringify(z.Z2.toasts_A)}`);
  } catch (e) { nicht.push("Z2 " + String(e).slice(0, 140)); }

  if (B) try {   // Z3 · « lu » pendant qu'un message arrive
    await fadenAuf(A, "dm", DISPO_B); await fadenAuf(B, "dm", DISPO_A); await B.ruhe();
    const tor = B.porte((e) => e.rpc === "dispo_nachricht_vermerken", "vor", { einmal: true });   // le « lu » de B attend
    await tippe(A, "dc-z3-eins"); await A.page.keyboard.press("Enter"); await A.ruhe(1200, 15000);
    await Promise.race([tor.gesehenP, warte(20000)]);
    await tippe(A, "dc-z3-zwei"); await A.page.keyboard.press("Enter"); await A.ruhe(1200, 15000);
    tor.auf(); await B.ruhe(3000, 30000);
    const l = await dmListe(); const lu = (t) => { const m = l.find((x) => x.text === t); return m ? (m.readBy || []).length : -1; };
    z.Z3 = { porte_vue: tor.n, eins: await FAEDEN.dm.zahl("dc-z3-eins"), zwei: await FAEDEN.dm.zahl("dc-z3-zwei"), lu_eins: lu("dc-z3-eins"), lu_zwei: lu("dc-z3-zwei"), ecran_B: { eins: await sichtbar(B, "dc-z3-eins"), zwei: await sichtbar(B, "dc-z3-zwei") } };
    if (!tor.n) nicht.push("Z3 : aucun « lu » de B vu en 20 s (le fil de B n'a pas reçu le message)");
    if (z.Z3.eins !== 1 || z.Z3.zwei !== 1) fautes.push(`Z3 « lu » pendant l'arrivée : messages en base ${z.Z3.eins}/${z.Z3.zwei} (1/1 attendu)`);
  } catch (e) { nicht.push("Z3 " + String(e).slice(0, 140)); }

  if (B) try {   // Z4 · brouillon de B quand la liste change
    await fadenAuf(A, "dm", DISPO_B); await fadenAuf(B, "dm", DISPO_A);
    await tippe(B, "dc-z4-brouillon-de-B (non envoyé)");
    await tippe(A, "dc-z4-von-A"); await A.page.keyboard.press("Enter"); await A.ruhe(1200, 15000);
    const vu = await bis(() => sichtbar(B, "dc-z4-von-A"), 20000);
    z.Z4_dm = { message_de_A_arrive_chez_B: !!vu, saisie_de_B: await saisie(B) };
    if (z.Z4_dm.saisie_de_B !== "dc-z4-brouillon-de-B (non envoyé)") fautes.push(`Z4 1:1 : la saisie non envoyée de B est devenue ${JSON.stringify(z.Z4_dm.saisie_de_B)} quand le message de A est arrivé`);
    await tippe(B, "");
    await fadenAuf(A, "gruppe"); await fadenAuf(B, "gruppe");
    await tippe(B, "dc-z4-brouillon-gruppe");
    await tippe(A, "dc-z4-gruppe-von-A"); await A.page.keyboard.press("Enter"); await A.ruhe(1200, 15000);
    const vu2 = await bis(() => sichtbar(B, "dc-z4-gruppe-von-A"), 20000);
    z.Z4_gruppe = { message_de_A_arrive_chez_B: !!vu2, saisie_de_B: await saisie(B) };
    if (z.Z4_gruppe.saisie_de_B !== "dc-z4-brouillon-gruppe") fautes.push(`Z4 Ganzes Team : la saisie non envoyée de B est devenue ${JSON.stringify(z.Z4_gruppe.saisie_de_B)}`);
    if (!vu2) nicht.push("Z4 Ganzes Team : le message de A n'est pas arrivé chez B en 20 s (le banc ne relaie pas le canal broadcast du groupe) — la saisie est restée, mais sans changement de liste");
  } catch (e) { nicht.push("Z4 " + String(e).slice(0, 140)); }
}

mesures.fin = { console_A: A.konsole.slice(0, 4), console_B: B ? B.konsole.slice(0, 4) : [] };
await ende(b, "dispo-c-komm-team-senden", mesures, fautes, nicht);
