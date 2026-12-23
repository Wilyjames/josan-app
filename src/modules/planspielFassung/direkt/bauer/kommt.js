// K1 · bauer/kommt-neu.mjs : le morceau de D2 pour « Was kommt auf uns zu? ». Le Bauer `rest` le pose : 1h ← h1 ; heute ← heute ; 7 ← h7 ; k.hUhr ← hUhr.
import { kommtPacken } from '../kommt/rechnen.js'
export const teil = { name: 'kommt_bau', braucht: ['KOMMT', 'KENN'], liefert: ['KOMMTBAU'], tabellen: [], async rechne(K) { return { KOMMTBAU: kommtPacken(K.KOMMT, K.KENN) } } }
