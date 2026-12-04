// Installazione PWA: cattura l'evento del browser e mostra un pulsante "Installa".
(function () {
    let deferredPrompt = null;

    function showInstallBtn() {
        const b = document.getElementById('install-btn');
        if (b) { b.classList.remove('hidden'); b.classList.add('flex'); }
    }
    function hideInstallBtn() {
        const b = document.getElementById('install-btn');
        if (b) { b.classList.add('hidden'); b.classList.remove('flex'); }
    }

    const isStandalone = () =>
        window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    // Android/Chrome/Edge: l'evento arriva quando l'app è installabile.
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        if (!isStandalone()) showInstallBtn();
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        hideInstallBtn();
        if (typeof showToast === 'function') showToast('App installata! La trovi nella schermata Home.');
    });

    window.fsInstallApp = async function () {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            try { await deferredPrompt.userChoice; } catch (e) {}
            deferredPrompt = null;
            hideInstallBtn();
            return;
        }
        // Nessun prompt disponibile (es. iOS, o requisiti non ancora pronti): istruzioni manuali.
        const ua = navigator.userAgent || '';
        if (/iphone|ipad|ipod/i.test(ua)) {
            alert('Per installare su iPhone/iPad:\n1) Apri questa pagina in Safari\n2) Tocca il tasto Condividi\n3) Scegli "Aggiungi a Home".');
        } else {
            alert('Per installare:\n1) Apri il menu del browser (⋮ in alto a destra)\n2) Scegli "Installa app" o "Aggiungi a schermata Home".\n\nSe non compare, ricarica la pagina e riprova dopo qualche secondo.');
        }
    };

    // Se è già installata (aperta come app), non serve il pulsante.
    window.addEventListener('load', () => { if (isStandalone()) hideInstallBtn(); });
})();
