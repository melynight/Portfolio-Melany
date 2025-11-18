// Script para ver el contenido de la base de datos
const { getProyectos } = require('./src/database');

async function verBD() {
    try {
        const proyectos = await getProyectos();
        
        console.log('\n📊 CONTENIDO DE LA BASE DE DATOS\n');
        console.log(`Total de proyectos: ${proyectos.length}\n`);
        
        if (proyectos.length === 0) {
            console.log('❌ No hay proyectos en la base de datos\n');
        } else {
            proyectos.forEach((proyecto, index) => {
                console.log(`\n--- Proyecto ${index + 1} ---`);
                console.log(`ID: ${proyecto.id}`);
                console.log(`Título: ${proyecto.titulo}`);
                console.log(`Descripción: ${proyecto.descripcion}`);
                console.log(`Descripción Detallada: ${proyecto.descripcionDetallada || 'Sin descripción detallada'}`);
                console.log(`Tecnologías: ${proyecto.tecnologias.join(', ')}`);
                console.log(`Imagen Principal: ${proyecto.imagenSrc || 'Sin imagen'}`);
                console.log(`Galería: ${proyecto.galeria.length} imágenes`);
                if (proyecto.galeria.length > 0) {
                    proyecto.galeria.forEach((img, i) => {
                        const preview = img.substring(0, 50) + '...';
                        console.log(`  - Imagen ${i + 1}: ${preview}`);
                    });
                }
                console.log(`Link: ${proyecto.link || 'Sin link'}`);
            });
        }
        
        console.log('\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

verBD();
