// Output Module: Çıktı üretimini yönetir
(function OutputModule() {
    // Dependency Injection ile bağımlılıkları al
    const Core = DIContainer.resolve('Core');
    const Config = window.Config;
    const Utils = window.Utils;
    const Constants = window.Constants;
    const IDS = Constants.ELEMENT_IDS;
    const C = Constants.PAYMENT_METHODS;

    const byId = id => document.getElementById(id);
    const resultEl = byId(IDS.RESULT);
    const priceInput = byId(IDS.PRICE);
    const currencyEl = byId(IDS.CURRENCY);
    const islemMerkeziInput = byId(IDS.ISLEM_MERKEZI);
    const gonderenInput = byId(IDS.GONDEREN);
    const alanInput = byId(IDS.ALAN);
    const kartSahibiInput = byId(IDS.KART_SAHIBI);

    const CURRENCY_KEYS = {
        TRY: ['lira', 'kurus'],
        USD: ['dollar', 'cent'],
        EUR: ['euro', 'cent_euro']
    };
    let animationTimer;

    // Eksik/hatalı girdide eski çıktının kopyalanmaması için sonucu boşaltır
    function fail(errorKey, field) {
        Utils.setResult('');
        return { errorKey, field };
    }

    // Başarılıysa null, değilse { errorKey, field } döner. Uyarı göstermek çağıranın işidir.
    function generate() {
        priceInput.classList.remove('is-valid', 'is-invalid');
        if (!priceInput.value.trim()) return fail('validation.requiredPrice', priceInput);
        if (!currencyEl.value) return fail('validation.requiredCurrency', currencyEl);

        const price = Utils.parsePrice(priceInput.value, currencyEl.value);
        if (!price) {
            priceInput.classList.add('is-invalid');
            return fail('validation.invalidPrice', priceInput);
        }
        priceInput.classList.add('is-valid');

        const method = document.querySelector('input[name="payment"]:checked')?.value;
        if (!method) return fail('validation.selectPaymentMethod', null);

        const merkez = islemMerkeziInput.value.trim();
        const gonderen = gonderenInput.value.trim();
        const alan = alanInput.value.trim();
        if (method === C.SANALPOS && !merkez) return fail('validation.requiredIslemMerkezi', islemMerkeziInput);
        if (method === C.EFT && !gonderen) return fail('validation.requiredGonderen', gonderenInput);
        if (method === C.EFT && !alan) return fail('validation.requiredAlan', alanInput);

        const lang = window.currentLang || 'tr';
        const [main, sub] = CURRENCY_KEYS[currencyEl.value] || CURRENCY_KEYS.TRY;
        const unit = (key, n) => window.t(`currency.${key}${n === 1 ? '' : '_plural'}`);
        const amount = [
            Utils.numberToWords(price.lira, lang), unit(main, price.lira),
            Utils.numberToWords(price.kurus, lang), unit(sub, price.kurus)
        ].join(' ');

        let payText = Config.getPaymentText(method, { merkez });
        if (method === C.ODEMEMIS) {
            payText += '\n' + window.t('output.odenmemisNote');
        } else if (method === C.SANALPOS) {
            const kart = kartSahibiInput.value.trim();
            if (kart) payText += '\n' + window.t('output.kartSahibi') + ': ' + kart;
        } else if (method === C.EFT) {
            payText += '\n' + window.t('output.gonderenHesap') + ': ' + gonderen;
            payText += '\n' + window.t('output.alanHesap') + ': ' + alan;
        }

        // textContent ile yazıldığı için ek HTML kaçışı gerekmez
        Utils.setResult(`${window.t('currency.yalniz')} ${amount}\n${payText}`);
        resultEl.classList.remove('text-danger');

        // Yeni çıktı animasyonu ekle
        clearTimeout(animationTimer);
        resultEl.classList.add('new-output');
        animationTimer = setTimeout(() => resultEl.classList.remove('new-output'), 400);
        return null;
    }

    // Event dinleyicileri
    Core.Bus.on(Constants.EVENTS.FORM_CHANGED, () => generate());
    Core.Bus.on(Constants.EVENTS.GENERATE_REQUEST, () => generate());
    // Dil değişikliğinde önce Config'i güncelle, sonra generate et
    Core.Bus.on('languageSwitcher:languageChanged', () => {
        Config.refreshFromI18n();
        generate();
    });

    // Global fonksiyon
    window.generateOutput = generate;
})();
