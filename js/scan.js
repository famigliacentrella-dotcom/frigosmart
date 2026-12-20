        // ====================================================================
        // SCANSIONE RICETTA SCRITTA A MANO (AI vision con Gemini)
        // ====================================================================
        function fileToBase64(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve((reader.result + '').split(',')[1]); // toglie "data:...;base64,"
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        }

        const SCAN_RECIPE_SCHEMA = {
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
        };

        async function scanHandwrittenRecipe(file) {
            if (!file) return;
            const isImage = file.type && file.type.startsWith('image/');
            const isPdf = file.type === 'application/pdf';
            if (!isImage && !isPdf) { showToast('Seleziona una foto o un PDF della ricetta.', 'error'); return; }
            // Limite prudente: l'invio inline all'AI ha un tetto di dimensione.
            if (file.size && file.size > 12 * 1024 * 1024) {
                showToast('File troppo grande (max ~12 MB). Usa una foto più leggera o un PDF di poche pagine.', 'error');
                return;
            }
            if (!getActiveApiKey()) {
                showToast('Serve la chiave API: inseriscila nelle Impostazioni.', 'error');
                openApiSettingsModal();
                return;
            }

            document.getElementById('recipe-empty-state')?.classList.add('hidden');
            document.getElementById('recipe-result-card')?.classList.add('hidden');
            const sub = document.getElementById('loading-subtitle');
            if (sub) sub.textContent = isPdf
                ? 'Leggo la ricetta dal PDF e la trasformo in formato digitale...'
                : 'Leggo la ricetta dalla foto e la trasformo in formato digitale...';
            document.getElementById('recipe-loading-state')?.classList.remove('hidden');
            const scanBtn = document.getElementById('btn-scan-recipe');
            if (scanBtn) scanBtn.disabled = true;

            try {
                const b64 = await fileToBase64(file);
                const prompt = `Questo ${isPdf ? 'PDF' : 'immagine'} contiene una RICETTA DI CUCINA, scritta a mano o stampata (magari tramandata in famiglia). Leggila con attenzione e trascrivila in italiano in formato strutturato.
- Se il documento contiene più ricette, trascrivi quella principale/più completa (una sola).
- Estrai: titolo, una breve descrizione, tempo in minuti (stima se assente), difficoltà (Facile/Media/Difficile), porzioni (stima se assente).
- Elenca gli ingredienti con nome, quantità (numero) e unità tra: g, kg, ml, L, pz, conf. Se una quantità non è leggibile, fai una stima ragionevole.
- Scrivi il procedimento passo per passo, un passaggio per voce, nel campo "testo". Lascia vuoti i campi del robot da cucina (programma, tempo, temperatura, velocita = ""; antiorario = false; accessorio = "").
- Per ogni ingrediente metti "inventoryId": "".
- Se l'immagine NON è una ricetta, restituisci il JSON con titolo "Non riconosciuta" e liste vuote.`;

                const payload = {
                    contents: [{ parts: [
                        { text: prompt },
                        { inlineData: { mimeType: file.type, data: b64 } }
                    ] }],
                    systemInstruction: { parts: [{ text: 'Sei un assistente che digitalizza ricette di cucina a partire da foto. Rispondi esclusivamente con il JSON richiesto.' }] },
                    generationConfig: { responseMimeType: 'application/json', responseSchema: SCAN_RECIPE_SCHEMA }
                };

                const result = await callAI(payload);
                const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (!text) throw new Error('Risposta vuota dall\'AI.');

                const parsed = JSON.parse(text);
                const mealType = (typeof selectedMealType !== 'undefined' ? selectedMealType : '') || 'Pranzo';
                const recipe = normalizeRecipe({ ...parsed, mode: 'Tradizionale', mealType: mealType });
                if (!recipe || !recipe.titolo || /non riconosciut/i.test(recipe.titolo)) {
                    throw new Error('Non sono riuscito a leggere una ricetta dalla foto. Riprova con un\'immagine più nitida e ben illuminata.');
                }

                currentGeneratedRecipe = recipe;
                recipeAlreadyDeducted = false;
                renderGeneratedRecipe(recipe);
                showToast('Ricetta digitalizzata! Controllala, poi salvala o condividila.');
            } catch (err) {
                console.error(err);
                if (err && err.code === 'API_KEY_ERROR') {
                    showToast('Chiave API mancante o non valida. Inseriscila nelle Impostazioni.', 'error');
                    openApiSettingsModal();
                } else if (err && err.code === 'MODEL_ERROR') {
                    showToast(err.message, 'error');
                    openApiSettingsModal();
                } else {
                    showToast((err && err.message) || 'Errore nella scansione. Riprova.', 'error');
                }
                document.getElementById('recipe-empty-state')?.classList.remove('hidden');
            } finally {
                document.getElementById('recipe-loading-state')?.classList.add('hidden');
                if (scanBtn) scanBtn.disabled = false;
            }
        }
