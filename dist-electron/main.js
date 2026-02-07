import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ใช้ import.meta.url สร้าง __filename / __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 👇 ทำ win เป็นตัวแปรระดับบน (global ในไฟล์นี้)
let win = null;

function createWindow() {
  console.log('🚀 Electron is ready, creating window...');

  win = new BrowserWindow({
    width: 360,
    height: 520,
    resizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  win
    .loadURL('http://localhost:5173')
    .then(() => {
      win.show();
      win.focus();
    })
    .catch((err) => {
      console.error('❌ Failed to load URL:', err);
    });

  // ✅ ตอนนี้ใช้ win ตรงนี้ได้ เพราะอยู่ scope เดียวกัน
  win.on('closed', () => {
    win = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  // macOS: ถ้าไม่มี window แล้ว แต่ app ถูกคลิกที่ dock → สร้างใหม่
  if (win === null) createWindow();
});
