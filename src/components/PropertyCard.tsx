import React, { useState } from 'react';
import { Building2 } from 'lucide-react';
import { Property } from '../types/rentoria';
import { TranslationDictionary } from '../i18n/translations';
import { formatEuro } from '../utils/calculations';

interface PropertyCardProps {
  property: Property;
  t: TranslationDictionary;
  onSelect: (property: Property) => void;
  onAdminEdit?: (property: Property) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  t,
  onSelect,
  onAdminEdit,
}) => {
  const [imgError, setImgError] = useState(false);
  const coverUrl = property.photos[0] || '';

  return (
    <article className="bg-white border border-[#E2E6EE] flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <div className="aspect-[4/3] w-full bg-[#F1F3F7] overflow-hidden relative border-b border-[#E2E6EE]">
        {!imgError && coverUrl ? (
          <img
            src={coverUrl}
            alt={`${property.title} — ${property.city}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1C36] to-[#1D3B6A] text-white p-6 text-center">
            <Building2 className="w-8 h-8 text-[#CFAF5E] mb-2" />
            <span className="font-editorial text-lg">{property.city}</span>
            <span className="text-xs text-slate-300 mt-1">{property.neighborhood}</span>
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1 justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
            <span className="truncate">
              {t.countries[property.country]} · {property.city} · {property.neighborhood}
            </span>
          </div>

          <h3 className="font-editorial text-2xl font-semibold text-[#0B1C36] leading-snug mb-2">
            {property.title}
          </h3>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 mb-3">
            <span>{t.propertyTypes[property.propertyType]}</span>
            <span aria-hidden="true">·</span>
            <span>{property.furnished ? t.card.furnished : t.card.unfurnished}</span>
            {property.surfaceArea ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-medium text-[#0B1C36]">
                  {property.surfaceArea} m²
                </span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {property.bedrooms} {t.card.bedrooms}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {property.maxGuests} {t.card.guests}
            </span>
          </div>

          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{property.description}</p>
        </div>

        <div className="pt-4 border-t border-[#E2E6EE] space-y-3">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <span className="font-mono text-lg font-medium text-[#0B1C36] tabular-nums">
                {formatEuro(property.pricePerNight)}
              </span>
              <span className="text-xs text-slate-500 ml-1">{t.card.perNight}</span>
              {property.pricePerMonth ? (
                <span className="text-xs text-slate-500 ml-2 tabular-nums">
                  · {formatEuro(property.pricePerMonth)} {t.card.perMonth}
                </span>
              ) : null}
            </div>
            <span className="text-xs font-medium text-[#9E7B26] whitespace-nowrap shrink-0">
              {t.availability[property.availabilityStatus]}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>
              {t.card.deposit} {property.depositPercent}% · {t.card.minStay}
            </span>
            <span className="truncate max-w-[140px]">
              {t.card.verifiedSource} · {property.sourcePortal}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onSelect(property)}
              className="w-full py-2.5 px-4 bg-[#0B1C36] text-white text-xs font-semibold tracking-wide hover:bg-[#13294B] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.card.viewProperty}
            </button>
            {onAdminEdit && (
              <button
                type="button"
                onClick={() => onAdminEdit(property)}
                className="w-full py-2 px-4 border border-[#B8933A] bg-[#F7F2E4] text-[#0B1C36] text-xs font-semibold hover:bg-[#EFE5C6] transition-colors cursor-pointer whitespace-nowrap"
              >
                Modifier photos & description
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
