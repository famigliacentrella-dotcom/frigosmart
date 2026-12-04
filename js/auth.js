        // ====================================================================
        // AUTENTICAZIONE SUPABASE + HOUSEHOLD  (Fase 2)
        // ====================================================================
        // Layer ADDITIVO e non invasivo: stabilisce l'identità dell'utente e il
        // suo household. NON sostituisce ancora il salvataggio su localStorage
        // (quello è la Fase 3). Se Supabase non è raggiungibile o non configurato,
        // l'app continua a funzionare esattamente come prima.

        let sbClient = null;
        let fsUser = null;
        let fsHouseholdId = null;

        const HOUSEHOLD_KEY = 'frigosmart_household_id';
        const KNOWN_EMAIL_KEY = 'frigosmart_known_email';

        function fsRememberEmail(email) {
            if (email) { try { localStorage.setItem(KNOWN_EMAIL_KEY, email); } catch (e) {} }
        }
        function fsKnownEmail() {
            try { return localStorage.getItem(KNOWN_EMAIL_KEY) || ''; } catch (e) { return ''; }
        }

        function fsSupabase() {
            if (sbClient) return sbClient;
            if (typeof supabase === 'undefined' || typeof SUPABASE_CONFIG === 'undefined') return null;
            try {
                sbClient = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
                    auth: {
                        persistSession: true,
                        autoRefreshToken: true,
                        detectSessionInUrl: true
                    }
                });
            } catch (err) {
                console.warn('[FrigoSmart] Supabase non inizializzabile:', err);
                sbClient = null;
            }
            return sbClient;
        }

        async function fsSendMagicLink(email) {
            const c = fsSupabase();
            if (!c) throw new Error('Supabase non configurato.');
            const { error } = await c.auth.signInWithOtp({
                email: email,
                options: { emailRedirectTo: window.location.origin + window.location.pathname }
            });
            if (error) throw error;
        }

        async function fsSignInPassword(email, password) {
            const c = fsSupabase();
            if (!c) throw new Error('Supabase non configurato.');
            const { error } = await c.auth.signInWithPassword({ email: email, password: password });
            if (error) throw error;
        }

        async function fsSignUpPassword(email, password) {
            const c = fsSupabase();
            if (!c) throw new Error('Supabase non configurato.');
            const { data, error } = await c.auth.signUp({ email: email, password: password });
            if (error) throw error;
            return data;
        }

        async function fsSetPassword(password) {
            const c = fsSupabase();
            if (!c) throw new Error('Supabase non configurato.');
            const { error } = await c.auth.updateUser({ password: password });
            if (error) throw error;
        }

        async function fsSignOut() {
            const c = fsSupabase();
            if (c) await c.auth.signOut();
            fsUser = null;
            fsHouseholdId = null;
            localStorage.removeItem(HOUSEHOLD_KEY);
            if (typeof fsCloudReady !== 'undefined') fsCloudReady = false;
            if (typeof loadData === 'function') {
                loadData();
                if (typeof loadBarcodeCache === 'function') loadBarcodeCache();
                if (typeof switchTab === 'function') switchTab(typeof currentTab !== 'undefined' ? currentTab : 'inventory');
            }
            fsRenderAccount();
        }

        // Al login: trova l'household dell'utente. NON ne crea uno automaticamente,
        // così chi riceve un invito può entrare nella casa esistente senza ritrovarsi
        // prima in una casa vuota creata di default (e membro di due case).
        async function fsResolveHousehold() {
            const c = fsSupabase();
            if (!c || !fsUser) return null;
            const saved = localStorage.getItem(HOUSEHOLD_KEY);
            const { data: memberships, error } = await c.from('household_members').select('household_id');
            if (error) throw error;
            if (memberships && memberships.length) {
                const match = saved && memberships.some(m => m.household_id === saved);
                fsHouseholdId = match ? saved : memberships[0].household_id;
                localStorage.setItem(HOUSEHOLD_KEY, fsHouseholdId);
                if (typeof fsCloudLoad === 'function') { try { await fsCloudLoad(); } catch (e) { console.warn('[FrigoSmart] cloud load:', e); } }
            } else {
                fsHouseholdId = null;
                localStorage.removeItem(HOUSEHOLD_KEY);
            }
            return fsHouseholdId;
        }

        // Crea esplicitamente una nuova casa e ne rende l'utente owner.
        async function fsLeaveHousehold() {
            const c = fsSupabase();
            if (!c || !fsHouseholdId) return;
            const { error } = await c.rpc('leave_household', { p_household: fsHouseholdId });
            if (error) throw error;
            fsHouseholdId = null;
            localStorage.removeItem(HOUSEHOLD_KEY);
        }

        async function fsCreateHousehold() {
            const c = fsSupabase();
            if (!c || !fsUser) throw new Error('Devi prima accedere.');
            const base = fsUser.email ? fsUser.email.split('@')[0] : 'me';
            const { data, error } = await c.rpc('create_household', { p_name: 'Casa di ' + base });
            if (error) throw error;
            fsHouseholdId = data;
            localStorage.setItem(HOUSEHOLD_KEY, fsHouseholdId);
            if (typeof fsCloudReady !== 'undefined') fsCloudReady = false;
            if (typeof fsCloudLoad === 'function') { try { await fsCloudLoad(); } catch (e) { console.warn(e); } }
            return data;
        }

        async function fsCreateInvite() {
            const c = fsSupabase();
            if (!c || !fsHouseholdId) throw new Error('Nessun household attivo.');
            const { data, error } = await c.rpc('create_invite', { p_household: fsHouseholdId });
            if (error) throw error;
            return data; // codice invito
        }

        async function fsJoinByCode(code) {
            const c = fsSupabase();
            if (!c) throw new Error('Supabase non configurato.');
            const prev = fsHouseholdId;
            const { data, error } = await c.rpc('redeem_invite', { p_code: (code || '').trim() });
            if (error) throw error;
            fsHouseholdId = data;
            localStorage.setItem(HOUSEHOLD_KEY, fsHouseholdId);
            // Se si entra in una casa diversa, lascia quella precedente (niente doppie appartenenze).
            if (prev && prev !== data) { try { await c.rpc('leave_household', { p_household: prev }); } catch (e) { console.warn(e); } }
            if (typeof fsCloudReady !== 'undefined') fsCloudReady = false;
            if (typeof fsCloudLoad === 'function') { try { await fsCloudLoad(); } catch (e) { console.warn(e); } }
            return data;
        }

        // --------------------------------------------------------------------
        // UI: pulsante account + modale
        // --------------------------------------------------------------------
        function fsBuildAccountUI() {
            if (document.getElementById('fs-account-btn')) return;

            const btn = document.createElement('button');
            btn.id = 'fs-account-btn';
            btn.type = 'button';
            btn.title = 'Account / Sincronizzazione cloud';
            btn.onclick = fsOpenAccount;
            btn.className = 'p-2 rounded-xl transition-colors text-slate-500 hover:text-emerald-600 hover:bg-emerald-50';
            btn.innerHTML = '<i class="fa-solid fa-cloud text-sm"></i>';
            const actions = document.getElementById('fs-header-actions');
            if (actions) actions.insertBefore(btn, actions.firstChild);
            else document.body.appendChild(btn);

            const modal = document.createElement('div');
            modal.id = 'fs-account-modal';
            modal.className = 'hidden fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4';
            modal.innerHTML = `
                <div class="bg-white rounded-2xl shadow-xl w-full max-w-md p-5" onclick="event.stopPropagation()">
                    <div class="flex items-center justify-between mb-3">
                        <h3 class="text-base font-bold text-slate-800"><i class="fa-solid fa-cloud text-emerald-600 mr-2"></i>Sincronizzazione cloud</h3>
                        <button type="button" onclick="fsCloseAccount()" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                    <div id="fs-account-body" class="space-y-3 text-sm text-slate-600"></div>
                    <div id="fs-account-status" class="hidden mt-3 p-2.5 rounded-xl text-xs font-semibold"></div>
                </div>`;
            modal.onclick = fsCloseAccount;
            document.body.appendChild(modal);
        }

        function fsOpenAccount() { fsBuildAccountUI(); fsRenderAccount(); document.getElementById('fs-account-modal').classList.remove('hidden'); }
        function fsCloseAccount() { const m = document.getElementById('fs-account-modal'); if (m) m.classList.add('hidden'); }

        function fsAccountStatus(msg, kind) {
            const box = document.getElementById('fs-account-status');
            if (!box) return;
            const styles = {
                info: 'bg-slate-100 text-slate-600',
                ok: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
                error: 'bg-rose-50 text-rose-700 border border-rose-200'
            };
            box.className = 'mt-3 p-2.5 rounded-xl text-xs font-semibold ' + (styles[kind] || styles.info);
            box.textContent = msg;
            box.classList.remove('hidden');
        }

        function fsRenderAccount() {
            const btn = document.getElementById('fs-account-btn');
            if (btn) btn.className = 'p-2 rounded-xl transition-colors hover:text-emerald-600 hover:bg-emerald-50 ' + (fsUser ? 'text-emerald-600' : 'text-slate-500');
            const body = document.getElementById('fs-account-body');
            if (!body) return;

            if (!fsSupabase()) {
                body.innerHTML = '<p>Supabase non è configurato in questa build.</p>';
                return;
            }

            if (!fsUser) {
                const known = fsKnownEmail();
                if (known) {
                    body.innerHTML = `
                        <p>Bentornato! Accedi al tuo frigo sincronizzato con la tua email, <strong>senza password</strong>.</p>
                        <input id="fs-email" type="email" inputmode="email" value="${escapeHtml(known)}"
                            class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800">
                        <button type="button" onclick="fsHandleQuickEntra()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                            <i class="fa-solid fa-right-to-bracket mr-1.5"></i>Entra
                        </button>
                        <div id="fs-code-wrap" class="hidden pt-1">
                            <p class="text-xs text-slate-500 mb-1">Ti ho inviato una mail: apri il link <strong>oppure</strong> incolla qui il codice a 6 cifre.</p>
                            <div class="flex gap-2">
                                <input id="fs-otp" type="text" inputmode="numeric" placeholder="——————" maxlength="6" class="flex-1 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800 tracking-[0.4em] text-center">
                                <button type="button" onclick="fsHandleVerifyCode()" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">Conferma</button>
                            </div>
                        </div>
                        <button type="button" onclick="fsUseAnotherEmail()" class="w-full py-1.5 text-xs text-slate-400 hover:text-slate-600">Usa un'altra email</button>`;
                } else {
                    body.innerHTML = `
                        <p>Accedi con la tua email per sincronizzare il frigo tra più dispositivi. Ricevi un link di accesso, <strong>senza password</strong>.</p>
                        <input id="fs-email" type="email" inputmode="email" placeholder="latua@email.it"
                            class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800">
                        <button type="button" onclick="fsHandleLogin()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                            <i class="fa-solid fa-paper-plane mr-1.5"></i>Inviami il link di accesso
                        </button>
                        <div id="fs-code-wrap" class="hidden pt-1">
                            <p class="text-xs text-slate-500 mb-1">Ti ho inviato una mail: apri il link <strong>oppure</strong> incolla qui il codice a 6 cifre.</p>
                            <div class="flex gap-2">
                                <input id="fs-otp" type="text" inputmode="numeric" placeholder="——————" maxlength="6" class="flex-1 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800 tracking-[0.4em] text-center">
                                <button type="button" onclick="fsHandleVerifyCode()" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">Conferma</button>
                            </div>
                        </div>
                        <p class="text-xs text-slate-400">Apri il link sullo stesso dispositivo, oppure inserisci il codice a 6 cifre qui sopra: entri senza password. La prossima volta ti basterà l'email.</p>`;
                }
            } else if (!fsHouseholdId) {
                body.innerHTML = `
                    <p>Accesso come <strong>${escapeHtml(fsUser.email || '')}</strong></p>
                    <p>Non sei ancora in nessuna casa. Scegli come procedere:</p>
                    <button type="button" onclick="fsHandleCreateHouse()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"><i class="fa-solid fa-house-chimney mr-1.5"></i>Crea la mia casa</button>
                    <div class="pt-2 border-t border-slate-100">
                        <p class="text-xs text-slate-500 mb-1">Oppure entra in una casa esistente con un codice invito:</p>
                        <div class="flex gap-2">
                            <input id="fs-code" type="text" placeholder="CODICE" class="flex-1 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800 uppercase">
                            <button type="button" onclick="fsHandleJoin()" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">Entra</button>
                        </div>
                    </div>
                    <button type="button" onclick="fsSignOut()" class="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs"><i class="fa-solid fa-right-from-bracket mr-1"></i>Esci</button>`;
            } else {
                body.innerHTML = `
                    <p>Accesso come <strong>${escapeHtml(fsUser.email || '')}</strong></p>
                    <p class="text-xs text-slate-500">Casa attiva: <code>${escapeHtml(fsHouseholdId || '—')}</code></p>
                    <div class="flex gap-2">
                        <button type="button" onclick="fsHandleInvite()" class="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"><i class="fa-solid fa-user-plus mr-1"></i>Invita in questa casa</button>
                        <button type="button" onclick="fsSignOut()" class="flex-1 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs"><i class="fa-solid fa-right-from-bracket mr-1"></i>Esci</button>
                    </div>
                    <div class="pt-2 border-t border-slate-100">
                        <p class="text-xs text-slate-500 mb-1">Hai un codice invito per entrare in un'altra casa?</p>
                        <div class="flex gap-2">
                            <input id="fs-code" type="text" placeholder="CODICE" class="flex-1 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800 uppercase">
                            <button type="button" onclick="fsHandleJoin()" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">Entra</button>
                        </div>
                    </div>
                    <div class="pt-2 border-t border-slate-100">
                        <button type="button" onclick="fsHandleLeaveHousehold()" class="w-full py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs"><i class="fa-solid fa-arrow-right-from-bracket mr-1"></i>Esci da questa casa</button>
                        <p class="text-[11px] text-slate-400 mt-1">Esci per entrare in un'altra casa con un codice. Gli alimenti restano nella casa, non sul tuo account.</p>
                    </div>
`;
            }
        }

        async function fsHandleLeaveHousehold() {
            if (!confirm('Vuoi uscire da questa casa? Non vedrai più i suoi alimenti finché non rientri con un codice invito. I dati della casa non vengono cancellati.')) return;
            try {
                fsAccountStatus('Uscita dalla casa...', 'info');
                await fsLeaveHousehold();
                if (typeof fsCloudReady !== 'undefined') fsCloudReady = false;
                fsRenderAccount();
                fsAccountStatus('Sei uscito dalla casa. Ora puoi crearne una nuova o entrare con un codice.', 'ok');
            } catch (err) {
                fsAccountStatus('Errore: ' + (err.message || err), 'error');
            }
        }

        async function fsHandleLogin() {
            const email = (document.getElementById('fs-email')?.value || '').trim();
            if (!email) { fsAccountStatus('Inserisci la tua email.', 'error'); return; }
            fsRememberEmail(email);
            try {
                fsAccountStatus('Invio in corso...', 'info');
                await fsSendMagicLink(email);
                const wrap = document.getElementById('fs-code-wrap');
                if (wrap) wrap.classList.remove('hidden');
                fsAccountStatus('Ti ho inviato una mail: apri il link da questo dispositivo, oppure incolla qui sotto il codice a 6 cifre.', 'ok');
            } catch (err) {
                fsAccountStatus('Errore: ' + (err.message || err), 'error');
            }
        }

        // Applica una sessione valida senza ripassare dal link.
        async function fsApplySession(session) {
            if (!session?.user) return;
            fsUser = session.user;
            fsRememberEmail(fsUser.email);
            try { await fsResolveHousehold(); } catch (e) { console.warn(e); }
            if (typeof fsLoadSharedRecipes === 'function') { try { await fsLoadSharedRecipes(); } catch (e) { console.warn(e); } }
            fsRenderAccount();
            if (!fsHouseholdId) fsOpenAccount();
        }

        // Rientro rapido su un dispositivo già usato: se la sessione è ancora
        // valida entra subito; altrimenti invia una conferma via email (una volta).
        async function fsHandleQuickEntra() {
            const email = (document.getElementById('fs-email')?.value || '').trim();
            if (!email) { fsAccountStatus('Inserisci la tua email.', 'error'); return; }
            fsRememberEmail(email);
            const c = fsSupabase();
            if (!c) { fsAccountStatus('Supabase non configurato.', 'error'); return; }
            try {
                fsAccountStatus('Accesso in corso...', 'info');
                const { data } = await c.auth.getSession();
                if (data?.session?.user) {
                    await fsApplySession(data.session);
                    fsAccountStatus('Bentornato!', 'ok');
                    return;
                }
                // Nessuna sessione valida su questo dispositivo: serve una conferma.
                await c.auth.signInWithOtp({
                    email: email,
                    options: {
                        shouldCreateUser: false,
                        emailRedirectTo: window.location.origin + window.location.pathname
                    }
                });
                const wrap = document.getElementById('fs-code-wrap');
                if (wrap) wrap.classList.remove('hidden');
                fsAccountStatus('Ti ho inviato una mail: apri il link da questo dispositivo, oppure incolla qui sotto il codice a 6 cifre.', 'ok');
            } catch (err) {
                const m = (err && err.message || err) + '';
                if (/not found|no user|signups? not allowed|user not found/i.test(m)) {
                    fsAccountStatus('Questa email non risulta registrata. Tocca "Usa un\'altra email" e richiedi il link di accesso.', 'error');
                } else {
                    fsAccountStatus('Errore: ' + m, 'error');
                }
            }
        }

        async function fsHandleVerifyCode() {
            const email = (document.getElementById('fs-email')?.value || '').trim();
            const token = (document.getElementById('fs-otp')?.value || '').trim();
            if (!token) { fsAccountStatus('Inserisci il codice a 6 cifre.', 'error'); return; }
            const c = fsSupabase();
            if (!c) { fsAccountStatus('Supabase non configurato.', 'error'); return; }
            try {
                fsAccountStatus('Verifica codice...', 'info');
                const { data, error } = await c.auth.verifyOtp({ email: email, token: token, type: 'email' });
                if (error) throw error;
                if (data?.session) { await fsApplySession(data.session); fsAccountStatus('Accesso effettuato!', 'ok'); }
            } catch (err) {
                fsAccountStatus('Codice non valido o scaduto. Riprova, oppure apri il link dalla mail.', 'error');
            }
        }

        function fsUseAnotherEmail() {
            try { localStorage.removeItem(KNOWN_EMAIL_KEY); } catch (e) {}
            fsRenderAccount();
        }

        async function fsHandleSignIn() {
            const email = (document.getElementById('fs-email')?.value || '').trim();
            const password = document.getElementById('fs-password')?.value || '';
            if (!email || !password) { fsAccountStatus('Inserisci email e password.', 'error'); return; }
            try {
                fsAccountStatus('Accesso in corso...', 'info');
                await fsSignInPassword(email, password);
            } catch (err) {
                const m = (err && err.message || '') + '';
                if (/invalid login credentials/i.test(m)) {
                    fsAccountStatus('Email o password errate. Se l\'account è nato col link email, entra con "Link via email" e poi imposta una password.', 'error');
                } else {
                    fsAccountStatus('Errore: ' + m, 'error');
                }
            }
        }

        async function fsHandleSignUp() {
            const email = (document.getElementById('fs-email')?.value || '').trim();
            const password = document.getElementById('fs-password')?.value || '';
            if (!email || !password) { fsAccountStatus('Inserisci email e password.', 'error'); return; }
            if (password.length < 6) { fsAccountStatus('La password deve avere almeno 6 caratteri.', 'error'); return; }
            try {
                fsAccountStatus('Creazione account in corso...', 'info');
                const data = await fsSignUpPassword(email, password);
                if (data && data.session) {
                    fsAccountStatus('Account creato!', 'ok');
                } else {
                    fsAccountStatus('Account creato. Se richiesto, conferma dall\'email ricevuta, poi accedi.', 'ok');
                }
            } catch (err) {
                const m = (err && err.message || '') + '';
                if (/already registered|already exists/i.test(m)) {
                    fsAccountStatus('Questa email ha già un account: usa "Accedi" (o "Link via email" se non hai ancora una password).', 'error');
                } else {
                    fsAccountStatus('Errore: ' + m, 'error');
                }
            }
        }

        async function fsHandleSetPassword() {
            const password = document.getElementById('fs-newpass')?.value || '';
            if (password.length < 6) { fsAccountStatus('La password deve avere almeno 6 caratteri.', 'error'); return; }
            try {
                fsAccountStatus('Salvataggio password...', 'info');
                await fsSetPassword(password);
                fsAccountStatus('Password impostata! D\'ora in poi puoi accedere con email + password.', 'ok');
            } catch (err) {
                fsAccountStatus('Errore: ' + (err && err.message || err), 'error');
            }
        }

        async function fsHandleCreateHouse() {
            try {
                fsAccountStatus('Creazione casa in corso...', 'info');
                await fsCreateHousehold();
                fsRenderAccount();
                fsAccountStatus('Casa creata! I tuoi dati verranno sincronizzati.', 'ok');
            } catch (err) {
                fsAccountStatus('Errore: ' + (err.message || err), 'error');
            }
        }

        async function fsHandleInvite() {
            try {
                const code = await fsCreateInvite();
                fsAccountStatus('Codice invito (valido 14 giorni): ' + code + ' — condividilo con chi vuoi far entrare in questa casa.', 'ok');
            } catch (err) {
                fsAccountStatus('Errore: ' + (err.message || err), 'error');
            }
        }

        async function fsHandleJoin() {
            const code = (document.getElementById('fs-code')?.value || '').trim();
            if (!code) { fsAccountStatus('Inserisci un codice.', 'error'); return; }
            try {
                await fsJoinByCode(code);
                fsAccountStatus('Sei entrato nella casa. Household: ' + fsHouseholdId, 'ok');
                fsRenderAccount();
            } catch (err) {
                fsAccountStatus('Errore: ' + (err.message || err), 'error');
            }
        }

        // --------------------------------------------------------------------
        // Avvio: rileva sessione esistente (anche dopo il click sul magic link)
        // --------------------------------------------------------------------
        window.addEventListener('DOMContentLoaded', async () => {
            fsBuildAccountUI();
            const c = fsSupabase();
            if (!c) return;
            try {
                const { data } = await c.auth.getSession();
                if (data?.session?.user) {
                    fsUser = data.session.user;
                    fsRememberEmail(fsUser.email);
                    try { await fsResolveHousehold(); } catch (e) { console.warn('[FrigoSmart] household:', e); }
                    if (typeof fsLoadSharedRecipes === 'function') { try { await fsLoadSharedRecipes(); } catch (e) { console.warn(e); } }
                }
            } catch (err) {
                console.warn('[FrigoSmart] sessione:', err);
            }
            c.auth.onAuthStateChange(async (_event, session) => {
                const wasLoggedIn = !!fsUser;
                fsUser = session?.user || null;
                if (fsUser) { fsRememberEmail(fsUser.email); try { await fsResolveHousehold(); } catch (e) { console.warn(e); } }
                if (fsUser && typeof fsLoadSharedRecipes === 'function') { try { await fsLoadSharedRecipes(); } catch (e) { console.warn(e); } }
                fsRenderAccount();
                // Appena loggato ma senza casa: apri la finestra per guidare la scelta (crea/entra)
                if (fsUser && !wasLoggedIn && !fsHouseholdId) fsOpenAccount();
            });
            fsRenderAccount();
            if (fsUser && !fsHouseholdId) fsOpenAccount();
        });
