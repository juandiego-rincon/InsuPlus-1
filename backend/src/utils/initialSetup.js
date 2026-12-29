const { hashPassword } = require('./bcrypt');

const createRoles = async (sequelize) => {
  try {
    // 1. Extraemos el modelo directamente de la instancia de sequelize
    const { Role, Category } = sequelize.models;

    // 2. Validación de seguridad: si no lo encuentra, te dirá qué modelos sí existen
    if (!Role) {
      console.error("❌ Error: El modelo 'Role' no está definido en sequelize.models.");
      console.log("👉 Modelos disponibles actualmente:", Object.keys(sequelize.models));
      return; // Detenemos la ejecución para que no truene el servidor
    }

    // 3. Aseguramos que el rol 'Admin' exista siempre
    await Role.findOrCreate({
      where: { role: 'Admin' },
      defaults: { description: 'Administrador del sistema con acceso al panel de gestión' }
    });

    // 4. Ejecutamos el conteo de roles base
    const count = await Role.count();
    if (count > 1) {
      console.log('✔️  Los roles ya existen en la base de datos.');
      return;
    }

    if (Category) {
      const categoryCount = await Category.count();
      if (categoryCount === 0) {
        await Category.findOrCreate({
          where: { name: 'General' },
          defaults: { description: 'Categoría base para publicaciones de prueba' }
        });
      }
    }

    // 5. Creamos los roles base si no existen
    await Promise.all([
      Role.findOrCreate({
        where: { role: 'Emprendedor' },
        defaults: { description: 'Tengo una idea de negocio y busco a quien vender' }
      }),
      Role.findOrCreate({
        where: { role: 'Productor' },
        defaults: { description: 'Quiero ofrecer mi producto a más clientes' }
      }),
      Role.findOrCreate({
        where: { role: 'Empresa' },
        defaults: { description: 'Busco proveedores que me brinden productos de calidad' }
      })
    ]);

    console.log('✔️  Roles iniciales creados exitosamente');
  } catch (error) {
    console.error('❌ Error al crear los roles por defecto:', error);
  }
};

const createAdminUser = async (sequelize) => {
  try {
    const { User, Role, Profile } = sequelize.models;
    if (!User || !Role) {
      console.error('❌ Error: Los modelos User/Role no están definidos en sequelize.models.');
      return;
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.log('ℹ️  Configura ADMIN_EMAIL y ADMIN_PASSWORD en .env para crear/actualizar el usuario Admin automáticamente.');
      return;
    }

    const [adminRole] = await Role.findOrCreate({
      where: { role: 'Admin' },
      defaults: { description: 'Administrador del sistema con acceso al panel de gestión' }
    });

    const existingUser = await User.findOne({ where: { email: adminEmail } });

    if (existingUser) {
      const updates = {};
      if (existingUser.roles !== adminRole.role) updates.roles = adminRole.role;
      if (existingUser.status !== true) updates.status = true;
      if (existingUser.is_email_verified !== true) updates.is_email_verified = true;

      if (Object.keys(updates).length > 0) {
        await existingUser.update(updates);
        console.log(`✔️  Usuario ${adminEmail} actualizado con rol '${adminRole.role}'.`);
      } else {
        console.log(`✔️  El usuario Admin (${adminEmail}) ya existe y está activo.`);
      }
      return;
    }

    const hashedPassword = await hashPassword(adminPassword);
    const newAdmin = await User.create({
      email: adminEmail,
      password: hashedPassword,
      roles: adminRole.role,
      status: true,
      is_email_verified: true
    });

    if (Profile) {
      await Profile.findOrCreate({
        where: { userId: newAdmin.id },
        defaults: {
          name: 'Administrador',
          description: 'Cuenta administradora del sistema',
          userId: newAdmin.id
        }
      });
    }

    console.log(`✔️  Usuario Admin (${adminEmail}) creado exitosamente.`);
  } catch (error) {
    console.error('❌ Error al crear/actualizar el usuario Admin:', error);
  }
};

module.exports = { createRoles, createAdminUser };
