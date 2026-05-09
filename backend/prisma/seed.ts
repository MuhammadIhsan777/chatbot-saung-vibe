import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password.js';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  try {
    // Clear existing data
    await prisma.message.deleteMany();
    await prisma.conversation.deleteMany();
    await prisma.chatLimit.deleteMany();
    await prisma.appSetting.deleteMany();
    await prisma.user.deleteMany();

    console.log('🗑️  Cleared existing data');

    // Create app settings
    const defaultChatLimit = await prisma.appSetting.create({
      data: {
        settingKey: 'default_chat_limit',
        settingValue: '10',
        description: 'Default maximum conversations per new user',
      },
    });

    const appName = await prisma.appSetting.create({
      data: {
        settingKey: 'app_name',
        settingValue: 'Chatbot Saung Vibe',
        description: 'Application name',
      },
    });

    console.log('✅ Created app settings');

    // Create admin user
    const adminPassword = await hashPassword('admin123');
    const adminUser = await prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@saungvibe.local',
        password: adminPassword,
        role: 'ADMIN',
        isActive: true,
        chatLimit: {
          create: {
            maxConversations: 100,
            currentConversations: 0,
          },
        },
      },
      include: {
        chatLimit: true,
      },
    });

    console.log('✅ Created admin user');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   Email: admin@saungvibe.local');

    // Create sample regular user
    const userPassword = await hashPassword('user123456');
    const regularUser = await prisma.user.create({
      data: {
        username: 'john_doe',
        email: 'john@example.com',
        password: userPassword,
        role: 'USER',
        isActive: true,
        chatLimit: {
          create: {
            maxConversations: 10,
            currentConversations: 0,
          },
        },
      },
      include: {
        chatLimit: true,
      },
    });

    console.log('✅ Created sample user');
    console.log('   Username: john_doe');
    console.log('   Password: user123456');
    console.log('   Email: john@example.com');

    console.log('\n✨ Seed completed successfully!');
  } catch (error) {
    console.error('❌ Seed error:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
