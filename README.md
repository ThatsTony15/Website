# Progetto GameShelf - Web App Full-Stack

**Studente:** Antonio Siciliano - 220842

---

## Note di Esecuzione per i Docenti
L'applicazione è divisa in Frontend (Angular) e Backend (Spring Boot). Di seguito le istruzioni per avviare l'ambiente locale.

### 1. Database (PostgreSQL)
Nel repository è presente il dump del database (`DBGameShelfBackup.sql`).
- Creare un database vuoto chiamato `ludex_db`.
- Eseguire il file `.sql` fornito per generare le tabelle e inserire i dati di test (inclusi utenti già registrati, recensioni e relazioni di follow).

### 2. Configurazione e Avvio Backend (Spring Boot)
Aprire il progetto backend nel proprio IDE (es. IntelliJ o Eclipse). Nel file `src/main/resources/application.properties` sono presenti le credenziali del database. 
- **Modificare la password** con la propria password di root di PostgreSQL:
  `spring.datasource.username=postgres`
  `spring.datasource.password=[INSERIRE LA VOSTRA PASSWORD QUI]`
- Avviare l'applicazione eseguendo il file principale `LudexBackendApplication.java`. Il server si avvierà in automatico sulla porta `8080`.

### 3. Avvio Frontend (Angular)
Entrare nella cartella del frontend (`ludex-frontend`) tramite terminale e lanciare i seguenti comandi:
1. `npm install` (per installare tutte le dipendenze e ricreare la cartella node_modules)
2. `ng serve`

Una volta completato l'avvio, l'applicazione sarà raggiungibile nel browser all'indirizzo: **http://localhost:4200**

### 4. API Esterna (IGDB)
L'applicazione utilizza l'API ufficiale di IGDB per il recupero dei videogiochi. 
*Nota per l'esecuzione:* Le chiavi di accesso (Client ID e Authorization Token) sono già configurate nel codice frontend all'interno dei service Angular. L'API funzionerà regolarmente senza necessità di configurazioni aggiuntive, purché si disponga di una connessione internet attiva.

### 5. Credenziali di Test
Per testare le funzionalità social e il Pannello Admin senza dover registrare nuovi account, è possibile utilizzare le seguenti credenziali pre-impostate:

**Account Admin (con poteri di limitazione/eliminazione utenti):**
- Username: `admin_super`
- Password: `admin123`

**Account Utente Standard (Profilo 1):**
- Username: `guido`
- Password: `nonholapatente`

**Account Utente Standard (Profilo 2):**
- Username: `nikjek27`
- Password: `gino11`