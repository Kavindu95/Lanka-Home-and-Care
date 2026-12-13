import React, { useState } from 'react';
import { BrandImageKey } from '../config/business';
import { useBrandMedia } from '../context/MediaContext';

interface BrandImageProps {
  imageKey: BrandImageKey;
  alt: string;
  className?: string;
  priority?: boolean;
  showSlotHint?: boolean;
}

function PlaceholderIllustration({ imageKey }: { imageKey: BrandImageKey }) {
  if (imageKey === 'hero-home' || imageKey === 'card-property') {
    const isHero = imageKey === 'hero-home';
    return (
      <svg
        viewBox="0 0 640 420"
        className="w-full h-full object-cover"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={`sky-${imageKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCECE1" />
            <stop offset="100%" stopColor="#F5F3EE" />
          </linearGradient>
          <linearGradient id={`lawn-${imageKey}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2F7A52" />
            <stop offset="100%" stopColor="#174D36" />
          </linearGradient>
        </defs>
        <rect width="640" height="420" fill={`url(#sky-${imageKey})`} />
        {/* Soft tropical foliage backdrop */}
        <circle cx="95" cy="115" r="78" fill="#B8D8C2" />
        <circle cx="555" cy="105" r="88" fill="#A6CEB4" />
        <circle cx="490" cy="145" r="56" fill="#8BBF9F" />
        {/* Lawn */}
        <path d="M0 305 Q220 282 640 300 L640 420 L0 420 Z" fill={`url(#lawn-${imageKey})`} />
        {/* Garden stepping path */}
        <ellipse cx="265" cy="368" rx="44" ry="12" fill="#E8E4DA" opacity="0.85" />
        <ellipse cx="310" cy="340" rx="34" ry="9" fill="#E8E4DA" opacity="0.85" />
        {/* Sri Lankan tiled veranda home */}
        <polygon points="140,185 335,98 530,185" fill="#B95434" />
        <polygon points="158,185 335,110 512,185" fill="#C96444" />
        <rect x="172" y="185" width="326" height="122" fill="#FBF9F4" />
        {/* Veranda columns */}
        <rect x="188" y="185" width="16" height="122" fill="#EAE5DA" />
        <rect x="275" y="185" width="16" height="122" fill="#EAE5DA" />
        <rect x="382" y="185" width="16" height="122" fill="#EAE5DA" />
        <rect x="468" y="185" width="16" height="122" fill="#EAE5DA" />
        {/* Timber double door */}
        <rect x="308" y="212" width="58" height="95" rx="3" fill="#5A3722" />
        <line x1="337" y1="212" height="95" x2="337" y2="307" stroke="#3E2414" strokeWidth="2" />
        {/* Windows */}
        <rect x="215" y="216" width="44" height="44" rx="2" fill="#174D36" opacity="0.85" />
        <rect x="412" y="216" width="44" height="44" rx="2" fill="#174D36" opacity="0.85" />
        {/* Warm porch lantern */}
        <circle cx="337" cy="197" r="7" fill="#F5B928" />
        {/* Steps */}
        <rect x="292" y="307" width="90" height="10" fill="#D5D0C3" />
        <rect x="280" y="317" width="114" height="10" fill="#C6C0B2" />
        {!isHero && (
          <g transform="translate(470, 260)">
            <rect x="0" y="0" width="108" height="122" rx="14" fill="#FFFFFF" stroke="#174D36" strokeWidth="3" />
            <rect x="22" y="24" width="64" height="10" rx="5" fill="#174D36" />
            <circle cx="28" cy="54" r="6" fill="#F5B928" />
            <rect x="42" y="49" width="44" height="9" rx="4.5" fill="#B8C8BE" />
            <circle cx="28" cy="78" r="6" fill="#F5B928" />
            <rect x="42" y="73" width="40" height="9" rx="4.5" fill="#B8C8BE" />
            <circle cx="28" cy="102" r="6" fill="#2F7A52" />
            <rect x="42" y="97" width="34" height="9" rx="4.5" fill="#B8C8BE" />
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 640 420"
      className="w-full h-full object-cover"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`carebg-${imageKey}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDF7EC" />
          <stop offset="100%" stopColor="#EEF5F0" />
        </linearGradient>
      </defs>
      <rect width="640" height="420" fill={`url(#carebg-${imageKey})`} />
      {/* Sunlit home window backdrop */}
      <rect x="64" y="54" width="190" height="220" rx="10" fill="#FFFFFF" stroke="#DCE5DE" strokeWidth="4" />
      <line x1="159" y1="54" x2="159" y2="274" stroke="#DCE5DE" strokeWidth="3" />
      <line x1="64" y1="164" x2="254" y2="164" stroke="#DCE5DE" strokeWidth="3" />
      <circle cx="515" cy="96" r="54" fill="#F5B928" opacity="0.22" />
      {/* Floor */}
      <rect x="0" y="328" width="640" height="92" fill="#E6E1D6" />
      {/* Physiotherapist & Elder supportive silhouette */}
      <g transform="translate(185, 115)">
        {/* Elder seated figure */}
        <circle cx="72" cy="52" r="30" fill="#D9B69A" />
        <path d="M44 46 Q72 16 100 46" fill="#D9DEE0" />
        <path d="M36 96 Q72 82 112 98 L120 198 L28 198 Z" fill="#174D36" opacity="0.88" />
        {/* Physiotherapist standing & assisting */}
        <circle cx="204" cy="40" r="28" fill="#C99B78" />
        <path d="M178 35 Q204 10 230 35 L234 55 L174 55 Z" fill="#1E2B24" />
        <path d="M162 84 Q204 72 246 86 L256 210 L152 210 Z" fill="#174D36" />
        {/* Supporting arm / band */}
        <path d="M104 128 Q144 114 176 122" stroke="#F5B928" strokeWidth="10" strokeLinecap="round" fill="none" />
      </g>
      {/* Subtle clinical care heart badge */}
      <g transform="translate(496, 264)">
        <circle cx="38" cy="38" r="36" fill="#FFFFFF" stroke="#F5B928" strokeWidth="3" />
        <path
          d="M38 54s-14-8.8-14-18.8c0-4.6 3.6-8.2 8.2-8.2 2.7 0 5.1 1.4 5.8 3.4.7-2 3.1-3.4 5.8-3.4 4.6 0 8.2 3.6 8.2 8.2 0 10-14 18.8-14 18.8z"
          fill="#F5B928"
        />
      </g>
    </svg>
  );
}

export function BrandImage({
  imageKey,
  alt,
  className = '',
  priority = false,
  showSlotHint = false,
}: BrandImageProps) {
  const { exists, src, filename } = useBrandMedia(imageKey);
  const [imgFailed, setImgFailed] = useState(false);

  const shouldRenderRealImg = exists && !imgFailed;

  return (
    <div className={`relative overflow-hidden bg-[#EEF5F0] ${className}`}>
      {shouldRenderRealImg ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <div role="img" aria-label={alt} className="h-full w-full">
          <PlaceholderIllustration imageKey={imageKey} />
        </div>
      )}
      {!shouldRenderRealImg && showSlotHint && (
        <span className="sr-only">
          Illustrative placeholder for public/images/{filename}
        </span>
      )}
    </div>
  );
}
