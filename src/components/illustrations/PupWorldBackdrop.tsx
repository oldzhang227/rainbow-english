import React from 'react';
import { motion } from 'framer-motion';

/**
 * Animated Adventure-Bay style background scenery:
 * Rotating sunbeams, drifting clouds, rolling green hills, and the Rescue Lookout Tower!
 */
export const PupWorldBackdrop: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
      {/* Bright sunny sky gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100" />

      {/* Rotating warm sun */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
        className="absolute -top-10 -right-10 w-44 h-44 opacity-70"
      >
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <circle cx="100" cy="100" r="46" fill="#FDE047" />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect
              key={i}
              x="95"
              y="12"
              width="10"
              height="26"
              rx="5"
              fill="#FACC15"
              transform={`rotate(${i * 30} 100 100)`}
            />
          ))}
        </svg>
      </motion.div>

      {/* Drifting fluffy clouds */}
      <motion.div
        animate={{ x: ['-15%', '115%'] }}
        transition={{ duration: 46, repeat: Infinity, ease: 'linear' }}
        className="absolute top-12 left-0 w-36 opacity-80"
      >
        <svg viewBox="0 0 160 70" className="w-full">
          <circle cx="48" cy="42" r="24" fill="#FFFFFF" />
          <circle cx="80" cy="30" r="28" fill="#FFFFFF" />
          <circle cx="114" cy="42" r="22" fill="#FFFFFF" />
          <rect x="44" y="40" width="72" height="24" fill="#FFFFFF" />
        </svg>
      </motion.div>

      <motion.div
        animate={{ x: ['115%', '-20%'] }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        className="absolute top-32 left-0 w-28 opacity-65"
      >
        <svg viewBox="0 0 160 70" className="w-full">
          <circle cx="48" cy="42" r="24" fill="#FFFFFF" />
          <circle cx="80" cy="30" r="28" fill="#FFFFFF" />
          <circle cx="114" cy="42" r="22" fill="#FFFFFF" />
          <rect x="44" y="40" width="72" height="24" fill="#FFFFFF" />
        </svg>
      </motion.div>

      {/* Rolling green hills + Rescue Lookout Tower silhouette */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-44 sm:h-56"
      >
        {/* Distant hill */}
        <path
          d="M0,210 Q320,120 720,190 T1440,170 L1440,320 L0,320 Z"
          fill="#86EFAC"
          opacity="0.7"
        />
        {/* Lookout Tower silhouette on right hill */}
        <g transform="translate(1190, 48)" opacity="0.45">
          <rect x="34" y="55" width="32" height="125" rx="6" fill="#3B82F6" />
          <path d="M12,62 L88,62 L78,34 L22,34 Z" fill="#EF4444" />
          <rect x="18" y="38" width="64" height="16" rx="6" fill="#E0F2FE" />
          <circle cx="50" cy="18" r="10" fill="#FACC15" />
          {/* Curved slide */}
          <path d="M66,75 Q110,100 84,160" fill="none" stroke="#F97316" strokeWidth="10" strokeLinecap="round" />
        </g>
        {/* Foreground lush hill */}
        <path
          d="M0,245 Q400,185 840,235 T1440,220 L1440,320 L0,320 Z"
          fill="#4ADE80"
          opacity="0.55"
        />
      </svg>
    </div>
  );
};
