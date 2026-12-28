// Price Input Module: Fiyat giriş işlemlerini yönetir
(function PriceInputModule() {
    // Dependency Injection ile bağımlılıkları al
    const Core = DIContainer.resolve('Core');
    const Constants = window.Constants;
    const Utils = window.Utils;

    const priceInput = document.getElementById(Constants.ELEMENT_IDS.PRICE);
    const currencySelect = document.getElementById(Constants.ELEMENT_IDS.CURRENCY);

    window.addEventListener('load', () => {
        priceInput.focus();
        priceInput.select();
    });

    priceInput.addEventListener('blur', () => {
        const formatted = Utils.formatOnBlur(priceInput.value);
        if (formatted) {
            priceInput.value = formatted;
            Core.Bus.emit(Constants.EVENTS.FORM_CHANGED, { byUser: false, source: 'price:mask' });
            // Uyarıyı her tuşta değil, alandan çıkarken göster
            if (!Utils.parsePrice(formatted, currencySelect.value || 'TRY')) {
                Utils.showToast(window.t('validation.invalidPrice'), 'danger');
            }
        }
    });

    priceInput.addEventListener('input', () => {
        Core.Bus.emit(Constants.EVENTS.FORM_CHANGED, { byUser: false, source: 'price' });
    });

    priceInput.addEventListener('change', () => {
        Core.Bus.emit(Constants.EVENTS.FORM_CHANGED, { byUser: false, source: 'price' });
    });

    currencySelect.addEventListener('change', () => {
        // Currency değiştiğinde localStorage'a kaydet
        localStorage.setItem('selectedCurrency', currencySelect.value);
        console.log('Currency saved to localStorage:', currencySelect.value);

        // Sayıyı yeni para biriminin yerel biçimiyle yeniden yaz
        priceInput.value = Utils.formatOnBlur(priceInput.value);
        Core.Bus.emit(Constants.EVENTS.FORM_CHANGED, { byUser: false, source: 'currency' });
    });
})();