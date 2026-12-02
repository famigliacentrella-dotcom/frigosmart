        // ====================================================================
        // LIBRERIA RICETTE PRONTE (funziona senza AI e senza chiave API)
        // Formato identico a quello generato da Gemini. I nomi ingredienti sono
        // volutamente brevi ("Uova", "Pollo") per combaciare con l'inventario.
        // ====================================================================
        const _T = testo => ({ testo, programma: '', tempo: '', temperatura: '', velocita: '', antiorario: false, accessorio: '' });
        const _M = (testo, programma, tempo, temperatura, velocita, antiorario, accessorio) =>
            ({ testo, programma, tempo, temperatura, velocita, antiorario, accessorio });
        const _MCS_NOTE = ' Parametri indicativi: confrontali con il ricettario del tuo Monsieur Cuisine Smart.';

        const RECIPE_LIBRARY = [
            // ---------------------------- TRADIZIONALE ----------------------------
            {
                id: 'lib_frittata_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Frittata di zucchine', descrizione: 'Classica frittata morbida con zucchine e parmigiano.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Uova', quantita: 4, unita: 'pz' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 40, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _T('Lava le zucchine e tagliale a rondelle sottili.'),
                    _T('Scalda l\'olio in una padella antiaderente e cuoci le zucchine a fuoco medio per 8-10 minuti, finché sono morbide. Sala.'),
                    _T('Sbatti le uova con il parmigiano grattugiato, un pizzico di sale e pepe.'),
                    _T('Versa le uova sulle zucchine e cuoci a fuoco basso con il coperchio per 5 minuti.'),
                    _T('Gira la frittata aiutandoti con un piatto e cuoci ancora 3 minuti. Servi tiepida.')
                ]
            },
            {
                id: 'lib_risotto_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Risotto alle zucchine', descrizione: 'Risotto cremoso con zucchine saltate e parmigiano.',
                tempoMinuti: 30, difficolta: 'Media', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Riso', quantita: 160, unita: 'g' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 30, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _T('Porta a ebollizione del brodo vegetale e tienilo caldo: ne serviranno circa 2,5 volte il peso del riso.'),
                    _T('Taglia le zucchine a dadini e rosolale in una casseruola con l\'olio per 5 minuti. Tieni da parte un paio di cucchiai per decorare.'),
                    _T('Aggiungi il riso e tostalo 2 minuti mescolando.'),
                    _T('Unisci il brodo un mestolo alla volta, aspettando che venga assorbito, per 16-18 minuti.'),
                    _T('Spegni il fuoco, manteca con il parmigiano, lascia riposare 2 minuti e servi con le zucchine tenute da parte.')
                ]
            },
            {
                id: 'lib_pasta_piselli', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta e piselli', descrizione: 'Un primo cremoso e confortante, perfetto con i piselli surgelati.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pasta', quantita: 160, unita: 'g' }, { nome: 'Piselli', quantita: 200, unita: 'g' },
                    { nome: 'Olio', quantita: 20, unita: 'ml' }, { nome: 'Parmigiano', quantita: 20, unita: 'g' }
                ],
                procedimento: [
                    _T('In una pentola scalda l\'olio, aggiungi i piselli e due mestoli di acqua calda. Cuoci con il coperchio per 10 minuti.'),
                    _T('Se vuoi una consistenza più cremosa, frulla una parte dei piselli con un mixer a immersione.'),
                    _T('Unisci la pasta e acqua calda quanto basta a coprirla. Cuoci mescolando finché è al dente, aggiungendo acqua se si asciuga troppo.'),
                    _T('Manteca con il parmigiano e servi subito.')
                ]
            },
            {
                id: 'lib_pollo_piselli', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pollo e piselli in padella', descrizione: 'Bocconcini di pollo morbidi con piselli, leggero e senza lattosio.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Pollo', quantita: 300, unita: 'g' }, { nome: 'Piselli', quantita: 200, unita: 'g' },
                    { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Se il pollo è surgelato, scongelalo prima in frigorifero. Tagliarlo a bocconcini.'),
                    _T('Rosola il pollo nell\'olio in una padella per 5 minuti, girandolo spesso.'),
                    _T('Aggiungi i piselli e mezzo bicchiere d\'acqua. Copri e cuoci 12-15 minuti.'),
                    _T('Sala e controlla che il pollo sia cotto bene all\'interno, senza parti rosa.')
                ]
            },
            {
                id: 'lib_pollo_forno_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pollo al forno con zucchine', descrizione: 'Teglia unica, poco da lavare e tanto sapore.',
                tempoMinuti: 40, difficolta: 'Facile', porzioni: 2, tags: ['senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Pollo', quantita: 400, unita: 'g' }, { nome: 'Zucchine', quantita: 3, unita: 'pz' },
                    { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Scongela il pollo in frigorifero se è surgelato. Preriscalda il forno a 200°C.'),
                    _T('Taglia le zucchine a rondelle e il pollo a fette spesse. Disponili in una teglia.'),
                    _T('Condisci con olio, sale e pepe e mescola bene.'),
                    _T('Cuoci per 25-30 minuti, girando a metà cottura. Il pollo è pronto quando all\'interno non è più rosa.')
                ]
            },
            {
                id: 'lib_penne_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Penne zucchine e parmigiano', descrizione: 'Primo velocissimo, pronto mentre bolle la pasta.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pasta', quantita: 160, unita: 'g' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 30, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _T('Cuoci la pasta in abbondante acqua salata.'),
                    _T('Nel frattempo taglia le zucchine a cubetti e saltale in padella con l\'olio per 8 minuti.'),
                    _T('Scola la pasta tenendo da parte mezzo bicchiere di acqua di cottura.'),
                    _T('Salta la pasta con le zucchine, il parmigiano e un po\' di acqua di cottura fino a ottenere una cremina.')
                ]
            },
            {
                id: 'lib_pasta_crema_zucchine', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta con crema di zucchine', descrizione: 'Zucchine frullate con parmigiano per un condimento vellutato.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pasta', quantita: 160, unita: 'g' }, { nome: 'Zucchine', quantita: 3, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 30, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _T('Taglia le zucchine a pezzi e cuocile in padella con l\'olio e un mestolo d\'acqua per 10 minuti.'),
                    _T('Frullale con il parmigiano fino a ottenere una crema liscia. Aggiusta di sale.'),
                    _T('Cuoci la pasta al dente, scolala e condiscila con la crema, allungando con acqua di cottura.')
                ]
            },
            {
                id: 'lib_risotto_piselli', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Risotto ai piselli', descrizione: 'Risotto delicato con piselli e parmigiano.',
                tempoMinuti: 30, difficolta: 'Media', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Riso', quantita: 160, unita: 'g' }, { nome: 'Piselli', quantita: 200, unita: 'g' },
                    { nome: 'Olio', quantita: 15, unita: 'ml' }, { nome: 'Parmigiano', quantita: 30, unita: 'g' }
                ],
                procedimento: [
                    _T('Tieni in caldo del brodo vegetale: ne serviranno circa 2,5 volte il peso del riso.'),
                    _T('Scalda l\'olio, aggiungi il riso e tostalo 2 minuti.'),
                    _T('Aggiungi i piselli e il brodo un mestolo alla volta, mescolando, per 16-18 minuti.'),
                    _T('Fuori dal fuoco manteca con il parmigiano e lascia riposare 2 minuti.')
                ]
            },
            {
                id: 'lib_minestra_riso_piselli', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Minestra di riso e piselli', descrizione: 'Minestra semplice e leggera, ideale la sera.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'leggero'],
                ingredienti: [
                    { nome: 'Riso', quantita: 100, unita: 'g' }, { nome: 'Piselli', quantita: 200, unita: 'g' },
                    { nome: 'Olio', quantita: 15, unita: 'ml' }, { nome: 'Parmigiano', quantita: 20, unita: 'g' }
                ],
                procedimento: [
                    _T('Porta a bollore circa mezzo litro d\'acqua o brodo vegetale con un filo d\'olio.'),
                    _T('Aggiungi piselli e riso e cuoci a fuoco medio per 15-18 minuti, aggiungendo brodo caldo se serve.'),
                    _T('Sala, spolvera con il parmigiano e servi.')
                ]
            },
            {
                id: 'lib_crema_piselli', mode: 'Tradizionale', pasti: ['Cena', 'Pranzo'],
                titolo: 'Crema di piselli', descrizione: 'Vellutata leggera senza latticini.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [{ nome: 'Piselli', quantita: 300, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }],
                procedimento: [
                    _T('Metti i piselli in una pentola con l\'olio e acqua o brodo fino quasi a coprirli.'),
                    _T('Cuoci per 12 minuti.'),
                    _T('Frulla con il mixer a immersione fino a ottenere una crema liscia e aggiusta di sale.')
                ]
            },
            {
                id: 'lib_zucchine_trifolate', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Zucchine trifolate', descrizione: 'Contorno veloce e leggero.',
                tempoMinuti: 15, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [{ nome: 'Zucchine', quantita: 3, unita: 'pz' }, { nome: 'Olio', quantita: 15, unita: 'ml' }],
                procedimento: [
                    _T('Taglia le zucchine a rondelle o a bastoncini.'),
                    _T('Cuocile in padella con l\'olio a fuoco vivace per 8-10 minuti, mescolando, finché sono dorate.'),
                    _T('Sala e servi come contorno.')
                ]
            },
            {
                id: 'lib_frittelle_zucchine', mode: 'Tradizionale', pasti: ['Cena', 'Spuntino/Dolce'],
                titolo: 'Frittelle di zucchine', descrizione: 'Piccole frittelle croccanti, ottime anche come antipasto.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Zucchine', quantita: 2, unita: 'pz' }, { nome: 'Farina', quantita: 60, unita: 'g' },
                    { nome: 'Uova', quantita: 1, unita: 'pz' }, { nome: 'Parmigiano', quantita: 30, unita: 'g' },
                    { nome: 'Olio', quantita: 40, unita: 'ml' }
                ],
                procedimento: [
                    _T('Grattugia le zucchine e strizzale bene per eliminare l\'acqua.'),
                    _T('Mescola con uovo, farina, parmigiano e sale fino a ottenere un impasto denso.'),
                    _T('Scalda l\'olio in padella e cuoci cucchiaiate di impasto per 3 minuti per lato.'),
                    _T('Scola su carta assorbente e servi calde.')
                ]
            },
            {
                id: 'lib_uova_strapazzate', mode: 'Tradizionale', pasti: ['Colazione', 'Pranzo', 'Cena'],
                titolo: 'Uova strapazzate al parmigiano', descrizione: 'Pronte in 10 minuti, anche per colazione.',
                tempoMinuti: 10, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Uova', quantita: 4, unita: 'pz' }, { nome: 'Parmigiano', quantita: 20, unita: 'g' },
                    { nome: 'Olio', quantita: 5, unita: 'ml' }
                ],
                procedimento: [
                    _T('Sbatti le uova con il parmigiano, sale e pepe.'),
                    _T('Scalda l\'olio in una padella antiaderente a fuoco basso.'),
                    _T('Versa le uova e mescola con una spatola per 3-4 minuti, finché sono cremose. Servi subito.')
                ]
            },
            {
                id: 'lib_pancake', mode: 'Tradizionale', pasti: ['Colazione', 'Spuntino/Dolce'],
                titolo: 'Pancake al latte', descrizione: 'Pancake soffici per una colazione golosa.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Farina', quantita: 150, unita: 'g' }, { nome: 'Latte', quantita: 200, unita: 'ml' },
                    { nome: 'Uova', quantita: 1, unita: 'pz' }, { nome: 'Zucchero', quantita: 20, unita: 'g' },
                    { nome: 'Lievito per dolci', quantita: 8, unita: 'g' }, { nome: 'Olio', quantita: 10, unita: 'ml' }
                ],
                procedimento: [
                    _T('Mescola farina, zucchero e lievito.'),
                    _T('Aggiungi latte e uovo e mescola fino a un impasto liscio. Lascia riposare 5 minuti.'),
                    _T('Ungi leggermente una padella antiaderente con l\'olio e scaldala a fuoco medio.'),
                    _T('Versa un mestolino di impasto e cuoci circa 2 minuti per lato, finché compaiono le bollicine. Servi con frutta o miele.')
                ]
            },
            {
                id: 'lib_crepes', mode: 'Tradizionale', pasti: ['Colazione', 'Spuntino/Dolce'],
                titolo: 'Crêpes', descrizione: 'Sottili e versatili, dolci o salate.',
                tempoMinuti: 45, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Farina', quantita: 100, unita: 'g' }, { nome: 'Latte', quantita: 250, unita: 'ml' },
                    { nome: 'Uova', quantita: 2, unita: 'pz' }, { nome: 'Olio', quantita: 10, unita: 'ml' }
                ],
                procedimento: [
                    _T('Sbatti le uova, poi aggiungi la farina setacciata e il latte a filo, mescolando per evitare i grumi.'),
                    _T('Lascia riposare la pastella 30 minuti in frigorifero.'),
                    _T('Ungi una padella antiaderente e cuoci un mestolino di pastella per volta, circa 1 minuto per lato.'),
                    _T('Farcisci a piacere.')
                ]
            },
            {
                id: 'lib_riso_latte', mode: 'Tradizionale', pasti: ['Colazione', 'Spuntino/Dolce'],
                titolo: 'Riso al latte', descrizione: 'Cremoso e semplice, da servire tiepido.',
                tempoMinuti: 45, difficolta: 'Facile', porzioni: 4, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Riso', quantita: 150, unita: 'g' }, { nome: 'Latte', quantita: 800, unita: 'ml' },
                    { nome: 'Zucchero', quantita: 60, unita: 'g' }
                ],
                procedimento: [
                    _T('Porta a bollore il latte a fuoco medio.'),
                    _T('Versa il riso e cuoci a fuoco basso per 35-40 minuti, mescolando spesso.'),
                    _T('Aggiungi lo zucchero negli ultimi 10 minuti.'),
                    _T('Servi tiepido, con cannella a piacere.')
                ]
            },
            {
                id: 'lib_torta_yogurt', mode: 'Tradizionale', pasti: ['Colazione', 'Spuntino/Dolce'],
                titolo: 'Torta allo yogurt', descrizione: 'La torta semplice per eccellenza, morbida e veloce.',
                tempoMinuti: 55, difficolta: 'Facile', porzioni: 8, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Uova', quantita: 3, unita: 'pz' }, { nome: 'Yogurt', quantita: 125, unita: 'g' },
                    { nome: 'Zucchero', quantita: 150, unita: 'g' }, { nome: 'Farina', quantita: 250, unita: 'g' },
                    { nome: 'Olio', quantita: 80, unita: 'ml' }, { nome: 'Lievito per dolci', quantita: 16, unita: 'g' }
                ],
                procedimento: [
                    _T('Preriscalda il forno a 180°C e imburra e infarina uno stampo da 22-24 cm.'),
                    _T('Sbatti uova e zucchero per 5 minuti, finché sono chiare e spumose.'),
                    _T('Aggiungi yogurt e olio, poi la farina setacciata con il lievito.'),
                    _T('Versa nello stampo e cuoci per 35-40 minuti. Verifica la cottura con uno stecchino: deve uscire asciutto.')
                ]
            },
            {
                id: 'lib_crema_pasticcera', mode: 'Tradizionale', pasti: ['Spuntino/Dolce'],
                titolo: 'Crema pasticcera', descrizione: 'Per farcire dolci o da mangiare al cucchiaio.',
                tempoMinuti: 20, difficolta: 'Media', porzioni: 4, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Latte', quantita: 500, unita: 'ml' }, { nome: 'Uova', quantita: 4, unita: 'pz' },
                    { nome: 'Zucchero', quantita: 100, unita: 'g' }, { nome: 'Farina', quantita: 40, unita: 'g' }
                ],
                procedimento: [
                    _T('Separa i tuorli dagli albumi (usa solo i tuorli; gli albumi puoi usarli per altre ricette).'),
                    _T('Sbatti i tuorli con lo zucchero, poi aggiungi la farina.'),
                    _T('Scalda il latte e versalo a filo sui tuorli mescolando.'),
                    _T('Rimetti sul fuoco basso e mescola 5-8 minuti, finché la crema si addensa.'),
                    _T('Lascia raffreddare con pellicola a contatto, così non si forma la crosticina.')
                ]
            },
            {
                id: 'lib_pasta_fresca', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta fresca all\'uovo', descrizione: 'Tagliatelle fatte in casa con due soli ingredienti.',
                tempoMinuti: 55, difficolta: 'Media', porzioni: 2, tags: ['vegetariano', 'senzaLattosio'],
                ingredienti: [{ nome: 'Farina', quantita: 200, unita: 'g' }, { nome: 'Uova', quantita: 2, unita: 'pz' }],
                procedimento: [
                    _T('Disponi la farina a fontana e rompi al centro le uova.'),
                    _T('Impasta per circa 10 minuti, finché è liscio ed elastico. Fai riposare 30 minuti coperto.'),
                    _T('Stendi la sfoglia sottile e taglia le tagliatelle.'),
                    _T('Cuoci in acqua salata per 2-3 minuti e condisci a piacere.')
                ]
            },
            // ------------------------ MONSIEUR CUISINE SMART ------------------------
            {
                id: 'lib_mcs_risotto_zucchine', mode: 'MCS', pasti: ['Pranzo', 'Cena'],
                titolo: 'Risotto alle zucchine (MCS)', descrizione: 'Risotto cremoso nel boccale, senza stare ai fornelli.' + _MCS_NOTE,
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Riso', quantita: 160, unita: 'g' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Parmigiano', quantita: 30, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _M('Taglia le zucchine a dadini piccoli. Metti olio e zucchine nel boccale e rosola.', 'Rosolare', '4 min', '100°C', 'Vel. 1', false, 'Spatola'),
                    _M('Aggiungi il riso e tostalo.', '', '2 min', '100°C', 'Vel. 1', true, 'Farfalla (max vel. 4)'),
                    _M('Aggiungi 450 ml di brodo vegetale caldo e un pizzico di sale. Cuoci.', '', '14 min', '100°C', 'Vel. 1', true, 'Farfalla (max vel. 4)'),
                    _M('Aggiungi il parmigiano e manteca.', '', '1 min', 'No calore', 'Vel. 1', true, 'Farfalla (max vel. 4)'),
                    _M('Lascia riposare 2 minuti con il coperchio e servi.', '', '', '', '', false, '')
                ]
            },
            {
                id: 'lib_mcs_vellutata_zucchine', mode: 'MCS', pasti: ['Pranzo', 'Cena'],
                titolo: 'Vellutata di zucchine (MCS)', descrizione: 'Vellutata liscia e leggera, cotta e frullata nel boccale.' + _MCS_NOTE,
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [{ nome: 'Zucchine', quantita: 3, unita: 'pz' }, { nome: 'Olio', quantita: 15, unita: 'ml' }],
                procedimento: [
                    _M('Taglia le zucchine a pezzi. Metti olio e zucchine nel boccale e rosola.', 'Rosolare', '4 min', '100°C', 'Vel. 1', false, 'Spatola'),
                    _M('Aggiungi 300 ml di acqua e sale. Cuoci.', '', '15 min', '100°C', 'Vel. 1', false, ''),
                    _M('Frulla aumentando gradualmente la velocità, fino a una crema liscia.', 'Frullare', '1 min', 'No calore', 'Vel. 8', false, ''),
                    _M('Assaggia, aggiusta di sale e servi con un filo d\'olio.', '', '', '', '', false, '')
                ]
            },
            {
                id: 'lib_mcs_crema_piselli', mode: 'MCS', pasti: ['Pranzo', 'Cena'],
                titolo: 'Crema di piselli (MCS)', descrizione: 'Crema vellutata, senza latticini.' + _MCS_NOTE,
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [{ nome: 'Piselli', quantita: 300, unita: 'g' }, { nome: 'Olio', quantita: 15, unita: 'ml' }],
                procedimento: [
                    _M('Metti olio e piselli nel boccale e rosola.', 'Rosolare', '3 min', '100°C', 'Vel. 1', false, 'Spatola'),
                    _M('Aggiungi 350 ml di acqua e sale. Cuoci.', '', '12 min', '100°C', 'Vel. 1', false, ''),
                    _M('Frulla aumentando gradualmente la velocità.', 'Frullare', '1 min 30 sec', 'No calore', 'Vel. 8', false, ''),
                    _M('Servi calda con un filo d\'olio.', '', '', '', '', false, '')
                ]
            },
            {
                id: 'lib_mcs_pollo_zucchine_vapore', mode: 'MCS', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pollo e zucchine al vapore (MCS)', descrizione: 'Cottura a vapore leggera e senza grassi in eccesso.' + _MCS_NOTE,
                tempoMinuti: 30, difficolta: 'Facile', porzioni: 2, tags: ['senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Pollo', quantita: 300, unita: 'g' }, { nome: 'Zucchine', quantita: 2, unita: 'pz' },
                    { nome: 'Olio', quantita: 10, unita: 'ml' }
                ],
                procedimento: [
                    _M('Se il pollo è surgelato, scongelalo in frigorifero. Taglialo a fettine sottili (circa 1 cm) e le zucchine a rondelle.', '', '', '', '', false, ''),
                    _M('Versa 800 ml di acqua nel boccale e sistema nel cestello pollo e zucchine in un solo strato.', '', '', '', '', false, 'Cestello vapore'),
                    _M('Cuoci a vapore.', 'Cottura a vapore', '20 min', '120°C', 'Vel. 1', false, 'Cestello vapore'),
                    _M('Controlla che il pollo sia cotto all\'interno, senza parti rosa. Condisci con olio e sale.', '', '', '', '', false, '')
                ]
            },
            {
                id: 'lib_carbonara', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Spaghetti alla carbonara', descrizione: 'La classica carbonara con guanciale, uova e pecorino, senza panna.',
                tempoMinuti: 20, difficolta: 'Media', porzioni: 2, tags: [],
                ingredienti: [
                    { nome: 'Pasta', quantita: 180, unita: 'g' }, { nome: 'Guanciale', quantita: 100, unita: 'g' },
                    { nome: 'Uova', quantita: 3, unita: 'pz' }, { nome: 'Pecorino', quantita: 50, unita: 'g' }
                ],
                procedimento: [
                    _T('Metti a bollire abbondante acqua salata e cuoci la pasta al dente.'),
                    _T('Taglia il guanciale a listarelle e rosolalo in una padella a fuoco medio, senza olio, finché è croccante.'),
                    _T('In una ciotola sbatti i tuorli con il pecorino grattugiato e una macinata di pepe; aggiungi un cucchiaio di acqua di cottura.'),
                    _T('Scola la pasta e versala nella padella con il guanciale, fuori dal fuoco. Unisci la crema di uova e mescola velocemente, allungando con acqua di cottura fino a renderla cremosa.'),
                    _T('Servi subito con altro pecorino e pepe.')
                ]
            },
            {
                id: 'lib_amatriciana', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta all\'amatriciana', descrizione: 'Guanciale croccante, pomodoro e pecorino.',
                tempoMinuti: 25, difficolta: 'Facile', porzioni: 2, tags: [],
                ingredienti: [
                    { nome: 'Pasta', quantita: 180, unita: 'g' }, { nome: 'Guanciale', quantita: 100, unita: 'g' },
                    { nome: 'Pelati', quantita: 300, unita: 'g' }, { nome: 'Pecorino', quantita: 40, unita: 'g' }
                ],
                procedimento: [
                    _T('Rosola il guanciale a listarelle in padella senza olio, finché è croccante. Togline metà e tienila da parte.'),
                    _T('Aggiungi i pelati schiacciati, sala e cuoci il sugo a fuoco medio per 12-15 minuti.'),
                    _T('Cuoci la pasta al dente e scolala tenendo un po\' di acqua di cottura.'),
                    _T('Salta la pasta nel sugo, aggiungi il pecorino e il guanciale tenuto da parte. Servi con pepe.')
                ]
            },
            {
                id: 'lib_cacio_pepe', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Spaghetti cacio e pepe', descrizione: 'Tre ingredienti, tanta cremina: pecorino, pepe e pasta.',
                tempoMinuti: 15, difficolta: 'Media', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pasta', quantita: 180, unita: 'g' }, { nome: 'Pecorino', quantita: 70, unita: 'g' },
                    { nome: 'Pepe', quantita: 2, unita: 'g' }
                ],
                procedimento: [
                    _T('Cuoci la pasta in poca acqua salata, così sarà più ricca di amido.'),
                    _T('Tosta il pepe macinato grossolanamente in una padella per un minuto.'),
                    _T('In una ciotola mescola il pecorino grattugiato con poca acqua di cottura tiepida fino a una crema (non bollente, o si formano grumi).'),
                    _T('Scola la pasta al dente, uniscila al pepe con un po\' di acqua di cottura, poi aggiungi la crema di pecorino mescolando fuori dal fuoco. Servi subito.')
                ]
            },
            {
                id: 'lib_gricia', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta alla gricia', descrizione: 'La "carbonara senza uovo": guanciale e pecorino.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: [],
                ingredienti: [
                    { nome: 'Pasta', quantita: 180, unita: 'g' }, { nome: 'Guanciale', quantita: 100, unita: 'g' },
                    { nome: 'Pecorino', quantita: 50, unita: 'g' }, { nome: 'Pepe', quantita: 2, unita: 'g' }
                ],
                procedimento: [
                    _T('Rosola il guanciale a listarelle senza olio, finché è croccante. Tieni da parte il grasso.'),
                    _T('Cuoci la pasta al dente e scolala tenendo acqua di cottura.'),
                    _T('Salta la pasta nella padella con il guanciale, aggiungendo acqua di cottura.'),
                    _T('Fuori dal fuoco manteca con il pecorino e una generosa macinata di pepe, allungando se serve. Servi subito.')
                ]
            },
            {
                id: 'lib_pasta_tonno_pomodorini', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta tonno e pomodorini', descrizione: 'Un primo veloce con tonno, pomodorini e olive.',
                tempoMinuti: 20, difficolta: 'Facile', porzioni: 2, tags: ['senzaLattosio'],
                ingredienti: [
                    { nome: 'Pasta', quantita: 180, unita: 'g' }, { nome: 'Tonno', quantita: 160, unita: 'g' },
                    { nome: 'Pomodorini', quantita: 250, unita: 'g' }, { nome: 'Olive', quantita: 40, unita: 'g' },
                    { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Taglia i pomodorini a metà e saltali in padella con l\'olio per 6-8 minuti.'),
                    _T('Aggiungi il tonno sgocciolato e le olive, insaporisci un paio di minuti.'),
                    _T('Cuoci la pasta al dente e scolala tenendo un po\' di acqua.'),
                    _T('Salta la pasta nel condimento con un filo di acqua di cottura e servi.')
                ]
            },
            {
                id: 'lib_pasta_ceci', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta e ceci', descrizione: 'Confortante e sostanziosa, con un soffritto leggero.',
                tempoMinuti: 40, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaLattosio'],
                ingredienti: [
                    { nome: 'Ceci', quantita: 150, unita: 'g' }, { nome: 'Pasta', quantita: 140, unita: 'g' },
                    { nome: 'Pelati', quantita: 150, unita: 'g' }, { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Se usi ceci secchi, mettili in ammollo la sera prima e lessali finché morbidi (circa 1 ora); in alternativa usa ceci già cotti.'),
                    _T('Scalda l\'olio, aggiungi i pelati schiacciati e cuoci 5 minuti. Unisci i ceci e un paio di mestoli di acqua calda.'),
                    _T('Porta a bollore, aggiungi la pasta corta e cuoci mescolando, aggiungendo acqua calda se si asciuga.'),
                    _T('Aggiusta di sale, lascia riposare 2 minuti e servi con un filo d\'olio a crudo.')
                ]
            },
            {
                id: 'lib_pasta_fagioli', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Pasta e fagioli', descrizione: 'Un piatto unico caldo e nutriente.',
                tempoMinuti: 45, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaLattosio'],
                ingredienti: [
                    { nome: 'Fagioli', quantita: 150, unita: 'g' }, { nome: 'Pasta', quantita: 140, unita: 'g' },
                    { nome: 'Pelati', quantita: 150, unita: 'g' }, { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Ammolla i fagioli secchi la sera prima e lessali finché morbidi; oppure usa fagioli già cotti.'),
                    _T('Soffriggi l\'olio con i pelati per qualche minuto, poi aggiungi i fagioli e acqua calda a coprire.'),
                    _T('Frulla una piccola parte dei fagioli per rendere il tutto più cremoso, se ti piace.'),
                    _T('Unisci la pasta e cuoci mescolando, aggiungendo acqua calda se serve. Sala e servi con olio e pepe.')
                ]
            },
            {
                id: 'lib_zuppa_lenticchie', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Zuppa di lenticchie', descrizione: 'Zuppa leggera e saporita, senza ammollo.',
                tempoMinuti: 40, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Lenticchie', quantita: 180, unita: 'g' }, { nome: 'Pelati', quantita: 200, unita: 'g' },
                    { nome: 'Patate', quantita: 1, unita: 'pz' }, { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Sciacqua le lenticchie (non serve ammollo). Taglia la patata a cubetti.'),
                    _T('Scalda l\'olio, aggiungi i pelati e la patata, insaporisci 3-4 minuti.'),
                    _T('Unisci le lenticchie e acqua calda fino a coprire di 3-4 dita. Cuoci a fuoco medio per 25-30 minuti.'),
                    _T('Aggiusta di sale, aggiungi acqua se serve e servi con un filo d\'olio.')
                ]
            },
            {
                id: 'lib_cous_cous_freddo', mode: 'Tradizionale', pasti: ['Pranzo', 'Cena'],
                titolo: 'Insalata di cous cous', descrizione: 'Piatto freddo veloce con ceci, pomodorini e olive.',
                tempoMinuti: 15, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaLattosio'],
                ingredienti: [
                    { nome: 'Cous cous', quantita: 150, unita: 'g' }, { nome: 'Ceci', quantita: 120, unita: 'g' },
                    { nome: 'Pomodorini', quantita: 150, unita: 'g' }, { nome: 'Olive', quantita: 40, unita: 'g' },
                    { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Versa il cous cous in una ciotola, coprilo con acqua bollente salata (stesso volume) e un filo d\'olio. Copri e lascia gonfiare 5 minuti, poi sgrana con una forchetta.'),
                    _T('Taglia i pomodorini a spicchi e le olive a rondelle.'),
                    _T('Unisci al cous cous i ceci già cotti, i pomodorini e le olive.'),
                    _T('Condisci con olio, sale e, se vuoi, qualche foglia di basilico. Servi freddo o tiepido.')
                ]
            },
            {
                id: 'lib_mcs_crema_lenticchie', mode: 'MCS', pasti: ['Pranzo', 'Cena'],
                titolo: 'Crema di lenticchie (MCS)', descrizione: 'Vellutata di lenticchie cotta e frullata nel boccale.' + _MCS_NOTE,
                tempoMinuti: 35, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Lenticchie', quantita: 180, unita: 'g' }, { nome: 'Patate', quantita: 1, unita: 'pz' },
                    { nome: 'Olio', quantita: 15, unita: 'ml' }
                ],
                procedimento: [
                    _M('Metti nel boccale l\'olio e la patata a cubetti e rosola.', 'Rosolare', '3 min', '120°C', 'Vel. 1', false, 'Spatola'),
                    _M('Aggiungi le lenticchie sciacquate, 600 ml di acqua e sale. Cuoci.', '', '25 min', '100°C', 'Vel. 1', true, 'Farfalla (max vel. 4)'),
                    _M('Togli la farfalla e frulla aumentando gradualmente la velocità, fino a una crema liscia.', 'Frullare', '1 min', 'No calore', 'Vel. 8', false, ''),
                    _M('Assaggia, aggiusta di sale e servi con un filo d\'olio a crudo.', '', '', '', '', false, '')
                ]
            },
            // ------------------------------ APERITIVO ------------------------------
            {
                id: 'lib_bruschette_pomodoro', mode: 'Tradizionale', pasti: ['Aperitivo'],
                titolo: 'Bruschette pomodoro e basilico', descrizione: 'Il classico aperitivo estivo, fresco e veloce.',
                tempoMinuti: 15, difficolta: 'Facile', porzioni: 4, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pane', quantita: 8, unita: 'pz' }, { nome: 'Pomodori', quantita: 400, unita: 'g' },
                    { nome: 'Aglio', quantita: 1, unita: 'pz' }, { nome: 'Olio', quantita: 30, unita: 'ml' },
                    { nome: 'Basilico', quantita: 10, unita: 'g' }
                ],
                procedimento: [
                    _T('Taglia i pomodori a cubetti e condiscili con olio, sale e basilico spezzettato. Lasciali insaporire 10 minuti.'),
                    _T('Tosta le fette di pane.'),
                    _T('Strofina ogni fetta con uno spicchio d\'aglio.'),
                    _T('Distribuisci i pomodori sul pane e servi subito con un filo d\'olio.')
                ]
            },
            {
                id: 'lib_hummus', mode: 'Tradizionale', pasti: ['Aperitivo'],
                titolo: 'Hummus di ceci', descrizione: 'Crema di ceci da servire con verdure o pane.',
                tempoMinuti: 15, difficolta: 'Facile', porzioni: 4, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Ceci', quantita: 250, unita: 'g' }, { nome: 'Olio', quantita: 40, unita: 'ml' },
                    { nome: 'Limone', quantita: 1, unita: 'pz' }, { nome: 'Aglio', quantita: 1, unita: 'pz' }
                ],
                procedimento: [
                    _T('Usa ceci già cotti (o lessati e raffreddati). Tienine da parte qualcuno per decorare.'),
                    _T('Frulla i ceci con olio, succo di limone, aglio, sale e un paio di cucchiai d\'acqua fino a una crema liscia.'),
                    _T('Aggiusta di sale e densità aggiungendo acqua se serve.'),
                    _T('Servi con un filo d\'olio e i ceci interi, accompagnando con verdure o pane.')
                ]
            },
            {
                id: 'lib_guacamole', mode: 'Tradizionale', pasti: ['Aperitivo'],
                titolo: 'Guacamole', descrizione: 'Crema di avocado fresca per nachos e crostini.',
                tempoMinuti: 10, difficolta: 'Facile', porzioni: 4, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Avocado', quantita: 2, unita: 'pz' }, { nome: 'Limone', quantita: 1, unita: 'pz' },
                    { nome: 'Cipolla', quantita: 0.5, unita: 'pz' }, { nome: 'Pomodori', quantita: 1, unita: 'pz' }
                ],
                procedimento: [
                    _T('Schiaccia la polpa degli avocado con una forchetta.'),
                    _T('Aggiungi subito il succo di limone (così non annerisce), sale e un pizzico di peperoncino a piacere.'),
                    _T('Unisci cipolla e pomodoro tritati finemente.'),
                    _T('Mescola e servi subito con nachos o verdure.')
                ]
            },
            {
                id: 'lib_pate_olive', mode: 'Tradizionale', pasti: ['Aperitivo'],
                titolo: 'Paté di olive (tapenade)', descrizione: 'Crema saporita di olive per crostini.',
                tempoMinuti: 10, difficolta: 'Facile', porzioni: 4, tags: ['senzaGlutine', 'senzaLattosio'],
                ingredienti: [
                    { nome: 'Olive', quantita: 200, unita: 'g' }, { nome: 'Acciughe', quantita: 2, unita: 'pz' },
                    { nome: 'Capperi', quantita: 15, unita: 'g' }, { nome: 'Olio', quantita: 40, unita: 'ml' }
                ],
                procedimento: [
                    _T('Assicurati che le olive siano snocciolate.'),
                    _T('Frulla olive, acciughe, capperi (dissalati) e olio fino a una crema grossolana.'),
                    _T('Assaggia prima di salare: acciughe e capperi sono già sapidi.'),
                    _T('Spalma su crostini di pane tostato.')
                ]
            },
            {
                id: 'lib_spiedini_caprese', mode: 'Tradizionale', pasti: ['Aperitivo'],
                titolo: 'Spiedini caprese', descrizione: 'Mozzarella, pomodorini e basilico: colorati e freschi.',
                tempoMinuti: 10, difficolta: 'Facile', porzioni: 4, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Mozzarella', quantita: 250, unita: 'g' }, { nome: 'Pomodorini', quantita: 250, unita: 'g' },
                    { nome: 'Basilico', quantita: 10, unita: 'g' }, { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Usa mozzarelline (bocconcini) o taglia la mozzarella a cubi. Scolala bene.'),
                    _T('Infila su uno stuzzicadenti un pomodorino, una foglia di basilico e un cubo di mozzarella.'),
                    _T('Disponi su un piatto e condisci con olio, sale e pepe poco prima di servire.')
                ]
            },
            {
                id: 'lib_mcs_hummus', mode: 'MCS', pasti: ['Aperitivo'],
                titolo: 'Hummus di ceci (MCS)', descrizione: 'Hummus frullato liscio nel boccale.' + _MCS_NOTE,
                tempoMinuti: 10, difficolta: 'Facile', porzioni: 4, tags: ['vegetariano', 'senzaGlutine', 'senzaLattosio', 'leggero'],
                ingredienti: [
                    { nome: 'Ceci', quantita: 250, unita: 'g' }, { nome: 'Olio', quantita: 40, unita: 'ml' },
                    { nome: 'Limone', quantita: 1, unita: 'pz' }, { nome: 'Aglio', quantita: 1, unita: 'pz' }
                ],
                procedimento: [
                    _M('Metti nel boccale i ceci cotti e scolati, l\'olio, il succo di limone, l\'aglio, sale e 3 cucchiai d\'acqua.', '', '', '', '', false, ''),
                    _M('Frulla aumentando gradualmente la velocità, fermandoti a raccogliere con la spatola, fino a una crema liscia.', 'Frullare', '1 min', 'No calore', 'Vel. 8', false, ''),
                    _M('Assaggia, aggiusta di sale e densità con poca acqua. Servi con un filo d\'olio.', '', '', '', '', false, '')
                ]
            },
            // -------------------------------- BRUNCH -------------------------------
            {
                id: 'lib_french_toast', mode: 'Tradizionale', pasti: ['Brunch', 'Colazione'],
                titolo: 'French toast', descrizione: 'Pane dorato in uovo e latte, dolce e goloso.',
                tempoMinuti: 15, difficolta: 'Facile', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pane', quantita: 4, unita: 'pz' }, { nome: 'Uova', quantita: 2, unita: 'pz' },
                    { nome: 'Latte', quantita: 120, unita: 'ml' }, { nome: 'Zucchero', quantita: 20, unita: 'g' },
                    { nome: 'Burro', quantita: 15, unita: 'g' }
                ],
                procedimento: [
                    _T('Sbatti uova, latte e zucchero (con un pizzico di cannella, se ti piace).'),
                    _T('Immergi le fette di pane nel composto per qualche secondo per lato.'),
                    _T('Sciogli il burro in padella e cuoci le fette 2-3 minuti per lato, finché sono dorate.'),
                    _T('Servi con zucchero a velo, miele, frutta o marmellata.')
                ]
            },
            {
                id: 'lib_avocado_toast', mode: 'Tradizionale', pasti: ['Brunch'],
                titolo: 'Avocado toast con uovo', descrizione: 'Pane tostato, crema di avocado e uovo in camicia.',
                tempoMinuti: 15, difficolta: 'Media', porzioni: 2, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Pane', quantita: 2, unita: 'pz' }, { nome: 'Avocado', quantita: 1, unita: 'pz' },
                    { nome: 'Uova', quantita: 2, unita: 'pz' }, { nome: 'Limone', quantita: 0.5, unita: 'pz' }
                ],
                procedimento: [
                    _T('Schiaccia l\'avocado con succo di limone, sale e pepe.'),
                    _T('Tosta il pane e spalma la crema di avocado.'),
                    _T('Cuoci le uova in camicia: in acqua che sobbolle con un goccio di aceto, versa l\'uovo e cuoci 3 minuti.'),
                    _T('Adagia un uovo su ogni toast, sala e servi subito.')
                ]
            },
            {
                id: 'lib_quiche_pancetta', mode: 'Tradizionale', pasti: ['Brunch', 'Pranzo'],
                titolo: 'Quiche con pancetta', descrizione: 'Torta salata con uova, pancetta e formaggio.',
                tempoMinuti: 55, difficolta: 'Media', porzioni: 6, tags: [],
                ingredienti: [
                    { nome: 'Pasta brise', quantita: 1, unita: 'pz' }, { nome: 'Uova', quantita: 3, unita: 'pz' },
                    { nome: 'Pancetta', quantita: 120, unita: 'g' }, { nome: 'Latte', quantita: 150, unita: 'ml' },
                    { nome: 'Parmigiano', quantita: 50, unita: 'g' }
                ],
                procedimento: [
                    _T('Preriscalda il forno a 190°C. Stendi la pasta brisè in uno stampo e bucherellala con una forchetta.'),
                    _T('Rosola la pancetta a dadini in padella finché è croccante.'),
                    _T('Sbatti le uova con latte, parmigiano, sale e pepe; unisci la pancetta.'),
                    _T('Versa il composto sulla base e cuoci 30-35 minuti, finché è dorato. Servi tiepido.')
                ]
            },
            {
                id: 'lib_omelette_formaggio', mode: 'Tradizionale', pasti: ['Brunch', 'Cena'],
                titolo: 'Omelette al formaggio', descrizione: 'Soffice e veloce, con cuore filante.',
                tempoMinuti: 10, difficolta: 'Facile', porzioni: 1, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Uova', quantita: 3, unita: 'pz' }, { nome: 'Formaggio', quantita: 50, unita: 'g' },
                    { nome: 'Burro', quantita: 10, unita: 'g' }
                ],
                procedimento: [
                    _T('Sbatti le uova con sale e pepe.'),
                    _T('Sciogli il burro in una padella antiaderente a fuoco medio.'),
                    _T('Versa le uova e, quando iniziano a rapprendersi, distribuisci il formaggio al centro.'),
                    _T('Piega l\'omelette a metà, cuoci ancora 1 minuto e servi.')
                ]
            },
            {
                id: 'lib_yogurt_bowl', mode: 'Tradizionale', pasti: ['Brunch', 'Colazione'],
                titolo: 'Yogurt bowl con frutta e cereali', descrizione: 'Colazione sana da comporre in 5 minuti.',
                tempoMinuti: 5, difficolta: 'Facile', porzioni: 1, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Yogurt', quantita: 200, unita: 'g' }, { nome: 'Fiocchi di avena', quantita: 40, unita: 'g' },
                    { nome: 'Frutta', quantita: 100, unita: 'g' }, { nome: 'Miele', quantita: 15, unita: 'g' }
                ],
                procedimento: [
                    _T('Versa lo yogurt in una ciotola.'),
                    _T('Aggiungi i fiocchi d\'avena e la frutta a pezzi.'),
                    _T('Completa con un filo di miele e, a piacere, semi o frutta secca.')
                ]
            },
            // --------------------------------- FESTA -------------------------------
            {
                id: 'lib_lasagne', mode: 'Tradizionale', pasti: ['Festa', 'Pranzo'],
                titolo: 'Lasagne al forno', descrizione: 'Il piatto delle feste: ragù, besciamella e parmigiano.',
                tempoMinuti: 90, difficolta: 'Media', porzioni: 6, tags: [],
                ingredienti: [
                    { nome: 'Sfoglia', quantita: 250, unita: 'g' }, { nome: 'Carne macinata', quantita: 400, unita: 'g' },
                    { nome: 'Pelati', quantita: 700, unita: 'g' }, { nome: 'Latte', quantita: 500, unita: 'ml' },
                    { nome: 'Farina', quantita: 50, unita: 'g' }, { nome: 'Burro', quantita: 50, unita: 'g' },
                    { nome: 'Parmigiano', quantita: 100, unita: 'g' }
                ],
                procedimento: [
                    _T('Ragù: rosola la carne con un filo d\'olio, aggiungi i pelati, sala e cuoci a fuoco basso 40 minuti.'),
                    _T('Besciamella: sciogli il burro, unisci la farina, poi il latte caldo mescolando; cuoci finché si addensa, sala e aggiungi noce moscata.'),
                    _T('In una teglia alterna strati di sfoglia, ragù, besciamella e parmigiano.'),
                    _T('Termina con besciamella e parmigiano. Cuoci a 180°C per 30-35 minuti. Fai riposare 10 minuti prima di servire.')
                ]
            },
            {
                id: 'lib_parmigiana', mode: 'Tradizionale', pasti: ['Festa', 'Pranzo', 'Cena'],
                titolo: 'Parmigiana di melanzane', descrizione: 'Melanzane, pomodoro e mozzarella al forno.',
                tempoMinuti: 75, difficolta: 'Media', porzioni: 6, tags: ['vegetariano', 'senzaGlutine'],
                ingredienti: [
                    { nome: 'Melanzane', quantita: 800, unita: 'g' }, { nome: 'Pelati', quantita: 500, unita: 'g' },
                    { nome: 'Mozzarella', quantita: 250, unita: 'g' }, { nome: 'Parmigiano', quantita: 80, unita: 'g' },
                    { nome: 'Olio', quantita: 40, unita: 'ml' }
                ],
                procedimento: [
                    _T('Taglia le melanzane a fette, salale e lasciale spurgare 30 minuti. Asciugale e grigliale (o cuocile in forno con poco olio).'),
                    _T('Prepara un sugo con i pelati e l\'olio, cuocendo 15 minuti con sale e basilico.'),
                    _T('In una teglia alterna melanzane, sugo, mozzarella a cubetti e parmigiano.'),
                    _T('Cuoci a 180°C per 30 minuti. Lascia riposare 10 minuti prima di servire.')
                ]
            },
            {
                id: 'lib_tiramisu', mode: 'Tradizionale', pasti: ['Festa', 'Spuntino/Dolce'],
                titolo: 'Tiramisù', descrizione: 'Il dolce al cucchiaio più amato, da preparare in anticipo.',
                tempoMinuti: 30, difficolta: 'Media', porzioni: 8, tags: ['vegetariano'],
                ingredienti: [
                    { nome: 'Savoiardi', quantita: 300, unita: 'g' }, { nome: 'Mascarpone', quantita: 500, unita: 'g' },
                    { nome: 'Uova', quantita: 4, unita: 'pz' }, { nome: 'Zucchero', quantita: 100, unita: 'g' },
                    { nome: 'Caffè', quantita: 300, unita: 'ml' }, { nome: 'Cacao', quantita: 20, unita: 'g' }
                ],
                procedimento: [
                    _T('Prepara il caffè e lascialo raffreddare. Separa tuorli e albumi.'),
                    _T('Monta i tuorli con lo zucchero, poi unisci il mascarpone fino a una crema liscia.'),
                    _T('Monta gli albumi a neve ferma e incorporali delicatamente dal basso verso l\'alto.'),
                    _T('Inzuppa velocemente i savoiardi nel caffè e alterna strati di biscotti e crema.'),
                    _T('Termina con la crema, spolvera di cacao e lascia in frigo almeno 4 ore, meglio una notte.')
                ]
            },
            {
                id: 'lib_polpette_sugo', mode: 'Tradizionale', pasti: ['Festa', 'Pranzo', 'Cena'],
                titolo: 'Polpette al sugo', descrizione: 'Morbide polpette nel pomodoro, piacciono a tutti.',
                tempoMinuti: 50, difficolta: 'Facile', porzioni: 4, tags: [],
                ingredienti: [
                    { nome: 'Carne macinata', quantita: 500, unita: 'g' }, { nome: 'Pane', quantita: 50, unita: 'g' },
                    { nome: 'Uova', quantita: 1, unita: 'pz' }, { nome: 'Parmigiano', quantita: 40, unita: 'g' },
                    { nome: 'Pelati', quantita: 500, unita: 'g' }, { nome: 'Olio', quantita: 20, unita: 'ml' }
                ],
                procedimento: [
                    _T('Ammolla il pane nel latte o acqua e strizzalo. Impastalo con carne, uovo, parmigiano, sale e pepe.'),
                    _T('Forma delle polpette con le mani umide.'),
                    _T('Rosolale nell\'olio per qualche minuto, girandole.'),
                    _T('Aggiungi i pelati, un po\' d\'acqua e sale; cuoci coperto a fuoco basso per 25-30 minuti.')
                ]
            },
            {
                id: 'lib_insalata_riso', mode: 'Tradizionale', pasti: ['Festa', 'Pranzo'],
                titolo: 'Insalata di riso', descrizione: 'Il piatto freddo delle feste estive, da preparare prima.',
                tempoMinuti: 30, difficolta: 'Facile', porzioni: 4, tags: ['senzaLattosio'],
                ingredienti: [
                    { nome: 'Riso', quantita: 300, unita: 'g' }, { nome: 'Tonno', quantita: 160, unita: 'g' },
                    { nome: 'Olive', quantita: 60, unita: 'g' }, { nome: 'Pomodorini', quantita: 150, unita: 'g' },
                    { nome: 'Mais', quantita: 100, unita: 'g' }
                ],
                procedimento: [
                    _T('Lessa il riso in acqua salata, scolalo al dente e raffreddalo sotto acqua fredda.'),
                    _T('Taglia i pomodorini e sgocciola tonno, olive e mais.'),
                    _T('Unisci tutto al riso e condisci con olio, sale e un goccio di aceto o limone.'),
                    _T('Mescola e lascia in frigo almeno 1 ora prima di servire.')
                ]
            },
            {
                id: 'lib_pasta_al_forno', mode: 'Tradizionale', pasti: ['Festa', 'Pranzo'],
                titolo: 'Pasta al forno', descrizione: 'Pasta filante e dorata, ottima per tanti ospiti.',
                tempoMinuti: 60, difficolta: 'Facile', porzioni: 6, tags: [],
                ingredienti: [
                    { nome: 'Pasta', quantita: 500, unita: 'g' }, { nome: 'Pelati', quantita: 700, unita: 'g' },
                    { nome: 'Mozzarella', quantita: 250, unita: 'g' }, { nome: 'Parmigiano', quantita: 80, unita: 'g' },
                    { nome: 'Olio', quantita: 30, unita: 'ml' }
                ],
                procedimento: [
                    _T('Prepara un sugo con pelati e olio, cuocendo 15 minuti con sale e basilico.'),
                    _T('Lessa la pasta molto al dente (2 minuti in meno) e scolala.'),
                    _T('Condiscila con il sugo, metà del parmigiano e la mozzarella a cubetti.'),
                    _T('Versa in una teglia, spolvera con il parmigiano rimasto e cuoci a 200°C per 20 minuti, finché è dorata.')
                ]
            }
        ];
