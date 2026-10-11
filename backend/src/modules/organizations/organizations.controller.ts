import {
  Body,
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  AccessTokenGuard,
  CurrentAuth,
  Roles,
  RolesGuard,
} from '../auth/auth.context.js';
import type { AuthContext } from '../auth/auth.context.js';
import { UpdateOrganizationDto } from '../auth/auth.dto.js';
import { AuditService } from '../audit/audit.service.js';
import { OrganizationsService } from './organizations.service.js';

@Controller('organizations')
@UseGuards(AccessTokenGuard, RolesGuard)
export class OrganizationsController {
  constructor(private readonly organizationService: OrganizationsService) {}

  @Get('current')
  async current(@CurrentAuth() auth: AuthContext) {
    return this.organizationService.current(auth.organizationId);
  }

  @Patch('current')
  @Roles('ADMIN')
  async update(
    @CurrentAuth() auth: AuthContext,
    @Body() dto: UpdateOrganizationDto,
  ) {
    if (!dto.name?.trim()) {
      throw new BadRequestException('Organization name is required');
    }

    return this.organizationService.update(
      auth.organizationId,
      dto.name,
      auth.userId,
    );
  }
}
