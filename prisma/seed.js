import 'dotenv/config';
import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Iniciando seed...');

    await prisma.movie.createMany({
        data: [
            {
                title: 'Coraline',
                description:
                    'Uma menina descobre um mundo paralelo e enfrenta uma ameaça misteriosa',
                duration: 100,
                genre: 'Animação',
                rating: 7.7,
            },
            {
                title: 'ParaNorman',
                description:
                    'Um garoto pode falar com os mortos e deve salvar sua cidade de uma maldição zumbi',
                duration: 92,
                genre: 'Animação',
                rating: 7.0,
            },
            {
                title: 'Ballerina',
                description:
                    'Uma jovem ballerina se vê em um mundo de fantasia onde sua vida real é uma ilusão',
                duration: 105,
                genre: ' Animação',
                rating: 6.8,
            },
            {
                title: 'Bastardos Inglórios',
                description:
                    'Uma história de resistência e vingança durante a Segunda Guerra Mundial',
                duration: 140,
                genre: 'Drama',
                rating: 8.3,
            },
            {
                title: 'Sinners',
                description:
                    'Uma história de redenção e redenção em um mundo de pecado e corrupção',
                duration: 120,
                genre: 'Drama',
                rating: 7.9,
            },
            {
                title: 'A morte lhe cai bem',
                description: 'Um homem se vê em uma situação extremamente perigosa e deve lidar com as consequências de suas ações',
                duration: 110,
                genre: 'Comédia',
                rating: 7.5,
            },
            {
                title: 'homens de preto',
                description:
                    'Uma equipe de agentes especiais combate ameaças sobrenaturais',
                duration: 120,
                genre: 'Ação',
                rating: 7.3,
            },
            {
                title: 'la la land',
                description:
                    'Um músico e uma atriz lutam para manter seu relacionamento enquanto perseguem seus sonhos em Los Angeles',
                duration: 128,
                genre: 'Romance /Drama ',
                rating: 8.0,
            },
            {
                title: 'O Iluminado',
                description: 'Um escritor e sua família se mudam para um hotel isolado, onde forças sobrenaturais começam a afetar a mente do escritor',
                duration: 146,
                genre: 'Terror /Thriller',
                rating: 8.4,
            },
            {
                title: 'twisters',
                description: 'Uma equipe de meteorologistas enfrenta tempestades devastadoras em um mundo em mudança climática',
                duration: 105,
                genre: 'Drama /Ação',
                rating: 6.5,
            },
        ],
    });

    console.log('✅ Seed concluído!');
}

main()
    .catch((e) => {
        console.error('❌ Erro no seed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });