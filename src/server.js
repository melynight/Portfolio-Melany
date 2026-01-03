const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
// Usar PostgreSQL en producción, SQLite en desarrollo
const dbModule = process.env.DATABASE_URL ? './database-postgres' : './database';
const { getProyectos, saveProyectos, deleteProyecto } = require(dbModule);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../public')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Ruta para guardar datos
app.post('/api/save', async (req, res) => {
    try {
        const { proyectos } = req.body;
        
        // Guardar imágenes y actualizar rutas
        const proyectosActualizados = await Promise.all(proyectos.map(async (proyecto, index) => {
            if (proyecto.imagenSrc && proyecto.imagenSrc.startsWith('data:image')) {
                // Extraer datos de la imagen base64
                const matches = proyecto.imagenSrc.match(/^data:image\/(\w+);base64,(.+)$/);
                if (matches) {
                    const ext = matches[1];
                    const data = matches[2];
                    const filename = `proyecto-${index}-${Date.now()}.${ext}`;
                    const filepath = path.join(__dirname, '../uploads', filename);
                    
                    // Crear carpeta uploads si no existe
                    await fs.mkdir(path.join(__dirname, '../uploads'), { recursive: true });
                    
                    // Guardar imagen
                    await fs.writeFile(filepath, data, 'base64');
                    
                    // Actualizar ruta
                    proyecto.imagenSrc = `uploads/${filename}`;
                }
            }
            return proyecto;
        }));
        
        // Guardar en base de datos
        await saveProyectos(proyectosActualizados);
        
        res.json({ success: true, message: 'Datos guardados correctamente' });
    } catch (error) {
        console.error('Error al guardar:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Ruta para cargar datos
app.get('/api/load', async (req, res) => {
    try {
        const proyectos = await getProyectos();
        res.json({ proyectos });
    } catch (error) {
        console.error('Error al cargar:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Ruta para eliminar proyecto
app.delete('/api/proyecto/:id', async (req, res) => {
    try {
        await deleteProyecto(req.params.id);
        res.json({ success: true, message: 'Proyecto eliminado' });
    } catch (error) {
        console.error('Error al eliminar:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Ruta para ver datos de la BD (debug)
app.get('/api/debug', async (req, res) => {
    try {
        const proyectos = await getProyectos();
        res.json({
            total: proyectos.length,
            proyectos: proyectos
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
