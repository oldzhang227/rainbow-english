export interface RoadmapWeek {
  weekNumber: number;
  titleEn: string;
  titleZh: string;
  themeLabel: string;
  themeEmoji: string;
  letter?: string;
  ready: boolean;
}

export const STAGE_1_ROADMAP: RoadmapWeek[] = [
  { weekNumber: 1, titleEn: 'Listen & Move', titleZh: '听懂指令，一起行动', themeLabel: 'Pup Training', themeEmoji: '🐾', letter: 'S/s', ready: false },
  { weekNumber: 2, titleEn: 'Animal Friends', titleZh: '认识动物朋友', themeLabel: 'Monkey King Zoo', themeEmoji: '🐵', letter: 'L/l', ready: false },
  { weekNumber: 3, titleEn: 'Find Colors', titleZh: '寻找颜色', themeLabel: 'Magic Colors', themeEmoji: '🌈', letter: 'A/a', ready: false },
  { weekNumber: 4, titleEn: 'Meet More Animals', titleZh: '介绍动物朋友', themeLabel: 'Journey West', themeEmoji: '☁️', letter: 'E/e', ready: false },
  { weekNumber: 5, titleEn: 'What Can I Do?', titleZh: '我能做什么', themeLabel: 'Rescue Pup Squad', themeEmoji: '🚓', letter: 'T/t', ready: true },
  { weekNumber: 6, titleEn: 'Animals Far Away', titleZh: '找到远处的动物', themeLabel: 'Lookout Spy', themeEmoji: '🔭', letter: 'C/c · P/p', ready: false },
];
