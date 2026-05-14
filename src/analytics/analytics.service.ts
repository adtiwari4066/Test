import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WeatherService, WeatherData } from '../weather/weather.service';
import { CityWeather } from '../entities/city-weather.entity';

@Injectable()
export class AnalyticsService {
  private readonly HOT_CITY_THRESHOLD = 30;
  private readonly WARNING_THRESHOLD = 35;

  constructor(
    private readonly weatherService: WeatherService,
    @InjectRepository(CityWeather)
    private readonly cityWeatherRepo: Repository<CityWeather>,
  ) {}

  async getAggregatedAnalytics(cities: string[]) {
    const weatherDataPromises = cities.map(city => this.weatherService.getCityWeather(city));
    
    let results: WeatherData[] = [];
    try {
      results = await Promise.all(weatherDataPromises);
    } catch (error) {
      throw new HttpException(
        `Failed to fetch weather data for some cities. Details: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!results.length) {
      throw new HttpException('No cities provided or valid.', HttpStatus.BAD_REQUEST);
    }

    let totalTemp = 0;
    let highestTemp = { city: '', temp: -Infinity };
    let lowestTemp = { city: '', temp: Infinity };
    const hotCities: string[] = [];
    const dbEntries: Partial<CityWeather>[] = [];

    for (const data of results) {
      totalTemp += data.currentTemp;
      
      if (data.currentTemp > highestTemp.temp) {
        highestTemp = { city: data.city, temp: data.currentTemp };
      }
      
      if (data.currentTemp < lowestTemp.temp) {
        lowestTemp = { city: data.city, temp: data.currentTemp };
      }
      
      if (data.currentTemp > this.HOT_CITY_THRESHOLD) {
        hotCities.push(data.city);
      }

      dbEntries.push({
        city: data.city,
        temperature: data.currentTemp,
        forecastMin: data.forecastMin,
        forecastMax: data.forecastMax,
        isHot: data.currentTemp > this.HOT_CITY_THRESHOLD,
      });
    }

    const averageTemperature = Number((totalTemp / results.length).toFixed(2));

    // Save to DB in background (don't block the response)
    this.cityWeatherRepo.save(dbEntries).catch(err => {
      console.error('Failed to save to database:', err);
    });

    const citiesData = results.map(data => ({
      city: data.city,
      currentTemperature: data.currentTemp,
      forecast: {
        min: data.forecastMin,
        max: data.forecastMax,
      }
    }));

    return {
      cities: citiesData,
      aggregations: {
        averageTemperature,
        highestTemperature: highestTemp,
        lowestTemperature: lowestTemp,
        hotCities,
      }
    };
  }

  async getCityAnalytics(cityName: string) {
    let data: WeatherData;
    try {
      data = await this.weatherService.getCityWeather(cityName);
    } catch (error: any) {
      throw new HttpException(
        `Failed to fetch weather data for ${cityName}. Details: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const isHot = data.currentTemp > this.HOT_CITY_THRESHOLD;
    const warning = data.forecastMax > this.WARNING_THRESHOLD 
      ? `Warning: Temperature expected to exceed ${this.WARNING_THRESHOLD}°C in the next 5 days!` 
      : null;

    // Save to DB in background
    this.cityWeatherRepo.save({
      city: data.city,
      temperature: data.currentTemp,
      forecastMin: data.forecastMin,
      forecastMax: data.forecastMax,
      isHot,
    }).catch(err => {
      console.error('Failed to save to database:', err);
    });

    const result: any = {
      city: data.city,
      currentTemperature: data.currentTemp,
      forecast: {
        min: data.forecastMin,
        max: data.forecastMax,
        daily: data.dailyForecast || []
      }
    };

    if (warning) {
      result.warning = warning;
    }

    return result;
  }
}
