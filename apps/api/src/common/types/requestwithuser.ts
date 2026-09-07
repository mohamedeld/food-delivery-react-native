import { Request } from 'express';
import { JwtPayload } from '@food-delivery/types';

export interface RequestUser extends Request {
  user: JwtPayload;
}
