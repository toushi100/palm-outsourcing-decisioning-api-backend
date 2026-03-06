import { Injectable, NotFoundException } from '@nestjs/common';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import * as crypto from 'crypto-js';
import { SiteConfig } from '../dto/config.dto';

@Injectable()
export class ConfigService {
  private configCache = new Map<string, { config: SiteConfig; etag: string; lastModified: number }>();

  getConfig(siteId: string): { config: SiteConfig; etag: string } {
    const cached = this.configCache.get(siteId);
    const configPath = join(process.cwd(), 'data', 'configs', `${siteId}.json`);
    
    if (!existsSync(configPath)) {
      throw new NotFoundException(`Configuration not found for site: ${siteId}`);
    }

    const stats = require('fs').statSync(configPath);
    const lastModified = stats.mtime.getTime();

    if (cached && cached.lastModified >= lastModified) {
      return { config: cached.config, etag: cached.etag };
    }

    const configContent = readFileSync(configPath, 'utf-8');
    const config = JSON.parse(configContent) as SiteConfig;
    const etag = crypto.SHA256(configContent).toString();

    this.configCache.set(siteId, { config, etag, lastModified });
    return { config, etag };
  }

  validateETag(siteId: string, clientETag: string): boolean {
    const { etag } = this.getConfig(siteId);
    return etag === clientETag;
  }
}