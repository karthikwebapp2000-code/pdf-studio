Add a complete, production-ready end-to-end encryption and decryption system to my [website / React app / Vue app / plain HTML page].

Use ONLY the browser's built-in window.crypto.subtle Web Crypto API — zero external libraries, zero backend, 100% client-side.

Implement the Signal Protocol pattern:

1. KEY EXCHANGE
   - Generate an ECDH P-256 key pair for each user (exportable, so they can save and reload it)
   - Export the public key as Base64 (SPKI format) so users can share it
   - Import a recipient's Base64 public key before encrypting

2. ENCRYPTION (per message)
   - Generate a fresh ephemeral ECDH P-256 key pair (forward secrecy — never reuse)
   - Derive a shared secret: ECDH(ephemeral private, recipient public)
   - Run that secret through HKDF-SHA256 to get two independent 256-bit keys:
       • Key A → AES-256-GCM (for encryption)
       • Key B → HMAC-SHA256 (for authentication)
   - Encrypt the plaintext with AES-256-GCM using a random 12-byte IV
   - Sign (iv + ciphertext) with HMAC-SHA256 → authentication tag
   - Optional: if user provides a passphrase, wrap the whole envelope with
     PBKDF2 (310,000 iterations, SHA-256) → AES-256-GCM as a second layer
   - Output a JSON envelope:
     { v, epk, iv, ct, mac }   (or { v, salt, pw_iv, pw_ct } if password-wrapped)
       v   = version string "1"
       epk = ephemeral public key (Base64)
       iv  = AES-GCM IV (Base64)
       ct  = ciphertext (Base64)
       mac = HMAC-SHA256 tag (Base64)

3. DECRYPTION (per message)
   - If v === "1pw": unwrap password layer first with PBKDF2 → AES-256-GCM
   - Derive shared keys: ECDH(my private key, envelope.epk) → HKDF → AES key + HMAC key
   - VERIFY the HMAC tag over (iv + ct) BEFORE attempting decryption
     If HMAC fails → reject with tamper warning, do not decrypt
   - AES-256-GCM decrypt → plaintext

4. HMAC-SHA256 STANDALONE
   - Accept a message + secret key
   - Output the HMAC digest in both hex and Base64
   - Add a verify function: given message + secret + expected digest → true/false

5. SHA HASH
   - Support SHA-256, SHA-384, SHA-512
   - Output in hex and Base64

6. UI REQUIREMENTS
   - Key Management section:
       • Generate Keys button
       • Export keypair as .json file
       • Import keypair from .json file
       • Display my public key (truncated) with a Copy button
       • Paste recipient public key textarea
       • "Use my own key" self-test button
   - Encrypt panel:
       • Plaintext textarea
       • Optional passphrase field (with show/hide toggle)
       • Encrypt button → shows JSON envelope output
       • Copy payload button
       • Download as .enc file button
   - Decrypt panel:
       • Paste ciphertext textarea
       • Upload .enc file option
       • Optional passphrase field
       • Decrypt button → shows plaintext
       • HMAC verified badge (green ✓) or tamper warning (red ✗)
   - HMAC panel: message + secret → digest (hex + Base64) + verify input
   - SHA Hash panel: input → SHA-256 / SHA-384 / SHA-512 toggle

7. SECURITY RULES (never break these)
   - Never send any key, plaintext, or ciphertext to a server
   - Never log keys to console
   - Verify HMAC before every decrypt — no exceptions
   - Use crypto.getRandomValues() for all IVs and salts — never Math.random()
   - Minimum PBKDF2 iterations: 310,000
   - Private key: extractable=true only for export (so users can save it)
   - Ephemeral key pair: generated fresh for every single encryption call

Tech stack for my project: [INSERT YOUR STACK — e.g. React + Tailwind, plain HTML/CSS/JS, Vue 3, Next.js, etc.]

Output: complete, copy-pasteable code with zero placeholders. Every function fully implemented.
