import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    
    if (!fs.existsSync(uploadsDir)) {
      return NextResponse.json({ files: [] });
    }

    const files = fs.readdirSync(uploadsDir);
    const loadedMemories = [];

    // Filter and map all files inside the uploads directory
    files.forEach((file) => {
      const ext = path.extname(file).toLowerCase();
      const name = path.basename(file, ext);

      // Support encrypted .enc files as well as standard jpg/jpeg/png images!
      if (['.enc', '.jpg', '.jpeg', '.png'].includes(ext)) {
        loadedMemories.push({
          id: `m_${name}`,
          filename: file,
          name: name,
          ext: ext
        });
      }
    });

    // Sort files numerically so memory1, memory2, memory3 etc. appear in order
    loadedMemories.sort((a, b) => {
      const numA = parseInt(a.name.replace(/\D/g, '')) || 0;
      const numB = parseInt(b.name.replace(/\D/g, '')) || 0;
      return numA - numB;
    });

    return NextResponse.json({ files: loadedMemories });
  } catch (err) {
    console.error("Error scanning uploads folder:", err);
    return NextResponse.json({ files: [] });
  }
}
