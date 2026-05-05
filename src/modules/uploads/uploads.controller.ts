import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createParseFilePipe } from 'src/common/files/files-validation-factory';

type File = Express.Multer.File;
@Controller('uploads')
export class UploadsController {
    @Post('/single')
    @UseInterceptors(FileInterceptor('file'))
    UploadedFile(
        @UploadedFile(createParseFilePipe('2MB', ['png']))
        file: File
    ) {
    // return file.buffer.toString('hex');
    return file;
    }
}
