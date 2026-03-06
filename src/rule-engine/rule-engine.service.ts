import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { VisitorDto } from '../dto/visitor.dto';
import { DecisionResponseDto } from '../dto/decision.dto';
import { Rule, Variant, RuleCondition } from '../dto/config.dto';

@Injectable()
export class RuleEngineService {
  constructor(private configService: ConfigService) {}

  decide(visitor: VisitorDto): DecisionResponseDto {
    const { config } = this.configService.getConfig(visitor.siteId);
    
    const allowedData = this.filterVisitorDataByConsent(visitor);
    const matchedRule = this.findMatchingRule(config.rules, allowedData);
    
    let variantId = matchedRule?.variantId || config.fallbackVariantId;
    const variant = config.variants.find(v => v.id === variantId);
    
    if (!variant) {
      const fallbackVariant = config.variants.find(v => v.id === config.fallbackVariantId);
      if (!fallbackVariant) {
        throw new Error('No fallback variant found');
      }
      variantId = fallbackVariant.id;
      return {
        variantId: fallbackVariant.id,
        headline: fallbackVariant.headline,
        flags: fallbackVariant.flags,
        configVersion: config.configVersion
      };
    }

    return {
      variantId: variant.id,
      headline: variant.headline,
      flags: variant.flags,
      configVersion: config.configVersion
    };
  }

  private filterVisitorDataByConsent(visitor: VisitorDto): Partial<VisitorDto> {
    const allowedData: Partial<VisitorDto> = {
      country: visitor.country,
      language: visitor.language,
      deviceType: visitor.deviceType,
      referrerDomain: visitor.referrerDomain,
      url: visitor.url,
      siteId: visitor.siteId
    };

    if (visitor.marketing) {
      allowedData.visitorId = visitor.visitorId;
    }

    return allowedData;
  }

  private findMatchingRule(rules: Rule[], visitorData: Partial<VisitorDto>): Rule | null {
    const ruleTypeOrder = ['geo', 'device', 'language', 'referrer', 'visitor'];
    
    for (const ruleType of ruleTypeOrder) {
      const rule = rules
        .filter(r => r.type === ruleType)
        .find(r => this.evaluateRule(r, visitorData));
      
      if (rule) {
        return rule;
      }
    }
    
    return null;
  }

  private evaluateRule(rule: Rule, visitorData: Partial<VisitorDto>): boolean {
    const condition = rule.condition;
    
    switch (rule.type) {
      case 'geo':
        return condition.country === visitorData.country;
      
      case 'device':
        return condition.deviceType === visitorData.deviceType;
      
      case 'language':
        return condition.language === visitorData.language;
      
      case 'referrer':
        return condition.referrerDomain === visitorData.referrerDomain;
      
      case 'visitor':
        return condition.visitorId === visitorData.visitorId && !!visitorData.visitorId;
      
      default:
        return false;
    }
  }
}