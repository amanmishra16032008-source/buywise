(function () {
    const buttons = document.querySelectorAll('[data-lang]');

    function setSelected(lang) {
        buttons.forEach((btn) => {
            const isActive = btn.getAttribute('data-lang') === lang;
            btn.style.opacity = isActive ? '1' : '0.75';

            const icon = btn.querySelector('i');
            if (icon) icon.style.opacity = isActive ? '1' : '0';
        });
    }

    const current = window.BuywiseI18n ? window.BuywiseI18n.getLanguage() : 'en';
    setSelected(current);

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            if (window.BuywiseI18n) window.BuywiseI18n.setLanguage(lang);
            setSelected(lang);
        });
    });
})();
