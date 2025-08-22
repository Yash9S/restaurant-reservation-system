import fs from 'fs';
import path from 'path';

const envContent = `# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=24h

# Next.js Configuration
NODE_ENV=development
NEXTAUTH_SECRET=your-nextauth-secret-key
NEXTAUTH_URL=http://localhost:3000
`;

const envPath = path.join(process.cwd(), '.env.local');

try {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env.local file created successfully!');
  console.log('📁 File location:', envPath);
  console.log('\n🚀 You can now run:');
  console.log('   npm run setup');
  console.log('   npm run dev');
} catch (error) {
  console.error('❌ Error creating .env.local file:', error.message);
  console.log('\n📝 Please manually create a .env.local file with:');
  console.log(envContent);
} 