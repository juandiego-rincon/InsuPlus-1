const express = require ('express');
const path = require('path');
const cors = require('cors');
const sequelize = require('./libs/sequelize');
const { createRoles, createAdminUser } = require('./utils/initialSetup');
const routerApi = require('./routes');

require('./modules/auth/auth.strategy');

const { logErrors, ormErrorHandler, errorHandler, boomErrorHandler } = require ('./middlewares/error.handler');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

const whitelist = ['http://localhost:8080', 'https://myapp.co', 'http://localhost:5173'];
const options = {
  origin: (origin, callback) => {
    if (whitelist.includes(origin) || !origin) {
      callback(null, true);
    } else {
      callback(new Error('No permitido'));
    }
  }
}
app.use(cors(options));



app.get('/api', (req, res) => {
  res.send('Hola mi server en express');
});


routerApi(app);

app.use(logErrors);
app.use(ormErrorHandler);
app.use(boomErrorHandler);
app.use(errorHandler);

sequelize.sync({ force: false })
  .then(async () => {
    console.log('Base de datos conectada.');

   //  Ejecutamos la creación de roles y usuario Admin ANTES de escuchar peticiones
     await createRoles(sequelize);
     await createAdminUser(sequelize);


app.listen(port, () => {
  console.log('Server listening on port localhost:' + port);
});

})
  .catch((error) => {
    console.error('Error al conectar con la base de datos:', error);
  });
