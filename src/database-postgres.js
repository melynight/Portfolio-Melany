const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Crear tabla si no existe
async function initDB() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS projects (
                id SERIAL PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                detailed_description TEXT,
                technologies TEXT NOT NULL,
                image_src TEXT,
                gallery TEXT,
                link TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
    } catch (err) {
        console.error('Error creating table:', err);
    }
}

async function getProyectos() {
    try {
        const result = await pool.query('SELECT * FROM projects ORDER BY id');
        return result.rows.map(p => ({
            id: p.id,
            titulo: p.title,
            descripcion: p.description,
            descripcionDetallada: p.detailed_description || '',
            tecnologias: JSON.parse(p.technologies),
            imagenSrc: p.image_src,
            galeria: p.gallery ? JSON.parse(p.gallery) : [],
            link: p.link || ''
        }));
    } catch (err) {
        throw err;
    }
}

async function saveProyectos(proyectos) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        for (const p of proyectos) {
            if (p.id) {
                await client.query(
                    'UPDATE projects SET title = $1, description = $2, detailed_description = $3, technologies = $4, image_src = $5, gallery = $6, link = $7, updated_at = CURRENT_TIMESTAMP WHERE id = $8',
                    [p.titulo, p.descripcion, p.descripcionDetallada || '', JSON.stringify(p.tecnologias), p.imagenSrc, JSON.stringify(p.galeria || []), p.link || '', p.id]
                );
            } else {
                await client.query(
                    'INSERT INTO projects (title, description, detailed_description, technologies, image_src, gallery, link) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                    [p.titulo, p.descripcion, p.descripcionDetallada || '', JSON.stringify(p.tecnologias), p.imagenSrc, JSON.stringify(p.galeria || []), p.link || '']
                );
            }
        }
        
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

async function deleteProyecto(id) {
    try {
        await pool.query('DELETE FROM projects WHERE id = $1', [id]);
    } catch (err) {
        throw err;
    }
}

initDB();

module.exports = { getProyectos, saveProyectos, deleteProyecto };