import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

export interface UploadMediaResult {
  secureUrl: string;
  resourceType: string;
  format: string;
  originalFilename: string;
}

export async function uploadMediaBuffer(
  buffer: Buffer,
  originalFilename: string,
  mimeType: string
): Promise<UploadMediaResult> {
  const hasCloudinaryConfig = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

  if (!hasCloudinaryConfig) {
    const base64 = buffer.toString("base64");
    const ext = originalFilename.split(".").pop() ?? "bin";
    return {
      secureUrl: `data:${mimeType};base64,${base64}`,
      resourceType: mimeType.startsWith("audio") ? "video" : "image",
      format: ext,
      originalFilename,
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "auto",
        folder: "inferathon-quotes",
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve({
          secureUrl: result.secure_url,
          resourceType: result.resource_type,
          format: result.format,
          originalFilename,
        });
      }
    );

    stream.end(buffer);
  });
}
