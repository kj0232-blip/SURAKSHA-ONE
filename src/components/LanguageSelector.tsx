import React from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Globe } from 'lucide-react';

const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' }
];

const LanguageSelector: React.FC = () => {
    const { i18n, t } = useTranslation();
    const [isOpen, setIsOpen] = React.useState(false);

    const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

    const changeLanguage = (languageCode: string) => {
        i18n.changeLanguage(languageCode);
        setIsOpen(false);
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-card border border-border hover:bg-muted/50 transition-colors duration-200 min-w-[120px]"
                aria-label="Select Language"
            >
                <Globe size={16} className="text-gray-500" />
                <span className="text-sm font-medium text-foreground">
                    {currentLanguage.flag} {currentLanguage.name}
                </span>
                <ChevronDown
                    size={14}
                    className={`text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 mt-1 w-full bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                    {languages.map((language) => (
                        <button
                            key={language.code}
                            onClick={() => changeLanguage(language.code)}
                            className={`w-full flex items-center space-x-3 px-3 py-2 text-left hover:bg-muted/50 transition-colors duration-150 ${i18n.language === language.code ? 'bg-primary/10 text-primary' : 'text-foreground'
                                }`}
                        >
                            <span className="text-lg">{language.flag}</span>
                            <span className="text-sm font-medium">{language.name}</span>
                            {i18n.language === language.code && (
                                <div className="ml-auto w-2 h-2 bg-primary rounded-full"></div>
                            )}
                        </button>
                    ))}
                </div>
            )}

            {/* Overlay to close dropdown when clicking outside */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </div>
    );
};

export default LanguageSelector;