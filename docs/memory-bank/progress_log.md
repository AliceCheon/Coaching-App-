# Progress Log — Coaching-App

Questo file tiene il “filtro cronologico” del progetto. Ogni checkpoint aggiunto dal trigger automatico viene loggato qui in forma compatta, con link al checkpoint completo.

Checkpoint index:
- vedi checkpoint.md per la cronologia dettagliata

Regola di aggiornamento:
- Dopo ogni N task completato / commit effettuato, viene aggiunto un nuovo checkpoint.
- Il checkpoint deve registrare:
  - data/ora
  - commit di riferimento (se disponibile)
  - cosa è cambiato
  - eventuale stato dei test (measurement rig / records / logging)
  - eventuale blocco aperto
  - prossimi step consigliati

Obiettivo:
- Non perdere il filo del contesto anche se si cambia chat e si riprende dopo tempo.

## Cronologia checkpoint

### 1) 2026-09-11

- UUID: 0001
- Commit riferimento: b8a7ce1
- Cosa è cambiato: setup memory bank con aggiornamento automatico dei checkpoint.
- Stato/evidenza attuale:
  - memory bank creata in docs/memory-bank/
  - activeContext.md, progress_log.md, systemPatterns.md, development_recipes.md, checkpoint.md
- Stato test: da aggiornare al prossimo trigger
- Blocco aperto: nessuno
- Prossimo step consigliato: definire il trigger automatico ogni tot task/commit

### 2) 2026-09-21

- UUID: 0002
- Commit riferimento: questo commit — oggetto "fix: keep-awake 404 + sync cloud riparata + suite test tutta verde (163/163)" (dopo l'amend l'hash cambia: cercare per oggetto)
- Cosa è cambiato:
  - Ripristinato `keep-awake-v14742.js` (sparito col merge Genspark → 404 a ogni avvio); aggiunto ad `APP_SHELL` nel service worker + nuovo test `tests/v14742-keep-awake-assets.test.mjs`.
  - Fix sync cloud (src/app-main.js): nella finestra di quiete 8s del listener onSnapshot, uno snapshot con stamp PIÙ NUOVO della nostra scrittura non è un eco ma una modifica remota vera → viene applicato subito; `lastCloudSnapshotAt` ora viene registrato solo quando lo snapshot è davvero processato (prima quelli scartati erano persi per sempre).
  - Fix `saveCloudPrograms`: i programmi MAI registrati in `cloudProgramRevisions` vengono ora sempre inviati (prima restavano fuori dal cloud).
  - Fix `upsertTechnicalExercise`: la proiezione torna via `technicalExerciseProfile(...)` così gli override del coach sono applicati subito dopo il salvataggio.
  - Master Library: `normalizeRecord` conserva `technique`, `manualOverrides`, `aiAnalysis`.
  - Test riparati/allineati: `coach-ai-classification` (perimetro "day" mancante), `phase14` (portale modal, assert drift), `phase17` (nav mobile 5 tab, fake cloud con auto-creazione sottocollection).
- Stato test: **163/163 pass** (`node --test`), `node --check` OK su tutti i JS.
- Blocco aperto: nessuno
- Prossimo step consigliato: Fase 0.4/0.5 del piano (gitignore backup/ + versione unica in app-config), poi Fase 1.9/1.10/1.11.

### 3) 2026-09-21

- UUID: 0003
- Commit riferimento: questo commit — oggetto "chore: fase 0.4+0.5 — backup/ fuori dal repo e versione unificata v147.44" (dopo l'amend l'hash cambia: cercare per oggetto)
- Cosa è cambiato:
  - Fase 0.4: `backup/` in `.gitignore` + `git rm -r --cached` (6 file restano in locale, ~7 MB fuori dal repo); il test nutrizione ora legge il JSON canonico di root (hash identico alla copia backup, verificato).
  - Fase 0.5: fonte unica di versione — `app-config-v144.js` (build `v147.44-coach-ai-sync`, cache `atlas-app-v14744-coach-ai-sync`); i 36 `?v=` di index.html (prima su 9 valori diversi), manifest, FIREBASE-LOGIN.md, CACHE_NAME del SW e 16 test allineati al token `v14744`.
  - Nuovo test `tests/version-single-source.test.mjs`: fallisce se un solo `?v=` resta indietro rispetto ad app-config; valida anche la registrazione SW guidata da APP_BUILD.
- Stato test: **164/164 pass** (`node --test`), sintassi OK.
- Blocco aperto: nessuno
- Prossimo step consigliato: decisione App Check (Fase 0.6) + Fase 1.9/1.10/1.11 (versione motore CoachAI, log decisioni unico v11, un solo ingresso AI), poi Fase 2 (estrazione src/coach-ai/).

### 4) 2026-09-21 — Fase 1 completata

- UUID: 0004
- Commit riferimento: 888a111
- Cosa è cambiato:
  - Fase 1.9: `state.coachAi3.version` segue SEMPRE `window.BarbellDivaCoachAI3.VERSION` (costante `COACH_AI3_VERSION`, fallback "3.0.0" per i contesti test senza il motore). Gli stati salvati con "3.1.0" si riallineano al primo avvio senza migrazione dedicata.
  - Fase 1.10: `DATA_SCHEMA_VERSION = 11` + `migrateV10ToV11` — log decisioni unico `coachAi3.decisions` (unione history+ignoreHistory, dedupe per id, ordinati per data, cap 500) con fallback legacy per i lettori; `insightHistory` torna scritto dall'analisi (dedupe per id, cap 50, mai bloccante): la cronologia passata alla valutazione non è più sempre vuota.
  - Fase 1.11: decisione documentata in `docs/DOC-INTEGRITY-REPORT.md` — i "5 canali" AI sono in realtà una sola architettura con più porte: unica sorgente `coachAiSuggestions()`, unica superficie di analisi (`coachAi2PageHtml`), entry point coerenti (panel/aside/floating/popup/dashboard) e Diva Bot = identità, non canale dati. **Non si rimuove nulla** (coperto da phase8/9/10/21…); la duplicazione reale era nel motore, già eliminata in Fase 1.7/1.8.
- Stato test: 164/164 pass in locale (`node --test`); CI run #175 **success** su GitHub.
- Blocco aperto: nessuno
- Prossimo step consigliato: Fase 2 — creare `src/coach-ai/` (rules/state/bridge/ui, ~2.500 righe fuori da app-main.js, stesso pattern IIFE+globali), `coach-ai.css` dedicato con namespace unificato (`.ai2-*` → `.coach-ai-*`), aggiornare `APP_SHELL` del service worker.

### 5) 2026-09-23 — Selettore "Fase": etichetta con il nome della scheda (build v147.50)

- UUID: 0005
- Commit riferimento: 56cdd03 (working tree)
- Cosa è cambiato:
  - Bug segnalato: in "Workout del giorno → Modalità Manuale" l'elenco Fase mostrava solo `program.phase`, quindi la scheda nuova ("Intensità 2 ottobre-dicembre", fase "peaking") risultava irriconoscibile. Diagnosi: `availablePhases()` leggeva la fase di *tutti* i programmi (anche eliminati) e le opzioni stampavano la sola fase.
  - Fix 1: nuove funzioni globali `phaseProgramNames(phase)` e `phaseSelectorLabel(phase)` — il VALORE dell'opzione resta la fase (nessuna migrazione dei dati), l'etichetta aggiunge il nome del programma quando differisce: "peaking · Intensità 2 ottobre-dicembre". Applicate in `workout-flow-v147.js`, `trainingContextControlsHtml`, `trainingHtml`, filtro fasi in Coach Studio → Programmi e "Fase programmazione" dell'editor schede.
  - Fix 2: `availablePhases()` esclude ora i programmi eliminati e le fasi vuote (prima una fase restava in elenco anche dopo l'eliminazione del programma).
  - Fix 3: nel modal Nuovo/Modifica programma il campo Fase ha un placeholder esplicito e una nota che spiega dove compare il valore ("è il valore che compare nel selettore Fase del workout… se lo lasci vuoto viene usato il nome della scheda").
  - Release: build/cache `v147.50-fase-scheda-label` / `atlas-app-v14750-fase-scheda-label` allineate in `index.html` (37 `?v=`), `manifest.webmanifest`, `service-worker.js`, `FIREBASE-LOGIN.md` e nei 17 test che pinnavano il token.
  - Nuovo test `tests/v14750-fase-selettore-nome-scheda.test.mjs`: etichetta con nome scheda, nessuna duplicazione quando fase = nome, esclusione programmi eliminati e fasi vuote, valore dell'opzione invariato.
- Stato test: **142/142 pass** (`node --test "tests/*.test.mjs"`).
- Blocco aperto: nessuno. Nota dati: la fase di un programma si corregge dal modal del programma (campo Fase); l'app non riscrive d'ufficio fasi o nomi per non toccare lo storico.
- Prossimo step consigliato: Fase 2 (estrazione `src/coach-ai/`) e decisione App Check (Fase 0.6).

### 6) 2026-09-23 — Scheda come fonte della scelta, Fase derivata (build v147.51)

- UUID: 0006
- Commit riferimento: working tree (sopra 21a8ec0)
- Cosa è cambiato (seguito del fix v147.50):
  - Diagnosi: il fix precedente mostrava "peaking · Intensità 2 ottobre-dicembre" solo nel selettore Fase. Il problema di fondo è che "Fase" e "Scheda" erano due `select` in concorrenza sulla stessa entità (programma), e i codici scheda (A/B/C…) si ripetono in ogni programma, quindi un elenco piatto di schede sarebbe ambiguo.
  - Nuovo modello UI (sheet-first, ordine **Scheda → Fase → Settimana**): la **Scheda** è la fonte della scelta, raggruppata per programma con `<optgroup label="nome programma">`, opzioni che mostrano **solo il nome** della scheda e con l'**id** come valore; la **Fase** è un valore derivato (readout sola lettura) che si aggiorna scegliendo la scheda. Risolve alla radice la doppia etichetta "peaking".
  - Nuova `phaseDisplayLabel(phase)`: normalizza la fase al vocabolario dei blocchi (`PHASE_CANONICAL`: Volume, Accumulo, Intensificazione, Intensità/Peaking…), riconoscendo varianti con prefisso numerico ("2.Intensificazione") o case diverso, e lasciando intatti i nomi liberi (es. "Intensità Agosto-Ottobre").
  - Nuove funzioni globali `programSheetGroups()` e `resolveManualSession()`; `currentTrainingContext()` in manuale risolve prima la scheda e ne deriva la fase (fallback su `manualPhase`/`phaseFilter`). Il warning ora è "La scheda selezionata non è più disponibile: scegline un'altra.".
  - Nuovo campo di stato `training.manualSessionId`; in `hydrateStateModel` gli stati salvati (che hanno solo `manualSessionCode`) risolvono l'id una volta in fase di load — nessuna migrazione distruttiva.
  - Aggiornati i handler: card "Contesto allenamento" (`data-training-context="session"` = id, `"phase"` resta solo come ripiego se non esistono schede), selettori legacy `#trainingSession`, pulsanti `data-v147-mode` di `workout-flow-v147.js` (imposta la prima scheda al passaggio a Manuale). Aggiornati `trainingContextControlsHtml` e `modeControlsHtml` con `.training-context-derived` / `.v147-derived-value` (CSS in `coach-studio-inline.css` e `workout-flow-v147.css`, temi chiaro/scuro).
  - Copy del modal programma aggiornata: la Fase è "il valore mostrato nel campo Fase del workout (derivato dalla scheda scelta)".
  - Release: build/cache `v147.51-scheda-fase-settimana` allineate in `app-config-v144.js`, `index.html` (tutti i `?v=`), `manifest.webmanifest`, `service-worker.js`, `FIREBASE-LOGIN.md` e nei test che pinnavano il token.
  - Test `v14745-fase-selettore-nome-scheda` esteso: raggruppamento per programma, valore = id, opzioni solo-nome, ordine Scheda→Fase→Settimana, normalizzazione fase al vocabolario, automatico con selettore scheda disabilitato. Aggiornato `program-repository` (rendering schede per nome).
- Stato test: **143/143 pass** (`node --test "tests/*.test.mjs"`).
- Blocco aperto: nessuno.
- Prossimo step consigliato: Fase 2 (estrazione `src/coach-ai/`) e decisione App Check (Fase 0.6).

### 7) 2026-09-23 — Programma-first: Fase calcolata da programma + settimana (build v147.52)

- UUID: 0007
- Commit riferimento: working tree (sopra il commit scheda-first)
- Cosa è cambiato (correzione della UX precedente):
  - Feedback utente: la Fase era rimasta identica a prima e coincideva con il nome del programma. Ordine richiesto: Modalità → Fase → Programma → Scheda → Settimana, con la Fase calcolata dall app.
  - Nuovo selettore Programma in manuale (data-training-context="program", stato training.manualProgramId) con availablePrograms().
  - La Scheda è filtrata al solo programma scelto (programSheetsFor) e mostra solo i nomi.
  - La Fase è derivata (derivedPhaseForWeek): override settimanale, poi deload ogni N settimane (programDeloadEvery, default 4), poi tipo di blocco canonico, altrimenti periodizzazione di ripiego (phaseFromWeekPosition: Volume→Accumulo→Intensificazione→Peaking).
  - Nuovo campo "Scarico ogni N settimane" nel modal Programma e programDurationWeeks() per l elenco Settimana.
  - Aggiornati resolveManualSession/resolveManualProgram, currentTrainingContext (context.program, context.programDeloadEvery), handler, selettore legacy #trainingSession, modeControlsHtml e griglie CSS.
- Stato test: 143/143 pass, incluso v14745 esteso.
- Blocco aperto: nessuno.

### 8) 2026-09-23 — Fase dai DATI del programma (stessa build v147.52, fix di logica)

- UUID: 0008
- Commit riferimento: working tree (sopra 135a00e)
- Cosa è cambiato (raffinamento della UX precedente):
  - La Fase non usa più alcuna regola generica ("ogni 4 settimane deload", "inizio=volume, fine=peaking"). Ora è derivata dai **dati del programma**, in quest'ordine: 1) piano esplicito `program.periodization.weeks`; 2) tipo settimana negli esercizi (`progression.weeks[].type`); 3) struttura ricavata dalla progressione (settimane di test di carico/RM e volume relativo); 4) tipo di blocco canonico; 5) etichetta fase del programma come ultima risorsa.
  - Rimosse `programDeloadEvery` e `phaseFromWeekPosition`: la cadenza di scarico si legge dai dati, non da una costante.
  - Nuove `programWeekProfile()` (serie programmate + marker test/RM per settimana), `inferredWeekPlan()` e `programWeekPlan()`; `phaseFromProgramData()` sostituisce la vecchia derivazione e riporta anche l'origine (`pianificazione del programma`, `struttura del programma`, `settimana della scheda`, `blocco del programma`, `programma`).
  - Editor "Periodizzazione (settimana → fase)" nel modal Programma: la tabella settimana→fase è precompilata con il piano dichiarato o quello inferito; il salvataggio scrive `program.periodization.weeks` (round-trip verificato nei test).
  - `manualPhase` ora è sincronizzato dal contesto reale (programma+scheda+settimana) in tutti i punti che lo scrivevano dalla sola scheda (`syncManualPhase`, selettore legacy `#trainingSession`, pulsanti modalità `data-v147-mode`).
  - Corretto un bug di inferenza sui dati reali: un test di calibrazione ("test 12RM") dentro una settimana a volume PIENO non è più classificato come deload; la tacca finale è peaking sull'ultima settimana con dati (non sulla durata dichiarata).
- Stato test: **143/143 pass** (`node --test "tests/*.test.mjs"`), incluso `v14745` con il nuovo caso di calibrazione.
- Blocco aperto: nessuno.

### 9) 2026-09-23 — Fase = mappatura esplicita del programma (v147.52)

- UUID: 0009
- Commit riferimento: working tree (sopra 6649831)
- Cosa è cambiato (decisione dell'utente dopo verifica sui dati reali):
  - La Fase di un programma è un **dato del programma**, non una regola: `program.periodization.weeks` è la **fonte primaria** (`PROGRAMMA → SETTIMANA → FASE`). L'inferenza strutturale resta **solo come fallback** ed è sempre marcata `estimated: true` con origine `"struttura del programma (stimata)"` / `"blocco del programma (stimata)"`.
  - Il `type` dei singoli esercizi **non entra più nel calcolo della Fase**: `sheetWeekType()` resta disponibile per altre analisi ma non è più usata da `phaseFromProgramData()`. Eliminata la costante `WEEK_TYPE_PHASE`.
  - Rimossa la funzione morta `programDeloadWeeks()`.
  - Migrazione una tantum `migrateConfirmedWeekPlans()`: fissa nei dati dei 4 programmi reali la mappatura verificata settimana per settimana. Idempotente (flag `migrations.confirmedWeekPlansV14752`), non sovrascrive mappature già dichiarate, e non si "brucia" se lo stato arriva vuoto (sync cloud in ritardo).
    - `B program 1`: 1-3 volume, 4 deload, 5-6 volume, 7 deload, 8 peaking
    - `B program 2`: 1-3 volume, 4 deload, 5-6 volume, 7 deload, 8 peaking
    - `Intensificazione`: 1-6 intensificazione, 7 peaking (7 settimane; nessun accumulo)
    - `Intensità Agosto-Ottobre`: 1-3 volume, 4 deload, 5-7 volume, 8 deload
  - UI invariata nell'aspetto: la Fase resta un valore derivato. Solo due diciture aggiornate per distinguere il dato dichiarato dall'inferenza ("dalla mappatura del programma" vs "stimata dalla struttura del programma"); l'editor Programma spiega che la periodizzazione è il dato usato.
- Metodo di verifica sui dati reali: i campi RIR/RPE/carico sono vuoti in app, quindi la classificazione è stata ricostruita da serie, ripetizioni prescritte, presenza di test RM e uniformità della riduzione di volume rispetto alla settimana precedente.
- Stato test: **144/144 pass** (`node --test "tests/*.test.mjs"`), incluso il nuovo `tests/v14752-fase-da-dati-programma.test.mjs` (40 verifiche: priorità della mappatura, type esercizio ignorato, fallback marcato stimato, reattività Programma→Settimana, indipendenza della Scheda, migrazione idempotente, assenza di riferimenti obsoleti).
- Blocco aperto: nessuno.

### 10) 2026-09-23 — Fase in fondo e dicitura rimossa (v147.54)

- UUID: 0010
- Commit riferimento: working tree (sopra 52bfd30)
- Richiesta utente dopo l'anteprima: la scritta di origine sotto la Fase ("dalla mappatura del programma" / "stimata dalla struttura del programma") creava disordine; e la Fase va spostata in fondo, dopo la Settimana.
- Cosa è cambiato:
  - Ordine dei controlli ora **Modalità → Programma → Scheda → Settimana → Fase** in `trainingContextControlsHtml` (dashboard) e `modeControlsHtml` (workout-flow-v147).
  - Rimossa la dicitura di origine dalla card: la Fase è solo il valore, senza spiegazione a schermo.
  - `phaseSource`/`phaseEstimated` restano nel modello del contesto (`currentTrainingContext`): il dato non si perde, serve ai test e a eventuali usi futuri. Sparisce solo la resa a schermo.
  - L'editor Programma (modal) mantiene la spiegazione estesa della periodizzazione: è il posto giusto per il "perché", non la card.
- Stato test: **144/144 pass**; in `v14745` l'asserzione d'ordine è aggiornata al nuovo ordine e ne aggiunge una che vieta il ritorno delle diciture.
- Blocco aperto: nessuno.


## 2026-09-30 · v147.56-cursore-rir
- RIR/RPE/KG: sempre vuoti nelle 32 card IOD (72 campi RIR ripuliti, tabella + settimane di progressione); si compilano solo in allenamento.
- Settimana 1: "test 12rm, poi 1x8" (6 righe) e "test 10rm, poi 1x6" (2 righe) accanto al test, fuori dal RIR. I test di metà ciclo in settimana 4 (IOD-B4, IOD-D4) restano senza suffisso.
- Cursore stabile: render rimandati mentre si scrive (intervallo 45s, eco Firestore, salvataggi differiti, board outerHTML); flush al blur; campi di ricerca live esclusi; modal protetti.
- Prossimi passi (concordati 2026-09-30, ~02:15): progettare INSIEME una skill Genspark riutilizzabile per il flusso "import fase da Excel → bump versione a sorgente unico → suite test → push GitHub". Da studiare bene prima di implementare: cosa parametrizzare (nome fase, file Excel sorgente, bump automatico, test, push su origin/main) e cosa instead chiedere in conferma all'utente. Contesto completo nella nota memo dell'agente (sb-brain, source memo).

### 11) 2026-09-30 — Skill Genspark "coaching-app-release-fase" rilasciata (repo a d048d85)

- UUID: 0011
- Commit riferimento: d048d85 ("docs: handoff — prossima sessione: progettare skill riutilizzabile import fasi"). Working tree invariato: la skill vive fuori dal repo (profilo Genspark), nessun nuovo commit necessario.
- Cosa è cambiato:
  - Ripresa sessione verificata: albero pulito, `main` allineata a `origin/main`, build `v147.56-cursore-rir` come fonte unica, suite verde all'avvio (~3 min, 9 skip normali), fix FlexWindow/tema v147.57–63 tutti presenti nel tree.
  - Skill Genspark `coaching-app-release-fase` progettata INSIEME ad Alice e rilasciata come `coaching-app-release-fase.skill` (SKILL.md + scripts/bump_version.sh), consegnata in chat — da aggiungere al profilo con "Add to my skills".
  - Scelte di Alice: l'agente fa tutto il flusso, l'unico ok richiesto è il push; numero versione automatico (patch +1, suffisso dal nome della fase).
  - SKILL.md codifica il flusso in 7 fasi (verifica ambiente → import Excel da template `tools/import_intensita_ottobre_dicembre.py` → bump versione a sorgente unico → suite completa → checkpoint → commit → riepilogo e conferma push) con le regole dure: prescrizioni verbatim dall'Excel, RIR/RPE/KG vuoti nelle card, Fase dai dati mai seminata, MAI upload via interfaccia web di GitHub (storia v147.63).
  - bump_version.sh: bump build/cache in `app-config-v144.js` + token `vMAJOR+MINOR` allineato in `index.html` (tutti i `?v=`), `manifest.webmanifest`, `service-worker.js`, `FIREBASE-LOGIN.md` e nei test che pinnano il token, con verifica dei residui.
  - Nota onesta: il memo su sb-brain citato dall'handoff non è più presente (ricerche "skill"/"Excel"/"bump"/"fase" senza esito); il piano era comunque completo nella nota handoff di questo file.
- Stato test: suite verde all'avvio; nessuna modifica al codice dell'app in questa sessione (la skill è esterna al repo).
- Blocco aperto: nessuno. In attesa che Alice clicchi "Add to my skills" sulla card consegnata.
- Prossimo step consigliato: alla prima fase nuova reale, adattare il template import alla fase e usare la skill end-to-end (Excel → bump → test → checkpoint → conferma → push).

### 12) 2026-09-30 — Avvio parallelo + cloud-cache: dati buoni entro il primo secondo (v147.57)

- UUID: 0012
- Commit riferimento: questo commit ("v147.57: avvio parallelo e cloud-cache…"); decisione di progetto ufficializzata a 6e9a8b0 (docs/design-avvio-parallelo-cloud-cache.md).
- Sintomo: all'apertura dell'app i dati apparivano fermi a fine agosto e si aggiornavano solo dopo ~10 secondi.
- Diagnosi: avvio seriale auth → download → 3 sub-load; e la copia locale è congelata di proposito col cloud attivo (echoLocalStateQuietly è no-op), quindi la "foto" locale restava all'ultimo salvataggio pre-cloud (il 29 agosto).
- Cosa è cambiato (design §3-4):
  - Download speculativo: la get() della radice parte all'avvio con l'ultimo uid noto (l'SDK tiene la richiesta in coda finché l'auth non è pronta); loadCloudState consuma quella promise (fallback su get fresca se una corsa di sessione la fa fallire); se l'uid cambia, il risultato è scartato.
  - Sub-load programmi/blob/sedute in Promise.all: tre round-trip seriali diventano uno.
  - Cloud-cache "atlas-cloud-snap-v1" in Cache Storage: scritta dopo il download, dopo ogni snapshot remoto applicato e dopo ogni salvataggio riuscito; letta all'avvio da hydrateFromCloudSnapshotCache() e fusa con lo STESSO merge del cloud live (vincitore per meta.updatedAt), con guardie su uid, schema e stamp; lo stamp idratato viene segnato come già visto (nessun doppio merge dal primo onSnapshot).
  - Badge "Aggiorno dal cloud…" su setPremiumSaveStatus durante il download live.
  - Commento "paracadute" corretto: la copia di ripartenza del prossimo avvio è la cloud-cache, non localStorage.
- Stato test: nuova suite tests/v14757-avvio-parallelo-cloud-cache.test.mjs (idratazione con guardie uid/stamp/schema, speculativa consumata/scartata, degradazione senza Cache Storage); suite completa verde.
- Blocco aperto: nessuno.
- Push: effettuato su origin/main subito dopo la conferma di Alice (2026-09-30, ~03:26) — v147.57 pubblicata su GitHub Pages. Prossimo step: verifica sul dispositivo reale (al primo avvio la cloud-cache viene scritta; dal secondo apertura in poi i dati partano aggiornati entro un secondo e il badge passa a "Sincronizzato").

### 13) 2026-09-30 — Pre-riscaldo: anche la prima apertura dopo un deploy parte aggiornata (v147.58)

- UUID: 0013
- Contesto: dopo il push v147.57 Alice ha aperto l'app durante il deploy di Pages (build finita 03:28:43, apertura alle 03:27) e ha rivisto la foto del 29 agosto. Due cause sommate: codice vecchio ancora servito + cloud-cache mai scritta (prima sessione v147.57). La cloud-cache sopravvive ai deploy, ma il PRIMO render dell'avvio parte da localStorage (loadState, :1231) — e l'eco era volutamente no-op col cloud attivo (:4034), quindi quella fonte restava congelata.
- Fix (v147.58 "pre-riscaldo"): eco silenziosa riarmata — echoLocalStateQuietly con touch:false scrive DAVVERO STORE_KEY anche col cloud attivo (dopo ogni download e salvataggio riuscito, e dopo l'idratazione da cloud-cache :4653 → ponte). Il primo render dell'avvio parte così dall'ultimo stato visto sul cloud, alla prima apertura dopo ogni deploy futuro.
- Sicurezza: touch:false non tocca mai meta.updatedAt; il merge per stamp non può far vincere un locale più vecchio; touch:true col cloud attivo resta no-op (fingere "più nuovo" farebbe perdere al merge dati cloud legittimi); quota esaurita → false silenzioso (persistStateToLocalStorage :4064, cloud sorgente).
- Limiti fisici dichiarati: la primissima apertura dopo QUESTO deploy paga l'ultimo avvio a freddo (sul dispositivo non esiste ancora nulla di più nuovo del 29 agosto); dal secondo opening in poi — e alla prima apertura dopo ogni deploy futuro — il pre-riscaldo vale.
- Test: tests/v14758-pre-riscaldo-echo.test.mjs (T1 eco scrive senza toccare meta; T2 touch:true no-op; T3 ponte idratazione→STORE_KEY con stamp preservato; T4 quota silenziosa; guardie strutturali). Suite completa verde.
- Push: effettuato su origin/main subito dopo la conferma di Alice (2026-09-30, ~03:37) — v147.58 pubblicata su GitHub Pages. Verifica consigliata: aprire l'app DUE volte di fila; dalla seconda apertura (e alla prima apertura dopo ogni deploy futuro) il primo render parte dall'ultimo stato visto sul cloud.

### 14) 2026-09-30 — Primo paint fresco: mai più la foto vecchia all'apertura (v147.59)

- UUID: 0014
- Contesto: con la v147.58 sul dispositivo di Alice l'aggiornamento arriva più veloce, ma il PRIMO render parte ancora da localStorage (loadState :1231): la cloud-cache veniva letta DOPO il primo paint, così la foto vecchia lampeggiava a schermo prima dei dati freschi.
- Fix (v147.59 "primo paint fresco"): il primo render attende l'idratazione dalla cloud-cache (lettura locale, pochi ms) con tetto di 400ms — Promise.race nel boot dopo initFirebase. Senza cache valida (o offline, dove il locale è la fonte giusta) l'idratazione termina subito e il render parte come prima. Il wiring dello splash premium resta subito dopo: l'eventuale attesa è coperta dall'overlay.
- Scelta architetturale (chiesta da Alice: "si può togliere il locale e fare solo Firebase?"): NO al cloud-puro — il locale è il paracadute per palestra offline, pause anti-flood di Firestore (già successe) ed eventuali outage; le vere app Google tengono una copia locale ma non la mostrano mai se più vecchia. v147.59 implementa proprio questo: paracadute invisibile.
- Diagnostica: console.info su idratazione applicata ("Idratata dallo snapshot del cloud: <stamp>") e saltata ("cache assente o non valida") — verificabile da desktop.
- Test: tests/v14759-primo-paint-fresco.test.mjs (6 verifiche strutturali: race+tetto, niente fire-and-forget, aggancio a initFirebase, diagnostica, hook di scrittura invariati). Suite completa verde.
- Prossimo step: push dopo conferma di Alice.

### 15) 2026-10-07 — Editor progressioni settimana-per-settimana + metodi "Intensità:" reali (v147.92, repo a 3503208)

- UUID: 0015
- Commit riferimento: `3503208` (Merge PR #13) — build `v147.92-editor-progressioni`. PR #13: https://github.com/AliceCheon/Coaching-App-/pull/13 (mergiata).
- Cosa è cambiato:
  - **Progressioni "Intensità:" (ottobre-dicembre) riparate**: i 3 metodi davano il default **8-12** (parametri `{}`, sequenza solo nella descrizione). Ora ogni metodo ha `parameters.pattern` (`["3:10-x","2:10",...]`) applicato come **ultima parola** in `generateProgressionWeeks` (dopo la regola `linear-reps` che sovrascriveva la W1). Sequenze verificate: metodo 1 `test 12rm, poi 1x8 / 10-x / 10-8-x / 10 / 10-x / 10-8-x / 10-8-x / 10` (allineato alle **ultime schede** `Lat_mono`/`Front_squat`); metodo 2 `test 10rm, poi 1x6 / 6 / 6 / 6 / 7 / 7 / 8 / 9`; metodo 3 `8-10 / 8-10 / 8-10 / test 10 rm / 7 / 8 / 8 / 9`.
  - **Editor progressioni settimana-per-settimana**: nuova tabella in `progressionTemplateEditorHtml` (`data-progression-pattern`), binding in `bindLocallyRenderedCoachModal`, salvataggio in `saveCoachUiModal` → `parameters.pattern`. Vale su qualsiasi esercizio (indipendente dall'esercizio).
  - **Metodi personali**: `progressionTemplates()` ora include i template creati da zero (`!baseTemplateId && non-predefinito`); prima venivano scartati e non erano selezionabili.
  - **RIR/RPE vuoti ovunque** dalle schede (autoregolati in allenamento). Niente default 8-12 nei metodi Intensità:.
  - **Fix**: rimosso un errore di sintassi a fine `src/app-main.js` che bloccava il boot/il file.
  - Nuovi test: `tests/v14791-intensity-patterns.test.mjs`, `tests/v14792-editor-progressioni.test.mjs`.
- Stato test: suite completa **220 pass, 0 fail, 9 skipped** (229 test, ~8 min in background).
- Blocco aperto: smoke test CI (`.github/workflows/tests.yml`) stantio (`2026-08-31-sync-notes-v8-note-fallback`) — pre-esistente, NON correggibile (permessi `workflows`). Non bloccante.
- Vincoli ribaditi: NON toccare la scheda **"Intensità agosto-ottobre"**; NON pre-compilare la **Pendulum** (la fa Alice a mano).
- Prossimo step consigliato: **FASE 3 — animazioni + mascotte (Diva Bot)**. Agganci: `setCoachMascotState` (~10572), `playDivaBotSound` (~10106), host `#globalDivaBotHost` (~7613), asset `coach-mascot.svg`, CSS `coach-studio*.css`.

### 16) 2026-10-07 — FASE 3: Animazioni + mascotte (Diva Bot) (v147.93, branch genspark_ai_developer)

- UUID: 0016
- Base: `802cbcc` (Merge PR #14, build `v147.92-editor-progressioni`) → nuova build `v147.93-animazioni` (token `v14793`).
- Perimetro concordato: **mascotte Diva Bot + motion UI generale**, rispettando i modi `full`/`reduced`/`off` e `prefers-reduced-motion`. Tutto in `src/app-main.js` + `coach-studio-inline.css`.
- Cosa è cambiato:
  - **3.1 Transizioni**: `.screen.screen-enter` ora scatta solo sul cambio reale; nuova transizione di **route** Coach Studio (`.coach-studio-page.route-enter` + `@keyframes premiumRouteIn`); **ingresso animato dei modali** (`@keyframes coachModalIn` + backdrop `premiumFadeIn`). In `render()` una `renderKey` (schermo+route coach) evita il re-trigger ad ogni render interno.
  - **3.2 Micro-animazioni UI**: hover-lift su card/kpi/shortcut/`exercise-lab-card` (solo `@media (hover:hover) and (pointer:fine)`); "pop" del tab attivo al cambio schermata (`@keyframes navPop`). Il feedback serie (`.compact-set-done.done`) c'era già.
  - **3.3 Mascotte evoluta**: due nuovi eventi `program_saved` e `backup_exported` in `DIVA_BOT_EVENTS` + messaggi in `DIVA_BOT_MESSAGES` + agganci in `handleProgramAction("save")` e `exportBackup()`.
  - **3.4 Guardie**: `tests/v14793-animazioni.test.mjs` (transizioni, modali, micro-animazioni, nuove reazioni, degradazione reduced/off, `#globalDivaBotHost` fuori flusso).
  - Bump versione: `node tools/bump-version.mjs v147.93-animazioni` (28 file).
- Vincoli rispettati: NON toccata "Intensità agosto-ottobre"; NON pre-compilata la Pendulum; RIR/RPE vuoti; `#globalDivaBotHost` fuori flusso.
- Prossimo step consigliato: merge FASE 3 su `main`, poi **FASE 4 — Statistiche**.

### 17) 2026-10-07 — FASE 3-bis: animazioni più evidenti (non invasive) (v147.94, branch genspark_ai_developer)

- UUID: 0017
- Base: `a3dcb39` (Merge PR #15, build `v147.93-animazioni`) → nuova build `v147.94-animazioni` (token `v14794`).
- Motivo: Alice *"Non noto molto cambiamenti"*. Due cause: (1) animazioni troppo sottili (9-14px, 140-260ms); (2) il **service worker serviva ancora la v14793 dalla cache** (la cosa che rende "invisibile" un deploy su PWA).
- Cosa è cambiato (tutto dietro `premiumMotionEnabled()`/`effectiveAnimationMode()`):
  - **Transizioni più marcate**: `premiumScreenIn` 9→16px + `scale(.994)`; `premiumRouteIn` 10→18px; `coachModalIn` 14px/.982 → 22px/.955.
  - **Entrata a cascata** della route: `.coach-studio-page.route-enter > *` (`@keyframes premiumStagger`, 340ms) con delay `.02→.22s`. Parte **solo** sul cambio reale di route (`renderKey`), non ad ogni render.
  - **"Pop" mascotte** ad ogni reazione: `.coach-avatar.mascot-pop` (`@keyframes mascotPop`) innescato da `popCoachMascot()` in `setCoachMascotState()`; timer in `coachMascotController.popTimer`.
  - **Degradazioni**: in `reduced` lo stagger → `premiumFadeIn` e il pop → `animation:none`; in `off` tutto a `.01ms`.
  - **Guardie**: `tests/v14793-animazioni.test.mjs` esteso (blocchi "3-bis — entrata a cascata" e "3-bis — 'pop' della mascotte", 8 test verdi).
  - Bump versione: `node tools/bump-version.mjs v147.94-animazioni` (29 file) → cambia `CACHE_NAME` del SW, il PWA scarica subito la versione nuova.
- Vincoli rispettati: NON toccata "Intensità agosto-ottobre"; NON pre-compilata la Pendulum; RIR/RPE vuoti; `#globalDivaBotHost` fuori flusso.
- Prossimo step consigliato: merge FASE 3-bis su `main`, poi **FASE 4 — Statistiche** (3 moduli statistiche già presenti ma mai agganciati: `src/goals-stats.js`, `src/progress-charts.js`, `src/consistency-heatmap.js`).

## Checkpoint 18 — FASE 3-ter: Diva Bot movibile + espressioni (v147.95-robottino-mobile)
- **Richiesta Alice**: *"il robottino durante gli allenamenti è in un angolino in alto e non posso muoverlo a piacimento; vorrei che fosse movibile e facesse tutte le espressioni nuove."*
- **Causa radice drag**: il layer `.workout-mascot-layer` (fixed) avvolge esattamente l'anchor (~80px) → `-Math.max(0, layer.clientWidth - anchorWidth)` era **sempre 0**: la mascotte non poteva spostarsi a sinistra e lo snap cadeva nei 4 angoli.
- **Fix**: posizione **libera** in frazioni `state.ui.workoutMascotFree/XPct/YPct` (0..1, valide a resize/rotazione). Helper `workoutMascotFreeBounds/FreePixels/currentWorkoutMascotLeftTop/applyWorkoutMascotFree/persistWorkoutMascotFree`. Layer ancorato in alto a **destra** → x **negativo** (`left - maxX`). Drag riscritto (originLeft/originTop, clamp sul viewport, `--workout-mascot-x = left - maxX`). `nearestWorkoutMascotPosition` rimosso (dead code); `avoidWorkoutMascotOverlap` salta se posizione libera.
- **Espressioni**: `WORKOUT_MASCOT_SHOW_EXPRESSIONS` (tutte e 7: happy, celebrate, lifting, thinking, encouraging, warning, rest) + `WORKOUT_MASCOT_IDLE_EXPRESSIONS` (rotazione ambientale ogni ~26s, solo facce allegre/neutre = non invasiva). `showWorkoutMascotExpressionShow()` innescata da **doppio tocco** (<320ms) sulla mascotte o voce di menu "Mostra tutte le espressioni". Tocco singolo = nessuna azione. Tocco lungo (620ms) = menu su **ogni** dispositivo.
- **Menu**: aggiunte voci "Mostra tutte le espressioni" e "Rimetti in alto a destra" (`data-workout-mascot-expressions/reset`). Rebind-guard `layer.dataset.workoutMascotBound` (l'HTML di Allenamento si ricrea often). `render()` → `stopWorkoutMascotExpressions()` fuori dall'Allenamento.
- **CSS**: `.workout-mascot-anchor[data-side="left"]` → bubble/menu a sinistra quando la mascotte è nella metà sinistra.
- **Guardia test**: `tests/phase23-floating-workout-mascot.test.mjs` esteso (freeBounds, persistWorkoutMascotFree, originLeft, SHOW_EXPRESSIONS, show expression, data attrs, data-side=left).
- **Suite**: `node --test tests/*.test.mjs` → **237 test, 228 pass, 0 fail, 9 skipped, EXIT:0**.
- **Bump**: `node tools/bump-version.mjs v147.95-robottino-mobile` (29 file) → nuovo `CACHE_NAME` del SW.
- Vincoli rispettati: NON toccata "Intensità agosto-ottobre"; RIR/RPE vuoti.
- Prossimo step: **FASE 4 — Statistiche** (confermare scope con Alice; candidato = agganciare `src/goals-stats.js`, `src/progress-charts.js`, `src/consistency-heatmap.js`).

## Checkpoint 19 — FASE 3-ter-bis: Diva Bot contestuale + menu che si chiude (v147.96-robottina-compagnia)
- **Lamentele Alice**: (1) le espressioni partivano *tutte assieme* con un gesto → le vuole *in base a quello che scrive*, e di "compagnia" mentre è sull'app; (2) il menu (popup) non si chiudeva più.
- **Espressioni contestuali**: già veicolate da `DIVA_BOT_EVENTS` (serie→happy, PR/workout→celebrate, load_up→lifting, recovery/rir→warning, analysis→thinking, idle→rest). Niente più "show" forzato di tutte le facce.
- **Compagnia**: `WORKOUT_MASCOT_COMPANIONSHIP` + `start/stop/reactWorkoutMascotCompanionship()`. Rotazione ogni 32–58s, **solo se `idle`**, salta mentre digiti (input/textarea/select). Doppio tocco = 1 faccia + 1 saluto. Rimosse `WORKOUT_MASCOT_SHOW_EXPRESSIONS`, `WORKOUT_MASCOT_IDLE_EXPRESSIONS`, `showWorkoutMascotExpressionShow()` e il pulsante "Mostra tutte le espressioni".
- **Menu che si chiude**: `pointerdown` capture fuori dal menu (`menu.contains(event.target)` → ignora) + `Escape`.
- **Suite**: `node --test tests/*.test.mjs` → **237 test, 228 pass, 0 fail, 9 skipped, EXIT:0**.
- **Bump**: `node tools/bump-version.mjs v147.96-robottina-compagnia` (29 file).
- Vincoli rispettati: NON toccata "Intensità agosto-ottobre"; RIR/RPE vuoti.
- Prossimo step: FASE 4 — Statistiche (confermare scope con Alice).

## Checkpoint 20 — FASE 4: Sezione Statistiche (v147.98-statistiche)
- **Richiesta Alice**: rinominare "Analisi progressi" in "Statistiche" e mettere dentro due tab (Analisi progressi + Volume); mockup dentro l'app con torta per gruppo muscolare, linee per settimana e confronto volumi tra schede per gruppo muscolare.
- **Nav**: `progress` → label "Statistiche" (rail, top-tab, titleMap). Id schermata invariato.
- **`statisticsHtml()`**: tab progress/volume. Volume: `statisticsVolumeHtml()` su `VOLUME_HISTORY`, torta `drawVolumePie`, linee `drawVolumeLines`, confronto `volumeComparisonHtml(blocks)`.
- **Stato**: `state.ui.statisticsTab`, `state.ui.volumeSheet`. CSS dedicato. `drawCharts()` ridisegna i grafici.
- **Guardia**: `tests/phase30-statistiche-volume.test.mjs`. Suite **238 test, 229 pass, 0 fail, 9 skip, EXIT:0**.
- **Bump**: `v147.98-statistiche` (29 file).
- **Nota**: è un MOCKUP navigabile ma con dati reali (`VOLUME_HISTORY`), pronto a evolvere su richiesta di Alice.

## Checkpoint 21 — FASE 4-bis: Torta con freccette + settimane di un solo gruppo (v147.99-torta-frecce)
- **Richiesta Alice**: (1) nel grafico a torta aggiungere la legenda con i gruppi muscolari, "una freccetta su ogni colore con scritto il nome del gruppo"; (2) renderlo più carino con animazioni; (3) il grafico per settimane di **un solo gruppo alla volta**.
- **Anteprima isolata**: `design-preview/statistiche-mockup.html` (file a sé, non nel bundle; `design-preview/` resta non tracciato). Alice ha chiesto di vederla e poi di pubblicare direttamente.
- **App (`src/app-main.js`)**:
  - `drawVolumePie()` con **callout** (`edge()`), label `` `${muscle} ${%}` ``, raggio `- 52` per lo spazio attorno.
  - `animateVolumePie()` (0→1 in ~650ms, `prefers-reduced-motion`, `maxFrames` anti-loop, fallback senza rAF) + `volumeHexAlpha()`.
  - `drawVolumeLines()` → **una sola linea** (gruppo scelto), area sfumata, punti, nome in alto.
  - `#volumeGroupSelect` + `state.ui.volumeGroup` (`clampVolumeGroup`, `currentVolumeLineRows`, `currentVolumeGroupRow`); cambio scheda → `volumeGroup = 0`.
  - `drawCharts(animate)` → `drawVolumeCharts(animate !== false)`; render completo anima, resize no.
- **Regressioni dalle animazioni (trovate e corrette)**: `cancelAnimationFrame` assente in alcuni harness VM → guard `typeof`; `drawCharts()` letterale atteso da una guardia → animazione di default; `createLinearGradient` non supportato nei canvas finti → fallback piatto.
- **CSS**: `.volume-chart-card` hover, `.mini` selettore.
- **Guardia**: `tests/phase30-statistiche-volume.test.mjs` esteso.
- **Suite**: **238 test, 229 pass, 0 fail, 9 skipped, EXIT:0**.
- **Bump**: `node tools/bump-version.mjs v147.99-torta-frecce` (29 file).
- **Prossimo step**: feedback di Alice sull'app pubblicata; poi (in coda) Coach AI su reps/note/RIR/RPE.

## Checkpoint 22 — FASE 4-ter: nomi schede, confronto selezionabile e fix "torna a bozza" (v148.00-nomi-schede-confronto-stato)
- **Richiesta Alice**: (1) le freccette della torta non si vedono → si possono togliere; (2) la scheda "Intensità ottobre-dicembre" non compare e quella che compare si chiama solo "Intensità" → **nomi completi**; (3) il tastino "tutte le schede" non funziona → renderlo una **selezione multipla** (confronto tra 2/3/n schede a piacere); (4) di default il confronto deve mostrare la **scheda attiva** ("Intensità Agosto-Ottobre"); (5) BUG: mette "Attivo"/"Archiviata" sulle schede ma **tornano tutte a "bozza"**.
- **Nomi/fasi**: `VOLUME_HISTORY` **calcolato** da `PROGRAM_LIBRARY` (`volumeHistoryFromProgramLibrary()`), non più tabella a mano (che aveva "B program 3" fantasma e non aveva "Intensità ottobre-dicembre"). Nomi con `volumeSheetLabel()` (completi; rimossa `shortVolumeTitle`).
- **Torta**: `drawVolumePie()` senza callout (`edge()` eliminato), raggio ripristinato; legenda sotto.
- **Confronto**: chip multi-selezione (`volumeCompareChipHtml`, `data-volume-compare`, `state.ui.volumeCompare`), griglia `--cols`.
- **Default attiva**: `activeVolumeBlockIndex()` ← fase di `explicitActiveTrainingProgram()`; senza scelta salvata → `[activeIndex]`.
- **BUG "bozza" (radice provata con harness VM)**: i re-seed forzati in `loadState()` (Aug-Ott e Ott-Dic) sostituivano **tutto** il programma con la copia workbook (`status:"available"` → label "Bozza"). Repro: con i flag `meta.intensitaNuovoBuild`/`intensitaOdBuild` assenti, dopo `loadState()` le status tornavano `available`. Fix: aggiorno dal workbook SOLO fase mancante + schede + timestamp; status/active/folder/name restano dell'utente. Repro post-fix: status preservati.
- **Guardia**: `tests/phase30-statistiche-volume.test.mjs` esteso (`activeVolumeBlockIndex`, default attiva).
- **Suite**: **238 test, 229 pass, 0 fail, 9 skipped, EXIT:0**.
- **Bump**: `node tools/bump-version.mjs v148.00-nomi-schede-confronto-stato` (29 file).
- **Prossimo step**: feedback di Alice; poi (in coda) Coach AI su reps/note/RIR/RPE.

## Checkpoint 23 — Classificazione vera, esercizi nelle statistiche, robottina viva (v148.01-classifica-robottina)
- **Richieste Alice**: (1) "Da classificare" sotto gli esercizi: sostituirla col gruppo effettivo dentro l'esercizio non prende le modifiche; (2) nelle statistiche scheda, cliccando un gruppo muscolare devono comparire tutti gli esercizi da cui nasce quel volume (colonna a lato sx); (3) la robottina non si lascia più spostare e non si anima più.
- **FIX 1 (radice)**: "Da classificare" era un segnaposto intrappolato in `muscles/primaryMuscles` del record Master Library: correggere la Categoria lasciava il segnaposto come primario → card Libreria, schede e statistiche continuavano a mostrare "Da classificare". Ora `master-exercise-library.js` (`isPlaceholderCategory`, riparo bidirezionale in `normalizeRecord`/`normalizeMuscles`) e `technicalExerciseProfile` (`technicalRealMuscleList`, priorità espliciti → categoria coach → bio → evidenze) trattano i segnaposto come vuoti. In più: classificare un esercizio dalla Scheda tecnica (`exercise-details`) aggiorna anche il record Master Library (con `manualOverrides.confirmedByCoach`).
- **FIX 2**: `coachProgramStatisticsModalHtml` ha la colonna `.coach-statistics-exercises` a sinistra: tocchi un gruppo → compaiono TUTTI i suoi esercizi (nome, scheda di appartenenza, serie della settimana), griglia a 3 colonne (`with-exercises`, single column ≤800px). Con "Tutti" mostra l'invito al tocco.
- **FIX 3**: (a) `effectiveAnimationMode()`/`applyExperiencePreferences()` ora seguono la scelta DENTRO l'app (default "Complete") — `prefers-reduced-motion` del telefono non spenge più Diva Bot alle spalle di Alice; CSS media block limitato a `body:not([data-animation-mode="full"])`. (b) Drag su due strade: delega document + binding diretto sul bottone (`wmDragDirectBound`), avvio unico `startWorkoutMascotDrag` con `setPointerCapture`, guard anti-snap-back a drag in corso.
- **Guardia**: `tests/v14801-classificazione-robottina.test.mjs`. Suite: **239 test, 230 pass, 0 fail, 9 skipped, EXIT:0**.
- **Bump**: `node tools/bump-version.mjs v148.01-classifica-robottina` (29 file) → nuovo `CACHE_NAME` del SW.
- Prossimi step: feedback di Alice; in coda Coach AI su reps/note/RIR/RPE.
- **Follow-up Alice (stesso giorno)**: *"Riconosci i muscoli anche per i custom con nomi creativi, così nessuno resta orfano da sistemare a mano."*
  - `inferMusclesFromLibrary()`: il gruppo dei custom senza KB/evidenze lo votano i record GIÀ classificati della libreria (parole condivise col nome, peso = lunghezza del token; anche match parziale ≥5 char e alias). Stopword di grammatica E di attrezzatura (macchina, bilanciere, manubri, cavo, …) non votano.
  - **Trappola vera trovata dal test VM**: "di Alice" — il nome della proprietaria compariva in ogni custom e contaminava i voti (una "Macchina fantastica di Alice" ereditava il gruppo di "Topo Forte di Alice"). Fix: l'ultimo token dopo "di/del/della" non vota mai + "alice" in stopword.
  - Ultima spiaggia onesta: zero segnali → **"Full body"** (categoria reale, correttabile a mano in un tocco) — nessun esercizio resta più con un segnaposto.
  - Fallback primari consolidato: `primaryMuscles` vuoti → prendono la categoria effettiva (fine del "Muscolo da definire" con categoria vera a fianco).
  - Test VM esteso (harness phase4): auto-riparo stacchi → femorali; ereditarietà "Topo Forte di Alice" → Quadricipiti; "Macchina fantastica di Alice" → Full body (mai segnaposto). Suite: **239 test, 230 pass, 0 fail, 9 skipped, EXIT:0**.

## Checkpoint 24 — Rilascio v148.01 su main (push autorizzato da Alice, completato ~10:21)
- **Contesto**: il sandbox era stato riciclato senza credenziali GitHub — primo tentativo di push fallito (`could not read Username`). Alice ha fornito un PAT (usato SOLO per il push via URL one-shot, mai salvato su file né in configurazione; da revocare dopo l'uso).
- **Push**: `main` → GitHub (commits `440330a` + `00bd0b0` + checkpoint): classifica vera, esercizi nelle statistiche, robottina animata e trascinabile, inferenza muscoli per custom.
- **Backup di transito**: `coaching-app-v14801.bundle` (storia completa, verificato) consegnato ad Alice e caricato in AI Drive finché il push era bloccato.
- **Deploy**: GitHub Pages serve la v148.01; il cache-bust (`CACHE_NAME` nuovo) fa scaricare subito la versione nuova alla PWA sul telefono.
- **Da verificare sul dispositivo**: stacchi riconosciuti "femorali" senza intervento; colonna esercizi in Statistiche scheda; robottina animata e spostabile.

## Checkpoint 25 — Workout: prescrizioni oneste + fine del re-seed demolitore (v148.02-workout-prescrizioni-oneste)
- **Richiesta Alice**: "nel workout escono serie/ripetizioni/note che non c'entrano con la scheda (2x6 invece di 3x8), note a caso; capita su telefono; come aggiorno l'APK?".
- **Diagnosi (prova dai dati)**: (1) il workout risolve la prescrizione con `exercisePrescriptionForTrainingWeek` → le `progression.weeks` dell'Excel VINCONO sulla prescrizione base che Alice controlla nell'editor (seed IOD: ogni esercizio porta le 8 settimane, es. Pendulum sett.1 "1×test 10rm", sett.3 "2×8-x", sett.4 "2×8"); la settimana è calcolata in automatico (`weekFromLatestWorkout`) quindi un'aspettativa sfasata = valori che sembrano a casaccio. (2) Le note del workout non applicavano la priorità del v147.88 (settimana → note Excel → nota esercizio): pescavano `exercise.note` = DESCRIZIONE DEL METODO ("MICRO-CARICHI: ...", ecc.). (3) I blocchi re-seed AO/IOD in `loadState()` sostituivano le schede col workbook a ogni cambio build (`sheets: replacement.sheets`), cancellando le correzioni della coach — il "prima funzionava, ora no".
- **Fix**: (1) re-seed NON demolitore: il workbook entra solo se il programma non esiste in locale; i dati della coach non vengono MAI più sovrascritti in automatico (entrambi i blocchi AO e IOD). (2) `exercisePrescriptionForTrainingWeek` ora ritorna anche `note` con la STESSA priorità della scheda. (3) Trasparenza nel workout: badge `sett. N · dal metodo` (badge rosa) sull'header di ogni esercizio quando il valore viene dalla progressione settimanale, e badge `scheda base: S×R` (grigio) nel pannello aperto quando il valore della settimana diverge dalla base — Alice vede SEMPRE entrambi i numeri e sa perché. CSS dedicato in `coach-studio-inline.css`.
- **Guardia**: `tests/v14801-classificazione-robottina.test.mjs` esteso (niente `sheets: replacement.sheets`, priorità note, badge settimana/base). Suite: **239 test, 230 pass, 0 fail, 9 skipped, EXIT:0**.
- **Bump**: `node tools/bump-version.mjs v148.02-workout-prescrizioni-oneste` (30 file).
- **APK**: TWA = guscio che carica il sito live: nessun aggiornamento da installare; il SW con CACHE_NAME nuovo rinnova il contenuto alla riapertura dell'app.

## Checkpoint 26 — Verifica estesa a tutte le settimane + fallback fuori metodo (v148.03-parita-settimane)
- **Richiesta Alice**: "Estendi la verifica a tutte le settimane del metodo, non solo la sett. 6".
- **Verifica VM su TUTTE le 8 schede reali dei due metodi (AO A-D, IOD A-D) × settimane 1-8**: **496 confronti (62 esercizi × 8 settimane), 0 scontri** tra workout e scheda su serie, ripetizioni e note. Divergenze dalla base solo dove il metodo cambia i numeri (picchi sett. 4 test 10rm/12rm e sett. 8 scarico: 4-8 esercizi per scheda — ora dichiarati dal badge).
- **Scoperta dalla sonda sett. 9 (fuori metodo)**: dopo `consolidateLegacyWeeklyProgram` gli esercizi non hanno più `sets`/`reps` al top-level (vanno in `prescription`): il fallback `return exercise` (anche pre-esistente) restituiva campi display vuoti → workout "--" vs scheda "3×12-8". Fix: il fallback mappa la prescrizione base sui campi visualizzati (sets/reps/rest/tempo) e applica la priorità note Excel → nota esercizio. Sonda 9: ok su 8/8 schede.
- **Guardia**: regex del fallback estesa nel test v14801. Suite: **239 test, 230 pass, 0 fail, 9 skipped, EXIT:0**.
- **Bump**: `node tools/bump-version.mjs v148.03-parita-settimane` (30 file).

## Checkpoint 27 — Torta a fuoco sul muscolo + restyling (v148.04-torta-focus-muscoli)
- **Richiesta Alice**: "quando clicco sul singolo muscolo sulla dx si aggiornasse anche la torta dando spazio solo al volume di quel singolo muscolo" + "sta torta si può fare un po' più decente".
- **Fuoco sulla fetta**: il selettore "Gruppo muscolare" dell'Andamento settimanale ora pilota ANCHE la torta: fetta del muscolo scelto in evidenza (si stacca dal centro con bagliore), tutte le altre attenuate, foro centrale con nome muscolo, serie e "% del totale". Nuova opzione "Tutti i gruppi" (value -1, nuovo default) → ripartizione completa + linea del TOTALE settimanale sul grafico linee (`volumeWeeklyTotals`). Cambiando scheda si torna a "Tutti i gruppi".
- **Legenda cliccabile**: le voci sotto la torta sono bottoni (`data-volume-muscle`, stile chip, stato attivo col colore del gruppo) che impostano lo stesso stato del selettore; secondo tap sul muscolo già a fuoco = torna a tutti.
- **Restyling torta**: niente più bordo nero da clipart — sfumature radiali per fetta (`createRadialGradient` con fallback), fesa angolare tra le fette, bagliore sulla fetta a fuoco, foro centrale con anello sottile, tipografia del centro ripensata (muscle 12px adattiva con measureText, serie 22px, quota %). Animazione di rivelazione invariata.
- **Guardie**: `tests/phase30-statistiche-volume.test.mjs` — reset "Tutti i gruppi", opzione -1, `volumeFocusIndex`, `volumeWeeklyTotals`, legenda `data-volume-muscle`, "% del totale", "Totale scheda", CSS `.volume-legend-item.active`.

## Checkpoint 28 — Workout stantio auto-chiuso (v148.05-workout-stantio-autochiuso)
- **Segnalazione Alice**: "ogni volta che apro l'app da telefono e clicco workout si apre un workout in corso vecchio che non c'entra un cavolo; devo sempre fare Termina e poi Inizia con quello nuovo/giusto" + "serie, ripetizioni e note a casaccio, non capisco da dove le prende".
- **Causa unica trovata**: il workout in corso viene salvato in `training.activeWorkout` e resuscitato da DUE punti (`restoreActiveWorkoutRescue` al boot con `WORKOUT_ACTIVE_RESCUE_KEY`, e `mergeCloudAndLocalState` v14745 che dà la vittoria al locale) — ma NESSUNO controllava la data: un workout aperto giorni prima (con dentro i valori consolidati VECCHI, pre-v148.02/03) riempiva il tab Workout con serie/rip/note congelate e sbagliate. Gli screenshot mostrano Intensificazione con note "Dischi & riscaldamento" dal vecchio snapshot.
- **Fix v148.05**: `activeWorkoutIsStale()` (status active/paused + ultimo aggiornamento NON di oggi → stantio; senza data affidabile non tocca, ripresa come prima) + `closeStaleActiveWorkout()` (azzera activeWorkout e ripulisce la rescue key) chiamata nei TRE punti di resurrezione: dentro `restoreActiveWorkoutRescue` (non ripristina più i vecchi), dopo il merge cloud (`closeStaleActiveWorkout(merged)`), e al boot dopo il restore dello stato (`closeStaleActiveWorkout(state)` + ripersistita). Risultato: il tab Workout parte sempre dalla giornata di oggi; un workout aperto oggi si riprende come prima.
- **Guardie**: `tests/v14805-workout-stantio.test.mjs` (riconoscimento, chiusura, i tre punti).

## Checkpoint 29 — Intestazione Workout sulla fase efficace (v148.06-fase-efficace-intestazione)
- **Segnalazione Alice**: "dice Intensificazione e sotto Intensità agosto ottobre, che cazzo succede? Solo su telefono" (screenshot: sottotitolo "Intensificazione" + card OGGI/FASE/SETTIMANA/SCHEDA corretta con "Intensità Agosto-Ottobre", sett. 7, scheda C, modalità Manuale).
- **Causa**: il sottotitolo dell'intestazione (titleMap.render, riga ~7353) leggeva `state.profile.phase` — fossile mai più scritto da nessuna parte (default di stato "Intensificazione") — mentre la card e `currentTrainingContext()` derivano la fase dal PROGRAMMA ATTIVO (o dalla scelta manuale). Telefono = dove il fossile si vede, perché i dati aggiornati arrivano dal cloud ma il profilo locale resta vecchio.
- **Fix**: estratto `effectiveTrainingPhase()` (programma attivo vince; in manuale manualPhase prima) usato SIA da `currentTrainingContext()` (niente più logica duplicata) SIA dal sottotitolo del Workout: intestazione e card dicono sempre la stessa cosa.
- **Guardie**: `tests/v14806-fase-efficace.test.mjs`.

## Checkpoint 30 — Campo fossile profile.phase rimosso del tutto (v148.07-fossile-fase-rimosso)
- **Richiesta Alice**: "Cerca ogni altro punto dove resta profile.phase e togli del tutto il campo fossile".
- **Censimento completo**: `profile.phase` sopravviveva in DUE soli punti di codice — default di stato (`phase: "Intensificazione"`, riga ~1110) e fallback della migrazione di manualPhase (`target.profile?.phase`, riga ~3044). Nessuna scrittura da nessuno (era il motivo del congelamento), nessun uso in test/HTML/CSS oltre i commenti. `phaseStart`/`phaseLength` sono VIVI (derivazione settimane: righe ~6317-6320, ~7622) → non toccati.
- **Estirpo**: default senza `phase`; fallback della migrazione senza il termine fossile; `migrateStateSchema` ora fa `delete migrated.profile.phase` su OGNI stato caricato (locale, cloud, backup) → il campo sparisce dai dati salvati al primo avvio e non torna più.
- **Guardie**: `tests/v14807-fossile-fase-rimosso.test.mjs` (nessuna lettura residua, default pulito, migrazione attiva, `effectiveTrainingPhase` unica fonte).

## Checkpoint 31 — Sterro totale del fossile per QUALSIASI schemaVersion (v148.08-fossile-fuori-da-ogni-stato)
- **Verifica live in VM (richiesta Alice: "controlla da telefono")**: simulato lo stato del telefono (profilo vecchio col fossile + programma attivo "Intensità Agosto-Ottobre"): modalità AUTOMATICA → intestazione e card danno entrambe "Intensità Agosto-Ottobre" con sessione e settimana giuste; MANUALE → "Intensificazione" scelta da Alice rispettata (card allineata); ritorno in automatico → torna la fase del programma attivo. Tutto ok.
- **Scappatoia trovata dalla verifica live**: il delete del fossile era dentro `migrateV4ToV5` — mai eseguito per stati con schemaVersion ≥ 5 (quasi tutti). Spostato nel corpo SEMPRE eseguito di `runSchemaMigrations` (prima di `hydrateStateModel`): il fossile ora esce da ogni stato, a prescindere dalla versione di partenza. La verifica live ora conferma `fossileRimossoAlCaricamento: true`.
- **Guardia estesa**: `tests/v14807-fossile-fase-rimosso.test.mjs` esige il delete accanto a `hydrateStateModel` (non più in una migrazione di versione).

## Checkpoint 32 — Giro Automatica→Manuale→Automatica reso AUTOMATICO (v148.09-giro-automatico)
- **Richiesta Alice**: "Rendi automatico il giro Automatica→Manuale→Automatica che hai provato sulla VM telefono".
- **Comportamento nuovo**: la modalità manuale è un OVERRIDE DI GIORNO. Al passaggio in manuale l'app annota `training.manualModeDate` (= data workout corrente); al boot (dopo `state.training.date = todayInput()`) e in cima a `currentTrainingContext()` il normalizzatore `normalizeManualContextForDate()` scatta se la data è cambiata: torna `contextMode: "auto"`, azzera manualPhase/manualSessionCode/manualWeek/manualModeDate → la fase riparte dal programma attivo DA SOLA. La scelta manuale di OGGI resta valida tutto il giorno.
- **Verifica VIVA in VM** (`tests/v14809-giro-automatico.test.mjs`): stato-telefono con manuale di IERI + programma attivo → dopo l'avanzamento data il giro avviene da solo (contextMode auto, fase "Intensità Agosto-Ottobre", manuale ripulito, sessione+settimana giuste) e il manuale di OGGI resta. Suite: 243 test, 234 pass, 0 fail, 9 skipped.

## Checkpoint 33 — Il workbook ripara il CONTENUTO dei seed su ogni dispositivo (v148.10-riparazione-contenuto-workbook)
- **Segnalazione Alice**: "continuano a uscire ripetizioni e serie a casaccio su mobile NONOSTANTE la scheda giusta" (l'intestazione v148.06 ora è corretta).
- **Causa reale trovata**: il telefono custodiva una COPIA VECCHIA del programma (id già presente): il re-seed v148.02 la saltava del tutto ("seed entra SOLO se non esiste") e i cancelli a stamp fissa (INTENSITA_NUOVO_BUILD/INTENSITA_OD_BUILD) non si riaprivano mai → scheda/fase giuste, ma schede+esercizi+progressioni estratti a LUGLIO. Il PC non mostrava il problema perché la sua copia era nata dopo le correzioni.
- **Fix**: helper `repairSeededProgramContent(programs, seeded, stamp)` — a ogni cambio build il seed RIPARA il contenuto (schede+esercizi+progressioni) dei programmi semi-nati ANCHE se esistono già, preservando i campi di Alice (status, active, cartella, nome, createdAt); timestamp avanzi così il merge cloud PROPAGA la riparazione ad altri dispositivi invece di far vincere le copie vecchie. Cancelli riarmati con stamp "2026-10-09-riparazione-contenuto-workbook" (partono una volta per dispositivo).
- **Verifica viva in VM** (`tests/v14810-riparazione-contenuto-seed.test.mjs`): copia telefono con Hip_Thrust "4 serie × 8+3+2" + stesso id del seed → riparata: sets/reps tornano al workbook, i numeri di luglio spariscono, status/attivo/nome/createdAt restano, stamp avanza. Suite: 244 test, 235 pass, 0 fail, 9 skipped.
- **Nota**: push rimandato — token revocato da Alice (giusto così): serve un PAT fresco per pubblicare.

## Checkpoint 34 — AVVIO VERO: riparazione per fase + numeri sull'onda (v148.11-avvio-vero)
- **Indizio decisivo di Alice**: "apro l'app → rip di luglio (12+4+2) → dopo 'Annulla workout' e ~3 minuti arriva 'Arrivato nuovo allenamento' → esce quello giusto". Cioè: il CLOUD ha i dati BUONI, ma il telefono disegna subito la COPIA LOCALE stantia (programma attivo semi-nato con patina diversa dal seed → la riparazione per id non lo beccava) e solo la sync dopo minuti la sostituisce.
- **Fix 1 — riparazione per FASE**: `repairSeededProgramContent` ora ripara anche le copie con phase identica al seed e `source !== "custom"` (nate dal seed), mantenendo status/active/cartella/nome/creazione; i custom della coach NON si toccano. Il primo render del telefono è quindi già corretto, senza attendere il cloud (che arriva e conferma gli stessi dati).
- **Fix 2 — numeri sul grafico a onde** (richiesta Alice): valore delle serie sopra ogni punto del grafico "Andamento settimanale" (gruppo scelto o totale in "Tutti i gruppi"); etichette S1..Sn già presenti sull'asse.
- **Fix 3 — pie su mobile**: la "torta mancante" era il canvas vuoto del card prima dei dati corretti; con l'avvio vero la ripartizione si popola dal programma riparato (prepCanvas min 300px verificata).
- **Nota SW**: il doppio avvio resta necessario quando il service worker ha ancora la vecchia cache: il bump v148.11 rinnova CACHE_NAME; dopo l'aggiornamento chiudere e riaprire DUE volte la prima volta.
- **Verifica viva** (`tests/v14811-avvio-vero.test.mjs`): copia-telefono (id diverso, stessa fase, imported, 12+4+2, attiva) → riparata ai numeri del workbook, attivo/creazione presi, custom intatto. Suite: 245 test, 236 pass, 0 fail, 9 skipped.


## Checkpoint 35 — Il workout in corso non si perde più in standby (v148.12-workout-in-corso-durabile)
- **Segnalazione Alice**: "quando inizio un workout, metto il telefono in standby, riapro l'app dopo qualche minuto e il workout che stavo facendo è sparito: mi tocca riscrivere serie e note da capo".
- **Diagnosi (riprodotta in VM, con i numeri)**: (1) lo stato serializzato è **~7,0 MB** (`JSON.stringify(state)`: 5 programmi, 36 sedute) mentre il limite di localStorage è **~5 MB per origine** → sul telefono la scrittura della copia locale fallisce con `QuotaExceededError` e, con il cloud attivo, l'errore veniva ingoiato in silenzio (`persistStateToLocalStorage` → `if (cloudIsSource) return false`). (2) In allenamento l'app scrive **solo in locale** (`saveState({cloud:false})`, voluto): il workout in corso esisteva quindi solo in RAM più una rescue key da ~600 byte. (3) Una scheda scartata da Android in standby = RAM persa → il workout non c'era più né in locale né sul cloud. In più, un cloud "più nuovo" riscriveva serie/note sulle stesse chiavi (`draftKey` = `data|scheda|esercizio`).
- **Fix**: (1) copia durabile del workout in corso in **IndexedDB** (DB `barbell-diva-workout-rescue` → v2, store `activeWorkout`, record ~1 KB) scritta ad ogni modifica e su visibilitychange/pagehide/freeze, letta al boot se la copia locale manca (`restoreActiveWorkoutDurable`); (2) `persistActiveWorkoutRescue` non cancella più la rete di sicurezza se l'istantanea **non porta affatto** il campo `activeWorkout` (solo la chiusura esplicita); (3) ripristino unificato in `applyActiveWorkoutSnapshot` (workout + serie + note + RIR + timer), condiviso da localStorage e IndexedDB; (4) `mergeCloudAndLocalState`: con un workout aperto le chiavi della seduta (`draft`/`setDone`/`noteDraft`/`actualRir`) restano quelle del dispositivo; (5) nel percorso quota si liberano anche le copie `premerge` (duplicati giganti dello stesso stato).
- **Verifica**: `tests/v14812-workout-in-corso-durabile.test.mjs` — ROSSO sul codice precedente (`ReferenceError: readActiveWorkoutDurable is not defined`) e VERDE dopo: con localStorage che rifiuta TUTTO (QuotaExceededError) il workout torna con serie, serie confermate e note, e il tab Workout riapre il workout in corso; un cloud più nuovo non riscrive serie/note di un workout aperto; un'istantanea parziale non cancella la rescue key. Bump: `node tools/bump-version.mjs v148.12-workout-in-corso-durabile` (37 file).
- **Suite**: 246 test, **235 pass, 2 fail PRE-ESISTENTI** (rossi anche su HEAD pulito, senza questa modifica: `v14810-riparazione-contenuto-seed` pinna lo stamp `...v14811` mentre il codice espone `INTENSITA_OD_BUILD ...v14810`; `v14789-iod-progressioni-ripristinate` fallisce al boot) e 9 skipped.
- **Non pushato**: come da patto si aspetta il "sì" esplicito di Alice (e la sua decisione sui due rossi pre-esistenti).

## Checkpoint 36 — Stato leggero: sotto la quota di localStorage (v148.13-stato-leggero)
- **Richiesta Alice**: "Partiamo dall'alleggerire lo stato da 7 MB: così il salvataggio locale non finisce più in quota piena".
- **Misure sulla SUA app (VM, prima della modifica)**: totale **7.046.651 byte (6,72 MB)** → `programs` 6.218.282 (88%), `masterExerciseLibrary` 743.734 (catalogo DERIVATO), `training` 77.862, sedute 36 in 62.886. Nei programmi: `archivedSheets` fino al **64%** del singolo programma (es. "B program 1": 566 KB di cui 361 KB archiviate) — moltissime copie IDENTICHE della stessa scheda.
- **Fix (tre mosse, zero perdite)**: (1) **potatura delle schede archiviate duplicate** (`compactArchivedSheets`/`compactStateForStorage`): si tolgono solo le copie esatte (firma = nome esercizi + settimane di prescrizione); fra copie identiche resta la più recente, l'ordine a schermo non cambia; applicata al caricamento (`loadState`) e nel mergine cloud, MAI ad ogni salvataggio. (2) **catalogo esercizi derivato fuori dallo snapshot locale**: in `localStorageSnapshotFor` restano solo i record di Alice (custom/program-editor/coach), il catalogo di sistema si ricostruisce al boot da `hydrateStateModel` → `bootstrapStore` (già attivo). (3) **copia locale primaria in IndexedDB** (DB `barbell-diva-workout-rescue` → v3, store `state`): `persistLocalStateDurable` scrive a ogni salvataggio e `hydrateFromLocalDurableSnapshot` idrata al boot (prima della cloud-cache) quando il localStorage è fermo per quota.
- **Verifica**: `tests/v14813-stato-leggero.test.mjs` — ROSSO prima della patch, poi VERDE: 5 schede archiviate → 3 (2 copie esatte tolte, la più recente conservata, scheda viva intatta); snapshot locale con soli record custom; copia durabile scritta/riletta con `QuotaExceededError` su ogni scrittura locale e idratazione dal disco al boot.
- **Suite**: vedi riga "SUITE COMPLETA" nel commit; i 2 rossi noti (`v14810-riparazione-contenuto-seed`, `v14789-iod-progressioni-ripristinate`) restano PRE-ESISTENTI.
- **Nota**: `quotaErrors`/la simulazione di quota piena è nel test; la potatura non tocca né schede vive né versioni diverse, quindi nessun contenuto di Alice viene eliminato.

- **Allineamento guardie (v148.13-b)**: la corsa del boot resta **identica** (contratto di `v14759-primo-paint-fresco`, regex invariata): l'idratazione dal disco locale è la PRIMA riga di `hydrateFromCloudSnapshotCache`, quindi dentro il tetto di 400 ms. Guardia di versione DB di `v14812` aggiornata a `[23]` e guardia di quota del nuovo test resa esplicita (dimostra il `QuotaExceededError`, poi spegne la quota per le parti pure).


## Checkpoint 37 — Manutenzione: suite verde, due guardie rosse guarite (v148.14-manutenzione-suite-verde)
- **Richiesta Alice**: "sistema i 2 test rossi (v14810-riparazione-contenuto-seed e v14789-iod-progressioni-ripristinate)".
- **Diagnosi (una sola causa per due rossi)**: NON erano regressioni. Il tool di release `tools/bump-version.mjs` sostituisce il token di versione (`v14812` -> `v14813`) in tutti i file, **test inclusi** (`tools/bump-version.mjs` raccoglie `tests/*.mjs`): al bump v148.11 lo **stamp di riparazione contenuto** dentro i test (`...-riparazione-contenuto-workbook-v14810`) è stato riscritto in `...-v14811` (poi `-v14812`, `-v14813`) mentre in `src/app-main.js` — che non è fra i target del tool — restava `-v14810`. Le due guardie confrontavano il proprio letterale (derivato) con il codice (fermo): rosse da sole, senza che nulla fosse rotto. Verificato su albero pulito (HEAD prima delle v148.12/13): già rosse.
- **Fix**: lo stamp di riparazione **non porta più un token di versione** — `INTENSITA_NUOVO_BUILD`/`INTENSITA_OD_BUILD` da `"2026-10-09-riparazione-contenuto-workbook-v14810"` a **`"2026-10-09-riparazione-contenuto-workbook"`**, con commento che spiega il perché. Effetto collaterale voluto: cambiando lo stamp la riparazione contenuto si ri-esegue **una volta per dispositivo** (è idempotente: dal workbook si aggiornano solo schede/esercizi/progressioni, i campi di Alice restano).
- **Guardiano anti-deriva** (nuovo, in entrambi i test): `assert.doesNotMatch(mainJs|appMain, /riparazione-contenuto-workbook-v\d+/)` — se qualcuno rimette un token di versione nello stamp, il test lo dice subito invece di derivare in silenzio.
- **Suite**: 247 test, **238 pass, 0 fail, 9 skipped** — verde, nessun rosso residuo.
- **Nota per il futuro**: uno stamp "una volta per dispositivo" non deve contenere nulla che il tool di release possa scambiare per una versione. Stessa cautela per qualunque costante che cambi solo quando cambia il CONTRATTO, non ad ogni release.


## Checkpoint 38 — FASE 1: le sedute arrivano al cloud anche con la quota piena (v148.15-sedute-sync-affidabile)
- **Segnalazione Alice**: "sul telefono ho salvate le sedute C e D (7-10 ottobre), sul PC non escono, anche se la sincronizzazione dice attiva. Queste due sedute sono morte."
- **Causa (sonda in VM, riprodotta)**: `reliableDeviceId()` persisteva il proprio id con `localStorage.setItem(...)`. Con lo stato sopra i ~5 MB di quota QUELLA scrittura lancia `QuotaExceededError` — e da `reliableDeviceId()` passano accodamento (`queueReliableWorkoutSession`), flush (`flushReliableSync`) e listener realtime (`startReliableSessionsRealtime`). Risultato: la coda cloud non si armava MAI, in silenzio, e la sync si mostrava attiva perché i contatori restavano a zero. Sonda: `reliableDeviceId()` -> `ERRORE: QuotaExceededError`, `armDiretto: false`, `enqueued: []`.
- **Secondo punto di rottura (chiuso)**: la coda veniva armata solo dopo una scrittura locale VERIFICATA (`if (verified && session.status === "completed")`) e la coda persistente vive lei stessa in localStorage — pieno, quindi incapace di scrivere le operazioni. Ora: `armSessionCloudQueue()` arma la coda a prescindere dall'esito della copia locale (la copia durabile in IndexedDB c'è comunque) e `pendingSessionOperations()` fa l'UNIONE fra coda e sedute di stato non ancora sincronizzate, così il lavoro da fare non dipende dal byte su cui è caduto il salvataggio.
- **Fix**: id dispositivo in MEMORIA per la sessione (`reliableDeviceIdCache`, wrapper + `reliableDeviceIdUncached`) con persistenza best-effort (`safeDeviceIdPersist`); coda armata anche su quota piena; recupero dal registro durabile che arma la coda; flush sull'unione.
- **Guardia**: `tests/v14815-sedute-sync-affidabile.test.mjs` — quota piena reale (`QuotaExceededError`), copia locale che fallisce, e ciononostante la seduta entra in coda; le sedute già sincronizzate non rientrano (nessun ciclo); le sedute non completate non vanno al cloud.
- **Suite**: 248 test, 239 pass, 0 fail, 9 skipped.
- **Nota**: le sedute C e D già salvate sul telefono partiranno da sole al primo avvio con questa build (il recupero dal registro durabile arma la coda).


## Checkpoint 39 — FASE 2: fase e settimana vere in AUTOMATICO (v148.16-fase-e-settimana-vere)
- **Segnalazione Alice**: "perché devo mettere sempre il manuale? In automatico non mi dà mai la seduta giusta: o 'Intensificazione' o 'B program 1' a caso, anche se il programma è giusto; e mi segna settimana 8 invece della 7".
- **Causa (due punti, entrambi in automatico)**: (1) `effectiveTrainingPhase()` ripiegava su `state.training.phaseFilter` quando nessun programma è marcato `status:"active"` — e `phaseFilter` è scritto SOLO dal selettore MANUALE (`if (field === "phase") state.training.phaseFilter = input.value`): quindi in automatico l'app mostrava l'ULTIMA scelta a mano, non il programma di casa. Dopo la storia dei "torna a bozza" (v148.00) non c'è quasi mai un programma marcato attivo → sintomo garantito. (2) `currentTrainingContext()` risolveva le schede solo da `explicitActiveTrainingProgram()`: senza programma attivo `programSheets` restava VUOTO e la settimana cadeva su `sessionsForPhase(phase)` con la fase sbagliata → la "settimana 8 invece di 7".
- **Fix**: in automatico la fase si risolve come `activeTrainingProgram()` (programma non archiviato aggiornato più di recente) in ENTRAMBI i punti, eliminando il ripiego sul fossile `phaseFilter`; in manuale la scelta di Alice resta sovrana (invariata).
- **Guardia**: `tests/v14816-fase-e-settimana-vere.test.mjs` — con `phaseFilter` fossile su "B program 1" e nessun programma attivo, la fase efficace e il contesto danno "Intensità Agosto-Ottobre" con scheda, esercizi e settimana sensata; un programma marcato attivo vince sulla recenza; in manuale vince la scelta di Alice.
- **Suite**: 249 test, 236 pass, 4 fail, 9 skipped.


## Checkpoint 39-b — v148.17: la correzione della fase basta da sola (tre test l'hanno insegnato)
- **Cosa è successo**: la v148.16 correggeva la fase automatica in DUE punti, e il secondo (allargare il bacino delle schede di `currentTrainingContext()` dal programma esplicitamente attivo al programma più recente) ha rotto l'avanzamento delle schede: `dashboard-workout-corrections` ("dashboard non apre Scheda F"), `phase18-workout-cloud-reliability` ("Dopo E non viene proposta la scheda F"), `program-repository` e `v14806-fase-efficace` (che pinna la catena manuale storica). **v148.16 era già stato pushato: difetto in produzione per pochi minuti, corretto subito in avanti con la v148.17.**
- **Fix (v148.17)**: ripristinato il bacino schede di sempre (programma esplicitamente attivo); la rimozione del fossile `phaseFilter` resta SOLO in automatico, mentre la catena manuale torna quella storica. La settimana è giusta comunque, perché è la FASE corretta a guidare schede e settimana: la correzione della fase basta da sola.
- **Lezione**: quando si corregge una derivazione (fase → schede → settimana) si tocca UN punto per volta e si guarda la suite prima di pushare: allargare il bacino ha cambiato la sequenza delle schede, che è un comportamento sorvegliato da tre test diversi.
- **Suite**: 249 test, 237 pass, 3 fail, 9 skipped.


## Checkpoint 39-d — FASE 2 chiusa: il programma allenato torna attivo (v148.18)
- **Segnalazione Alice**: "in automatico o 'Intensificazione' o 'B program 1' a caso, e settimana 8 invece di 7: devo mettere sempre il manuale".
- **Percorso (lezione)**: correggere la CATENA di derivazione della fase ha rotto l'avanzamento delle schede E->F, sorvegliato da tre test (`dashboard-workout-corrections`, `phase18-workout-cloud-reliability`, `program-repository`): la catena resta INTATTA e la cura passa dal DATO.
- **Fix v148.18**: `ensureActiveProgramFromLastWorkout()` al boot (solo fuori dal manuale, NON distruttiva: marca attivo il programma allenato senza declassare gli altri): se nessun programma è attivo, quello dell'ULTIMO ALLENAMENTO torna `status:"active"` e `phaseFilter` si riallinea. `latestSessionPhase()` accetta la fase solo se esiste ancora su un programma non archiviato.
- **Effetto**: niente più fase a caso in automatico, niente più settimana sbagliata, il manuale non serve più per avere la scheda giusta (e in manuale la scelta di Alice resta sovrana).
- **Guardia**: `tests/v14816-fase-e-settimana-vere.test.mjs` (fossile ignorato, programma riparato, idempotenza, manuale non toccato) + i tre test storici dell'avanzamento schede verdi.
- **Suite**: 249 test, 240 pass, 0 fail, 9 skipped — VERDE, pushato.


## Checkpoint 40 — FASE 3 chiusa: il volume legge le schede vere (v148.19)
- **Segnalazione Alice**: "i volumi mi danno 9 invece di 14/12 e la Pendulum focus glutei non me la conta".
- **Causa**: `VOLUME_HISTORY` era una `const` calcolata UNA VOLTA al boot dal letterale `PROGRAM_LIBRARY` (seed congelato): le schede reali di Alice (esercizi spostati, gruppi corretti, schede nuove) non entravano mai nel calcolo e vinceva sempre il fossile — nel seed ogni "Pendulum" è `Quadricipiti`, quindi una Pendulum tenuta come gluteo non poteva contare.
- **Fix v148.19**: `liveVolumeLibrary()` ricostruisce i blocchi da `state.programs` (programmi/schede/esercizi cancellati esclusi, schede archiviate fuori) e `volumeHistory()` li passa a `volumeHistoryFromProgramLibrary`; il gruppo della scheda è la fonte primaria e, se manca o è un segnaposto ("Da classificare"), viene risolto dalla Master Library per nome/ID. Cache leggera invalidata da cambio `state.programs` / Master Library / `technicalLibraryRevision`. Senza programmi reali si ripiega sul seed (sezione mai vuota).
- **Guardia**: `tests/v14819-volume-dal-vivo.test.mjs` (i dati vivi vincono sul seed; la Pendulum focus glutei conta nei Glutei; segnaposto risolto; cancellati esclusi; ripiego sul seed; render Storico + Statistiche). `tests/phase30-statistiche-volume.test.mjs` aggiornato al nuovo contratto (non più la `const` dal seed, ma la lettura dal vivo).
- **Suite**: 250 test, 241 pass, 0 fail, 9 skipped — VERDE, pushato.


## Checkpoint 41 — FASE 4 chiusa: la matitina del gruppo muscolare salva davvero (v148.20)
- **Segnalazione Alice**: "la matitina dell'esercizio (gruppo principale/secondario) non salva nulla".
- **Causa 1 (salvataggio)**: il ramo `exercise-custom`/`exercise-details` di `saveCoachUiModal()` prendeva la scheda da `coachProgramUi.sheetId`. Matitina e pannello Coach AI aprono il modale senza indicare la scheda (o indicandone una diversa): l'esercizio non veniva trovato, `updateExercise` rispondeva "non trovato" e il salvataggio svaniva senza salvare nulla.
- **Causa 2 (gruppo)**: il "Gruppo principale" era deciso da `normalizeMuscleCategory(exercise.muscle)`: un gruppo fuori dall'elenco canonico non veniva mai selezionato e il browser ripiegava sulla PRIMA voce, cancellando la scelta.
- **Causa 3 (finestra vuota)**: il render risolveva l'esercizio con la scheda "selezionata", non con quella che lo contiene: con lo sheetId sbagliato il modale si apriva vuoto.
- **Fix v148.20**: `sheetContainingExercise()` (scheda risolta per contenuto, usata dal salvataggio, con toast esplicito se non trovata); `findCoachExerciseById()` (ricerca per ID su TUTTI i programmi, usata dal render); `coachExerciseGroupOptions()` (il gruppo della scheda è la fonte, anche fuori elenco; un segnaposto non è mai la scelta, si ripiega su "Full body"; il nome NON ricalcola il gruppo); il ramo Coach AI ora passa la scheda che possiede l'esercizio.
- **Guardia**: `tests/v14820-matitina-muscolo.test.mjs` (salvataggio con sheetId sbagliato/assente; secondari salvati; gruppo non ricalcolato dal nome; gruppo fuori elenco selezionato; segnaposto mai scelto; scheda ed esercizio risolti per contenuto; createExercise ancora funzionante).
- **Note metodologiche**: il test NON invoca `coachUiModalHtml()` (fuori dal portale restituisce stringa vuota) — verifica le funzioni PURE. Dentro i template literal dei test i backslash si consumano: serve `<\\/option>` per avere `<\/option>`. Gli helper usati DENTRO il template vanno definiti nel template.
- **Suite**: 251 test, 242 pass, 0 fail, 9 skipped — VERDE, pushato.


## Checkpoint 42 — FASE 5: in manuale la fase scelta porta le schede giuste (v148.21)
- **Segnalazione Alice (19 ottobre 2026)**: "oggi dovrei iniziare la scheda nuova (Intensità ottobre-dicembre) ma nel workout, messa come programma, mi escono comunque gli esercizi della scheda vecchia (Intensità agosto-ottobre)".
- **Causa**: `currentTrainingContext()` prendeva le schede SEMPRE dal programma ESPLICITAMENTE attivo (v148.18 rende attivo l'ultimo allenato: agosto-ottobre) e la ricerca filtrava per la fase dell'attivo. Le lettere A/B/C/D esistono in ENTRAMBE le fasi, quindi la scheda VECCHIA si trovava sempre — in silenzio, senza `contextWarning`. La fase scelta in manuale guidava solo l'ETICHETTA, non i contenuti: l'hash dell'esercizio (draftKey = data|codice|nome) ripartiva sulle serie della scheda vecchia.
- **Fix (un punto)**: in manuale, se la fase scelta esiste su un programma non archiviato DIVERSO dall'attivo, le schede vengono da QUEL programma (`manualProgram` → `contextProgram`/`contextPhase`). In AUTOMATICO zero cambi: il bacino resta il programma attivo (avanzamento E->F sorvegliato dai tre test storici). In manuale sulla fase dell'attivo: tutto com'era.
- **Guardia**: `tests/v14821-manuale-fase-schede.test.mjs` — scegliendo SOLO la fase (e anche con codice) la scheda e gli esercizi vengono dalla fase nuova; un codice assente nella fase nuova produce l'avviso (niente più scheda vecchia in silenzio); automatico invariato; manuale sulla fase dell'attivo invariato. Fallisce sulla v148.20 (red-first verificato).
- **Due rossi preesistenti curati (NON causati dal fix, usciti dalla suite)**:
  - `v14812-workout-in-corso-durabile` — DATE-ROT: il merge test cablava `updatedAt: "2026-10-12"` (il giorno della release); da allora `activeWorkoutIsStale` (che confronta il GIORNO di updatedAt con oggi) lo considerava vecchio e chiudeva il workout locale. Il test marciva da solo ogni giorno successivo al 12/10. Ora il workout locale del test nasce con `updatedAt` corrente (stesso senso della guardia: il cloud non riscrive una seduta aperta).
  - `version-single-source` — il bump script aggiorna il TOKEN numerico (`v14820`→`v14821`) ma lascia il SUFFISSO vecchio nel `CACHE_NAME` di `service-worker.js` e nei test che pinnano la cache (`atlas-app-v14821-matitina-muscolo`). Corretti a mano `service-worker.js`, `FIREBASE-LOGIN.md` e i test pinnanti. DA FARE: insegnare al bump script la sostituzione del suffisso anche nel CACHE_NAME.
- **Suite**: 252 test, 243 pass, 0 fail, 9 skipped — VERDE.
- **Prossimi step consigliati**: (1) push dopo conferma di Alice; (2) il telefono deve ricaricare la PWA (nuovo CACHE_NAME scarica subito la build nuova); (3) estendere `bump_version.sh` al suffisso del CACHE_NAME.


## Checkpoint 43 — Schermo intero: pulsante in-app, niente fullscreen a ogni tocco (v148.25)
- **Segnalazione Alice (25 ottobre 2026)**: "dopo l'aggiornamento l'app non si mette piu' a schermo intero sullo schermo esterno dello Z Flip 7 e il pulsantino e' freezato".
- **Causa**: il fullscreen era un `requestFullscreen()` cieco in `index.html`, riarmato su OGNI tocco e protetto solo da un cancello di misura (altezza <= 560, larghezza <= 760). Conseguenze: (a) l'app rientrava in fullscreen subito dopo l'uscita di One UI, annullando il comando di sistema; (b) appena la finestra cambiava formato non chiedeva piu' il fullscreen, in silenzio; (c) promise rifiutata senza traccia, quindi nessun ripiego.
- **Fix v148.25**: modulo `src/fullscreen-kiosk.js` con una sola richiesta automatica per caricamento (primo gesto, solo app installata, mai browser normale), pulsante in-app `#bdFullscreenToggle` sempre visibile, stato sincronizzato su `fullscreenchange`/`webkitfullscreenchange`, ripiego CSS `html.bd-fill` se il fullscreen viene rifiutato, diagnostica `window.BarbellDivaFullscreen.diagnostics()`. `diagnostica-schermo.html` ora legge il modulo. Manifest invariato (`display: fullscreen`, leva TWA v147.84).
- **Guardia**: `tests/v14825-schermo-esterno-fullscreen.test.mjs`; aggiornati `tests/v14783-cover-screen-fullscreen.test.mjs` e `tests/theme-canvas-flexwindow.test.mjs` al nuovo contratto (il fullscreen non e' piu' inline).
- **Suite**: 256 test, 247 pass, 0 fail, 9 skipped — VERDE (~296s).
- **Prossimi step**: push dopo conferma di Alice; ricaricare la PWA due volte (CACHE_NAME nuovo svuota la cache); aprire `diagnostica-schermo.html` dallo stesso dispositivo e riportare `mode` + `ultimo errore`.
- **Rischio residuo**: verifica solo statica (nessun dispositivo in sandbox). La resa del pulsante sul cover screen e la reazione del comando Samsung vanno confermate da Alice sul campo.


## Checkpoint 44 — Il manico Samsung torna vivo: fill di default, native su scelta (v148.26)
- **Segnalazione Alice (25 ottobre, sera)**: con la v148.25 il tondino diventa rosa (fullscreen nativo) ma il pulsantino Samsung "non compare proprio piu' sotto e non funziona".
- **Diagnosi**: non e' un guasto. Il fullscreen nativo nasconde l'interfaccia di sistema, quindi rimuove anche il manico di One UI del cover screen. Nella v148.24 il manico si vedeva solo perche' l'app non restava in fullscreen (rientro a ogni tocco = "freezato"). Le due cose sono incompatibili per definizione: o schermo pieno senza manico, o manico vivo con ~35px di sistema.
- **Fix v148.26 "manico-vivo"**: scala a tre stati `off -> fill -> native -> off` sul tondino, con **default `fill`** (riempimento CSS, nessuna richiesta al sistema, manico vivo). Al boot non si applica mai il native (solo la preferenza, e il native richiede la scelta esplicita + un gesto). Uscita di sistema dal fullscreen => `fill`, cosi' la finestra non resta dimezzata. Rifiuto browser => `fill` con `lastError` in `diagnostics()`. Preferenza `barbell-diva.fullscreen` = `off|fill|native` (migrazione `0`->off, `1`->fill). API estesa: `enter/fill/exit/toggle/nextMode/pref/isInstalled`.
- **Guardia**: `tests/v14826-manico-vivo.test.mjs` (default fill, ciclo a tre stati, boot senza native, uscita di sistema => fill, rifiuto => fill, fill() non chiama requestFullscreen, migrazione).
- **Suite**: 257 test, 248 pass, 0 fail, 9 skipped — VERDE.
- **Compromesso dichiarato ad Alice**: in `fill` l'app riempie il visibile ma non dipinge dietro l'area del manico (~35px); in `native` guadagna quei pixel e perde il manico. Non esiste uno stato che abbia entrambi: e' One UI, non l'app.
- **Prossimi step**: push dopo conferma; in caso di dubbio leggere `mode` e `pref` da `diagnostica-schermo.html`.


## Checkpoint 45 — Il manico era il manifest, non il codice (v148.27)
- **Segnalazione Alice (26 ottobre, One UI 9.0)**: "non mi esce il pulsantino samsung quando apro l'app, la barra e' completamente bianca e non ho modo di cambiare modalita'. Prima dell'aggiornamento a One UI 9.0 non c'era".
- **Causa vera**: `"display": "fullscreen"` nel manifest (v147.84, per nascondere la barra della TWA). MDN: la modalita' `fullscreen` del manifest e' **separata** dalla Fullscreen API, quindi `document.fullscreenElement` resta `null`: il tondino riportava "fill", ma il sistema era in fullscreen di modo applicativo. One UI 9 — che ha rinnovato il cover screen con home screen, app drawer e recenti — lo applica alla lettera: il manico e' UI di sistema e sparisce. Nessun `exitFullscreen()` poteva rimediare.
- **Barra bianca**: in fullscreen di sistema il layout viewport e' piu' basso dello schermo fisico; l'area del manico cade sul canvas del WebView (bianco). Il background del body non ci arriva se il root non copre.
- **Fix v148.27 "manico-ritrovato"**: manifest `standalone` + `display_override: ["standalone","minimal-ui"]`, niente fullscreen, `background_color` opaco; CSS `min-height: 100lvh` su html/body/bd-fill con fondo opaco per tema. Il tondino resta come scelta (default `fill`).
- **Tradeoff**: la TWA (`android-twa/`) torna con la barra di sistema. Accettato: senza manico l'app non si ridimensiona.
- **Guardia**: `tests/v14827-manico-ritrovato.test.mjs`; aggiornati `manifest-flexwindow` e `v14825-schermo-esterno-fullscreen`.
- **Lezione**: quando una leva di sistema "spegne" una funzione, la prima domanda e' *chi la dichiara* — manifest, meta o CSS — non cosa fa il codice a runtime.

- **Nota suite**: `tests/dashboard-volume-estimate.test.mjs` e' ROSSO ma **preesistente**: verificato con `git worktree` sul commit `a0c625a` (v148.25), fallisce identico ("volume dashboard non disponibile"). Usa `new Date().toISOString()` e `toLocaleDateString("it-IT")`, quindi dipende dal giorno: date-rot da curare a parte, NON causato dalla v148.27 e non mascherato.
- **Suite v148.27**: 258 test, 246 pass, 3 fail di cui 2 miei (pinnavano `background_color`) risolti ripristinando `#080817`; resta solo il date-rot preesistente (1 fail).

## Checkpoint 46 — Il manico non c'è più: l'app si arrangia (v148.28)
- **Prova definitiva**: screenshot del cover screen (app a schermo pieno, solo barra gesti grigia, nessuna maniglia) + "non compare nemmeno in Chrome". Chrome non conosce il nostro manifest né la nostra TWA: se manca anche lì, il responsabile è **One UI 9**, che ha rimosso la maniglia dal cover screen.
- **Conseguenza**: smettere di inseguire il pulsantino Samsung. `display: standalone` (v148.27) era comunque giusto e resta.
- **Fix v148.28 "scelta-schermo"**: il pulsante in-app diventa una pillola con etichetta `SCHERMO` e apre un pannello con tre scelte (`Normale` / `Riempi schermo` / `Fullscreen vero`), con la modalità attiva evidenziata. Aggiunti `openSheet()`/`closeSheet()` all'API. Un tocco, nessun ciclo alla cieca.
- **Guardia**: `tests/v14828-scelta-schermo.test.mjs`.
- **Suite**: 259 test, 250 pass, 0 fail, 9 skipped — VERDE (il date-rot di `dashboard-volume-estimate` è rientrato da solo: conferma che era legato al giorno, non al codice).
- **Prossimi step**: se Alice vuole davvero il bordo-schermo pieno, l'unica via è il fullscreen nativo (che nasconde le barre di sistema): è una scelta consapevole nel pannello.

## Checkpoint 47 — APK 1.0.8: gli interruttori One UI 9 chiesti da Alice (esperimento guidato)
- **Richiesta Alice (26 ottobre, ore 10:59)**: applicare direttamente, con commit e push — (1) activity principale con `supportsPictureInPicture="false"` + meta `android.max_aspect` 2.4, `android.min_aspect` 1.0, `android.window.layoutInDisplayCutoutMode=always`; (2) tema con `windowLayoutInDisplayCutoutMode=always` + `windowTranslucentStatus/Navigation=true`; (3) `twamanifest.json` da `standalone` a `fullscreen`.
- **Mappatura sul repo vero**: non esiste `com.google.android.twa.LauncherActivity` (il launcher e' `.MainActivity`, che ha gia' `resizeableActivity="true"`); non esiste `styles.xml` (temi in `res/values*/themes.xml`, `Theme.BarbellDiva.EdgeToEdge`); non esiste `twamanifest.json` (progetto Gradle mantenuto a mano, non Bubblewrap) — punto 3 senza oggetto, SALTATO; il manifest web resta `standalone` per la regola v148.27.
- **Onesta' tecnica (registrata)**: `android.max_aspect` e' una leva di `<application>` e con `resizeableActivity="true"` non serve (Android Developers, 2017); `android.min_aspect` e il meta-dato cutout non sono documentati su Android; la leva VERA al rendering e' l'item di tema `android:windowLayoutInDisplayCutoutMode` (API 28+, ignorato sotto). Le `windowTranslucent*` rendono IGNORI i colori barra della v1.0.7 e riportano la finestra edge-to-edge: per la storia v148.26-29 possono far sparire di nuovo manico/pulsantino — e' l'esperimento voluto, con revert pronto.
- **Modifiche**: `AndroidManifest.xml` (attributo + 3 meta-data su `.MainActivity`), `values/themes.xml` + `-v27/-v29/-v31` (3 item su `Theme.BarbellDiva.EdgeToEdge`), `build.gradle` versionCode 9 / versionName 1.0.8.
- **Suite**: 262 test, 253 pass, 0 fail, 9 skipped (~264s) — VERDE; XML tutti ben formati.
- **Prossimi step**: ricompilare l'APK (`android-twa/README.md`: JDK 17 + Android SDK + `BD_KEYSTORE_PASS`; stessa firma dalla 1.0.5, niente disinstallazione), installare sul Z Flip 7 e verificare banda bianca e manico/pulsantino; se One UI torna a nasconderlo, `git revert` immediato.

## Checkpoint 48 — APK 1.0.8 compilato in sandbox, chiave nuova (26 ottobre pomeriggio)
- La richiesta "fallo tu" ha svelato che la 1.0.7 NON era mai arrivata sul telefono: l'APK non era mai stato costruito/consegnato, spiegava i sintomi "vecchi" riportati da Alice alle 10:16.
- Chiave di firma PERSA col riciclo della workspace (mai versionata): rigenerata; impronta 60:1C:...86:8C; password consegnata ad Alice (file separato, mai nel repo).
- assetlinks.json aggiornato (terza impronta, le altre restano) e pushato su AliceCheon.github.io.
- Build: Gradle 8.11.1 obbligatorio (AGP 8.9.1), SDK 36 + build-tools 35.0.0; `gradle assembleRelease` -> app-release.apk firmata, verificata con apksigner.
- .gitignore: aggiunte keystore.jks e le password (buco reale chiuso).

## Checkpoint 49 — APK 1.0.9: sticky-immersive, il fullscreen della TWA (26 ottobre pomeriggio)
- Alice (14:45): "forza il fullscreen ovunque sia necessario per sovrascrivere i blocchi di One UI 9" (confermata la struttura reale dei file). Gli interruttori del piano erano GIA' pushati (ca5ae27) e la 1.0.8 compilata/consegnata; mancava solo la leva TWA: DISPLAY_MODE da `standalone` a **`sticky-immersive`** — la scelta v1.0.5 si reggeva sul manico, che One UI 9 ha eliminato (checkpoint 46): costo zero, superficie piena. Punto 3 di Alice: manifest web resta standalone, e' il wrapper a essere fullscreen (non legge il display del sito).
- Build: gradle 8.11.1 + javac (apt), apksigner OK, stessa chiave 60:1C:...86:8C. Test di guardia android/webmanifest/temi verdi (5/5). versionCode 10 / 1.0.9. Consegna: `barbell-diva-1.0.9.apk` (sostituisce la 1.0.8 per l'installazione).
- Primo tentativo interrotto da Alice a meta' pipeline (tests verdi, build non partita): recuperato integralmente senza rifare le modifiche.

## Checkpoint 50 — v148.32 + APK 1.1.0: tutti gli interruttori del fullscreen (26 ottobre pomeriggio)
- Test di Alice su 1.0.9: striscia bianca a meta' schermo sul cover display; sticky-immersive da solo non basta su One UI 9.
- Verifica live: assetlinks.json = firma APK al carattere (l'ipotesi DAL di Alice e' scartata, con evidenza).
- APK 1.1.0 (versionCode 11): windowFullscreen nel tema EdgeToEdge x4 varianti + cutout always + barre traslucide + DISPLAY_MODE sticky-immersive.
- Web v148.32: auto-native una volta per caricamento al primo gesto (autoAllowed: mai browser normale), default pref "native", "off" esplicito rispettato. Evidenza storica v147.62: requestFullscreen dipinge dietro barre/cutout, i soli meta no.
- Test v14826 aggiornato al nuovo contratto (default nativo + armAuto armato) — override esplicito di Alice, motivazione nel codice e qui.
- Suite: 262 test, 253 pass, 0 fail, 9 skipped (~304s) — VERDE. Build: gradle 8.11.1 + javac, apksigner OK, stessa chiave 60:1C:...86:8C.
- Consegna: `barbell-diva-1.1.0.apk` (la 1.0.8/1.0.9 sono superate). Revert: ripristinare `standalone` nel meta DISPLAY_MODE, pref "off" e rimuovere windowFullscreen.

## Checkpoint 51 — v1.1.1 immersiva nativa nel guscio TWA (26 ottobre 2026, ~17:45)
- Diagnosi di Alice: browser OK (mode native, nessun errore, nessuna banda), TWA no.
  I suoi screenshot erano dell'app-browser Genspark (UA GensparkApp/31300, box verde
  "non l'app installata") → il web era validato, mancava la prova DENTRO la TWA.
- v148.33 (commit 05ac229): link "🔧 Diagnostica schermo" in fondo a index.html
  (per la TWA non c'era modo di aprire la diagnostica) + diagnostica agganciata a
  fullscreen-kiosk v14832 (prima caricava v14824).
- APK 1.1.1 (versionCode 12): MainActivity.applyImmersiveFullscreen() — status+nav
  nascoste a livello finestra (InsetsController sticky/transiente su API 30+,
  immersiva legacy fino a 29), cutout ALWAYS in codice, FLAG_FULLSCREEN ribadito,
  riarmo su onWindowFocusChanged(true). Indipendente da requestFullscreen().
  Chiesto da Alice e inapplicabile: flag TWA_LAUNCH_AS_FULLSCREEN (inesistente),
  WebChromeClient (non c'è WebView nella TWA), CustomTabColorSchemeParams (solo
  colori toolbar CCT).
- Firma: stessa impronta 601cfd… verificata con apksigner sull'APK → aggiorna
  sopra senza disinstallare; assetlinks.json invariato.
- Suite: 262 test, 253 pass, 0 fail, 9 skipped (~310s). Web invariato.
- Prossimo: screenshot della diagnostica DENTRO la TWA (link in home). mode=native
  + banda persistente → colpevole sistema (Good Lock/MultiStar); errore → nome
  esplicito del rifiuto. Revert: git revert + immersiva rimossa da MainActivity.

## Checkpoint 52 — v1.1.2 edge-to-edge del guscio (26 ottobre 2026, ~17:50)
- Alice: la banda bianca sta nella ZONA FOTOCAMERE dello schermo esterno; teoria
  "Cover Screen Ready" con 3 metadati Samsung. Verifica: 2 dei 3 nomi NON esistono
  (knox.cover_screen_ready anche ripulito, show_on_cover_screen: zero risultati);
  il terzo (meta-dato cutout) e' nel manifest dalla v1.0.8 e non e' documentato;
  la certificazione "Cover Screen Ready" non esiste.
- Meccanismo Samsung REALE: impostazione utente Labs "Apps allowed on cover
  screen" (Samsung ANS10006881 / TSG10007290) — non e' dichiarabile dall'app.
- Implementato (leve vere): resizeableActivity="true" globale nel manifest;
  setDecorFitsSystemWindows(false) in applyImmersiveFullscreen (API 30+) — il
  decor non incassa piu' gli inset, il contenuto arriva al bordo fisico.
- versionCode 13 / 1.1.2, stessa firma (aggiorna sopra senza disinstallare).
- Prossimo: conferma visiva di Alice + screenshot diagnostica DENTRO la TWA;
  se la banda resta, e' la maschera cover screen di One UI (Labs/sistema).
  Revert: git revert + rimuovere setDecorFitsSystemWindows(false).

## Checkpoint 53 — v1.2.0 widget "Allenamento di oggi" per FlexWindow (26 ottobre 2026, sera)
Verdetto banda cover: NON rimovibile (maschera One UI sopra ogni app; Labs assenti in One UI 9,
MultiStar gia' impostato da Alice senza effetti). Leva ufficiale restante: il widget nativo.
Implementato: OggiWidgetProvider (fetch widget-config.json + cache offline + oggi/prossimo/
countdown + AGGIORNA + apertura app), card brand navy #090918 / rosa #FF6FCB, XML Samsung
display="sub_screen", receiver nel manifest, widget-config.json di esempio in radice + test
node di validazione. versionCode 14 / versionName 1.2.0, stessa firma 601cfd... Suite verde
(fail 0, log /tmp/opencode/suite-120.log).

## Checkpoint 54 — v1.2.1 rimozioni definitive (26 ottobre 2026, sera)
Alice chiude il capitolo cover screen: widget 1.2.0 rimosso del tutto (giudicato inutile: il tap
reimmette nell'app dove la banda rimane) e link "Diagnostica schermo" tolto da index.html.
Web bumpato a v148.33-schermo-pieno, FIREBASE-LOGIN.md incluso (lezione: il test
version-single-source esige la build anche lì). versionCode 15 / versionName 1.2.1, stessa
firma 601cfd.... Suite verde (log /tmp/opencode/suite-121.log).

## Checkpoint 55 — v1.3.0 "APK vero" + pulsantino SCHERMO tornato (v148.34) (26 ottobre 2026, sera)
Alice rivuole il pulsantino e il full screen reale. Causa radice storica: in TWA la pagina gira
dentro Chrome, che ignora requestFullscreen() -> il pannello "Fullscreen vero" non poteva mai
funzionare. Soluzione: addio TWA, MainActivity = Activity con WebView PROPRIA.
- Fullscreen: onShowCustomView/onHideCustomView (fullscreen nativo vero) + applyImmersiveFullscreen()
  della 1.1.x (InsetsController sticky API 30+, legacy <=29, cutout ALWAYS, riarmo su focus/resume).
- Login Google: UA senza "; wv" + cookie (anche terze parti) + setSupportMultipleWindows(false)
  -> il popup fallisce e app-main.js ricade da solo sul redirect. Whitelist interna: github.io,
  host google/firebase, gstatic; il resto si apre fuori.
- Keep-awake: shim navigator.wakeLock (document-start via androidx.webkit 1.14.0, fallback
  onPageStarted/Finished) -> bridge BarbellDivaNative.setKeepAwake -> FLAG_KEEP_SCREEN_ON.
- Export backup: click su <a download href=blob:> intercettato -> saveBlob nativo in Download
  (MediaStore su Android 10+). DownloadListener per http(s)/data:. File chooser per gli import.
- Rimossi androidbrowserhelper e ManageDataLauncherActivity; CrashActivity finalmente dichiarata
  (:crash, exported=false). Dipendenze: appcompat 1.7.0, webkit 1.14.0, kotlin-bom 1.8.22
  (senza il BOM: classi kotlin-stdlib duplicate in checkReleaseDuplicateClasses).
- Web: makeButton() + CSS .bd-fs-toggle (pillola v148.28 + cerchio grande in basso v148.30)
  ripristinati; test v14831-pulsante-rimosso eliminato, v14828 riallineato, nuova guardia
  v14834-pulsantino-tornato. Bump v148.34-pulsantino.
- FIRMA: STESSA chiave 60:1C:...:86:8C (recuperata dalla workspace del PC di Alice,
  barbell-diva-keystore-1.0.8.jks) -> si aggiorna SOPRA la 1.2.1, niente disinstallazione,
  assetlinks gia' corretto.
- versionCode 16 / 1.3.0. Suite: 262 test, 252 pass + guardia nuova verde dopo fix commento,
  0 fail, 9 skipped. Push in attesa del si' di Alice.

## Checkpoint 56 — v1.3.1 accesso Google nativo (v148.35) (26 ottobre 2026, notte)
Alice installa la 1.3.0: pulsantino OK e manico Samsung TORNATO (il traguardo che inseguiva
dal checkpoint 44). MA login Google morto con la pagina Firebase "Unable to process request
due to missing initial state ... storage-partitioned". Causa: in WebView lo storage
dell'handler Firebase (firebaseapp.com) e' PARTIZIONATO (Android 14+) e lo stato del redirect
si perde; non esiste flag per disattivarlo. Fix di settore: accesso Google NATIVO.
- Web v148.35: signInWithGoogle prova PRIMA il ponte nativo (BarbellDivaNative.googleSignIn,
  ritorno via __bdGoogleResolve/Reject) e chiude con signInWithCredential(GoogleAuthProvider.
  credential(idToken)); annullamento = silenzio; altri errori -> toast + flusso web di riserva.
- APK 1.3.1 (versionCode 17): play-services-auth 21.3.0; NativeBridge.googleSignIn ->
  GoogleSignIn requestIdToken(WEB_CLIENT_ID = 411536425865-77roh... , scoperto via
  identitytoolkit accounts:createAuthUri del progetto, pubblico per natura); onActivityResult
  4702 -> token alla pagina. Lezione javac: variabile final assegnata in try E catch ->
  "might already have been assigned": estratto in helper googleResultJs().
- REQUISITO ESTERNO (Alice, una tantum): registrare l'impronta SHA-1 60:1C:FD:DB:...:86:8C
  nel progetto Firebase (Impostazioni progetto > Le tue app > Android com.barbelldiva.app >
  Aggiungi impronta). Senza di essa GoogleSignIn risponde DEVELOPER_ERROR (codice 10) e si
  ricade sul flusso web rotto. Propagazione: pochi minuti. Poi 1.3.1 si installa sopra la
  1.3.0 (stessa firma).
- Suite: 264 test, fail 0, 9 skipped. PUSH IN ATTESA del si' di Alice.

## Checkpoint 57 — v148.36 il pallino SCHERMO va via: One UI e' tornato (26 ottobre 2026, notte)
Alice su 1.3.1 + v148.35: "finalmente funziona tutto". E la notizia grande: da APP NATIVA, One UI
le ha RESTITUITO il pulsantino di sistema del fullscreen (il traguardo del checkpoint 44 — da
l' la nota v148.30: "One UI 9 non concede il pulsantino a un'app web/TWA, lo riserva alle app
native": ora l'app E' nativa). Quindi il pallino web non serve piu', terza e definitiva rimozione.
- Web v148.36-manico-nativo: boot() senza makeButton, CSS .bd-fs-toggle rimosso, API
  (openSheet/enter/fill/exit/BarbellDivaFullscreen) intatte. Come la v148.31, ma stavolta con
  il manico nativo vivo sul telefono.
- Test: v14834-pulsantino-tornato sostituito da v14836-manico-nativo (assenza pulsante + API
  vive + TUTTE le guardie APK della 14834: WebView, custom view, ponti nativi, versionCode 17,
  play-services). Lezione lezione: l'assert regex sui ponti in MainActivity cerca le FIRME dei
  metodi (public void googleSignIn), non le chiamate JS.
- Suite: 264 test, 0 fail, 9 skipped. APK INVARIATO (1.3.1, versionCode 17): niente
  reinstallazione, il telefono si aggiorna da solo al riavvio dell'app (cache SW bumped).
- PUSH IN ATTESA del si' di Alice.

## v148.37-frase-avvio (31 ottobre 2026, ore ~02:15)

- **Cosa**: Diva Bot saluta all'avvio con una frase motivazionale: la bolla della Diva flottante parte con una frase presa dalle DIVA_QUOTES (le 20 frasi vere di Barbell Diva) e la lascia al primo movimento (cambio schermata o apertura del pannello). Vuole da Alice: frase all'avvio sia nell'app PC sia nell'APK telefono (l'APK la vede via Pages al primo avvio dopo il push).
- **Toccati**: src/app-main.js (4 punti: branch di lettura in globalDivaMessage, init del flag accanto ai default dei fumetti, spegnimento nel router schermate, spegnimento nell'apertura pannello) + tests/v14837-frase-avvio.test.mjs (3 guardie).
- **Test**: suite completa 267 test, 258 pass, 0 fail, 9 skipped. version-single-source OK dopo bump a sorgente unico (build v148.37-frase-avvio).
- **Blocchi**: push in attesa del "sì" di Alice. Prossimi: push su main (aggiorna Pages, quindi anche l'APK all'avvio), poi eventuale frase anche nello schermo di benvenuto nativo se Alice la vorra' separata.


## v148.38-fix-checkin-peso, PERIMETRO LIMITATO (1 novembre 2026, notte)
- **Precisazione Alice (aggiunta)**: molte voci con answers vuoto sono check-in che lei NON compilava; il bug «risposte perse» andava DIMOSTRATO sui dati. Nel sandbox NON ci sono dati reali (nessun backup/, nessun ESTRATTO-LOGBOOK, nessun backup JSON in uploaded_files): conteggio impossibile qui -> bug NON dimostrato. Il primo fix rileggeva le risposte dal DOM al click: RIMOSSO (resta ipotesi valida se un conteggio sul suo backup lo provasse).
- **Fix finale (limitato)**: (1) «Peso di oggi» (risposta weight del questionario) arriva anche in metrics.weight — prima ZERO scrittori nel file (unica occorrenza: la lettura 15596 che timbra le sedute salvate, numero verificato nel commit 877b78d); se presente, vince l'ultimo check-in del giorno. (2) Data esplicita della voce (date=todayInput(), YYYY-MM-DD locale, accanto a createdAt ISO). (3) backupSummary conta questionnaireHistory (canonico); i nomi storici restano fallback. Nessun re-read DOM: la voce nasce da clone(state.quiz.questionnaireAnswers) come sempre.
- **Voci già salvate**: ZERO riscritture; quelle con answers vuoto restano tali (alcune sono check-in non compilati, come chiarito da Alice).
- **Test**: tests/v14838-fix-checkin-peso.test.mjs (onestà: stato vuoto -> voce vuota; risposte di stato -> voce+data+metrics.weight; voce mai riscritta; contatore fedele). Suite completa: 268 test, 259 pass, 0 fail, 9 skipped.
- **Versione**: v148.38-fix-checkin-peso / atlas-app-v14838-fix-checkin-peso (bump completo; 38 file test allineati con sed globale come da AGENTS.md: 37 pinnatori meccanici + il test nuovo del fix).

## v148.38-fix-checkin-peso — REVISIONE (2 novembre 2026, notte; richiesta Alice in 5 punti)
- **1 · Crash possibile**: `state.quiz.questionnaireAnswers.weight` lanciava TypeError se `questionnaireAnswers` e' undefined — PRIMA di saveState: voce solo in memoria, toast mai comparso. Guardia `(state.quiz.questionnaireAnswers||{})` nel writer del check-in (ora r.15032-15033) + test nuovo che parte con `quiz.questionnaireAnswers = undefined` (il test precedente lo impostava sempre a {}).
- **2 · Riepilogo vs codice**: scelta = GATE sull'id del questionario di default: solo `questionnaire-weekly-checkin` (la voce «Peso di oggi», default a r.1262-1269) scrive metrics.weight (r.15034); un questionario assegnato con una risposta omonima «weight» NON sovrascrive la misura. Riepilogo allineato a questa scelta.
- **3 · Virgola**: peso normalizzato virgola->punto alla scrittura, nel writer del check-in (r.15033) e nella timbratura delle sedute saveSession (r.15603): «72,5» non si perde più in 72. Lettori verificati: le statistiche leggono le sedute via `number(session.weight)` (r.17153) e la guardia `hasWeight` (r.13353); con la fonte normalizzata basta writer+timbratura. Lo storico non ha pesi: metrics.weight non era mai scritto prima del fix.
- **4 · Numeri veri nel log**: la lettura che timbra le sedute nel commit 877b78d sta a r.15596 (non 15586); i file test allineati dal sed globale del bump sono 38 (37 pinnatori meccanici + il test nuovo del fix), non 13.
- **5 · Riferimenti a test inesistente**: 4 messaggi in v14825/v14826 citavano `tests/v14838-pulsante-rimosso.test.mjs` (mai esistito: il sed del bump aveva solo spinto avanti il numero; il vero test v14831-pulsante-rimosso era stato eliminato). Messaggi corretti, nessun file eliminato.
- **Test revisione**: suite completa 268 test, 259 pass, 0 fail, 9 skipped, exit 0 (2/11 notte, con le revisioni dentro).
- **Commit locale sul ramo, NESSUN push** (in attesa del si' di Alice).
- **PUSH IN ATTESA del si' di Alice.**

## CORREZIONE: la "divergenza" del main era un falso allarme + piano push dal PC di Alice (2/11, ore 02:15)
- **Verificato su git**: `merge-base(main, origin/main)` = `0a5191c` e `46cd26c^` = `0a5191c` — origin/main NON è divergente: è semplicemente UN commit indietro (46cd26c, v148.37). Il push di main è un fast-forward pulito, nessuna riconciliazione, nessuna forza. La nota "storia divergente, 44 file di differenza" dei giri precedenti descriveva solo il DIFF del commit v148.37 (bump versione = 44 file), non una divergenza. Errore mio, propagato due volte: corretto qui e nel riepilogo.
- **Vincolo strumento**: dal sandbox NON si può pushare (nessun credential helper, gh non autenticato; il connettore `gsk github` è di sola lettura + issue/PR comment, non può pushare né fare merge). 
- **Piano push (suo sì = il suo doppio click)**: bundle git con main+fix (`coaching-fix.bundle`) portato sul PC di Alice; .bat che clona il repo, porta main a 46cd26c, fa merge --ff-only del ramo fix e fa `git push origin main`. Le credenziali le gestisce il Git Credential Manager di lei (browser), mai in chat. Dopo il push: Pages si aggiorna (~1 min), l'APK/PWA scarica la nuova versione al primo giro (CACHE_NAME nuovo).
- **Privacy DECLASSATA su decisione esplicita di Alice (2/11, ore 02:07)**: «a me non interessa la privacy tanto sta app solo io la uso». Quindi: niente Firebase Hosting per ora, niente privatizzazione, kit archiviato; i dati sul branch remoto mockup-genspark restano pubblici ma la cancellazione (3 click, zero impatto sull'app) può avvenire quando vuole, senza urgenza. Da ottenere comunque: mai dati personali NEI file del repo (i mockup futuri: solo valori finti).
- **Obiettivo dichiarato di Alice**: «solo la mia app palestra bella funzionante e che si sincronizza tra pc e apk senza problemi». Il fix di questo ramo serve esattamente quello (check-in che si salvano davvero + peso in statistiche + niente crash). Priorità unica: push.
