import { Module } from '@nestjs/common';
import { RedisCacheModule } from 'nest-cache-redis';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';
import { CacheController } from './cache/cache.controller';

@Module({
  imports: [
    RedisCacheModule.forRoot({
      redisOptions: {
        host: '127.0.0.1',
        port: 6379,
        password: '', 
        keyPrefix: 'nestjs-example:', 
      },
      ttl: 3600, // Default TTL: 1 hour (in seconds)
      fireAndForget: false, // Wait for Redis responses
      debug: true, // Enable debug logging to see cache operations
      isGlobal: true, // Register as global module
    }),
  ],
  controllers: [AppController, UserController, CacheController],
  providers: [AppService, UserService],
})
export class AppModule {}
