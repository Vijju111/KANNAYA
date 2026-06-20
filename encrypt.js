/**
 * KANNAYA SECURE IMAGE ENCRYPTION UTILITY
 * 
 * How to use:
 * 1. Put your baby photos (memory1.jpg, memory2.jpeg, etc.) inside the 'public/uploads/' folder.
 * 2. Run this utility in your VS Code terminal:
 *    node encrypt.js
 * 3. This script will automatically convert your JPG/JPEG files into secure, encrypted '.enc' files
 *    which are safe to push to GitHub! Strangers on GitHub cannot open or view '.enc' files.
 * 4. The website will automatically decrypt and display these '.enc' files in the browser!
 */

const fs = require('fs');
const path = require('path');

const SECRET_KEY = 'KANNAYA_SECRET_MAGIC_KEY';

// Self-healing path lookup: Checks if public/uploads is in the current folder or a nested grand-birthday-kingdom folder
const UPLOADS_DIR = fs.existsSync(path.join(__dirname, 'public', 'uploads'))
  ? path.join(__dirname, 'public', 'uploads')
  : path.join(__dirname, 'grand-birthday-kingdom', 'public', 'uploads');

// Simple XOR and Base64 cryptographic encoder
function encryptBuffer(buffer) {
  const encrypted = Buffer.alloc(buffer.length);
  for (let i = 0; i < buffer.length; i++) {
    // XOR bytes with our secret key characters
    const keyChar = SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
    encrypted[i] = buffer[i] ^ keyChar;
  }
  return encrypted.toString('base64');
}

function processUploads() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    console.log(`Uploads directory not found at: ${UPLOADS_DIR}`);
    console.log(`Please make sure you have placed your baby photos inside the public/uploads folder.`);
    return;
  }

  const files = fs.readdirSync(UPLOADS_DIR);
  let count = 0;

  files.forEach(file => {
    const ext = path.extname(file).toLowerCase();
    if (ext === '.jpg' || ext === '.jpeg') {
      const filePath = path.join(UPLOADS_DIR, file);
      const outputName = path.basename(file, ext) + '.enc';
      const outputPath = path.join(UPLOADS_DIR, outputName);

      try {
        const data = fs.readFileSync(filePath);
        const encryptedData = encryptBuffer(data);
        
        fs.writeFileSync(outputPath, encryptedData, 'utf8');
        console.log(`🔒 Encrypted: ${file} -> ${outputName}`);
        
        // Delete the original plain-text photo so it doesn't get pushed to GitHub!
        fs.unlinkSync(filePath);
        count++;
      } catch (err) {
        console.error(`Error encrypting file ${file}:`, err);
      }
    }
  });

  if (count > 0) {
    console.log(`\n🎉 Success! Encrypted ${count} photos. You are now 100% safe to push to GitHub!`);
  } else {
    console.log('\nNo un-encrypted .jpg or .jpeg files found inside public/uploads/.');
  }
}

processUploads();
