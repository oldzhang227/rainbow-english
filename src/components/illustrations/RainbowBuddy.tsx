import React from 'react';
import { motion } from 'framer-motion';

export type BuddyMood =
  | 'idle'
  | 'happy'
  | 'listening'
  | 'talking'
  | 'tickle'
  | 'jump'
  | 'run'
  | 'walk'
  | 'kick'
  | 'carry'
  | 'fly_cant'
  | 'freeze'
  | 'play';

interface RainbowBuddyProps {
  mood?: BuddyMood;
  /** Optional 0..1 live voice level to animate mouth opening and ear bounce */
  voiceLevel?: number;
  className?: string;
}

/**
 * Adorable interactive Rainbow Buddy mascot that opens its mouth when talking/echoing,
 * perks up its ears when listening, giggles when tickled, and acts out every Week 5 verb!
 */
export const RainbowBuddy: React.FC<RainbowBuddyProps> = ({
  mood = 'idle',
  voiceLevel = 0,
  className = 'w-40 h-40',
}) => {
  const motionVariant = (() => {
    switch (mood) {
      case 'jump':
        return { y: [0, -40, 0, -28, 0], scale: [1, 1.08, 0.92, 1.06, 1], transition: { duration: 0.85, repeat: 1 } };
      case 'run':
        return { x: [-14, 18, -14], rotate: [-8, 10, -8], transition: { duration: 0.3, repeat: 4 } };
      case 'walk':
        return { x: [-10, 10, -10], y: [0, -6, 0], rotate: [-3, 3, -3], transition: { duration: 1.5, repeat: 2 } };
      case 'kick':
        return { rotate: [0, -14, 18, 0], x: [0, -6, 14, 0], transition: { duration: 0.65 } };
      case 'carry':
        return { x: [-18, 18, -18], y: [0, -5, 0], transition: { duration: 1.4, repeat: 2 } };
      case 'fly_cant':
        return { rotate: [-18, 18, -18, 18, 0], y: [0, -10, 0], transition: { duration: 0.85 } };
      case 'freeze':
        return { scale: 1.06, rotate: -6 };
      case 'play':
        return { rotate: [0, -12, 12, -12, 0], scale: [1, 1.1, 1], transition: { duration: 0.65 } };
      case 'tickle':
        return { rotate: [-12, 12, -10, 10, 0], scale: [1, 1.14, 0.95, 1.1, 1], transition: { duration: 0.6 } };
      case 'talking':
        return { scale: [1, 1.08, 0.97, 1.07, 1], y: [0, -8, 0], transition: { duration: 0.45, repeat: Infinity } };
      case 'happy':
        return { y: [0, -18, 0], scale: [1, 1.12, 1], transition: { duration: 0.5 } };
      case 'listening':
        return { scale: 1 + voiceLevel * 0.14, y: -voiceLevel * 14, transition: { duration: 0.08 } };
      default:
        return { y: [0, -7, 0], transition: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' as const } };
    }
  })();

  const isMouthOpen = mood === 'talking' || (mood === 'listening' && voiceLevel > 0.16);
  const mouthRadiusY = mood === 'talking' ? 11 : Math.max(5, Math.min(13, 5 + voiceLevel * 12));

  return (
    <motion.div animate={motionVariant} className={`inline-flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-md">
        {/* Sparkles when tickled or talking */}
        {(mood === 'tickle' || mood === 'talking' || mood === 'happy') && (
          <g fill="#FFD93D">
            <circle cx="24" cy="40" r="6" />
            <circle cx="156" cy="36" r="7" />
            <circle cx="160" cy="112" r="5" />
          </g>
        )}

        {/* Rainbow tuft on head */}
        <path d="M74 34 Q82 12 90 32" fill="none" stroke="#FF6B6B" strokeWidth="8.5" strokeLinecap="round" />
        <path d="M88 32 Q98 10 104 34" fill="none" stroke="#FFD93D" strokeWidth="8.5" strokeLinecap="round" />
        <path d="M100 36 Q114 18 116 40" fill="none" stroke="#4D96FF" strokeWidth="7.5" strokeLinecap="round" />

        {/* Cute round cloud-star body */}
        <rect x="44" y="34" width="92" height="96" rx="44" fill="#FFF7D6" stroke="#FF9F43" strokeWidth="5" />

        {/* Listening ears perk up big! */}
        <circle
          cx="38"
          cy="74"
          r={mood === 'listening' ? 15 + voiceLevel * 4 : 10}
          fill="#FFE0A3"
          stroke="#FF9F43"
          strokeWidth="4"
        />
        <circle
          cx="142"
          cy="74"
          r={mood === 'listening' ? 15 + voiceLevel * 4 : 10}
          fill="#FFE0A3"
          stroke="#FF9F43"
          strokeWidth="4"
        />

        {/* Arms */}
        {mood === 'fly_cant' ? (
          <>
            <path d="M44 82 L12 58" stroke="#FF9F43" strokeWidth="11" strokeLinecap="round" />
            <path d="M136 82 L168 58" stroke="#FF9F43" strokeWidth="11" strokeLinecap="round" />
          </>
        ) : mood === 'carry' ? (
          <>
            <rect x="108" y="74" width="40" height="34" rx="7" fill="#E9A96B" stroke="#2D2A32" strokeWidth="3.5" />
            <rect x="124" y="74" width="8" height="34" fill="#FF6B6B" />
            <path d="M130 88 L112 92" stroke="#FF9F43" strokeWidth="10" strokeLinecap="round" />
          </>
        ) : mood === 'happy' || mood === 'tickle' || mood === 'talking' ? (
          <>
            <path d="M44 80 L18 58" stroke="#FF9F43" strokeWidth="11" strokeLinecap="round" />
            <path d="M136 80 L162 58" stroke="#FF9F43" strokeWidth="11" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M44 86 L24 98" stroke="#FF9F43" strokeWidth="11" strokeLinecap="round" />
            <path d="M136 86 L156 98" stroke="#FF9F43" strokeWidth="11" strokeLinecap="round" />
          </>
        )}

        {/* Legs */}
        <path d="M72 130 L68 156" stroke="#FF9F43" strokeWidth="11" strokeLinecap="round" />
        <path
          d={mood === 'kick' ? 'M108 128 L144 138' : 'M108 130 L112 156'}
          stroke="#FF9F43"
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Kick ball */}
        {mood === 'kick' && (
          <circle cx="158" cy="136" r="14" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
        )}

        {/* Freeze snowflakes */}
        {mood === 'freeze' && (
          <g fill="#38BDF8" fontSize="22" fontWeight="900">
            <text x="16" y="54">❄️</text>
            <text x="142" y="54">❄️</text>
          </g>
        )}

        {/* Face Eyes */}
        {mood === 'happy' || mood === 'play' || mood === 'tickle' ? (
          <>
            <path d="M63 76 Q72 65 81 76" fill="none" stroke="#2D2A32" strokeWidth="4.8" strokeLinecap="round" />
            <path d="M99 76 Q108 65 117 76" fill="none" stroke="#2D2A32" strokeWidth="4.8" strokeLinecap="round" />
          </>
        ) : mood === 'freeze' ? (
          <>
            <circle cx="72" cy="76" r="7.5" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="72" cy="76" r="2.8" fill="#2D2A32" />
            <circle cx="108" cy="76" r="7.5" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="108" cy="76" r="2.8" fill="#2D2A32" />
          </>
        ) : (
          <>
            <circle cx="72" cy="76" r="6.5" fill="#2D2A32" />
            <circle cx="74" cy="74" r="2.2" fill="#FFFFFF" />
            <circle cx="108" cy="76" r="6.5" fill="#2D2A32" />
            <circle cx="110" cy="74" r="2.2" fill="#FFFFFF" />
          </>
        )}

        {/* Rosy cheeks */}
        <ellipse cx="58" cy="88" rx="8.5" ry="5.5" fill="#FF9EB5" opacity="0.75" />
        <ellipse cx="122" cy="88" rx="8.5" ry="5.5" fill="#FF9EB5" opacity="0.75" />

        {/* Expressive Mouth */}
        {isMouthOpen ? (
          <>
            <ellipse cx="90" cy="99" rx="12" ry={mouthRadiusY} fill="#FF6B6B" stroke="#2D2A32" strokeWidth="3.5" />
            <ellipse cx="90" cy={99 + mouthRadiusY * 0.35} rx="7" ry={mouthRadiusY * 0.4} fill="#FF9EB5" />
          </>
        ) : mood === 'fly_cant' ? (
          <path d="M80 99 Q90 91 100 99" fill="none" stroke="#2D2A32" strokeWidth="4" strokeLinecap="round" />
        ) : mood === 'freeze' ? (
          <circle cx="90" cy="97" r="6.5" fill="#FF6B6B" stroke="#2D2A32" strokeWidth="3" />
        ) : (
          <path d="M75 94 Q90 110 105 94" fill="none" stroke="#2D2A32" strokeWidth="4.8" strokeLinecap="round" />
        )}
      </svg>
    </motion.div>
  );
};
