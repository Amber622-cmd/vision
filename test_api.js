
const { ImageAnnotatorClient } = require('@google-cloud/vision');
const fs = require('fs');

async function test() {
    try {
        console.log('Using credentials:', process.env.GOOGLE_APPLICATION_CREDENTIALS);
        const client = new ImageAnnotatorClient();
        console.log('Client initialized. sending request...');

        // Use the test image created
        const content = fs.readFileSync('test_image.png');

        const [result] = await client.faceDetection({
            image: { content: content },
            maxResults: 1
        });

        console.log('API Call Success!');
        console.log('Faces detected:', result.faceAnnotations?.length || 0);
    } catch (error) {
        console.error('API Call Failed:', error.message);
        if (error.code) console.error('Error Code:', error.code);
        if (error.details) console.error('Error Details:', error.details);
    }
}

test();
