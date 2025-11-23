const { Organisation, User, Employee, Team, EmployeeTeam } = require('../models');
const bcrypt = require('bcrypt');

async function seed() {
  try {
    console.log('Starting database seeding...');

    // Create test organisation
    const org = await Organisation.create({
      name: 'Test Company Inc.',
    });

    console.log('Created organisation:', org.name);

    // Create admin user
    const password_hash = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      organisation_id: org.id,
      email: 'admin@test.com',
      password_hash,
      name: 'Admin User',
    });

    console.log('Created admin user:', admin.email);

    // Create sample employees
    const employees = await Employee.bulkCreate([
      {
        organisation_id: org.id,
        first_name: 'John',
        last_name: 'Doe',
        email: 'john.doe@test.com',
        phone: '123-456-7890',
      },
      {
        organisation_id: org.id,
        first_name: 'Jane',
        last_name: 'Smith',
        email: 'jane.smith@test.com',
        phone: '123-456-7891',
      },
      {
        organisation_id: org.id,
        first_name: 'Bob',
        last_name: 'Johnson',
        email: 'bob.johnson@test.com',
        phone: '123-456-7892',
      },
    ]);

    console.log(`Created ${employees.length} employees`);

    // Create sample teams
    const teams = await Team.bulkCreate([
      {
        organisation_id: org.id,
        name: 'Engineering',
        description: 'Software development team',
      },
      {
        organisation_id: org.id,
        name: 'Marketing',
        description: 'Marketing and communications',
      },
      {
        organisation_id: org.id,
        name: 'Sales',
        description: 'Sales and business development',
      },
    ]);

    console.log(`Created ${teams.length} teams`);

    // Assign employees to teams
    await EmployeeTeam.create({
      employee_id: employees[0].id,
      team_id: teams[0].id,
    });

    await EmployeeTeam.create({
      employee_id: employees[1].id,
      team_id: teams[0].id,
    });

    await EmployeeTeam.create({
      employee_id: employees[1].id,
      team_id: teams[1].id,
    });

    await EmployeeTeam.create({
      employee_id: employees[2].id,
      team_id: teams[2].id,
    });

    console.log('Assigned employees to teams');

    console.log('\nSeeding completed successfully!');
    console.log('\nTest credentials:');
    console.log('Email: admin@test.com');
    console.log('Password: admin123');
    console.log('\nYou can now start the server and login with these credentials.');
  } catch (error) {
    console.error('Seeding failed:', error);
    throw error;
  }
}

// Run seed if called directly
if (require.main === module) {
  const sequelize = require('../db');
  // Import models to initialize associations
  require('../models');
  
  sequelize
    .sync({ force: false, alter: true })
    .then(() => {
      return seed();
    })
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}

module.exports = seed;

