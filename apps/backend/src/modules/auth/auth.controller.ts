import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { AppConfigService } from '../../config/app-config.service.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { ACCESS_COOKIE, REFRESH_COOKIE } from '../../common/guards/jwt-auth.guard.js';
import type { AuthenticatedUser, RequestContext } from '../../common/types/authenticated-user.js';
import { AuthService, type TokenPair } from './auth.service.js';
import { ForgotPasswordDto, LoginDto, ResetPasswordDto } from './dto/auth.dto.js';

const context = (req: Request): RequestContext => ({
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'],
});

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: AppConfigService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Login por e-mail e senha (define cookies httpOnly)' })
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user, tokens } = await this.auth.login(dto.email, dto.password, context(req));
    this.setCookies(res, tokens);
    return { user, accessToken: tokens.accessToken, expiresIn: tokens.accessTtlSeconds };
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({ summary: 'Renova o token de acesso (refresh token rotativo)' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const cookies = req.cookies as Record<string, string> | undefined;
    const tokens = await this.auth.refresh(cookies?.[REFRESH_COOKIE], context(req));
    this.setCookies(res, tokens);
    return { accessToken: tokens.accessToken, expiresIn: tokens.accessTtlSeconds };
  }

  @Post('logout')
  @HttpCode(204)
  @ApiBearerAuth()
  @ApiCookieAuth(ACCESS_COOKIE)
  @ApiOperation({ summary: 'Encerra a sessão atual' })
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.logout(user.sessionId, user.id, context(req));
    res.clearCookie(ACCESS_COOKIE, this.cookieOptions());
    res.clearCookie(REFRESH_COOKIE, this.cookieOptions());
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiCookieAuth(ACCESS_COOKIE)
  @ApiOperation({ summary: 'Dados do usuário autenticado e suas permissões' })
  me(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('forgot-password')
  @HttpCode(202)
  @ApiOperation({ summary: 'Solicita recuperação de senha (resposta sempre igual)' })
  async forgotPassword(@Body() dto: ForgotPasswordDto, @Req() req: Request) {
    await this.auth.forgotPassword(dto.email, context(req));
    return { message: 'Se o e-mail estiver cadastrado, você receberá as instruções.' };
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('reset-password')
  @HttpCode(204)
  @ApiOperation({ summary: 'Redefine a senha com o token recebido por e-mail' })
  async resetPassword(@Body() dto: ResetPasswordDto, @Req() req: Request) {
    await this.auth.resetPassword(dto.token, dto.newPassword, context(req));
  }

  private cookieOptions(maxAgeMs?: number): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.config.get('COOKIE_SECURE'),
      domain: this.config.get('COOKIE_DOMAIN'),
      path: '/',
      ...(maxAgeMs ? { maxAge: maxAgeMs } : {}),
    };
  }

  private setCookies(res: Response, tokens: TokenPair): void {
    res.cookie(
      ACCESS_COOKIE,
      tokens.accessToken,
      this.cookieOptions(tokens.accessTtlSeconds * 1000),
    );
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      ...this.cookieOptions(tokens.refreshTtlSeconds * 1000),
      path: '/api/v1/auth',
    });
  }
}
