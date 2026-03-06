export interface RuleCondition {
  country?: string;
  deviceType?: string;
  language?: string;
  referrerDomain?: string;
  visitorId?: string;
}

export interface Rule {
  id: string;
  type: 'geo' | 'device' | 'language' | 'referrer' | 'visitor';
  condition: RuleCondition;
  variantId: string;
}

export interface Variant {
  id: string;
  headline: string;
  flags: string[];
}

export interface SiteConfig {
  configVersion: string;
  rules: Rule[];
  variants: Variant[];
  fallbackVariantId: string;
}