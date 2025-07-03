import { Controller, Get, UseGuards, Request, Param, Patch } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/interfaces/role.interface';
import { LoggerService } from '../logger/logger.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(
    private usersService: UsersService,
    private logger: LoggerService,
  ) {}

  @Get()
  @Roles(Role.ADMIN)
  async findAll(@Request() req) {
    this.logger.log('Admin accessing all users', { adminId: req.user.sub });
    return this.usersService.findAll();
  }

  @Get('me')
  async getProfile(@Request() req) {
    const userId = req.user.sub;
    this.logger.log('User accessing own profile', { userId });
    return this.usersService.findById(userId);
  }

  @Get('stats')
  @Roles(Role.ADMIN)
  async getUserStats(@Request() req) {
    this.logger.log('Admin accessing user stats', { adminId: req.user.sub });
    return this.usersService.getUserStats();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DOCTOR)
  async findById(@Param('id') id: string, @Request() req) {
    this.logger.log('User accessing user profile', { 
      requesterId: req.user.sub, 
      targetUserId: id 
    });
    return this.usersService.findById(id);
  }

  @Patch(':id/deactivate')
  @Roles(Role.ADMIN)
  async deactivateUser(@Param('id') id: string, @Request() req) {
    this.logger.log('Admin deactivating user', { 
      adminId: req.user.sub, 
      targetUserId: id 
    });
    await this.usersService.deactivateUser(id);
    return { message: 'User deactivated successfully' };
  }

  @Patch(':id/activate')
  @Roles(Role.ADMIN)
  async activateUser(@Param('id') id: string, @Request() req) {
    this.logger.log('Admin activating user', { 
      adminId: req.user.sub, 
      targetUserId: id 
    });
    await this.usersService.activateUser(id);
    return { message: 'User activated successfully' };
  }
} 