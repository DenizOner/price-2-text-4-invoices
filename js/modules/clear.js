// Clear Module: Form temizleme işlemlerini yönetir
(function ClearModule() {
    // Dependency Injection ile bağımlılıkları al
    const Core = DIContainer.resolve('Core');
    const Constants = window.Constants;
    const Utils = window.Utils;

    const clearBtn = document.getElementById('clearBtn');

    function clearForm() {
        const priceInput = document.getElementById(Constants.ELEMENT_IDS.PRICE);
        const islemMerkeziInput = document.getElementById(Constants.ELEMENT_IDS.ISLEM_MERKEZI);
        const gonderenInput = document.getElementById(Constants.ELEMENT_IDS.GONDEREN);
        const alanInput = document.getElementById(Constants.ELEMENT_IDS.ALAN);
        const kartSahibiInput = document.getElementById(Constants.ELEMENT_IDS.KART_SAHIBI);
        const resultEl = document.getElementById(Constants.ELEMENT_IDS.RESULT);
        const unpaidOption = document.getElementById('payOdenmemis');

        [priceInput, islemMerkeziInput, gonderenInput, alanInput, kartSahibiInput].forEach(el => {
            el.value = '';
            el.classList.remove('is-valid', 'is-invalid');
        });
        document.getElementById(Constants.ELEMENT_IDS.CURRENCY).classList.remove('is-valid', 'is-invalid');
        unpaidOption.checked = true;

        resultEl.textContent = '';
        resultEl.classList.remove('text-danger', 'text-success');

        Utils.showToast(window.t('toast.clearForm'), 'success');
        priceInput.focus();

        Core.Bus.emit(Constants.EVENTS.FORM_CLEARED, {});
    }

    clearBtn.addEventListener('click', clearForm);

    // keydown: açık dropdown Esc'i kendisi tüketir (defaultPrevented), form silinmez
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.repeat) return;
        e.preventDefault();
        clearForm();
    });
})();
