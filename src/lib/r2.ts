import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_ENDPOINT = process.env.R2_ENDPOINT;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL;

const s3Client = new S3Client({
    region: "auto",
    endpoint: R2_ENDPOINT,
    credentials: {
        accessKeyId: R2_ACCESS_KEY_ID || "",
        secretAccessKey: R2_SECRET_ACCESS_KEY || "",
    },
});

/**
 * 上传文件到 Cloudflare R2
 * @param file 文件的 Buffer 数据
 * @param key 文件在 R2 中的唯一标识路径 (例如: "documents/abc.pdf")
 * @param contentType 文件 MIME 类型
 */
export async function uploadToR2(file: Buffer, key: string, contentType: string) {
    if (!R2_BUCKET_NAME) throw new Error("R2_BUCKET_NAME is not configured");

    try {
        const command = new PutObjectCommand({
            Bucket: R2_BUCKET_NAME,
            Key: key,
            Body: file,
            ContentType: contentType,
        });

        await s3Client.send(command);

        // 返回可访问的 URL
        return `${R2_PUBLIC_URL}/${key}`;
    } catch (error) {
        console.error("R2 Upload Error:", error);
        throw new Error("文件上传失败");
    }
}

/**
 * 获取私有文件的预签名下载链接 (如果 Bucket 是私有的)
 */
export async function getDownloadUrl(key: string, expiresIn = 3600) {
    if (!R2_BUCKET_NAME) throw new Error("R2_BUCKET_NAME is not configured");

    try {
        const command = new GetObjectCommand({
            Bucket: R2_BUCKET_NAME,
            Key: key,
        });

        return await getSignedUrl(s3Client, command, { expiresIn });
    } catch (error) {
        console.error("R2 Signed URL Error:", error);
        throw new Error("生成下载链接失败");
    }
}
