import { Module } from '@nestjs/common';
import { ConfigService } from './config/config.service';
import { ConfigController } from './config/config.controller';
import { RuleEngineService } from './rule-engine/rule-engine.service';
import { RuleEngineController } from './rule-engine/rule-engine.controller';

@Module({
  imports: [],
  controllers: [ConfigController, RuleEngineController],
  providers: [ConfigService, RuleEngineService],
})
export class AppModule {}