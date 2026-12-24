export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
}

export interface PlaceholderPageInfo {
  slug: string;
  title: string;
  subtitle: string;
  stageNote: string;
}

export const SITE = {
  name: 'DeenAthar',
  tagline: 'Leave a trace of good.',
  description:
    "Read one ayah, say one du'a, and pass it on to one person today.",
} as const;

export const TOOLS_NAV_ITEMS: NavLinkItem[] = [
  {
    label: 'Prayer times',
    href: '/prayer-times',
    description: 'For where you are today',
  },
  {
    label: 'Qibla',
    href: '/qibla',
    description: 'Find the direction to pray',
  },
  {
    label: 'Tasbih counter',
    href: '/tasbih',
    description: 'Keep count of your dhikr',
  },
  {
    label: 'Daily plan',
    href: '/daily-plan',
    description: 'Three small steps a day',
  },
];

export const LEARN_NAV_ITEMS: NavLinkItem[] = [
  {
    label: '99 Names',
    href: '/99-names',
    description: 'Names of Allah with verified sources',
  },
  {
    label: 'Prophet stories',
    href: '/prophet-stories',
    description: 'Lessons from the lives of the Prophets',
  },
  {
    label: 'Hadith',
    href: '/hadith',
    description: 'Checked narrations with references',
  },
  {
    label: 'New to Islam',
    href: '/new-to-islam',
    description: 'Clear, welcoming guides to begin',
  },
];

/**
 * Upcoming pages handled by app/[slug]/page.tsx.
 * Note: "prayer-times", "qibla", "tasbih", "duas", "quran", and all four Learn
 * sections ("99-names", "prophet-stories", "hadith", "new-to-islam") have their
 * own dedicated routes in app/.
 */
export const PLACEHOLDER_PAGES: Record<string, PlaceholderPageInfo> = {
  'daily-plan': {
    slug: 'daily-plan',
    title: 'Daily plan',
    subtitle: "Three small daily steps: read one ayah, say one du'a, and pass it on.",
    stageNote: 'Will connect to the Quran and Du\u2019as features in upcoming stages.',
  },
  support: {
    slug: 'support',
    title: 'Support DeenAthar',
    subtitle: 'DeenAthar is built to stay free and helpful for Muslims in Sri Lanka and worldwide.',
    stageNote: 'Donation options will be added only after verifying the chosen hosting plan rules.',
  },
};

export const PLACEHOLDER_SLUGS = Object.keys(PLACEHOLDER_PAGES);
