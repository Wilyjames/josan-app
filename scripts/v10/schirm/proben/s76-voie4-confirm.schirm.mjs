// ============================================================
//  05.09.2026 — S76 · PASSAGE DE CONFIRMATION (voie4-mesureur).
//
//  Rejoue LITTERALEMENT la sonde qui a rendu le ROUGE du 04.09
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/76.json) : la meme
//  sonde partagee `probes.s76` de _s76-80-pilotage-gemeinsam.mjs porte
//  deja l'assertion exacte du bord (3) — periode « woche » choisie,
//  F5, relecture du PeriodSwitch. Aucune reecriture : un passage de
//  confirmation rejoue l'instrument, il n'en invente pas un nouveau
//  (S76.fix.json dit la reparation vecue par STATISTIK > Rentabilitaet
//  je Baustelle, sessionStorage `PERIODE_MERK_KEY`).
// ============================================================
import { probes } from "./_s76-80-pilotage-gemeinsam.mjs";
export const probe = probes.s76;
