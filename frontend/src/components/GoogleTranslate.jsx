import { useEffect } from 'react';

const GoogleTranslate = () => {
    useEffect(() => {
        // Add Google Translate script
        const addScript = () => {
            if (!document.getElementById('google-translate-script')) {
                const script = document.createElement('script');
                script.id = 'google-translate-script';
                script.type = 'text/javascript';
                script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
                script.async = true;
                document.body.appendChild(script);
            }
        };

        // Initialize Google Translate
        window.googleTranslateElementInit = () => {
            if (window.google && window.google.translate) {
                new window.google.translate.TranslateElement(
                    {
                        pageLanguage: 'en',
                        includedLanguages: 'hi,ta,te,bn,mr,gu,kn,ml,pa,ur,en',
                        layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
                        autoDisplay: false,
                    },
                    'google_translate_element'
                );
            }
        };

        // Check if Google Translate is already loaded
        if (window.google && window.google.translate) {
            window.googleTranslateElementInit();
        } else {
            addScript();
        }

        return () => {
            // Cleanup
            const element = document.getElementById('google_translate_element');
            if (element) {
                element.innerHTML = '';
            }
        };
    }, []);

    return (
        <div id="google_translate_element" className="google-translate-container" />
    );
};

export default GoogleTranslate;
