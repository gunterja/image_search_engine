import weaviate from "weaviate-ts-client";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const client = weaviate.client({
    scheme: "http",
    host: "localhost:8080",    
});

const schemaConfig = {
    'class': 'Meme',
    'vectorizer': 'img2vec-neural',
    'vectorIndexType': 'hnsw',
    'moduleConfig': {
        'img2vec-neural': {
            'imageFields': ['image']
        }
    },
    'properties': [
        {
            'name': 'image',
            'dataType': ['blob'],
            'description': 'Image of the meme'
        },
        {
            'name': 'text',
            'dataType': ['string'],
            'description': 'Text of the meme'
        }
    ]
};

// Check if class already exists before creating
const schema = await client.schema.getter().do();
const classExists = schema.classes?.some(c => c.class === 'Meme');

if (!classExists) {
    await client.schema
        .classCreator()
        .withClass(schemaConfig)
        .do();
    console.log('Created Meme class');
} else {
    console.log('Meme class already exists, skipping creation');
}


const imgFiles = readdirSync('./img');

for (const imgFile of imgFiles) {
    const img = readFileSync(`./img/${imgFile}`);
    const b64 = Buffer.from(img).toString('base64');
    await client.data.creator()
    .withClassName('Meme')
    .withProperties({
    image: b64,
    text: 'fire girl meme'
    })
    .do();
}

const test = Buffer.from( readFileSync('./test2.jpeg') ).toString('base64');

const resImage = await client.graphql.get()
    .withClassName('Meme')
    .withFields(['image'])
    .withNearImage({ image: test })
    .withLimit(1)
    .do();

// Write result to filesystem
const result = resImage.data.Get.Meme[0].image;
writeFileSync('./result.jpg', result, 'base64');