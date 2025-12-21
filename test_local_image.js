
const { ImageAnnotatorClient } = require('@google-cloud/vision');
const fs = require('fs');
const path = require('path');

async function test() {
    try {
        console.log('Using credentials:', process.env.GOOGLE_APPLICATION_CREDENTIALS);
        const client = new ImageAnnotatorClient();

        const filePath = path.join(__dirname, 'data', '002.jpeg');
        console.log('Testing file:', filePath);

        if (!fs.existsSync(filePath)) {
            throw new Error('File not found!');
        }

        const content = fs.readFileSync(filePath);
        console.log('File read size:', content.length);

        console.log('Sending request to Vision API...');
        const [result] = await client.faceDetection({
            image: { content: content },
            maxResults: 5
        });

        const faces = result.faceAnnotations || [];
        console.log('Faces detected:', faces.length);

        if (faces.length > 0) {
            console.log('First face emotions:');
            console.log('Joy:', faces[0].joyLikelihood);
            console.log('Sorrow:', faces[0].sorrowLikelihood);
            console.log('Anger:', faces[0].angerLikelihood);
            console.log('Surprise:', faces[0].surpriseLikelihood);
        } else {
            console.log('Full result:', JSON.stringify(result, null, 2));
        }

    } catch (error) {
        console.error('API Call Failed:', error);
    }
}

test();
