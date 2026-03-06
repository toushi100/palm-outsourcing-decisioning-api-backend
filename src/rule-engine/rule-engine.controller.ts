import { Controller, Post, Body, ValidationPipe, UsePipes } from '@nestjs/common';
import { RuleEngineService } from './rule-engine.service';
import { VisitorDto } from '../dto/visitor.dto';
import { DecisionResponseDto } from '../dto/decision.dto';

@Controller('decide')
export class RuleEngineController {
  constructor(private ruleEngineService: RuleEngineService) { }

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  decide(@Body() visitor: VisitorDto): DecisionResponseDto {
    return this.ruleEngineService.decide(visitor);
  }
}