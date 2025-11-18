const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, '../portfolio.db'));

// Crear tabla si no existe
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            detailed_description TEXT,
            technologies TEXT NOT NULL,
            image_src TEXT,
            gallery TEXT,
            link TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
});

// Obtener todos los proyectos
function getProyectos() {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM projects ORDER BY id', [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                const proyectos = rows.map(p => ({
                    id: p.id,
                    titulo: p.title,
                    descripcion: p.description,
                    descripcionDetallada: p.detailed_description || '',
                    tecnologias: JSON.parse(p.technologies),
                    imagenSrc: p.image_src,
                    galeria: p.gallery ? JSON.parse(p.gallery) : [],
                    link: p.link || ''
                }));
                resolve(proyectos);
            }
        });
    });
}

// Guardar proyectos (actualiza o inserta)
function saveProyectos(proyectos) {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            db.run('BEGIN TRANSACTION');
            
            const updateStmt = db.prepare('UPDATE projects SET title = ?, description = ?, detailed_description = ?, technologies = ?, image_src = ?, gallery = ?, link = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
            const insertStmt = db.prepare('INSERT INTO projects (title, description, detailed_description, technologies, image_src, gallery, link) VALUES (?, ?, ?, ?, ?, ?, ?)');
            
            proyectos.forEach(p => {
                if (p.id) {
                    // Actualizar existente
                    updateStmt.run(
                        p.titulo,
                        p.descripcion,
                        p.descripcionDetallada || '',
                        JSON.stringify(p.tecnologias),
                        p.imagenSrc,
                        JSON.stringify(p.galeria || []),
                        p.link || '',
                        p.id
                    );
                } else {
                    // Insertar nuevo
                    insertStmt.run(
                        p.titulo,
                        p.descripcion,
                        p.descripcionDetallada || '',
                        JSON.stringify(p.tecnologias),
                        p.imagenSrc,
                        JSON.stringify(p.galeria || []),
                        p.link || ''
                    );
                }
            });
            
            updateStmt.finalize();
            insertStmt.finalize();
            db.run('COMMIT', (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    });
}

// Eliminar proyecto
function deleteProyecto(id) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM projects WHERE id = ?', [id], (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

module.exports = { getProyectos, saveProyectos, deleteProyecto };
