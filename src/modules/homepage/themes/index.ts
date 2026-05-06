import { MinimalCleanTheme } from './minimal-clean';
import { ProfessionalModernTheme } from './professional-modern';
import { CommunityFocusedTheme } from './community-focused';
import { StorytellingNarrativeTheme } from './storytelling-narrative';
import { HistoricTraditionTheme } from './historic-tradition';
import { LiveHomepageTheme } from './live-homepage';
import type { ThemeComponent } from './types';

export const HOMEPAGE_THEME_COMPONENTS: Record<string, ThemeComponent> = {
  'live-homepage': LiveHomepageTheme,
  'minimal-clean': MinimalCleanTheme,
  'professional-modern': ProfessionalModernTheme,
  'community-focused': CommunityFocusedTheme,
  'storytelling-narrative': StorytellingNarrativeTheme,
  'historic-tradition': HistoricTraditionTheme,
};

export { LiveHomepageTheme, MinimalCleanTheme, ProfessionalModernTheme, CommunityFocusedTheme, StorytellingNarrativeTheme, HistoricTraditionTheme };
export type { ThemeComponentProps } from './types';
