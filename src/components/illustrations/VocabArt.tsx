import React from 'react';
import type { ArtId } from '../../data/types';

interface VocabArtProps {
  artId: ArtId;
  className?: string;
  animate?: boolean;
}

/**
 * Hand-crafted, warm picture-book vector illustrations tailored for 3–4yo learners.
 * Crisp at all Retina iPad/iPhone sizes and directly animatable without bulky raster files.
 */
export const VocabArt: React.FC<VocabArtProps> = ({ artId, className = 'w-28 h-28', animate = true }) => {
  switch (artId) {
    case 'kick':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="kick">
          <circle cx="80" cy="80" r="72" fill="#FFF0E5" />
          {/* Grass */}
          <ellipse cx="80" cy="134" rx="56" ry="12" fill="#9AE68F" />
          {/* Friendly little buddy kicking */}
          <g>
            <circle cx="52" cy="54" r="20" fill="#FFD194" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="46" cy="51" r="2.8" fill="#2D2A32" />
            <circle cx="58" cy="51" r="2.8" fill="#2D2A32" />
            <path d="M46 60 Q52 66 58 60" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
            {/* Shirt */}
            <rect x="38" y="74" width="28" height="32" rx="12" fill="#4D96FF" stroke="#2D2A32" strokeWidth="3.5" />
            {/* Standing leg */}
            <path d="M46 106 L42 132" stroke="#2D2A32" strokeWidth="7" strokeLinecap="round" />
            {/* Kicking leg */}
            <path d="M58 104 L88 112" stroke="#2D2A32" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="91" cy="113" rx="9" ry="6" fill="#FF6B6B" stroke="#2D2A32" strokeWidth="3" />
          </g>
          {/* Soccer ball flying with motion lines */}
          <g className={animate ? 'animate-zoom-fast' : ''}>
            <path d="M98 86 L106 82 M100 96 L110 95" stroke="#FF8C42" strokeWidth="4" strokeLinecap="round" />
            <circle cx="122" cy="96" r="19" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
            <polygon points="122,84 129,90 126,99 118,99 115,90" fill="#2D2A32" />
            <path d="M122 84 L122 77 M129 90 L139 87 M115 90 L105 87 M126 99 L134 109 M118 99 L110 109" stroke="#2D2A32" strokeWidth="2.5" />
          </g>
        </svg>
      );

    case 'play':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="play">
          <circle cx="80" cy="80" r="72" fill="#EAF6FF" />
          <ellipse cx="80" cy="134" rx="58" ry="12" fill="#B5EAEA" />
          {/* Colorful wooden blocks */}
          <g>
            <rect x="30" y="90" width="34" height="34" rx="6" fill="#FF6B6B" stroke="#2D2A32" strokeWidth="3.5" />
            <text x="47" y="114" textAnchor="middle" fontSize="20" fontWeight="900" fill="#FFF">A</text>
            <rect x="64" y="90" width="34" height="34" rx="6" fill="#FFD93D" stroke="#2D2A32" strokeWidth="3.5" />
            <text x="81" y="114" textAnchor="middle" fontSize="20" fontWeight="900" fill="#2D2A32">B</text>
            <rect x="46" y="56" width="34" height="34" rx="6" fill="#6BCB77" stroke="#2D2A32" strokeWidth="3.5" />
            <polygon points="63,63 72,81 54,81" fill="#FFF" />
          </g>
          {/* Cheerful spinning pinwheel / beach ball */}
          <g className={animate ? 'animate-float-slow' : ''}>
            <line x1="118" y1="68" x2="118" y2="128" stroke="#8D5524" strokeWidth="5" strokeLinecap="round" />
            <path d="M118 68 L118 38 A18 18 0 0 1 136 56 Z" fill="#FF6B6B" stroke="#2D2A32" strokeWidth="2.5" />
            <path d="M118 68 L148 68 A18 18 0 0 1 130 86 Z" fill="#4D96FF" stroke="#2D2A32" strokeWidth="2.5" />
            <path d="M118 68 L118 98 A18 18 0 0 1 100 80 Z" fill="#FFD93D" stroke="#2D2A32" strokeWidth="2.5" />
            <path d="M118 68 L88 68 A18 18 0 0 1 106 50 Z" fill="#A66CFF" stroke="#2D2A32" strokeWidth="2.5" />
            <circle cx="118" cy="68" r="6" fill="#FFF" stroke="#2D2A32" strokeWidth="3" />
          </g>
        </svg>
      );

    case 'carry':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="carry">
          <circle cx="80" cy="80" r="72" fill="#FFF4E0" />
          {/* Motion arrows showing CARRY = moving with the box! */}
          <path d="M24 134 L136 134" stroke="#F4A261" strokeWidth="4" strokeDasharray="8 6" strokeLinecap="round" />
          <polygon points="138,134 128,128 128,140" fill="#F4A261" />
          <g className={animate ? 'animate-carry-walk' : ''}>
            {/* Buddy walking */}
            <circle cx="58" cy="48" r="19" fill="#FFD194" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="54" cy="46" r="2.7" fill="#2D2A32" />
            <circle cx="65" cy="46" r="2.7" fill="#2D2A32" />
            <path d="M54 55 Q60 60 66 55" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
            <rect x="44" y="68" width="28" height="36" rx="12" fill="#6BCB77" stroke="#2D2A32" strokeWidth="3.5" />
            {/* Walking legs */}
            <path d="M52 104 L42 128" stroke="#2D2A32" strokeWidth="7" strokeLinecap="round" />
            <path d="M64 104 L76 128" stroke="#2D2A32" strokeWidth="7" strokeLinecap="round" />
            {/* Box being carried in front */}
            <rect x="74" y="64" width="44" height="38" rx="7" fill="#E9A96B" stroke="#2D2A32" strokeWidth="3.5" />
            <line x1="74" y1="78" x2="118" y2="78" stroke="#C57B3A" strokeWidth="3" />
            <rect x="91" y="64" width="10" height="38" fill="#FF6B6B" opacity="0.85" />
            {/* Arms hugging the box */}
            <path d="M66 78 L86 86" stroke="#FFD194" strokeWidth="9" strokeLinecap="round" />
            <path d="M66 78 L86 86" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      );

    case 'fly':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="fly">
          <circle cx="80" cy="80" r="72" fill="#DFF4FF" />
          {/* Clouds */}
          <g fill="#FFFFFF" opacity="0.9">
            <circle cx="38" cy="116" r="14" />
            <circle cx="52" cy="114" r="16" />
            <circle cx="66" cy="118" r="12" />
            <circle cx="118" cy="48" r="12" />
            <circle cx="130" cy="46" r="14" />
          </g>
          {/* Joyful blue bird flying */}
          <g className={animate ? 'animate-float-slow' : ''}>
            {/* Tail */}
            <polygon points="36,84 18,74 24,94" fill="#3B82F6" stroke="#2D2A32" strokeWidth="3" />
            {/* Back wing */}
            <path d="M68 68 Q46 34 78 46 Z" fill="#93C5FD" stroke="#2D2A32" strokeWidth="3" className={animate ? 'animate-flap' : ''} />
            {/* Body */}
            <ellipse cx="80" cy="82" rx="38" ry="26" fill="#4D96FF" stroke="#2D2A32" strokeWidth="3.5" />
            {/* Belly */}
            <ellipse cx="86" cy="91" rx="22" ry="13" fill="#E0F2FE" />
            {/* Front wing */}
            <path d="M64 80 Q50 42 94 64 Q82 90 64 80 Z" fill="#60A5FA" stroke="#2D2A32" strokeWidth="3.5" className={animate ? 'animate-flap' : ''} />
            {/* Eye & Beak */}
            <circle cx="102" cy="74" r="4.5" fill="#2D2A32" />
            <circle cx="104" cy="72.5" r="1.5" fill="#FFF" />
            <polygon points="116,76 134,82 116,88" fill="#FFB84D" stroke="#2D2A32" strokeWidth="3" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'fast':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="fast">
          <circle cx="80" cy="80" r="72" fill="#FFF0F0" />
          {/* Speed lines */}
          <g stroke="#FF9F43" strokeWidth="4.5" strokeLinecap="round">
            <line x1="20" y1="62" x2="46" y2="62" />
            <line x1="14" y1="82" x2="42" y2="82" />
            <line x1="24" y1="102" x2="50" y2="102" />
          </g>
          {/* Zooming racing rocket/car */}
          <g className={animate ? 'animate-zoom-fast' : ''}>
            {/* Flame */}
            <path d="M44 82 Q24 72 34 82 Q22 92 44 88 Z" fill="#FFD93D" stroke="#FF6B6B" strokeWidth="2.5" />
            {/* Cute race car body */}
            <path d="M46 96 L52 72 Q70 54 102 68 L130 78 Q138 82 136 96 Z" fill="#FF6B6B" stroke="#2D2A32" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M68 74 L94 74 Q92 62 76 62 Z" fill="#DFF4FF" stroke="#2D2A32" strokeWidth="3" />
            {/* Lightning bolt stripe */}
            <polygon points="82,82 96,82 90,89 102,89 84,96 89,89 79,89" fill="#FFD93D" />
            {/* Wheels */}
            <circle cx="66" cy="100" r="14" fill="#2D2A32" />
            <circle cx="66" cy="100" r="6" fill="#FFD93D" />
            <circle cx="114" cy="100" r="14" fill="#2D2A32" />
            <circle cx="114" cy="100" r="6" fill="#FFD93D" />
          </g>
        </svg>
      );

    case 'slow':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="slow">
          <circle cx="80" cy="80" r="72" fill="#ECFDF5" />
          <ellipse cx="80" cy="126" rx="56" ry="12" fill="#A7F3D0" />
          {/* Adorable smiling snail */}
          <g className={animate ? 'animate-crawl-slow' : ''}>
            {/* Body */}
            <path d="M32 114 Q74 114 108 114 Q128 114 128 96 Q128 84 118 84 Q108 84 106 96 Q74 96 32 104 Q24 108 32 114 Z" fill="#FFD97D" stroke="#2D2A32" strokeWidth="3.5" />
            {/* Antennas */}
            <line x1="116" y1="84" x2="112" y2="66" stroke="#2D2A32" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="124" y1="86" x2="132" y2="70" stroke="#2D2A32" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="112" cy="64" r="5" fill="#2D2A32" />
            <circle cx="132" cy="68" r="5" fill="#2D2A32" />
            <circle cx="113" cy="62.5" r="1.8" fill="#FFF" />
            <circle cx="133" cy="66.5" r="1.8" fill="#FFF" />
            {/* Smile */}
            <path d="M114 100 Q120 105 124 100" fill="none" stroke="#2D2A32" strokeWidth="2.8" strokeLinecap="round" />
            {/* Swirl shell */}
            <circle cx="72" cy="82" r="30" fill="#6BCB77" stroke="#2D2A32" strokeWidth="3.5" />
            <path d="M72 82 m-4 0 a4 4 0 1 0 8 0 a10 10 0 1 0 -20 0 a16 16 0 1 0 32 0" fill="none" stroke="#2D6A4F" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="tree">
          <circle cx="80" cy="80" r="72" fill="#E8F9EE" />
          <ellipse cx="80" cy="134" rx="52" ry="11" fill="#A3E635" opacity="0.6" />
          {/* Trunk */}
          <path d="M68 134 L72 86 L88 86 L92 134 Z" fill="#A46A3D" stroke="#2D2A32" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Lush leafy crown */}
          <g className={animate ? 'animate-float-slow' : ''}>
            <circle cx="56" cy="72" r="24" fill="#4ADE80" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="104" cy="72" r="24" fill="#4ADE80" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="80" cy="50" r="28" fill="#22C55E" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="80" cy="74" r="26" fill="#4ADE80" />
            {/* Little red apples on tree */}
            <circle cx="62" cy="64" r="6" fill="#FF6B6B" />
            <circle cx="96" cy="68" r="6" fill="#FF6B6B" />
            <circle cx="80" cy="44" r="6" fill="#FF6B6B" />
          </g>
        </svg>
      );

    case 'jump':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="jump">
          <circle cx="80" cy="80" r="72" fill="#FEF3C7" />
          <ellipse cx="80" cy="134" rx="34" ry="8" fill="#CBD5E1" />
          {/* Spring arcs */}
          <path d="M52 118 Q62 108 54 98" fill="none" stroke="#FF8C42" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M108 118 Q98 108 106 98" fill="none" stroke="#FF8C42" strokeWidth="3.5" strokeLinecap="round" />
          <g className={animate ? 'animate-float-slow' : ''}>
            <circle cx="80" cy="44" r="19" fill="#FFD194" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="74" cy="41" r="2.8" fill="#2D2A32" />
            <circle cx="86" cy="41" r="2.8" fill="#2D2A32" />
            <path d="M74 49 Q80 56 86 49" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
            {/* Raised arms */}
            <path d="M64 68 L44 46 M96 68 L116 46" stroke="#2D2A32" strokeWidth="7" strokeLinecap="round" />
            <rect x="65" y="63" width="30" height="32" rx="12" fill="#FF6B6B" stroke="#2D2A32" strokeWidth="3.5" />
            {/* Bent jumping legs */}
            <path d="M72 95 L62 114 M88 95 L98 114" stroke="#2D2A32" strokeWidth="7" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'run':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="run">
          <circle cx="80" cy="80" r="72" fill="#FFEDD5" />
          <ellipse cx="80" cy="134" rx="54" ry="10" fill="#FED7AA" />
          <g className={animate ? 'animate-zoom-fast' : ''}>
            <circle cx="88" cy="44" r="18" fill="#FFD194" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="94" cy="42" r="2.8" fill="#2D2A32" />
            <path d="M88 50 Q94 54 98 49" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
            <rect x="68" y="64" width="28" height="34" rx="12" transform="rotate(14 82 81)" fill="#A66CFF" stroke="#2D2A32" strokeWidth="3.5" />
            <path d="M74 96 L48 116 M84 96 L112 118" stroke="#2D2A32" strokeWidth="7" strokeLinecap="round" />
            <path d="M70 74 L48 80 M92 74 L114 68" stroke="#2D2A32" strokeWidth="6" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'walk':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="walk">
          <circle cx="80" cy="80" r="72" fill="#E0F2FE" />
          <ellipse cx="80" cy="134" rx="52" ry="10" fill="#BAE6FD" />
          <g className={animate ? 'animate-crawl-slow' : ''}>
            <circle cx="80" cy="46" r="19" fill="#FFD194" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="75" cy="44" r="2.8" fill="#2D2A32" />
            <circle cx="86" cy="44" r="2.8" fill="#2D2A32" />
            <path d="M75 52 Q80 57 86 52" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
            <rect x="66" y="66" width="28" height="34" rx="12" fill="#38BDF8" stroke="#2D2A32" strokeWidth="3.5" />
            <path d="M74 100 L66 128 M86 100 L96 128" stroke="#2D2A32" strokeWidth="7" strokeLinecap="round" />
            <path d="M66 74 L52 92 M94 74 L108 92" stroke="#2D2A32" strokeWidth="6" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'stop':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="stop">
          <circle cx="80" cy="80" r="72" fill="#FEE2E2" />
          <polygon
            points="58,28 102,28 132,58 132,102 102,132 58,132 28,102 28,58"
            fill="#EF4444"
            stroke="#FFFFFF"
            strokeWidth="6"
          />
          <polygon
            points="58,28 102,28 132,58 132,102 102,132 58,132 28,102 28,58"
            fill="none"
            stroke="#2D2A32"
            strokeWidth="3.5"
          />
          {/* Cute white palm */}
          <rect x="64" y="76" width="32" height="30" rx="12" fill="#FFF" />
          <rect x="63" y="54" width="7" height="26" rx="3.5" fill="#FFF" />
          <rect x="72" y="48" width="7" height="30" rx="3.5" fill="#FFF" />
          <rect x="81" y="50" width="7" height="28" rx="3.5" fill="#FFF" />
          <rect x="90" y="58" width="7" height="24" rx="3.5" fill="#FFF" />
          <rect x="55" y="74" width="12" height="7" rx="3.5" transform="rotate(-30 61 78)" fill="#FFF" />
        </svg>
      );

    case 'tiger':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="tiger">
          <circle cx="80" cy="80" r="72" fill="#FFF3E0" />
          {/* Ears */}
          <circle cx="44" cy="46" r="16" fill="#FF9F43" stroke="#2D2A32" strokeWidth="3.5" />
          <circle cx="116" cy="46" r="16" fill="#FF9F43" stroke="#2D2A32" strokeWidth="3.5" />
          <circle cx="44" cy="46" r="8" fill="#FFD8A8" />
          <circle cx="116" cy="46" r="8" fill="#FFD8A8" />
          {/* Face */}
          <circle cx="80" cy="86" r="46" fill="#FF9F43" stroke="#2D2A32" strokeWidth="3.5" />
          {/* Stripes */}
          <path d="M72 42 L80 54 L88 42" fill="#2D2A32" />
          <path d="M36 78 L50 82 L37 88 Z" fill="#2D2A32" />
          <path d="M124 78 L110 82 L123 88 Z" fill="#2D2A32" />
          {/* Muzzle */}
          <ellipse cx="80" cy="100" rx="22" ry="16" fill="#FFF7ED" />
          <polygon points="73,92 87,92 80,100" fill="#FF6B6B" stroke="#2D2A32" strokeWidth="2.5" />
          <path d="M72 106 Q80 113 88 106" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="62" cy="78" r="5" fill="#2D2A32" />
          <circle cx="98" cy="78" r="5" fill="#2D2A32" />
          <circle cx="63.5" cy="76.5" r="1.8" fill="#FFF" />
          <circle cx="99.5" cy="76.5" r="1.8" fill="#FFF" />
        </svg>
      );

    case 'tomato':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="tomato">
          <circle cx="80" cy="80" r="72" fill="#FFF0F0" />
          <ellipse cx="80" cy="92" rx="46" ry="40" fill="#EF4444" stroke="#2D2A32" strokeWidth="3.5" />
          {/* Shine */}
          <ellipse cx="58" cy="78" rx="9" ry="15" transform="rotate(-20 58 78)" fill="#FCA5A5" opacity="0.7" />
          {/* Green leafy calyx */}
          <path d="M80 52 L66 36 L78 44 L80 30 L84 44 L96 36 L82 52 L98 58 L80 56 L62 58 Z" fill="#22C55E" stroke="#2D2A32" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Cute face */}
          <circle cx="66" cy="92" r="4" fill="#2D2A32" />
          <circle cx="94" cy="92" r="4" fill="#2D2A32" />
          <path d="M73 102 Q80 109 87 102" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'cat':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="cat">
          <circle cx="80" cy="80" r="72" fill="#F3E8FF" />
          {/* Pointy ears */}
          <polygon points="40,74 44,34 72,56" fill="#FDBA74" stroke="#2D2A32" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="120,74 116,34 88,56" fill="#FDBA74" stroke="#2D2A32" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="80" cy="88" r="42" fill="#FDBA74" stroke="#2D2A32" strokeWidth="3.5" />
          <circle cx="64" cy="82" r="5" fill="#2D2A32" />
          <circle cx="96" cy="82" r="5" fill="#2D2A32" />
          <polygon points="75,92 85,92 80,98" fill="#FB7185" />
          <path d="M72 103 Q80 109 88 103" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
          {/* Whiskers */}
          <path d="M36 88 L54 90 M36 98 L54 96 M124 88 L106 90 M124 98 L106 96" stroke="#2D2A32" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'rabbit':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="rabbit">
          <circle cx="80" cy="80" r="72" fill="#FCE7F3" />
          {/* Long bunny ears */}
          <ellipse cx="62" cy="46" rx="12" ry="30" transform="rotate(-10 62 46)" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
          <ellipse cx="62" cy="48" rx="6" ry="20" transform="rotate(-10 62 48)" fill="#FBCFE8" />
          <ellipse cx="98" cy="46" rx="12" ry="30" transform="rotate(10 98 46)" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
          <ellipse cx="98" cy="48" rx="6" ry="20" transform="rotate(10 98 48)" fill="#FBCFE8" />
          <circle cx="80" cy="96" r="38" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
          <circle cx="66" cy="92" r="4.5" fill="#2D2A32" />
          <circle cx="94" cy="92" r="4.5" fill="#2D2A32" />
          <ellipse cx="56" cy="102" rx="7" ry="4" fill="#F9A8D4" />
          <ellipse cx="104" cy="102" rx="7" ry="4" fill="#F9A8D4" />
          <polygon points="75,99 85,99 80,104" fill="#FB7185" />
          <path d="M74 109 Q80 114 86 109" fill="none" stroke="#2D2A32" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'tall':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="tall">
          <circle cx="80" cy="80" r="72" fill="#FEF9C3" />
          {/* Cute tall giraffe */}
          <rect x="70" y="42" width="20" height="86" rx="10" fill="#FACC15" stroke="#2D2A32" strokeWidth="3.5" />
          <circle cx="80" cy="40" r="18" fill="#FACC15" stroke="#2D2A32" strokeWidth="3.5" />
          <line x1="72" y1="24" x2="70" y2="16" stroke="#2D2A32" strokeWidth="3.5" />
          <line x1="88" y1="24" x2="90" y2="16" stroke="#2D2A32" strokeWidth="3.5" />
          <circle cx="70" cy="15" r="4" fill="#B45309" />
          <circle cx="90" cy="15" r="4" fill="#B45309" />
          <circle cx="74" cy="38" r="3" fill="#2D2A32" />
          <circle cx="86" cy="38" r="3" fill="#2D2A32" />
          <circle cx="80" cy="70" r="5" fill="#D97706" />
          <circle cx="76" cy="92" r="6" fill="#D97706" />
          <circle cx="83" cy="112" r="5" fill="#D97706" />
          {/* Up arrow */}
          <path d="M118 118 L118 36 M110 46 L118 34 L126 46" fill="none" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'the':
    case 'they':
    case 'this':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label={artId}>
          <circle cx="80" cy="80" r="72" fill="#E0E7FF" />
          {/* Friendly cloud word bubble for function words in Phonics Hunt */}
          <g className={animate ? 'animate-float-slow' : ''}>
            <circle cx="56" cy="84" r="26" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
            <circle cx="84" cy="72" r="30" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
            <circle cx="110" cy="86" r="24" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
            <rect x="52" y="76" width="60" height="34" fill="#FFFFFF" />
            <text x="80" y="92" textAnchor="middle" fontSize="28" fontWeight="900" fill="#4338CA">
              {artId}
            </text>
          </g>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label={artId}>
          <circle cx="80" cy="80" r="72" fill="#FEF3C7" />
          <text x="80" y="90" textAnchor="middle" fontSize="28" fontWeight="900" fill="#2D2A32">
            {artId}
          </text>
        </svg>
      );
  }
};
