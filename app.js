require('./src/config/loadEnv');
require('./src/db/connection');
const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const { swaggerSpec } = require('./src/config/swagger');
const { ensureUploadDir } = require('./src/utils/filmDocument');
const app = express();
const authRoutes = require('./src/routes/auth.routes');
const apiRoutes = require('./src/routes/routes');
const { securityHeaders, sanitizeErrorResponse } = require('./src/middlewares/security.middleware');

ensureUploadDir();
app.set('trust proxy', 1);
app.use(securityHeaders);
app.use(express.json({ limit: '1mb' }));
app.use('/uploads/films', express.static(path.join(process.cwd(), 'uploads', 'films')));
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/auth', authRoutes);
app.use('/api', apiRoutes);
app.use(sanitizeErrorResponse);

app.listen(process.env.PORT, () => {
    console.log('Server is running on port ' + process.env.PORT);
    console.log('Swagger UI: http://localhost:' + process.env.PORT + '/api-docs');
});
