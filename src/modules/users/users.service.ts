import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).select('+password').exec(); 
  }

  async create(createUserDto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    
    const user = await this.userModel.create({
      ...createUserDto,
      password: hashedPassword,
    });
    
    const { password, ...result } = user.toObject(); 
    return result; 
  }

  async findAll() {
    return this.userModel.find();
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }
    
    return this.userModel.findByIdAndUpdate(id, updateUserDto, { new: true });
  }

  async remove(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userModel.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.active = false;
    user['isDeleted'] = true; 
    
    await user.save();

    return { message: 'User deleted successfully' };
  }

  async addToWishlist(userId: string, productId: string) {
    const user = await this.userModel.findByIdAndUpdate(
      userId,
      { $addToSet: { wishlist: productId } },
      { new: true }
    ).populate('wishlist');

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.wishlist;
  }

  async removeFromWishlist(userId: string, productId: string) {
    const user = await this.userModel.findByIdAndUpdate(
      userId,
      { $pull: { wishlist: productId } },
      { new: true }
    ).populate('wishlist');

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.wishlist;
  }

  async getMyWishlist(userId: string) {
    const user = await this.userModel.findById(userId).populate('wishlist');
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user.wishlist;
  }
}