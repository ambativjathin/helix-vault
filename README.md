# HELIX//VAULT — DNA Digital Data Storage System

**Created & Owned by [ambativjathin](https://github.com/ambativjathin)**

HELIX//VAULT is a client-side, lossless binary-to-DNA digital data storage system built with React, Vite, Tailwind CSS, GSAP, Framer Motion, Web Workers, Web Crypto API, and IndexedDB.

## Core Capabilities

- **Universal File-to-DNA Encoding (`HXV1` Protocol):** Converts any binary file (JPEG, PNG, PDF, DOCX, ZIP, MP4, TXT, etc.) into synthetic nucleotide sequences (`A`, `T`, `C`, `G`) in a non-blocking Web Worker.
- **Lossless Gzip Pre-Compression:** Automatically compresses payloads via `CompressionStream('gzip')` before encoding to minimize base-pair counts and `.fasta` / `.dna` footprint.
- **2-Bit Packed `.DNA` Archive (`HX2B`):** Packs 4 bases into 1 byte (`Uint8Array`) so stored `.dna` files save actual disk space compared to 4× ASCII `.fasta` blueprints.
- **Homopolymer Avoidance Mode (`HPA-3T`):** Rotating base-3 encoding that eliminates consecutive identical bases.
- **AES-256-GCM + PBKDF2 Encryption:** Optional passphrase protection (`100,000` iterations, random salt & IV) for both encoding and decoding.
- **Mutation Lab & SHA-256 Verification:** Simulates point mutations and verifies cryptographic integrity against the original file's SHA-256 digest.
- **Physical Density Telemetry (`MolecularDensityCard`):** Compares `.FASTA` ASCII blueprint size, packed 2-bit `.DNA` archive size, and physical synthesized DNA mass (`215 PB/gram`).

---

## Terms, Conditions & Mandatory Attribution (Legal Notice)

**© 2026 ambativjathin. All Rights Reserved.**

By viewing, cloning, forking, modifying, deploying, or using any part of **HELIX//VAULT**, you legally agree to the following terms:

1. **Mandatory Credit / Attribution:**  
   Anyone who uses, forks, redistributes, or deploys this project (in whole or in part) **MUST** provide clear, prominent, and visible credit to **ambativjathin** (`https://github.com/ambativjathin/helix-vault`), including the notice:
   > *"Powered by HELIX//VAULT — Created by ambativjathin (https://github.com/ambativjathin/helix-vault)"*
2. **Prohibition of Uncredited Use & Plagiarism:**  
   Removing author attribution, claiming authorship, or republishing this codebase without explicit credit to **ambativjathin** is strictly prohibited.
3. **Commercial Use:**  
   Commercial redistribution or SaaS deployment requires prior written permission from **ambativjathin** (`ambativjathin@gmail.com`).
4. **Legal Enforcement:**  
   Failure to comply with these attribution and copyright terms constitutes a violation of intellectual property rights. **ambativjathin** reserves the right to issue DMCA takedown notices and pursue legal action against unauthorized or uncredited uses.
5. **Disclaimer:**  
   All encoding, compression, and AES-256 encryption run locally in the browser. The author is not responsible for lost encryption passphrases or data loss. This software is provided **"AS IS"** without warranty of any kind.
