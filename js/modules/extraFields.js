// Extra Fields Module: Ek alanları yönetir
(function ExtraFieldsModule() {
    // Dependency Injection ile bağımlılıkları al
    const Core = DIContainer.resolve('Core');
    const Constants = window.Constants;
    const Validation = window.Validation;

    const islemMerkeziInput = document.getElementById(Constants.ELEMENT_IDS.ISLEM_MERKEZI);
    const gonderenInput = document.getElementById(Constants.ELEMENT_IDS.GONDEREN);
    const kartSahibiInput = document.getElementById(Constants.ELEMENT_IDS.KART_SAHIBI);
    const alanInput = document.getElementById(Constants.ELEMENT_IDS.ALAN);

    [islemMerkeziInput, gonderenInput, kartSahibiInput, alanInput].forEach(el => {
        el.addEventListener('input', () => {
            Validation.validateOptional(el.value, el);
            Core.Bus.emit(Constants.EVENTS.FORM_CHANGED, { byUser: false, source: el.id });
        });
        el.addEventListener('change', () => Core.Bus.emit(Constants.EVENTS.FORM_CHANGED, { byUser: true, source: el.id }));
    });

    // Zorunlu alanlar yalnızca ilgili ödeme yöntemi seçiliyken doğrulanır
    const C = Constants.PAYMENT_METHODS;
    [
        [islemMerkeziInput, C.SANALPOS, 'validation.requiredIslemMerkezi'],
        [gonderenInput, C.EFT, 'validation.requiredGonderen'],
        [alanInput, C.EFT, 'validation.requiredAlan']
    ].forEach(([el, method, key]) => {
        el.addEventListener('blur', () => {
            if (document.querySelector('input[name="payment"]:checked')?.value === method) {
                Validation.validateRequired(el.value, window.t(key), el);
            }
        });
    });
})();