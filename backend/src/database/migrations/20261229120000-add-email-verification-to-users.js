'use strict';

const { USER_TABLE } = require('../../modules/users/users.model');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable(USER_TABLE);

    if (!tableInfo.is_email_verified) {
      await queryInterface.addColumn(USER_TABLE, 'is_email_verified', {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: false
      });

      // Marcar usuarios existentes como verificados para no bloquear cuentas previas
      await queryInterface.sequelize.query(
        `UPDATE "${USER_TABLE}" SET "is_email_verified" = true`
      );
    }

    if (!tableInfo.verification_token) {
      await queryInterface.addColumn(USER_TABLE, 'verification_token', {
        allowNull: true,
        type: Sequelize.STRING
      });
    }

    if (!tableInfo.verification_token_expires_at) {
      await queryInterface.addColumn(USER_TABLE, 'verification_token_expires_at', {
        allowNull: true,
        type: Sequelize.DATE
      });
    }
  },

  down: async (queryInterface) => {
    const tableInfo = await queryInterface.describeTable(USER_TABLE);

    if (tableInfo.verification_token_expires_at) {
      await queryInterface.removeColumn(USER_TABLE, 'verification_token_expires_at');
    }

    if (tableInfo.verification_token) {
      await queryInterface.removeColumn(USER_TABLE, 'verification_token');
    }

    if (tableInfo.is_email_verified) {
      await queryInterface.removeColumn(USER_TABLE, 'is_email_verified');
    }
  }
};
