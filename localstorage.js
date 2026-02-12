const STORAGE_USERS = 'cineflix_usuarios';
const STORAGE_MOVIES = 'cineflix_peliculas';
const STORAGE_SESSION = 'cineflix_sesion';

const usuariosBase = [
    { nombre: 'Administrador', email: 'admin@cineflix.com', usuario: 'admin', password: 'admin123' },
    { nombre: 'Usuario Demo', email: 'usuario@cineflix.com', usuario: 'usuario', password: '1234' },
    { nombre: 'Invitado Demo', email: 'demo@cineflix.com', usuario: 'demo', password: 'demo' }
];

const peliculasBase = [
    {
        id: 1,
        titulo: 'Inception',
        genero: 'Ciencia Ficción',
        director: 'Christopher Nolan',
        ano: 2010,
        calificacion: 8.8,
        descripcion: 'Un ladrón especializado en robar secretos a través de sueños recibe la misión de implantar una idea.',
        imagen: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
        creadoEn: '2026-01-20T10:00:00.000Z'
    },
    {
        id: 2,
        titulo: 'Interstellar',
        genero: 'Ciencia Ficción',
        director: 'Christopher Nolan',
        ano: 2014,
        calificacion: 8.7,
        descripcion: 'Un grupo de exploradores viaja por un agujero de gusano para salvar el futuro de la humanidad.',
        imagen: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
        creadoEn: '2026-01-21T11:30:00.000Z'
    },
    {
        id: 3,
        titulo: 'The Dark Knight',
        genero: 'Acción',
        director: 'Christopher Nolan',
        ano: 2008,
        calificacion: 9.0,
        descripcion: 'Batman enfrenta al Joker en una lucha que pone a prueba los límites entre el bien y el mal.',
        imagen: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
        creadoEn: '2026-01-22T09:15:00.000Z'
    },
    {
        id: 4,
        titulo: 'Parasite',
        genero: 'Drama',
        director: 'Bong Joon-ho',
        ano: 2019,
        calificacion: 8.6,
        descripcion: 'Una familia con dificultades económicas se infiltra en la vida de una familia adinerada.',
        imagen: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
        creadoEn: '2026-01-23T14:45:00.000Z'
    }
];

let peliculas = [];
let usuarioActual = null;
let peliculaEditandoId = null;

const loginSection = document.getElementById('loginSection');
const mainContent = document.getElementById('mainContent');
const btnLogin = document.getElementById('btnLogin');
const btnLogout = document.getElementById('btnLogout');
const btnAgregar = document.getElementById('btnAgregar');

const formLogin = document.getElementById('formLogin');
const formRegistro = document.getElementById('formRegistro');
const linkLogin = document.getElementById('linkLogin');

const inputBuscar = document.getElementById('inputBuscar');
const selectGenero = document.getElementById('selectGenero');
const selectOrden = document.getElementById('selectOrden');
const inputAnoMin = document.getElementById('inputAnoMin');
const inputCalificacionMin = document.getElementById('inputCalificacionMin');
const btnLimpiarFiltros = document.getElementById('btnLimpiarFiltros');
const gridPeliculas = document.getElementById('gridPeliculas');
const carouselMovies = document.getElementById('carouselMovies');
const sinResultados = document.getElementById('sinResultados');
const contadorResultados = document.getElementById('contadorResultados');

const formPelicula = document.getElementById('formPelicula');
const btnGuardarPelicula = document.getElementById('btnGuardarPelicula');
const modalTitulo = document.getElementById('modalTitulo');

const inputTitulo = document.getElementById('inputTitulo');
const inputGenero = document.getElementById('inputGenero');
const inputDirector = document.getElementById('inputDirector');
const inputAno = document.getElementById('inputAno');
const inputCalificacion = document.getElementById('inputCalificacion');
const inputDescripcion = document.getElementById('inputDescripcion');
const inputImagen = document.getElementById('inputImagen');

const detallesTitulo = document.getElementById('detallesTitulo');
const detallesImagen = document.getElementById('detallesImagen');
const detallesGenero = document.getElementById('detallesGenero');
const detallesDirector = document.getElementById('detallesDirector');
const detallesAno = document.getElementById('detallesAno');
const detallesCalificacion = document.getElementById('detallesCalificacion');
const detallesDescripcion = document.getElementById('detallesDescripcion');

const modalPeliculaElement = document.getElementById('modalPelicula');
const modalDetallesElement = document.getElementById('modalDetalles');
const modalPelicula = new bootstrap.Modal(modalPeliculaElement);
const modalDetalles = new bootstrap.Modal(modalDetallesElement);

inicializar();

function inicializar() {
    inicializarUsuarios();
    inicializarPeliculas();
    restaurarSesion();
    registrarEventos();
    renderizarPeliculas();
}

function inicializarUsuarios() {
    const usuariosGuardados = localStorage.getItem(STORAGE_USERS);
    if (!usuariosGuardados) {
        localStorage.setItem(STORAGE_USERS, JSON.stringify(usuariosBase));
    }
}

function inicializarPeliculas() {
    const peliculasGuardadas = localStorage.getItem(STORAGE_MOVIES);
    if (!peliculasGuardadas) {
        localStorage.setItem(STORAGE_MOVIES, JSON.stringify(peliculasBase));
        peliculas = [...peliculasBase];
        return;
    }

    peliculas = JSON.parse(peliculasGuardadas);
}

function restaurarSesion() {
    const sesion = localStorage.getItem(STORAGE_SESSION);
    if (!sesion) {
        mostrarVistaPublica();
        return;
    }

    usuarioActual = JSON.parse(sesion);
    mostrarVistaPrivada();
}

function registrarEventos() {
    btnLogin.addEventListener('click', () => {
        mostrarVistaPublica();
    });

    btnLogout.addEventListener('click', cerrarSesion);

    btnAgregar.addEventListener('click', () => {
        peliculaEditandoId = null;
        modalTitulo.textContent = 'Agregar Película';
        formPelicula.reset();
    });

    linkLogin.addEventListener('click', (event) => {
        event.preventDefault();
        const loginTab = document.getElementById('login-tab');
        bootstrap.Tab.getOrCreateInstance(loginTab).show();
    });

    formLogin.addEventListener('submit', manejarLogin);
    formRegistro.addEventListener('submit', manejarRegistro);
    btnGuardarPelicula.addEventListener('click', guardarPelicula);

    inputBuscar.addEventListener('input', renderizarPeliculas);
    selectGenero.addEventListener('change', renderizarPeliculas);
    selectOrden.addEventListener('change', renderizarPeliculas);
    inputAnoMin.addEventListener('input', renderizarPeliculas);
    inputCalificacionMin.addEventListener('input', renderizarPeliculas);
    btnLimpiarFiltros.addEventListener('click', limpiarFiltros);

    gridPeliculas.addEventListener('click', manejarAccionesTarjeta);
    carouselMovies.addEventListener('click', manejarAccionesSlider);
}

function manejarLogin(event) {
    event.preventDefault();

    const usuario = document.getElementById('inputUser').value.trim();
    const password = document.getElementById('inputPassword').value;
    const usuarios = obtenerUsuarios();

    const encontrado = usuarios.find((u) => u.usuario === usuario && u.password === password);

    if (!encontrado) {
        alert('Usuario o contraseña incorrectos.');
        return;
    }

    usuarioActual = {
        nombre: encontrado.nombre,
        usuario: encontrado.usuario,
        email: encontrado.email
    };

    localStorage.setItem(STORAGE_SESSION, JSON.stringify(usuarioActual));
    formLogin.reset();
    mostrarVistaPrivada();
}

function manejarRegistro(event) {
    event.preventDefault();

    const nombre = document.getElementById('inputNombre').value.trim();
    const email = document.getElementById('inputEmail').value.trim().toLowerCase();
    const usuario = document.getElementById('inputUserReg').value.trim();
    const password = document.getElementById('inputPasswordReg').value;
    const confirmPassword = document.getElementById('inputConfirmPassword').value;

    if (usuario.length < 4) {
        alert('El usuario debe tener al menos 4 caracteres.');
        return;
    }

    if (password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres.');
        return;
    }

    if (password !== confirmPassword) {
        alert('Las contraseñas no coinciden.');
        return;
    }

    const usuarios = obtenerUsuarios();
    const existeUsuario = usuarios.some((u) => u.usuario.toLowerCase() === usuario.toLowerCase());
    const existeEmail = usuarios.some((u) => u.email.toLowerCase() === email);

    if (existeUsuario) {
        alert('Ese usuario ya existe, prueba con otro nombre.');
        return;
    }

    if (existeEmail) {
        alert('Ese correo ya está registrado.');
        return;
    }

    usuarios.push({ nombre, email, usuario, password });
    localStorage.setItem(STORAGE_USERS, JSON.stringify(usuarios));

    alert('Cuenta creada correctamente. Ahora puedes iniciar sesión.');
    formRegistro.reset();

    const loginTab = document.getElementById('login-tab');
    bootstrap.Tab.getOrCreateInstance(loginTab).show();
}

function cerrarSesion() {
    usuarioActual = null;
    localStorage.removeItem(STORAGE_SESSION);
    mostrarVistaPublica();
}

function mostrarVistaPublica() {
    loginSection.style.display = 'flex';
    mainContent.style.display = 'none';

    btnLogin.style.display = 'inline-block';
    btnLogout.style.display = 'none';
    btnAgregar.style.display = 'none';
}

function mostrarVistaPrivada() {
    loginSection.style.display = 'none';
    mainContent.style.display = 'block';

    btnLogin.style.display = 'none';
    btnLogout.style.display = 'inline-block';
    btnAgregar.style.display = 'inline-block';

    renderizarPeliculas();
}

function guardarPelicula() {
    if (!formPelicula.checkValidity()) {
        formPelicula.reportValidity();
        return;
    }

    const nuevaPelicula = {
        titulo: inputTitulo.value.trim(),
        genero: inputGenero.value,
        director: inputDirector.value.trim(),
        ano: Number(inputAno.value),
        calificacion: Number(inputCalificacion.value),
        descripcion: inputDescripcion.value.trim(),
        imagen: inputImagen.value.trim()
    };

    if (nuevaPelicula.ano < 1900 || nuevaPelicula.ano > 2100) {
        alert('Ingresa un año válido entre 1900 y 2100.');
        return;
    }

    if (nuevaPelicula.calificacion < 1 || nuevaPelicula.calificacion > 10) {
        alert('La calificación debe estar entre 1 y 10.');
        return;
    }

    if (peliculaEditandoId === null) {
        nuevaPelicula.id = generarNuevoId();
        nuevaPelicula.creadoEn = new Date().toISOString();
        peliculas.push(nuevaPelicula);
    } else {
        const indice = peliculas.findIndex((pelicula) => pelicula.id === peliculaEditandoId);
        if (indice === -1) {
            alert('No se encontró la película para editar.');
            return;
        }

        peliculas[indice] = {
            ...peliculas[indice],
            ...nuevaPelicula
        };
    }

    guardarPeliculas();
    renderizarPeliculas();
    modalPelicula.hide();
    formPelicula.reset();
    peliculaEditandoId = null;
}

function manejarAccionesTarjeta(event) {
    const boton = event.target.closest('button[data-action]');
    if (!boton) {
        return;
    }

    const id = Number(boton.dataset.id);
    const action = boton.dataset.action;

    if (action === 'ver') {
        verDetalles(id);
        return;
    }

    if (action === 'editar') {
        editarPelicula(id);
        return;
    }

    if (action === 'eliminar') {
        eliminarPelicula(id);
    }
}

function manejarAccionesSlider(event) {
    const tarjeta = event.target.closest('[data-slider-id]');
    if (!tarjeta) {
        return;
    }

    verDetalles(Number(tarjeta.dataset.sliderId));
}

function verDetalles(id) {
    const pelicula = peliculas.find((p) => p.id === id);
    if (!pelicula) {
        return;
    }

    detallesTitulo.textContent = pelicula.titulo;
    detallesImagen.src = pelicula.imagen;
    detallesImagen.alt = pelicula.titulo;
    detallesGenero.textContent = pelicula.genero;
    detallesDirector.textContent = pelicula.director;
    detallesAno.textContent = pelicula.ano;
    detallesCalificacion.textContent = pelicula.calificacion.toFixed(1);
    detallesDescripcion.textContent = pelicula.descripcion;

    modalDetalles.show();
}

function editarPelicula(id) {
    const pelicula = peliculas.find((p) => p.id === id);
    if (!pelicula) {
        return;
    }

    peliculaEditandoId = id;
    modalTitulo.textContent = 'Editar Película';

    inputTitulo.value = pelicula.titulo;
    inputGenero.value = pelicula.genero;
    inputDirector.value = pelicula.director;
    inputAno.value = pelicula.ano;
    inputCalificacion.value = pelicula.calificacion;
    inputDescripcion.value = pelicula.descripcion;
    inputImagen.value = pelicula.imagen;

    modalPelicula.show();
}

function eliminarPelicula(id) {
    const pelicula = peliculas.find((p) => p.id === id);
    if (!pelicula) {
        return;
    }

    const confirmar = confirm(`¿Seguro que deseas eliminar "${pelicula.titulo}"?`);
    if (!confirmar) {
        return;
    }

    peliculas = peliculas.filter((p) => p.id !== id);
    guardarPeliculas();
    renderizarPeliculas();
}

function renderizarPeliculas() {
    const peliculasFiltradas = obtenerPeliculasFiltradas();

    renderizarGrid(peliculasFiltradas);
    renderizarSlider(peliculasFiltradas);

    sinResultados.style.display = peliculasFiltradas.length === 0 ? 'block' : 'none';
    actualizarContadorResultados(peliculasFiltradas.length);
}

function obtenerPeliculasFiltradas() {
    const texto = inputBuscar.value.trim().toLowerCase();
    const genero = selectGenero.value;
    const orden = selectOrden.value;
    const anoMinimo = Number(inputAnoMin.value);
    const calificacionMinima = Number(inputCalificacionMin.value);

    const listaFiltrada = peliculas.filter((pelicula) => {
        const coincideTexto =
            pelicula.titulo.toLowerCase().includes(texto) ||
            pelicula.director.toLowerCase().includes(texto) ||
            pelicula.descripcion.toLowerCase().includes(texto);

        const coincideGenero = !genero || pelicula.genero === genero;
        const coincideAno = !inputAnoMin.value || pelicula.ano >= anoMinimo;
        const coincideCalificacion = !inputCalificacionMin.value || pelicula.calificacion >= calificacionMinima;

        return coincideTexto && coincideGenero && coincideAno && coincideCalificacion;
    });

    return ordenarPeliculas(listaFiltrada, orden);
}

function ordenarPeliculas(lista, orden) {
    const copia = [...lista];

    switch (orden) {
        case 'titulo-asc':
            return copia.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es', { sensitivity: 'base' }));
        case 'titulo-desc':
            return copia.sort((a, b) => b.titulo.localeCompare(a.titulo, 'es', { sensitivity: 'base' }));
        case 'calificacion-desc':
            return copia.sort((a, b) => b.calificacion - a.calificacion);
        case 'calificacion-asc':
            return copia.sort((a, b) => a.calificacion - b.calificacion);
        case 'ano-desc':
            return copia.sort((a, b) => b.ano - a.ano);
        case 'ano-asc':
            return copia.sort((a, b) => a.ano - b.ano);
        case 'recientes':
        default:
            return copia.sort((a, b) => {
                const fechaA = a.creadoEn ? new Date(a.creadoEn).getTime() : 0;
                const fechaB = b.creadoEn ? new Date(b.creadoEn).getTime() : 0;
                return fechaB - fechaA;
            });
    }
}

function limpiarFiltros() {
    inputBuscar.value = '';
    selectGenero.value = '';
    selectOrden.value = 'recientes';
    inputAnoMin.value = '';
    inputCalificacionMin.value = '';
    renderizarPeliculas();
}

function actualizarContadorResultados(cantidad) {
    if (!contadorResultados) {
        return;
    }

    const etiqueta = cantidad === 1 ? 'resultado' : 'resultados';
    contadorResultados.textContent = `${cantidad} ${etiqueta}`;
}

function renderizarGrid(lista) {
    if (!lista.length) {
        gridPeliculas.innerHTML = '';
        return;
    }

    gridPeliculas.innerHTML = lista
        .map((pelicula) => {
            return `
                <div class="col-md-6 col-lg-4">
                    <div class="movie-card">
                        <img src="${pelicula.imagen}" alt="${pelicula.titulo}" class="movie-image" onerror="this.src='https://placehold.co/500x750?text=Sin+Imagen'">
                        <div class="movie-content">
                            <h5 class="movie-title">${pelicula.titulo}</h5>
                            <span class="movie-genre">${pelicula.genero}</span>
                            <p class="movie-meta"><i class="bi bi-camera-reels"></i> ${pelicula.director}</p>
                            <p class="movie-meta"><i class="bi bi-calendar3"></i> ${pelicula.ano}</p>
                            <p class="movie-rating"><i class="bi bi-star-fill"></i> ${Number(pelicula.calificacion).toFixed(1)}</p>
                            <p class="movie-description">${pelicula.descripcion}</p>
                            <div class="movie-actions">
                                <button class="btn btn-info btn-sm" data-action="ver" data-id="${pelicula.id}">
                                    <i class="bi bi-eye"></i> Ver
                                </button>
                                <button class="btn btn-warning btn-sm" data-action="editar" data-id="${pelicula.id}">
                                    <i class="bi bi-pencil"></i> Editar
                                </button>
                                <button class="btn btn-danger btn-sm" data-action="eliminar" data-id="${pelicula.id}">
                                    <i class="bi bi-trash"></i> Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        })
        .join('');
}

function renderizarSlider(lista) {
    if (!lista.length) {
        carouselMovies.innerHTML = '';
        return;
    }

    const recientes = [...lista]
        .sort((a, b) => {
            const fechaA = a.creadoEn ? new Date(a.creadoEn).getTime() : 0;
            const fechaB = b.creadoEn ? new Date(b.creadoEn).getTime() : 0;
            return fechaB - fechaA;
        })
        .slice(0, 10);

    carouselMovies.innerHTML = recientes
        .map((pelicula) => {
            return `
                <article class="slider-movie-card" data-slider-id="${pelicula.id}" title="Ver detalles de ${pelicula.titulo}">
                    <img src="${pelicula.imagen}" alt="${pelicula.titulo}" onerror="this.src='https://placehold.co/360x540?text=Sin+Imagen'">
                    <div class="slider-movie-info">
                        <h6>${pelicula.titulo}</h6>
                        <small>${pelicula.ano} • ${pelicula.genero}</small>
                    </div>
                </article>
            `;
        })
        .join('');
}

function guardarPeliculas() {
    localStorage.setItem(STORAGE_MOVIES, JSON.stringify(peliculas));
}

function obtenerUsuarios() {
    const usuarios = localStorage.getItem(STORAGE_USERS);
    return usuarios ? JSON.parse(usuarios) : [];
}

function generarNuevoId() {
    const ids = peliculas.map((pelicula) => pelicula.id);
    if (!ids.length) {
        return 1;
    }

    return Math.max(...ids) + 1;
}

function scrollSlider(direccion) {
    const distancia = 260;
    carouselMovies.scrollBy({
        left: distancia * direccion,
        behavior: 'smooth'
    });
}

window.scrollSlider = scrollSlider;