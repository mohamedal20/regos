import React, { useState, useEffect } from 'react';
import { Package, CalendarDays, Building2, Languages } from 'lucide-react';
import MissingItems from './components/MissingItems';
import Reservations from './components/Reservations';
import { translations, Language } from './utils/translations';
import { loadFromStorage, saveToStorage } from './services/storage';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'items' | 'reservations'>('items');
  const [lang, setLang] = useState<Language>('en');

  // Load language preference
  useEffect(() => {
    const savedLang = loadFromStorage<Language>('regus_app_lang', 'en');
    setLang(savedLang);
  }, []);

  // Save language preference and update document direction
  useEffect(() => {
    saveToStorage('regus_app_lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const t = translations[lang];

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'ar' : 'en');
  };

  return (
    <div className={`min-h-screen flex flex-col bg-regus-50 font-sans ${lang === 'ar' ? 'font-arabic' : ''}`}>
      {/* Navigation Bar */}
      <header className="bg-white text-slate-900 sticky top-0 z-40 shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Building2 className="h-6 w-6 text-slate-600" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">{t.appTitle}</h1>
                <p className="text-xs text-slate-500">{t.appSubtitle}</p>
              </div>
            </div>
            
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors border border-slate-200 shadow-sm"
            >
              <Languages size={14} />
              <span>{lang === 'en' ? 'العربية' : 'English'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Tab Switcher - Optimized for Mobile */}
        <div className="flex justify-center mb-6 md:mb-8 px-0 sm:px-4">
          <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 flex w-full md:w-auto">
            <button
              onClick={() => setActiveTab('items')}
              className={`flex-1 md:flex-none flex justify-center items-center gap-2 px-4 md:px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'items'
                  ? 'bg-slate-800 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Package size={18} />
              <span className="truncate">{t.tabs.items}</span>
            </button>
            <button
              onClick={() => setActiveTab('reservations')}
              className={`flex-1 md:flex-none flex justify-center items-center gap-2 px-4 md:px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'reservations'
                  ? 'bg-slate-800 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <CalendarDays size={18} />
              <span className="truncate">{t.tabs.reservations}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="animate-fade-in">
          {activeTab === 'items' ? (
            <div className="space-y-4">
              <div className="mb-2 px-1">
                <h2 className="text-xl font-bold text-slate-800">{t.missingItems.title}</h2>
                <p className="text-slate-500 text-sm">{t.missingItems.subtitle}</p>
              </div>
              <MissingItems lang={lang} />
            </div>
          ) : (
             <div className="space-y-4">
              <div className="mb-2 px-1">
                <h2 className="text-xl font-bold text-slate-800">{t.reservations.title}</h2>
                <p className="text-slate-500 text-sm">{t.reservations.subtitle}</p>
              </div>
              <Reservations lang={lang} />
            </div>
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-slate-400">
            &copy; {new Date().getFullYear()} {t.appTitle}.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;