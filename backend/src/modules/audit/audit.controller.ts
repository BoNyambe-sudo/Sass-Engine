import {
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuditLog } from '../database/models.js';
import {
  AccessTokenGuard,
  CurrentAuth,
  Roles,
  RolesGuard,
} from '../auth/auth.context.js';
import type { AuthContext } from '../auth/auth.context.js';
import { AuditService } from './audit.service.js';

@Controller('audit')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('ADMIN')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  async getLogs(
    @CurrentAuth() auth: AuthContext,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(25), ParseIntPipe) limit: number,
  ) {
    return this.auditService.getLogs(page, limit, auth.organizationId)
  }
}
