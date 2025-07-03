import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../auth/schemas/user.schema';
import { LoggerService } from '../logger/logger.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private logger: LoggerService,
  ) {}

  async findAll(): Promise<User[]> {
    this.logger.log('Getting all users');
    return this.userModel
      .find()
      .select('-password -refreshToken')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string): Promise<User | null> {
    this.logger.log('Getting user by ID', { userId: id });
    return this.userModel
      .findById(id)
      .select('-password -refreshToken')
      .exec();
  }

  async findByEmail(email: string): Promise<User | null> {
    this.logger.log('Getting user by email', { email });
    return this.userModel
      .findOne({ email })
      .select('-password -refreshToken')
      .exec();
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      lastLogin: new Date(),
    });
  }

  async deactivateUser(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      isActive: false,
    });
    this.logger.log('User deactivated', { userId });
  }

  async activateUser(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      isActive: true,
    });
    this.logger.log('User activated', { userId });
  }

  async getUserStats(): Promise<any> {
    const totalUsers = await this.userModel.countDocuments();
    const activeUsers = await this.userModel.countDocuments({ isActive: true });
    const inactiveUsers = await this.userModel.countDocuments({ isActive: false });
    
    const usersByRole = await this.userModel.aggregate([
      { $unwind: '$roles' },
      { $group: { _id: '$roles', count: { $sum: 1 } } },
    ]);

    return {
      totalUsers,
      activeUsers,
      inactiveUsers,
      usersByRole,
    };
  }
} 