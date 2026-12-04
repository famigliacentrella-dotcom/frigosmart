        // GESTIONE CHIAVE API GOOGLE AI STUDIO
        // ====================================================================
        function getStoredApiKey() {
            return (localStorage.getItem(STORAGE_KEYS.API_KEY) || '').trim();
        }

        function getStoredApiModel() {
            return localStorage.getItem(STORAGE_KEYS.API_MODEL) || 'gemini-2.5-flash';
        }

        function getStoredApiProvider() {
            return localStorage.getItem(STORAGE_KEYS.API_PROVIDER) || 'gemini';
        }
        function getStoredClaudeKey() {
            return (localStorage.getItem(STORAGE_KEYS.CLAUDE_KEY) || '').trim();
        }
        function getStoredClaudeModel() {
            return localStorage.getItem(STORAGE_KEYS.CLAUDE_MODEL) || 'claude-3-5-sonnet-latest';
        }
        // Chiave del provider attivo (per badge e controlli "serve la chiave")
        function getActiveApiKey() {
            return getStoredApiProvider() === 'claude' ? getStoredClaudeKey() : getStoredApiKey();
        }

        function updateApiKeyStatusBadge() {
            const dot = document.getElementById('api-status-dot');
            if (!dot) return;
            const hasKey = getActiveApiKey().length > 0;
            dot.className = hasKey
                ? 'w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0'
                : 'w-2 h-2 rounded-full bg-amber-500 flex-shrink-0';
        }

        function openApiSettingsModal() {
            document.getElementById('api-provider-select').value = getStoredApiProvider();
            document.getElementById('api-key-input').value = getStoredApiKey();
            document.getElementById('api-key-input').type = 'password';
            document.getElementById('api-key-eye-icon').className = 'fa-solid fa-eye text-sm';
            document.getElementById('api-model-select').value = getStoredApiModel();
            document.getElementById('claude-key-input').value = getStoredClaudeKey();
            document.getElementById('claude-key-input').type = 'password';
            document.getElementById('claude-key-eye-icon').className = 'fa-solid fa-eye text-sm';
            document.getElementById('claude-model-select').value = getStoredClaudeModel();
            applyProviderVisibility();
            const statusBox = document.getElementById('api-test-status');
            statusBox.classList.add('hidden');
            statusBox.textContent = '';
            document.getElementById('api-settings-modal').classList.remove('hidden');
        }

        function applyProviderVisibility() {
            const prov = document.getElementById('api-provider-select').value;
            document.getElementById('gemini-settings').classList.toggle('hidden', prov !== 'gemini');
            document.getElementById('claude-settings').classList.toggle('hidden', prov !== 'claude');
        }
        function onProviderChange() {
            applyProviderVisibility();
            const statusBox = document.getElementById('api-test-status');
            if (statusBox) statusBox.classList.add('hidden');
        }
        function toggleClaudeKeyVisibility() {
            const input = document.getElementById('claude-key-input');
            const icon = document.getElementById('claude-key-eye-icon');
            if (input.type === 'password') { input.type = 'text'; icon.className = 'fa-solid fa-eye-slash text-sm'; }
            else { input.type = 'password'; icon.className = 'fa-solid fa-eye text-sm'; }
        }

        function closeApiSettingsModal() {
            document.getElementById('api-settings-modal').classList.add('hidden');
        }

        function toggleApiKeyVisibility() {
            const input = document.getElementById('api-key-input');
            const icon = document.getElementById('api-key-eye-icon');
            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fa-solid fa-eye-slash text-sm';
            } else {
                input.type = 'password';
                icon.className = 'fa-solid fa-eye text-sm';
            }
        }

        function saveApiSettings() {
            const provider = document.getElementById('api-provider-select').value;
            localStorage.setItem(STORAGE_KEYS.API_PROVIDER, provider);
            // Salva entrambi i provider, così cambiando non si perde nulla.
            const gKey = document.getElementById('api-key-input').value.trim();
            if (gKey) localStorage.setItem(STORAGE_KEYS.API_KEY, gKey); else localStorage.removeItem(STORAGE_KEYS.API_KEY);
            localStorage.setItem(STORAGE_KEYS.API_MODEL, document.getElementById('api-model-select').value);
            const cKey = document.getElementById('claude-key-input').value.trim();
            if (cKey) localStorage.setItem(STORAGE_KEYS.CLAUDE_KEY, cKey); else localStorage.removeItem(STORAGE_KEYS.CLAUDE_KEY);
            localStorage.setItem(STORAGE_KEYS.CLAUDE_MODEL, document.getElementById('claude-model-select').value);
            updateApiKeyStatusBadge();
            // Condivide la chiave/modello Gemini con la casa (se loggato in una casa).
            if (gKey && typeof fsHouseholdId !== 'undefined' && fsHouseholdId && typeof fsPushHouseholdGemini === 'function') {
                fsPushHouseholdGemini();
            }
            closeApiSettingsModal();
            const label = provider === 'claude' ? 'Anthropic Claude' : 'Google Gemini';
            showToast('Impostazioni salvate. Provider attivo: ' + label + '.');
        }

        function removeApiKey() {
            const provider = document.getElementById('api-provider-select').value;
            if (provider === 'claude') {
                localStorage.removeItem(STORAGE_KEYS.CLAUDE_KEY);
                document.getElementById('claude-key-input').value = '';
            } else {
                localStorage.removeItem(STORAGE_KEYS.API_KEY);
                document.getElementById('api-key-input').value = '';
            }
            updateApiKeyStatusBadge();
            const statusBox = document.getElementById('api-test-status');
            statusBox.className = 'p-2.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600';
            statusBox.textContent = 'Chiave API rimossa dal browser.';
            statusBox.classList.remove('hidden');
            showToast('Chiave API rimossa.', 'info');
        }

        async function testApiConnection() {
            const provider = document.getElementById('api-provider-select').value;
            const statusBox = document.getElementById('api-test-status');
            const btn = document.getElementById('btn-test-api');

            statusBox.className = 'p-2.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700';
            statusBox.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Verifica connessione in corso...';
            statusBox.classList.remove('hidden');
            btn.disabled = true;

            try {
                let model;
                if (provider === 'claude') {
                    const key = document.getElementById('claude-key-input').value.trim();
                    model = document.getElementById('claude-model-select').value;
                    if (!key) throw new Error('Inserisci la chiave API Anthropic.');
                    const res = await fetch('https://api.anthropic.com/v1/messages', {
                        method: 'POST',
                        headers: {
                            'content-type': 'application/json',
                            'x-api-key': key,
                            'anthropic-version': '2023-06-01',
                            'anthropic-dangerous-direct-browser-access': 'true'
                        },
                        body: JSON.stringify({ model: model, max_tokens: 16, messages: [{ role: 'user', content: 'Rispondi solo: OK' }] })
                    });
                    if (!res.ok) {
                        const errData = await res.json().catch(() => ({}));
                        throw new Error(errData?.error?.message || ('Errore HTTP ' + res.status));
                    }
                    statusBox.className = 'p-2.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
                    statusBox.innerHTML = `<i class="fa-solid fa-circle-check mr-1.5"></i>Connessione riuscita con <strong>${model}</strong>! Ricorda di cliccare Salva.`;
                    return;
                }
                const key = document.getElementById('api-key-input').value.trim();
                model = document.getElementById('api-model-select').value;
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
                const res = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
                    body: JSON.stringify({ contents: [{ parts: [{ text: 'Rispondi solo: OK' }] }] })
                });
                if (!res.ok) {
                    const errData = await res.json().catch(() => ({}));
                    throw new Error(errData?.error?.message || `Errore HTTP ${res.status}`);
                }
                statusBox.className = 'p-2.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
                statusBox.innerHTML = `<i class="fa-solid fa-circle-check mr-1.5"></i>Connessione riuscita con <strong>${model}</strong>! Ricorda di cliccare Salva.`;
            } catch (err) {
                statusBox.className = 'p-2.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200';
                statusBox.innerHTML = `<i class="fa-solid fa-circle-xmark mr-1.5"></i>Connessione fallita: ${escapeHtml(err.message)}`;
            } finally {
                btn.disabled = false;
            }
        }

        // Modelli di riserva provati automaticamente se quello scelto risponde 404
        // (modello non disponibile per quella chiave/versione API).
        const GEMINI_MODEL_FALLBACKS = ['gemini-flash-latest', 'gemini-2.0-flash', 'gemini-2.5-flash'];

        // Punto d'ingresso unico: instrada verso Gemini o Claude in base al
        // provider scelto, ma restituisce SEMPRE un risultato in formato Gemini
        // ({candidates:[{content:{parts:[{text}]}}]}) così i chiamanti non cambiano.
        async function callAI(payload, maxRetries = 4) {
            if (getStoredApiProvider() === 'claude') return await callClaude(payload, maxRetries);
            return await callGeminiWithBackoff(payload, maxRetries);
        }

        // Converte lo schema in stile Gemini (tipi MAIUSCOLI) in JSON Schema
        // standard (tipi minuscoli) per lo strumento di Claude.
        function geminiSchemaToJsonSchema(node) {
            if (!node || typeof node !== 'object') return node;
            const out = {};
            if (node.type) out.type = String(node.type).toLowerCase();
            if (node.description) out.description = node.description;
            if (node.enum) out.enum = node.enum.slice();
            if (node.properties) {
                out.properties = {};
                for (const k in node.properties) out.properties[k] = geminiSchemaToJsonSchema(node.properties[k]);
            }
            if (node.items) out.items = geminiSchemaToJsonSchema(node.items);
            if (node.required) out.required = node.required.slice();
            return out;
        }

        async function callClaude(payload, maxRetries = 4) {
            const apiKey = getStoredClaudeKey();
            const model = getStoredClaudeModel();
            if (!apiKey) { const e = new Error('API_KEY_ERROR'); e.code = 'API_KEY_ERROR'; throw e; }

            // Traduce il payload (stile Gemini) in una richiesta Anthropic.
            const system = (payload.systemInstruction?.parts || []).map(p => p.text).filter(Boolean).join('\n');
            const srcParts = payload.contents?.[0]?.parts || [];
            const content = srcParts.map(p => {
                if (p.text) return { type: 'text', text: p.text };
                if (p.inlineData) return { type: 'image', source: { type: 'base64', media_type: p.inlineData.mimeType, data: p.inlineData.data } };
                return null;
            }).filter(Boolean);

            const schema = payload.generationConfig?.responseSchema;
            const body = {
                model: model,
                max_tokens: 4096,
                messages: [{ role: 'user', content: content }]
            };
            if (system) body.system = system;
            if (schema) {
                body.tools = [{ name: 'fornisci_risultato', description: 'Restituisci il risultato richiesto nel formato indicato.', input_schema: geminiSchemaToJsonSchema(schema) }];
                body.tool_choice = { type: 'tool', name: 'fornisci_risultato' };
            }

            let delay = 1500;
            for (let attempt = 0; attempt <= maxRetries; attempt++) {
                try {
                    const res = await fetch('https://api.anthropic.com/v1/messages', {
                        method: 'POST',
                        headers: {
                            'content-type': 'application/json',
                            'x-api-key': apiKey,
                            'anthropic-version': '2023-06-01',
                            'anthropic-dangerous-direct-browser-access': 'true'
                        },
                        body: JSON.stringify(body)
                    });
                    if (res.status === 401 || res.status === 403) {
                        const e = new Error('API_KEY_ERROR'); e.code = 'API_KEY_ERROR'; throw e;
                    }
                    if (res.status === 404) {
                        const e = new Error('Il modello Claude selezionato non è disponibile per la tua chiave (404). Scegli un altro modello nelle Impostazioni.');
                        e.code = 'MODEL_ERROR'; throw e;
                    }
                    if (!res.ok) {
                        if (attempt < maxRetries && (res.status === 429 || res.status >= 500)) {
                            await new Promise(r => setTimeout(r, delay)); delay *= 2; continue;
                        }
                        const ej = await res.json().catch(() => ({}));
                        const sc = res.status;
                        let msg = ej?.error?.message;
                        if (!msg) {
                            if (sc === 529 || sc >= 500) msg = 'Servizio AI temporaneamente non disponibile (' + sc + '). Riprova tra poco.';
                            else if (sc === 429) msg = 'Limite di richieste raggiunto (429). Attendi e riprova.';
                            else msg = 'Errore API (' + sc + ')';
                        }
                        throw new Error(msg);
                    }
                    const data = await res.json();
                    const blocks = data.content || [];
                    const tool = blocks.find(b => b.type === 'tool_use');
                    let text;
                    if (tool && tool.input !== undefined) {
                        text = JSON.stringify(tool.input);
                    } else {
                        text = blocks.filter(b => b.type === 'text').map(b => b.text).join('').trim();
                    }
                    return { candidates: [{ content: { parts: [{ text: text }] }, finishReason: data.stop_reason || 'stop' }] };
                } catch (err) {
                    if (err.code === 'API_KEY_ERROR' || err.code === 'MODEL_ERROR') throw err;
                    if (attempt < maxRetries) { await new Promise(r => setTimeout(r, delay)); delay *= 2; continue; }
                    throw err;
                }
            }
        }

        async function callGeminiWithBackoff(payload, maxRetries = 4) {
            const apiKey = getStoredApiKey();
            const chosen = getStoredApiModel();
            const models = [chosen, ...GEMINI_MODEL_FALLBACKS.filter(m => m !== chosen)];
            let got404 = false;
            let lastErr = null;

            for (let mi = 0; mi < models.length; mi++) {
                const model = models[mi];
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
                let delay = 1500;
                let tryNextModel = false;

                for (let attempt = 0; attempt <= maxRetries; attempt++) {
                    try {
                        const res = await fetch(apiUrl, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
                            body: JSON.stringify(payload)
                        });
                        if (res.status === 403 || res.status === 400) {
                            const err = new Error('API_KEY_ERROR');
                            err.code = 'API_KEY_ERROR';
                            throw err;
                        }
                        if (res.status === 404) {
                            // Modello non trovato: passa al prossimo di riserva.
                            got404 = true;
                            tryNextModel = true;
                            break;
                        }
                        if (!res.ok) {
                            if (attempt < maxRetries && (res.status === 429 || res.status >= 500)) {
                                await new Promise(r => setTimeout(r, delay));
                                delay *= 2;
                                continue;
                            }
                            const sc = res.status;
                            let msg;
                            if (sc === 503) msg = 'I server dell\'AI sono sovraccarichi in questo momento (503). Riprova tra qualche minuto.';
                            else if (sc === 429) msg = 'Troppe richieste o limite gratuito raggiunto (429). Attendi qualche minuto e riprova.';
                            else if (sc >= 500) msg = 'Servizio AI temporaneamente non disponibile (' + sc + '). Riprova tra poco.';
                            else msg = 'Errore API (' + sc + ')';
                            throw new Error(msg);
                        }
                        const json = await res.json();
                        // Se ha funzionato un modello diverso da quello salvato, aggiornalo.
                        if (model !== chosen) {
                            try { localStorage.setItem(STORAGE_KEYS.API_MODEL, model); } catch (e) {}
                            if (typeof showToast === 'function') showToast('Modello impostato su ' + model + ' (quello precedente non era disponibile).', 'info');
                        }
                        return json;
                    } catch (err) {
                        if (err.code === 'API_KEY_ERROR') throw err;
                        if (attempt < maxRetries) {
                            await new Promise(r => setTimeout(r, delay));
                            delay *= 2;
                            continue;
                        }
                        lastErr = err;
                        tryNextModel = true;
                        break;
                    }
                }
                if (!tryNextModel) break;
            }

            if (got404 && !lastErr) {
                const e = new Error('Il modello di AI selezionato non è disponibile per la tua chiave (404). Apri le Impostazioni e prova un altro modello, oppure verifica la chiave di Google AI Studio.');
                e.code = 'MODEL_ERROR';
                throw e;
            }
            throw lastErr || new Error('Errore API.');
        }

        async function generateRecipe() {
            if (selectedMainIds.size === 0) {
                showToast('Seleziona almeno 1 ingrediente principale!', 'warning');
                return;
            }

            const autoPick = document.getElementById('auto-pick-toggle').checked;
            const servings = parseInt(document.getElementById('recipe-servings').value, 10);
            const filters = Array.from(selectedQuickFilters).join(', ') || 'Nessuno';
            const customPrompt = (document.getElementById('recipe-custom-prompt')?.value || '').trim();
            const mainItems = inventory.filter(i => selectedMainIds.has(i.id));

            const invSummary = inventory.map(i => {
                const days = getDaysUntilExpiry(i.expiry);
                const exp = days !== null ? (days <= 3 ? `IN SCADENZA (${days} gg)` : `scade tra ${days} gg`) : 'nessuna scadenza';
                return `- [ID: ${i.id}] ${i.name}: ${i.qty} ${i.unit} (${i.location}, ${exp})`;
            }).join('\n');

            const mcsRules = cookingMode === 'MCS' ? `
MODALITÀ OBBLIGATORIA: MONSIEUR CUISINE SMART (MCS).
Rispetta rigorosamente i limiti reali dell'MCS: boccale max 3L utili, temperatura 37°C-130°C (o "No calore"), velocità da 1 a 10 o Turbo, con la Farfalla NON superare MAI velocità 4.
Per OGNI passaggio in "procedimento", compila i campi mcs:
- programma: es. "Rosolare", "Impastare", "Cottura a vapore", "Frullare", "Cottura lenta", "Sous-vide", "Cuocere uova" oppure "" se manuale.
- tempo: es. "10 min" o "15 sec" o "".
- temperatura: es. "100°C", "120°C", "37°C", "No calore" o "".
- velocita: es. "Vel. 1", "Vel. 5", "Turbo" o "".
- antiorario: true se serve rotazione inversa per non tritare, altrimenti false.
- accessorio: es. "Farfalla (max vel. 4)", "Cestello vapore", "Cestello interno", "Spatola", "Misurino" o "".` : `
MODALITÀ: CUCINA TRADIZIONALE (fornelli/forno/padella). Lascia vuoti i campi mcs ("" e antiorario: false).`;

            const prompt = `Crea una ricetta gustosa e realistica in italiano per: ${selectedMealType}.
INGREDIENTI PRINCIPALI OBBLIGATORI:
${mainItems.map(i => `- [ID: ${i.id}] ${i.name} (${i.qty} ${i.unit})`).join('\n')}

INVENTARIO DISPONIBILE:
${invSummary}

OPZIONI:
- Porzioni: ${servings}
- Filtri richiesti: ${filters}
- Auto-aggiunta altri ingredienti: ${autoPick ? 'SI (usa ingredienti disponibili dando priorità a quelli IN SCADENZA, aggiungi solo 1-2 ingredienti extra se davvero necessari).' : 'NO (usa principalmente quelli scelti + basi essenziali).'}
${mcsRules}
- Per ogni ingrediente presente nell'inventario riporta esattamente il suo "inventoryId" (es. "inv_1") e usa unità compatibili (g, kg, ml, L, pz, conf). Se non è in inventario, lascia "inventoryId": "".
${customPrompt ? `\nRICHIESTA SPECIALE DELL'UTENTE:\n${customPrompt}` : ''}`;

            const payload = {
                contents: [{ parts: [{ text: prompt }] }],
                systemInstruction: {
                    parts: [{ text: "Sei uno chef italiano esperto di cucina anti-spreco e di robot da cucina Monsieur Cuisine Smart. Rispondi esclusivamente con il JSON richiesto." }]
                },
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "OBJECT",
                        properties: {
                            titolo: { type: "STRING" },
                            descrizione: { type: "STRING" },
                            tempoMinuti: { type: "INTEGER" },
                            difficolta: { type: "STRING" },
                            porzioni: { type: "INTEGER" },
                            ingredienti: {
                                type: "ARRAY",
                                items: {
                                    type: "OBJECT",
                                    properties: {
                                        nome: { type: "STRING" },
                                        quantita: { type: "NUMBER" },
                                        unita: { type: "STRING" },
                                        inventoryId: { type: "STRING" }
                                    },
                                    required: ["nome", "quantita", "unita", "inventoryId"]
                                }
                            },
                            procedimento: {
                                type: "ARRAY",
                                items: {
                                    type: "OBJECT",
                                    properties: {
                                        testo: { type: "STRING" },
                                        programma: { type: "STRING" },
                                        tempo: { type: "STRING" },
                                        temperatura: { type: "STRING" },
                                        velocita: { type: "STRING" },
                                        antiorario: { type: "BOOLEAN" },
                                        accessorio: { type: "STRING" }
                                    },
                                    required: ["testo", "programma", "tempo", "temperatura", "velocita", "antiorario", "accessorio"]
                                }
                            }
                        },
                        required: ["titolo", "descrizione", "tempoMinuti", "difficolta", "porzioni", "ingredienti", "procedimento"]
                    }
                }
            };

            document.getElementById('recipe-empty-state').classList.add('hidden');
            document.getElementById('recipe-result-card').classList.add('hidden');
            document.getElementById('loading-subtitle').textContent = cookingMode === 'MCS'
                ? 'Calcolo programmi, temperature, velocità e accessori per Monsieur Cuisine Smart...'
                : 'Calcolo dosi, tempi e rimanenze dal tuo inventario...';
            document.getElementById('recipe-loading-state').classList.remove('hidden');
            document.getElementById('btn-generate-recipe').disabled = true;

            try {
                const result = await callAI(payload);
                const cand = result?.candidates?.[0];
                const text = cand?.content?.parts?.[0]?.text;
                if (!text) {
                    const reason = cand?.finishReason || result?.promptFeedback?.blockReason || '';
                    throw new Error('Risposta AI vuota' + (reason ? ' (' + reason + ')' : '') + '. Riprova, riduci i filtri o cambia modello nelle Impostazioni.');
                }

                let parsed;
                try { parsed = JSON.parse(text); }
                catch (e) { throw new Error('La risposta dell\'AI non è in formato leggibile. Riprova.'); }
                const recipe = normalizeRecipe({ ...parsed, mode: cookingMode, mealType: selectedMealType });
                if (!recipe) throw new Error('La risposta dell\'AI non contiene una ricetta valida. Riprova.');

                currentGeneratedRecipe = recipe;
                recipeAlreadyDeducted = false;
                renderGeneratedRecipe(recipe);
                showToast('Ricetta generata con successo!');
            } catch (err) {
                console.error(err);
                if (err.code === 'API_KEY_ERROR') {
                    showToast('Chiave API mancante o non valida. Inserisci la tua chiave gratuita di Google AI Studio nelle Impostazioni.', 'error');
                    openApiSettingsModal();
                } else if (err.code === 'MODEL_ERROR') {
                    showToast(err.message, 'error');
                    openApiSettingsModal();
                } else {
                    showToast((err && err.message) ? ('Errore: ' + err.message) : 'Errore nella generazione della ricetta. Riprova tra poco.', 'error');
                }
                document.getElementById('recipe-empty-state').classList.remove('hidden');
            } finally {
                document.getElementById('recipe-loading-state').classList.add('hidden');
                document.getElementById('btn-generate-recipe').disabled = false;
            }
        }

        function analyzeRecipeIngredients(recipe) {
            return recipe.ingredienti.map(ing => {
                let invItem = ing.inventoryId ? inventory.find(i => i.id === ing.inventoryId) : null;
                if (!invItem) {
                    const norm = ing.nome.toLowerCase().trim();
                    invItem = inventory.find(i => i.name.toLowerCase().includes(norm) || norm.includes(i.name.toLowerCase()));
                }

                if (!invItem) {
                    return {
                        ...ing, status: 'missing', invItem: null,
                        missingQty: ing.quantita, missingUnit: ing.unita,
                        message: `Mancante — servono ${formatQty(ing.quantita)} ${ing.unita}`
                    };
                }

                const reqBase = toBaseUnit(ing.quantita, ing.unita);
                const invBase = toBaseUnit(invItem.qty, invItem.unit);

                if (reqBase.base === invBase.base) {
                    const diff = invBase.qty - reqBase.qty;
                    if (diff >= -0.001) {
                        return {
                            ...ing, status: 'ok', invItem,
                            usedInInvUnit: fromBaseUnit(reqBase.qty, invItem.unit),
                            message: `Disponibile (${formatSmartBase(invBase.qty, invBase.base)}) → Restano ${formatSmartBase(Math.max(0, diff), invBase.base)}`
                        };
                    } else {
                        const missBase = Math.abs(diff);
                        return {
                            ...ing, status: 'insufficient', invItem,
                            usedInInvUnit: invItem.qty,
                            missingQty: formatQty(fromBaseUnit(missBase, ing.unita)), missingUnit: ing.unita,
                            message: `Parziale: hai ${formatSmartBase(invBase.qty, invBase.base)}, mancano ${formatSmartBase(missBase, reqBase.base)}`
                        };
                    }
                } else {
                    return {
                        ...ing, status: 'ok', invItem, usedInInvUnit: 0,
                        message: `In inventario: ${formatQty(invItem.qty)} ${invItem.unit}`
                    };
                }
            });
        }

        function renderGeneratedRecipe(recipe) {
            currentRecipeAnalysis = analyzeRecipeIngredients(recipe);

            const isMcs = recipe.mode === 'MCS';
            document.getElementById('res-header-bg').className = isMcs
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white';

            document.getElementById('res-mcs-badge').classList.toggle('hidden', !isMcs);
            document.getElementById('res-meal-badge').textContent = recipe.mealType || 'Pasto';
            document.getElementById('res-title').textContent = recipe.titolo;
            document.getElementById('res-desc').textContent = recipe.descrizione;
            document.getElementById('res-time').innerHTML = `<i class="fa-regular fa-clock mr-1"></i>${recipe.tempoMinuti} min`;
            document.getElementById('res-diff').innerHTML = `<i class="fa-solid fa-signal mr-1"></i>${escapeHtml(recipe.difficolta)}`;
            document.getElementById('res-servings').innerHTML = `<i class="fa-solid fa-users mr-1"></i>${recipe.porzioni} porz.`;

            const missingItems = currentRecipeAnalysis.filter(a => a.status !== 'ok');
            document.getElementById('btn-add-all-missing').classList.toggle('hidden', missingItems.length === 0);

            document.getElementById('res-ingredients-list').innerHTML = currentRecipeAnalysis.map((item, idx) => {
                if (item.status === 'ok') {
                    return `
                        <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-between gap-2">
                            <div>
                                <p class="text-sm font-bold text-slate-800 flex items-center gap-2">
                                    <i class="fa-solid fa-circle-check text-emerald-600"></i>
                                    ${escapeHtml(item.nome)} <span class="font-normal text-slate-600">(${formatQty(item.quantita)} ${escapeHtml(item.unita)})</span>
                                </p>
                                <p class="text-xs font-medium text-emerald-700 mt-0.5 ml-6">${escapeHtml(item.message)}</p>
                            </div>
                        </div>`;
                }
                const isPartial = item.status === 'insufficient';
                const boxCls = isPartial ? 'bg-amber-50/80 border-amber-200' : 'bg-rose-50/80 border-rose-200';
                const iconCls = isPartial ? 'fa-triangle-exclamation text-amber-600' : 'fa-circle-xmark text-rose-600';
                const txtCls = isPartial ? 'text-amber-800' : 'text-rose-700';
                return `
                    <div class="p-3 rounded-xl ${boxCls} border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <p class="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <i class="fa-solid ${iconCls}"></i>
                                ${escapeHtml(item.nome)} <span class="font-normal text-slate-600">(${formatQty(item.quantita)} ${escapeHtml(item.unita)})</span>
                            </p>
                            <p class="text-xs font-semibold ${txtCls} mt-0.5 ml-6">${escapeHtml(item.message)}</p>
                        </div>
                        <button onclick="addSingleMissingToShopping(${idx})" class="self-start sm:self-center px-2.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold flex items-center gap-1 flex-shrink-0">
                            <i class="fa-solid fa-cart-plus text-emerald-600"></i> + Spesa
                        </button>
                    </div>`;
            }).join('');

            // Procedimento con Badge MCS
            document.getElementById('res-steps-list').innerHTML = recipe.procedimento.map((step, i) => {
                const badges = [];
                if (isMcs) {
                    if (step.programma) badges.push(`<span class="px-2 py-0.5 rounded-md bg-violet-100 text-violet-800 font-bold text-[11px]"><i class="fa-solid fa-microchip mr-1"></i>${escapeHtml(step.programma)}</span>`);
                    if (step.tempo) badges.push(`<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]"><i class="fa-regular fa-clock mr-1"></i>${escapeHtml(step.tempo)}</span>`);
                    if (step.temperatura) badges.push(`<span class="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 font-bold text-[11px]"><i class="fa-solid fa-temperature-half mr-1"></i>${escapeHtml(step.temperatura)}</span>`);
                    if (step.velocita) badges.push(`<span class="px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 font-bold text-[11px]"><i class="fa-solid fa-gauge-high mr-1"></i>${escapeHtml(step.velocita)}</span>`);
                    if (step.antiorario) badges.push(`<span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-[11px]">🔄 Antiorario</span>`);
                    if (step.accessorio) badges.push(`<span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[11px]">${step.accessorio.toLowerCase().includes('farfalla') ? '🦋 ' : '🔧 '}${escapeHtml(step.accessorio)}</span>`);
                }
                const badgeRow = badges.length > 0 ? `<div class="flex flex-wrap gap-1.5 mt-2">${badges.join('')}</div>` : '';
                return `
                    <li class="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex gap-3 items-start">
                        <span class="w-6 h-6 rounded-full ${isMcs ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'} font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">${i + 1}</span>
                        <div class="flex-1">
                            <p class="leading-relaxed text-slate-700">${escapeHtml(step.testo || step)}</p>
                            ${badgeRow}
                        </div>
                    </li>`;
            }).join('');

            const btnDeduct = document.getElementById('btn-cook-deduct');
            btnDeduct.disabled = recipeAlreadyDeducted;
            btnDeduct.innerHTML = recipeAlreadyDeducted
                ? `<i class="fa-solid fa-check"></i><span>Già scalata</span>`
                : `<i class="fa-solid fa-check-double"></i><span>Ho cucinato! Scala</span>`;

            document.getElementById('recipe-empty-state').classList.add('hidden');
            document.getElementById('recipe-result-card').classList.remove('hidden');
            updateRecipeSaveNote();
        }

        // Avviso sotto la ricetta: ricorda di salvare, o conferma il salvataggio.
        function updateRecipeSaveNote() {
            const note = document.getElementById('res-save-note');
            if (!note) return;
            if (!currentGeneratedRecipe) { note.classList.add('hidden'); return; }
            const saved = savedRecipes.some(r => r.titolo === currentGeneratedRecipe.titolo && r.mode === currentGeneratedRecipe.mode);
            if (saved) {
                note.className = 'mt-2 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200';
                note.innerHTML = '<i class="fa-solid fa-circle-check"></i><span>Ricetta salvata: la trovi nella scheda <strong>Salvate</strong>.</span>';
            } else {
                note.className = 'mt-2 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200';
                note.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i><span>Ricetta <strong>non ancora salvata</strong> — premi <strong>Salva Ricetta</strong> per tenerla, altrimenti si perde cambiando scheda.</span>';
            }
            note.classList.remove('hidden');
        }

        function addSingleMissingToShopping(idx) {
            const item = currentRecipeAnalysis[idx];
            if (item) quickAddToShopping(item.nome, item.missingQty, item.missingUnit, 'Frigo');
        }

        function addAllMissingToShopping() {
            const missing = currentRecipeAnalysis.filter(a => a.status !== 'ok');
            missing.forEach(item => {
                shoppingList.push({
                    id: 'shop_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                    name: item.nome, qty: item.missingQty, unit: item.missingUnit, location: 'Frigo', checked: false
                });
            });
            saveData();
            showToast(`${missing.length} ingredienti aggiunti alla Lista Spesa!`);
        }

        function deductRecipeFromInventory() {
            if (!currentGeneratedRecipe || recipeAlreadyDeducted) return;
            let count = 0;
            const finished = [];
            currentRecipeAnalysis.forEach(item => {
                if (item.invItem && item.usedInInvUnit > 0) {
                    const idx = inventory.findIndex(i => i.id === item.invItem.id);
                    if (idx !== -1) {
                        const rem = parseFloat((inventory[idx].qty - item.usedInInvUnit).toFixed(2));
                        if (rem <= 0.01) {
                            const gone = inventory.splice(idx, 1)[0];
                            selectedMainIds.delete(gone.id);
                            if (autoAddFinishedToShopping(gone, gone.qty)) finished.push(gone.name);
                        } else inventory[idx].qty = rem;
                        count++;
                    }
                }
            });
            recipeAlreadyDeducted = true;
            saveData();
            renderGeneratedRecipe(currentGeneratedRecipe);
            renderRecipeIngredientSelectors();
            showToast(`Ingredienti scalati dal frigo (${count} aggiornati)!`);
            if (finished.length > 0) {
                showToast(`Finiti e aggiunti alla Lista Spesa: ${finished.join(', ')}`, 'info');
            }
        }

        function saveCurrentRecipeOnly() {
            if (!currentGeneratedRecipe) return;
            const exists = savedRecipes.find(r => r.titolo === currentGeneratedRecipe.titolo && r.mode === currentGeneratedRecipe.mode);
            if (!exists) {
                savedRecipes.unshift({ ...currentGeneratedRecipe, id: 'rec_' + Date.now() });
                saveData();
                showToast('Ricetta salvata nel tuo archivio!');
            } else {
                showToast('Questa ricetta è già salvata.', 'info');
            }
            updateRecipeSaveNote();
        }

        // ====================================================================
