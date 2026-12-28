// Utils Module: Yardımcı fonksiyonlar
const Utils = (function () {
    // Payment texts will be injected via Config module
    let paymentTexts = {};

    function setPaymentTexts(texts) {
        paymentTexts = texts;
    }

    function getNumbers(lang) {
        const i18n = lang === 'tr' ? window.I18nTr : window.I18nEn;
        return i18n.numbers;
    }

    function numberToWords(num, lang = 'tr') {
        num = Math.floor(num);
        if (num === 0) return (lang === 'tr' ? window.I18nTr : window.I18nEn).currency.sifir;

        if (lang === 'en') {
            return numberToWordsEn(num);
        } else {
            return numberToWordsTr(num);
        }
    }

    function numberToWordsTr(num) {
        const numbers = getNumbers('tr');
        const onesTr = numbers.ones;
        const tensTr = numbers.tens;
        const thousandsTr = numbers.thousands;
        const parts = [];
        let idx = 0;
        while (num > 0) {
            const chunk = num % 1000;
            if (chunk > 0) {
                let chunkParts = [];
                const hundred = Math.floor(chunk / 100);
                const remainder = chunk % 100;

                if (hundred) {
                    if (hundred === 1) chunkParts.push(window.I18nTr.currency.yuz);
                    else chunkParts.push(onesTr[hundred] + ' ' + window.I18nTr.currency.yuz);
                }

                if (remainder >= 10 && remainder < 20) {
                    const tenVal = Math.floor(remainder / 10);
                    chunkParts.push(tensTr[tenVal]);
                    if (remainder % 10) chunkParts.push(onesTr[remainder % 10]);
                } else {
                    const ten = Math.floor(remainder / 10);
                    const one = remainder % 10;
                    if (ten) chunkParts.push(tensTr[ten]);
                    if (one) chunkParts.push(onesTr[one]);
                }

                if (idx > 0) {
                    if (idx === 1 && chunk === 1) {
                        chunkParts = [thousandsTr[1]];
                    } else if (thousandsTr[idx]) {
                        chunkParts.push(thousandsTr[idx]);
                    }
                }
                parts.unshift(chunkParts.join(' ').trim());
            }
            num = Math.floor(num / 1000);
            idx++;
        }
        return parts.join(' ').replace(/\s+/g, ' ').trim();
    }

    function numberToWordsEn(num) {
        if (num === 0) return window.I18nEn.currency.sifir;
        if (num < 0) return window.I18nEn.currency.negative + ' ' + numberToWordsEn(-num);

        const numbers = getNumbers('en');
        const onesEn = numbers.ones;
        const tensEn = numbers.tens;
        const teensEn = numbers.teens;
        const thousandsEn = numbers.thousands;

        const parts = [];
        let idx = 0;
        while (num > 0) {
            const chunk = num % 1000;
            if (chunk > 0) {
                let chunkStr = numberToWordsEnChunk(chunk, onesEn, tensEn, teensEn);
                if (idx > 0 && thousandsEn[idx]) {
                    chunkStr += ' ' + thousandsEn[idx];
                }
                parts.unshift(chunkStr);
            }
            num = Math.floor(num / 1000);
            idx++;
        }
        return parts.join(' ').replace(/\s+/g, ' ').trim();
    }
    function numberToWordsEnChunk(num, onesEn, tensEn, teensEn) {
        const parts = [];
        const hundred = Math.floor(num / 100);
        const remainder = num % 100;

        if (hundred > 0) {
            parts.push(onesEn[hundred] + ' ' + window.I18nEn.currency.hundred);
        }

        if (remainder > 0) {
            if (remainder < 10) {
                parts.push(onesEn[remainder]);
            } else if (remainder < 20) {
                parts.push(teensEn[remainder - 10]);
            } else {
                const ten = Math.floor(remainder / 10);
                const one = remainder % 10;
                let str = tensEn[ten];
                if (one > 0) {
                    str += '-' + onesEn[one];
                }
                parts.push(str);
            }
        }

        return parts.join(' ').trim();
    }

    // Fiyat metnini ayrıştırır: "1.234,56", "1,234.56", "150.50", "₺1.234,56" ...
    // Geçersiz, negatif, 2'den fazla ondalıklı veya 13 haneden büyük değerlerde null döner.
    function parsePrice(value, currency = 'TRY') {
        const text = String(value).replace(/₺|\$|€|TRY|USD|EUR|TL/gi, '').replace(/\s/g, '');
        if (!/^(\d[\d.,]*|[.,]\d+)$/.test(text)) return null;

        const lastDot = text.lastIndexOf('.');
        const lastComma = text.lastIndexOf(',');
        const last = Math.max(lastDot, lastComma);
        let decimalAt = -1;

        if (lastDot >= 0 && lastComma >= 0) {
            decimalAt = last;
        } else if (last >= 0) {
            // Tek tür ayraç: tekrar ediyorsa veya "1.234" gibi yerel binlik biçimindeyse binlik ayracıdır
            const sep = text[last];
            const groupSep = currency === 'USD' ? ',' : '.';
            const repeated = text.indexOf(sep) !== last;
            const grouped = sep === groupSep && /^[1-9]\d{0,2}[.,]\d{3}$/.test(text);
            if (!repeated && !grouped) decimalAt = last;
        }

        const intPart = decimalAt >= 0 ? text.slice(0, decimalAt) : text;
        const fraction = decimalAt >= 0 ? text.slice(decimalAt + 1) : '';
        if (!/^\d{0,2}$/.test(fraction)) return null;
        if (!/^(\d*|\d{1,3}([.,])\d{3}(\2\d{3})*)$/.test(intPart)) return null;

        const digits = intPart.replace(/[.,]/g, '').replace(/^0+(?=\d)/, '') || '0';
        if (digits.length > 13) return null;

        const cents = fraction.padEnd(2, '0');
        return { lira: Number(digits), kurus: Number(cents), value: Number(`${digits}.${cents}`) };
    }

    function formatOnBlur(value) {
        if (!value) return '';

        const currency = document.getElementById('currency')?.value || 'TRY';
        const price = parsePrice(value, currency);
        if (!price) return value;

        const locale = window.I18nTr.formatting.localeMap[currency] || 'tr-TR';
        return new Intl.NumberFormat(locale, {
            style: 'currency', currency, minimumFractionDigits: 2
        }).format(price.value);
    }

    function setResult(text) {
        const resultEl = document.getElementById('result');
        resultEl.textContent = text;
    }

    function validateRequired(value, message, el = null) {
        return Validation.validateRequired(value, message, el);
    }

    function showToast(message, type = 'success') {
        const toastBox = document.getElementById('toastBox');
        const toastMessage = document.getElementById('toastMessage');
        toastMessage.textContent = message;
        toastBox.classList.remove('bg-success', 'bg-danger');
        toastBox.classList.add(type === 'danger' ? 'bg-danger' : 'bg-success');
        const toast = bootstrap.Toast.getOrCreateInstance(toastBox);
        toast.show();
    }

    return {
        numberToWords,
        parsePrice,
        formatOnBlur,
        setResult,
        validateRequired,
        showToast,
        paymentTexts,
        setPaymentTexts
    };
})();

if (typeof module !== 'undefined') {
    module.exports = Utils;
}

window.Utils = Utils;