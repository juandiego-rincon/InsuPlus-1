const express = require('express');

const adminRouter = require('../modules/admin/admin.router');
const authRouter = require('../modules/auth/auth.router');
const categoriesRouter = require('../modules/categories/categories.router');
const dashboardRouter = require('../modules/dashboard/dashboard.router');
const favoritesRouter = require('../modules/favorites/favorites.router');
const imagesRouter = require('../modules/images/images.router');
const interestsRouter = require('../modules/interests/interests.router');
const notificationsRouter = require('../modules/notifications/notifications.router');
const organizationsRouter = require('../modules/organizations/organizations.router');
const profilesRouter = require('../modules/profiles/profiles.router');
const publicationsRouter = require('../modules/publications/publications.router');
const rolesRouter = require('../modules/roles/roles.router');
const usersRouter = require('../modules/users/users.router');
const uploadsRouter = require('../modules/uploads/uploads.router');


function routerApi(app) {
 const router = express.Router();

 app.use('/api/v1',router);
 router.use('/admin', adminRouter);
 router.use('/auth', authRouter);
 router.use('/categories', categoriesRouter);
 router.use('/dashboard', dashboardRouter);
 router.use('/favorites', favoritesRouter);
 router.use('/images', imagesRouter);
 router.use('/interests', interestsRouter);
 router.use('/notifications', notificationsRouter);
 router.use('/organizations', organizationsRouter);
 router.use('/profiles', profilesRouter);
 router.use('/publications', publicationsRouter);
 router.use('/roles', rolesRouter);
 router.use('/users', usersRouter);
 router.use('/uploads', uploadsRouter);
}

module.exports = routerApi;
