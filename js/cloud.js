        // ====================================================================
        // SINCRONIZZAZIONE DATI CON SUPABASE  (Fase 3)
        // ====================================================================
        // Quando l'utente è loggato con un household, inventario / lista spesa /
        // barcode vengono letti e scritti su Supabase (per household), con
        // localStorage come copia offline. Se non c'è login/household, l'app
        // continua a usare solo localStorage, esattamente come prima.
        //
        // Integrazione "a monte": avvolge le funzioni globali saveData e
        // rememberBarcode, così tutti i punti del codice che le chiamano
        // sincronizzano automaticamente, senza modifiche sparse.

        let fsCloudReady = false;   // true solo dopo il primo caricamento dal cloud
        let fsPushTimer = null;

        // -------- mappatura colonne DB <-> oggetti dell'app --------
        function fsNum(v) { return v == null ? null : Number(v); } // numeric arriva come stringa da PostgREST

        function fsMapInvFromDb(r) {
            return { id: r.id, name: r.name, location: r.location, qty: fsNum(r.qty), unit: r.unit,
                     expiry: r.expiry || '', expiryEstimated: !!r.expiry_estimated, addedAt: r.added_at || '',
                     buyQty: fsNum(r.buy_qty), category: r.category,
                     packs: (r.packs == null ? null : Number(r.packs)),
                     packSize: (r.pack_size == null ? null : Number(r.pack_size)),
                     packUnit: r.pack_unit || null };
        }
        function fsMapShopFromDb(r) {
            return { id: r.id, name: r.name, qty: fsNum(r.qty), unit: r.unit, location: r.location,
                     checked: !!r.checked, category: r.category, auto: !!r.auto };
        }
        function fsMapInvToDb(i) {
            return { id: i.id, household_id: fsHouseholdId, name: i.name, location: i.location || null,
                     qty: (i.qty == null ? null : Number(i.qty)), unit: i.unit || null,
                     expiry: (i.expiry || null), expiry_estimated: !!i.expiryEstimated, added_at: (i.addedAt || null),
                     buy_qty: (i.buyQty == null ? null : Number(i.buyQty)),
                     category: i.category || null,
                     packs: (i.packs == null ? null : Number(i.packs)),
                     pack_size: (i.packSize == null ? null : Number(i.packSize)),
                     pack_unit: i.packUnit || null };
        }
        function fsMapShopToDb(s) {
            return { id: s.id, household_id: fsHouseholdId, name: s.name,
                     qty: (s.qty == null ? null : Number(s.qty)), unit: s.unit || null,
                     location: s.location || null, checked: !!s.checked, category: s.category || null, auto: !!s.auto };
        }
        function fsMapSavedToDb(r) {
            return { id: r.id, household_id: fsHouseholdId, data: r, updated_at: new Date().toISOString() };
        }

        // -------- caricamento iniziale dal cloud (chiamato dopo il login) --------
        async function fsCloudLoad() {
            const c = (typeof fsSupabase === 'function') ? fsSupabase() : null;
            if (!c || !fsHouseholdId) return;
            try {
                const [invRes, shopRes, bcRes, savRes] = await Promise.all([
                    c.from('inventory').select('*').eq('household_id', fsHouseholdId),
                    c.from('shopping_list').select('*').eq('household_id', fsHouseholdId),
                    c.from('barcodes').select('*'),
                    c.from('saved_recipes').select('*').eq('household_id', fsHouseholdId)
                ]);
                if (invRes.error) throw invRes.error;
                if (shopRes.error) throw shopRes.error;

                inventory = (invRes.data || []).map(fsMapInvFromDb);
                shoppingList = (shopRes.data || []).map(fsMapShopFromDb);

                // Ricette salvate condivise (se la tabella esiste)
                if (!savRes.error && Array.isArray(savRes.data)) {
                    savedRecipes = savRes.data.map(r => ({ ...(r.data || {}), id: r.id }));
                }

                if (!bcRes.error && Array.isArray(bcRes.data)) {
                    bcRes.data.forEach(b => { barcodeCache[b.code] = { name: b.name, qty: fsNum(b.qty), unit: b.unit || '' }; });
                    if (typeof saveBarcodeCache === 'function') saveBarcodeCache();
                }

                if (typeof sanitizeIds === 'function') sanitizeIds();

                // Impostazioni condivise della casa (es. chiave Gemini)
                await fsLoadHouseholdSettings(c);

                // aggiorna la copia locale SENZA ri-sincronizzare nel cloud
                try {
                    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
                    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(shoppingList));
                    localStorage.setItem(STORAGE_KEYS.SAVED_RECIPES, JSON.stringify(savedRecipes));
                } catch (e) { /* quota piena: si ignora */ }

                fsCloudReady = true;  // da ora in poi è sicuro scrivere nel cloud
                if (typeof updateShoppingBadges === 'function') updateShoppingBadges();
                if (typeof switchTab === 'function') switchTab(typeof currentTab !== 'undefined' ? currentTab : 'inventory');
            } catch (err) {
                console.warn('[FrigoSmart] cloud load:', err);
                if (typeof showToast === 'function') showToast('Dati cloud non caricati: uso la copia locale.', 'warning');
            }
        }

        // -------- impostazioni condivise della casa (chiave/modello Gemini) --------
        async function fsLoadHouseholdSettings(c) {
            if (!c || !fsHouseholdId) return;
            try {
                const { data, error } = await c.from('household_settings')
                    .select('gemini_api_key, gemini_model').eq('household_id', fsHouseholdId).maybeSingle();
                if (error || !data) return;
                if (data.gemini_api_key) {
                    // La chiave personale del dispositivo ha la precedenza: applica la condivisa solo se manca.
                    const localKey = localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
                    if (!localKey) {
                        localStorage.setItem(STORAGE_KEYS.API_KEY, data.gemini_api_key);
                        if (data.gemini_model) localStorage.setItem(STORAGE_KEYS.API_MODEL, data.gemini_model);
                        if (typeof updateApiKeyStatusBadge === 'function') updateApiKeyStatusBadge();
                    }
                }
            } catch (e) { console.warn('[FrigoSmart] household settings load:', e); }
        }

        // Salva la chiave/modello Gemini a livello di casa, per tutti i membri.
        async function fsPushHouseholdGemini() {
            const c = (typeof fsSupabase === 'function') ? fsSupabase() : null;
            if (!c || !fsHouseholdId) return;
            const key = localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
            const model = localStorage.getItem(STORAGE_KEYS.API_MODEL) || '';
            if (!key) return;
            try {
                const { error } = await c.from('household_settings').upsert({
                    household_id: fsHouseholdId, gemini_api_key: key, gemini_model: model,
                    updated_at: new Date().toISOString()
                });
                if (error) throw error;
            } catch (e) { console.warn('[FrigoSmart] household settings push:', e); }
        }

        // -------- scrittura nel cloud (debounce) --------
        function fsCloudPush() {
            if (!fsCloudReady || !fsHouseholdId) return;   // guardia: mai prima del primo load
            clearTimeout(fsPushTimer);
            fsPushTimer = setTimeout(fsDoPush, 800);
        }

        async function fsDeleteMissing(table, localIds) {
            const c = fsSupabase();
            const { data, error } = await c.from(table).select('id').eq('household_id', fsHouseholdId);
            if (error) throw error;
            const keep = new Set(localIds);
            const toDelete = (data || []).map(r => r.id).filter(id => !keep.has(id));
            if (toDelete.length) {
                const { error: delErr } = await c.from(table).delete().eq('household_id', fsHouseholdId).in('id', toDelete);
                if (delErr) throw delErr;
            }
        }

        async function fsDoPush() {
            const c = (typeof fsSupabase === 'function') ? fsSupabase() : null;
            if (!c || !fsHouseholdId || !fsCloudReady) return;
            try {
                const invRows = inventory.map(fsMapInvToDb);
                const shopRows = shoppingList.map(fsMapShopToDb);
                const savRows = savedRecipes.map(fsMapSavedToDb);
                if (invRows.length) { const { error } = await c.from('inventory').upsert(invRows); if (error) throw error; }
                if (shopRows.length) { const { error } = await c.from('shopping_list').upsert(shopRows); if (error) throw error; }
                if (savRows.length) { const { error } = await c.from('saved_recipes').upsert(savRows); if (error) throw error; }
                // elimina dal cloud solo ciò che non è più presente in locale (nel proprio household)
                await fsDeleteMissing('inventory', inventory.map(i => i.id));
                await fsDeleteMissing('shopping_list', shoppingList.map(s => s.id));
                await fsDeleteMissing('saved_recipes', savedRecipes.map(r => r.id));
            } catch (err) {
                console.warn('[FrigoSmart] cloud push:', err);
                if (typeof showToast === 'function') showToast('Sincronizzazione cloud non riuscita (dati salvati in locale).', 'warning');
            }
        }

        async function fsCloudPushBarcode(code) {
            const c = (typeof fsSupabase === 'function') ? fsSupabase() : null;
            if (!c || !fsHouseholdId) return;   // barcode condivisi nella casa (anche senza login)
            const b = barcodeCache[code];
            if (!b) return;
            try {
                await c.from('barcodes').upsert({ code: code, name: b.name, qty: (b.qty == null ? null : Number(b.qty)), unit: b.unit || null });
            } catch (err) { console.warn('[FrigoSmart] barcode push:', err); }
        }

        // -------- aggancio alle funzioni esistenti (wrapping) --------
        if (typeof saveData === 'function') {
            const _fsOrigSaveData = saveData;
            saveData = function () { _fsOrigSaveData.apply(this, arguments); fsCloudPush(); };
        }
        if (typeof rememberBarcode === 'function') {
            const _fsOrigRememberBarcode = rememberBarcode;
            rememberBarcode = function (code, data) { _fsOrigRememberBarcode(code, data); fsCloudPushBarcode(code); };
        }

        // -------- accesso aperto: carica la casa condivisa senza login --------
        if (typeof OPEN_ACCESS !== 'undefined' && OPEN_ACCESS) {
            window.addEventListener('load', () => {
                try {
                    fsHouseholdId = SHARED_HOUSEHOLD_ID;
                    localStorage.setItem(HOUSEHOLD_KEY, fsHouseholdId);
                } catch (e) {}
                if (typeof fsCloudLoad === 'function') fsCloudLoad();
            });
        }
