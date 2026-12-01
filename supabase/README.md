# Supabase — FrigoSmart

Database del progetto **frigosmart** su Supabase (project ref `dfwvtvwarwwkyibboiik`, org *famigliacentrella*, regione eu-west-1).

## Stato (2026-12-01)

Schema iniziale creato a partire dal backup `frigosmart-backup-2026-12-01 (1).json` (export version 2).

Tabelle (schema `public`):

| Tabella         | Righe caricate | Note |
|-----------------|----------------|------|
| `inventory`     | 92             | articoli in frigo/freezer/dispensa |
| `shopping_list` | 5              | lista della spesa |
| `barcodes`      | 24             | cache codici a barre → prodotto |

- ID mantenuti come `text` (gli stessi generati dall'app: `inv_*`, `shop_*`), per compatibilità col codice esistente.
- `buyQty` → colonna `buy_qty`.
- **RLS**: attivo su tutte le tabelle, con policy **"Public full access"** (ALL per `anon` e `authenticated`) → accesso aperto via anon key, scelta per uso personale (vedi `migrations/20261201200300_anon_rls_policies.sql`). Da irrigidire con autenticazione se l'app diventa multi-utente.
- `weeklyMenu` e `savedRecipes`: vuoti nel backup, tabelle non ancora create.

## File

- `migrations/20261201193200_init_frigosmart_schema.sql` — DDL delle 3 tabelle.
- `seed.sql` — dati iniziali (121 insert, idempotenti con `on conflict do nothing`).

## Aggiornamento 2026-12-01 — modello multi-household

FrigoSmart passa a **multi-utente**: più persone (es. i figli), ognuna a casa propria, con dati sincronizzati. I dati non appartengono più "a tutti" ma a un **household** (una casa/frigo); un utente appartiene a uno o più household.

### Tabelle nuove
| Tabella | Scopo |
|---|---|
| `households` | una casa/frigo (id, name, created_by) |
| `household_members` | chi appartiene a quale household (ruolo `owner`/`member`) |
| `household_invites` | codici invito per far entrare qualcuno in una casa |

`inventory` e `shopping_list` hanno ora la colonna **`household_id`** (obbligatoria). `barcodes` resta **globale e condivisa** (è solo una cache codice→prodotto).

### Sicurezza (RLS)
Le policy ad accesso aperto (anon) sono state **sostituite** da policy per utente autenticato:
- `inventory` / `shopping_list`: un utente legge/scrive solo le righe degli household di cui è membro (funzione `is_household_member`).
- `barcodes`: lettura/scrittura per qualsiasi utente autenticato.
- `households` / `household_members` / `household_invites`: visibili/gestibili dai membri; ciascuno può aggiungersi/togliersi.

### Funzioni (RPC, `security definer`)
- `create_household(name)` → crea una casa e rende l'utente `owner` (onboarding al primo accesso).
- `create_invite(household_id)` → genera un codice invito (valido 14 giorni).
- `redeem_invite(code)` → entra in una casa tramite codice.

### Dati esistenti
Le 121 righe attuali sono state assegnate all'household **"Casa di Alberto"** (`created_by` null finché l'account Auth non esiste; andrà collegato come owner al primo login).

### Da fare (Fase 2+)
Attivare Supabase Auth (magic link) e riscrivere lo strato dati dell'app (oggi `localStorage`). Finché l'app non autentica, i dati sono raggiungibili solo via service role. Vedi il documento di piano.
