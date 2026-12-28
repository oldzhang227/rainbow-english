import React from 'react';
import { motion } from 'framer-motion';
import type { ArtId } from '../../data/types';

interface VocabArtProps {
  artId: ArtId;
  className?: string;
  animate?: boolean;
}

/**
 * Rich Framer-Motion animated mini-cartoon scenes styled for the Rescue Pup Squad!
 * Every card acts out its English meaning dynamically (arcing soccer ball, striding crate-carrying pup,
 * roaring patrol cruiser with spinning wheels, flapping sky pup, swaying apple tree, etc.).
 */
export const VocabArt: React.FC<VocabArtProps> = ({ artId, className = 'w-28 h-28', animate = true }) => {
  switch (artId) {
    case 'kick':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="kick">
          <circle cx="80" cy="80" r="74" fill="#DBEAFE" />
          <ellipse cx="80" cy="134" rx="58" ry="13" fill="#4ADE80" />
          {/* Goal net on right */}
          <path d="M126 70 L144 74 L144 128 L126 128 Z" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
          <path d="M126 88 L144 90 M126 106 L144 108 M135 72 L135 128" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.8" />
          {/* Little rescue pup kicking */}
          <g>
            <circle cx="48" cy="54" r="19" fill="#B87333" stroke="#2D2A32" strokeWidth="3.2" />
            <ellipse cx="48" cy="60" rx="12" ry="8" fill="#F6D7A7" />
            <path d="M32 46 Q48 30 64 46 Z" fill="#1D4ED8" stroke="#2D2A32" strokeWidth="3" />
            <circle cx="43" cy="53" r="2.6" fill="#2D2A32" />
            <circle cx="53" cy="53" r="2.6" fill="#2D2A32" />
            <ellipse cx="48" cy="58" rx="3.5" ry="2.4" fill="#2D2A32" />
            <rect x="35" y="74" width="26" height="30" rx="11" fill="#2563EB" stroke="#2D2A32" strokeWidth="3.2" />
            <path d="M43 104 L40 130" stroke="#B87333" strokeWidth="8" strokeLinecap="round" />
            <motion.path
              d="M54 102 L78 112"
              stroke="#B87333"
              strokeWidth="8"
              strokeLinecap="round"
              style={{ originX: '54px', originY: '102px' }}
              animate={animate ? { rotate: [20, -34, 20] } : undefined}
              transition={{ duration: 1.1, repeat: Infinity }}
            />
          </g>
          {/* Soccer ball launching on a real parabolic arc! */}
          <motion.g
            animate={
              animate
                ? {
                    x: [0, 26, 46, 0],
                    y: [0, -34, -12, 0],
                    rotate: [0, 180, 360, 0],
                  }
                : undefined
            }
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
            style={{ originX: '88px', originY: '112px' }}
          >
            <circle cx="88" cy="112" r="15" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.2" />
            <polygon points="88,103 94,108 92,116 84,116 82,108" fill="#2D2A32" />
          </motion.g>
          {/* Impact star */}
          <motion.text
            x="70"
            y="84"
            fontSize="18"
            animate={animate ? { scale: [0.5, 1.25, 0.5], opacity: [0.2, 1, 0.2] } : undefined}
            transition={{ duration: 1.1, repeat: Infinity }}
          >
            💥
          </motion.text>
        </svg>
      );

    case 'play':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="play">
          <circle cx="80" cy="80" r="74" fill="#FEF3C7" />
          <ellipse cx="80" cy="134" rx="58" ry="12" fill="#86EFAC" />
          {/* Bouncing colorful beach ball */}
          <motion.g
            animate={animate ? { y: [0, -24, 0], rotate: [0, 90, 180] } : undefined}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '48px', originY: '98px' }}
          >
            <circle cx="48" cy="98" r="22" fill="#FF6B6B" stroke="#2D2A32" strokeWidth="3.2" />
            <path d="M48 76 A22 22 0 0 1 70 98 L48 98 Z" fill="#FACC15" />
            <path d="M26 98 A22 22 0 0 0 48 120 L48 98 Z" fill="#38BDF8" />
            <circle cx="48" cy="98" r="6" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="2.5" />
          </motion.g>
          {/* Fast spinning pinwheel */}
          <line x1="112" y1="68" x2="112" y2="132" stroke="#92400E" strokeWidth="5.5" strokeLinecap="round" />
          <motion.g
            animate={animate ? { rotate: 360 } : undefined}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '112px', originY: '68px' }}
          >
            <path d="M112 68 L112 34 A20 20 0 0 1 132 54 Z" fill="#EF4444" stroke="#2D2A32" strokeWidth="2.5" />
            <path d="M112 68 L146 68 A20 20 0 0 1 126 88 Z" fill="#3B82F6" stroke="#2D2A32" strokeWidth="2.5" />
            <path d="M112 68 L112 102 A20 20 0 0 1 92 82 Z" fill="#FACC15" stroke="#2D2A32" strokeWidth="2.5" />
            <path d="M112 68 L78 68 A20 20 0 0 1 98 48 Z" fill="#22C55E" stroke="#2D2A32" strokeWidth="2.5" />
            <circle cx="112" cy="68" r="6" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="2.8" />
          </motion.g>
          {/* Floating soap bubble */}
          <motion.circle
            cx="68"
            cy="44"
            r="10"
            fill="#E0F2FE"
            stroke="#38BDF8"
            strokeWidth="2.5"
            animate={animate ? { y: [8, -14, 8], scale: [0.9, 1.15, 0.9] } : undefined}
            transition={{ duration: 2.1, repeat: Infinity }}
          />
        </svg>
      );

    case 'carry':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="carry">
          <circle cx="80" cy="80" r="74" fill="#FFF4E0" />
          {/* Moving arrow road showing CARRY = carrying while moving! */}
          <path d="M22 136 L136 136" stroke="#F97316" strokeWidth="4.5" strokeDasharray="8 6" strokeLinecap="round" />
          <polygon points="142,136 130,129 130,143" fill="#F97316" />
          <motion.g
            animate={animate ? { x: [-18, 16, -18], y: [0, -4, 0, -4, 0] } : undefined}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Builder Pup carrying rescue crate */}
            <circle cx="54" cy="48" r="18" fill="#D99B52" stroke="#2D2A32" strokeWidth="3.2" />
            <path d="M36 42 Q54 24 72 42 Z" fill="#EAB308" stroke="#2D2A32" strokeWidth="3" />
            <circle cx="50" cy="48" r="2.6" fill="#2D2A32" />
            <circle cx="60" cy="48" r="2.6" fill="#2D2A32" />
            <rect x="40" y="68" width="28" height="34" rx="11" fill="#FACC15" stroke="#2D2A32" strokeWidth="3.2" />
            {/* Alternating walking legs */}
            <motion.path
              d="M48 102 L40 128"
              stroke="#D99B52"
              strokeWidth="8"
              strokeLinecap="round"
              style={{ originX: '48px', originY: '102px' }}
              animate={animate ? { rotate: [-22, 22, -22] } : undefined}
              transition={{ duration: 0.55, repeat: Infinity }}
            />
            <motion.path
              d="M60 102 L70 128"
              stroke="#D99B52"
              strokeWidth="8"
              strokeLinecap="round"
              style={{ originX: '60px', originY: '102px' }}
              animate={animate ? { rotate: [22, -22, 22] } : undefined}
              transition={{ duration: 0.55, repeat: Infinity }}
            />
            {/* Rescue crate */}
            <rect x="72" y="64" width="46" height="40" rx="8" fill="#F59E0B" stroke="#2D2A32" strokeWidth="3.5" />
            <rect x="90" y="64" width="10" height="40" fill="#EF4444" />
            <circle cx="95" cy="84" r="8" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="2.2" />
            <text x="95" y="88" textAnchor="middle" fontSize="10">🐾</text>
            {/* Hugging arm */}
            <path d="M62 80 L84 86" stroke="#D99B52" strokeWidth="9" strokeLinecap="round" />
            <path d="M62 80 L84 86" stroke="#2D2A32" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </motion.g>
        </svg>
      );

    case 'fly':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="fly">
          <circle cx="80" cy="80" r="74" fill="#E0F2FE" />
          {/* Drifting clouds */}
          <motion.g
            fill="#FFFFFF"
            animate={animate ? { x: [12, -16, 12] } : undefined}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="42" cy="118" r="14" />
            <circle cx="58" cy="114" r="17" />
            <circle cx="74" cy="118" r="13" />
            <circle cx="114" cy="42" r="12" />
            <circle cx="128" cy="40" r="15" />
          </motion.g>
          {/* Soaring aviator Sky Pup / Bluebird with fast flapping wings */}
          <motion.g
            animate={animate ? { y: [-8, 10, -8], rotate: [-6, 6, -6] } : undefined}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <motion.path
              d="M72 70 Q44 26 84 44 Z"
              fill="#F472B6"
              stroke="#2D2A32"
              strokeWidth="3.2"
              style={{ originX: '76px', originY: '66px' }}
              animate={animate ? { rotate: [-26, 22, -26] } : undefined}
              transition={{ duration: 0.28, repeat: Infinity }}
            />
            <ellipse cx="84" cy="82" rx="34" ry="23" fill="#38BDF8" stroke="#2D2A32" strokeWidth="3.5" />
            <ellipse cx="90" cy="90" rx="20" ry="12" fill="#E0F2FE" />
            <motion.path
              d="M66 80 Q48 40 96 64 Q82 90 66 80 Z"
              fill="#F472B6"
              stroke="#2D2A32"
              strokeWidth="3.5"
              style={{ originX: '78px', originY: '76px' }}
              animate={animate ? { rotate: [26, -24, 26] } : undefined}
              transition={{ duration: 0.28, repeat: Infinity }}
            />
            {/* Aviator goggles on bird */}
            <circle cx="102" cy="74" r="7" fill="#BAE6FD" stroke="#2D2A32" strokeWidth="2.8" />
            <circle cx="103" cy="74" r="3" fill="#2D2A32" />
            <polygon points="116,76 134,82 116,88" fill="#FACC15" stroke="#2D2A32" strokeWidth="3" strokeLinejoin="round" />
          </motion.g>
        </svg>
      );

    case 'fast':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="fast">
          <circle cx="80" cy="80" r="74" fill="#FEE2E2" />
          {/* Streaking wind lines */}
          <motion.g
            stroke="#F97316"
            strokeWidth="4.5"
            strokeLinecap="round"
            animate={animate ? { x: [12, -16], opacity: [1, 0.2] } : undefined}
            transition={{ duration: 0.35, repeat: Infinity }}
          >
            <line x1="16" y1="58" x2="46" y2="58" />
            <line x1="12" y1="80" x2="44" y2="80" />
            <line x1="20" y1="102" x2="50" y2="102" />
          </motion.g>
          {/* Rescue Patrol Cruiser zooming! */}
          <motion.g
            animate={animate ? { x: [-4, 8, -4], y: [0, -3, 0] } : undefined}
            transition={{ duration: 0.3, repeat: Infinity }}
          >
            {/* Pulsing turbo rocket flame */}
            <motion.path
              d="M44 84 Q16 72 30 86 Q14 98 44 92 Z"
              fill="#FACC15"
              stroke="#EF4444"
              strokeWidth="2.5"
              animate={animate ? { scaleX: [0.8, 1.35, 0.8] } : undefined}
              style={{ originX: '44px', originY: '88px' }}
              transition={{ duration: 0.2, repeat: Infinity }}
            />
            {/* Police cruiser body */}
            <path
              d="M44 100 L52 72 Q72 54 104 68 L134 78 Q142 84 140 100 Z"
              fill="#2563EB"
              stroke="#2D2A32"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M68 74 L96 74 Q94 61 76 61 Z" fill="#E0F2FE" stroke="#2D2A32" strokeWidth="3" />
            {/* Flashing siren light on roof! */}
            <motion.circle
              cx="84"
              cy="56"
              r="7"
              stroke="#2D2A32"
              strokeWidth="2.5"
              animate={animate ? { fill: ['#EF4444', '#38BDF8', '#EF4444'] } : { fill: '#EF4444' }}
              transition={{ duration: 0.4, repeat: Infinity }}
            />
            {/* Lightning stripe */}
            <polygon points="82,83 98,83 92,90 104,90 84,98 90,90 79,90" fill="#FACC15" />
            {/* Spinning wheels */}
            <motion.g
              style={{ originX: '66px', originY: '104px' }}
              animate={animate ? { rotate: 360 } : undefined}
              transition={{ duration: 0.35, repeat: Infinity, ease: 'linear' }}
            >
              <circle cx="66" cy="104" r="14" fill="#1E293B" />
              <circle cx="66" cy="104" r="6" fill="#FACC15" />
              <line x1="66" y1="94" x2="66" y2="114" stroke="#FFFFFF" strokeWidth="2" />
            </motion.g>
            <motion.g
              style={{ originX: '116px', originY: '104px' }}
              animate={animate ? { rotate: 360 } : undefined}
              transition={{ duration: 0.35, repeat: Infinity, ease: 'linear' }}
            >
              <circle cx="116" cy="104" r="14" fill="#1E293B" />
              <circle cx="116" cy="104" r="6" fill="#FACC15" />
              <line x1="116" y1="94" x2="116" y2="114" stroke="#FFFFFF" strokeWidth="2" />
            </motion.g>
          </motion.g>
        </svg>
      );

    case 'slow':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="slow">
          <circle cx="80" cy="80" r="74" fill="#DCFCE7" />
          <ellipse cx="80" cy="128" rx="56" ry="12" fill="#86EFAC" />
          {/* Floating sleepy zZz */}
          <motion.text
            x="110"
            y="44"
            fontSize="16"
            fontWeight="900"
            fill="#15803D"
            animate={animate ? { y: [50, 32], opacity: [0, 1, 0] } : undefined}
            transition={{ duration: 2.6, repeat: Infinity }}
          >
            zZz
          </motion.text>
          <motion.g
            animate={animate ? { x: [-8, 8, -8] } : undefined}
            transition={{ duration: 4.0, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M32 116 Q74 116 108 116 Q128 116 128 98 Q128 84 118 84 Q108 84 106 98 Q74 98 32 106 Q24 110 32 116 Z" fill="#FDE047" stroke="#2D2A32" strokeWidth="3.5" />
            <line x1="116" y1="84" x2="112" y2="66" stroke="#2D2A32" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="124" y1="86" x2="132" y2="70" stroke="#2D2A32" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="112" cy="64" r="5" fill="#2D2A32" />
            <circle cx="132" cy="68" r="5" fill="#2D2A32" />
            <circle cx="113" cy="62.5" r="1.8" fill="#FFF" />
            <circle cx="133" cy="66.5" r="1.8" fill="#FFF" />
            <path d="M114 102 Q120 107 124 102" fill="none" stroke="#2D2A32" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="72" cy="84" r="30" fill="#22C55E" stroke="#2D2A32" strokeWidth="3.5" />
            <path d="M72 84 m-4 0 a4 4 0 1 0 8 0 a10 10 0 1 0 -20 0 a16 16 0 1 0 32 0" fill="none" stroke="#14532D" strokeWidth="4" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="tree">
          <circle cx="80" cy="80" r="74" fill="#DCFCE7" />
          <ellipse cx="80" cy="134" rx="52" ry="11" fill="#86EFAC" />
          <path d="M68 134 L72 86 L88 86 L92 134 Z" fill="#92400E" stroke="#2D2A32" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Gently swaying leafy canopy */}
          <motion.g
            style={{ originX: '80px', originY: '92px' }}
            animate={animate ? { rotate: [-4, 4, -4] } : undefined}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="56" cy="72" r="24" fill="#4ADE80" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="104" cy="72" r="24" fill="#4ADE80" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="80" cy="50" r="28" fill="#22C55E" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="80" cy="74" r="26" fill="#4ADE80" />
            <circle cx="62" cy="64" r="6" fill="#EF4444" />
            <circle cx="96" cy="68" r="6" fill="#EF4444" />
            <circle cx="80" cy="44" r="6" fill="#EF4444" />
          </motion.g>
          {/* Fluttering butterfly */}
          <motion.text
            x="114"
            y="44"
            fontSize="20"
            animate={animate ? { x: [112, 124, 112], y: [46, 32, 46] } : undefined}
            transition={{ duration: 2.2, repeat: Infinity }}
          >
            🦋
          </motion.text>
        </svg>
      );

    case 'jump':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="jump">
          <circle cx="80" cy="80" r="74" fill="#FEF3C7" />
          <motion.ellipse
            cx="80"
            cy="134"
            rx="32"
            ry="7"
            fill="#94A3B8"
            animate={animate ? { scaleX: [1, 0.55, 1], opacity: [0.5, 0.2, 0.5] } : undefined}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
          <motion.g
            animate={animate ? { y: [8, -26, 8], scaleY: [0.92, 1.08, 0.92] } : undefined}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '80px', originY: '90px' }}
          >
            <circle cx="80" cy="54" r="19" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.2" />
            <path d="M62 46 Q80 28 98 46 Z" fill="#EF4444" stroke="#2D2A32" strokeWidth="3" />
            <circle cx="74" cy="54" r="2.6" fill="#2D2A32" />
            <circle cx="86" cy="54" r="2.6" fill="#2D2A32" />
            <path d="M74 62 Q80 68 86 62" fill="none" stroke="#2D2A32" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M64 78 L44 58 M96 78 L116 58" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
            <rect x="65" y="72" width="30" height="30" rx="12" fill="#EF4444" stroke="#2D2A32" strokeWidth="3.2" />
            <path d="M72 102 L62 120 M88 102 L98 120" stroke="#2D2A32" strokeWidth="7" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'run':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="run">
          <circle cx="80" cy="80" r="74" fill="#FFEDD5" />
          <ellipse cx="80" cy="134" rx="54" ry="10" fill="#FED7AA" />
          <motion.g
            animate={animate ? { x: [-8, 12, -8], y: [0, -8, 0] } : undefined}
            transition={{ duration: 0.42, repeat: Infinity }}
          >
            <circle cx="88" cy="46" r="18" fill="#B87333" stroke="#2D2A32" strokeWidth="3.2" />
            <path d="M70 38 Q88 22 106 38 Z" fill="#1D4ED8" stroke="#2D2A32" strokeWidth="3" />
            <circle cx="94" cy="46" r="2.8" fill="#2D2A32" />
            <rect x="68" y="66" width="28" height="34" rx="12" transform="rotate(14 82 83)" fill="#2563EB" stroke="#2D2A32" strokeWidth="3.2" />
            <motion.path
              d="M74 98 L48 118"
              stroke="#2D2A32"
              strokeWidth="7"
              strokeLinecap="round"
              style={{ originX: '74px', originY: '98px' }}
              animate={animate ? { rotate: [-28, 28, -28] } : undefined}
              transition={{ duration: 0.3, repeat: Infinity }}
            />
            <motion.path
              d="M84 98 L112 118"
              stroke="#2D2A32"
              strokeWidth="7"
              strokeLinecap="round"
              style={{ originX: '84px', originY: '98px' }}
              animate={animate ? { rotate: [28, -28, 28] } : undefined}
              transition={{ duration: 0.3, repeat: Infinity }}
            />
          </motion.g>
        </svg>
      );

    case 'walk':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="walk">
          <circle cx="80" cy="80" r="74" fill="#E0F2FE" />
          <ellipse cx="80" cy="134" rx="52" ry="10" fill="#BAE6FD" />
          <motion.g
            animate={animate ? { x: [-8, 8, -8], y: [0, -4, 0] } : undefined}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <circle cx="80" cy="48" r="18" fill="#E6B88A" stroke="#2D2A32" strokeWidth="3.2" />
            <path d="M62 40 Q80 24 98 40 Z" fill="#EC4899" stroke="#2D2A32" strokeWidth="3" />
            <circle cx="75" cy="48" r="2.6" fill="#2D2A32" />
            <circle cx="86" cy="48" r="2.6" fill="#2D2A32" />
            <rect x="66" y="68" width="28" height="34" rx="12" fill="#EC4899" stroke="#2D2A32" strokeWidth="3.2" />
            <motion.path
              d="M74 102 L66 128"
              stroke="#2D2A32"
              strokeWidth="7"
              strokeLinecap="round"
              style={{ originX: '74px', originY: '102px' }}
              animate={animate ? { rotate: [-14, 14, -14] } : undefined}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
            <motion.path
              d="M86 102 L96 128"
              stroke="#2D2A32"
              strokeWidth="7"
              strokeLinecap="round"
              style={{ originX: '86px', originY: '102px' }}
              animate={animate ? { rotate: [14, -14, 14] } : undefined}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          </motion.g>
        </svg>
      );

    case 'stop':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="stop">
          <circle cx="80" cy="80" r="74" fill="#FEE2E2" />
          <motion.g
            animate={animate ? { scale: [1, 1.07, 1] } : undefined}
            transition={{ duration: 0.9, repeat: Infinity }}
            style={{ originX: '80px', originY: '80px' }}
          >
            <polygon points="58,28 102,28 132,58 132,102 102,132 58,132 28,102 28,58" fill="#EF4444" stroke="#FFFFFF" strokeWidth="6" />
            <polygon points="58,28 102,28 132,58 132,102 102,132 58,132 28,102 28,58" fill="none" stroke="#2D2A32" strokeWidth="3.5" />
            <rect x="64" y="76" width="32" height="30" rx="12" fill="#FFF" />
            <rect x="63" y="54" width="7" height="26" rx="3.5" fill="#FFF" />
            <rect x="72" y="48" width="7" height="30" rx="3.5" fill="#FFF" />
            <rect x="81" y="50" width="7" height="28" rx="3.5" fill="#FFF" />
            <rect x="90" y="58" width="7" height="24" rx="3.5" fill="#FFF" />
            <rect x="55" y="74" width="12" height="7" rx="3.5" transform="rotate(-30 61 78)" fill="#FFF" />
          </motion.g>
        </svg>
      );

    case 'tiger':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="tiger">
          <circle cx="80" cy="80" r="74" fill="#FFF3E0" />
          <motion.g
            animate={animate ? { rotate: [-4, 4, -4] } : undefined}
            transition={{ duration: 1.6, repeat: Infinity }}
            style={{ originX: '80px', originY: '90px' }}
          >
            <circle cx="44" cy="46" r="16" fill="#FF9F43" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="116" cy="46" r="16" fill="#FF9F43" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="44" cy="46" r="8" fill="#FFD8A8" />
            <circle cx="116" cy="46" r="8" fill="#FFD8A8" />
            <circle cx="80" cy="86" r="46" fill="#FF9F43" stroke="#2D2A32" strokeWidth="3.5" />
            <path d="M72 42 L80 54 L88 42" fill="#2D2A32" />
            <path d="M36 78 L50 82 L37 88 Z" fill="#2D2A32" />
            <path d="M124 78 L110 82 L123 88 Z" fill="#2D2A32" />
            <ellipse cx="80" cy="100" rx="22" ry="16" fill="#FFF7ED" />
            <polygon points="73,92 87,92 80,100" fill="#FF6B6B" stroke="#2D2A32" strokeWidth="2.5" />
            <path d="M72 106 Q80 113 88 106" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
            <circle cx="62" cy="78" r="5" fill="#2D2A32" />
            <circle cx="98" cy="78" r="5" fill="#2D2A32" />
            <circle cx="63.5" cy="76.5" r="1.8" fill="#FFF" />
            <circle cx="99.5" cy="76.5" r="1.8" fill="#FFF" />
          </motion.g>
        </svg>
      );

    case 'tomato':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="tomato">
          <circle cx="80" cy="80" r="74" fill="#FFF0F0" />
          <motion.g
            animate={animate ? { scale: [1, 1.06, 1] } : undefined}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{ originX: '80px', originY: '90px' }}
          >
            <ellipse cx="80" cy="92" rx="46" ry="40" fill="#EF4444" stroke="#2D2A32" strokeWidth="3.5" />
            <ellipse cx="58" cy="78" rx="9" ry="15" transform="rotate(-20 58 78)" fill="#FCA5A5" opacity="0.7" />
            <path d="M80 52 L66 36 L78 44 L80 30 L84 44 L96 36 L82 52 L98 58 L80 56 L62 58 Z" fill="#22C55E" stroke="#2D2A32" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="66" cy="92" r="4" fill="#2D2A32" />
            <circle cx="94" cy="92" r="4" fill="#2D2A32" />
            <path d="M73 102 Q80 109 87 102" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'cat':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="cat">
          <circle cx="80" cy="80" r="74" fill="#F3E8FF" />
          <motion.g
            animate={animate ? { y: [0, -5, 0] } : undefined}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            <polygon points="40,74 44,34 72,56" fill="#FDBA74" stroke="#2D2A32" strokeWidth="3.5" strokeLinejoin="round" />
            <polygon points="120,74 116,34 88,56" fill="#FDBA74" stroke="#2D2A32" strokeWidth="3.5" strokeLinejoin="round" />
            <circle cx="80" cy="88" r="42" fill="#FDBA74" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="64" cy="82" r="5" fill="#2D2A32" />
            <circle cx="96" cy="82" r="5" fill="#2D2A32" />
            <polygon points="75,92 85,92 80,98" fill="#FB7185" />
            <path d="M72 103 Q80 109 88 103" fill="none" stroke="#2D2A32" strokeWidth="3" strokeLinecap="round" />
            <path d="M36 88 L54 90 M36 98 L54 96 M124 88 L106 90 M124 98 L106 96" stroke="#2D2A32" strokeWidth="2.8" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'rabbit':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="rabbit">
          <circle cx="80" cy="80" r="74" fill="#FCE7F3" />
          <motion.g
            animate={animate ? { y: [0, -8, 0] } : undefined}
            transition={{ duration: 1.1, repeat: Infinity }}
          >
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
          </motion.g>
        </svg>
      );

    case 'tall':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label="tall">
          <circle cx="80" cy="80" r="74" fill="#FEF9C3" />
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
          <motion.path
            d="M118 118 L118 36 M110 46 L118 34 L126 46"
            fill="none"
            stroke="#16A34A"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={animate ? { y: [4, -6, 4] } : undefined}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
        </svg>
      );

    case 'the':
    case 'they':
    case 'this':
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label={artId}>
          <circle cx="80" cy="80" r="74" fill="#E0E7FF" />
          <motion.g
            animate={animate ? { y: [-4, 5, -4] } : undefined}
            transition={{ duration: 2.2, repeat: Infinity }}
          >
            <circle cx="56" cy="84" r="26" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
            <circle cx="84" cy="72" r="30" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
            <circle cx="110" cy="86" r="24" fill="#FFFFFF" stroke="#6366F1" strokeWidth="3.5" />
            <rect x="52" y="76" width="60" height="34" fill="#FFFFFF" />
            <text x="80" y="92" textAnchor="middle" fontSize="28" fontWeight="900" fill="#4338CA">
              {artId}
            </text>
          </motion.g>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 160 160" className={className} aria-label={artId}>
          <circle cx="80" cy="80" r="74" fill="#FEF3C7" />
          <text x="80" y="90" textAnchor="middle" fontSize="28" fontWeight="900" fill="#2D2A32">
            {artId}
          </text>
        </svg>
      );
  }
};
