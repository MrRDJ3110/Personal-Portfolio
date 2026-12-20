// =========================================
// SHARED ADMIN AUTHENTICATION HELPER
// =========================================
// Note: This runs strictly in the browser (static site, no backend).
// It keeps casual visitors out of the admin UI, not true server-side security.

(function(global) {
    const PASSWORD_HASH_KEY = 'portfolioAdminPasswordHash';
    const SESSION_UNLOCKED_KEY = 'portfolioAdminUnlocked';

    // Default password SHA-256 hash
    const DEFAULT_PASSWORD_HASH = 'cb2d963ddc8666be557c74c752fe7f11713b2b3354e4510cdf804b24a01a3276';

    // Compact pure-JS SHA-256 so hashing works reliably over file:// as well as https://
    function sha256(message) {
        function rightRotate(value, amount) {
            return (value >>> amount) | (value << (32 - amount));
        }

        const mathPow = Math.pow;
        const maxWord = mathPow(2, 32);
        const bytes = [];

        // UTF-8 encode
        for (let i = 0; i < message.length; i++) {
            let code = message.charCodeAt(i);
            if (code >= 0xd800 && code <= 0xdbff && i + 1 < message.length) {
                const next = message.charCodeAt(i + 1);
                if (next >= 0xdc00 && next <= 0xdfff) {
                    code = ((code - 0xd800) << 10) + (next - 0xdc00) + 0x10000;
                    i++;
                }
            }
            if (code < 0x80) {
                bytes.push(code);
            } else if (code < 0x800) {
                bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
            } else if (code < 0x10000) {
                bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
            } else {
                bytes.push(
                    0xf0 | (code >> 18),
                    0x80 | ((code >> 12) & 0x3f),
                    0x80 | ((code >> 6) & 0x3f),
                    0x80 | (code & 0x3f)
                );
            }
        }

        const asciiBitLength = bytes.length * 8;
        const words = [];
        for (let i = 0; i < bytes.length; i++) {
            words[i >> 2] = (words[i >> 2] || 0) | (bytes[i] << ((3 - (i % 4)) * 8));
        }
        words[bytes.length >> 2] = (words[bytes.length >> 2] || 0) | (0x80 << ((3 - (bytes.length % 4)) * 8));

        const totalWords = ((((bytes.length + 8) >> 6) + 1) << 4);
        while (words.length < totalWords) {
            words.push(0);
        }
        words[totalWords - 2] = Math.floor(asciiBitLength / maxWord);
        words[totalWords - 1] = asciiBitLength | 0;

        const hash = [];
        const k = [];
        let primeCounter = 0;
        const isComposite = {};
        for (let candidate = 2; primeCounter < 64; candidate++) {
            if (!isComposite[candidate]) {
                for (let i = 0; i < 313; i += candidate) {
                    isComposite[i] = candidate;
                }
                if (primeCounter < 8) {
                    hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
                }
                k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
            }
        }

        const w = new Array(64);
        for (let j = 0; j < words.length; j += 16) {
            let a = hash[0];
            let b = hash[1];
            let c = hash[2];
            let d = hash[3];
            let e = hash[4];
            let f = hash[5];
            let g = hash[6];
            let h = hash[7];

            for (let i = 0; i < 64; i++) {
                if (i < 16) {
                    w[i] = words[j + i] | 0;
                } else {
                    const s0 = rightRotate(w[i - 15], 7) ^ rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
                    const s1 = rightRotate(w[i - 2], 17) ^ rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
                    w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
                }
                const S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
                const ch = (e & f) ^ (~e & g);
                const temp1 = (h + S1 + ch + k[i] + w[i]) | 0;
                const S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
                const maj = (a & b) ^ (a & c) ^ (b & c);
                const temp2 = (S0 + maj) | 0;

                h = g;
                g = f;
                f = e;
                e = (d + temp1) | 0;
                d = c;
                c = b;
                b = a;
                a = (temp1 + temp2) | 0;
            }

            hash[0] = (hash[0] + a) | 0;
            hash[1] = (hash[1] + b) | 0;
            hash[2] = (hash[2] + c) | 0;
            hash[3] = (hash[3] + d) | 0;
            hash[4] = (hash[4] + e) | 0;
            hash[5] = (hash[5] + f) | 0;
            hash[6] = (hash[6] + g) | 0;
            hash[7] = (hash[7] + h) | 0;
        }

        let result = '';
        for (let i = 0; i < 8; i++) {
            for (let j = 3; j >= 0; j--) {
                const byte = (hash[i] >> (j * 8)) & 255;
                result += (byte < 16 ? '0' : '') + byte.toString(16);
            }
        }
        return result;
    }

    function getStoredHash() {
        try {
            return localStorage.getItem(PASSWORD_HASH_KEY) || DEFAULT_PASSWORD_HASH;
        } catch (err) {
            return DEFAULT_PASSWORD_HASH;
        }
    }

    function verify(password) {
        if (typeof password !== 'string' || password.length === 0) {
            return false;
        }
        return sha256(password) === getStoredHash();
    }

    function setPassword(newPassword) {
        if (typeof newPassword !== 'string' || newPassword.length < 4) {
            return false;
        }
        try {
            localStorage.setItem(PASSWORD_HASH_KEY, sha256(newPassword));
            return true;
        } catch (err) {
            return false;
        }
    }

    function resetPassword() {
        try {
            localStorage.removeItem(PASSWORD_HASH_KEY);
        } catch (err) {
            // Ignore storage errors
        }
    }

    function isUnlocked() {
        try {
            return sessionStorage.getItem(SESSION_UNLOCKED_KEY) === 'true';
        } catch (err) {
            return false;
        }
    }

    function setUnlocked(unlocked) {
        try {
            if (unlocked) {
                sessionStorage.setItem(SESSION_UNLOCKED_KEY, 'true');
            } else {
                sessionStorage.removeItem(SESSION_UNLOCKED_KEY);
            }
        } catch (err) {
            // Ignore storage errors
        }
    }

    global.AdminAuth = {
        hashPassword: sha256,
        verify: verify,
        setPassword: setPassword,
        resetPassword: resetPassword,
        isUnlocked: isUnlocked,
        setUnlocked: setUnlocked
    };
})(window);
