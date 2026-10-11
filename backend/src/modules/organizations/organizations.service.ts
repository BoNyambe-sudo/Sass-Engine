import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { Membership, Organization, Subscription } from '../database/models.js';
import { AuditService } from '../audit/audit.service.js';

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly database: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  async current(orgId: string) {
    const organization = await this.database
      .getModel<Organization>('Organization')
      .findById(orgId)
      .select('name slug createdAt')
      .lean();
    if (!organization) throw new NotFoundException('Organization not found');
    const [members, subscription] = await Promise.all([
      this.database
        .getModel<Membership>('Membership')
        .countDocuments({ organizationId: orgId }),
      this.database
        .getModel<Subscription>('Subscription')
        .findOne({ organizationId: orgId })
        .select('plan status currentPeriodEnd')
        .lean(),
    ]);
    return {
      id: organization._id.toString(),
      name: organization.name,
      slug: organization.slug,
      createdAt: organization.createdAt,
      memberCount: members,
      subscription: subscription ?? { plan: 'free', status: 'inactive' },
    };
  }

  async update(orgId: string, name: string, userId: string) {
    const organization = await this.database
      .getModel<Organization>('Organization')
      .findByIdAndUpdate(
        orgId,
        { $set: { name } },
        { returnDocument: 'after', runValidators: true },
      )
      .select('name slug');
    if (!organization) throw new NotFoundException('Organization not found');
    await this.audit.record({
      organizationId: orgId,
      actorId: userId,
      action: 'organization.updated',
      targetType: 'organization',
      targetId: orgId,
      metadata: { name: organization.name },
    });
    return {
      id: organization._id.toString(),
      name: organization.name,
      slug: organization.slug,
    };
  }
}
