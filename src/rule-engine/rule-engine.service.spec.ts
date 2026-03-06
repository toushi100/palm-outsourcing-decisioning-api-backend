import { Test, TestingModule } from '@nestjs/testing';
import { RuleEngineService } from './rule-engine.service';
import { ConfigService } from '../config/config.service';
import { VisitorDto } from '../dto/visitor.dto';
import { SiteConfig } from '../dto/config.dto';

describe('RuleEngineService', () => {
  let service: RuleEngineService;
  let configService: ConfigService;

  const mockConfig: SiteConfig = {
    configVersion: 'v1.0.0',
    rules: [
      {
        id: 'mobile-users',
        type: 'device',
        condition: { deviceType: 'mobile' },
        variantId: 'mobile-optimized'
      },
      {
        id: 'returning-visitor',
        type: 'visitor',
        condition: { visitorId: 'user123' },
        variantId: 'returning-user'
      },
      {
        id: 'us-users',
        type: 'geo',
        condition: { country: 'US' },
        variantId: 'us-focused'
      }
    ],
    variants: [
      {
        id: 'mobile-optimized',
        headline: 'Shop on Mobile - Fast & Easy',
        flags: ['mobile', 'quick_checkout']
      },
      {
        id: 'returning-user',
        headline: 'Welcome Back!',
        flags: ['returning', 'personalized']
      },
      {
        id: 'us-focused',
        headline: 'Welcome to Our American Store!',
        flags: ['us_market', 'premium']
      },
      {
        id: 'default',
        headline: 'Welcome to Our Store',
        flags: ['standard']
      }
    ],
    fallbackVariantId: 'default'
  };

  beforeEach(async () => {
    const mockConfigService = {
      getConfig: jest.fn().mockReturnValue({ config: mockConfig, etag: 'test-etag' })
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RuleEngineService,
        { provide: ConfigService, useValue: mockConfigService }
      ],
    }).compile();

    service = module.get<RuleEngineService>(RuleEngineService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Rule Matching Test', () => {
    it('should correctly match geographic rule and return US variant', () => {
      const visitor: VisitorDto = {
        country: 'US',
        language: 'en',
        deviceType: 'desktop',
        referrerDomain: 'google.com',
        marketing: true,
        url: 'https://example.com',
        siteId: 'demo'
      };

      const decision = service.decide(visitor);

      expect(decision.variantId).toBe('us-focused');
      expect(decision.headline).toBe('Welcome to Our American Store!');
      expect(decision.flags).toEqual(['us_market', 'premium']);
      expect(decision.configVersion).toBe('v1.0.0');
    });

    it('should correctly match device rule when geo rule does not match', () => {
      const visitor: VisitorDto = {
        country: 'UK',
        language: 'en',
        deviceType: 'mobile',
        referrerDomain: 'google.com',
        marketing: true,
        url: 'https://example.com',
        siteId: 'demo'
      };

      const decision = service.decide(visitor);

      expect(decision.variantId).toBe('mobile-optimized');
      expect(decision.headline).toBe('Shop on Mobile - Fast & Easy');
      expect(decision.flags).toEqual(['mobile', 'quick_checkout']);
    });
  });

  describe('Consent Boundary Test', () => {
    it('should ignore visitorId when marketing=false and use fallback', () => {
      const visitor: VisitorDto = {
        visitorId: 'user123',
        country: 'UK',
        language: 'en',
        deviceType: 'desktop',
        referrerDomain: 'google.com',
        marketing: false,
        url: 'https://example.com',
        siteId: 'demo'
      };

      const decision = service.decide(visitor);

      expect(decision.variantId).toBe('default');
      expect(decision.headline).toBe('Welcome to Our Store');
      expect(decision.flags).toEqual(['standard']);
    });

    it('should use visitorId when marketing=true and match visitor rule', () => {
      const visitor: VisitorDto = {
        visitorId: 'user123',
        country: 'UK',
        language: 'en',
        deviceType: 'desktop',
        referrerDomain: 'google.com',
        marketing: true,
        url: 'https://example.com',
        siteId: 'demo'
      };

      const decision = service.decide(visitor);

      expect(decision.variantId).toBe('returning-user');
      expect(decision.headline).toBe('Welcome Back!');
      expect(decision.flags).toEqual(['returning', 'personalized']);
    });

    it('should only use allowed data fields when marketing=false', () => {
      const visitor: VisitorDto = {
        visitorId: 'user123',
        country: 'US',
        language: 'en',
        deviceType: 'desktop',
        referrerDomain: 'google.com',
        marketing: false,
        url: 'https://example.com',
        siteId: 'demo'
      };

      const decision = service.decide(visitor);

      expect(decision.variantId).toBe('us-focused');
      expect(decision.headline).toBe('Welcome to Our American Store!');
    });
  });
});