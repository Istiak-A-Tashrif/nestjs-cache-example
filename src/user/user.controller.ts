import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
} from '@nestjs/common';
import { UserService } from './user.service';
import { User, CreateUserDto, UpdateUserDto } from './user.interface';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * GET /users
   * Get all users (uses caching)
   */
  @Get()
  async findAll(): Promise<User[]> {
    return this.userService.findAll();
  }

  /**
   * GET /users/:id
   * Get a single user by ID (uses getOrSet caching)
   */
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<User> {
    return this.userService.findOne(id);
  }

  /**
   * POST /users
   * Create a new user (invalidates cache)
   */
  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.userService.create(createUserDto);
  }

  /**
   * PUT /users/:id
   * Update a user (invalidates cache)
   */
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    return this.userService.update(id, updateUserDto);
  }

  /**
   * DELETE /users/:id
   * Delete a user (invalidates cache)
   */
  @Delete(':id')
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    await this.userService.delete(id);
    return { message: `User ${id} deleted successfully` };
  }

  /**
   * GET /users/cache/keys
   * Get all cached user keys (demonstrates getKeysByPattern)
   */
  @Get('cache/keys')
  async getCachedKeys(): Promise<string[]> {
    return this.userService.getCachedUserKeys();
  }

  /**
   * DELETE /users/cache/clear
   * Clear all user caches (demonstrates delPattern)
   */
  @Delete('cache/clear')
  async clearCache(): Promise<{ message: string; deletedKeys: number }> {
    const deleted = await this.userService.clearUserCaches();
    return {
      message: 'User cache cleared',
      deletedKeys: deleted,
    };
  }
}
