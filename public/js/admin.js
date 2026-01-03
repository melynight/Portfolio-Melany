// Configuración del administrador
const ADMIN_CONFIG = {
    pin: '1234',
    apiUrl: window.location.hostname === 'localhost' ? 'http://localhost:3000/api' : '/api'
};

let isEditMode = false;
let originalData = {};

document.addEventListener('DOMContentLoaded', () => {
    loadSavedData();
    setupAdminPanel();
});

function setupAdminPanel() {
    const adminBtn = document.getElementById('adminBtn');
    const adminModal = new bootstrap.Modal(document.getElementById('adminModal'));
    const adminLoginForm = document.getElementById('adminLoginForm');
    
    adminBtn.addEventListener('click', () => adminModal.show());
    
    adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pin = document.getElementById('adminPin').value;
        const pinError = document.getElementById('pinError');
        
        if (pin === ADMIN_CONFIG.pin) {
            pinError.classList.add('d-none');
            adminModal.hide();
            enableEditMode();
            document.getElementById('adminPin').value = '';
        } else {
            pinError.classList.remove('d-none');
            gsap.to('#adminPin', { x: [-10, 10, -10, 10, 0], duration: 0.4, ease: 'power2.out' });
        }
    });
    
    document.getElementById('saveChangesBtn').addEventListener('click', saveChanges);
    document.getElementById('cancelEditBtn').addEventListener('click', cancelEdit);
    document.getElementById('addProjectBtn').addEventListener('click', addNewProject);
}

function enableEditMode() {
    isEditMode = true;
    saveOriginalData();
    
    document.getElementById('saveChangesContainer').classList.remove('d-none');
    document.getElementById('saveChangesContainer').style.display = 'flex';
    document.getElementById('addProjectContainer').classList.remove('d-none');
    
    const proyectos = document.querySelectorAll('.proyecto-card');
    proyectos.forEach(proyecto => {
        proyecto.classList.add('edit-mode');
        makeProjectEditable(proyecto);
        addDeleteButton(proyecto);
    });
    
    gsap.fromTo('#saveChangesContainer', 
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' }
    );
    
    showNotification('Modo edición activado', 'success');
}

function makeProjectEditable(proyecto) {
    const titulo = proyecto.querySelector('.card-title');
    const descripcion = proyecto.querySelector('.card-text');
    const imagen = proyecto.querySelector('.proyecto-img');
    const badges = proyecto.querySelector('.mb-3');
    
    titulo.contentEditable = true;
    titulo.classList.add('edit-mode');
    
    descripcion.contentEditable = true;
    descripcion.classList.add('edit-mode');
    
    imagen.style.cursor = 'pointer';
    imagen.onclick = () => changeProjectImage(imagen);
    
    badges.contentEditable = true;
    badges.classList.add('edit-mode');
}

function addDeleteButton(proyecto) {
    if (proyecto.querySelector('.delete-project-btn')) return;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-danger btn-sm delete-project-btn';
    deleteBtn.innerHTML = '<i class="bi bi-trash-fill"></i>';
    deleteBtn.style.cssText = 'position: absolute; top: 10px; right: 10px; z-index: 10;';
    deleteBtn.onclick = () => deleteProject(proyecto);
    
    proyecto.style.position = 'relative';
    proyecto.appendChild(deleteBtn);
}

function deleteProject(proyecto) {
    if (confirm('¿Eliminar este proyecto?')) {
        gsap.to(proyecto.closest('.col-lg-4'), {
            scale: 0,
            opacity: 0,
            duration: 0.3,
            onComplete: () => proyecto.closest('.col-lg-4').remove()
        });
    }
}

function addNewProject() {
    const container = document.getElementById('proyectosContainer');
    const col = document.createElement('div');
    col.className = 'col-lg-4 col-md-6 mb-4';
    
    col.innerHTML = `
        <div class="card proyecto-card h-100 edit-mode">
            <div class="card-img-top proyecto-img d-flex align-items-center justify-content-center" style="cursor: pointer;">
                <i class="bi bi-image fs-1"></i>
            </div>
            <div class="card-body">
                <h5 class="card-title edit-mode" contenteditable="true">Nuevo Proyecto</h5>
                <p class="card-text edit-mode" contenteditable="true">Descripción del proyecto</p>
                <div class="mb-3 edit-mode" contenteditable="true">
                    <span class="badge bg-primary me-1">Tecnología</span>
                </div>
                <a href="#" class="btn btn-outline-primary btn-sm">Ver Proyecto <i class="bi bi-arrow-right"></i></a>
            </div>
        </div>
    `;
    
    container.appendChild(col);
    
    const proyecto = col.querySelector('.proyecto-card');
    makeProjectEditable(proyecto);
    addDeleteButton(proyecto);
    
    gsap.from(col, { scale: 0, opacity: 0, duration: 0.5, ease: 'back.out(1.7)' });
    showNotification('Proyecto agregado', 'success');
}

function changeProjectImage(imagenElement) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                let img = imagenElement.querySelector('img');
                
                if (!img) {
                    img = document.createElement('img');
                    img.alt = 'Proyecto';
                    img.style.cssText = 'width: 100%; height: 100%; object-fit: cover;';
                    imagenElement.textContent = '';
                    imagenElement.appendChild(img);
                }
                
                img.src = event.target.result;
                gsap.from(imagenElement, { scale: 0.8, opacity: 0, duration: 0.5, ease: 'back.out(1.7)' });
            };
            reader.readAsDataURL(file);
        }
    };
    
    input.click();
}

function saveOriginalData() {
    originalData = { proyectos: [] };
    
    document.querySelectorAll('.proyecto-card').forEach(proyecto => {
        const imgElement = proyecto.querySelector('.proyecto-img img');
        const badgesContainer = proyecto.querySelector('.mb-3');
        
        originalData.proyectos.push({
            id: proyecto.dataset.id || null,
            titulo: proyecto.querySelector('.card-title').textContent,
            descripcion: proyecto.querySelector('.card-text').textContent,
            tecnologias: Array.from(badgesContainer.querySelectorAll('.badge')).map(b => b.textContent),
            imagenSrc: imgElement ? imgElement.src : null
        });
    });
}

async function saveChanges() {
    if (window.updateCurrentProjectData) window.updateCurrentProjectData();
    
    const data = { proyectos: [] };
    
    document.querySelectorAll('.proyecto-card').forEach(proyecto => {
        const imgElement = proyecto.querySelector('.proyecto-img img');
        const badgesContainer = proyecto.querySelector('.mb-3');
        
        let galeria = [];
        try {
            galeria = JSON.parse(proyecto.dataset.galeria || '[]');
        } catch (e) {
            console.error('Error parsing galeria:', e);
            galeria = [];
        }
        
        // La imagen principal siempre es la primera de la galería
        const imagenSrc = galeria.length > 0 ? galeria[0] : (imgElement ? imgElement.src : null);
        
        const projectData = {
            id: proyecto.dataset.id || null,
            titulo: proyecto.querySelector('.card-title').textContent,
            descripcion: proyecto.querySelector('.card-text').textContent,
            descripcionDetallada: proyecto.dataset.descripcionDetallada || '',
            tecnologias: Array.from(badgesContainer.querySelectorAll('.badge')).map(b => b.textContent),
            imagenSrc: imagenSrc,
            galeria: galeria,
            link: proyecto.dataset.link || ''
        };
        
        console.log('Guardando proyecto:', projectData.titulo, 'Galeria:', projectData.galeria.length, 'imagenes');
        data.proyectos.push(projectData);
    });
    
    try {
        const response = await fetch(`${ADMIN_CONFIG.apiUrl}/save`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            disableEditMode();
            showNotification('Cambios guardados exitosamente', 'success');
            gsap.to('.proyecto-card', { scale: 1.05, duration: 0.3, yoyo: true, repeat: 1, stagger: 0.1 });
            setTimeout(() => loadSavedData(), 1000);
        } else {
            showNotification('Error al guardar: ' + result.message, 'danger');
        }
    } catch (error) {
        showNotification('Error de conexión con el servidor', 'danger');
    }
}

function cancelEdit() {
    disableEditMode();
    loadSavedData();
    showNotification('Cambios cancelados', 'info');
}

function disableEditMode() {
    isEditMode = false;
    
    // Cerrar modal de detalle si está abierto
    if (window.closeProjectDetailModal) window.closeProjectDetailModal();
    
    document.getElementById('saveChangesContainer').style.display = 'none';
    document.getElementById('saveChangesContainer').classList.add('d-none');
    document.getElementById('addProjectContainer').classList.add('d-none');
    
    document.querySelectorAll('.proyecto-card').forEach(proyecto => {
        proyecto.classList.remove('edit-mode');
        proyecto.querySelector('.card-title').contentEditable = false;
        proyecto.querySelector('.card-text').contentEditable = false;
        proyecto.querySelector('.mb-3').contentEditable = false;
        
        const deleteBtn = proyecto.querySelector('.delete-project-btn');
        if (deleteBtn) deleteBtn.remove();
    });
}

async function loadSavedData() {
    try {
        const response = await fetch(`${ADMIN_CONFIG.apiUrl}/load`);
        const data = await response.json();
        
        const container = document.getElementById('proyectosContainer');
        const noProjectsMsg = document.getElementById('noProjectsMessage');
        
        container.innerHTML = '';
        
        if (!data.proyectos || data.proyectos.length === 0) {
            noProjectsMsg.classList.remove('d-none');
            return;
        }
        
        noProjectsMsg.classList.add('d-none');
        
        data.proyectos.forEach(projectData => {
            const col = document.createElement('div');
            col.className = 'col-lg-4 col-md-6 mb-4';
            
            const imgContent = projectData.imagenSrc 
                ? `<img src="${projectData.imagenSrc}" alt="Proyecto" style="width: 100%; height: 100%; object-fit: cover;">`
                : '<i class="bi bi-image fs-1"></i>';
            
            col.innerHTML = `
                <div class="card proyecto-card h-100" data-id="${projectData.id || ''}" data-descripcion-detallada="${projectData.descripcionDetallada || ''}" data-link="${projectData.link || ''}" data-galeria='${JSON.stringify(projectData.galeria || [])}'>
                    <div class="card-img-top proyecto-img d-flex align-items-center justify-content-center">
                        ${imgContent}
                    </div>
                    <div class="card-body">
                        <h5 class="card-title">${projectData.titulo}</h5>
                        <p class="card-text">${projectData.descripcion}</p>
                        <div class="mb-3">
                            ${projectData.tecnologias.map(tech => `<span class="badge bg-primary me-1">${tech}</span>`).join('')}
                        </div>
                        <a href="#" class="btn btn-outline-primary btn-sm ver-proyecto-btn">Ver Proyecto <i class="bi bi-arrow-right"></i></a>
                    </div>
                </div>
            `;
            
            container.appendChild(col);
            col.querySelector('.ver-proyecto-btn').addEventListener('click', (e) => {
                e.preventDefault();
                openProjectDetail(projectData.id);
            });
        });
    } catch (error) {
        console.error('Error al cargar datos:', error);
        document.getElementById('noProjectsMessage').classList.remove('d-none');
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} notification-toast`;
    
    const icon = document.createElement('i');
    icon.className = `bi bi-${type === 'success' ? 'check-circle-fill' : type === 'info' ? 'info-circle-fill' : 'exclamation-triangle-fill'} me-2`;
    
    notification.appendChild(icon);
    notification.appendChild(document.createTextNode(message));
    notification.style.cssText = 'position: fixed; top: 100px; right: 20px; z-index: 9999; min-width: 300px; box-shadow: 0 4px 15px rgba(0,0,0,0.2); border-radius: 10px;';
    
    document.body.appendChild(notification);
    
    gsap.from(notification, { x: 400, opacity: 0, duration: 0.5, ease: 'back.out(1.7)' });
    
    setTimeout(() => {
        gsap.to(notification, {
            x: 400,
            opacity: 0,
            duration: 0.5,
            ease: 'back.in(1.7)',
            onComplete: () => notification.remove()
        });
    }, 3000);
}

window.addEventListener('beforeunload', (e) => {
    if (isEditMode) {
        e.preventDefault();
        e.returnValue = '¿Estás seguro de salir? Los cambios no guardados se perderán.';
    }
});
