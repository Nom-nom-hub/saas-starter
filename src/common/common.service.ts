import { Injectable } from '@nestjs/common';

@Injectable()
export class CommonService {
  // Common utility methods can be added here
  getHello(): string {
    return 'Hello from Common Service!';
  }
}