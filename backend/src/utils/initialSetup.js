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

    // 3. Ejecutamos el conteo
    const count = await Role.count();
    if (count > 0) {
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

    // 4. Creamos los roles si no existen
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

module.exports = { createRoles };
