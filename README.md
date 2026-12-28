# VaultGuard — File Encryption & Decryption

A browser-based file encryption tool built with HTML, CSS, JavaScript and the Web Crypto API.

## Features
- Encrypt files using AES-256-GCM.
- Derive a 256-bit key from a password using PBKDF2-HMAC-SHA-256 (310,000 iterations).
- Generate a random 16-byte salt and 12-byte IV for each encryption.
- Decrypt VaultGuard `.enc` files and authenticate their integrity.
- Files and passwords are processed locally in the browser; this project has no upload or backend code.

## Run locally
Web Crypto API requires a secure context in supported browsers. Use HTTPS or localhost rather than opening the page from an arbitrary insecure origin.

1. Extract the project folder.
2. Open a terminal in the folder.
3. Run `python -m http.server 8000`
4. Open `http://localhost:8000` in your browser.

You can also deploy the three files to a static HTTPS host such as GitHub Pages.

## Encrypted file format
`[16-byte salt][12-byte IV][AES-GCM ciphertext and 128-bit authentication tag]`

The original filename is retained by appending `.enc`. The original file type is not stored as metadata; the filename is restored by removing the final `.enc` suffix.

## Important security notes
- Use a long, unique passphrase and keep a safe backup. There is no password recovery.
- If the password is forgotten, the encrypted file cannot be decrypted.
- AES-GCM detects an incorrect password or modified ciphertext.
- This is a learning/demo project. For high-value or regulated data, use a professionally reviewed encryption product and review the complete deployment and threat model.
- Browser memory use grows with file size because the current implementation reads the file into memory.

## Project files
- `index.html` — page structure
- `style.css` — responsive interface
- `script.js` — cryptographic operations and downloads
