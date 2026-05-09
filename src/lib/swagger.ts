import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const configureSwagger = (app) => {
  const swaggerConfig = new DocumentBuilder()
    .setTitle('EXPENSE API V1')
    .setDescription('Comprehensive documentation for the EXPENSE API')
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })

    .addTag('EXPENSE Docs', 'Documentation for the EXPENSE API endpoints')
    .setExternalDoc('Postman Collection', '/documentation-json')
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('/documentation', app, swaggerDocument);
};
