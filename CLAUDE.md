# CLAUDE.md — FrigoSmart

Guida per lavorare su questo repo. Leggere prima di modificare.

## Cos'è
PWA per gestire frigo, freezer e dispensa: inventario con scadenze, Svuota-Frigo, lista della spesa automatica, menu settimanale, ricette (libreria locale + generate con Google Gemini). Usata soprattutto da telefono, installabile e offline.
- URL pubblico: https://frigosmart-mu.vercel.app

## ⚠️ Repo valido
Questo è l'unico repo valido: **famigliacentrella-dotcom/frigosmart** (collegato al deploy Vercel `frigosmart-mu`). Il repo `SafetyManagerPro/frigosmart` è una copia ERRATA: non lavorarci.

## Stack
- Frontend: HTML/CSS/JS vanilla, **nessuna build** (app statica)
- PWA: `manifest.webmanifest`, `sw.js`, `icons/`
- AI ricette: Google Gemini (chiave gratuita inserita dall'utente in-app, mai committata)
- Dati: principalmente `localStorage` del browser; backup/ripristino in JSON
- Supabase (progetto `dfwvtvwarwwkyibboiik`) quando serve il DB
- Deploy: Vercel da `main` (prima era GitHub Pages)

## Struttura
- `index.html` markup · `css/styles.css` stili
- `js/`: core (stato, backup), ui, inventory, recipes, gemini, menu, shopping, saved, main
- `js/recipes-data.js`: libreria ricette pronte (funziona senza AI e senza chiave API)
- `supabase/`: schema/migrazioni DB
- `tests/`: test Node

## Comandi
- Avvio locale: apri `index.html` (o un server statico)
- Test (no CI, serve Node 18+): `node --test tests/*.test.js`

## Convenzioni
- A ogni rilascio: incrementa `VERSION` in `sw.js` (attiva l'avviso "Nuova versione disponibile" nelle app installate; i dati salvati non vengono toccati).
- Usa nomi di ingredienti brevi ("Uova", "Pollo") per il match con l'inventario.
- Non salvare mai la chiave API Gemini nei backup JSON.

## Regole di lavoro (valide per tutti i miei progetti)
- **Mai commit o merge su `main` senza il mio ok esplicito.** Usa sempre **Draft PR**.
- Quando do l'ok in chat, **fai tu il merge** della PR (non lasciarlo a me).
- I workflow GitHub Actions devono **saltare le PR in bozza** e partire **solo su `main`** (per non consumare minuti Actions).
- Se modifichi il database Supabase dell'app, **registra la modifica anche nel repo** (es. in `supabase/`).
- Commit con email `albertocentrella.av@gmail.com`.
- Stack fisso: GitHub + Vercel (deploy da `main`) + Supabase, tutti su piano free, solo online.
- Rispondimi in italiano.
