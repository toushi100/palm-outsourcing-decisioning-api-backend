import { IsString, IsBoolean, IsOptional, IsObject } from 'class-validator';

export class VisitorDto {
  @IsOptional()
  @IsString()
  visitorId?: string;

  @IsString()
  country!: string;

  @IsString()
  language!: string;

  @IsString()
  deviceType!: string;

  @IsOptional()
  @IsString()
  referrerDomain?: string;

  @IsBoolean()
  marketing!: boolean;

  @IsString()
  url!: string;

  @IsString()
  siteId!: string;
}