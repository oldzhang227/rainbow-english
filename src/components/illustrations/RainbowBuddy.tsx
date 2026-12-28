import React from 'react';
import { motion } from 'framer-motion';

export type PupHeroId = 'chase' | 'marshall' | 'skye' | 'rubble' | 'wukong';

export interface PupHeroMeta {
  id: PupHeroId;
  name: string;
  role: string;
  badgeColor: string;
  ringColor: string;
  emoji: string;
}

export const PUP_HEROES: PupHeroMeta[] = [
  { id: 'chase', name: 'Police Pup', role: 'Captain Blue', badgeColor: 'bg-blue-600', ringColor: 'border-blue-400', emoji: '🚓' },
  { id: 'marshall', name: 'Fire Pup', role: 'Fire Spot', badgeColor: 'bg-red-500', ringColor: 'border-red-400', emoji: '🚒' },
  { id: 'skye', name: 'Sky Pup', role: 'Pilot Pink', badgeColor: 'bg-pink-500', ringColor: 'border-pink-400', emoji: '🚁' },
  { id: 'rubble', name: 'Builder Pup', role: 'Digger Yellow', badgeColor: 'bg-amber-500', ringColor: 'border-amber-400', emoji: '🚜' },
  { id: 'wukong', name: 'Monkey King', role: 'Sun Wukong', badgeColor: 'bg-orange-500', ringColor: 'border-yellow-400', emoji: '🐵' },
];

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
  hero?: PupHeroId;
  /** Optional 0..1 live voice level to animate mouth opening & ear perk */
  voiceLevel?: number;
  className?: string;
}

interface HeroPalette {
  fur: string;
  muzzle: string;
  earInner: string;
  vest: string;
  hatMain: string;
  hatTrim: string;
  badgeFill: string;
  spots?: boolean;
  wings?: boolean;
  pointedEars?: boolean;
}

const PALETTES: Record<PupHeroId, HeroPalette> = {
  chase: {
    fur: '#B87333',
    muzzle: '#F6D7A7',
    earInner: '#8D5524',
    vest: '#2563EB',
    hatMain: '#1D4ED8',
    hatTrim: '#FACC15',
    badgeFill: '#FACC15',
    pointedEars: true,
  },
  marshall: {
    fur: '#FFFFFF',
    muzzle: '#F8FAFC',
    earInner: '#334155',
    vest: '#EF4444',
    hatMain: '#DC2626',
    hatTrim: '#FDE047',
    badgeFill: '#F97316',
    spots: true,
  },
  skye: {
    fur: '#E6B88A',
    muzzle: '#FFF3E0',
    earInner: '#D49A6A',
    vest: '#EC4899',
    hatMain: '#F472B6',
    hatTrim: '#38BDF8',
    badgeFill: '#F472B6',
    wings: true,
  },
  rubble: {
    fur: '#D99B52',
    muzzle: '#FFF7ED',
    earInner: '#A16207',
    vest: '#FACC15',
    hatMain: '#EAB308',
    hatTrim: '#2D2A32',
    badgeFill: '#F59E0B',
  },
  wukong: {
    fur: '#D97706',
    muzzle: '#FEF3C7',
    earInner: '#F59E0B',
    vest: '#FACC15',
    hatMain: '#EF4444',
    hatTrim: '#FDE047',
    badgeFill: '#EF4444',
  },
};

/**
 * Multi-part articulated Rescue Pup Squad hero!
 * Independently animates tail wag, ears bounce, natural blinking, talking mouth,
 * striding legs, kicking soccer ball, carrying supply crate, flapping wings, and freeze ice!
 */
export const RainbowBuddy: React.FC<RainbowBuddyProps> = ({
  mood = 'idle',
  hero = 'chase',
  voiceLevel = 0,
  className = 'w-40 h-40',
}) => {
  const pal = PALETTES[hero];

  const bodyMotion = (() => {
    switch (mood) {
      case 'jump':
        return {
          y: [0, 8, -46, -42, 6, 0],
          scaleX: [1, 1.12, 0.9, 0.94, 1.1, 1],
          scaleY: [1, 0.88, 1.12, 1.06, 0.9, 1],
          transition: { duration: 0.95, repeat: 1 },
        };
      case 'run':
        return {
          x: [-10, 16, -10],
          y: [0, -10, 0],
          rotate: [4, 12, 4],
          transition: { duration: 0.28, repeat: 5 },
        };
      case 'walk':
        return {
          x: [-14, 14, -14],
          y: [0, -6, 0, -6, 0],
          rotate: [-3, 3, -3],
          transition: { duration: 1.6, repeat: 2 },
        };
      case 'kick':
        return {
          rotate: [0, -14, 14, 0],
          x: [0, -8, 12, 0],
          transition: { duration: 0.7 },
        };
      case 'carry':
        return {
          x: [-18, 18, -18],
          y: [0, -5, 0, -5, 0],
          rotate: [-2, 3, -2],
          transition: { duration: 1.4, repeat: 2 },
        };
      case 'fly_cant':
        return {
          y: [0, -16, -6, -14, 6, 0],
          rotate: [-10, 12, -14, 14, -4, 0],
          transition: { duration: 1.0 },
        };
      case 'freeze':
        return { x: [-2, 2, -2, 0], rotate: -5, transition: { duration: 0.25 } };
      case 'play':
        return {
          y: [0, -18, 0, -14, 0],
          rotate: [-8, 8, -8, 8, 0],
          transition: { duration: 0.85 },
        };
      case 'tickle':
        return {
          rotate: [-14, 14, -12, 12, 0],
          scale: [1, 1.12, 0.95, 1.08, 1],
          transition: { duration: 0.65 },
        };
      case 'talking':
        return {
          y: [0, -9, 0],
          scale: [1, 1.06, 0.98, 1.05, 1],
          transition: { duration: 0.42, repeat: Infinity },
        };
      case 'happy':
        return {
          y: [0, -22, 0, -12, 0],
          scale: [1, 1.1, 0.96, 1.05, 1],
          transition: { duration: 0.65 },
        };
      case 'listening':
        return { scale: 1 + voiceLevel * 0.14, y: -voiceLevel * 12, transition: { duration: 0.08 } };
      default:
        return { y: [0, -5, 0], transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' as const } };
    }
  })();

  const isMouthOpen = mood === 'talking' || mood === 'tickle' || (mood === 'listening' && voiceLevel > 0.14);
  const mouthHeight = mood === 'talking' ? 12 : mood === 'tickle' ? 10 : Math.max(5, Math.min(14, 5 + voiceLevel * 13));
  const tailSpeed = mood === 'happy' || mood === 'tickle' || mood === 'play' || mood === 'talking' ? 0.18 : 0.48;

  return (
    <motion.div animate={bodyMotion} className={`inline-flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 210 200" className="w-full h-full drop-shadow-lg overflow-visible">
        {/* Speed lines when running */}
        {mood === 'run' && (
          <g stroke="#FACC15" strokeWidth="5" strokeLinecap="round">
            <motion.line x1="2" y1="90" x2="28" y2="90" animate={{ opacity: [0.3, 1, 0.3], x: [-6, 4, -6] }} transition={{ duration: 0.25, repeat: Infinity }} />
            <motion.line x1="8" y1="114" x2="36" y2="114" animate={{ opacity: [1, 0.3, 1], x: [-8, 2, -8] }} transition={{ duration: 0.22, repeat: Infinity }} />
            <motion.line x1="0" y1="138" x2="26" y2="138" animate={{ opacity: [0.4, 1, 0.4], x: [-5, 5, -5] }} transition={{ duration: 0.28, repeat: Infinity }} />
          </g>
        )}

        {/* Articulated Wagging Tail */}
        <motion.path
          d="M64 134 Q30 120 26 96"
          fill="none"
          stroke={pal.fur}
          strokeWidth="15"
          strokeLinecap="round"
          style={{ originX: '64px', originY: '134px' }}
          animate={{ rotate: mood === 'freeze' ? 0 : [-18, 22, -18] }}
          transition={{ duration: tailSpeed, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M64 134 Q30 120 26 96"
          fill="none"
          stroke="#2D2A32"
          strokeWidth="3.5"
          strokeLinecap="round"
          style={{ originX: '64px', originY: '134px' }}
          animate={{ rotate: mood === 'freeze' ? 0 : [-18, 22, -18] }}
          transition={{ duration: tailSpeed, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Jetpack / Flapping Wings (always on Sky Pup, or silly flapping wings in fly_cant!) */}
        {(pal.wings || mood === 'fly_cant') && (
          <g>
            <motion.path
              d="M68 118 Q24 84 42 134 Z"
              fill={pal.wings ? '#F472B6' : '#E0F2FE'}
              stroke="#2D2A32"
              strokeWidth="3.5"
              style={{ originX: '68px', originY: '118px' }}
              animate={{ rotate: mood === 'fly_cant' ? [-35, 35, -35] : [-12, 12, -12] }}
              transition={{ duration: mood === 'fly_cant' ? 0.16 : 0.7, repeat: Infinity }}
            />
            <motion.path
              d="M142 118 Q186 84 168 134 Z"
              fill={pal.wings ? '#F472B6' : '#E0F2FE'}
              stroke="#2D2A32"
              strokeWidth="3.5"
              style={{ originX: '142px', originY: '118px' }}
              animate={{ rotate: mood === 'fly_cant' ? [35, -35, 35] : [12, -12, 12] }}
              transition={{ duration: mood === 'fly_cant' ? 0.16 : 0.7, repeat: Infinity }}
            />
          </g>
        )}

        {/* Back & Front Articulated Legs */}
        <motion.g
          style={{ originX: '86px', originY: '146px' }}
          animate={
            mood === 'run'
              ? { rotate: [-28, 28, -28] }
              : mood === 'walk' || mood === 'carry'
                ? { rotate: [-18, 18, -18] }
                : { rotate: 0 }
          }
          transition={{ duration: mood === 'run' ? 0.24 : 0.65, repeat: Infinity }}
        >
          <rect x="74" y="140" width="22" height="36" rx="11" fill={pal.fur} stroke="#2D2A32" strokeWidth="3.5" />
          <ellipse cx="86" cy="176" rx="14" ry="8" fill={pal.muzzle} stroke="#2D2A32" strokeWidth="3.5" />
        </motion.g>

        <motion.g
          style={{ originX: '122px', originY: '146px' }}
          animate={
            mood === 'kick'
              ? { rotate: [0, 32, -55, 0] }
              : mood === 'run'
                ? { rotate: [28, -28, 28] }
                : mood === 'walk' || mood === 'carry'
                  ? { rotate: [18, -18, 18] }
                  : { rotate: 0 }
          }
          transition={{ duration: mood === 'kick' ? 0.65 : mood === 'run' ? 0.24 : 0.65, repeat: mood === 'kick' ? 0 : Infinity }}
        >
          <rect x="112" y="140" width="22" height="36" rx="11" fill={pal.fur} stroke="#2D2A32" strokeWidth="3.5" />
          <ellipse cx="124" cy="176" rx="14" ry="8" fill={pal.muzzle} stroke="#2D2A32" strokeWidth="3.5" />
        </motion.g>

        {/* Hero Rescue Vest Body */}
        <rect x="64" y="100" width="82" height="54" rx="26" fill={pal.vest} stroke="#2D2A32" strokeWidth="4" />
        {/* Collar & Glowing Paw Shield Badge */}
        <rect x="72" y="98" width="66" height="14" rx="7" fill={pal.hatTrim} stroke="#2D2A32" strokeWidth="3" />
        <polygon
          points="105,104 119,109 116,125 105,132 94,125 91,109"
          fill={pal.badgeFill}
          stroke="#2D2A32"
          strokeWidth="2.8"
        />
        {/* Tiny paw print inside shield */}
        <circle cx="105" cy="120" r="4" fill="#FFFFFF" />
        <circle cx="99" cy="114" r="2.2" fill="#FFFFFF" />
        <circle cx="105" cy="112" r="2.2" fill="#FFFFFF" />
        <circle cx="111" cy="114" r="2.2" fill="#FFFFFF" />

        {/* Articulated Paws / Arms */}
        {mood === 'carry' ? (
          <g>
            {/* Rescue Supply Crate carried in front! */}
            <motion.g animate={{ y: [0, -4, 0] }} transition={{ duration: 0.45, repeat: Infinity }}>
              <rect x="122" y="98" width="52" height="44" rx="9" fill="#F59E0B" stroke="#2D2A32" strokeWidth="3.8" />
              <rect x="142" y="98" width="12" height="44" fill="#EF4444" />
              <circle cx="148" cy="120" r="9" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="2.5" />
              <text x="148" y="124" textAnchor="middle" fontSize="11" fontWeight="900" fill="#EF4444">🐾</text>
            </motion.g>
            <path d="M126 118 L142 122" stroke={pal.fur} strokeWidth="14" strokeLinecap="round" />
            <path d="M126 118 L142 122" stroke="#2D2A32" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>
        ) : (
          <>
            <motion.path
              d={mood === 'happy' || mood === 'tickle' || mood === 'play' ? 'M68 116 L40 90' : 'M68 118 L46 130'}
              stroke={pal.fur}
              strokeWidth="15"
              strokeLinecap="round"
              animate={mood === 'play' ? { rotate: [-15, 15, -15] } : undefined}
              transition={{ duration: 0.35, repeat: Infinity }}
            />
            <motion.path
              d={mood === 'happy' || mood === 'tickle' || mood === 'play' ? 'M142 116 L170 90' : 'M142 118 L164 130'}
              stroke={pal.fur}
              strokeWidth="15"
              strokeLinecap="round"
              animate={mood === 'play' ? { rotate: [15, -15, 15] } : undefined}
              transition={{ duration: 0.35, repeat: Infinity }}
            />
          </>
        )}

        {/* Flying Soccer Ball when Kicking! */}
        {mood === 'kick' && (
          <motion.g
            initial={{ x: 0, y: 0, rotate: 0, scale: 1 }}
            animate={{ x: [0, 42, 65], y: [0, -48, -22], rotate: [0, 240, 480], scale: [1, 1.15, 0.9] }}
            transition={{ duration: 0.7 }}
          >
            <circle cx="152" cy="158" r="17" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
            <polygon points="152,147 159,153 156,162 148,162 145,153" fill="#2D2A32" />
          </motion.g>
        )}

        {/* Juggling toys when Playing! */}
        {mood === 'play' && (
          <>
            <motion.circle
              cx="36"
              cy="64"
              r="11"
              fill="#FF6B6B"
              stroke="#2D2A32"
              strokeWidth="3"
              animate={{ y: [0, -24, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
            <motion.circle
              cx="176"
              cy="64"
              r="11"
              fill="#38BDF8"
              stroke="#2D2A32"
              strokeWidth="3"
              animate={{ y: [-24, 0, -24] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          </>
        )}

        {/* Articulated Ears (Bounce independently & perk up on Magic Mic!) */}
        {pal.pointedEars ? (
          <>
            <motion.polygon
              points="64,66 48,18 90,46"
              fill={pal.fur}
              stroke="#2D2A32"
              strokeWidth="4"
              strokeLinejoin="round"
              style={{ originX: '72px', originY: '56px' }}
              animate={{ rotate: mood === 'listening' ? -12 - voiceLevel * 14 : [-4, 6, -4] }}
              transition={{ duration: mood === 'listening' ? 0.1 : 1.8, repeat: mood === 'listening' ? 0 : Infinity }}
            />
            <motion.polygon
              points="146,66 162,18 120,46"
              fill={pal.fur}
              stroke="#2D2A32"
              strokeWidth="4"
              strokeLinejoin="round"
              style={{ originX: '138px', originY: '56px' }}
              animate={{ rotate: mood === 'listening' ? 12 + voiceLevel * 14 : [4, -6, 4] }}
              transition={{ duration: mood === 'listening' ? 0.1 : 1.8, repeat: mood === 'listening' ? 0 : Infinity }}
            />
          </>
        ) : (
          <>
            <motion.ellipse
              cx="56"
              cy="76"
              rx="18"
              ry="30"
              fill={pal.fur}
              stroke="#2D2A32"
              strokeWidth="4"
              style={{ originX: '64px', originY: '52px' }}
              animate={{ rotate: mood === 'listening' ? 28 + voiceLevel * 20 : [10, 18, 10] }}
              transition={{ duration: mood === 'listening' ? 0.1 : 1.6, repeat: mood === 'listening' ? 0 : Infinity }}
            />
            <motion.ellipse
              cx="154"
              cy="76"
              rx="18"
              ry="30"
              fill={pal.fur}
              stroke="#2D2A32"
              strokeWidth="4"
              style={{ originX: '146px', originY: '52px' }}
              animate={{ rotate: mood === 'listening' ? -28 - voiceLevel * 20 : [-10, -18, -10] }}
              transition={{ duration: mood === 'listening' ? 0.1 : 1.6, repeat: mood === 'listening' ? 0 : Infinity }}
            />
          </>
        )}

        {/* Puppy Head */}
        <circle cx="105" cy="70" r="44" fill={pal.fur} stroke="#2D2A32" strokeWidth="4" />

        {/* Dalmatian spots for Fire Spot */}
        {pal.spots && (
          <g fill="#1E293B">
            <circle cx="74" cy="58" r="6" />
            <circle cx="136" cy="64" r="5" />
            <circle cx="66" cy="80" r="4" />
            <circle cx="132" cy="84" r="4.5" />
          </g>
        )}

        {/* Snout / Muzzle */}
        <ellipse cx="105" cy="86" rx="28" ry="20" fill={pal.muzzle} />

        {/* Somersault Cloud (筋斗云) & Golden Staff (金箍棒) for Classic Animated Monkey King! */}
        {hero === 'wukong' && (
          <g>
            {/* Swirling Somersault Cloud underneath */}
            <motion.g
              animate={{ y: [0, -6, 0], scaleX: [0.96, 1.05, 0.96] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              style={{ originX: '105px', originY: '182px' }}
            >
              <circle cx="72" cy="182" r="18" fill="#FEF08A" stroke="#F59E0B" strokeWidth="3" />
              <circle cx="105" cy="178" r="22" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="3" />
              <circle cx="138" cy="182" r="18" fill="#FEF08A" stroke="#F59E0B" strokeWidth="3" />
              <rect x="68" y="178" width="74" height="18" fill="#FEF9C3" />
            </motion.g>
            {/* Red Hero Cape fluttering behind */}
            <motion.path
              d="M68 106 Q34 128 38 156 L82 146 Z"
              fill="#EF4444"
              stroke="#2D2A32"
              strokeWidth="3"
              animate={{ rotate: [-5, 8, -5] }}
              style={{ originX: '68px', originY: '106px' }}
              transition={{ duration: 0.7, repeat: Infinity }}
            />
            {/* Glowing Golden Staff (金箍棒) */}
            <motion.g
              animate={{ rotate: mood === 'happy' || mood === 'play' ? [0, 360] : [-12, 8, -12] }}
              style={{ originX: '166px', originY: '112px' }}
              transition={{ duration: mood === 'happy' || mood === 'play' ? 0.65 : 1.8, repeat: Infinity }}
            >
              <rect x="160" y="34" width="12" height="140" rx="6" fill="#EF4444" stroke="#2D2A32" strokeWidth="3" />
              <rect x="159" y="34" width="14" height="26" rx="5" fill="#FACC15" stroke="#2D2A32" strokeWidth="2.8" />
              <rect x="159" y="148" width="14" height="26" rx="5" fill="#FACC15" stroke="#2D2A32" strokeWidth="2.8" />
            </motion.g>
          </g>
        )}

        {/* Rescue Hero Helmet / Cap OR Monkey King's Golden Headband (紧箍咒)! */}
        {hero === 'wukong' ? (
          <g>
            {/* Classic red face-mask heart shape + golden fillet */}
            <path d="M62 48 Q105 32 148 48" fill="none" stroke="#FACC15" strokeWidth="9" strokeLinecap="round" />
            <path d="M62 48 Q105 32 148 48" fill="none" stroke="#2D2A32" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="105" cy="39" r="9" fill="#FACC15" stroke="#2D2A32" strokeWidth="2.8" />
            <circle cx="105" cy="39" r="4" fill="#EF4444" />
          </g>
        ) : (
        <g>
          <path
            d="M64 52 Q105 14 146 52 Z"
            fill={pal.hatMain}
            stroke="#2D2A32"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="58" y="45" width="94" height="12" rx="6" fill={pal.hatTrim} stroke="#2D2A32" strokeWidth="3.5" />
          {/* Hat crest paw emblem */}
          <circle cx="105" cy="37" r="10" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="2.8" />
          <circle cx="105" cy="39" r="3.5" fill={pal.hatMain} />
          <circle cx="100" cy="34" r="1.8" fill={pal.hatMain} />
          <circle cx="105" cy="32.5" r="1.8" fill={pal.hatMain} />
          <circle cx="110" cy="34" r="1.8" fill={pal.hatMain} />
          {/* Pilot goggles for Sky Pup */}
          {hero === 'skye' && (
            <g>
              <circle cx="88" cy="48" r="9" fill="#BAE6FD" stroke="#2D2A32" strokeWidth="3" />
              <circle cx="122" cy="48" r="9" fill="#BAE6FD" stroke="#2D2A32" strokeWidth="3" />
              <line x1="97" y1="48" x2="113" y2="48" stroke="#2D2A32" strokeWidth="3" />
            </g>
          )}
        </g>
        )}

        {/* Expressive Eyes with Natural Blink! */}
        {mood === 'happy' || mood === 'play' || mood === 'tickle' ? (
          <>
            <path d="M77 69 Q86 58 95 69" fill="none" stroke="#2D2A32" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M115 69 Q124 58 133 69" fill="none" stroke="#2D2A32" strokeWidth="4.5" strokeLinecap="round" />
          </>
        ) : mood === 'freeze' ? (
          <>
            <circle cx="86" cy="69" r="9" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="86" cy="69" r="3" fill="#2D2A32" />
            <circle cx="124" cy="69" r="9" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3.5" />
            <circle cx="124" cy="69" r="3" fill="#2D2A32" />
          </>
        ) : (
          <motion.g
            style={{ originY: '69px' }}
            animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ duration: 3.8, repeat: Infinity, times: [0, 0.9, 0.94, 0.98, 1] }}
          >
            <circle cx="86" cy="69" r="8" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3" />
            <circle cx="87" cy="69" r="5" fill="#2D2A32" />
            <circle cx="89" cy="67" r="2" fill="#FFFFFF" />
            <circle cx="124" cy="69" r="8" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="3" />
            <circle cx="123" cy="69" r="5" fill="#2D2A32" />
            <circle cx="125" cy="67" r="2" fill="#FFFFFF" />
          </motion.g>
        )}

        {/* Cute Shiny Puppy Nose */}
        <ellipse cx="105" cy="80" rx="8.5" ry="6" fill="#2D2A32" />
        <ellipse cx="102" cy="78" rx="2.8" ry="1.6" fill="#FFFFFF" opacity="0.7" />

        {/* Rosy Cheeks */}
        <ellipse cx="70" cy="84" rx="8" ry="5" fill="#FF9EB5" opacity="0.65" />
        <ellipse cx="140" cy="84" rx="8" ry="5" fill="#FF9EB5" opacity="0.65" />

        {/* Articulated Mouth + Happy Pink Tongue */}
        {isMouthOpen ? (
          <>
            <ellipse cx="105" cy="95" rx="12" ry={mouthHeight} fill="#9F1239" stroke="#2D2A32" strokeWidth="3" />
            <ellipse cx="105" cy={95 + mouthHeight * 0.48} rx="7.5" ry={mouthHeight * 0.52} fill="#FB7185" />
          </>
        ) : mood === 'fly_cant' ? (
          <path d="M95 95 Q105 88 115 95" fill="none" stroke="#2D2A32" strokeWidth="3.8" strokeLinecap="round" />
        ) : mood === 'freeze' ? (
          <rect x="94" y="90" width="22" height="9" rx="4" fill="#E0F2FE" stroke="#2D2A32" strokeWidth="3" />
        ) : (
          <>
            <path d="M91 91 Q105 103 119 91" fill="none" stroke="#2D2A32" strokeWidth="4" strokeLinecap="round" />
            <path d="M100 96 Q105 108 110 96 Z" fill="#FB7185" stroke="#2D2A32" strokeWidth="2.2" />
          </>
        )}

        {/* Ice Block Freeze Overlay when STOP! */}
        {mood === 'freeze' && (
          <g>
            <rect
              x="46"
              y="26"
              width="118"
              height="156"
              rx="22"
              fill="#7DD3FC"
              fillOpacity="0.32"
              stroke="#38BDF8"
              strokeWidth="4"
            />
            <text x="26" y="48" fontSize="24">❄️</text>
            <text x="164" y="54" fontSize="24">❄️</text>
          </g>
        )}

        {/* Sparkle Paw Stars when Tickled / Happy */}
        {(mood === 'tickle' || mood === 'happy') && (
          <g fontSize="22">
            <motion.text x="16" y="52" animate={{ y: [52, 34], opacity: [1, 0] }} transition={{ duration: 0.7, repeat: Infinity }}>🐾</motion.text>
            <motion.text x="168" y="48" animate={{ y: [48, 28], opacity: [1, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: 0.2 }}>⭐</motion.text>
          </g>
        )}
      </svg>
    </motion.div>
  );
};
