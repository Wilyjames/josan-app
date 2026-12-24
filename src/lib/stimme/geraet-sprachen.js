// Écrit par scripts/stimme/vosk-sprachen.mjs : ne pas changer à la main. Kurz : je Sprache die Länge, die Prüfsumme jedes Teils (SHA-256) und [Datei, ab, gepackt, roh].
import { LISTE as DE } from "./geraet-liste.js";
const T = 4194304, KURZ = {
 "fr": {
  "version": "vosk-fr-1",
  "bytes": 42853230,
  "teile": [
   "fc9ccec730a37b694774e13cca26703e6abec0b864db663e3047e1da47c11cec",
   "64b57e91a88a475751df4ca7031be11b4d74ffce631f2c60250f425526032a66",
   "435198cba89d374fba2512835f78f3e51e0dcc514af37ebc4b283ac25e911e1c",
   "20656a716603af3bd900764eccf7f37f62c7b1467388c31ccc3d557354f5b031",
   "74255e7b369780b7ddde4ef09f61b7f3b0516a18e7343f7176f4b6f72d25f34a",
   "d35305819852f9edeca552d643fa43d73246c8f2838aa41f29f5c3b2a7b5971e",
   "caa502758ac5f8362b6e7dd2435d898fd5b2bca2691fb8fd78590b0c5712560d",
   "0132890f87c01e7d265262287dc42daf244ab98e7321cebd2773c9a55d6ea1ea",
   "0f04fa6e26790a7d761b430d67f5d58b8e71d9a94ef78dcf2c854ba1621d5f5b",
   "e780f1acacfc8422a6cf11d640d8672a733e740737294e32aab76beebb54af4e",
   "eb309798619361120a80d614403a078ee5a5361b63afb1d5d5d0b5d3d7461b60"
  ],
  "dateien": [
   ["am/final.mdl", 0, 14693471, 15978979],
   ["conf/mfcc.conf", 14693471, 117, 153],
   ["conf/model.conf", 14693588, 173, 289],
   ["graph/Gr.fst", 14693761, 14462195, 24029163],
   ["graph/HCLr.fst", 29155956, 3997551, 18331442],
   ["graph/disambig_tid.int", 33153507, 137, 380],
   ["graph/phones/word_boundary.int", 33153644, 408, 1626],
   ["ivector/final.dubm", 33154052, 153700, 168048],
   ["ivector/final.ie", 33307752, 9502132, 9927287],
   ["ivector/final.mat", 42809884, 42821, 44975],
   ["ivector/global_cmvn.stats", 42852705, 460, 1076],
   ["ivector/online_cmvn.conf", 42853165, 20, 0],
   ["ivector/splice.conf", 42853185, 45, 35]
  ]
 },
 "en": {
  "version": "vosk-en-1",
  "bytes": 41683517,
  "teile": [
   "ba27c35199206af4ceec9623b98b70c02ea9a81117e736e5c820059dc47f9edf",
   "5f0309cfabfd9c762a11f37f9bfd085c7c623b9cbcb9873d43b161ab249961ea",
   "bd9d5649a5e92b7267f5945a1adc91b51cd2aa755c0b297c838fd8205ebb474d",
   "4efd008a0fcceb967e930809c37611392883147946a41a3a25e64c01166c7ec4",
   "3c657998699c5602c2909920b1fc476933705b9336b3727fdb281240e3a312a7",
   "7820d0eacddf24c90317a99e9554aa9b6ed0bd63b4ff11ec5bdcd43f134e79f5",
   "4ba75b7cc81cbea9e6026aa29cdda2b0781bb87d13f01bc800e7e640382fbf51",
   "ae1038cbaa4cf45395095909618ff1cde35ddffd4f43eeefad60f6bb97cc7f7b",
   "5df211a510d9c9261d7c8315ac5050e146800170266965c60628e401cc8c9295",
   "b6c5bffe29b91d80f6b453b003e2e2c539c6837abb4ee39c4347431061cc20f9"
  ],
  "dateien": [
   ["am/final.mdl", 0, 14630836, 15962575],
   ["conf/mfcc.conf", 14630836, 115, 131],
   ["conf/model.conf", 14630951, 172, 290],
   ["graph/Gr.fst", 14631123, 14146089, 24013795],
   ["graph/HCLr.fst", 28777212, 4776173, 22416994],
   ["graph/disambig_tid.int", 33553385, 62, 102],
   ["graph/phones/word_boundary.int", 33553447, 433, 1761],
   ["ivector/final.dubm", 33553880, 153524, 168048],
   ["ivector/final.ie", 33707404, 7932596, 8288887],
   ["ivector/final.mat", 41640000, 42909, 44975],
   ["ivector/global_cmvn.stats", 41682909, 463, 1080],
   ["ivector/online_cmvn.conf", 41683372, 100, 95],
   ["ivector/splice.conf", 41683472, 45, 35]
  ]
 },
 "tr": {
  "version": "vosk-tr-1",
  "bytes": 37259190,
  "teile": [
   "82672fc862cc88ad6240a79046c263e1a4a5e977398fc5c38f23cc6ba482d79e",
   "71f2d96caa77fa6aa875e122d993e4883af4b446548984605874146bc9b9a93d",
   "4a3d1fe806e3b012a4f30b417aab8cb70b536f3a7a5fffd0b33e17a5c629ad92",
   "c5713ad0444da8332c61b23ae84568f931a0242c200c596ae9e205ad8de113b4",
   "54ac2aba646912356f346a03396f6179ac86ba3c1b1511cfe70497f522d1de80",
   "b88aa0bd5772b29d2eb4277cd636339ac9c967abfde69ee2bd4d37742aeb5709",
   "902c7e026d3049f9a8b4c289e23156420f1ec61619128e753995abde6eff94f9",
   "9f039f17c91b7d30d72f88bf613a447654473d3727d978be48b879e5f4fb60cb",
   "35f1e565e456f18f76f764778135566b72132aecf9dcf613fb0dacd5b90f5c6c"
  ],
  "dateien": [
   ["Gr.fst", 0, 14165257, 22638543],
   ["HCLr.fst", 14165257, 2819952, 14343546],
   ["disambig_tid.int", 16985209, 43, 35],
   ["final.mdl", 16985252, 12165107, 13304273],
   ["ivector/final.dubm", 29150359, 153588, 168048],
   ["ivector/final.ie", 29303947, 7933110, 8288887],
   ["ivector/final.mat", 37237057, 21304, 22575],
   ["ivector/global_cmvn.stats", 37258361, 262, 550],
   ["ivector/online_cmvn.conf", 37258623, 100, 95],
   ["ivector/splice.conf", 37258723, 45, 35],
   ["mfcc.conf", 37258768, 83, 82],
   ["word_boundary.int", 37258851, 339, 1311]
  ]
 },
 "pl": {
  "version": "vosk-pl-1",
  "bytes": 53916041,
  "teile": [
   "bf89b7aa332dbd66864de1dda2ff778485eda670abd00161f48a9d29eff341d5",
   "7916196fd11a95f4d7cf78577a48b7261681493e3a3e9308b2fef5e776acbfe4",
   "933f861e6de999f959623db35afe649b947102ba777d20d70594960d2ce6eded",
   "e674e9501d35e23c1a6a5b4b455fb62f2f94a8bc0d9e24960b4bb807fae89f41",
   "4b9ac9bb0e9edcdf53ea8a723cfb684b32e6e4a278de7d1e50bc6cb8f33808a8",
   "31f99af5d745b2ae71c25f921bd8d7a1f362b331e052c1a01babb5e129b44553",
   "c3bb8b0e06b75a48924c2e33c5ee7f6202eb2d5ecc7fa60beef1a4a7db1a1c2d",
   "7a60c97031dcfcefd1f351ec9fc72ec2ee039248e3fe14381c04daea850cb0ee",
   "da7b0847e0d9612befa5e9da53599f2c041836375dd9ac01c2a1cae9e03f2f00",
   "05c7778c4563db0e79c9bbe1589ba044b2ded5300eb12701b795fb3c7d7a3c2f",
   "c03ba86d70627c5de9779a9eacd2490326df9532815c196de793742699477f69",
   "ea98af410383878c0673db117cfe9401946730f82c28ad4d7a49e673b93220f2",
   "3e11a79b6c26e308b94bfcd9025a6af8aaf4349b78938af8f61b26caaaac3d71"
  ],
  "dateien": [
   ["am/final.mdl", 0, 14658435, 15996292],
   ["conf/mfcc.conf", 14658435, 117, 153],
   ["conf/model.conf", 14658552, 172, 290],
   ["graph/Gr.fst", 14658724, 23266728, 39605143],
   ["graph/HCLr.fst", 37925452, 6291556, 29907218],
   ["graph/disambig_tid.int", 44217008, 45, 42],
   ["graph/phones/word_boundary.int", 44217053, 408, 1626],
   ["ivector/final.dubm", 44217461, 153343, 168048],
   ["ivector/final.ie", 44370804, 9501932, 9927287],
   ["ivector/final.mat", 53872736, 42783, 44975],
   ["ivector/global_cmvn.stats", 53915519, 457, 1049],
   ["ivector/online_cmvn.conf", 53915976, 20, 0],
   ["ivector/splice.conf", 53915996, 45, 35]
  ]
 },
 "ro": {
  "version": "vosk-ro-1",
  "bytes": 50223449,
  "teile": [
   "caef3dd841f9f72f1ab3009912371207f44a5e977ff7c4a002bfbe0b12866f35",
   "ce4583cabc509c26e60c1ed682e26248e2dd4d9f0c0a8c69c2f3a1167497b089",
   "b0b173723a613463f6e555ba0c65d30ce8e79d47b4fd6966f2013843e992ebd1",
   "f68feec9684a7b9e29279df6085ace89978d4eaf408ed6e5d95dcf3cd2d00b47",
   "e7d6b5626ffc1e5a776260654d61525f59d9062427177faa023353976d94b559",
   "6213072b19b2bf8d346b073a532f5ca48fd0a65f3acbe29ad070082e61c71f48",
   "5f76e91033f50c48fa10a72ec6ac4b79c068c6985aef3223d28fa2ee828ff9c3",
   "d2361f379d8ee61a87c564f908316f3d3176b115072bf89e320341a3ca3e3c06",
   "8e892e4889174c220905af3d65e644e1cbaac89e28dfa101753484c604adee50",
   "2869ffcc8f48f42a9430b396cff9f64893ba804008986eecd936e42a5eabb53c",
   "0e1d2fb77f5b961c4ec49f033e46f0a0a49e09ee18a6448c872506fdb4456238",
   "2d8cf29ea45a7599cf5d4a8020a32fb10ad713d9fcfe9c181e660d48660d46bb"
  ],
  "dateien": [
   ["am/final.mdl", 0, 14625349, 15955896],
   ["conf/mfcc.conf", 14625349, 119, 153],
   ["conf/model.conf", 14625468, 172, 290],
   ["graph/Gr.fst", 14625640, 19640758, 33238113],
   ["graph/HCLr.fst", 34266398, 6257594, 31961138],
   ["graph/disambig_tid.int", 40523992, 70, 125],
   ["graph/phones/word_boundary.int", 40524062, 417, 1671],
   ["ivector/final.dubm", 40524479, 153606, 168048],
   ["ivector/final.ie", 40678085, 9502064, 9927287],
   ["ivector/final.mat", 50180149, 42780, 44975],
   ["ivector/global_cmvn.stats", 50222929, 455, 1070],
   ["ivector/online_cmvn.conf", 50223384, 20, 0],
   ["ivector/splice.conf", 50223404, 45, 35]
  ]
 }
};
/** Dieselbe Form wie LISTE in geraet-liste.js ; das Programm ist das deutsche, es liegt nur einmal auf der Seite. */
export const SPRACH_LISTEN = Object.freeze(Object.fromEntries(Object.entries(KURZ).map(([s, k]) => [s, Object.freeze({
  version: k.version, basis: `/stimme/${k.version}/`, teilGroesse: T, motor: { ...DE.motor, datei: `../${DE.version}/${DE.motor.datei}` },
  teile: k.teile.map((sha, i) => ({ datei: `teil-${String(i).padStart(2, "0")}-${sha.slice(0, 12)}.bin`, bytes: Math.min(T, k.bytes - i * T), sha })),
  dateien: k.dateien.map(([pfad, ab, gz, roh]) => ({ pfad, ab, gz, roh })),
})])));
