const authService = require('./auth.service');

const register = async (req, res, next) => {
  try {
    const response = await authService.registerUser(req.body);
    res.status(202).json(response);
  } catch (error) {
    next(error);
  }
};
const login = async (req, res, next) => {
  try {
    const response = await authService.loginUser(req.body);
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};
const getMe = async (req, res, next) => {
  try {
    // req.user contiene el payload del token decodificado
    const userId = req.user.sub;

    // Llamamos al servicio para traer toda la info incluyendo el perfil
    const user = await authService.getUserProfile(userId);

    res.json(user);
  } catch (error) {
    next(error);
  }
};
const recovery = async (req, res, next) => {
  try {
    const { email } = req.body;

    const response = await authService.sendRecovery(email);

    // Retorna { "message": "Recovery email sent" }
    res.json(response);
  } catch (error) {
    next(error);
  }
};
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    const response = await authService.resetPassword(token, password);

    res.json(response);
  } catch (error) {
    next(error);
  }
};
const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    const response = await authService.verifyEmail(token);
    res.status(response.created ? 201 : 200).json(response);
  } catch (error) {
    next(error);
  }
};
const resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;
    const response = await authService.resendVerification(email);
    res.json(response);
  } catch (error) {
    next(error);
  }
};
const logout = async (req, res, next) => {
  try {
    // En JWT simple, le confirmamos al cliente que el flujo es correcto
    // para que proceda a limpiar su almacenamiento local de manera segura.
    res.json({ message: "Logout successful. Clean up client storage." });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  verifyEmail,
  resendVerification,
  recovery,
  resetPassword,
  logout
};


