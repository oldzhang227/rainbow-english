export interface RoadmapWeek {
  weekNumber: number;
  titleEn: string;
  titleZh: string;
  letter?: string;
  ready: boolean;
}

export const STAGE_1_ROADMAP: RoadmapWeek[] = [
  { weekNumber: 1, titleEn: 'Listen & Move', titleZh: '听懂指令，一起行动', letter: 'S/s', ready: false },
  { weekNumber: 2, titleEn: 'Animal Friends', titleZh: '认识动物朋友', letter: 'L/l', ready: false },
  { weekNumber: 3, titleEn: 'Find Colors', titleZh: '寻找颜色', letter: 'A/a', ready: false },
  { weekNumber: 4, titleEn: 'Meet More Animals', titleZh: '介绍动物朋友', letter: 'E/e', ready: false },
  { weekNumber: 5, titleEn: 'What Can I Do?', titleZh: '我能做什么', letter: 'T/t', ready: true },
  { weekNumber: 6, titleEn: 'Animals Far Away', titleZh: '找到远处的动物', letter: 'C/c · P/p', ready: false },
  { weekNumber: 7, titleEn: 'My Family', titleZh: '家人与日常照顾', ready: false },
  { weekNumber: 8, titleEn: 'Likes & Dislikes', titleZh: '喜欢与不喜欢', ready: false },
];
