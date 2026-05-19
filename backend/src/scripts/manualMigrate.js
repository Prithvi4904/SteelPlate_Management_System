import { sequelize } from '../config/database.js';

async function migrate() {
  const queryInterface = sequelize.getQueryInterface();
  const tableInfo = await queryInterface.describeTable('Orders');

  if (!tableInfo.externalOrderId) {
    console.log('Adding externalOrderId column...');
    await queryInterface.addColumn('Orders', 'externalOrderId', {
      type: 'VARCHAR(60)',
      allowNull: true,
      unique: true
    });
  }

  if (!tableInfo.reason) {
    console.log('Adding reason column...');
    await queryInterface.addColumn('Orders', 'reason', {
      type: 'VARCHAR(255)',
      allowNull: true
    });
  }

  console.log('Migration complete!');
  process.exit(0);
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
