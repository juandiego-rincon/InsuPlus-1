'use strict';

const { USER_TABLE } = require('../../modules/users/users.model');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable(USER_TABLE);

    if (!tableInfo.recovery_token) {
      await queryInterface.addColumn(USER_TABLE, 'recovery_token', {
        allowNull: true,
        type: Sequelize.STRING
      });
    }

    if (!tableInfo.recovery_token_used) {
      await queryInterface.addColumn(USER_TABLE, 'recovery_token_used', {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: false
      });
    }

    if (!tableInfo.recovery_token_expires_at) {
      await queryInterface.addColumn(USER_TABLE, 'recovery_token_expires_at', {
        allowNull: true,
        type: Sequelize.DATE
      });
    }
  },

  down: async (queryInterface) => {
    const tableInfo = await queryInterface.describeTable(USER_TABLE);

    if (tableInfo.recovery_token_expires_at) {
      await queryInterface.removeColumn(USER_TABLE, 'recovery_token_expires_at');
    }

    if (tableInfo.recovery_token_used) {
      await queryInterface.removeColumn(USER_TABLE, 'recovery_token_used');
    }

    if (tableInfo.recovery_token) {
      await queryInterface.removeColumn(USER_TABLE, 'recovery_token');
    }
  }
};

