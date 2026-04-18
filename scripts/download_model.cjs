const https = require('https');
const fs = require('fs');
const path = require('path');

const baseUrl = 'https://storage.googleapis.com/tfjs-models/savedmodel/ssd_mobilenet_v2/';
const files = ['model.json'];
for (let i = 1; i <= 17; i++) {
    files.push(`group1-shard${i}of17`);
}

const destDir = path.join(__dirname, '..', 'public', 'models', 'coco-ssd');
if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
}

async function downloadFile(filename) {
    return new Promise((resolve, reject) => {
        const url = baseUrl + filename;
        const dest = path.join(destDir, filename);
        if (fs.existsSync(dest)) {
            console.log(`${filename} already exists. Skipping.`);
            return resolve();
        }
        console.log(`Downloading ${filename}...`);
        
        const file = fs.createWriteStream(dest);
        https.get(url, (response) => {
            if (response.statusCode >= 400) {
                return reject(new Error(`Status ${response.statusCode} for ${url}`));
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close(resolve);
            });
        }).on('error', (err) => {
            fs.unlink(dest, () => reject(err));
        });
    });
}

(async () => {
    try {
        for (const file of files) {
            await downloadFile(file);
        }
        console.log('All model files downloaded successfully.');
    } catch (e) {
        console.error('Download error:', e);
        process.exit(1);
    }
})();
