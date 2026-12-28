# VaultGuard — File Encryption & Decryption

A responsive browser-based file encryption project.

## Features
- Encrypt and decrypt files in the browser
- AES-256-GCM authenticated encryption
- PBKDF2-HMAC-SHA-256 key derivation (310,000 iterations)
- Random 16-byte salt and 12-byte IV for each encryption
- Original filename stored in the encrypted file header
- No account, backend, database, or file upload

## Run locally
Open `index.html` in a modern browser. For Web Crypto support, use HTTPS or localhost. GitHub Pages automatically serves the site over HTTPS.

## Publish with GitHub Pages
1. Upload `index.html`, `style.css`, and `script.js` to the root of your public repository.
2. Open repository **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch `main` and folder `/ (root)`, then Save.
5. Wait for the published URL shown in the Pages section.

## Security notes
- Keep the passphrase safe; it cannot be recovered.
- A forgotten passphrase means the encrypted file cannot be decrypted.
- Files are processed locally and are not uploaded by this application.
- Very large files may use substantial memory because this simple implementation reads the file into browser memory.
- This is an educational project; have the implementation independently reviewed before relying on it for highly sensitive data.
