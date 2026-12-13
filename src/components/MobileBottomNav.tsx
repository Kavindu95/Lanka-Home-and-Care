import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Home, Info, LayoutGrid, Phone } from 'lucide-react';
import { Language, PageKey } from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';

interface MobileBottomNavProps {
  lang: Language;
  currentPage: PageKey;
}

export function MobileBottomNav({ lang, currentPage }: MobileBottomNavProps) {
  const dict = DICTIONARIES[lang];

  const items: Array<{
    page: PageKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { page: 'home', label: dict.nav.home, icon: Home },
    { page: 'services', label: dict.nav.services, icon: LayoutGrid },
    { page: 'pricing', label: lang === 'si' ? 'පැකේජ' : 'Plans', icon: Calendar },
    { page: 'about', label: lang === 'si' ? 'අප ගැන' : 'About', icon: Info },
    { page: 'contact', label: lang === 'si' ? 'අමතන්න' : 'Contact', icon: Phone },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 z-40 h-14 border-t border-[#225E44] bg-[#174D36] text-white lg:hidden"
    >
      <div className="grid h-full grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            currentPage === item.page ||
            (item.page === 'services' &&
              (currentPage === 'property-watch' || currentPage === 'physiotherapy'));
          return (
            <Link
              key={item.page}
              to={getPagePath(lang, item.page)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-[#F5B928]' : 'text-white/85 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
