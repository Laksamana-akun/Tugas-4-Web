import { Body, Controller, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { AiService } from './ai.service.js';
import { ParseBookingDto } from './parse-booking.dto.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('parse-booking')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async parseBooking(@Body() dto: ParseBookingDto) {
    return this.aiService.parseBookingPrompt(dto.prompt);
  }
}
