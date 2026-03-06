import { Controller, Get, Param, Req, Res, HttpStatus } from '@nestjs/common';
import { FastifyRequest, FastifyReply } from 'fastify';
import { ConfigService } from './config.service';

@Controller('config')
export class ConfigController {
  constructor(private configService: ConfigService) {}

  @Get(':siteId')
  getConfig(
    @Param('siteId') siteId: string,
    @Req() request: FastifyRequest,
    @Res() reply: FastifyReply
  ) {
    try {
      const { config, etag } = this.configService.getConfig(siteId);
      
      const clientETag = request.headers['if-none-match'];
      
      if (clientETag && clientETag === etag) {
        return reply.status(HttpStatus.NOT_MODIFIED).send();
      }

      reply.headers({
        'ETag': etag,
        'Cache-Control': 'max-age=3600, must-revalidate',
        'Content-Type': 'application/json'
      });

      return reply.send(config);
    } catch (error: any) {
      if (error.name === 'NotFoundException') {
        return reply.status(HttpStatus.NOT_FOUND).send({ message: error.message });
      }
      return reply.status(HttpStatus.INTERNAL_SERVER_ERROR).send({ message: 'Internal server error' });
    }
  }
}