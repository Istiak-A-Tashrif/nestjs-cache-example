import { Injectable, NotFoundException } from '@nestjs/common';
import { RedisCacheService } from 'nest-cache-redis';
import { User, CreateUserDto, UpdateUserDto } from './user.interface';

@Injectable()
export class UserService {
  // Simulated database (in-memory)
  private users: Map<string, User> = new Map();
  private idCounter = 1;

  constructor(private readonly cache: RedisCacheService) {
    // Seed some initial users
    this.seedUsers();
  }

  private seedUsers() {
    const seedData: User[] = [
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        createdAt: new Date(),
      },
      {
        id: '3',
        name: 'Bob Wilson',
        email: 'bob@example.com',
        createdAt: new Date(),
      },
    ];

    seedData.forEach((user) => this.users.set(user.id, user));
    this.idCounter = 4;
  }

  /**
   * Get a user by ID - demonstrates getOrSet (cache-aside pattern)
   * If cached, returns from cache. Otherwise, fetches from "DB" and caches.
   */
  async findOne(id: string): Promise<User> {
    return this.cache.getOrSet<User>(
      `user:${id}`,
      async () => {
        // Simulate database delay
        await this.simulateDbDelay();

        const user = this.users.get(id);
        if (!user) {
          throw new NotFoundException(`User with ID ${id} not found`);
        }
        console.log(`[DB] Fetched user ${id} from database`);
        return user;
      },
      3600, // Cache for 1 hour
    );
  }

  /**
   * Get all users - demonstrates manual get/set
   */
  async findAll(): Promise<User[]> {
    const cacheKey = 'users:all';

    // Try to get from cache first
    const cached = await this.cache.get<User[]>(cacheKey);
    if (cached) {
      console.log('[CACHE] Returning all users from cache');
      return cached;
    }

    // Simulate database delay
    await this.simulateDbDelay();
    const users = Array.from(this.users.values());
    console.log('[DB] Fetched all users from database');

    // Cache the result
    await this.cache.set(cacheKey, users, 1800); // Cache for 30 minutes

    return users;
  }

  /**
   * Create a new user - demonstrates cache invalidation
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    const id = String(this.idCounter++);
    const user: User = {
      id,
      ...createUserDto,
      createdAt: new Date(),
    };

    this.users.set(id, user);
    console.log(`[DB] Created user ${id}`);

    // Invalidate the "all users" cache since we added a new user
    await this.cache.delKey('users:all');

    return user;
  }

  /**
   * Update a user - demonstrates cache invalidation
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = this.users.get(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const updatedUser: User = {
      ...user,
      ...updateUserDto,
    };

    this.users.set(id, updatedUser);
    console.log(`[DB] Updated user ${id}`);

    // Invalidate both the specific user cache and all users cache
    await this.cache.delKeys([`user:${id}`, 'users:all']);

    return updatedUser;
  }

  /**
   * Delete a user - demonstrates cache invalidation
   */
  async delete(id: string): Promise<void> {
    if (!this.users.has(id)) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    this.users.delete(id);
    console.log(`[DB] Deleted user ${id}`);

    // Invalidate caches
    await this.cache.delKeys([`user:${id}`, 'users:all']);
  }

  /**
   * Delete all user caches - demonstrates pattern deletion
   */
  async clearUserCaches(): Promise<number> {
    return this.cache.delPattern('user*');
  }

  /**
   * Get all cached user keys - demonstrates getKeysByPattern
   */
  async getCachedUserKeys(): Promise<string[]> {
    return this.cache.getKeysByPattern('user*');
  }

  private simulateDbDelay(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 2000));
  }
}
