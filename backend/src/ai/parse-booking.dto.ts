import { IsString, MaxLength, MinLength } from 'class-validator';

export class ParseBookingDto {
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  prompt!: string;
}
