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
        const USERNAME_KEY = 'frigosmart_username';
        const HOUSE_NAME_KEY = 'frigosmart_house_name';

        function fsUsername() { try { return localStorage.getItem(USERNAME_KEY) || ''; } catch (e) { return ''; } }
        function fsSetUsername(n) { if (n) { try { localStorage.setItem(USERNAME_KEY, n); } catch (e) {} } }
        function fsHouseName() { try { return localStorage.getItem(HOUSE_NAME_KEY) || ''; } catch (e) { return ''; } }
        function fsSetHouseName(n) { if (n) { try { localStorage.setItem(HOUSE_NAME_KEY, n); } catch (e) {} } }

        // Accesso anonimo automatico: nessuna email/password. Se non c'è già una
        // sessione, ne crea una anonima (serve "Anonymous Sign-ins" attivo su Supabase).
        async function fsEnsureAnon() {
            const c = fsSupabase();
            if (!c) throw new Error('Supabase non configurato.');
            const { data } = await c.auth.getSession();
            if (data?.session?.user) { fsUser = data.session.user; return fsUser; }
            const { data: anon, error } = await c.auth.signInAnonymously();
            if (error) throw error;
            fsUser = anon?.user || null;
            return fsUser;
        }

        async function fsFetchHouseName() {
            const c = fsSupabase();
            if (!c || !fsHouseholdId) return fsHouseName();
            try {
                const { data } = await c.from('households').select('name').eq('id', fsHouseholdId).maybeSingle();
                if (data?.name) { fsSetHouseName(data.name); return data.name; }
            } catch (e) { console.warn(e); }
            return fsHouseName();
        }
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

        async function fsCreateHousehold(name) {
            const c = fsSupabase();
            if (!c || !fsUser) throw new Error('Sessione non pronta.');
            const houseName = (name && name.trim()) || ('Casa di ' + (fsUsername() || 'me'));
            const { data, error } = await c.rpc('create_household', { p_name: houseName });
            if (error) throw error;
            fsHouseholdId = data;
            fsSetHouseName(houseName);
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

            // Modello case: niente email/password. Identità = accesso anonimo automatico.
            const uname = escapeHtml(fsUsername());
            if (!fsHouseholdId) {
                body.innerHTML = `
                    <p class="text-sm text-slate-600">Crea la tua casa, oppure entra in una esistente con un codice. <strong>Niente email, niente password.</strong></p>

                    <div class="p-3 bg-emerald-50/60 border border-emerald-200/70 rounded-xl space-y-2">
                        <p class="text-xs font-bold text-emerald-800"><i class="fa-solid fa-house-chimney mr-1"></i>Crea una nuova casa</p>
                        <input id="fs-house-name" type="text" placeholder="Nome della casa (es. Casa Alberto)" class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800">
                        <input id="fs-username" type="text" value="${uname}" placeholder="Il tuo nome (es. Alberto)" class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800">
                        <button type="button" onclick="fsHandleCreateHouse()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Crea casa</button>
                    </div>

                    <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <p class="text-xs font-bold text-slate-700"><i class="fa-solid fa-right-to-bracket mr-1"></i>Entra in una casa (con codice)</p>
                        <input id="fs-code" type="text" placeholder="CODICE CASA" class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800 uppercase tracking-widest text-center">
                        <input id="fs-username-join" type="text" value="${uname}" placeholder="Il tuo nome (es. Mattia)" class="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800">
                        <button type="button" onclick="fsHandleJoin()" class="w-full py-2.5 rounded-xl bg-slate-700 hover:bg-slate-800 text-white font-bold">Entra</button>
                    </div>`;
            } else {
                body.innerHTML = `
                    <p class="text-sm">Casa: <strong>${escapeHtml(fsHouseName() || 'la tua casa')}</strong></p>
                    <p class="text-xs text-slate-500">Sei: <strong>${uname || '—'}</strong></p>

                    <div class="p-3 bg-emerald-50/60 border border-emerald-200/70 rounded-xl space-y-2">
                        <p class="text-xs font-bold text-emerald-800"><i class="fa-solid fa-share-nodes mr-1"></i>Condividi questa casa</p>
                        <p class="text-[11px] text-slate-500">Genera un codice e dallo a chi vuoi far entrare (moglie, familiari). Chi ha il codice vede e modifica questa casa.</p>
                        <div class="flex gap-2 items-center">
                            <code id="fs-share-code" class="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-center tracking-widest font-bold text-slate-800">—</code>
                            <button type="button" onclick="fsHandleShowCode()" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">Genera</button>
                            <button type="button" onclick="fsCopyShareCode()" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs" title="Copia"><i class="fa-regular fa-copy"></i></button>
                        </div>
                    </div>

                    <div class="pt-2 border-t border-slate-100">
                        <p class="text-xs text-slate-500 mb-1">Entrare in un'altra casa con un codice:</p>
                        <div class="flex gap-2">
                            <input id="fs-code" type="text" placeholder="CODICE" class="flex-1 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-800 uppercase">
                            <input id="fs-username-join" type="hidden" value="${uname}">
                            <button type="button" onclick="fsHandleJoin()" class="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs">Entra</button>
                        </div>
                    </div>

                    <div class="pt-2 border-t border-slate-100">
                        <button type="button" onclick="fsHandleLeaveHousehold()" class="w-full py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs"><i class="fa-solid fa-arrow-right-from-bracket mr-1"></i>Esci da questa casa</button>
                        <p class="text-[11px] text-slate-400 mt-1">Gli alimenti restano nella casa. Per rientrare servirà di nuovo un codice.</p>
                    </div>`;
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
            try {
                fsAccountStatus('Invio del link in corso...', 'info');
                await fsSendMagicLink(email);
                fsAccountStatus('Link inviato! Controlla la posta e apri il link da questo dispositivo.', 'ok');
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
            const name = (document.getElementById('fs-house-name')?.value || '').trim();
            const u = (document.getElementById('fs-username')?.value || '').trim();
            if (!name) { fsAccountStatus('Dai un nome alla casa.', 'error'); return; }
            if (!u) { fsAccountStatus('Scrivi il tuo nome.', 'error'); return; }
            try {
                fsAccountStatus('Creazione casa...', 'info');
                fsSetUsername(u);
                await fsEnsureAnon();
                await fsCreateHousehold(name);
                fsRenderAccount();
                fsAccountStatus('Casa "' + name + '" creata! Usa "Genera" per invitare gli altri.', 'ok');
            } catch (err) {
                fsAccountStatus('Errore: ' + (err.message || err), 'error');
            }
        }

        async function fsHandleShowCode() {
            try {
                fsAccountStatus('Generazione codice...', 'info');
                const code = await fsCreateInvite();
                const el = document.getElementById('fs-share-code');
                if (el) el.textContent = code;
                fsAccountStatus('Codice creato: condividilo con chi vuoi far entrare.', 'ok');
            } catch (err) {
                fsAccountStatus('Errore: ' + (err.message || err), 'error');
            }
        }

        function fsCopyShareCode() {
            const el = document.getElementById('fs-share-code');
            const code = el ? (el.textContent || '').trim() : '';
            if (!code || code === '—') { fsAccountStatus('Genera prima un codice.', 'error'); return; }
            try { navigator.clipboard.writeText(code); fsAccountStatus('Codice copiato.', 'ok'); }
            catch (e) { fsAccountStatus('Copialo a mano: ' + code, 'info'); }
        }

        async function fsHandleJoin() {
            const code = (document.getElementById('fs-code')?.value || '').trim();
            const u = (document.getElementById('fs-username-join')?.value || document.getElementById('fs-username')?.value || fsUsername() || '').trim();
            if (!code) { fsAccountStatus('Inserisci il codice casa.', 'error'); return; }
            try {
                fsAccountStatus('Ingresso nella casa...', 'info');
                if (u) fsSetUsername(u);
                await fsEnsureAnon();
                await fsJoinByCode(code);
                await fsFetchHouseName();
                fsRenderAccount();
                fsAccountStatus('Sei entrato nella casa!', 'ok');
            } catch (err) {
                fsAccountStatus('Codice non valido o scaduto. Controlla e riprova.', 'error');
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
                await fsEnsureAnon();   // accesso anonimo automatico (serve "Anonymous" attivo su Supabase)
                if (fsUser) {
                    try { await fsResolveHousehold(); } catch (e) { console.warn('[FrigoSmart] household:', e); }
                    if (typeof fsLoadSharedRecipes === 'function') { try { await fsLoadSharedRecipes(); } catch (e) { console.warn(e); } }
                }
            } catch (err) {
                console.warn('[FrigoSmart] avvio:', err);
            }
            c.auth.onAuthStateChange(async (_event, session) => {
                fsUser = session?.user || null;
                if (fsUser) { try { await fsResolveHousehold(); } catch (e) { console.warn(e); } }
                fsRenderAccount();
            });
            fsRenderAccount();
            if (!fsHouseholdId) fsOpenAccount();
        });
