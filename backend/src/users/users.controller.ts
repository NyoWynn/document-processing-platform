import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getMe(@Request() req: any) {
    // JWT strategy returns { id, email } — use req.user.id
    const user = await this.usersService.findById(req.user.id);
    if (!user) return null;
    const { password, ...rest } = user;
    return rest;
  }

  @Patch('me')
  async updateMe(
    @Request() req: any,
    @Body() dto: { name?: string; position?: string },
  ) {
    return this.usersService.updateProfile(req.user.id, dto);
  }

  @Post('me/change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @Request() req: any,
    @Body() dto: { currentPassword: string; newPassword: string },
  ) {
    await this.usersService.changePassword(
      req.user.id,
      dto.currentPassword,
      dto.newPassword,
    );
    return { message: 'Contraseña actualizada correctamente' };
  }
}
