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
- **RLS**: attivo su tutte le tabelle, **nessuna policy ancora definita** → con la anon key non si legge/scrive. Da definire prima di collegare l'app (oggi usa `localStorage`).
- `weeklyMenu` e `savedRecipes`: vuoti nel backup, tabelle non ancora create.

## File

- `migrations/20261201193200_init_frigosmart_schema.sql` — DDL delle 3 tabelle.
- `seed.sql` — dati iniziali (121 insert, idempotenti con `on conflict do nothing`).
