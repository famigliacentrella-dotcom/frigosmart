        // ====================================================================
        // RICETTE CONDIVISE (pool globale, solo utenti loggati)
        // ====================================================================
        // Le ricette condivise vengono caricate da Supabase e inserite in
        // RECIPE_LIBRARY con categoria "Condivise", così compaiono tra le
        // Ricette pronte per chiunque sia loggato. Lettura: tutti gli utenti
        // autenticati. Scrittura: solo a proprio nome (RLS).

        let sharedRecipesLoaded = false;

        function fsCleanRecipeForShare(r) {
            return {
                titolo: r.titolo || '',
                descrizione: r.descrizione || '',
                tempoMinuti: Number(r.tempoMinuti) || 0,
                difficolta: r.difficolta || 'Facile',
                porzioni: Number(r.porzioni) || 0,
                mode: r.mode || 'Tradizionale',
                mealType: r.mealType || '',
                tags: Array.isArray(r.tags) ? r.tags : [],
                ingredienti: (r.ingredienti || []).map(i => ({ nome: i.nome, quantita: i.quantita, unita: i.unita })),
                procedimento: (r.procedimento || []).map(s => (typeof s === 'string' ? { testo: s } : {
                    testo: s.testo || '', programma: s.programma || '', tempo: s.tempo || '',
                    temperatura: s.temperatura || '', velocita: s.velocita || '',
                    antiorario: !!s.antiorario, accessorio: s.accessorio || ''
                }))
            };
        }

        async function fsShareRecipe(recipe) {
            const c = (typeof fsSupabase === 'function') ? fsSupabase() : null;
            if (!c || typeof fsUser === 'undefined' || !fsUser) {
                throw new Error('Accedi (nuvola in alto) per condividere una ricetta.');
            }
            const clean = fsCleanRecipeForShare(recipe);
            if (!clean.titolo) throw new Error('La ricetta non ha un titolo.');
            const { error } = await c.from('shared_recipes').insert({
                recipe: clean,
                titolo: clean.titolo,
                shared_by: fsUser.id,
                shared_by_email: fsUser.email || null
            });
            if (error) throw error;
            await fsLoadSharedRecipes();
        }

        async function fsLoadSharedRecipes() {
            const c = (typeof fsSupabase === 'function') ? fsSupabase() : null;
            if (!c || typeof fsUser === 'undefined' || !fsUser || typeof RECIPE_LIBRARY === 'undefined') return;
            try {
                const { data, error } = await c.from('shared_recipes').select('*').order('created_at', { ascending: false });
                if (error) throw error;
                // rimuovi le condivise caricate in precedenza (evita duplicati)
                for (let i = RECIPE_LIBRARY.length - 1; i >= 0; i--) {
                    if (RECIPE_LIBRARY[i] && RECIPE_LIBRARY[i]._shared) RECIPE_LIBRARY.splice(i, 1);
                }
                (data || []).forEach(row => {
                    const rec = row.recipe || {};
                    RECIPE_LIBRARY.push({
                        id: 'shared_' + row.id,
                        titolo: rec.titolo || row.titolo || 'Ricetta condivisa',
                        descrizione: (rec.descrizione || '') + (row.shared_by_email ? '  ·  condivisa da ' + row.shared_by_email : ''),
                        tempoMinuti: Number(rec.tempoMinuti) || 0,
                        difficolta: rec.difficolta || 'Facile',
                        porzioni: Number(rec.porzioni) || 0,
                        mode: rec.mode || 'Tradizionale',
                        mealType: rec.mealType || '',
                        tags: Array.isArray(rec.tags) ? rec.tags : [],
                        pasti: ['Condivise'],
                        ingredienti: Array.isArray(rec.ingredienti) ? rec.ingredienti : [],
                        procedimento: Array.isArray(rec.procedimento) ? rec.procedimento : [],
                        _shared: true, _sharedId: row.id, _sharedBy: row.shared_by
                    });
                });
                sharedRecipesLoaded = true;
                if (typeof updateMealTypeCounts === 'function') updateMealTypeCounts();
                if (typeof renderLibraryMatches === 'function') renderLibraryMatches();
            } catch (err) {
                console.warn('[FrigoSmart] shared recipes:', err);
            }
        }

        async function fsUnshareRecipe(sharedId) {
            const c = (typeof fsSupabase === 'function') ? fsSupabase() : null;
            if (!c || !fsUser) throw new Error('Accedi per gestire le ricette condivise.');
            const { error } = await c.from('shared_recipes').delete().eq('id', sharedId);
            if (error) throw error;
            await fsLoadSharedRecipes();
        }

        // Condividi una ricetta salvata (chiamata dalla scheda "Salvate")
        async function shareSavedRecipe(id) {
            const rec = (typeof savedRecipes !== 'undefined') ? savedRecipes.find(r => r.id === id) : null;
            if (!rec) return;
            try {
                if (typeof showToast === 'function') showToast('Condivisione in corso...', 'info');
                await fsShareRecipe(rec);
                if (typeof showToast === 'function') showToast('Ricetta condivisa con tutte le case!');
            } catch (e) {
                if (typeof showToast === 'function') showToast(e.message || 'Errore nella condivisione', 'error');
            }
        }

        // Condividi la ricetta attualmente mostrata nel generatore
        async function shareCurrentRecipe() {
            if (typeof currentGeneratedRecipe === 'undefined' || !currentGeneratedRecipe) return;
            try {
                if (typeof showToast === 'function') showToast('Condivisione in corso...', 'info');
                await fsShareRecipe(currentGeneratedRecipe);
                if (typeof showToast === 'function') showToast('Ricetta condivisa con tutte le case!');
            } catch (e) {
                if (typeof showToast === 'function') showToast(e.message || 'Errore nella condivisione', 'error');
            }
        }
