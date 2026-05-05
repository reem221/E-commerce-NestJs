// files.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class UploadsService {
  async uploadFile(file: Express.Multer.File) {
    return {
      fileName: file.filename,
      path: `/uploads/${file.filename}` 
    };
  }
}