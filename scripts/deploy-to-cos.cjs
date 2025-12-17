const fs = require('fs');
const path = require('path');
const COS = require('cos-nodejs-sdk-v5');

const DIST_DIR = path.resolve(process.cwd(), 'dist');

const secretId = process.env.TENCENT_SECRET_ID;
const secretKey = process.env.TENCENT_SECRET_KEY;
const region = process.env.TENCENT_REGION || 'ap-guangzhou';
const bucket = process.env.TENCENT_BUCKET; // 应当包含 -APPID，例如 mybucket-1234567890
const prefix = process.env.TENCENT_PREFIX || '';

if (!secretId || !secretKey || !bucket) {
  console.error('Missing required env vars. Please set TENCENT_SECRET_ID, TENCENT_SECRET_KEY and TENCENT_BUCKET');
  process.exit(1);
}

const cos = new COS({
  SecretId: secretId,
  SecretKey: secretKey,
});

const getContentType = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case '.html': return 'text/html; charset=utf-8';
    case '.js': return 'application/javascript; charset=utf-8';
    case '.css': return 'text/css; charset=utf-8';
    case '.json': return 'application/json; charset=utf-8';
    case '.svg': return 'image/svg+xml';
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.webp': return 'image/webp';
    case '.ico': return 'image/x-icon';
    default: return 'application/octet-stream';
  }
};

const walkDir = (dir) => {
  const files = [];
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      files.push(...walkDir(full));
    } else if (item.isFile()) {
      files.push(full);
    }
  }
  return files;
};

const uploadFile = (localPath, targetKey) => {
  const body = fs.readFileSync(localPath);
  const ContentType = getContentType(localPath);
  return new Promise((resolve, reject) => {
    cos.putObject({
      Bucket: bucket,
      Region: region,
      Key: targetKey,
      Body: body,
      ContentType,
    }, function(err, data) {
      if (err) return reject(err);
      resolve(data);
    });
  });
};

(async () => {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('dist/ not found. Run build first.');
    process.exit(1);
  }

  const files = walkDir(DIST_DIR);
  console.log(`Found ${files.length} files to upload.`);

  for (const file of files) {
    const relative = path.relative(DIST_DIR, file).replace(/\\/g, '/');
    const key = prefix ? `${prefix.replace(/(^\/+|\/+$/g, '')}/${relative}` : relative;
    process.stdout.write(`Uploading ${relative} -> ${key} ... `);
    try {
      await uploadFile(file, key);
      console.log('OK');
    } catch (e) {
      console.error('FAILED', e);
      process.exit(1);
    }
  }

  console.log('All files uploaded successfully.');
})();
