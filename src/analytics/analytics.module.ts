import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { WeatherModule } from '../weather/weather.module';
import { CityWeather } from '../entities/city-weather.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([CityWeather]),
    WeatherModule,
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
