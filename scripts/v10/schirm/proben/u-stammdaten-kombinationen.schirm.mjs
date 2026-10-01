// ============================================================
//  01.10.2026 ; CLAUSE 310 · U-SONDES, GROUPE 3 · STAMMDATEN, « KOMBINATIONEN ».
//
//  Une recette (schirme-nach-abbildung.json, ecran « stammdaten-kombinationen »,
//  ko-r1) : un code deja tenu par une fonction, saisi dans une combinaison,
//  se lit dans sa pastille rouge avec son motif, la fonction n est pas
//  touchee, et le code s aligne a droite en chiffres tabulaires.
//
//  CETTE RECETTE ECRIT, ET SA PORTE DE RETOUR EXISTE. La section ajoute une
//  ligne (stammdaten.kombinationen.hinzufuegen) et la retire
//  (stammdaten.kombinationen.entfernen), toutes deux dans App.jsx. La sonde
//  pose SA ligne, marquee par le sigle « U310 », y saisit le code en collision,
//  lit, puis la retire dans le meme tour, et relit que la liste est revenue
//  a son compte. Une ligne en collision ne prend pas effet
//  (kombinationGrund, lib/funktionen.js) : le menu et la paie ne la voient
//  jamais. Une ligne U310 laissee par un tour precedent est retiree AVANT.
//
//  CE QUI RESTE APRES LE TOUR, ET C EST DIT AU RAPPORT :
//    · une ligne « kombination_kollision » au Verlauf (logEreignis, App.jsx) :
//      le refus se trace, c est voulu ;
//    · si `sd.kombinationen` n existait pas encore, la liste devient
//      explicite (le standard recopie) : meme contenu, plus un defaut.
//  Si le retrait echoue, le verdict est FAIL et nomme le geste a la main.
// ============================================================
import { evaluateGeduldig } from "./_a9-navi.mjs";
import { urteiler, maisonAdmin, klick, warte, setzeWert } from "./u-akte.schirm.mjs";
import { stammOeffnen } from "./u-kunden.schirm.mjs";

const MARQUE = "U310";
const TUER = "VERWALTUNG > Stammdaten (vue stamm) > section stammdaten.kombinationen";

const kombiLesen = (page) => evaluateGeduldig(page, () => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const zeilen = [...document.querySelectorAll('[data-anker="stammdaten.kombinationen.zeile"]')].map((tr) => {
    const code = tr.querySelector('[data-anker="stammdaten.kombinationen.code"]');
    const kz = tr.querySelector('[data-anker="stammdaten.kombinationen.kuerzel"]');
    const v = tr.querySelector('[data-anker="stammdaten.kombinationen.verdikt"]');
    const chip = v ? v.querySelector(".wchip") : null;
    return { code: code ? code.value : null, kuerzel: kz ? kz.value : null, verdikt: T(v),
      rot: !!(chip && chip.classList.contains("red")), chipTexte: T(chip), chipTitle: chip ? chip.getAttribute("title") || "" : "" };
  });
  const erste = document.querySelector('[data-anker="stammdaten.kombinationen.erste"] select');
  const funktionen = erste ? [...erste.options].map((x) => (x.textContent || "").trim()).filter((t) => /^\d{3}\s/.test(t)) : [];
  return { tabelle: !!document.querySelector('[data-anker="stammdaten.kombinationen"]'),
    plus: !!document.querySelector('[data-anker="stammdaten.kombinationen.hinzufuegen"]'), zeilen, funktionen };
});

/** Retire toutes les lignes marquees U310 (la sienne, ou celle d un tour precedent). */
async function eigeneEntfernen(page, o) {
  for (let n = 0; n < 6; n++) {
    const L = await kombiLesen(page);
    const i = L.zeilen.findIndex((z) => (z.kuerzel || "").trim() === MARQUE);
    if (i < 0) return { ok: true, restantes: 0 };
    const vorher = L.zeilen.length;
    await klick(page, '[data-anker="stammdaten.kombinationen.entfernen"]', { index: i });
    const w = await warte(page, (nv) => ({ ok: document.querySelectorAll('[data-anker="stammdaten.kombinationen.zeile"]').length === nv - 1 }), vorher, { sekunden: 15 });
    if (!w.ok) return { ok: false, grund: "la ligne U310 ne part pas apres « entfernen »" };
    await o.attendre(300);
  }
  const L = await kombiLesen(page);
  const rest = L.zeilen.filter((z) => (z.kuerzel || "").trim() === MARQUE).length;
  return { ok: rest === 0, restantes: rest };
}

export const probe = {
  nom: "u-stammdaten-kombinationen",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json, ecran « stammdaten-kombinationen » (ko-r1, clauses 219, 223, 228) ; source App.jsx (section KOMBINATIONEN), lib/funktionen.js (kombinationGrund)",
  joue: async (page, o) => {
    const U = urteiler(o, "stammdaten-kombinationen");
    try {
      const m = await maisonAdmin(page, o);
      if (!m.ok) { U.rest(`la maison n est pas atteinte sous Administrator : ${m.grund}`); return; }
      const st = await stammOeffnen(page, o, "stammdaten.kombinationen");
      o.mesure("u_kombi_tuer", st);
      if (!st.ok) { U.rest(`la section des Kombinationen ne se rend pas : ${st.grund}`); return; }

      await U.spiele("ko-r1", async () => {
        const alt = await eigeneEntfernen(page, o);
        const L0 = await kombiLesen(page);
        const lu = { tuer: TUER, residu_precedent_retire: alt, lignes_au_depart: L0.zeilen.length };
        if (!alt.ok) return { statut: "FAIL", lu, grund: `une ligne U310 d un tour precedent ne se retire pas (${alt.grund || `${alt.restantes} restante(s)`}) ; a la main : Stammdaten > Kombinationen, « × » sur la ligne U310` };
        if (!L0.plus) return { statut: "BLOCKED", lu, grund: "stammdaten.kombinationen.hinzufuegen absent (le role n a pas le droit des regles d exploitation)" };
        // ① poser SA ligne
        const k = await klick(page, '[data-anker="stammdaten.kombinationen.hinzufuegen"]');
        if (!k.ok) return { statut: "FAIL", lu, grund: `hinzufuegen : ${k.grund}` };
        const w1 = await warte(page, (nv) => ({ ok: document.querySelectorAll('[data-anker="stammdaten.kombinationen.zeile"]').length === nv + 1 }), L0.zeilen.length, { sekunden: 15 });
        // ②…④ dans `pruefen` ; ⑤ le retrait vient APRES, quoi qu il arrive.
        const pruefen = async () => {
          if (!w1.ok) return { statut: "FAIL", grund: "aucune ligne neuve apres « Kombination hinzufügen »" };
          const idx = L0.zeilen.length;
          // Le catalogue des fonctions se lit sur le choix de la premiere fonction
          // (celui de la ligne neuve quand la liste etait vide).
          const funk = L0.funktionen.length ? L0.funktionen : (await kombiLesen(page)).funktionen;
          if (!funk.length) return { statut: "BLOCKED", grund: "aucune fonction a code lisible dans le choix de la premiere fonction : le code en collision ne se choisit pas" };
          const besetzt = funk[0];
          const code = besetzt.slice(0, 3);
          lu.fonction_qui_tient_le_code = besetzt;
          lu.code_saisi = code;
          // ② la marquer
          const s1 = await setzeWert(page, '[data-anker="stammdaten.kombinationen.kuerzel"]', MARQUE, { index: idx });
          const w2 = await warte(page, (a) => {
            const e = document.querySelectorAll('[data-anker="stammdaten.kombinationen.kuerzel"]')[a.i];
            return { ok: !!e && e.value === a.m };
          }, { i: idx, m: MARQUE }, { sekunden: 10 });
          if (!s1.ok || !w2.ok) return { statut: "BLOCKED", grund: "la ligne neuve ne garde pas son sigle U310 : la sonde ne saisit pas le code sur une ligne non marquee" };
          // ③ saisir le code deja tenu
          await setzeWert(page, '[data-anker="stammdaten.kombinationen.code"]', code, { index: idx });
          const w3 = await warte(page, (i) => {
            const tr = document.querySelectorAll('[data-anker="stammdaten.kombinationen.zeile"]')[i];
            const v = tr && tr.querySelector('[data-anker="stammdaten.kombinationen.verdikt"] .wchip.red');
            return { ok: !!v };
          }, idx, { sekunden: 10 });
          // ④ lire
          const r = await evaluateGeduldig(page, (i) => {
            const tr = document.querySelectorAll('[data-anker="stammdaten.kombinationen.zeile"]')[i];
            const inp = tr.querySelector('[data-anker="stammdaten.kombinationen.code"]');
            const td = inp ? inp.closest("td") : null;
            const ci = inp ? getComputedStyle(inp) : null;
            const ct = td ? getComputedStyle(td) : null;
            const chip = tr.querySelector('[data-anker="stammdaten.kombinationen.verdikt"] .wchip');
            const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
            return { code: inp ? inp.value : null, champ: ci ? { alignement: ci.textAlign, chiffres: ci.fontVariantNumeric } : null,
              cellule: ct ? { alignement: ct.textAlign, chiffres: ct.fontVariantNumeric, classe: td.className } : null,
              pastille: chip ? { rouge: chip.classList.contains("red"), texte: T(chip), title: chip.getAttribute("title") || "" } : null };
          }, idx);
          const L1 = await kombiLesen(page);
          lu.lecture = r;
          lu.fonction_apres = L1.funktionen.find((f) => f.startsWith(code)) || null;
          lu.fonctions_avant_apres = [funk.length, L1.funktionen.length];
          const fehler = [];
          if (!w3.ok || !r.pastille || !r.pastille.rouge) fehler.push("stammdaten.kombinationen.verdikt ne porte pas de pastille rouge");
          else if (!r.pastille.texte.replace(/[⚠\s]/g, "") || !r.pastille.title) fehler.push("la pastille rouge ne dit pas son motif en toutes lettres");
          const rechts = (x) => x && /right|end/.test(x.alignement);
          const tab = (x) => x && /tabular-nums/.test(x.chiffres);
          if (!rechts(r.champ)) fehler.push(`le code saisi s aligne « ${r.champ && r.champ.alignement} » (cellule : « ${r.cellule && r.cellule.alignement} »), pas a droite`);
          if (!tab(r.champ)) fehler.push(`le code saisi n est pas en chiffres tabulaires (champ « ${r.champ && r.champ.chiffres} », cellule « ${r.cellule && r.cellule.chiffres} »)`);
          if (lu.fonction_apres !== besetzt || funk.length !== L1.funktionen.length) fehler.push(`la fonction qui tient le code a change (« ${besetzt} » -> « ${lu.fonction_apres} »)`);
          return fehler.length ? { statut: "FAIL", grund: fehler.join(" ; ") } : { statut: "PASS" };
        };
        let urteil = null, ausnahme = null;
        try { urteil = await pruefen(); } catch (e) { ausnahme = e; }
        // ⑤ retirer SA ligne, dans le meme tour, et relire le compte.
        const zurueck = await eigeneEntfernen(page, o);
        const L2 = await kombiLesen(page);
        lu.retrait = { ...zurueck, lignes_apres: L2.zeilen.length };
        if (!zurueck.ok || L2.zeilen.length !== L0.zeilen.length) {
          // Le verdict suit le monde : une ligne U310 laissee dans les Stammdaten est un FAIL.
          const davor = urteil ? ` ; verdict de la lecture : ${urteil.statut}${urteil.grund ? ` ; ${urteil.grund}` : ""}` : (ausnahme ? ` ; la lecture est tombee : ${String((ausnahme && ausnahme.message) || ausnahme).slice(0, 160)}` : "");
          return { statut: "FAIL", lu, grund: `LA LIGNE U310 RESTE DANS LES STAMMDATEN (${L2.zeilen.length} lignes au lieu de ${L0.zeilen.length})${davor} ; a la main : Stammdaten > Kombinationen, « × » sur la ligne U310` };
        }
        if (ausnahme) throw ausnahme;
        return { ...urteil, lu };
      });
    } finally {
      U.rest("la sonde s est arretee avant cette recette");
    }
  },
};
