// Payment Visibility Module: Ödeme yöntemi görünürlüğünü yönetir
(function PaymentVisibilityModule() {
    // Dependency Injection ile bağımlılıkları al
    const Core = DIContainer.resolve('Core');
    const Constants = window.Constants;

    const islemMerkeziGroup = document.getElementById('islemMerkeziGroup');
    const kartSahibiGroup = document.getElementById('kartSahibiGroup');
    const gonderenGroup = document.getElementById('gonderenGroup');
    const alanGroup = document.getElementById('alanGroup');

    const C = Constants.PAYMENT_METHODS;
    const groups = [
        [islemMerkeziGroup, C.SANALPOS],
        [kartSahibiGroup, C.SANALPOS],
        [gonderenGroup, C.EFT],
        [alanGroup, C.EFT]
    ].map(([el, method]) => ({ el, method, collapse: bootstrap.Collapse.getOrCreateInstance(el, { toggle: false }) }));

    function sync() {
        const selected = document.querySelector('input[name="payment"]:checked')?.value;
        groups.forEach(g => selected === g.method ? g.collapse.show() : g.collapse.hide());
    }

    // Bootstrap, animasyon sürerken gelen show/hide çağrılarını yok sayar; animasyon bitince tekrar eşitle
    groups.forEach(g => {
        g.el.addEventListener('shown.bs.collapse', sync);
        g.el.addEventListener('hidden.bs.collapse', sync);
    });

    document.addEventListener('change', e => {
        if (!e.target.matches('input[name="payment"]')) return;
        sync();
        Core.Bus.emit(Constants.EVENTS.FORM_CHANGED, { byUser: true, source: 'payment', value: e.target.value });
    });

    Core.Bus.on(Constants.EVENTS.FORM_CLEARED, sync);
    sync();
})();