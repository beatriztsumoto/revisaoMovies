import prisma from '../utils/prismaClient.js';

export const create = async (data) => {
    return await prisma.movie.create({ data });
};

export const findAll = async (filters = {}) => {
    const { title, genre, rating, available, minRating, maxDuration } = filters;
    const where = {};

    if (title) where.title = { contains: title, mode: 'insensitive' };
    if (genre) where.genre = { contains: genre, mode: 'insensitive' };
    if (rating !== undefined) where.rating = parseFloat(rating);
    if (available !== undefined) where.available = available === 'true';
    if (minRating !== undefined) where.rating = { gte: parseFloat(minRating) };
    if (maxDuration !== undefined) where.duration = { lte: parseInt(maxDuration) };

    return await prisma.movie.findMany({
        where,
        orderBy: { id: 'asc' },
    });
};

export const findById = async (id) => {
    return await prisma.movie.findUnique({
        where: { id: parseInt(id) },
    });
};

export const findByTitle = async (title) => {
    return await prisma.movie.findMany({
        where: { title: { contains: title, mode: 'insensitive' } },
        orderBy: { createdAt: 'desc' },
    });
};

export const findByExactTitle = async (title) => {
    return await prisma.movie.findFirst({
        where: { title: { equals: title, mode: 'insensitive' } },
    });
};

export const findByGenre = (genre) => {
    return prisma.movie.findMany({ where: { genre } });
};

export const update = async (id, data) => {
    return await prisma.movie.update({
        where: { id: parseInt(id) },
        data,
    });
};

export const remove = async (id) => {
    return await prisma.movie.delete({
        where: { id: parseInt(id) },
    });
};