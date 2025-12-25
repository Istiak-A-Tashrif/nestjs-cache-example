import { Controller, Get, Post, Delete, Param, Body } from '@nestjs/common';
import { RedisCacheService } from 'nest-cache-redis';

interface CacheStats {
  connected: boolean;
  keyCount: number;
  memoryUsed?: string;
  memoryPeak?: string;
  memoryFragmentationRatio?: string;
  error?: string;
}

interface SetCacheDto {
  key: string;
  value: any;
  ttl?: number;
}

@Controller('cache')
export class CacheController {
  constructor(private readonly cache: RedisCacheService) {}

  /**
   * GET /cache/stats
   * Get Redis cache statistics
   */
  @Get('stats')
  async getStats(): Promise<CacheStats> {
    return this.cache.getStats();
  }

  /**
   * GET /cache/keys/:pattern
   * Get all keys matching a pattern
   */
  @Get('keys/:pattern')
  async getKeysByPattern(
    @Param('pattern') pattern: string,
  ): Promise<{ pattern: string; keys: string[] }> {
    const keys = await this.cache.getKeysByPattern(pattern);
    return { pattern, keys };
  }

  /**
   * GET /cache/keys
   * Get all cached keys
   */
  @Get('keys')
  async getAllKeys(): Promise<{ keys: string[] }> {
    const keys = await this.cache.getKeysByPattern('*');
    return { keys };
  }

  /**
   * GET /cache/:key
   * Get a value from cache by key
   */
  @Get(':key')
  async get(
    @Param('key') key: string,
  ): Promise<{ key: string; value: any; found: boolean }> {
    const value = await this.cache.get(key);
    return {
      key,
      value,
      found: value !== null,
    };
  }

  /**
   * POST /cache
   * Set a value in cache
   */
  @Post()
  async set(
    @Body() dto: SetCacheDto,
  ): Promise<{ message: string; key: string; ttl: number }> {
    const ttl = dto.ttl || 3600;
    await this.cache.set(dto.key, dto.value, ttl);
    return {
      message: 'Value cached successfully',
      key: dto.key,
      ttl,
    };
  }

  /**
   * DELETE /cache/reset
   * Clear all cache (flushdb) - USE WITH CAUTION!
   */
  @Delete('reset')
  async reset(): Promise<{ message: string }> {
    await this.cache.reset();
    return { message: 'All cache cleared' };
  }

  /**
   * DELETE /cache/pattern/:pattern
   * Delete all keys matching a pattern
   */
  @Delete('pattern/:pattern')
  async deleteByPattern(
    @Param('pattern') pattern: string,
  ): Promise<{ message: string; pattern: string; deletedCount: number }> {
    const deletedCount = await this.cache.delPattern(pattern);
    return {
      message: 'Keys deleted by pattern',
      pattern,
      deletedCount,
    };
  }

  /**
   * DELETE /cache/:key
   * Delete a specific key from cache
   */
  @Delete(':key')
  async deleteKey(
    @Param('key') key: string,
  ): Promise<{ message: string; key: string; deleted: number }> {
    const deleted = await this.cache.delKey(key);
    return {
      message: deleted ? 'Key deleted' : 'Key not found',
      key,
      deleted,
    };
  }
}
