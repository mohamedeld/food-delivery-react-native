import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcryptjs';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { RegisterDto } from './dto/register.dto';
import * as schema from '../db/schema';
import { LoginDto } from './dto/login.dto';
import { ConfigService } from '@nestjs/config';
import { IEnvironment } from 'src/configration/environment.interface';
@Injectable()
export class AuthService {
  constructor(
    @Inject('DB') private readonly db: NodePgDatabase,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<IEnvironment>,
  ) {}

  async register(dto: RegisterDto) {
    const [existing] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, dto.email));
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }
    const hashPassword = await bcrypt.hash(dto.password, 10);

    const [user] = await this.db
      .insert(schema.users)
      .values({
        firstName: dto?.firstName,
        lastName: dto?.lastName,
        email: dto?.email,
        password: hashPassword,
        role: dto?.role,
      })
      .returning();
    return {
      user: this.sanitizeUser(user),
      token: this.generateToken(user),
    };
  }

  private sanitizeUser(user: schema.User) {
    const { password, ...sanitizedUser } = user;
    void password;
    return sanitizedUser;
  }
  private generateToken(user: schema.User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow('jwt_secret'),
    });
  }

  async login(dto: LoginDto) {
    const [existing] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, dto.email));
    if (!existing) {
      throw new ConflictException('User with this email already exists');
    }
    const isPasswordValid = await bcrypt.compare(
      dto.password,
      existing.password,
    );
    if (!isPasswordValid) {
      throw new ConflictException('Invalid password');
    }
    return {
      user: this.sanitizeUser(existing),
      token: this.generateToken(existing),
    };
  }
}
