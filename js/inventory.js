        // SCADENZE & CONVERSIONE UNITÀ (g<->kg, ml<->L)
        // ====================================================================
        function getDaysUntilExpiry(expiryStr) {
            if (!expiryStr) return null;
            const today = new Date(); today.setHours(0, 0, 0, 0);
            const exp = new Date(expiryStr + 'T00:00:00');
            return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
        }

        // ---- Data di oggi e aritmetica su date in formato YYYY-MM-DD ----
        function fsTodayISO() {
            const d = new Date();
            const off = d.getTimezoneOffset();
            const local = new Date(d.getTime() - off * 60000);
            return local.toISOString().slice(0, 10);
        }
        function fsAddDaysISO(isoStr, days) {
            const base = new Date((isoStr || fsTodayISO()) + 'T00:00:00');
            base.setDate(base.getDate() + days);
            const off = base.getTimezoneOffset();
            return new Date(base.getTime() - off * 60000).toISOString().slice(0, 10);
        }

        // ---- Conservazione stimata: giorni per categoria e posizione ----
        // Valori INDICATIVI di buona conservazione (non garanzie di sicurezza
        // alimentare). "Freezer GR" usa la colonna Freezer. Dove una posizione
        // non è sensata per la categoria, manca la voce: niente stima.
        const SHELF_LIFE = {
            carne:      { Frigo: 3,  Freezer: 180 },
            pesce:      { Frigo: 2,  Freezer: 90 },
            salumi:     { Frigo: 7,  Freezer: 60 },
            formaggi:   { Frigo: 10, Freezer: 120 },
            uova:       { Frigo: 21, Dispensa: 14 },
            ortaggi:    { Frigo: 7,  Freezer: 240, Dispensa: 5 },
            frutta:     { Frigo: 7,  Freezer: 300, Dispensa: 5 },
            panetteria: { Frigo: 3,  Freezer: 90,  Dispensa: 2 },
            pasta:      { Dispensa: 365 },
            conserve:   { Frigo: 5,  Dispensa: 365 },
            dolci:      { Frigo: 7,  Dispensa: 180 },
            condimenti: { Frigo: 60, Dispensa: 365 },
            bevande:    { Frigo: 15, Dispensa: 365 },
            surgelati:  { Freezer: 365 }
            // "altro" non è qui: per la categoria generica si usa il solo
            // metodo di conservazione (POSITION_DEFAULT qui sotto).
        };

        // Stima basata solo sulla POSIZIONE (metodo di conservazione), usata
        // quando la categoria è generica/"altro". Indicativa e modificabile.
        const POSITION_DEFAULT = { Frigo: 5, Freezer: 120, Dispensa: 180 };

        // Restituisce la scadenza stimata (YYYY-MM-DD) o '' se non calcolabile.
        // - categoria nota: giorni per categoria + posizione (se la coppia esiste);
        // - categoria generica ("altro" o sconosciuta): giorni per sola posizione.
        function estimateExpiryDate(category, location, addedStr) {
            const loc = location === 'Freezer GR' ? 'Freezer' : location;
            const table = SHELF_LIFE[category];
            const days = table ? table[loc] : POSITION_DEFAULT[loc];
            if (days == null) return '';
            return fsAddDaysISO(addedStr || fsTodayISO(), days);
        }

        function formatQty(val) {
            return Number.isInteger(val) ? val : parseFloat(Number(val).toFixed(2));
        }

        function toBaseUnit(qty, unit) {
            const u = (unit || '').toLowerCase().trim();
            if (u === 'kg') return { qty: qty * 1000, base: 'g' };
            if (u === 'g' || u === 'gr') return { qty: qty, base: 'g' };
            if (u === 'l' || u === 'lt') return { qty: qty * 1000, base: 'ml' };
            if (u === 'ml') return { qty: qty, base: 'ml' };
            if (u === 'pz' || u === 'pezzi' || u === 'pezzo') return { qty: qty, base: 'pz' };
            if (u === 'conf' || u === 'confezione' || u === 'confezioni') return { qty: qty, base: 'conf' };
            return { qty: qty, base: u };
        }

        function fromBaseUnit(baseQty, targetUnit) {
            const u = (targetUnit || '').toLowerCase().trim();
            if (u === 'kg' || u === 'l' || u === 'lt') return baseQty / 1000;
            return baseQty;
        }

        function formatSmartBase(baseQty, baseUnit) {
            if (baseUnit === 'g' && baseQty >= 1000) return `${formatQty(baseQty / 1000)} kg`;
            if (baseUnit === 'ml' && baseQty >= 1000) return `${formatQty(baseQty / 1000)} L`;
            return `${formatQty(baseQty)} ${baseUnit}`;
        }

        // Totale in unità base (ml/g/pz) di un alimento a confezioni o sfuso
        function itemBaseTotal(item) {
            return toBaseUnit(item.qty, item.unit);
        }

        // --- Modalità di inserimento: a confezioni vs sfuso ---
        function setItemMode(mode) {
            const isPacks = mode !== 'loose';
            document.getElementById('item-mode').value = isPacks ? 'packs' : 'loose';
            document.getElementById('mode-packs-fields').classList.toggle('hidden', !isPacks);
            document.getElementById('mode-loose-fields').classList.toggle('hidden', isPacks);
            const base = 'py-2 rounded-xl text-xs font-bold border transition-colors ';
            const on = 'bg-emerald-600 text-white border-emerald-600';
            const off = 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100';
            document.getElementById('mode-packs-btn').className = base + (isPacks ? on : off);
            document.getElementById('mode-loose-btn').className = base + (!isPacks ? on : off);
            updateItemTotalHint();
        }

        function updateItemTotalHint() {
            const hint = document.getElementById('item-total-hint');
            if (!hint) return;
            if (document.getElementById('item-mode').value === 'loose') { hint.textContent = ''; return; }
            const packs = parseFloat(document.getElementById('item-packs').value);
            const size = parseFloat(document.getElementById('item-packsize').value);
            const unit = document.getElementById('item-packunit').value;
            if (!packs || !size || packs <= 0 || size <= 0) { hint.textContent = ''; return; }
            const base = toBaseUnit(packs * size, unit);
            hint.textContent = `Totale: ${formatQty(packs)} × ${formatQty(size)} ${unit} = ${formatQty(base.qty)} ${base.base}`;
        }

        // ====================================================================
        // TAB 1: INVENTARIO (FRIGO, FREEZER, DISPENSA)
        // ====================================================================
        let categoryFilter = 'all';

        function setInventoryFilter(filter) {
            inventoryFilter = filter;
            renderInventory();
        }

        function setCategoryFilter(cat) {
            categoryFilter = cat;
            renderInventory();
        }

        function populateCategorySelect(selectEl, selectedCat) {
            selectEl.innerHTML = FOOD_CATEGORIES.map(c =>
                `<option value="${c.id}"${c.id === selectedCat ? ' selected' : ''}>${c.label}</option>`
            ).join('');
        }

        function renderCategoryFilters() {
            const container = document.getElementById('category-filters');
            if (!container) return;
            const cats = new Set(inventory.map(i => i.category || 'altro'));
            let html = `<button onclick="setCategoryFilter('all')" class="cat-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                categoryFilter === 'all' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }">Tutte</button>`;
            FOOD_CATEGORIES.forEach(c => {
                if (!cats.has(c.id)) return;
                const active = categoryFilter === c.id;
                html += `<button onclick="setCategoryFilter('${c.id}')" class="cat-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    active ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }"><i class="fa-solid ${c.icon} mr-0.5"></i>${c.label}</button>`;
            });
            container.innerHTML = html;
        }

        function launchSvuotaFrigo() {
            const expiring = inventory.filter(i => {
                const d = getDaysUntilExpiry(i.expiry);
                return d !== null && d >= 0 && d <= 3;
            });
            selectedMainIds.clear();
            if (expiring.length > 0) {
                expiring.slice(0, 3).forEach(i => selectedMainIds.add(i.id));
                showToast(`Preselezionati ${selectedMainIds.size} alimenti in scadenza!`, 'info');
            } else {
                showToast('Nessun alimento in scadenza entro 3 giorni! Scegli un ingrediente.', 'info');
            }
            switchTab('recipes');
        }

        function renderInventory() {
            const expiringCount = inventory.filter(i => { const d = getDaysUntilExpiry(i.expiry); return d !== null && d >= 0 && d <= 3; }).length;
            const expiredCount = inventory.filter(i => { const d = getDaysUntilExpiry(i.expiry); return d !== null && d < 0; }).length;

            document.getElementById('stat-total').textContent = inventory.length;
            document.getElementById('stat-expiring').textContent = expiringCount;
            document.getElementById('stat-expired').textContent = expiredCount;

            document.querySelectorAll('.inv-filter-btn').forEach(btn => {
                if (btn.dataset.filter === inventoryFilter) {
                    btn.className = 'inv-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-emerald-600 text-white shadow-sm';
                } else {
                    btn.className = 'inv-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-100 text-slate-600 hover:bg-slate-200';
                }
            });

            renderCategoryFilters();

            const search = (document.getElementById('inventory-search').value || '').toLowerCase().trim();
            let filtered = inventory.filter(item => {
                if (!item.name.toLowerCase().includes(search)) return false;
                if (categoryFilter !== 'all' && (item.category || 'altro') !== categoryFilter) return false;
                if (VALID_LOCATIONS.includes(inventoryFilter)) {
                    return item.location === inventoryFilter;
                }
                if (inventoryFilter === 'expiring') {
                    const d = getDaysUntilExpiry(item.expiry);
                    return d !== null && d >= 0 && d <= 3;
                }
                if (inventoryFilter === 'expired') {
                    const d = getDaysUntilExpiry(item.expiry);
                    return d !== null && d < 0;
                }
                return true;
            });

            filtered.sort((a, b) => a.name.localeCompare(b.name, 'it', { sensitivity: 'base' }));

            const grid = document.getElementById('inventory-grid');
            if (inventory.length === 0) {
                grid.innerHTML = `<div class="col-span-full bg-white rounded-2xl p-8 border border-dashed border-emerald-300 text-center">
                    <i class="fa-solid fa-seedling text-3xl text-emerald-500 mb-2"></i>
                    <p class="text-base font-extrabold text-slate-800">Il tuo frigo è vuoto</p>
                    <p class="text-sm text-slate-500 mt-1 mb-4">Aggiungi il primo alimento a mano o scansionando il codice a barre.</p>
                    <div class="flex flex-wrap justify-center gap-2">
                        <button onclick="openItemModal()" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm"><i class="fa-solid fa-plus mr-1.5"></i>Aggiungi alimento</button>
                        <button onclick="loadSampleInventory()" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm">Carica alimenti di esempio</button>
                    </div>
                </div>`;
                return;
            }
            if (filtered.length === 0) {
                grid.innerHTML = `<div class="col-span-full bg-white rounded-2xl p-10 border border-dashed border-slate-300 text-center text-slate-400">
                    <i class="fa-solid fa-box-open text-3xl mb-2"></i>
                    <p class="text-sm font-bold text-slate-600">Nessun alimento trovato</p>
                </div>`;
                return;
            }

            grid.innerHTML = filtered.map(item => {
                const days = getDaysUntilExpiry(item.expiry);
                let expBadge = '';
                if (days !== null) {
                    if (days < 0) expBadge = `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">Scaduto</span>`;
                    else if (days === 0) expBadge = `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">Scade oggi</span>`;
                    else if (days <= 3) expBadge = `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700">Scade tra ${days} gg</span>`;
                    else expBadge = `<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">${new Date(item.expiry + 'T00:00:00').toLocaleDateString('it-IT', { day: '2-digit', month: 'short' })}</span>`;
                    if (item.expiryEstimated) expBadge += ` <span class="text-[10px] text-slate-400 font-medium" title="Scadenza stimata da categoria e posizione, modificabile">~ stimata</span>`;
                }

                const locStyles = {
                    Frigo: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
                    Freezer: 'bg-sky-50 text-sky-700 border-sky-200/70',
                    'Freezer GR': 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
                    Dispensa: 'bg-amber-50 text-amber-800 border-amber-200/70'
                };
                const locIcons = { Frigo: 'fa-temperature-low', Freezer: 'fa-icicles', 'Freezer GR': 'fa-snowflake', Dispensa: 'fa-jar' };
                const catMeta = getCategoryMeta(item.category);

                return `
                    <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3.5">
                        <div class="space-y-2">
                            <div class="flex items-start justify-between gap-2">
                                <h3 class="font-bold text-slate-800 text-base leading-snug">${escapeHtml(item.name)}</h3>
                                <div class="flex items-center gap-1">
                                    <button onclick="openItemModal('${item.id}')" class="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50"><i class="fa-solid fa-pen text-xs"></i></button>
                                    <button onclick="deleteInventoryItem('${item.id}')" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"><i class="fa-solid fa-trash text-xs"></i></button>
                                </div>
                            </div>
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ${locStyles[item.location] || locStyles.Frigo}">
                                    <i class="fa-solid ${locIcons[item.location] || 'fa-box'} mr-1"></i>${item.location}
                                </span>
                                <span class="px-2 py-0.5 rounded-full text-[11px] font-medium ${catMeta.badgeBg} ${catMeta.badgeText}">
                                    <i class="fa-solid ${catMeta.icon} mr-0.5"></i>${catMeta.label}
                                </span>
                                ${expBadge}
                            </div>
                        </div>

                        ${(() => {
                            const isPacks = item.packs != null && item.packSize != null;
                            let center, totalLine = '';
                            if (isPacks) {
                                center = `${formatQty(item.packs)} × ${formatQty(item.packSize)}${escapeHtml(item.packUnit || item.unit || '')}`;
                                const b = itemBaseTotal(item);
                                totalLine = `<p class="text-[11px] text-slate-500 mt-1.5"><i class="fa-solid fa-scale-balanced mr-1"></i>tot. ${formatQty(b.qty)} ${b.base}</p>`;
                            } else {
                                center = `${formatQty(item.qty)} ${escapeHtml(item.unit)}`;
                            }
                            return `
                        <div class="pt-3 border-t border-slate-100">
                            <div class="flex items-center justify-between">
                                <div class="flex items-center gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200/80">
                                    <button onclick="adjustQty('${item.id}', -1)" class="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 text-slate-700 font-bold shadow-sm flex items-center justify-center"><i class="fa-solid fa-minus text-[10px]"></i></button>
                                    <span class="text-xs font-extrabold text-slate-800 min-w-[72px] text-center">${center}</span>
                                    <button onclick="adjustQty('${item.id}', 1)" class="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 text-slate-700 font-bold shadow-sm flex items-center justify-center"><i class="fa-solid fa-plus text-[10px]"></i></button>
                                </div>
                                <button onclick="addInventoryItemToShopping('${item.id}')" class="px-2.5 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors flex items-center gap-1">
                                    <i class="fa-solid fa-cart-plus"></i> Spesa
                                </button>
                            </div>
                            ${totalLine}
                        </div>`;
                        })()}
                    </div>
                `;
            }).join('');
        }

        function qtyStep(unit) {
            if (unit === 'g' || unit === 'ml') return 50;
            if (unit === 'kg' || unit === 'L') return 0.25;
            return 1;
        }

        function adjustQty(id, dir) {
            const item = inventory.find(i => i.id === id);
            if (!item) return;

            // Alimento a confezioni: +/- scala una confezione alla volta
            if (item.packs != null && item.packSize != null) {
                const newPacks = item.packs + dir;
                if (newPacks <= 0) {
                    inventory = inventory.filter(i => i.id !== id);
                    selectedMainIds.delete(id);
                    const added = autoAddFinishedToShopping(item, item.qty);
                    showToast(added ? `"${item.name}" terminato: aggiunto alla Lista Spesa.` : `"${item.name}" terminato e rimosso.`, 'info');
                } else {
                    item.packs = newPacks;
                    item.qty = parseFloat((newPacks * item.packSize).toFixed(4));
                }
                saveData();
                renderInventory();
                return;
            }

            // Alimento sfuso: step a peso/volume
            const step = qtyStep(item.unit);
            const newQty = parseFloat((item.qty + dir * step).toFixed(2));
            if (newQty <= 0) {
                inventory = inventory.filter(i => i.id !== id);
                selectedMainIds.delete(id);
                const added = autoAddFinishedToShopping(item, item.qty);
                showToast(added ? `"${item.name}" terminato: aggiunto alla Lista Spesa.` : `"${item.name}" terminato e rimosso.`, 'info');
            } else {
                item.qty = newQty;
            }
            saveData();
            renderInventory();
        }

        function openItemModal(editId = null, prefill = null) {
            document.getElementById('item-form').reset();
            pendingItemBarcode = '';
            const catSelect = document.getElementById('item-category');
            if (editId) {
                const item = inventory.find(i => i.id === editId);
                if (!item) return;
                document.getElementById('item-modal-title').textContent = 'Modifica Alimento';
                document.getElementById('item-id').value = item.id;
                document.getElementById('item-name').value = item.name;
                document.getElementById('item-location').value = item.location;
                document.getElementById('item-added').value = item.addedAt || fsTodayISO();
                // Se la scadenza era STIMATA, lasciamo il campo "da stimare" così
                // si ricalcola in base a posizione/categoria/data correnti; una
                // data inserita a mano viene invece mantenuta così com'è.
                document.getElementById('item-expiry').value = item.expiryEstimated ? '' : (item.expiry || '');
                if (item.packs != null && item.packSize != null) {
                    setItemMode('packs');
                    document.getElementById('item-packs').value = item.packs;
                    document.getElementById('item-packsize').value = item.packSize;
                    document.getElementById('item-packunit').value = item.packUnit || item.unit || 'g';
                } else {
                    setItemMode('loose');
                    document.getElementById('item-qty').value = item.qty;
                    document.getElementById('item-unit').value = item.unit;
                }
                updateItemTotalHint();
                populateCategorySelect(catSelect, item.category || 'altro');
            } else {
                document.getElementById('item-modal-title').textContent = 'Aggiungi Alimento';
                document.getElementById('item-id').value = '';
                document.getElementById('item-added').value = fsTodayISO();
                setItemMode('packs');
                document.getElementById('item-packs').value = '1';
                // Auto-detect dalla precompilazione (es. barcode scan)
                const detectedCat = prefill ? detectCategory(prefill.name || '', prefill.offTags) : 'altro';
                populateCategorySelect(catSelect, detectedCat);
            }
            updateExpiryEstimate();
            document.getElementById('item-modal').classList.remove('hidden');
        }

        // Mostra sotto al campo scadenza la data stimata (solo se scadenza vuota).
        function updateExpiryEstimate() {
            const hint = document.getElementById('item-expiry-hint');
            if (!hint) return;
            const expiry = document.getElementById('item-expiry').value;
            if (expiry) { hint.textContent = ''; return; }
            const category = document.getElementById('item-category').value;
            const location = document.getElementById('item-location').value;
            const added = document.getElementById('item-added').value || fsTodayISO();
            const est = estimateExpiryDate(category, location, added);
            if (!est) {
                hint.textContent = 'Nessuna stima per questa categoria/posizione: inseriscila a mano se serve.';
                return;
            }
            const d = new Date(est + 'T00:00:00').toLocaleDateString('it-IT', { day: '2-digit', month: 'long', year: 'numeric' });
            hint.textContent = `Scadenza stimata: ${d} (in ${location}). Verrà salvata come stima, modificabile.`;
        }

        function closeItemModal() { document.getElementById('item-modal').classList.add('hidden'); }

        function saveInventoryItem(e) {
            e.preventDefault();
            const id = document.getElementById('item-id').value;
            const name = document.getElementById('item-name').value.trim();
            const location = document.getElementById('item-location').value;
            const category = document.getElementById('item-category').value;
            const mode = document.getElementById('item-mode').value;
            const addedAt = document.getElementById('item-added').value || fsTodayISO();
            // Scadenza: se l'utente l'ha inserita la usiamo; se è vuota proviamo
            // a stimarla da categoria+posizione (e la marchiamo come stimata).
            let expiry = document.getElementById('item-expiry').value;
            let expiryEstimated = false;
            if (!expiry) {
                const est = estimateExpiryDate(category, location, addedAt);
                if (est) { expiry = est; expiryEstimated = true; }
            }

            let qty, unit, packs = null, packSize = null, packUnit = null;
            if (mode === 'loose') {
                qty = parseFloat(document.getElementById('item-qty').value);
                unit = document.getElementById('item-unit').value;
                if (!name || isNaN(qty) || qty <= 0) return;
            } else {
                packs = parseInt(document.getElementById('item-packs').value, 10);
                packSize = parseFloat(document.getElementById('item-packsize').value);
                packUnit = document.getElementById('item-packunit').value;
                if (!name || isNaN(packs) || packs <= 0 || isNaN(packSize) || packSize <= 0) return;
                unit = packUnit;
                qty = parseFloat((packs * packSize).toFixed(4));
            }
            if (pendingItemBarcode) { rememberBarcode(pendingItemBarcode, { name, qty, unit }); pendingItemBarcode = ''; }

            if (id) {
                const idx = inventory.findIndex(i => i.id === id);
                if (idx !== -1) {
                    const buyQty = Math.max(inventory[idx].buyQty || 0, qty);
                    inventory[idx] = { id, name, location, qty, unit, expiry, expiryEstimated, addedAt, buyQty, category, packs, packSize, packUnit };
                }
                showToast(`"${name}" aggiornato!`);
            } else {
                inventory.push({ id: 'inv_' + Date.now(), name, location, qty, unit, expiry, expiryEstimated, addedAt, buyQty: qty, category, packs, packSize, packUnit });
                showToast(`"${name}" aggiunto in ${location}!`);
            }
            saveData(); closeItemModal(); renderInventory();
            if (currentTab === 'recipes') renderRecipeIngredientSelectors();
        }

        function deleteInventoryItem(id) {
            const item = inventory.find(i => i.id === id);
            if (!item) return;
            openConfirmModal('Elimina alimento', `Vuoi rimuovere "${item.name}" da ${item.location}?`, () => {
                inventory = inventory.filter(i => i.id !== id);
                selectedMainIds.delete(id);
                saveData(); renderInventory();
                showToast(`"${item.name}" eliminato.`, 'info');
            });
        }

        // ====================================================================
