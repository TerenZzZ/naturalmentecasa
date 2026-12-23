/**
 * Configurazione dei modellini 3D (navigazione degli ambienti). Percorsi e destinazioni stanno nei dati
 * (categories.ts); inquadratura e luce sono nel GLB, generato da art/blender (stessa camera dell'anteprima).
 * Vedi docs/category-3d-system.md › "Modificare le animazioni".
 */
export const DIORAMA = {
  /** proporzione della cornice: deve coincidere con CAMERA["aspect"] in art/blender/scripts/config.py */
  aspect: 5 / 4,

  /** false = sempre e solo le anteprime statiche (render di qualità), con la stessa navigazione */
  enabled: true,

  /** risoluzione massima del canvas (dispositivi ad alta densità) */
  maxDpr: 2,

  /**
   * Attivazione del 3D. Su schermi touch o senza puntatore preciso il modellino non aggiunge nulla
   * all'anteprima (che è lo stesso render): si evitano 2–3 MB di dati e un contesto WebGL.
   * Con true il 3D si attiva anche lì (riscontro alla pressione, nessuna rotazione).
   */
  enableOnCoarsePointer: false,
  /** sotto questa memoria dichiarata (GB, navigator.deviceMemory) restano le anteprime */
  minDeviceMemory: 4,
  /** distanza dalla viewport entro cui si inizia a caricare (dopo il caricamento della pagina) */
  rootMargin: '300px 0px',

  /** interazioni: angoli in gradi, sollevamento in pixel CSS */
  hover: {
    lift: 8,
    scale: 1.035,
    shadowOpacity: 0.6,
    /** rotazione massima seguendo il puntatore */
    yaw: 6,
    pitch: 3,
  },
  press: {
    scale: 0.985,
  },
  /**
   * Smorzamento esponenziale (1/s): più alto = più rapido. 7,5 riporta il modello a riposo in circa
   * 520 ms (residuo < 2%) con un rallentamento naturale, senza rimbalzi.
   */
  damping: {
    motion: 7.5,
    press: 18,
  },
} as const
