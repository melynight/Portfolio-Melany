let currentProjectId = null;
let currentProjectData = null;

// Abrir modal de detalle
function openProjectDetail(projectId) {
    currentProjectId = projectId;
    
    fetch(`${ADMIN_CONFIG.apiUrl}/load`)
        .then(res => res.json())
        .then(data => {
            const proyecto = data.proyectos.find(p => p.id == projectId);
            if (proyecto) {
                // Asegurar que la galería tenga al menos la imagen principal
                if (!proyecto.galeria) proyecto.galeria = [];
                
                // Si la galería está vacía pero hay imagenSrc, agregarla
                if (proyecto.galeria.length === 0 && proyecto.imagenSrc) {
                    proyecto.galeria = [proyecto.imagenSrc];
                }
                
                // Si la primera imagen de la galería no coincide con imagenSrc, actualizar
                if (proyecto.galeria.length > 0 && proyecto.imagenSrc && proyecto.galeria[0] !== proyecto.imagenSrc) {
                    // Verificar si imagenSrc ya está en la galería
                    const index = proyecto.galeria.indexOf(proyecto.imagenSrc);
                    if (index === -1) {
                        // No está, agregar al inicio
                        proyecto.galeria.unshift(proyecto.imagenSrc);
                    } else if (index > 0) {
                        // Está pero no es la primera, moverla al inicio
                        proyecto.galeria.splice(index, 1);
                        proyecto.galeria.unshift(proyecto.imagenSrc);
                    }
                }
                
                currentProjectData = proyecto;
                renderProjectDetail(proyecto);
                const modal = new bootstrap.Modal(document.getElementById('projectDetailModal'));
                modal.show();
            }
        });
}

// Renderizar detalle del proyecto
function renderProjectDetail(proyecto) {
    document.getElementById('projectDetailTitle').textContent = proyecto.titulo;
    document.getElementById('projectDetailDescription').textContent = proyecto.descripcionDetallada || proyecto.descripcion;
    
    const link = document.getElementById('projectDetailLink');
    if (proyecto.link) {
        link.href = proyecto.link;
        link.classList.remove('d-none');
    } else {
        link.classList.add('d-none');
    }
    
    // Renderizar carrusel
    const carouselInner = document.getElementById('carouselInner');
    carouselInner.innerHTML = '';
    
    // Si no hay galería, inicializarla con la imagen principal
    if (!proyecto.galeria || proyecto.galeria.length === 0) {
        proyecto.galeria = proyecto.imagenSrc ? [proyecto.imagenSrc] : [];
        currentProjectData.galeria = proyecto.galeria;
        updateProjectDataset();
    }
    
    const imagenes = proyecto.galeria;
    
    imagenes.forEach((img, index) => {
        const item = document.createElement('div');
        item.className = `carousel-item ${index === 0 ? 'active' : ''}`;
        item.innerHTML = `<img src="${img}" class="d-block w-100" alt="Imagen ${index + 1}" style="max-height: 400px; object-fit: contain;">`;
        
        if (isEditMode) {
            item.style.cursor = 'pointer';
            item.onclick = () => changeCarouselImage(index);
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-danger btn-sm carousel-delete-btn';
            deleteBtn.innerHTML = '<i class="bi bi-trash-fill"></i>';
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                deleteCarouselImage(index);
            };
            item.appendChild(deleteBtn);
        }
        
        carouselInner.appendChild(item);
    });
    
    // Modo edición
    if (isEditMode) {
        document.getElementById('addImageBtnContainer').classList.remove('d-none');
        document.getElementById('projectDetailDescription').contentEditable = true;
        document.getElementById('projectDetailDescription').classList.add('edit-mode');
        document.getElementById('projectDetailLink').contentEditable = true;
        document.getElementById('projectDetailLink').classList.add('edit-mode');
    } else {
        document.getElementById('addImageBtnContainer').classList.add('d-none');
        document.getElementById('projectDetailDescription').contentEditable = false;
        document.getElementById('projectDetailDescription').classList.remove('edit-mode');
        document.getElementById('projectDetailLink').contentEditable = false;
        document.getElementById('projectDetailLink').classList.remove('edit-mode');
    }
}

// Cambiar imagen del carrusel
function changeCarouselImage(index) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (!currentProjectData.galeria) currentProjectData.galeria = [];
                currentProjectData.galeria[index] = event.target.result;
                updateProjectDataset();
                renderProjectDetail(currentProjectData);
            };
            reader.readAsDataURL(file);
        }
    };
    
    input.click();
}

// Eliminar imagen del carrusel
function deleteCarouselImage(index) {
    if (confirm('¿Eliminar esta imagen?')) {
        currentProjectData.galeria.splice(index, 1);
        updateProjectDataset();
        renderProjectDetail(currentProjectData);
    }
}

// Agregar imagen al carrusel
document.getElementById('addImageBtn').addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (!currentProjectData.galeria) currentProjectData.galeria = [];
                currentProjectData.galeria.push(event.target.result);
                updateProjectDataset();
                renderProjectDetail(currentProjectData);
            };
            reader.readAsDataURL(file);
        }
    };
    
    input.click();
});

// Actualizar dataset del proyecto
function updateProjectDataset() {
    if (currentProjectId && currentProjectData) {
        const proyectoCard = document.querySelector(`.proyecto-card[data-id="${currentProjectId}"]`);
        if (proyectoCard) {
            proyectoCard.dataset.galeria = JSON.stringify(currentProjectData.galeria || []);
            
            // Actualizar la imagen de la tarjeta con la primera de la galería
            if (currentProjectData.galeria && currentProjectData.galeria.length > 0) {
                const imgContainer = proyectoCard.querySelector('.proyecto-img');
                let img = imgContainer.querySelector('img');
                
                if (!img) {
                    img = document.createElement('img');
                    img.alt = 'Proyecto';
                    img.style.cssText = 'width: 100%; height: 100%; object-fit: cover;';
                    imgContainer.textContent = '';
                    imgContainer.appendChild(img);
                }
                
                img.src = currentProjectData.galeria[0];
            }
        }
    }
}

// Actualizar datos del proyecto actual al guardar
window.updateCurrentProjectData = function() {
    if (currentProjectId && currentProjectData) {
        currentProjectData.descripcionDetallada = document.getElementById('projectDetailDescription').textContent;
        currentProjectData.link = document.getElementById('projectDetailLink').href;
        
        const proyectoCard = document.querySelector(`.proyecto-card[data-id="${currentProjectId}"]`);
        if (proyectoCard) {
            proyectoCard.dataset.descripcionDetallada = currentProjectData.descripcionDetallada;
            proyectoCard.dataset.link = currentProjectData.link;
            proyectoCard.dataset.galeria = JSON.stringify(currentProjectData.galeria || []);
        }
    }
};

// Cerrar modal al desactivar modo edición
window.closeProjectDetailModal = function() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('projectDetailModal'));
    if (modal) {
        modal.hide();
    }
    
    // Limpiar modo edición del modal
    document.getElementById('projectDetailDescription').contentEditable = false;
    document.getElementById('projectDetailDescription').classList.remove('edit-mode');
    document.getElementById('projectDetailLink').contentEditable = false;
    document.getElementById('projectDetailLink').classList.remove('edit-mode');
    document.getElementById('addImageBtnContainer').classList.add('d-none');
};
