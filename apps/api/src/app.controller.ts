import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from './auth/roles.decorator.js';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from './auth/jwt-auth.guard.js';
import { RolesGuard } from './auth/roles.guard.js';
import {
  CreateGoalDto,
  CreateProgressDto,
  CreateRequestDto,
  CreateSessionDto,
  LoginDto,
  RegisterDto,
  UpdateAccountStatusDto,
  UpdateGoalDto,
  UpdateProfileDto,
  UpdateRequestStatusDto,
  UpdateSessionDto,
  UpdateSessionStatusDto,
} from './app.types.js';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly service: AppService) {}

  @Get('health')
  health() {
    return this.service.health();
  }

  @Get('mentors')
  mentors(@Query('search') search?: string) {
    return this.service.mentors(search);
  }

  @Get('mentors/:id')
  mentor(@Param('id') id: string) {
    return this.service.mentor(id);
  }

  @Post('auth/register')
  register(@Body() body: RegisterDto) {
    return this.service.register(body);
  }

  @Post('auth/login')
  login(@Body() body: LoginDto) {
    return this.service.login(body);
  }

  @Post('auth/password-recovery')
  recovery() {
    return this.service.recovery();
  }

  @Get('users/me')
  @UseGuards(JwtAuthGuard)
  me(@Req() request: AuthenticatedRequest) {
    return this.service.me(request.user);
  }

  @Patch('profiles/me')
  @UseGuards(JwtAuthGuard)
  updateProfile(@Req() request: AuthenticatedRequest, @Body() body: UpdateProfileDto) {
    return this.service.updateProfile(request.user, body);
  }

  @Get('mentorship-requests')
  @UseGuards(JwtAuthGuard)
  requests(@Req() request: AuthenticatedRequest) {
    return this.service.requests(request.user);
  }

  @Post('mentorship-requests')
  @UseGuards(JwtAuthGuard)
  createRequest(@Req() request: AuthenticatedRequest, @Body() body: CreateRequestDto) {
    return this.service.createRequest(request.user, body);
  }

  @Patch('mentorship-requests/:id/status')
  @UseGuards(JwtAuthGuard)
  updateRequestStatus(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateRequestStatusDto,
  ) {
    return this.service.updateRequestStatus(request.user, id, body);
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  sessions(@Req() request: AuthenticatedRequest) {
    return this.service.sessions(request.user);
  }

  @Post('sessions')
  @UseGuards(JwtAuthGuard)
  createSession(@Req() request: AuthenticatedRequest, @Body() body: CreateSessionDto) {
    return this.service.createSession(request.user, body);
  }

  @Patch('sessions/:id')
  @UseGuards(JwtAuthGuard)
  updateSession(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateSessionDto,
  ) {
    return this.service.updateSession(request.user, id, body);
  }

  @Patch('sessions/:id/status')
  @UseGuards(JwtAuthGuard)
  updateSessionStatus(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateSessionStatusDto,
  ) {
    return this.service.updateSessionStatus(request.user, id, body);
  }

  @Get('goals')
  @UseGuards(JwtAuthGuard)
  goals(@Req() request: AuthenticatedRequest) {
    return this.service.goals(request.user);
  }

  @Post('goals')
  @UseGuards(JwtAuthGuard)
  createGoal(@Req() request: AuthenticatedRequest, @Body() body: CreateGoalDto) {
    return this.service.createGoal(request.user, body);
  }

  @Patch('goals/:id')
  @UseGuards(JwtAuthGuard)
  updateGoal(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateGoalDto,
  ) {
    return this.service.updateGoal(request.user, id, body);
  }

  @Post('goals/:id/progress')
  @UseGuards(JwtAuthGuard)
  createProgress(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: CreateProgressDto,
  ) {
    return this.service.createProgress(request.user, id, body);
  }

  @Get('resources')
  resources() {
    return this.service.resources();
  }

  @Get('opportunities')
  opportunities() {
    return this.service.opportunities();
  }

  @Get('admin/summary')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  adminSummary(@Req() request: AuthenticatedRequest) {
    return this.service.adminSummary(request.user);
  }

  @Get('admin/users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  adminUsers(@Req() request: AuthenticatedRequest) {
    return this.service.adminUsers(request.user);
  }

  @Patch('admin/users/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  updateAccountStatus(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateAccountStatusDto,
  ) {
    return this.service.updateAccountStatus(request.user, id, body);
  }
}
