import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { jwtConstants } from './constants';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Baca token dari Header
      ignoreExpiration: false,
      secretOrKey: jwtConstants.secret, // Cocokin sama kunci rahasia
    });
  }

  async validate(payload: any) {
    // Ini data yang bakal masuk ke 'req.user' di controller
    return { id: payload.sub, email: payload.email, role: payload.role, name: payload.name };
  }
}