import { EN_MESSAGES, UiMessages } from './en';

export interface ReviewableTranslationEntry {
  /** Proposed Tamil string awaiting native human review. */
  value: string;
  /**
   * Must remain false until a qualified Tamil reviewer verifies this string.
   * Unreviewed entries are NEVER published to visitors; the app falls back to English.
   */
  reviewed: boolean;
  reviewer?: string;
}

export type ReviewableTranslationMap = Record<
  keyof UiMessages,
  ReviewableTranslationEntry
>;

function unreviewed(draftValue: string): ReviewableTranslationEntry {
  return {
    value: draftValue,
    reviewed: false,
  };
}

/**
 * Tamil (ta) UI translation dictionary.
 *
 * Every entry starts as `reviewed: false` so unreviewed strings are never published
 * to visitors. A Tamil reviewer can check each string and flip `reviewed: true`
 * (optionally adding `reviewer: 'Name'`) to publish it automatically on /ta.
 */
export const TA_TRANSLATIONS: ReviewableTranslationMap = {
  siteName: unreviewed('DeenAthar'),
  tagline: unreviewed('நன்மையின் சுவட்டை விட்டுச் செல்லுங்கள்.'),
  description: unreviewed(EN_MESSAGES.description),
  skipToContent: unreviewed('முக்கிய உள்ளடக்கத்திற்குச் செல்லவும்'),
  navQuran: unreviewed('குர்ஆன்'),
  navDuas: unreviewed('துஆக்கள்'),
  navTools: unreviewed('கருவிகள்'),
  navLearn: unreviewed('கற்க'),
  navSupport: unreviewed('எங்களை ஆதரிக்கவும்'),
  navLanguageMenu: unreviewed('மொழி'),
  navOpenMenu: unreviewed('பட்டியலைத் திற'),
  navCloseMenu: unreviewed('பட்டியலை மூடு'),
  navPrayerTimes: unreviewed('தொழுகை நேரங்கள்'),
  navPrayerTimesDesc: unreviewed('இன்று நீங்கள் இருக்கும் இடத்திற்கு'),
  navQibla: unreviewed('கிப்லா'),
  navQiblaDesc: unreviewed('தொழுகைக்கான திசையை அறிய'),
  navTasbih: unreviewed('தஸ்பீஹ் எண்ணி'),
  navTasbihDesc: unreviewed('உங்கள் திக்ர் எண்ணிக்கையைப் பதிவு செய்ய'),
  navDailyPlan: unreviewed('தினசரி திட்டம்'),
  navDailyPlanDesc: unreviewed('ஒரு நாளைக்கு மூன்று சிறிய படிகள்'),
  nav99Names: unreviewed('99 திருநாமங்கள்'),
  nav99NamesDesc: unreviewed(EN_MESSAGES.nav99NamesDesc),
  navProphetStories: unreviewed('நபிமார்களின் வரலாறுகள்'),
  navProphetStoriesDesc: unreviewed(EN_MESSAGES.navProphetStoriesDesc),
  navHadith: unreviewed('ஹதீஸ்'),
  navHadithDesc: unreviewed(EN_MESSAGES.navHadithDesc),
  navNewToIslam: unreviewed('இஸ்லாத்திற்குப் புதியவர்கள்'),
  navNewToIslamDesc: unreviewed(EN_MESSAGES.navNewToIslamDesc),
  footerShareCard: unreviewed('பகிர்வு அட்டை'),
  footerPrivacy: unreviewed('தனியுரிமை'),
  homeCtaPrayerTimes: unreviewed('இன்றைய தொழுகை நேரங்கள்'),
  homeCtaDuas: unreviewed('துஆக்களைப் பார்க்க'),
  homeDailyTools: unreviewed('தினசரி கருவிகள்'),
  nextPrayerLabel: unreviewed('அடுத்த தொழுகை'),
  nextPrayerTomorrowLabel: unreviewed('அடுத்த தொழுகை (நாளை)'),
  startsInLabel: unreviewed('தொடங்கும் நேரம்'),
  viewAllPrayerTimes: unreviewed('அனைத்து தொழுகை நேரங்களையும் பார்க்க'),
  prayerTimesTitle: unreviewed('தொழுகை நேரங்கள்'),
  prayerTimesLead: unreviewed(EN_MESSAGES.prayerTimesLead),
  todayTimesHeading: unreviewed('இன்றைய நேரங்கள்'),
  timeZoneLabel: unreviewed('நேர மண்டலம்'),
  mosqueNote: unreviewed(EN_MESSAGES.mosqueNote),
  locationAndSettings: unreviewed('இடம் மற்றும் அமைப்புகள்'),
  cityLabel: unreviewed('இலங்கை நகரம்'),
  useMyLocation: unreviewed('எனது இடத்தைப் பயன்படுத்து'),
  gettingLocation: unreviewed('இடத்தைக் கண்டறிகிறது...'),
  calculationMethodLabel: unreviewed('கணக்கீட்டு முறை'),
  asrMadhabLabel: unreviewed('அஸர் மத்ஹப்'),
  qiblaTitle: unreviewed('கிப்லா திசை'),
  qiblaLead: unreviewed(EN_MESSAGES.qiblaLead),
  enableLiveCompass: unreviewed('நேரடி திசைகாட்டியை இயக்கு'),
  stopLiveCompass: unreviewed('நேரடி திசைகாட்டியை நிறுத்து'),
  tasbihTitle: unreviewed('தஸ்பீஹ் எண்ணி'),
  tasbihLead: unreviewed(EN_MESSAGES.tasbihLead),
  tapToCount: unreviewed('எண்ணத் தட்டவும்'),
  resetLabel: unreviewed('மீட்டமை'),
  undoLabel: unreviewed('செயல்தவிர்'),
  targetLabel: unreviewed('இலக்கு'),
  quranTitle: unreviewed('குர்ஆன்'),
  findSurahLabel: unreviewed('சூராவைத் தேடு'),
  duasTitle: unreviewed('துஆக்கள்'),
  duasLead: unreviewed(EN_MESSAGES.duasLead),
  duaOfTheDay: unreviewed('இன்றைய துஆ'),
  searchLabel: unreviewed('தேடு'),
  clearLabel: unreviewed('அழி'),
  shareCardTitle: unreviewed('தினசரி ஆயத் பகிர்வு அட்டை'),
  shareCardLead: unreviewed(EN_MESSAGES.shareCardLead),
  unreviewedBannerTitle: unreviewed(EN_MESSAGES.unreviewedBannerTitle),
  unreviewedBannerBody: unreviewed(EN_MESSAGES.unreviewedBannerBody),
  languageInReviewTag: unreviewed('மதிப்பாய்வில்'),
};
