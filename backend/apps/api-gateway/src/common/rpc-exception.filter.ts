import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';

@Catch()
export class RpcToHttpFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();

    if (exception instanceof HttpException) {
      return res.status(exception.getStatus()).json(exception.getResponse());
    }
    if (typeof exception?.status === 'number' && exception?.message) {
      return res.status(exception.status).json({
        statusCode: exception.status,
        message: exception.message,
      });
    }
    console.error(exception);
    return res.status(500).json({ statusCode: 500, message: 'Internal server error' });
  }
}