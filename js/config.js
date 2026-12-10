        // ====================================================================
        // CONFIGURAZIONE SUPABASE
        // ====================================================================
        // La chiave "publishable" è pubblica per definizione: può stare nel client.
        // L'accesso ai dati è protetto lato server dalle policy RLS (per household).
        const SUPABASE_CONFIG = {
            url: 'https://dfwvtvwarwwkyibboiik.supabase.co',
            anonKey: 'sb_publishable_psjSOTrZ2qVspCiMiI9bKw_ILMh04C6'
        };

        // Accesso aperto senza login: l'app si apre direttamente sulla casa
        // condivisa, chiunque può vedere e modificare. Per riattivare il login
        // basta rimettere OPEN_ACCESS = false.
        const OPEN_ACCESS = false;
        const SHARED_HOUSEHOLD_ID = '3a1aa70d-91fc-4b16-910a-24fde25f36e4';
