import { ValidationPipe } from '@nestjs/common';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as bodyParser from 'body-parser';
import { useContainer } from 'class-validator';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { EnvironmentVariablesEnum } from './shared/enums/environment-variables.enum';
import { GlobalExceptionFilter } from './shared/exceptions/http-exception.filter';
import { JwtAuthGuard } from './shared/guards/jwt-auth.guard';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  const configService = app.get(ConfigService);
  const logger = app.get(Logger);

  if (configService.get(EnvironmentVariablesEnum.ENABLE_CORS) === 'true') {
    const allowedOrigins = configService.get<string>(
      EnvironmentVariablesEnum.ALLOWED_ORIGINS,
    );

    const originValidator = (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin) {
        return callback(null, false);
      }

      if (!allowedOrigins) {
        return callback(null, true);
      }

      const origins = allowedOrigins.split(',').map((o) => o.trim());

      for (const allowedOrigin of origins) {
        if (origin === allowedOrigin) {
          return callback(null, true);
        }

        if (allowedOrigin.includes('*')) {
          const pattern: string = allowedOrigin
            .replace(/\./g, '\\.')
            .replace(/\*/g, '.*');

          const regex: RegExp = new RegExp(`^${pattern}$`);
          if (regex.test(origin)) {
            return callback(null, true);
          }
        }
      }

      return callback(null, false);
    };

    const corsOptions: CorsOptions = {
      origin: allowedOrigins ? originValidator : true,
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      preflightContinue: false,
      optionsSuccessStatus: 204,
      credentials: true,
      allowedHeaders: 'Content-Type,Accept,Authorization',
    };
    app.enableCors(corsOptions);

    logger.debug('CORS ENABLED');
  }

  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new GlobalExceptionFilter());

  const reflector = app.get(Reflector);
  app.useGlobalGuards(new JwtAuthGuard(reflector));

  const appName = configService.get<string>(
    EnvironmentVariablesEnum.APP_NAME,
    'Fleet Management API',
  );
  const appVersion = configService.get<string>(
    EnvironmentVariablesEnum.APP_VERSION,
    '1',
  );
  const nodeEnv = configService
    .get<string>(EnvironmentVariablesEnum.NODE_ENV, 'development')
    ?.toUpperCase();

  if (configService.get(EnvironmentVariablesEnum.ENABLE_DOCS) !== 'false') {
    const swaggerOptions = new DocumentBuilder()
      .setTitle(`${appName} - ${nodeEnv}`)
      .setDescription('Aivacol - Fleet Management REST API')
      .setVersion(appVersion)
      .addBearerAuth({
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Token JWT para autenticação',
      })
      .build();

    const document = SwaggerModule.createDocument(app, swaggerOptions);
    SwaggerModule.setup('api/docs', app, document);

    logger.debug('DOCS ENABLED');
  }

  const port = configService.get<number>('app.port', 3000);
  await app.listen(port);
  logger.log(
    `🚀 Application is running on: http://localhost:${port} - ${nodeEnv} MODE`,
  );
}

bootstrap();
