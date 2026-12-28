// Tooltip Init Module: Tooltip'leri başlatır ve yönetir
(function TooltipInit() {
    // Tooltip listesi - tüm aktif tooltip'leri saklar
    let tooltipList = [];

    // DOM hazır olana kadar bekle
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTooltips);
    } else {
        initTooltips();
    }

    /**
     * Tüm Bootstrap tooltip'lerini başlatır
     */
    function initTooltips() {
        // Var olan tooltip'ler yalnızca güncellenir: animasyon sürerken dispose etmek Bootstrap 5.3.0'da hata verir
        tooltipList = [...document.querySelectorAll('[data-bs-toggle="tooltip"]')].map(el => {
            const existing = bootstrap.Tooltip.getInstance(el);
            if (!existing) {
                return new bootstrap.Tooltip(el, { trigger: 'hover focus', placement: 'top', animation: true });
            }
            // Tarayıcının kendi title balonu ikinci kez görünmesin
            el.removeAttribute('title');
            const title = el.getAttribute('data-bs-title');
            if (title) existing.setContent({ '.tooltip-inner': title });
            return existing;
        });

        console.log('Tooltips initialized:', tooltipList.length);
    }

    /**
     * Tüm aktif tooltip'leri temizler (dispose eder)
     */
    function disposeTooltips() {
        tooltipList.forEach(tooltip => {
            if (tooltip && typeof tooltip.dispose === 'function') {
                tooltip.dispose();
            }
        });
        tooltipList = [];
    }

    /**
     * Tüm tooltip'leri yeniler (dil değişikliği için)
     * Bu fonksiyon i18nLoader tarafından çağrılır
     */
    function refreshTooltips() {
        console.log('Refreshing tooltips...');
        initTooltips();
    }

    // Global erişim için fonksiyonları expose et
    window.refreshTooltips = refreshTooltips;
    window.initTooltips = initTooltips;
    window.disposeTooltips = disposeTooltips;
})();