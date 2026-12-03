import React, { useState, useMemo } from 'react';
import { MenuItem } from '../types.js';
import {
  UtensilsCrossed,
  Wine,
  Search,
  ChevronDown,
  X,
} from 'lucide-react';

interface EventMenuSectionProps {
  menuItems: MenuItem[];
}

const FOOD_CATEGORIES = [
  'Appetizers',
  'Platters',
  'Soups',
  'Main Course (Sides)',
  'Proteins',
  'Grills',
];

const DRINKS_CATEGORIES = [
  'Cocktails',
  'Mocktails',
  'Fresh Juice',
  'Bottles - Whiskey',
  'Bottles - Cognac',
  'Bottles - Vodka / Tequila',
  'Red Wine',
  'White Wine',
  'Arabian Tea',
  'Water & Soft Drinks',
];

function resolveSection(item: MenuItem): 'Food' | 'Drinks' {
  if (item.section === 'Food' || item.section === 'Drinks') {
    return item.section;
  }
  return DRINKS_CATEGORIES.includes(item.category) ? 'Drinks' : 'Food';
}

export const EventMenuSection: React.FC<EventMenuSectionProps> = ({ menuItems }) => {
  const [selectedSection, setSelectedSection] = useState<'ALL' | 'Food' | 'Drinks'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const availableItems = useMemo(
    () => menuItems.filter((item) => item.isAvailable !== false),
    [menuItems],
  );

  // Categories available for the active primary section tab
  const visibleCategories = useMemo(() => {
    const ordered =
      selectedSection === 'Food'
        ? FOOD_CATEGORIES
        : selectedSection === 'Drinks'
        ? DRINKS_CATEGORIES
        : [...FOOD_CATEGORIES, ...DRINKS_CATEGORIES];

    const present = new Set(
      availableItems
        .filter((item) => selectedSection === 'ALL' || resolveSection(item) === selectedSection)
        .map((item) => item.category),
    );

    const extra = Array.from(present).filter((cat) => !ordered.includes(cat));
    return [...ordered.filter((cat) => present.has(cat)), ...extra];
  }, [availableItems, selectedSection]);

  const handleSectionChange = (section: 'ALL' | 'Food' | 'Drinks') => {
    setSelectedSection(section);
    setSelectedCategory('ALL');
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return availableItems.filter((item) => {
      const sec = resolveSection(item);
      if (selectedSection !== 'ALL' && sec !== selectedSection) return false;
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (q) {
        const match =
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          sec.toLowerCase().includes(q) ||
          (item.description && item.description.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [availableItems, selectedSection, selectedCategory, searchQuery]);

  // Group filtered items into Food -> Categories and Drinks -> Categories
  const groupedSections = useMemo(() => {
    const sectionsToRender: Array<'Food' | 'Drinks'> =
      selectedSection === 'ALL' ? ['Food', 'Drinks'] : [selectedSection];

    return sectionsToRender
      .map((sec) => {
        const orderedCats = sec === 'Food' ? FOOD_CATEGORIES : DRINKS_CATEGORIES;
        const secItems = filteredItems.filter((item) => resolveSection(item) === sec);
        const catMap = new Map<string, MenuItem[]>();

        for (const item of secItems) {
          const list = catMap.get(item.category) || [];
          list.push(item);
          catMap.set(item.category, list);
        }

        const extraCats = Array.from(catMap.keys()).filter((c) => !orderedCats.includes(c));
        const categories = [...orderedCats, ...extraCats]
          .filter((cat) => catMap.has(cat))
          .map((cat) => ({
            category: cat,
            items: catMap.get(cat)!,
          }));

        return {
          section: sec,
          categories,
          totalCount: secItems.length,
        };
      })
      .filter((group) => group.categories.length > 0);
  }, [filteredItems, selectedSection]);

  const foodCount = useMemo(
    () => availableItems.filter((i) => resolveSection(i) === 'Food').length,
    [availableItems],
  );
  const drinksCount = useMemo(
    () => availableItems.filter((i) => resolveSection(i) === 'Drinks').length,
    [availableItems],
  );

  return (
    <section id="menu" className="section-shell border-t border-[var(--hideout-line)] text-[var(--ui-text)]">
      {/* Section Heading */}
      <div className="section-heading">
        <p className="eyebrow">DIGITAL MENU · PRICES IN NIGERIAN NAIRA (₦)</p>
        <h2>
          Food &amp; <em>drinks menu.</em>
        </h2>
        <p>
          Explore our full selection of appetizers, platters, soups, grills, cocktails, bottles, wines, and refreshments.
        </p>
      </div>

      {/* Primary Section Tabs (Food / Drinks) & Search */}
      <div className="max-w-5xl mx-auto mb-10 space-y-5">
        {/* Food / Drinks Primary Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-2.5" role="tablist" aria-label="Menu sections">
          <button
            type="button"
            role="tab"
            aria-selected={selectedSection === 'ALL'}
            onClick={() => handleSectionChange('ALL')}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer border ${
              selectedSection === 'ALL'
                ? 'bg-[var(--brand-violet)] text-[var(--ui-text)] border-[var(--brand-violet)] shadow-md'
                : 'bg-[var(--brand-surface)] text-[var(--ui-muted)] border-[var(--ui-border)] hover:text-[var(--ui-text)] hover:border-[var(--brand-gold)]'
            }`}
          >
            All Menu ({availableItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedSection === 'Food'}
            onClick={() => handleSectionChange('Food')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer border ${
              selectedSection === 'Food'
                ? 'bg-[var(--brand-violet)] text-[var(--ui-text)] border-[var(--brand-violet)] shadow-md'
                : 'bg-[var(--brand-surface)] text-[var(--ui-muted)] border-[var(--ui-border)] hover:text-[var(--ui-text)] hover:border-[var(--brand-gold)]'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Food ({foodCount})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedSection === 'Drinks'}
            onClick={() => handleSectionChange('Drinks')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer border ${
              selectedSection === 'Drinks'
                ? 'bg-[var(--brand-violet)] text-[var(--ui-text)] border-[var(--brand-violet)] shadow-md'
                : 'bg-[var(--brand-surface)] text-[var(--ui-muted)] border-[var(--ui-border)] hover:text-[var(--ui-text)] hover:border-[var(--brand-gold)]'
            }`}
          >
            <Wine className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Drinks ({drinksCount})</span>
          </button>
        </div>

        {/* Search Box */}
        <div className="relative max-w-md mx-auto">
          <Search className="w-4 h-4 text-[var(--brand-gold)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search food and drinks menu"
            placeholder="Search menu items or categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 bg-[var(--brand-surface)] border border-[var(--ui-border)] rounded-xl text-xs sm:text-sm text-[var(--ui-text)] focus:outline-none focus:border-[var(--brand-gold)] placeholder:text-[var(--ui-muted)] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ui-muted)] hover:text-[var(--ui-text)] cursor-pointer p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Mobile Category Select Dropdown */}
        <div className="block sm:hidden">
          <label htmlFor="mobile-menu-category" className="block text-[10px] font-semibold uppercase tracking-widest text-[var(--brand-gold)] mb-1.5">
            Category
          </label>
          <div className="relative">
            <select
              id="mobile-menu-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none py-3 px-4 rounded-xl bg-[var(--brand-surface)] border border-[var(--ui-border)] text-xs font-semibold text-[var(--ui-text)] focus:outline-none focus:border-[var(--brand-gold)]"
            >
              <option value="ALL">
                {selectedSection === 'ALL' ? 'All Categories' : `All ${selectedSection} Categories`}
              </option>
              {visibleCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--brand-gold)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          </div>
        </div>

        {/* Desktop / Tablet Category Pills */}
        <div className="hidden sm:flex flex-wrap justify-center gap-2" aria-label="Category filter">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
              selectedCategory === 'ALL'
                ? 'bg-[var(--ui-raised)] text-[var(--brand-champagne)] border-[var(--brand-gold)]'
                : 'bg-[var(--brand-surface)] text-[var(--ui-muted)] border-[var(--ui-border)] hover:text-[var(--ui-text)] hover:border-[var(--brand-gold)]/50'
            }`}
          >
            All Categories
          </button>
          {visibleCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                selectedCategory === cat
                  ? 'bg-[var(--ui-raised)] text-[var(--brand-champagne)] border-[var(--brand-gold)]'
                  : 'bg-[var(--brand-surface)] text-[var(--ui-muted)] border-[var(--ui-border)] hover:text-[var(--ui-text)] hover:border-[var(--brand-gold)]/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Content */}
      {groupedSections.length === 0 ? (
        <div className="text-center p-10 glass-panel rounded-2xl max-w-md mx-auto space-y-2">
          <UtensilsCrossed className="w-8 h-8 text-[var(--brand-gold)] mx-auto" aria-hidden="true" />
          <p className="font-semibold text-[var(--ui-text)]">No menu items match your search</p>
          <p className="text-xs text-[var(--ui-muted)]">Try clearing your search or selecting a different category.</p>
        </div>
      ) : (
        <div className="space-y-14">
          {groupedSections.map(({ section, categories }) => (
            <div key={section} className="space-y-6">
              {/* Primary Section Header (FOOD / DRINKS) */}
              <div className="flex items-center justify-between border-b border-[var(--ui-border)] pb-3">
                <div className="flex items-center gap-3">
                  {section === 'Food' ? (
                    <UtensilsCrossed className="w-5 h-5 text-[var(--brand-gold)]" aria-hidden="true" />
                  ) : (
                    <Wine className="w-5 h-5 text-[var(--brand-gold)]" aria-hidden="true" />
                  )}
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ui-text)]" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
                    {section}
                  </h3>
                </div>
                <span className="text-[10px] font-code uppercase tracking-widest text-[var(--ui-muted)]">
                  Prices in NGN (₦)
                </span>
              </div>

              {/* Category Cards Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {categories.map(({ category, items }) => (
                  <article
                    key={`${section}-${category}`}
                    className="glass-panel rounded-xl p-5 sm:p-6 flex flex-col justify-between min-w-0"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-[var(--ui-border)]/70">
                        <h4 className="text-lg sm:text-xl font-semibold text-[var(--brand-champagne)]" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
                          {category}
                        </h4>
                        <span className="text-[10px] font-code uppercase tracking-wider text-[var(--ui-muted)] shrink-0">
                          {items.length} {items.length === 1 ? 'item' : 'items'}
                        </span>
                      </div>

                      <ul className="divide-y divide-[var(--ui-border)]/45">
                        {items.map((item) => (
                          <li
                            key={item.id}
                            className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {item.imageUrl && (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[var(--ui-border)]"
                                  loading="lazy"
                                />
                              )}
                              <div className="min-w-0">
                                <span className="block text-sm font-medium text-[var(--ui-text)] leading-snug">
                                  {item.name}
                                </span>
                                {item.description && (
                                  <span className="block text-xs text-[var(--ui-muted)] mt-0.5 leading-relaxed">
                                    {item.description}
                                  </span>
                                )}
                              </div>
                            </div>

                            <span className="font-code text-sm sm:text-base font-bold text-[var(--ui-success)] shrink-0 tabular-nums">
                              ₦{item.price.toLocaleString('en-NG')}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
