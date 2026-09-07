const fs = require('fs');
const path = require('path');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

class UploadService {
  async saveFile(file, type = 'profile') {
    const hasCloudinaryConfig = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    );

    if (hasCloudinaryConfig && file?.buffer) {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'insuplus',
            resource_type: 'image',
            public_id: `${type}-${Date.now()}-${Math.round(Math.random() * 1e6)}`
          },
          (error, result) => {
            if (error) {
              reject(error);
              return;
            }

            resolve({
              filename: result.public_id,
              url: result.secure_url,
              type
            });
          }
        );

        stream.end(file.buffer);
      });
    }

    const uploadDir = path.resolve(__dirname, '../../../public/uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const extension = path.extname(file.originalname || '').toLowerCase();
    const fileName = `${type}-${Date.now()}-${Math.round(Math.random() * 1e6)}${extension}`;
    const fullPath = path.join(uploadDir, fileName);

    await fs.promises.writeFile(fullPath, file.buffer || Buffer.from(''));

    return {
      filename: fileName,
      url: `/uploads/${fileName}`,
      type
    };
  }
}

module.exports = UploadService;
