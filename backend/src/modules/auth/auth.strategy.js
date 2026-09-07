const passport = require('passport');
const { Strategy, ExtractJwt } = require('passport-jwt');
const { config } = require('../../config/database');

const options = {
  // Extrae el token del header "Authorization: Bearer ..."
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: config.jwtSecret || process.env.JWT_SECRET || 'tu_super_secreto',
};

// Creamos la estrategia
const jwtStrategy = new Strategy(options, (payload, done) => {
  // Si el token es válido, Passport extrae el payload (lo que firmaste en el login)
  // y lo inyecta automáticamente en 'req.user' para que el controlador lo use.
  return done(null, payload);
});
passport.use('jwt', jwtStrategy);

module.exports = jwtStrategy;
