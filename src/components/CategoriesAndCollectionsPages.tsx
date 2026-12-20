import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { CategoryRecord, CollectionRecord, MarketplaceProduct } from '../types/marketplace';
import { Locale } from '../types/sizing';
import { LoopstackEditorialBar, LoopstackWordReveal } from './LoopstackPrimitives';

export const CATEGORIES_BG_VIDEO_URL =
  '/assets/aistudio/From_Klickpin.com-_643733340539918935-pin-id-643733340539918935_d558d035.mp4';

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
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <LoopstackWordReveal
          as="h1"
          text={mt.navCategories}
          className="font-ls-serif text-4xl font-normal leading-[1.15] tracking-[-0.015em] text-white sm:text-5xl"
        />
        <LoopstackEditorialBar
          leftLabel="TAZRZIT"
          rightLabel={
            locale === 'ar'
              ? 'فئات مختارة'
              : locale === 'zgh'
                ? 'ⵜⴰⴳⴳⴰⵢⵉⵏ ⵉⵜⵜⵓⵙⵜⵉⵏ'
                : locale === 'fr'
                  ? 'Catégories Choisies'
                  : 'Curated Forms'
          }
          className="mt-8 text-start"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categorySlug === cat.slug).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/20 bg-black/55 backdrop-blur-md text-start transition-all duration-300 hover:border-white/50 hover:bg-black/65 hover:-translate-y-0.5"
            >
              <div>
                <div className="overflow-hidden rounded-t-2xl border-b border-white/15 bg-[#050506]/60 p-3">
                  <img
                    src={cat.imagePath}
                    alt={cat.name[locale]}
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-ls-serif text-2xl font-normal text-white">
                      {cat.name[locale]}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-0.5 font-data text-xs text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14]" aria-hidden="true" />
                      {count}
                    </span>
                  </div>
                  <p className="mt-2.5 font-ls-outfit text-xs leading-relaxed text-white/60">
                    {cat.description[locale]}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/15 px-6 py-4 font-ls-outfit text-xs font-medium text-white">
                <span>{mt.exploreShopBtn}</span>
                <span className="apple-glass-icon flex h-8 w-8 items-center justify-center transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </span>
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
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <LoopstackWordReveal
          as="h1"
          text={mt.navCollections}
          className="font-ls-serif text-4xl font-normal leading-[1.15] tracking-[-0.015em] text-white sm:text-5xl"
        />
        <LoopstackEditorialBar
          leftLabel="Morocco Heritage Vault"
          rightLabel="Tiznit · Anti-Atlas · Sahara"
          className="mt-8 text-start"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
        {collections.map((col) => {
          const count = products.filter((p) => p.collectionSlug === col.slug).length;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => onSelectCollection(col.slug)}
              className="group grid cursor-pointer grid-cols-1 overflow-hidden rounded-2xl border border-white/18 bg-black/80 text-start transition-all duration-300 hover:border-white/50 hover:-translate-y-0.5 sm:grid-cols-12"
            >
              <div className="bg-[#050506] p-3 sm:col-span-5">
                <img
                  src={col.imagePath}
                  alt={col.name[locale]}
                  referrerPolicy="no-referrer"
                  className="h-full min-h-[210px] w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col justify-between p-6 sm:col-span-7">
                <div>
                  <span className="inline-flex items-center gap-2 font-data text-xs uppercase tracking-wider text-white/65">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14]" aria-hidden="true" />
                    {col.region} · {count} {mt.resultsCount}
                  </span>
                  <h2 className="font-ls-serif mt-2.5 text-2xl font-normal text-white">
                    {col.name[locale]}
                  </h2>
                  <p className="mt-2.5 font-ls-outfit text-xs leading-relaxed text-white/60">
                    {col.description[locale]}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-2.5 font-ls-outfit text-xs font-medium text-white">
                  <span>{mt.exploreShopBtn}</span>
                  <span className="apple-glass-icon flex h-8 w-8 items-center justify-center transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
};
