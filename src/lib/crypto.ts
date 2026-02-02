import CryptoJS from "crypto-js";

const SECRET_KEY = process.env.ENCRYPTION_KEY || "default-dev-key-32-chars-long!!";

/**
 * 加密敏感数据
 */
export function encrypt(data: string): string {
    return CryptoJS.AES.encrypt(data, SECRET_KEY).toString();
}

/**
 * 解密敏感数据
 */
export function decrypt(ciphertext: string): string {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
}

/**
 * 加密对象数据
 */
export function encryptObject(obj: object): string {
    return encrypt(JSON.stringify(obj));
}

/**
 * 解密对象数据
 */
export function decryptObject<T = object>(ciphertext: string): T | null {
    try {
        const decrypted = decrypt(ciphertext);
        return JSON.parse(decrypted) as T;
    } catch {
        return null;
    }
}

/**
 * 生成随机验证码
 */
export function generateVerificationCode(length: number = 6): string {
    return Math.random()
        .toString()
        .slice(2, 2 + length);
}

/**
 * 哈希密码（如需要）
 */
export function hashPassword(password: string): string {
    return CryptoJS.SHA256(password + SECRET_KEY).toString();
}
