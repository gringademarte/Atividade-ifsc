const perfis = {
    visual: {
        nome: "Visual",
        dica: "Você aprende melhor vendo! Mapas mentais, cores e diagramas são seus aliados.",
        dicas: ["Use mapas mentais", "Destaque com cores", "Assista vídeos curtos"],
        aula: "Infográfico",
        icone: "bi-eye"
    },
    auditivo: {
        nome: "Auditivo",
        dica: "Você aprende melhor ouvindo! Podcasts e explicações em voz alta funcionam muito bem.",
        dicas: ["Ouça resumos em áudio", "Explique em voz alta", "Estude em grupo"],
        aula: "Podcast",
        icone: "bi-ear"
    },
    leitura: {
        nome: "Leitura/Escrita",
        dica: "Você aprende melhor lendo e escrevendo! Resumos e listas são o seu forte.",
        dicas: ["Faça resumos", "Reescreva conceitos", "Crie listas"],
        aula: "Resumo escrito",
        icone: "bi-pencil"
    },
    cinestesico: {
        nome: "Cinestésico",
        dica: "Você aprende melhor fazendo! Experimentos e exercícios práticos fixam o conteúdo.",
        dicas: ["Pratique exercícios", "Faça experimentos", "Estude em movimento"],
        aula: "Atividade prática",
        icone: "bi-hand-index"
    }
};

const ordem = ["visual", "auditivo", "leitura", "cinestesico"];
const salvo = localStorage.getItem("perfilVark");
const perfil = perfis[salvo] ? salvo : "visual";

document.documentElement.dataset.vark = perfil;

let tema = localStorage.getItem("tema") === "dark" ? "dark" : "light";
document.documentElement.dataset.bsTheme = tema;

function mostrarTema() {
    const escuro = tema === "dark";
    document.querySelectorAll("[data-tema]").forEach((el) => el.checked = escuro);
    document.querySelectorAll("[data-tema-nome]").forEach((el) => el.textContent = escuro ? "Escuro" : "Claro");
    document.querySelectorAll("[data-tema-icone]").forEach((el) => {
        el.className = escuro ? "bi bi-moon text-azul" : "bi bi-sun icone-sol";
    });
}

function iniciarTema() {
    mostrarTema();
    document.querySelectorAll("[data-tema]").forEach((chave) => {
        chave.addEventListener("change", () => {
            tema = chave.checked ? "dark" : "light";
            localStorage.setItem("tema", tema);
            document.documentElement.dataset.bsTheme = tema;
            mostrarTema();
        });
    });
}

function calcularPerfil(respostas) {
    let melhor = "visual";
    let maior = -1;
    ordem.forEach((tipo) => {
        const total = respostas.filter((resposta) => resposta === tipo).length;
        if (total > maior) {
            melhor = tipo;
            maior = total;
        }
    });
    return melhor;
}

function mostrarPerfil() {
    const dados = perfis[perfil];
    document.querySelectorAll("[data-perfil-nome]").forEach((el) => el.textContent = dados.nome);
    document.querySelectorAll("[data-perfil-dica]").forEach((el) => el.textContent = dados.dica);
    document.querySelectorAll("[data-perfil-aula]").forEach((el) => el.textContent = dados.aula);
    document.querySelectorAll("[data-perfil-icone]").forEach((el) => el.className = "bi " + dados.icone);
    document.querySelectorAll("[data-perfil-item]").forEach((el, i) => el.textContent = dados.dicas[i]);
}

function iniciarTeste(form) {
    const perguntas = form.querySelectorAll(".pergunta");
    const botao = form.querySelector("button[type=submit]");
    const contador = document.querySelector("[data-contador]");
    const barra = document.querySelector(".progress-bar");
    let atual = 0;

    form.addEventListener("change", () => botao.disabled = false);

    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        atual++;

        if (atual < perguntas.length) {
            perguntas[atual - 1].classList.add("d-none");
            perguntas[atual].classList.remove("d-none");
            contador.textContent = atual + 1;
            barra.style.width = (atual / perguntas.length) * 100 + "%";
            botao.disabled = true;
            return;
        }

        const respostas = Array.from(form.querySelectorAll("input:checked")).map((input) => input.value);
        localStorage.setItem("perfilVark", calcularPerfil(respostas));
        window.location.href = "home.html";
    });
}

function iniciarAvisos() {
    const botoes = document.querySelectorAll("[data-em-construcao]");
    if (botoes.length === 0) {
        return;
    }

    const container = document.createElement("div");
    container.className = "toast-container position-absolute top-0 start-50 translate-middle-x p-3";
    container.innerHTML = `
        <div class="toast aviso border-0" role="status" aria-live="polite" aria-atomic="true">
            <div class="d-flex align-items-center">
                <div class="toast-body d-flex align-items-center gap-2 fw-bold">
                    <i class="bi bi-cone-striped"></i> Em construção
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Fechar"></button>
            </div>
        </div>`;
    document.querySelector(".phone").appendChild(container);

    const toast = bootstrap.Toast.getOrCreateInstance(container.querySelector(".toast"));
    botoes.forEach((botao) => botao.addEventListener("click", () => toast.show()));
}

function iniciarCarrossel(carrossel) {
    let inicioX = 0;
    let inicioScroll = 0;
    let pressionado = false;
    let moveu = false;

    carrossel.addEventListener("wheel", (evento) => {
        if (evento.deltaY === 0) {
            return;
        }
        const noInicio = carrossel.scrollLeft <= 0;
        const noFim = carrossel.scrollLeft + carrossel.clientWidth >= carrossel.scrollWidth - 1;
        if ((evento.deltaY < 0 && noInicio) || (evento.deltaY > 0 && noFim)) {
            return;
        }
        evento.preventDefault();
        const passo = carrossel.firstElementChild.offsetWidth + 16;
        carrossel.scrollBy({ left: Math.sign(evento.deltaY) * passo, behavior: "smooth" });
    }, { passive: false });

    carrossel.addEventListener("mousedown", (evento) => {
        pressionado = true;
        moveu = false;
        inicioX = evento.pageX;
        inicioScroll = carrossel.scrollLeft;
    });

    window.addEventListener("mousemove", (evento) => {
        if (!pressionado) {
            return;
        }
        const distancia = evento.pageX - inicioX;
        if (Math.abs(distancia) > 5) {
            moveu = true;
            carrossel.classList.add("arrastando");
        }
        carrossel.scrollLeft = inicioScroll - distancia;
    });

    window.addEventListener("mouseup", () => {
        pressionado = false;
        carrossel.classList.remove("arrastando");
    });

    carrossel.addEventListener("click", (evento) => {
        if (moveu) {
            evento.preventDefault();
            moveu = false;
        }
    }, true);
}

document.addEventListener("DOMContentLoaded", () => {
    mostrarPerfil();
    iniciarTema();
    iniciarAvisos();
    document.querySelectorAll(".carrossel").forEach(iniciarCarrossel);
    const teste = document.querySelector("#teste-vark");
    if (teste) {
        iniciarTeste(teste);
    }
});
