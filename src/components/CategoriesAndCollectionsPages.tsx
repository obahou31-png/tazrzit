import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { CategoryRecord, CollectionRecord, MarketplaceProduct } from '../types/marketplace';
import { Locale } from '../types/sizing';

interface CategoriesPageProps {
  locale: Locale;
  categories: CategoryRecord[];
  products: MarketplaceProduct[];
  onSelectCategory: (slug: string) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  locale,
  categories,
  products,
  onSelectCategory,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="border-b border-[#2D3138] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC080]">TAZRZIT</p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-[#F5F0E8]">{mt.navCategories}</h1>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categorySlug === cat.slug).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className="group flex cursor-pointer flex-col justify-between border border-[#2D3138] bg-[#131518] text-start transition-colors hover:border-[#C9A661]"
            >
              <div>
                <div className="border-b border-[#2D3138] bg-[#0B0C0E] p-3">
                  <img
                    src={cat.imagePath}
                    alt={cat.name[locale]}
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-semibold text-[#F5F0E8] group-hover:text-[#DFC080]">
                      {cat.name[locale]}
                    </h2>
                    <span className="font-data text-xs text-[#C9A661]">{count}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#C2C8D0]">
                    {cat.description[locale]}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[#2D3138] px-6 py-3.5 text-xs font-semibold text-[#DFC080]">
                <span>{mt.exploreShopBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
};

interface CollectionsPageProps {
  locale: Locale;
  collections: CollectionRecord[];
  products: MarketplaceProduct[];
  onSelectCollection: (slug: string) => void;
}

export const CollectionsPage: React.FC<CollectionsPageProps> = ({
  locale,
  collections,
  products,
  onSelectCollection,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="border-b border-[#2D3138] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC080]">
          Morocco Heritage Vault
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-[#F5F0E8]">{mt.navCollections}</h1>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
        {collections.map((col) => {
          const count = products.filter((p) => p.collectionSlug === col.slug).length;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => onSelectCollection(col.slug)}
              className="group grid cursor-pointer grid-cols-1 border border-[#2D3138] bg-[#131518] text-start transition-colors hover:border-[#C9A661] sm:grid-cols-12"
            >
              <div className="bg-[#0B0C0E] p-3 sm:col-span-5">
                <img
                  src={col.imagePath}
                  alt={col.name[locale]}
                  referrerPolicy="no-referrer"
                  className="h-full min-h-[200px] w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-between p-6 sm:col-span-7">
                <div>
                  <span className="font-data text-xs uppercase tracking-wider text-[#C9A661]">
                    {col.region} · {count} {mt.resultsCount}
                  </span>
                  <h2 className="font-display mt-2 text-2xl font-semibold text-[#F5F0E8] group-hover:text-[#DFC080]">
                    {col.name[locale]}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#C2C8D0]">
                    {col.description[locale]}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#DFC080]">
                  <span>{mt.exploreShopBtn}</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
};
