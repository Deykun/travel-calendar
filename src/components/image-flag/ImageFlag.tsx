import type { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';

import { getDayValueFromKm, getShortKmLabel } from '@/utils/distance';
import { cn } from '@/utils/tailwind';

import IconForward from '../icons/IconForward';
import IconPlus from '../icons/IconPlus';
import IconTravel from '../icons/IconTravel';
import IconTravelWrapper from '../icons/IconTravelWrapper';
import { Image } from '../image/Image';
import { fallbackFlags } from './constants';

type Props = {
  className?: string;
  countryCode: string;
  shouldShowHomeMarker?: boolean;
  distance?: number;
  wasUnlocked?: boolean;
  hasAbroadTravel?: boolean;
};

export const ImageFlag = ({
  className = '',
  countryCode,
  shouldShowHomeMarker = false,
  distance = 0,
  wasUnlocked = false,
  hasAbroadTravel = false,
}: PropsWithChildren<Props>) => {
  const { t } = useTranslation();
  const safeCountryCodeForImage = fallbackFlags[countryCode.toUpperCase()] || countryCode.toUpperCase();

  return (
    <span className={cn('inline-flex relative', 'p-1.5', 'bg-[#3d3d3d6e]', 'rounded-[10px]', className)}>
      <Image
        className={cn(
          'w-9',
          'aspect-3/2',
          'object-cover',
          'max-w-none',
          'shrink-0',
          'rounded-sm',
          'saturate-75',
          'drop-shadow',
          'bg-transparent text-[#c6c7a744]',
          'leading-1.5',
          'font-medium',
          'tracking-widest',
          'uppercase',
          'text-xs',
        )}
        alt={countryCode}
        loading="lazy"
        // https://purecatamphetamine.github.io/country-flag-icons/1x1/index.html
        src={`https://purecatamphetamine.github.io/country-flag-icons/3x2/${safeCountryCodeForImage}.svg`}
        onError={() => console.error(`Missing flag for "${safeCountryCodeForImage}".`)}
        title={t(`country.name.${countryCode}`)}
      />
      {shouldShowHomeMarker && (
        <IconTravel className="absolute -bottom-1 -right-1 z-10" classNameSize="size-5" total={0} />
      )}
      {distance > 0 && (
        <IconTravel
          className="absolute -bottom-1 -left-1 z-10 scale-75 origin-bottom-left"
          total={getDayValueFromKm(distance)}
          visualTotal={getShortKmLabel(distance)}
          shouldShowAllNumbers
        />
      )}
      {hasAbroadTravel && (
        <IconTravelWrapper
          className={cn(
            'absolute -left-1 z-10 size-4',
            'bg-[#4173b3] text-black',
            // Distance takes the bottom left corner
            distance > 0 ? '-top-1' : '-bottom-1',
          )}
        >
          <IconForward />
        </IconTravelWrapper>
      )}
      {wasUnlocked && (
        <IconTravelWrapper className={cn('absolute -bottom-1 -right-1 z-10 size-4', 'bg-[#178001] text-white')}>
          <IconPlus />
        </IconTravelWrapper>
      )}
    </span>
  );
};
