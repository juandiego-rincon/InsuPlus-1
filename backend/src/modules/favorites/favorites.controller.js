const FavoriteService = require('./favorites.service');
const service = new FavoriteService();

const addFavorite = async (req, res, next) => {
  try {
    const body = req.body;
    // Cuando integres JWT, el userId vendrá automáticamente así:
    // const userId = req.user.sub;
    // const newFavorite = await service.create({ ...body, userId });

    const newFavorite = await service.create(body);
    res.status(201).json(newFavorite);
  } catch (error) {
    next(error);
  }
};

const getMyFavorites = async (req, res, next) => {
  try {
    // Simulamos la extracción del ID del usuario autenticado.
    // Ajusta esto según cómo envíes el ID actualmente en Insomnia (ej. por query params)
    const userId = req.user ? req.user.sub : req.query.userId;

    if (!userId) {
      throw boom.unauthorized('Debes iniciar sesión para ver tus favoritos');
    }

    const favorites = await service.findByUser(userId);
    res.json(favorites);
  } catch (error) {
    next(error);
  }
};

const removeFavorite = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await service.delete(id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addFavorite,
  getMyFavorites,
  removeFavorite
};
