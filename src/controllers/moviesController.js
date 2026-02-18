import * as model from '../models/moviesModel.js';

const valid_genres = [
    'Ação',
    'Drama',
    'Comédia',
    'Terror',
    'Romance',
    'Animação',
    'Ficção Científica',
    'Suspense',
];

export const getAll = async (req, res) => {
    try {
        const movie = await model.findAll(req.query);

        if (!movie || movie.length === 0) {
            return res.status(200).json({
                message: 'Nenhum registro encontrado.',
            });
        }
        res.json(movie);
    } catch (error) {
        console.error('Erro ao buscar:', error);
        res.status(500).json({ error: 'Erro ao buscar registros' });
    }
};

export const create = async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                error: 'Corpo da requisição vazio. Envie os dados do filme!',
            });
        }

        const { title, description, duration, genre, rating } = req.body;

        // Validação: título obrigatório e mínimo 3 caracteres
        if (!title) {
            return res.status(400).json({ error: 'O título é obrigatório!' });
        }
        if (title.trim().length < 3) {
            return res.status(400).json({
                error: 'O título deve ter no mínimo 3 caracteres!',
            });
        }

        // Validação: descrição obrigatória e mínimo 10 caracteres
        if (!description) {
            return res.status(400).json({ error: 'A descrição é obrigatória!' });
        }
        if (description.trim().length < 10) {
            return res.status(400).json({
                error: 'A descrição deve ter no mínimo 10 caracteres!',
            });
        }

        // Validação: duração
        if (!duration) {
            return res.status(400).json({ error: 'A duração é obrigatória!' });
        }
        const durationInt = parseInt(duration);
        if (isNaN(durationInt) || durationInt < 30) {
            return res.status(400).json({
                error: 'A duração deve ser um número inteiro positivo maior que 30!',
            });
        }
        if (durationInt > 300) {
            return res.status(400).json({
                error: 'Filmes com duração superior a 300 minutos não podem ser cadastrados!',
            });
        }

        // Validação: gênero
        if (!genre) {
            return res.status(400).json({ error: 'O gênero é obrigatório!' });
        }
        if (!valid_genres.includes(genre)) {
            return res.status(400).json({
                error: `O gênero deve ser um dos seguintes: ${valid_genres.join(', ')}!`,
            });
        }

        // Validação: rating
        if (rating !== undefined && rating !== null) {
            const ratingNum = parseFloat(rating);
            if (isNaN(ratingNum) || ratingNum < 0 || ratingNum > 10) {
                return res.status(400).json({
                    error: 'A nota (rating) deve estar entre 0 e 10!',
                });
            }
        }

        // Validação: título duplicado
        const movieExists = await model.findByExactTitle(title);
        if (movieExists) {
            return res.status(409).json({
                error: 'Já existe um filme com esse mesmo título cadastrado!',
            });
        }

        const data = await model.create({
            title: title.trim(),
            description: description.trim(),
            duration: durationInt,
            genre,
            rating: rating ? parseFloat(rating) : null,
            available: true,
        });

        res.status(201).json({
            message: 'Filme cadastrado com sucesso!',
            data,
        });
    } catch (error) {
        console.error('Erro ao criar:', error);
        res.status(500).json({ error: 'Erro interno no servidor ao salvar o filme.' });
    }
};

export const getById = async (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const data = await model.findById(id);
        if (!data) {
            return res.status(404).json({ error: 'Registro não encontrado.' });
        }
        res.json({ data });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        res.status(500).json({ error: 'Erro ao buscar registro' });
    }
};

export const getByGenre = async (req, res) => {
    try {
        const { genre } = req.params;

        if (!genre || !valid_genres.includes(genre)) {
            return res.status(400).json({
                error: `O gênero deve ser um dos seguintes: ${valid_genres.join(', ')}!`,
            });
        }

        const data = await model.findByGenre(genre);
        if (!data || data.length === 0) {
            return res.status(404).json({ error: 'Registro não encontrado.' });
        }

        res.json({ data });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        res.status(500).json({ error: 'Erro ao buscar registro' });
    }
};

export const getByTitle = async (req, res) => {
    try {
        const { title } = req.params;

        const data = await model.findByTitle(title);
        if (!data || data.length === 0) {
            return res.status(404).json({ error: 'Nenhum registro encontrado.' });
        }

        res.json({ data });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        res.status(500).json({ error: 'Erro ao buscar registro' });
    }
};

export const update = async (req, res) => {
    try {
        const { id } = req.params;

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                error: 'Corpo da requisição vazio. Envie os dados do filme!',
            });
        }

        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' });

        const exists = await model.findById(id);
        if (!exists) {
            return res.status(404).json({ error: 'Filme não encontrado para atualizar.' });
        }

        // Validação: filmes com available = false não podem ser atualizados
        if (!exists.available) {
            return res.status(403).json({
                error: 'Filmes com available = false não podem ser atualizados!',
            });
        }

        const { title, description, duration, genre, rating } = req.body;
        const updateData = {};

        // Validação: título
        if (title !== undefined) {
            if (title.trim().length < 3) {
                return res.status(400).json({
                    error: 'O título deve conter no mínimo 3 caracteres!',
                });
            }
            // Verifica duplicação com filmes diferentes usando a busca exata
            const otherMovie = await model.findByExactTitle(title);
            if (otherMovie && otherMovie.id !== parseInt(id)) {
                return res.status(409).json({
                    error: 'Já existe outro filme com esse título cadastrado!',
                });
            }
            updateData.title = title.trim();
        }

        // Validação: descrição
        if (description !== undefined) {
            if (description.trim().length < 10) {
                return res.status(400).json({
                    error: 'A descrição deve conter no mínimo 10 caracteres!',
                });
            }
            updateData.description = description.trim();
        }

        // Validação: duração
        if (duration !== undefined) {
            const durationInt = parseInt(duration);
            if (isNaN(durationInt) || durationInt <= 0) {
                return res.status(400).json({
                    error: 'A duração deve ser um número inteiro positivo!',
                });
            }
            if (durationInt > 300) {
                return res.status(400).json({
                    error: 'Filmes com duração superior a 300 minutos não podem ser cadastrados!',
                });
            }
            updateData.duration = durationInt;
        }

        // Validação: gênero
        if (genre !== undefined) {
            return res.status(403).json({
                error: 'O gênero do filme não pode ser alterado após a criação!',
            });
        }

        // Validação: rating
        if (rating !== undefined) {
            const ratingNum = parseFloat(rating);
            if (isNaN(ratingNum) || ratingNum < 0 || ratingNum > 10) {
                return res.status(400).json({
                    error: 'A nota (rating) deve estar entre 0 e 10!',
                });
            }
            updateData.rating = ratingNum;
        }

        const data = await model.update(id, updateData);
        res.json({
            message: `O filme "${data.title}" foi atualizado com sucesso!`,
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar:', error);
        res.status(500).json({ error: 'Erro ao atualizar filme' });
    }
};

export const remove = async (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' });

        const exists = await model.findById(id);
        if (!exists) {
            return res.status(404).json({ error: 'Filme não encontrado para deletar.' });
        }

        // Validação: filmes com rating ≥ 9 não podem ser deletados
        if (exists.rating !== null && exists.rating >= 9) {
            return res.status(403).json({
                error: 'Filmes com rating maior ou igual a 9 não podem ser deletados!',
            });
        }

        await model.remove(id);
        res.json({
            message: `O filme "${exists.title}" foi deletado com sucesso!`,
            deletado: exists,
        });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        res.status(500).json({ error: 'Erro ao deletar filme' });
    }
};