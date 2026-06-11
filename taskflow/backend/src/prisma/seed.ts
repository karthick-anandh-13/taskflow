import { PrismaClient, Role, TaskStatus, Priority } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@taskflow.com' },
    update: {},
    create: {
      email: 'admin@taskflow.com',
      username: 'admin',
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });

  // Create regular user
  const userPassword = await bcrypt.hash('User@123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@taskflow.com' },
    update: {},
    create: {
      email: 'user@taskflow.com',
      username: 'johndoe',
      passwordHash: userPassword,
      role: Role.USER,
    },
  });

  // Seed tasks for admin
  const adminTasks = [
    {
      title: 'Set up CI/CD pipeline',
      description: 'Configure GitHub Actions for automated testing and deployment',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      tags: ['devops', 'automation'],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Review pull requests',
      description: 'Review and merge pending PRs from team members',
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      tags: ['code-review'],
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Update system documentation',
      description: 'Update API docs and architecture diagrams',
      status: TaskStatus.DONE,
      priority: Priority.LOW,
      tags: ['docs'],
    },
  ];

  for (const task of adminTasks) {
    await prisma.task.create({
      data: { ...task, ownerId: admin.id },
    });
  }

  // Seed tasks for user
  const userTasks = [
    {
      title: 'Implement user profile page',
      description: 'Build the profile page with avatar upload and settings',
      status: TaskStatus.TODO,
      priority: Priority.HIGH,
      tags: ['frontend', 'ui'],
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Write unit tests for auth module',
      description: 'Achieve 80% code coverage for the authentication module',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.MEDIUM,
      tags: ['testing', 'backend'],
    },
    {
      title: 'Fix mobile responsive issues',
      description: 'Fix layout issues on iPhone SE and small screens',
      status: TaskStatus.DONE,
      priority: Priority.URGENT,
      tags: ['bug', 'mobile'],
    },
  ];

  for (const task of userTasks) {
    await prisma.task.create({
      data: { ...task, ownerId: user.id },
    });
  }

  console.log('✅ Seed complete!');
  console.log('👤 Admin: admin@taskflow.com / Admin@123');
  console.log('👤 User:  user@taskflow.com  / User@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
