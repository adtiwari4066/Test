import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { CitiesRequestDto } from './dto/cities-request.dto';

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) { }

  @Post('cities')
  @ApiOperation({ summary: 'Get aggregated analytics for a list of cities' })
  @ApiResponse({ status: 200, description: 'Successful response' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  async getAggregatedAnalytics(@Body() citiesRequestDto: CitiesRequestDto) {
    return this.analyticsService.getAggregatedAnalytics(citiesRequestDto.cities);
  }

  @Get('city/:name')
  @ApiOperation({ summary: 'Get detailed analytics for a single city' })
  @ApiParam({ name: 'name', type: 'string', description: 'City name', example: 'Tokyo' })
  @ApiResponse({ status: 200, description: 'Successful response' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  async getCityAnalytics(@Param('name') name: string) {
    return this.analyticsService.getCityAnalytics(name);
  }
}
