(() => {
  const fileInput = document.getElementById('fileInput');
  const passwordInput = document.getElementById('password');
  const fileInfo = document.getElementById('fileInfo');
  const actionBtn = document.getElementById('actionBtn');
  const statusBox = document.getElementById('status');
  const tabs = [...document.querySelectorAll('.tab')];
  let mode = 'encrypt';

  const setStatus = (message, kind='') => {
    statusBox.textContent = message;
    statusBox.className = `status ${kind}`;
  };
  const formatSize = bytes => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024*1024) return `${(bytes/1024).toFixed(1)} KB`;
    if (bytes < 1024*1024*1024) return `${(bytes/1024/1024).toFixed(2)} MB`;
    return `${(bytes/1024/1024/1024).toFixed(2)} GB`;
  };
  const refreshMode = () => {
    const encrypting = mode === 'encrypt';
    document.getElementById('toolTitle').textContent = encrypting ? 'Encrypt a file' : 'Decrypt a file';
    document.getElementById('toolDesc').textContent = encrypting ? 'Turn a regular file into a protected .enc file.' : 'Restore a VaultGuard .enc file using its original passphrase.';
    document.getElementById('uploadTitle').textContent = encrypting ? 'Choose a file to encrypt' : 'Choose a .enc file to decrypt';
    document.getElementById('uploadHint').textContent = encrypting ? 'Tap to browse files on your device' : 'Select a file previously encrypted with VaultGuard';
    actionBtn.innerHTML = `${encrypting ? 'Encrypt' : 'Decrypt'} & download <span>→</span>`;
    tabs.forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
    fileInput.value = '';
    fileInfo.textContent = 'No file selected';
    setStatus('');
  };
  tabs.forEach(tab => tab.addEventListener('click', () => { mode = tab.dataset.mode; refreshMode(); }));
  fileInput.addEventListener('change', () => {
    const f = fileInput.files[0];
    fileInfo.textContent = f ? `${f.name} • ${formatSize(f.size)}` : 'No file selected';
    setStatus('');
  });
  document.getElementById('togglePassword').addEventListener('click', e => {
    const show = passwordInput.type === 'password';
    passwordInput.type = show ? 'text' : 'password';
    e.currentTarget.textContent = show ? 'Hide' : 'Show';
  });

  const deriveKey = async (passphrase, salt) => {
    const enc = new TextEncoder();
    const material = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' },
      material, { name: 'AES-GCM', length: 256 }, false, ['encrypt','decrypt']
    );
  };
  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  const makeEncrypted = async file => {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passwordInput.value, salt);
    const data = await file.arrayBuffer();
    const cipher = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, data);
    const nameBytes = new TextEncoder().encode(file.name);
    if (nameBytes.length > 65535) throw new Error('Filename is too long.');
    const header = new Uint8Array(4 + 1 + 16 + 12 + 2 + nameBytes.length);
    header.set([86,71,48,49],0); // VG01 format marker
    header[4] = 1;
    header.set(salt,5); header.set(iv,21);
    new DataView(header.buffer).setUint16(33, nameBytes.length, false);
    header.set(nameBytes,35);
    const output = new Uint8Array(header.length + cipher.byteLength);
    output.set(header); output.set(new Uint8Array(cipher), header.length);
    downloadBlob(new Blob([output], {type:'application/octet-stream'}), `${file.name}.enc`);
  };
  const makeDecrypted = async file => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes.length < 35 || bytes[0]!==86 || bytes[1]!==71 || bytes[2]!==48 || bytes[3]!==49 || bytes[4]!==1) {
      throw new Error('This is not a valid VaultGuard encrypted file.');
    }
    const nameLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint16(33, false);
    const headerLength = 35 + nameLength;
    if (bytes.length <= headerLength) throw new Error('Encrypted file is incomplete.');
    const salt = bytes.slice(5,21), iv = bytes.slice(21,33);
    const originalName = new TextDecoder().decode(bytes.slice(35,headerLength)) || file.name.replace(/\\.enc$/i,'');
    const key = await deriveKey(passwordInput.value, salt);
    const plain = await crypto.subtle.decrypt({name:'AES-GCM', iv}, key, bytes.slice(headerLength));
    downloadBlob(new Blob([plain]), originalName);
  };

  actionBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    const pass = passwordInput.value;
    if (!file) return setStatus('Please choose a file first.', 'error');
    if (!pass || pass.length < 12) return setStatus('Please enter a passphrase of at least 12 characters.', 'error');
    if (!window.crypto?.subtle) return setStatus('Secure encryption requires HTTPS or localhost and a modern browser.', 'error');
    actionBtn.disabled = true;
    actionBtn.textContent = mode === 'encrypt' ? 'Encrypting…' : 'Decrypting…';
    setStatus('Processing locally in your browser…');
    try {
      if (mode === 'encrypt') await makeEncrypted(file);
      else await makeDecrypted(file);
      setStatus(mode === 'encrypt' ? 'Success! Your encrypted file has been downloaded.' : 'Success! Your decrypted file has been downloaded.', 'success');
    } catch (err) {
      if (err.name === 'OperationError') setStatus('Decryption failed. Check your passphrase or encrypted file.', 'error');
      else setStatus(err.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      actionBtn.disabled = false;
      actionBtn.innerHTML = `${mode === 'encrypt' ? 'Encrypt' : 'Decrypt'} & download <span>→</span>`;
    }
  });
})();